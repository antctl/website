// A tour of Setup: an agent, a flow and one of its steps, the models and plans. Runs no agent.
// A second argument to rec.mjs names another build than the one in node_modules.
export default async ({ term, sleep, at }) => {
  const ui = term('setup-ui', process.execPath, [process.argv[3] ?? process.cwd() + '\\node_modules\\antctl\\dist\\bin.js'], { cols: 150, rows: 32 });
  const press = async (key, wait, what) => { ui.key(key); console.log(at(), what); await sleep(wait); };
  const down = '\x1b[B';
  await sleep(3500);
  await press('\t', 3500, 'setup: the first agent');
  await press(down, 4000, 'the second agent');
  await press(down, 1200, 'the third agent');
  await press(down, 3500, 'the flow');
  await press('\r', 700, 'into the flow');
  await press(down, 700, 'its second step');
  await press('\r', 4500, 'the step');
  await press('\x1b', 700, 'back'); await press('\x1b', 700, 'back');
  await press(down, 5000, 'models and plans');
  console.log('ENDED ok');
};
