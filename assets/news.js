/* 轻栈 · 资讯列表：读取 data/news.js（window.QZ_NEWS）并渲染
   首页只看前 N 条（compact），/news/ 页带标签筛选与搜索（full）。
   内容来自第三方 RSS，全部用 textContent 写入，不拼 HTML。 */
(function () {
  'use strict';

  var data = window.QZ_NEWS;
  var links = window.SITE_LINKS || {};

  var containers = document.querySelectorAll('[data-news]');
  if (!containers.length) return;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function fmtTime(iso) {
    var t = new Date(iso).getTime();
    if (!t) return '';
    var diff = Math.floor((Date.now() - t) / 1000);
    if (diff < 60) return '刚刚';
    if (diff < 3600) return Math.floor(diff / 60) + ' 分钟前';
    if (diff < 86400) return Math.floor(diff / 3600) + ' 小时前';
    if (diff < 86400 * 7) return Math.floor(diff / 86400) + ' 天前';
    var d = new Date(t);
    return (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
  }

  function fmtUpdated(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function skeleton(listEl, count) {
    listEl.innerHTML = '';
    for (var i = 0; i < count; i++) {
      var box = el('div', 'news-sk');
      box.appendChild(el('span', 'sk sk-meta'));
      box.appendChild(el('span', 'sk sk-title'));
      box.appendChild(el('span', 'sk sk-line'));
      listEl.appendChild(box);
    }
  }

  function renderItem(item, opts) {
    var art = el('article', 'news');
    var meta = el('div', 'news-meta');
    meta.appendChild(el('span', 'news-src', item.source));
    var time = el('time', null, fmtTime(item.publishedAt));
    time.dateTime = item.publishedAt;
    meta.appendChild(time);
    art.appendChild(meta);

    var body = el('div', 'news-body');
    var h = el('h3', 'news-title');
    var a = el('a', null, item.title);
    a.href = item.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    h.appendChild(a);
    body.appendChild(h);

    if (!opts.compact && item.summary) {
      body.appendChild(el('p', 'news-sum', item.summary));
    }

    var foot = el('div', 'news-foot');
    var tags = opts.compact ? (item.tags || []).slice(0, 1) : (item.tags || []);
    tags.forEach(function (tg, i) {
      foot.appendChild(el('span', i === 0 ? 'tag tag-strong' : 'tag', tg));
    });
    if (item.tool && links[item.tool]) {
      var link = el('a', 'news-tool', '相关：' + links[item.tool].name + ' ↗');
      link.href = (opts.go || '') + '?to=' + encodeURIComponent(item.tool) + '&src=news';
      foot.appendChild(link);
    }
    body.appendChild(foot);
    art.appendChild(body);
    return art;
  }

  function showError(listEl) {
    listEl.innerHTML = '';
    var box = el('div', 'empty show');
    box.appendChild(el('p', null, '资讯没有加载出来。可以刷新重试，或直接订阅 RSS。'));
    var a = el('a', 'news-tool', '打开 feed.xml →');
    a.href = (listEl.getAttribute('data-rss') || 'feed.xml');
    box.appendChild(a);
    listEl.appendChild(box);
  }

  var items = (data && data.items) ? data.items.slice() : [];

  containers.forEach(function (listEl) {
    var compact = listEl.getAttribute('data-view') === 'compact';
    var limit = parseInt(listEl.getAttribute('data-count') || '6', 10);
    var goBase = listEl.getAttribute('data-go') || '';
    var rss = listEl.getAttribute('data-rss') || 'feed.xml';

    listEl.setAttribute('data-rss', rss);

    if (!items.length) {
      showError(listEl);
      return;
    }

    if (compact) {
      /* 先保证来源不重复：每个来源取最新一条，再按时间补满 */
      var seen = {}, picked = [], rest = [];
      items.forEach(function (it) {
        if (!seen[it.source]) { seen[it.source] = 1; picked.push(it); } else { rest.push(it); }
      });
      picked = picked.concat(rest).slice(0, limit);

      listEl.innerHTML = '';
      picked.forEach(function (it) {
        listEl.appendChild(renderItem(it, { compact: true, go: goBase }));
      });
      return;
    }

    /* ---------- full 视图：筛选 + 搜索 ---------- */
    var scope = listEl.closest('[data-news-scope]') || document;
    var chipsBox = scope.querySelector('[data-news-chips]');
    var searchInput = scope.querySelector('[data-news-search]');
    var countEl = scope.querySelector('[data-news-count]');
    var state = { tag: '全部', q: '' };

    function tagsWithCount() {
      var map = {};
      items.forEach(function (it) {
        (it.tags || []).forEach(function (t) { map[t] = (map[t] || 0) + 1; });
      });
      return map;
    }

    function apply() {
      var q = state.q.trim().toLowerCase();
      var list = items.filter(function (it) {
        if (state.tag !== '全部' && (it.tags || []).indexOf(state.tag) === -1) return false;
        if (!q) return true;
        var hay = ((it.title || '') + ' ' + (it.summary || '') + ' ' + (it.source || '')).toLowerCase();
        return hay.indexOf(q) !== -1;
      });
      listEl.innerHTML = '';
      list.forEach(function (it) {
        listEl.appendChild(renderItem(it, { compact: false, go: goBase }));
      });
      if (!list.length) {
        var none = el('div', 'empty show', '没有匹配的资讯。换个关键词，或点「全部」。');
        listEl.appendChild(none);
      }
      if (countEl) {
        countEl.textContent = '共 ' + list.length + ' 条' + (data.generatedAt ? ' · 更新于 ' + fmtUpdated(data.generatedAt) : '');
      }
    }

    if (chipsBox) {
      var counts = tagsWithCount();
      var names = ['全部'].concat(Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }));
      chipsBox.innerHTML = '';
      names.forEach(function (name) {
        var b = el('button', 'chip', name + ' ' + (name === '全部' ? items.length : counts[name]));
        b.type = 'button';
        b.setAttribute('data-tag', name);
        b.setAttribute('aria-pressed', name === '全部' ? 'true' : 'false');
        b.addEventListener('click', function () {
          state.tag = name;
          chipsBox.querySelectorAll('.chip').forEach(function (c) {
            c.setAttribute('aria-pressed', c === b ? 'true' : 'false');
          });
          apply();
        });
        chipsBox.appendChild(b);
      });
    }

    if (searchInput) {
      var timer = null;
      searchInput.addEventListener('input', function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          state.q = searchInput.value || '';
          apply();
        }, 120);
      });
    }

    skeleton(listEl, 4);
    apply();
  });

  /* 首页 hero 里的一行最新标题 */
  var ticker = document.querySelector('[data-news-ticker]');
  if (ticker && items.length) {
    var top = items[0];
    var titleEl = ticker.querySelector('[data-ticker-title]');
    var timeEl = ticker.querySelector('[data-ticker-time]');
    if (titleEl) titleEl.textContent = top.title;
    if (timeEl) timeEl.textContent = fmtTime(top.publishedAt);
    ticker.href = top.url;
    ticker.target = '_blank';
    ticker.rel = 'noopener noreferrer';
    ticker.hidden = false;
  }
})();
