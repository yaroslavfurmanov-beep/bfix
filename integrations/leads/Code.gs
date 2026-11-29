/**
 * BFIX — заявки з сайту + CRM-таблиця з дашбордом.
 *
 * Кожна заявка з форми на сайті:
 *   1. додається рядком на лист «Заявки»,
 *   2. приходить листом на NOTIFY_EMAIL,
 *   3. приходить у Telegram (чат TG_CHAT_ID, бот TG_TOKEN).
 *
 * Налаштування — в Project Settings → Script properties (не в коді):
 *   TG_TOKEN, TG_CHAT_ID, NOTIFY_EMAIL
 *
 * Перший запуск: виберіть функцію setupCrm → Run. Вона створює/оновлює
 * листи «Дашборд» і «Заявки» (переносить старі заявки з листа «Leads», якщо він є).
 * Після зміни коду: Deploy → Manage deployments → ✎ → Version: New version → Deploy
 * (тоді адреса вебдодатка на сайті лишається та сама).
 */

/* ============================== settings ============================== */

const LEADS = 'Заявки';
const DASH = 'Дашборд';
const CALC = '_calc';

const COLS = ['Дата', 'Клієнт', 'Номер телефону', 'E-mail', 'Послуга', 'Пріоритетність', 'Статус роботи', 'Статус оплати', 'Вартість замовлення', 'Нотатки'];
const FIRST_ROW = 4; // title, gap, header, then data
const MAX_ROWS = 2000;

const SERVICES = ['Paint', 'Repairs', 'Caulking', 'Turnover', 'Exterior', 'Demolition'];
const PRIORITY = ['Низька', 'Середня', 'Висока'];
const WORK = ['Ігнорує', 'Лід', 'Прийнято', 'В процесі', 'Виконано'];
const PAY = ['Не оплачено', 'Аванс 50%', 'Оплачено повністю'];
const PERIODS = ['Останні 30 днів', 'Останні 7 днів', 'Цей місяць', 'Минулий місяць', 'Цей рік', 'Весь час', 'Свій період'];

// [background, text]
const C_PRIORITY = { 'Низька': ['#D0E2EA', '#2F5F72'], 'Середня': ['#FDE6A6', '#7A5A00'], 'Висока': ['#F8CFCF', '#B3261E'] };
const C_WORK = { 'Ігнорує': ['#E3E3E3', '#5F5F5F'], 'Лід': ['#D6E6FB', '#1A5BB5'], 'Прийнято': ['#E6DDF7', '#5B3A9B'], 'В процесі': ['#FFE6C2', '#A15C00'], 'Виконано': ['#D4EFD5', '#1E7B34'] };
const C_PAY = { 'Не оплачено': ['#F8CFCF', '#B3261E'], 'Аванс 50%': ['#FDE6A6', '#7A5A00'], 'Оплачено повністю': ['#D4EFD5', '#1E7B34'] };

const TEAL = '#1B6A80';
const PURPLE = '#4B3D6E';
const ORANGE = '#DE5222';
const CARD = '#F3F1F7';

const LIMITS = { name: 120, phone: 40, email: 160, topic: 160, message: 3000, page: 300 };

/* ============================== web app ============================== */

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p.company) return json({ ok: true }); // spam trap field

    const lead = {};
    Object.keys(LIMITS).forEach(function (k) { lead[k] = String(p[k] || '').trim().slice(0, LIMITS[k]); });
    if (!lead.name || !lead.phone) return json({ ok: false, error: 'name and phone are required' });

    // the same phone more than 3 times in 10 minutes is ignored
    const cache = CacheService.getScriptCache();
    const key = 'p_' + lead.phone.replace(/\D/g, '');
    const n = Number(cache.get(key) || 0);
    if (n >= 3) return json({ ok: true });
    cache.put(key, String(n + 1), 600);

    const date = new Date();
    saveLead(date, lead);

    const errors = [];
    try { sendTelegram(lead); } catch (err) { errors.push('telegram: ' + err); }
    try { sendEmail(date, lead); } catch (err) { errors.push('email: ' + err); }
    if (errors.length) console.error(errors.join(' | '));
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: 'server error' });
  }
}

function doGet() {
  return json({ ok: true, service: 'BFIX leads' });
}

function saveLead(date, lead) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(LEADS);
  if (!sh) { setupCrm(); sh = ss.getSheetByName(LEADS); }
  const notes = [lead.message, lead.page ? 'Сторінка: ' + lead.page : ''].filter(String).join('\n');
  const row = [date, safe(lead.name), lead.phone, safe(lead.email), safe(lead.topic), 'Середня', 'Лід', 'Не оплачено', '', safe(notes)];
  const r = nextEmptyRow(sh);
  sh.getRange(r, 1, 1, row.length).setValues([row]);
}

// first empty row in column A at or below FIRST_ROW (the sheet is pre-formatted down to MAX_ROWS)
function nextEmptyRow(sh) {
  const last = sh.getLastRow();
  if (last < FIRST_ROW) return FIRST_ROW;
  const vals = sh.getRange(FIRST_ROW, 1, last - FIRST_ROW + 1, 1).getValues();
  for (let i = vals.length - 1; i >= 0; i--) if (vals[i][0] !== '') return FIRST_ROW + i + 1;
  return FIRST_ROW;
}

/* ============================== notifications ============================== */

function sendTelegram(lead) {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('TG_TOKEN');
  const chat = props.getProperty('TG_CHAT_ID');
  if (!token || !chat) return;
  const lines = ['🛠 <b>Нова заявка з сайту</b>', '', '<b>Клієнт:</b> ' + esc(lead.name), '<b>Телефон:</b> ' + esc(lead.phone)];
  if (lead.email) lines.push('<b>E-mail:</b> ' + esc(lead.email));
  if (lead.topic) lines.push('<b>Послуга:</b> ' + esc(lead.topic));
  if (lead.message) lines.push('', esc(lead.message));
  if (lead.page) lines.push('', '<i>' + esc(lead.page) + '</i>');
  lines.push('', '<a href="' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '">📋 Відкрити таблицю</a>');
  const res = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ chat_id: chat, text: lines.join('\n'), parse_mode: 'HTML', disable_web_page_preview: true }),
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() !== 200) throw new Error(res.getContentText());
}

function sendEmail(date, lead) {
  const to = PropertiesService.getScriptProperties().getProperty('NOTIFY_EMAIL');
  if (!to) return;
  const rows = [['Клієнт', lead.name], ['Телефон', lead.phone], ['E-mail', lead.email], ['Послуга', lead.topic], ['Повідомлення', lead.message], ['Сторінка', lead.page]]
    .filter(function (r) { return r[1]; });
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:15px;color:#2E2E2E">' +
    '<h2 style="margin:0 0 12px;color:' + ORANGE + '">Нова заявка з сайту</h2>' +
    '<table cellpadding="6" style="border-collapse:collapse">' +
    rows.map(function (r) { return '<tr><td style="color:#666;vertical-align:top"><b>' + r[0] + '</b></td><td>' + esc(r[1]).replace(/\n/g, '<br>') + '</td></tr>'; }).join('') +
    '</table>' +
    '<p><a href="' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '" style="color:' + ORANGE + '">Відкрити таблицю заявок</a></p>' +
    '<p style="color:#666;font-size:13px">' + date.toLocaleString('en-US', { timeZone: 'America/New_York' }) + ' (Florida time)</p></div>';
  MailApp.sendEmail({
    to: to,
    subject: 'BFIX: нова заявка — ' + lead.name + (lead.topic ? ' (' + lead.topic + ')' : ''),
    htmlBody: html,
    replyTo: /@/.test(lead.email) ? lead.email : undefined,
    name: 'BFIX website',
  });
}

/* ============================== CRM setup ============================== */

/** Run once (and again any time to restore the layout). Data in «Заявки» is kept. */
function setupCrm() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetLocale('en_US');
  ss.setSpreadsheetTimeZone('America/New_York');

  // every sheet must exist before formulas point at it, otherwise they freeze as #REF!
  [DASH, LEADS, CALC].forEach(function (n) { if (!ss.getSheetByName(n)) ss.insertSheet(n); });
  const leads = buildLeads(ss);
  migrateOldLeads(ss, leads);
  const calc = buildCalc(ss);
  const dash = buildDashboard(ss, calc);

  // order: Дашборд, Заявки, … ; drop empty default sheets
  ss.setActiveSheet(dash); ss.moveActiveSheet(1);
  ss.setActiveSheet(leads); ss.moveActiveSheet(2);
  ss.getSheets().forEach(function (s) {
    const n = s.getName();
    if ([LEADS, DASH, CALC].indexOf(n) === -1 && s.getLastRow() === 0 && ss.getSheets().length > 3) ss.deleteSheet(s);
  });
  calc.hideSheet();
  ss.setActiveSheet(dash);
}

function buildLeads(ss) {
  let sh = ss.getSheetByName(LEADS) || ss.insertSheet(LEADS);
  const W = COLS.length;
  if (sh.getMaxRows() < MAX_ROWS) sh.insertRowsAfter(sh.getMaxRows(), MAX_ROWS - sh.getMaxRows());
  if (sh.getMaxColumns() > W + 1) sh.deleteColumns(W + 2, sh.getMaxColumns() - W - 1);
  if (sh.getMaxColumns() < W) sh.insertColumnsAfter(sh.getMaxColumns(), W - sh.getMaxColumns());

  sh.setHiddenGridlines(true);
  sh.setTabColor(PURPLE);
  if (sh.getFilter()) sh.getFilter().remove();
  sh.getBandings().forEach(function (b) { b.remove(); });

  // title
  const t = sh.getRange(1, 1, 1, W);
  t.breakApart().merge().setValue('  🛠  BFIX — ЗАЯВКИ')
    .setBackground(TEAL).setFontColor('#FFFFFF').setFontWeight('bold').setFontSize(16).setVerticalAlignment('middle');
  sh.setRowHeight(1, 46);
  sh.setRowHeight(2, 10);
  sh.getRange(2, 1, 1, W).setBackground(null);

  // header
  const h = sh.getRange(3, 1, 1, W);
  h.setValues([COLS]).setBackground(PURPLE).setFontColor('#FFFFFF').setFontWeight('bold')
    .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  sh.setRowHeight(3, 34);
  sh.setFrozenRows(3);

  const widths = [120, 170, 140, 200, 130, 120, 120, 150, 130, 340];
  widths.forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });

  // body
  const n = MAX_ROWS - FIRST_ROW + 1;
  const body = sh.getRange(FIRST_ROW, 1, n, W);
  body.setFontSize(10).setVerticalAlignment('middle').setFontColor('#242424');
  sh.getRange(FIRST_ROW, 1, n, 1).setNumberFormat('mmm d, yyyy').setHorizontalAlignment('center');
  sh.getRange(FIRST_ROW, 3, n, 1).setNumberFormat('@');
  sh.getRange(FIRST_ROW, 6, n, 3).setHorizontalAlignment('center').setFontWeight('bold');
  sh.getRange(FIRST_ROW, 9, n, 1).setNumberFormat('$#,##0').setHorizontalAlignment('right');
  sh.getRange(FIRST_ROW, 10, n, 1).setWrap(true);
  body.setBorder(true, true, true, true, true, true, '#D6D6D6', SpreadsheetApp.BorderStyle.SOLID);

  const band = sh.getRange(3, 1, n + 1, W).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false);
  band.setHeaderRowColor(PURPLE).setFirstRowColor('#FFFFFF').setSecondRowColor('#F6F6F8');

  // dropdowns
  const dv = function (list, strict) {
    return SpreadsheetApp.newDataValidation().requireValueInList(list, true).setAllowInvalid(!strict).build();
  };
  sh.getRange(FIRST_ROW, 1, n, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).build());
  sh.getRange(FIRST_ROW, 5, n, 1).setDataValidation(dv(SERVICES, false));
  sh.getRange(FIRST_ROW, 6, n, 1).setDataValidation(dv(PRIORITY, true));
  sh.getRange(FIRST_ROW, 7, n, 1).setDataValidation(dv(WORK, true));
  sh.getRange(FIRST_ROW, 8, n, 1).setDataValidation(dv(PAY, true));
  sh.getRange(FIRST_ROW, 9, n, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireNumberGreaterThanOrEqualTo(0).setAllowInvalid(false).build());

  // colours of the status cells
  const rules = [];
  const paint = function (col, map) {
    const r = sh.getRange(FIRST_ROW, col, n, 1);
    Object.keys(map).forEach(function (v) {
      rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(v).setBackground(map[v][0]).setFontColor(map[v][1]).setRanges([r]).build());
    });
  };
  paint(6, C_PRIORITY);
  paint(7, C_WORK);
  paint(8, C_PAY);
  sh.setConditionalFormatRules(rules);

  // filter: by status, date, priority… (the ▼ in the header)
  sh.getRange(3, 1, n + 1, W).createFilter();
  return sh;
}

// move rows from the first version of the script (sheet "Leads") into «Заявки»
function migrateOldLeads(ss, leads) {
  const old = ss.getSheetByName('Leads');
  if (!old) return;
  const last = old.getLastRow();
  if (last > 1) {
    const rows = old.getRange(2, 1, last - 1, 8).getValues().filter(function (r) { return r[0] !== ''; }).map(function (r) {
      const notes = [r[5], r[6] ? 'Сторінка: ' + r[6] : ''].filter(String).join('\n');
      return [r[0], r[1], String(r[2]), r[3], r[4], 'Середня', 'Лід', 'Не оплачено', '', notes];
    });
    if (rows.length) leads.getRange(nextEmptyRow(leads), 1, rows.length, COLS.length).setValues(rows);
  }
  ss.deleteSheet(old);
}

/* ---------- hidden sheet with the numbers behind the dashboard ---------- */

function buildCalc(ss) {
  let c = ss.getSheetByName(CALC);
  if (c) { c.getCharts().forEach(function (x) { c.removeChart(x); }); c.clear(); } else c = ss.insertSheet(CALC);

  const L = "'" + LEADS + "'!";
  const D = "'" + DASH + "'!";
  const A = L + '$A$' + FIRST_ROW + ':$A';
  const G = L + '$G$' + FIRST_ROW + ':$G';
  const H = L + '$H$' + FIRST_ROW + ':$H';
  const I = L + '$I$' + FIRST_ROW + ':$I';
  const E = L + '$E$' + FIRST_ROW + ':$E';

  // B1 = start, B2 = end of the period chosen on the dashboard
  c.getRange('A1:A2').setValues([['Початок'], ['Кінець']]);
  c.getRange('B1').setFormula(
    '=SWITCH(' + D + '$C$3,' +
    '"Останні 7 днів",TODAY()-6,' +
    '"Цей місяць",EOMONTH(TODAY(),-1)+1,' +
    '"Минулий місяць",EOMONTH(TODAY(),-2)+1,' +
    '"Цей рік",DATE(YEAR(TODAY()),1,1),' +
    '"Весь час",IF(COUNT(' + A + ')=0,TODAY(),INT(MIN(' + A + '))),' +
    '"Свій період",IF(' + D + '$H$3="",TODAY()-29,' + D + '$H$3),' +
    'TODAY()-29)');
  c.getRange('B2').setFormula(
    '=SWITCH(' + D + '$C$3,' +
    '"Минулий місяць",EOMONTH(TODAY(),-1),' +
    '"Свій період",IF(' + D + '$K$3="",TODAY(),' + D + '$K$3),' +
    'TODAY())');
  c.getRange('B1:B2').setNumberFormat('yyyy-mm-dd');
  const inP = A + ',">="&$B$1,' + A + ',"<"&$B$2+1';

  // per day: leads and money received
  c.getRange('D1:F1').setValues([['Дата', 'Ліди', 'Зароблено']]);
  const days = 'SEQUENCE(MAX(1,MIN(366,$B$2-$B$1+1)),1,$B$1)';
  c.getRange('D2').setFormula('=' + days);
  c.getRange('E2').setFormula('=MAP(' + days + ',LAMBDA(d,COUNTIFS(' + A + ',">="&d,' + A + ',"<"&d+1)))');
  c.getRange('F2').setFormula('=MAP(' + days + ',LAMBDA(d,SUMIFS(' + I + ',' + A + ',">="&d,' + A + ',"<"&d+1,' + H + ',"Оплачено повністю")+0.5*SUMIFS(' + I + ',' + A + ',">="&d,' + A + ',"<"&d+1,' + H + ',"Аванс 50%")))');
  c.getRange('D2:D400').setNumberFormat('mmm d');

  // work status in the period
  c.getRange('H1:I1').setValues([['Статус роботи', 'Кількість']]);
  WORK.forEach(function (w, i) {
    c.getRange(2 + i, 8).setValue(w);
    c.getRange(2 + i, 9).setFormula('=COUNTIFS(' + inP + ',' + G + ',H' + (2 + i) + ')');
  });

  // services in the period
  c.getRange('K1:M1').setValues([['Послуга', 'Ліди', 'Зароблено']]);
  SERVICES.forEach(function (s, i) {
    const r = 2 + i;
    c.getRange(r, 11).setValue(s);
    c.getRange(r, 12).setFormula('=COUNTIFS(' + inP + ',' + E + ',K' + r + ')');
    c.getRange(r, 13).setFormula('=SUMIFS(' + I + ',' + inP + ',' + E + ',K' + r + ',' + H + ',"Оплачено повністю")+0.5*SUMIFS(' + I + ',' + inP + ',' + E + ',K' + r + ',' + H + ',"Аванс 50%")');
  });
  const ro = 2 + SERVICES.length;
  c.getRange(ro, 11).setValue('Інше');
  c.getRange(ro, 12).setFormula('=COUNTIFS(' + inP + ')-SUM(L2:L' + (ro - 1) + ')');
  c.getRange(ro, 13).setFormula('=SUMIFS(' + I + ',' + inP + ',' + H + ',"Оплачено повністю")+0.5*SUMIFS(' + I + ',' + inP + ',' + H + ',"Аванс 50%")-SUM(M2:M' + (ro - 1) + ')');
  return c;
}

/* ---------- dashboard ---------- */

function buildDashboard(ss, calc) {
  let d = ss.getSheetByName(DASH);
  if (d) { d.getCharts().forEach(function (x) { d.removeChart(x); }); d.clear(); d.clearConditionalFormatRules(); d.getRange(1, 1, d.getMaxRows(), d.getMaxColumns()).clearDataValidations().breakApart(); }
  else d = ss.insertSheet(DASH);
  d.setHiddenGridlines(true);
  d.setTabColor(ORANGE);
  if (d.getMaxColumns() < 17) d.insertColumnsAfter(d.getMaxColumns(), 17 - d.getMaxColumns());

  // columns: A margin | B C D card | E gap | F G H card | I gap | J K L card | M gap | N O P card | Q margin
  const W = { 1: 24, 5: 16, 9: 16, 13: 16, 17: 24 };
  for (let col = 1; col <= 17; col++) d.setColumnWidth(col, W[col] || 80);
  d.getRange(1, 1, 60, 17).setFontFamily('Arial').setFontColor('#242424').setVerticalAlignment('middle');

  const L = "'" + LEADS + "'!";
  const S = "'" + CALC + "'!$B$1";
  const E = "'" + CALC + "'!$B$2";
  const A = L + '$A$' + FIRST_ROW + ':$A';
  const G = L + '$G$' + FIRST_ROW + ':$G';
  const H = L + '$H$' + FIRST_ROW + ':$H';
  const I = L + '$I$' + FIRST_ROW + ':$I';
  const inP = A + ',">="&' + S + ',' + A + ',"<"&' + E + '+1';

  // title
  d.getRange('B1:P1').merge().setValue('  📊  BFIX — ДАШБОРД').setBackground(TEAL).setFontColor('#FFFFFF').setFontWeight('bold').setFontSize(16);
  d.setRowHeight(1, 46);
  d.setRowHeight(2, 14);

  // period controls
  d.setRowHeight(3, 32);
  d.getRange('B3').setValue('Період').setFontWeight('bold').setHorizontalAlignment('right');
  d.getRange('C3:E3').merge().setValue('Останні 30 днів')
    .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(PERIODS, true).setAllowInvalid(false).build())
    .setBackground('#FFFFFF').setFontWeight('bold').setHorizontalAlignment('center')
    .setBorder(true, true, true, true, false, false, PURPLE, SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
  const dateDv = SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).build();
  d.getRange('G3').setValue('Від').setHorizontalAlignment('right').setFontColor('#666666');
  d.getRange('H3:I3').merge().setDataValidation(dateDv).setNumberFormat('mmm d, yyyy').setHorizontalAlignment('center').setBackground('#FFFFFF')
    .setBorder(true, true, true, true, false, false, '#BDBDBD', SpreadsheetApp.BorderStyle.SOLID);
  d.getRange('J3').setValue('До').setHorizontalAlignment('right').setFontColor('#666666');
  d.getRange('K3:L3').merge().setDataValidation(dateDv).setNumberFormat('mmm d, yyyy').setHorizontalAlignment('center').setBackground('#FFFFFF')
    .setBorder(true, true, true, true, false, false, '#BDBDBD', SpreadsheetApp.BorderStyle.SOLID);
  d.getRange('N3:P3').merge().setFormula('=TEXT(' + S + ',"mmm d")&" – "&TEXT(' + E + ',"mmm d, yyyy")')
    .setHorizontalAlignment('right').setFontColor(PURPLE).setFontWeight('bold');
  d.getRange('B4:P4').merge().setValue('Для «Свій період» вкажіть дати «Від» і «До». Інші варіанти рахуються автоматично від сьогоднішньої дати.')
    .setFontSize(9).setFontColor('#8A8A8A').setHorizontalAlignment('left');
  d.setRowHeight(5, 14);

  // KPI cards
  const cards = [
    { col: 2, label: 'ЛІДИ ЗА ПЕРІОД', value: '=COUNTIFS(' + inP + ')', fmt: '0',
      sub: '="нових (статус «Лід»): "&COUNTIFS(' + inP + ',' + G + ',"Лід")' },
    { col: 6, label: 'КОНВЕРСІЯ', value: '=IFERROR(SUM(COUNTIFS(' + inP + ',' + G + ',{"Прийнято","В процесі","Виконано"}))/COUNTIFS(' + inP + '),0)', fmt: '0%',
      sub: '="прийнято + в процесі + виконано: "&SUM(COUNTIFS(' + inP + ',' + G + ',{"Прийнято","В процесі","Виконано"}))' },
    { col: 10, label: 'ВИКОНАНО ЗАМОВЛЕНЬ', value: '=COUNTIFS(' + inP + ',' + G + ',"Виконано")', fmt: '0',
      sub: '="на суму "&TEXT(SUMIFS(' + I + ',' + inP + ',' + G + ',"Виконано"),"$#,##0")' },
    { col: 14, label: 'ЗАРОБЛЕНО', value: '=SUMIFS(' + I + ',' + inP + ',' + H + ',"Оплачено повністю")+0.5*SUMIFS(' + I + ',' + inP + ',' + H + ',"Аванс 50%")', fmt: '$#,##0',
      sub: '="ще не оплачено: "&TEXT(SUMIFS(' + I + ',' + inP + ',' + H + ',"Не оплачено")+0.5*SUMIFS(' + I + ',' + inP + ',' + H + ',"Аванс 50%"),"$#,##0")' },
  ];
  d.setRowHeight(6, 30); d.setRowHeight(7, 62); d.setRowHeight(8, 28);
  cards.forEach(function (c, k) {
    d.getRange(6, c.col, 1, 3).merge().setValue(c.label).setBackground(k === 3 ? ORANGE : PURPLE).setFontColor('#FFFFFF')
      .setFontWeight('bold').setFontSize(9).setHorizontalAlignment('center');
    d.getRange(7, c.col, 1, 3).merge().setFormula(c.value).setNumberFormat(c.fmt).setBackground(CARD)
      .setFontSize(30).setFontWeight('bold').setHorizontalAlignment('center').setFontColor(k === 3 ? ORANGE : '#242424');
    d.getRange(8, c.col, 1, 3).merge().setFormula(c.sub).setBackground(CARD).setFontSize(9).setFontColor('#666666').setHorizontalAlignment('center');
  });
  d.setRowHeight(9, 18);

  // charts
  const opts = function (b, title) {
    return b.setOption('title', title).setOption('titleTextStyle', { color: '#242424', fontSize: 13, bold: true })
      .setOption('legend', { position: 'none' }).setOption('backgroundColor', '#FFFFFF')
      .setHiddenDimensionStrategy(Charts.ChartHiddenDimensionStrategy.SHOW_BOTH);
  };
  d.insertChart(opts(d.newChart().setChartType(Charts.ChartType.COLUMN).addRange(calc.getRange('D1:E400')).setNumHeaders(1), 'Ліди по днях')
    .setOption('colors', [PURPLE]).setOption('vAxis', { minValue: 0, format: '0' })
    .setOption('width', 586).setOption('height', 300).setPosition(10, 2, 0, 0).build());
  d.insertChart(opts(d.newChart().setChartType(Charts.ChartType.PIE).addRange(calc.getRange('H1:I6')).setNumHeaders(1), 'Статус роботи')
    .setOption('legend', { position: 'bottom' }).setOption('pieHole', 0.45)
    .setOption('colors', WORK.map(function (w) { return C_WORK[w][1]; }))
    .setOption('width', 412).setOption('height', 300).setPosition(10, 11, 4, 0).build());
  d.insertChart(opts(d.newChart().setChartType(Charts.ChartType.COLUMN).addRange(calc.getRange('D1:D400')).addRange(calc.getRange('F1:F400')).setNumHeaders(1), 'Зароблено по днях, $')
    .setOption('colors', [ORANGE]).setOption('vAxis', { minValue: 0, format: '$#,##0' })
    .setOption('width', 586).setOption('height', 300).setPosition(27, 2, 0, 0).build());

  // services table
  d.getRange('K27:P27').merge().setValue('ПОСЛУГИ ЗА ПЕРІОД').setBackground(PURPLE).setFontColor('#FFFFFF').setFontWeight('bold').setFontSize(9).setHorizontalAlignment('center');
  d.setRowHeight(27, 28);
  d.getRange('K28:L28').merge().setValue('Послуга').setFontWeight('bold');
  d.getRange('M28:N28').merge().setValue('Ліди').setFontWeight('bold').setHorizontalAlignment('center');
  d.getRange('O28:P28').merge().setValue('Зароблено').setFontWeight('bold').setHorizontalAlignment('right');
  const rows = SERVICES.length + 1;
  for (let i = 0; i < rows; i++) {
    const r = 29 + i, cr = 2 + i;
    d.getRange(r, 11, 1, 2).merge().setFormula("='" + CALC + "'!K" + cr);
    d.getRange(r, 13, 1, 2).merge().setFormula("='" + CALC + "'!L" + cr).setHorizontalAlignment('center').setNumberFormat('0');
    d.getRange(r, 15, 1, 2).merge().setFormula("='" + CALC + "'!M" + cr).setHorizontalAlignment('right').setNumberFormat('$#,##0');
    d.getRange(r, 11, 1, 6).setBackground(i % 2 ? '#F6F6F8' : '#FFFFFF');
  }
  d.getRange(28, 11, rows + 1, 6).setBorder(true, true, true, true, false, true, '#D6D6D6', SpreadsheetApp.BorderStyle.SOLID);

  d.getRange('K38:P39').merge().setValue('«Зароблено» = оплачено повністю + половина суми там, де «Аванс 50%». Дані рахуються за датою заявки.')
    .setFontSize(9).setFontColor('#8A8A8A').setWrap(true).setVerticalAlignment('top');
  d.setFrozenRows(0);
  return d;
}

/* ============================== helpers ============================== */

function safe(v) { v = String(v || ''); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function json(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }

/** Run from the editor to send a test lead to the sheet, e-mail and Telegram. */
function testLead() {
  const r = doPost({ parameter: { name: 'Test lead', phone: '+1 000 000 0000', email: '', topic: 'Caulking', message: 'If you see this, the form works.', page: 'test from the script editor' } });
  console.log(r.getContent());
}
