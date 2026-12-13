// Checked text/number fixes on top of Showdown (@pkmn/dex) and PokéAPI data, so every page shows the same corrected text
// (ability/move/item pages, list pages, Pokémon page tooltips, Teambuilder pick list via public/tb.json).
//   src/data/ability-effects.json  { id: { effect, short, why } }       effect -> desc, short -> short
//   src/data/move-effects.json     { id: { desc?, short?, power?, acc?, pp?, maxpp?, tags?, why } }
//   src/data/item-effects.json     { id: { desc?, effect? (null hides PokéAPI's text), why } }
// Every entry has a `why` naming the source (PokemonDB / Bulbapedia / Serebii). Grant, 13 DEC 2026: "compare each
// definition and description … to PokemonDB and Bulbapedia".
// prepare.mjs calls applyTextFixes() before writing; `node scripts/text-fixes.mjs` patches the existing JSON in place
// (src/data + public/tb.json) without re-running prepare.
import fs from 'node:fs';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8'));

// PokéAPI's item text: its "Held: …" part repeats the battle effect (often from an older game: Quick Claw 3/16,
// Grip Claw 5 turns, Icy Rock "Hail"), so only the parts about use outside battle are kept.
const OUTSIDE = /^(Traded|Breed|Held by a|Level-up|Used|Outside|Sell|Can be|Evolves|Makes wild|Using|Caught|Tries|Catches|Summons|Grants|Increases happiness)/;
function outsideOnly(text) {
  if (!text || !/^Held:|\. Held:/.test(text)) return text;
  const out = []; let held = false;
  for (const s of text.split(/(?<=\.)\s+(?=[A-Z])/)) {
    if (s.startsWith('Held:')) { held = true; continue; }
    if (held && !OUTSIDE.test(s)) continue;
    held = false; out.push(s);
  }
  return out.join(' ') || null;
}

export function applyTextFixes({ abilities, moves, items }) {
  const ab = read('ability-effects.json'), mv = read('move-effects.json'), it = read('item-effects.json');
  for (const a of abilities ?? []) {
    const f = ab[a.id]; if (!f) continue;
    a.desc = f.effect; a.short = f.short ?? f.effect;
  }
  for (const m of moves ?? []) {
    // Max / G-Max Moves: power comes from the base move; Showdown stores a placeholder (10, Max Flare 100).
    // G-Max Drum Solo / Fireball / Hydrosnipe really are 160 (PokemonDB), so they keep it.
    if ((m.kind === 'Max Move' || m.kind === 'G-Max Move') && m.power !== 160) m.power = null;
    const f = mv[m.id]; if (!f) continue;
    for (const [k, v] of Object.entries(f)) if (k !== 'why') m[k] = v;
  }
  for (const i of items ?? []) {
    i.effect = outsideOnly(i.effect);
    const f = it[i.id]; if (!f) continue;
    for (const [k, v] of Object.entries(f)) if (k !== 'why') i[k] = v;
  }
}

// CLI: patch the built JSON in place
if (import.meta.url === `file://${process.argv[1]}`) {
  const D = new URL('../src/data/', import.meta.url);
  const load = (n) => JSON.parse(fs.readFileSync(new URL(`${n}.json`, D), 'utf8'));
  const abilities = load('abilities'), moves = load('moves'), items = load('items');
  applyTextFixes({ abilities, moves, items });
  for (const [n, d] of [['abilities', abilities], ['moves', moves], ['items', items]]) fs.writeFileSync(new URL(`${n}.json`, D), JSON.stringify(d));
  // public/tb.json carries the short texts for the Teambuilder pick list (same shapes as prepare.mjs writes)
  const tbf = new URL('../public/tb.json', import.meta.url);
  const tb = JSON.parse(fs.readFileSync(tbf, 'utf8'));
  tb.abilities = Object.fromEntries(abilities.map((a) => [a.name, a.short ?? '']));
  tb.moves = Object.fromEntries(moves.map((m) => [m.id, [m.power, m.acc === true || m.acc == null ? null : m.acc, m.pp, m.short ?? '']]));
  const byName = new Map(items.map((i) => [i.name, i]));
  tb.items = tb.items.map(([n, icon, d]) => [n, icon, byName.has(n) ? (byName.get(n).desc ?? '').slice(0, 90) : d]);
  fs.writeFileSync(tbf, JSON.stringify(tb));
  console.log('text fixes applied');
}
