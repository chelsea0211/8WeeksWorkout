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

  /** 這一天在 8 週課表的位置。課表外回傳 { status: 'before' | 'after' }。 */
  function dayInfo(startDate, date, weeks) {
    var a = parseDate(startDate), b = parseDate(date);
    if (!a || !b) return null;
    var diff = Math.round((b - a) / 86400000);
    if (diff < 0) return { status: 'before' };
    if (diff >= weeks * 7) return { status: 'after' };
    var week = Math.floor(diff / 7) + 1;
    return { status: 'in', week: week, weekday: diff % 7, phase: Math.floor((week - 1) / 2) };
  }

  /** 把課表模板依階段（0–3）展開成項目清單。 */
  function resolveTemplate(template, phase) {
    function pick(v) { return Array.isArray(v) ? v[phase] : v; }
    return template.items.map(function (r) {
      return { exerciseId: pick(r[0]), part: r[1], sets: pick(r[2]), amount: pick(r[3]), restSec: pick(r[4]) };
    }).filter(function (it) { return it.sets > 0; });
  }

  /** 單一項目秒數 = 組數 × (做的時間 + 休息)；左右各做 = 右 + 5 秒換邊 + 左。 */
  function itemSeconds(item, ex) {
    var amount = item.amount === null || item.amount === undefined ? ex.amount : item.amount;
    var one = ex.mode === 'reps' ? amount * ex.secPerRep : amount;
    var work = ex.perSide ? one * 2 + 5 : one;
    return item.sets * (work + item.restSec);
  }

  function planSeconds(items, byId) {
    return items.reduce(function (sum, it) { return sum + itemSeconds(it, byId[it.exerciseId]); }, 0);
  }

  /** 「3 組 × 每邊 8 下」之類的說明文字。 */
  function doseText(item, ex) {
    var amount = item.amount === null || item.amount === undefined ? ex.amount : item.amount;
    var unit = ex.mode === 'reps' ? ' 下' : ' 秒';
    return item.sets + ' 組 × ' + (ex.perSide ? '每邊 ' : '') + amount + unit;
  }

  /** 示意動畫的節奏（一回合 6 秒）：1.5 秒做出動作、停 1 秒、3 秒慢慢回、預備 0.5 秒。t：0=起始、1=最高點。 */
  function repPhase(sec) {
    var s = ((sec % 6) + 6) % 6;
    var ease = function (x) { return x * x * (3 - 2 * x); };
    if (s < 1.5) return { t: ease(s / 1.5), label: '動作 Move' };
    if (s < 2.5) return { t: 1, label: '停住 Hold' };
    if (s < 5.5) return { t: 1 - ease((s - 2.5) / 3), label: '慢慢回 Return slowly' };
    return { t: 0, label: '預備 Ready' };
  }

  root.Logic = { localDateStr: localDateStr, parseDate: parseDate, addDays: addDays, weekStartOf: weekStartOf, show: show,
    dayInfo: dayInfo, resolveTemplate: resolveTemplate, itemSeconds: itemSeconds, planSeconds: planSeconds, doseText: doseText, repPhase: repPhase };
})(typeof window !== 'undefined' ? window : globalThis);
