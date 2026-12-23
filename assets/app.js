/* 轻栈 · 站点脚本：主题切换、推广角标同步、筛选 */
(function () {
  'use strict';

  /* ---------- 1. 主题 ---------- */
  var KEY = 'qz-theme';
  var root = document.documentElement;

  function readStored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function store(v) {
    try { localStorage.setItem(KEY, v); } catch (e) { /* 忽略隐私模式报错 */ }
  }
  function systemDark() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function effective() {
    var s = root.getAttribute('data-theme');
    if (s === 'dark' || s === 'light') return s;
    return systemDark() ? 'dark' : 'light';
  }

  var saved = readStored();
  if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);

  var btn = document.querySelector('[data-theme-toggle]');
  if (btn) {
    btn.addEventListener('click', function () {
      var next = effective() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      store(next);
      btn.setAttribute('aria-label', next === 'dark' ? '切换到浅色模式' : '切换到深色模式');
    });
  }

  /* ---------- 2. 推广角标：以 data/links.js 为准 ---------- */
  var LINKS = window.SITE_LINKS || {};

  function linkOf(key) {
    return LINKS[key] || null;
  }
  function isAffiliateActive(key) {
    var item = linkOf(key);
    return !!(item && item.program && item.affiliate && item.affiliate.trim());
  }

  document.querySelectorAll('[data-aff-badge]').forEach(function (el) {
    var key = el.getAttribute('data-aff-key');
    if (isAffiliateActive(key)) {
      el.textContent = '含推广';
      el.hidden = false;
    } else {
      el.textContent = '';
      el.hidden = true;
    }
  });

  /* ---------- 3. 分类页筛选 ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-key]')).filter(function (c) {
    return c.classList.contains('card');
  });
  var emptyEl = document.querySelector('[data-empty]');

  if (!chips.length || !cards.length) return;

  function matches(card, filter) {
    var key = card.getAttribute('data-key');
    if (filter === 'all') return true;
    if (filter === 'free') return card.getAttribute('data-free') === '1';
    if (filter === 'paid') return card.getAttribute('data-paid') === '1';
    if (filter === 'aff') return isAffiliateActive(key);
    return true;
  }

  function apply(filter) {
    var shown = 0;
    cards.forEach(function (card) {
      var ok = matches(card, filter);
      card.hidden = !ok;
      if (ok) shown++;
    });
    if (emptyEl) emptyEl.classList.toggle('show', shown === 0);
    chips.forEach(function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-filter') === filter ? 'true' : 'false');
    });
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      apply(f);
      if (history.replaceState) {
        var url = new URL(window.location.href);
        if (f === 'all') url.searchParams.delete('f'); else url.searchParams.set('f', f);
        history.replaceState(null, '', url.toString());
      }
    });
  });

  var initial = new URLSearchParams(window.location.search).get('f');
  if (initial && chips.some(function (c) { return c.getAttribute('data-filter') === initial; })) {
    apply(initial);
  }
})();

/* ---------- 4. 顶部导航滚动阴影 ---------- */
(function () {
  var header = document.querySelector('.site-header');
  if (!header) return;
  var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 6); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------- 5. 卡片滚动出现（减弱动效时跳过） ---------- */
(function () {
  if (!('IntersectionObserver' in window) || !window.matchMedia) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var targets = document.querySelectorAll('.card, .cat, .principle, .band');
  if (!targets.length) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add('in');
      io.unobserve(el);
      /* 动画结束就摘掉类，避免影响 :hover 的 transform */
      setTimeout(function () {
        el.classList.remove('reveal', 'in');
        el.style.transitionDelay = '';
      }, 700);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });

  Array.prototype.forEach.call(targets, function (el, i) {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 3) * 70 + 'ms';
    io.observe(el);
  });
})();

/* ---------- 6. 福利行：文案来自 data/links.js 的 perk ---------- */
(function () {
  var links = window.SITE_LINKS || {};
  document.querySelectorAll('[data-perk]').forEach(function (el) {
    var item = links[el.getAttribute('data-perk')];
    if (!item || !item.perk) { el.hidden = true; return; }
    el.textContent = item.perk;
    el.hidden = false;
  });
})();

/* ---------- 7. 回到顶部 ---------- */
(function () {
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'to-top';
  btn.setAttribute('aria-label', '回到顶部');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/></svg>';
  document.body.appendChild(btn);

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function toggle() { btn.classList.toggle('show', window.scrollY > 480); }
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    var brand = document.querySelector('.brand');
    if (brand) brand.focus({ preventScroll: true });
  });
})();
