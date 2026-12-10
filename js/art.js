/* 示意動圖（不畫臉的線條小人＋腳部特寫）。金色編號對應動作的 3 句要領。顏色見 style.css 的 --art-*。
 * 全身圖用「角度」描述姿勢（0=右、90=下、-90=上、180=左），起點 a 與終點 b 之間內插，肢體長度固定。
 */
(function (root) {
  'use strict';
  var L = 'var(--art-leg)', T = 'var(--art-torso)', A = 'var(--art-arm)', R = 'var(--art-work)', O = 'var(--art-line)',
    F = 'var(--art-far)', FO = 'var(--art-farline)', G = 'var(--art-arrow)', SK = 'var(--art-skin)', C = 'var(--art-chair)',
    SKIN = 'var(--art-foot)', BALL = 'var(--art-ball)', FLOOR = 'var(--art-floor)';

  /* ---------- 基本圖形 ---------- */
  function f1(n) { return Math.round(n * 10) / 10; }
  function line(p, q, color, w, extra) {
    return '<line x1="' + f1(p[0]) + '" y1="' + f1(p[1]) + '" x2="' + f1(q[0]) + '" y2="' + f1(q[1]) + '" stroke="' + color + '" stroke-width="' + (w || 1.5) + '" stroke-linecap="round" ' + (extra || '') + '/>';
  }
  function limb(p, q, fill, w, outline) { return line(p, q, outline || O, w + 3.5) + line(p, q, fill, w); }
  function circle(p, r, fill, stroke, sw) {
    return '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + r + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (sw || 1.5) + '"' : '') + '/>';
  }
  function path(d, fill, stroke, w, extra) {
    return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || O) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" ' + (extra || '') + '/>';
  }
  function dot(p) { return circle(p, 2, O); }
  function head(p) {
    return circle(p, 10, SK, O, 2.4) + path('M' + f1(p[0] - 3) + ',' + f1(p[1] - 10) + ' q3,-5 7,-1', 'none', O, 1.6);
  }
  /** 上寬下窄的身體。top／bottom 是肩、臀兩端的半寬。 */
  function trunk(hip, sh, top, bottom) {
    var dx = sh[0] - hip[0], dy = sh[1] - hip[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    var at = function (p, w) { return f1(p[0] + nx * w) + ',' + f1(p[1] + ny * w); };
    return path('M' + at(hip, bottom) + ' L' + at(sh, top) + ' L' + at(sh, -top) + ' L' + at(hip, -bottom) + 'Z', T, O, 2.4);
  }
  function num(p, n) {
    return circle(p, 6, 'var(--art-badge)', G, 1) + '<text x="' + f1(p[0]) + '" y="' + f1(p[1] + 3.2) + '" text-anchor="middle" font-size="9" fill="var(--art-badge-ink)" font-family="sans-serif">' + n + '</text>';
  }
  /** 金色虛線箭頭：p → q。 */
  function arrow(p, q) {
    var a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    var tip = function (d) { return f1(q[0] - 5 * Math.cos(a + d)) + ',' + f1(q[1] - 5 * Math.sin(a + d)); };
    return line(p, q, G, 1.8, 'stroke-dasharray="3 3"') + path('M' + tip(0.6) + ' L' + f1(q[0]) + ',' + f1(q[1]) + ' L' + tip(-0.6), 'none', G, 1.8);
  }
  function wrap(box, body) { return '<svg viewBox="' + box + '" aria-hidden="true">' + body + '</svg>'; }

  /* ---------- 道具 ---------- */
  function floor() { return line([6, 122], [194, 122], FLOOR, 3); }
  function wall(x) { return line([x, -2], [x, 121], C, 4); }
  /** 側面椅子：x 是椅背位置，dir 1=椅面往右。 */
  function chair(x, dir, seat) {
    var s = seat || 94;
    return line([x, s - 32], [x, 121], C, 2) + line([x, s], [x + 30 * dir, s], C, 2) + line([x + 30 * dir, s], [x + 30 * dir, 121], C, 2);
  }
  function ball(p, r) { return circle(p, r || 6, BALL, O, 1.5); }
  function band(p, q) { return line(p, q, G, 2.5); }
  function anchor(p) { return line([p[0], p[1] - 6], [p[0], p[1] + 6], C, 4) + circle(p, 2.5, G); }

  /* ---------- 全身骨架 ---------- */
  var LEN = { torso: 36, neck: 15, thigh: 28, shin: 28, foot: 11, uarm: 19, farm: 18 };
  function go(p, deg, len) { var r = deg * Math.PI / 180; return [p[0] + len * Math.cos(r), p[1] + len * Math.sin(r)]; }
  function mix(a, b, t) {
    if (Array.isArray(a)) return a.map(function (v, i) { return mix(v, b[i], t); });
    return a + (b - a) * t;
  }
  function poseAt(spec, t) {
    var out = {}, b = spec.b || {};
    Object.keys(spec.a).forEach(function (k) { out[k] = b[k] === undefined ? spec.a[k] : mix(spec.a[k], b[k], t); });
    return out;
  }
  function joints(p, front) {
    var j = {};
    var l = p.l || [90, 90, 0], l2 = p.l2 || l, a = p.a || [95, 90], a2 = p.a2 || a;
    // f = 近側腳踝固定位置；h = 髖固定位置
    j.hip = p.h || go(go(p.f, l[1] + 180, LEN.shin), l[0] + 180, LEN.thigh);
    var torso = p.t === undefined ? -90 : p.t;
    j.sh = go(j.hip, torso, LEN.torso);
    j.head = go(j.sh, p.hd === undefined ? torso : p.hd, LEN.neck);
    var side = function (base, off) { return [base[0] + off, base[1]]; };
    var hipN = front ? side(j.hip, 6) : j.hip, hipF = front ? side(j.hip, -6) : side(j.hip, -3);
    var shN = front ? side(j.sh, 12) : j.sh, shF = front ? side(j.sh, -12) : side(j.sh, -2);
    j.hipN = hipN; j.hipF = hipF; j.shN = shN; j.shF = shF;
    j.knee = go(hipN, l[0], LEN.thigh); j.foot = go(j.knee, l[1], LEN.shin); j.toe = go(j.foot, l[2], LEN.foot);
    j.knee2 = go(hipF, l2[0], LEN.thigh); j.foot2 = go(j.knee2, l2[1], LEN.shin); j.toe2 = go(j.foot2, l2[2], LEN.foot);
    j.elbow = go(shN, a[0], LEN.uarm); j.hand = go(j.elbow, a[1], LEN.farm);
    j.elbow2 = go(shF, a2[0], LEN.uarm); j.hand2 = go(j.elbow2, a2[1], LEN.farm);
    j.mid = [(j.hip[0] + j.sh[0]) / 2, (j.hip[1] + j.sh[1]) / 2];
    return j;
  }
  var RED = { torso: ['hip', 'sh', 7], glute: ['hip', 'hip', 11], thigh: ['hipN', 'knee', 5], shin: ['knee', 'foot', 5], foot: ['foot', 'toe', 4], uarm: ['shN', 'elbow', 5], farm: ['elbow', 'hand', 5], back: ['mid', 'sh', 7] };

  function figure(j, spec) {
    var front = spec.front;
    var legF = front ? L : F, armF = front ? A : F, edge = front ? O : FO;
    var far = limb(j.hipF, j.knee2, legF, 9, edge) + limb(j.knee2, j.foot2, legF, 8.5, edge) + limb(j.foot2, j.toe2, legF, 7, edge)
      + limb(j.shF, j.elbow2, armF, 7.5, edge) + limb(j.elbow2, j.hand2, armF, 7, edge);
    var nearLeg = limb(j.hipN, j.knee, L, 9.5) + limb(j.knee, j.foot, L, 9) + limb(j.foot, j.toe, L, 7.5);
    var chest = trunk(j.hip, j.sh, front ? 14 : 8.5, front ? 9 : 6.5) + head(j.head);
    var red = spec.r && RED[spec.r];
    var mark = red ? limb(j[red[0]], j[red[1]], R, red[2], 'none') : '';
    var armRed = red && (spec.r === 'uarm' || spec.r === 'farm');
    var nearArm = limb(j.shN, j.elbow, A, 8) + limb(j.elbow, j.hand, A, 7.5);
    var dots = dot(j.knee) + dot(j.foot) + dot(j.elbow);
    // 正面圖左右對稱：兩隻手都畫在身體前面；側面圖遠側肢體在身體後面
    if (front) {
      var farArm = limb(j.shF, j.elbow2, A, 8) + limb(j.elbow2, j.hand2, A, 7.5);
      var farLeg = limb(j.hipF, j.knee2, L, 9.5) + limb(j.knee2, j.foot2, L, 9) + limb(j.foot2, j.toe2, L, 7.5);
      return farLeg + nearLeg + chest + (armRed ? '' : mark) + farArm + nearArm + (armRed ? mark : '') + dots + dot(j.knee2) + dot(j.foot2) + dot(j.elbow2);
    }
    return far + chest + nearLeg + (armRed ? '' : mark) + nearArm + (armRed ? mark : '') + dots;
  }

  function clamp(p) { return [Math.max(8, Math.min(192, p[0])), Math.max(0, Math.min(128, p[1]))]; }

  function body(spec, t) {
    var j = joints(poseAt(spec, t), spec.front);
    var s = (spec.noFloor ? '' : floor()) + (spec.back ? spec.back(j, t) : '') + figure(j, spec) + (spec.front_ ? spec.front_(j, t) : '');
    if (spec.m) { // 箭頭沿著 m 指定關節的移動方向
      var from = joints(poseAt(spec, 0), spec.front)[spec.m[0]], to = joints(poseAt(spec, 1), spec.front)[spec.m[0]];
      if (Math.hypot(to[0] - from[0], to[1] - from[1]) > 6) {
        var off = [spec.m[1] || 0, spec.m[2] || 0];
        s += arrow(clamp([from[0] + off[0], from[1] + off[1]]), clamp([to[0] + off[0], to[1] + off[1]]));
      }
    }
    // 編號固定在「終點姿勢」旁，播放時不跟著跳動
    var end = joints(poseAt(spec, 1), spec.front);
    (spec.n || []).forEach(function (n, i) { s += num(clamp([end[n[0]][0] + n[1], end[n[0]][1] + n[2]]), i + 1); });
    return wrap('0 -10 200 142', s);
  }

  /* ---------- 腳部特寫 ---------- */
  /** 左上角姿勢提示：坐著做／站著做。 */
  function posture(kind) {
    var sit = kind === 'sit';
    var man = sit
      ? '<path d="M20,28 L20,48 L36,48 L36,61 L42,62"/><path d="M20,32 L32,42"/><path d="M12,30 L12,61 M12,50 L30,50 L30,61" stroke="var(--art-chair)" stroke-width="2"/>'
      : '<path d="M22,21 L22,40 L22,60 L28,61"/><path d="M22,25 L36,32 L45,34"/><path d="M45,30 L45,61 M45,46 L56,46 L56,61" stroke="var(--art-chair)" stroke-width="2"/>';
    return '<g transform="translate(4,4)"><rect width="62" height="88" rx="10" fill="var(--art-card)" stroke="' + G + '" stroke-width="1.5"/><g stroke="' + O + '" stroke-width="3" stroke-linecap="round" fill="none"><circle cx="' + (sit ? 20 : 22) + '" cy="' + (sit ? 20 : 14) + '" r="5.5" fill="' + SK + '" stroke-width="1.8"/>' + man + '<path d="M10,63 L56,63" stroke="' + FLOOR + '" stroke-width="2"/></g><text x="31" y="75" text-anchor="middle" font-size="10" font-weight="bold" fill="var(--art-badge-ink)">' + (sit ? '坐著做' : kind === 'one' ? '單腳站' : '站著做') + '</text><text x="31" y="84" text-anchor="middle" font-size="7.5" fill="' + C + '">' + (sit ? 'Sitting' : kind === 'one' ? 'One leg' : 'Standing') + '</text></g>';
  }
  var skinAttr = 'fill="' + SKIN + '" stroke="' + O + '" stroke-width="2.5" stroke-linejoin="round"';

  /** 右上角腳底小圖：三個受力點。 */
  function tripod() {
    var toes = [[18, 14, 5], [27, 12, 3.2], [34, 14, 3], [40, 17, 2.7]].map(function (c) { return circle([c[0], c[1]], c[2], SKIN, O); }).join('');
    var pts = [[21, 28], [37, 31], [29, 70]].map(function (c) { return circle(c, 4.5, R); }).join('');
    return '<g transform="translate(202,8)"><rect width="54" height="86" rx="10" fill="var(--art-card)" stroke="' + FLOOR + '"/><path d="M17,24 C8,34 14,48 18,58 C20,70 22,78 30,78 C39,78 40,66 38,56 C38,46 44,36 41,26 C36,18 24,18 17,24Z" ' + skinAttr + ' stroke-width="1.5"/>' + toes + pts + '</g>';
  }

  /** 側面腳。o：raise 腳跟抬起角度、arch 足弓抬起 0–1、big 拇趾上抬角度、others 其他趾上抬角度、swing 整隻腳繞腳踝轉。 */
  function sideFoot(o) {
    var raise = o.raise || 0, arch = o.arch || 0, r = raise * Math.PI / 180, px = 170, py = 166;
    var x = px + (92 - px) * Math.cos(r) - (118 - py) * Math.sin(r);
    var y = py + (92 - px) * Math.sin(r) + (118 - py) * Math.cos(r);
    var dx = arch * 6, dy = arch * 11; // 腳跟往前拉、足弓抬高
    var shin = '<path d="M' + f1(x - 17) + ',-4 L' + f1(x - 15) + ',' + f1(y - 40) + ' Q' + f1(x - 22) + ',' + f1(y - 12) + ' ' + f1(x - 18) + ',' + f1(y + 8) + ' L' + f1(x + 18) + ',' + f1(y + 8) + ' Q' + f1(x + 12) + ',' + f1(y - 20) + ' ' + f1(x + 20) + ',-4 Z" ' + skinAttr + '/>';
    var sole = '<g transform="rotate(' + f1(raise) + ' ' + px + ' ' + py + ')"><path d="M' + (74 + dx) + ',112 C' + (56 + dx) + ',128 ' + (50 + dx) + ',146 ' + (56 + dx) + ',158 C' + (60 + dx) + ',170 ' + (76 + dx) + ',172 ' + (90 + dx) + ',170 C108,' + (168 - dy / 2) + ' 112,' + (156 - dy) + ' 128,' + (156 - dy) + ' C142,' + (156 - dy) + ' 148,170 166,170 C180,170 186,160 178,150 C154,' + (142 - dy) + ' 128,' + (130 - dy / 2) + ' 112,110 Z" ' + skinAttr + '/>'
      + path('M' + (92 + dx) + ',168 C108,' + (164 - dy / 2) + ' 112,' + (153 - dy) + ' 128,' + (153 - dy) + ' C141,' + (153 - dy) + ' 146,163 154,168', 'none', R, 4) + '</g>';
    var others = '<g transform="rotate(' + f1(-(o.others || 0)) + ' 168 160)"><path d="M166,146 C180,146 190,148 200,148 C212,148 212,160 200,160 L170,162 Z" fill="var(--art-foot2)" stroke="' + O + '" stroke-width="2"/></g>';
    var toe = '<g transform="rotate(' + f1(-(o.big || 0)) + ' 168 162)"><path d="M166,148 C184,150 192,155 204,155 C220,154 224,170 208,170 L168,170 C158,166 158,152 166,148 Z" ' + skinAttr + '/>' + path('M204,157 q9,-1 11,5', 'none', O, 1.6) + '</g>';
    var s = shin + sole + others + toe;
    if (o.swing) s = '<g transform="rotate(' + f1(o.swing) + ' 100 112)">' + s + '</g>';
    return s;
  }
  var ground = function () { return line([10, 173], [250, 173], FLOOR, 4); };
  function closeup(kind, inner) { return wrap('0 -4 260 194', inner + posture(kind)); }
  function nums(list) { return list.map(function (p, i) { return num(p, i + 1); }).join(''); }

  function shortFoot(kind) {
    return function (t) {
      return closeup(kind, ground() + sideFoot({ arch: t }) + tripod() + arrow([78, 184], [112, 184]) + arrow([130, 168], [130, 150])
        + nums([[214, 140], [68, 184], [148, 150]]));
    };
  }
  function heelRaise(kind) {
    return function (t) {
      return closeup(kind, ground() + sideFoot({ raise: 24 * t }) + tripod() + circle([171, 172], 5, R, O) + arrow([40, 164], [40, 128])
        + num([194, 16], 1) + num([160, 70], 2) + num([40, 182], 3));
    };
  }

  /** 俯視腳（腳趾朝上）。cx 中心；mirror -1 讓拇趾在右邊。spread 張開、abduct 拇趾外推。 */
  function topFoot(cx, mirror, o) {
    var spread = o.spread || 0, abduct = o.abduct || 0;
    var s = '<path d="M-26,70 C-34,104 -20,120 -18,146 C-16,172 18,172 20,146 C22,120 30,102 28,70 C22,52 -18,52 -26,70Z" ' + skinAttr + '/>';
    [[-18, 11, 22], [0, 7.5, 24], [11, 6.8, 22], [20, 6.2, 19], [28, 5.6, 15]].forEach(function (toe, i) {
      var base = [toe[0], i === 4 ? 70 : 62];
      var ang = i === 0 ? -90 - spread * 14 + abduct * 18 : -90 + (i - 1) * 3 + spread * (i * 9 - 8);
      var tip = go(base, ang, toe[2]);
      s += limb(base, tip, i === 0 && abduct ? R : SKIN, toe[1] * 1.5) + circle(tip, toe[1] * 0.35, 'var(--art-card)');
    });
    return '<g transform="translate(' + cx + ',0) scale(' + (-mirror) + ',1)">' + s + '</g>';
  }
  function toeSpread(t) {
    return closeup('sit', topFoot(150, -1, { spread: t }) + arrow([120, 22], [96, 14]) + arrow([180, 22], [206, 14])
      + nums([[150, 150], [222, 30], [150, 8]]));
  }
  function toeAbduct(t) {
    var tipL = go([-18, 62], -90 + t * 18, 22), tipR = go([-18, 62], -90 + t * 18, 22);
    var left = 124 + tipL[0], right = 196 - tipR[0]; // 兩腳拇趾在中間，一起往外側推開
    return closeup('sit', topFoot(124, -1, { abduct: t * 0.001 }) + topFoot(196, 1, { abduct: t * 0.001 })
      + path('M' + f1(left + 36 - 36 * t) + ',44 Q160,' + f1(24 - 6 * t) + ' ' + f1(right - 36 + 36 * t) + ',44', 'none', A, 4)
      + arrow([140 - 4, 18], [112, 18]) + arrow([184, 18], [208, 18]) + nums([[160, 10], [226, 30], [160, 150]]));
  }

  /** 拇趾外展：兩腳並排俯視，腳跟靠攏、拇趾在內側，往中線分開代表出力方向。 */
  function bandToe(t) {
    function foot(cx, dir) { // dir：拇趾朝向中線的方向（左腳 1、右腳 -1）
      var s = path('M' + (cx - 24) + ',80 C' + (cx - 30) + ',112 ' + (cx - 16) + ',128 ' + (cx - 14) + ',150 C' + (cx - 12) + ',172 ' + (cx + 18) + ',172 ' + (cx + 20) + ',150 C' + (cx + 22) + ',126 ' + (cx + 28) + ',108 ' + (cx + 24) + ',80 C' + (cx + 16) + ',66 ' + (cx - 16) + ',66 ' + (cx - 24) + ',80Z', SKIN, O, 2.5);
      [[-4, 7.5, 22], [-15, 6.8, 19], [-24, 6, 15]].forEach(function (k) {
        s += limb([cx + k[0] * dir, 76], [cx + (k[0] - 2) * dir, 76 - k[2]], SKIN, k[1] * 1.4);
      });
      var base = [cx + 14 * dir, 78];
      var tip = go(base, -90 + dir * (14 - 20 * t), 28); // t=1 時拇趾往中線推
      return { s: s + limb(base, tip, R, 15) + circle(tip, 4, 'var(--art-card)'), tip: tip };
    }
    var a = foot(118, 1), b = foot(190, -1);
    return closeup('sit', a.s + b.s + path('M' + f1(a.tip[0]) + ',' + f1(a.tip[1] - 6) + ' Q154,' + f1(30) + ' ' + f1(b.tip[0]) + ',' + f1(b.tip[1] - 6), 'none', A, 4)
      + arrow([128, 24], [148, 24]) + arrow([180, 24], [160, 24]) + nums([[154, 8], [210, 40], [154, 150]]));
  }

  function bigToe(t, cycle) {
    var others = cycle % 2 === 1; // 一回抬拇趾、一回抬四趾
    return closeup('sit', ground() + sideFoot({ big: others ? 0 : 28 * t, others: others ? 24 * t : 0 })
      + arrow([232, others ? 140 : 160], [232, others ? 118 : 130]) + nums([[216, 104], [246, 150], [112, 184]]));
  }
  function towel(t) {
    var w = 'M150,172 q14,' + f1(-12 * t) + ' 26,0 t26,0 t26,0 L250,172';
    return closeup('sit', ground() + path(w, 'none', BALL, 6) + sideFoot({ big: -6 * t, others: -4 * t, arch: t * 0.4 })
      + arrow([238, 150], [212, 150]) + nums([[56, 184], [224, 136], [188, 134]]));
  }
  function marble(t) {
    var x = 214 - 30 * t, y = 166 - 52 * t;
    return closeup('sit', ground() + sideFoot({ swing: -5 * t }) + ball([x + 2, y], 7)
      + path('M222,150 q16,26 32,0 Z', 'var(--art-card)', C, 2) + arrow([212, 120], [238, 136]) + nums([[56, 184], [188, 96], [150, 60]]));
  }
  function footRoll(t) { // 連續：t 0–1 一個來回
    var x = 84 + 76 * (0.5 - 0.5 * Math.cos(t * 2 * Math.PI));
    return closeup('sit', ground() + '<g transform="translate(0,-18)">' + sideFoot({}) + '</g>' + ball([x, 163], 10)
      + arrow([92, 184], [164, 184]) + arrow([164, 184], [92, 184]) + nums([[x, 140], [210, 184], [214, 120]]));
  }
  function ankleCircle(t) {
    var a = t * 2 * Math.PI;
    return closeup('sit', '<g transform="translate(16,-14)">' + sideFoot({ swing: 14 * Math.sin(a), big: 6 * Math.cos(a) }) + '</g>'
      + path('M214,112 a22,28 0 1 1 -4,-8', 'none', G, 2, 'stroke-dasharray="4 4"') + arrow([206, 98], [214, 108])
      + nums([[60, 184], [244, 140], [150, 40]]));
  }
  function toeHeelWalk(t) {
    var heelWalk = t >= 0.5;
    var step = Math.abs(Math.sin(t * 8 * Math.PI)) * 6;
    var foot = heelWalk ? '<g transform="rotate(-18 80 170)">' + sideFoot({}) + '</g>' : sideFoot({ raise: 24 });
    return closeup('stand', ground() + '<g transform="translate(0,' + f1(-step) + ')">' + foot + '</g>'
      + '<text x="214" y="40" text-anchor="middle" font-size="14" font-weight="bold" fill="var(--art-badge-ink)">' + (heelWalk ? '腳跟走' : '腳尖走') + '</text>'
      + nums([[214, 62], [214, 80], [240, 184]]));
  }

  var feet = {
    short_foot_sit: shortFoot('sit'), short_foot_stand: shortFoot('stand'), short_foot_single: shortFoot('one'),
    heel_raise_tripod: heelRaise('stand'), heel_raise_single: heelRaise('one'),
    big_toe_lift: bigToe, toe_spread: toeSpread, band_toe_abduct: bandToe, towel_scrunch: towel, marble_pickup: marble,
    foot_roll: footRoll, ankle_circle: ankleCircle, toe_heel_walk: toeHeelWalk
  };

  /* ---------- 全身姿勢 ---------- */
  var STAND = { f: [100, 117], t: -90, l: [90, 90, 0], a: [95, 85] };
  var QUAD = { h: [124, 87], t: 180, l: [90, 0, 10], a: [90, 90] };          // 四足跪姿（頭朝左）
  var SUPINE = { h: [104, 112], t: 180, l: [-50, 62, 8], a: [10, 2] };       // 仰躺屈膝
  var PRONE = { h: [112, 112], t: 180, l: [2, 2, 40], a: [180, 180] };       // 俯臥
  var FRONT = { h: [100, 63], t: -90, l: [86, 88, 20], l2: [94, 92, 160], a: [70, 80], a2: [110, 100] };
  function ext(base, more) { var o = {}; [base, more].forEach(function (s) { Object.keys(s).forEach(function (k) { o[k] = s[k]; }); }); return o; }
  function nn(a, b, c) { return [a, b, c]; }
  function backChair(x, dir, seat) { return function () { return chair(x, dir, seat); }; }
  /** 彈力帶：固定點到手。 */
  function banded(p) { return function (j) { return anchor(p) + band(p, j.hand); }; }
  function heldBall(j) { return ball([(j.hand[0] + j.hand2[0]) / 2, (j.hand[1] + j.hand2[1]) / 2], 6); }
  function bounce(a, b, u, h) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 4 * h * u * (1 - u)]; }

  var bodies = {
    half_squat_arch: { a: STAND, b: { f: [100, 117], t: -70, l: [45, 112, 0], a: [20, 10] }, r: 'foot', m: ['hip', -16, 0], n: nn(['toe', 14, -4], ['knee', 14, -8], ['foot', -16, 2]) },
    calf_stretch: { a: { f: [66, 117], t: -74, l: [112, 118, 0], l2: [60, 94, 0], a: [8, -4] }, b: { f: [66, 117], t: -66, l: [122, 126, 0], l2: [38, 100, 0], a: [40, -40] }, back: function () { return wall(168); }, r: 'shin', n: nn(['hand', -6, -14], ['foot', -14, -4], ['hip', -18, -4]) },
    march: { loop: 1.6, a: { h: [100, 61], l: [90, 90, 0], l2: [90, 90, 0], a: [90, 60], a2: [90, 60] }, b: { l: [5, 100, 10], a: [120, 80], a2: [45, 10] }, r: 'thigh', n: nn(['foot2', 16, 0], ['hand2', 14, -6], ['head', -20, 0]) },
    cat_cow: { a: ext(QUAD, { hd: 150 }), b: { hd: 215 }, r: 'back', n: nn(['hand', -14, -6], ['mid', 0, -24], ['hip', 16, -12]),
      front_: function (j, t) { var bend = 12 - 22 * t; return path('M' + j.sh[0] + ',' + j.sh[1] + ' Q' + j.mid[0] + ',' + f1(j.mid[1] - bend * 2) + ' ' + j.hip[0] + ',' + j.hip[1], 'none', R, 6); } },
    hip_hinge: { a: STAND, b: { t: -22, l: [72, 100, 0], a: [90, 90] }, r: 'glute', m: ['hip', -18, 0], n: nn(['foot', 22, -4], ['hip', -12, -16], ['sh', 8, -18]) },

    band_row: { a: { h: [66, 112], t: -90, l: [2, 2, -75], a: [40, 0] }, b: { a: [128, 8] }, r: 'back', m: ['elbow', 0, 16], back: function (j) { return band(j.toe, j.hand); }, n: nn(['toe', 4, -14], ['elbow', -14, -2], ['head', 20, -2]) },
    band_pull_apart: { front: true, a: ext(FRONT, { a: [100, -20], a2: [80, 200] }), b: { a: [0, 0], a2: [180, 180] }, r: 'back', m: ['hand', 0, -12], front_: function (j) { return band(j.hand, j.hand2); }, n: nn(['sh', 30, -26], ['hand2', 4, 14], ['head', -26, 0]) },
    bird_dog: { a: ext(QUAD, { hd: 180 }), b: { hd: 215, a: [180, 180], a2: [90, 90], l: [90, 0, 10], l2: [0, 0, 10] }, r: 'torso', m: ['hand', 0, -12], n: nn(['sh', -4, 24], ['foot2', 0, -14], ['mid', 0, -18]) },
    wall_angel: { front: true, a: ext(FRONT, { a: [60, -90], a2: [120, 270] }), b: { a: [-60, -80], a2: [240, 260] }, r: 'back', m: ['hand', 12, 0], back: function () { return line([52, -4], [52, 121], FLOOR, 2) + line([148, -4], [148, 121], FLOOR, 2); }, n: nn(['foot', 18, -4], ['hand', 16, 8], ['head', -24, -4]) },
    sps_external_rotation: { front: true, a: ext(FRONT, { a: [88, 175], a2: [92, 90] }), b: { a: [88, 5] }, r: 'uarm', m: ['hand', 0, -12], back: banded([44, 52]), n: nn(['elbow', 16, 10], ['hand', 12, -6], ['head', 24, 0]) },

    sit_stand_assist: { a: { f: [112, 117], t: -75, l: [0, 90, 0], a: [40, 0] }, b: { t: -90, l: [86, 92, 0], a: [60, 20] }, r: 'thigh', m: ['sh', -16, 0], back: function () { return chair(62, 1, 94) + line([136, 66], [182, 66], C, 3) + line([160, 66], [160, 121], C, 2); }, n: nn(['hand', 10, -12], ['foot', 22, -2], ['hip', -18, 0]) },
    chair_squat: { a: { f: [112, 117], t: -70, l: [0, 90, 0], a: [20, 0] }, b: { t: -90, l: [88, 92, 0], a: [40, -10] }, r: 'thigh', m: ['sh', -18, 0], back: backChair(62, 1, 94), n: nn(['foot', 22, -2], ['hip', 18, 0], ['hip', -22, 6]) },
    band_side_walk: { loop: 2, front: true, a: ext(FRONT, { h: [92, 68], l: [78, 92, 20], l2: [102, 88, 160], a: [100, 60], a2: [80, 120] }), b: { h: [108, 68], l: [60, 92, 20], l2: [120, 88, 160] }, r: 'thigh', front_: function (j) { return band(j.knee2, j.knee) + arrow([130, 108], [162, 108]); }, n: nn(['knee2', -18, 0], ['knee', 40, 14], ['foot2', -16, 0]) },
    reverse_lunge: { a: { f: [112, 117], t: -90, l: [90, 90, 0], l2: [90, 90, 0], a: [20, 0] }, b: { l: [10, 90, 0], l2: [112, 170, 100] }, r: 'thigh', m: ['foot2', 0, -12], back: function () { return chair(170, -1, 88); }, n: nn(['hand', 4, -14], ['foot2', 4, -18], ['foot', 16, -6]) },
    single_rdl: { a: { f: [104, 117], t: -90, l: [88, 92, 0], l2: [90, 90, 0], a: [30, 10] }, b: { t: -10, l2: [172, 174, 100] }, r: 'glute', m: ['foot2', 0, -14], back: function () { return chair(178, -1, 84); }, n: nn(['hand', 0, -14], ['foot2', 6, 16], ['mid', 0, -18]) },

    dead_bug: { a: ext(SUPINE, { l: [-90, 0, -60], l2: [-90, 0, -60], a: [-90, -90], a2: [-90, -90] }), b: { l2: [-14, -10, -60], a: [-170, -175] }, r: 'torso', m: ['foot2', 6, -8], n: nn(['knee', 4, -16], ['hand', 8, -12], ['mid', 0, 16]) },
    side_plank_knee: { a: { h: [106, 112], t: 188, l: [20, 150, 150], a: [90, 180], a2: [20, 10] }, b: { h: [104, 96], t: 203, l: [38, 5, 10], a: [95, 180], a2: [12, 8] }, r: 'torso', m: ['hip', 0, -14], n: nn(['elbow', 0, -18], ['knee', 10, -10], ['mid', 2, -20]) },
    knee_drive: { loop: 2, a: { h: [100, 61], l: [90, 90, 0], l2: [90, 90, 0], a: [-70, -80], a2: [-70, -80] }, b: { l: [0, 100, 10], a: [55, 30], a2: [55, 30] }, r: 'thigh', n: nn(['head', -24, -2], ['knee', 14, -6], ['foot2', -16, 0]) },
    step_jack: { loop: 2, front: true, a: FRONT, b: { h: [108, 65], l: [58, 70, 20], l2: [96, 90, 160], a: [-45, -70], a2: [225, 250] }, r: 'thigh', m: ['foot', 0, -14], n: nn(['foot', 18, -4], ['hand', 12, 6], ['foot2', -18, -4]) },

    tandem_stand: { a: { h: [100, 61], l: [82, 88, 0], l2: [100, 92, 0], a: [60, 20] }, b: { h: [101, 61], a: [50, 10] }, r: 'foot', back: function () { return chair(160, -1, 88); }, n: nn(['foot', 18, -8], ['head', 22, -2], ['hip', -20, 0]) },
    single_leg_stand: { a: { f: [100, 117], l: [90, 90, 0], l2: [90, 90, 0], a: [40, 0] }, b: { l2: [60, 150, 100] }, r: 'foot', m: ['foot2', -14, 0], back: function () { return chair(160, -1, 88); }, n: nn(['foot2', -20, -6], ['foot', 18, -4], ['head', -24, 0]) },
    side_step: { loop: 1.6, front: true, a: ext(FRONT, { h: [76, 70], l: [66, 100, 20], l2: [114, 80, 160], a: [60, -20], a2: [120, 200] }), b: { h: [124, 70] }, r: 'thigh', front_: function () { return arrow([84, -2], [116, -2]) + arrow([116, 6], [84, 6]); }, n: nn(['knee', 18, 0], ['toe', 10, -14], ['foot2', -18, -4]) },
    split_ready: { front: true, a: ext(FRONT, { h: [100, 62], l: [70, 80, 20], l2: [110, 100, 160], a: [60, -10], a2: [120, 190] }), b: { h: [100, 72], l: [50, 102, 20], l2: [130, 78, 160] }, r: 'thigh', m: ['head', 22, 0], n: nn(['foot', 18, -4], ['hip', -30, 4], ['knee', 18, -4]) },

    thoracic_rotation: { a: { h: [112, 108], t: 180, l: [-30, 70, 20], a: [-20, -10], a2: [20, 5] }, b: { a: [-168, -176] }, r: 'back', front_: function () { return path('M92,70 Q66,40 40,76', 'none', G, 2, 'stroke-dasharray="3 3"') + arrow([46, 68], [38, 82]); }, n: nn(['knee', 8, -16], ['hand', 8, -14], ['head', 0, 18]) },
    chest_stretch: { a: { h: [92, 61], l: [75, 90, 0], l2: [100, 96, 0], t: -90, a: [180, -90], a2: [95, 90] }, b: { h: [104, 62], t: -84, a: [195, -90] }, r: 'back', m: ['hip', 0, 14], back: function () { return wall(66); }, n: nn(['hand', -14, 0], ['hip', 20, 0], ['sh', 20, -2]) },
    hip_flexor_stretch: { a: { h: [90, 88], l: [2, 92, 0], l2: [92, 182, 170], t: -90, a: [70, 20] }, b: { h: [102, 90], l: [8, 108, 0], l2: [116, 182, 170] }, r: 'thigh', m: ['hip', 0, -52], n: nn(['knee2', 0, -14], ['hip', -18, 0], ['sh', -20, -4]) },
    childs_pose: { a: { h: [126, 88], hd: 180, t: 180, l: [92, 0, 10], a: [90, 90] }, b: { h: [140, 104], hd: 150, t: 174, l: [160, 4, 10], a: [160, 176] }, r: 'back', m: ['hip', 14, -8], n: nn(['mid', 0, -20], ['hand', 0, -14], ['head', 4, -18]) },

    pallof_press: { a: { f: [112, 117], l: [80, 96, 0], a: [100, -20] }, b: { a: [4, -2] }, r: 'torso', m: ['hand', 0, -12], back: banded([40, 44]), n: nn(['sh', 18, -20], ['hand', 10, 10], ['hip', -20, 0]) },
    pallof_rotate: { a: { f: [112, 117], l: [80, 96, 0], l2: [100, 84, 0], a: [100, -20], t: -90 }, b: { a: [-6, -6], l2: [74, 112, 40], t: -84 }, r: 'torso', m: ['hand', 0, -12], back: banded([36, 44]), n: nn(['hand', 10, 10], ['foot2', 22, -8], ['sh', -22, -4]) },
    band_chop: { a: { f: [112, 117], l: [84, 92, 0], l2: [96, 88, 0], a: [-130, -140] }, b: { t: -72, l: [50, 108, 0], l2: [105, 120, 60], a: [55, 40] }, r: 'torso', m: ['hand', 14, -4], back: banded([42, 0]), n: nn(['head', 20, -4], ['hand', 14, 6], ['foot2', -14, -6]) },
    band_lift: { a: { f: [112, 117], t: -70, l: [50, 108, 0], l2: [100, 100, 0], a: [110, 95] }, b: { t: -94, l: [86, 92, 0], l2: [98, 92, 40], a: [-45, -55] }, r: 'torso', m: ['hand', 14, 0], back: banded([40, 110]), n: nn(['foot', 20, -2], ['hand', 14, 0], ['hip', 20, 4]) },
    rotation_row: { a: { f: [90, 117], l: [84, 94, 0], l2: [100, 86, 0], a: [4, -4], a2: [70, 30] }, b: { a: [140, 15] }, r: 'back', m: ['elbow', 0, 14], back: banded([176, 36]), n: nn(['head', 22, -4], ['elbow', -14, -4], ['hand', 8, -14]) },
    step_rotate: { loop: 3, a: { h: [92, 62], l: [88, 92, 0], l2: [92, 90, 0], a: [60, -30], a2: [60, -30], t: -90 }, b: { h: [108, 68], l: [52, 98, 0], l2: [112, 100, 0], a: [10, -50], a2: [150, 60], t: -80 }, r: 'torso', m: ['foot', 0, -16], n: nn(['foot', 18, -4], ['sh', -24, -8], ['foot2', -18, -4]) },
    squat_rotate: { a: { f: [100, 117], t: -70, l: [40, 112, 0], l2: [44, 110, 0], a: [80, -30] }, b: { t: -92, l: [88, 92, 0], l2: [80, 112, 40], a: [-10, -30] }, r: 'torso', m: ['hand', 12, 0], n: nn(['hip', -20, 4], ['hand', 12, -8], ['foot2', -18, -6]) },
    hip_9090: { front: true, a: { h: [100, 98], t: -90, l: [-20, 100, 10], l2: [172, 60, 10], a: [60, 90], a2: [120, 90] }, b: { l: [8, 120, 170], l2: [200, 80, 170] }, r: 'glute', m: ['knee', 8, -10], n: nn(['knee2', -8, -14], ['knee', 10, -10], ['head', 24, 0]) },
    rdl_rotate: { a: { f: [104, 117], t: -90, l: [88, 92, 0], l2: [90, 90, 0], a: [60, 40], a2: [30, 0] }, b: { t: -14, l2: [168, 172, 100], a: [95, 112] }, r: 'glute', m: ['hand', 14, 0], back: function () { return chair(180, -1, 80); }, n: nn(['foot', -18, -4], ['hand', 16, -4], ['mid', 0, -18]) },

    eye_tracking: { loop: 3, front: true, a: ext(FRONT, { a: [60, -70], a2: [95, 90] }), b: { a: [20, -110] }, r: 'farm', front_: function (j) { return line(j.hand, [j.hand[0], j.hand[1] - 7], SK, 4) + arrow([112, -4], [150, -4]) + arrow([150, 4], [112, 4]); }, n: nn(['hand', 16, 0], ['head', -22, 0], ['hand', 8, -22]) },
    ball_toss_switch: { loop: 2, front: true, a: ext(FRONT, { h: [100, 66], l: [76, 94, 20], l2: [104, 86, 160], a: [70, -20], a2: [110, 200] }), r: 'farm', front_: function (j, t) { var u = t < 0.5 ? t * 2 : (t - 0.5) * 2; return ball(t < 0.5 ? bounce(j.hand2, j.hand, u, 8) : bounce(j.hand, j.hand2, u, 8)); }, n: nn(['foot2', -18, -4], ['hand', 18, 0], ['head', 26, -6]) },
    two_ball_catch: { loop: 2, front: true, a: ext(FRONT, { h: [100, 66], a: [70, -20], a2: [110, 200] }), r: 'farm', front_: function (j, t) { var u = (t * 2) % 1; return ball(bounce(j.hand2, j.hand, t, 8)) + ball(bounce(j.hand, j.hand2, u, -10)); }, n: nn(['hand2', -18, 0], ['hand', 18, 0], ['head', 28, -6]) },
    wall_ball: { loop: 1.8, a: { f: [70, 117], l: [74, 96, 0], l2: [104, 98, 0], a: [40, -20], a2: [90, 60] }, r: 'farm', back: function () { return wall(176); }, front_: function (j, t) { var p = [171, 42]; return ball(t < 0.5 ? bounce(j.hand, p, t * 2, 12) : bounce(p, j.hand, t * 2 - 1, 8)); }, n: nn(['foot2', -16, -4], ['hand', 4, 18], ['foot', 18, -4]) },
    single_leg_catch: { loop: 1.8, front: true, a: ext(FRONT, { l: [88, 90, 20], l2: [112, 60, 160], a: [70, -30], a2: [110, 210] }), r: 'foot', back: function () { return wall(40); }, front_: function (j, t) { var mid = [100, j.hand[1] - 6]; return ball(t < 0.5 ? bounce(mid, [146, 8], t * 2, 6) : bounce([146, 8], mid, t * 2 - 1, 6)); }, n: nn(['foot2', -22, 0], ['hand', 18, 0], ['foot', 18, -4]) },
    catch_rotate: { loop: 3, front: true, a: ext(FRONT, { h: [92, 70], l: [66, 96, 20], l2: [108, 82, 160], a: [70, -20], a2: [110, 200] }), b: { h: [108, 70], l: [72, 98, 20], l2: [114, 84, 160] }, r: 'torso', front_: function (j, t) { return ball(bounce(j.hand2, j.hand, t, 8)); }, n: nn(['foot2', -18, -4], ['hand', 18, 0], ['head', -28, -4]) },

    grip_squeeze: null, wrist_extension: null, finger_spread: null, clamshell: null, glute_bridge: null
  };
  Object.keys(bodies).forEach(function (k) { if (!bodies[k]) delete bodies[k]; });

  /* ---------- 另外畫的圖 ---------- */
  /** 已知兩端，算出中間關節，讓兩段長度固定。 */
  function kneeAt(a, b, l1, l2) {
    var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2);
    var x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    return [a[0] + x * dx / d + h * dy / d, a[1] + x * dy / d - h * dx / d];
  }
  function gluteBridge(t) {
    var sh = [44, 108], hip = [96 - 2 * t, 110 - 30 * t], ank = [146, 111], k = kneeAt(hip, ank, 43, 40);
    return wrap('0 -10 200 142', floor()
      + limb([hip[0], hip[1] - 2], [k[0] - 7, k[1] - 1], F, 7, FO) + limb([k[0] - 7, k[1] - 1], [139, 111], F, 6, FO) + limb([139, 111], [154, 114], F, 4, FO)
      + head([24, 106]) + trunk(hip, sh, 8, 6) + (t > 0.6 ? limb([hip[0] - 5, hip[1] + 3], [hip[0] + 4, hip[1] - 1], R, 12, 'none') : '')
      + limb(hip, k, L, 10) + limb(k, ank, L, 8) + limb(ank, [162, 115], L, 5) + limb([48, 111], [74, 114], A, 7.5) + limb([74, 114], [100, 115], A, 7)
      + dot(hip) + dot(k) + dot(ank) + arrow([112, 104], [112, 86]) + num([158, 100], 1) + num([82, 68], 2) + num([56, 86], 3));
  }
  /** 蚌殼：側躺，腳跟併攏，上面的膝蓋打開。 */
  function clamshell(t) {
    var hip = [96, 100], heel = [128, 112], knee = [132, 100 - 34 * t];
    return wrap('0 -10 200 142', floor()
      + limb(hip, [134, 108], F, 9, FO) + limb([134, 108], heel, F, 7, FO)
      + trunk(hip, [50, 104], 8.5, 6.5) + head([33, 101]) + limb([50, 106], [30, 116], A, 7.5) + limb([52, 100], [78, 112], A, 7)
      + limb(hip, knee, L, 9) + limb(knee, heel, L, 8) + limb(heel, [142, 114], L, 6) + limb(hip, [110, 100 - 11 * t], R, 7, 'none')
      + band([134, 108], knee) + dot(hip) + dot(knee) + dot(heel) + arrow([150, 96], [150, 66])
      + num([144, 118], 1) + num([150, 52], 2) + num([84, 80], 3));
  }
  /** 俯臥 Y-T-W：從上往下看，一回做一個字母。 */
  function proneYtw(t, cycle) {
    var shapes = [['Y', [-58, -62]], ['T', [0, 0]], ['W', [35, -70]]];
    var shape = shapes[cycle % 3], u = shape[1][0], f = shape[1][1];
    var spec = { front: true, r: 'back', a: { h: [100, 76], l: [86, 88, 80], l2: [94, 92, 100], a: [80, 85], a2: [100, 95] },
      b: { a: [u, f], a2: [180 - u, 180 - f] } };
    var j = joints(poseAt(spec, t), true);
    return wrap('0 -10 200 142', figure(j, spec)
      + '<text x="170" y="86" text-anchor="middle" font-size="26" font-weight="bold" fill="var(--art-badge-ink)">' + shape[0] + '</text>'
      + '<text x="170" y="104" text-anchor="middle" font-size="9" fill="' + C + '">從上往下看</text>'
      + num([128, 2], 1) + num([36, 30], 2) + num([72, 44], 3));
  }

  /* 手部特寫 */
  function forearm(pts) { return limb(pts[0], pts[1], SKIN, 26); }
  function gripSqueeze(t) {
    var gap = 22 - 14 * t;
    return wrap('0 0 260 180', forearm([[20, 110], [96, 100]])
      + path('M104,76 C124,66 150,70 152,92 C156,118 132,134 106,128 C92,118 92,86 104,76Z', SKIN, O, 2.5)
      + line([150, 62], [150 + gap, 150], C, 8) + line([150, 62], [150 - gap, 150], C, 8) + circle([150, 62], 9, 'none', R, 5)
      + [88, 102, 116].map(function (y) { return limb([132, y], [164 - 10 * t, y + 6], SKIN, 11); }).join('')
      + limb([112, 80], [138 + 6 * t, 70], SKIN, 13) + arrow([198, 130], [172, 130]) + nums([[66, 74], [204, 106], [204, 156]]));
  }
  function wristExtension(t) {
    var a = (20 - 55 * t);
    var tip = go([140, 96], a, 48);
    return wrap('0 0 260 180', line([10, 126], [128, 126], L, 22) + forearm([[30, 102], [138, 96]])
      + limb([140, 96], tip, SKIN, 22) + limb(go([140, 96], a, 38), go(go([140, 96], a, 38), a + 40, 18), SKIN, 8)
      + band(go([140, 96], a, 30), [150, 160]) + line([132, 160], [168, 160], C, 5) + dot([140, 96])
      + arrow([208, 104], [208, 62]) + nums([[60, 70], [226, 66], [226, 106]]));
  }
  function fingerSpread(t) {
    var wrist = [130, 140];
    var s = limb([130, 176], wrist, SKIN, 34) + circle([130, 118], 30, SKIN, O, 2.5);
    var tips = [];
    [[-1, -150, 30], [-2, -112, 46], [-3, -92, 50], [-4, -72, 46], [-5, -52, 38]].forEach(function (f, i) {
      var close = [-120, -96, -90, -84, -76][i];
      var base = [[108, 122], [112, 98], [127, 92], [142, 96], [154, 108]][i];
      var tip = go(base, close + (f[1] - close) * t, f[2]);
      tips.push(go(base, close + (f[1] - close) * t, f[2] * 0.72));
      s += limb(base, tip, SKIN, 13);
    });
    s += path('M' + tips.map(function (p) { return f1(p[0]) + ',' + f1(p[1]); }).join(' L') + ' Z', 'none', A, 3.5);
    return wrap('0 0 260 184', s + arrow([84, 60], [58, 44]) + arrow([180, 62], [206, 46]) + nums([[56, 118], [222, 34], [212, 118]]));
  }

  var custom = { prone_ytw: proneYtw, glute_bridge: gluteBridge, clamshell: clamshell, grip_squeeze: gripSqueeze, wrist_extension: wristExtension, finger_spread: fingerSpread };
  /* 連續動作的一回合秒數（其他動作用「動作→停住→慢慢回」的節奏） */
  var loops = { foot_roll: 4, ankle_circle: 3, toe_heel_walk: 8 };
  Object.keys(bodies).forEach(function (k) { if (bodies[k].loop) loops[k] = bodies[k].loop; });
  /* 左右來回的動作：用去回的方式播放，而不是 0→1 直接跳回 */
  var SWING = { march: 1, band_side_walk: 1, knee_drive: 1, step_jack: 1, side_step: 1, step_rotate: 1, eye_tracking: 1, catch_rotate: 0 };

  root.Art = {
    ids: Object.keys(feet).concat(Object.keys(bodies), Object.keys(custom)),
    /** 連續動作回傳一回合秒數，其他回傳 0。 */
    loopSeconds: function (id) { return loops[id] || 0; },
    /** 回傳 SVG 字串；沒有圖的動作回傳 null。t 是進度 0–1，cycle 是第幾回合。 */
    svg: function (id, t, cycle) {
      if (t === undefined) t = loops[id] ? 0.25 : 1;
      if (feet[id]) return feet[id](t, cycle || 0);
      if (custom[id]) return custom[id](t, cycle || 0);
      if (!bodies[id]) return null;
      if (SWING[id]) t = 0.5 - 0.5 * Math.cos(t * 2 * Math.PI);
      else if (id === 'catch_rotate') t = t < 0.5 ? t * 2 : 2 - t * 2;
      return body(bodies[id], t);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
