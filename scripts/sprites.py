# Builds public/sprites/ (our own copies, served and cached by Cloudflare) from a checkout of PokeAPI/sprites.
# GitHub's raw file server rate-limits visitors (429) and lets browsers keep files 5 minutes only, which made the
# Teambuilder's images slow (Grant, 29 DEC 2026). AR Events uses the same files from dex.aeronregion.net/sprites/.
#   git clone --depth 1 --filter=blob:none --no-checkout https://github.com/PokeAPI/sprites.git /tmp/sprites
#   (sparse-checkout the folders named below, git checkout)
#   python3 scripts/sprites.py /tmp/sprites/sprites      re-run when new Pokemon, forms or items are added
import json, os, sys, shutil
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
SRC, OUT = sys.argv[1], 'public/sprites'
HOME = 320  # px; largest use is ~290px
arts = sorted({str(s['art']) for s in json.load(open('src/data/species.json')) if s.get('art')})
icons = sorted({i['icon'] for i in json.load(open('src/data/items.json')) if i.get('icon')} | {'poke-ball'})
# AR Events names item files from the item's name
slug = lambda n: ''.join(c for c in n.lower() if c.isalnum() and c.isascii() or c in ' -').replace(' ', '-')
extra = sorted({slug(i['name']) for i in json.load(open('src/data/items.json'))} - set(icons))
first = lambda *p: next((f for f in (os.path.join(SRC, x) for x in p) if os.path.exists(f)), None)
def home(job):
    src, dst = job
    if os.path.exists(dst) and os.path.getsize(dst): return
    im = Image.open(src).convert('RGBA'); im.thumbnail((HOME, HOME), Image.LANCZOS); im.save(dst, 'WEBP', quality=82, method=3)
def box(src, dst):
    if Image.open(src).size == (40, 30): return shutil.copy(src, dst)
    im = Image.open(src).convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((38, 30), Image.LANCZOS)
    out = Image.new('RGBA', (40, 30)); out.paste(im, ((40 - im.width) // 2, 30 - im.height)); out.save(dst, optimize=True)
def main():
    for d in ('box', 'home', 'home/shiny', 'items', 'types'): os.makedirs(f'{OUT}/{d}', exist_ok=True)
    miss, jobs = {'box': [], 'home': [], 'shiny': [], 'items': []}, []
    for a in arts:
        f = first(f'pokemon/versions/generation-vii/icons/{a}.png', f'pokemon/{a}.png')  # Gen 9 and new forms have no box icon: their front sprite, made box size
        if f: box(f, f'{OUT}/box/{a}.png')
        else: miss['box'].append(a)
        for k, sub in (('home', ''), ('shiny', 'shiny/')):
            f = first(f'pokemon/other/home/{sub}{a}.png', f'pokemon/other/official-artwork/{sub}{a}.png')
            if f: jobs.append((f, f'{OUT}/home/{sub}{a}.webp'))
            else: miss[k].append(a)
    for i in icons:
        f = first(f'items/{i}.png')
        if f: shutil.copy(f, f'{OUT}/items/{i}.png')
        else: miss['items'].append(i)
    for i in extra:
        f = first(f'items/{i}.png')
        if f: shutil.copy(f, f'{OUT}/items/{i}.png')
    for n in range(1, 20):
        f = first(f'types/generation-ix/scarlet-violet/{n}.png')
        if f: shutil.copy(f, f'{OUT}/types/{n}.png')
    with ProcessPoolExecutor() as ex: list(ex.map(home, jobs, chunksize=20))
    for k, v in miss.items(): print('missing', k, len(v), v[:40])
if __name__ == '__main__': main()
