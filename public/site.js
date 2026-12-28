{
  const $ = (q, at = document) => at.querySelector(q);

  // The recordings.
  const crop = { ui: { rows: [0, 25] }, you: { rows: [9, 30] } };
  const narrow = { rows: [0, 21], cols: 82 };
  AntStage($('#flow'), STORIES.flow, { crop, narrow, rest: 17, titles: { you: 'Your session, in Claude Code', ui: 'antctl, in a window next to it' } });
  for (const box of document.querySelectorAll('.play'))
    AntStage(box, STORIES[box.dataset.story], { crop, narrow, rest: 9, titles: { you: 'PowerShell', ui: 'antctl' } });

  // Copy buttons.
  for (const b of document.querySelectorAll('.copy')) {
    b.onclick = async () => {
      const code = b.previousElementSibling;
      try {
        await navigator.clipboard.writeText(code.textContent);
        b.textContent = 'Copied';
      } catch {
        getSelection().selectAllChildren(code);
        b.textContent = 'Selected';
      }
      setTimeout(() => (b.textContent = 'Copy'), 1600);
    };
  }

  // Ants on the ground.
  const ns = 'http://www.w3.org/2000/svg';
  const ant = () => {
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 92 60');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#ant');
    svg.append(use);
    return svg;
  };
  const trail = document.createElement('div');
  trail.className = 'trail ant';
  trail.setAttribute('aria-hidden', 'true');
  const lucky = Math.floor(Math.random() * 9);
  for (let n = 0; n < 9; n++) {
    const a = ant();
    a.style.animationDelay = `${-n * 5.1 - (n % 3) * 0.7}s`;
    // Now and then one of them has a letter; who does is drawn again each time it starts over.
    const mail = document.createElementNS(ns, 'use');
    for (const [k, v] of Object.entries({ href: '#mail', width: 50, height: 35, x: -6, y: -14 })) mail.setAttribute(k, v);
    const draw = (yes) => (mail.style.display = yes ? '' : 'none');
    draw(n === lucky || Math.random() < 0.2);
    a.addEventListener('animationiteration', (e) => e.target === a && draw(Math.random() < 0.3));
    a.append(mail);
    trail.append(a);
  }
  $('.wish').append(trail);

  // Tunnels between the chambers, with ants in them.
  const nest = $('#tunnels');
  const svg = $('svg', nest);
  let wide = 0, legs = {}, roads = [];
  // Puts an ant at a part (0 to 1) of a tunnel, on its feet, whichever way it goes.
  const place = (g, { p, long }, part, back) => {
    const spot = (t) => p.getPointAtLength(long * Math.min(1, Math.max(0, back ? 1 - t : t)));
    const here = spot(part), ahead = spot(part + 0.01);
    const turn = (Math.atan2(ahead.y - here.y, ahead.x - here.x) * 180) / Math.PI;
    g.setAttribute('transform', `translate(${here.x} ${here.y}) rotate(${turn}) scale(1 ${Math.abs(turn) > 90 ? -1 : 1})`);
  };
  const MAIN = [0, 2, 3, 4, 5];
  const chambers = [...nest.querySelectorAll('.room')];

  // What each chamber says while the run plays. The page itself holds how it looks to someone without scripts.
  const took = (who, n) => `${who}, ${n} ${n === 1 ? 'second' : 'seconds'}`;
  const STEPS = [
    { at: 0.6, lasts: 4.6, secs: 10, who: 'Claude Sonnet', done: 'Read the project and wrote a plan in five points. No file was changed.' },
    { at: 5.6, lasts: 6, who: 'Gemini 4 Hydrogen', turn: { from: 0.4, who: 'Gemini 4 Hydrogen → GPT-\u20606\u00a0Luna', say: 'Gemini’s plan is used up, so GPT goes on with the job.' }, done: 'One question about rounding went to Plan. Build didn’t wait for it.' },
    { at: 5.6, lasts: 9, secs: 23, who: 'GPT-6 Luna', turn: { from: 0.17, say: 'Writes the code, while two helpers do the small parts.' }, done: 'Three files changed, and 4 tests pass.' },
    { at: 15.2, lasts: 2, secs: 1, who: 'npm test', done: 'Every test passed, so the work goes on to Review.' },
    { at: 17.8, lasts: 6.6, secs: 14, who: 'Gemini 4 Hydrogen', done: 'The changes passed the review, so nothing goes back to Build.' },
    { at: 25, lasts: 11, who: '“Keep it?”', after: '“Yes, keep it.”', done: 'Your answer goes in, and the run is done.' },
  ].map((s, i) => {
    const room = chambers[i], b = $('b', room), p = $('p', room);
    const names = [s.who, s.turn?.who, s.secs && took(s.who, s.secs), s.after].filter(Boolean);
    return { ...s, room, b, p, names, first: p.textContent };
  });
  // Helpers that Build starts. They come up outside it and stay until the run starts over.
  const KIDS = [
    { at: 7.2, lasts: 5, done: 'Tests pass' },
    { at: 8.4, lasts: 5, done: 'File changed' },
  ].map((h, i) => {
    const kid = nest.querySelectorAll('.kid')[i], span = $('span', kid);
    return { ...h, kid, span, who: span.textContent };
  });
  // Every text gets the room its longest version needs, so nothing jumps while they change.
  const fit = () => {
    const all = STEPS.flatMap((s) => [[s.b, s.names], [s.p, [s.first, s.turn?.say, s.done].filter(Boolean)]]).concat(KIDS.map((h) => [h.span, [h.who, h.done]]));
    for (const [el, texts] of all) {
      const now = el.textContent;
      el.style.minHeight = '';
      const tall = Math.max(...texts.map((t) => ((el.textContent = t), el.offsetHeight)));
      el.textContent = now;
      el.style.minHeight = `${tall}px`;
    }
  };
  const dig = () => {
    const box = nest.getBoundingClientRect();
    if (Math.abs(box.width - wide) < 2) return;
    wide = box.width;
    fit();
    const at = [...nest.querySelectorAll('.room')].map((r) => {
      const b = r.getBoundingClientRect();
      return [b.left - box.left + b.width / 2, b.top - box.top + b.height / 2];
    });
    // The run goes through the chambers in MAIN. The check of the plan hangs on Plan, off that path.
    const slim = box.width < 640;
    const leg = (d) => {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      return { p, long: p.getTotalLength() };
    };
    legs = {};
    // The first ant comes in from the left edge of the screen.
    const edge = -box.left - 60;
    let d = `M${edge} ${at[0][1] - 90} C${edge / 2} ${at[0][1] - 110}, ${edge / 3} ${at[0][1]}, ${at[0]}`;
    for (let i = 1; i < MAIN.length; i++) {
      const [a, b] = [MAIN[i - 1], MAIN[i]], [ax, ay] = at[a], [bx, by] = at[b], bend = Math.max(60, Math.abs(by - ay) * 0.7);
      // On a phone the way from Plan to Build goes round the check of the plan.
      const c = slim && i === 1 ? ` C-12 ${ay + 110}, -12 ${by - 110}, ${bx} ${by}` : ` C${ax} ${ay + bend}, ${bx} ${by - bend}, ${bx} ${by}`;
      d += c;
      legs[`${a}-${b}`] = leg(`M${ax} ${ay}${c}`);
    }
    // The side way to the check of the plan, and the way back from a failed review.
    const [px, py] = at[0], [cx, cy] = at[1];
    const aside = slim ? `M${px} ${py} C${px} ${py + 90}, ${cx} ${cy - 90}, ${cx} ${cy}` : `M${px} ${py} C${px + (cx - px) * 0.5} ${py + 26}, ${px + (cx - px) * 0.6} ${cy - 34}, ${cx} ${cy}`;
    const [rx, ry] = at[4], [ux, uy] = at[2], reach = box.width * (slim ? 0.27 : 0.12);
    const out = rx + ux > box.width ? Math.min(box.width - 6, Math.max(rx, ux) + reach) : Math.max(6, Math.min(rx, ux) - reach);
    const back = `M${rx} ${ry} C${out} ${ry}, ${out} ${uy + 30}, ${ux} ${uy}`;
    legs['0-1'] = leg(aside);
    legs['4-2'] = leg(back);
    // One thin tunnel to each helper. offsetLeft and offsetTop, because a helper that isn't there yet is drawn small.
    const kidsBox = $('.kids', nest);
    const twigs = KIDS.map(({ kid }) => {
      const x = kidsBox.offsetLeft + kid.offsetLeft + kid.offsetWidth / 2, y = kidsBox.offsetTop + kid.offsetTop + kid.offsetHeight / 2;
      return slim ? `M${ux} ${uy} C${ux + 40} ${uy + 60}, ${x - 90} ${y}, ${x} ${y}` : `M${ux} ${uy} C${(ux + x) / 2} ${uy}, ${(ux + x) / 2} ${y}, ${x} ${y}`;
    });
    svg.innerHTML = `
      <path d="${d}" fill="none" stroke="#120a05" stroke-width="54" stroke-linecap="round" transform="translate(0 7)"/>
      ${[back, aside].map((p) => `<path d="${p}" fill="none" stroke="#120a05" stroke-width="30" transform="translate(0 6)"/><path d="${p}" fill="none" stroke="#cfa566" stroke-width="28"/>`).join('')}
      ${twigs.map((t, i) => `<path class="twig gone" data-kid="${i}" pathLength="1" d="${t}" stroke="#120a05" stroke-width="18" transform="translate(0 5)"/><path class="twig gone" data-kid="${i}" pathLength="1" d="${t}" stroke="#cfa566" stroke-width="16"/>`).join('')}
      <path d="${d}" fill="none" stroke="#ecc98f" stroke-width="48" stroke-linecap="round"/>
      ${[0, 1, 2, 3, 4, 5].map((n) => `<g color="#0a1a13"><use href="#ant" width="42" height="28" x="-21" y="-8"/><animateMotion dur="26s" begin="${-n * 4.4}s" repeatCount="indefinite" rotate="auto" path="${d}"/></g>`).join('')}`;
    // The small roads have ants of their own, that go there and back.
    roads = [
      ...twigs.map((t, i) => ({ ...leg(t), from: KIDS[i].at + 0.5, size: 26, ants: 2, pace: 34 })),
      { ...legs['0-1'], from: STEPS[1].at, size: 36, ants: 1, pace: 60 },
    ];
    for (const r of roads) {
      r.walkers = Array.from({ length: r.ants }, () => {
        const g = document.createElementNS(ns, 'g');
        g.setAttribute('color', '#0a1a13');
        g.innerHTML = `<use href="#ant" width="${r.size}" height="${r.size * 0.66}" x="${-r.size / 2}" y="${-r.size * 0.36}"/>`;
        svg.append(g);
        return g;
      });
    }
    svg.append(postman);
  };
  const postman = document.createElementNS(ns, 'g');
  postman.setAttribute('color', '#0a1a13');
  postman.innerHTML = '<use href="#ant" width="46" height="30" x="-23" y="-12"/><use href="#mail" width="31" height="22" x="-28" y="-25"/>';
  postman.style.display = 'none';
  dig();
  const digger = new ResizeObserver(dig);
  digger.observe(nest);
  document.fonts?.ready.then(() => {
    wide = 0;
    dig();
  });

  // The picture plays the run: steps start and end, small jobs light up, and now and then an ant takes a letter.
  // `at` and `lasts` are seconds in the picture; `secs` is what the step took in the recorded run.
  const letterAt = (at, way, text) => ({ at, way, text });
  const LETTERS = [
    letterAt(11.8, [1, 0], 'Rounding can lose half a cent. OK?'),
    letterAt(11.9, [0, 1], 'Yes, it is fine for this shop.'),
    letterAt(18.6, [4, 2], 'Why is formatPrice its own function?'),
    letterAt(18.7, [2, 4], 'The plan asked for it.'),
    letterAt(25.4, [5, 4], 'Is it safe to ship today?'),
    letterAt(25.5, [4, 5], 'Yes. All tests pass.'),
    letterAt(36.5, [5, 4, 2], 'Thanks. Do FRIEND10 the same way next.'),
  ];
  const END = 46;
  let clock = 0, sent = 0, gone = 0, part = 0, rest = 0, last = 0, seen = false;

  const called = ['Plan', 'Check', 'Build', 'Test', 'Review', 'You'];
  const slips = chambers.map((room, i) => {
    if (i === 3) return null; // a plain command gets no letters
    const slip = document.createElement('div');
    slip.className = 'slip';
    slip.setAttribute('aria-hidden', 'true');
    slip.append(document.createElement('strong'), document.createElement('span'));
    room.append(slip);
    return { slip, left: 0 };
  });

  const put = (el, text) => el.textContent !== text && (el.textContent = text);
  const play = () => {
    for (const s of STEPS) {
      const k = (clock - s.at) / s.lasts, on = k >= 0 && k < 1, turned = s.turn && k >= s.turn.from;
      s.room.classList.toggle('now', on);
      s.room.classList.toggle('done', k >= 1);
      const n = Math.max(1, Math.floor(k * s.secs));
      put(s.b, k >= 1 ? s.names.at(-1) : turned && s.turn.who ? s.turn.who : on && s.secs ? took(s.who, n) : s.who);
      put(s.p, k >= 1 ? s.done : turned ? s.turn.say : s.first);
    }
    KIDS.forEach((h, i) => {
      const k = (clock - h.at) / h.lasts;
      for (const el of [h.kid, ...svg.querySelectorAll(`.twig[data-kid="${i}"]`)]) el.classList.toggle('gone', k < 0);
      h.kid.classList.toggle('now', k >= 0 && k < 1);
      h.kid.classList.toggle('done', k >= 1);
      put(h.span, k >= 1 ? h.done : h.who);
    });
  };

  // Ants on the small roads walk the part of it between the two rooms, there and back.
  const stroll = () => {
    for (const r of roads) r.walkers.forEach((g, i) => {
      const way = 0.62, t = clock - r.from, trip = (r.long * way) / r.pace;
      g.style.display = t < 0 ? 'none' : '';
      if (t < 0) return;
      const lap = (t / trip + i) % 2, back = lap >= 1;
      place(g, r, back ? 0.06 + (lap - 1) * way : 0.32 + lap * way, back);
    });
  };

  const carry = (dt) => {
    for (const s of slips) if (s && s.left > 0 && (s.left -= dt) <= 0) s.slip.classList.remove('open');
    if ((rest -= dt) > 0 || sent >= LETTERS.length || clock < LETTERS[sent].at) return;
    const { way, text } = LETTERS[sent], a = way[part], b = way[part + 1];
    const back = !legs[`${a}-${b}`], { p, long } = legs[back ? `${b}-${a}` : `${a}-${b}`];
    gone += (dt * 200) / long;
    if (gone < 0.98) {
      place(postman, { p, long }, gone, back);
      postman.style.display = '';
      return;
    }
    gone = 0;
    if (++part < way.length - 1) return;
    const to = slips[b];
    to.slip.firstChild.textContent = `${called[way[0]]} to ${called[b]}`;
    to.slip.lastChild.textContent = text;
    to.slip.classList.add('open');
    to.left = 6;
    postman.style.display = 'none';
    part = 0;
    rest = 0.8;
    sent++;
  };

  const walk = (now) => {
    if (!seen) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    if (clock > END && sent === LETTERS.length && slips.every((s) => !s || s.left <= 0)) clock = sent = 0;
    play();
    stroll();
    carry(dt);
    requestAnimationFrame(walk);
  };
  play();
  stroll();
  const eye = new IntersectionObserver(([e]) => {
    if (e.isIntersecting === seen) return;
    seen = e.isIntersecting;
    last = performance.now();
    if (seen) requestAnimationFrame(walk);
  });
  eye.observe(nest);
}
