/* Home page board: Sketch, Design and Code tabs, plus the drawing layer. */
(() => {
  const board = document.querySelector('.board');
  if (!board) return;

  /* Tabs */
  const tabs = [...board.querySelectorAll('[role="tab"]')];
  const tools = board.querySelector('.pen-tools');
  const show = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    tools.hidden = tab !== tabs[0];
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(tab));
    tab.addEventListener('keydown', (e) => {
      const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      const target = tabs[(next + tabs.length) % tabs.length];
      show(target);
      target.focus();
    });
  });

  /* Save button in the design view */
  const save = board.querySelector('.route .btn');
  save.addEventListener('click', () => {
    const saved = save.getAttribute('aria-pressed') !== 'true';
    save.setAttribute('aria-pressed', saved);
    save.textContent = saved ? 'Route saved' : 'Save route';
  });

  /* Drawing. Points are stored from 0 to 1 so strokes survive a resize. */
  const canvas = board.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const [draw, undo, clear] = ['draw', 'undo', 'clear'].map((n) => tools.querySelector(`[data-tool="${n}"]`));
  const swatches = [...tools.querySelectorAll('.swatch')];
  let strokes = [];
  let live = null;
  let color = swatches[0].dataset.color;
  let enabled = false;

  const render = () => {
    const { width: w, height: h } = canvas.getBoundingClientRect();
    if (!w) return;
    const dpr = devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.lineWidth = 3;
    ctx.lineCap = ctx.lineJoin = 'round';
    strokes.forEach(({ c, pts }) => {
      ctx.strokeStyle = c;
      ctx.beginPath();
      ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
      pts.forEach(([x, y]) => ctx.lineTo(x * w, y * h));
      ctx.stroke();
    });
    undo.disabled = clear.disabled = !strokes.length;
  };
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  const setDraw = (on) => {
    enabled = on;
    draw.setAttribute('aria-pressed', on);
    draw.textContent = on ? 'Drawing' : 'Draw';
    canvas.classList.toggle('drawing', on);
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (!enabled || e.button) return;
    canvas.setPointerCapture(e.pointerId);
    live = { c: color, pts: [point(e)] };
    strokes.push(live);
    render();
  });
  canvas.addEventListener('pointermove', (e) => { if (live) { live.pts.push(point(e)); render(); } });
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { live = null; }));
  draw.addEventListener('click', () => setDraw(!enabled));
  undo.addEventListener('click', () => { strokes.pop(); render(); });
  clear.addEventListener('click', () => { strokes = []; render(); });
  swatches.forEach((s) => s.addEventListener('click', () => {
    color = s.dataset.color;
    swatches.forEach((o) => o.setAttribute('aria-pressed', o === s));
    setDraw(true);
  }));

  /* On touch screens drawing starts off, so a swipe still scrolls the page. */
  setDraw(matchMedia('(pointer: fine)').matches);
  new ResizeObserver(render).observe(canvas);
})();
