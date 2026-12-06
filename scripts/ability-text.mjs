// In-game ability descriptions per game, from PokeAPI's CSV data (github.com/PokeAPI/pokeapi, data/v2/csv).
// Usage: node scripts/ability-text.mjs <path to pokeapi/data/v2/csv>  -> src/data/ability-flavor.json
// Grant, 06 DEC 2026: ability pages get a "Game descriptions" section like PokemonDB. Games with the same text share a row.
import fs from 'node:fs';
const dir = process.argv[2] ?? '../ref/pokeapi/data/v2/csv';
const csv = (f) => { const [h, ...rows] = parse(fs.readFileSync(`${dir}/${f}`, 'utf8')); return rows.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };
function parse(t) { // small RFC 4180 parser (flavor text has quoted commas and newlines)
  const out = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n') { row.push(f); out.push(row); row = []; f = ''; } else if (c !== '\r') f += c; }
  if (f || row.length) { row.push(f); out.push(row); }
  return out;
}
const GAMES = { 'ruby-sapphire': 'Ruby / Sapphire', emerald: 'Emerald', 'firered-leafgreen': 'FireRed / LeafGreen', 'diamond-pearl': 'Diamond / Pearl', platinum: 'Platinum', 'heartgold-soulsilver': 'HeartGold / SoulSilver', 'black-white': 'Black / White', 'black-2-white-2': 'Black 2 / White 2', 'x-y': 'X / Y', 'omega-ruby-alpha-sapphire': 'Omega Ruby / Alpha Sapphire', 'sun-moon': 'Sun / Moon', 'ultra-sun-ultra-moon': 'Ultra Sun / Ultra Moon', 'lets-go-pikachu-lets-go-eevee': "Let's Go Pikachu / Eevee", 'sword-shield': 'Sword / Shield', 'brilliant-diamond-shining-pearl': 'Brilliant Diamond / Shining Pearl', 'legends-arceus': 'Legends: Arceus', 'scarlet-violet': 'Scarlet / Violet', 'legends-za': 'Legends: Z-A', champions: 'Pokémon Champions', 'mega-dimension': 'Mega Dimension' };
const vg = Object.fromEntries(csv('version_groups.csv').map((r) => [r.id, r]));
const ab = Object.fromEntries(csv('abilities.csv').map((r) => [r.id, r.identifier]));
const byAb = {};
for (const r of csv('ability_flavor_text.csv')) {
  if (r.language_id !== '9') continue; const g = vg[r.version_group_id]; if (!g || !GAMES[g.identifier]) continue;
  (byAb[ab[r.ability_id]] ??= []).push({ order: +g.order, game: GAMES[g.identifier], text: r.flavor_text.replace(/\s+/g, ' ').replace(/POKéMON/g, 'Pokémon').replace(/Pokemon/g, 'Pokémon').trim() });
}
const out = {};
for (const [id, list] of Object.entries(byAb)) {
  list.sort((a, b) => a.order - b.order);
  const rows = []; // newest first; games with identical text share one row
  for (const x of list.reverse()) { const r = rows.find((y) => y[1] === x.text); if (r) r[0].push(x.game); else rows.push([[x.game], x.text]); }
  out[id.replace(/-/g, '')] = rows.map(([g, t]) => [g.reverse().join(', '), t]);
}
fs.writeFileSync('src/data/ability-flavor.json', JSON.stringify(out));
console.log(Object.keys(out).length, 'abilities with game text');
