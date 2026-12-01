// Mega Evolutions for the Teambuilder: [Mega Stone name | null, base species index, Mega species index], indexes into the
// species order of search-index.json / tb.json. Rayquaza-Mega has no stone (it needs Dragon Ascent).
// Stone = the item that names this Mega, else the one for the same species (Meowstic-F, Magearna-Original, Tatsugiri forms).
// Base = the name without "-Mega(-X/Y/Z)", else without a "-M" gender suffix, else the base species (Magearna, Tatsugiri).
// Usage: megaMap(species /* [{name, baseSpecies}] */, items /* [{name, megaStone}] */)
// Patch only tb.json without a full data rebuild: node scripts/megamap.mjs
import fs from 'node:fs';

const RE = /-Mega(-[XYZ])?$/;
export function megaMap(species, items) {
  const at = new Map(species.map((s, i) => [s.name, i]));
  return species.flatMap((s, i) => {
    if (!RE.test(s.name)) return [];
    const strip = s.name.replace(RE, '');
    const base = at.get(strip) ?? at.get(strip.replace(/-M$/, '')) ?? at.get(s.baseSpecies);
    if (base == null) return [];
    const own = items.find((it) => it.megaStone === s.name)
      ?? items.find((it) => typeof it.megaStone === 'string' && it.megaStone.split('-')[0] === s.baseSpecies.split('-')[0]);
    return [[own?.name ?? null, base, i]];
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const species = JSON.parse(fs.readFileSync('src/data/species.json', 'utf8'));
  const items = JSON.parse(fs.readFileSync('src/data/items.json', 'utf8'));
  const tb = JSON.parse(fs.readFileSync('public/tb.json', 'utf8'));
  const idx = JSON.parse(fs.readFileSync('public/search-index.json', 'utf8'));
  // same species order as tb.json
  const full = new Map(species.map((s) => [s.id, s]));
  const list = idx.species.map((s) => ({ name: s[1], baseSpecies: full.get(s[0])?.baseSpecies ?? s[1] }));
  tb.megas = megaMap(list, items);
  fs.writeFileSync('public/tb.json', JSON.stringify(tb));
  console.log(`megas ${tb.megas.length}`);
}
