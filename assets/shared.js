(() => {
  const shop = parent.Shop;
  const header = document.createElement("header");
  header.className = "n-header";
  header.innerHTML =
    '<div class="n-top"><a class="n-brand" href="/">نامیرا<small>NAMIRA</small></a><button class="n-menu" aria-expanded="false" aria-controls="store-nav">منو</button><form class="n-search" role="search"><input name="q" aria-label="جست‌وجوی محصول" placeholder="جست‌وجوی گل و هدیه"><button>جست‌وجو</button></form><a href="/cart/" class="n-cart" aria-label="سبد خرید"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M4 6h3l3 15h14l4-11H9M12 26a1.5 1.5 0 1 0 0 .1M23 26a1.5 1.5 0 1 0 0 .1"/></svg><span class="n-cart-count" aria-live="polite"></span></a></div><nav class="n-nav" id="store-nav" aria-label="فروشگاه"><a href="/flowers/">گل‌ها</a><a href="/preserved-flowers/">گل نامیرا</a><a href="/occasions/">مناسبت‌ها</a><a href="/gifts/">هدایا</a><a href="/collections/luxury/">کالکشن لوکس</a><a href="/international/">سفارش از خارج</a></nav>';
  const old = document.querySelector(".head,.sitehead");
  if (old) {
    old.hidden = true;
    old.before(header);
  } else document.body.prepend(header);
  document
    .querySelectorAll(".utility,.bottom")
    .forEach((x) => (x.hidden = true));
  const banner = document.createElement("div");
  banner.className = "n-demo";
  banner.textContent =
    "دموی طراحی · محصولات، قیمت‌ها و سفارش‌ها آزمایشی‌اند. از اطلاعات نمونه استفاده کنید.";
  header.before(banner);
  const footer = document.createElement("footer");
  footer.className = "n-footer";
  footer.innerHTML =
    "<span>نامیرا · گل و هدیه</span>" +
    [
      ["delivery", "ارسال"],
      ["international", "سفارش از خارج"],
      ["track-order", "پیگیری آزمایشی"],
      ["about", "درباره نامیرا"],
      ["faq", "پرسش‌های متداول"],
      ["terms", "شرایط"],
      ["privacy", "حریم خصوصی"],
    ]
      .map(([url, label]) => '<a href="/' + url + '/">' + label + "</a>")
      .join("");
  const oldFooter = document.querySelector("footer,.foot");
  if (oldFooter) oldFooter.replaceWith(footer);
  else document.body.append(footer);
  function count() {
    const total = shop.count();
    const badge = header.querySelector(".n-cart-count");
    badge.textContent = total.toLocaleString("fa-IR");
    badge.hidden = total === 0;
    header.querySelector(".n-cart").setAttribute(
      "aria-label",
      "سبد خرید، " + total.toLocaleString("fa-IR") + " کالا",
    );
  }
  count();
  parent.addEventListener("shopchange", count);
  addEventListener("unload", () =>
    parent.removeEventListener("shopchange", count),
  );
  header.querySelector(".n-menu").onclick = (e) => {
    const open = header.querySelector("nav").classList.toggle("open");
    e.currentTarget.setAttribute("aria-expanded", open);
  };
  header.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    parent.openRoute(
      "/search/?q=" + encodeURIComponent(new FormData(e.target).get("q")),
    );
  };
  // Capture before legacy wireframe handlers to route all navigation through the demo.
  document.addEventListener(
    "click",
    (e) => {
      const a = e.target.closest("a");
      const href = a?.getAttribute("href");
      if (href?.startsWith("/")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        parent.openRoute(href);
      }
    },
    true,
  );
  window.setStoreTheme = (t) => {
    document.body.dataset.theme = t;
    window.setTheme?.(t);
  };
})();
