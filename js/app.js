/* 畫面與事件。所有狀態只在記憶體；不使用任何瀏覽器儲存。 */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var TABS = ['today', 'week', 'log', 'body', 'settings'];
  var WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
  var today = null;

  function showTab(name) {
    TABS.forEach(function (t) { $('tab-' + t).hidden = t !== name; });
    document.querySelectorAll('#tabs [data-tab]').forEach(function (b) {
      b.setAttribute('aria-selected', b.dataset.tab === name ? 'true' : 'false');
    });
    window.scrollTo(0, 0);
  }

  /** 每次回到前景都重新判斷「今天」，避免跨午夜停在昨天。 */
  function refreshToday() {
    var now = new Date();
    var s = Logic.localDateStr(now);
    if (s === today) return;
    today = s;
    $('todayDate').textContent = s + '（週' + WEEKDAYS[now.getDay()] + '）';
    $('todayWeek').textContent = '本週起始 / Week of ' + Logic.weekStartOf(s);
  }

  function setMsg(el, text, kind) {
    el.textContent = text || '';
    el.className = 'msg' + (kind ? ' ' + kind : '');
  }

  async function testConnection(statusEl) {
    setMsg(statusEl, '連線中… / Connecting…');
    try {
      await Api.ping();
      setMsg(statusEl, '連線正常 / Connected', 'ok');
      return true;
    } catch (e) {
      setMsg(statusEl, Api.messageFor(e), 'err');
      return false;
    }
  }

  function enterApp() {
    $('gate').hidden = true;
    $('app').hidden = false;
    $('tabs').hidden = false;
    refreshToday();
    showTab('today');
  }

  function leaveApp() {
    Api.clearPassword();
    $('app').hidden = true;
    $('tabs').hidden = true;
    $('gate').hidden = false;
    $('pw').value = '';
    setMsg($('gateMsg'), '');
  }

  $('gateForm').addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var btn = $('gateBtn');
    btn.disabled = true;
    setMsg($('gateMsg'), '確認中… / Checking…');
    Api.setPassword($('pw').value);
    try {
      await Api.ping();
      $('pw').value = '';
      setMsg($('gateMsg'), '');
      enterApp();
      testConnection($('connStatus'));
    } catch (e) {
      Api.clearPassword();
      setMsg($('gateMsg'), Api.messageFor(e), 'err');
    } finally {
      btn.disabled = false;
    }
  });

  $('tabs').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-tab]');
    if (b) showTab(b.dataset.tab);
  });

  $('connTest').addEventListener('click', async function () {
    var b = this; b.disabled = true;
    try { await testConnection($('connStatus')); } finally { b.disabled = false; }
  });

  $('logout').addEventListener('click', function () {
    if (Api.pendingCount() > 0 && !confirm('還有 ' + Api.pendingCount() + ' 筆資料沒存成功，登出會遺失。確定嗎？\n' + Api.pendingCount() + ' unsaved item(s) will be lost. Sign out anyway?')) return;
    leaveApp();
  });

  // 待重送清單
  Api.onPendingChange(function (n) {
    $('banner').style.display = n > 0 ? 'block' : 'none';
    $('bannerText').textContent = n > 0 ? n + ' 筆資料尚未存到試算表 / ' + n + ' item(s) not saved yet' : '';
  });
  $('bannerRetry').addEventListener('click', async function () {
    var b = this; b.disabled = true;
    try { await Api.flushPending(); } finally { b.disabled = false; }
  });
  window.addEventListener('beforeunload', function (ev) {
    if (Api.pendingCount() > 0) { ev.preventDefault(); ev.returnValue = ''; }
  });

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && Api.hasPassword()) refreshToday();
  });
})();
