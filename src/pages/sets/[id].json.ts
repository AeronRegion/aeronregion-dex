// Usage sets for the Teambuilder's "Usage sets" panel: for one Pokémon, its most common set in every format we have usage
// data for (default view of each format: latest month / cutoff), as Showdown text, with its usage and rank there.
// One small file per Pokémon (/sets/<species id>.json), fetched when you open the panel.
import { formats, loadFormat, findSpecies, fmtDate, moveName, itemName, abilityName } from '../../lib/usage';

const STAT = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'];
type Row = { id: string; href: string; when: string; name: string; group: string; cur: boolean; usage: number; rank: number; of: number; sp: boolean; text: string };
let cache: Map<string, Row[]> | null = null;
const build = () => {
  if (cache) return cache;
  cache = new Map();
  for (const f of formats as any[]) {
    if (!f.def || f.id === 'lt-custom') continue;
    const d = loadFormat(f.id); if (!d) continue;
    const champ = /^Champions/.test(f.name);
    const lvl = f.group === 'sm' ? (/lc$/.test(f.label) ? 5 : 100) : 50;
    const label = `${f.name}${f.group === 'pd' || f.group === 'lt' ? ` (${f.group === 'pd' ? 'majors' : 'tournaments'})` : ''}`.replace(' (official majors) (majors)', ' (majors)');
    d.mons.forEach((m: any, k: number) => {
      const s = findSpecies(m.name); if (!s) return;
      const [spread] = m.spreads?.[0] ?? [];
      let nature = '', evs: number[] = [];
      if (spread) { const [n, v] = String(spread).split(':'); nature = n; evs = v.split('/').map(Number); }
      const item = m.items?.[0]?.[0], ab = m.abilities?.[0]?.[0], tera = m.tera?.[0]?.[0];
      const lines = [`${m.name}${item && item !== 'nothing' ? ` @ ${itemName(item)}` : ''}`];
      if (ab) lines.push(`Ability: ${abilityName(ab)}`);
      lines.push(`Level: ${lvl}`);
      if (tera) lines.push(`Tera Type: ${tera[0].toUpperCase() + tera.slice(1)}`);
      const ev = evs.map((x, j) => (x ? `${x} ${STAT[j]}` : '')).filter(Boolean).join(' / ');
      if (ev) lines.push(`EVs: ${ev}`);
      if (nature) lines.push(`${nature} Nature`);
      for (const [mv] of (m.moves ?? []).filter(([x]: [string]) => x && x !== 'nothing').slice(0, 4)) lines.push(`- ${moveName(mv)}`);
      const key = String(s.name).toLowerCase().replace(/[^a-z0-9]/g, '');
      const row: Row = { id: f.id, href: `/usage/${f.id}/#${key}`, when: f.ladder ? fmtDate(f.period) : '', name: label, group: f.group, cur: !!f.current, usage: m.usage, rank: k + 1, of: d.mons.length, sp: champ, text: lines.join('\n') };
      (cache!.get(s.id) ?? cache!.set(s.id, []).get(s.id)!).push(row);
    });
  }
  for (const rows of cache.values()) rows.sort((a, b) => Number(b.cur) - Number(a.cur)); // stable: keeps the usage page's format order
  return cache;
};

export function getStaticPaths() {
  return [...build().keys()].map((id) => ({ params: { id } }));
}

export function GET({ params }: { params: { id: string } }) {
  return new Response(JSON.stringify(build().get(params.id) ?? []), { headers: { 'Content-Type': 'application/json' } });
}
