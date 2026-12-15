/*
 * HENA CARS V4 Final — behaviour shared by all three pages. Loaded last, after each page's own script.
 * 1. Main navigation menu button (narrow screens): a non-modal disclosure.
 * 2. Context strip (B and C): marks the section in view, keeps the active tab visible, stuck state.
 * 3. Image crops: gives card images a clipping frame so the hover zoom stays inside the crop.
 * Nothing here changes content. Motion follows prefers-reduced-motion.
 */
(() => {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 1. Menu button ---------- */
  const btn = document.querySelector('.nav-toggle');
  const nav = document.getElementById('siteNav');
  if (btn && nav) {
    const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
    const set = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    btn.addEventListener('click', () => set(!isOpen()));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) { set(false); btn.focus(); }
    });
    document.addEventListener('click', (e) => {
      if (isOpen() && !nav.contains(e.target) && !btn.contains(e.target)) set(false);
    });
    // Tabbing out of the open panel closes it, so it never covers the content being focused
    nav.addEventListener('focusout', (e) => {
      if (isOpen() && e.relatedTarget && !nav.contains(e.relatedTarget) && e.relatedTarget !== btn) set(false);
    });
    matchMedia('(min-width: 1100px)').addEventListener('change', (m) => { if (m.matches) set(false); });
  }

  /* ---------- 2. Context strip ---------- */
  const ctx = document.getElementById('ctx');
  if (ctx) {
    const tabs = ctx.querySelector('.ctx-tabs');
    const links = [...tabs.querySelectorAll('a[href^="#"]')];
    const pairs = links.map((a) => [a, document.getElementById(decodeURIComponent(a.hash.slice(1)))]).filter((p) => p[1]);
    let active = links.find((a) => a.hasAttribute('aria-current')) || null;

    const reveal = (a) => {
      if (tabs.scrollWidth <= tabs.clientWidth + 1) return;
      const r = a.getBoundingClientRect(), s = tabs.getBoundingClientRect();
      if (r.left >= s.left + 8 && r.right <= s.right - 8) return;
      tabs.scrollBy({ left: (r.left + r.width / 2) - (s.left + s.width / 2), behavior: 'auto' }); // instant: a smooth sideways scroll could swallow a tap on a tab
    };
    const setActive = (a) => {
      if (a === active) return;
      if (active) active.removeAttribute('aria-current');
      active = a;
      if (a) { a.setAttribute('aria-current', 'location'); reveal(a); }
    };
    const update = () => {
      const bar = ctx.getBoundingClientRect();
      ctx.classList.toggle('is-stuck', bar.top <= 0 && scrollY > 0);
      const line = bar.bottom + 40;
      const atEnd = innerHeight + scrollY >= doc.scrollHeight - 4;
      let best = null, bestTop = -Infinity;
      for (const [a, t] of pairs) {
        const top = t.getBoundingClientRect().top;
        const limit = atEnd ? innerHeight - 40 : line;
        if (top <= limit && top > bestTop) { best = a; bestTop = top; }
      }
      setActive(best || links[0]);
    };
    let queued = false;
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    update();
    // Soft edge on the tab track only while more sections lie beyond it (RTL: scrollLeft runs negative)
    const scroller = tabs.parentElement;
    const edge = () => scroller.classList.toggle('has-more', Math.abs(tabs.scrollLeft) + tabs.clientWidth < tabs.scrollWidth - 2);
    tabs.addEventListener('scroll', edge, { passive: true });
    addEventListener('resize', edge);
    edge();
  }

  /* ---------- 3. Crop frames for the image hover zoom ---------- */
  // Images whose own box is the crop (no clipping parent). Each gets a block frame that takes over
  // the image's margin, radius and grid placement, so the layout is unchanged.
  const crop = [
    '.td-img', '.st-img', '.il-img', '.evc-img', '.drive > img', '.pg-row > img',
    '.nf-lead-img', '.ln-img', '.an-img',
  ].join(',');
  document.querySelectorAll(crop).forEach((img) => {
    if (img.parentElement.classList.contains('zc')) return;
    const cs = getComputedStyle(img);
    const frame = document.createElement('span');
    frame.className = 'zc';
    const keep = ['margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'border-radius', 'grid-column-start', 'grid-column-end', 'grid-row-start', 'grid-row-end', 'align-self', 'justify-self', 'order', 'flex-shrink'];
    keep.forEach((p) => frame.style.setProperty(p, cs.getPropertyValue(p)));
    img.style.margin = '0';
    img.parentElement.insertBefore(frame, img);
    frame.appendChild(img);
  });

  /* ---------- 4. Wide tables scroll inside a labelled, focusable region on narrow screens ---------- */
  document.querySelectorAll('.plog-table').forEach((t) => {
    if (t.parentElement.classList.contains('tscroll')) return;
    const frame = document.createElement('div');
    frame.className = 'tscroll';
    frame.setAttribute('role', 'region');
    const cap = t.querySelector('caption');
    frame.setAttribute('aria-label', cap ? cap.textContent.trim() : 'جدول');
    t.parentElement.insertBefore(frame, t);
    frame.appendChild(t);
    // Focusable only when it actually scrolls, so keyboard users can scroll it
    const sync = () => { if (frame.scrollWidth > frame.clientWidth + 1) frame.tabIndex = 0; else frame.removeAttribute('tabindex'); };
    sync(); addEventListener('resize', sync);
  });
})();
