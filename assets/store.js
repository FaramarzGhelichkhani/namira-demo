window.Shop = (() => {
  const initial = {
    cart: [],
    drafts: {},
    checkout: {},
    orders: [],
    theme: "editorial",
  };
  let state;
  try {
    state = {
      ...initial,
      ...JSON.parse(localStorage.getItem("namira-demo-v6") || "{}"),
    };
  } catch {
    state = initial;
  }
  state.theme = "editorial";
  const catalog = [
    {
      id: "rose",
      english: "Velvet Rose Box",
      occasion: "love",
      name: "باکس رز نامیرا",
      price: 4000000,
      image: "rose",
      category: "preserved",
      slug: "preserved-rose-box",
    },
    {
      id: "fresh",
      english: "Garden Bouquet",
      occasion: "birthday",
      name: "دسته گل طبیعی",
      price: 1800000,
      image: "bouquet",
      category: "fresh",
      slug: "natural-bouquet",
    },
    {
      id: "cake",
      english: "Chocolate Cake",
      occasion: "birthday",
      name: "کیک شکلاتی",
      price: 800000,
      image: "cake",
      category: "cake",
      slug: "chocolate-cake",
    },
    {
      id: "choc",
      english: "Gift Chocolates",
      occasion: "love",
      name: "شکلات هدیه",
      price: 400000,
      image: "chocolate",
      category: "choc",
      slug: "gift-chocolate",
    },
    {"id": "ruby-box", "slug": "ruby-box", "name": "باکس رز یاقوت", "english": "Ruby Rose Box", "category": "preserved", "image": "rose", "price": 4900000, "usd": 58, "occasion": "love"},
    {"id": "pearl-box", "slug": "pearl-box", "name": "باکس رز مروارید", "english": "Pearl Rose Box", "category": "preserved", "image": "macro", "price": 4700000, "usd": 56, "occasion": "birthday"},
    {"id": "spring-bouquet", "slug": "spring-bouquet", "name": "دسته‌گل بهار", "english": "Spring Bouquet", "category": "fresh", "image": "bouquet", "price": 2100000, "usd": 25, "occasion": "birthday"},
    {"id": "blush-bouquet", "slug": "blush-bouquet", "name": "دسته‌گل عاشقانه", "english": "Blush Bouquet", "category": "fresh", "image": "hero", "price": 2600000, "usd": 32, "occasion": "love"},
    {"id": "cocoa-cake", "slug": "cocoa-cake", "name": "کیک کاکائویی", "english": "Cocoa Cake", "category": "cake", "image": "cake", "price": 950000, "usd": 12, "occasion": "love"},
    {"id": "birthday-cake", "slug": "birthday-cake", "name": "کیک جشن", "english": "Celebration Cake", "category": "cake", "image": "cake", "price": 1200000, "usd": 15, "occasion": "birthday"},
    {"id": "truffle-box", "slug": "truffle-box", "name": "جعبه ترافل", "english": "Truffle Box", "category": "choc", "image": "chocolate", "price": 650000, "usd": 8, "occasion": "birthday"},
    {"id": "dark-chocolate", "slug": "dark-chocolate", "name": "شکلات تلخ", "english": "Dark Chocolates", "category": "choc", "image": "chocolate", "price": 520000, "usd": 7, "occasion": "love"},
    {"id": "rose-vase", "slug": "rose-vase", "name": "گلدان رز", "english": "Rose Vase", "category": "vase", "image": "rose", "price": 2800000, "usd": 34, "occasion": "love"},
    {"id": "spring-vase", "slug": "spring-vase", "name": "گلدان بهاری", "english": "Spring Vase", "category": "vase", "image": "bouquet", "price": 2400000, "usd": 29, "occasion": "birthday"},
    {"id": "garden-vase", "slug": "garden-vase", "name": "گلدان باغچه", "english": "Garden Vase", "category": "vase", "image": "hero", "price": 3200000, "usd": 39, "occasion": "birthday"},
  ];
  const save = () => {
    try {
      localStorage.setItem("namira-demo-v6", JSON.stringify(state));
    } catch {
      document.documentElement.dataset.storage = "unavailable";
    }
    window.dispatchEvent(new Event("shopchange"));
  };
  // Published sample prices from the UX acceptance scenarios, in USD.
  const usdPrices = {
    rose: { "red-small": 48, "red-large": 65, "white-small": 48, "white-large": 65 },
    fresh: { standard: 22 },
    cake: { standard: 10 },
    choc: { standard: 6 },
  };
  const usdPrice = (id, variant = "standard") => usdPrices[id]?.[variant] ?? (variant === "standard" ? catalog.find(p => p.id === id)?.usd : null) ?? null;
  const usd = (n) => new Intl.NumberFormat("fa-IR").format(n) + " دلار";
  const money = (n) => new Intl.NumberFormat("fa-IR").format(n) + " تومان";
  const productImage = (id) => window.NAMIRA_ASSETS[state.theme + "/" + id];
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
  const productCard = (p, heading = "h2") => {
    const usd = usdPrice(p.id, p.id === "rose" ? "red-small" : "standard");
    return `<article class="catalog-tile"><a href="/product/${p.slug}/" aria-label="سفارش ${escape(p.name)}">
      <img src="assets/gallery/${p.id}-full.webp" alt="${escape(p.name)}" loading="lazy">
      <div class="catalog-copy"><${heading}>${escape(p.name)}</${heading}><small lang="en" dir="ltr">${escape(p.english)}</small>
      <div class="catalog-prices"><strong>${money(p.price)}</strong><bdi dir="ltr">$${usd}</bdi></div>
      <span class="catalog-order">سفارش محصول</span></div></a></article>`;
  };
  return {
    state,
    catalog,
    save,
    draft(id, value) {
      state.drafts[id] = value;
      save();
    },
    add(lines) {
      for (const line of lines) {
        const old = state.cart.find(
          (x) => x.id === line.id && x.variant === line.variant,
        );
        if (old) old.qty += line.qty;
        else state.cart.push({ ...line });
      }
      save();
    },
    count: () => state.cart.reduce((n, x) => n + x.qty, 0),
    subtotal: () => state.cart.reduce((n, x) => n + x.qty * x.price, 0),
    usdPrice,
    usd,
    subtotalUsd() {
      let subtotal = 0;
      for (const item of state.cart) {
        const price = usdPrice(item.id, item.variant);
        if (price === null) return null;
        subtotal += item.qty * price;
      }
      return subtotal;
    },
    shippingUsd: () => state.checkout.city ? 4 : null,
    shipping: () =>
      state.cart.length
        ? state.checkout.city === "تهران"
          ? 150000
          : 300000
        : 0,
    money,
    image: productImage,
    productCard,
    product: (id) => catalog.find((x) => x.id === id),
  };
})();

// Set to null to display the evergreen homepage hero.
window.Shop.campaign = {
  title: "برای روز مادر",
  description: "از یک دسته‌گل تازه تا باکس رز ماندگار، هدیه‌ای برای مادر انتخاب کنید.",
  action: "مشاهده هدیه‌های مناسبتی",
  href: "/occasions/",
  image: "assets/f76301c34d04d7d4.jpg",
  alt: "دسته‌گل طبیعی با گل‌های صورتی",
};
