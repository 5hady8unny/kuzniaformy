#!/usr/bin/env python3
"""Kuźnia Formy — buduje PWA (iPhone / przeglądarka) z /workspace/newapp/app/site do /workspace/newapp/pwa.
Źródła aplikacji nie są modyfikowane — poprawki webowe nakładane są na kopię. Pełne filmy (z partnerem, rozgrzewki) są w PWA,
więc ten sam katalog na GitHub Pages służy też jako Pakiet wideo dla APK standard (KF_PACK.url)."""
import os, re, shutil, json, hashlib
from PIL import Image
SRC = '/workspace/newapp/app/site'; OUT = '/workspace/newapp/pwa'; TOOLS = '/workspace/newapp/release-tools/pwa-tools'
BRAND = '/workspace/newapp/brand'
VERSION = '1.0.0'

if os.path.exists(OUT): shutil.rmtree(OUT)
shutil.copytree(SRC, OUT)
def rd(p): return open(os.path.join(OUT, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(OUT, p), 'w', encoding='utf-8').write(s)
def sub1(s, old, new, label):
    assert old in s, 'brak fragmentu: ' + label
    return s.replace(old, new, 1)

wr('js/build.js', 'window.KF_BUILD = { pack: "local", v: "' + VERSION + '-web" };\n')

# ---------- ikony ----------
os.makedirs(OUT + '/img/icons', exist_ok=True)
sq = Image.open(BRAND + '/ikona-512.png').convert('RGBA')
bg = sq.getpixel((256, 4))[:3]
def icon(size):
    b = Image.new('RGB', (size, size), bg); i = sq.resize((size, size), Image.LANCZOS); b.paste(i, (0, 0), i); return b
for n, s in (('apple-touch-icon.png', 180), ('img/icons/icon-180.png', 180), ('img/icons/favicon-32.png', 32)): icon(s).save(os.path.join(OUT, n), optimize=True)

# ---------- ekrany startowe iOS (kremowe tło, ikona, napis) ----------
os.makedirs(OUT + '/img/startup', exist_ok=True)
rnd = Image.open(BRAND + '/ikona-512-zaokraglona.png').convert('RGBA'); wm = Image.open(BRAND + '/wordmark-jasne.png').convert('RGBA')
tags = ''
for w, h, d in ((375, 667, 2), (375, 812, 3), (390, 844, 3), (393, 852, 3), (414, 896, 2), (430, 932, 3)):
    W, H = w * d, h * d
    im = Image.new('RGB', (W, H), (0xF2, 0xEE, 0xE6))
    s = int(W * 0.3); ic = rnd.resize((s, s), Image.LANCZOS); y = int(H * 0.38) - s // 2
    im.paste(ic, ((W - s) // 2, y), ic)
    ww = int(W * 0.62); wmi = wm.resize((ww, int(wm.size[1] * ww / wm.size[0])), Image.LANCZOS)
    im.paste(wmi, ((W - ww) // 2, y + s + int(W * 0.06)), wmi)
    f = f'{w}x{h}@{d}.jpg'; im.save(OUT + '/img/startup/' + f, quality=86, optimize=True)
    tags += f'<link rel="apple-touch-startup-image" href="img/startup/{f}" media="(device-width: {w}px) and (device-height: {h}px) and (-webkit-device-pixel-ratio: {d}) and (orientation: portrait)">\n'

HEAD = '''<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Kuźnia Formy">
<meta name="format-detection" content="telephone=no">
<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="32x32" href="img/icons/favicon-32.png">
''' + tags.rstrip('\n')

# ---------- index.html ----------
h = rd('index.html')
h = sub1(h, '<link rel="manifest" href="manifest.webmanifest">', '<link rel="manifest" href="manifest.webmanifest">\n' + HEAD, 'manifest')
h = sub1(h, '<link rel="stylesheet" href="css/assistant.css">', '<link rel="stylesheet" href="css/assistant.css">\n<link rel="stylesheet" href="css/web.css">', 'css')
h = sub1(h, '<script src="js/ai.js"></script>', '<script src="js/web.js"></script>\n<script src="js/ai.js"></script>', 'web.js')
wr('index.html', h)
# ---------- kreator.html: manifest, ikony, service worker ----------
k = rd('kreator.html')
k = sub1(k, '<link rel="icon" href="img/favicon.svg" type="image/svg+xml">', '<link rel="icon" href="img/favicon.svg" type="image/svg+xml">\n<link rel="manifest" href="manifest.webmanifest">\n' + HEAD, 'kreator head')
k = sub1(k, '</body>', '<script src="js/web.js"></script>\n</body>', 'kreator web.js')
wr('kreator.html', k)
shutil.copy(TOOLS + '/web.css', OUT + '/css/web.css'); shutil.copy(TOOLS + '/web.js', OUT + '/js/web.js')

# ---------- manifest ----------
m = json.load(open(OUT + '/manifest.webmanifest', encoding='utf-8'))
m['categories'] = ['health', 'fitness', 'lifestyle']
m['icons'] = [{'src': 'img/icons/icon-180.png', 'sizes': '180x180', 'type': 'image/png'}] + [i for i in m['icons']]
json.dump(m, open(OUT + '/manifest.webmanifest', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

# ---------- assistant.js: odpowiedniki webowe ----------
a = rd('js/assistant.js')
a = sub1(a, 'const VOICE = () => A.mode === "voice";',
 'function WEBV() { return !NB() && !(window.TWWEB && window.TWWEB.voiceOK); } // przeglądarka bez rozpoznawania/syntezy mowy\n  const WEBTTS = () => !!NB() || !!(window.TWWEB && window.TWWEB.ttsOK);\n  const VOICE = () => A.mode === "voice" && !WEBV();', 'VOICE')
mm = re.search(r'\n(      <div class="row static col"><span class="rtx"><b>Tryb rozmowy</b>.*?)\n', a); assert mm, 'tryb rozmowy'
line = mm.group(1)
a = a.replace(line, '      ${WEBV() ? \'<div class="row static"><span class="rtx"><b>Rozmowa</b><small class="as-web-note">Rozmowa głosowa nie jest dostępna w tej przeglądarce (brak rozpoznawania lub syntezy mowy) — piszesz z trenerem w czacie.</small></span></div>\' : `' + line.strip() + '`}', 1)
mm = re.search(r'      \$\{tog\("voice",.*?\)\}\n', a); assert mm, 'tog voice'
a = a.replace(mm.group(0), '      ${WEBTTS() ? ' + mm.group(0).strip()[2:-1] + ' : ""}\n', 1)
mm = re.search(r'      \$\{tog\("overlay",.*?!ovAvail\(\)\)\}\n', a); assert mm, 'tog overlay'
a = a.replace(mm.group(0), '      ${NB() ? ' + mm.group(0).strip()[2:-1] + ' : \'<div class="row static"><span class="rtx"><b>Trener poza aplikacją</b><small class="as-web-note">Pływająca postać nad innymi aplikacjami i mikrofon w tle działają tylko w aplikacji na Androida. W przeglądarce trener jest aktywny w otwartej aplikacji.</small></span></div>\'}\n', 1)
a = sub1(a, 'if (a === "paste") { AI.readClipboard().then((c) => aiSaveKey(c)); }',
 'if (a === "paste") { AI.readClipboard().then((c) => { if (c && String(c).trim()) { aiSaveKey(c); return; } const d = document.querySelector("details.ai-man"); if (d) { d.open = true; const k = document.getElementById("ai-key"); if (k) { k.focus(); } } aiMsg("Nie udało się odczytać schowka (przeglądarka mogła odmówić dostępu albo schowek jest pusty). Wklej klucz w polu „Wpisz klucz ręcznie” i dotknij „Zapisz i sprawdź”.", "err"); }); }', 'paste')
a = sub1(a, 'Klucz zapisany na tym urządzeniu (szyfrowany, nie opuszcza telefonu poza zapytaniami do usługi).',
 'Klucz zapisany w tej przeglądarce (pamięć lokalna tylko na tym urządzeniu; wysyłany jest wyłącznie do wybranej usługi AI).', 'state1')
a = sub1(a, 'Klucz zapisany na tym urządzeniu (szyfrowany).', 'Klucz zapisany w tej przeglądarce (tylko na tym urządzeniu).', 'state2')
wr('js/assistant.js', a)

# ---------- service worker ----------
files = sorted(os.path.relpath(os.path.join(d, f), OUT).replace(os.sep, '/') for d, _, fs in os.walk(OUT) for f in fs)
core = ['./', 'index.html', 'kreator.html', 'manifest.webmanifest', 'apple-touch-icon.png', 'css/style.css', 'css/arena.css', 'css/assistant.css', 'css/web.css',
        'js/web.js', 'js/build.js', 'js/voicelines.js', 'js/ai.js', 'js/app.js', 'js/assistant.js', 'js/data.js', 'js/ex.js', 'js/mma2.js', 'js/videos.js',
        'js/kf-manifest.js', 'js/kf-char.js', 'js/kreator.js', 'img/favicon.svg', 'img/icon-192.png', 'img/icon-512.png']
core += [f for f in files if f.startswith('fonts/') and f.endswith('.woff2')]
core = [c for c in core if c == './' or c in files]
warm = [f for f in files if f.startswith(('img/kf/', 'img/ex/', 'img/food/', 'img/warm/')) or (f.startswith('img/') and f.endswith('.webp') and f.count('/') == 1)]
hh = hashlib.sha1()
for f in files:
    if f == 'sw.js': continue
    hh.update(f.encode()); hh.update(open(os.path.join(OUT, f), 'rb').read())
ver = VERSION + '-' + hh.hexdigest()[:8]
sw = open(TOOLS + '/sw.tpl.js', encoding='utf-8').read().replace('__VERSION__', ver).replace('__CORE__', json.dumps(core)).replace('__WARM__', json.dumps(warm))
wr('sw.js', sw)
open(OUT + '/.nojekyll', 'w').close()
print('PWA gotowe:', OUT, 'SW', ver, 'plików', len(files), 'core', len(core), 'warm', len(warm))
