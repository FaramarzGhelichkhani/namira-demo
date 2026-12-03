(() => {
  const original = PAGES.home_desktop;
  const editorial = original.replace('</body>', '<link rel="stylesheet" href="assets/editorial-v2.css"><script src="assets/editorial-home.js"></script></body>');
  const controls = document.createElement('div');
  controls.className = 'row';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'انتخاب طراحی صفحه اصلی');
  controls.innerHTML = '<span>طراحی صفحه اصلی</span><button type="button" data-design="new" aria-pressed="true">طراحی جدید</button><button type="button" data-design="old" aria-pressed="false">طراحی قبلی</button>';
  document.getElementById('previewControls').prepend(controls);
  const palettes = document.createElement('div');
  palettes.className = 'row palette-picker';
  palettes.setAttribute('role', 'group');
  palettes.setAttribute('aria-label', 'پالت رنگ طراحی جدید');
  palettes.innerHTML = '<span>پالت رنگ</span>' + [
    ['cacao','کاکائویی','#30261f'],['ivory','عاجی و زرشکی','#f4efe6'],
    ['olive','زیتونی','#e9e9dc'],['plum','آلویی','#301f2c'],
    ['slate','دودی و طلایی','#202b31'],['bloom','الهام از Bloom & Wild','#212C12']
  ].map(([id,name,color]) => `<button type="button" data-palette="${id}" aria-pressed="${id==='bloom'}" style="border-bottom:5px solid ${color}">${name}</button>`).join('');
  controls.after(palettes);
  let palette = 'bloom';
  palettes.addEventListener('click', event => {
    const button = event.target.closest('[data-palette]');
    if (!button) return;
    palette = button.dataset.palette;
    palettes.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    if (previewFrame?.contentDocument?.body) previewFrame.contentDocument.body.dataset.palette = palette;
  });
  const previewFrame = document.getElementById('preview');
  previewFrame.addEventListener('load', () => {
    if (previewFrame.contentDocument?.body) previewFrame.contentDocument.body.dataset.palette = palette;
  });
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
