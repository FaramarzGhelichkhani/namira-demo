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
  function empty() {
    root.innerHTML =
      '<div class="ux-page ux-empty"><h1>سبد خرید شما خالی است</h1><p class="ux-hint">برای شروع، گل یا هدیه مورد علاقه‌تان را انتخاب کنید.</p>' + link("/flowers/", "مشاهده محصولات ←") + '</div>';
  }
  function cart() {
    if (!state.cart.length) {
      empty();
      return;
    }
    const subtotalUsd = S.subtotalUsd();

    const useUsd = state.checkout.currency === "USD";
    const itemMoney = (item) => useUsd ? S.usdPrice(item.id,item.variant) : item.price;
    const format = useUsd ? S.usd : money;
    const unavailableUsd = useUsd && subtotalUsd === null;
    root.innerHTML =
      (unavailableUsd ? '<p class="ux-alert" role="alert">قیمت دلاری بعضی اقلام مشخص نیست. برای ادامه تومان را انتخاب کنید یا اقلام را اصلاح کنید.</p>' : '') +
      '<div class="cart-heading"><h1>سبد خرید</h1><div class="cart-currency" role="group" aria-label="ارز سفارش"><span>ارز سفارش</span>' +
      '<button data-currency="IRR" aria-pressed="' + !useUsd + '">تومان</button>' +
      '<button data-currency="USD" aria-pressed="' + useUsd + '" ' + (subtotalUsd === null ? 'disabled' : '') + '>دلار $</button></div></div><div class="cart-content"><div>' +
      state.cart
        .map((x, i) => {
          const p = S.product(x.id);
          return (
            '<article class="n-line"><img src="' +
            (x.id === 'rose' && x.variant?.startsWith('white') ? 'assets/gallery/rose-white-full.webp' : 'assets/gallery/' + encodeURIComponent(p.id) + '-full.webp') +
            '" alt="' +
            p.name +
            '"><div><h2>' +
            link("/product/" + p.slug + "/", p.name) +
            "</h2><p>" +
            (itemMoney(x) == null ? 'اعلام نشده' : format(itemMoney(x))) +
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
            (itemMoney(x) == null ? 'اعلام نشده' : format(itemMoney(x) * x.qty)) +
            "</b></article>"
          );
        })
        .join("") +
      '<div class="cart-demo"><label>سناریوی آزمایشی سبد<select id="cart-scenario"><option value="normal">وضعیت عادی</option><option value="price">تغییر قیمت</option><option value="stock">تغییر موجودی</option><option value="conflict">تعارض تحویل</option></select></label><div id="cart-scenario-message" aria-live="polite"></div></div>' +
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
      '</div></div><a class="cart-continue primary" href="/checkout/">ادامه ثبت سفارش <span aria-hidden="true">←</span></a><dialog id="addon-dialog"><form method="dialog"><h2 id="addon-title"></h2><p id="addon-price"></p><div class="ux-actions"><button value="cancel">انصراف</button><button value="confirm" class="primary">افزودن به سبد</button></div></form></dialog></div>';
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
          if (!state.cart.length) { state.checkout = {}; state.cartScenario = 'normal'; }
          else if (state.cartScenario === 'stock') state.cartScenario = 'normal';
          S.save();
          cart();
        }),
    );
    const scenario = root.querySelector('#cart-scenario');
    const notice = root.querySelector('#cart-scenario-message');
    const checkoutLink = root.querySelector('.cart-continue');
    scenario.value = state.cartScenario || 'normal';
    function updateCartScenario() {
      const messages = {price:'قیمت یکی از اقلام تغییر کرده است. قیمت قبلی و جدید نمونه را بررسی و تأیید کنید.', stock:'موجودی یکی از اقلام تغییر کرده است. آن را حذف یا سفارش را اصلاح کنید.', conflict:'اقلام در زمان نمونه انتخاب‌شده قابل تحویل نیستند. زمان یا سبد را اصلاح کنید.'};
      const message = messages[scenario.value];
      notice.innerHTML = message ? '<p class="ux-alert">' + message + '</p>' + (scenario.value === 'price' ? '<p>قیمت قبلی نمونه: ' + money(state.cart[0].price) + ' · قیمت جدید نمونه: ' + money(Math.round(state.cart[0].price * 1.05)) + '</p><button id="accept-price">تأیید قیمت نمونه</button>' : '') : '';
      checkoutLink.setAttribute('aria-disabled', String(!!message || unavailableUsd));
      notice.querySelector('#accept-price')?.addEventListener('click', () => {
        state.cart[0].price = Math.round(state.cart[0].price * 1.05);
        state.cartScenario = 'normal'; S.save(); cart();
      });
    }
    scenario.onchange = () => { state.cartScenario = scenario.value; S.save(); updateCartScenario(); };
    checkoutLink.addEventListener('click', event => { if (scenario.value !== 'normal') event.preventDefault(); });
    updateCartScenario();
    const addonDialog = root.querySelector('#addon-dialog');
    let addon = null;
    root.querySelectorAll('[data-addon]').forEach(button => button.onclick = () => {
      addon = S.product(button.dataset.addon);
      root.querySelector('#addon-title').textContent = addon.name;
      root.querySelector('#addon-price').textContent = money(addon.price);
      addonDialog.showModal();
    });
    addonDialog.addEventListener('close', () => {
      if (addonDialog.returnValue === 'confirm' && addon) {
        S.add([{ id: addon.id, variant: 'standard', price: addon.price, qty: 1 }]);
        cart();
      }
      addon = null;
    });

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
        '<h2>مقصد و زمان تحویل</h2><label class="demo-outcome">سناریوی تحویل آزمایشی<select name="deliveryScenario"><option value="normal">شرایط عادی</option><option value="uncovered">مقصد نامعتبر</option><option value="no-slots">بازه ناموجود</option><option value="conflict">تعارض تحویل اقلام</option></select></label><div id="delivery-warning" role="status"></div><p class="ux-hint">یک مقصد و زمان مشترک برای همه اقلام سفارش انتخاب کنید.</p><label>شهر<select name="city" required><option value="">انتخاب شهر</option>' +
        ["تهران", "اصفهان", "شیراز", "مشهد", "تبریز", "کرج", "رشت", "اهواز", "شهر دیگر (نمونه)"]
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
        '<label>روز تحویل<select name="date" required><option value="">انتخاب روز</option>' +
        dates +
        '</select></label><label>بازه زمانی<select name="slot" required><option value="">انتخاب بازه</option>' +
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
        '<h2>خریدار و گیرنده</h2><p class="ux-hint">پیام هدیه برای همه اقلام سفارش مشترک است.</p>' +
        field("buyer", "نام خریدار", "خریدار نمونه") +
        field("email", "ایمیل آزمایشی", "buyer@example.com", "email") +
        '<fieldset class="recipient-choice"><legend>هدیه برای چه کسی است؟</legend><label><input type="radio" name="recipientType" value="other" ' + (c.recipientType !== "self" ? "checked" : "") + '> شخص دیگر</label><label><input type="radio" name="recipientType" value="self" ' + (c.recipientType === "self" ? "checked" : "") + '> خودم</label></fieldset>' +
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
      body = (state.pendingPayment ? '<p class="ux-alert" role="status">پرداخت قبلی هنوز در انتظار بررسی است. <a href="/order-result/?id=' + encodeURIComponent(state.pendingPayment) + '">بررسی وضعیت پرداخت</a></p>' : '') +
        (usesUsd() && !usdAvailable ? '<p class="ux-alert" role="alert">مبلغ دلاری برای بعضی اقلام موجود نیست. <a href="/cart/">ویرایش سبد یا انتخاب تومان</a></p>' : '') +
        '<div class="checkout-review">' +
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
        formatReviewPrice(subtotal) + '</strong></div><div class="review-total-line review-grand-total"><span>مبلغ قابل پرداخت</span><strong>' +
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
      (step === 3 ? '<label class="demo-outcome">سناریوی پرداخت آزمایشی<select name="demoOutcome"><option value="success">پرداخت موفق</option><option value="failed">پرداخت ناموفق</option><option value="pending">پرداخت در انتظار</option><option value="review">پرداخت موفق، سفارش در بررسی</option></select></label>' : '') +
      '<button class="primary" ' + (step === 3 && (!usdAvailable && usesUsd() || state.pendingPayment) ? 'disabled' : '') + '>' +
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
    const city = form.elements.city;
    let previousCity = c.city || "";
    const date = form.elements.date;
    if (city) city.addEventListener("change", () => {
      if (previousCity && previousCity !== city.value) { form.elements.address.value = ""; form.elements.date.value = ""; form.elements.slot.value = ""; }
      previousCity = city.value;
      updateAmounts();
    });
    if (date) date.addEventListener("change", () => { form.elements.slot.value = ""; });
    form.querySelectorAll('[name="recipientType"]').forEach(radio => radio.addEventListener("change", () => {
      if (radio.checked && radio.value === "self") form.elements.recipient.value = form.elements.buyer.value;
    }));
    const deliveryScenario = form.elements.deliveryScenario;
    if (deliveryScenario) {
      deliveryScenario.value = c.deliveryScenario || 'normal';
      const messages = { uncovered:'ارسال به این مقصد نمونه در دسترس نیست. مقصد دیگری انتخاب کنید.', 'no-slots':'برای این روز نمونه بازه‌ای در دسترس نیست. روز دیگری انتخاب کنید.', conflict:'همه اقلام در بازه نمونه قابل تحویل نیستند. زمان یا اقلام را اصلاح کنید.' };
      const updateDelivery = () => {
        const warning = root.querySelector('#delivery-warning');
        const message = messages[deliveryScenario.value] || '';
        warning.textContent = message;
        warning.className = message ? 'ux-alert' : '';
        form.querySelector('button.primary').disabled = !!message;
      };
      deliveryScenario.addEventListener('change', updateDelivery);
      updateDelivery();
    }
    form.addEventListener('invalid', event => {
      const input = event.target;
      input.setAttribute('aria-invalid', 'true');
      let message = input.parentElement.querySelector('.ux-field-error');
      if (!message) { message = document.createElement('span'); message.className = 'ux-field-error'; message.setAttribute('role','alert'); input.after(message); }
      message.textContent = input.validity.valueMissing ? 'این مورد را تکمیل کنید.' : 'مقدار واردشده را بررسی کنید.';
    }, true);
    form.addEventListener('input', event => {
      const input = event.target;
      if (input.validity?.valid) { input.removeAttribute('aria-invalid'); input.parentElement.querySelector('.ux-field-error')?.remove(); }
    });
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
      if (step === 1 && c.deliveryScenario && c.deliveryScenario !== 'normal') return;
      if (step < 3) {
        step++;
        checkout();
        window.scrollTo(0, 0);
        return;
      }
      if (state.pendingPayment || (usesUsd() && !usdAvailable)) return;
      const button = form.querySelector("button.primary");
      button.disabled = true;
      button.textContent = "در حال ثبت آزمایشی…";
      const outcome = c.demoOutcome || "success";
      const existing = state.orders.find(order => order.id === c.retryOrderId && order.status === "failed");
      const order = existing || { id: "NM-" + Date.now().toString(36).toUpperCase(), created: new Date().toISOString() };
      Object.assign(order, {
        items: structuredClone(state.cart), details: { ...c }, total: S.subtotal(), accountPhone: existing?.accountPhone || state.demoAuth?.phone || null,
        totalUsd: usesUsd() ? subtotalUsd : null, status: outcome
      });
      if (!existing) state.orders.push(order);
      if (outcome === "pending") state.pendingPayment = order.id;
      if (outcome === "success" || outcome === "review") { state.cart = []; state.checkout = {}; }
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
      <details class="ux-list-scenarios"><summary>حالت‌های آزمایشی فهرست</summary><label>حالت نمونه<select id="listing-scenario"><option value="normal">عادی</option><option value="loading">در حال بارگذاری</option><option value="error">خطای بارگذاری</option><option value="empty">بدون محصول</option></select></label></details>
      <div class="plp-layout">
        <aside class="plp-sidebar" aria-label="فیلتر محصولات">
          <form id="filters" class="plp-filters">
            <div class="plp-filter-header"><h2>فیلترها</h2><button type="button" class="plp-close" aria-label="بستن فیلترها">×</button></div>
            <label>جست‌وجو در محصولات<input name="q" type="search" placeholder="نام محصول" value="${escape(query)}"></label>
            <label>نوع محصول<select name="category"><option value="">همه محصولات</option>${categories.map(([value,label]) => '<option value="' + value + '">' + label + '</option>').join("")}</select></label>
            <label>رنگ نمونه<select name="color"><option value="">همه رنگ‌ها</option><option value="red">قرمز</option><option value="white">سفید</option></select></label>
            <label>مناسبت<select name="occasion"><option value="">همه مناسبت‌ها</option><option value="birthday">تولد</option><option value="love">عاشقانه و سالگرد</option><option value="funeral">مراسم ختم</option><option value="mother">روز مادر</option></select></label>
            <label>موجودی<select name="availability"><option value="">همه محصولات</option><option value="in-stock">فقط موجود</option></select></label>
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
    const listingScenario = root.querySelector("#listing-scenario");
    const categoryNames = Object.fromEntries(categories);
    const savedListing = state.listing?.path === path && state.listing?.query === query ? state.listing : null;
    let applied = savedListing?.filters || { q: query, category: "", max: "", color: "", occasion: "", availability: "" };
    let page = savedListing?.page || 1;
    if (savedListing?.sort) sort.value = savedListing.sort;

    function readFilters() {
      return {
        q: form.elements.q.value.trim(),
        category: form.elements.category.value,
        max: form.elements.max.value,
        color: form.elements.color.value,
        occasion: form.elements.occasion.value,
        availability: form.elements.availability.value,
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
      if (listingScenario.value === 'loading' || listingScenario.value === 'error') {
        root.querySelector('#results-count').textContent = '';
        root.querySelector('#active-filters').innerHTML = '';
        root.querySelector('#pager').innerHTML = '';
        root.querySelector('#products').innerHTML = listingScenario.value === 'loading'
          ? '<p role="status">در حال بارگذاری محصولات نمونه…</p>'
          : '<div class="plp-empty"><h2>محصولات بارگذاری نشدند</h2><p>لطفاً دوباره تلاش کنید.</p><button id="retry-listing">تلاش دوباره</button></div>';
        root.querySelector('#retry-listing')?.addEventListener('click', () => { listingScenario.value = 'normal'; render(); });
        return;
      }
      const keyword = applied.q.trim().replace(/[ي]/g, 'ی').replace(/[ك]/g, 'ک');
      const preservedSearch = ['نامیرا', 'ماندگار', 'جاودان'].some(word => keyword.includes(word));
      let products = S.catalog.filter((product) =>
        (!routeInfo.occasion || routeInfo.occasion === product.occasion) &&
        (!routeInfo.allowed || routeInfo.allowed.includes(product.category)) &&
        (!keyword || product.name.replace(/[ي]/g, 'ی').replace(/[ك]/g, 'ک').includes(keyword) || (preservedSearch && product.category === 'preserved')) &&
        (!applied.max || product.price <= Number(applied.max)) &&
        (!applied.category || product.category === applied.category) &&
        (!applied.color || product.id === "rose") &&
        (!applied.occasion || product.occasion === applied.occasion || (applied.occasion === 'funeral' && ['fresh','vase'].includes(product.category)) || (applied.occasion === 'mother' && ['fresh','preserved','choc'].includes(product.category))) &&
        (!applied.availability || product.available !== false)
      );
      if (listingScenario.value === 'empty') products = [];
      if (sort.value) {
        products.sort((a, b) => sort.value === "low" ? a.price - b.price : b.price - a.price);
      }
      root.querySelector("#results-count").textContent = products.length.toLocaleString("fa-IR") + " محصول";
      const active = [
        applied.q && ["q", "جست‌وجو: " + applied.q],
        applied.category && ["category", categoryNames[applied.category]],
        applied.max && ["max", "تا " + money(Number(applied.max))],
        applied.color && ["color", applied.color === "white" ? "سفید" : "قرمز"],
        applied.occasion && ["occasion", ({birthday:'تولد',love:'عاشقانه و سالگرد',funeral:'مراسم ختم',mother:'روز مادر'})[applied.occasion]],
        applied.availability && ["availability", "موجود"],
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
        : '<div class="plp-empty"><h2>محصولی پیدا نشد</h2><p>فیلترها یا عبارت جست‌وجو را تغییر دهید یا دسته‌های دیگر را ببینید.</p><a href="/flowers/">مشاهده دسته‌ها</a><button type="button" id="clear-empty">پاک کردن فیلترها</button></div>';
      root.querySelector("#clear-empty")?.addEventListener("click", () => {
        applied = { q: "", category: "", max: "", color: "", occasion: "", availability: "" };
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
      applied = { q: "", category: "", max: "", color: "", occasion: "", availability: "" };
      restoreFilters();
      page = 1;
      render();
    };
    sort.onchange = () => { page = 1; render(); };
    listingScenario.onchange = render;
    document.addEventListener("click", event => {
      if (event.target.closest('.catalog-tile a')) {
        state.listing = { path, query, filters: applied, page, sort: sort.value, scroll: window.scrollY };
        S.save();
      }
    }, true);
    render();
    if (savedListing?.scroll) requestAnimationFrame(() => window.scrollTo(0, savedListing.scroll));
  }
  function login() {
    if (state.demoAuth?.phone) { parent.openRoute('/account/'); return; }
    let phone = '';
    function digits(value) { return String(value).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)); }
    function showPhone() {
      root.innerHTML = '<div class="login-page"><div class="login-card"><span class="login-eyebrow" lang="en" dir="ltr">NAMIRA ACCOUNT</span><h1>ورود به نامیرا</h1><p>برای ورود یا ساخت حساب، شماره تلفن همراه خود را وارد کنید.</p><form id="phone-form" class="n-form"><label>شماره تلفن همراه<input name="phone" type="tel" inputmode="numeric" autocomplete="tel" dir="ltr" placeholder="۰۹۱۲۳۴۵۶۷۸۹" value="' + escape(phone) + '" required></label><p class="login-error" id="login-error" role="alert"></p><button class="primary">دریافت کد ورود</button></form><p class="ux-hint">در این دمو پیامک ارسال نمی‌شود و کد به‌صورت آزمایشی نمایش داده می‌شود.</p></div></div>';
      root.querySelector('#phone-form').onsubmit = event => {
        event.preventDefault();
        phone = digits(new FormData(event.target).get('phone')).replace(/[\s-]/g, '');
        if (!/^09\d{9}$/.test(phone)) { root.querySelector('#login-error').textContent = 'شماره همراه ۱۱ رقمی را به‌درستی وارد کنید.'; return; }
        showCode();
      };
    }
    function showCode() {
      root.innerHTML = '<div class="login-page"><div class="login-card"><span class="login-eyebrow" lang="en" dir="ltr">VERIFICATION</span><h1>کد ورود</h1><p>کد یک‌بارمصرف برای شماره <b dir="ltr">' + escape(phone) + '</b> در نظر گرفته شده است.</p><p class="login-demo-code">کد نمونه برای دمو <strong dir="ltr">123456</strong></p><form id="code-form" class="n-form"><label>کد یک‌بارمصرف<input name="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" dir="ltr" required></label><p class="login-error" id="code-error" role="alert"></p><button class="primary">ورود به حساب</button></form><div class="login-links"><button type="button" id="change-phone">ویرایش شماره</button><button type="button" id="resend-code">ارسال مجدد کد نمونه</button></div><p class="ux-hint">این ورود شبیه‌سازی شده و پیامک واقعی ارسال نمی‌شود.</p></div></div>';
      root.querySelector('#code-form').onsubmit = event => {
        event.preventDefault();
        if (digits(new FormData(event.target).get('code')) !== '123456') { root.querySelector('#code-error').textContent = 'کد واردشده صحیح نیست.'; return; }
        state.demoAuth = { phone }; S.save(); parent.openRoute('/account/');
      };
      root.querySelector('#change-phone').onclick = showPhone;
      root.querySelector('#resend-code').onclick = () => { root.querySelector('#code-error').textContent = 'کد نمونه دوباره آماده شد.'; };
    }
    showPhone();
  }
  function account(saved = false) {
    if (!state.demoAuth?.phone) { parent.openRoute('/login/'); return; }
    const phone = state.demoAuth.phone;
    const orders = [...state.orders].filter(order => order.accountPhone === phone).reverse();
    const profile = state.demoProfiles?.[phone] || {};
    const fields = [
      { key: 'name', label: 'نام', type: 'text', autocomplete: 'name' },
      { key: 'email', label: 'ایمیل', type: 'email', autocomplete: 'email' },
      { key: 'address', label: 'آدرس', type: 'text', autocomplete: 'street-address' }
    ];
    const hasProfile = fields.some(({ key }) => (profile[key] || '').trim());
    const profileCard = ({ label, value, dir = 'auto' }) =>
      '<div class="profile-tile"><dt>' + label + '</dt><dd dir="' + dir + '">' + escape(value || 'ثبت نشده') + '</dd></div>';
    root.innerHTML = '<div class="account-page"><header class="account-heading"><p lang="en" dir="ltr">MY NAMIRA</p><h1>حساب کاربری</h1><button id="logout" type="button">خروج از حساب</button></header>' +
      '<p class="ux-hint">ورود، حساب و سفارش‌ها در این نسخه آزمایشی هستند.</p>' +
      '<section class="account-profile" aria-labelledby="profile-title"><h2 id="profile-title">اطلاعات حساب</h2><dl class="profile-tiles">' +
      profileCard({label:'شماره همراه', value:phone, dir:'ltr'}) +
      fields.map(({ key, label }) => profileCard({label, value:profile[key]})).join('') +
      '</dl><details class="profile-editor"><summary>' + (hasProfile ? 'ویرایش اطلاعات' : 'تکمیل اطلاعات') + '</summary><form id="profile-form" class="n-form">' +
      fields.map(({ key, label, type, autocomplete }) => '<label>' + label + '<input name="' + key + '" type="' + type + '" autocomplete="' + autocomplete + '" dir="' + (key === 'email' ? 'ltr' : 'auto') + '" value="' + escape(profile[key] || '') + '"></label>').join('') +
      '<button class="primary">ذخیره اطلاعات</button></form></details><p class="profile-status" role="status">' + (saved ? 'اطلاعات حساب ذخیره شد.' : '') + '</p></section>' +
      '<div class="account-grid"><section class="account-card"><h2>سفارش‌های من</h2>' +
      (orders.length ? orders.map(order => `<article class="account-order">
        <header><h3>سفارش <bdi>${escape(order.id)}</bdi></h3>
          <span class="order-state" aria-label="وضعیت سفارش"> ${orderStatus(order)}</span></header>
        <dl><div><dt>تاریخ ثبت</dt><dd>${escape(new Date(order.created).toLocaleDateString('fa-IR'))}</dd></div>
          <div><dt>پرداخت</dt><dd>${escape(paymentLabel(order))}</dd></div>
          <div><dt>مبلغ سفارش</dt><dd>${order.totalUsd == null ? money(order.total) : S.usd(order.totalUsd)}</dd></div></dl>
        <a href="/order-result/?id=${encodeURIComponent(order.id)}">جزئیات سفارش ←</a>
      </article>`).join('') : '<p>هنوز سفارشی در این حساب ثبت نکرده‌اید.</p><a href="/flowers/">دیدن محصولات ←</a>') +
      '</section><aside class="account-card"><h2>پیگیری سفارش</h2><a href="/track-order/">پیگیری سفارش ←</a></aside></div></div>';
    root.querySelector('#logout').onclick = () => { delete state.demoAuth; S.save(); parent.openRoute('/login/'); };
    root.querySelector('#profile-form').onsubmit = event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      state.demoProfiles ||= {};
      state.demoProfiles[phone] = Object.fromEntries(fields.map(({ key }) => [key, data.get(key).trim()]));
      S.save();
      account(true);
      root.querySelector('.profile-editor summary').focus();
    };
  }
  function guidePage() {
    const articles = [
      {slug:'what-are-preserved-flowers', title:'گل نامیرا چیست؟', tag:'آشنایی با گل‌ها', minutes:'۱', image:'editorial-preserved', intro:'آشنایی با گل‌های فرآوری‌شده و ویژگی‌های آن‌ها', paragraphs:['گل نامیرا به گل‌هایی گفته می‌شود که برای حفظ ظاهر خود فرآوری شده‌اند. نوع گل، روش فرآوری و کیفیت نگهداری در ویژگی‌های هر محصول نقش دارند.','برای انتخاب، به شکل ارائه، رنگ و اطلاعات محصول توجه کنید. مشخصات هر گل نامیرا را پیش از خرید در صفحه همان محصول ببینید.']},
      {slug:'preserved-flower-care', title:'چطور از گل نامیرا نگهداری کنیم؟', tag:'راهنمای نگهداری', minutes:'۱', image:'editorial-vase', intro:'چند نکته برای مراقبت بهتر از گل‌های ماندگار', paragraphs:['شرایط نگهداری با توجه به نوع گل و روش آماده‌سازی متفاوت است. راهنمای ارائه‌شده همراه محصول، مرجع مناسب برای مراقبت از همان گل است.','جایی متناسب با شرایط درج‌شده برای محصول انتخاب کنید و هنگام جابه‌جایی مراقب گلبرگ‌ها و ظرف باشید. اطلاعات دقیق هر محصول پس از تأیید فروشگاه ارائه خواهد شد.']},
      {slug:'choosing-a-bouquet', title:'چطور یک دسته‌گل مناسب انتخاب کنیم؟', tag:'راهنمای انتخاب', minutes:'۱', image:'editorial-bouquet', intro:'از رنگ و ترکیب گل‌ها تا حال‌وهوای هدیه', paragraphs:['پیش از انتخاب دسته‌گل، به سلیقه گیرنده و حال‌وهوای مناسبتی که در پیش دارید فکر کنید. ترکیب رنگ‌های ملایم یا پررنگ می‌تواند احساس متفاوتی ایجاد کند.','به اندازه دسته‌گل، شکل بسته‌بندی و توضیحات صفحه محصول نیز توجه کنید. برای دیدن گزینه‌های مختلف، دسته‌گل‌ها را مرور کنید.']},
      {slug:'flowers-for-birthday', title:'ایده‌هایی برای انتخاب گل تولد', tag:'مناسبت‌ها', minutes:'۱', image:'editorial-birthday', intro:'هدیه‌ای متناسب با سلیقه کسی که دوستش دارید', paragraphs:['برای هدیه تولد، رنگ‌ها و گل‌های محبوب گیرنده نقطه شروع خوبی هستند. می‌توانید میان دسته‌گل، باکس گل و ترکیب‌های دیگر گزینه‌ای متناسب با سلیقه او انتخاب کنید.','اگر می‌خواهید هدیه کامل‌تری بسازید، کنار گل یک شکلات یا کیک انتخاب کنید و پیام دلخواهتان را برای کل سفارش بنویسید.']},
      {slug:'flower-box-or-bouquet', title:'باکس گل یا دسته‌گل؟', tag:'راهنمای خرید', minutes:'۱', image:'editorial-box', intro:'مقایسه دو انتخاب محبوب برای هدیه', paragraphs:['دسته‌گل و باکس گل هر کدام شیوه متفاوتی برای ارائه گل دارند. انتخاب میان آن‌ها به سلیقه گیرنده، اندازه دلخواه و فضای نگهداری بستگی دارد.','تصاویر، ابعاد و جزئیات محصول را مرور کنید تا انتخابی متناسب با موقعیت و سلیقه خود داشته باشید.']}
    ];
    const article = articles.find(item => path === '/magazine/' + item.slug + '/');
    const card = item => '<a class="mag-card" href="/magazine/' + item.slug + '/"><div class="mag-card-image"><img src="assets/campaigns/' + item.image + '.webp" alt="" loading="lazy"></div><div class="mag-card-copy"><span>' + item.tag + '</span><h2>' + item.title + '</h2><p>' + item.intro + '</p><small>زمان مطالعه ' + item.minutes + ' دقیقه</small></div></a>';
    if (path === '/magazine/') {
      root.innerHTML = '<div class="magazine-page"><header class="magazine-heading"><div><a href="/">خانه</a><h1>مجله نامیرا</h1><p>قصه‌ها و راهنمای انتخاب گل و هدیه</p></div><span lang="en" dir="ltr">THE NAMIRA JOURNAL</span></header><div class="mag-grid">' + articles.map(card).join('') + '</div></div>';
      return;
    }
    if (!article) { root.innerHTML = '<div class="ux-page"><h1>مقاله پیدا نشد</h1><a href="/magazine/">بازگشت به مجله</a></div>'; return; }
    root.innerHTML = '<article class="mag-article"><a href="/magazine/">← مجله نامیرا</a><p class="mag-article-tag">' + article.tag + ' · ' + article.minutes + ' دقیقه مطالعه</p><h1>' + article.title + '</h1><p class="mag-lead">' + article.intro + '</p><img class="mag-article-image" src="assets/campaigns/' + article.image + '.webp" alt=""><div class="mag-article-text">' + article.paragraphs.map(p => '<p>' + p + '</p>').join('') + '<a href="/flowers/">مشاهده محصولات ←</a></div><section class="mag-related"><h2>از مجله نامیرا</h2><div class="mag-grid">' + articles.filter(item => item.slug !== article.slug).slice(0,2).map(card).join('') + '</div></section></article>';
  }
  function infoPage() {
    const international = path === '/international/';
    root.innerHTML = '<div class="ux-page ux-guide"><p class="ux-eyebrow" lang="en" dir="ltr">NAMIRA GUIDE</p><h1>' + (international ? 'سفارش از خارج کشور' : 'راهنمای ارسال') + '</h1><p class="ux-hint">' +
      (international ? 'برای عزیزانتان در ایران گل و هدیه انتخاب کنید.' : 'سفارش خود را برای یک مقصد و یک زمان مشترک آماده کنید.') + '</p><div class="ux-guide-grid">' +
      '<section class="ux-card"><h2>انتخاب هدیه</h2><p>محصول مورد علاقه‌تان را انتخاب کنید و در صورت تمایل یک هدیه به آن اضافه کنید.</p></section>' +
      '<section class="ux-card"><h2>مقصد و زمان</h2><p>شهر و نشانی گیرنده و یک روز و بازه مشترک برای سفارش را وارد کنید.</p></section>' +
      '<section class="ux-card"><h2>' + (international ? 'پرداخت دلاری' : 'پیگیری سفارش') + '</h2><p>' + (international ? 'ارز سفارش در سبد خرید انتخاب می‌شود. در این نسخه پرداخت آزمایشی است.' : 'پس از ثبت آزمایشی، شماره سفارش برای پیگیری نمایش داده می‌شود.') + '</p></section></div>' +
      '<div class="ux-actions"><a class="ux-primary-link" href="/flowers/">مشاهده محصولات ←</a><a href="/track-order/">پیگیری سفارش</a></div></div>';
  }
  function orderDetails(order) {
    const details = order.details || {};
    return '<div class="ux-order-details"><h2>جزئیات سفارش</h2>' +
      (order.items || []).map(item => '<p><span>' + escape(S.product(item.id)?.name || 'محصول') + ' × ' + Number(item.qty).toLocaleString('fa-IR') + '</span><strong>' + (order.totalUsd == null ? money(item.price * item.qty) : S.usd((S.usdPrice(item.id, item.variant) || 0) * item.qty)) + '</strong></p>').join('') +
      '<p><span>مبلغ کل</span><strong>' + (order.totalUsd == null ? money(order.total) : S.usd(order.totalUsd)) + '</strong></p>' +
      '<p><span>گیرنده</span><strong>' + escape(details.recipient || '—') + '</strong></p>' +
      '<p><span>مقصد</span><strong>' + escape(details.city || '—') + ' · ' + escape(details.address || '—') + '</strong></p>' +
      '<p><span>زمان تحویل</span><strong>' + escape(details.date || '—') + ' · ' + escape(details.slot || '—') + '</strong></p>' +
      '<p><span>پیام هدیه</span><strong>' + escape(details.message || '—') + '</strong></p></div>';
  }
  function orderStatus(order) {
    switch (order.status || 'success') {
      case 'success': return 'در انتظار آماده‌سازی';
      case 'review': return 'در حال بررسی سفارش';
      case 'pending': return 'در انتظار نتیجه پرداخت';
      case 'failed': return 'پرداخت نشده';
      default: return 'در حال بررسی';
    }
  }
  function paymentLabel(order) {
    return {success:'پرداخت موفق',failed:'پرداخت ناموفق',pending:'در انتظار بررسی پرداخت',review:'پرداخت موفق، سفارش در حال بررسی'}[order.status || 'success'] || 'در حال بررسی';
  }
  function tracking() {
    root.innerHTML = '<div class="ux-page"><h1>پیگیری سفارش</h1><p class="ux-hint">برای مشاهده سفارش آزمایشی، شماره سفارش را وارد کنید. اطلاعات این دمو در همین مرورگر ذخیره می‌شوند.</p>' +
      '<form class="n-form ux-card"><label>شماره سفارش<input name="id" required placeholder="NM-…" dir="ltr"></label><button class="primary">مشاهده سفارش</button></form><div id="tracking" aria-live="polite"></div></div>';
    root.querySelector('form').onsubmit = (event) => {
      event.preventDefault();
      const values = new FormData(event.target);
      const order = state.orders.find(item => item.id === String(values.get('id')).trim());
      root.querySelector('#tracking').innerHTML = order
        ? '<div class="ux-card"><h2>' + escape(paymentLabel(order)) + '</h2><p>وضعیت سفارش · ' + orderStatus(order) + '</p>' + orderDetails(order) + '</div>'
        : '<p class="ux-alert" role="alert">اطلاعات واردشده قابل تأیید نیست. شماره سفارش را بررسی کنید.</p>';
    };
  }
  function result() {
    const order = state.orders.find(item => item.id === route.searchParams.get('id'));
    if (!order) { root.innerHTML = '<div class="ux-page"><h1>سفارش پیدا نشد</h1>' + link('/track-order/', 'پیگیری سفارش') + '</div>'; return; }
    const status = order.status || 'success';
    const messages = {
      success: 'سفارش آزمایشی شما ثبت شد.',
      failed: 'پرداخت آزمایشی انجام نشد. می‌توانید دوباره تلاش کنید.',
      pending: 'نتیجه پرداخت آزمایشی هنوز مشخص نیست. ابتدا وضعیت همان پرداخت را بررسی کنید.',
      review: 'پرداخت آزمایشی تأیید شد و سفارش در حال بررسی است.'
    };
    root.innerHTML = '<div class="ux-page ux-result"><span class="ux-status ' + escape(status) + '">' + escape(paymentLabel(order)) + '</span><h1>' + escape(messages[status] || messages.pending) + '</h1>' +
      '<p>شماره سفارش <strong dir="ltr">' + escape(order.id) + '</strong></p>' + orderDetails(order) +
      '<div class="ux-actions">' + (status === 'failed' ? '<button id="retry-payment" class="primary">تلاش دوباره</button>' : '') +
      (status === 'pending' ? '<button id="check-payment" class="primary">بررسی وضعیت آزمایشی</button>' : '') +
      link('/track-order/', 'پیگیری سفارش') + link('/flowers/', 'ادامه خرید') + '</div><p class="ux-hint">این سفارش و پرداخت نمایشی هستند و فقط در همین مرورگر ذخیره می‌شوند.</p></div>';
    root.querySelector('#retry-payment')?.addEventListener('click', () => {
      state.cart = structuredClone(order.items); state.checkout = { ...order.details, step: 3, retryOrderId: order.id };
      S.save(); parent.openRoute('/checkout/');
    });
    root.querySelector('#check-payment')?.addEventListener('click', () => {
      order.status = 'success';
      if (state.pendingPayment === order.id) { delete state.pendingPayment; if (JSON.stringify(state.cart) === JSON.stringify(order.items)) { state.cart = []; state.checkout = {}; } }
      S.save(); result();
    });
  }
  const info = {
    "/account/": [
      "حساب کاربری",
      "این بخش در نسخه نمایشی برای مشاهده طراحی در نظر گرفته شده است. ورود و ثبت‌نام فعال نیست.",
    ],
    "/delivery/": [
      "راهنمای ارسال",
      "در این دمو، مقصد و بازه مشترک تحویل در مرحله اول انتخاب می‌شوند.",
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
  else if (path === "/login/") login();
  else if (path.startsWith("/magazine/")) guidePage();
  else if (path === "/delivery/" || path === "/international/") infoPage();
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
    document.querySelectorAll(".n-card img").forEach((el) => {
      const p = S.catalog.find((p) => p.name === el.alt);
      if (p) el.src = S.image(p.image);
    });
  };
})();


