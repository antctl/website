// node tools/clean.mjs <data.json> [more words] : blanks the lines of a recording that name an account or its settings, then
// looks for private words in every row it ever shows. Ends with 1 when one is left: record again, or add a pattern here.
import fs from 'node:fs'; import os from 'node:os';
const [, , file, ...more] = process.argv, data = JSON.parse(fs.readFileSync(file, 'utf8'));
const hide = [/Claude (Team|Max|Pro|Enterprise)\b/, /Safe mode: all custom/, /managed (hooks|skills)/, /Restart without --safe-mode/,
  // Where Claude Code keeps what a background command printed.
  /\$ cat ['"]?C:[\\/]Users[\\/]/,
  // Claude Code's warning about the plugins of a company, over four lines of an agent's side.
  /plugin marketplace your organi[sz]ation/, /couldn't be installed, so its plugins aren't/, /available\. The session continues\. To see why/, /^\s*--debug-file <path>/];
const bad = [os.userInfo().username, 'organi[sz]ation', 'marketplace', '[\\w.]+@[\\w-]+\\.\\w+', 'C:[\\\\/]Users', 'sk-[a-z]', ...more].map((w) => new RegExp(w, 'i'));
/** The first `n` characters of a row. */
const cut = (row, n) => { const left = []; for (const [style, text] of row) { if (n > 0) left.push([style, text.slice(0, n)]); n -= text.length; } return left; };
let hidden = 0; const found = new Set();
for (const [at, rows] of data.frames) for (const [y, row] of Object.entries(rows)) {
  const text = row.map((r) => r[1]).join('');
  // With two sides next to each other, only the right one is blanked.
  const side = text.indexOf('│', 40) + 1;
  if (hide.some((h) => h.test(text.slice(side)))) { rows[y] = cut(row, side); hidden++; } else for (const b of bad) if (b.test(text)) found.add(`${at}s row ${y}: ${text.trim().slice(0, 110)}`);
}
fs.writeFileSync(file, JSON.stringify(data)); console.log(file, 'rows blanked:', hidden, 'private words:', found.size); for (const f of found) console.log('  ' + f);
process.exit(found.size ? 1 : 0);
