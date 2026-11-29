window.NAMIRA_ASSETS = {
  "editorial/hero": "assets/efeac5b485fd5f12.jpg",
  "editorial/rose": "assets/d508d5db0cf50f42.jpg",
  "editorial/macro": "assets/f76301c34d04d7d4.jpg",
  "editorial/bouquet": "assets/3c9c46cb5bb2d4b8.jpg",
  "editorial/cake": "assets/0f9f6bb736ecced6.jpg",
  "editorial/chocolate": "assets/eb3f95f9beff5845.jpg",
  "minimal/hero": "assets/460bc5f0282038b2.jpg",
  "minimal/rose": "assets/10e9434771be1a03.jpg",
  "minimal/macro": "assets/8645ecaeab6b2941.jpg",
  "minimal/bouquet": "assets/45395d2331d0046e.jpg",
  "minimal/cake": "assets/e46f5106a799da46.jpg",
  "minimal/chocolate": "assets/ac755d756700d25d.jpg",
  "editorial/campaign": "assets/d4e9b3bc21e59582.jpg",
  "minimal/campaign": "assets/c8c0c30ffe604330.jpg",
  "atelier/hero": "assets/efeac5b485fd5f12.jpg",
  "atelier/rose": "assets/d508d5db0cf50f42.jpg",
  "atelier/macro": "assets/f76301c34d04d7d4.jpg",
  "atelier/bouquet": "assets/3c9c46cb5bb2d4b8.jpg",
  "atelier/cake": "assets/0f9f6bb736ecced6.jpg",
  "atelier/chocolate": "assets/eb3f95f9beff5845.jpg",
  "atelier/campaign": "assets/efeac5b485fd5f12.jpg",
};
let theme = "editorial",
  page = "home",
  dev = "desktop",
  fit = true,
  family = "rose",
  vd = "static",
  jump = false;
const frame = document.getElementById("preview"),
  holder = document.getElementById("holder"),
  stage = document.getElementById("stage");
function size() {
  let w = dev === "mobile" ? 390 : 1440,
    h = dev === "mobile" ? 844 : 900,
    s = fit ? Math.min(1, (stage.clientWidth - 32) / w) : 1;
  if (document.body.classList.contains("immersive")) {
    s =
      dev === "mobile"
        ? Math.min(1, stage.clientWidth / w)
        : stage.clientWidth / w;
    h = Math.max(300, Math.round(innerHeight / s));
  }
  s = Math.max(0.15, s);
  frame.style.width = w + "px";
  frame.style.height = h + "px";
  frame.style.transform = "scale(" + s + ")";
  holder.style.width = w * s + "px";
  holder.style.height = h * s + "px";
}
function flags() {
  document
    .querySelectorAll("[data-theme],[data-page],[data-dev]")
    .forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        String(
          b.dataset.theme === theme ||
            b.dataset.page === page ||
            b.dataset.dev === dev,
        ),
      ),
    );
}
function load() {
  flags();
  frame.dataset.family = family;
  frame.srcdoc = PAGES[page + "_" + dev].replace(
    'data-theme="editorial"',
    'data-theme="' + theme + '"',
  );
  size();
}
frame.addEventListener("load", () => {
  frame.contentWindow.setTheme?.(theme);
  window.applyClientMode?.();
  if (jump) {
    frame.contentWindow.jumpVD?.();
    jump = false;
  }
  frame.contentWindow.setVDMode?.(vd);
});
function changeTheme(t) {
  theme = t;
  flags();
  frame.contentWindow.setTheme?.(theme);
  frame.contentWindow.vdThemeChanged?.();
}
window.openProduct = (p) => {
  page = "pdp";
  family = p.includes("natural-bouquet")
    ? "fresh"
    : p.includes("chocolate-cake")
      ? "cake"
      : p.includes("gift-chocolate")
        ? "choc"
        : "rose";
  load();
};
window.openHome = () => {
  page = "home";
  load();
};
document
  .querySelectorAll("[data-theme]")
  .forEach((b) => (b.onclick = () => changeTheme(b.dataset.theme)));
document.querySelectorAll("[data-page]").forEach(
  (b) =>
    (b.onclick = () => {
      page = b.dataset.page;
      if (page === "pdp") family = "rose";
      load();
    }),
);
document.querySelectorAll("[data-dev]").forEach(
  (b) =>
    (b.onclick = () => {
      dev = b.dataset.dev;
      load();
    }),
);
document.getElementById("reset").onclick = () => load();
document.getElementById("full").onclick = () => {
  fit = !fit;
  size();
};
function gotoVD() {
  if (page !== "home") {
    page = "home";
    jump = true;
    load();
  } else {
    frame.contentWindow.jumpVD?.();
  }
}
document.querySelectorAll("[data-vd]").forEach(
  (b) =>
    (b.onclick = () => {
      vd = b.dataset.vd;
      document
        .querySelectorAll("[data-vd]")
        .forEach((x) =>
          x.setAttribute("aria-pressed", String(x.dataset.vd === vd)),
        );
      document.getElementById("vdinfo").textContent = {
        static: "تصویر ثابت · مبنای مقایسه",
        product: "مدل سه‌بعدی با نورپردازی و متریال اصلاح‌شده · آزمایشی",
        art: "شکوفه جاودان · مدل سه‌بعدی مفهومی اصلاح‌شده",
      }[vd];
      gotoVD();
      frame.contentWindow.setVDMode?.(vd);
    }),
);
document.getElementById("jumpvd").onclick = gotoVD;
window.addEventListener("resize", size);
if (innerWidth < 650) {
  dev = "mobile";
}
load();
