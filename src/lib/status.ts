// Status conditions (/status/): text and lists from src/data/statuses.json, plus the moves that cause each one, read from @pkmn/dex.
import data from '../data/statuses.json';
import { Dex } from '@pkmn/dex';
import { moves, moveById, moveUrl, abilityUrl, itemUrl, abilityByName, itemByName } from './data';

export type Status = { slug: string; name: string; kind: 'major' | 'volatile'; badge?: string; color?: string; short: string; rules: [string, string][]; champ?: string; moves: { status?: string; vol?: string[]; extra?: [string, number, string][]; thaw?: boolean }; abilities: [string, string, string][]; items: [string, string, string][] };
export const statuses = data.list as Status[];
export const statusUrl = (slug: string) => `/status/${slug}/`;
const bySlug = new Map(statuses.map((s) => [s.slug, s]));
const mvByName = new Map(moves.map((m) => [m.name, m]));
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

// [[Move]], {{Ability}}, <<Item>>, ((slug|Text)) -> links; names we have no page for stay plain text
export const md = (s: string) => esc(s)
  .replace(/\[\[(.+?)\]\]/g, (_, n) => (mvByName.has(n) ? `<a href="${moveUrl({ name: n })}">${n}</a>` : n))
  .replace(/\{\{(.+?)\}\}/g, (_, n) => (abilityByName.has(n) ? `<a href="${abilityUrl(n)}">${n}</a>` : n))
  .replace(/&lt;&lt;(.+?)&gt;&gt;/g, (_, n) => { const k = n.replace(/&#39;|&apos;/g, "'"); return itemByName.has(k) ? `<a href="${itemUrl({ name: k })}">${k}</a>` : k; })
  .replace(/\(\((.+?)\|(.+?)\)\)/g, (_, sl, t) => (bySlug.has(sl) ? `<a href="${statusUrl(sl)}">${t}</a>` : t));

// Abilities that work on every non-volatile status
const ALL_MAJOR: [string, string, string][] = [
  ['Comatose', 'Prevents', "counts as asleep, so can't get another status"], ['Purifying Salt', 'Prevents', "can't get a status"],
  ['Leaf Guard', 'Prevents', "can't get a status in harsh sunlight"], ['Flower Veil', 'Prevents', "Grass-type allies can't get a status"],
  ['Shields Down', 'Prevents', "Meteor Form can't get a status"], ['Natural Cure', 'Cures', 'cured on switching out'],
  ['Shed Skin', 'Cures', '33% chance to cure itself each turn'], ['Hydration', 'Cures', 'cured at the end of a turn in rain'], ['Healer', 'Cures', "30% chance to cure an ally's status each turn"],
];
export const abilitiesFor = (s: Status) => {
  const rows = [...s.abilities, ...(s.kind === 'major' ? ALL_MAJOR.filter(([n]) => !(s.slug === 'sleep' && n === 'Comatose') && !s.abilities.some(([x]) => x === n)) : [])];
  const order = ['Causes', 'Prevents', 'Cures', 'Works with'];
  return rows.filter(([n]) => abilityByName.has(n)).sort((a, b) => order.indexOf(a[1]) - order.indexOf(b[1]));
};
export const itemsFor = (s: Status) => s.items.filter(([n]) => itemByName.has(n));

// Moves that cause it: primary status, volatile, or a secondary chance; plus hand-added ones
export type MoveRow = { m: any; chance: number; note: string };
export const movesFor = (s: Status): MoveRow[] => {
  const out = new Map<string, MoveRow>();
  const add = (name: string, chance: number, note = '') => { const m = mvByName.get(name); if (m && !out.has(m.id)) out.set(m.id, { m, chance, note }); };
  for (const d of Dex.moves.all()) {
    if (d.isNonstandard && d.isNonstandard !== 'Past') continue;
    if (!moveById.has(d.id)) continue;
    const self = d.target === 'self' || d.target === 'allySide';
    if (s.moves.status && d.status === s.moves.status && !self) add(d.name, 100);
    if (s.moves.vol?.includes(String(d.volatileStatus)) && !self) add(d.name, 100);
    for (const x of d.secondaries ?? []) {
      if (s.moves.status && x.status === s.moves.status) add(d.name, x.chance ?? 100);
      if (s.moves.vol?.includes(String(x.volatileStatus))) add(d.name, x.chance ?? 100);
    }
  }
  for (const [n, c, note] of s.moves.extra ?? []) { const r = out.get(mvByName.get(n)?.id); if (r) r.note = note; else add(n, c, note); }
  return [...out.values()].sort((a, b) => b.chance - a.chance || a.m.name.localeCompare(b.m.name));
};
// Moves that thaw the user (freeze page)
export const thawMoves = () => moves.filter((m) => m.flags?.includes('defrost')).sort((a, b) => a.name.localeCompare(b.name));

// Move id -> the conditions it causes (for the "Causes" row on move pages)
let byMove: Map<string, { s: Status; chance: number }[]> | null = null;
export const statusesOfMove = (id: string) => {
  if (!byMove) { byMove = new Map(); for (const s of statuses) for (const r of movesFor(s)) (byMove.get(r.m.id) ?? byMove.set(r.m.id, []).get(r.m.id)!).push({ s, chance: r.chance }); }
  return byMove.get(id) ?? [];
};
