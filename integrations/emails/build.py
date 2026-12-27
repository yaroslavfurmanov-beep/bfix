"""Builds the BFIX reminder e-mails (table layout + inline styles, safe for Gmail / Outlook / Apple Mail).

    python3 build.py            -> writes *.html next to this file

Merge tags to replace in the sending tool:
    {{first_name}}       client's first name
    {{unsubscribe_url}}  unsubscribe link
"""
from pathlib import Path

SITE = 'https://yaroslavfurmanov-beep.github.io/bfix'
IMG = SITE + '/email'
PHONE = '+1 561 938 6333'
TEL = 'tel:+15619386333'
SMS = 'sms:+15619386333'
MAIL = 'servicebfix@gmail.com'
ADDRESS = '[Mailing address: street, city, FL ZIP]'  # placeholder — required in the footer of bulk e-mail in the US

OR, DARK, INK, GREY, BG, LINE = '#DE5222', '#242424', '#2E2E2E', '#666666', '#E6E6E6', '#D6D6D6'
FONT = "Inter,'Helvetica Neue',Helvetica,Arial,sans-serif"


def p(text, size=16, color=INK, mt=16, weight=400, lh=1.55):
    return f'<p style="margin:{mt}px 0 0;font-family:{FONT};font-size:{size}px;line-height:{lh};font-weight:{weight};color:{color};">{text}</p>'


def eyebrow(text, color=OR):
    return f'<p style="margin:0;font-family:{FONT};font-size:12px;line-height:1.3;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:{color};">{text}</p>'


def h1(a, b):
    return (f'<h1 style="margin:12px 0 0;font-family:{FONT};font-size:38px;line-height:1;font-weight:400;letter-spacing:-.04em;text-transform:uppercase;color:{INK};">'
            f'{a}<br><span style="font-weight:700;">{b}</span></h1>')


def h2(text):
    return f'<h2 style="margin:0;font-family:{FONT};font-size:22px;line-height:1.15;font-weight:700;letter-spacing:-.03em;text-transform:uppercase;color:{INK};">{text}</h2>'


def section(inner, pad='32px 40px 0', bg='#FFFFFF'):
    return f'<tr><td class="px" style="padding:{pad};background:{bg};">{inner}</td></tr>'


def button(label, href, bg=OR, color='#FFFFFF', border=None):
    b = f'border:2px solid {border};' if border else f'border:2px solid {bg};'
    return (f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="btn" style="margin:0;"><tr>'
            f'<td align="center" bgcolor="{bg}" style="background:{bg};{b}">'
            f'<a href="{href}" style="display:block;padding:15px 26px;font-family:{FONT};font-size:14px;line-height:1.2;font-weight:700;letter-spacing:.02em;text-transform:uppercase;color:{color};text-decoration:none;">{label}</a>'
            f'</td></tr></table>')


def cta(title, text):
    return section(
        f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="pxi" style="padding:32px;background:{DARK};">'
        f'<h2 style="margin:0;font-family:{FONT};font-size:24px;line-height:1.1;font-weight:700;letter-spacing:-.03em;text-transform:uppercase;color:#FFFFFF;">{title}</h2>'
        + p(text, 15, '#C9C9C9', 12)
        + f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:22px;"><tr>'
          f'<td class="stack" style="padding:0 10px 0 0;">{button("Call " + PHONE, TEL)}</td>'
          f'<td class="stack">{button("Send a text", SMS, DARK, "#FFFFFF", "#FFFFFF")}</td>'
          f'</tr></table>'
        + p(f'Or use the <a href="{SITE}/#contact" style="color:#FFFFFF;text-decoration:underline;">form on my site</a>. I reply the same day.', 13, '#A4A4A4', 16)
        + '</td></tr></table>', '32px 40px 0')


def checklist(items):
    rows = ''
    for i, (title, text) in enumerate(items):
        top = f'border-top:1px solid {LINE};' if i else ''
        rows += (f'<tr><td width="40" valign="top" style="padding:18px 0;{top}">'
                 f'<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="22" height="22" style="width:22px;height:22px;border:2px solid {OR};font-size:0;line-height:0;">&nbsp;</td></tr></table></td>'
                 f'<td valign="top" style="padding:18px 0;{top}">'
                 f'<p style="margin:0;font-family:{FONT};font-size:17px;line-height:1.25;font-weight:700;letter-spacing:-.02em;color:{INK};">{title}</p>'
                 + p(text, 15, GREY, 6, lh=1.5) + '</td></tr>')
    return f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">{rows}</table>'


def pair(a, b, la='Before', lb='After', alt=''):
    def cell(src, label, pad):
        return (f'<td class="half" width="50%" valign="top" style="padding:{pad};">'
                f'<img src="{IMG}/{src}" width="256" alt="{label}: {alt}" style="display:block;width:100%;max-width:100%;height:auto;border:0;">'
                f'<p style="margin:8px 0 0;font-family:{FONT};font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;text-align:center;color:{INK};">{label}</p></td>')
    return f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>{cell(a, la, "0 4px 0 0")}{cell(b, lb, "0 0 0 4px")}</tr></table>'


def email(subject, preheader, body, reason):
    return f'''<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>{subject}</title>
<!--[if !mso]><!--><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet"><!--<![endif]-->
<style>
  body {{ margin:0; padding:0; background:{BG}; -webkit-text-size-adjust:100%; }}
  img {{ -ms-interpolation-mode:bicubic; }}
  a {{ color:{OR}; }}
  @media (max-width:620px) {{
    .wrap {{ width:100% !important; }}
    .px {{ padding-left:20px !important; padding-right:20px !important; }}
    .pxi {{ padding:24px 20px !important; }}
    .stack {{ display:block !important; width:100% !important; padding:0 0 10px 0 !important; }}
    .btn {{ width:100% !important; }}
    h1 {{ font-size:30px !important; }}
  }}
</style>
</head>
<body style="margin:0;padding:0;background:{BG};">
<!-- subject: {subject} -->
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px;">{preheader}&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{BG}" style="background:{BG};"><tr><td align="center" style="padding:0 12px 32px;">
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">

<tr><td align="center" bgcolor="{DARK}" style="background:{DARK};padding:0 0 18px;">
  <a href="{SITE}/"><img src="{IMG}/logo.png" width="110" height="70" alt="BFIX Service" style="display:block;border:0;width:110px;height:70px;"></a>
</td></tr>

{body}

<tr><td class="px" style="padding:32px 40px 36px;background:#FFFFFF;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid {LINE};padding-top:24px;">
  {p("Bogdan Furman", 16, INK, 0, 700)}
  {p("BFIX Service · one handyman, South Florida", 14, GREY, 2)}
  {p(f'<a href="{TEL}" style="color:{INK};text-decoration:none;">{PHONE}</a> · <a href="mailto:{MAIL}" style="color:{INK};text-decoration:none;">{MAIL}</a>', 14, INK, 2)}
  </td></tr></table>
</td></tr>

<tr><td class="px" align="center" style="padding:22px 40px 0;">
  {p(reason, 12, '#8A8A8A', 0, lh=1.5)}
  {p(f'BFIX Service · {ADDRESS}', 12, '#8A8A8A', 6, lh=1.5)}
  {p('<a href="{{unsubscribe_url}}" style="color:#8A8A8A;text-decoration:underline;">Unsubscribe</a>', 12, '#8A8A8A', 6)}
</td></tr>

</table>
</td></tr></table>
</body>
</html>
'''


# ------------------------------------------------------------------ 1. caulking & sealing — Q1 (dry season)
caulk_body = (
    section(eyebrow('Caulking &amp; sealing · seasonal check') + h1('Five minutes', 'with your caulk')
            + p('Hi {{first_name}},')
            + p('It has been a few months since I caulked at your place. This is the dry part of the year in Florida, which makes it the right time for a quick look: joints are dry, problems are easy to see, and anything that needs redoing cures properly.')
            + p('Here is what I check on my own jobs. It takes about five minutes.'))
    + section(checklist([
        ('Press along the tub and shower line', 'Run a fingernail along the whole bead. It should feel firm and stay put. If it lifts, moves or feels hollow anywhere, water is getting behind it.'),
        ('Look for dark spots that come back', 'Spots that return a week after cleaning are growing under the caulk, not on it. Cleaning will not fix those.'),
        ('Check the corners and the bottom row of tile', 'Corners move the most. Hairline cracks or a gap you can see into are the first places a line fails.'),
        ('Walk the outside of your windows and doors', 'Look for cracked, shrunken or missing sealant, especially on the sides that get afternoon sun. Those gaps are where summer rain gets in.'),
        ('Kitchen sink and countertop edge', 'The line behind the faucet stays wet. If it is dark or pulling away from the wall, it is due.'),
    ]), '8px 40px 0')
    + section(h2('What a fresh line looks like') + '<div style="height:16px;line-height:16px;font-size:0;">&nbsp;</div>'
              + pair('tub-before.jpg', 'tub-after.jpg', alt='bathtub caulk line')
              + p('Old bead cut out completely, joint cleaned and dried, new silicone in one clean line.', 14, GREY, 12))
    + cta('Found something?', 'Tell me what you saw and where. I will send a written price before any work starts, and we agree on a day that suits you.')
    + section(p('If everything is tight and clean, you are set until the next check. I will remind you in three months.', 15, GREY, 0), '24px 40px 0')
)

# ------------------------------------------------------------------ 2. summer-ready checklist (send in spring)
summer_body = (
    f'<tr><td style="background:#FFFFFF;"><img src="{IMG}/house.jpg" width="600" alt="A finished home exterior" style="display:block;width:100%;max-width:600px;height:auto;border:0;"></td></tr>'
    + section(eyebrow('Before the rainy season') + h1('The summer-ready', 'home checklist')
              + p('Hi {{first_name}},')
              + p('Summer in Florida means daily rain, heat and humidity from about June to October. Small things that are fine in spring become repairs by August.')
              + p('Walk through this list once now, and you can spend the summer on something better than your house. It takes about 20 minutes.'))
    + section(checklist([
        ('Sealant around windows and doors', 'From the outside, look for cracked or missing caulk. This is the most common way rain finds its way into a wall.'),
        ('Tub, shower and sink lines', 'Humidity goes up in summer and mildew follows. A bead that is dark or lifting now will not get better by itself.'),
        ('Exterior paint', 'Peeling, blisters or bare spots on wood and stucco let water in. Check under windows and near the ground first.'),
        ('Deck, fence and railings', 'Step on every board and push on every railing. Soft, loose or split wood should be replaced before it is wet for four months.'),
        ('Exterior doors and sliders', 'They should close, latch and seal without a fight. Look at the weatherstripping and the threshold.'),
        ('Patio, walkway and pool deck', 'Dark film on pavers and concrete turns slippery in the rain. A pressure wash before summer takes care of it.'),
        ('Ceilings and the top corners of walls', 'A faint stain is an early warning. Find out where it comes from while it is still dry outside.'),
    ]), '8px 40px 0')
    + section(h2('Two recent jobs') + '<div style="height:16px;line-height:16px;font-size:0;">&nbsp;</div>'
              + pair('deck-after.jpg', 'wash-after.jpg', 'Deck restored', 'Walkway washed', 'finished job'))
    + cta('Ticked a box you cannot fix yourself?', 'Send me the list of what you found. One visit, a written price before any work starts, and a day we agree on.')
    + section(p('Nothing to fix? Good. Keep the list for next spring.', 15, GREY, 0), '24px 40px 0')
)

OUT = Path(__file__).parent
EMAILS = {
    'caulking-q1-dry-season.html': ('A five-minute caulk check for your home', 'Five quick checks while it is dry outside. No tools needed.', caulk_body,
                                    'You are getting this because I did caulking work at your home.'),
    'summer-ready-checklist.html': ('Your summer-ready home checklist', 'Seven things to look at before the rainy season starts.', summer_body,
                                    'You are getting this because I did work at your home.'),
}
for name, (subject, pre, body, reason) in EMAILS.items():
    (OUT / name).write_text(email(subject, pre, body, reason), encoding='utf-8')
    print(name, 'subject:', subject)
