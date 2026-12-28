// node film.mjs flow|setup|stills <out folder> : films a story as GIF and MP4, or takes the stills.
// Needs playwright-core, ffmpeg-static and a Chromium; see README.md.
import { spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const need = createRequire(path.join(process.cwd(), 'x.js'));
const { chromium } = need('playwright-core'); const ffmpeg = need('ffmpeg-static'); const { serve } = await import(pathToFileURL(path.resolve('serve.mjs')).href);
const [, , what, out] = process.argv; const FPS = 10;
const s = await serve(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const b = await chromium.launch({ executablePath: process.env.CHROME });
const open = async (query, w, h, scale = 1) => { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale }); p.on('pageerror', (e) => console.log('ERROR', e.message)); await p.goto(`${s.url}tools/film.html?${query}`); return [p, await p.evaluate(() => window.ready)]; };
if (what === 'stills') {
  for (const [query, w, h, at, file, scale] of [['kind=still', 1440, 680, 26.5, 'ui.png', 1.5], ['kind=still&story=setup', 1440, 680, 6, 'setup.png', 1.5], ['kind=still&story=skill', 1440, 680, 14.5, 'skill.png', 1.5], ['kind=card', 1200, 630, 26.5, 'card.png', 1]]) { const [p] = await open(query, w, h, scale); await p.evaluate((t) => stage.seek(t), at); await (query.startsWith('kind=still') ? p.locator('.win.ui') : p).screenshot({ path: path.join(out, file) }); }
} else {
  const [p, length] = await open(`story=${what}`, 1000, 720);
  await p.evaluate(() => stage.seek(0.1)); const h = Math.ceil((await p.evaluate(() => document.body.getBoundingClientRect().height)) / 2) * 2; await p.setViewportSize({ width: 1000, height: h });
  const run = (args) => { const f = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', ...args], { stdio: ['pipe', 'inherit', 'inherit'] }); return [f.stdin, new Promise((r) => f.on('close', r))]; };
  const all = [run(['-vf', 'split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', path.join(out, `${what}.gif`)]), run(['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', path.join(out, `${what}.mp4`)])];
  for (let n = 0; n < length * FPS; n++) { await p.evaluate((t) => stage.seek(t), n / FPS); const png = await p.screenshot(); for (const [i] of all) if (!i.write(png)) await new Promise((r) => i.once('drain', r)); }
  for (const [i] of all) i.end(); await Promise.all(all.map(([, d]) => d)); console.log(what, length.toFixed(1) + 's', '1000x' + h);
}
await b.close(); s.close(); process.exit(0);
