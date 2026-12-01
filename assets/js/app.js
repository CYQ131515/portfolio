/* ============================================================
   交互层：渲染、案例路由、放大、入场。
   没有框架，也没有构建步骤。
   ============================================================ */
(function () {
  'use strict';

  const S = window.SITE;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- 内容渲染 ---------------- */

  // 关于
  const prose = $('#about-prose');
  S.about.forEach((text, i) => prose.appendChild(el('p', i === 0 ? 'rv is-lead' : 'rv', text)));

  // 简历入口（尺寸与文件名只写在一个地方）
  $$('a[download]').forEach((a) => {
    if (!/resume/.test(a.getAttribute('href') || '')) return;
    a.setAttribute('href', S.resume);
    const small = a.querySelector('small');
    if (small && a.classList.contains('link-u--lead')) {
      small.textContent = 'PDF · ' + S.resumeSize;
    }
  });

  // 两本账本：服装设计作品 / AI 产品
  const ledgers = { fashion: $('#ledger-fashion'), product: $('#ledger-products') };
  const groupOf = (p) => (p.group === 'fashion' ? 'fashion' : 'product');
  const byId = {};
  S.projects.forEach((p, i) => { byId[p.id] = { p, i }; });

  S.projects.forEach((p, idx) => {
    const li = el('li', 'ledger__row rv');
    li.dataset.id = p.id;
    const btn = el('button');
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.innerHTML =
      '<span class="ledger__year">' + (p.chapter || p.year) + '</span>' +
      '<span class="ledger__name">' + p.title + '</span>' +
      '<span class="ledger__lead">' + p.lead + '</span>' +
      '<span class="ledger__plate"><img class="ledger__thumb" src="' + p.stage + '" alt="' + p.title + ' 界面" loading="' + (idx < 3 ? 'eager' : 'lazy') + '" decoding="async" width="1200" height="750"></span>';
    btn.addEventListener('click', () => { location.hash = '#/work/' + p.id; });
    li.appendChild(btn);
    (ledgers[groupOf(p)] || ledgers.product || ledgers.fashion).appendChild(li);
  });

  // 筛选（只在「AI 产品」那本账本存在时生效）
  const filters = $('#filters');
  if (filters && ledgers.product) {
    const products = S.projects.filter((p) => groupOf(p) === 'product');
    const cats = ['全部'].concat(Array.from(new Set(products.map((p) => p.category))));
    const applyFilter = (cat, activeBtn) => {
      $$('button', filters).forEach((b) => b.setAttribute('aria-pressed', String(b === activeBtn)));
      $$('.ledger__row', ledgers.product).forEach((r) => {
        const p = byId[r.dataset.id].p;
        const hit = cat === '全部' || p.category === cat;
        r.hidden = !hit;
        if (hit) r.classList.add('is-in');
      });
    };
    cats.forEach((c, i) => {
      const b = el('button', null, c);
      b.type = 'button';
      b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      b.addEventListener('click', () => applyFilter(c, b));
      filters.appendChild(b);
    });
  }

  // 能力表
  const sheet = $('#skills-sheet');
  $('#skills-title').textContent = S.skills.title;
  $('#skills-note').textContent = S.skills.note;
  S.skills.groups.forEach((g) => {
    const box = el('div', 'sheet__group rv');
    box.appendChild(el('h3', null, g.name));
    g.items.forEach((it) => {
      const row = el('div', 'sheet__item');
      row.innerHTML = '<div><b>' + it.name + '</b><em>' + it.note + '</em></div><span>' + it.meta + '</span>';
      box.appendChild(row);
    });
    sheet.appendChild(box);
  });

  // 经历
  const exp = $('#experience-list');
  S.experience.forEach((e) => {
    const li = el('li', 'ledger__row rv');
    li.innerHTML =
      '<p class="ledger__year">' + e.period + '</p>' +
      '<p class="ledger__name">' + e.org + '</p>' +
      '<p class="ledger__meta">' + e.role + '</p>' +
      '<p class="ledger__note">' + [e.note, e.note2, e.note3].filter(Boolean).join('<br>') + '</p>';
    exp.appendChild(li);
  });

  // 联系
  $('#contact-lead').textContent = S.contactLead;
  const rows = $('#contact-rows');
  const contactItems = [
    { label: '写信', value: S.email, href: 'mailto:' + S.email },
    { label: '电话', value: S.phone, href: 'tel:' + S.phone },
    { label: '现居', value: S.city },
    { label: '看机会', value: S.openTo || '服装设计师' },
  ];
  contactItems.forEach((it) => {
    const li = el('li');
    const inner =
      '<small class="rows__label">' + it.label + '</small><span class="rows__value">' + it.value + '</span>';
    if (it.href) {
      const a = el('a', null, inner);
      a.href = it.href;
      li.appendChild(a);
    } else {
      li.appendChild(el('div', 'rowpad', inner));
    }
    rows.appendChild(li);
  });

  // 素材署名
  const cl = $('#credits-list');
  S.credits.forEach((c) => cl.appendChild(el('li', null, c)));

  /* ---------------- 入场 ---------------- */

  const pending = new Set();
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          reveal(en.target);
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0 })
    : null;

  function reveal(node) {
    if (!node || node.classList.contains('is-in')) return;
    node.classList.add('is-in');
    pending.delete(node);
    io && io.unobserve(node);
  }
  function watch(node) {
    if (!node || node.classList.contains('rv')) {
      if (node) pending.add(node);
      return;
    }
    node.classList.add('rv');
    pending.add(node);
    io && io.observe(node);
  }
  // 兜底：任何滚动都可能补上（快速滚动时观察器会漏）
  function sweep() {
    if (!pending.size) return;
    const h = window.innerHeight;
    pending.forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.top < h * 0.94) reveal(n);
    });
  }

  function watchAll() {
    $$('.rv').forEach((n) => { pending.add(n); io && io.observe(n); });
    $$('.kicker, .sec-title, .hero__title, .hero__lead, .hero__acts, .hero__meta, .hero__plate, .plate--close, .sheet__group, .skills__note, .contact__lead, .rows li, .contact__foot, .band__top')
      .forEach(watch);
    if (!io) pending.forEach(reveal);
    sweep();
  }
  watchAll();

  /* ---------------- 导航状态 ---------------- */

  const navLinks = $$('[data-nav]');
  const navSections = navLinks
    .map((a) => ({ a, sec: document.querySelector(a.getAttribute('href')) }))
    .filter((x) => x.sec);
  if ('IntersectionObserver' in window) {
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const hit = navSections.find((x) => x.sec === en.target);
        if (!hit) return;
        if (en.isIntersecting) {
          navLinks.forEach((a) => a.classList.remove('is-here'));
          hit.a.classList.add('is-here');
        }
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    navSections.forEach((x) => navIO.observe(x.sec));
  }

  /* ---------------- 案例详情 ---------------- */

  const detail = $('#detail');
  const detailBody = $('#detail-body');
  const detailNav = $('#detail-nav');
  const detailPos = $('#detail-pos');
  let lastFocus = null;
  let openId = null;
  let closeTimer = null;
  const baseTitle = document.title;

  const detailOpen = () => !detail.hidden;

  function projectHTML(p) {
    let out = '';
    out += '<h1 class="detail__title" id="detail-title">' + p.title + '</h1>';
    out += '<p class="detail__sub">' + p.subtitle + '</p>';
    out += '<p class="detail__lead">' + p.lead + '</p>';
    out += '<dl class="detail__meta">' +
      '<div><dt>类型</dt><dd>' + p.kind + '</dd></div>' +
      '<div><dt>年份</dt><dd>' + p.year + '</dd></div>' +
      '<div><dt>周期</dt><dd>' + p.duration + '</dd></div>' +
      '<div><dt>分类</dt><dd>' + p.category + '</dd></div>' +
      '</dl>';

    if (!p.hideCover) out += '<figure class="detail__cover">' +
      '<img src="' + (p.cover || p.stage) + '" alt="' + p.title + ' 界面" loading="eager" decoding="async" width="1600" height="1000" data-zoom="' + p.title + ' · ' + p.subtitle + '">' +
      '<figcaption>' + p.title + ' · ' + p.subtitle + '</figcaption>' +
      '</figure>';

    p.body.forEach((b) => {
      if (b.t === 'h') out += '<h3>' + b.v + '</h3>';
      else if (b.t === 'p') out += '<p>' + b.v + '</p>';
      else if (b.t === 'q') out += '<blockquote>' + b.v + '</blockquote>';
      else if (b.t === 'pages') {
        out += '<div class="pages">' + b.v.map((src, i) =>
          '<img src="' + src + '" alt="作品集第 ' + (i + 1) + ' 页" loading="lazy" decoding="async" width="1280" height="721" data-zoom="作品集 · 第 ' + (i + 1) + ' 页">').join('') + '</div>';
      }
      else if (b.t === 'palette') {
        out += '<ul class="palette">' + b.v.map((c) =>
          '<li><span class="palette__chip" style="background:' + c.hex + '"></span>' +
          '<b>' + c.name + '</b><em>' + c.hex + '</em></li>').join('') + '</ul>';
      }
      else if (b.t === 'fig') {
        const crop = b.crop ? ' crop crop--' + b.crop : '';
        out += '<figure class="' + crop.trim() + '">' +
          '<img src="' + b.img + '" alt="' + (b.cap || p.title) + '" loading="lazy" width="1600" height="1000" data-zoom="' + (b.cap || '') + '">' +
          (b.cap ? '<figcaption>' + b.cap + '</figcaption>' : '') +
          '</figure>';
      } else if (b.t === 'video') {
        const vtype = /\.mp4$/i.test(b.src) ? 'video/mp4' : 'video/webm';
        out += '<figure><video class="' + (b.portrait ? 'is-portrait' : '') + '" controls preload="metadata" playsinline poster="' + b.still + '"><source src="' + b.src + '" type="' + vtype + '"></video>' +
          (b.cap ? '<figcaption>' + b.cap + '</figcaption>' : '') + '</figure>';
      }
    });

    if (p.video) {
      out += '<figure><video controls preload="metadata" playsinline poster="' + p.video.poster + '">' +
        '<source src="' + p.video.src + '" type="video/webm"></video>' +
        (p.video.cap ? '<figcaption>' + p.video.cap + '</figcaption>' : '') + '</figure>';
    }

    if (p.attachments && p.attachments.length) {
      out += '<div class="attach"><h3>附件</h3><p>' + p.attachments.length + ' 份文件：PDF 可以在页面内预览，其余直接下载。</p>';
      p.attachments.forEach((a) => {
        const ext = (a.file.split('.').pop() || '').toUpperCase();
        out += '<a href="' + a.file + '" download>' +
          '<span><b>' + a.name + '</b><em>' + (a.note || '') + '</em></span>' +
          '<span>' + a.size + ' · ' + ext + '</span></a>';
      });
      out += '</div>';
    }
    return out;
  }

  function renderNav(p) {
    const siblings = S.projects.filter((x) => groupOf(x) === groupOf(p));
    if (siblings.length < 2) { detailNav.innerHTML = ''; return; }
    const at = siblings.findIndex((x) => x.id === p.id);
    const prev = siblings[(at - 1 + siblings.length) % siblings.length];
    const next = siblings[(at + 1) % siblings.length];
    detailNav.innerHTML =
      '<a href="#/work/' + prev.id + '" data-prev><small>上一件</small><b>' + prev.title + '</b></a>' +
      '<a href="#/work/' + next.id + '" data-next><small>下一件</small><b>' + next.title + '</b></a>';
  }

  function openDetail(id) {
    const rec = byId[id];
    if (!rec) return;
    const { p, i } = rec;
    if (!detailOpen()) {
      lastFocus = document.activeElement;
      document.documentElement.style.overflow = 'hidden';
      detail.hidden = false;
      requestAnimationFrame(() => detail.classList.add('is-open'));
    }
    detail.scrollTop = 0;
    detailBody.className = 'detail__article' + (p.wide ? ' is-wide' : '');
    detailBody.innerHTML = projectHTML(p);
    renderNav(p);
    detailPos.textContent = p.category + ' · ' + p.year;
    document.title = p.title + ' · ' + p.subtitle + ' — ' + S.name;
    openId = id;
    clearTimeout(closeTimer);
    setTimeout(() => detail.focus({ preventScroll: true }), 60);
  }

  function closeDetail(instant) {
    if (!detailOpen()) return;
    detail.classList.remove('is-open');
    openId = null;
    document.title = baseTitle;
    const done = () => {
      detail.hidden = true;
      detailBody.innerHTML = '';
      document.documentElement.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    if (instant || reduced()) done();
    else { clearTimeout(closeTimer); closeTimer = setTimeout(done, 360); }
  }

  $('#detail-back').addEventListener('click', () => { location.hash = '#work'; });
  $('#detail-close').addEventListener('click', () => { location.hash = '#work'; });

  detailNav.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    location.hash = a.getAttribute('href');
  });

  detail.addEventListener('click', (e) => {
    const att = e.target.closest('.attach a');
    if (att) {
      const href = att.getAttribute('href') || '';
      if (/\.pdf($|[?#])/i.test(href)) {
        e.preventDefault();
        openViewer(href, att.querySelector('b') ? att.querySelector('b').textContent : '附件');
      }
      return; // 非 PDF：按 download 属性直接下载
    }
    const img = e.target.closest('img[data-zoom]');
    if (!img) return;
    openLightbox(img.src, img.getAttribute('data-zoom'));
  });

  // 键盘
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (viewerOpen()) { closeViewer(); return; }
      if (lightboxOpen()) { closeLightbox(); return; }
      if (detailOpen()) { location.hash = '#work'; return; }
    }
    if (detailOpen() && !lightboxOpen() && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      const rec = byId[openId];
      if (!rec) return;
      const step = e.key === 'ArrowRight' ? 1 : -1;
      const target = S.projects[(rec.i + step + S.projects.length) % S.projects.length];
      location.hash = '#/work/' + target.id;
      return;
    }
    if (e.key !== 'Tab') return;
    const scope = viewerOpen() ? viewer : detailOpen() ? detail : null;
    if (!scope) return;
    const focusables = $$('a[href], button, video[controls], iframe, [tabindex]:not([tabindex="-1"])', scope)
      .filter((n) => n.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // 路由
  function route() {
    const m = location.hash.match(/^#\/work\/([A-Za-z0-9_-]+)$/);
    if (m) openDetail(m[1]);
    else if (detailOpen()) closeDetail();
    else if (/^#[A-Za-z]/.test(location.hash)) {
      const t = document.querySelector(location.hash);
      if (t) t.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    }
  }
  window.addEventListener('hashchange', route);

  /* ---------------- 附件查看 ---------------- */

  const viewer = $('#viewer');
  const viewerName = $('#viewer-name');
  const viewerFrame = $('#viewer-frame');
  const viewerDl = $('#viewer-dl');
  const viewerOpen = () => !viewer.hidden;

  let viewerTimer = null;
  function openViewer(src, name) {
    if (!src) return;
    viewerName.textContent = name || '附件';
    viewerDl.href = src;
    const hint = $('#viewer-hint');
    hint.hidden = true;
    let loaded = false;
    viewerFrame.onload = () => { loaded = true; hint.hidden = true; };
    viewerFrame.src = src;
    viewer.hidden = false;
    requestAnimationFrame(() => viewer.classList.add('is-open'));
    setTimeout(() => $('#viewer-close').focus({ preventScroll: true }), 60);
    // 有些环境（本地 file:// 直接打开）不允许内嵌 PDF，这时给一句说明
    clearTimeout(viewerTimer);
    viewerTimer = setTimeout(() => { if (!loaded) hint.hidden = false; }, 1600);
  }

  function closeViewer() {
    if (!viewerOpen()) return;
    viewer.classList.remove('is-open');
    const done = () => {
      viewer.hidden = true;
      viewerFrame.src = 'about:blank';
      viewerDl.href = '#';
      if (detailOpen()) $('#detail-back').focus({ preventScroll: true });
    };
    if (reduced()) done();
    else setTimeout(done, 320);
  }

  $('#viewer-close').addEventListener('click', closeViewer);

  /* ---------------- 图片放大 ---------------- */

  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightbox-img');
  const lightboxCap = $('#lightbox-cap');
  const lightboxOpen = () => !lightbox.hidden;

  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || '';
    lightboxCap.textContent = caption || '';
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add('is-open'));
    lightbox.focus({ preventScroll: true });
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    setTimeout(() => {
      lightbox.hidden = true;
      lightboxImg.src = '';
      if (detailOpen()) $('#detail-back').focus({ preventScroll: true });
    }, reduced() ? 0 : 320);
  }
  $('#lightbox-close').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target === lightboxImg) closeLightbox();
  });

  /* ---------------- 复制 ---------------- */

  const toast = $('#copy-toast');
  let toastTimer = null;
  function copy(text) {
    const done = () => {
      toast.textContent = '已复制 ' + text;
      toast.classList.add('is-on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('is-on'), 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallback(text, done));
    } else fallback(text, done);
  }
  function fallback(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (err) { /* 复制失败时用户仍能看到文字 */ }
    document.body.removeChild(ta);
  }

  /* ---------------- 滚动兜底 ---------------- */

  let ticking = false;
  let rafId = 0;
  let fallbackId = 0;
  function runScrollWork() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (fallbackId) { clearTimeout(fallbackId); fallbackId = 0; }
    try {
      sweep();
    } catch (err) {
      // 任何一次异常都不能让后面所有滚动失去响应
    } finally {
      ticking = false;
    }
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    rafId = requestAnimationFrame(runScrollWork);
    fallbackId = setTimeout(runScrollWork, 180);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* ---------------- 启动 ---------------- */

  route();
  setTimeout(sweep, 400);
  setTimeout(sweep, 1200);
  window.__SITE_READY = true;
})();
