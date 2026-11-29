/**
 * BFIX — leads from the website form.
 *
 * Every request from the form on the site:
 *   1. is added as a row to the "Leads" sheet of this spreadsheet,
 *   2. is sent by e-mail to NOTIFY_EMAIL,
 *   3. is sent to the Telegram chat TG_CHAT_ID by the bot TG_TOKEN.
 *
 * Settings live in Project Settings → Script properties (not in this code):
 *   TG_TOKEN      bot token from @BotFather
 *   TG_CHAT_ID    chat / group id the bot posts to
 *   NOTIFY_EMAIL  where the e-mail copy goes (several: comma separated)
 *
 * Deploy: Deploy → New deployment → Web app,
 *   Execute as: Me,  Who has access: Anyone.
 * Put the Web app URL into src/data/site.ts (leadsEndpoint) on the website.
 */

const SHEET_NAME = 'Leads';
const HEADERS = ['Date', 'Name', 'Phone', 'E-mail', 'Interested in', 'Message', 'Page', 'Status'];
const LIMITS = { name: 120, phone: 40, email: 160, topic: 160, message: 3000, page: 300 };

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};

    // spam: the hidden "company" field is empty for people, bots fill it in
    if (p.company) return json({ ok: true });

    const lead = {};
    Object.keys(LIMITS).forEach(function (k) {
      lead[k] = String(p[k] || '').trim().slice(0, LIMITS[k]);
    });
    if (!lead.name || !lead.phone) return json({ ok: false, error: 'name and phone are required' });

    // the same phone more than 3 times in 10 minutes is ignored
    const cache = CacheService.getScriptCache();
    const key = 'p_' + lead.phone.replace(/\D/g, '');
    const n = Number(cache.get(key) || 0);
    if (n >= 3) return json({ ok: true });
    cache.put(key, String(n + 1), 600);

    const date = new Date();
    saveRow(date, lead);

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

// opening the Web app URL in a browser just says it works
function doGet() {
  return json({ ok: true, service: 'BFIX leads' });
}

function saveRow(date, lead) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#DE5222').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
    sh.setColumnWidths(1, HEADERS.length, 160);
    sh.setColumnWidth(6, 360);
  }
  // leading ' keeps phone numbers and anything starting with = + - @ as plain text
  const safe = function (v) { return /^[=+\-@]/.test(v) ? "'" + v : v; };
  sh.appendRow([date, safe(lead.name), "'" + lead.phone, safe(lead.email), safe(lead.topic), safe(lead.message), lead.page, 'New']);
}

function sendTelegram(lead) {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('TG_TOKEN');
  const chat = props.getProperty('TG_CHAT_ID');
  if (!token || !chat) return;

  const lines = [
    '🛠 <b>New request from the website</b>',
    '',
    '<b>Name:</b> ' + esc(lead.name),
    '<b>Phone:</b> ' + esc(lead.phone),
  ];
  if (lead.email) lines.push('<b>E-mail:</b> ' + esc(lead.email));
  if (lead.topic) lines.push('<b>Interested in:</b> ' + esc(lead.topic));
  if (lead.message) lines.push('', esc(lead.message));
  if (lead.page) lines.push('', '<i>' + esc(lead.page) + '</i>');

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
  const rows = [
    ['Name', lead.name], ['Phone', lead.phone], ['E-mail', lead.email],
    ['Interested in', lead.topic], ['Message', lead.message], ['Page', lead.page],
  ].filter(function (r) { return r[1]; });

  const html =
    '<div style="font-family:Arial,sans-serif;font-size:15px;color:#2E2E2E">' +
    '<h2 style="margin:0 0 12px;color:#DE5222">New request from the website</h2>' +
    '<table cellpadding="6" style="border-collapse:collapse">' +
    rows.map(function (r) {
      return '<tr><td style="color:#666;vertical-align:top"><b>' + r[0] + '</b></td><td>' + esc(r[1]).replace(/\n/g, '<br>') + '</td></tr>';
    }).join('') +
    '</table>' +
    '<p style="color:#666;font-size:13px">' + date.toLocaleString('en-US', { timeZone: 'America/New_York' }) + ' (Florida time)</p></div>';

  MailApp.sendEmail({
    to: to,
    subject: 'BFIX: new request — ' + lead.name + (lead.topic ? ' (' + lead.topic + ')' : ''),
    htmlBody: html,
    replyTo: /@/.test(lead.email) ? lead.email : undefined,
    name: 'BFIX website',
  });
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor: gives the script its permissions and sends a test lead everywhere. */
function testLead() {
  const r = doPost({ parameter: { name: 'Test lead', phone: '+1 000 000 0000', email: '', topic: 'Test', message: 'If you see this, the form works.', page: 'test from the script editor' } });
  console.log(r.getContent());
}
