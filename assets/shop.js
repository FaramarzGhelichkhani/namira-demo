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
  const card = (p) =>
    '<a class="n-card" href="/product/' +
    p.slug +
    '/"><img src="' +
    S.image(p.image) +
    '" alt="' +
    p.name +
    '" loading="lazy"><h2>' +
    p.name +
    "</h2><span>" +
    money(p.price) +
    "</span></a>";
  function summary() {
    return (
      '<div class="n-panel n-summary"><h2>خلاصه سفارش</h2><p><span>کالاها</span><b>' +
      money(S.subtotal()) +
      "</b></p><p><span>ارسال آزمایشی</span><b>" +
      money(S.shipping()) +
      "</b></p><p><span>مبلغ کل</span><b>" +
      money(S.subtotal() + S.shipping()) +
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
    root.innerHTML =
      '<h1>سبد خرید</h1><div class="n-layout"><div>' +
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
            money(x.price) +
            "</p>" +
            (x.id === "rose"
              ? '<select aria-label="اندازه باکس" data-variant="' +
                i +
                '"><option value="red-small" ' +
                (x.variant === "red-small" ? "selected" : "") +
                '>قرمز · کوچک</option><option value="red-large" ' +
                (x.variant === "red-large" ? "selected" : "") +
                ">قرمز · بزرگ</option></select>"
              : "") +
            '</div><label>تعداد <input aria-label="تعداد ' +
            p.name +
            '" data-qty="' +
            i +
            '" type="number" min="1" max="20" value="' +
            x.qty +
            '"></label><button data-remove="' +
            i +
            '">حذف</button><b>' +
            money(x.price * x.qty) +
            "</b></article>"
          );
        })
        .join("") +
      '<label class="n-form">پیام هدیه<textarea id="gift" maxlength="400" placeholder="یک پیام آزمایشی بنویسید">' +
      escape(state.checkout.message) +
      '</textarea></label><h2>همراه هدیه</h2><div class="n-tools">' +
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
      "</div></div><aside>" +
      summary() +
      "<p>" +
      link("/checkout/", "ادامه ثبت سفارش ←") +
      "</p></aside></div>";
    root.querySelectorAll("[data-qty]").forEach(
      (el) =>
        (el.onchange = () => {
          if (!el.checkValidity()) {
            el.reportValidity();
            el.value = state.cart[el.dataset.qty].qty;
            return;
          }
          state.cart[el.dataset.qty].qty = Number(el.value);
          S.save();
          cart();
        }),
    );
    root.querySelectorAll("[data-remove]").forEach(
      (el) =>
        (el.onclick = () => {
          state.cart.splice(Number(el.dataset.remove), 1);
          S.save();
          cart();
        }),
    );
    root.querySelectorAll("[data-variant]").forEach(
      (el) =>
        (el.onchange = () => {
          const item = state.cart[el.dataset.variant];
          item.variant = el.value;
          item.price = el.value === "red-large" ? 5500000 : 4000000;
          const duplicate = state.cart.find(
            (x) => x !== item && x.id === item.id && x.variant === item.variant,
          );
          if (duplicate) {
            duplicate.qty += item.qty;
            state.cart.splice(state.cart.indexOf(item), 1);
          }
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
    root.querySelector("#gift").oninput = (e) => {
      state.checkout.message = e.target.value;
      S.save();
    };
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
      body =
        "<h2>مرور و پرداخت آزمایشی</h2><p>" +
        escape(c.city) +
        " · " +
        escape(c.address) +
        "</p><p>" +
        escape(c.date) +
        " · " +
        escape(c.slot) +
        "</p><p>خریدار " +
        escape(c.buyer) +
        " · گیرنده " +
        escape(c.recipient) +
        "</p><p>پیام هدیه " +
        escape(c.message || "—") +
        '</p><div class="n-tools"><button type="button" data-edit="1">ویرایش تحویل</button><button type="button" data-edit="2">ویرایش اطلاعات</button></div>' +
        state.cart
          .map(
            (x) =>
              "<p>" +
              S.product(x.id).name +
              " × " +
              x.qty.toLocaleString("fa-IR") +
              " — " +
              money(x.price * x.qty) +
              "</p>",
          )
          .join("") +
        '<label>ارز<select name="currency"><option value="IRR">تومان</option><option value="USD" ' +
        (c.currency === "USD" ? "selected" : "") +
        '>دلار آزمایشی</option></select></label><p id="currency-note"></p><p>پرداخت شبیه‌سازی می‌شود. اطلاعات کارت بانکی لازم نیست.</p>';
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
      '</div><div class="n-layout"><form class="n-form" id="checkout-form">' +
      body +
      '<div class="n-tools">' +
      (step > 1
        ? '<button type="button" id="previous">مرحله قبل</button>'
        : "") +
      '<button class="primary">' +
      (step === 3 ? "پرداخت آزمایشی" : "ادامه") +
      "</button></div></form><aside>" +
      summary() +
      "</aside></div>";
    const form = root.querySelector("form");
    form.addEventListener("input", () => {
      Object.assign(c, Object.fromEntries(new FormData(form)));
      S.save();
      root.querySelector("aside").innerHTML = summary();
      currency();
    });
    form.addEventListener("change", () => {
      Object.assign(c, Object.fromEntries(new FormData(form)));
      S.save();
      root.querySelector("aside").innerHTML = summary();
      currency();
    });
    function currency() {
      const el = root.querySelector("#currency-note");
      if (el)
        el.textContent =
          c.currency === "USD"
            ? "معادل آزمایشی " +
              ((S.subtotal() + S.shipping()) / 100000).toFixed(2) +
              " دلار · نرخ نمایشی هر دلار ۱۰۰٬۰۰۰ تومان"
            : money(S.subtotal() + S.shipping());
    }
    currency();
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
        created: new Date().toISOString(),
      };
      state.orders.push(order);
      state.cart = [];
      state.checkout = {};
      S.save();
      parent.openRoute("/order-result/?id=" + order.id);
    };
  }
  function listing() {
    const titles = {
      "/flowers/": "گل‌ها",
      "/preserved-flowers/": "گل نامیرا",
      "/gifts/": "هدایا",
      "/collections/luxury/": "کالکشن لوکس",
      "/occasions/": "برای یک مناسبت به‌یادماندنی",
      "/search/": "نتایج جست‌وجو",
    };
    root.innerHTML =
      "<h1>" +
      (titles[path] || "گل و هدیه") +
      '</h1><form class="n-tools" id="filters"><label>جست‌وجو<input name="q" value="' +
      escape(route.searchParams.get("q") || "") +
      '"></label><label>حداکثر قیمت<input type="number" min="0" name="max" placeholder="تومان"></label><label>نوع محصول<select name="category"><option value="">همه محصولات</option><option value="preserved">گل نامیرا</option><option value="fresh">گل طبیعی</option><option value="cake">کیک</option><option value="choc">شکلات</option></select></label><label>مرتب‌سازی<select name="sort"><option value="">پیشنهاد نامیرا</option><option value="low">ارزان‌ترین</option><option value="high">گران‌ترین</option></select></label><button>اعمال</button><button type="reset">پاک‌کردن فیلتر</button></form><p id="results-count" aria-live="polite"></p><div class="n-grid" id="products"></div><div class="n-pager" id="pager"></div>';
    let page = 1;
    const form = root.querySelector("form");
    if (path.includes("preserved")) form.category.value = "preserved";
    if (path.includes("cakes")) form.category.value = "cake";
    if (path.includes("chocolates")) form.category.value = "choc";
    function render() {
      const values = Object.fromEntries(new FormData(form));
      let products = S.catalog.filter(
        (p) =>
          (!values.q || p.name.includes(values.q)) &&
          (!values.max || p.price <= Number(values.max)) &&
          (!values.category || p.category === values.category),
      );
      if (path === "/gifts/")
        products = products.filter((p) => ["cake", "choc"].includes(p.id));
      if (path === "/flowers/")
        products = products.filter((p) =>
          ["fresh", "preserved"].includes(p.id),
        );
      if (values.sort)
        products.sort((a, b) =>
          values.sort === "low" ? a.price - b.price : b.price - a.price,
        );
      root.querySelector("#results-count").textContent =
        products.length.toLocaleString("fa-IR") + " محصول";
      const total = Math.ceil(products.length / 3);
      page = Math.max(1, Math.min(page, total));
      root.querySelector("#products").innerHTML = products.length
        ? products
            .slice((page - 1) * 3, page * 3)
            .map(card)
            .join("")
        : "<p>محصولی با این انتخاب‌ها پیدا نشد. فیلترها را تغییر دهید.</p>";
      root.querySelector("#pager").innerHTML =
        total > 1
          ? Array.from(
              { length: total },
              (_, i) =>
                '<button data-page="' +
                (i + 1) +
                '" aria-pressed="' +
                (page === i + 1) +
                '">' +
                (i + 1).toLocaleString("fa-IR") +
                "</button>",
            ).join("")
          : "";
      root.querySelectorAll("[data-page]").forEach(
        (b) =>
          (b.onclick = () => {
            page = Number(b.dataset.page);
            render();
          }),
      );
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      page = 1;
      render();
    };
    form.onreset = () =>
      setTimeout(() => {
        page = 1;
        render();
      }, 0);
    render();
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
        money(order.total) +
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
      "محصول را انتخاب کنید، آدرس گیرنده در ایران را وارد کنید و در مرحله سوم ارز تومان یا دلار را برگزینید. نرخ تبدیل و پرداخت این نسخه آزمایشی است.",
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
      "انتخاب ارز و نمایش نتیجه پرداخت در مرحله سوم انجام می‌شود.",
    ],
    "/contact/": [
      "تماس با نامیرا",
      "اطلاعات تماس نهایی پس از تأیید برند تکمیل می‌شود.",
    ],
  };
  if (path === "/cart/") cart();
  else if (path === "/checkout/") checkout();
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
