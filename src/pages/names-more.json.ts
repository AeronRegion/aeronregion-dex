// Everything else for the header search (Grant, 21 DEC 2026: "I think everything should be added to search"):
// site pages and tools, every format (Showdown + VGC regs), VGC usage formats, natures, egg groups and colors.
// Rows are names.json rows [label, url, sub, type?, cat?, alt?]; alt is a second name the search also matches.
// `pages` go right after the types in the list, `rest` after everything in names.json.
import { regs } from '../lib/regs';
import { formats } from '../lib/usage';
import { species } from '../lib/data';
import { places } from '../lib/spawns';

type Row = [string, string, string, string?, string?, string?];
const P = (label: string, url: string, alt?: string): Row => [label, url, 'Page', undefined, undefined, alt];
const pages: Row[] = [
  P('Pokédex', '/pokedex/', 'Pokemon list'), P('Spawns', '/spawns/', 'Cobbleverse spawns|Where to find|Biomes'), P('Moves', '/moves/', 'Move list'), P('Abilities', '/abilities/'), P('Items', '/items/'),
  P('Types', '/types/#pick'), P('Type chart', '/types/#chart', 'Type effectiveness'), P('Natures', '/natures/', 'Nature chart'),
  P('Mega Evolutions', '/megas/', 'Megas'), P('Terastallization', '/terastallization/', 'Tera'), P('Dynamax & G-Max', '/dynamax/', 'Gigantamax'),
  P('Status conditions', '/status/'), P('Pokémon by generation', '/regions/', 'Regions'), P('Egg groups', '/egg-groups/', 'Breeding'),
  P('Pokémon by color', '/colors/', 'Colors'), P('EV yield', '/ev-yield/', 'EV training'), P('Signature moves', '/moves/?tag=Signature'),
  P('Teambuilder', '/team/', 'Team builder'), P('Damage calculator', '/calc/', 'Calc'), P('Coverage checker', '/coverage/', 'Type coverage'),
  P('VGC usage', '/usage/', 'Usage stats'), P('Formats & regulations', '/formats/', 'Regulations'), P('Moveset search', '/search/', 'Move search'),
];

const rest: Row[] = [];
// formats: Showdown's name ("[Gen 8] OU"), also found by its short name ("OU", "Regulation I")
for (const r of regs) {
  const alt = [r.name !== r.showdown ? r.name : '', /^Regulation /.test(r.name) ? r.name.replace(/^Regulation/, 'Reg') : ''].filter(Boolean).join('|');
  rest.push([r.showdown || r.name, `/formats/${r.id}/`, r.checked ? `Format · ${r.section}` : 'Format', undefined, undefined, alt || undefined]);
}
for (const f of formats) rest.push([`${f.name} usage`, `/usage/${f.id}/`, 'VGC usage']);
const STATS = ['Atk', 'Def', 'SpA', 'SpD', 'Spe'];
const N = [['Hardy', 'Lonely', 'Adamant', 'Naughty', 'Brave'], ['Bold', 'Docile', 'Impish', 'Lax', 'Relaxed'], ['Modest', 'Mild', 'Bashful', 'Rash', 'Quiet'], ['Calm', 'Gentle', 'Careful', 'Quirky', 'Sassy'], ['Timid', 'Hasty', 'Jolly', 'Naive', 'Serious']];
N.forEach((row, i) => row.forEach((n, j) => rest.push([n, '/natures/', i === j ? 'Nature · no change' : `Nature · +${STATS[i]} −${STATS[j]}`])));
const egg = (g: string) => g.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
for (const g of [...new Set(species.flatMap((s: any) => s.eggGroups ?? []))].sort()) rest.push([`${g} egg group`, `/egg-groups/#${egg(g)}`, 'Egg group']);
for (const c of ['Red', 'Blue', 'Yellow', 'Green', 'Black', 'Brown', 'Purple', 'Gray', 'White', 'Pink']) rest.push([`${c} Pokémon`, `/colors/?color=${c}`, 'Color']);

for (const p of places) rest.push([`${p.name} spawns`, `/spawns/?b=${p.id}`, p.kind]);

export const GET = () => new Response(JSON.stringify({ pages, rest }));
