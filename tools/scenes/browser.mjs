// An agent reads a page behind a login in its own browser. The page is a made-up shop on this computer (node
// tools/demo/status-page.mjs), and antctl's browser is logged in to it before the recording (antctl browser open localhost).
export default async ({ term, sleep, at, sh }) => {
  const c = term('browser-shell', 'powershell.exe', ['-NoLogo', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-NoExit', '-File', 'C:\\demo\\shell.ps1'], { cols: 100, rows: 30 });
  await sleep(2500);
  const ui = term('browser-ui', process.execPath, [process.cwd() + '\\node_modules\\antctl\\dist\\bin.js'], { cols: 150, rows: 32 });
  await sleep(3000);
  const say = async (s) => { await c.type(s, 26); await sleep(400); c.key('\r'); await c.until(/tiny-shop> $/, 15000); await sleep(1500); console.log(at(), s); };
  await say('antctl create person checker --lane claude-code/haiku --ability browser');
  await say('antctl grant checker site localhost');
  await say('antctl assign checker --task "Open http://localhost:4180 in your browser. Tell me only what is wrong."');
  for (const k of ['g', '\x1b[B', '\x1b[B']) { ui.key(k); await sleep(300); }
  const t = Date.now();
  while (Date.now() - t < 90000) { await sleep(1500); const live = (await sh(['tree'])).out.split('\n').some((l) => /working|queued|●|○/.test(l) && !/session/.test(l)); if (!live && Date.now() - t > 10000) break; }
  console.log(at(), 'done');
  await sleep(1200); for (const k of ['g', '\x1b[B', '\x1b[C', '\x1b[B']) { ui.key(k); await sleep(300); } await sleep(6000); console.log('ENDED ok');
};
