/* ©Gianna G. Designs 2026 */

/* About page: name tags, journey timeline, hobbies belt. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Name tags lean toward the mouse */
  const portrait = document.querySelector('.portrait');
  if (portrait && !still) {
    const tags = [...portrait.querySelectorAll('.tag')];
    portrait.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = portrait.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tags.forEach((tag, i) => {
        const reach = i ? 60 : 36;
        tag.style.setProperty('--dx', `${x * reach}px`);
        tag.style.setProperty('--dy', `${y * reach}px`);
      });
    });
  }

  /* The timeline fills in as you scroll */
  const steps = [...document.querySelectorAll('.journey li')];
  const fill = () => {
    const mark = innerHeight * 0.6;
    steps.forEach((step) => {
      const line = step.querySelector('.line');
      const r = line.getBoundingClientRect();
      line.style.setProperty('--p', Math.min(1, Math.max(0, (mark - r.top) / r.height)));
      step.classList.toggle('reached', step.getBoundingClientRect().top < mark);
    });
  };
  addEventListener('scroll', fill, { passive: true });
  addEventListener('resize', fill);
  fill();

  /* Hobbies move in a loop. With reduced motion they stay in a plain row. */
  const belt = document.querySelector('.belt');
  if (belt && !still) {
    const list = belt.querySelector('ul');
    for (let i = 0; i < 2; i += 1) {
      const copy = list.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      list.after(copy);
    }
    belt.classList.add('moving');
    const toggle = document.querySelector('.belt-toggle');
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      toggle.textContent = belt.classList.toggle('paused') ? 'Play' : 'Pause';
    });
  }
})();
