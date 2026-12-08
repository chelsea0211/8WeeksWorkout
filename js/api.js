/* Apps Script 用戶端。密碼只存在這個閉包的記憶體裡，不寫入任何瀏覽器儲存空間。 */
(function (root) {
  'use strict';

  var password = null;
  var pending = []; // 寫入失敗、等待重送的項目（只在記憶體）
  var listeners = [];

  var MESSAGES = {
    bad_password: '密碼不正確 / Wrong password',
    locked: '錯誤次數過多，已暫時鎖定 15 分鐘 / Too many attempts, locked for 15 minutes',
    password_not_set: '後端還沒設定 APP_PASSWORD / Backend password not set',
    sheet_missing_run_setup: '試算表缺少分頁，請在 Apps Script 執行 setup / Sheet tab missing, run setup',
    bad_sheet: '不允許的分頁 / Sheet not allowed',
    unknown_action: '未知的動作 / Unknown action',
    network: '連不上後端，請檢查網路 / Cannot reach backend, check your network',
    timeout: '連線逾時，請再試一次 / Request timed out',
    no_url: '尚未設定後端網址（config.js）/ Backend URL missing',
    server_error: '後端發生錯誤 / Backend error'
  };

  function ApiError(code, detail) {
    var e = new Error(MESSAGES[code] || code);
    e.code = code; e.detail = detail;
    return e;
  }

  function notify() { listeners.forEach(function (fn) { try { fn(pending.length); } catch (x) {} }); }

  async function post(payload) {
    var url = root.APP_CONFIG && root.APP_CONFIG.scriptUrl;
    if (!url) throw ApiError('no_url');
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 25000);
    var res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(Object.assign({ pw: password }, payload)),
        signal: ctrl.signal
      });
    } catch (err) {
      throw ApiError(err && err.name === 'AbortError' ? 'timeout' : 'network');
    } finally {
      clearTimeout(timer);
    }
    var data;
    try { data = await res.json(); } catch (x) { throw ApiError('server_error'); }
    if (!data.ok) throw ApiError(data.error || 'server_error', data.detail);
    return data;
  }

  function isNetworkError(e) { return e && (e.code === 'network' || e.code === 'timeout'); }

  var Api = {
    setPassword: function (p) { password = p; },
    hasPassword: function () { return !!password; },
    clearPassword: function () { password = null; },
    ping: function () { return post({ action: 'ping' }); },
    list: function (sheet, from, to) { return post({ action: 'list', sheet: sheet, from: from, to: to }).then(function (d) { return d.rows; }); },
    upsert: function (sheet, row) { return post({ action: 'upsert', sheet: sheet, row: row }); },
    remove: function (sheet, row) { return post({ action: 'delete', sheet: sheet, row: row }); },

    /** 寫入；若是網路問題就放進待重送清單，並讓畫面提示。其他錯誤直接丟出。 */
    save: async function (sheet, row) {
      try {
        return await Api.upsert(sheet, row);
      } catch (e) {
        if (isNetworkError(e)) {
          pending = pending.filter(function (p) { return !(p.sheet === sheet && JSON.stringify(p.keyRow) === JSON.stringify(row)); });
          pending.push({ sheet: sheet, row: row, keyRow: row });
          notify();
        }
        throw e;
      }
    },
    pendingCount: function () { return pending.length; },
    onPendingChange: function (fn) { listeners.push(fn); },
    flushPending: async function () {
      var items = pending.slice();
      pending = [];
      var failed = [];
      for (var i = 0; i < items.length; i++) {
        try { await Api.upsert(items[i].sheet, items[i].row); }
        catch (e) { failed.push(items[i]); }
      }
      pending = failed.concat(pending);
      notify();
      return failed.length === 0;
    },
    messageFor: function (e) { return (e && e.message) || MESSAGES.server_error; }
  };

  root.Api = Api;
})(window);
