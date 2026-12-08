/* 示意圖（線條小人）。金色編號對應動作的 3 句要領。顏色見 style.css 的 --art-*。 */
(function (root) {
  'use strict';
  var L = 'var(--art-leg)', T = 'var(--art-torso)', A = 'var(--art-arm)', R = 'var(--art-work)', O = 'var(--art-line)', F = 'var(--art-far)', FO = 'var(--art-farline)', G = 'var(--art-arrow)', SK = 'var(--art-skin)', C = 'var(--art-chair)';
  var ah = '';   // 目前這張圖的箭頭 id（每張圖不同，避免互相干擾）
  var count = 0;

  function marker() {
    return `<defs><marker id="${ah}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="var(--art-arrow)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>`;
  }
  function top(body) { return `<svg viewBox="0 0 200 135" aria-hidden="true">${marker()}${body}</svg>`; }
  function svg(body) { return top(gnd + body); }
function limb(a,b,f,w,o){o=o||O;return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${o}" stroke-width="${w+3}" stroke-linecap="round"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${f}" stroke-width="${w}" stroke-linecap="round"/>`}
function dot(p){return `<circle cx="${p[0]}" cy="${p[1]}" r="2.2" fill="${O}"/>`}
function head(p,r,d){return `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${SK}" stroke="${O}" stroke-width="1.8"/><path d="M${p[0]-3},${p[1]-r} q3,-5 7,-1" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`}
function arrow(d){return `<path d="${d}" fill="none" stroke="${G}" stroke-width="1.8" stroke-dasharray="3 3" stroke-linecap="round" marker-end="url(#${ah})"/>`}
function line(x1,y1,x2,y2,c,w){return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w||1.5}" stroke-linecap="round"/>`}
function num(x,y,n){return `<circle cx="${x}" cy="${y}" r="6" fill="var(--art-badge)" stroke="${G}" stroke-width="1"/><text x="${x}" y="${y+3.5}" text-anchor="middle" font-size="9" fill="var(--art-badge-ink)" font-family="sans-serif">${n}</text>`}
var gnd=line(10,120,190,120,'var(--art-floor)',3);
    var figs = {
    short_foot_sit: function () { return svg(line(38,46,38,120,C,2)+line(38,76,90,76,C,2)+line(88,76,88,120,C,2)+limb([110,76],[112,112],F,7,FO)+limb([112,112],[132,116],F,5,FO)+limb([62,74],[62,38],T,11)+head([62,24],11,1)+limb([62,74],[108,74],L,9)+limb([108,74],[110,112],L,8)+limb([110,112],[138,117],L,7)+limb([118,115],[130,116.6],R,4,'none')+limb([62,42],[74,60],A,5)+limb([74,60],[94,70],A,5)+dot([62,74])+dot([108,74])+dot([110,112])+arrow('M116,106 Q126,96 138,106')+num(124,92,'1')+num(150,124,'2')); },
    bird_dog: function () { return svg(head([54,62],10,-1)+limb([68,74],[68,114],F,6,FO)+limb([128,74],[128,114],F,7,FO)+limb([128,114],[148,117],F,5,FO)+limb([64,74],[126,74],T,11)+limb([76,74],[112,74],R,6,'none')+limb([64,74],[48,74],A,5)+limb([48,74],[30,74],A,5)+limb([126,74],[146,74],L,9)+limb([146,74],[168,74],L,8)+dot([64,74])+dot([126,74])+dot([146,74])+arrow('M26,62 L14,62')+arrow('M164,62 L178,62')+num(94,60,'3')+num(30,88,'1')+num(168,88,'2')); },
    band_toe_abduct: function () { return top(`<path d="M56,112 Q48,82 60,60 Q68,50 80,53 Q92,60 90,88 Q88,110 76,116 Q64,118 56,112Z" fill="${L}" stroke="${O}" stroke-width="2"/><path d="M144,112 Q152,82 140,60 Q132,50 120,53 Q108,60 110,88 Q112,110 124,116 Q136,118 144,112Z" fill="${L}" stroke="${O}" stroke-width="2"/><circle cx="84" cy="48" r="9" fill="${R}" stroke="${O}" stroke-width="1.8"/><circle cx="116" cy="48" r="9" fill="${R}" stroke="${O}" stroke-width="1.8"/><path d="M82,40 Q100,28 118,40" fill="none" stroke="${A}" stroke-width="3.2" stroke-linecap="round"/>${arrow('M72,34 L46,34')}${arrow('M128,34 L154,34')}${num(100,22,'1')}${num(40,48,'2')}${num(160,48,'2')}` + '<g transform="translate(-68,0)">' + posture('sit') + '</g>').replace('0 0 200 135', '-68 0 268 135'); },
    band_row: function () { return svg(limb([62,112],[108,108],F,7,FO)+limb([62,112],[62,70],T,11)+limb([60,74],[60,92],R,6,'none')+head([62,55],11,1)+limb([62,112],[108,110],L,9)+limb([108,110],[142,112],L,8)+limb([142,112],[152,100],L,7)+line(84,94,150,102,G,2)+limb([62,72],[48,90],A,5)+limb([48,90],[82,94],A,5)+dot([62,112])+dot([108,110])+dot([142,112])+arrow('M44,104 L30,104')+num(36,92,'2')+num(150,86,'1')); }
    };

  var SKIN = 'var(--art-foot)';

  /** 足部特寫左上角的姿勢提示。 */
  function posture(kind) {
    var sit = kind === 'sit';
    var body = sit
      ? '<path d="M20,28 L20,48 L36,48 L36,61 L42,62" /><path d="M20,32 L32,42"/><path d="M12,30 L12,61 M12,50 L30,50 L30,61" stroke="var(--art-chair)" stroke-width="2"/>'
      : '<path d="M22,21 L22,40 L22,60 L28,61"/><path d="M22,25 L36,32 L45,34"/><path d="M45,30 L45,61 M45,46 L56,46 L56,61" stroke="var(--art-chair)" stroke-width="2"/>';
    return `<g transform="translate(6,6)"><rect width="62" height="88" rx="10" fill="var(--art-card)" stroke="${G}" stroke-width="1.5"/><g stroke="${O}" stroke-width="3" stroke-linecap="round" fill="none"><circle cx="${sit ? 20 : 22}" cy="${sit ? 20 : 14}" r="5.5" fill="var(--art-skin)" stroke-width="1.8"/>${body}<path d="M10,63 L56,63" stroke="var(--art-floor)" stroke-width="2"/></g><text x="31" y="75" text-anchor="middle" font-size="10" font-weight="bold" fill="var(--art-badge-ink)">${sit ? '坐著做' : '站著做'}</text><text x="31" y="84" text-anchor="middle" font-size="7.5" fill="var(--art-chair)">${sit ? 'Sitting' : 'Standing'}</text></g>`;
  }

  /** 腳部側面特寫：t 0=平踩、1=踮到最高。 */
  function heelRaise(t) {
    var deg = 24 * t, r = deg * Math.PI / 180, px = 170, py = 166;
    var x = px + (92 - px) * Math.cos(r) - (118 - py) * Math.sin(r);
    var y = py + (92 - px) * Math.sin(r) + (118 - py) * Math.cos(r);
    var skin = `fill="${SKIN}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"`;
    var toes = [[18, 14, 5], [27, 12, 3.2], [34, 14, 3], [40, 17, 2.7]].map(function (c) { return `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="${SKIN}" stroke="${O}"/>`; }).join('');
    var points = [[21, 28], [37, 31], [29, 70]].map(function (c) { return `<circle cx="${c[0]}" cy="${c[1]}" r="4.5" fill="${R}"/>`; }).join('');
    return `<svg viewBox="0 0 260 190" aria-hidden="true">` + line(12, 172, 248, 172, 'var(--art-floor)', 4)
      + `<path d="M${x - 17},0 L${x - 15},${y - 40} Q${x - 22},${y - 12} ${x - 18},${y + 8} L${x + 18},${y + 8} Q${x + 12},${y - 20} ${x + 20},0 Z" ${skin}/>`
      + `<g transform="rotate(${deg} ${px} ${py})"><path d="M74,112 C56,128 50,146 56,158 C60,170 76,172 90,170 C108,168 112,156 128,156 C142,156 148,170 166,170 C180,170 186,160 178,150 C154,142 128,130 112,110 Z" ${skin}/><path d="M92,168 C108,164 112,153 128,153 C141,153 146,163 154,168" fill="none" stroke="${R}" stroke-width="4" stroke-linecap="round"/></g>`
      + `<path d="M166,148 C184,150 192,155 204,155 C220,154 224,170 208,170 L168,170 C158,166 158,152 166,148 Z" ${skin}/><path d="M204,157 q9,-1 11,5" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`
      + `<circle cx="171" cy="171" r="5" fill="${R}" stroke="${O}"/>`
      + `<path d="M36,160 L36,130 M30,138 L36,128 L42,138" stroke="${G}" stroke-width="2" fill="none"/>` + num(36, 176, '3')
      + `<g transform="translate(200,10)"><rect width="54" height="86" rx="10" fill="var(--art-card)" stroke="var(--art-floor)"/><path d="M17,24 C8,34 14,48 18,58 C20,70 22,78 30,78 C39,78 40,66 38,56 C38,46 44,36 41,26 C36,18 24,18 17,24Z" fill="${SKIN}" stroke="${O}" stroke-width="1.5"/>${toes}${points}</g>`
      + num(192, 18, '1') + posture('stand') + `</svg>`;
  }

  /** 已知髖與腳踝位置，算出膝蓋位置，讓大腿小腿長度固定。 */
  function kneeAt(a, b, l1, l2) {
    var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2);
    var x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    return [a[0] + x * dx / d + h * dy / d, a[1] + x * dy / d - h * dx / d];
  }

  /** 臀橋：t 0=躺平、1=臀部頂到最高。 */
  function gluteBridge(t) {
    var sh = [44, 108], hip = [96 - 2 * t, 110 - 30 * t], ank = [146, 111], k = kneeAt(hip, ank, 43, 40);
    return `<svg viewBox="0 0 200 135" aria-hidden="true">` + line(8, 119, 192, 119, 'var(--art-floor)', 3)
      + limb([hip[0], hip[1] - 2], [k[0] - 7, k[1] - 1], F, 7, FO) + limb([k[0] - 7, k[1] - 1], [139, 111], F, 6, FO) + limb([139, 111], [154, 114], F, 4, FO)
      + head([25, 107], 9) + limb(sh, hip, T, 12) + (t > 0.6 ? limb([hip[0] - 5, hip[1] + 3], [hip[0] + 4, hip[1] - 1], R, 12, 'none') : '')
      + limb(hip, k, L, 10) + limb(k, ank, L, 8) + limb(ank, [162, 115], L, 5) + limb([48, 111], [74, 114], A, 5) + limb([74, 114], [100, 115], A, 4)
      + dot(hip) + dot(k) + dot(ank) + num(158, 100, '1') + num(78, 70, '2') + num(56, 86, '3') + `</svg>`;
  }

  var moving = { heel_raise_tripod: heelRaise, glute_bridge: gluteBridge };

  root.Art = {
    ids: Object.keys(figs).concat(Object.keys(moving)),
    isMoving: function (id) { return moving.hasOwnProperty(id); },
    /** 回傳 SVG 字串；沒有圖的動作回傳 null。動圖用 t（0–1）指定進度。 */
    svg: function (id, t) {
      ah = 'ah' + (++count);
      if (moving.hasOwnProperty(id)) return moving[id](t === undefined ? 1 : t);
      return figs.hasOwnProperty(id) ? figs[id]() : null;
    }
  };
})(window);
