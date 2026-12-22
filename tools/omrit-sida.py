# Tornsidan med före och efter: python tools/omrit-sida.py
import os, sys
from PIL import Image
UT = 'D:/GamesProjects/kontrolltorn/app/rapporter/bubble-shooter-pixel-ducks-omritning'; IN = 'tools/out/omritning'
os.makedirs(UT + '/b', exist_ok=True)
G = [('Dammen', 'dammen', [('damm-0-full', 'Vassviken, allt byggt'), ('damm-0-tom', 'Vassviken, ny spelare'), ('damm-0-halv', 'Vassviken, halvvägs'), ('damm-1-full', 'Isviken'), ('damm-2-full', 'Stenviken'), ('damm-3-full', 'Maskrosviken'), ('damm-4-full', 'Åskviken')]),
 ('Vinterdammen', 'vinter', [('vinter-0', 'Vassviken'), ('vinter-2', 'Stenviken'), ('vinter-4', 'Åskviken'), ('bana-vinter', 'Vinterbana')]),
 ('Banorna', 'banorna', [('guide-bana1', 'Guiden på bana 1'), ('bana-12', 'Bana 12, Vassviken'), ('bana-41', 'Bana 41, Isviken'), ('bana-60', 'Bana 60'), ('bana-95', 'Bana 95, Stenviken'), ('bana-130', 'Bana 130, Maskrosviken'), ('bana-170', 'Bana 170, Åskviken'), ('bana-205', 'Bana 205, Virvelviken'), ('bana-sikte', 'Siktet och bomben')]),
 ('Rutorna', 'rutorna', [('ruta-win', 'Banan klar'), ('ruta-lose', 'Slut på drag'), ('ruta-fore', 'Före banan'), ('ruta-pause', 'Paus'), ('ruta-shop', 'Butiken'), ('ruta-offer', 'Ankpaketet'), ('ruta-banor', 'Banor'), ('ruta-dammen', 'Dammens byggen'), ('ruta-ankbok', 'Ankboken'), ('ruta-gift', 'Dagens gåva'), ('ruta-kista', 'Stjärnkistan'), ('ruta-jakt', 'Veckans ankjakt'), ('ruta-bank', 'Ankbanken'), ('ruta-vinter', 'Vinterdammen'), ('ruta-hearts', 'Hjärtan'), ('ruta-meny', 'Meny'), ('ruta-lang', 'Språk'), ('ruta-more', 'Fler spel')])]
alla = {f[:-9] for f in os.listdir(IN) if f.endswith('-fore.png')}; med = {n for g in G for n, _ in g[2]}
if alla != med: sys.exit(f'Skiljer: {alla ^ med}')
ut, n = '', 0
for rub, ank, L in G:
    ut += f'<section id="{ank}"><h2>{rub} <span>{len(L)} vyer</span></h2><div class="lista">'
    for namn, t in L:
        for s in ('fore', 'efter'): Image.open(f'{IN}/{namn}-{s}.png').convert('RGB').save(f'{UT}/b/{namn}-{s}.jpg', quality=88, subsampling=0)
        ut += f'<div class="par"><h3>{t}</h3><figure><img loading="lazy" src="b/{namn}-fore.jpg" alt="Före: {t}"><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/{namn}-efter.jpg" alt="Efter: {t}"><figcaption class="e">Efter</figcaption></figure></div>'; n += 1
    ut += '</div></section>'
for s, k in (('fore', 'HEAD'), ('efter', None)):
    if s == 'fore': os.system(f'git show 064940f:app/appicon.png > tools/out/ikon-fore.png')
    Image.open('tools/out/ikon-fore.png' if s == 'fore' else 'app/appicon.png').convert('RGB').resize((512, 512), Image.NEAREST).save(f'{UT}/b/ikon-{s}.jpg', quality=90, subsampling=0)
ut += '<section id="ikonen"><h2>Appikonen</h2><div class="lista"><div class="par"><h3>Ikonen på hemskärmen</h3><figure><img src="b/ikon-fore.jpg" alt="Före"><figcaption>Före</figcaption></figure><figure><img src="b/ikon-efter.jpg" alt="Efter"><figcaption class="e">Efter</figcaption></figure></div></div></section>'
nav = ''.join(f'<a href="#{a}">{r}</a>' for r, a, _ in G) + '<a href="#ikonen">Appikonen</a>'
LAGE = open('tools/omrit-lage.txt', encoding='utf8').read().strip()
open(UT + '/index.html', 'w', encoding='utf8').write(f'''<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bubble Shooter Pixel: Ducks – omritningen, före och efter</title>
<style>
body{{margin:0;background:#22351f;color:#fff8ec;font:16px/1.5 system-ui,sans-serif}}
header{{background:#5c3a28;padding:18px 20px;border-bottom:3px solid #f6d050}}
h1{{margin:0 0 4px;font-size:22px}} header p{{margin:0;color:#f0dfb8;max-width:75ch}}
nav{{position:sticky;top:0;background:#22351fee;padding:4px 8px;overflow-x:auto;white-space:nowrap;z-index:2;border-bottom:1px solid #47653c}}
nav a{{color:#f6d050;text-decoration:none;display:inline-block;padding:10px 8px;font-size:15px}}
main{{max-width:1700px;margin:0 auto;padding:12px}} section{{margin:0 0 28px;scroll-margin-top:52px}}
h2{{font-size:19px;border-bottom:2px solid #47653c;padding-bottom:4px}} h2 span{{font-size:13px;color:#b9c8a4;font-weight:normal}}
.lista{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,520px),1fr));gap:12px}}
.par{{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#2d4528;padding:8px;border-radius:8px}}
h3{{grid-column:1/-1;margin:0;font-size:15px}} figure{{margin:0}} img{{width:100%;height:auto;border-radius:4px;display:block}}
figcaption{{font-size:13px;color:#b9c8a4}} figcaption.e{{color:#a8e070;font-weight:600}}
</style></head><body><header><h1>Bubble Shooter Pixel: Ducks – omritningen</h1><p>{n} vyer före och efter, plus appikonen. {LAGE}</p></header><nav>{nav}</nav><main>{ut}</main></body></html>''')
print(n, 'vyer', sum(os.path.getsize(f'{UT}/b/{f}') for f in os.listdir(UT + '/b')) // 1024, 'kB')
