(() => {
  const shop = parent.Shop;
  const logoMark = '<span class="n-logo-mark" aria-hidden="true"></span>';
  const header = document.createElement("header");
  header.className = "n-header";
  header.innerHTML =
    '<div class="n-top"><a class="n-brand" href="/" aria-label="نامیرا، صفحه اصلی">' + logoMark + '<span class="n-brand-type">نامیرا<small lang="en" dir="ltr">NAMIRA</small></span></a><button class="n-menu" aria-expanded="false" aria-controls="store-nav">منو</button><form class="n-search" role="search"><input name="q" aria-label="جست‌وجوی محصول" placeholder="جست‌وجوی گل و هدیه"><button type="submit" class="n-search-submit" aria-label="جست‌وجو" disabled><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button></form><a href="/account/" class="n-account" aria-label="حساب کاربری"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle cx="16" cy="10" r="5"/><path d="M6 27c0-6 4-9 10-9s10 3 10 9"/></svg></a><a href="/cart/" class="n-cart" aria-label="سبد خرید"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M4 6h3l3 15h14l4-11H9M12 26a1.5 1.5 0 1 0 0 .1M23 26a1.5 1.5 0 1 0 0 .1"/></svg><span class="n-cart-count" aria-live="polite"></span></a></div><nav class="n-nav" id="store-nav" aria-label="فروشگاه"><a href="/flowers/">گل‌ها</a><a href="/preserved-flowers/">گل نامیرا</a><a href="/occasions/">مناسبت‌ها</a><a href="/gifts/">هدایا</a><a href="/collections/luxury/">کالکشن لوکس</a><a href="/international/">سفارش از خارج</a></nav>';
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

  const hero = document.querySelector("main .hero");
  const campaign = parent.Shop.campaign;
  if (hero && hero.querySelector(".herotext") && campaign) {
    const copy = hero.querySelector(".herotext");
    const title = document.createElement("h1");
    const description = document.createElement("p");
    const action = document.createElement("a");
    const image = document.createElement("img");
    title.textContent = campaign.title;
    description.textContent = campaign.description;
    action.textContent = campaign.action;
    action.href = campaign.href;
    action.className = "btn primary";
    image.src = campaign.image;
    image.alt = campaign.alt;
    image.className = "campaign-photo";
    copy.replaceChildren(title, description, action);
    hero.querySelector(".placeholder").replaceWith(image);
    hero.classList.add("campaign-hero");
  }
  // Keep the Persian section title on the right and its English editorial label on the left.
  document.querySelectorAll("main .heading").forEach((heading) => {
    const title = heading.querySelector("h2");
    if (!title) return;
    const value = title.textContent.trim();
    const isProducts = /محصولات/.test(value);
    const isOccasions = /مناسبت/.test(value);
    if (!isProducts && !isOccasions) return;
    if (isProducts) {
      heading.querySelector('a[href="/products/"]')?.remove();
    }
    if (heading.querySelector(".n-heading-en")) return;
    const english = document.createElement("span");
    english.className = "n-heading-en";
    english.lang = "en";
    english.dir = "ltr";
    english.textContent = isProducts ? "THE COLLECTIONS" : "OCCASIONS";
    title.after(english);
    heading.classList.add("n-editorial-heading");
  });
  const editorialHeadingStyle = document.createElement("style");
  editorialHeadingStyle.textContent = ".n-editorial-heading{justify-content:flex-start!important;gap:14px!important}.n-editorial-heading .n-heading-en{display:inline-block!important;margin-inline-start:auto!important;font:10px/1.5 Georgia,serif!important;letter-spacing:2px!important;color:var(--muted)!important;white-space:nowrap!important}";
  document.head.append(editorialHeadingStyle);

  const footer = document.createElement("footer");
  footer.className = "n-footer";
  footer.innerHTML = `
    <div class="n-footer-main">
      <section class="n-footer-brand" aria-labelledby="footer-brand-title">
        <a class="n-footer-wordmark" href="/" aria-label="نامیرا، صفحه اصلی">
          ${logoMark}<span class="n-brand-type"><span id="footer-brand-title">نامیرا</span>
          <small lang="en" dir="ltr">NAMIRA</small></span>
        </a>
        <p>گل‌های ماندگار، دسته‌گل‌های طبیعی و هدیه‌هایی برای لحظه‌های خاص.</p>
        <a class="n-footer-cta" href="/collections/luxury/">دیدن کالکشن نامیرا <span aria-hidden="true">←</span></a>
      </section>
      <nav class="n-footer-group" aria-label="دسته‌بندی محصولات">
        <h2>فروشگاه</h2>
        <a href="/flowers/">گل‌ها</a>
        <a href="/preserved-flowers/">گل نامیرا</a>
        <a href="/gifts/">کیک و شکلات</a>
        <a href="/occasions/">خرید بر اساس مناسبت</a>
      </nav>
      <nav class="n-footer-group" aria-label="راهنمای خرید">
        <h2>راهنمای خرید</h2>
        <a href="/delivery/">ارسال و تحویل</a>
        <a href="/international/">سفارش از خارج کشور</a>
        <a href="/track-order/">پیگیری سفارش آزمایشی</a>
        <a href="/payment-information/">اطلاعات پرداخت</a>
      </nav>
      <nav class="n-footer-group" aria-label="اطلاعات نامیرا">
        <h2>همراه شما</h2>
        <a href="/about/">درباره نامیرا</a>
        <a href="/contact/">تماس با ما</a>
        <a href="/faq/">پرسش‌های متداول</a>
        <a href="/privacy/">حریم خصوصی</a>
        <a href="/terms/">شرایط استفاده</a>
      </nav>
    </div>
    <div class="n-footer-bottom">
      <span>© نامیرا · تمامی حقوق محفوظ است.</span>
      <span class="n-footer-note">این وب‌سایت نسخهٔ نمایشی طراحی است.</span>
      <a href="#top" class="n-footer-top">بازگشت به بالا <span aria-hidden="true">↑</span></a>
    </div>`;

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
  const menuButton = header.querySelector(".n-menu");
  menuButton.setAttribute("aria-haspopup", "dialog");
  menuButton.setAttribute("aria-label", "باز کردن منو");
  const menu = document.createElement("dialog");
  menu.className = "n-mobile-drawer";
  menu.id = "mobile-menu";
  menu.setAttribute("aria-label", "منوی فروشگاه");
  menu.innerHTML = `
    <div class="n-drawer-header">
      <span class="n-drawer-brand">${logoMark}<span class="n-brand-type">نامیرا <small lang="en">NAMIRA</small></span></span>
      <button type="button" class="n-drawer-close" aria-label="بستن منو">×</button>
    </div>
    <nav aria-label="منوی موبایل">
      <a href="/flowers/">گل‌ها</a>
      <a href="/preserved-flowers/">گل نامیرا</a>
      <a href="/occasions/">مناسبت‌ها</a>
      <a href="/gifts/">هدایا</a>
      <a href="/collections/luxury/">کالکشن لوکس</a>
      <a href="/international/">سفارش از خارج کشور</a>
      <a href="/account/">حساب کاربری</a>
    </nav>`;
  document.body.append(menu);
  menuButton.setAttribute("aria-controls", menu.id);
  menuButton.onclick = () => {
    menu.showModal();
    menuButton.setAttribute("aria-expanded", "true");
    menu.querySelector(".n-drawer-close").focus();
  };
  menu.querySelector(".n-drawer-close").onclick = () => menu.close();
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      menu.close();
    }
  });
  menu.addEventListener("close", () => {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.focus();
  });
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) menu.close();
  });
  const mobileViewport = matchMedia("(max-width: 767px)");
  mobileViewport.addEventListener("change", (event) => {
    if (!event.matches && menu.open) menu.close();
  });
  const searchForm = header.querySelector(".n-search");
  const searchInput = searchForm.querySelector("input");
  const searchButton = searchForm.querySelector(".n-search-submit");
  searchInput.addEventListener("input", () => {
    searchButton.disabled = !searchInput.value.trim();
  });
  searchForm.onsubmit = (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) parent.openRoute("/search/?q=" + encodeURIComponent(query));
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
    document.querySelectorAll("[data-catalog-image]").forEach((img) => {
      img.src = shop.image(img.dataset.catalogImage);
    });
  };
})();
