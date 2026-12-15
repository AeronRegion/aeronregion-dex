// Optional Aeron Region account for ARdex: Teambuilder teams saved to the account so they show up on every device.
// Accounts live on events.aeronregion.net (same Google/Discord sign-in); ARdex calls its /api/dex/teams with the
// sign-in cookie (same site). Signed out, nothing changes: teams stay in this browser only.
//
// How syncing works: each team carries u (when it last changed) and h (its fingerprint at that time). A team whose
// fingerprint no longer matches h was edited here, so it gets a new u (this also catches edits made while signed out,
// while an old untouched copy keeps its old u and can't undo a delete made elsewhere). We remember which teams the
// account had at the last sync (ardex-sync); one of those missing here was deleted here (sent as `gone`).
// The server keeps the newest copy of each team.
const KEY = 'ardex-teams', SNAP = 'ardex-sync', GONE = 'ardex-sync-gone', ACCT = 'ardex-acct', LAST = 'ardex-sync-at';
export const API = /aeronregion\.net$/.test(location.hostname)
  ? 'https://events.aeronregion.net'
  : (() => { try { return localStorage.getItem('ardex-api') || 'http://localhost:8787'; } catch { return 'http://localhost:8787'; } })();

export type Acct = { name: string; ign: string | null; avatar: string | null };
type T = { id: string; u?: number; h?: string; name?: string; mons?: { sp?: string }[]; [k: string]: unknown };

const get = <V>(k: string, d: V): V => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const put = (k: string, v: unknown) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch {} };
// header menu and Teambuilder box redraw when signing in or out
const setAcct = (a: Acct | null) => { const was = localStorage.getItem(ACCT); put(ACCT, a); if (localStorage.getItem(ACCT) !== was) window.dispatchEvent(new CustomEvent('ardex-account')); };

// small string hash (cyrb53)
const hash = (s: string) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
const fp = (t: T) => { const { u, h, ...rest } = t; return hash(JSON.stringify(rest)); };
// a fresh "Untitled team" with nothing in it isn't worth sending (every new device makes one)
const blankTeam = (t: T) => (!t.name || t.name === 'Untitled team') && !(t.mons ?? []).some((m) => m && m.sp);

export const account = (): Acct | null => get<Acct | null>(ACCT, null);
// comes back to the page you signed in from, with ?signedin=1 so it syncs straight away
const signedInUrl = () => { const u = new URL(location.href); u.hash = ''; u.searchParams.set('signedin', '1'); return u.href; };
export const signInUrl = (p: 'google' | 'discord') => `${API}/auth/${p}?next=${encodeURIComponent(signedInUrl())}`;

/** Marks local changes since the last sync. Returns the teams to send, the deletions and whether anything changed. */
function stamp() {
  const raw = localStorage.getItem(KEY) ?? '[]';
  let teams: T[] = []; try { teams = JSON.parse(raw); } catch {}
  if (!Array.isArray(teams)) teams = [];
  const snap = get<Record<string, number>>(SNAP, {}), gone = get<{ id: string; t: number }[]>(GONE, []);
  const now = Date.now(); let dirty = false;
  for (const t of teams) {
    if (!t || typeof t !== 'object') continue;
    if (!t.id) { t.id = Math.random().toString(36).slice(2, 9); dirty = true; }
    if (!(t.id in snap) && blankTeam(t)) continue;
    const f = fp(t);
    if (t.h !== f || !t.u) { t.u = now; t.h = f; dirty = true; }
    else if (!(t.id in snap)) dirty = true; // never sent to this account yet
  }
  const here = new Set(teams.map((t) => t?.id));
  for (const id of Object.keys(snap)) if (!here.has(id) && !gone.some((g) => g.id === id)) { gone.push({ id, t: now }); dirty = true; }
  if (dirty) { try { localStorage.setItem(KEY, JSON.stringify(teams)); } catch {} put(GONE, gone); }
  const send = teams.filter((t) => t && (t.id in snap || !blankTeam(t)));
  return { teams, send, gone, dirty: dirty || gone.length > 0, raw: localStorage.getItem(KEY) };
}

let running: Promise<SyncResult | null> | null = null, again = false;
export type SyncResult = { user: Acct; changed: boolean };

/** Sends local changes and takes the account's teams. null when signed out (or the account can't be reached). */
export function syncTeams(opts: { onlyIfDirty?: boolean } = {}): Promise<SyncResult | null> {
  if (running) { again = true; return running; }
  running = (async () => {
    const s = stamp();
    if (opts.onlyIfDirty && !s.dirty) return null;
    let res: Response;
    try {
      res = await fetch(`${API}/api/dex/teams`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ teams: s.send, gone: s.gone }) });
    } catch { return null; } // offline: try again next time
    if (res.status === 401) { forget(); return null; }
    if (!res.ok) return null;
    const data = await res.json() as { user: Acct; teams: T[]; gone: { id: string; t: number }[] };
    setAcct(data.user); put(LAST, Date.now());
    // edited while we were waiting: keep the edit, sync again
    if (localStorage.getItem(KEY) !== s.raw) { again = true; return { user: data.user, changed: false }; }
    // what the account has counts as unedited here (no new u until it's actually changed)
    for (const t of data.teams) if (!t.h) t.h = fp(t);
    const ids = new Set(data.teams.map((t) => t.id));
    // unsent empty teams stay: one you just made with + New team must not vanish (Grant, 15 DEC 2026: a new team jumped to
    // another team's Pokémon after the sync). Only the "Untitled team" the page makes by itself (auto) is dropped when the account has teams.
    const keepLocal = s.teams.filter((t) => t && !ids.has(t.id) && blankTeam(t) && !s.send.includes(t) && !(data.teams.length && t.auto));
    const next = [...data.teams, ...keepLocal];
    const changed = JSON.stringify(next) !== s.raw;
    if (changed) { try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {} }
    put(SNAP, Object.fromEntries(data.teams.map((t) => [t.id, 1])));
    put(GONE, null);
    if (changed) window.dispatchEvent(new CustomEvent('ardex-teams-synced'));
    return { user: data.user, changed };
  })().finally(() => { running = null; if (again) { again = false; queueSync(); } });
  return running;
}

let timer = 0;
/** After a local save: send it a moment later (only when signed in). */
export function queueSync() {
  if (!account()) return;
  clearTimeout(timer); timer = window.setTimeout(() => syncTeams({ onlyIfDirty: true }), 1200);
}

/** Pages other than the Teambuilder: refresh now and then so "Add set to team" lists are current. */
export function backgroundSync() {
  const p = new URLSearchParams(location.search);
  // back from signing in (the Teambuilder handles its own return)
  if (p.has('signedin') && location.pathname !== '/team/') { p.delete('signedin'); history.replaceState(null, '', location.pathname + (p.size ? '?' + p : '') + location.hash); syncTeams(); return; }
  if (account()) { if (Date.now() - get<number>(LAST, 0) >= 60_000) syncTeams(); return; }
  // signed in on events.aeronregion.net but not known here yet: ask once per browser session
  try { if (sessionStorage.getItem('ardex-acct-checked')) return; sessionStorage.setItem('ardex-acct-checked', '1'); } catch { return; }
  syncTeams();
}

function forget() { setAcct(null); put(SNAP, null); put(GONE, null); put(LAST, null); }

/** Signs out of the account. Teams stay in this browser. */
export async function signOut() {
  await syncTeams({ onlyIfDirty: true }).catch(() => null);
  try { await fetch(`${API}/api/dex/signout`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: '{}' }); } catch {}
  forget();
}
