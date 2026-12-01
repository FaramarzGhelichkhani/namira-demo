(() => {
  document.body.classList.add('editorial-v2');
  document.title = 'نامیرا | بوتیک گل و هدیه';
  const hero = document.querySelector('main .hero');
  hero.className = 'editorial-opening';
  hero.innerHTML = `
    <div class="editorial-copy"><span class="editorial-kicker">بوتیک گل و هدیه نامیرا</span>
      <h1>برای لحظه‌ای<br>که ماندگار می‌شود.</h1>
      <p>گل‌های نامیرا، گل‌های تازه و هدیه‌هایی با سلیقهٔ شما.</p>
      <a class="editorial-link" href="/collections/luxury/">کشف کالکشن نامیرا <span aria-hidden="true">↙</span></a>
    </div>
    <figure class="editorial-cover"><img src="assets/d4e9b3bc21e59582.jpg" alt="تصویر مفهومی کالکشن نامیرا با گل‌های آنتوریوم زرشکی" fetchpriority="high"><figcaption lang="en" dir="ltr">NAMIRA — THE ART OF GIVING</figcaption></figure>`;
  const story = document.createElement('section');
  story.className = 'editorial-stories';
  story.setAttribute('aria-label', 'کالکشن‌های گل نامیرا');
  story.innerHTML = `
    <a class="editorial-story story-preserved" href="/preserved-flowers/"><img src="assets/d508d5db0cf50f42.jpg" alt="باکس رز قرمز نامیرا با روبان زرشکی" loading="lazy" width="800" height="800"><div><span lang="en" dir="ltr">PRESERVED FLOWERS</span><h2>زیبایی، ماندگار می‌شود</h2><p>گل‌های نامیرا <span aria-hidden="true">←</span></p></div></a>
    <a class="editorial-story story-fresh" href="/flowers/bouquets/"><img src="assets/3c9c46cb5bb2d4b8.jpg" alt="دسته‌گل رز صورتی و گل‌های کرم در نور طبیعی" loading="lazy" width="800" height="800"><div><span lang="en" dir="ltr">FRESH FLOWERS</span><h2>تکه‌ای از یک باغ</h2><p>دسته‌گل‌های تازه <span aria-hidden="true">←</span></p></div></a>`;
  hero.after(story);
  document.querySelector('#featured-title').textContent = 'منتخب‌های بوتیک';
  const featured = document.querySelector('#featured').closest('section');
  story.after(featured);
  document.querySelectorAll('main img').forEach(image => {
    if (!image.hasAttribute('fetchpriority')) image.loading = 'lazy';
  });
})();
