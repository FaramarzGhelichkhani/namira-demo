(() => {
  const entry = document.getElementById('namira-entry');
  const button = document.getElementById('namira-entry-button');
  const key = 'namira-entry-seen';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let leaving = false;
  let previouslyFocused = null;

  function hasSeenEntry() {
    try { return sessionStorage.getItem(key) === '1'; }
    catch { return false; }
  }
  function show() {
    if (!entry.hidden) return;
    leaving = false;
    previouslyFocused = document.activeElement;
    entry.hidden = false;
    entry.classList.remove('is-leaving');
    document.documentElement.classList.add('namira-entry-open');
    button.focus({ preventScroll: true });
  }
  function finish() {
    entry.hidden = true;
    entry.classList.remove('is-leaving');
    document.documentElement.classList.remove('namira-entry-open');
    if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
      previouslyFocused.focus({ preventScroll: true });
    }
  }
  function dismiss() {
    if (entry.hidden || leaving) return;
    leaving = true;
    try { sessionStorage.setItem(key, '1'); } catch {}
    if (reducedMotion.matches) { finish(); return; }
    entry.classList.add('is-leaving');
    window.setTimeout(finish, 850);
  }
  entry.addEventListener('click', dismiss);
  document.addEventListener('keydown', event => {
    if (entry.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); dismiss(); }
    if (event.key === 'Tab') { event.preventDefault(); button.focus(); }
  });
  if ((!location.hash || location.hash === '#/' || location.hash === '#') && !hasSeenEntry()) show();
  document.addEventListener('DOMContentLoaded', () => {
    const controls = document.getElementById('previewControls');
    if (!controls) return;
    const replay = document.createElement('button');
    replay.type = 'button';
    replay.textContent = 'نمایش ورودی';
    replay.addEventListener('click', show);
    controls.querySelector('.actions')?.append(replay);
  });
})();
