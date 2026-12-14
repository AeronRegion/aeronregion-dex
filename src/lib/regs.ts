// Formats & regulations (VGC regs, Champions regs, Smogon tiers): built by scripts/regs.mjs from Showdown's rules.
import regsData from '../data/regs.json';
import { speciesById, moveById, abilityByName, itemByName } from './data';
import { formats as usageFormats } from './usage';

export type Reg = {
  id: string; group: string; name: string; when: string | null; showdown: string; game: 'sv' | 'champions' | 'natdex';
  gameType: string; level: number; teamSize: number; picked: number | null; pickRule: string | null;
  speciesClause: boolean; itemClause: boolean; restrictedMax: number; restricted: string[];
  pool: string[]; legal: string[]; items: string[]; megaBans: string[]; megas: string[]; banned: string[]; banMoves: string[]; banAbilities: string[]; banItems: string[];
  banlist: string[]; tags: string[]; rules: { name: string; desc: string }[];
};
export const regsBuilt: string = (regsData as any).built;
export const regs = (regsData as any).formats as Reg[];
/** VGC regulations (Scarlet & Violet, Champions): formats in the Teambuilder's picker. */
export const vgcRegs = regs.filter((r) => r.group.startsWith('VGC'));
export const GROUPS = [...new Set(regs.map((r) => r.group))];

const toId = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
/** ARdex species for a Showdown name (null when ARdex has no page for it). */
export const sp = (name: string) => speciesById.get(toId(name)) ?? null;
export const mv = (name: string) => moveById.get(toId(name)) ?? null;
export const ab = (name: string) => abilityByName.get(name) ?? null;
export const it = (name: string) => itemByName.get(name) ?? null;

/** Only names ARdex knows (cosmetic forms like Pikachu-Kalos or Arceus-Fire are covered by their base). */
export const known = (names: string[]) => names.map(sp).filter(Boolean) as any[];

export const GAME = { sv: 'Scarlet & Violet', champions: 'Pokémon Champions', natdex: 'National Dex' } as const;
export const battleLabel = (r: Reg) => `${r.gameType === 'doubles' ? 'Doubles' : 'Singles'}, ${r.picked ? `bring ${r.teamSize} pick ${r.picked}` : `${r.teamSize}v${r.teamSize}`}`;

// Pokédex limits worth spelling out (the pool already applies them)
export const dexRule = (r: Reg) => r.rules.some((x) => x.name === 'Paldea Pokedex') ? 'Paldea Pokédex only'
  : r.rules.some((x) => x.name === 'Little Cup') ? 'Little Cup: only Pokémon that have not evolved yet and can still evolve'
  : r.game === 'champions' ? 'Pokémon in Pokémon Champions' : r.rules.some((x) => x.name === 'Min Source Gen') ? 'Pokémon obtainable in Scarlet & Violet' : 'Every Pokémon in Scarlet & Violet';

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
