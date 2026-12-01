// A separate homepage entry keeps the original presentation available at index.html.
(() => {
  const enhance = '<link rel="stylesheet" href="assets/editorial-v2.css"><script src="assets/editorial-home.js"></script>';
  PAGES.home_desktop = PAGES.home_desktop.replace('</body>', enhance + '</body>');
  PAGES.home_mobile = PAGES.home_desktop;
})();
