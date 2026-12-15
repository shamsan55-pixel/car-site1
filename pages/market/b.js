/*
 * Concept B — مؤشر السوق. Market bulletin behaviour:
 * written weekly reading with live figures, HENA price index, price-range map with budget filter,
 * movers, price-history explorer with market signals and dealer offers, segment small multiples,
 * sponsored installment calculator, analysis list, price finder.
 * All figures derive from the illustrative data in shared/js/data.js.
 */
(function () {
  'use strict';
  const H = window.HENA;
  const { num, price, pct, dir, esc, signedEGP, priceShort } = H.fmt;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cars = H.cars;
  const plain = (html) => html.replace(/<[^>]+>/g, '');

  $$('[data-demo]').forEach((el) => (el.outerHTML = H.demoData('كل الأرقام توضيحية')));

  /* ---------- illustrative editorial context ---------- */
  const WHY = {
    austral: 'عروض نهاية العام على الفئة الأولى، مع وصول منافسين هجينين جدد.',
    atto3: 'المنافسة بين الطرازات الكهربائية تضغط على الأسعار منذ الصيف.',
    tiggo7: 'خفض ثانٍ خلال ثلاثة أشهر، بعد وصول دفعة جديدة من المصنع.',
    seal: 'السيدان الكهربائية تتبع اتجاه الفئة كلها نحو الانخفاض.',
    coolray: 'تقارب سعرها مع المنافسين المحليين التجميع دفع إلى تعديل.',
    mg_zs: 'خصم على الفئة الأولى لمواجهة منافسة Tiggo 4 Pro.',
    qashqai: 'الفئة الهجينة الخفيفة تفقد جزءاً من علاوتها السعرية.',
    jetour_x70: 'سبعة مقاعد بسعر منافس، والوكيل يركز على حجم المبيعات.',
    jetour_t2: 'دفعة جديدة بتجهيزات إضافية رفعت سعر الفئة الأولى.',
    octavia: 'التجميع المحلي لم يمنع زيادة طفيفة في التكلفة.',
    elantra: 'الطلب ثابت على الفئة الأولى، والوكيل لم يطرح خصومات.',
    corolla: 'سعر ثابت للشهر الثالث مع محدودية الحصص المستوردة.',
    xtrail: 'لا تغيير هذا الشهر بعد زيادة في الربع الثالث.',
    arrizo5: 'أرخص سيدان أوتوماتيك في القائمة حافظت على سعرها.',
  };
  const SIGNALS = [
    { car: 'tiggo7', m: 9, t: 'خفض أول على الفئة الأولى', news: 'n1' },
    { car: 'tiggo7', m: 11, t: 'خفض ثانٍ مع وصول دفعة جديدة', news: 'n1' },
    { car: 'austral', m: 6, t: 'تجربة الاستهلاك الحقيقي في المدينة', news: 'n9' },
    { car: 'austral', m: 11, t: 'عروض نهاية العام', news: 'n9' },
    { car: 'atto3', m: 4, t: 'توسع محطات الشحن السريع', news: 'n4' },
    { car: 'atto3', m: 10, t: 'منافسة كهربائية جديدة', news: 'n11' },
    { car: 'seal', m: 7, t: 'تجربة القيادة الأولى في مصر', news: 'n11' },
    { car: 'corolla', m: 3, t: 'ثبات السعر رغم موجة التخفيضات', news: 'n5' },
    { car: 'corolla', m: 11, t: 'الجيل الجديد في اختبارات الطرق', news: 'n32' },
    { car: 'atto3', m: 11, t: 'تحديث أسعار الفئتين', news: 'n16' },
    { car: 'octavia', m: 11, t: 'زيادة لفئة Ambition', news: 'n18' },
    { car: 'eado', m: 11, t: 'الإطلاق الرسمي في مصر', news: 'n15' },
    { car: 'coolray', m: 11, t: 'عروض نهاية العام وتجربة القيادة', news: 'n30' },
    { car: 'jolion', m: 10, t: 'تجربة الهجين الكامل على الدائري', news: 'n26' },
    { car: 'duster', m: 11, t: 'الكشف عن داستر الهجينة', news: 'n21' },
    { car: 'p2008', m: 11, t: 'النسخة المحدثة تصل الشهر المقبل', news: 'n24' },
    { car: 'tucson', m: 8, t: 'اختبار 10,000 كم', news: 'n8' },
    { car: 'jetour_t2', m: 10, t: 'دفعة جديدة بتجهيزات إضافية', news: 'n2' },
    { car: 'mg_zs', m: 11, t: 'مقارنة فئة المليون جنيه', news: 'n3' },
    { car: 'tiggo4', m: 8, t: 'توسع التجميع المحلي', news: 'n7' },
    { car: 'tiggo4', m: 11, t: 'مقارنة فئة المليون جنيه', news: 'n3' },
    { car: 'jolion', m: 8, t: 'توسع التجميع المحلي', news: 'n7' },
    { car: 'sportage', m: 11, t: 'موسم الخصومات في الـSUV', news: 'n1' },
    { car: 'elantra', m: 4, t: 'السيدان التي تثبت أسعارها', news: 'n5' },
    { car: 'sunny', m: 11, t: 'خطة رفع المكون المحلي', news: 'n20' },
    { car: 'xtrail', m: 7, t: 'دليل السبعة مقاعد', news: 'n6' },
    { car: 'jetour_x70', m: 7, t: 'دليل السبعة مقاعد', news: 'n6' },
  ];

  /* ---------- 1. Weekly reading (numbers computed from the data) ---------- */
  const down = cars.filter((c) => c.chg30 < 0);
  const avg30 = cars.reduce((s, c) => s + c.chg30, 0) / cars.length;
  const [biggest, second] = [...cars].sort((a, b) => a.chg30 - b.chg30);
  const suvs = cars.filter((c) => c.body === 'suv' && H.entry(c) < 2000000);
  const suvAvg = suvs.reduce((s, c) => s + c.chg30, 0) / suvs.length;
  const fig = (html, d) => `<span class="fig t-${d}">${html}</span>`;
  const carlink = (c) => `<button type="button" class="carlink" data-explore="${c.id}">${H.nameText(c)}</button>`;
  $('#leadBody').innerHTML = `
    <p>انخفض سعر الفئة الأولى في ${fig(num(down.length), 'flat')} موديلاً من أصل ${num(cars.length)} نتابعها هذا الشهر، بمتوسط حركة ${fig(pct(avg30), dir(avg30))} للسوق كله. الحركة ليست موزعة بالتساوي: سيارات الـSUV تحت المليونين جنيه تراجعت بمتوسط ${fig(pct(suvAvg), 'down')}، وهي الفئة التي يتنافس فيها أكبر عدد من الماركات الصينية والكورية.</p>
    <p>أكبر انخفاض كان من نصيب ${carlink(biggest)} بنسبة ${fig(pct(biggest.chg30), 'down')}، أي نحو ${fig(signedEGP(H.change30EGP(biggest)), 'down')} على الفئة الأولى. ويتبعها ${carlink(second)} بنسبة ${fig(pct(second.chg30), 'down')} مع عروض نهاية العام على الفئة الأولى. وفي الفئة الكهربائية تضغط المنافسة على الأسعار منذ الصيف.</p>
    <p>في المقابل، حافظت ${carlink(H.car('corolla'))} على سعرها للشهر الثالث، وارتفعت ${carlink(H.car('elantra'))} بنسبة ${fig(pct(H.car('elantra').chg30), 'up')}. محدودية الحصص المستوردة والطلب الثابت يجعلان الوكلاء أقل حاجة إلى الخصم.</p>
    <p>ماذا يعني ذلك لك؟ إذا كنت تبحث عن SUV عائلية، فالتفاوض الآن أسهل مما كان عليه في الصيف. أما السيدان اليابانية فلا تنتظر منها خصماً قريباً.</p>`;

  /* ---------- HENA index ---------- */
  const idxSeries = (list) => {
    const base = list.reduce((s, c) => s + H.history(c)[0], 0);
    return H.months.map((_, i) => (list.reduce((s, c) => s + H.history(c)[i], 0) / base) * 100);
  };
  const idx = idxSeries(cars);
  const idxChg = idx[11] - idx[10];
  $('#idxCount').textContent = cars.length;
  $('#idxValue').innerHTML = `<strong><bdi class="num">${idx[11].toFixed(1)}</bdi></strong><span>نقطة في ديسمبر<br><b>${pct((idx[11] / idx[10] - 1) * 100)}</b> عن نوفمبر</span>`;
  (() => {
    const W = 410, Ht = 140, P = { t: 8, b: 22, r: 4, l: 34 };
    const min = Math.min(99, ...idx) - 0.5, max = Math.max(...idx) + 0.5;
    const x = (i) => W - P.r - (i / 11) * (W - P.l - P.r);
    const y = (v) => P.t + (1 - (v - min) / (max - min)) * (Ht - P.t - P.b);
    const d = idx.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
    $('#idxChart').innerHTML = `<svg viewBox="0 0 ${W} ${Ht}" role="img" aria-label="المؤشر من 100 في يناير إلى ${idx[11].toFixed(1)} في ديسمبر">
      <line class="ix-base" x1="${P.l}" x2="${W - P.r}" y1="${y(100)}" y2="${y(100)}"/>
      <text x="${P.l - 6}" y="${y(100) + 4}" text-anchor="start">100</text>
      <path class="ix-line" d="${d}"/>
      <circle class="ix-dot" cx="${x(11)}" cy="${y(idx[11])}" r="4.5"/>
      ${[0, 5, 11].map((i) => `<text x="${x(i)}" y="${Ht - 4}" text-anchor="middle">${H.months[i]}</text>`).join('')}
    </svg>`;
  })();

  /* ---------- Leaderboard ad ---------- */
  const mg = H.ads.mgBanner;
  $('#leader').innerHTML = `${H.imgTag(mg.img, '')}
    <div class="leader-copy"><b>${mg.headline}</b><span>${mg.sub} يبدأ من ${price(H.entry(H.car('mg_zs')))} (سعر توضيحي)</span></div>
    <div class="leader-side">${H.adLabel('إعلان')}<button type="button" data-explore="mg_zs">${mg.cta}</button></div>`;

  /* ---------- Index sponsorship (fictional sponsor; editorial method unchanged) ---------- */
  $('#idxSponsor').innerHTML = `${H.adLabel('برعاية')}<span>${H.ads.indexSponsor.advertiser} <small>(جهة خيالية)</small></span>`;

  /* ---------- News: shared rendering. A news line always carries the price moves it touches ---------- */
  const moves = (n, max = 3) => n.cars.slice(0, max).map(H.car).filter(Boolean)
    .map((c) => `<button type="button" class="mchip t-${dir(c.chg30)}" data-explore="${c.id}" title="افتح تاريخ السعر">${H.name(c)} ${pct(c.chg30)}</button>`).join('');
  const meta = (n) => `<span class="nm-place nm-${n.region}">${n.place}</span><span>${n.cat}</span><time>${n.time}</time>`;

  // First-viewport wire: 8 newest items, any section
  $('#wireList').innerHTML = H.latest(() => true, 8).map((n) => `<li>
      <p class="wire-meta">${meta(n)}</p>
      <button type="button" class="wire-t" data-article="${n.id}">${n.title}</button>
    </li>`).join('');

  // Market news with tabs
  const TABS = [
    { k: 'all', t: 'الكل', f: () => true },
    { k: 'eg', t: 'مصر', f: (n) => n.region === 'eg' },
    { k: 'world', t: 'العالم', f: (n) => n.region === 'world' },
    { k: 'makers', t: 'مصنعون ووكلاء', f: (n) => n.sec === 'makers' },
    { k: 'launch', t: 'إطلاقات', f: (n) => n.sec === 'launch' },
    { k: 'prices', t: 'أسعار وعروض', f: (n) => n.sec === 'prices' },
    { k: 'ev', t: 'كهربائية وتكنولوجيا', f: (n) => n.sec === 'ev' },
  ];
  let tab = 'all', expanded = false;
  $('#newsTabs').innerHTML = TABS.map((t) => `<button type="button" role="tab" id="tab-${t.k}" aria-selected="${t.k === tab}" tabindex="${t.k === tab ? 0 : -1}" data-tab="${t.k}">${t.t}</button>`).join('');
  const nat = H.ads.fixproNative;
  const nativeCard = `<article class="nf-native">
      <p class="nf-native-top">${H.adLabel('محتوى مدعوم')}<span>من ${nat.advertiser} (جهة خيالية)</span></p>
      ${H.imgTag(nat.img, '', 'nf-native-img')}
      <div><h3>${nat.headline}</h3><p>${nat.dek}</p>
      <button type="button" data-lead="quote" data-car="tiggo7" data-source="${nat.advertiser} (جهة خيالية)">احجز موعد فحص</button></div>
    </article>`;
  function renderNews() {
    const f = TABS.find((t) => t.k === tab).f;
    const list = H.latest((n) => f(n) && n.sec !== 'guide');
    const shown = expanded ? list : list.slice(0, 9);
    const [first, ...rest] = shown;
    const row = (n) => `<article class="nf-row">
        <p class="nf-meta">${meta(n)}</p>
        <h3><button type="button" data-article="${n.id}">${n.title}</button></h3>
        ${n.cars.length ? `<p class="nf-moves">${moves(n)}</p>` : ''}
      </article>`;
    $('#newsFeed').setAttribute('aria-labelledby', 'tab-' + tab);
    $('#newsFeed').innerHTML = !first ? '<p class="nf-empty">لا توجد أخبار في هذا القسم الآن.</p>' : `
      <article class="nf-lead">
        ${H.imgTag(first.img, '', 'nf-lead-img')}
        <div>
          <p class="nf-meta">${meta(first)}</p>
          <h3><button type="button" data-article="${first.id}">${first.title}</button></h3>
          <p class="nf-dek">${first.dek}</p>
          ${first.cars.length ? `<p class="nf-moves">${moves(first)}</p>` : ''}
        </div>
      </article>
      <div class="nf-rows">${rest.slice(0, 4).map(row).join('')}${rest.length > 3 ? nativeCard : ''}${rest.slice(4).map(row).join('')}</div>
      ${list.length > 9 ? `<button type="button" class="nf-more" data-more aria-expanded="${expanded}">${expanded ? 'عرض أقل' : `عرض كل الأخبار (${list.length})`}</button>` : ''}`;
  }
  $('#newsTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]'); if (!b) return;
    tab = b.dataset.tab; expanded = false;
    $$('[data-tab]').forEach((x) => { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; });
    renderNews();
  });
  $('#newsTabs').addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const bs = $$('[data-tab]'); let i = bs.findIndex((x) => x.dataset.tab === tab);
    i = e.key === 'Home' ? 0 : e.key === 'End' ? bs.length - 1 : (i + (e.key === 'ArrowLeft' ? 1 : -1) + bs.length) % bs.length; // RTL: left = next
    e.preventDefault(); bs[i].focus(); bs[i].click();
  });
  $('#newsFeed').addEventListener('click', (e) => { if (e.target.closest('[data-more]')) { expanded = !expanded; renderNews(); } });
  renderNews();

  // Vertical unit beside the news (sticky within the section)
  const va = H.ads.australVertical;
  $('#vadB').innerHTML = `<div class="vad-in">
      <p class="vad-top">${H.adLabel('إعلان')}</p>
      ${H.imgTag(va.img, '', 'vad-img')}
      <p class="vad-brand"><bdi>${va.advertiser}</bdi></p>
      <h3>${va.headline}</h3><p>${va.sub}</p>
      <p class="vad-price">يبدأ من ${price(H.entry(H.car(va.car)))} ${H.demoData()}</p>
      <button type="button" data-lead="quote" data-car="${va.car}" data-source="${va.advertiser}">${va.cta}</button>
    </div>`;

  /* ---------- Price announcements log ---------- */
  const KIND = { up: 'زيادة', down: 'خفض', offer: 'عرض وكيل', new: 'سعر إطلاق' };
  $('#plogTable').innerHTML = `<caption class="sr-only">إعلانات الأسعار والعروض، الأحدث أولاً</caption>
    <thead><tr><th scope="col">الموديل</th><th scope="col">النوع</th><th scope="col">التغيير</th><th scope="col">السعر الحالي يبدأ من</th><th scope="col">متى</th><th scope="col"><span class="sr-only">الخبر</span></th></tr></thead>
    <tbody>${[...H.priceLog].sort((a, b) => a.ago - b.ago).map((p) => { const c = H.car(p.car); return `<tr class="pk-${p.kind}">
      <th scope="row"><button type="button" class="pl-car" data-explore="${c.id}">${H.name(c)}</button></th>
      <td><span class="pl-kind">${KIND[p.kind]}</span> <small>${p.note}</small></td>
      <td class="pl-delta">${p.delta ? signedEGP(p.delta) : '<span class="pl-new">جديد</span>'}</td>
      <td>${price(H.entry(c))}</td>
      <td class="pl-time">${p.time}</td>
      <td><button type="button" class="pl-read" data-article="${p.news}">الخبر</button></td>
    </tr>`; }).join('')}</tbody>`;
  // Contextual dealer unit: tied to the newest offer row, labelled as an ad
  const ctxCar = H.car(H.priceLog.slice().sort((a, b) => a.ago - b.ago).find((p) => p.kind === 'offer').car);
  $('#ctxAd').innerHTML = `<p class="ctx-top">${H.adLabel('عرض وكيل')}<span>مرتبط بـ${H.name(ctxCar)}</span></p>
    ${H.imgTag(ctxCar.img, '', 'ctx-img')}
    <h3>${H.dealers[1]}</h3>
    <p>${H.name(ctxCar)} متاحة للحجز في صالة العرض. تفاصيل العرض والشروط لدى الوكيل.</p>
    <button type="button" data-lead="quote" data-car="${ctxCar.id}" data-source="${H.dealers[1]}">اطلب عرض سعر</button>
    <p class="ctx-note">الإعلان لا يؤثر على ترتيب السجل أو أرقامه.</p>`;

  /* ---------- 2. Price map ---------- */
  const MIN = 600000, MAX = 3300000;
  const pos = (p) => ((p - MIN) / (MAX - MIN)) * 100;
  const SEGS = [
    { k: 'all', t: 'كل الفئات', f: () => true },
    { k: 'suv', t: 'SUV', f: (c) => c.body === 'suv' },
    { k: 'crossover', t: 'كروس أوفر', f: (c) => c.body === 'crossover' },
    { k: 'sedan', t: 'سيدان', f: (c) => c.body === 'sedan' },
    { k: 'electrified', t: 'كهربائي وهجين', f: (c) => c.power !== 'petrol' },
  ];
  const state = { seg: 'all', sort: 'price', budget: 1500000 };
  $('#mapFilter').innerHTML = SEGS.map((s) => `<button type="button" data-seg="${s.k}" aria-pressed="${s.k === state.seg}">${s.t}</button>`).join('');
  function renderMap() {
    const seg = SEGS.find((s) => s.k === state.seg);
    let list = cars.filter(seg.f);
    list.sort(state.sort === 'price' ? (a, b) => H.entry(a) - H.entry(b) : (a, b) => a.chg30 - b.chg30);
    const inBudget = list.filter((c) => H.entry(c) <= state.budget);
    const cheapest = inBudget.length ? [...inBudget].sort((a, b) => a.chg30 - b.chg30)[0] : null;
    $('#budgetOut').innerHTML = price(state.budget);
    $('#mapSummary').innerHTML = inBudget.length
      ? `<strong>${num(inBudget.length)}</strong> من ${num(list.length)} سيارات تبدأ داخل ميزانيتك. ${cheapest && cheapest.chg30 < 0 ? `أكبر انخفاض بينها: ${H.name(cheapest)} ${pct(cheapest.chg30)}.` : ''}`
      : `لا توجد سيارة في هذه الفئة تبدأ تحت ${price(state.budget)}. حرّك الميزانية لأعلى أو اختر فئة أخرى.`;
    const ticks = [1000000, 1500000, 2000000, 2500000, 3000000];
    $('#ladder').innerHTML = `
      <div class="ld-axis" aria-hidden="true">${ticks.map((t) => `<span style="right:${pos(t)}%"><em>${priceShort(t)}</em></span>`).join('')}
        <div class="ld-budget" style="width:${pos(state.budget)}%"><em>ميزانيتك</em></div></div>
      ${list.map((c) => {
        const d = dir(c.chg30);
        const prev = H.history(c)[10];
        return `<button type="button" class="ld-row t-${d} ${H.entry(c) > state.budget ? 'is-out' : ''}" data-explore="${c.id}" aria-label="${esc(H.nameText(c))}: من ${plain(price(H.entry(c)))} إلى ${plain(price(H.top(c)))}، ${plain(pct(c.chg30))} هذا الشهر">
          <span class="ld-name">${H.name(c)}<small>${H.BODY[c.body]}</small></span>
          <span class="ld-track">
            <span class="ld-ghost" style="right:${pos(prev)}%" title="سعر الشهر الماضي"></span>
            <span class="ld-bar" style="right:${pos(H.entry(c))}%;width:${pos(H.top(c)) - pos(H.entry(c))}%"></span>
            <span class="ld-price" style="right:${pos(H.top(c))}%">${priceShort(H.entry(c))} إلى ${priceShort(H.top(c))}</span>
          </span>
          <span class="ld-chg t-${d}">${pct(c.chg30)}</span>
        </button>`;
      }).join('')}
      <p class="ld-legend"><span><i style="background:var(--plate)"></i>انخفض هذا الشهر</span><span><i style="background:var(--rust)"></i>ارتفع</span><span><i style="background:var(--ink)"></i>ثابت</span><span><i style="background:var(--graphite);width:2px;height:14px;opacity:.5"></i>سعر الشهر الماضي</span></p>`;
  }
  $('#mapFilter').addEventListener('click', (e) => { const b = e.target.closest('[data-seg]'); if (!b) return; state.seg = b.dataset.seg; $$('[data-seg]').forEach((x) => x.setAttribute('aria-pressed', x === b)); renderMap(); });
  $$('[data-sort]').forEach((b) => b.addEventListener('click', () => { state.sort = b.dataset.sort; $$('[data-sort]').forEach((x) => x.setAttribute('aria-pressed', x === b)); renderMap(); }));
  $('#budget').addEventListener('input', (e) => { state.budget = +e.target.value; renderMap(); });
  renderMap();

  /* ---------- 3. Movers ---------- */
  const moverItem = (c) => `<li class="t-${dir(c.chg30)}">
      <div class="mv-head"><span class="mv-pct">${pct(c.chg30)}</span><button type="button" data-explore="${c.id}">${H.name(c)}</button></div>
      <p class="mv-why">${WHY[c.id] || 'حركة محدودة بدون تغيير في التجهيزات.'} <bdi>${signedEGP(H.change30EGP(c))}</bdi> على الفئة الأولى.</p>
      <span class="mv-spark">${H.spark(H.history(c), { w: 130, h: 40 })}<span>آخر 12 شهراً</span></span>
    </li>`;
  $('#mvDown').innerHTML = [...cars].sort((a, b) => a.chg30 - b.chg30).slice(0, 5).map(moverItem).join('');
  $('#mvUp').innerHTML = cars.filter((c) => c.chg30 >= 0).sort((a, b) => b.chg30 - a.chg30).slice(0, 5).map(moverItem).join('');

  /* ---------- 4. Explorer ---------- */
  const ex = { a: 'tiggo7', b: '', range: 12 };
  const opts = cars.map((c) => `<option value="${c.id}">${esc(H.nameText(c))}</option>`).join('');
  $('#exA').innerHTML = opts;
  $('#exB').innerHTML += opts;
  function renderExplorer() {
    $('#exA').value = ex.a; $('#exB').value = ex.b;
    const A = H.car(ex.a), B = ex.b && ex.b !== ex.a ? H.car(ex.b) : null;
    const from = 12 - ex.range;
    const ha = H.history(A).slice(from), hb = B ? H.history(B).slice(from) : [];
    const months = H.months.slice(from);
    const all = ha.concat(hb);
    const W = 980, Ht = 400, P = { t: 30, r: 16, b: 36, l: 96 };
    const lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.12 || hi * 0.03;
    const min = lo - pad, max = hi + pad;
    const n = ha.length - 1;
    const x = (i) => W - P.r - (i / n) * (W - P.l - P.r);
    const y = (v) => P.t + (1 - (v - min) / (max - min)) * (Ht - P.t - P.b);
    const path = (h) => h.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
    const gridVals = [0, 0.25, 0.5, 0.75, 1].map((t) => min + (max - min) * t);
    const sigs = SIGNALS.filter((s) => (s.car === A.id || (B && s.car === B.id)) && s.m >= from).sort((p, q) => p.m - q.m);
    $('#exChart').innerHTML = `<svg viewBox="0 0 ${W} ${Ht}" role="img" aria-label="تاريخ سعر ${esc(H.nameText(A))}${B ? ' مقارنة مع ' + esc(H.nameText(B)) : ''}">
      <g class="grid">${gridVals.map((v) => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${P.l - 12}" y="${y(v) + 4}" text-anchor="start">${(v / 1e6).toFixed(2)} مليون</text>`).join('')}</g>
      ${months.map((m, i) => `<text x="${x(i)}" y="${Ht - 8}" text-anchor="middle">${m}</text>`).join('')}
      <path class="area-a" d="${path(ha)} L${x(n)},${Ht - P.b} L${x(0)},${Ht - P.b} Z"/>
      ${B ? `<path class="line-b" d="${path(hb)}"/>` : ''}
      <path class="line-a" d="${path(ha)}"/>
      <g class="cursor" hidden><line y1="${P.t}" y2="${Ht - P.b}"/></g>
      ${months.map((_, i) => `<rect class="hit" data-i="${i}" x="${x(i) - (W - P.l - P.r) / n / 2}" y="${P.t}" width="${(W - P.l - P.r) / n}" height="${Ht - P.t - P.b}"/>`).join('')}
      ${sigs.map((s, k) => { const h = s.car === A.id ? ha : hb; const i = s.m - from; return `<g class="sig" tabindex="0" role="button" data-sig="${k}" aria-label="إشارة ${k + 1}: ${esc(s.t)}"><circle cx="${x(i)}" cy="${y(h[i])}" r="11"/><text x="${x(i)}" y="${y(h[i]) + 4}" text-anchor="middle" fill="#9db6f2">${k + 1}</text></g>`; }).join('')}
    </svg><div class="ex-tip" hidden></div>
    <p class="ex-legend"><span><i></i>${H.name(A)}</span>${B ? `<span><i class="b"></i>${H.name(B)}</span>` : ''}<span>${H.demoData()}</span></p>`;
    $('#exSignals').innerHTML = sigs.length
      ? sigs.map((s, k) => `<li data-sig-item="${k}"><b>${k + 1}. ${H.months[s.m]}، ${H.nameText(H.car(s.car))}</b>${s.t}<br><button type="button" data-article="${s.news}">اقرأ القصة</button></li>`).join('')
      : `<li>لا توجد إشارات مسجلة لهذه السيارة في الفترة المختارة. الحركة هنا تتبع اتجاه الفئة.</li>`;
    // hover tooltip
    const svg = $('#exChart svg'), tip = $('.ex-tip'), cur = $('.cursor', svg);
    $$('.hit', svg).forEach((r) => r.addEventListener('mouseenter', () => {
      const i = +r.dataset.i, sx = svg.getBoundingClientRect().width / W;
      cur.hidden = false; cur.querySelector('line').setAttribute('x1', x(i)); cur.querySelector('line').setAttribute('x2', x(i));
      tip.hidden = false;
      tip.innerHTML = `<b>${months[i]} 2026</b>${H.nameText(A)}: ${price(ha[i])}${B ? `<br>${H.nameText(B)}: ${price(hb[i])}` : ''}`;
      tip.style.right = (W - x(i)) * sx + 'px';
      tip.style.top = Math.max(0, y(ha[i]) * sx - 80) + 'px';
    }));
    svg.addEventListener('mouseleave', () => { tip.hidden = true; cur.hidden = true; });
    const hot = (k, on) => { const li = $(`[data-sig-item="${k}"]`); if (li) li.classList.toggle('is-hot', on); };
    $$('.sig', svg).forEach((g) => {
      const k = +g.dataset.sig;
      ['mouseenter', 'focus'].forEach((ev) => g.addEventListener(ev, () => hot(k, true)));
      ['mouseleave', 'blur'].forEach((ev) => g.addEventListener(ev, () => hot(k, false)));
      const open = () => H.articlePreview(sigs[k].news);
      g.addEventListener('click', open);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    renderSide(A);
  }
  function renderSide(c) {
    const d1 = H.dealers[(c.id.length + 1) % H.dealers.length], d2 = H.dealers[(c.id.length + 3) % H.dealers.length];
    $('#exSide').innerHTML = `
      <h3>${H.name(c)}</h3>
      <p class="es-sub">${c.brand}، ${H.BODY[c.body]}، ${H.POWER[c.power]}، ${c.assembly}</p>
      <p class="es-price">${price(H.entry(c))}</p>
      <p class="es-delta"><span class="t-${dir(c.chg30)}">${signedEGP(H.change30EGP(c))}</span> عن الشهر الماضي، و<span class="t-${dir(c.chg365)}">${pct(c.chg365)}</span> منذ يناير</p>
      <table><thead><tr><th>الفئة</th><th>السعر التوضيحي</th></tr></thead><tbody>${c.trims.map((t) => `<tr><td><bdi>${t.n}</bdi></td><td>${price(t.p)}</td></tr>`).join('')}</tbody></table>
      <div class="offers">
        <p class="offers-head"><span>عروض الوكلاء</span>${H.adLabel('عرض')}</p>
        <div class="offer"><b>${d1}</b><span>تسليم فوري، فرع القاهرة الجديدة</span><button type="button" data-lead="dealer" data-car="${c.id}" data-source="${esc(d1)}">تواصل</button></div>
        <div class="offer"><b>${d2}</b><span>تقسيط حتى 5 سنوات، الإسكندرية</span><button type="button" data-lead="dealer" data-car="${c.id}" data-source="${esc(d2)}">تواصل</button></div>
      </div>
      <button type="button" class="es-cta" data-lead="quote" data-car="${c.id}">اطلب أفضل سعر</button>
      <p class="es-note">العروض أمثلة توضيحية لأسماء وكلاء من السوق المصري، ولا تعني شراكة أو عرضاً فعلياً.</p>`;
  }
  $('#exA').addEventListener('change', (e) => { ex.a = e.target.value; renderExplorer(); });
  $('#exB').addEventListener('change', (e) => { ex.b = e.target.value; renderExplorer(); });
  $$('[data-range]').forEach((b) => b.addEventListener('click', () => { ex.range = +b.dataset.range; $$('[data-range]').forEach((x) => x.setAttribute('aria-pressed', x === b)); renderExplorer(); }));
  renderExplorer();
  function explore(id) {
    ex.a = id; if (ex.b === id) ex.b = '';
    renderExplorer();
    $('#explorer').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => $('#exA').focus({ preventScroll: true }), reduced ? 0 : 600);
  }

  /* ---------- 5. Segments ---------- */
  const SEGTEXT = {
    suv: 'ارتفعت في النصف الأول من العام، ثم بدأت الخصومات منذ سبتمبر مع كثرة الطرازات الجديدة.',
    crossover: 'المنافسة بين التجميع المحلي والمستورد أوقفت الارتفاع في الربع الأخير.',
    sedan: 'ارتفاع هادئ ومستمر، تدعمه قيمة إعادة البيع وقلة الخصومات.',
    electrified: 'الكهربائية تتراجع بوضوح، والهجين يقترب من سعر البنزين.',
  };
  $('#sgGrid').innerHTML = SEGS.slice(1).map((s) => {
    const list = cars.filter(s.f);
    const series = H.months.map((_, i) => list.reduce((sum, c) => sum + H.history(c)[i], 0) / list.length);
    const chg = (series[11] / series[0] - 1) * 100;
    const W = 300, Ht = 110, min = Math.min(...series) * 0.99, max = Math.max(...series) * 1.01;
    const x = (i) => W - (i / 11) * W, y = (v) => 6 + (1 - (v - min) / (max - min)) * (Ht - 24);
    const color = chg < -0.05 ? 'var(--plate)' : chg > 0.05 ? 'var(--rust)' : 'var(--ink)';
    return `<article class="sg">
      <h3>${s.t}</h3>
      <p class="sg-val">متوسط البداية <strong>${priceShort(series[11])}</strong>، <span class="t-${dir(chg)}">${pct(chg)}</span> منذ يناير</p>
      <svg viewBox="0 0 ${W} ${Ht}" aria-hidden="true"><line class="sg-base" x1="0" x2="${W}" y1="${y(series[0])}" y2="${y(series[0])}" stroke-dasharray="3 4"/>
        <path class="sg-line" stroke="${color}" d="${series.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join('')}"/>
        <circle cx="${x(11)}" cy="${y(series[11])}" r="4" fill="${color}"/>
        <text x="${W}" y="${Ht - 2}" text-anchor="start">يناير</text><text x="0" y="${Ht - 2}" text-anchor="end">ديسمبر</text></svg>
      <p>${SEGTEXT[s.k]}</p>
      <button type="button" data-seg-jump="${s.k}">اعرض ${num(list.length)} سيارات على الخريطة</button>
    </article>`;
  }).join('');
  $('#sgGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-seg-jump]'); if (!b) return;
    state.seg = b.dataset.segJump;
    $$('[data-seg]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.seg === state.seg));
    renderMap();
    $('#map').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------- 6. Sponsored calculator ---------- */
  const fin = H.ads.finance;
  $('#calcSponsor').innerHTML = `${H.adLabel('برعاية')}<b>${fin.advertiser}</b><span>(جهة خيالية)</span>`;
  $('#calcCar').innerHTML = opts;
  $('#calcCar').value = 'tiggo7';
  $('#calcYears').innerHTML = [3, 4, 5, 7].map((y) => `<label><input type="radio" name="years" value="${y}" ${y === 5 ? 'checked' : ''}><span><bdi class="num">${y}</bdi> سنوات</span></label>`).join('');
  function fillTrims() { const c = H.car($('#calcCar').value); $('#calcTrim').innerHTML = c.trims.map((t, i) => `<option value="${i}">${esc(t.n)}، ${plain(price(t.p))}</option>`).join(''); }
  function calc() {
    const c = H.car($('#calcCar').value), p = c.trims[+$('#calcTrim').value || 0].p;
    const dp = +$('#calcDown').value, yrs = +$('#calcForm').querySelector('[name="years"]:checked').value;
    const loan = p * (1 - dp / 100), r = fin.rate / 100 / 12, n = yrs * 12;
    const m = (loan * r) / (1 - Math.pow(1 + r, -n));
    $('#calcDownOut').innerHTML = `<bdi class="num">${dp}%</bdi>، ${price(p * dp / 100)}`;
    $('#calcOut').innerHTML = `<p class="co-main">القسط الشهري التقريبي<strong>${price(m)}</strong></p>
      <p>المبلغ الممول<strong>${price(loan)}</strong></p>
      <p>إجمالي التكلفة<strong>${price(m * n + p * dp / 100)}</strong></p>`;
  }
  $('#calcCar').addEventListener('change', () => { fillTrims(); calc(); });
  $('#calcForm').addEventListener('input', calc);
  $('#calcForm').addEventListener('submit', (e) => e.preventDefault());
  $('#calcCta').addEventListener('click', () => H.leadForm($('#calcCar').value, 'quote', fin.advertiser + ' (جهة خيالية)'));
  fillTrims(); calc();

  /* ---------- Launches (editorial) + one sponsored launch ---------- */
  const lnCard = (n) => { const c = n.cars.length ? H.car(n.cars[0]) : null; return `<article class="ln">
      ${H.imgTag(n.img, '', 'ln-img')}
      <p class="nf-meta">${meta(n)}</p>
      <h3><button type="button" data-article="${n.id}">${n.title}</button></h3>
      ${c ? `<p class="ln-price">${n.sec === 'launch' && n.type === 'إطلاق قريب' ? 'السعر لم يُعلن بعد' : `السعر الحالي يبدأ من ${price(H.entry(c))}`}</p>` : ''}
    </article>`; };
  const sl = H.ads.eadoLaunch;
  $('#lnGrid').innerHTML = H.latest((n) => n.sec === 'launch' && n.id !== 'n15', 3).map(lnCard).join('') + `<article class="ln ln--ad">
      <p class="ln-adtop">${H.adLabel('إطلاق برعاية')}<span><bdi>${sl.advertiser}</bdi></span></p>
      ${H.imgTag(sl.img, '', 'ln-img')}
      <h3>${sl.headline}</h3><p class="ln-sub">${sl.sub}</p>
      <button type="button" data-lead="test" data-car="${sl.car}" data-source="${sl.advertiser}">${sl.cta}</button>
    </article>`;

  /* ---------- Brands: wordmarks (no licensed logos) with entry-price range ---------- */
  $('#brList').innerHTML = H.brands.map((b) => { const ps = b.cars.map(H.entry); return `<button type="button" class="br" data-brand="${b.en}">
      <b><bdi>${b.en}</bdi></b><span>${b.cars.length} ${b.cars.length > 2 ? 'موديلات' : b.cars.length === 2 ? 'موديلان' : 'موديل'}، من ${priceShort(Math.min(...ps))}</span></button>`; }).join('');

  /* ---------- 7. Analysis ---------- */
  const anItem = (n, big) => `<article class="an">
      ${H.imgTag(n.img, '', 'an-img')}
      <p class="an-type">${n.type}، ${n.time}</p>
      <h3><button type="button" data-article="${n.id}">${n.title}</button></h3>
      ${big ? `<p class="an-dek">${n.dek}</p>` : ''}
      <p class="an-cars">${n.cars.map(H.car).map((c) => `<span>${H.name(c)} <span class="t-${dir(c.chg30)}">${pct(c.chg30)}</span></span>`).join('')}</p>
    </article>`;
  $('#anGrid').innerHTML = ['n1', 'n5', 'n12'].map((id, i) => anItem(H.news.find((n) => n.id === id), i === 0)).join('');
  $('#evList').innerHTML = H.latest((n) => n.sec === 'ev', 5).map((n) => `<li><p class="nf-meta">${meta(n)}</p><button type="button" data-article="${n.id}">${n.title}</button></li>`).join('');

  /* ---------- Sticky bottom unit: B only, appears after the first screen, closable, never covers content ---------- */
  const st = H.ads.insuranceSticky;
  const sticky = document.createElement('aside');
  sticky.className = 'sticky-ad b-sticky';
  sticky.setAttribute('aria-label', 'إعلان');
  sticky.innerHTML = `<div class="wrap b-sticky-in">${H.adLabel('إعلان')}<b>${st.headline}</b><span>${st.advertiser} (جهة خيالية)</span>
      <button type="button" class="b-sticky-cta" data-lead="quote" data-car="tiggo7" data-source="${st.advertiser} (جهة خيالية)">${st.cta}</button>
      <button type="button" class="b-sticky-x" aria-label="إغلاق الإعلان">×</button></div>`;
  document.body.appendChild(sticky);
  let stickyClosed = false;
  const onScroll = () => {
    const on = !stickyClosed && scrollY > innerHeight * 0.8;
    sticky.classList.toggle('is-on', on);
    document.body.classList.toggle('has-sticky', on);
  };
  addEventListener('scroll', onScroll, { passive: true });
  sticky.querySelector('.b-sticky-x').addEventListener('click', () => { stickyClosed = true; onScroll(); sticky.hidden = true; H.toast('تم إغلاق الإعلان'); });

  /* ---------- Price finder ---------- */
  const fi = $('#finder'), fl = $('#finderList');
  let fIdx = -1, fRes = [];
  const norm = (s) => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ');
  function renderFinder() {
    const q = norm(fi.value.trim());
    if (!q) { fl.hidden = true; fi.setAttribute('aria-expanded', 'false'); return; }
    fRes = cars.filter((c) => norm(`${c.brand} ${c.brandEn} ${c.model} ${H.BODY[c.body]}`).includes(q)).slice(0, 8);
    fIdx = fRes.length ? 0 : -1;
    fl.innerHTML = fRes.length ? fRes.map((c, i) => `<li role="option" id="fo-${i}" aria-selected="${i === fIdx}" data-pick="${c.id}"><span>${H.name(c)}</span><small>${price(H.entry(c))}</small></li>`).join('')
      : `<li class="fl-empty" role="option" aria-disabled="true">لا توجد سيارة بهذا الاسم. جرّب الماركة بالعربية أو الإنجليزية.</li>`;
    fl.hidden = false; fi.setAttribute('aria-expanded', 'true');
    fi.setAttribute('aria-activedescendant', fIdx >= 0 ? 'fo-0' : '');
  }
  const pick = (id) => { fl.hidden = true; fi.value = ''; fi.setAttribute('aria-expanded', 'false'); explore(id); };
  fi.addEventListener('input', renderFinder);
  fi.addEventListener('keydown', (e) => {
    if (fl.hidden || !fRes.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      fIdx = (fIdx + (e.key === 'ArrowDown' ? 1 : -1) + fRes.length) % fRes.length;
      $$('li', fl).forEach((li, i) => li.setAttribute('aria-selected', i === fIdx));
      fi.setAttribute('aria-activedescendant', 'fo-' + fIdx);
    } else if (e.key === 'Enter') { e.preventDefault(); pick(fRes[fIdx].id); }
    else if (e.key === 'Escape') { fl.hidden = true; }
  });
  fl.addEventListener('mousedown', (e) => { const li = e.target.closest('[data-pick]'); if (li) { e.preventDefault(); pick(li.dataset.pick); } });
  fi.addEventListener('blur', () => setTimeout(() => (fl.hidden = true), 120));

  /* ---------- Delegation ---------- */
  document.addEventListener('click', (e) => {
    const x = e.target.closest('[data-explore]');
    if (x) { explore(x.dataset.explore); return; }
    const a = e.target.closest('[data-article]');
    if (a) { e.preventDefault(); H.articlePreview(a.dataset.article); return; }
    const br = e.target.closest('[data-brand]');
    if (br) { H.brandPreview(br.dataset.brand); return; }
    const l = e.target.closest('[data-lead]');
    if (l) H.leadForm(l.dataset.car, l.dataset.lead, l.dataset.source || '');
  });
})();
