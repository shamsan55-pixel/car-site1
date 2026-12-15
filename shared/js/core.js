/*
 * HENA CARS — shared runtime for the three homepage concepts.
 * Formatting (RTL-safe numbers), illustrative price history, small SVG charts,
 * modal / toast / lead-form helpers and the shared logo. (V3: the V1 presentation bar is replaced by the site navigation.)
 * Classic script; depends on data.js (window.HENA).
 */
(function () {
  'use strict';
  const H = window.HENA;
  const IMG_BASE = 'shared/img/';

  /* ---------- formatting ---------- */
  const nf = new Intl.NumberFormat('en-US');
  const num = (n) => `<bdi class="num">${nf.format(Math.round(n))}</bdi>`;
  const price = (n) => `${num(n)} <span class="cur">جنيه</span>`;
  const priceShort = (n) => {
    if (n >= 1000000) {
      const v = (n / 1000000).toFixed(n % 100000 === 0 ? 1 : 2).replace(/\.?0+$/, '');
      return `<bdi class="num">${v}</bdi> مليون`;
    }
    return `<bdi class="num">${Math.round(n / 1000)}</bdi> ألف`;
  };
  // signed percent with a real minus sign, isolated so it never flips inside RTL text
  const pct = (x, digits = 1) => {
    const s = x > 0 ? '+' : x < 0 ? '−' : '';
    return `<bdi class="num">${s}${Math.abs(x).toFixed(digits)}%</bdi>`;
  };
  const signedEGP = (n) => {
    const s = n > 0 ? '+' : n < 0 ? '−' : '';
    return `<bdi class="num">${s}${nf.format(Math.abs(Math.round(n)))}</bdi> جنيه`;
  };
  const dir = (x) => (x > 0.05 ? 'up' : x < -0.05 ? 'down' : 'flat');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- data helpers ---------- */
  const byId = Object.fromEntries(H.cars.map((c) => [c.id, c]));
  const car = (id) => byId[id];
  const entry = (c) => c.trims[0].p;
  const top = (c) => c.trims[c.trims.length - 1].p;
  const name = (c) => `<bdi>${c.brandEn} ${c.model.replace(c.brandEn + ' ', '')}</bdi>`;
  const nameText = (c) => `${c.brandEn} ${c.model.replace(c.brandEn + ' ', '')}`;

  // Seeded PRNG so the illustrative history is identical on every load
  function seeded(str) {
    let h = 2166136261;
    for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const histCache = {};
  /** 12 monthly entry-trim prices (Jan–Dec 2026), ending at today's illustrative price. */
  function history(c) {
    if (histCache[c.id]) return histCache[c.id];
    const rnd = seeded(c.id);
    const end = entry(c);
    const nov = end / (1 + c.chg30 / 100);
    const jan = end / (1 + c.chg365 / 100);
    const out = [];
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const base = jan + (nov - jan) * (t * t * 0.4 + t * 0.6);
      const wobble = i === 0 || i === 10 ? 0 : (rnd() - 0.5) * end * 0.011;
      out.push(Math.round((base + wobble) / 5000) * 5000);
    }
    out.push(end);
    histCache[c.id] = out;
    return out;
  }
  const change30EGP = (c) => { const h = history(c); return h[11] - h[10]; };

  /* ---------- tiny SVG charts ---------- */
  function spark(values, { w = 120, h = 36, pad = 3, stroke = 'currentColor', fill = null, dot = true, sw = 1.6 } = {}) {
    const min = Math.min(...values), max = Math.max(...values), span = max - min || 1;
    // RTL reading: time flows right → left, so the latest value sits at the left edge
    const x = (i) => w - pad - (i / (values.length - 1)) * (w - pad * 2);
    const y = (v) => h - pad - ((v - min) / span) * (h - pad * 2);
    const d = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const area = fill ? `<path d="${d} L${x(values.length - 1)},${h} L${x(0)},${h} Z" fill="${fill}" stroke="none"/>` : '';
    const last = values.length - 1;
    const end = dot ? `<circle cx="${x(last)}" cy="${y(values[last])}" r="2.6" fill="${stroke}"/>` : '';
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" focusable="false">${area}<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>${end}</svg>`;
  }

  /* ---------- images ---------- */
  const img = (file) => IMG_BASE + (file || 'placeholder.svg');
  function imgTag(file, alt, cls = '', attrs = '') {
    return `<img src="${img(file)}" alt="${esc(alt || '')}" class="${cls}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${IMG_BASE}placeholder.svg'" ${attrs}>`;
  }

  /* ---------- labels ---------- */
  // Every demonstration ad carries «إعلان توضيحي». kind adds the transparent nature of the unit.
  const adLabel = (kind = 'إعلان') => `<span class="ad-label"><span class="ad-kind">${kind}</span><span class="ad-demo">إعلان توضيحي</span></span>`;
  const demoData = (text = 'بيانات توضيحية') => `<span class="demo-data" title="أرقام افتراضية لأغراض العرض فقط، وليست أسعاراً رسمية">${text}</span>`;

  /* ---------- shared logo ---------- */
  const logoMark = (size = 34) => `<svg class="logo-mark" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path d="M7.5 35 L13 35 L19.5 5 L14 5 Z" fill="currentColor"/>
      <path d="M21 35 L26.5 35 L33 5 L27.5 5 Z" fill="currentColor"/>
      <path d="M9.6 26.6 L31.2 15.1 L32.4 19.4 L10.8 30.9 Z" fill="var(--logo-accent, currentColor)"/>
    </svg>`;
  const logo = (opts = {}) => `<a class="hena-logo ${opts.cls || ''}" href="${opts.href || '#top'}" aria-label="HENA CARS هينا كارز">
      ${logoMark(opts.size || 34)}
      <span class="logo-words"><span class="logo-en">HENA CARS</span><span class="logo-ar">هينا كارز</span></span>
    </a>`;

  /* ---------- modal ---------- */
  let lastFocus = null;
  function openModal(html, { label = 'نافذة', cls = '' } = {}) {
    closeModal();
    lastFocus = document.activeElement;
    const wrap = document.createElement('div');
    wrap.className = 'h-modal ' + cls;
    wrap.innerHTML = `<div class="h-modal-backdrop" data-close></div>
      <div class="h-modal-panel" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1">
        <button class="h-modal-close" type="button" data-close aria-label="إغلاق">×</button>
        <div class="h-modal-body">${html}</div>
      </div>`;
    document.body.appendChild(wrap);
    document.body.classList.add('modal-open');
    wrap.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
    requestAnimationFrame(() => { wrap.classList.add('is-open'); const f = wrap.querySelector('input,select,button:not(.h-modal-close),[tabindex="0"]'); (f || wrap.querySelector('.h-modal-panel')).focus(); });
    return wrap;
  }
  function closeModal() {
    const m = document.querySelector('.h-modal');
    if (!m) return;
    m.remove();
    document.body.classList.remove('modal-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('keydown', (e) => {
    const m = document.querySelector('.h-modal');
    if (!m) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key === 'Tab') { // simple focus trap
      const f = [...m.querySelectorAll('a[href],button,input,select,textarea,[tabindex="0"]')].filter((el) => !el.disabled && el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- toast ---------- */
  function toast(msg) {
    let t = document.querySelector('.h-toast');
    if (!t) { t = document.createElement('div'); t.className = 'h-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove('is-on'), 3200);
  }

  /* ---------- lead generation form (front-end demo only) ---------- */
  const LEAD_KINDS = {
    quote: { title: 'اطلب أفضل سعر', cta: 'أرسل طلب السعر', done: 'تم إرسال طلب السعر' },
    test: { title: 'احجز تجربة قيادة', cta: 'احجز التجربة', done: 'تم حجز تجربة القيادة' },
    dealer: { title: 'تواصل مع وكيل', cta: 'أرسل الطلب', done: 'تم إرسال طلبك للوكيل' },
  };
  function leadForm(carId, kind = 'quote', source = '') {
    const k = LEAD_KINDS[kind] || LEAD_KINDS.quote;
    const c = car(carId);
    const opts = H.cars.map((x) => `<option value="${x.id}" ${x.id === carId ? 'selected' : ''}>${esc(nameText(x))}</option>`).join('');
    const dateField = kind === 'test' ? `<label class="f"><span>اليوم المفضل</span><input type="date" name="date" required></label>` : '';
    const m = openModal(`
      <form class="lead-form" novalidate>
        <h2 class="lead-title">${k.title}</h2>
        ${c ? `<p class="lead-car">${name(c)} <span class="lead-from">يبدأ من ${price(entry(c))}</span> ${demoData()}</p>` : ''}
        ${source ? `<p class="lead-source">مقدَّم عبر: ${esc(source)} ${adLabel('عرض')}</p>` : ''}
        <div class="lead-grid">
          <label class="f"><span>الاسم</span><input name="name" autocomplete="name" required></label>
          <label class="f"><span>رقم الموبايل</span><input name="phone" inputmode="tel" dir="ltr" placeholder="01xxxxxxxxx" required pattern="01[0125][0-9]{8}"></label>
          <label class="f"><span>الموديل</span><select name="car">${opts}</select></label>
          <label class="f"><span>المحافظة</span><select name="gov">${H.governorates.map((g) => `<option>${g}</option>`).join('')}</select></label>
          ${dateField}
          <fieldset class="f f-pay"><legend>طريقة الدفع</legend>
            <label><input type="radio" name="pay" value="cash" checked> كاش</label>
            <label><input type="radio" name="pay" value="inst"> تقسيط</label>
          </fieldset>
        </div>
        <p class="lead-error" role="alert" hidden></p>
        <button class="lead-submit" type="submit">${k.cta}</button>
        <p class="lead-note">نموذج توضيحي: لن تُرسل أي بيانات. في المنصة الفعلية يُوجَّه الطلب إلى الوكيل المعتمد بعد موافقتك.</p>
      </form>`, { label: k.title, cls: 'h-modal--lead' });
    const form = m.querySelector('form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = form.querySelector('.lead-error');
      const nameOk = form.name.value.trim().length >= 2;
      const phoneOk = /^01[0125][0-9]{8}$/.test(form.phone.value.trim());
      if (!nameOk || !phoneOk) {
        err.hidden = false;
        err.textContent = !nameOk ? 'اكتب اسمك (حرفان على الأقل).' : 'رقم الموبايل يجب أن يكون 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015.';
        (!nameOk ? form.name : form.phone).focus();
        return;
      }
      const chosen = car(form.car.value);
      form.innerHTML = `<div class="lead-done"><h2 class="lead-title">${k.done}</h2>
        <p>${name(chosen)}: سيتواصل معك أحد الوكلاء خلال يوم عمل (محاكاة للعرض فقط).</p>
        <button type="button" class="lead-submit" data-close>تم</button></div>`;
    });
  }

  /* ---------- article preview (inner pages are out of scope; show a faithful preview instead) ---------- */
  const INNER_NOTE = 'معاينة الصفحة الداخلية: صفحة المقال الكاملة خارج نطاق المرحلة الحالية.';
  function fullPageNote(btn = 'اقرأ المقال كاملاً', note = INNER_NOTE) {
    return `<div class="apreview-full"><button type="button" class="apreview-fullbtn" aria-expanded="false">${btn}</button>
      <p class="apreview-note" hidden>${note}</p></div>`;
  }
  function wireFullNote(root) {
    const b = root.querySelector('.apreview-fullbtn');
    if (!b) return;
    b.addEventListener('click', () => { const p = b.nextElementSibling; p.hidden = false; b.setAttribute('aria-expanded', 'true'); b.disabled = true; p.setAttribute('role', 'status'); });
  }
  function articlePreview(newsId) {
    const n = H.news.find((x) => x.id === newsId);
    if (!n) return;
    const linked = n.cars.map(car).filter(Boolean);
    const more = H.news.filter((x) => x.id !== n.id && x.sec === n.sec).slice(0, 3);
    const m = openModal(`
      <article class="apreview">
        ${imgTag(n.img, n.title, 'apreview-img')}
        <p class="apreview-meta"><span class="apreview-place">${n.place}</span><span>${n.cat}</span><span>${n.type}</span><span>${n.author}</span><span>${n.time}</span></p>
        <h2 class="apreview-title">${n.title}</h2>
        <p class="apreview-dek">${n.dek}</p>
        ${linked.length ? `<div class="apreview-cars"><h3>السيارات في هذا المقال</h3>${linked.map((c) => `<p>${name(c)} <span>يبدأ من ${price(entry(c))}</span> <span class="t-${dir(c.chg30)}">${pct(c.chg30)} خلال الشهر</span></p>`).join('')}${demoData()}</div>` : ''}
        ${fullPageNote()}
        ${more.length ? `<div class="apreview-more"><h3>المزيد من ${n.cat}</h3>${more.map((x) => `<button type="button" data-preview-article="${x.id}">${x.title}<small>${x.time}</small></button>`).join('')}</div>` : ''}
      </article>`, { label: n.title, cls: 'h-modal--article' });
    wireFullNote(m);
    m.querySelectorAll('[data-preview-article]').forEach((b) => b.addEventListener('click', () => articlePreview(b.dataset.previewArticle)));
  }

  /* ---------- brand preview (brand pages are out of scope; show models + latest news in place) ---------- */
  const brands = [...new Map(H.cars.map((c) => [c.brandEn, { en: c.brandEn, ar: c.brand }])).values()]
    .map((b) => ({ ...b, cars: H.cars.filter((c) => c.brandEn === b.en) }));
  function brandPreview(en) {
    const b = brands.find((x) => x.en === en);
    if (!b) return;
    const ids = new Set(b.cars.map((c) => c.id));
    const related = H.news.filter((n) => n.cars.some((id) => ids.has(id))).slice(0, 4);
    const m = openModal(`
      <section class="bpreview">
        <p class="apreview-meta"><span>ماركة</span><span>${b.cars.length} موديلات في الدليل</span></p>
        <h2 class="apreview-title"><bdi>${b.en}</bdi> <span class="bpreview-ar">${b.ar}</span></h2>
        <ul class="bpreview-cars">${b.cars.map((c) => `<li>${imgTag(c.img, '', 'bpreview-img')}<b>${name(c)}</b><span>يبدأ من ${price(entry(c))}</span><span class="t-${dir(c.chg30)}">${pct(c.chg30)} خلال الشهر</span></li>`).join('')}</ul>
        ${demoData()}
        ${related.length ? `<div class="apreview-more"><h3>آخر أخبار <bdi>${b.en}</bdi></h3>${related.map((x) => `<button type="button" data-preview-article="${x.id}">${x.title}<small>${x.time}</small></button>`).join('')}</div>` : ''}
        ${fullPageNote('افتح صفحة الماركة', 'معاينة الصفحة الداخلية: صفحة الماركة الكاملة خارج نطاق المرحلة الحالية.')}
      </section>`, { label: `ماركة ${b.en}`, cls: 'h-modal--article' });
    wireFullNote(m);
    m.querySelectorAll('[data-preview-article]').forEach((x) => x.addEventListener('click', () => articlePreview(x.dataset.previewArticle)));
  }

  /* ---------- news helpers ---------- */
  const latest = (fn = () => true, n = 99) => H.news.filter(fn).sort((a, b) => a.ago - b.ago).slice(0, n);


  Object.assign(H, {
    fmt: { num, price, priceShort, pct, signedEGP, dir, esc },
    car, entry, top, name, nameText, history, change30EGP, spark, img, imgTag, adLabel, demoData,
    logo, logoMark, openModal, closeModal, toast, leadForm, articlePreview, brandPreview, brands, latest, fullPageNote, wireFullNote, INNER_NOTE,
  });

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-logo]').forEach((el) => { el.outerHTML = logo({ href: el.dataset.href || '#top', cls: el.dataset.logo }); });
  });
})();
