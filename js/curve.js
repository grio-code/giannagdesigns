/* ©Gianna G. Designs 2026 */

/* Services carousel: cards sit on the inside of a cylinder and you look out
   from near its center, so cards grow toward the edges of the screen. */
(() => {
  const curve = document.querySelector('.curve');
  if (!curve) return;

  /* Change these to adjust the look */
  const STEP = 15;        // degrees between cards
  const RADIUS = 1000;    // size of the cylinder in px
  const CLOSENESS = 0.42; // 0 = gentle curve, 0.5 = dramatic curve
  const SPEED = 2.2;      // degrees per second
  const EDGE = 57;        // hide cards past this angle

  const track = curve.querySelector('.curve-track');
  const [prev, play, next] = ['prev', 'play', 'next'].map((n) => curve.querySelector(`[data-curve="${n}"]`));
  const originals = [...track.children];

  /* Repeat the set until it fills the full circle. Copies are hidden from screen readers. */
  const total = 360 / STEP;
  for (let i = originals.length; i < total; i += 1) {
    const copy = originals[i % originals.length].cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.append(copy);
  }
  const cards = [...track.children];
  curve.classList.add('ready');

  let angle = 0;
  let target = null;  // set while easing to a card
  let view = 0;       // perspective distance
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hovering = false;
  let visible = false;
  let drag = null;
  let last = 0;
  let frame = 0;

  const render = () => {
    cards.forEach((card, i) => {
      const a = ((((i * STEP + angle + 180) % 360) + 360) % 360) - 180;
      const show = Math.abs(a) < EDGE;
      card.style.visibility = show ? 'visible' : 'hidden';
      if (show) card.style.transform = `perspective(${view}px) translateZ(${view + RADIUS * CLOSENESS}px) rotateY(${-a}deg) translateZ(${-RADIUS}px)`;
    });
  };
  const measure = () => {
    /* How large the center card appears: 0.8 = 80% of its CSS size */
    const size = track.clientWidth < 720 ? 0.94 : Math.min(1, Math.max(0.8, track.clientWidth / 1900));
    view = RADIUS * (1 - CLOSENESS) * size;
    render();
  };
  const tick = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (target !== null) {
      angle += (target - angle) * Math.min(1, dt * 9);
      if (Math.abs(target - angle) < 0.05) { angle = target; target = null; }
      render();
    } else if (playing && !hovering && !drag) {
      angle -= SPEED * dt;
      render();
    }
    frame = visible ? requestAnimationFrame(tick) : 0;
  };
  const setPlaying = (on) => { playing = on; play.textContent = on ? 'Pause' : 'Play'; };
  const move = (dir) => {
    setPlaying(false);
    target = (Math.round((target ?? angle) / STEP) + dir) * STEP;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { angle = target; target = null; render(); }
  };

  prev.addEventListener('click', () => move(1));
  next.addEventListener('click', () => move(-1));
  play.addEventListener('click', () => setPlaying(!playing));

  track.addEventListener('pointerenter', (e) => { hovering = e.pointerType === 'mouse'; });
  track.addEventListener('pointerleave', () => { hovering = false; });
  track.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    track.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, from: angle };
    target = null;
    track.classList.add('dragging');
  });
  track.addEventListener('pointermove', (e) => {
    if (!drag) return;
    angle = drag.from + ((e.clientX - drag.x) * (1 - CLOSENESS) / view) * (180 / Math.PI);
    render();
  });
  ['pointerup', 'pointercancel'].forEach((n) => track.addEventListener(n, () => { drag = null; track.classList.remove('dragging'); }));

  /* Only animate while the section is on screen */
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }).observe(curve);
  new ResizeObserver(measure).observe(track);
  setPlaying(playing);
  measure();
})();
