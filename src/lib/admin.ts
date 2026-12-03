// Admin section (Grant, 03 DEC 2026: "just me"): pages under /admin/ are shown only to Grant's AR account.
// events.aeronregion.net/api/dex/me says `owner: true` for account ids in its DEX_ADMIN_USERS var. Cached per tab session.
// ARdex is static, so this hides the pages from everyone else; it doesn't make their code secret.
import { API, account } from './sync';

const KEY = 'ardex-role';
export const cachedRole = (): string | null => { try { return sessionStorage.getItem(KEY); } catch { return null; } };

let pending: Promise<string> | null = null;
/** 'admin' (= owner) | 'user' | 'signedout' | 'error' */
export function role(): Promise<string> {
  const c = cachedRole(); if (c) return Promise.resolve(c);
  if (!account()) return Promise.resolve('signedout');
  return (pending ??= fetch(`${API}/api/dex/me`, { credentials: 'include' })
    .then((r) => (r.status === 401 ? 'signedout' : r.ok ? r.json().then((j) => (j.user?.owner ? 'admin' : 'user')) : 'error'))
    .catch(() => 'error')
    .then((v) => { if (v !== 'error') { try { sessionStorage.setItem(KEY, v); } catch {} } return v; }));
}
export const clearRole = () => { try { sessionStorage.removeItem(KEY); } catch {} pending = null; };

/** On an admin page: shows #gated for admins, otherwise a short message in #gate. */
export async function gate() {
  const g = document.getElementById('gate')!, body = document.getElementById('gated')!;
  const r = await role();
  if (r === 'admin') { g.hidden = true; body.hidden = false; return; }
  g.innerHTML = r === 'signedout'
    ? '<p>This section is private. Sign in with the account menu at the top right.</p>'
    : r === 'error' ? "<p>Couldn't check your account right now. Refresh to try again.</p>"
    : '<p>This section is private.</p>';
}
