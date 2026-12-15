/*
 * Concept A — المجلة. Editorial homepage behaviour:
 * cover carousel, story spread with price chips, in-text price mentions, price lens drawer,
 * brand showcase ad, sponsored test-drive rail, visual stories, price guide, search, newsletter.
 */
(function () {
  'use strict';
  const H = window.HENA;
  const { price, pct, dir, esc, signedEGP, priceShort } = H.fmt;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const news = (id) => H.news.find((n) => n.id === id);

  /* ---------- 1. Cover ---------- */
  const COVER = [
    { news: 'n2', car: 'jetour_t2', img: 'desert_road.jpg' },
    { news: 'n1', car: 'tiggo7', img: 'showroom.jpg' },
    { news: 'n4', car: 'atto3', img: 'ev_charging.jpg' },
  ];
  const stage = $('#coverStage');
  const nextBox = $('#coverNext');
  stage.innerHTML = COVER.map((c, i) => {
    const n = news(c.news), car = H.car(c.car);
    return `<article class="cover-slide ${i === 0 ? 'is-on' : ''}" id="cover-${i}" role="tabpanel" aria-roledescription="slide" aria-label="${i + 1} من ${COVER.length}" ${i ? 'aria-hidden="true"' : ''}>
      ${H.imgTag(c.img, n.title, '', i === 0 ? 'loading="eager" fetchpriority="high"' : '')}
      <div class="cover-copy">
        <p class="cover-cat">${n.type}</p>
        <h1 class="cover-title"><a href="#" data-article="${n.id}">${n.title}</a></h1>
        <p class="cover-dek">${n.dek}</p>
        <p class="cover-by">${n.author}، ${n.time}، قراءة ${n.read} دقائق</p>
      </div>
      <button type="button" class="cover-lens" data-lens="${car.id}" aria-label="افتح عدسة السعر: ${esc(H.nameText(car))}">
        <span class="cl-label"><span>عدسة السعر</span>${H.demoData()}</span>
        <span class="cl-name">${H.name(car)}</span>
        <span class="cl-price">يبدأ من ${price(H.entry(car))}</span>
        <span class="cl-chg">${H.spark(H.history(car), { w: 110, h: 28 })}<span>${pct(car.chg30)} هذا الشهر</span></span>
      </button>
    </article>`;
  }).join('');
  nextBox.innerHTML = COVER.map((c, i) => `<button type="button" class="cn ${i === 0 ? 'is-on' : ''}" role="tab" aria-selected="${i === 0}" aria-controls="cover-${i}" data-go="${i}"><b>${news(c.news).cat}</b>${news(c.news).title}</button>`).join('');

  let cur = 0, timer = null, paused = reduced, t0 = 0;
  const DUR = 8000;
  function go(i) {
    cur = (i + COVER.length) % COVER.length;
    $$('.cover-slide', stage).forEach((s, k) => { s.classList.toggle('is-on', k === cur); s.toggleAttribute('aria-hidden', k !== cur); s.querySelectorAll('a,button').forEach((el) => (el.tabIndex = k === cur ? 0 : -1)); });
    $$('.cn', nextBox).forEach((b, k) => { b.classList.toggle('is-on', k === cur); b.setAttribute('aria-selected', k === cur); b.style.setProperty('--p', '0%'); });
    t0 = performance.now();
  }
  function tick(now) {
    if (!paused) {
      const p = Math.min(1, (now - t0) / DUR);
      $$('.cn', nextBox)[cur].style.setProperty('--p', p * 100 + '%');
      if (p >= 1) go(cur + 1);
    } else t0 = now - (parseFloat($$('.cn', nextBox)[cur].style.getPropertyValue('--p')) || 0) / 100 * DUR;
    timer = requestAnimationFrame(tick);
  }
  go(0);
  timer = requestAnimationFrame(tick);
  const pauseBtn = $('[data-cover="pause"]');
  const setPaused = (v) => { paused = v; pauseBtn.setAttribute('aria-pressed', v); pauseBtn.setAttribute('aria-label', v ? 'تشغيل التقليب التلقائي' : 'إيقاف التقليب التلقائي'); pauseBtn.textContent = v ? '▶' : '❚❚'; };
  setPaused(paused);
  nextBox.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
  $('[data-cover="next"]').addEventListener('click', () => go(cur + 1));
  $('[data-cover="prev"]').addEventListener('click', () => go(cur - 1));
  pauseBtn.addEventListener('click', () => setPaused(!paused));
  $('.cover').addEventListener('focusin', () => setPaused(true));

  /* ---------- 0. «الآن» strip: one headline at a time, pausable, still under reduced motion ---------- */
  const NOW = H.latest(() => true, 6);
  let nowI = 0, nowPaused = reduced, nowT = null;
  const nowBox = $('#nowItem');
  const showNow = () => { const n = NOW[nowI]; nowBox.innerHTML = `<button type="button" data-article="${n.id}"><span class="now-place">${n.place}</span>${n.title}</button><time>${n.time}</time>`; };
  const nowStep = (d) => { nowI = (nowI + d + NOW.length) % NOW.length; showNow(); };
  const nowLoop = () => { clearInterval(nowT); if (!nowPaused) nowT = setInterval(() => nowStep(1), 6000); };
  const nowPause = $('[data-now="pause"]');
  const setNowPaused = (v) => { nowPaused = v; nowPause.setAttribute('aria-pressed', v); nowPause.setAttribute('aria-label', v ? 'تشغيل تقليب الأخبار' : 'إيقاف تقليب الأخبار'); nowPause.textContent = v ? '▶' : '❚❚'; nowLoop(); };
  $('[data-now="next"]').addEventListener('click', () => { nowStep(1); setNowPaused(true); });
  $('[data-now="prev"]').addEventListener('click', () => { nowStep(-1); setNowPaused(true); });
  nowPause.addEventListener('click', () => setNowPaused(!nowPaused));
  $('.now').addEventListener('focusin', () => setNowPaused(true));
  showNow(); setNowPaused(nowPaused);

  /* ---------- 1b. Premium unit after the cover ---------- */
  const pr = H.ads.havalPremium;
  const prc = H.car(pr.car);
  $('#premium').innerHTML = `<p class="pr-strip"><span>المساحة الإعلانية المميزة للصفحة الرئيسية</span>${H.adLabel('إعلان')}</p>
    <div class="pr-body">
      <div class="pr-media">${H.imgTag(pr.img, '', 'pr-img')}</div>
      <div class="pr-copy">
        <p class="pr-brand"><bdi>${pr.advertiser}</bdi> <span>${prc.brand}</span></p>
        <b class="pr-head">${pr.headline}</b>
        <span class="pr-sub">${pr.sub}</span>
        <p class="pr-price">يبدأ من ${H.fmt.price(prc.trims[0].p)} ${H.demoData()}</p>
      </div>
      <div class="pr-actions">
        <button type="button" class="pr-cta" data-lead="test" data-car="${pr.car}" data-source="${pr.advertiser}">احجز تجربة قيادة</button>
        <button type="button" class="pr-cta pr-cta--ghost" data-lead="quote" data-car="${pr.car}" data-source="${pr.advertiser}">اطلب عرض سعر</button>
      </div>
    </div>`;

  /* ---------- 1c. Today's news: Egypt / World + vertical unit ---------- */
  const FEATURED = new Set(['n1', 'n2', 'n4', 'n3', 'n5', 'n6', 'n7']); // already on the cover or in this week's stories
  const todayList = (list) => list.map((n, i) => i === 0
    ? `<article class="td-lead"><a class="story-link" href="#" data-article="${n.id}">${H.imgTag(n.img, '', 'td-img')}<h4 class="td-title">${n.title}</h4></a><p class="td-meta"><span>${n.cat}</span><time>${n.time}</time></p></article>`
    : `<article class="td-row"><a class="story-link" href="#" data-article="${n.id}"><h4 class="td-title">${n.title}</h4></a><p class="td-meta"><span>${n.cat}</span><time>${n.time}</time></p></article>`).join('');
  $('#todayEg').innerHTML = todayList(H.latest((n) => n.region === 'eg' && !FEATURED.has(n.id) && n.sec !== 'drive' && n.sec !== 'guide', 5));
  $('#todayWorld').innerHTML = todayList(H.latest((n) => n.region === 'world', 5));
  const sv = H.ads.sealVertical;
  $('#vadA').innerHTML = `<div class="vad-a-in"><p>${H.adLabel('إعلان')}</p>${H.imgTag(sv.img, '', 'vad-a-img')}
    <p class="vad-a-brand"><bdi>${sv.advertiser}</bdi></p><h4>${sv.headline}</h4><p class="vad-a-sub">${sv.sub}</p>
    <button type="button" data-lead="test" data-car="${sv.car}" data-source="${sv.advertiser}">${sv.cta}</button></div>`;

  /* ---------- 2b. Makers, dealers, launches + sponsored launch ---------- */
  $('#indMakers').innerHTML = H.latest((n) => n.sec === 'makers', 4).map((n) => `<li><a class="story-link" href="#" data-article="${n.id}"><span class="im-place">${n.place}</span><h4>${n.title}</h4></a><p class="td-meta"><time>${n.time}</time></p></li>`).join('');
  const kl = H.ads.sportageLaunch;
  $('#indLaunch').innerHTML = H.latest((n) => n.sec === 'launch' && !n.cars.includes(kl.car), 3).map((n) => { const c = n.cars.length ? H.car(n.cars[0]) : null; return `<article class="il">
      <a class="story-link" href="#" data-article="${n.id}">${H.imgTag(n.img, '', 'il-img')}<p class="st-cat">${n.type}، ${n.place}</p><h4>${n.title}</h4></a>
      ${c ? `<div class="st-prices">${chips([c.id])}</div>` : ''}</article>`; }).join('') + `<article class="il il--ad">
      <p class="il-adtop">${H.adLabel('إطلاق برعاية')}<bdi>${kl.advertiser}</bdi></p>
      ${H.imgTag(kl.img, '', 'il-img')}<h4>${kl.headline}</h4><p class="il-sub">${kl.sub}</p>
      <button type="button" data-lead="quote" data-car="${kl.car}" data-source="${kl.advertiser}">${kl.cta}</button></article>`;

  /* ---------- 5b. EVs and technology ---------- */
  $('#evGrid').innerHTML = H.latest((n) => n.sec === 'ev' && n.id !== 'n4', 4).map((n) => `<article class="evc">
      <a class="story-link" href="#" data-article="${n.id}">${H.imgTag(n.img, '', 'evc-img')}<p class="st-cat">${n.type}، ${n.place}</p><h3 class="evc-title">${n.title}</h3></a>
      <p class="td-meta"><time>${n.time}</time></p></article>`).join('');

  /* ---------- 6b. Section-break ad + 6c. price bulletin ---------- */
  const eb = H.ads.eadoBreak;
  $('#sbreak').innerHTML = `<p class="sb-label">${H.adLabel('إعلان')}</p>${H.imgTag(eb.img, '', 'sb-img')}
    <div class="sb-copy"><bdi class="sb-brand">${eb.advertiser}</bdi><b>${eb.headline}</b><span>${eb.sub}</span></div>
    <button type="button" data-lead="test" data-car="${eb.car}" data-source="${eb.advertiser}">${eb.cta}</button>`;
  const BK = { up: 'زيادة', down: 'خفض', offer: 'عرض', new: 'إطلاق' };
  $('#blList').innerHTML = [...H.priceLog].sort((a, b) => a.ago - b.ago).slice(0, 6).map((p) => { const c = H.car(p.car); return `<li class="bl bl-${p.kind}">
      <p class="bl-kind">${BK[p.kind]}<time>${p.time}</time></p>
      <button type="button" class="bl-car" data-lens="${c.id}">${H.name(c)}</button>
      <p class="bl-delta">${p.delta ? signedEGP(p.delta) : 'سعر جديد'}</p>
      <p class="bl-note">${p.note}. يبدأ الآن من ${price(H.entry(c))}.</p>
      <button type="button" class="bl-read" data-article="${p.news}">الخبر</button></li>`; }).join('');

  /* ---------- 2. Stories spread ---------- */
  function chips(ids) { return ids.map(H.car).map((c) => `<button type="button" class="pchip" data-lens="${c.id}">${H.name(c)} <span>${priceShort(H.entry(c))}</span> <span class="t-${dir(c.chg30)}">${pct(c.chg30)}</span></button>`).join('') + H.demoData(); }
  const story = (n, lead) => `<article class="story ${lead ? 'st-lead' : ''}">
      <a class="story-link" href="#" data-article="${n.id}" tabindex="-1" aria-hidden="true">${H.imgTag(n.img, '', 'st-img')}</a>
      <div>
        <p class="st-cat">${n.type}</p>
        <a class="story-link" href="#" data-article="${n.id}"><h3 class="st-title">${n.title}</h3></a>
        <p class="st-dek">${n.dek}</p>
        <p class="st-meta">${n.author}، ${n.time}</p>
        <div class="st-prices">${chips(n.cars)}</div>
      </div>
    </article>`;
  $('#storiesGrid').innerHTML = story(news('n3'), true) + `<div class="st-side">${['n5', 'n6', 'n7'].map((id) => story(news(id))).join('')}</div>`;

  /* ---------- 3. In-text price mentions (hover preview, click opens the lens) ---------- */
  let pop = null;
  function showPop(btn) {
    hidePop();
    const c = H.car(btn.dataset.car);
    pop = document.createElement('div');
    pop.className = 'pm-pop';
    pop.setAttribute('role', 'tooltip');
    pop.id = 'pm-pop';
    pop.innerHTML = `<p class="pp-name">${H.name(c)}</p><p class="pp-price">يبدأ من ${price(H.entry(c))}</p>
      <p class="pp-row">${H.spark(H.history(c), { w: 120, h: 30 })}<span>${pct(c.chg30)} هذا الشهر</span></p>
      <p class="pp-row"><span>${c.trims.length} فئات</span>${H.demoData()}</p>
      <p class="pp-hint">اضغط لفتح عدسة السعر</p>`;
    document.body.appendChild(pop);
    const r = btn.getBoundingClientRect();
    pop.style.top = window.scrollY + r.bottom + 10 + 'px';
    pop.style.left = Math.max(16, Math.min(window.innerWidth - 316, r.left + r.width / 2 - 150)) + 'px';
    btn.setAttribute('aria-describedby', 'pm-pop');
  }
  function hidePop() { if (pop) { pop.remove(); pop = null; } $$('.pm[aria-describedby]').forEach((b) => b.removeAttribute('aria-describedby')); }
  $$('.pm').forEach((b) => {
    b.addEventListener('mouseenter', () => showPop(b));
    b.addEventListener('focus', () => showPop(b));
    b.addEventListener('mouseleave', hidePop);
    b.addEventListener('blur', hidePop);
    b.dataset.lens = b.dataset.car;
  });

  /* ---------- 4. Brand showcase (illustrative ad) ---------- */
  const sc = H.ads.jetourShowcase;
  $('#showcase').innerHTML = `
    <div class="sc-bar">${H.adLabel('إعلان')}<span>مساحة عرض الماركة: يظهر مرة واحدة في الصفحة، بعيداً عن نص القصص</span><button type="button" class="sc-close" data-hide-ad>إخفاء الإعلان</button></div>
    <div class="sc-body">
      ${H.imgTag(sc.img, '')}
      <div class="sc-copy">
        <p class="sc-brand">${sc.advertiser.toUpperCase()}</p>
        <p class="sc-headline">${sc.headline}</p>
        <p class="sc-sub">${sc.sub}</p>
        <div class="sc-actions">
          <button type="button" class="sc-btn sc-btn--ghost" data-lens="${sc.car}">الفئات والأسعار</button>
          <button type="button" class="sc-btn" data-lead="test" data-car="${sc.car}" data-source="عرض ماركة Jetour">${sc.cta}</button>
        </div>
      </div>
    </div>`;
  $('[data-hide-ad]').addEventListener('click', () => {
    $('#showcase').innerHTML = `<div class="sc-bar">${H.adLabel('إعلان')}<span>تم إخفاء الإعلان.</span><button type="button" class="sc-close" data-restore-ad>إظهاره مجدداً</button></div>`;
    $('[data-restore-ad]').addEventListener('click', () => location.reload());
  });

  /* ---------- 5. Test drives rail (sponsored section) ---------- */
  $('#drivesSponsor').innerHTML = `${H.adLabel('برعاية')}<b>HYUNDAI</b>`;
  const DRIVES = [
    { car: 'tucson', news: 'n8', verdict: 'أهدأ مقصورة في الفئة، والاستهلاك الحقيقي قريب من المعلن.' },
    { car: 'jetour_t2', news: 'n2', verdict: 'قوية خارج الطريق، لكن الاستهلاك في المدينة مرتفع.' },
    { car: 'austral', news: 'n9', verdict: 'الهجين الخفيف يصنع فرقاً حقيقياً في الزحام.' },
    { car: 'seal', news: 'n11', verdict: 'تسارع مدهش، والسؤال الوحيد هو شبكة الشحن.' },
    { car: 'sportage', news: 'n1', verdict: 'متوازنة في كل شيء، والفئة الوسطى هي الأذكى شراءً.' },
    { car: 'elantra', news: 'n5', verdict: 'سيدان عائلية ناضجة تحتفظ بقيمتها جيداً.' },
  ];
  $('#drivesRail').innerHTML = DRIVES.map((d) => {
    const c = H.car(d.car);
    return `<article class="drive">
      ${H.imgTag(c.img, H.nameText(c))}
      <div class="drive-in">
        <p class="drive-score"><strong><bdi class="num">${c.rating.toFixed(1)}</bdi></strong><span>من 10، تقييم فريق التحرير</span></p>
        <h3>${H.name(c)}</h3>
        <p class="drive-verdict">${d.verdict}</p>
        <div class="drive-foot"><button type="button" class="drive-read" data-article="${d.news}">اقرأ التجربة</button><button type="button" class="pchip" data-lens="${c.id}">${priceShort(H.entry(c))}</button></div>
      </div>
    </article>`;
  }).join('');
  const rail = $('#drivesRail');
  const step = () => rail.querySelector('.drive').getBoundingClientRect().width + 28;
  // RTL: scrolling "forward" moves toward negative scrollLeft
  $$('[data-rail]').forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: (b.dataset.rail === 'next' ? -1 : 1) * step(), behavior: reduced ? 'auto' : 'smooth' })));
  rail.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); rail.scrollBy({ left: (e.key === 'ArrowLeft' ? -1 : 1) * step(), behavior: 'auto' }); } });

  /* ---------- 6. Visual stories + video ---------- */
  $('#visualRow').innerHTML = H.stories.map((s) => `<button type="button" class="vs" data-story="${s.id}" aria-label="شاهد القصة المصوّرة: ${esc(s.title)}">${H.imgTag(s.cover, '')}<i>${s.slides.map(() => '<em></em>').join('')}</i><span>${s.title}</span></button>`).join('');
  $('#videoStrip').innerHTML = H.videos.map((v) => `<button type="button" class="vid" data-video="${v.id}"><span class="vid-th">${H.imgTag(v.poster, '')}</span><span><span class="vid-t">${v.title}</span><span class="vid-m"><bdi>${v.kind}</bdi>، <bdi class="num">${v.dur}</bdi></span></span></button>`).join('');

  function openStory(id) {
    const s = H.stories.find((x) => x.id === id);
    let i = 0, raf = null, start = 0;
    const SLIDE = 4500;
    const m = H.openModal(`<div class="sv"></div><p class="sv-title">${s.title}</p><div class="sv-bars">${s.slides.map(() => '<span><b></b></span>').join('')}</div><p class="sv-text" aria-live="polite"></p><div class="sv-nav"><button type="button" data-sv="-1">السابق</button><button type="button" data-sv="1">التالي</button></div>`, { label: 'قصة مصوّرة: ' + s.title, cls: 'h-modal--story' });
    const show = (k) => {
      if (k >= s.slides.length) { H.closeModal(); return; }
      i = Math.max(0, k);
      $('.sv', m).innerHTML = H.imgTag(s.slides[i].img, '');
      $('.sv-text', m).textContent = s.slides[i].text;
      $$('.sv-bars b', m).forEach((b, j) => (b.style.width = j < i ? '100%' : '0%'));
      start = performance.now();
    };
    const loop = (now) => {
      if (!document.body.contains(m)) return;
      const p = Math.min(1, (now - start) / SLIDE);
      const bar = $$('.sv-bars b', m)[i];
      if (bar) bar.style.width = p * 100 + '%';
      if (p >= 1 && !reduced) show(i + 1);
      raf = requestAnimationFrame(loop);
    };
    m.addEventListener('click', (e) => { const b = e.target.closest('[data-sv]'); if (b) show(i + +b.dataset.sv); });
    m.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(i + 1); if (e.key === 'ArrowRight') show(i - 1); });
    show(0);
    raf = requestAnimationFrame(loop);
  }
  function openVideo(id) {
    const v = H.videos.find((x) => x.id === id);
    const m = H.openModal(`<div class="vp-screen">${H.imgTag(v.poster, '')}<button type="button" class="vp-play" aria-label="تشغيل المعاينة">▶</button></div>
      <div class="vp-bar"><span class="vp-time"><bdi class="num">00:00</bdi></span><span class="vp-track"><b></b></span><bdi class="num">${v.dur}</bdi></div>
      <div class="vp-info"><h2>${v.title}</h2><p>${v.kind}. معاينة توضيحية: في المنصة الفعلية يُعرض الفيديو من مكتبة HENA أو يوتيوب.</p></div>`, { label: v.title, cls: 'h-modal--video' });
    let t = 0, iv = null;
    const [mm, ss] = v.dur.split(':').map(Number);
    const total = mm * 60 + ss;
    $('.vp-play', m).addEventListener('click', (e) => {
      const b = e.currentTarget;
      if (iv) { clearInterval(iv); iv = null; b.textContent = '▶'; return; }
      b.textContent = '❚❚';
      iv = setInterval(() => {
        if (!document.body.contains(m)) { clearInterval(iv); return; }
        t = Math.min(total, t + 1);
        $('.vp-track b', m).style.width = (t / total) * 100 + '%';
        $('.vp-time', m).innerHTML = `<bdi class="num">${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}</bdi>`;
      }, 250);
    });
  }

  /* ---------- 7. Price guide ---------- */
  const brands = [...new Set(H.cars.map((c) => c.brandEn))];
  let brand = 'Chery';
  function renderGuide() {
    $('#pgBrands').innerHTML = brands.map((b) => {
      const n = H.cars.filter((c) => c.brandEn === b).length;
      return `<button type="button" class="pg-b" role="tab" aria-selected="${b === brand}" data-brand="${b}"><bdi>${b}</bdi><small>(<bdi class="num">${n}</bdi>)</small></button>`;
    }).join('');
    $('#pgModels').innerHTML = H.cars.filter((c) => c.brandEn === brand).map((c) => `
      <button type="button" class="pg-row" data-lens="${c.id}">
        ${H.imgTag(c.img, '')}
        <span><h3>${H.name(c)}</h3><p>${H.BODY[c.body]}، ${H.POWER[c.power]}، ${c.trims.length} فئات</p><p>${price(H.entry(c))} إلى ${price(H.top(c))}</p></span>
        <span class="pg-chg">${H.spark(H.history(c), { w: 96, h: 30 })}<span class="t-${dir(c.chg30)}">${pct(c.chg30)}</span><small>هذا الشهر</small></span>
      </button>`).join('');
  }
  $('#pgBrands').addEventListener('click', (e) => { const b = e.target.closest('[data-brand]'); if (b) { brand = b.dataset.brand; renderGuide(); $(`[data-brand="${brand}"]`).focus(); } });
  renderGuide();

  /* ---------- 8. Tail ---------- */
  $('#popList').innerHTML = ['n8', 'n3', 'n16', 'n6', 'n15'].map((id) => `<li><button type="button" data-article="${id}">${news(id).title}</button></li>`).join('');
  const ins = H.ads.insurance;
  $('#native').innerHTML = `<div class="native-top">${H.adLabel('محتوى مدعوم')}<span>من ${ins.advertiser}</span></div>
    ${H.imgTag(ins.img, '')}<h3>${ins.headline}</h3><p>${ins.dek}</p><button type="button" data-sponsored>اقرأ الدليل</button>`;
  $('[data-sponsored]').addEventListener('click', () => H.toast('محتوى مدعوم توضيحي: صفحة الدليل خارج نطاق العرض.'));
  $('#newsletter').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $('#nlEmail'), msg = $('.nl-msg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim())) { msg.textContent = 'اكتب بريداً إلكترونياً صحيحاً، مثل name@example.com.'; inp.focus(); return; }
    msg.textContent = 'تم الاشتراك. ستصلك النشرة صباح الخميس (محاكاة للعرض).';
    inp.value = '';
  });

  /* ---------- Price lens drawer ---------- */
  const lens = $('#lens');
  let scrim = null, lensOpener = null;
  function lensChart(c) {
    const h = H.history(c), W = 456, Ht = 170, P = { t: 14, r: 8, b: 26, l: 78 };
    const min = Math.min(...h) * 0.985, max = Math.max(...h) * 1.015;
    const x = (i) => W - P.r - (i / 11) * (W - P.r - P.l); // RTL: January on the right, December on the left
    const y = (v) => P.t + (1 - (v - min) / (max - min)) * (Ht - P.t - P.b);
    const d = h.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const ticks = [min, (min + max) / 2, max].map((v) => `<text class="lc-axis" x="${P.l - 8}" y="${y(v) + 4}" text-anchor="start" direction="rtl">${(v / 1e6).toFixed(2)} مليون</text>`).join('');
    const months = [0, 3, 6, 9, 11].map((i) => `<text class="lc-axis" x="${x(i)}" y="${Ht - 6}" text-anchor="middle">${H.months[i]}</text>`).join('');
    const hits = h.map((v, i) => `<rect class="lc-hit" x="${x(i) - 18}" y="0" width="36" height="${Ht}" data-i="${i}"/>`).join('');
    return `<div class="lens-chart"><svg viewBox="0 0 ${W} ${Ht}" role="img" aria-label="تاريخ سعر الفئة الأولى خلال 2026: من ${H.fmt.num(h[0]).replace(/<[^>]+>/g, '')} إلى ${H.fmt.num(h[11]).replace(/<[^>]+>/g, '')} جنيه">
      <path class="lc-area" d="${d} L${x(11)},${Ht - P.b} L${x(0)},${Ht - P.b} Z"/>
      <path class="lc-line" d="${d}"/>${ticks}${months}
      <circle class="lc-dot" cx="${x(11)}" cy="${y(h[11])}" r="5"/>${hits}</svg><span class="lc-tip" hidden></span></div>`;
  }
  function openLens(id, opener) {
    const c = H.car(id);
    lensOpener = opener || document.activeElement;
    const others = H.cars.filter((x) => x.id !== c.id && (x.body === c.body || Math.abs(H.entry(x) - H.entry(c)) < 250000)).slice(0, 6);
    const related = H.news.filter((n) => n.cars.includes(c.id)).slice(0, 3);
    lens.innerHTML = `
      <div class="lens-head">${H.imgTag(c.img, H.nameText(c))}<button type="button" class="lens-close" aria-label="إغلاق عدسة السعر">×</button></div>
      <div class="lens-in">
        <p class="lens-tag"><span>عدسة السعر</span>${H.demoData()}</p>
        <h2 id="lens-title">${H.name(c)}</h2>
        <p class="lens-from">${c.brand}، ${H.BODY[c.body]}، ${c.assembly}</p>
        <p class="lens-price">${price(H.entry(c))}</p>
        <div class="lens-chg">
          <p><strong class="t-${dir(c.chg30)}">${signedEGP(H.change30EGP(c))}</strong>آخر تغيير، ديسمبر</p>
          <p><strong class="t-${dir(c.chg365)}">${pct(c.chg365)}</strong>منذ يناير 2026</p>
        </div>
        <h3>تاريخ السعر خلال العام</h3>
        ${lensChart(c)}
        <h3>الفئات</h3>
        <table class="trims"><thead><tr><th>الفئة</th><th>السعر</th></tr></thead><tbody>${c.trims.map((t) => `<tr><td><bdi>${t.n}</bdi></td><td>${price(t.p)}</td></tr>`).join('')}</tbody></table>
        <h3>أهم المواصفات</h3>
        <div class="lens-specs"><p><b>${c.engine}</b>المحرك</p><p><b><bdi class="num">${c.hp}</bdi> حصان</b>القوة</p><p><b><bdi>${c.trans}</bdi></b>ناقل الحركة</p></div>
        <h3>قارن بسرعة</h3>
        <div class="lens-cmp"><label class="sr-only" for="lensCmp">اختر سيارة للمقارنة</label><select id="lensCmp">${others.map((o) => `<option value="${o.id}">${esc(H.nameText(o))}</option>`).join('')}</select><div id="lensCmpOut"></div></div>
        ${related.length ? `<h3>كتبنا عنها</h3><div class="lens-related">${related.map((n) => `<button type="button" data-article="${n.id}">${n.title}</button>`).join('')}</div>` : ''}
        <div class="lens-cta"><button type="button" data-lead="quote" data-car="${c.id}">اطلب أفضل سعر</button><button type="button" data-lead="test" data-car="${c.id}">احجز تجربة قيادة</button></div>
        <div class="lens-dealer"><p>${H.adLabel('عرض وكيل')}</p><b>${H.dealers[(c.id.length + c.hp) % H.dealers.length]}</b><span>${H.name(c)} متاحة للحجز. الشروط والتوافر لدى الوكيل.</span><button type="button" data-lead="dealer" data-car="${c.id}" data-source="${H.dealers[(c.id.length + c.hp) % H.dealers.length]}">تواصل مع الوكيل</button></div>
        <p class="lens-legal">كل الأرقام في هذه البطاقة توضيحية لأغراض العرض، وليست أسعاراً رسمية من الوكيل أو الشركة المصنعة.</p>
      </div>`;
    const renderCmp = () => {
      const o = H.car($('#lensCmp').value);
      if (!o) return;
      const row = (label, a, b, fmt, lowerBetter) => {
        const better = a === b ? 0 : (lowerBetter ? a < b : a > b) ? 1 : 2;
        return `<tr><th>${label}</th><td class="${better === 1 ? 'better' : ''}">${fmt(a)}</td><td class="${better === 2 ? 'better' : ''}">${fmt(b)}</td></tr>`;
      };
      $('#lensCmpOut').innerHTML = `<table><thead><tr><th></th><th>${H.name(c)}</th><th>${H.name(o)}</th></tr></thead><tbody>
        ${row('يبدأ من', H.entry(c), H.entry(o), priceShort, true)}
        ${row('التغير الشهري', c.chg30, o.chg30, (v) => pct(v), true)}
        ${row('القوة', c.hp, o.hp, (v) => `<bdi class="num">${v}</bdi> حصان`, false)}
        ${row('تقييم التحرير', c.rating, o.rating, (v) => `<bdi class="num">${v.toFixed(1)}</bdi>`, false)}
      </tbody></table>`;
    };
    $('#lensCmp').addEventListener('change', renderCmp);
    renderCmp();
    const tip = $('.lc-tip', lens), svg = $('.lens-chart svg', lens), hist = H.history(c);
    $$('.lc-hit', lens).forEach((r) => r.addEventListener('mouseenter', () => {
      const i = +r.dataset.i, box = svg.getBoundingClientRect(), wrap = svg.parentElement.getBoundingClientRect();
      tip.hidden = false;
      tip.innerHTML = `${H.months[i]}: ${price(hist[i])}`;
      const cx = (+r.getAttribute('x') + 18) / 456 * box.width;
      tip.style.right = (box.width - cx) - (wrap.width - box.width) + 'px';
    }));
    svg.addEventListener('mouseleave', () => (tip.hidden = true));
    $('.lens-close', lens).addEventListener('click', closeLens);
    if (!scrim) { scrim = document.createElement('div'); scrim.className = 'lens-scrim'; scrim.addEventListener('click', closeLens); document.body.appendChild(scrim); }
    lens.setAttribute('aria-hidden', 'false');
    lens.setAttribute('role', 'dialog');
    lens.setAttribute('aria-labelledby', 'lens-title');
    lens.scrollTop = 0;
    requestAnimationFrame(() => { lens.classList.add('is-open'); $('.lens-close', lens).focus(); });
    document.body.classList.add('modal-open');
  }
  function closeLens() {
    lens.classList.remove('is-open');
    lens.setAttribute('aria-hidden', 'true');
    if (scrim) { scrim.remove(); scrim = null; }
    document.body.classList.remove('modal-open');
    if (lensOpener && lensOpener.focus) lensOpener.focus();
  }

  /* ---------- Search ---------- */
  const search = $('#search'), sInput = $('#searchInput'), sRes = $('#searchResults');
  const norm = (s) => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  function runSearch() {
    const q = norm(sInput.value.trim());
    if (!q) { sRes.innerHTML = '<p class="sr-empty">جرّب: توسان، كهربائية، سبعة مقاعد، شيري.</p>'; return; }
    const cars = H.cars.filter((c) => norm(`${c.brand} ${c.brandEn} ${c.model} ${H.BODY[c.body]} ${H.POWER[c.power]}`).includes(q));
    const arts = H.news.filter((n) => norm(`${n.title} ${n.dek} ${n.cat}`).includes(q));
    if (!cars.length && !arts.length) { sRes.innerHTML = `<p class="sr-empty">لا نتائج لـ «${esc(sInput.value)}». جرّب اسم ماركة أو فئة، مثل: SUV أو هيونداي.</p>`; return; }
    sRes.innerHTML = cars.slice(0, 5).map((c) => `<button type="button" class="sr-item" data-lens="${c.id}">${H.imgTag(c.img, '')}<span><b>${H.name(c)}</b><small>سيارة، يبدأ من ${price(H.entry(c))}</small></span>${H.demoData()}</button>`).join('')
      + arts.slice(0, 5).map((n) => `<button type="button" class="sr-item" data-article="${n.id}">${H.imgTag(n.img, '')}<span><b>${n.title}</b><small>${n.type}، ${n.time}</small></span><span></span></button>`).join('');
  }
  const openSearch = () => { search.hidden = false; document.body.classList.add('modal-open'); sInput.focus(); runSearch(); };
  const closeSearch = () => { search.hidden = true; document.body.classList.remove('modal-open'); $('[data-open-search]').focus(); };
  $('[data-open-search]').addEventListener('click', openSearch);
  $('[data-close-search]').addEventListener('click', closeSearch);
  sInput.addEventListener('input', runSearch);

  /* ---------- Global delegation ---------- */
  document.addEventListener('click', (e) => {
    const lensBtn = e.target.closest('[data-lens]');
    if (lensBtn) { e.preventDefault(); if (!search.hidden) closeSearch(); openLens(lensBtn.dataset.lens, lensBtn); return; }
    const art = e.target.closest('[data-article]');
    if (art) { e.preventDefault(); if (!search.hidden) closeSearch(); if (lens.classList.contains('is-open')) closeLens(); H.articlePreview(art.dataset.article); return; }
    const lead = e.target.closest('[data-lead]');
    if (lead) { e.preventDefault(); H.leadForm(lead.dataset.car, lead.dataset.lead, lead.dataset.source || ''); return; }
    const st = e.target.closest('[data-story]');
    if (st) { openStory(st.dataset.story); return; }
    const vd = e.target.closest('[data-video]');
    if (vd) openVideo(vd.dataset.video);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (document.querySelector('.h-modal')) return;
    if (lens.classList.contains('is-open')) closeLens();
    else if (!search.hidden) closeSearch();
  });
})();
