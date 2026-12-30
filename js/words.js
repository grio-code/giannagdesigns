/* ©Gianna G. Designs 2026 */

/* Home page headline: the word in the tile changes. */
(() => {
  /* Edit these. If you change the words, update the hidden sentence in
     index.html too, because screen readers use that one. */
  const WORDS = [
    { text: 'research', color: 'var(--sun)' },
    { text: 'design', color: '#f7b8c4' },
    { text: 'test', color: 'var(--sky)' },
    { text: 'build', color: '#b9e3b4' },
  ];
  const EVERY = 1000; // milliseconds per word

  const tile = document.querySelector('.word');
  const toggle = document.querySelector('.word-toggle');
  if (!tile || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const label = tile.firstElementChild;
  let index = 0;
  let paused = false;

  const next = () => {
    if (paused || document.hidden) return;
    index = (index + 1) % WORDS.length;
    const from = tile.offsetWidth;
    tile.style.width = 'auto';
    label.textContent = WORDS[index].text;
    const to = tile.offsetWidth;
    tile.style.width = `${from}px`;
    tile.classList.remove('swap');
    void tile.offsetWidth; // makes the browser apply the starting width first
    tile.classList.add('swap');
    tile.style.width = `${to}px`;
    tile.style.setProperty('--word-color', WORDS[index].color);
    tile.style.setProperty('--word-tilt', index % 2 ? '2deg' : '-2deg');
  };

  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.classList.toggle('paused', paused);
    toggle.setAttribute('aria-label', paused ? 'Play changing word' : 'Pause changing word');
  });
  /* A resized window changes the type size, so let the tile fit its word again */
  addEventListener('resize', () => { tile.style.width = 'auto'; });
  setInterval(next, EVERY);
})();
