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
  const catalog = [
    {
      id: "rose",
      name: "باکس رز نامیرا",
      price: 4000000,
      image: "rose",
      category: "preserved",
      slug: "preserved-rose-box",
    },
    {
      id: "fresh",
      name: "دسته گل طبیعی",
      price: 1800000,
      image: "bouquet",
      category: "fresh",
      slug: "natural-bouquet",
    },
    {
      id: "cake",
      name: "کیک شکلاتی",
      price: 800000,
      image: "cake",
      category: "cake",
      slug: "chocolate-cake",
    },
    {
      id: "choc",
      name: "شکلات هدیه",
      price: 400000,
      image: "chocolate",
      category: "choc",
      slug: "gift-chocolate",
    },
  ];
  const save = () => {
    try {
      localStorage.setItem("namira-demo-v6", JSON.stringify(state));
    } catch {
      document.documentElement.dataset.storage = "unavailable";
    }
    window.dispatchEvent(new Event("shopchange"));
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
    shipping: () =>
      state.cart.length
        ? state.checkout.city === "تهران"
          ? 150000
          : 300000
        : 0,
    money: (n) => new Intl.NumberFormat("fa-IR").format(n) + " تومان",
    image(id) {
      return window.NAMIRA_ASSETS[state.theme + "/" + id];
    },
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
