#!/usr/bin/env python3
"""Makes the short addresses (/oria, /crm ...) from index.html. Run it after every change:  python3 tools/build.py

index.html is the only page you edit. For each line in ROUTES this writes <word>.html, which GitHub Pages serves at /<word>:
that part of the page alone, with its own title, description and share picture. Visitors then get the rest of the page
around it at once (assets/page.html), so it is still one page that scrolls. It also writes routes.js, sitemap.xml,
robots.txt and 404.html, and renews the ?v= on the css and js."""
import re, json, html, hashlib, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SITE = 'https://flyboiilii-ai.github.io'
# word, id of the part, section it sits in (None = itself), address search should list (None = its own), title, description, share picture
ROUTES = [
 ('', 'top', None, None, None, None, None),
 ('challenge', 'challenge', None, None, 'Selling $50,000 of websites, one a day · Hady Ashraf', "Hady Ashraf builds a business's website before anyone asks, one a day, starting with dental clinics. See Day 1, the newest three and the full list.", 'challenge'),
 ('websites', 'challenge-all', 'challenge', 'challenge', 'Every website in the $50,000 challenge · Hady Ashraf', 'Every website of the $50,000 challenge so far, by kind of business, with a link to each one.', 'challenge'),
 ('credits', 'credits', None, '', 'Credits · Hady Ashraf', 'Strategy, identity, AI film, websites, CRMs, AI agents and growth: the whole studio is one person.', None),
 ('work', 'work', None, '', 'Selected work, 2026 · Hady Ashraf', 'Six case studies by Hady Ashraf: Escape Away, Camel Solutions, El Hoshy Dental, JobPilot, ORIA Jewel and Sandra.', None),
 ('escape', 'escape', None, None, 'Escape Away: hospitality website and booking system · Hady Ashraf', 'Brand strategy, an English and Arabic website and the booking system behind it, for a company managing 400+ furnished homes in Egypt.', 'escape'),
 ('camel', 'camel', None, None, 'Camel Solutions: truck dispatch website and CRM · Hady Ashraf', 'A new eight-page website and an AI-integrated CRM for a truck dispatch company, both delivered in under 24 hours.', 'camel'),
 ('hoshy', 'hoshy', None, None, 'El Hoshy Dental: clinic website with 3D treatments · Hady Ashraf', 'A dental clinic website where a veneer, an implant, aligners and a full-mouth restoration explain themselves in 3D, in English and Arabic.', 'hoshy'),
 ('jobpilot', 'jobpilot', None, None, 'JobPilot: an AI agent that applies for jobs · Hady Ashraf', "A desktop AI agent that reads job channels, scores each job with its reasons, writes a tailored CV and blocks any claim it can't back up.", 'jobpilot'),
 ('oria', 'oria', None, None, 'ORIA Jewel: jewellery brand identity and AI campaigns · Hady Ashraf', 'Strategy, a 13-spread brand system, and every campaign image and video made with AI, for a jewellery brand with no photoshoot budget.', 'oria'),
 ('sandra', 'sandra', None, None, 'Sandra: AI voice agent in Egyptian Arabic · Hady Ashraf', 'An AI voice agent that calls real-estate leads in Egyptian Arabic, asks the right questions and hands sales a clean record.', 'sandra'),
 ('crm', 'crm', None, None, 'Custom CRM and booking systems · Hady Ashraf', 'Two systems built to fit: bookings and accounts for a hospitality company with 400+ homes, and an AI-integrated CRM for a truck dispatcher.', 'crm'),
 ('booking', 'crm-escape', 'crm', 'crm', 'The Escape Away booking system · Hady Ashraf', 'Bookings and accounts on one screen, with an alert when two stays clash.', 'crm'),
 ('dispatch', 'crm-camel', 'crm', 'crm', 'Dispatch OS, the Camel Solutions CRM · Hady Ashraf', 'An AI-integrated CRM for a truck-dispatch company, delivered with its website in under 24 hours.', 'crm'),
 ('builds', 'builds', None, '', 'More builds · Hady Ashraf', 'Two websites and a product photo system: Obour Villa, DJ Dizzy and ICE EG.', None),
 ('villa', 'villa', None, None, 'Obour Villa: property sales website · Hady Ashraf', 'An English and Arabic sales website for a villa compound in Obour City, Cairo, with a form that qualifies buyers before it opens WhatsApp.', 'villa'),
 ('dizzy', 'dizzy', None, None, 'DJ Dizzy: booking website for a Cairo DJ · Hady Ashraf', 'A one-page DJ website with a photo that twists as you scroll, and bookings through WhatsApp or a form.', 'dizzy'),
 ('ice', 'ice', None, None, 'AI product photos for ICE EG jewellery · Hady Ashraf', "Suppliers' phone photos turned into a matching set of studio product images with AI, for a jewellery store.", 'ice'),
 ('growth', 'growth', None, '', 'Organic growth, no paid media · Hady Ashraf', '50M+ organic impressions on a page grown in under a year, with no paid media.', None),
 ('ugc', 'ugc', None, None, 'UGC videos for businesses, in Egyptian Arabic · Hady Ashraf', 'Hady Ashraf writes, films and edits UGC videos for businesses. Watch three editing styles: paper cut-out, bright studio and drawn in light.', 'ugc'),
 ('videos', 'reel', None, None, 'AI music video, ads and UGC clips · Hady Ashraf', 'The UBER music video for MUBHVM, plus AI-made ads, UGC-style clips and avatar videos. No filming.', 'videos'),
 ('founder', 'founder', None, '', 'Three brands, one founder · Hady Ashraf', 'ICE EG jewellery, the ICE Smart Solutions AI agency and the ICE Music Records label.', None),
 ('about', 'about', None, '', 'About Hady Ashraf · Brand, AI and websites, Cairo', 'Ten years in marketing and content: experience, education, languages and the tools Hady Ashraf works with.', None),
 ('contact', 'contact', None, '', 'Contact Hady Ashraf', 'Brand, content, growth, a website or an AI system. Based in Cairo, available within a week.', None),
 ('legal', 'legal', None, None, 'Terms, privacy and refunds · Hady Ashraf Ibrahim', 'Terms and Conditions, Privacy Policy, and Exchange and Refund Policy for Hady Ashraf Ibrahim.', None),
 ('terms', 'terms', 'legal', 'legal', 'Terms and Conditions · Hady Ashraf Ibrahim', 'The terms for services by Hady Ashraf Ibrahim.', None),
 ('privacy', 'privacy', 'legal', 'legal', 'Privacy Policy · Hady Ashraf Ibrahim', 'How Hady Ashraf Ibrahim collects, uses and protects your personal information.', None),
 ('refund', 'refund', 'legal', 'legal', 'Exchange and Refund Policy · Hady Ashraf Ibrahim', 'How cancellations, revisions and refunds work with Hady Ashraf Ibrahim.', None),
]
def read(p): return open(p, encoding='utf-8').read()
def write(p, s): open(p, 'w', encoding='utf-8').write(s)
e = lambda s: html.escape(s, quote=True)

s = read('index.html')
HOME = html.unescape(re.search(r'<title>(.*?)</title>', s)[1])
ids = re.findall(r'\sid="([^"]+)"', s)
assert len(ids) == len(set(ids)), 'an id is used twice'
for w, i, *_ in ROUTES: assert i in ids, i
left = set(re.findall(r'href="/([a-z]*)"', s)) - {r[0] for r in ROUTES}
assert not left, f'links with no address: {left}'

write('assets/js/routes.js', '/* Made by tools/build.py. The short address of each part of the page. */\nwindow.ROUTES = ' +
      json.dumps([{'path': '/' + w, 'id': i, 'title': t or HOME} for w, i, _, _, t, _, _ in ROUTES], ensure_ascii=False, indent=1) + ';\n')

# one version for every css and js file, from what is in them
V = hashlib.sha1(''.join(read(p) for p in ['assets/css/site.css'] + ['assets/js/' + f for f in sorted(os.listdir('assets/js'))]).encode()).hexdigest()[:8]
s = re.sub(r'(/assets/(?:css|js)/[\w.-]+\.(?:css|js))(?:\?v=\w+)?"', rf'\1?v={V}"', s)
write('index.html', s)

def element(src, i):
    """the whole element with this id"""
    m = re.search(rf'<(\w+)\b[^>]*\sid="{re.escape(i)}"[^>]*>', src); tag = m[1]; depth = 0
    for t in re.finditer(rf'<(/?){tag}\b[^>]*>', src[m.start():]):
        depth += -1 if t[1] else 1
        if not depth: return src[m.start():m.start() + t.end()]
    raise ValueError(i)

cut = s.index('<!-- ============================== HERO'); end = s.index('<script src="/assets/vendor/gsap.min.js"')
start = s.index('<body>'); scripts = s[end:s.index('</body>')]
chrome, rest = s[start:cut], s[cut:end]
write('assets/page.html', rest.strip() + '\n')
P = hashlib.sha1(rest.encode()).hexdigest()[:8]
files = re.findall(r'<script src="([^"]+)" defer>', scripts); module = re.search(r'<script type="module" src="([^"]+)"', scripts)[1]
importmap = re.search(r'<script type="importmap">.*?</script>', scripts)[0]

def meta(head, name, value):
    n = re.subn(rf'(<meta (?:name|property)="{re.escape(name)}" content=")[^"]*(")', lambda m: m[1] + e(value) + m[2], head); assert n[1] == 1, name; return n[0]

head0 = s[:start]; listed = []
for w, i, inside, canon, title, desc, pic in ROUTES:
    url = SITE + '/' + w
    if canon is None: listed.append(url)
    if not w: continue
    canon_url = SITE + '/' + (w if canon is None else canon)
    h = re.sub(r'<title>.*?</title>', lambda m: f'<title>{e(title)}</title>', head0)
    h = meta(h, 'description', desc)
    h = h.replace(f'<link rel="canonical" href="{SITE}/">', f'<link rel="canonical" href="{canon_url}">')
    h = meta(meta(meta(h, 'og:title', title), 'og:description', desc), 'og:url', canon_url)
    h = meta(meta(meta(h, 'twitter:title', title), 'twitter:description', desc), 'og:type', 'website')
    if pic:
        img = f'{SITE}/assets/og/{pic}.jpg'; assert os.path.exists(f'assets/og/{pic}.jpg'), pic
        h = meta(meta(meta(h, 'og:image', img), 'twitter:image', img), 'og:image:alt', title)
    if canon is None and w != 'legal':
        ld = {'@context': 'https://schema.org', '@graph': [
            {'@type': 'CreativeWork', 'name': title.rsplit(' · ', 1)[0], 'description': desc, 'url': url, 'author': {'@type': 'Person', 'name': 'Hady Ashraf', 'url': SITE + '/'}, **({'image': img} if pic else {})},
            {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Hady Ashraf', 'item': SITE + '/'}, {'@type': 'ListItem', 'position': 2, 'name': title.split(':')[0].rsplit(' · ', 1)[0], 'item': url}]}]}
        h = h.replace('</head>', '<script type="application/ld+json">\n' + json.dumps(ld, ensure_ascii=False) + '\n</script>\n</head>')
    h = h.replace('</head>', f'<link rel="preload" href="/assets/page.html?v={P}" as="fetch" crossorigin>\n</head>')
    part = element(rest, inside or i); own = inside or i
    if own in ('villa', 'dizzy', 'ice'):  # a card: give it its section's ground
        part = f'<section class="sec builds t-kohl"><div class="wrap"><div class="builds-grid">{part}</div></div></section>'
    m = re.search(r'<h([23])\b([^>]*)>(.*?)</h\1>', part, re.S)
    if w in ('terms', 'privacy', 'refund'): m = re.search(r'<h([23])\b([^>]*)>(.*?)</h\1>', part, re.S)
    part = part[:m.start()] + f'<h1 data-h="h{m[1]}"{m[2]}>{m[3]}</h1>' + part[m.end():]
    if own == 'contact' or own == 'legal': body = f'<div data-slim><main id="main"></main>{part}</div>'
    else: body = f'<div data-slim><main id="main">{part}</main></div>'
    boot = '''<noscript><p style="padding:32px 24px"><a class="link" href="/">See the whole portfolio</a></p></noscript>
<script>
/* this part is on screen already: bring the rest of the page around it, keep the place, then start the page's scripts */
(function () {
  var d = document, own = d.getElementById(%s), at = d.getElementById(%s);
  function place() { var s = at.closest("[hidden]"); if (!s) scrollTo(0, at.getBoundingClientRect().top + scrollY - (at.matches(".sec") ? 0 : 96)); }
  function start() {
    %s.forEach(function (src) { var s = d.createElement("script"); s.src = src; s.async = false; d.body.appendChild(s); });
    var m = d.createElement("script"); m.type = "module"; m.src = %s; d.body.appendChild(m);
  }
  own.setAttribute("data-still", "");
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (at !== own) place();
  fetch("/assets/page.html?v=%s").then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
    var page = new DOMParser().parseFromString(t, "text/html"), twin = page.getElementById(own.id), h = own.querySelector("[data-h]");
    if (h) { var i = [].indexOf.call(own.querySelectorAll("h1,h2,h3"), h), b = twin.querySelectorAll("h1,h2,h3")[i]; h.replaceWith(d.importNode(b, true)); }
    twin.replaceWith(own);
    var all = d.createDocumentFragment(); while (page.body.firstChild) all.appendChild(page.body.firstChild);
    d.querySelector("[data-slim]").replaceWith(all); place();
  }).catch(function () {}).then(start);
})();
</script>
''' % (json.dumps(own), json.dumps(i), json.dumps(files), json.dumps(module), P)
    write(w + '.html', h + chrome + body + '\n' + importmap + '\n' + boot + '</body>\n</html>\n')

write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{u}</loc></url>\n' for u in listed) + '</urlset>\n')
# page.html only repeats the home page, so search engines read each address as its own part
write('robots.txt', f'User-agent: *\nDisallow: /assets/page.html\n\nSitemap: {SITE}/sitemap.xml\n')
write('404.html', f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page not found · Hady Ashraf</title>
<script>
/* /oria/, /ORIA and /oria.html still open /oria */
(function () {{
  var words = {json.dumps([r[0] for r in ROUTES if r[0]])}, p = location.pathname.toLowerCase().replace(/^\\/+|\\/+$/g, "").replace(/\\.html$/, "");
  if (words.indexOf(p) > -1 && "/" + p !== location.pathname) location.replace("/" + p + location.search + location.hash);
}})();
</script>
<style>body{{margin:0;min-height:100vh;display:grid;place-content:center;gap:14px;padding:24px;background:#0C0D11;color:#ECEAE4;font:400 18px/1.6 system-ui,Arial,sans-serif}}a{{color:#8AA2FF}}</style>
</head>
<body><p>This page doesn't exist.</p><p><a href="/">Go to Hady Ashraf's portfolio</a></p></body>
</html>
''')
print(len(ROUTES) - 1, 'addresses,', len(listed), 'in the sitemap, version', V)
