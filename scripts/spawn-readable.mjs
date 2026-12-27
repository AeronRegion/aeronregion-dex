// Turns the Cobbleverse spawn entries in src/data/species.json into easy-to-read rows
// (cobbleverse.rows), in the spirit of LumyMon's Cobbleverse spawn list:
//   • biome tags ("Hills", "Nether Is Basalt") are spelled out as the real Minecraft biomes
//   • sky light / Y level / moon phase / lure numbers become plain words
//   • entries that only differ by biome are merged into one row
// The raw entries (cobbleverse.spawns) are left untouched. Safe to run again.
// Run: node scripts/spawn-readable.mjs   (npm run data runs it after prepare.mjs)
import fs from 'node:fs';

const TAGS = JSON.parse(fs.readFileSync(new URL('./data/biome-tags.json', import.meta.url), 'utf8'));
const pretty = (s) => String(s).replace(/^#/, '').replace(/^[a-z_]+:/, '').replace(/^(is|has)_/, '').replace(/\//g, ' ').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const name = (id) => pretty(id.replace('minecraft:', ''));

// pretty name (what scripts/cobbleverse.mjs stored) → list of vanilla biome names
const GROUP = new Map();
for (const b of TAGS._vanilla) GROUP.set(name(b), [name(b)]);
for (const [t, list] of Object.entries(TAGS)) {
  if (t.startsWith('_')) continue;
  const p = pretty('#' + t);
  if (!GROUP.has(p) || t.startsWith('cobblemon:')) GROUP.set(p, list.map(name));
}
// Friendlier labels for the tag names
const LABEL = {
  'Any': 'Anywhere', 'Overworld': 'Anywhere in the Overworld', 'Nether': 'Anywhere in the Nether', 'End': 'The End',
  'Freshwater': 'Rivers and swamps', 'Coast': 'Coasts', 'Block Mud': 'Biomes with mud', 'Crimson': 'Crimson Forest',
};
const nether = (s) => s.replace(/^Nether Is (.+)$/, 'Nether ($1)');
const WIDE = 10; // more biomes than this → show the group name with a count instead of the full list

const RARITY = { 'Common': 'Common', 'Uncommon': 'Uncommon', 'Rare': 'Rare', 'Ultra-Rare': 'Ultra Rare', 'Ultra Rare': 'Ultra Rare' };
const MOON = { '0': 'Full moon', '4': 'New moon', '0,4': 'Full or new moon', '1-3': 'Waning moon', '5-7': 'Waxing moon' };
const LURE = { 1: 'I', 2: 'II', 3: 'III' };

function where(biomes, not = []) {
  const parts = biomes.split(', ');
  const special = parts.filter((p) => p.startsWith('Custom Spawn '));
  if (special.length) return { text: `Only at ${special.map((p) => p.replace('Custom Spawn ', '')).join(', ')}`, list: null, special: true };
  if (parts.length === 1 && LABEL[parts[0]] && /^(Any|Overworld|Nether|End)$/.test(parts[0])) return { text: LABEL[parts[0]], list: null };
  const all = new Set(); const groups = [];
  for (const p of parts) {
    const g = GROUP.get(p);
    groups.push(LABEL[p] ?? nether(p));
    if (g?.length) g.forEach((b) => all.add(b));
    else if (!GROUP.has(p) && parts.length === 1) all.add(LABEL[p] ?? nether(p)); // unknown (modded) name on its own: keep it as written
  }
  // tags that only hold modded biomes (e.g. Volcanic) add nothing in vanilla worlds
  if (!all.size) return { text: `${groups.join(', ')} biomes (none in the base game)`, list: null };
  // biomes the spawn is excluded from (e.g. Spooky takes Dark Forest out of Forest)
  const minus = new Set(not.flatMap((x) => GROUP.get(x) ?? []));
  const list = [...all].filter((b) => !minus.has(b)).sort();
  if (!list.length) return { text: groups.join(', '), list: null };
  // a single group whose list is just itself (a plain biome) → no list needed
  if (list.length <= WIDE) return { text: list.join(', '), list: null };
  return { text: groups.join(', '), list };
}

// For the Spawns page (/spawns/): the exact vanilla biomes a row covers (`in`) and the structures / special spots it needs (`at`)
const DIM = { Overworld: 'Overworld', Nether: 'Nether', End: 'The End', Any: 'Any' };
function biomesIn(biomes, not = []) {
  const parts = biomes.split(', ').filter((p) => !p.startsWith('Custom Spawn '));
  const minus = new Set(not.flatMap((x) => GROUP.get(x) ?? []));
  return [...new Set(parts.flatMap((p) => GROUP.get(p) ?? GROUP.get(LABEL[p] ?? nether(p)) ?? []))].filter((b) => !minus.has(b) && b !== 'The Void').sort();
}
const SPOT = { Mansion: 'Woodland Mansion', Monument: 'Ocean Monument', 'Trial Chambers': 'Trial Chambers', Fortress: 'Nether Fortress', 'Ruins Arch': 'Ruins Arch', 'Resurrection Machine Mewtwo': 'Resurrection Machine (Mewtwo)', 'Resurrection Machine Typenull': 'Resurrection Machine (Type: Null)' };
// "near X" that is a structure (blocks like Water, Flowers or Iron Ores are only conditions)
const STRUCT = /^(Village|Pillager Outpost|Swamp Hut|Mansion|Monument|Igloo|Ocean Ruin|Shipwreck|Shipwreck Cove|Submerged Shipwreck Cove|Lush Shipwreck Cove|Crown Spire|Crown Cemetery|Dyna Tree|Dawn Tower|Dusk Tower|Burned Tower|Trial Chambers|Ruin|Ruins Arch|\w+ Henge Ruins|\w+ Henge|End City|Bastion Remnant|Fortress|Stronghold|Ancient City|Trail Ruins)$/;
const PLACE_NAME = { 'Inside Woodland Mansions': 'Woodland Mansion', 'At Trail Ruins': 'Trail Ruins', 'At Jungle Temples': 'Jungle Temple', 'At Desert Pyramids': 'Desert Pyramid', 'At Ruined Portals': 'Ruined Portal', 'In Ancient Cities': 'Ancient City', 'In Strongholds': 'Stronghold', 'At Nether Fossils': 'Nether Fossil' };
function spots(biomes, place, rowNotes) {
  const out = biomes.split(', ').filter((p) => p.startsWith('Custom Spawn ')).map((p) => p.replace('Custom Spawn ', '')).filter((p) => p !== 'Breeding' && p !== 'Only One');
  if (place) out.push(PLACE_NAME[place] ?? place);
  for (const n of rowNotes) if (n.startsWith('Near ')) out.push(...n.slice(5).split(', ').filter((x) => STRUCT.test(x)));
  return [...new Set(out.map((x) => SPOT[x] ?? x))];
}

function how(sp) {
  const sky = sp.sky;
  switch (sp.context) {
    case 'Fishing': return 'Fishing';
    case 'Submerged': return 'Underwater';
    case 'Surface': return 'On the water surface';
    case 'Seafloor': return 'On the sea floor';
    default:
      if (sky === '8–15') return 'On land, out in the open';
      if (sky === '0–7') return 'On land, underground or under cover';
      if (sky === '0–0') return 'On land, fully underground';
      return 'On land';
  }
}

function notes(sp) {
  const out = [];
  for (let c of (sp.conditions ?? '').split(' · ').filter(Boolean)) {
    let m;
    if (c === 'Can see sky') c = 'Open sky above';
    else if (c === 'Under cover') c = 'Under a roof or in caves';
    else if ((m = c.match(/^Y (-?\d+|…) to (-?\d+|…)$/))) c = m[1] === '…' ? `Below Y ${m[2]}` : m[2] === '…' ? `Above Y ${m[1]}` : `Y ${m[1]} to ${m[2]}`;
    else if ((m = c.match(/^Moon phase (.+)$/))) c = MOON[m[1]] ?? c;
    else if ((m = c.match(/^Lure level (\d)\+$/))) c = `Rod with Lure ${LURE[m[1]] ?? m[1]}+`;
    else if ((m = c.match(/^Bait: (.+)$/))) c = `Bait: ${m[1]}`;
    else if (/^(Love|Master|[A-Z]\w+) Rod$/.test(c)) c = `Needs a ${c}`;
    else if ((m = c.match(/^(Not )?[Nn]ear (.+)$/))) {
      const things = m[2].replace(/\bShipwreck Coves /g, '').replace(/\bRuins (?=\w+ Henge)/g, '');
      c = `${m[1] ? 'Not near' : 'Near'} ${things}`;
    } else if ((m = c.match(/^Not in (.+)$/))) {
      const list = m[1].split(', ').filter((x) => x !== 'Custom Spawn Only One').map((x) => nether(LABEL[x] ?? x));
      if (!list.length) continue;
      c = `Not in any ${list.length > 1 ? list.slice(0, -1).join(', ') + ' or ' + list.at(-1) : list[0]} biome`;
    }
    out.push(c);
  }
  return out;
}

// Cobblemon spawn presets (data/cobblemon/spawn_detail_presets) that change where a player should look
const PRESET = {
  mansion: { place: 'Inside Woodland Mansions' }, trail_ruins: { place: 'At Trail Ruins' }, jungle_pyramid: { place: 'At Jungle Temples' },
  desert_pyramid: { place: 'At Desert Pyramids' }, ruined_portal: { place: 'At Ruined Portals' }, ancient_city: { place: 'In Ancient Cities' },
  stronghold: { place: 'In Strongholds' }, nether_fossil: { place: 'At Nether Fossils' },
  treetop: { note: 'On top of trees' }, foliage: { note: 'Near leaves' }, derelict: { note: 'In unlit spots on built blocks (not natural ground)' },
  urban: { note: 'Near concrete, away from villages' }, redstone: { note: 'Near redstone' }, lava: { note: 'In lava' }, wild: { note: 'Away from villages' },
};

const when = (sp) => [sp.time ?? null, sp.weather === 'Rain' ? 'Raining' : sp.weather === 'Thunderstorm' ? 'Thunderstorm' : sp.weather === 'Clear' ? 'Clear weather' : null].filter(Boolean).join(', ') || 'Any time';

// Rows that only differ by open sky / under cover (or open vs dark spots) together cover both, so say it once.
const COVER = new Set(['Open sky above', 'Under a roof or in caves']);
const LAND = new Set(['On land, out in the open', 'On land, underground or under cover', 'On land']);
const join = (a, b) => { a.in = [...new Set([...a.in, ...b.in])].sort(); a.loc = [...new Set([...a.loc, ...b.loc])].sort(); a.at = [...new Set([...a.at, ...b.at])]; a.w = Math.max(a.w, b.w); a.wide ??= b.wide; };
function squash(rows) {
  const out = []; const seen = new Map();
  for (const r of rows) {
    const rest = r.notes.filter((x) => !COVER.has(x));
    const key = [r.rarity, r.levels, LAND.has(r.how) ? 'land' : r.how, r.when, rest.join('|'), r.where.text].join('#');
    const prev = seen.get(key);
    if (!prev) { seen.set(key, r); out.push(r); continue; }
    join(prev, r);
    if (prev.how !== r.how) prev.how = 'On land';
    if (prev.notes.join('|') !== r.notes.join('|')) prev.notes = rest;
  }
  // rows that now only differ by biome list (after notes were tidied) → one row with both lists
  const fin = [];
  for (const r of out) {
    const k = [r.rarity, r.levels, r.how, r.when, r.notes.join('|')].join('#');
    const prev = fin.find((x) => x._k === k && !x.where.special && !r.where.special && !x.where.list && !r.where.list && ![x, r].some((y) => /^(Anywhere|Near |Only at )|none in the base/.test(y.where.text)));
    if (prev) { join(prev, r); const all = [...new Set([...prev.where.text.split(', '), ...r.where.text.split(', ')])].sort(); prev.where = all.length > WIDE ? { text: `${all.length} biomes`, list: all } : { text: all.join(', '), list: null }; continue; }
    r._k = k; fin.push(r);
  }
  for (const r of fin) { delete r._k; if (!r.wide) delete r.loc; }
  return fin;
}

const file = 'src/data/species.json';
const species = JSON.parse(fs.readFileSync(file, 'utf8'));
let n = 0, rowsN = 0;
for (const s of species) {
  const cv = s.cobbleverse; if (!cv?.spawns) continue;
  const rows = [];
  for (const sp of cv.spawns) {
    const not = (sp.conditions ?? '').split(' · ').filter((c) => c.startsWith('Not in ')).flatMap((c) => c.slice(7).split(', '));
    const pre = (sp.presets ?? []).map((x) => PRESET[x]).filter(Boolean);
    const derelict = (sp.presets ?? []).includes('derelict');
    const place = pre.find((x) => x.place)?.place ?? null;
    const r = { not, place, rarity: RARITY[sp.bucket] ?? sp.bucket, levels: String(sp.levels).replace('-', '–'), how: how(sp), when: when(sp), notes: [...pre.filter((x) => x.note).map((x) => x.note), ...notes(sp).filter((x) => !(derelict && x === 'Under a roof or in caves'))], biomes: sp.biomes };
    // merge with an earlier row that matches on everything but biomes
    const same = rows.find((x) => x.place === r.place && x.rarity === r.rarity && x.levels === r.levels && x.how === r.how && x.when === r.when && x.notes.join('|') === r.notes.join('|'));
    r.w = sp.weight ?? 0;
    if (same && !/Custom Spawn/.test(same.biomes + r.biomes)) { same.biomes += ', ' + r.biomes; same.w = Math.max(same.w, r.w); continue; }
    rows.push(r);
  }
  for (const r of rows) {
    r.where = where([...new Set(r.biomes.split(', '))].join(', '), r.not);
    r.at = spots(r.biomes, r.place, r.notes);
    r.wide = r.biomes.split(', ').map((b) => DIM[b]).find(Boolean) ?? null; // "anywhere in …" rows
    r.in = biomesIn(r.biomes, r.not);
    r.loc = r.wide ? biomesIn(r.biomes.split(', ').filter((b) => !DIM[b]).join(', '), r.not) : r.in; // biomes it names itself, next to an "anywhere in …"
    // a spelled-out biome list already leaves the excluded ones out, so the "Not in …" note isn't needed
    if (r.where.list || (!r.where.special && !/^Anywhere/.test(r.where.text) && !/none in the base game/.test(r.where.text))) r.notes = r.notes.filter((x) => !x.startsWith('Not in any '));
    // a structure or a nearby thing is the real place to look when the biome is "anywhere"
    const near = r.notes.find((x) => x.startsWith('Near ') && !x.startsWith('Near leaves'));
    if (r.place && /^Anywhere/.test(r.where.text)) r.where = { text: r.place, list: null, special: true };
    else if (r.place) r.notes.unshift(r.place);
    else if (near && r.where.text === 'Anywhere') { r.where = { text: near.replace(/^Near /, 'Near a ').replace('Near a Village', 'Near a village'), list: null }; r.notes = r.notes.filter((x) => x !== near); }
    delete r.biomes; delete r.not; delete r.place;
  }
  cv.rows = squash(rows); n++; rowsN += cv.rows.length;
}
fs.writeFileSync(file, JSON.stringify(species));

// Pokémon of the day: same readable wording for its one-line spawn
const potdFile = 'public/potd.json';
if (fs.existsSync(potdFile)) {
  const byName = new Map(species.map((s) => [s.name, s]));
  const potd = JSON.parse(fs.readFileSync(potdFile, 'utf8'));
  for (const p of potd) {
    const r = byName.get(p[0])?.cobbleverse?.rows?.[0];
    if (!r) continue;
    const w = r.where.list ? r.where.text : r.where.text.split(', ').slice(0, 2).join(', ') + (r.where.text.split(', ').length > 2 ? '…' : '');
    p[7] = `${r.rarity} · ${w} · Lv ${r.levels}`;
  }
  fs.writeFileSync(potdFile, JSON.stringify(potd));
}
console.log(`spawn rows: ${n} species/forms, ${rowsN} rows`);
