// The two stories the page and the GIFs play. Seconds are those of the recordings in data/.
self.STORIES = {
  flow: [
    { rec: 'hero-session', who: 'you', from: 9, to: 15.6, speed: 1.15, say: 'You ask in plain words, in the session you already use.', step: 'Ask' },
    { rec: 'hero-session', who: 'you', from: 15.6, to: 30.4, speed: 6, say: 'Claude Code hands the work to antctl.', step: 'Ask' },
    { rec: 'hero-ui', who: 'ui', from: 29, to: 41, speed: 3, say: 'Claude Sonnet plans the change.', step: 'Plan' },
    { rec: 'hero-ui', who: 'ui', from: 41, to: 64.4, speed: 5, say: 'GPT-6 Luna, in Codex, builds it.', step: 'Build' },
    { rec: 'hero-ui', who: 'ui', from: 64.4, to: 67.8, speed: 1.7, say: 'The tests run. No model needed.', step: 'Test' },
    { rec: 'hero-ui', who: 'ui', from: 67.8, to: 85.4, speed: 4.4, say: 'Gemini, in Antigravity, reviews what GPT wrote.', step: 'Review' },
    { rec: 'hero-ui', who: 'ui', from: 85.4, to: 88, speed: 1, hold: 0.6, say: 'Then it stops and waits for your answer.', step: 'Decide' },
    { rec: 'hero-session', who: 'you', from: 101, to: 103, speed: 1, say: 'You answer in your session.', step: 'Decide' },
    { rec: 'hero-session', who: 'you', from: 103, to: 121, speed: 6, hold: 3.6, say: 'Planned, built, tested and reviewed.', step: 'Done' },
  ],
  three: [
    { rec: 'par-shell', who: 'you', from: 6, to: 15.4, speed: 2.4, rows: [0, 21], say: 'Three jobs, three agents with names.', step: 'Assign' },
    { rec: 'par-shell', who: 'you', from: 15.4, to: 22, speed: 2.4, rows: [9, 30], say: 'Three jobs, three agents with names.', step: 'Assign' },
    { rec: 'par-ui', who: 'ui', from: 22, to: 44.6, speed: 2.6, say: 'Claude, GPT and Gemini work at the same time.', step: 'Work' },
    { rec: 'par-ui', who: 'ui', from: 44.6, to: 46, speed: 1, hold: 2.4, say: 'All three are done.', step: 'Done' },
  ],
};
