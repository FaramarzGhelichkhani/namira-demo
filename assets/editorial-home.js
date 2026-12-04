(() => {
  document.body.classList.add('editorial-v2');
  document.title = 'نامیرا | بوتیک گل و هدیه';
  // Keep navigation in the page flow above the opening film.
  const storeHeader = document.querySelector('.n-header');
  if (storeHeader) {
    const opening = document.createElement('section');
    opening.className = 'namira-film';
    opening.setAttribute('aria-label', 'ورودی نامیرا');
    opening.innerHTML = `
      <video class="namira-film__video" muted loop playsinline preload="none" aria-hidden="true"></video>
      <div class="namira-film__content">
        <div class="namira-film__brand" lang="en" dir="ltr">NAMIRA</div>
        <h1 class="namira-film__name">بوتیک گل و هدیهٔ نامیرا</h1>
      </div>
      <button class="namira-film__continue" type="button">کشف مجموعه‌ها <span aria-hidden="true">↓</span></button>`;
    const banner = document.querySelector('.n-demo');
    storeHeader.after(opening);
    if (banner) opening.after(banner);
    const measureHeader = () => document.body.style.setProperty('--intro-header-height', storeHeader.offsetHeight + 'px');
    measureHeader();
    new ResizeObserver(measureHeader).observe(storeHeader);
    const video = opening.querySelector('video');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const portrait = window.matchMedia('(orientation: portrait)');
    let filmVisible = false;
    const updatePlayback = () => {
      if (!filmVisible || document.hidden || reducedMotion.matches || navigator.connection?.saveData) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };
    const selectFilm = () => {
      const file = portrait.matches ? 'garden-after-rain-portrait' : 'garden-after-rain';
      video.poster = 'assets/' + file + '.webp';
      video.src = 'assets/' + file + '.mp4';
      updatePlayback();
    };
    selectFilm();
    portrait.addEventListener('change', selectFilm);
    new IntersectionObserver(([entry]) => {
      filmVisible = entry.isIntersecting;
      updatePlayback();
    }).observe(opening);
    document.addEventListener('visibilitychange', updatePlayback);
    reducedMotion.addEventListener('change', updatePlayback);
    const updateGlass = () => storeHeader.classList.toggle('over-film', opening.getBoundingClientRect().bottom > storeHeader.getBoundingClientRect().top + 1);
    new ResizeObserver(updateGlass).observe(opening);
    updateGlass();
    window.addEventListener('scroll', updateGlass, {passive:true});
    opening.querySelector('button').addEventListener('click', () => {
      document.querySelector('.editorial-collections')?.scrollIntoView({
        behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start'
      });
    });
  }


  const hero = document.querySelector('main .hero');
  hero.className = 'editorial-opening';
  hero.remove();

  const campaigns = {
    '/flowers/bouquets/': ['home-bouquet-wide', 'دسته‌گل', 'A GARDEN, GATHERED', 'تکه‌ای از باغ، برای تو', 'مدل در کنار دسته‌گلی هنری از گل‌های رنگارنگ'],
    '/flowers/flower-boxes/': ['home-box-wide', 'باکس گل', 'FLOWERS IN A BOX', 'یک قاب از زیبایی', 'باکس زرشکی گل با رزهای صورتی روشن روی میز سنگی'],
    '/preserved-flowers/': ['editorial-preserved', 'گل نامیرا', 'BEAUTY THAT STAYS', 'زیبایی، ماندگار می‌شود', 'مدل با باکس رز نامیرا'],
    '/gifts/cakes/': ['cakes', 'کیک', 'A SWEET OCCASION', 'به شیرینیِ با هم بودن', 'کیک شکلاتی با میوه‌های قرمز بر پایه نقره‌ای و پارچه زرشکی'],
    '/gifts/chocolates/': ['chocolates', 'شکلات', 'LITTLE INDULGENCES', 'جزئیات کوچکِ دوست‌داشتن', 'جعبه باز شکلات‌های دست‌ساز و روبان طلایی بر پارچه برنزی'],
    '/collections/luxury/': ['editorial-vase', 'گل لوکس', 'THE SIGNATURE COLLECTION', 'گل‌آرایی، در قامت یک اثر', 'مدل کنار گلدان مجسمه‌گون گل'],
    '/flowers/vases/': ['editorial-vase', 'گل و گلدان', 'OBJECTS & BLOOMS', 'طبیعت، در خانهٔ شما', 'مدل کنار گلدان گل‌آرایی شده']
  };

  const types = document.querySelector('#types');
  const collectionSection = types.closest('section');
  collectionSection.classList.add('editorial-collections');
  collectionSection.setAttribute('aria-labelledby', 'collections-title');
  collectionSection.querySelector('h2').id = 'collections-title';
  collectionSection.querySelector('.heading h2').textContent = 'محصولات';
  const productHeading = collectionSection.querySelector('.heading h2');
  collectionSection.querySelector('.heading > a[href="/products/"]').remove();
  productHeading.insertAdjacentHTML('afterend', '<span class="section-english" lang="en" dir="ltr">THE COLLECTIONS</span>');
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

  const featuredSection = document.querySelector('#featured').closest('section');
  const occasionSection = featuredSection.nextElementSibling;
  occasionSection.classList.add('editorial-occasions');
  occasionSection.querySelector('.heading h2').textContent = 'مناسبت‌ها';
  occasionSection.querySelector('.heading a').remove();
  occasionSection.querySelector('.heading h2').insertAdjacentHTML('afterend', '<span class="section-english" lang="en" dir="ltr">MOMENTS TO CELEBRATE</span>');
  occasionSection.querySelector('.twocol').className = 'occasion-gallery';
  occasionSection.querySelector('.occasion-gallery').innerHTML = `
    <a href="/occasions/birthday/" aria-label="هدیه تولد"><img src="assets/campaigns/editorial-birthday.webp" alt="مدل با دسته گل برای جشن تولد" loading="lazy" width="1536" height="1024"><strong>تولد</strong></a>
    <a href="/occasions/love/" aria-label="هدیه عاشقانه و سالگرد"><img src="assets/campaigns/editorial-love.webp" alt="مدل با دسته رز قرمز" loading="lazy" width="1536" height="1024"><strong>عاشقانه و سالگرد</strong></a>
    <a href="/occasions/funeral/" aria-label="گل و هدیه برای مراسم ختم"><img src="assets/campaigns/editorial-sympathy.webp" alt="گل‌آرایی سفید برای مراسم ختم" loading="lazy" width="1536" height="1024"><strong>مراسم ختم</strong></a>
    <a href="/occasions/mothers-day/" aria-label="هدیه روز مادر"><img src="assets/campaigns/editorial-mother.webp" alt="دسته گل هدیه برای روز مادر" loading="lazy" width="1536" height="1024"><strong>روز مادر</strong></a>`;
  for (let section = occasionSection.nextElementSibling; section; section = section.nextElementSibling) {
    section.classList.add('editorial-trimmed');
    section.setAttribute('aria-hidden', 'true');
    section.inert = true;
  }
  const featuredProducts = document.querySelector('#featured');
  function simplifyProductLinks() {
    featuredProducts.querySelectorAll('.catalog-tile a').forEach(link => {
      const title = link.querySelector('h3')?.textContent;
      if (title) link.setAttribute('aria-label', `مشاهده ${title}`);
    });
  }
  simplifyProductLinks();
  new MutationObserver(simplifyProductLinks).observe(featuredProducts, { childList: true, subtree: true });
  const occasions = document.querySelector('.editorial-occasions');
  featuredSection.before(occasions);
  document.querySelector('#featured-title').textContent = 'منتخب‌های نامیرا';
  document.querySelectorAll('main img').forEach(image => {
    if (!image.hasAttribute('fetchpriority')) image.loading = 'lazy';
  });
})();

