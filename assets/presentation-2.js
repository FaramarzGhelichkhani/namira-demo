(() => {
  const $ = (id) => document.getElementById(id),
    all = (s) => [...document.querySelectorAll(s)];
  const experiences = {
    static: ["A — Static Editorial", "عکاسی ثابت؛ مبنای مقایسه"],
    product: ["B — Interactive Product", "مدل مفهومی قابل چرخش"],
    art: ["C — The Timeless Bloom", "صحنه هنری سه‌بعدی مفهومی"],
  };
  let tab = "preview",
    technical = false,
    returnTab = "preview";
  window.applyClientMode = () => {
    try {
      let d = frame.contentDocument;
      if (!d?.head) return;
      let style = d.getElementById("client-presentation-style");
      if (!style) {
        style = d.createElement("style");
        style.id = "client-presentation-style";
        d.head.append(style);
      }
      style.textContent =
        !technical || document.body.classList.contains("immersive")
          ? ".demo-label,.toolbar{display:none!important}"
          : ".demo-label{display:none!important}.toolbar{display:flex!important}";
    } catch (e) {
      console.warn(e);
    }
  };
  window.applyClientMode();
  function selectTab(t) {
    tab = t;
    all("[data-tab]").forEach((x) =>
      x.setAttribute("aria-pressed", String(x.dataset.tab === t)),
    );
    $("previewControls").hidden = t !== "preview";
    stage.hidden = t !== "preview";
    for (let k of ["feedback"])
      $(k + "Panel").hidden = t !== k;
    if (t === "preview") {
      size();
    } else {
      
      window.scrollTo(0, 0);
    }
  }
  all("[data-tab]").forEach(
    (x) => (x.onclick = () => selectTab(x.dataset.tab)),
  );
  $("tech").onclick = () => {
    technical = !technical;
    $("tech").setAttribute("aria-pressed", String(technical));
    window.applyClientMode();
  };
  function immersive(on) {
    if (on) {
      returnTab = tab;
      selectTab("preview");
    }
    document.body.classList.toggle("immersive", on);
    $("exitImmersive").hidden = !on;
    window.applyClientMode();
    size();
    window.scrollTo(0, 0);
    if (!on && returnTab !== "preview") selectTab(returnTab);
  }
  $("immersive").onclick = () => immersive(true);
  $("exitImmersive").onclick = () => immersive(false);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("immersive"))
      immersive(false);
  });
  frame.addEventListener("load", () => {
    try {
      frame.contentDocument.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && document.body.classList.contains("immersive"))
          immersive(false);
      });
    } catch {}
  });
  $("browserfull").onclick = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else {
        immersive(true);
      }
    } catch {
      immersive(true);
    }
  };
  document.addEventListener("fullscreenchange", () => {
    $("browserfull").textContent = document.fullscreenElement
      ? "خروج از تمام‌صفحه"
      : "تمام‌صفحه مرورگر";
    size();
  });
  const form = $("reviewForm"),
    storageKey = "namira-client-review-5.5",
    state = $("reviewStatus");
  function getReview() {
    return {
      version: "NAMIRA Client Presentation 5.5",
      date: new Date().toISOString(),
      ...Object.fromEntries(new FormData(form)),
    };
  }
  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved) {
        for (let [k, v] of Object.entries(saved)) {
          if (form.elements.namedItem(k)) form.elements.namedItem(k).value = v;
        }
        state.textContent = "بازخورد قبلی این دستگاه بازیابی شد.";
      }
    } catch {}
  }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(getReview()));
      state.textContent =
        "بازخورد روی این دستگاه ذخیره شد؛ برای ارسال به طراح، فایل یا متن را دریافت کنید.";
      return true;
    } catch {
      state.textContent =
        "ذخیره محلی در این مرورگر ممکن نیست؛ فایل بازخورد را دریافت کنید.";
      return false;
    }
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    save();
  };
  restore();
  function report() {
    let r = getReview();
    return [
      "NAMIRA — Client feedback 5.5",
      "زمان: " + r.date,
      "نام: " + (r.reviewer || "—"),
      "تجربه: " + (experiences[r.experience]?.[0] || r.experience || "—"),
      "نظر کلی: " + r.decision,
      "صفحه اصلی: " + (r.home || "—"),
      "محصول و موبایل: " + (r.pdp || "—"),
      "هویت و تجربه سه‌بعدی: " + (r.notes || "—"),
    ].join("\n");
  }
  $("exportReview").onclick = () => {
    if (!form.reportValidity()) return;
    let url = URL.createObjectURL(
      new Blob(["\ufeff" + report()], { type: "text/plain;charset=utf-8" }),
    );
    let a = document.createElement("a");
    a.href = url;
    a.download = "NAMIRA_Client_Feedback.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    state.textContent = "فایل بازخورد آماده شد؛ آن را برای طراح ارسال کنید.";
  };
  $("copyReview").onclick = async () => {
    if (!form.reportValidity()) return;
    try {
      await navigator.clipboard.writeText(report());
      state.textContent = "متن بازخورد کپی شد.";
    } catch {
      let t = document.createElement("textarea");
      t.value = report();
      form.append(t);
      t.select();
      let ok = document.execCommand("copy");
      t.remove();
      state.textContent = ok
        ? "متن بازخورد کپی شد."
        : "کپی خودکار ممکن نیست؛ از دریافت فایل استفاده کنید.";
    }
  };
  $("clearReview").onclick = () => {
    form.reset();
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    state.textContent = "فرم پاک شد.";
  };
  // Stop running scene when leaving preview; its existing visibility observer handles ordinary scroll.
  all("[data-tab]").forEach((x) =>
    x.addEventListener("click", () => {
      if (x.dataset.tab !== "preview") {
        try {
          let b = frame.contentDocument.querySelector(".vd-play");
          if (b?.textContent === "توقف") b.click();
        } catch {}
      }
    }),
  );
})();
