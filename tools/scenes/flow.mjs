export default async ({ term, sleep, at, sh }) => {
  const c = term('hero-session', 'cmd.exe', ['/c', 'claude', '--safe-mode', '--model', 'sonnet', '--name', 'shop', '--allowedTools', 'Bash(antctl:*)', 'PowerShell(antctl:*)'], { cols: 100, rows: 30 });
  await sleep(6000);
  if (/Trust this/i.test(c.text)) { c.key('\x1b[B'); await sleep(600); c.key('\r'); await sleep(5000); }
  if (c.ended) { console.log('ENDED early'); return; }
  const ui = term('hero-ui', process.execPath, [process.cwd() + '\\node_modules\\antctl\\dist\\bin.js'], { cols: 150, rows: 32 });
  await sleep(3000); console.log(at(), 'typing');
  await c.type('With antctl, start the flow fix-and-review: add a FRIEND5 code that takes 5% off, and show prices with two decimals.');
  await sleep(600); c.key('\r');
  const t = Date.now(); let seen = 0, last = '', answered = false;
  while (Date.now() - t < 230000) {
    await sleep(700);
    if (c.ended) { console.log('ENDED early'); return; }
    const line = (await sh(['flow', 'runs'])).out.split('\n')[0];
    if (line !== last) { console.log(at(), line); last = line; }
    if (/no flow/.test(line) && Date.now() - t > 80000) { console.log('ENDED not started'); return; }
    const n = +(/(\d+) entr/.exec(line)?.[1] ?? 0);
    if (seen < n) await sleep(1500); // the UI shows the new step first; a key before that is lost
    while (seen < n) { for (let i = 0; i < (seen === 0 ? 3 : 1); i++) { ui.key('\x1b[B'); await sleep(250); } seen++; console.log(at(), 'step', seen); }
    if (/waits for you/.test(line) && !answered) { await sleep(16000); console.log(at(), 'answer'); await c.type('Yes, keep it.', 60); await sleep(500); c.key('\r'); answered = true; }
    if (answered && /  (done|ended \(done\))  /.test(line)) { console.log(at(), 'flow done'); await sleep(12000); console.log('ENDED ok'); return; }
  }
  console.log('ENDED timeout');
};
