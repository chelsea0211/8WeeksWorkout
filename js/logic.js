/* 純函式：不碰畫面、不碰網路。測試見 tests.html。 */
(function (root) {
  'use strict';

  function pad(n) { return String(n).padStart(2, '0'); }

  /** 裝置當地日期，格式 yyyy-MM-dd（不用 toISOString，避免跨日差一天）。 */
  function localDateStr(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  /** yyyy-MM-dd → 當地中午的 Date（避開日光節約時間邊界）。格式錯誤回傳 null。 */
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s));
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3], 12, 0, 0);
    if (d.getFullYear() !== +m[1] || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[3]) return null;
    return d;
  }

  function addDays(s, n) {
    var d = parseDate(s);
    if (!d) return null;
    d.setDate(d.getDate() + n);
    return localDateStr(d);
  }

  /** 該日所在週的星期一（週一為一週開始）。 */
  function weekStartOf(s) {
    var d = parseDate(s);
    if (!d) return null;
    var dow = (d.getDay() + 6) % 7; // 週一=0 … 週日=6
    return addDays(s, -dow);
  }

  /** 缺值顯示：null/undefined/空字串 → '—'；數字 0 保留。 */
  function show(v) {
    return v === null || v === undefined || v === '' || (typeof v === 'number' && isNaN(v)) ? '—' : String(v);
  }

  root.Logic = { localDateStr: localDateStr, parseDate: parseDate, addDays: addDays, weekStartOf: weekStartOf, show: show };
})(typeof window !== 'undefined' ? window : globalThis);
