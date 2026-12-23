// node frames.mjs <cast> <out.json> [from] [to] : the screen over time as row changes, styles in one table.
import fs from 'node:fs'; import x from '@xterm/headless';
const [, , src, out, from = '0', to = '1e9'] = process.argv;
const [h, ...ev] = fs.readFileSync(src, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const t = new x.Terminal({ cols: h.width, rows: h.height, allowProposedApi: true, scrollback: 0 });
const base = ['#2a2f38','#e67e80','#a7c080','#f2b84b','#7a9fd8','#d699b6','#7fbbb3','#e8dcc4','#6d6759','#e67e80','#a7c080','#f2b84b','#7a9fd8','#d699b6','#83c092','#fff8e7'];
const pal = (n) => { if (n < 16) return base[n]; if (n > 231) { const v = 8 + (n - 232) * 10; return hex(v, v, v); } n -= 16; const l = [0, 95, 135, 175, 215, 255]; return hex(l[(n / 36) | 0], l[((n / 6) | 0) % 6], l[n % 6]); };
const hex = (...c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
const styles = [], ids = new Map();
const color = (c, bg) => (bg ? c.isBgDefault() : c.isFgDefault()) ? '' : (bg ? c.isBgRGB() : c.isFgRGB()) ? '#' + (bg ? c.getBgColor() : c.getFgColor()).toString(16).padStart(6, '0') : pal(bg ? c.getBgColor() : c.getFgColor());
function styleOf(c) {
  let f = color(c, false), b = color(c, true);
  if (c.isInverse()) [f, b] = [b || '#12151c', f || '#e8dcc4'];
  const k = [f, b, (c.isBold() ? 1 : 0) | (c.isDim() ? 2 : 0) | (c.isItalic() ? 4 : 0) | (c.isUnderline() ? 8 : 0)];
  const s = k.join('|'); if (!ids.has(s)) { ids.set(s, styles.length); styles.push(k); } return ids.get(s);
}
function row(y) {
  const b = t.buffer.active, l = b.getLine(b.baseY + y), r = []; let cur;
  for (let i = 0; i < h.width; i++) { const c = l.getCell(i); if (c.getWidth() === 0) continue; const s = styleOf(c), ch = c.getChars() || ' '; if (cur && cur[0] === s) cur[1] += ch; else r.push((cur = [s, ch])); }
  while (r.length && !styles[r.at(-1)[0]][1] && !styles[r.at(-1)[0]][2]) { const l = r.at(-1); l[1] = l[1].trimEnd(); if (l[1]) break; r.pop(); }
  return r;
}
const z = 0, prev = Array(h.height).fill('[]'), frames = []; let i = 0;
const end = Math.min(+to, ev.at(-1)[0] - z);
for (let s = +from; s <= end + 0.1; s += 0.1) {
  let moved = false;
  while (i < ev.length && ev[i][0] - z <= s) { await new Promise((r) => t.write(ev[i][2], r)); i++; moved = true; }
  if (!moved) continue;
  const d = {}; for (let y = 0; y < h.height; y++) { const r = row(y), k = JSON.stringify(r); if (k !== prev[y]) { d[y] = r; prev[y] = k; } }
  if (Object.keys(d).length) frames.push([+(s - +from).toFixed(1), d]);
}
const data = JSON.stringify({ cols: h.width, rows: h.height, length: +(end - +from).toFixed(1), styles, frames });
fs.writeFileSync(out, data); console.log(out, frames.length, 'frames', (data.length / 1024) | 0, 'KB'); process.exit(0);
