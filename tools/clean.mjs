// node tools/clean.mjs <data.json> [more words] : blanks the rows of a recording that name an account or its settings, then
// looks for private words in every row it ever shows. Ends with 1 when one is left: record again, or add a pattern here.
import fs from 'node:fs'; import os from 'node:os';
const [, , file, ...more] = process.argv, data = JSON.parse(fs.readFileSync(file, 'utf8'));
const hide = [/Claude (Team|Max|Pro|Enterprise)\b/, /Safe mode: all custom/, /managed (hooks|skills)/, /Restart without --safe-mode/];
const bad = [os.userInfo().username, 'organi[sz]ation', 'marketplace', '[\\w.]+@[\\w-]+\\.\\w+', 'C:[\\\\/]Users', 'sk-[a-z]', ...more].map((w) => new RegExp(w, 'i'));
let hidden = 0; const found = new Set();
for (const [at, rows] of data.frames) for (const [y, row] of Object.entries(rows)) {
  const text = row.map((r) => r[1]).join('');
  if (hide.some((h) => h.test(text))) { rows[y] = []; hidden++; } else for (const b of bad) if (b.test(text)) found.add(`${at}s row ${y}: ${text.trim().slice(0, 110)}`);
}
fs.writeFileSync(file, JSON.stringify(data)); console.log(file, 'rows blanked:', hidden, 'private words:', found.size); for (const f of found) console.log('  ' + f);
process.exit(found.size ? 1 : 0);
