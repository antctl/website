// A stage: two terminal windows (yours in front, the antctl UI behind), the steps, the words, play and pause.
(() => {
  const { Screen, locate, total } = self.AntTerm;
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  const loaded = {};
  const load = (name, base) => (loaded[name] ??= fetch(`${base}data/${name}.json`).then((r) => r.json()));

  /**
   * Fills `root` with the story `shots`. `crop.ui` and `crop.you` say which rows and columns show;
   * `narrow` is the UI's crop on a small screen. Returns `seek(t)`, `length` and play controls.
   */
  async function Stage(root, shots, { crop, narrow, titles, base = '', auto = true, rest }) {
    const steps = [...new Set(shots.map((s) => s.step))];
    const length = total(shots);
    root.classList.add('stage');

    const bar = el('div', 'steps');
    const buttons = steps.map((name) => {
      const b = el('button', '', name);
      b.type = 'button';
      b.onclick = () => {
        let t = 0;
        for (const s of shots) {
          if (s.step === name) break;
          t += total([s]);
        }
        seek(t + 0.01);
        play();
      };
      bar.append(b);
      return b;
    });
    const windows = el('div', 'windows');
    const make = (who) => {
      const win = el('div', `win ${who}`);
      win.append(el('div', 'title', titles[who]));
      const box = el('div', 'screen');
      win.append(box);
      windows.append(win);
      return { win, screen: Screen(box) };
    };
    const ui = make('ui');
    const you = make('you');
    const foot = el('div', 'foot');
    const toggle = el('button', 'toggle');
    toggle.type = 'button';
    const say = el('p', 'say');
    const line = el('div', 'line');
    line.append(el('span'));
    foot.append(toggle, say);
    root.replaceChildren(bar, windows, foot, line);

    const names = [...new Set(shots.map((s) => s.rec))];
    const recs = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await load(n, base)])));
    const small = matchMedia('(max-width: 700px)');
    let now = 0, playing = false, last = 0, was = '';

    function seek(t) {
      now = Math.max(0, Math.min(t, length));
      const { shot, second } = locate(shots, now);
      const part = shot.who === 'ui' ? ui : you;
      const view = shot.who === 'ui' && narrow && small.matches ? narrow : crop[shot.who];
      part.screen.show(recs[shot.rec], second, shot.rows ? { ...view, rows: shot.rows } : view);
      if (shot.who === 'you') {
        // Both recordings run on one clock, so the window behind shows the same moment.
        const behind = shots.find((s) => s.who === 'ui');
        ui.screen.show(recs[behind.rec], second, narrow && small.matches ? narrow : crop.ui);
      }
      root.dataset.who = shot.who;
      const key = shot.say + shot.step;
      if (key !== was) {
        was = key;
        say.textContent = shot.say;
        buttons.forEach((b, n) => {
          b.toggleAttribute('data-past', n < steps.indexOf(shot.step));
          b.setAttribute('aria-current', steps[n] === shot.step ? 'step' : 'false');
        });
      }
      line.firstChild.style.width = `${(now / length) * 100}%`;
    }
    function frame(at) {
      if (!playing) return;
      seek(now + Math.min(0.25, (at - last) / 1000));
      last = at;
      if (now >= length) now = 0;
      requestAnimationFrame(frame);
    }
    const label = () => {
      toggle.textContent = playing ? 'Pause' : 'Play';
    };
    function play() {
      root.querySelector('.begin')?.remove();
      if (!playing) {
        playing = true;
        last = performance.now();
        requestAnimationFrame(frame);
      }
      label();
    }
    function pause() {
      playing = false;
      label();
    }
    let held = false;
    toggle.onclick = () => {
      held = playing;
      if (playing) pause();
      else play();
    };
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    seek(calm || !auto ? (rest ?? 0) : 0);
    label();
    const watch = () => {
      // Plays only while it can be seen.
      const seen = new IntersectionObserver(([e]) => (e.isIntersecting && !held ? play() : pause()), { threshold: 0.25 });
      seen.observe(root);
    };
    if (auto && !calm) watch();
    if (auto && calm) {
      // The visitor's system asks for less motion: nothing moves until they press Play, then all of the page does.
      const begin = el('button', 'begin');
      begin.type = 'button';
      begin.append(el('span', '', 'Play the recording'));
      begin.onclick = () => {
        document.documentElement.dataset.motion = 'on';
        dispatchEvent(new Event('antmotion'));
        toggle.focus({ preventScroll: true });
      };
      windows.append(begin);
      addEventListener('antmotion', () => {
        begin.remove();
        held = false;
        seek(0);
        watch();
      }, { once: true });
    }
    return { seek, length, play, pause };
  }
  self.AntStage = Stage;
})();
