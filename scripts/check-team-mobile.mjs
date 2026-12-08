// Teambuilder phone check: opens /team/ at Grant's iPhone size (402x874, touch, dark mode), starts a new team,
// types into the Pokémon box and fails if the pick list is hidden or empty, then picks a Pokémon and
// checks the move list too. Screenshots go to .cache/team-mobile/.
// Usage: npm run build && npm run check:team
import { spawn, execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const OUT = '.cache/team-mobile', W = +(process.env.W ?? 402), H = +(process.env.H ?? 874), PORT = 4512, DBG = 9412;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
if (!existsSync('dist')) { console.error('No dist/ folder: run npm run build first.'); process.exit(1); }
await mkdir(OUT, { recursive: true });
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  try { const b = await readFile(join('dist', p)); res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }); res.end(b); }
  catch { res.writeHead(404); res.end(); }
}).listen(PORT);
const chrome = process.env.CHROME ?? ['google-chrome', 'chromium', 'chromium-browser'].find((c) => { try { execSync(`command -v ${c}`, { stdio: 'ignore' }); return true; } catch { return false; } });
if (!chrome) { console.error('Chrome not found. Set CHROME=/path/to/chrome.'); process.exit(1); }
const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${DBG}`, `--user-data-dir=${OUT}/profile`, 'about:blank'], { stdio: 'ignore' });
let ver; for (let i = 0; i < 50 && !ver; i++) { await new Promise((r) => setTimeout(r, 200)); try { ver = await (await fetch(`http://127.0.0.1:${DBG}/json/version`)).json(); } catch {} }
const tab = await (await fetch(`http://127.0.0.1:${DBG}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {}, errs = [];
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) pend[m.id]?.(m.result ?? m); else if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Page.javascriptDialogOpening') send('Page.handleJavaScriptDialog', { accept: true }); };
const send = (method, params = {}) => new Promise((r) => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.value;
let n = 0; const shot = async (name) => { const r = await send('Page.captureScreenshot', { format: 'png' }); await writeFile(`${OUT}/${String(++n).padStart(2, '0')}_${name}.png`, Buffer.from(r.data, 'base64')); };
const tap = async (sel) => {
  const box = await ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  if (!box) throw new Error(`Not found: ${sel}`);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [box] }); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(400);
};
const type = async (text) => { for (const ch of text) { await send('Input.insertText', { text: ch }); await sleep(60); } await sleep(500); };
const listState = () => ev(`(() => { const l = document.querySelector('#ed .mlist'); if (!l) return { found: false }; const r = l.getBoundingClientRect(); return { found: true, kind: l.dataset.kind, hidden: l.hidden, visible: r.height > 40 && getComputedStyle(l).display !== 'none', rows: l.querySelectorAll('.mbody .mr').length, overflow: document.documentElement.scrollWidth > ${W} }; })()`);

await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
await send('Page.navigate', { url: `http://localhost:${PORT}/team/` }); await sleep(4000);

const fails = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) fails.push(msg); };
try {
  const newBtn = await ev(`(() => { const b = [...document.querySelectorAll('button')].find((b) => /new team/i.test(b.textContent) && b.offsetParent); if (!b) return null; b.id ||= 'ck-new'; return '#' + b.id; })()`);
  await tap(newBtn); await sleep(800); await shot('new_team');
  if (!(await ev(`!!document.querySelector('#f-sp')`))) { await tap('#plus'); await sleep(800); }
  await shot('empty_slot');
  await tap('#f-sp'); await sleep(500); await shot('list_open'); await type('Pel'); await shot('typed_Pel');
  let s = await listState();
  check(s.found && s.visible && s.rows > 0, `Pokémon list shows after typing "Pel" (${JSON.stringify(s)})`);
  const row = await ev(`(() => { const r = [...document.querySelectorAll('#ed .mlist .mbody .mr')].find((r) => /Pelipper/.test(r.textContent)); if (!r) return null; r.id ||= 'ck-row'; return '#' + r.id; })()`);
  check(!!row, 'Pelipper is in the list');
  if (row) {
    await tap(row); await sleep(800); await shot('picked');
    const sp = await ev(`document.querySelector('#f-sp')?.value`);
    check(/Pelipper/.test(sp ?? ''), `Picking a row fills the Pokémon box (${sp})`);
    await tap('.mvin[data-j="0"]'); await type('Hur'); await shot('move_list');
    s = await listState();
    check(s.found && s.visible && s.rows > 0, `Move list shows after typing "Hur" (${JSON.stringify(s)})`);
  }
  check(!(await listState()).overflow, 'Nothing runs off the side of the screen');
} catch (e) { check(false, String(e)); }
check(errs.length === 0, `No script errors${errs.length ? ': ' + errs.join(' | ') : ''}`);
ws.close(); proc.kill(); server.close();
console.log(fails.length ? `\n${fails.length} problem(s). Screenshots in ${OUT}/` : `\nTeambuilder phone check passed. Screenshots in ${OUT}/`);
process.exit(fails.length ? 1 : 0);
