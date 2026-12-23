// Three jobs at once on three vendors, from a plain terminal, with the UI beside it.
export default async ({ term, sleep, at, sh }) => {
  const c = term('par-shell', 'powershell.exe', ['-NoLogo', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-NoExit', '-File', 'C:\\demo\\shell.ps1'], { cols: 100, rows: 30 });
  await sleep(2500);
  const ui = term('par-ui', process.execPath, [process.cwd() + '\\node_modules\\antctl\\dist\\bin.js'], { cols: 150, rows: 32 });
  await sleep(3000);
  const jobs = [
    ['reviewer', 'Look for bugs in price.js and list them, worst first.'],
    ['tester', 'Add tests for an empty basket and an unknown code to price.test.js.'],
    ['writer', 'Write USAGE.md: how a shop uses price.js, with one example.'],
  ];
  for (const [who, task] of jobs) { await c.type(`antctl assign ${who} --task "${task}"`, 24); await sleep(300); c.key('\r'); await c.until(/tiny-shop> $/, 9000); await sleep(400); if (/error:/.test(c.text)) { console.log("ENDED error"); return; } }
  console.log(at(), 'assigned');
  for (let i = 0; i < 3; i++) { ui.key('\x1b[B'); await sleep(250); }
  const t = Date.now(); let k = 0, last = '';
  while (Date.now() - t < 120000) {
    await sleep(1500);
    const live = (await sh(['tree'])).out.split('\n').filter((l) => /working|queued|●|○/.test(l) && !/session/.test(l)).length;
    if (k % 4 === 2) ui.key('\x1b[B');
    k++; if (live !== last) { console.log(at(), 'live', live); last = live; }
    if (!live && Date.now() - t > 15000) break;
  }
  await c.type('antctl status', 40); c.key('\r'); await sleep(6000); console.log('ENDED ok');
};
