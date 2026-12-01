(() => {
  const original = PAGES.home_desktop;
  const editorial = original.replace('</body>', '<link rel="stylesheet" href="assets/editorial-v2.css"><script src="assets/editorial-home.js"></script></body>');
  const controls = document.createElement('div');
  controls.className = 'row';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'انتخاب طراحی صفحه اصلی');
  controls.innerHTML = '<span>طراحی صفحه اصلی</span><button type="button" data-design="new" aria-pressed="true">طراحی جدید</button><button type="button" data-design="old" aria-pressed="false">طراحی قبلی</button>';
  document.getElementById('previewControls').prepend(controls);
  function selectDesign(value) {
    PAGES.home_desktop = value === 'old' ? original : editorial;
    PAGES.home_mobile = PAGES.home_desktop;
    controls.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.design === value));
    });
  }
  controls.addEventListener('click', event => {
    const button = event.target.closest('[data-design]');
    if (!button) return;
    selectDesign(button.dataset.design);
    window.openRoute('/');
  });
  selectDesign('new');
})();
