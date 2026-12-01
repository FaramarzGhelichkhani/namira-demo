(() => {
  document.body.classList.add('editorial-v2');
  document.title = 'نامیرا | بوتیک گل و هدیه';

  const hero = document.querySelector('main .hero');
  hero.className = 'editorial-opening';
  hero.innerHTML = `
    <span class="editorial-kicker" lang="en" dir="ltr">NAMIRA · THE ART OF GIVING</span>
    <h1>گل و هدیه، به روایت نامیرا</h1>
    <p>برای لحظه‌هایی که ماندگار می‌شوند.</p>`;

  const campaigns = {
    '/flowers/bouquets/': ['bouquets', 'دسته‌گل', 'A GARDEN, GATHERED', 'تکه‌ای از باغ، برای تو', 'دسته‌گلی از شیپوری سفید، رز هلویی و آنتوریوم زرشکی روی صندلی چوبی'],
    '/flowers/flower-boxes/': ['boxes', 'باکس گل', 'FLOWERS IN A BOX', 'یک قاب از زیبایی', 'باکس مخملی گل با رزهای صورتی و گل‌های زرشکی بر پایه سنگی'],
    '/preserved-flowers/': ['preserved', 'گل نامیرا', 'BEAUTY THAT STAYS', 'زیبایی، ماندگار می‌شود', 'باکس گل رز قرمز نامیرا با روبان زرشکی در نور آفتاب'],
    '/gifts/cakes/': ['cakes', 'کیک', 'A SWEET OCCASION', 'به شیرینیِ با هم بودن', 'کیک شکلاتی با میوه‌های قرمز بر پایه نقره‌ای و پارچه زرشکی'],
    '/gifts/chocolates/': ['chocolates', 'شکلات', 'LITTLE INDULGENCES', 'جزئیات کوچکِ دوست‌داشتن', 'جعبه باز شکلات‌های دست‌ساز و روبان طلایی بر پارچه برنزی'],
    '/collections/luxury/': ['luxury', 'گل لوکس', 'THE SIGNATURE COLLECTION', 'گل‌آرایی، در قامت یک اثر', 'چیدمان مجسمه‌گون شاخه‌ها، شیپوری و آنتوریوم در گلدان سرامیکی'],
    '/flowers/vases/': ['luxury', 'گل و گلدان', 'OBJECTS & BLOOMS', 'طبیعت، در خانهٔ شما', 'گلدان سرامیکی با ترکیب هنری گل‌ها و شاخه‌های طبیعی']
  };

  const types = document.querySelector('#types');
  const collectionSection = types.closest('section');
  collectionSection.classList.add('editorial-collections');
  collectionSection.setAttribute('aria-labelledby', 'collections-title');
  collectionSection.querySelector('h2').id = 'collections-title';
  types.className = 'editorial-campaigns';

  // Scenario controls rebuild the original categories. Enhance their links in place
  // so category routes, optional categories and the original homepage stay intact.
  function decorateCampaigns() {
    Array.from(types.children).forEach((link, index) => {
      if (link.dataset.campaign) return;
      const campaign = campaigns[link.getAttribute('href')];
      if (!campaign) return;
      const [image, title, caption, line, alt] = campaign;
      link.dataset.campaign = image;
      link.className = 'editorial-campaign';
      link.setAttribute('aria-label', `مشاهده ${title}`);
      link.innerHTML = `
        <img src="assets/campaigns/${image}.webp" alt="${alt}" width="1536" height="1024" ${index === 0 ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"'} decoding="async">
        <span class="campaign-caption" lang="en" dir="ltr">${caption}</span>
        <div class="campaign-copy"><h3>${title}</h3><p>${line}</p><span class="campaign-action">مشاهده مجموعه <span aria-hidden="true">←</span></span></div>
        <span class="campaign-number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>`;
    });
  }
  decorateCampaigns();
  new MutationObserver(decorateCampaigns).observe(types, { childList: true });

  document.querySelector('#featured-title').textContent = 'منتخب‌های نامیرا';
  document.querySelectorAll('main img').forEach(image => {
    if (!image.hasAttribute('fetchpriority')) image.loading = 'lazy';
  });
})();
