(() => {
  const S = parent.Shop,
    state = S.state,
    money = S.money;
  const root = document.getElementById("shop");
  const route = new URL(parent.storeRoute, "https://demo.invalid");
  const path = route.pathname;
  const escape = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const link = (url, label) => '<a href="' + url + '">' + label + "</a>";
  function summary(useUsd = false) {
    const subtotal = useUsd ? S.subtotalUsd() : S.subtotal();
    const shipping = useUsd ? S.shippingUsd() : S.shipping();
    const format = useUsd ? S.usd : money;
    return (
      '<div class="n-panel n-summary"><h2>خلاصه سفارش</h2><p><span>کالاها</span><b>' +
      (subtotal === null ? "اعلام نشده" : format(subtotal)) +
      "</b></p><p><span>ارسال آزمایشی</span><b>" +
      (shipping === null ? "پس از انتخاب مقصد" : format(shipping)) +
      "</b></p><p><span>مبلغ کل</span><b>" +
      (subtotal === null || shipping === null ? "اعلام نشده" : format(subtotal + shipping)) +
      "</b></p><small>هزینه ارسال با انتخاب مقصد به‌روز می‌شود.</small></div>"
    );
  }
  function empty() {
    root.innerHTML =
      "<h1>سبد خرید خالی است</h1>" + link("/flowers/", "مشاهده محصولات");
  }
  function cart() {
    if (!state.cart.length) {
      empty();
      return;
    }
    const subtotalUsd = S.subtotalUsd();
    if (subtotalUsd === null && state.checkout.currency === "USD") state.checkout.currency = "IRR";
    const useUsd = state.checkout.currency === "USD";
    const itemMoney = (item) => useUsd ? S.usdPrice(item.id,item.variant) : item.price;
    const format = useUsd ? S.usd : money;
    root.innerHTML =
      '<div class="cart-heading"><h1>سبد خرید</h1><div class="cart-currency" role="group" aria-label="ارز سفارش"><span>ارز سفارش</span>' +
      '<button data-currency="IRR" aria-pressed="' + !useUsd + '">تومان</button>' +
      '<button data-currency="USD" aria-pressed="' + useUsd + '" ' + (subtotalUsd === null ? 'disabled' : '') + '>دلار $</button></div></div><div class="cart-content"><div>' +
      state.cart
        .map((x, i) => {
          const p = S.product(x.id);
          return (
            '<article class="n-line"><img src="' +
            S.image(p.image) +
            '" alt="' +
            p.name +
            '"><div><h2>' +
            link("/product/" + p.slug + "/", p.name) +
            "</h2><p>" +
            format(itemMoney(x)) +
            "</p>" +
            '</div><div class="cart-choices">' +
            (x.id === "rose" ? '<div class="variant-badges"><span>' + (x.variant?.startsWith("white") ? "سفید" : "قرمز") + '</span><span>' + (x.variant?.endsWith("large") ? "بزرگ" : "کوچک") + '</span></div>' : '') +
            '<div class="cart-quantity" role="group" aria-label="تعداد ' + escape(p.name) + '">' +
            '<button type="button" data-qty-step="-1" data-index="' + i + '" aria-label="کاهش تعداد" ' + (x.qty <= 1 ? 'disabled' : '') + '>−</button>' +
            '<output aria-live="polite">' + Number(x.qty).toLocaleString("fa-IR") + '</output>' +
            '<button type="button" data-qty-step="1" data-index="' + i + '" aria-label="افزایش تعداد" ' + (x.qty >= 20 ? 'disabled' : '') + '>+</button></div></div>' +
            '<button data-remove="' +
            i +
            '" aria-label="حذف محصول" class="cart-remove">×</button><b>' +
            format(itemMoney(x) * x.qty) +
            "</b></article>"
          );
        })
        .join("") +
      '<h2>همراه هدیه</h2><div class="n-tools">' +
      S.catalog
        .filter((x) => ["cake", "choc"].includes(x.id))
        .map(
          (x) =>
            '<button data-addon="' +
            x.id +
            '">افزودن ' +
            x.name +
            " · " +
            money(x.price) +
            "</button>",
        )
        .join("") +
      '</div></div><a class="cart-continue primary" href="/checkout/">ادامه ثبت سفارش <span aria-hidden="true">←</span></a></div>';
    root.querySelectorAll('[data-currency]').forEach(button => {
      button.onclick = () => { state.checkout.currency = button.dataset.currency; S.save(); cart(); };
    });
    root.querySelectorAll("[data-qty-step]").forEach(button => {
      button.onclick = () => {
        const item = state.cart[Number(button.dataset.index)];
        item.qty = Math.max(1, Math.min(20, Number(item.qty) + Number(button.dataset.qtyStep)));
        S.save();
        cart();
      };
    });
    root.querySelectorAll("[data-remove]").forEach(
      (el) =>
        (el.onclick = () => {
          state.cart.splice(Number(el.dataset.remove), 1);
          S.save();
          cart();
        }),
    );
    root.querySelectorAll("[data-addon]").forEach(
      (el) =>
        (el.onclick = () => {
          const p = S.product(el.dataset.addon);
          S.add([{ id: p.id, variant: "standard", price: p.price, qty: 1 }]);
          cart();
        }),
    );

  }
  let step = Math.min(3, Math.max(1, Number(state.checkout.step) || 1));
  function field(name, label, value = "", type = "text", required = true) {
    return (
      "<label>" +
      label +
      '<input name="' +
      name +
      '" type="' +
      type +
      '" ' +
      (required ? "required" : "") +
      ' value="' +
      escape(state.checkout[name] ?? value) +
      '"></label>'
    );
  }
  function checkout() {
    state.checkout.step = step;
    S.save();
    if (!state.cart.length) {
      empty();
      return;
    }
    const c = state.checkout;
    const subtotalUsd = S.subtotalUsd();
    const shippingUsd = S.shippingUsd();
    const usdAvailable = subtotalUsd !== null && shippingUsd !== null;
    if (step === 3 && c.currency === "USD" && !usdAvailable) {
      c.currency = "IRR";
      S.save();
    }
    const usesUsd = () => c.currency === "USD";
    let body = "";
    if (step === 1) {
      const dates = Array.from({ length: 7 }, (_, i) => {
        let d = new Date();
        d.setDate(d.getDate() + i + 1);
        const value = d.toISOString().slice(0, 10);
        return (
          '<option value="' +
          value +
          '" ' +
          (c.date === value ? "selected" : "") +
          ">" +
          new Intl.DateTimeFormat("fa-IR", {
            month: "long",
            day: "numeric",
            weekday: "long",
          }).format(d) +
          "</option>"
        );
      }).join("");
      body =
        '<h2>مقصد و زمان تحویل</h2><label>شهر<select name="city" required><option value="">انتخاب شهر</option>' +
        ["تهران", "اصفهان", "شیراز", "مشهد"]
          .map(
            (x) =>
              "<option " +
              (c.city === x ? "selected" : "") +
              ">" +
              x +
              "</option>",
          )
          .join("") +
        "</select></label>" +
        field("address", "آدرس آزمایشی", "خیابان نمونه، پلاک ۱۲") +
        '<label>روز تحویل<select name="date" required>' +
        dates +
        '</select></label><label>بازه زمانی<select name="slot" required>' +
        ["۹ تا ۱۲", "۱۲ تا ۱۵", "۱۵ تا ۱۸"]
          .map(
            (x) =>
              "<option " +
              (c.slot === x ? "selected" : "") +
              ">" +
              x +
              "</option>",
          )
          .join("") +
        "</select></label><p>همه اقلام به یک مقصد و در یک بازه مشترک تحویل داده می‌شوند.</p>";
    } else if (step === 2) {
      body =
        "<h2>خریدار و گیرنده</h2>" +
        field("buyer", "نام خریدار", "خریدار نمونه") +
        field("email", "ایمیل آزمایشی", "buyer@example.com", "email") +
        field("recipient", "نام گیرنده", "گیرنده نمونه") +
        field("phone", "تلفن آزمایشی", "09120000000", "tel") +
        '<label>پیام هدیه<textarea name="message" maxlength="400">' +
        escape(c.message) +
        "</textarea></label>";
    } else {
      const formatReviewPrice = (amount) =>
        amount == null ? "اعلام نشده" : (usesUsd() ? S.usd(amount) : money(amount));
      const items = state.cart.map((item) => {
        const product = S.product(item.id);
        const unit = usesUsd() ? S.usdPrice(item.id, item.variant) : item.price;
        const variant = item.id === "rose"
          ? (item.variant?.startsWith("white") ? "سفید" : "قرمز") + " · " +
            (item.variant?.endsWith("large") ? "بزرگ" : "کوچک")
          : "";
        const image = item.id === "rose" && item.variant?.startsWith("white")
          ? "assets/gallery/rose-white-full.webp"
          : "assets/gallery/" + encodeURIComponent(item.id) + "-full.webp";
        return '<article class="review-item"><img src="' + image + '" alt="">' +
          '<div class="review-item-info"><h4>' + escape(product.name) + '</h4>' +
          (variant ? '<p>' + escape(variant) + '</p>' : '') +
          '<p>تعداد ' + Number(item.qty).toLocaleString("fa-IR") + '</p></div>' +
          '<strong data-checkout-amount>' + formatReviewPrice(unit == null ? null : unit * item.qty) +
          '</strong></article>';
      }).join("");
      const subtotal = usesUsd() ? subtotalUsd : S.subtotal();
      const shipping = usesUsd() ? shippingUsd : S.shipping();
      body = '<div class="checkout-review">' +
        '<div class="review-intro"><span lang="en" dir="ltr">THE FINAL DETAILS</span>' +
        '<h2>مرور سفارش</h2><p>جزئیات هدیه و تحویل را پیش از پرداخت بررسی کنید.</p></div>' +
        '<div class="review-grid"><div class="review-main">' +
        '<section class="review-section"><div class="review-heading"><h3>محصولات سفارش</h3>' +
        '<a href="/cart/">ویرایش سبد</a></div><div class="review-items">' + items + '</div></section>' +
        '<section class="review-section"><div class="review-heading"><h3>تحویل هدیه</h3>' +
        '<button type="button" data-edit="1">ویرایش</button></div>' +
        '<dl class="review-data"><div><dt>مقصد</dt><dd>' + escape(c.city) + '، ' + escape(c.address) +
        '</dd></div><div><dt>زمان تحویل</dt><dd>' + escape(c.date) + ' · ' + escape(c.slot) +
        '</dd></div><div><dt>گیرنده</dt><dd>' + escape(c.recipient) + ' · ' + escape(c.phone) +
        '</dd></div></dl></section>' +
        '<section class="review-section"><div class="review-heading"><h3>اطلاعات سفارش‌دهنده</h3>' +
        '<button type="button" data-edit="2">ویرایش</button></div>' +
        '<dl class="review-data"><div><dt>خریدار</dt><dd>' + escape(c.buyer) + '</dd></div>' +
        '<div><dt>ایمیل</dt><dd dir="auto">' + escape(c.email) + '</dd></div>' +
        '<div><dt>پیام هدیه</dt><dd>' + escape(c.message || "—") + '</dd></div></dl></section></div>' +
        '<aside class="review-total"><h3>خلاصه پرداخت</h3><div class="review-total-line"><span>مبلغ محصولات</span><strong>' +
        formatReviewPrice(subtotal) + '</strong></div><div class="review-total-line"><span>هزینه ارسال آزمایشی</span><strong>' +
        formatReviewPrice(shipping) + '</strong></div><div class="review-total-line review-grand-total"><span>مبلغ قابل پرداخت</span><strong>' +
        formatReviewPrice(subtotal == null || shipping == null ? null : subtotal + shipping) +
        '</strong></div><p>ارز سفارش · ' + (usesUsd() ? 'دلار' : 'تومان') +
        ' <a href="/cart/">تغییر</a></p><p class="review-note">پرداخت در این نسخه آزمایشی است.</p></aside></div></div>';
    }
    root.innerHTML =
      '<h1>تکمیل سفارش</h1><div class="n-step">' +
      ["۱. تحویل", "۲. اطلاعات", "۳. مرور و پرداخت"]
        .map(
          (x, i) =>
            "<span " +
            (step === i + 1 ? 'aria-current="step"' : "") +
            ">" +
            x +
            "</span>",
        )
        .join("") +
      '</div><div class="n-layout"><form class="n-form' + (step === 3 ? ' review-form' : '') + '" id="checkout-form">' +
      body +
      '<div class="n-tools checkout-actions">' +
      (step > 1
        ? '<button type="button" id="previous">مرحله قبل</button>'
        : "") +
      '<button class="primary">' +
      (step === 3 ? "پرداخت آزمایشی" : "ادامه") +
      "</button></div></form></div>";
    const form = root.querySelector("form");
    const updateAmounts = () => {
      Object.assign(c, Object.fromEntries(new FormData(form)));
      S.save();

      form.querySelectorAll("[data-checkout-amount]").forEach((amount, i) => {
        const item = state.cart[i];
        amount.textContent = usesUsd()
          ? S.usd(S.usdPrice(item.id, item.variant) * item.qty)
          : money(item.price * item.qty);
      });
    };
    form.addEventListener("input", updateAmounts);
    form.addEventListener("change", updateAmounts);
    root.querySelector("#previous")?.addEventListener("click", () => {
      step--;
      checkout();
    });
    root.querySelectorAll("[data-edit]").forEach(
      (x) =>
        (x.onclick = () => {
          step = Number(x.dataset.edit);
          checkout();
        }),
    );
    form.onsubmit = (e) => {
      e.preventDefault();
      Object.assign(c, Object.fromEntries(new FormData(form)));
      S.save();
      if (step < 3) {
        step++;
        checkout();
        window.scrollTo(0, 0);
        return;
      }
      const button = form.querySelector("button.primary");
      button.disabled = true;
      button.textContent = "در حال ثبت آزمایشی…";
      const order = {
        id: "NM-" + Date.now().toString(36).toUpperCase(),
        items: structuredClone(state.cart),
        details: { ...c },
        total: S.subtotal() + S.shipping(),
        totalUsd: usesUsd() ? subtotalUsd + shippingUsd : null,
        created: new Date().toISOString(),
      };
      state.orders.push(order);
      state.cart = [];
      state.checkout = {};
      S.save();
      parent.openRoute("/order-result/?id=" + order.id);
    };
  }
  function collectionLanding() {
    const occasions = path === "/occasions/";
    const entries = occasions ? [
      ["/occasions/birthday/", "تولد", "BIRTHDAY", "birthday"],
      ["/occasions/love/", "عاشقانه و سالگرد", "LOVE & ANNIVERSARY", "love"],
      ["/occasions/funeral/", "مراسم ختم", "IN REMEMBRANCE", "sympathy"],
      ["/occasions/mothers-day/", "روز مادر", "MOTHER’S DAY", "mother"]
    ] : [
      ["/flowers/bouquets/", "دسته‌گل", "BOUQUETS", "bouquet"],
      ["/flowers/flower-boxes/", "باکس گل", "FLOWER BOXES", "box"],
      ["/preserved-flowers/", "گل نامیرا", "PRESERVED FLOWERS", "preserved"],
      ["/flowers/vases/", "گل و گلدان", "FLOWERS & VASES", "vase"],
      ["/gifts/cakes/", "کیک", "CAKES", "cakes"],
      ["/gifts/chocolates/", "شکلات", "CHOCOLATES", "chocolates"],
      ["/collections/luxury/", "گل لوکس", "SIGNATURE COLLECTION", "vase"]
    ];
    const imagePath = (image) => ["cakes", "chocolates"].includes(image)
      ? "assets/campaigns/" + image + ".webp"
      : "assets/campaigns/editorial-" + image + ".webp";
    root.classList.add("collection-landing");
    root.innerHTML = '<header class="collection-landing-heading"><div><a href="/">خانه</a><h1>' +
      (occasions ? "مناسبت‌ها" : "محصولات") + '</h1></div><span lang="en" dir="ltr">' +
      (occasions ? "MOMENTS TO CELEBRATE" : "THE COLLECTIONS") + '</span></header>' +
      '<div class="collection-landing-grid">' + entries.map(([url, name, english, image], index) =>
        '<a class="collection-landing-tile" href="' + url + '" aria-label="مشاهده ' + name + '">' +
        '<img src="' + imagePath(image) + '" alt="" ' + (index < 2 ? 'fetchpriority="high"' : 'loading="lazy"') +
        ' decoding="async"><span class="collection-tile-en" lang="en" dir="ltr">' + english +
        '</span><strong>' + name + '</strong></a>').join("") + '</div>' +
        (occasions ? "" : '<p class="collection-all"><a href="/products/">مشاهده همه محصولات ←</a></p>');
  }
  function listing() {
    const routes = {
      "/products/": { title: "همه محصولات" },
      "/flowers/": { title: "گل‌ها", allowed: ["fresh", "preserved", "vase"] },
      "/flowers/bouquets/": { title: "دسته گل", allowed: ["fresh"] },
      "/flowers/flower-boxes/": { title: "باکس گل", allowed: ["preserved"] },
      "/flowers/vases/": { title: "گل و گلدان", allowed: ["vase"] },
      "/preserved-flowers/": { title: "گل نامیرا", allowed: ["preserved"] },
      "/gifts/": { title: "هدایا", allowed: ["cake", "choc"] },
      "/gifts/cakes/": { title: "کیک", allowed: ["cake"] },
      "/gifts/chocolates/": { title: "شکلات", allowed: ["choc"] },
      "/collections/luxury/": { title: "کالکشن لوکس", allowed: ["preserved", "vase"] },
      "/occasions/birthday/": { title: "هدیه تولد", occasion: "birthday" },
      "/occasions/love/": { title: "هدیه عاشقانه و سالگرد", occasion: "love" },
      "/occasions/funeral/": { title: "گل مراسم ختم", allowed: ["fresh","vase"] },
      "/occasions/mothers-day/": { title: "هدیه روز مادر", allowed: ["fresh","preserved","choc"] },
      "/occasions/": { title: "مناسبت‌ها" },
      "/search/": { title: "نتایج جست‌وجو" },
    };
    const routeInfo = routes[path] || { title: "گل و هدیه" };
    const query = route.searchParams.get("q") || "";
    const categories = [
      ["preserved", "گل نامیرا"],
      ["fresh", "گل طبیعی"],
      ["vase", "گل و گلدان"],
      ["cake", "کیک"],
      ["choc", "شکلات"],
    ];
    root.classList.add("n-listing");
    root.innerHTML = `
          <div class="plp-toolbar">
            <button type="button" class="plp-open" aria-haspopup="dialog" aria-controls="filter-dialog">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg> فیلترها <span class="plp-filter-count" hidden></span>
            </button>
            <p id="results-count" aria-live="polite"></p>
            <label class="plp-sort">مرتب‌سازی
              <select id="sort" aria-label="مرتب‌سازی محصولات"><option value="">پیشنهاد نامیرا</option><option value="low">ارزان‌ترین</option><option value="high">گران‌ترین</option></select>
            </label>
          </div>
      <div class="plp-heading">
        <p class="plp-breadcrumb"><a href="/">خانه</a><span aria-hidden="true"> / </span>${escape(routeInfo.title)}</p>
        <h1>${escape(routeInfo.title)}</h1>
      </div>
      ${path === '/occasions/' ? '<nav class="occasion-nav" aria-label="انتخاب مناسبت">' + Object.entries(routes).filter(([url]) => url.startsWith('/occasions/') && url !== path).map(([url,item]) => link(url,item.title)).join('') + '</nav>' : ''}
      <div class="plp-layout">
        <aside class="plp-sidebar" aria-label="فیلتر محصولات">
          <form id="filters" class="plp-filters">
            <div class="plp-filter-header"><h2>فیلترها</h2><button type="button" class="plp-close" aria-label="بستن فیلترها">×</button></div>
            <label>جست‌وجو در محصولات<input name="q" type="search" placeholder="نام محصول" value="${escape(query)}"></label>
            <label>نوع محصول<select name="category"><option value="">همه محصولات</option>${categories.map(([value,label]) => '<option value="' + value + '">' + label + '</option>').join("")}</select></label>
            <label>حداکثر قیمت <span class="plp-unit">تومان</span><input name="max" type="number" min="0" step="any" inputmode="numeric" placeholder="بدون محدودیت"></label>
            <div class="plp-filter-actions"><button type="submit" class="primary">نمایش محصولات</button><button type="reset">پاک کردن فیلترها</button></div>
          </form>
        </aside>
        <section class="plp-results" aria-label="محصولات">
          <div id="active-filters" class="plp-active" aria-label="فیلترهای فعال"></div>
          <div class="n-grid" id="products"></div>
          <div class="n-pager" id="pager"></div>
        </section>
      </div>
      <dialog id="filter-dialog" class="plp-dialog" aria-label="فیلتر محصولات"></dialog>`;
    const form = root.querySelector("#filters");
    const sidebar = root.querySelector(".plp-sidebar");
    const dialog = root.querySelector("#filter-dialog");
    const openButton = root.querySelector(".plp-open");
    const sort = root.querySelector("#sort");
    const categoryNames = Object.fromEntries(categories);
    let applied = { q: query, category: "", max: "" };
    let page = 1;

    function readFilters() {
      return {
        q: form.elements.q.value.trim(),
        category: form.elements.category.value,
        max: form.elements.max.value,
      };
    }
    function restoreFilters() {
      Object.entries(applied).forEach(([key, value]) => {
        form.elements[key].value = value;
      });
    }
    dialog.append(form);
    sidebar.remove();
    openButton.onclick = () => {
      restoreFilters();
      dialog.showModal();
      dialog.querySelector(".plp-close").focus();
    };
    dialog.querySelector(".plp-close")?.addEventListener("click", () => dialog.close());
    form.querySelector(".plp-close").onclick = () => dialog.close();
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        dialog.close();
      }
    });
    dialog.addEventListener("close", () => {
      restoreFilters();
      openButton.focus();
    });

    function render() {
      let products = S.catalog.filter((product) =>
        (!routeInfo.occasion || routeInfo.occasion === product.occasion) &&
        (!routeInfo.allowed || routeInfo.allowed.includes(product.category)) &&
        (!applied.q || product.name.includes(applied.q)) &&
        (!applied.max || product.price <= Number(applied.max)) &&
        (!applied.category || product.category === applied.category)
      );
      if (sort.value) {
        products.sort((a, b) => sort.value === "low" ? a.price - b.price : b.price - a.price);
      }
      root.querySelector("#results-count").textContent = products.length.toLocaleString("fa-IR") + " محصول";
      const active = [
        applied.q && ["q", "جست‌وجو: " + applied.q],
        applied.category && ["category", categoryNames[applied.category]],
        applied.max && ["max", "تا " + money(Number(applied.max))],
      ].filter(Boolean);
      const count = root.querySelector(".plp-filter-count");
      count.hidden = !active.length;
      count.textContent = active.length.toLocaleString("fa-IR");
      root.querySelector("#active-filters").innerHTML = active.map(([key, label]) =>
        '<button type="button" data-clear-filter="' + key + '" aria-label="حذف فیلتر ' + escape(label) + '">' +
        escape(label) + ' <span aria-hidden="true">×</span></button>'
      ).join("");
      root.querySelectorAll("[data-clear-filter]").forEach((button) => {
        button.onclick = () => {
          applied[button.dataset.clearFilter] = "";
          restoreFilters();
          page = 1;
          render();
        };
      });
      const total = Math.ceil(products.length / 12);
      page = Math.max(1, Math.min(page, total));
      root.querySelector("#products").innerHTML = products.length
        ? products.slice((page - 1) * 12, page * 12).map((product) => S.productCard(product)).join("")
        : '<div class="plp-empty"><h2>محصولی پیدا نشد</h2><p>فیلترها یا عبارت جست‌وجو را تغییر دهید.</p><button type="button" id="clear-empty">پاک کردن فیلترها</button></div>';
      root.querySelector("#clear-empty")?.addEventListener("click", () => {
        applied = { q: "", category: "", max: "" };
        restoreFilters();
        page = 1;
        render();
      });
      root.querySelector("#pager").innerHTML = total > 1
        ? Array.from({ length: total }, (_, i) => '<button type="button" data-page="' + (i + 1) +
          '" aria-label="صفحه ' + (i + 1).toLocaleString("fa-IR") + '" aria-pressed="' +
          (page === i + 1) + '">' + (i + 1).toLocaleString("fa-IR") + "</button>").join("")
        : "";
      root.querySelectorAll("[data-page]").forEach((button) => {
        button.onclick = () => { page = Number(button.dataset.page); render(); };
      });
    }
    form.onsubmit = (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      applied = readFilters();
      page = 1;
      if (dialog.open) dialog.close();
      render();
    };
    form.onreset = (event) => {
      event.preventDefault();
      applied = { q: "", category: "", max: "" };
      restoreFilters();
      page = 1;
      render();
    };
    sort.onchange = () => { page = 1; render(); };
    render();
  }
  function account() {
    const orders = [...state.orders].reverse();
    root.innerHTML = '<div class="account-page"><header class="account-heading"><p lang="en" dir="ltr">MY NAMIRA</p><h1>حساب کاربری</h1><p>سفارش‌ها و اطلاعات شما در یک نگاه</p></header>' +
      '<div class="account-grid"><section class="account-card"><h2>سفارش‌های من</h2>' +
      (orders.length ? orders.map(order => '<article class="account-order"><div><strong dir="ltr">' + escape(order.id) + '</strong><p>' + escape(new Date(order.created).toLocaleDateString("fa-IR")) + '</p></div><div><span>ثبت آزمایشی</span><p>' + (order.totalUsd == null ? money(order.total) : S.usd(order.totalUsd)) + '</p></div></article>').join("") : '<p>هنوز سفارشی ثبت نکرده‌اید.</p><a href="/flowers/">دیدن محصولات ←</a>') +
      '</section><aside class="account-card"><h2>اطلاعات حساب</h2><p>ورود و ثبت‌نام در این نسخه نمایشی فعال نیست. سفارش‌های آزمایشی در همین مرورگر نمایش داده می‌شوند.</p><a href="/track-order/">پیگیری سفارش ←</a></aside></div></div>';
  }
  function tracking() {
    root.innerHTML =
      '<h1>پیگیری سفارش آزمایشی</h1><p>سفارش‌های ثبت‌شده در همین مرورگر قابل پیگیری‌اند.</p><form class="n-form"><label>کد سفارش<input name="id" required placeholder="NM-…"></label><button>پیگیری</button></form><div id="tracking" aria-live="polite"></div>';
    root.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      const id = new FormData(e.target).get("id").trim();
      const order = state.orders.find((o) => o.id === id);
      root.querySelector("#tracking").textContent = order
        ? "سفارش " +
          order.id +
          " · پرداخت آزمایشی موفق · در انتظار آماده‌سازی آزمایشی"
        : "کد سفارش در این مرورگر پیدا نشد.";
    };
  }
  function result() {
    const order = state.orders.find(
      (o) => o.id === route.searchParams.get("id"),
    );
    root.innerHTML = order
      ? '<h1>سفارش آزمایشی ثبت شد</h1><p>کد پیگیری <b dir="ltr">' +
        order.id +
        "</b></p><p>مبلغ " +
        (order.totalUsd == null ? money(order.total) : S.usd(order.totalUsd)) +
        "</p><p>این سفارش فقط در مرورگر شما ذخیره شده است.</p>" +
        link("/track-order/", "پیگیری آزمایشی")
      : "<h1>سفارش پیدا نشد</h1>" + link("/track-order/", "پیگیری سفارش");
  }
  const info = {
    "/account/": [
      "حساب کاربری",
      "این بخش در نسخه نمایشی برای مشاهده طراحی در نظر گرفته شده است. ورود و ثبت‌نام فعال نیست.",
    ],
    "/delivery/": [
      "راهنمای ارسال",
      "در این دمو، مقصد و بازه مشترک تحویل در مرحله اول انتخاب می‌شوند. هزینه نمایشی تهران ۱۵۰ هزار و سایر شهرهای نمونه ۳۰۰ هزار تومان است.",
    ],
    "/international/": [
      "سفارش از خارج کشور",
      "محصول را انتخاب کنید، آدرس گیرنده در ایران را وارد کنید و در سبد خرید ارز تومان یا دلار را برگزینید. مبالغ دلاری کالا و ارسال در این دمو از پیش تعیین شده‌اند و پرداخت آزمایشی است.",
    ],
    "/about/": [
      "درباره نامیرا",
      "نامیرا، بوتیک گل و هدیه؛ گل طبیعی، گل ماندگار و هدیه‌های همراه برای مناسبت‌های شما.",
    ],
    "/faq/": [
      "پرسش‌های متداول",
      "آیا سفارش واقعی ثبت می‌شود؟ در این نسخه تمام سفارش‌ها آزمایشی و محلی هستند. آیا می‌توان کیک و شکلات را مستقل خرید؟ بله، هر کدام محصول مستقل است.",
    ],
    "/privacy/": [
      "حریم خصوصی دمو",
      "سبد، پیش‌نویس سفارش و بازخورد در مرورگر این دستگاه ذخیره می‌شوند. فقط اطلاعات نمونه وارد کنید.",
    ],
    "/terms/": [
      "شرایط استفاده از دمو",
      "تصاویر مفهومی و قیمت‌ها آزمایشی‌اند. شرایط نهایی فروش، ارسال و استرداد پیش از عرضه فروشگاه تکمیل می‌شوند.",
    ],
    "/returns/": [
      "لغو و استرداد",
      "در این نسخه وجهی دریافت نمی‌شود. شرایط نهایی استرداد پس از تأیید فروشگاه درج خواهد شد.",
    ],
    "/payment-information/": [
      "پرداخت آزمایشی",
      "ارز در سبد خرید انتخاب می‌شود و نتیجه پرداخت پس از مرحله مرور نمایش داده می‌شود.",
    ],
    "/contact/": [
      "تماس با نامیرا",
      "اطلاعات تماس نهایی پس از تأیید برند تکمیل می‌شود.",
    ],
  };
  if (path === "/cart/") cart();
  else if (path === "/checkout/") checkout();
  else if (path === "/flowers/" || path === "/occasions/") collectionLanding();
  else if (path === "/account/") account();
  else if (path === "/track-order/") tracking();
  else if (path === "/order-result/") result();
  else if (info[path])
    root.innerHTML =
      "<h1>" +
      info[path][0] +
      "</h1><p>" +
      info[path][1] +
      "</p>" +
      link("/flowers/", "مشاهده محصولات");
  else listing();
  window.setTheme = (t) => {
    document.body.dataset.theme = t;
    document.querySelectorAll(".n-card img,.n-line img").forEach((el) => {
      const p = S.catalog.find((p) => p.name === el.alt);
      if (p) el.src = S.image(p.image);
    });
  };
})();
