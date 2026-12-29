/* Runs on every page. Each block checks that its elements exist first. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Mobile menu */
  const menuBtn = $('.menu-btn');
  const nav = $('.site-nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.textContent = open ? 'Close' : 'Menu';
  };
  if (menuBtn) {
    menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
    });
  }

  /* Chicago clock */
  const clock = $('.clock');
  if (clock) {
    const tick = () => {
      clock.textContent = new Date().toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' });
    };
    tick();
    setInterval(tick, 10000);
  }

  /* Work filters */
  const filters = $$('.filters button');
  filters.forEach((btn) => btn.addEventListener('click', () => {
    filters.forEach((b) => b.setAttribute('aria-pressed', b === btn));
    let count = 0;
    $$('.work-item').forEach((item) => {
      item.hidden = btn.dataset.filter !== 'all' && item.dataset.type !== btn.dataset.filter;
      if (!item.hidden) count += 1;
    });
    $('#filter-status').textContent = `${count} ${count === 1 ? 'project' : 'projects'} shown`;
  }));

  /* Case study: before and after slider */
  $$('.compare-range').forEach((range) => {
    const update = () => range.previousElementSibling.style.setProperty('--at', `${range.value}%`);
    range.addEventListener('input', update);
    update();
  });

  /* Case study: mark the current section in the side list */
  const links = $$('.toc a');
  if (links.length) {
    const sections = links.map((a) => $(a.getAttribute('href')));
    const mark = () => {
      let current = 0;
      sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) current = i; });
      links.forEach((a, i) => (i === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    };
    addEventListener('scroll', mark, { passive: true });
    mark();
  }

  /* Contact form.
     With data-endpoint empty, it opens the visitor's email app.
     Paste a form service URL into data-endpoint to send from the page. */
  const form = $('.form');
  if (form) {
    const status = $('.form-status', form);
    const messages = { name: 'Enter your name.', email: 'Enter an email like name@example.com.', message: 'Write a short message.' };
    form.noValidate = true;
    const check = (input) => {
      const ok = input.value.trim() !== '' && input.checkValidity();
      input.setAttribute('aria-invalid', !ok);
      $(`#${input.id}-error`).textContent = ok ? '' : messages[input.name];
      return ok;
    };
    const inputs = $$('input, textarea', form);
    inputs.forEach((i) => i.addEventListener('input', () => i.getAttribute('aria-invalid') === 'true' && check(i)));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const bad = inputs.filter((i) => !check(i));
      if (bad.length) { bad[0].focus(); return; }
      const data = new FormData(form);
      if (!form.dataset.endpoint) {
        const subject = encodeURIComponent(`Project inquiry from ${data.get('name')}`);
        const body = encodeURIComponent(`${data.get('message')}\n\n${data.get('name')}\n${data.get('email')}`);
        location.href = `mailto:${form.dataset.email}?subject=${subject}&body=${body}`;
        status.textContent = `Your email app should open with the message filled in. If it doesn't, write to ${form.dataset.email}.`;
        return;
      }
      const btn = $('button', form);
      btn.disabled = true;
      try {
        const res = await fetch(form.dataset.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        status.textContent = 'Message sent.';
      } catch {
        status.textContent = `The message didn't send. Try again, or write to ${form.dataset.email}.`;
      }
      btn.disabled = false;
    });
  }
})();
