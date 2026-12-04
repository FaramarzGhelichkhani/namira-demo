(() => {
  const legacyLoad = load,
    legacySize = size;
  window.storeRoute = "/";
  const home = () => {
    page = "home";
    load();
  };
  const pdp = (path) => {
    page = "pdp";
    const slug = path.split("/")[2];
    family = Shop.catalog.find(product => product.slug === slug)?.id || "rose";
    load();
  };
  window.openRoute = (path) => {
    window.storeRoute = path;
    if (location.hash !== "#" + path) history.pushState(null, "", "#" + path);
    if (path === "/") {
      home();
      return;
    }
    if (path.startsWith("/product/")) {
      pdp(path);
      return;
    }
    page = "shop";
    flags();
    frame.srcdoc =
      '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><link rel="stylesheet" href="assets/home_desktop.css"><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/editorial-v2.css"></head><body class="storefront" data-theme="' +
      theme +
      '"><main id="shop" class="n-wrap"></main><script src="assets/shop.js"></script><script src="assets/shared.js"></script></body></html>'.replaceAll(
        "<\\/script>",
        "</script>",
      );
    size();
  };
  openHome = () => openRoute("/");
  openProduct = (path) => openRoute(path);
  load = () => {
    if (page === "shop") {
      openRoute(window.storeRoute);
      return;
    }
    legacyLoad();
  };
  size = () => {
    if (!document.body.classList.contains("immersive")) {
      legacySize();
      return;
    }
    const width = stage.clientWidth;
    frame.style.width = width + "px";
    frame.style.height = "calc(100dvh - 48px)";
    frame.style.transform = "none";
    holder.style.width = "100%";
    holder.style.height = "calc(100dvh - 48px)";
  };
  const oldTheme = changeTheme;
  changeTheme = (t) => {
    Shop.state.theme = t;
    Shop.save();
    oldTheme(t);
    frame.contentWindow.setStoreTheme?.(t);
  };
  theme = Shop.state.theme;
  const style = document.createElement("style");
  style.textContent =
    "body.immersive{padding-top:48px}body.immersive #exitImmersive{top:0;right:0;left:0;width:100%;height:48px;border-radius:0;background:#faf8f4;color:#30231f}body.immersive #stage{padding:0}#holder{max-width:100%}";
  document.head.append(style);
  const shortcuts = document.createElement("div");
  shortcuts.className = "n-tools";
  shortcuts.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin:12px 0";
  for (const [path, label] of [
    ["/flowers/", "محصولات"],
    ["/cart/", "سبد"],
    ["/checkout/", "تکمیل سفارش"],
    ["/track-order/", "پیگیری"],
  ]) {
    const button = document.createElement("button");
    button.textContent = label;
    button.onclick = () => openRoute(path);
    shortcuts.append(button);
  }
  document.getElementById("previewControls").append(shortcuts);
  window.addEventListener("popstate", () => openRoute(location.hash.startsWith("#/") ? location.hash.slice(1) : "/"));
  if (location.hash.startsWith("#/")) openRoute(location.hash.slice(1));
  else load();
})();
window.addEventListener("resize", () => requestAnimationFrame(() => size()));
frame.addEventListener("load", () => size());

