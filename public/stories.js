// The stories the page and the GIFs play. Seconds are those of the recordings in data/.
// `film`: the rows a GIF shows, whose window is lower; the line you type on is the last one.
// What a small screen shows of the UI: an agent's side, or the page of Setup.
const RIGHT = { left: 82, cols: 68, rows: [0, 25] };
const PAGE = { left: 41, cols: 78, rows: [0, 21] };
self.STORIES = {
  flow: [
    { rec: 'hero-session', who: 'you', from: 9, to: 16.1, speed: 1.2, film: [14, 30], say: 'You ask in plain words, in the session you already use.', step: 'Ask' },
    { rec: 'hero-session', who: 'you', from: 16.1, to: 35, speed: 8, say: 'Claude Code hands the work to antctl.', step: 'Ask' },
    { rec: 'hero-ui', who: 'ui', from: 31.5, to: 40, speed: 2.4, say: 'Claude Sonnet plans the change.', step: 'Plan' },
    { rec: 'hero-ui', who: 'ui', from: 40.8, to: 62.2, speed: 5, say: 'GPT Luna, in Codex, builds it from the plan.', step: 'Build' },
    { rec: 'hero-ui', who: 'ui', from: 62.9, to: 65.3, speed: 1, hold: 0.6, say: 'The tests run. No model needed.', step: 'Test' },
    { rec: 'hero-ui', who: 'ui', from: 65.6, to: 79.6, speed: 4, say: 'Gemini, in Antigravity, reviews what GPT wrote.', step: 'Review' },
    { rec: 'hero-ui', who: 'ui', from: 80.7, to: 85.2, speed: 1.5, hold: 1.2, say: 'It passed. Now it stops and waits for your answer.', step: 'Decide' },
    { rec: 'hero-session', who: 'you', from: 96, to: 98.6, speed: 1, film: [14, 30], say: 'You answer in your session.', step: 'Decide' },
    { rec: 'hero-session', who: 'you', from: 98.6, to: 107, speed: 3, hold: 3.6, say: 'Planned, built, tested and reviewed.', step: 'Done' },
  ],
  check: [
    { rec: 'hero-ui', who: 'ui', narrow: RIGHT, from: 65.6, to: 78.3, speed: 4, say: 'GPT wrote it and the tests pass. Now Gemini reads the change.', step: 'Review' },
    { rec: 'hero-ui', who: 'ui', narrow: RIGHT, from: 78.6, to: 80.3, speed: 1, hold: 5, say: 'On the right: what it checked, and its answer. Pass.', step: 'Answer' },
  ],
  takeover: [
    { rec: 'take-shell', who: 'you', from: 5.4, to: 11.1, speed: 1.5, rows: [0, 21], say: 'For the film we pause Codex and Claude Code by hand, as if their plans were empty.', step: 'Pause' },
    { rec: 'take-shell', who: 'you', from: 11.1, to: 16.6, speed: 1.5, rows: [0, 21], say: 'Then the tester, an agent on GPT Luna, gets a job.', step: 'Assign' },
    { rec: 'take-ui', who: 'ui', narrow: RIGHT, from: 16.7, to: 34.3, speed: 4, say: 'Gemini takes the job by itself.', step: 'Take over' },
    { rec: 'take-ui', who: 'ui', narrow: RIGHT, from: 38.4, to: 43, speed: 1.5, hold: 5, say: 'The first line on the right says who works instead of whom, and why.', step: 'Done' },
  ],
  skill: [
    { rec: 'skill-shell', who: 'you', from: 6.3, to: 9.8, speed: 1, rows: [0, 21], say: 'A review skill made for Claude Code, in the project’s .claude folder.', step: 'Skill' },
    { rec: 'skill-shell', who: 'you', from: 9.8, to: 16, speed: 1.6, rows: [0, 21], say: 'Gemini gets the job, and the name of the skill.', step: 'Assign' },
    { rec: 'skill-ui', who: 'ui', narrow: RIGHT, from: 17.5, to: 28.3, speed: 3.4, say: 'Gemini reads the skill and does what it says.', step: 'Review' },
    { rec: 'skill-ui', who: 'ui', narrow: RIGHT, from: 32.4, to: 36.6, speed: 1.5, hold: 5, say: 'At most three findings, worst first, and “Not yet” at the end: the skill’s own rules.', step: 'Done' },
  ],
  browser: [
    { rec: 'browser-shell', who: 'you', from: 5.4, to: 9.8, speed: 1.4, rows: [0, 21], say: 'Make an agent with a browser.', step: 'Browser' },
    { rec: 'browser-shell', who: 'you', from: 11.2, to: 14, speed: 1, hold: 0.8, rows: [0, 21], say: 'Let it use one website as you. You logged in there once.', step: 'Login' },
    { rec: 'browser-shell', who: 'you', from: 15.4, to: 21.4, speed: 1.6, rows: [4, 25], say: 'Give it the job. The page has no API and wants a login.', step: 'Assign' },
    { rec: 'browser-ui', who: 'ui', narrow: RIGHT, from: 24.4, to: 31.2, speed: 1.5, say: 'It opens the page in its own hidden browser, already logged in.', step: 'Read' },
    { rec: 'browser-ui', who: 'ui', narrow: RIGHT, from: 36, to: 40, speed: 1.5, hold: 5, say: 'One thing is wrong: the nightly backup failed, the disk is full.', step: 'Done' },
  ],
  setup: [
    { rec: 'setup-ui', who: 'ui', from: 2, to: 3.7, speed: 1, say: 'Press tab, and the UI shows how everything is set up.', step: 'Work' },
    { rec: 'setup-ui', who: 'ui', from: 4, narrow: PAGE, to: 11.9, speed: 1.3, say: 'Each agent: its model, who takes over when the plan is empty, its limits.', step: 'Agents' },
    { rec: 'setup-ui', who: 'ui', from: 12.6, narrow: PAGE, to: 15.8, speed: 1, say: 'Each flow: who does which step, and where a failure goes.', step: 'Flows' },
    { rec: 'setup-ui', who: 'ui', from: 17.7, narrow: PAGE, to: 21.7, speed: 1, say: 'Open a step to see what it is told and what it may use.', step: 'A step' },
    { rec: 'setup-ui', who: 'ui', from: 23.6, narrow: PAGE, to: 28, speed: 1, hold: 1.5, say: 'How much of each plan is used, and who uses it.', step: 'Plans' },
  ],
};
