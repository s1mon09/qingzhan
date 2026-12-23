/* 轻栈 · 出站跳转：?to=<key>&src=<位置> */
(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var key = (params.get('to') || '').trim().toLowerCase();
  var src = (params.get('src') || 'direct').replace(/[^a-z0-9_-]/gi, '').slice(0, 32) || 'direct';
  var links = window.SITE_LINKS || {};
  var item = links[key];

  var titleEl = document.getElementById('title');
  var hostEl = document.getElementById('host');
  var destEl = document.getElementById('dest');
  var noteEl = document.getElementById('aff-note');
  var errEl = document.getElementById('err-note');
  var contEl = document.getElementById('continue');
  var perkEl = document.getElementById('perk-note');
  var progress = document.querySelector('.progress');

  if (!item || !item.url) {
    if (titleEl) titleEl.textContent = '没有找到这个链接';
    if (destEl) destEl.textContent = '参数无效或该工具尚未收录';
    if (errEl) {
      errEl.textContent = '请从页面上的按钮重新进入；如果一直这样，说明链接配置有误。';
      errEl.classList.add('show');
    }
    if (progress) progress.style.display = 'none';
    if (contEl) { contEl.href = '../'; contEl.textContent = '回到首页'; }
    return;
  }

  var useAffiliate = !!(item.program && item.affiliate && String(item.affiliate).trim());
  var raw = useAffiliate ? String(item.affiliate).trim() : String(item.url).trim();

  /* 仅对本站允许的 utm 参数做拼接，不碰其他参数 */
  var target;
  try {
    target = new URL(raw);
    target.searchParams.set('utm_source', 'qingzhan');
    target.searchParams.set('utm_medium', useAffiliate ? 'affiliate' : 'referral');
    target.searchParams.set('utm_campaign', src);
  } catch (e) {
    target = null;
  }

  if (!target) {
    if (titleEl) titleEl.textContent = '链接配置有误';
    if (destEl) destEl.textContent = '无法解析目标地址';
    if (progress) progress.style.display = 'none';
    return;
  }

  var finalUrl = target.toString();
  if (perkEl) {
    if (item.perk) { perkEl.textContent = item.perk; perkEl.hidden = false; }
    else { perkEl.hidden = true; }
  }

  if (titleEl) titleEl.textContent = '正在前往 ' + item.name;
  if (hostEl) hostEl.textContent = target.hostname;
  if (destEl) destEl.textContent = target.hostname;
  if (contEl) contEl.href = finalUrl;

  if (noteEl) {
    if (useAffiliate) {
      noteEl.textContent = '这是推广链接：你通过它下单，本站可能获得佣金；你支付的价格不变。';
      noteEl.classList.add('show');
    } else if (item.program) {
      noteEl.textContent = '官方直达链接：本站尚未接入该项目的推广，按官方价格购买即可。';
      noteEl.classList.add('show');
    } else {
      noteEl.textContent = '官方直达链接，无佣金。放进清单是因为它值得用。';
      noteEl.classList.add('show');
    }
  }

  document.title = '正在前往 ' + item.name + ' · 轻栈';

  /* 把来源记在本站分析里（Cloudflare Web Analytics 会记录 /go/ 的页面浏览） */
  setTimeout(function () { window.location.replace(finalUrl); }, 850);
})();
