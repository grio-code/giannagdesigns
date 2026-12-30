/* ©Gianna G. Designs 2026 */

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

  /* HomeHub navigation demo in the design view */
  const JOBS = [
    { name: 'Kitchen remodel', place: '418 Birch Lane', stage: 'open', done: 13 },
    { name: 'Second floor addition', place: '419 Birch Lane', stage: 'open', done: 42 },
    { name: 'Lakeview new build', place: '27 Shore Drive', stage: 'warranty', done: 100 },
    { name: 'Garage conversion', place: '6 Alder Court', stage: 'closed', done: 100 },
  ];
  const TEMPLATES = [
    { name: 'Final walkthrough', place: '18 rooms' },
    { name: 'Punch list', place: 'Blank list' },
  ];
  const hub = board.querySelector('.hub');
  const list = hub.querySelector('.hub-list');
  const search = hub.querySelector('.hub-search');
  const stages = hub.querySelector('.hub-stages');
  let view = 'jobs';
  let stage = 'open';

  const drawHub = () => {
    const term = search.value.trim().toLowerCase();
    const source = view === 'jobs' ? JOBS.filter((j) => j.stage === stage) : TEMPLATES;
    const found = source.filter((j) => `${j.name} ${j.place}`.toLowerCase().includes(term));
    list.replaceChildren(...found.map((job) => {
      const li = document.createElement('li');
      const name = document.createElement('b');
      const place = document.createElement('span');
      name.textContent = job.name;
      place.textContent = job.place;
      li.append(name, place);
      if (view === 'jobs') {
        const ruler = document.createElement('div');
        ruler.className = 'ruler';
        ruler.style.setProperty('--done', `${job.done}%`);
        ruler.setAttribute('role', 'img');
        ruler.setAttribute('aria-label', `${job.done}% done`);
        li.append(ruler);
      }
      return li;
    }));
    if (!found.length) {
      const li = document.createElement('li');
      li.textContent = term ? 'Nothing matches that search.' : 'No jobs at this stage.';
      list.append(li);
    }
    stages.hidden = view !== 'jobs';
    stages.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.stage === stage);
      b.querySelector('i').textContent = JOBS.filter((j) => j.stage === b.dataset.stage).length;
    });
    hub.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
  };
  hub.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.view) view = button.dataset.view;
    if (button.dataset.stage) stage = button.dataset.stage;
    if (button.matches('.hub-add')) {
      if (JOBS.length < 9) JOBS.unshift({ name: 'New job', place: 'Add an address', stage: 'open', done: 0 });
      view = 'jobs';
      stage = 'open';
      search.value = '';
      list.scrollTop = 0;
    }
    drawHub();
  });
  search.addEventListener('input', drawHub);
  drawHub();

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
