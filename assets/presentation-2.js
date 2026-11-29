const CLIENT_SHOTS = {
  editorial_home_desktop: "assets/compare-editorial_home_desktop.jpg",
  editorial_pdp_desktop: "assets/compare-editorial_pdp_desktop.jpg",
  editorial_static_desktop: "assets/compare-editorial_static_desktop.jpg",
  editorial_product_desktop: "assets/compare-editorial_product_desktop.jpg",
  editorial_art_desktop: "assets/compare-editorial_art_desktop.jpg",
  editorial_home_mobile: "assets/compare-editorial_home_mobile.jpg",
  editorial_pdp_mobile: "assets/compare-editorial_pdp_mobile.jpg",
  editorial_static_mobile: "assets/compare-editorial_static_mobile.jpg",
  editorial_product_mobile: "assets/compare-editorial_product_mobile.jpg",
  editorial_art_mobile: "assets/compare-editorial_art_mobile.jpg",
  minimal_home_desktop: "assets/compare-minimal_home_desktop.jpg",
  minimal_pdp_desktop: "assets/compare-minimal_pdp_desktop.jpg",
  minimal_static_desktop: "assets/compare-minimal_static_desktop.jpg",
  minimal_product_desktop: "assets/compare-minimal_product_desktop.jpg",
  minimal_art_desktop: "assets/compare-minimal_art_desktop.jpg",
  minimal_home_mobile: "assets/compare-minimal_home_mobile.jpg",
  minimal_pdp_mobile: "assets/compare-minimal_pdp_mobile.jpg",
  minimal_static_mobile: "assets/compare-minimal_static_mobile.jpg",
  minimal_product_mobile: "assets/compare-minimal_product_mobile.jpg",
  minimal_art_mobile: "assets/compare-minimal_art_mobile.jpg",
  atelier_home_desktop: "assets/compare-atelier_home_desktop.jpg",
  atelier_pdp_desktop: "assets/compare-atelier_pdp_desktop.jpg",
  atelier_static_desktop: "assets/compare-atelier_static_desktop.jpg",
  atelier_product_desktop: "assets/compare-atelier_product_desktop.jpg",
  atelier_art_desktop: "assets/compare-atelier_art_desktop.jpg",
  atelier_home_mobile: "assets/compare-atelier_home_mobile.jpg",
  atelier_pdp_mobile: "assets/compare-atelier_pdp_mobile.jpg",
  atelier_static_mobile: "assets/compare-atelier_static_mobile.jpg",
  atelier_product_mobile: "assets/compare-atelier_product_mobile.jpg",
  atelier_art_mobile: "assets/compare-atelier_art_mobile.jpg",
  identity: "assets/13da167e7ca667b8.jpg",
};
(() => {
  const $ = (id) => document.getElementById(id),
    all = (s) => [...document.querySelectorAll(s)];
  const themes = {
    editorial: ["Editorial Luxury", "هنری، گرم و باوقار"],
    minimal: ["Contemporary Minimalism", "مدرن، دقیق و معماری‌محور"],
    atelier: ["Chromatic Atelier", "تیره، سینمایی و جسور"],
  };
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
    for (let k of ["compare", "identity", "feedback"])
      $(k + "Panel").hidden = t !== k;
    if (t === "preview") {
      size();
    } else {
      if (t === "compare") renderCompare();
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
  function live(t, p, d, v) {
    selectTab("preview");
    theme = t;
    page = p;
    dev = d;
    vd = v;
    family = "rose";
    jump = p === "home" && v !== "static";
    all("[data-vd]").forEach((x) =>
      x.setAttribute("aria-pressed", String(x.dataset.vd === vd)),
    );
    $("vdinfo").textContent = experiences[vd][1];
    load();
    if (
      p === "home" &&
      v === "static" &&
      $("compareKind").value === "experiences"
    ) {
      jump = true;
    }
    window.scrollTo(0, 0);
  }
  function renderCompare() {
    let k = $("compareKind").value,
      d = $("compareDev").value,
      p = $("comparePage").value,
      t = $("compareTheme").value;
    let byExp = k === "experiences";
    $("cmpPageWrap").hidden = byExp;
    $("cmpThemeWrap").hidden = !byExp;
    let dest = $("comparison");
    dest.replaceChildren();
    let options = byExp ? Object.entries(experiences) : Object.entries(themes);
    for (let [id, meta] of options) {
      let key = byExp ? `${t}_${id}_${d}` : `${id}_${p}_${d}`,
        imgsrc = CLIENT_SHOTS[key];
      let a = document.createElement("article");
      let h = document.createElement("h3");
      h.textContent = meta[0];
      let desc = document.createElement("p");
      desc.textContent = meta[1];
      a.append(h, desc);
      if (imgsrc) {
        let shot = document.createElement("button");
        shot.className = "shot";
        shot.setAttribute("aria-label", "بزرگنمایی " + meta[0]);
        let image = document.createElement("img");
        image.src = imgsrc;
        image.alt = meta[0] + " — " + (d === "mobile" ? "موبایل" : "دسکتاپ");
        shot.append(image);
        shot.onclick = () => {
          $("zoomTitle").textContent = meta[0];
          $("zoomImage").src = imgsrc;
          $("zoomDialog").showModal();
        };
        a.append(shot);
      } else {
        let note = document.createElement("p");
        note.textContent =
          "نمای تصویری در این نسخه موجود نیست؛ نمونه تعاملی قابل اجراست.";
        a.append(note);
      }
      let b = document.createElement("button");
      b.className = "live";
      b.textContent = "مشاهده تعاملی ↗";
      b.onclick = () => {
        live(byExp ? t : id, byExp ? "home" : p, d, byExp ? id : "static");
        if (byExp && id === "static") jump = true;
      };
      a.append(b);
      dest.append(a);
    }
  }
  for (let id of ["compareKind", "compareDev", "comparePage", "compareTheme"])
    $(id).onchange = renderCompare;
  $("closeZoom").onclick = () => $("zoomDialog").close();
  $("identityImage").src = CLIENT_SHOTS.identity;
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
      "تم: " + (themes[r.theme]?.[0] || r.theme || "—"),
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
