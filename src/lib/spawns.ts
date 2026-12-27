// Places for the Spawns page (/spawns/): every biome in the game plus every structure and special spot a Cobbleverse spawn needs.
// Rows (cobbleverse.rows in species.json) carry `in` (exact biomes) and `at` (structures / spots), written by scripts/spawn-readable.mjs.
import { species, slug, pokeUrl, formLabel } from './data';

const BIOMES: [string, string[]][] = [
  ['Plains & forest', ['Plains', 'Sunflower Plains', 'Meadow', 'Cherry Grove', 'Forest', 'Flower Forest', 'Birch Forest', 'Old Growth Birch Forest', 'Dark Forest', 'Mushroom Fields']],
  ['Jungle, swamp & river', ['Jungle', 'Sparse Jungle', 'Bamboo Jungle', 'Swamp', 'Mangrove Swamp', 'River']],
  ['Desert & savanna', ['Desert', 'Badlands', 'Eroded Badlands', 'Wooded Badlands', 'Savanna', 'Savanna Plateau', 'Windswept Savanna']],
  ['Hills & mountains', ['Windswept Hills', 'Windswept Forest', 'Windswept Gravelly Hills', 'Stony Peaks', 'Jagged Peaks', 'Frozen Peaks', 'Snowy Slopes', 'Grove']],
  ['Taiga & snow', ['Taiga', 'Old Growth Pine Taiga', 'Old Growth Spruce Taiga', 'Snowy Taiga', 'Snowy Plains', 'Ice Spikes', 'Frozen River']],
  ['Beach & ocean', ['Beach', 'Snowy Beach', 'Stony Shore', 'Ocean', 'Deep Ocean', 'Warm Ocean', 'Lukewarm Ocean', 'Deep Lukewarm Ocean', 'Cold Ocean', 'Deep Cold Ocean', 'Frozen Ocean', 'Deep Frozen Ocean']],
  ['Caves', ['Lush Caves', 'Dripstone Caves', 'Deep Dark']],
  ['Nether', ['Nether Wastes', 'Crimson Forest', 'Warped Forest', 'Soul Sand Valley', 'Basalt Deltas']],
  ['The End', ['The End', 'End Highlands', 'End Midlands', 'End Barrens', 'Small End Islands']],
];
// structures of the base game; every other spot belongs to Cobblemon or the Cobbleverse pack
const VANILLA = ['Village', 'Woodland Mansion', 'Pillager Outpost', 'Swamp Hut', 'Igloo', 'Desert Pyramid', 'Jungle Temple', 'Ruined Portal', 'Trail Ruins', 'Trial Chambers', 'Ancient City', 'Stronghold', 'Ocean Monument', 'Ocean Ruin', 'Shipwreck', 'Nether Fortress', 'Bastion Remnant', 'Nether Fossil', 'End City'];

const all = species.filter((s) => s.cobbleverse?.rows?.length);
const used = new Set<string>(all.flatMap((s) => s.cobbleverse.rows.flatMap((r: any) => r.at)));
const listed = new Set(BIOMES.flatMap(([, l]) => l));
const missing = [...new Set(all.flatMap((s) => s.cobbleverse.rows.flatMap((r: any) => r.in as string[])))].filter((b) => !listed.has(b));
if (missing.length) throw new Error(`lib/spawns.ts: biomes without a group: ${missing.join(', ')}`);

export const placeGroups: { head: string; kind: string; names: string[] }[] = [
  ...BIOMES.map(([head, names]) => ({ head, kind: 'Biome', names })),
  { head: 'Structures', kind: 'Structure', names: VANILLA.filter((x) => used.has(x)) },
  { head: 'Cobbleverse spots', kind: 'Cobbleverse spot', names: [...used].filter((x) => !VANILLA.includes(x)).sort() },
];
export const places = placeGroups.flatMap((g) => g.names.map((name) => ({ id: slug(name), name, kind: g.kind })));
export const placeUrl = (name: string) => `/spawns/?b=${slug(name)}`;
const idx = new Map(places.map((p, i) => [p.name, i]));

const RAR = ['Common', 'Uncommon', 'Rare', 'Ultra Rare'];
export const mons = all.map((s) => ({ id: s.id, num: s.num, name: s.forme ? formLabel(s) : s.name, url: pokeUrl(s), art: s.art, types: s.types as string[] }));
/** [mon, rarity, levels, how, when, notes, where text, places, needs a spot?, anywhere-row?, weight, places named next to an "anywhere"]. A row that needs a structure "anywhere" is listed under the structure only. */
export const rows = all.flatMap((s, m) => s.cobbleverse.rows.map((r: any) => [
  m, RAR.indexOf(r.rarity), r.levels, r.how, r.when, r.notes.filter((n: string) => !(n === 'Away from villages' && r.at.includes('Village'))).join(' · '), r.where.text,
  [...(r.wide && r.at.length ? [] : r.in), ...r.at].map((x: string) => idx.get(x)).filter((x) => x !== undefined),
  r.at.length, r.wide && !r.at.length ? r.wide : 0, r.w, (r.wide ? r.loc : []).map((x: string) => idx.get(x)),
]));
/** Only "anywhere in the Overworld" rows go in the closed dropdown; Nether and End ones are part of those places. */
export const isLocal = (r: any[], place: number) => r[9] !== 'Overworld' || r[11].includes(place);
