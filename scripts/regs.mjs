// Builds regulation data (VGC regs, Champions regs, Smogon tiers) from Showdown's own rules.
// Data: @pkmn/sim + @pkmn/mods (latest). Champions Reg M-A's mod was dropped later, so it comes from the
// June 2026 packages (devDependencies pkmn-sim-0-10 / pkmn-mods-0-10, pinned to 0.10.11).
// Run: node scripts/regs.mjs  -> src/data/regs.json (+ ../aeronregion-events/src/data/regs.json when that repo sits next to this one)
// Re-run when Showdown changes a tier or a new regulation starts (update the list F below), then check the totals it prints.
// Every other format Showdown lists (Grant, 21 DEC 2026: "every single regulation that's listed on pokemonshowdown") comes from
// Showdown's own config/formats.ts: `node scripts/regs.mjs --sync` downloads the latest copy to scripts/data/showdown-formats.ts first.
// Each gets `section` (Showdown's heading) and `order` (its place in Showdown's list); randomized formats are skipped (no teams).
// Formats whose mod isn't in @pkmn (Pet Mods' custom Pokémon) get checked: false (listed, legality not checked).
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
import { execSync } from 'node:child_process';
if (process.argv.includes('--sync')) for (const [f, u] of [['formats', 'config/formats.ts'], ['rulesets', 'data/rulesets.ts']]) execSync(`curl -sfo scripts/data/showdown-${f}.ts https://raw.githubusercontent.com/smogon/pokemon-showdown/master/${u}`);
const sim = require('@pkmn/sim');
const simOld = require('pkmn-sim-0-10');
const MODS = ['gen9dlc1', 'gen9predlc', 'champions', 'championsregmb', 'gen8dlc1', 'gen7letsgo', 'gen7sm', 'gen6xy', 'gen5bw1', 'gen4pt', 'gen3rs', 'gen3frlg', 'gen2stadium2', 'gen1stadium', 'gen1jpn'];
for (const id of MODS) sim.Dex.mod(id, require(`@pkmn/mods/${id}`));
for (const id of ['champions', 'championsregma']) simOld.Dex.mod(id, require(`pkmn-mods-0-10/${id}`));
sim.Dex.formats.extend(require('@pkmn/mods/champions').Formats.filter((x) => x.name && !sim.Dex.formats.get(x.name, true).exists));

const FLAT = ['Flat Rules', '!! Adjust Level = 50', 'Min Source Gen = 9', 'VGC Timer', 'Open Team Sheets'];
// pool = the format's structural rules only (game, Pokédex, Little Cup); everything legal there but not in the format is an individual ban
const VGC_POOL = ['Obtainable', 'Min Source Gen = 9', 'Adjust Level = 50'];
const F = [
  // Scarlet & Violet VGC (definitions from Showdown's config/formats.ts as last used for each regulation)
  { id: 'reg-a', group: 'VGC: Scarlet & Violet', name: 'Regulation A', when: 'DEC 2022 - JAN 2023', showdown: '[Gen 9] VGC 2023 Series 1', mod: 'gen9predlc', ruleset: [...FLAT, 'Paldea Pokedex'], banlist: ['Sub-Legendary', 'Paradox'], pool: [...VGC_POOL, 'Paldea Pokedex'] },
  { id: 'reg-b', group: 'VGC: Scarlet & Violet', name: 'Regulation B', when: 'FEB 2023 - MAR 2023', showdown: '[Gen 9] VGC 2023 Series 2', mod: 'gen9predlc', ruleset: [...FLAT, 'Paldea Pokedex'], banlist: ['Sub-Legendary'], pool: [...VGC_POOL, 'Paldea Pokedex'] },
  { id: 'reg-c', group: 'VGC: Scarlet & Violet', name: 'Regulation C', when: 'APR 2023 - JUN 2023', showdown: '[Gen 9] VGC 2023 Reg C', mod: 'gen9predlc', ruleset: [...FLAT, 'Paldea Pokedex'], banlist: [], pool: [...VGC_POOL, 'Paldea Pokedex'] },
  { id: 'reg-d', group: 'VGC: Scarlet & Violet', name: 'Regulation D', when: 'JUL 2023 - SEP 2023', showdown: '[Gen 9] VGC 2023 Reg D', mod: 'gen9predlc', ruleset: FLAT, banlist: ['Walking Wake', 'Iron Leaves'], pool: VGC_POOL },
  { id: 'reg-e', group: 'VGC: Scarlet & Violet', name: 'Regulation E', when: 'OCT 2023 - JAN 2024', showdown: '[Gen 9] VGC 2023 Regulation E', mod: 'gen9dlc1', ruleset: FLAT, banlist: ['Walking Wake', 'Iron Leaves'], pool: VGC_POOL },
  { id: 'reg-f', group: 'VGC: Scarlet & Violet', name: 'Regulation F', when: 'JAN 2024 - APR 2024, DEC 2025 - MAR 2026', showdown: '[Gen 9] VGC 2024 Reg F', mod: 'gen9', ruleset: FLAT, banlist: [], pool: VGC_POOL },
  { id: 'reg-g', group: 'VGC: Scarlet & Violet', name: 'Regulation G', when: 'MAY 2024 - AUG 2024, JAN 2025 - APR 2025', showdown: '[Gen 9] VGC 2024 Reg G', mod: 'gen9', ruleset: [...FLAT, 'Limit One Restricted'], restricted: ['Restricted Legendary'], banlist: [], pool: VGC_POOL },
  { id: 'reg-h', group: 'VGC: Scarlet & Violet', name: 'Regulation H', when: 'SEP 2024 - DEC 2024, SEP 2025 - NOV 2025', showdown: '[Gen 9] VGC 2024 Reg H', mod: 'gen9', ruleset: FLAT, banlist: ['Sub-Legendary', 'Paradox', 'Gouging Fire', 'Iron Boulder', 'Iron Crown', 'Raging Bolt'], pool: VGC_POOL },
  { id: 'reg-i', group: 'VGC: Scarlet & Violet', name: 'Regulation I', when: 'MAY 2025 - AUG 2025, again from JAN 2026', showdown: '[Gen 9] VGC 2025 Reg I', mod: 'gen9', ruleset: [...FLAT, 'Limit Two Restricted'], restricted: ['Restricted Legendary'], banlist: [], pool: VGC_POOL },
  { id: 'reg-j', group: 'VGC: Scarlet & Violet', name: 'Regulation J', when: 'SEP 2025 - JAN 2026 (Ranked Battles only)', showdown: '[Gen 9] VGC 2025 Reg J', mod: 'gen9', ruleset: ['Flat Rules', '!! Adjust Level = 50', 'Min Source Gen = 9', 'VGC Timer', 'Limit Two Restricted'], restricted: ['Restricted Legendary', 'Mythical'], banlist: [], pool: VGC_POOL },
  // Pokémon Champions VGC
  { id: 'reg-m-a', group: 'VGC: Pokémon Champions', name: 'Regulation M-A', when: 'APR 2026 - JUN 2026', showdown: '[Gen 9 Champions] VGC 2026 Reg M-A', old: true, mod: 'championsregma', ruleset: ['Flat Rules', 'VGC Timer', 'Open Team Sheets'], banlist: [], pool: ['Obtainable'] },
  { id: 'reg-m-b', group: 'VGC: Pokémon Champions', name: 'Regulation M-B', when: 'JUN 2026 - SEP 2026', showdown: '[Gen 9 Champions] VGC 2026 Reg M-B', mod: 'championsregmb', ruleset: ['Flat Rules', 'VGC Timer', 'Open Team Sheets'], banlist: [], pool: ['Obtainable'] },
  { id: 'reg-m-c', group: 'VGC: Pokémon Champions', name: 'Regulation M-C', when: 'SEP 2026 - DEC 2026', showdown: '[Gen 9 Champions] VGC 2026 Reg M-C', mod: 'champions', ruleset: ['Flat Rules', 'VGC Timer', 'Open Team Sheets'], banlist: [
    'Cobalion', 'Cryogonal', 'Dondozo', 'Flamigo', 'Flygon', 'Grafaiai', 'Greninja-Bond', 'Grumpig', 'Heatran', 'Kecleon', 'Latias', 'Latios', 'Porygon-Z', 'Regice', 'Regidrago', 'Regieleki',
    'Regigigas', 'Regirock', 'Registeel', 'Seviper', 'Tatsugiri', 'Terrakion', 'Virizion', 'Zangoose', 'Adrenaline Orb', 'Assault Vest', 'Choice Band', 'Choice Specs', 'Flame Orb', 'Heatranite',
    'Latiasite', 'Latiosite', 'Mirror Herb', 'Tatsugirinite', 'Toxic Orb', 'Weakness Policy'], pool: ['Obtainable'] },
  { id: 'reg-m-d', group: 'VGC: Pokémon Champions', name: 'Regulation M-D', when: 'from DEC 2026 (current)', showdown: '[Gen 9 Champions] VGC 2026 Reg M-D', mod: 'champions', ruleset: ['Flat Rules', 'VGC Timer', 'Open Team Sheets'], banlist: [], pool: ['Obtainable'] },
  // Smogon tiers (current Showdown definitions)
  ...[['ou', 'OU'], ['ubers', 'Ubers'], ['uu', 'UU'], ['ru', 'RU'], ['nu', 'NU'], ['pu', 'PU'], ['zu', 'ZU'], ['lc', 'LC'], ['monotype', 'Monotype'], ['1v1', '1v1'], ['anythinggoes', 'Anything Goes']]
    .map(([k, n]) => ({ id: `sm-${k}`, group: 'Smogon singles', name: n, showdown: `gen9${k}`, pool: k === 'lc' ? ['Obtainable', 'Little Cup', 'Adjust Level = 5'] : ['Obtainable', 'Max Level = 100'] })),
  ...[['doublesou', 'Doubles OU'], ['doublesubers', 'Doubles Ubers'], ['doublesuu', 'Doubles UU'], ['doubleslc', 'Doubles LC'], ['2v2doubles', '2v2 Doubles']]
    .map(([k, n]) => ({ id: `sm-${k}`, group: 'Smogon doubles', name: n, showdown: `gen9${k}`, pool: k === 'doubleslc' ? ['Obtainable', 'Little Cup', 'Adjust Level = 5'] : ['Obtainable', 'Max Level = 100'] })),
  // National Dex (Grant, 14 DEC 2026: build for a National Dex RU tournament): past Pokémon, items and Megas allowed
  ...[['nationaldex', 'National Dex OU'], ['nationaldexuu', 'National Dex UU'], ['nationaldexru', 'National Dex RU'], ['nationaldexdoubles', 'National Dex Doubles']]
    .map(([k, n]) => ({ id: `nd-${k.replace('nationaldex', '') || 'ou'}`, group: 'National Dex', name: n, showdown: `gen9${k}`, natdex: true, pool: ['Obtainable', 'NatDex Mod', 'Max Level = 100'] })),
  ...[['ou', 'Champions OU'], ['uu', 'Champions UU'], ['doublesou', 'Champions Doubles OU']]
    .map(([k, n]) => ({ id: `ch-${k}`, group: 'Smogon: Pokémon Champions', name: n, showdown: `[Gen 9 Champions] ${n.replace('Champions ', '')}`, mod: 'champions', pool: ['Obtainable'] })),
];

// ── Every other Showdown format ──
const esbuild = require('esbuild');
const js = esbuild.transformSync(fs.readFileSync('scripts/data/showdown-formats.ts', 'utf8'), { loader: 'ts', format: 'cjs' }).code;
const live = (() => { const mod = { exports: {} }; new Function('exports', 'require', 'module', js)(mod.exports, (x) => (x === '../sim/team-validator' ? sim : require(x)), mod); return mod.exports.Formats; })();
// rules Showdown added after this @pkmn release (Standard OMs, Standard Draft, Forme Clause...) come from its data/rulesets.ts
{
  const rjs = esbuild.transformSync(fs.readFileSync('scripts/data/showdown-rulesets.ts', 'utf8'), { loader: 'ts', format: 'cjs' }).code;
  const mod = { exports: {} };
  globalThis.toID ??= sim.toID; globalThis.Dex ??= sim.Dex; globalThis.Utils ??= { splitFirst: (s, d, n = 1) => { const out = []; let rest = s; while (out.length < n) { const i = rest.indexOf(d); if (i < 0) break; out.push(rest.slice(0, i)); rest = rest.slice(i + d.length); } out.push(rest); while (out.length <= n) out.push(''); return out; } };
  new Function('exports', 'require', 'module', rjs)(mod.exports, (x) => (x === '../sim/team-validator' ? sim : require(x)), mod);
  const add = mod.exports.Rulesets;
  for (const d of [sim.Dex, ...Object.values(sim.Dex.dexes ?? {})]) { const R = d.data.Rulesets; for (const k in add) if (!R[k]) R[k] = add[k]; }
}
const toID0 = (x) => String(x).toLowerCase().replace(/[^a-z0-9]+/g, '');
const known = new Set(Object.keys(sim.Dex.dexes ?? {}));
const curated = new Map(F.map((f) => [toID0(f.showdown), f]));
{
  let section = '', order = 0;
  for (const d of live) {
    if (d.section) { section = d.section; continue; }
    if (!d.name) continue;
    order++;
    const c = curated.get(toID0(d.name));
    if (c) { c.section = section; c.order = order; continue; }
    if (d.team) continue; // random battles: no teams to build
    const mod = d.mod ?? 'gen9';
    const base = known.has(mod) || MODS.includes(mod) ? mod : /^champions/.test(mod) ? 'champions' : /^gen\d/.test(mod) ? mod.slice(0, 4) : 'gen9';
    F.push({ id: `sd-${toID0(d.name)}`, group: section, section, order, name: d.name.replace(/^\[Gen 9\] /, '').replace(/^\[Gen 9 Champions\]/, '[Champions]'), showdown: d.name, auto: true, def: d, baseMod: base, petMod: section === 'Pet Mods' || (base !== mod && !/mixandmega|pokebilities|sharedpower|partnersincrime|passiveaggressive|pokemoves|sharingiscaring|teraoverride|linked|fullpotential|biomechmons|thecardgame/.test(mod)) });
  }
}
for (const f of F) if (!f.section) { f.section = f.group.startsWith('VGC') ? 'Past VGC Regulations' : f.group; f.order = 9999; }

const TAGS = new Set(['Uber', 'AG', 'OU', 'UUBL', 'UU', 'RUBL', 'RU', 'NUBL', 'NU', 'PUBL', 'PU', 'ZUBL', 'ZU', 'NFE', 'LC', 'DUber', 'DOU', 'DBL', 'DUU', 'Sub-Legendary', 'Paradox', 'Mythical', 'Restricted Legendary', 'Legendary', 'Mega', 'ND Uber', 'ND AG', 'ND OU', 'ND UUBL', 'ND UU', 'ND RUBL', 'ND RU']);
const SKIP = new Set(['Standard', 'Standard AG', 'Standard Doubles', 'Standard NatDex', 'Flat Rules', 'Obtainable', 'Obtainable Moves', 'Obtainable Abilities', 'Obtainable Formes', 'Obtainable Misc', 'EV Limit', 'HP Percentage Mod', 'Cancel Mod', 'Nickname Clause', 'Timer Starting', 'Timer Grace', 'Timer Add Per Turn', 'Timer Max Per Turn', 'Timer Max First Turn', 'Timeout Auto Choose', 'DC Timer Bank', 'Min Team Size', 'Max Team Size', 'Default Level', 'Picked Team Size', 'Adjust Level', 'Max Level', 'Illusion Level Mod', 'Stat Points Limit', 'Max Move Count']);
const toID = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '');
let n = 0;
const mkFormat = (S, base, extra) => {
  const name = `[ARGEN ${n++}]`;
  S.Dex.formats.extend([{ name, ...base, ...extra }]);
  return S.Dex.formats.get(name, true);
};

const out = [];
for (const f of F) {
  const S = f.old ? simOld : sim;
  let fmt;
  if (f.auto) {
    const meta = { id: f.id, group: f.group, section: f.section, order: f.order, name: f.name, when: null, showdown: f.showdown, gameType: f.def.gameType ?? 'singles' };
    if (f.petMod || /Custom Game/.test(f.showdown)) { out.push({ ...meta, checked: false, game: f.baseMod.startsWith('champions') ? 'champions' : f.baseMod.slice(0, 4) === 'gen9' ? 'sv' : f.baseMod.slice(0, 4), level: 100, teamSize: 6, picked: null, pickRule: null, speciesClause: true, itemClause: false, restrictedMax: -1, restricted: [], pool: [], legal: [], megas: [], banned: [], items: [], megaBans: [], banMoves: [], banAbilities: [], banItems: [], banlist: f.def.banlist ?? [], tags: [], rules: [] }); console.error(`${f.id.padEnd(40)} not checked (${f.def.mod})`); continue; }
    try {
      fmt = sim.Dex.formats.get(f.showdown, true);
      if (!fmt.exists) { const { section, column, ...d } = f.def; sim.Dex.formats.extend([{ ...d, mod: f.baseMod }]); fmt = sim.Dex.formats.get(f.showdown, true); }
      sim.Dex.formats.getRuleTable(fmt);
    } catch (e) { console.error('skip', f.showdown, String(e.message).slice(0, 120)); continue; }
    const rt0 = sim.Dex.formats.getRuleTable(fmt);
    const lvl = rt0.adjustLevel ? `Adjust Level = ${rt0.adjustLevel}` : `Max Level = ${rt0.maxLevel || 100}`;
    f.pool = rt0.has('littlecup') ? ['Obtainable', 'Little Cup'] : rt0.has('natdexmod') || rt0.has('standardnatdex') ? ['Obtainable', 'NatDex Mod', lvl] : String(fmt.mod).startsWith('champions') ? ['Obtainable'] : ['Obtainable', lvl];
    f.natdex = rt0.has('natdexmod') || rt0.has('standardnatdex');
  } else if (f.ruleset) fmt = mkFormat(S, { mod: f.mod, gameType: 'doubles', ruleset: f.ruleset, banlist: f.banlist ?? [], restricted: f.restricted ?? [] }, {});
  else {
    fmt = S.Dex.formats.get(f.showdown, true);
    if (!fmt.exists) { console.error('missing format', f.showdown); process.exit(1); }
  }
  try { // a format the validator can't handle is listed unchecked instead of stopping the build
  const dex = S.Dex.forFormat(fmt);
  const rt = S.Dex.formats.getRuleTable(fmt);
  const poolFmt = mkFormat(S, { mod: fmt.mod, gameType: fmt.gameType, ruleset: f.pool, banlist: [] }, {});
  const level = rt.adjustLevel || rt.maxLevel || 100;
  const setLevel = rt.maxLevel || 100; // event Pokémon can need a higher level; Adjust Level formats scale it down anyway
  const vMain = new S.TeamValidator(fmt);
  const vPool = new S.TeamValidator(poolFmt);
  const legalUnder = (v, sp, itemOverride, asSpecies) => {
    const learn = new Set();
    for (let s = sp; s; s = s.prevo ? dex.species.get(s.prevo) : null) {
      const ls = dex.species.getLearnsetData(s.id)?.learnset; if (ls) for (const m in ls) learn.add(m);
      if (s.changesFrom) { const b = dex.species.get(s.changesFrom); const l2 = dex.species.getLearnsetData(b.id)?.learnset; if (l2) for (const m in l2) learn.add(m); }
      if (!s.prevo) break;
    }
    if (!learn.size && sp.baseSpecies !== sp.name) { const ls = dex.species.getLearnsetData(dex.species.get(sp.baseSpecies).id)?.learnset; if (ls) for (const m in ls) learn.add(m); }
    const moves = [...learn].filter((m) => !dex.moves.get(m).isNonstandard).slice(0, 8);
    if (!moves.length) moves.push('tackle');
    const abilities = Object.values(sp.abilities).filter(Boolean);
    const item = itemOverride ?? (sp.requiredItem || sp.requiredItems?.[0] || '');
    const spName = asSpecies ?? sp.name;
    let lastErr = null;
    for (const ability of abilities) for (const move of moves) {
      const set = { name: spName, species: spName, item, ability, moves: [move], nature: 'Hardy', gender: '', evs: { hp: 1, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }, ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 }, level: setLevel };
      const errs = v.validateSet(set, {});
      if (!errs || !errs.length) return true;
      lastErr = errs;
    }
    return lastErr;
  };
  const pool = [], legal = [], banned = [], why = {};
  for (const sp of dex.species.all()) {
    if (!sp.exists || /-Mega(-[XYZ])?$|-Mega-|-Primal$/.test(sp.name) || sp.isCosmeticForme || sp.forme === 'Gmax' || /-(Gmax|Totem)$/.test(sp.name) || sp.isMega || sp.isPrimal) continue;
    if (sp.battleOnly && !sp.requiredItem) continue; // item formes (Zacian-Crowned) stay: teams can list them
    if (sp.isNonstandard && !['Past'].includes(sp.isNonstandard) && fmt.mod !== 'champions' && !String(fmt.mod).startsWith('champions')) { if (sp.isNonstandard === 'CAP' || sp.isNonstandard === 'LGPE' || sp.isNonstandard === 'Custom' || sp.isNonstandard === 'Future') continue; }
    if (legalUnder(vPool, sp) !== true) continue;
    pool.push(sp.name);
    const r = legalUnder(vMain, sp);
    if (r === true) legal.push(sp.name); else { banned.push(sp.name); why[sp.name] = r[0]; }
  }
  // Megas (Champions): legal when the base is legal and its stone isn't banned
  const megas = [], stoneBans = new Set();
  for (const sp of dex.species.all()) {
    if (!sp.exists || !sp.isMega && !/-Mega/.test(sp.name) || sp.isNonstandard && sp.isNonstandard !== 'Past' && !String(fmt.mod).startsWith('champions')) continue;
    const stone = sp.requiredItem; if (!stone) continue;
    const it = dex.items.get(stone); if (!it.exists || it.isNonstandard && !(f.natdex && it.isNonstandard === 'Past')) continue;
    const base = dex.species.get(typeof sp.battleOnly === 'string' ? sp.battleOnly : sp.baseSpecies);
    if (!pool.includes(base.name)) continue;
    if (legalUnder(vMain, base, it.name) === true) megas.push(sp.name);
    else if (legal.includes(base.name) && !rt.isBanned(`item:${it.id}`)) stoneBans.add(it.name); // the base is fine but its Mega isn't (Champions OU: Gengarite)
  }
  const limit = rt.has('limitonerestricted') ? 1 : rt.has('limittworestricted') ? 2 : -1;
  // sd- entries keep Showdown's restricted list in f.def (Verifier, 21 DEC 2026: VGC 2022 had a limit but no list)
  const restricted = rt.restrictedSpecies?.size || f.restricted || f.def?.restricted || limit > 0 ? legal.filter((nm) => rt.isRestrictedSpecies(dex.species.get(nm))) : [];
  const std = (x) => !x.isNonstandard || x.isNonstandard === 'Unobtainable' && false;
  const banMoves = dex.moves.all().filter((m) => std(m) && (rt.isBanned(`move:${m.id}`) || (rt.has('ohkoclause') && m.ohko))).map((m) => m.name).sort();
  const banAbilities = dex.abilities.all().filter((a) => std(a) && a.num > 0 && rt.isBanned(`ability:${a.id}`)).map((a) => a.name).sort();
  const banItems = dex.items.all().filter((i) => std(i) && rt.isBanned(`item:${i.id}`)).map((i) => i.name).sort();
  const megaBans = [...stoneBans].filter((n) => !banItems.includes(n)).sort(); // stones whose Mega is above this tier
  const items = dex.items.all().filter((i) => (!i.isNonstandard || f.natdex && i.isNonstandard === 'Past') && !i.isPokeball && i.num > 0 || i.isNonstandard === null && i.megaStone).map((i) => i.name).sort();
  // explicit banlist / clauses as written by Showdown (for the rules text)
  const rules = [...rt.keys()].filter((k) => !/^[-+*!]/.test(k)).map((k) => { const r = dex.formats.get(k); return r.exists && !SKIP.has(r.name) ? { name: r.name, desc: r.desc ?? '' } : null; }).filter(Boolean);
  const pickRule = rt.pickedTeamSize ? `Bring ${rt.maxTeamSize}, pick ${rt.pickedTeamSize}` : null;
  const entry = {
    id: f.id, group: f.group, name: f.name, when: f.when ?? null, showdown: fmt.name.startsWith('[ARGEN') ? f.showdown : fmt.name,
    section: f.section, order: f.order, checked: true,
    game: String(fmt.mod).startsWith('champions') ? 'champions' : f.natdex ? 'natdex' : /^gen[1-8]/.test(fmt.mod) ? String(fmt.mod).slice(0, 4) : 'sv',
    gameType: fmt.gameType ?? 'singles', level, teamSize: rt.maxTeamSize, picked: rt.pickedTeamSize ?? null, pickRule,
    speciesClause: rt.has('speciesclause'), itemClause: rt.has('itemclause'),
    restrictedMax: limit, restricted,
    pool, legal, megas, banned, items, megaBans, banMoves, banAbilities, banItems,
    banlist: f.banlist ?? fmt.banlist ?? [], tags: [...(f.banlist ?? fmt.banlist ?? [])].filter((b) => TAGS.has(b)),
    rules,
  };
  if (f.auto && !legal.length) { entry.checked = false; entry.pool = []; entry.banned = []; console.error('  -> nothing validated, listed as not checked'); }
  out.push(entry);
  console.error(`${f.id.padEnd(16)} pool ${String(pool.length).padStart(4)} legal ${String(legal.length).padStart(4)} banned ${String(banned.length).padStart(4)} restricted ${restricted.length} limit ${limit} lvl ${level} megas ${megas.length} itemsOK ${items.length} moves ${banMoves.length} ab ${banAbilities.length} items ${banItems.length}`);
  if (process.env.WHY && f.id === process.env.WHY) for (const [k, v] of Object.entries(why).slice(0, 40)) console.error('  ', k, '|', v);
  } catch (e) { console.error('unchecked', f.showdown, String(e.message).slice(0, 120)); if (!f.auto) throw e;
    out.push({ id: f.id, group: f.group, section: f.section, order: f.order, name: f.name, when: null, showdown: f.showdown, checked: false, game: 'sv', gameType: fmt?.gameType ?? 'singles', level: 100, teamSize: 6, picked: null, pickRule: null, speciesClause: true, itemClause: false, restrictedMax: -1, restricted: [], pool: [], legal: [], megas: [], banned: [], items: [], megaBans: [], banMoves: [], banAbilities: [], banItems: [], banlist: [], tags: [], rules: [] }); }
}
out.sort((a, b) => a.order - b.order);
const ver = (p) => JSON.parse(fs.readFileSync(`node_modules/${p}/package.json`, 'utf8')).version;
const doc = { built: new Date().toISOString().slice(0, 10), source: `Pokémon Showdown's format rules via @pkmn/sim ${ver('@pkmn/sim')} + @pkmn/mods ${ver('@pkmn/mods')} (Reg M-A: ${ver('pkmn-mods-0-10')})`, formats: out };
// Many formats share the same Pokémon pool and item list (every Gen 9 singles tier, say), so the files keep each list once
// (`lists`) and formats point to it by key; `legal` is pool minus banned. lib/regs.ts in both repos rebuilds the arrays.
const lists = {}, keyOf = new Map();
const share = (arr) => { const k0 = JSON.stringify(arr); let k = keyOf.get(k0); if (!k) { k = `L${keyOf.size}`; keyOf.set(k0, k); lists[k] = arr; } return k; };
const packed = out.map(({ legal, pool, items, ...f }) => ({ ...f, pool: share(pool), items: share(items) }));
fs.writeFileSync('src/data/regs.json', JSON.stringify({ ...doc, formats: packed, lists }));
// events.aeronregion.net: same data minus the per-rule descriptions (rule names only)
const ev = '../aeronregion-events/src/data';
if (fs.existsSync(ev)) fs.writeFileSync(`${ev}/regs.json`, JSON.stringify({ ...doc, formats: packed.map(({ rules, ...f }) => ({ ...f, rules: rules.map((r) => r.name) })), lists }));
console.error('wrote src/data/regs.json' + (fs.existsSync(ev) ? ' and ' + ev + '/regs.json' : ''));
