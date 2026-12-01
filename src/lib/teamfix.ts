// Team report for the Teambuilder: finds typing holes and suggests Pokémon, coverage moves and Tera types that patch them.
// Pure functions; the Teambuilder passes in its data. Defense verdicts match the Coverage checker (Bad = 3+ weak, or 2 more weak than resist).
import { TYPES, CHART, effWith } from './types';

export type FixMove = { id: string; name: string; type: string; cat: string; pow: number | null; acc: number | null };
export type FixMember = { k: number; name: string; types: string[]; ab: string; moves: FixMove[]; atk: number; spa: number };
export type FixCand = { i: number; name: string; types: string[]; abilities: string[]; bst: number };
export type FixOpts = { tera: boolean; learnable: (k: number) => FixMove[] };

const mult = (atk: string, def: string) => CHART[atk][def] ?? 1;
// a move's multiplier against one type (Freeze-Dry, Flying Press, Thousand Arrows)
export const moveVs = (id: string, type: string, def: string) => {
  if (id === 'freezedry' && def === 'Water') return 2;
  if (id === 'flyingpress') return mult('Fighting', def) * mult('Flying', def);
  if (id === 'thousandarrows' && def === 'Flying') return 1;
  return mult(type, def);
};
const verdictBad = (w: number, r: number) => w >= 3 || w - r >= 2;

export type DefRow = { t: string; weak: number[]; resist: number[]; bad: boolean; shaky: boolean };
export const defense = (team: FixMember[]): DefRow[] => TYPES.map((t) => {
  const weak: number[] = [], resist: number[] = [];
  for (const m of team) { const x = effWith(t, m.types, m.ab); if (x > 1) weak.push(m.k); else if (x < 1) resist.push(m.k); }
  return { t, weak, resist, bad: verdictBad(weak.length, resist.length), shaky: weak.length >= 2 && weak.length > resist.length };
});
const damaging = (m: FixMember) => m.moves.filter((x) => x.cat !== 'Status');
// types no one on the team hits super effectively (only when the team has attacking moves)
export const gaps = (team: FixMember[]) => {
  if (!team.some((m) => damaging(m).length)) return null;
  return TYPES.filter((def) => !team.some((m) => damaging(m).some((x) => moveVs(x.id, x.type, def) > 1)));
};

export type Problem = { kind: 'def' | 'off'; t: string; text: string };
export type PokeFix = { c: FixCand; ab: string; score: number; why: string[] };
export type MoveFix = { gaps: string[]; k: number; mv: FixMove };
export type TeraFix = { t: string; k: number; tera: string; note: string };
export type Report = { problems: Problem[]; mons: PokeFix[]; moves: MoveFix[]; tera: TeraFix[]; worst: number };

export const report = (team: FixMember[], cands: FixCand[], o: FixOpts): Report => {
  const rows = defense(team), bad = rows.filter((r) => r.bad), shaky = rows.filter((r) => r.shaky && !r.bad);
  const gap = gaps(team) ?? [];
  const nameOf = (k: number) => team.find((m) => m.k === k)?.name ?? '';
  const problems: Problem[] = [
    ...bad.map((r) => ({ kind: 'def' as const, t: r.t, text: `${r.weak.length} weak (${r.weak.map(nameOf).join(', ')}), ${r.resist.length ? r.resist.length + ' resist' : 'nothing resists it'}` })),
  ];
  if (gap.length) problems.push({ kind: 'off', t: gap.join(','), text: 'No move on the team hits these super effectively' });

  // Pokémon: the typing/ability that patches the most holes, without adding to the team's other shared weaknesses
  const mons: PokeFix[] = [];
  if (problems.length) for (const c of cands) {
    let best: PokeFix | null = null;
    for (const ab of c.abilities.length ? c.abilities : ['']) {
      let score = 0, fixed = 0; const imm: string[] = [], res: string[] = [], hits: string[] = [];
      for (const r of bad) {
        const x = effWith(r.t, c.types, ab);
        if (x === 0) { score += 3; fixed++; imm.push(r.t); } else if (x < 1) { score += x <= 0.25 ? 2.5 : 2; fixed++; res.push(r.t); } else if (x > 1) score -= 2.5;
      }
      for (const r of shaky) { const x = effWith(r.t, c.types, ab); if (x > 1) score -= 1; else if (x < 1) score += 0.4; }
      for (const g of gap) if (c.types.some((t) => mult(t, g) > 1)) { score += 1.2; fixed++; hits.push(g); }
      if (!fixed) continue;
      score += Math.max(-1.5, Math.min(1.5, (c.bst - 500) / 80));
      const why = [imm.length ? `Immune to ${imm.join(', ')}` : '', res.length ? `Resists ${res.join(', ')}` : '', hits.length ? `STAB hits ${hits.join(', ')}` : ''].filter(Boolean);
      // only name the ability when it's what makes the difference (Levitate, Flash Fire…)
      const plain = imm.some((t) => effWith(t, c.types, '') !== 0);
      if (!best || score > best.score) best = { c, ab: plain ? ab : '', score, why };
    }
    if (best && best.score > 0) mons.push(best);
  }
  mons.sort((a, b) => b.score - a.score || b.c.bst - a.c.bst);

  // coverage moves each team member can learn for each gap: best power (STAB 1.5x, accuracy) on their better attacking side
  const pool = new Map<string, MoveFix & { s: number }>();
  for (const m of team) for (const mv of o.learnable(m.k)) {
    if (mv.cat === 'Status' || !mv.pow || m.moves.some((x) => x.id === mv.id)) continue;
    const hit = gap.filter((g) => moveVs(mv.id, mv.type, g) > 1); if (!hit.length) continue;
    const side = mv.cat === 'Physical' ? m.atk : m.spa, other = mv.cat === 'Physical' ? m.spa : m.atk;
    const s = mv.pow * (m.types.includes(mv.type) ? 1.5 : 1) * ((mv.acc ?? 100) / 100) * (side >= other ? 1 : 0.7);
    pool.set(m.k + ':' + mv.id, { gaps: hit, k: m.k, mv, s });
  }
  // best first: moves that cover more gaps, then stronger; at most 2 per Pokémon and each gap covered by up to 2 picks
  const moves: MoveFix[] = [], per = new Map<number, number>(), cov = new Map<string, number>();
  for (const x of [...pool.values()].sort((a, b) => b.gaps.length - a.gaps.length || b.s - a.s)) {
    if ((per.get(x.k) ?? 0) >= 2 || x.gaps.every((g) => (cov.get(g) ?? 0) >= 2)) continue;
    moves.push(x); per.set(x.k, (per.get(x.k) ?? 0) + 1); x.gaps.forEach((g) => cov.set(g, (cov.get(g) ?? 0) + 1));
    if (moves.length >= 8) break;
  }

  // Tera: for each bad type, the member hurt most by it gets the Tera type that resists the most of the team's bad types
  const tera: TeraFix[] = [];
  if (o.tera) for (const r of bad) {
    const k = [...r.weak].sort((a, b) => Number(tera.some((y) => y.k === a)) - Number(tera.some((y) => y.k === b))).sort((a, b) => effWith(r.t, team.find((m) => m.k === b)!.types, team.find((m) => m.k === b)!.ab) - effWith(r.t, team.find((m) => m.k === a)!.types, team.find((m) => m.k === a)!.ab))[0];
    const mem = team.find((m) => m.k === k); if (!mem) continue;
    const ranked = TYPES.filter((t) => effWith(r.t, [t], mem.ab) < 1).map((t) => ({ t, n: bad.filter((b) => effWith(b.t, [t], mem.ab) < 1).length + (mem.types.includes(t) ? 0.5 : 0) })).sort((a, b) => b.n - a.n);
    const pick = ranked.find((x) => !tera.some((y) => y.k === k && y.tera === x.t));
    if (pick) tera.push({ t: r.t, k, tera: pick.t, note: effWith(r.t, [pick.t], mem.ab) === 0 ? `immune to ${r.t}` : `resists ${r.t}` });
  }

  // the member that adds most to the team's bad matchups (suggested slot to swap out when the team is full)
  let worst = -1, ws = -Infinity;
  for (const m of team) { const s = bad.filter((r) => r.weak.includes(m.k)).length * 2 + shaky.filter((r) => r.weak.includes(m.k)).length - bad.filter((r) => r.resist.includes(m.k)).length * 2; if (s > ws) { ws = s; worst = m.k; } }
  return { problems, mons: mons.slice(0, 60), moves, tera, worst }; // the Teambuilder shows 6 at a time (Reroll shows the next 6)
};

// Max bulk: spend the points not in Atk/SpA/Spe on HP/Def/SpD to make the Pokémon as hard to KO as possible.
// mode 'both' maximizes HP*Def*SpD/(Def+SpD) (overall bulk), 'phys' HP*Def, 'spec' HP*SpD.
// stats(evs) returns the calculated stats for a spread; per/total/step are the format's caps (EVs 252/510/4, Stat Points 32/66/1).
export const maxBulk = (evs: number[], mode: 'both' | 'phys' | 'spec', stats: (e: number[]) => number[], per: number, total: number, step: number, noHp = false) => {
  const pool = Math.floor((total - evs[1] - evs[3] - evs[5]) / step) * step;
  if (pool <= 0) return null;
  const score = (s: number[]) => mode === 'phys' ? s[0] * s[2] : mode === 'spec' ? s[0] * s[4] : (s[0] * s[2] * s[4]) / (s[2] + s[4]);
  let best: number[] | null = null, bs = -1, bu = Infinity;
  for (let hp = 0; hp <= Math.min(per, pool); hp += step) {
    if (noHp && hp) break;
    for (let df = 0; df <= Math.min(per, pool - hp); df += step) {
      const sd = Math.min(Math.floor(per / step) * step, pool - hp - df);
      const e = [hp, evs[1], df, evs[3], sd, evs[5]], s = stats(e), v = score(s), used = hp + df + sd;
      // same bulk with fewer points wins, so nothing is wasted
      if (v > bs + 1e-9 || (Math.abs(v - bs) <= 1e-9 && used < bu)) { bs = v; bu = used; best = e; }
    }
  }
  if (!best) return null;
  // drop points that don't raise a stat (EVs past a breakpoint)
  for (const k of [0, 2, 4]) while (best[k] >= step) { const t2 = best.slice(); t2[k] -= step; if (score(stats(t2)) < bs - 1e-9) break; best = t2; }
  return best;
};
