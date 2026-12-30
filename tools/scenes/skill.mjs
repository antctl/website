// A review skill made for Claude Code, in the project's .claude folder, used by Gemini.
export default async ({ term, sleep, at, sh }) => {
  const gemini = /^antigravity\/gemini-[\d.]+-hydrogen/m.exec((await sh(['status', '--lanes'])).out)?.[0];
  console.log((await sh(['create', 'person', 'checker', '--lane', gemini, '--about', 'Reviews a file with the skill it is given.'])).out);
  const c = term('skill-shell', 'powershell.exe', ['-NoLogo', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-NoExit', '-File', 'C:\\demo\\shell.ps1'], { cols: 100, rows: 30 });
  await sleep(2500);
  const ui = term('skill-ui', process.execPath, [process.cwd() + '\\node_modules\\antctl\\dist\\bin.js'], { cols: 150, rows: 32 });
  await sleep(3000);
  const say = async (s) => { await c.type(s, 26); await sleep(400); c.key('\r'); await c.until(/tiny-shop> $/, 15000); await sleep(1500); console.log(at(), s); };
  await say('cat .claude/skills/house-review/SKILL.md');
  await say('antctl assign checker --task "Review price.js with the house-review skill." --tools read');
  for (const k of ['g', '\x1b[B', '\x1b[B']) { ui.key(k); await sleep(300); }
  const t = Date.now();
  while (Date.now() - t < 120000) { await sleep(2000); const live = (await sh(['tree'])).out.split('\n').some((l) => /working|queued|●|○/.test(l) && !/session/.test(l)); if (!live && Date.now() - t > 12000) break; }
  console.log(at(), 'done');
  // Its row moved to the folded group `done`: open that and stand on it again.
  await sleep(1200); for (const k of ['g', '\x1b[B', '\x1b[C', '\x1b[B']) { ui.key(k); await sleep(300); } await sleep(6000); console.log('ENDED ok');
};
