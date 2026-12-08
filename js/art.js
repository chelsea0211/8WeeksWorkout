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
function face(x,y,r,d){if(d===0)return `<circle cx="${x-r*.35}" cy="${y-1}" r="1.4" fill="${O}"/><circle cx="${x+r*.35}" cy="${y-1}" r="1.4" fill="${O}"/><path d="M${x-2},${y+r*.4} q2,2 4,0" fill="none" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/><circle cx="${x-r*.6}" cy="${y+r*.35}" r="1.8" fill="var(--art-blush)" opacity=".8"/><circle cx="${x+r*.6}" cy="${y+r*.35}" r="1.8" fill="var(--art-blush)" opacity=".8"/>`;return `<circle cx="${x+d*r*.38}" cy="${y-1}" r="1.5" fill="${O}"/><path d="M${x+d*r*.3-1.5},${y+r*.42} q2,2 4,0" fill="none" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/><circle cx="${x+d*r*.62}" cy="${y+r*.32}" r="1.9" fill="var(--art-blush)" opacity=".85"/>`}
function head(p,r,d){return `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${SK}" stroke="${O}" stroke-width="1.8"/><path d="M${p[0]-3},${p[1]-r} q3,-5 7,-1" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`+face(p[0],p[1],r,d)}
function arrow(d){return `<path d="${d}" fill="none" stroke="${G}" stroke-width="1.8" stroke-dasharray="3 3" stroke-linecap="round" marker-end="url(#${ah})"/>`}
function line(x1,y1,x2,y2,c,w){return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w||1.5}" stroke-linecap="round"/>`}
function num(x,y,n){return `<circle cx="${x}" cy="${y}" r="6" fill="var(--art-badge)" stroke="${G}" stroke-width="1"/><text x="${x}" y="${y+3.5}" text-anchor="middle" font-size="9" fill="var(--art-badge-ink)" font-family="sans-serif">${n}</text>`}
var gnd=line(10,120,190,120,'var(--art-floor)',3);
    var figs = {
    short_foot_sit: function () { return svg(line(38,46,38,120,C,2)+line(38,76,90,76,C,2)+line(88,76,88,120,C,2)+limb([110,76],[112,112],F,7,FO)+limb([112,112],[132,116],F,5,FO)+limb([62,74],[62,38],T,11)+head([62,24],11,1)+limb([62,74],[108,74],L,9)+limb([108,74],[110,112],L,8)+limb([110,112],[138,117],L,7)+limb([118,115],[130,116.6],R,4,'none')+limb([62,42],[74,60],A,5)+limb([74,60],[94,70],A,5)+dot([62,74])+dot([108,74])+dot([110,112])+arrow('M116,106 Q126,96 138,106')+num(124,92,'1')+num(150,124,'2')); },
    heel_raise_tripod: function () { return svg(line(150,52,150,120,C,2)+line(150,88,186,88,C,2)+line(184,88,184,120,C,2)+limb([88,92],[87,108],F,6,FO)+limb([87,108],[108,118],F,5,FO)+limb([84,64],[84,32],T,11)+head([84,19],11,1)+limb([84,34],[110,42],A,5)+limb([110,42],[146,54],A,5)+limb([84,64],[86,92],L,9)+limb([86,92],[85,108],R,9)+limb([85,108],[108,118],L,7)+dot([84,64])+dot([86,92])+dot([85,108])+arrow('M72,114 L72,98')+num(98,100,'1')+num(58,106,'2')); },
    glute_bridge: function () { return svg(head([28,104],10,0)+limb([128,92],[136,114],F,7,FO)+limb([136,114],[156,117],F,5,FO)+limb([46,110],[98,82],T,11)+limb([92,85],[104,79],R,11,'none')+limb([46,110],[80,116],A,5)+limb([98,82],[132,90],L,9)+limb([132,90],[140,114],L,8)+limb([140,114],[160,117],L,7)+dot([98,82])+dot([132,90])+dot([140,114])+arrow('M98,104 L98,94')+num(86,96,'2')+num(150,106,'1')); },
    bird_dog: function () { return svg(head([54,62],10,-1)+limb([68,74],[68,114],F,6,FO)+limb([128,74],[128,114],F,7,FO)+limb([128,114],[148,117],F,5,FO)+limb([64,74],[126,74],T,11)+limb([76,74],[112,74],R,6,'none')+limb([64,74],[48,74],A,5)+limb([48,74],[30,74],A,5)+limb([126,74],[146,74],L,9)+limb([146,74],[168,74],L,8)+dot([64,74])+dot([126,74])+dot([146,74])+arrow('M26,62 L14,62')+arrow('M164,62 L178,62')+num(94,60,'3')+num(30,88,'1')+num(168,88,'2')); },
    band_toe_abduct: function () { return top(`<path d="M56,112 Q48,82 60,60 Q68,50 80,53 Q92,60 90,88 Q88,110 76,116 Q64,118 56,112Z" fill="${L}" stroke="${O}" stroke-width="2"/><path d="M144,112 Q152,82 140,60 Q132,50 120,53 Q108,60 110,88 Q112,110 124,116 Q136,118 144,112Z" fill="${L}" stroke="${O}" stroke-width="2"/><circle cx="84" cy="48" r="9" fill="${R}" stroke="${O}" stroke-width="1.8"/><circle cx="116" cy="48" r="9" fill="${R}" stroke="${O}" stroke-width="1.8"/><circle cx="81.5" cy="47" r="1.4" fill="${O}"/><circle cx="86.5" cy="47" r="1.4" fill="${O}"/><path d="M83,51 q1.5,1.5 3,0" fill="none" stroke="${O}" stroke-width="1.1"/><circle cx="113.5" cy="47" r="1.4" fill="${O}"/><circle cx="118.5" cy="47" r="1.4" fill="${O}"/><path d="M115,51 q1.5,1.5 3,0" fill="none" stroke="${O}" stroke-width="1.1"/><path d="M82,40 Q100,28 118,40" fill="none" stroke="${A}" stroke-width="3.2" stroke-linecap="round"/>${arrow('M72,34 L46,34')}${arrow('M128,34 L154,34')}${num(100,22,'1')}${num(40,48,'2')}${num(160,48,'2')}`); },
    band_row: function () { return svg(limb([62,112],[108,108],F,7,FO)+limb([62,112],[62,70],T,11)+limb([60,74],[60,92],R,6,'none')+head([62,55],11,1)+limb([62,112],[108,110],L,9)+limb([108,110],[142,112],L,8)+limb([142,112],[152,100],L,7)+line(84,94,150,102,G,2)+limb([62,72],[48,90],A,5)+limb([48,90],[82,94],A,5)+dot([62,112])+dot([108,110])+dot([142,112])+arrow('M44,104 L30,104')+num(36,92,'2')+num(150,86,'1')); }
    };

  root.Art = {
    ids: Object.keys(figs),
    /** 回傳 SVG 字串；沒有圖的動作回傳 null。 */
    svg: function (id) {
      if (!figs.hasOwnProperty(id)) return null;
      ah = 'ah' + (++count);
      return figs[id]();
    }
  };
})(window);
