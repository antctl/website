{
  const $ = (q, at = document) => at.querySelector(q);

  // The two recordings.
  const crop = { ui: { rows: [0, 21] }, you: { rows: [9, 30] } };
  const narrow = { rows: [0, 21], cols: 82 };
  AntStage($('#flow'), STORIES.flow, { crop, narrow, rest: 17, titles: { you: 'Your session, in Claude Code', ui: 'antctl, in a window next to it' } });
  AntStage($('#three'), STORIES.three, { crop, narrow, rest: 9, titles: { you: 'PowerShell', ui: 'antctl, in a window next to it' } });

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
  for (let n = 0; n < 9; n++) {
    const a = ant();
    a.style.animationDelay = `${-n * 5.1 - (n % 3) * 0.7}s`;
    a.style.setProperty('--n', n);
    trail.append(a);
  }
  $('.three').append(trail);

  // Tunnels between the chambers, with ants in them.
  const nest = $('#tunnels');
  const svg = $('svg', nest);
  let calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let wide = 0;
  const dig = () => {
    const box = nest.getBoundingClientRect();
    if (Math.abs(box.width - wide) < 2) return;
    wide = box.width;
    const at = [...nest.querySelectorAll('.room')].map((r) => {
      const b = r.getBoundingClientRect();
      return [b.left - box.left + b.width / 2, b.top - box.top + b.height / 2];
    });
    // The first ant comes in from the left edge of the screen.
    const edge = -box.left - 60;
    let d = `M${edge} ${at[0][1] - 90} C${edge / 2} ${at[0][1] - 110}, ${edge / 3} ${at[0][1]}, ${at[0]}`;
    for (let i = 1; i < at.length; i++) {
      const [ax, ay] = at[i - 1], [bx, by] = at[i], bend = Math.max(60, Math.abs(by - ay) * 0.7);
      d += ` C${ax} ${ay + bend}, ${bx} ${by - bend}, ${bx} ${by}`;
    }
    // The way back from a failed review.
    const [rx, ry] = at[3], [ux, uy] = at[1];
    const out = Math.min(box.width - 6, Math.max(rx, ux) + box.width * 0.27);
    const back = `M${rx} ${ry} C${out} ${ry}, ${out} ${uy + 30}, ${ux} ${uy}`;
    svg.innerHTML = `
      <path d="${d}" fill="none" stroke="#120a05" stroke-width="54" stroke-linecap="round" transform="translate(0 7)"/>
      <path d="${back}" fill="none" stroke="#120a05" stroke-width="30" transform="translate(0 6)"/>
      <path d="${back}" fill="none" stroke="#cfa566" stroke-width="28"/>
      <path d="${d}" fill="none" stroke="#ecc98f" stroke-width="48" stroke-linecap="round"/>
      ${calm ? '' : [0, 1, 2, 3, 4, 5].map((n) => `<g color="#0a1a13"><use href="#ant" width="42" height="28" x="-21" y="-8"/><animateMotion dur="26s" begin="${-n * 4.4}s" repeatCount="indefinite" rotate="auto" path="${d}"/></g>`).join('')}`;
  };
  dig();
  addEventListener('antmotion', () => {
    calm = false;
    wide = 0;
    dig();
  });
  const digger = new ResizeObserver(dig);
  digger.observe(nest);
  document.fonts?.ready.then(() => {
    wide = 0;
    dig();
  });
}
