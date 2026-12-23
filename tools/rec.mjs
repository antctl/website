// node rec.mjs <scenario.mjs> : runs terminals side by side and writes one asciicast v2 file for each.
import pty from '@lydell/node-pty';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const env = {};
for (const [k, v] of Object.entries(process.env)) if (!/^(CLAUDE|HC_|ANTCTL_|NO_COLOR|FORCE_COLOR)/.test(k)) env[k] = v;
Object.assign(env, { ANTCTL_HOME: 'C:\\demo\\nest', NO_UPDATE_NOTIFIER: '1', COLORTERM: 'truecolor', TERM: 'xterm-256color', WT_SESSION: '1', FORCE_COLOR: '3' });
const pk = Object.keys(env).find((k) => k.toLowerCase() === 'path');
env[pk] = 'C:\\demo\\bin;' + env[pk];
const t0 = Date.now();
const terms = [];
export function term(name, file, args, { cols = 110, rows = 30 } = {}) {
  const out = path.join('casts', name + '.cast');
  fs.writeFileSync(out, JSON.stringify({ version: 2, width: cols, height: rows }) + '\n');
  const p = pty.spawn(file, args, { cols, rows, cwd: 'C:\\demo\\tiny-shop', env, name: 'xterm-256color' });
  let text = '';
  p.onData((d) => { text += d; fs.appendFileSync(out, JSON.stringify([(Date.now() - t0) / 1000, 'o', d]) + '\n'); });
  let ended = false; const done = new Promise((r) => p.onExit(() => { ended = true; r(); }));
  const self = {
    p, done, get text() { return text; }, get ended() { return ended; },
    key: (s) => p.write(s),
    async type(s, ms = 38) { for (const c of s) { p.write(c); await sleep(ms); } },
    async until(re, max = 60000) { const from = text.length; const end = Date.now() + max; while (Date.now() < end) { if (re.test(text.slice(from))) return true; await sleep(150); } return false; },
  };
  terms.push(self); return self;
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const at = () => ((Date.now() - t0) / 1000).toFixed(1);
export const sh = (args) => new Promise((r) => import('node:child_process').then(({ execFile }) => execFile('node', [path.resolve('node_modules/antctl/dist/bin.js'), ...args], { cwd: 'C:\\demo\\tiny-shop', env }, (e, o, x) => r({ code: e ? e.code : 0, out: o + x }))));
const file = process.argv[2];
globalThis.R = { term, sleep, at, sh };
await import(pathToFileURL(path.resolve(file)).href).then((m) => m.default(globalThis.R));
for (const t of terms) if (!t.ended) t.p.kill();
setTimeout(() => process.exit(0), 500);
