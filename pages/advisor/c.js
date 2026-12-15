/*
 * Concept C — مستشار الاختيار. Buying-advisor behaviour:
 * sentence builder + local rule-based free-text parsing (NOT AI), match scoring with reasons,
 * sponsored result, compare tray + duel, browse by budget, ready comparisons, brand showroom,
 * video test drives with booking, buying guides.
 */
(function () {
  'use strict';
  const H = window.HENA;
  const { num, price, pct, dir, esc, priceShort } = H.fmt;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cars = H.cars;

  /* ---------- sentence builder options ---------- */
  const BODY_OPT = [['any', 'أي سيارة'], ['suv', 'SUV'], ['crossover', 'كروس أوفر'], ['sedan', 'سيدان'], ['electrified', 'كهربائية أو هجينة']];
  const USE_OPT = [['any', 'كل الاستخدامات'], ['family', 'العائلة'], ['city', 'المدينة والزحام'], ['highway', 'السفر'], ['first', 'أول سيارة لي'], ['seven', '7 مقاعد'], ['economy', 'توفير البنزين']];
  const BUDGET_OPT = [900000, 1100000, 1300000, 1500000, 2000000, 2500000, 3000000];
  const budgetLabel = (b) => (b >= 1e6 ? `${String(b / 1e6).replace(/\.0$/, '')} مليون` : `${b / 1000} ألف`);
  $('#sBody').innerHTML = BODY_OPT.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  $('#sUse').innerHTML = USE_OPT.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  $('#sBudget').innerHTML = BUDGET_OPT.map((b) => `<option value="${b}">${budgetLabel(b)}</option>`).join('') + '<option value="0">أي ميزانية</option>';

  // criteria = what the visitor asked for; extra fields come only from free text
  let crit = { body: 'suv', uses: ['family'], budget: 1500000, power: null, brand: null, source: 'builder' };

  function syncSelects() {
    $('#sBody').value = crit.power === 'electrified' || crit.body === 'electrified' ? 'electrified' : crit.body || 'any';
    $('#sUse').value = crit.uses[0] && USE_OPT.some(([v]) => v === crit.uses[0]) ? crit.uses[0] : 'any';
    const b = crit.budget;
    if (!b) $('#sBudget').value = '0';
    else if (BUDGET_OPT.includes(b)) $('#sBudget').value = String(b);
    else {
      // keep the exact parsed figure visible in the sentence
      let o = $('#sBudget option[data-custom]');
      if (!o) { o = document.createElement('option'); o.dataset.custom = '1'; $('#sBudget').prepend(o); }
      o.value = String(b); o.textContent = budgetLabel(b);
      $('#sBudget').value = String(b);
    }
    // size each select to its content so the sentence reads naturally
    $$('.slot').forEach((s) => { const m = document.createElement('span'); m.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:inherit'; m.textContent = s.options[s.selectedIndex].text; s.parentNode.appendChild(m); const cs = getComputedStyle(s); s.style.width = m.getBoundingClientRect().width + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 8 + 'px'; m.remove(); });
    // one line whenever it fits; wrap only when the chosen words genuinely need more room
    const sen = $('#sentence'); sen.classList.remove('is-wrapping'); if (sen.scrollWidth > sen.clientWidth + 1) sen.classList.add('is-wrapping');
  }
  $('#sentence').addEventListener('change', () => {
    const body = $('#sBody').value, use = $('#sUse').value;
    crit = { body: body === 'electrified' || body === 'any' ? null : body, power: body === 'electrified' ? 'electrified' : null, uses: use === 'any' ? [] : [use], budget: +$('#sBudget').value || 0, brand: null, source: 'builder' };
    syncSelects();
    render();
  });
  $('#sentence').addEventListener('submit', (e) => e.preventDefault());

  /* ---------- local rule-based parser (not AI) ---------- */
  const normalize = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/،/g, ',').toLowerCase();
  const BRAND_WORDS = [...new Set(cars.map((c) => c.brandEn))].map((en) => ({ en, ar: normalize(cars.find((c) => c.brandEn === en).brand) }));
  function parse(text) {
    const t = normalize(text);
    const out = { body: null, power: null, uses: [], budget: 0, brand: null, source: 'text' };
    if (/suv|اس يو في|جيب|دفع رباعي/.test(t)) out.body = 'suv';
    else if (/كروس|crossover/.test(t)) out.body = 'crossover';
    else if (/سيدان|sedan|ملاكي|صالون/.test(t)) out.body = 'sedan';
    if (/كهرب|\bev\b|electric/.test(t)) out.power = 'ev';
    else if (/هجين|هايبرد|hybrid/.test(t)) out.power = 'hybrid';
    const U = { family: /عائل|اسر|اولاد|اطفال|عيال/, seven: /7 مقاعد|سبع مقاعد|سبعه مقاعد|7 ركاب|صف ثالث|7 راكب/, city: /مدين|زحم|مشاوير|شوارع/, highway: /سفر|ساحل|طريق سريع|طرق سريعه|هاي ?واي/, first: /اول عربي|اول سياره|اول مره/, economy: /اقتصاد|توفير|استهلاك|موفر/, offroad: /صحرا|وعر|رمل|اوف ?رود/, resale: /اعاده بيع|قيمتها|ريسيل/ };
    for (const [k, re] of Object.entries(U)) if (re.test(t)) out.uses.push(k);
    // budget
    let b = 0;
    if (/مليونين/.test(t)) b = 2e6;
    if (/مليون و ?(نص|نصف)/.test(t)) b = 1.5e6;
    else if (/مليون و ?ربع/.test(t)) b = 1.25e6;
    const m = t.match(/(\d+(?:[.,]\d+)*)\s*(مليون|م\b|الف|ك\b|k|m)?/);
    if (m) {
      const raw = m[1].replace(/,(?=\d{3}\b)/g, '').replace(',', '.');
      const n = parseFloat(raw), unit = m[2] || '';
      if (!(out.uses.includes('seven') && n === 7 && !unit)) {
        if (/مليون|م|m/.test(unit)) b = n * 1e6;
        else if (/الف|ك|k/.test(unit)) b = n * 1e3;
        else if (n >= 10000) b = n;
        else if (n >= 100) b = n * 1e3;
        else if (n > 0 && n < 10) b = n * 1e6;
      }
    } else if (!b && /\bمليون\b/.test(t)) b = 1e6;
    out.budget = Math.round(b);
    for (const br of BRAND_WORDS) if (t.includes(br.en.toLowerCase()) || t.includes(br.ar)) { out.brand = br.en; break; }
    return out;
  }
  function ask(text) {
    if (!text.trim()) { $('#ask').focus(); return; }
    const p = parse(text);
    crit = p;
    syncSelects();
    render();
    $('#results').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  $('#askBtn').addEventListener('click', () => ask($('#ask').value));
  $('#ask').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ask($('#ask').value); } });
  $$('[data-try]').forEach((b) => b.addEventListener('click', () => { $('#ask').value = b.dataset.try; ask(b.dataset.try); }));

  /* ---------- scoring with reasons ---------- */
  const USE_PRO = {
    family: (c) => `مساحة مناسبة للعائلة، ${c.seats} مقاعد وصندوق واسع`,
    seven: () => 'سبعة مقاعد فعلية بصف ثالث',
    city: (c) => (c.power === 'ev' ? 'هادئة وبلا استهلاك وقود في الزحام' : `حجم مريح في المدينة، ناقل ${c.trans}`),
    highway: (c) => `ثابتة على الطريق، قوة ${c.hp} حصان`,
    first: () => 'سهلة القيادة وصيانتها متاحة',
    economy: (c) => (c.consumption ? `استهلاك ${c.consumption} لتر لكل 100 كم (توضيحي)` : 'كهربائية: تكلفة تشغيل منخفضة'),
    offroad: () => 'مناسبة للطرق غير الممهدة',
    resale: () => 'تحتفظ بقيمتها جيداً عند البيع',
  };
  const USE_CON = { family: 'المساحة الخلفية أصغر من منافسيها', seven: 'خمسة مقاعد فقط', city: 'حجمها كبير نسبياً للزحام', highway: 'ليست الأقوى على الطرق السريعة', first: 'قد تكون أكبر مما تحتاجه كأول سيارة', economy: 'استهلاكها ليس الأوفر في فئتها', offroad: 'ليست مصممة للطرق الوعرة', resale: 'قيمة إعادة البيع غير مؤكدة بعد' };
  function evaluate(c, k) {
    const e = entryOf(c);
    if (k.budget && e > k.budget * 1.05) return null;
    if (k.brand && c.brandEn !== k.brand) return null;
    if (k.power === 'ev' && c.power !== 'ev') return null;
    if (k.power === 'hybrid' && !['hybrid', 'phev'].includes(c.power)) return null;
    if (k.power === 'electrified' && c.power === 'petrol') return null;
    let score = 54 + c.rating * 2.2;
    const pros = [], cons = [];
    if (k.body) {
      if (c.body === k.body) score += 8;
      else if (k.body === 'suv' && c.body === 'crossover') { score -= 8; cons.push('كروس أوفر أصغر من الـSUV الكاملة'); }
      else return null;
    }
    if (k.budget) {
      if (e <= k.budget) { const left = k.budget - e; pros.push(left >= 50000 ? `تبدأ من ${priceShort(e)}، ويبقى من ميزانيتك ${priceShort(left)}` : `تبدأ من ${priceShort(e)}، في حدود ميزانيتك تماماً`); }
      else { score -= 10; cons.push(`أعلى من ميزانيتك بـ ${priceShort(e - k.budget)}`); }
    }
    for (const u of k.uses) {
      if (c.uses.includes(u) || (u === 'seven' && c.seats >= 7)) { score += 9; pros.push(USE_PRO[u](c)); }
      else { score -= 9; cons.push(USE_CON[u]); }
    }
    if (c.chg30 < -1) { score += 3; pros.push(`سعرها انخفض ${pct(c.chg30)} هذا الشهر`); }
    if (!k.uses.includes('economy') && c.consumption >= 8.4) cons.push(`استهلاك مرتفع نسبياً، ${c.consumption} لتر لكل 100 كم`);
    if (pros.length < 3) pros.push(`تقييم فريق التحرير ${num(c.rating * 10)} من 100`);
    return { c, score: Math.max(48, Math.min(98, Math.round(score))), pros: pros.slice(0, 3), cons: cons.slice(0, 1) };
  }
  const entryOf = (c) => H.entry(c);

  /* ---------- results ---------- */
  let sortBy = 'match', showAll = false;
  const saved = new Set();
  let nwFilter = 'all', nwAll = false; // news filter state (declared early: the compare tray updates it)
  function understoodChips() {
    const chips = [];
    const bodyName = { suv: 'SUV', crossover: 'كروس أوفر', sedan: 'سيدان' };
    if (crit.body) chips.push(['body', bodyName[crit.body]]);
    if (crit.power) chips.push(['power', { ev: 'كهربائية', hybrid: 'هجينة', electrified: 'كهربائية أو هجينة' }[crit.power]]);
    crit.uses.forEach((u) => chips.push(['use:' + u, H.USES[u]]));
    if (crit.budget) chips.push(['budget', `حتى ${budgetLabel(crit.budget)} جنيه`]);
    if (crit.brand) chips.push(['brand', crit.brand]);
    const lead = crit.source === 'text' ? `فهمنا من كلامك:` : 'تبحث عن:';
    return chips.length
      ? `${lead} ${chips.map(([k, t]) => `<span class="chip"><bdi>${t}</bdi><button type="button" data-drop="${k}" aria-label="احذف ${esc(t)}">×</button></span>`).join('')}`
      : 'لم نحدد شروطاً بعد، لذلك نعرض أعلى السيارات تقييماً.';
  }
  function resultCard(r) {
    const c = r.c, on = saved.has(c.id);
    return `<article class="rc">
      <div class="rc-img">${H.imgTag(c.img, H.nameText(c))}<span class="rc-match"><span class="rc-ring" style="--p:${r.score}"></span><bdi class="num">${r.score}%</bdi> توافق</span></div>
      <div class="rc-in">
        <div class="rc-name"><h3>${H.name(c)}</h3><span>${H.BODY[c.body]}، ${H.POWER[c.power]}</span></div>
        <p class="rc-price">يبدأ من <strong>${price(H.entry(c))}</strong> ${H.demoData()}</p>
        <ul class="rc-why">${r.pros.map((p) => `<li><span>${p}</span></li>`).join('')}${r.cons.map((p) => `<li class="con"><span>${p}</span></li>`).join('')}</ul>
        <div class="rc-actions">
          <button type="button" class="btn-ghost" data-save="${c.id}" aria-pressed="${on}">${on ? 'في المقارنة' : 'أضف للمقارنة'}</button>
          <button type="button" class="btn-solid" data-lead="test" data-car="${c.id}">احجز تجربة قيادة</button>
        </div>
      </div>
    </article>`;
  }
  function adCard(c) {
    const dealer = 'المنصور للسيارات';
    return `<article class="rc rc--ad" aria-label="نتيجة ممولة">
      <p class="rc-adtop">${H.adLabel('نتيجة ممولة')}<span class="rc-dealer">من ${dealer}</span></p>
      <div class="rc-img">${H.imgTag(c.img, H.nameText(c))}</div>
      <div class="rc-in">
        <div class="rc-name"><h3>${H.name(c)}</h3><span>متاحة للتسليم</span></div>
        <p class="rc-price">يبدأ من <strong>${price(H.entry(c))}</strong> ${H.demoData()}</p>
        <ul class="rc-why"><li><span>تظهر هنا لأنها قريبة من طلبك وضمن ميزانيتك</span></li><li><span>عرض تقسيط من الوكيل حتى 5 سنوات</span></li></ul>
        <div class="rc-actions"><button type="button" class="btn-solid" data-lead="dealer" data-car="${c.id}" data-source="${dealer}">تواصل مع الوكيل</button></div>
      </div>
    </article>`;
  }
  function render() {
    let list = cars.map((c) => evaluate(c, crit)).filter(Boolean);
    if (sortBy === 'match') list.sort((a, b) => b.score - a.score);
    else if (sortBy === 'price') list.sort((a, b) => H.entry(a.c) - H.entry(b.c));
    else list.sort((a, b) => a.c.chg30 - b.c.chg30);
    $('#understood').innerHTML = understoodChips();
    if (!list.length) {
      $('#resGrid').innerHTML = `<div class="res-empty"><h3>لا توجد سيارة تطابق كل الشروط</h3><p>جرّب رفع الميزانية أو حذف أحد الشروط من الأعلى. أقرب خيار لطلبك يبدأ من ${price(Math.min(...cars.filter((c) => !crit.body || c.body === crit.body).map(H.entry)))}.</p><button type="button" class="btn-solid" data-relax style="height:44px;padding:0 22px;border-radius:999px">ارفع الميزانية واعرض النتائج</button></div>`;
      $('#resMore').textContent = '';
      return;
    }
    const shown = showAll ? list : list.slice(0, 5);
    // one sponsored card, in a fixed slot, never replacing an organic result
    const adCar = list.find((r, i) => i >= 5)?.c || list[list.length - 1].c;
    const cards = shown.map(resultCard);
    cards.splice(Math.min(2, cards.length), 0, adCard(adCar));
    $('#resGrid').innerHTML = cards.join('');
    $('#resMore').innerHTML = list.length > 5
      ? (showAll ? `نعرض كل النتائج (${num(list.length)}). <button type="button" class="link" data-more="0">اعرض الأنسب فقط</button>` : `نعرض أنسب 5 من ${num(list.length)} سيارات. <button type="button" class="link" data-more="1">اعرض الكل</button>`)
      : `${num(list.length)} سيارات تطابق طلبك.`;
  }
  $('#understood').addEventListener('click', (e) => {
    const b = e.target.closest('[data-drop]'); if (!b) return;
    const k = b.dataset.drop;
    if (k === 'body') crit.body = null; else if (k === 'power') crit.power = null; else if (k === 'budget') crit.budget = 0; else if (k === 'brand') crit.brand = null;
    else if (k.startsWith('use:')) crit.uses = crit.uses.filter((u) => u !== k.slice(4));
    syncSelects(); render();
    $('#res-h').setAttribute('tabindex', '-1'); $('#res-h').focus();
  });
  $$('[data-rsort]').forEach((b) => b.addEventListener('click', () => { sortBy = b.dataset.rsort; $$('[data-rsort]').forEach((x) => x.setAttribute('aria-pressed', x === b)); render(); }));
  document.addEventListener('click', (e) => {
    const m = e.target.closest('[data-more]'); if (m) { showAll = m.dataset.more === '1'; render(); }
    const rl = e.target.closest('[data-relax]'); if (rl) { crit.budget = 0; crit.brand = null; syncSelects(); render(); }
  });

  /* ---------- compare tray + duel ---------- */
  const tray = $('#tray');
  function renderTray() {
    $('#savedCount').textContent = saved.size;
    $('#savedBtn').classList.toggle('has', saved.size > 0);
    if (!saved.size) { tray.hidden = true; return; }
    tray.hidden = false;
    tray.innerHTML = `<span>للمقارنة:</span><div class="tray-cars">${[...saved].map((id) => `<span class="tray-car">${H.name(H.car(id))}<button type="button" data-unsave="${id}" aria-label="احذف ${esc(H.nameText(H.car(id)))} من المقارنة">×</button></span>`).join('')}</div>
      <button type="button" class="tray-go" ${saved.size < 2 ? 'disabled' : ''} data-duel-saved>${saved.size < 2 ? 'أضف سيارة أخرى' : 'قارن الآن'}</button>
      <button type="button" class="tray-x" data-clear>إفراغ</button>`;
  }
  function toggleSave(id) {
    if (saved.has(id)) saved.delete(id);
    else { if (saved.size >= 3) { H.toast('يمكنك مقارنة 3 سيارات كحد أقصى. احذف واحدة أولاً.'); return; } saved.add(id); }
    renderTray();
    if (nwFilter === 'mine') renderNewsC();
    $('[data-nf="mine"] .num').textContent = saved.size;
    $$(`[data-save="${id}"]`).forEach((b) => { const on = saved.has(id); b.setAttribute('aria-pressed', on); b.textContent = on ? 'في المقارنة' : 'أضف للمقارنة'; });
  }
  function duel(ids, sponsor) {
    const cs = ids.map(H.car);
    const rows = [
      ['يبدأ من', (c) => H.entry(c), (v) => priceShort(v), 'min'],
      ['أعلى فئة', (c) => H.top(c), (v) => priceShort(v), 'min'],
      ['حركة السعر هذا الشهر', (c) => c.chg30, (v) => pct(v), 'min'],
      ['القوة', (c) => c.hp, (v) => `<bdi class="num">${v}</bdi> حصان`, 'max'],
      ['الاستهلاك', (c) => c.consumption || 0, (v) => (v ? `<bdi class="num">${v}</bdi> لتر/100 كم` : 'كهربائية'), 'min'],
      ['المقاعد', (c) => c.seats, (v) => num(v), 'max'],
      ['تقييم التحرير', (c) => c.rating, (v) => `<bdi class="num">${(v * 10).toFixed(0)}</bdi> من 100`, 'max'],
    ];
    const wins = cs.map(() => 0);
    const body = rows.map(([label, get, fmt, best]) => {
      const vals = cs.map(get);
      const target = best === 'min' ? Math.min(...vals) : Math.max(...vals);
      const unique = vals.filter((v) => v === target).length === 1;
      return `<tr>${cs.map((c, i) => { const w = unique && vals[i] === target; if (w) wins[i]++; return (i === 1 ? `<th scope="row">${label}</th>` : '') + `<td class="${w ? 'win' : ''}">${fmt(vals[i])}</td>`; }).join('')}</tr>`;
    }).join('');
    const cheaper = [...cs].sort((a, b) => H.entry(a) - H.entry(b))[0];
    const stronger = [...cs].sort((a, b) => b.rating - a.rating)[0];
    const verdict = cheaper === stronger
      ? `${H.name(cheaper)} أرخص وأعلى تقييماً في هذه المقارنة، وهي الخيار الأوضح ما لم تحتج ميزة محددة في المنافس.`
      : `اختر ${H.name(cheaper)} إذا كان السعر أولويتك، و${H.name(stronger)} إذا كنت تريد الأفضل تقييماً وتستطيع دفع الفارق (${priceShort(Math.abs(H.entry(stronger) - H.entry(cheaper)))}).`;
    H.openModal(`
      ${sponsor ? `<p class="duel-sp">${H.adLabel('برعاية')}<span>${sponsor}. المقارنة والأرقام من فريق التحرير.</span></p>` : ''}
      <h2 style="font-size:28px;margin:6px 0 16px">${cs.map(H.name).join(' أم ')}</h2>
      <div class="dm-head" style="grid-template-columns:repeat(${cs.length},1fr)">${cs.map((c) => `<div class="dm-car">${H.imgTag(c.img, H.nameText(c))}<h3>${H.name(c)}</h3><p>${H.BODY[c.body]}، ${c.engine}</p></div>`).join('')}</div>
      ${cs.length === 2 ? `<table class="dm-table"><tbody>${body}</tbody></table>` : `<table class="dm-table"><tbody>${rows.map(([label, get, fmt, best]) => { const vals = cs.map(get); const t = best === 'min' ? Math.min(...vals) : Math.max(...vals); return `<tr><th scope="row" colspan="${cs.length}" style="width:auto;padding-top:10px">${label}</th></tr><tr>${vals.map((v) => `<td class="${v === t ? 'win' : ''}">${fmt(v)}</td>`).join('')}</tr>`; }).join('')}</tbody></table>`}
      <p class="dm-verdict">${verdict} ${H.demoData()}</p>
      <div class="dm-dealer">${H.adLabel('عرض وكيل')}<span>${H.dealers[2]}: ${H.name(cheaper)} متاحة للحجز، والشروط لدى الوكيل.</span><button type="button" data-lead="quote" data-car="${cheaper.id}" data-source="${H.dealers[2]}">اطلب عرض سعر</button></div>
      <div class="dm-actions" style="grid-template-columns:repeat(${cs.length},1fr)">${cs.map((c) => `<button type="button" class="btn-solid" data-lead="test" data-car="${c.id}">احجز تجربة ${esc(c.model)}</button>`).join('')}</div>`, { label: 'مقارنة', cls: 'h-modal--duel' });
  }
  tray.addEventListener('click', (e) => {
    const u = e.target.closest('[data-unsave]'); if (u) toggleSave(u.dataset.unsave);
    if (e.target.closest('[data-clear]')) { [...saved].forEach(toggleSave); }
    if (e.target.closest('[data-duel-saved]') && saved.size >= 2) duel([...saved]);
  });
  $('#savedBtn').addEventListener('click', () => { if (saved.size >= 2) duel([...saved]); else H.toast('أضف سيارتين على الأقل من الاقتراحات لتقارن بينهما.'); });

  /* ---------- browse ---------- */
  const BANDS = [[0, 900000, 'أقل من 900 ألف'], [900000, 1200000, 'من 900 ألف إلى 1.2 مليون'], [1200000, 1600000, 'من 1.2 إلى 1.6 مليون'], [1600000, 2200000, 'من 1.6 إلى 2.2 مليون'], [2200000, 1e9, 'أكثر من 2.2 مليون']];
  const TYPES = [['all', 'الكل'], ['suv', 'SUV'], ['crossover', 'كروس أوفر'], ['sedan', 'سيدان'], ['electrified', 'كهربائي وهجين']];
  let band = 1, type = 'all';
  function renderBrowse() {
    $('#bands').innerHTML = BANDS.map(([lo, hi, t], i) => { const n = cars.filter((c) => H.entry(c) >= lo && H.entry(c) < hi).length; return `<button type="button" class="band" role="tab" aria-selected="${i === band}" data-band="${i}"><b>${t}</b><span>${num(n)} سيارات</span></button>`; }).join('');
    $('#types').innerHTML = TYPES.map(([k, t]) => `<button type="button" data-type="${k}" aria-pressed="${k === type}">${t}</button>`).join('');
    const [lo, hi] = BANDS[band];
    const list = cars.filter((c) => H.entry(c) >= lo && H.entry(c) < hi && (type === 'all' || (type === 'electrified' ? c.power !== 'petrol' : c.body === type))).sort((a, b) => H.entry(a) - H.entry(b));
    $('#brRail').innerHTML = list.length ? list.map((c) => `<button type="button" class="bc" data-sheet="${c.id}">${H.imgTag(c.img, '')}<span class="bc-in"><b>${H.name(c)}</b><span>${price(H.entry(c))}</span><span>${H.BODY[c.body]}، ${H.POWER[c.power]}</span></span></button>`).join('')
      : `<p class="br-empty">لا توجد سيارات من هذه الفئة في هذا النطاق. جرّب نطاقاً آخر.</p>`;
  }
  $('#bands').addEventListener('click', (e) => { const b = e.target.closest('[data-band]'); if (b) { band = +b.dataset.band; renderBrowse(); $(`[data-band="${band}"]`).focus(); } });
  $('#types').addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (b) { type = b.dataset.type; renderBrowse(); } });

  function carSheet(id) {
    const c = H.car(id), r = evaluate(c, { body: null, uses: c.uses.slice(0, 2), budget: 0 });
    H.openModal(`
      ${H.imgTag(c.img, H.nameText(c), '', 'style="width:100%;aspect-ratio:16/8;object-fit:cover;border-radius:12px"')}
      <h2 style="font-size:28px;margin-top:16px">${H.name(c)}</h2>
      <p style="color:var(--slate)">${c.brand}، ${H.BODY[c.body]}، ${c.engine}، ${c.assembly}</p>
      <p style="font-size:22px;margin-top:8px">يبدأ من <b>${price(H.entry(c))}</b> ${H.demoData()}</p>
      <h3 style="margin-top:16px;font-size:17px">تناسب</h3>
      <ul class="rc-why" style="margin-top:6px">${r.pros.map((p) => `<li><span>${p}</span></li>`).join('')}</ul>
      <h3 style="margin-top:16px;font-size:17px">الفئات</h3>
      <table class="dm-table" style="margin-top:4px"><tbody>${c.trims.map((t) => `<tr><td style="text-align:start"><bdi>${t.n}</bdi></td><td style="text-align:left">${price(t.p)}</td></tr>`).join('')}</tbody></table>
      <div class="dm-actions"><button type="button" class="btn-ghost" data-save="${c.id}" aria-pressed="${saved.has(c.id)}">${saved.has(c.id) ? 'في المقارنة' : 'أضف للمقارنة'}</button><button type="button" class="btn-solid" data-lead="test" data-car="${c.id}">احجز تجربة قيادة</button></div>`, { label: H.nameText(c) });
  }

  /* ---------- ready comparisons ---------- */
  const DUELS = [
    { a: 'mg_zs', b: 'tiggo4', t: 'MG ZS أم Tiggo 4 Pro', d: 'أشهر سؤال في فئة المليون جنيه: المساحة مقابل التجهيزات.' },
    { a: 'tucson', b: 'sportage', t: 'Tucson أم Sportage', d: 'كوريتان بنفس المحرك تقريباً، والفرق في التفاصيل والسعر.' },
    { a: 'jetour_x70', b: 'xtrail', t: 'Jetour X70 Plus أم Nissan X-Trail', d: 'سبعة مقاعد بفارق سعر كبير: هل يستحق؟', sponsor: 'برعاية Jetour' },
  ];
  $('#duels').innerHTML = DUELS.map((d, i) => `<article class="duel ${d.sponsor ? 'duel--sp' : ''}">
      ${d.sponsor ? `<p class="duel-sp">${H.adLabel('مقارنة برعاية')}<span><bdi>Jetour</bdi></span></p>` : ''}
      <div class="duel-pics">${H.imgTag(H.car(d.a).img, '')}<em>أم</em>${H.imgTag(H.car(d.b).img, '')}</div>
      <h3><bdi>${d.t}</bdi></h3><p>${d.d}</p>
      <button type="button" class="btn-ghost" style="height:42px;padding:0 18px;border-radius:999px" data-duel="${i}">اعرض المقارنة</button>
    </article>`).join('');
  $('#duels').addEventListener('click', (e) => { const b = e.target.closest('[data-duel]'); if (b) { const d = DUELS[+b.dataset.duel]; duel([d.a, d.b], d.sponsor ? 'مقارنة برعاية Jetour (إعلان توضيحي)' : ''); } });
  const opts = cars.map((c) => `<option value="${c.id}">${esc(H.nameText(c))}</option>`).join('');
  $('#dtA').innerHTML = opts; $('#dtB').innerHTML = opts;
  $('#dtA').value = 'elantra'; $('#dtB').value = 'corolla';
  $('#dtGo').addEventListener('click', () => { if ($('#dtA').value === $('#dtB').value) { H.toast('اختر سيارتين مختلفتين.'); return; } duel([$('#dtA').value, $('#dtB').value]); });

  /* ---------- showroom ad ---------- */
  const sr = H.ads.cheryShowroom;
  $('#showroom').innerHTML = `<div class="sr-bar">${H.adLabel('صالة عرض')}<span>مساحة عرض مدفوعة لماركة واحدة، منفصلة عن الاقتراحات</span><button type="button" data-hide-sr>إخفاء</button></div>
    <div class="wrap sr-in">
      <div class="sr-copy"><p class="sr-brand">CHERY</p><p>${sr.sub}</p><button type="button" data-lead="test" data-car="tiggo7" data-source="صالة عرض شيري">احجز تجربة قيادة</button></div>
      <div class="sr-cars">${sr.cars.map(H.car).map((c) => `<button type="button" class="sr-car" data-sheet="${c.id}">${H.imgTag(c.img, '')}<span>${H.name(c)}<small>يبدأ من ${price(H.entry(c))}</small></span></button>`).join('')}</div>
    </div>`;
  $('[data-hide-sr]').addEventListener('click', () => { $('#showroom').innerHTML = `<div class="sr-bar">${H.adLabel('صالة عرض')}<span>تم إخفاء الإعلان.</span><span></span></div>`; $('#showroom').style.paddingBottom = '0'; });

  /* ---------- drives ---------- */
  const DRV = [['v1', 'tucson', 'جربناها 300 كم، والخلاصة: الأفضل توازناً في فئتها.'], ['v2', 'sportage', 'مقارنة سريعة بالفيديو مع منافستها الصينية الأشهر.'], ['v3', 'qashqai', 'دقيقة واحدة تشرح لك الفرق بين أنواع الهجين.']];
  $('#drGrid').innerHTML = DRV.map(([vid, cid, d]) => { const v = H.videos.find((x) => x.id === vid), c = H.car(cid); return `<article class="dr">
      <button type="button" class="dr-media" data-video="${vid}" aria-label="شاهد: ${esc(v.title)}">${H.imgTag(v.poster, '')}<span class="dur"><bdi class="num">${v.dur}</bdi></span></button>
      <div class="dr-in"><h3>${v.title}</h3><p>${d}</p><button type="button" class="btn-solid" data-lead="test" data-car="${c.id}">احجز تجربة ${esc(c.model)}</button></div>
    </article>`; }).join('');
  function openVideo(id) {
    const v = H.videos.find((x) => x.id === id);
    const m = H.openModal(`<div class="vp-screen">${H.imgTag(v.poster, '')}<button type="button" class="vp-play" aria-label="تشغيل المعاينة">▶</button></div>
      <div class="vp-bar"><span class="vp-time"><bdi class="num">00:00</bdi></span><span class="vp-track"><b></b></span><bdi class="num">${v.dur}</bdi></div>
      <div class="vp-info"><h2>${v.title}</h2><p>معاينة توضيحية: في المنصة الفعلية يُعرض الفيديو من مكتبة HENA أو يوتيوب.</p></div>`, { label: v.title, cls: 'h-modal--video' });
    let t = 0, iv = null; const [mm, ss] = v.dur.split(':').map(Number), total = mm * 60 + ss;
    $('.vp-play', m).addEventListener('click', (e) => {
      const b = e.currentTarget; if (iv) { clearInterval(iv); iv = null; b.textContent = '▶'; return; }
      b.textContent = '❚❚';
      iv = setInterval(() => { if (!document.body.contains(m)) { clearInterval(iv); return; } t = Math.min(total, t + 1); $('.vp-track b', m).style.width = (t / total) * 100 + '%'; $('.vp-time', m).innerHTML = `<bdi class="num">${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}</bdi>`; }, 250);
    });
  }

  /* ---------- sponsored test drive (editorial verdict, car supplied by the dealer) ---------- */
  const sd = H.ads.coolrayDrive, sdCar = H.car(sd.car), sdNews = H.news.find((n) => n.id === sd.news);
  $('#drGrid').insertAdjacentHTML('beforeend', `<article class="dr dr--sp">
      <p class="dr-sp">${H.adLabel('تجربة برعاية')}<bdi>${sd.advertiser}</bdi></p>
      <button type="button" class="dr-media dr-media--photo" data-sheet="${sdCar.id}" aria-label="معاينة ${esc(H.nameText(sdCar))}">${H.imgTag(sdCar.img, '')}</button>
      <div class="dr-in"><h3>${sdNews.title}</h3><p>${sd.sub}</p>
      <div class="dr-sp-btns"><button type="button" class="btn-ghost" data-article="${sdNews.id}">اقرأ التجربة</button><button type="button" class="btn-solid" data-lead="test" data-car="${sdCar.id}" data-source="${sd.advertiser}">احجز تجربة</button></div></div>
    </article>`);

  /* ---------- guides ---------- */
  const GUIDES = [
    { t: 'أول سيارة: من أين تبدأ؟', d: 'كيف تحدد ميزانية واقعية تشمل التأمين والترخيص.', steps: ['حدد الميزانية الكاملة: السعر + التأمين + الترخيص (نحو 8% إضافية تقريباً).', 'اختر الناقل الأوتوماتيكي إذا كانت أغلب قيادتك في المدينة.', 'قارن تكلفة الصيانة الدورية لأول 3 سنوات، وليس السعر فقط.', 'جرّب سيارتين على الأقل قبل الحجز.'], crit: { body: null, uses: ['first'], budget: 1100000, power: null, brand: null, source: 'builder' } },
    { t: 'سيارة العائلة: المساحة أم التجهيزات؟', d: 'ما الذي يهم فعلاً عندما يكون في البيت أطفال.', steps: ['قِس الصندوق بعربة الأطفال أو حقائب السفر الحقيقية.', 'تأكد من نقاط تثبيت مقاعد الأطفال (ISOFIX).', 'المقاعد الخلفية المريحة أهم من الشاشات الكبيرة.', 'إذا كانت العائلة كبيرة، ابدأ بسبعة مقاعد ثم قارن.'], crit: { body: 'suv', uses: ['family'], budget: 2000000, power: null, brand: null, source: 'builder' } },
    { t: 'الكهربائية في مصر: هل أنت مستعد؟', d: 'الشحن في البيت، ومحطات الطريق، وحساب التكلفة.', steps: ['تأكد من إمكانية تركيب شاحن منزلي في مكان الركن.', 'خطط لرحلاتك الطويلة حسب محطات الشحن السريع.', 'احسب تكلفة الكيلومتر مقارنة بالبنزين.', 'اسأل عن ضمان البطارية ومدته.'], crit: { body: null, uses: ['city'], budget: 3000000, power: 'ev', brand: null, source: 'builder' } },
    { t: 'التقسيط بذكاء', d: 'المقدم والمدة والفائدة: كيف تقرأ عرض التمويل.', steps: ['مقدم أكبر يعني فائدة إجمالية أقل.', 'قارن إجمالي ما ستدفعه، وليس القسط الشهري فقط.', 'اسأل عن رسوم التأمين الإجباري ضمن التمويل.', 'اطلب عرضين على الأقل قبل التوقيع.'], crit: null },
  ];
  $('#gdGrid').innerHTML = GUIDES.map((g, i) => `<button type="button" class="gd" data-guide="${i}"><b>${g.t}</b><span>${g.d}</span><em>اقرأ الدليل، 4 دقائق</em></button>`).join('');
  $('#gdGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-guide]'); if (!b) return;
    const g = GUIDES[+b.dataset.guide];
    const m = H.openModal(`<h2 style="font-size:28px">${g.t}</h2><p style="color:var(--slate)">${g.d}</p><ol class="guide-steps">${g.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
      ${g.crit ? '<button type="button" class="btn-solid guide-cta" data-apply>اعرض سيارات تناسب هذا الدليل</button>' : '<button type="button" class="btn-solid guide-cta" data-lead="quote" data-car="tiggo7" data-source="دليل التقسيط">اطلب عرض تمويل</button>'}`, { label: g.t, cls: 'h-modal--guide' });
    const ap = $('[data-apply]', m);
    if (ap) ap.addEventListener('click', () => { crit = { ...g.crit, uses: [...g.crit.uses] }; syncSelects(); render(); H.closeModal(); $('#results').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); });
  });

  /* ---------- news: pulse (first screen) + filterable news with «عن سياراتي» ---------- */
  const moveTxt = (n) => { const c = n.cars.length ? H.car(n.cars[0]) : null; return c ? `<span class="pl-move t-${dir(c.chg30)}">${H.name(c)} ${pct(c.chg30)}</span>` : ''; };
  $('#pulseList').innerHTML = H.latest((n) => n.sec !== 'guide', 4).map((n) => `<li>
      <button type="button" data-article="${n.id}"><span class="pl-meta"><b>${n.place}</b><time>${n.time}</time></span><span class="pl-t">${n.title}</span></button>${moveTxt(n)}</li>`).join('');
  const NF = [
    ['all', 'الكل', () => true], ['eg', 'مصر', (n) => n.region === 'eg'], ['world', 'العالم', (n) => n.region === 'world'],
    ['launch', 'إطلاقات', (n) => n.sec === 'launch'], ['prices', 'أسعار وعروض', (n) => n.sec === 'prices'],
    ['ev', 'كهربائية وتكنولوجيا', (n) => n.sec === 'ev'], ['makers', 'مصنعون ووكلاء', (n) => n.sec === 'makers'],
    ['mine', 'عن سياراتي', (n) => n.cars.some((id) => saved.has(id))],
  ];
  $('#nwFilters').innerHTML = NF.map(([k, t]) => `<button type="button" data-nf="${k}" aria-pressed="${k === nwFilter}" class="${k === 'mine' ? 'nf-mine' : ''}">${t}${k === 'mine' ? ` <bdi class="num">${saved.size}</bdi>` : ''}</button>`).join('');
  const qn = H.ads.qashqaiNative;
  const nativeC = `<article class="nw nw--ad"><p class="nw-adtop">${H.adLabel('محتوى مدعوم')}<span>من <bdi>${qn.advertiser}</bdi></span></p>
      ${H.imgTag(qn.img, '', 'nw-img')}<div class="nw-in"><h3>${qn.headline}</h3><p class="nw-dek">${qn.dek}</p>
      <button type="button" class="btn-ghost" data-sheet="${qn.car}">تعرّف على السيارة</button></div></article>`;
  function renderNewsC() {
    const f = NF.find((x) => x[0] === nwFilter)[2];
    const list = H.latest((n) => f(n) && n.sec !== 'guide');
    if (!list.length) {
      $('#nwCards').innerHTML = nwFilter === 'mine'
        ? '<div class="nw-empty"><h3>لا توجد أخبار عن سياراتك بعد</h3><p>أضف سيارات للمقارنة من الاقتراحات أو التصفح، وستظهر هنا الأخبار التي تخصها.</p></div>'
        : '<div class="nw-empty"><h3>لا توجد أخبار في هذا القسم الآن</h3></div>';
      return;
    }
    const shown = nwAll ? list : list.slice(0, nwFilter === 'all' ? 5 : 6);
    const card = (n) => `<article class="nw">
        <button type="button" class="nw-media" data-article="${n.id}" tabindex="-1" aria-hidden="true">${H.imgTag(n.img, '', 'nw-img')}</button>
        <div class="nw-in"><p class="nw-meta"><b>${n.place}</b><span>${n.cat}</span><time>${n.time}</time></p>
        <h3><button type="button" data-article="${n.id}">${n.title}</button></h3>
        ${n.cars.length ? `<p class="nw-cars">${n.cars.slice(0, 2).map(H.car).map((c) => `<button type="button" data-sheet="${c.id}">${H.name(c)} <span class="t-${dir(c.chg30)}">${pct(c.chg30)}</span></button>`).join('')}</p>` : ''}</div>
      </article>`;
    const cards = shown.map(card);
    if (nwFilter === 'all' && cards.length > 3) cards.splice(3, 0, nativeC);
    $('#nwCards').innerHTML = cards.join('') + (list.length > 6 ? `<button type="button" class="nw-more btn-ghost" data-nw-more aria-expanded="${nwAll}">${nwAll ? 'عرض أقل' : `عرض كل الأخبار (${list.length})`}</button>` : '');
  }
  $('#nwFilters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-nf]'); if (!b) return;
    nwFilter = b.dataset.nf; nwAll = false;
    $$('[data-nf]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    renderNewsC();
  });
  $('#nwCards').addEventListener('click', (e) => { if (e.target.closest('[data-nw-more]')) { nwAll = !nwAll; renderNewsC(); } });
  renderNewsC();
  const pv = H.ads.p3008Vertical;
  $('#vadC').innerHTML = `<div class="vad-c-in"><p>${H.adLabel('إعلان')}</p>${H.imgTag(pv.img, '', 'vad-c-img')}
    <p class="vad-c-brand"><bdi>${pv.advertiser}</bdi></p><h3>${pv.headline}</h3><p class="vad-c-sub">${pv.sub}</p>
    <button type="button" data-lead="test" data-car="${pv.car}" data-source="${pv.advertiser}">${pv.cta}</button></div>`;

  /* ---------- campaign banner + brand entry points ---------- */
  const cp = H.ads.tucsonCampaign;
  $('#campaign').innerHTML = `${H.imgTag(cp.img, '', 'cp-img')}<div class="cp-copy"><p>${H.adLabel('إعلان')}<bdi>${cp.advertiser}</bdi></p><b>${cp.headline}</b><span>${cp.sub}</span></div>
    <button type="button" data-sheet="${cp.car}">${cp.cta}</button>`;
  $('#bcList').innerHTML = H.brands.map((b) => `<button type="button" data-brand="${b.en}"><bdi>${b.en}</bdi><small>${b.ar}</small></button>`).join('');

  /* ---------- delegation ---------- */
  document.addEventListener('click', (e) => {
    const s = e.target.closest('[data-save]'); if (s) { toggleSave(s.dataset.save); return; }
    const sh = e.target.closest('[data-sheet]'); if (sh) { carSheet(sh.dataset.sheet); return; }
    const v = e.target.closest('[data-video]'); if (v) { openVideo(v.dataset.video); return; }
    const a = e.target.closest('[data-article]'); if (a) { H.articlePreview(a.dataset.article); return; }
    const br = e.target.closest('[data-brand]'); if (br) { H.brandPreview(br.dataset.brand); return; }
    const l = e.target.closest('[data-lead]'); if (l) H.leadForm(l.dataset.car, l.dataset.lead, l.dataset.source || '');
  });

  // initial state
  document.fonts.ready.then(syncSelects);
  addEventListener('resize', () => { clearTimeout(window.__sz); window.__sz = setTimeout(syncSelects, 120); });
  syncSelects();
  render();
  renderBrowse();
  renderTray();
})();
