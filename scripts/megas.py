# Rebuilds scripts/data/cobbleverse-megas.json: mega forms whose Cobbleverse data differs from @pkmn.
# Usage: python3 scripts/megas.py <cobblemon jar dir> <mega_showdown jar dir> [<zamega jar dir> ...]
# (each dir = an unzipped jar). Run `npm run data` afterwards.
import json, glob, sys
cm, *addons = sys.argv[1:]
S = json.load(open('src/data/species.json')); S = S if isinstance(S, list) else list(S.values())
byid = {s['id']: s for s in S}
abname = {a['id']: a['name'] for a in json.load(open('src/data/abilities.json'))}
def basefile(b):
    f = glob.glob(f'{cm}/data/cobblemon/species/**/{b}.json', recursive=True); return json.load(open(f[0])) if f else {}
rows = {}
def take(base, fo):
    bd = basefile(base)
    t1 = fo.get('primaryType') or bd.get('primaryType'); t2 = fo['secondaryType'] if 'secondaryType' in fo else (None if 'primaryType' in fo else bd.get('secondaryType'))
    rows[(base, fo['name'])] = dict(ab=fo.get('abilities') or bd.get('abilities') or [], st=fo.get('baseStats') or bd.get('baseStats'), types=[t for t in (t1, t2) if t])
for f in glob.glob(f'{cm}/data/cobblemon/species/**/*.json', recursive=True):
    d = json.load(open(f))
    for fo in d.get('forms') or []:
        if 'mega' in fo['name'].lower(): take(d['name'].lower(), fo)
for root in addons:
    for f in glob.glob(f'{root}/data/cobblemon/species*/**/*.json', recursive=True):
        if 'species_feature' in f: continue
        try: d = json.load(open(f))
        except Exception: continue
        base = (d.get('target') or d.get('name') or '').split(':')[-1].lower()
        for fo in d.get('forms') or []:
            if 'mega' in fo.get('name', '').lower(): take(base, fo)
FORM = {'Mega': 'mega', 'Mega-X': 'megax', 'Mega-Y': 'megay', 'Mega-Z': 'megaz', 'F-Mega': 'fmega', 'M-Mega': 'mmega', 'MegaO': 'originalmega', 'MegaD': 'droopymega', 'MegaS': 'stretchymega'}
STAT = {'hp': 'hp', 'attack': 'atk', 'defence': 'def', 'special_attack': 'spa', 'special_defence': 'spd', 'speed': 'spe'}
over = {}
for (b, f), v in rows.items():
    i = 'tatsugiricurlymega' if (b, f) == ('tatsugiri', 'Mega') else b.replace('-', '') + FORM.get(f, f.lower())
    s = byid.get(i)
    if not s: print('not on ARdex:', b, f); continue
    norm = [abname.get(a.removeprefix('h:'), a) for a in v['ab'] if not a.startswith('h:')]
    hid = [abname.get(a[2:], a) for a in v['ab'] if a.startswith('h:')]
    ab = dict(zip(['0', '1'], dict.fromkeys(norm)))
    if hid and hid[0] not in ab.values(): ab['H'] = hid[0]
    o = {}
    if ab != s['abilities']: o['abilities'] = ab
    if v['st'] and {STAT[k]: x for k, x in v['st'].items()} != s['stats']: o['stats'] = {STAT[k]: x for k, x in v['st'].items()}
    ty = [t.capitalize() for t in v['types']]
    if ty and ty != s['types']: o['types'] = ty
    if o: over[i] = o; print(s['name'], o)
p = 'scripts/data/cobbleverse-megas.json'; doc = json.load(open(p)); doc['overrides'] = {**doc['overrides'], **over}
json.dump(doc, open(p, 'w'), indent=1, ensure_ascii=False)
