// The stories the page and the GIFs play. Seconds are those of the recordings in data/.
// What a small screen shows of the UI: an agent's side, or the page of Setup.
const RIGHT = { left: 82, cols: 68, rows: [0, 25] };
const PAGE = { left: 41, cols: 78, rows: [0, 21] };
self.STORIES = {
  flow: [
    { rec: 'hero-session', who: 'you', from: 9, to: 16.2, speed: 1.2, say: 'You ask in plain words, in the session you already use.', step: 'Ask' },
    { rec: 'hero-session', who: 'you', from: 16.2, to: 40.7, speed: 9, say: 'Claude Code hands the work to antctl.', step: 'Ask' },
    { rec: 'hero-ui', who: 'ui', from: 41.6, to: 52.2, speed: 3, say: 'Claude Sonnet plans the change.', step: 'Plan' },
    { rec: 'hero-ui', who: 'ui', from: 52.6, to: 77.4, speed: 5, say: 'GPT-6 Luna, in Codex, builds it. On the right: the plan it got.', step: 'Build' },
    { rec: 'hero-ui', who: 'ui', from: 77.9, to: 82.8, speed: 1.7, say: 'The tests run. No model needed.', step: 'Test' },
    { rec: 'hero-ui', who: 'ui', from: 83.3, to: 98.8, speed: 4.4, say: 'Gemini, in Antigravity, reviews what GPT wrote.', step: 'Review' },
    { rec: 'hero-ui', who: 'ui', from: 99.6, to: 104, speed: 1.5, hold: 1.2, say: 'It passed. Now it stops and waits for your answer.', step: 'Decide' },
    { rec: 'hero-session', who: 'you', from: 114.4, to: 117, speed: 1, say: 'You answer in your session.', step: 'Decide' },
    { rec: 'hero-session', who: 'you', from: 117, to: 137.5, speed: 7, hold: 3.6, say: 'Planned, built, tested and reviewed.', step: 'Done' },
  ],
  check: [
    { rec: 'hero-ui', who: 'ui', narrow: RIGHT, from: 83.3, to: 98.8, speed: 4, say: 'GPT wrote it and the tests pass. Now Gemini reads the change.', step: 'Review' },
    { rec: 'hero-ui', who: 'ui', narrow: RIGHT, from: 99.6, to: 104, speed: 1.5, hold: 5, say: 'On the right: what it checked, and its answer. Pass.', step: 'Answer' },
  ],
  takeover: [
    { rec: 'take-shell', who: 'you', from: 5.2, to: 8.9, speed: 1.2, rows: [0, 21], say: 'For the film we pause GPT-6 Luna by hand, as if its plan were empty.', step: 'Pause' },
    { rec: 'take-shell', who: 'you', from: 8.9, to: 14.4, speed: 1.5, rows: [0, 21], say: 'Then the tester, an agent on GPT-6 Luna, gets a job.', step: 'Assign' },
    { rec: 'take-ui', who: 'ui', narrow: RIGHT, from: 15.6, to: 37.6, speed: 4, say: 'Gemini takes the job by itself.', step: 'Take over' },
    { rec: 'take-ui', who: 'ui', narrow: RIGHT, from: 40, to: 45, speed: 1.5, hold: 5, say: 'The first line on the right says who works instead of whom, and why.', step: 'Done' },
  ],
  skill: [
    { rec: 'skill-shell', who: 'you', from: 5.2, to: 8.9, speed: 1, rows: [0, 21], say: 'A review skill made for Claude Code, in the project’s .claude folder.', step: 'Skill' },
    { rec: 'skill-shell', who: 'you', from: 8.9, to: 16, speed: 1.6, rows: [0, 21], say: 'Gemini gets the job, and the name of the skill.', step: 'Assign' },
    { rec: 'skill-ui', who: 'ui', narrow: RIGHT, from: 17.2, to: 34, speed: 3.4, say: 'Gemini reads the skill and does what it says.', step: 'Review' },
    { rec: 'skill-ui', who: 'ui', narrow: RIGHT, from: 38, to: 42, speed: 1.5, hold: 5, say: 'At most three findings, worst first, and “Not yet” at the end: the skill’s own rules.', step: 'Done' },
  ],
  setup: [
    { rec: 'setup-ui', who: 'ui', from: 2, to: 3.7, speed: 1, say: 'Press tab, and the UI shows how everything is set up.', step: 'Work' },
    { rec: 'setup-ui', who: 'ui', from: 4, narrow: PAGE, to: 11.9, speed: 1.3, say: 'Each agent: its model, who takes over when the plan is empty, its limits.', step: 'Agents' },
    { rec: 'setup-ui', who: 'ui', from: 12.6, narrow: PAGE, to: 15.8, speed: 1, say: 'Each flow: who does which step, and where a failure goes.', step: 'Flows' },
    { rec: 'setup-ui', who: 'ui', from: 17.7, narrow: PAGE, to: 21.7, speed: 1, say: 'Open a step to see what it is told and what it may use.', step: 'A step' },
    { rec: 'setup-ui', who: 'ui', from: 23.6, narrow: PAGE, to: 28, speed: 1, hold: 1.5, say: 'How much of each plan is used, and who uses it.', step: 'Plans' },
  ],
};
