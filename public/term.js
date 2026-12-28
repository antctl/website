// Plays recorded terminals as text. A recording (data/*.json) is a list of [second, changed rows];
// a row is a list of [style, text]; styles are [colour, background, flags].
// A story is a list of shots: which recording, from which second to which, how fast, and its words.
(() => {
  const WIDE = /[^\x20-\x7e\u00a0-\u00ff\u2500-\u257f]/;

  function draw(run, styles) {
    const [f, b, k] = styles[run[0]];
    const span = document.createElement('span');
    if (f) span.style.color = f;
    if (b) span.style.background = b;
    if (k & 1) span.style.fontWeight = '700';
    if (k & 2) span.style.opacity = '.6';
    if (k & 4) span.style.fontStyle = 'italic';
    if (k & 8) span.style.textDecoration = 'underline';
    if (!WIDE.test(run[1])) {
      span.textContent = run[1];
      return span;
    }
    // A sign the font may lack keeps its one cell, so the columns stay straight.
    let plain = '';
    const flush = () => {
      if (plain) span.append(plain);
      plain = '';
    };
    for (const c of run[1]) {
      if (!WIDE.test(c)) {
        plain += c;
        continue;
      }
      flush();
      const cell = document.createElement('i');
      cell.textContent = c;
      span.append(cell);
    }
    flush();
    return span;
  }

  /** A screen in `box`: `show(recording, second)` draws it as it was then. */
  function Screen(box) {
    const pre = document.createElement('pre');
    box.append(pre);
    let rec, at, lines, from, to, cols, left;
    const fit = () => {
      if (cols) pre.style.fontSize = `calc(100cqw / ${cols} / var(--cell, .6))`;
      // `left` columns are cut off at the start: a small screen shows only the right side of the UI.
      pre.style.marginLeft = left ? `calc(${-left}em * var(--cell, .6))` : '';
    };
    function show(next, second, crop = {}) {
      const rows = crop.rows ?? [0, next.rows];
      if (rec !== next || from !== rows[0] || to !== rows[1]) {
        rec = next;
        [from, to] = rows;
        at = 0;
        lines = [];
        pre.replaceChildren();
        for (let y = from; y < to; y++) {
          const row = document.createElement('div');
          lines[y] = row;
          pre.append(row);
        }
      }
      cols = crop.cols ?? next.cols;
      left = crop.left ?? 0;
      fit();
      if (at && rec.frames[at - 1][0] > second) {
        at = 0;
        for (let y = from; y < to; y++) lines[y].replaceChildren();
      }
      const changed = {};
      while (at < rec.frames.length && rec.frames[at][0] <= second) Object.assign(changed, rec.frames[at++][1]);
      for (const y in changed) lines[y]?.replaceChildren(...changed[y].map((run) => draw(run, rec.styles)));
    }
    return { show, pre };
  }

  /** Where a story is at `t` seconds of playing: the shot, and the second in its recording. */
  function locate(shots, t) {
    let start = 0;
    for (let i = 0; i < shots.length; i++) {
      const s = shots[i];
      const run = (s.to - s.from) / s.speed;
      const length = run + (s.hold ?? 0);
      if (t < start + length || i === shots.length - 1) {
        const inside = Math.max(0, Math.min(t - start, run));
        return { i, shot: s, second: s.from + inside * s.speed, start, length };
      }
      start += length;
    }
  }
  const total = (shots) => shots.reduce((n, s) => n + (s.to - s.from) / s.speed + (s.hold ?? 0), 0);

  self.AntTerm = { Screen, locate, total };
})();
