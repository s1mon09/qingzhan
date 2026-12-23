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
