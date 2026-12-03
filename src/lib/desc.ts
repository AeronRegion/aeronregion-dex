// Long effect texts (Mold Breaker, Trace, Wandering Spirit…) hide a list of 10-80 names inside one sentence.
// split() pulls such a list out: the sentence's lead-in ("The Abilities that can be negated are"), the names
// (linked to their pages when we have one) and the text after it, so pages can show the names as a list.
import { abilities, moves, items, slug } from './data';

export type Named = { name: string; href: string | null };
export type Block = { kind: 'p'; text: string } | { kind: 'list'; lead: string; names: Named[]; joiner: 'and' | 'or' };

const PAGES = new Map<string, string>();
for (const a of abilities) PAGES.set(a.name, `/abilities/${slug(a.name)}/`);
for (const m of moves) if (!PAGES.has(m.name)) PAGES.set(m.name, `/moves/${slug(m.name)}/`);
for (const i of items) if (!PAGES.has(i.name)) PAGES.set(i.name, `/items/${slug(i.name)}/`);

const MIN = 8; // shorter lists read fine inline
const known = (s: string) => PAGES.has(s);

/** Longest run of trailing words of `s` that is a known name. */
function tailName(s: string) {
  const w = s.split(' ');
  for (let k = Math.min(5, w.length); k >= 1; k--) { const n = w.slice(-k).join(' '); if (known(n)) return { lead: w.slice(0, -k).join(' '), name: n }; }
  return null;
}
/** Longest run of leading words of `s` that is a known name. */
function headName(s: string) {
  const w = s.split(' ');
  for (let k = Math.min(5, w.length); k >= 1; k--) { const n = w.slice(0, k).join(' ').replace(/[.,:;]$/, ''); if (known(n)) return { name: n, rest: s.slice(w.slice(0, k).join(' ').replace(/[.,:;]$/, '').length) }; }
  return null;
}

export function split(desc: string): Block[] {
  const out: Block[] = [];
  // sentences: split after ". " when the next word starts with a capital (names like "Mind's Eye" have no periods)
  const sentences = desc.split(/(?<=\.)\s+(?=[A-Z])/);
  let buf = '';
  const flush = () => { if (buf.trim()) out.push({ kind: 'p', text: buf.trim() }); buf = ''; };
  for (const s of sentences) {
    const parts = s.split(', ');
    const list = parts.length >= MIN ? parse(parts) : null;
    if (!list) { buf += (buf ? ' ' : '') + s; continue; }
    buf += (buf ? ' ' : '') + list.before;
    flush();
    let lead = list.lead.replace(/[:,]$/, ''), after = list.after.trim();
    // "...prevents the target's [list] from activating." -> lead "prevents the target's … from activating"
    if (/^[a-z]/.test(after) || (after && after.split(' ').length <= 2)) { lead = `${lead} … ${after.replace(/\.$/, '')}`; after = ''; }
    out.push({ kind: 'list', lead, names: list.names.map((n) => ({ name: n, href: PAGES.get(n) ?? null })), joiner: list.joiner });
    buf = after;
  }
  flush();
  return out;
}

function parse(parts: string[]) {
  // first name: a known name at the end of the first chunk, else the words after the last "are / the / Abilities / with"
  let first = tailName(parts[0]);
  if (!first) { const m0 = parts[0].match(/^(.*\b(?:are|is|the|with|Abilities|Ability|include))\s+((?:\S+\s?){1,4})$/); if (m0) first = { lead: m0[1], name: m0[2].trim() }; }
  if (!first) return null;
  const lastRaw = parts[parts.length - 1], m = lastRaw.match(/^(and|or) (.*)$/); if (!m) return null;
  const last = headName(m[2]); if (!last) return null;
  const middle = parts.slice(1, -1);
  if (middle.filter(known).length < middle.length * 0.9) return null;
  // lead-in: the part of the first chunk before the first name, minus a trailing "are"/":" etc.
  const lead = first.lead.trim();
  return { before: '', lead, names: [first.name, ...middle, last.name], joiner: m[1] as 'and' | 'or', after: last.rest.replace(/^[.,]\s*/, '') };
}
