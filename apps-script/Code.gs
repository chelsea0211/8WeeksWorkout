/**
 * 8 週居家訓練 App 的後端（Google Apps Script，綁定在你的 Google 試算表）
 *
 * 安全設計：
 * - 密碼存在「專案設定 → 指令碼屬性」的 APP_PASSWORD，不寫在程式裡、不進 GitHub。
 * - 每次請求都用 POST（text/plain）帶 pw；密碼錯誤累計失敗，連續 5 次鎖定 15 分鐘。
 * - 只允許下面 SHEETS 列出的分頁與欄位（白名單）。
 */

var SHEETS = {
  Checkins:  { key: ['date'],            cols: ['date', 'pain', 'painArea', 'fatigue', 'ballToday', 'warnings', 'readiness', 'reasons', 'note'] },
  Sessions:  { key: ['date', 'track'],   cols: ['date', 'track', 'choice', 'status', 'actualSec', 'rpe', 'painAfter', 'results', 'note'] },
  WeekPlans: { key: ['weekStart'],       cols: ['weekStart', 'ballDays', 'restDays', 'arranged'] },
  Body:      { key: ['date'],            cols: ['date', 'weight', 'bodyFatPct', 'muscleMass', 'visceralFat', 'waist', 'note'] },
  Tests:     { key: ['date'],            cols: ['date', 'week', 'singleLegOpen', 'singleLegClosed', 'sitStand30', 'ballCatch', 'note'] },
  Feedback:  { key: ['date'],            cols: ['date', 'text'] }
};
var MAX_FAILS = 5;
var LOCK_MINUTES = 15;
var MAX_ROWS_PER_LIST = 2000;

/** 第一次使用：在 Apps Script 編輯器選 setup 後按「執行」，會建立分頁與標題列。 */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SHEETS).forEach(function (name) {
    var def = SHEETS[name];
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    var headers = def.cols.concat(['updatedAt']);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.getRange(1, 1, sh.getMaxRows(), headers.length).setNumberFormat('@'); // 全部當純文字，避免日期被轉成 Date
    sh.setFrozenRows(1);
  });
}

function doGet() {
  return json_({ ok: true, hint: 'POST only' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var auth = checkAuth_(req.pw);
    if (!auth.ok) return json_({ ok: false, error: auth.error });

    switch (req.action) {
      case 'ping':   return json_({ ok: true, serverTime: new Date().toISOString() });
      case 'list':   return json_(list_(req));
      case 'upsert': return json_(upsert_(req));
      case 'delete': return json_(delete_(req));
      default:       return json_({ ok: false, error: 'unknown_action' });
    }
  } catch (err) {
    return json_({ ok: false, error: 'server_error', detail: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function checkAuth_(pw) {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('APP_PASSWORD');
  if (!secret) return { ok: false, error: 'password_not_set' };
  var now = Date.now();
  var until = Number(props.getProperty('LOCK_UNTIL') || 0);
  if (until > now) return { ok: false, error: 'locked' };
  if (typeof pw === 'string' && safeEqual_(pw, secret)) {
    props.setProperty('FAILS', '0');
    return { ok: true };
  }
  var fails = Number(props.getProperty('FAILS') || 0) + 1;
  props.setProperty('FAILS', String(fails));
  if (fails >= MAX_FAILS) {
    props.setProperty('LOCK_UNTIL', String(now + LOCK_MINUTES * 60 * 1000));
    props.setProperty('FAILS', '0');
    return { ok: false, error: 'locked' };
  }
  return { ok: false, error: 'bad_password' };
}

function safeEqual_(a, b) {
  var diff = a.length ^ b.length;
  var n = Math.max(a.length, b.length);
  for (var i = 0; i < n; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

function sheetFor_(name) {
  if (!SHEETS.hasOwnProperty(name)) throw new Error('bad_sheet');
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) throw new Error('sheet_missing_run_setup');
  return sh;
}

function readAll_(sh, def) {
  var last = sh.getLastRow();
  var width = def.cols.length + 1;
  if (last < 2) return [];
  var values = sh.getRange(2, 1, last - 1, width).getValues();
  var heads = def.cols.concat(['updatedAt']);
  return values.map(function (r, i) {
    var o = { _row: i + 2 };
    heads.forEach(function (h, c) { o[h] = r[c] === '' ? null : String(r[c]); });
    return o;
  });
}

function list_(req) {
  var def = SHEETS[req.sheet];
  var sh = sheetFor_(req.sheet);
  var rows = readAll_(sh, def);
  var first = def.cols[0];
  if (req.from) rows = rows.filter(function (r) { return r[first] >= req.from; });
  if (req.to)   rows = rows.filter(function (r) { return r[first] <= req.to; });
  rows = rows.slice(-MAX_ROWS_PER_LIST).map(function (r) { delete r._row; return r; });
  return { ok: true, rows: rows };
}

function upsert_(req) {
  var def = SHEETS[req.sheet];
  var sh = sheetFor_(req.sheet);
  var row = req.row || {};
  def.key.forEach(function (k) { if (!row[k]) throw new Error('missing_key_' + k); });
  var existing = readAll_(sh, def);
  var hit = null;
  for (var i = 0; i < existing.length; i++) {
    var same = def.key.every(function (k) { return existing[i][k] === String(row[k]); });
    if (same) { hit = existing[i]; break; }
  }
  var stamp = new Date().toISOString();
  var out = def.cols.map(function (c) {
    var v = row[c];
    if (v === undefined || v === null) return '';
    return typeof v === 'object' ? JSON.stringify(v) : String(v);
  }).concat([stamp]);
  var rowNum = hit ? hit._row : sh.getLastRow() + 1;
  sh.getRange(rowNum, 1, 1, out.length).setNumberFormat('@').setValues([out]);
  return { ok: true, updated: !!hit, updatedAt: stamp };
}

function delete_(req) {
  var def = SHEETS[req.sheet];
  var sh = sheetFor_(req.sheet);
  var row = req.row || {};
  def.key.forEach(function (k) { if (!row[k]) throw new Error('missing_key_' + k); });
  var existing = readAll_(sh, def);
  for (var i = 0; i < existing.length; i++) {
    var same = def.key.every(function (k) { return existing[i][k] === String(row[k]); });
    if (same) { sh.deleteRow(existing[i]._row); return { ok: true, deleted: true }; }
  }
  return { ok: true, deleted: false };
}
