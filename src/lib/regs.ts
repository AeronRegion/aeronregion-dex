// Formats & regulations (VGC regs, Champions regs, Smogon tiers): built by scripts/regs.mjs from Showdown's rules.
import regsData from '../data/regs.json';
import { speciesById, moveById, abilityByName, itemByName } from './data';
import { formats as usageFormats } from './usage';

export type Reg = {
  id: string; group: string; section: string; order: number; checked: boolean; name: string; when: string | null; showdown: string; game: string;
  gameType: string; level: number; teamSize: number; picked: number | null; pickRule: string | null;
  speciesClause: boolean; itemClause: boolean; restrictedMax: number; restricted: string[];
  pool: string[]; legal: string[]; items: string[]; megaBans: string[]; megas: string[]; banned: string[]; banMoves: string[]; banAbilities: string[]; banItems: string[];
  banlist: string[]; tags: string[]; rules: { name: string; desc: string }[];
};
export const regsBuilt: string = (regsData as any).built;
// regs.json stores pool/items as keys into shared `lists` (many formats share one pool); legal = pool minus banned.
const LISTS = (regsData as any).lists as Record<string, string[]>;
export const regs = ((regsData as any).formats as any[]).map((f) => {
  const pool = LISTS[f.pool] ?? [], ban = new Set(f.banned as string[]);
  return { ...f, pool, items: LISTS[f.items] ?? [], legal: pool.filter((n) => !ban.has(n)) } as Reg;
});
/** VGC regulations (Scarlet & Violet, Champions): formats in the Teambuilder's picker. */
export const vgcRegs = regs.filter((r) => r.group.startsWith('VGC'));
// Teambuilder picker: every other checked Showdown format, in Showdown's sections and order (formats the picker already
// has as tiers or VGC regulations are left out: sv-/dbl-/nd- options and reg-…)
const DUP = new Set(['sm-ou', 'sm-ubers', 'sm-uu', 'sm-ru', 'sm-nu', 'sm-pu', 'sm-zu', 'sm-lc', 'sm-monotype', 'sm-anythinggoes', 'sm-doublesou', 'sm-doublesubers', 'sm-doublesuu', 'sm-doubleslc', 'nd-ou', 'nd-uu', 'nd-ru']);
export const sdPicker: [string, Reg[]][] = [];
for (const r of regs) {
  if (!r.checked || DUP.has(r.id) || /VGC/.test(r.group) && !r.id.startsWith('sd-')) continue;
  const last = sdPicker[sdPicker.length - 1];
  if (last?.[0] === r.section) last[1].push(r); else { const g = sdPicker.find((x) => x[0] === r.section); g ? g[1].push(r) : sdPicker.push([r.section, [r]]); }
}
export const GROUPS = [...new Set(regs.map((r) => r.section))];

const toId = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
/** ARdex species for a Showdown name (null when ARdex has no page for it). */
export const sp = (name: string) => speciesById.get(toId(name)) ?? null;
export const mv = (name: string) => moveById.get(toId(name)) ?? null;
export const ab = (name: string) => abilityByName.get(name) ?? null;
export const it = (name: string) => itemByName.get(name) ?? null;

/** Only names ARdex knows (cosmetic forms like Pikachu-Kalos or Arceus-Fire are covered by their base). */
export const known = (names: string[]) => names.map(sp).filter(Boolean) as any[];

export const GAME: Record<string, string> = { sv: 'Scarlet & Violet', champions: 'Pokémon Champions', natdex: 'National Dex', gen8: 'Sword & Shield', gen7: 'Sun & Moon / USUM', gen6: 'X & Y / ORAS', gen5: 'Black & White', gen4: 'Diamond, Pearl & Platinum', gen3: 'Ruby, Sapphire & Emerald', gen2: 'Gold & Silver', gen1: 'Red & Blue' };
export const battleLabel = (r: Reg) => `${r.gameType === 'doubles' ? 'Doubles' : 'Singles'}, ${r.picked ? `bring ${r.teamSize} pick ${r.picked}` : `${r.teamSize}v${r.teamSize}`}`;

// Pokédex limits worth spelling out (the pool already applies them)
export const dexRule = (r: Reg) => r.rules.some((x) => x.name === 'Paldea Pokedex') ? 'Paldea Pokédex only'
  : r.rules.some((x) => x.name === 'Little Cup') ? 'Little Cup: only Pokémon that have not evolved yet and can still evolve'
  : r.game === 'champions' ? 'Pokémon in Pokémon Champions' : /^gen\d$/.test(r.game) ? `Pokémon in ${GAME[r.game]}` : r.rules.some((x) => x.name === 'Min Source Gen') ? 'Pokémon obtainable in Scarlet & Violet' : 'Every Pokémon in Scarlet & Violet';

/** Usage page for the same format, when ARdex has its data. */
const USAGE: Record<string, string> = {
  'reg-a': 'sd-gen9vgc2023series1', 'reg-b': 'sd-gen9vgc2023series2', 'reg-c': 'sd-gen9vgc2023regulationc', 'reg-d': 'sd-gen9vgc2023regulationd',
  'reg-e': 'sd-gen9vgc2023regulatione', 'reg-f': 'sd-gen9vgc2026regf', 'reg-g': 'sd-gen9vgc2025regg', 'reg-h': 'sd-gen9vgc2025regh',
  'reg-i': 'sd-gen9vgc2026regi', 'reg-j': 'sd-gen9vgc2025regj', 'reg-m-a': 'sd-gen9championsvgc2026regma', 'reg-m-b': 'sd-gen9championsvgc2026regmb',
  'reg-m-c': 'sd-gen9championsvgc2026regmc', 'reg-m-d': 'sd-gen9championsvgc2026regmd',
};
const usageIds = new Set((usageFormats as any[]).map((f) => f.id));
export const usageId = (r: Reg) => {
  const id = USAGE[r.id] ?? (r.id.startsWith('sm-') ? `sm-gen9${r.id.slice(3)}` : null);
  return id && usageIds.has(id) ? id : null;
};
