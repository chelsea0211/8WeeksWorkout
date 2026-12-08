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

  var viewDate = null;
  var TRACKS = [
    { key: 'foot', name: '足部', nameEn: 'Foot' },
    { key: 'strength', name: '力量', nameEn: 'Strength' },
    { key: 'power', name: '動力鍊＋反應', nameEn: 'Kinetic chain & reaction' }
  ];
  var PARTS = { w: '暖身 Warm-up', m: '主要 Main', c: '緩和 Cool-down' };

  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }

  /** 展開時播放動圖；用時間戳算進度，收合或換日就停止。 */
  function animate(details, fig, id) {
    var holder = el('div');
    holder.innerHTML = fig.innerHTML;
    fig.textContent = '';
    var label = el('p', '', 'art-label');
    var btn = el('button', '', 'ghost art-btn');
    btn.type = 'button';
    fig.appendChild(holder);
    fig.appendChild(label);
    fig.appendChild(btn);

    var playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var elapsed = 0, last = null, frame = null;
    function setButton() { btn.textContent = playing ? '暫停 / Pause' : '播放 / Play'; }
    function tick(now) {
      if (!details.open || !details.isConnected) { frame = null; return; }
      if (playing) {
        if (last !== null) elapsed += (now - last) / 1000;
        var loop = Art.loopSeconds(id);
        if (loop) {
          holder.innerHTML = Art.svg(id, (elapsed / loop) % 1, Math.floor(elapsed / loop));
          label.textContent = '連續動作 Keep moving';
        } else {
          var p = Logic.repPhase(elapsed);
          holder.innerHTML = Art.svg(id, p.t, Math.floor(elapsed / 6));
          label.textContent = p.label;
        }
      }
      last = now;
      frame = requestAnimationFrame(tick);
    }
    btn.onclick = function () { playing = !playing; setButton(); };
    details.addEventListener('toggle', function () {
      if (details.open && frame === null) { elapsed = 0; last = null; frame = requestAnimationFrame(tick); }
    });
    setButton();
  }

  function exerciseRow(item) {
    var ex = Exercises.byId[item.exerciseId];
    var d = el('details', '', 'ex');
    var s = el('summary');
    s.appendChild(el('span', ex.name, 'ex-name'));
    s.appendChild(el('span', Logic.doseText(item, ex), 'ex-dose'));
    s.appendChild(el('span', ex.nameEn, 'sub'));
    d.appendChild(s);
    var art = Art.svg(ex.id);
    if (art) {
      var fig = el('div', '', 'art');
      fig.innerHTML = art; // 內容只來自 art.js 的固定圖
      d.appendChild(fig);
      animate(d, fig, ex.id);
    }
    var ol = el('ol');
    ex.cues.forEach(function (c, i) {
      var li = el('li', c);
      li.appendChild(el('span', ex.cuesEn[i], 'sub'));
      ol.appendChild(li);
    });
    d.appendChild(ol);
    if (ex.safety) d.appendChild(el('p', '⚠ ' + ex.safety, 'note'));
    return d;
  }

  function trackCard(track, templateKey, phase) {
    var t = Plan.TEMPLATES[templateKey];
    var items = Logic.resolveTemplate(t, phase);
    var minutes = Math.round(Logic.planSeconds(items, Exercises.byId) / 60);
    var card = el('div', '', 'card');
    var h = el('h2', track.name + '・' + t.name + '　約 ' + minutes + ' 分');
    h.appendChild(el('span', track.nameEn + ' · ' + t.nameEn + ' · ~' + minutes + ' min', 'sub'));
    card.appendChild(h);
    var part = null;
    items.forEach(function (it) {
      if (it.part !== part) { part = it.part; card.appendChild(el('p', PARTS[part], 'part')); }
      card.appendChild(exerciseRow(it));
    });
    return card;
  }

  function renderDay() {
    var d = Logic.parseDate(viewDate);
    $('todayDate').textContent = viewDate + '（週' + WEEKDAYS[d.getDay()] + '）' + (viewDate === today ? '' : '・預覽');
    var box = $('dayCards');
    box.textContent = '';
    var info = Logic.dayInfo(Plan.START_DATE, viewDate, Plan.WEEKS);
    if (info.status !== 'in') {
      var card = el('div', '', 'card');
      card.appendChild(el('p', info.status === 'before'
        ? '課表從 ' + Plan.START_DATE + ' 開始。 / The program starts on ' + Plan.START_DATE + '.'
        : '8 週課表已完成。 / The 8-week program is complete.'));
      if (info.status === 'before') {
        var b = el('button', '預覽第 1 天 / Preview day 1');
        b.type = 'button';
        b.onclick = function () { viewDate = Plan.START_DATE; renderDay(); };
        card.appendChild(b);
      }
      box.appendChild(card);
      $('todayWeek').textContent = '';
      return;
    }
    var phase = Plan.PHASES[info.phase];
    $('todayWeek').textContent = '第 ' + info.week + ' 週・' + phase.name + ' / Week ' + info.week + ' · ' + phase.nameEn;
    var day = Plan.DEFAULT_WEEK[info.weekday];
    TRACKS.forEach(function (tr) {
      if (day[tr.key]) box.appendChild(trackCard(tr, day[tr.key], info.phase));
    });
    if (!day.strength) box.appendChild(el('p', '今天是休息或打球日，只做足部輕鬆版。 / Rest or ball day: easy foot care only.', 'note'));
  }

  /** 每次回到前景都重新判斷「今天」，避免跨午夜停在昨天。 */
  function refreshToday() {
    var s = Logic.localDateStr();
    if (s === today) return;
    today = s;
    viewDate = s;
    renderDay();
  }

  function moveDay(n) { viewDate = Logic.addDays(viewDate, n); renderDay(); }
  $('prevDay').addEventListener('click', function () { moveDay(-1); });
  $('nextDay').addEventListener('click', function () { moveDay(1); });
  $('goToday').addEventListener('click', function () { viewDate = today; renderDay(); });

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

  /* 免重複輸入：只交給瀏覽器的密碼管理員保管，網頁本身不存任何東西。
   * 支援的瀏覽器（Chrome、Edge）可自動登入；其他的靠密碼欄位自動填入。 */
  var canRemember = !!(window.PasswordCredential && navigator.credentials);

  async function signIn(password, fromManager) {
    var btn = $('gateBtn');
    btn.disabled = true;
    setMsg($('gateMsg'), '確認中… / Checking…');
    Api.setPassword(password);
    try {
      await Api.ping();
      $('pw').value = '';
      setMsg($('gateMsg'), '');
      enterApp();
      testConnection($('connStatus'));
      if (canRemember && !fromManager) {
        navigator.credentials.store(new PasswordCredential({ id: '8week', password: password })).catch(function () {});
      }
    } catch (e) {
      Api.clearPassword();
      setMsg($('gateMsg'), Api.messageFor(e), 'err');
    } finally {
      btn.disabled = false;
    }
  }

  $('gateForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    signIn($('pw').value, false);
  });

  // 開啟頁面時只自動試一次，避免舊密碼連續失敗導致鎖定
  if (canRemember) {
    navigator.credentials.get({ password: true, mediation: 'optional' }).then(function (cred) {
      if (cred && cred.password && !Api.hasPassword()) signIn(cred.password, true);
    }).catch(function () {});
  }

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
    if (canRemember) navigator.credentials.preventSilentAccess(); // 登出後下次不自動登入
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
