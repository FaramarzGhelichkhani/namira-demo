(() => {
  const original = PAGES.home_desktop;
  const editorial = original.replace('</body>', '<link rel="stylesheet" href="assets/editorial-v2.css"><script src="assets/editorial-home.js"></script></body>');
  const palettes = document.createElement('div');
  palettes.className = 'row palette-picker';
  palettes.setAttribute('role', 'group');
  palettes.setAttribute('aria-label', 'پالت رنگ طراحی جدید');
  palettes.innerHTML = '<span>پالت رنگ</span>' + [
    ['autumn','باران پاییزی','#784137'],['cacao','کاکائویی','#30261f'],['ivory','عاجی و زرشکی','#f4efe6'],
    ['olive','زیتونی','#e9e9dc'],['plum','آلویی','#301f2c'],
    ['slate','دودی و طلایی','#202b31'],['bloom','باغ انگلیسی','#212C12'], ['fresco','فرسکوی سفالی','#823c32'], ['ink','جوهر و چینی','#263d58'], ['iris','زنبق و مه','#564268']
  ].map(([id,name,color]) => `<button type="button" data-palette="${id}" aria-pressed="${id==='autumn'}" style="border-bottom:5px solid ${color}">${name}</button>`).join('');
  document.getElementById('previewControls').prepend(palettes);
  let palette = 'autumn';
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
  PAGES.home_desktop = editorial;
  PAGES.home_mobile = editorial;
})();
