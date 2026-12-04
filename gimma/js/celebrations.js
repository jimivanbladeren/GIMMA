/* Celebrations, overgenomen uit celebrations.html.
   Elke celebration registreert zich in CELEB met een functie speel(). */
/* =========================================================
   GEDEELDE HULPJES
   Elke celebration-groep registreert zich in CELEB met een
   functie die hem afspeelt. De knoppen bovenaan roepen die aan.
   ========================================================= */
const CELEB = {};
const NS = 'http://www.w3.org/2000/svg';
function maakTekenaar(root) {   // geeft tekenfuncties die in 'root' tekenen
  const el = (tag, a, p) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); (p || root).appendChild(n); return n; };
  const O = { stroke: '#1f1f1f', 'stroke-width': 2, 'stroke-linejoin': 'round' };   // dikke zwarte rand (stijl B1)
  return {
    el: el, O: O,
    R: (g, x, y, w, h, rx, f, x2) => el('rect', Object.assign({ x: x, y: y, width: w, height: h, rx: rx, fill: f }, x2 || {}), g),
    C: (g, cx, cy, r, f, x2) => el('circle', Object.assign({ cx: cx, cy: cy, r: r, fill: f }, x2 || {}), g),
    E: (g, cx, cy, rx, ry, f, x2) => el('ellipse', Object.assign({ cx: cx, cy: cy, rx: rx, ry: ry, fill: f }, x2 || {}), g),
    Pt: (g, d, f, x2) => el('path', Object.assign({ d: d, fill: f }, x2 || {}), g),
    L: (g, d, col, w) => el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g)
  };
}
const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const lerp = (a, b, p) => a + (b - a) * p;
const cl = x => Math.min(1, Math.max(0, x));
// Stadion-achtergrond: avondlucht, tribune met publiek, gras, zijlijn
function stadion(T, seedStart) {
  let seed = seedStart;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  T.el('rect', { x: -300, y: -300, width: 1000, height: 840, fill: '#0f1e33' });
  const crowdG = T.el('g', {});
  const cols = ['#e85d4a', '#f5c518', '#7cc4ec', '#ffffff', '#9b6dd6', '#f29e4c', '#5fd38d', '#ff7eb6'];
  for (let row = 0; row < 6; row++) {
    T.R(crowdG, -300, 18 + row * 12, 1000, 12, 0, row % 2 ? '#33496a' : '#2b405e');
    for (let x = -290; x < 680; x += 7) T.C(crowdG, x + (row % 2) * 3.5, 25 + row * 12, 3, cols[Math.floor(rnd() * cols.length)]);
  }
  T.R(null, -300, 90, 1000, 8, 0, '#1b2a40');
  for (let i = 0; i < 8; i++) T.R(null, -300, 98 + i * 20, 1000, 20, 0, i % 2 ? '#47a852' : '#3f9b4a');
  T.el('line', { x1: -300, y1: 214, x2: 700, y2: 214, stroke: '#ffffff', 'stroke-width': 2.5, opacity: 0.85 });
  return { crowdG: crowdG, rnd: rnd, reseed: s => { seed = s; } };
}
function hoekvlag(T, x) {
  T.el('line', { x1: x, y1: 214, x2: x, y2: 128, stroke: '#ffffff', 'stroke-width': 3 });
  const flag = T.el('path', { fill: '#e8412f', stroke: '#1f1f1f', 'stroke-width': 1.5 });
  return t => { const w = Math.sin(t / 110); flag.setAttribute('d', 'M' + x + ',129 Q' + (x + 12) + ',' + (128 + w * 3) + ' ' + (x + 24) + ',' + (133 + w * 2) + ' L' + (x + 20) + ',142 Q' + (x + 10) + ',' + (146 - w * 3) + ' ' + x + ',144 Z'); };
}
function camera(cam, t, cx, cy, eind) {   // inzoomen aan het begin, uitzoomen aan het eind
  let s = 1;
  if (t < 450) s = lerp(0.5, 1, ease(t / 450));
  else if (t > eind) s = lerp(1, 0.5, ease((t - eind) / 450));
  cam.setAttribute('transform', 'translate(' + cx + ' ' + cy + ') scale(' + s.toFixed(3) + ') translate(' + (-cx) + ' ' + (-cy) + ')');
}
function publiekSpringt(crowdG, aan, t) {
  crowdG.setAttribute('transform', aan ? 'translate(0 ' + (-Math.abs(Math.sin(t / 110)) * 3).toFixed(1) + ')' : '');
}

/* =========================================================
   1. VOETBALLER – kniesliding
   ========================================================= */
(function () {
  const cam = document.getElementById('cam1'); const T = maakTekenaar(cam); const { el, O, R, C, E, Pt } = T;
  const SK = '#f2c9a0';
  const st = stadion(T, 3);
  T.el('path', { d: 'M300,214 A28 14 0 0 0 328,200', fill: 'none', stroke: '#ffffff', 'stroke-width': 2.5, opacity: 0.85 });
  const vlag = hoekvlag(T, 330);
  const partsG = el('g', {});
  const shadow = E(cam, 0, 216, 28, 5, '#000000', { opacity: 0.2 });
  const fig = el('g', {});
  const runLegs = el('g', {}, fig);
  function leg(x) { const g = el('g', {}, runLegs); R(g, x - 4, -14, 8, 13, 3, SK, O); R(g, x - 4.5, -9, 9, 8, 2, '#ffffff', O); E(g, x, -1, 7, 3.5, '#1f2937', O); return g; }
  const legL = leg(-6), legR = leg(6);
  const kneel = el('g', { visibility: 'hidden' }, fig);
  R(kneel, -30, -9, 24, 8, 3, '#ffffff', O); E(kneel, -31, -5, 4, 4.5, '#1f2937', O);
  R(kneel, -26, -6, 22, 7, 3, '#ffffff', O); E(kneel, -27, -2.5, 4, 4, '#1f2937', O);
  R(kneel, -9, -19, 8, 14, 3, SK, O); R(kneel, 1, -19, 8, 14, 3, SK, O);
  const upper = el('g', {}, fig);
  R(upper, -12, -22, 24, 10, 4, '#1f2937', O);
  const armL = el('g', {}, upper); R(armL, -19.5, -40, 7, 17, 3.5, SK, O);
  const armR = el('g', {}, upper); R(armR, 12.5, -40, 7, 17, 3.5, SK, O);
  R(upper, -13, -42, 26, 22, 8, '#ffffff', O); R(upper, -6, -41, 4, 20, 0, '#7cc4ec'); R(upper, 2, -41, 4, 20, 0, '#7cc4ec'); R(upper, -13, -42, 26, 22, 8, 'none', O);
  const head = el('g', {}, upper); const hy = -61, hr = 23;
  C(head, 0, hy, hr, SK, O);
  Pt(head, 'M' + (-hr) + ',' + (hy - 1) + ' Q' + (-hr + 1) + ',' + (hy - hr - 3) + ' 0,' + (hy - hr - 2) + ' Q' + (hr - 1) + ',' + (hy - hr - 3) + ' ' + hr + ',' + (hy - 1) + ' Q' + (hr / 2) + ',' + (hy - hr * 0.58) + ' 0,' + (hy - hr * 0.56) + ' Q' + (-hr / 2) + ',' + (hy - hr * 0.58) + ' ' + (-hr) + ',' + (hy - 1) + ' Z', '#4a2f1d', O);
  E(head, -8, hy + 1, 3.2, 4.2, '#1f1f1f'); E(head, 8, hy + 1, 3.2, 4.2, '#1f1f1f'); C(head, -7, hy - 0.5, 1.2, '#ffffff'); C(head, 9, hy - 0.5, 1.2, '#ffffff');
  C(head, -14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 }); C(head, 14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 });
  const smile = Pt(head, 'M-5,' + (hy + 10) + ' Q0,' + (hy + 14) + ' 5,' + (hy + 10), 'none', { stroke: '#1f1f1f', 'stroke-width': 1.8, 'stroke-linecap': 'round' });
  const shout = E(head, 0, hy + 12, 4.5, 5, '#7a1f1f', { stroke: '#1f1f1f', 'stroke-width': 1.5, visibility: 'hidden' });
  let parts = [], start = 0, running = false;
  function spawn(x) { for (let i = 0; i < 2; i++) { const c = el('ellipse', { rx: 2, ry: 1.2, fill: st.rnd() < 0.5 ? '#5fd38d' : '#2f7d3b' }, partsG); parts.push({ x: x - 20 + st.rnd() * 8, y: 212, vx: -(1 + st.rnd() * 2), vy: -(1.5 + st.rnd() * 2.5), life: 1, el: c }); } }
  function frame(now) {
    const t = now - start;
    camera(cam, t, 270, 190, 3000); vlag(t);
    let x, bob = 0, lean = 0, aL = 0, aR = 0, dy = 0, kneeling = false, shouting = false;
    if (t < 750) { const p = t / 750; x = lerp(-10, 150, p); const c = Math.sin(t / 75); bob = -Math.abs(c) * 4;
      legL.setAttribute('transform', 'rotate(' + (28 * c) + ' -6 -14)'); legR.setAttribute('transform', 'rotate(' + (-28 * c) + ' 6 -14)'); aL = 30 * c; aR = 30 * c; lean = 6; }
    else if (t < 1550) { const p = (t - 750) / 800; x = 150 + 118 * ease(p); kneeling = true; dy = 5; lean = -18 * ease(p * 2.2); aL = lerp(30, 100, ease(p * 3)); aR = -aL; shouting = p > 0.3; if (p < 0.85) spawn(x); }
    else { const p = t - 1550; x = 268; kneeling = true; dy = 5; const up = ease(p / 280); lean = lerp(-18, -6, up); aL = lerp(100, 165, up); aR = -aL; shouting = true; bob = p < 900 ? -Math.abs(Math.sin(p / 80)) * 2.5 : 0; }
    runLegs.setAttribute('visibility', kneeling ? 'hidden' : 'visible'); kneel.setAttribute('visibility', kneeling ? 'visible' : 'hidden');
    smile.setAttribute('visibility', shouting ? 'hidden' : 'visible'); shout.setAttribute('visibility', shouting ? 'visible' : 'hidden');
    armL.setAttribute('transform', 'rotate(' + aL + ' -16 -38)'); armR.setAttribute('transform', 'rotate(' + aR + ' 16 -38)');
    upper.setAttribute('transform', 'translate(0 ' + dy + ') rotate(' + lean + ' 0 -20)');
    head.setAttribute('transform', t > 1550 ? 'rotate(-6 0 -40)' : '');
    fig.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (214 + bob).toFixed(1) + ') scale(1.5)');
    shadow.setAttribute('cx', x);
    publiekSpringt(st.crowdG, t > 1500 && t < 3000, t);
    parts = parts.filter(q => { q.x += q.vx; q.y += q.vy; q.vy += 0.18; q.life -= 0.03; if (q.life <= 0) { q.el.remove(); return false; } q.el.setAttribute('cx', q.x.toFixed(1)); q.el.setAttribute('cy', q.y.toFixed(1)); q.el.setAttribute('opacity', q.life.toFixed(2)); return true; });
    if (t < 3500) requestAnimationFrame(frame); else running = false;
  }
  CELEB.voet = { naam: 'Voetballer', scene: 'scene-voet', speel: () => { parts.forEach(q => q.el.remove()); parts = []; st.reseed(3); start = performance.now(); if (!running) { running = true; requestAnimationFrame(frame); } } };
})();

/* =========================================================
   2. MMA-VECHTER – kooi verschijnt, salto eraf
   ========================================================= */
(function () {
  const cam = document.getElementById('cam2'); const T = maakTekenaar(cam); const { el, O, R, C, E, Pt, L } = T;
  const SK = '#f2c9a0';
  const st = stadion(T, 5);
  const vlag = hoekvlag(T, 350);
  const clipG = el('g', { 'clip-path': 'url(#grond2)' }); const cage = el('g', {}, clipG);
  R(cage, 196, 140, 88, 74, 0, '#1b2a40', { opacity: 0.35 }); R(cage, 196, 140, 88, 74, 0, 'url(#gaas)');
  [196, 236, 278].forEach(x => { R(cage, x, 136, 6, 78, 1, '#1f1f1f', O); R(cage, x - 1, 134, 8, 10, 2, '#1e66d0', O); });
  R(cage, 194, 136, 92, 6, 3, '#2b2b2b', O); R(cage, 194, 176, 92, 4, 2, '#2b2b2b');
  const partsG = el('g', {});
  const shadow = E(cam, 0, 216, 26, 5, '#000000', { opacity: 0.2 });
  const fig = el('g', {});
  const legs = el('g', {}, fig);
  function leg(x) { const g = el('g', {}, legs); R(g, x - 4, -14, 8, 13, 3, SK, O); E(g, x, -1, 6.5, 3.2, '#e3b48a', O); return g; }
  const legL = leg(-6), legR = leg(6);
  const upper = el('g', {}, fig);
  R(upper, -13, -24, 26, 13, 4, '#1f9d63', O);
  function arm(x) { const g = el('g', {}, upper); R(g, x - 3.5, -40, 7, 16, 3.5, SK, O); C(g, x, -23, 5.5, '#1f1f1f', O); return g; }
  const armL = arm(-17), armR = arm(17);
  R(upper, -14, -42, 28, 22, 8, SK, O);
  const TT = '#2a4b6e'; L(upper, 'M-8,-37 Q0,-32 8,-37', TT, 1.5); L(upper, 'M-6,-31 Q0,-27 6,-31 M0,-35 L0,-25 M-4,-27 L0,-23 L4,-27', TT, 1.4);
  L(upper, 'M-17,-38 q3,3 0,6 q-3,3 0,6', TT, 1.4); L(upper, 'M15,-38 l3,3 l-3,3 l3,3', TT, 1.4);
  const head = el('g', {}, upper); const hy = -61, hr = 23;
  C(head, 0, hy, hr, SK, O); R(head, -4.6, hy - hr - 10, 9.2, 22, 4.6, '#1a1a1a', O);
  E(head, -8, hy + 1, 3.2, 4.2, '#1f1f1f'); E(head, 8, hy + 1, 3.2, 4.2, '#1f1f1f'); C(head, -7, hy - 0.5, 1.2, '#ffffff'); C(head, 9, hy - 0.5, 1.2, '#ffffff');
  C(head, -14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 }); C(head, 14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 });
  const smile = L(head, 'M-5,' + (hy + 10) + ' Q0,' + (hy + 14) + ' 5,' + (hy + 10), '#1f1f1f', 1.8);
  const roar = E(head, 0, hy + 12, 5, 6, '#7a1f1f', { stroke: '#1f1f1f', 'stroke-width': 1.5, visibility: 'hidden' });
  function hop(p, y0, y1, h) { return lerp(y0, y1, p) - 4 * h * p * (1 - p); }
  let parts = [], start = 0, running = false, landed = false;
  function dust(x, y) { for (let i = 0; i < 10; i++) { const c = el('circle', { r: 3, fill: '#c9c2b0' }, partsG); parts.push({ x: x + (st.rnd() - 0.5) * 20, y: y, vx: (st.rnd() - 0.5) * 3, vy: -st.rnd() * 1.5, life: 1, el: c }); } }
  function frame(now) {
    const t = now - start;
    camera(cam, t, 260, 180, 3700); vlag(t);
    let cy = 90; if (t > 150 && t < 3200) cy = lerp(90, 0, ease((t - 150) / 650)) + (t > 650 && t < 900 ? Math.sin((t - 650) / 40) * 2 * (1 - (t - 650) / 250) : 0); if (t >= 3200) cy = lerp(0, 90, ease((t - 3200) / 400));
    cage.setAttribute('transform', 'translate(0 ' + cy.toFixed(1) + ')');
    let x, y = 214, rot = 0, aL = 0, aR = 0, sx = 1, sy = 1, lg = 0, roaring = false;
    if (t < 1050) { const p = t / 1050; x = lerp(-20, 180, p); const c = Math.sin(t / 75); y = 214 - Math.abs(c) * 4; lg = c; aL = 30 * c; aR = 30 * c; }
    else if (t < 1450) { const p = (t - 1050) / 400; x = lerp(180, 240, ease(p)); y = hop(p, 214, 136, 30); aL = lerp(30, 150, p); aR = -aL; }
    else if (t < 1700) { x = 240; y = 136; const p = (t - 1450) / 250; sy = 1 - 0.15 * Math.sin(p * Math.PI); sx = 1 + 0.1 * Math.sin(p * Math.PI); aL = lerp(150, 60, p); aR = -aL; }
    else if (t < 2450) { const p = (t - 1700) / 750; x = lerp(240, 315, p); y = hop(p, 136, 214, 60); rot = -360 * ease(p * 1.05); aL = lerp(60, 20, Math.sin(p * Math.PI)); aR = -aL; }
    else { x = 315; y = 214; const p = t - 2450; if (!landed) { landed = true; dust(315, 212); }
      if (p < 200) { sy = 1 - 0.18 * Math.sin(p / 200 * Math.PI); sx = 1 + 0.12 * Math.sin(p / 200 * Math.PI); }
      const up = ease((p - 150) / 250); aL = lerp(20, 125, up); aR = -aL; roaring = p > 150;
      if (p > 400 && p < 1300) { const f = Math.sin((p - 400) / 90); aL += f * 8; aR -= f * 8; } }
    legL.setAttribute('transform', 'rotate(' + (28 * lg) + ' -6 -14)'); legR.setAttribute('transform', 'rotate(' + (-28 * lg) + ' 6 -14)');
    armL.setAttribute('transform', 'rotate(' + aL + ' -17 -38)'); armR.setAttribute('transform', 'rotate(' + aR + ' 17 -38)');
    smile.setAttribute('visibility', roaring ? 'hidden' : 'visible'); roar.setAttribute('visibility', roaring ? 'visible' : 'hidden');
    fig.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (1.4 * sx).toFixed(3) + ' ' + (1.4 * sy).toFixed(3) + ') rotate(' + rot.toFixed(1) + ' 0 -45)');
    shadow.setAttribute('cx', x); shadow.setAttribute('cy', y >= 214 ? 216 : (y > 137 ? 216 : 138)); shadow.setAttribute('opacity', (y >= 213 || Math.abs(y - 136) < 1) ? 0.2 : 0.08);
    publiekSpringt(st.crowdG, t > 2450 && t < 3700, t);
    parts = parts.filter(q => { q.x += q.vx; q.y += q.vy; q.life -= 0.025; if (q.life <= 0) { q.el.remove(); return false; } q.el.setAttribute('cx', q.x.toFixed(1)); q.el.setAttribute('cy', q.y.toFixed(1)); q.el.setAttribute('r', (3 + (1 - q.life) * 5).toFixed(1)); q.el.setAttribute('opacity', (q.life * 0.6).toFixed(2)); return true; });
    if (t < 4200) requestAnimationFrame(frame); else running = false;
  }
  CELEB.mma = { naam: 'MMA-vechter', scene: 'scene-mma', speel: () => { parts.forEach(q => q.el.remove()); parts = []; st.reseed(5); landed = false; start = performance.now(); if (!running) { running = true; requestAnimationFrame(frame); } } };
})();

/* =========================================================
   3. STUDENT – adtje
   ========================================================= */
(function () {
  const cam = document.getElementById('cam4'); const T = maakTekenaar(cam); const { el, O, R, C, E, Pt, L } = T;
  const SK = '#f2c9a0', JEANS = '#3b5b8c', LEER = '#5b3a1e';
  const st = stadion(T, 9);
  const vlag = hoekvlag(T, 310);
  const shadow = E(cam, 0, 216, 26, 5, '#000000', { opacity: 0.2 });
  const fig = el('g', {});
  function leg(x) { const g = el('g', {}, fig); R(g, x - 4.5, -15, 9, 14, 3, JEANS, O); E(g, x + 1, -1.5, 7.5, 3.5, LEER, O); E(g, x + 2, -3, 2.5, 1, '#ffffff', { opacity: 0.35 }); return g; }
  const legL = leg(-6), legR = leg(6);
  const upper = el('g', {}, fig);
  R(upper, -13, -24, 26, 11, 4, JEANS, O); R(upper, -13, -24, 26, 3.5, 1.5, LEER, O); R(upper, -2.5, -24.5, 5, 4.5, 1, '#c9a35a', O);
  const armL = el('g', {}, upper); R(armL, -20.5, -41, 7, 17, 3.5, '#ffffff', O); C(armL, -17, -23, 3.6, SK, O);
  R(upper, -14, -43, 28, 21, 8, '#ffffff', O); L(upper, 'M0,-42 L0,-24', '#d5dbe2', 1);
  Pt(upper, 'M-7,-43 L0,-37 L-3,-43 Z', '#ffffff', O); Pt(upper, 'M7,-43 L0,-37 L3,-43 Z', '#ffffff', O);
  Pt(upper, 'M-2.6,-40 L2.6,-40 L1.6,-37 L-1.6,-37 Z', '#1e3a8a', O); Pt(upper, 'M-1.6,-37 L1.6,-37 L3,-27 L0,-24 L-3,-27 Z', '#1e3a8a', O);
  const head = el('g', {}, upper); const hy = -62, hr = 23;
  C(head, 0, hy, hr, SK, O);
  Pt(head, 'M' + (-hr) + ',' + (hy - 1) + ' Q' + (-hr - 2) + ',' + (hy - hr - 5) + ' -6,' + (hy - hr - 3) + ' L-3,' + (hy - hr - 7) + ' L2,' + (hy - hr - 3) + ' L7,' + (hy - hr - 6) + ' Q' + (hr + 1) + ',' + (hy - hr - 3) + ' ' + hr + ',' + (hy - 1) + ' Q' + (hr / 2) + ',' + (hy - hr * 0.58) + ' 0,' + (hy - hr * 0.56) + ' Q' + (-hr / 2) + ',' + (hy - hr * 0.58) + ' ' + (-hr) + ',' + (hy - 1) + ' Z', '#6b4423', O);
  const eyesOpen = el('g', {}, head); E(eyesOpen, -8, hy + 1, 3.2, 4.2, '#1f1f1f'); E(eyesOpen, 8, hy + 1, 3.2, 4.2, '#1f1f1f'); C(eyesOpen, -7, hy - 0.5, 1.2, '#ffffff'); C(eyesOpen, 9, hy - 0.5, 1.2, '#ffffff');
  const eyesShut = el('g', { visibility: 'hidden' }, head); L(eyesShut, 'M-11,' + (hy + 1) + ' Q-8,' + (hy + 3) + ' -5,' + (hy + 1), '#1f1f1f', 1.8); L(eyesShut, 'M5,' + (hy + 1) + ' Q8,' + (hy + 3) + ' 11,' + (hy + 1), '#1f1f1f', 1.8);
  C(head, -14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 }); C(head, 14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 });
  const smile = L(head, 'M-5,' + (hy + 10) + ' Q0,' + (hy + 14) + ' 5,' + (hy + 10), '#1f1f1f', 1.8);
  const grin = Pt(head, 'M-7,' + (hy + 9) + ' Q0,' + (hy + 19) + ' 7,' + (hy + 9) + ' Z', '#7a1f1f', { stroke: '#1f1f1f', 'stroke-width': 1.5, visibility: 'hidden' });
  const stache = E(head, 0, hy + 8, 7.5, 2.6, '#ffffff', { stroke: '#1f1f1f', 'stroke-width': 1, visibility: 'hidden' });
  const armR = el('g', {}, upper); R(armR, 13.5, -41, 7, 17, 3.5, '#ffffff', O);
  const handR = C(upper, 0, 0, 3.8, SK, O);
  const glass = el('g', { visibility: 'hidden' }, upper);   // glas staat vóór het gezicht
  const inner = el('g', { 'clip-path': 'url(#glasbinnen)' }, glass);
  R(inner, -7.5, 0, 15, 22, 2, '#fff8e1', { opacity: 0.9 });
  const beer = R(inner, -7.5, 0, 15, 22, 0, '#f5b512');
  const foam = R(inner, -7.5, 0, 15, 3.5, 0, '#ffffff');
  const bubbles = [0, 1, 2].map(() => C(inner, 0, 0, 1.1, '#fff3c4'));
  R(glass, -7.5, 0, 15, 22, 2, 'none', { stroke: '#1f1f1f', 'stroke-width': 1.8 });
  L(glass, 'M7.5,5 Q13,8 7.5,15', '#1f1f1f', 1.8);
  E(glass, -3.5, 11, 1.2, 6, '#ffffff', { opacity: 0.5 });
  let start = 0, running = false;
  function frame(now) {
    const t = now - start;
    camera(cam, t, 240, 175, 3950); vlag(t);
    let x = 230, y = 214, lg = 0, aL = 0, aR = 0, tilt = 0, lvl = 1, showG = false, gs = 1, happy = false, mo = false, shut = false;
    let rim = [19, -34], ang = 0;
    if (t < 1000) { const p = t / 1000; x = lerp(-20, 230, ease(p * 1.1)); const c = Math.sin(t / 90); y = 214 - Math.abs(c) * 3 * (1 - p); lg = c * (1 - p * 0.8); aL = 20 * c; aR = 20 * c; }
    else if (t < 1350) { const p = (t - 1000) / 350; showG = true; gs = ease(p * 1.5); }
    else if (t < 1800) { const p = ease((t - 1350) / 450); showG = true; rim = [lerp(19, -1, p), lerp(-34, -50, p)]; ang = lerp(0, -128, p); aR = lerp(0, 158, p); tilt = lerp(0, -14, p); }
    else if (t < 2900) { const p = (t - 1800) / 1100; showG = true; rim = [-1, -50]; ang = -128 - 12 * ease(p); aR = 158; tilt = -14 - 6 * ease(p); lvl = 1 - p; shut = true;
      const gulp = Math.max(0, Math.sin(p * Math.PI * 7)); y = 214 - gulp * 1.5; aL = lerp(0, -25, ease(p * 3)); }
    else { const p = t - 2900; showG = true; lvl = 0; const up = ease(p / 320); rim = [lerp(-1, 28, up), lerp(-50, -49, up)]; ang = lerp(-140, -180, up); aR = lerp(158, -150, up); tilt = lerp(-20, 0, up); happy = true; mo = true; aL = lerp(-25, 120, ease((p - 150) / 300));
      if (p > 450 && p < 1350) { aL += Math.sin((p - 450) / 80) * 12; y = 214 - Math.abs(Math.sin((p - 450) / 110)) * 5; } }
    legL.setAttribute('transform', 'rotate(' + (25 * lg) + ' -6 -15)'); legR.setAttribute('transform', 'rotate(' + (-25 * lg) + ' 6 -15)');
    armL.setAttribute('transform', 'rotate(' + aL + ' -17 -39)'); armR.setAttribute('transform', 'rotate(' + aR + ' 17 -39)');
    const rad = aR * Math.PI / 180; handR.setAttribute('cx', (17 - 16 * Math.sin(rad)).toFixed(1)); handR.setAttribute('cy', (-39 + 16 * Math.cos(rad)).toFixed(1));
    head.setAttribute('transform', 'rotate(' + tilt + ' 0 -43)');
    glass.setAttribute('visibility', showG ? 'visible' : 'hidden');
    glass.setAttribute('transform', 'translate(' + rim[0].toFixed(1) + ' ' + rim[1].toFixed(1) + ') rotate(' + ang.toFixed(1) + ') scale(' + gs.toFixed(2) + ')');
    const upright = Math.cos(ang * Math.PI / 180) > 0; const h = 22 * lvl;
    if (upright) { beer.setAttribute('y', (22 - h).toFixed(2)); foam.setAttribute('y', (22 - h - 1.5).toFixed(2)); } else { beer.setAttribute('y', '0'); foam.setAttribute('y', (h - 2).toFixed(2)); }
    beer.setAttribute('height', h.toFixed(2)); foam.setAttribute('visibility', lvl > 0.04 ? 'visible' : 'hidden');
    bubbles.forEach((b, i) => { const ph = ((t / 400) + i / 3) % 1; const by = upright ? 22 - ph * h : h - ph * h * 0.9; b.setAttribute('cx', (-4 + i * 4).toFixed(1)); b.setAttribute('cy', by.toFixed(1)); b.setAttribute('visibility', lvl > 0.1 && t > 1350 ? 'visible' : 'hidden'); });
    eyesOpen.setAttribute('visibility', shut ? 'hidden' : 'visible'); eyesShut.setAttribute('visibility', shut ? 'visible' : 'hidden');
    smile.setAttribute('visibility', happy || shut ? 'hidden' : 'visible'); grin.setAttribute('visibility', happy ? 'visible' : 'hidden'); stache.setAttribute('visibility', mo ? 'visible' : 'hidden');
    fig.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(1.5)');
    shadow.setAttribute('cx', x);
    publiekSpringt(st.crowdG, t > 2900 && t < 3950, t);
    if (t < 4450) requestAnimationFrame(frame); else running = false;
  }
  CELEB.student = { naam: 'Student', scene: 'scene-student', speel: () => { start = performance.now(); if (!running) { running = true; requestAnimationFrame(frame); } } };
})();

/* =========================================================
   4. GOLFER (putt) en DARTER (bull + slok bier)
   ========================================================= */
(function () {
  const cam = document.getElementById('cam6'); const T = maakTekenaar(cam); const { el, O, R, C, E, Pt, L } = T;
  const SK1 = '#f2c9a0', SK3 = '#5a3a28', HR = 23;
  const st = stadion(T, 4);
  const golfG = el('g', {});
  E(golfG, 262, 214, 105, 9, '#74d17a', { stroke: '#4caf50', 'stroke-width': 1 });
  E(golfG, 302, 214, 6, 2.4, '#1f1f1f');
  el('line', { x1: 302, y1: 213, x2: 302, y2: 150, stroke: '#ffffff', 'stroke-width': 2 }, golfG);
  const gflag = el('path', { fill: '#f5c518', stroke: '#1f1f1f', 'stroke-width': 1.3 }, golfG);
  const ball = C(golfG, 0, 0, 3.2, '#ffffff', { stroke: '#1f1f1f', 'stroke-width': 1 });
  const dartG = el('g', {});
  el('line', { x1: 348, y1: 178, x2: 348, y2: 214, stroke: '#2b2b2b', 'stroke-width': 4 }, dartG); E(dartG, 348, 214, 14, 3, '#2b2b2b');
  const board = el('g', {}, dartG);
  [[18, '#1f1f1f'], [16, '#e8412f'], [14.5, '#f4e3c3'], [11, '#1f1f1f'], [9.5, '#2fbf5a'], [8, '#f4e3c3'], [4.5, '#2fbf5a'], [2.2, '#e8412f']].forEach(r => C(board, 348, 160, r[0], r[1], r[0] === 18 ? O : {}));
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 10; el('line', { x1: 348 + Math.cos(a) * 14.5, y1: 160 + Math.sin(a) * 14.5, x2: 348 - Math.cos(a) * 14.5, y2: 160 - Math.sin(a) * 14.5, stroke: '#1f1f1f', 'stroke-width': 0.5, opacity: 0.6 }, board); }
  const table = el('g', {}, dartG);
  el('line', { x1: 265, y1: 176, x2: 265, y2: 214, stroke: '#5b3a1e', 'stroke-width': 4 }, table); E(table, 265, 214, 12, 3, '#5b3a1e'); E(table, 265, 175, 18, 4.5, '#8b5a2b', O);
  const tbeer = el('g', {}, table); R(tbeer, 262, 158, 11, 16, 2, '#f5b512', { stroke: '#1f1f1f', 'stroke-width': 1.6 }); R(tbeer, 262, 157, 11, 4, 2, '#ffffff', { stroke: '#1f1f1f', 'stroke-width': 1 }); L(tbeer, 'M273,162 Q277,165 273,170', '#1f1f1f', 1.6);
  const freeDart = el('g', { visibility: 'hidden' });
  L(freeDart, 'M-9,0 L5,0', '#9aa5b1', 2.2); Pt(freeDart, 'M-13,-3 L-8,0 L-13,3 Z', '#e8412f', { stroke: '#1f1f1f', 'stroke-width': 0.8 }); L(freeDart, 'M5,0 L9,0', '#4b5563', 1.2);
  const freePutter = el('g', { visibility: 'hidden' });
  L(freePutter, 'M0,-16 L0,14', '#9aa5b1', 3.3); R(freePutter, -2, 12, 10, 5, 1.5, '#4b5563', O); R(freePutter, -2.2, -18, 4.4, 8, 2, '#1f1f1f');
  const shadow = E(cam, 0, 216, 26, 5, '#000000', { opacity: 0.2 });
  const figG = el('g', {});
  function build(o) {
    while (figG.firstChild) figG.removeChild(figG.firstChild);
    const tw = o.tw || 26, sx = tw / 2 + 3;
    const legs = [-6, 6].map(x => { const g = el('g', {}, figG); R(g, x - 4, -14, 8, 13, 3, o.legs || o.skin, O); E(g, x, -1, 7, 3.5, o.shoe || '#1f2937', O); return g; });
    const kneel = el('g', { visibility: 'hidden' }, figG);
    R(kneel, -30, -9, 24, 8, 3, o.legs || o.skin, O); E(kneel, -31, -5, 4, 4.5, o.shoe || '#1f2937', O); R(kneel, -26, -6, 22, 7, 3, o.legs || o.skin, O); E(kneel, -27, -2.5, 4, 4, o.shoe || '#1f2937', O);
    R(kneel, -9, -19, 8, 14, 3, o.legs || o.skin, O); R(kneel, 1, -19, 8, 14, 3, o.legs || o.skin, O);
    const up = el('g', {}, figG);
    R(up, -tw / 2 + 1, -22, tw - 2, 10, 4, o.shorts, O);
    function arm(side) { const g = el('g', {}, up); const x = side * sx; R(g, x - 3.5, -41, 7, 17, 3.5, o.arm || o.skin, O); C(g, x, -23, 4, o.skin, O); return g; }
    const aL = arm(-1);
    if (o.belly) E(up, 0, -31, tw / 2 + 3, 14, o.shirt, O); else R(up, -tw / 2, -42, tw, 22, 8, o.shirt, O);
    if (o.romp) o.romp(up, tw);
    const aR = arm(1);
    const head = el('g', {}, up); const hy = -61;
    C(head, 0, hy, HR, o.skin, O);
    if (o.hair === 'bald') E(head, -8, hy - HR * 0.68, 7, 3.5, '#ffffff', { opacity: 0.7 });
    else Pt(head, 'M' + (-HR) + ',' + (hy - 1) + ' Q' + (-HR + 1) + ',' + (hy - HR - 3) + ' 0,' + (hy - HR - 2) + ' Q' + (HR - 1) + ',' + (hy - HR - 3) + ' ' + HR + ',' + (hy - 1) + ' Q' + (HR / 2) + ',' + (hy - HR * 0.58) + ' 0,' + (hy - HR * 0.56) + ' Q' + (-HR / 2) + ',' + (hy - HR * 0.58) + ' ' + (-HR) + ',' + (hy - 1) + ' Z', o.hair, O);
    const eo = el('g', {}, head); E(eo, -8, hy + 1, 3.2, 4.2, '#1f1f1f'); E(eo, 8, hy + 1, 3.2, 4.2, '#1f1f1f'); C(eo, -7, hy - 0.5, 1.2, '#ffffff'); C(eo, 9, hy - 0.5, 1.2, '#ffffff');
    const es = el('g', { visibility: 'hidden' }, head); L(es, 'M-11,' + (hy + 1) + ' Q-8,' + (hy + 3) + ' -5,' + (hy + 1), '#1f1f1f', 1.8); L(es, 'M5,' + (hy + 1) + ' Q8,' + (hy + 3) + ' 11,' + (hy + 1), '#1f1f1f', 1.8);
    C(head, -14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 }); C(head, 14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 });
    const smile = L(head, 'M-5,' + (hy + 10) + ' Q0,' + (hy + 14) + ' 5,' + (hy + 10), '#1f1f1f', 1.8);
    const shout = E(head, 0, hy + 12, 4.5, 5.5, '#7a1f1f', { stroke: '#1f1f1f', 'stroke-width': 1.5, visibility: 'hidden' });
    const front = el('g', {}, up);
    let prop = null; if (o.propR) prop = o.propR(aR, sx);
    let glass = null;
    if (o.glass) { glass = el('g', { visibility: 'hidden' }, front); R(glass, -5.5, 0, 11, 16, 2, '#fff8e1', { stroke: '#1f1f1f', 'stroke-width': 1.6 }); glass.beer = R(glass, -4.5, 1, 9, 14, 1, '#f5b512'); glass.foam = R(glass, -4.5, 0, 9, 3.5, 1, '#ffffff'); L(glass, 'M5.5,4 Q10,7 5.5,12', '#1f1f1f', 1.6); }
    return { legs: legs, kneel: kneel, up: up, aL: aL, aR: aR, head: head, eo: eo, es: es, smile: smile, shout: shout, sx: sx, prop: prop, glass: glass };
  }
  function walkTo(t, t0, t1, x0, x1) { const p = cl((t - t0) / (t1 - t0)); const c = Math.sin(t / 90) * (p < 1 ? 1 : 0); return { x: lerp(x0, x1, p), y: -Math.abs(c) * 3, lg: c, aL: 20 * c, aR: 20 * c }; }
  function handPos(sx, a) { const r = a * Math.PI / 180; return [sx - 16 * Math.sin(r), -39 + 16 * Math.cos(r)]; }
  const CH = {
    golf: { scene: 'golf', o: { skin: SK3, shirt: '#d62828', arm: '#d62828', legs: '#2b2b2b', shorts: '#2b2b2b', shoe: '#ffffff', hair: '#1a1a1a',
        romp: u => R(u, -5, -43, 10, 5, 1.5, '#b51d1d', O),
        propR: (g, x) => { const p = el('g', {}, g); L(p, 'M' + x + ',-24 L' + (x + 3) + ',-2', '#9aa5b1', 2.2); R(p, x, -3, 9, 4, 1.5, '#4b5563', O); return p; } },
      anim: (t, S) => {
        const P = t < 1000 ? walkTo(t, 0, 1000, -30, 200) : { x: 200 };
        P.propVis = t < 2400;
        if (t >= 1000 && t < 1500) { const p = t - 1000; P.aR = p < 300 ? lerp(0, 22, ease(p / 300)) : lerp(22, -14, ease((p - 300) / 120)); P.tilt = 6; }
        let bx = 232; if (t >= 1380) { const q = cl((t - 1380) / 850); bx = lerp(232, 302, ease(q)); }
        S.ball.x = bx; S.ball.vis = t < 2240;
        if (t >= 1500 && t < 2250) { P.aR = -14; P.tilt = 4; }
        if (t >= 2250 && t < 2420) { P.aR = lerp(-14, -175, ease((t - 2250) / 170)); P.shout = true; }
        if (t >= 2420) { P.kneel = true; const up = ease((t - 2420) / 250); P.aR = lerp(-175, -160, up); P.aL = lerp(0, 160, up); P.lean = lerp(0, -10, up); P.tilt = -8; P.shout = true;
          if (t > 2700 && t < 3500) { const f = Math.sin((t - 2700) / 80) * 10; P.aL += f; P.aR -= f; } }
        if (t >= 2400) { const q = cl((t - 2400) / 1000); S.putter = { vis: true, x: lerp(229, 150, q), y: lerp(140, 212, q) - 260 * q * (1 - q) * 1.6, rot: 720 * q, land: q >= 1 }; } else S.putter = { vis: false };
        P.crowd = t > 2240; return P; } },
    darts: { scene: 'darts', o: { skin: SK1, shirt: '#2fbf5a', arm: '#2fbf5a', shorts: '#2b2b2b', legs: '#2b2b2b', belly: true, tw: 34, hair: 'bald', glass: true,
        propR: (g, x) => { const p = el('g', {}, g); L(p, 'M' + (x - 2) + ',-23 L' + (x + 10) + ',-23', '#9aa5b1', 2); Pt(p, 'M' + (x - 6) + ',-25.5 L' + (x - 2) + ',-23 L' + (x - 6) + ',-20.5 Z', '#e8412f'); return p; } },
      anim: (t, S) => {
        let P = t < 900 ? walkTo(t, 0, 900, -30, 185) : { x: 185 };
        P.propVis = t < 1330; S.dart = { vis: false };
        if (t >= 1000 && t < 1330) { const p = t - 1000; P.aR = p < 230 ? lerp(0, -92, ease(p / 230)) : lerp(-92, -60, ease((p - 230) / 100)); P.tilt = -3; }
        if (t >= 1330) { const q = cl((t - 1330) / 280); const h = handPos(19, -60); const sx0 = 185 + h[0] * 1.5, sy0 = 214 + h[1] * 1.5; S.dart = { vis: true, x: lerp(sx0, 345, q), y: lerp(sy0, 160, q) - 30 * q * (1 - q), rot: lerp(-10, 8, q) }; }
        S.wobble = t > 1610 && t < 1900 ? Math.sin((t - 1610) / 30) * 2 * (1 - (t - 1610) / 290) : 0;
        if (t >= 1610 && t < 2000) { const up = ease((t - 1610) / 200); P.aR = lerp(-60, -150, up); P.aL = lerp(0, 20, up); P.shout = true; }
        if (t >= 2000 && t < 2500) { P = walkTo(t, 2000, 2500, 185, 236); P.aR = lerp(-150, 0, ease((t - 2000) / 250)); P.propVis = false; }
        S.tbeer = t < 2550;
        if (t >= 2500) { P.x = 236; let rim, ang, aR, lvl = 1, tilt = 0, shut = false; const hp = handPos(19, 30);
          if (t < 2550) { aR = lerp(0, 30, (t - 2500) / 50); rim = [hp[0], hp[1] - 12]; ang = 0; }
          else if (t < 2850) { const q = ease((t - 2550) / 300); aR = lerp(30, 158, q); rim = [lerp(hp[0], -1, q), lerp(hp[1] - 12, -51, q)]; ang = lerp(0, -100, q); tilt = lerp(0, -12, q); }
          else if (t < 3400) { const q = (t - 2850) / 550; aR = 158; rim = [-1, -51]; ang = -100 - 8 * q; tilt = -12 - 3 * q; lvl = 1 - 0.4 * q; shut = true; }
          else { const q = ease((t - 3400) / 300); aR = lerp(158, 30, q); rim = [lerp(-1, hp[0], q), lerp(-51, hp[1] - 12, q)]; ang = lerp(-108, 0, q); tilt = lerp(-15, 0, q); lvl = 0.6; }
          P.aR = aR; P.tilt = tilt; P.glass = { vis: true, rim: rim, ang: ang, lvl: lvl }; P.shut = shut; P.propVis = false; }
        P.crowd = t > 1610; return P; } }
  };
  let cur = 'golf', parts = null, start = 0, running = false; const S = { ball: {}, putter: {}, dart: {} };
  function frame(now) {
    const t = now - start; const ch = CH[cur];
    camera(cam, t, 255, 175, 3800);
    const w = Math.sin(t / 110); gflag.setAttribute('d', 'M302,151 Q310,' + (150 + w * 2) + ' 318,' + (154 + w * 1.5) + ' L302,162 Z');
    const P = Object.assign({ x: 200, y: 0, lg: 0, aL: 0, aR: 0, lean: 0, tilt: 0, shout: false, kneel: false, propVis: true, shut: false }, ch.anim(t, S));
    parts.legs.forEach((g, i) => { g.setAttribute('transform', 'rotate(' + ((i ? -26 : 26) * P.lg) + ' ' + (i ? 6 : -6) + ' -14)'); g.setAttribute('visibility', P.kneel ? 'hidden' : 'visible'); });
    parts.kneel.setAttribute('visibility', P.kneel ? 'visible' : 'hidden');
    parts.aL.setAttribute('transform', 'rotate(' + P.aL + ' ' + (-parts.sx) + ' -38)'); parts.aR.setAttribute('transform', 'rotate(' + P.aR + ' ' + parts.sx + ' -38)');
    parts.up.setAttribute('transform', 'translate(0 ' + (P.kneel ? 5 : 0) + ') rotate(' + P.lean + ' 0 -20)'); parts.head.setAttribute('transform', 'rotate(' + P.tilt + ' 0 -43)');
    parts.smile.setAttribute('visibility', P.shout || P.shut ? 'hidden' : 'visible'); parts.shout.setAttribute('visibility', P.shout ? 'visible' : 'hidden');
    parts.eo.setAttribute('visibility', P.shut ? 'hidden' : 'visible'); parts.es.setAttribute('visibility', P.shut ? 'visible' : 'hidden');
    if (parts.prop) parts.prop.setAttribute('visibility', P.propVis ? 'visible' : 'hidden');
    if (parts.glass) { const G = P.glass; parts.glass.setAttribute('visibility', G && G.vis ? 'visible' : 'hidden');
      if (G) { parts.glass.setAttribute('transform', 'translate(' + G.rim[0].toFixed(1) + ' ' + G.rim[1].toFixed(1) + ') rotate(' + G.ang.toFixed(1) + ')');
        const h = 14 * G.lvl; const upr = Math.cos(G.ang * Math.PI / 180) > 0;
        parts.glass.beer.setAttribute('y', upr ? (15 - h).toFixed(1) : '1'); parts.glass.beer.setAttribute('height', h.toFixed(1)); parts.glass.foam.setAttribute('y', upr ? (15 - h - 1.5).toFixed(1) : (h - 1).toFixed(1)); } }
    figG.setAttribute('transform', 'translate(' + P.x.toFixed(1) + ' ' + (214 + P.y).toFixed(1) + ') scale(1.5)'); shadow.setAttribute('cx', P.x);
    if (ch.scene === 'golf') { ball.setAttribute('cx', S.ball.x); ball.setAttribute('cy', 212); ball.setAttribute('visibility', S.ball.vis ? 'visible' : 'hidden');
      freePutter.setAttribute('visibility', S.putter.vis ? 'visible' : 'hidden'); if (S.putter.vis) freePutter.setAttribute('transform', 'translate(' + S.putter.x.toFixed(1) + ' ' + S.putter.y.toFixed(1) + ') rotate(' + (S.putter.land ? 90 : S.putter.rot).toFixed(0) + ') scale(1.5)'); }
    if (ch.scene === 'darts') { freeDart.setAttribute('visibility', S.dart.vis ? 'visible' : 'hidden'); if (S.dart.vis) freeDart.setAttribute('transform', 'translate(' + S.dart.x.toFixed(1) + ' ' + S.dart.y.toFixed(1) + ') rotate(' + S.dart.rot.toFixed(1) + ') scale(1.2)');
      board.setAttribute('transform', 'rotate(' + (S.wobble || 0).toFixed(2) + ' 348 175)'); tbeer.setAttribute('visibility', S.tbeer ? 'visible' : 'hidden'); }
    publiekSpringt(st.crowdG, P.crowd && t < 3800, t);
    if (t < 4250) requestAnimationFrame(frame); else running = false;
  }
  function play(k) {
    cur = k; parts = build(CH[k].o);
    golfG.setAttribute('visibility', CH[k].scene === 'golf' ? 'visible' : 'hidden'); dartG.setAttribute('visibility', CH[k].scene === 'darts' ? 'visible' : 'hidden');
    freeDart.setAttribute('visibility', 'hidden'); freePutter.setAttribute('visibility', 'hidden'); start = performance.now();
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  CELEB.golf = { naam: 'Golfer', scene: 'scene-golfdarts', speel: () => play('golf') };
  CELEB.darts = { naam: 'Darter', scene: 'scene-golfdarts', speel: () => play('darts') };
})();

/* =========================================================
   5. TENNISSER (racket kapot) en SPRINTER (nep-hamstring + billen schudden)
   ========================================================= */
(function () {
  const cam = document.getElementById('cam7'); const T = maakTekenaar(cam); const { el, O, R, C, E, Pt, L } = T;
  const SK2 = '#d9a679', SK3 = '#5a3a28', HR = 23;
  const st = stadion(T, 6);
  const vlag = hoekvlag(T, 318);
  const shadow = E(cam, 0, 216, 26, 5, '#000000', { opacity: 0.2 });
  const figG = el('g', {}); const partsG = el('g', {});
  function build(o) {
    while (figG.firstChild) figG.removeChild(figG.firstChild);
    const tw = o.tw || 26, sx = tw / 2 + 3, lh = o.lh || 13, dl = lh - 13;
    const legs = [-6, 6].map(x => { const g = el('g', {}, figG); R(g, x - 4, -lh - 1, 8, lh, 3, o.legs || o.skin, O); E(g, x, -1, 7, 3.5, o.shoe || '#1f2937', O); return g; });
    const wrap = el('g', { transform: 'translate(0 ' + (-dl) + ')' }, figG); const up = el('g', {}, wrap);
    const hips = el('g', {}, up); R(hips, -tw / 2 + 1, -22, tw - 2, o.shortsH || 10, 4, o.shorts, O);
    function arm(side) { const g = el('g', {}, up); const x = side * sx; R(g, x - 3.5, -41, 7, 17, 3.5, o.arm || o.skin, O); C(g, x, -23, 4, o.skin, O); return g; }
    const aL = arm(-1); R(up, -tw / 2, -42, tw, 22, 8, o.shirt, O);
    if (o.romp) o.romp(up, tw);
    const aR = arm(1);
    const head = el('g', {}, up); const hy = -61;
    if (o.hair === 'long') Pt(head, 'M' + (-HR - 2) + ',' + (hy + 13) + ' Q' + (-HR - 3) + ',' + (hy - HR - 4) + ' 0,' + (hy - HR - 3) + ' Q' + (HR + 3) + ',' + (hy - HR - 4) + ' ' + (HR + 2) + ',' + (hy + 13) + ' Z', '#3b2416', O);
    C(head, 0, hy, HR, o.skin, O); const hc = o.hair === 'long' ? '#3b2416' : o.hair;
    const faceG = el('g', {}, head);
    Pt(faceG, 'M' + (-HR) + ',' + (hy - 1) + ' Q' + (-HR + 1) + ',' + (hy - HR - 3) + ' 0,' + (hy - HR - 2) + ' Q' + (HR - 1) + ',' + (hy - HR - 3) + ' ' + HR + ',' + (hy - 1) + ' Q' + (HR / 2) + ',' + (hy - HR * 0.58) + ' 0,' + (hy - HR * 0.56) + ' Q' + (-HR / 2) + ',' + (hy - HR * 0.58) + ' ' + (-HR) + ',' + (hy - 1) + ' Z', hc, O);
    if (o.headband) R(faceG, -HR + 1, hy - HR * 0.66, HR * 2 - 2, 5, 2.5, o.headband, O);
    const eo = el('g', {}, faceG); E(eo, -8, hy + 1, 3.2, 4.2, '#1f1f1f'); E(eo, 8, hy + 1, 3.2, 4.2, '#1f1f1f'); C(eo, -7, hy - 0.5, 1.2, '#ffffff'); C(eo, 9, hy - 0.5, 1.2, '#ffffff');
    const es = el('g', { visibility: 'hidden' }, faceG); L(es, 'M-11,' + (hy - 1) + ' L-5,' + (hy + 2) + ' M11,' + (hy - 1) + ' L5,' + (hy + 2), '#1f1f1f', 1.8);
    const wink = el('g', { visibility: 'hidden' }, faceG); E(wink, -8, hy + 1, 3.2, 4.2, '#1f1f1f'); L(wink, 'M5,' + (hy + 1) + ' Q8,' + (hy + 3) + ' 11,' + (hy + 1), '#1f1f1f', 1.8);
    C(faceG, -14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 }); C(faceG, 14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 });
    const smile = L(faceG, 'M-5,' + (hy + 10) + ' Q0,' + (hy + 14) + ' 5,' + (hy + 10), '#1f1f1f', 1.8);
    const grin = Pt(faceG, 'M-7,' + (hy + 9) + ' Q0,' + (hy + 19) + ' 7,' + (hy + 9) + ' Z', '#7a1f1f', { stroke: '#1f1f1f', 'stroke-width': 1.5, visibility: 'hidden' });
    const shout = E(faceG, 0, hy + 12, 4.5, 5.5, '#7a1f1f', { stroke: '#1f1f1f', 'stroke-width': 1.5, visibility: 'hidden' });
    const backG = el('g', { visibility: 'hidden' }, head); Pt(backG, 'M' + (-HR) + ',' + (hy + 6) + ' A' + HR + ' ' + HR + ' 0 1 1 ' + HR + ',' + (hy + 6) + ' Q0,' + (hy + 12) + ' ' + (-HR) + ',' + (hy + 6) + ' Z', hc, O);
    let prop = null; if (o.propR) prop = o.propR(aR, sx);
    return { legs: legs, up: up, hips: hips, aL: aL, aR: aR, head: head, faceG: faceG, backG: backG, eo: eo, es: es, wink: wink, smile: smile, grin: grin, shout: shout, sx: sx, prop: prop };
  }
  function walkTo(t, t0, t1, x0, x1, fast) { const p = cl((t - t0) / (t1 - t0)); const c = Math.sin(t / (fast ? 55 : 90)) * (p < 1 ? 1 : 0); return { x: lerp(x0, x1, p), y: -Math.abs(c) * (fast ? 5 : 3), lg: c * (fast ? 1.3 : 1), aL: (fast ? 40 : 20) * c, aR: (fast ? 40 : 20) * c, lean: fast ? 10 : 0 }; }
  let parts = null, pieces = [], shake = 0, hit = [false, false, false];
  function burst(x, y, n, colsP, big) {
    for (let i = 0; i < n; i++) {
      const c = big ? el('path', { d: 'M-4,0 Q0,-4 4,0', fill: 'none', stroke: colsP[i % colsP.length], 'stroke-width': 2.2, 'stroke-linecap': 'round' }, partsG) : el('circle', { r: 2.5, fill: colsP[i % colsP.length] }, partsG);
      pieces.push({ x: x, y: y, vx: (st.rnd() - 0.5) * (big ? 5 : 3), vy: -(1 + st.rnd() * (big ? 4 : 2)), rot: 0, vr: (st.rnd() - 0.5) * 30, life: 1, big: big, el: c });
    }
  }
  const CH = {
    tennis: { o: { skin: SK2, shirt: '#ffffff', shorts: '#ffffff', shoe: '#ffffff', hair: 'long', headband: '#e8412f',
        romp: (u, tw) => { R(u, -tw / 2 - 6.5, -30, 8, 4, 1.5, '#ffffff', O); R(u, tw / 2 - 1.5, -30, 8, 4, 1.5, '#ffffff', O); },
        propR: (g, x) => { const p = el('g', {}, g); L(p, 'M' + x + ',-23 L' + x + ',-13', '#1f1f1f', 3); const hd = el('g', {}, p);
          E(hd, x, -4, 7, 9, 'none', { stroke: '#1f9d63', 'stroke-width': 3 }); L(hd, 'M' + (x - 5) + ',-6 L' + (x + 5) + ',-6 M' + (x - 5) + ',-2 L' + (x + 5) + ',-2 M' + (x - 2) + ',-11 L' + (x - 2) + ',4 M' + (x + 2) + ',-11 L' + (x + 2) + ',4', '#d5dbe2', 0.7);
          const bent = el('g', { visibility: 'hidden' }, p); Pt(bent, 'M' + (x - 7) + ',-8 Q' + (x - 6) + ',-15 ' + x + ',-13 L' + (x + 2) + ',-6 L' + (x + 8) + ',-3 Q' + (x + 4) + ',4 ' + (x - 2) + ',2 Z', 'none', { stroke: '#1f9d63', 'stroke-width': 3, 'stroke-linejoin': 'round' });
          p.hd = hd; p.bent = bent; return p; } },
      anim: t => {
        const P = t < 1000 ? walkTo(t, 0, 1000, -30, 220) : { x: 220 };
        const keys = [[1000, 0], [1230, -170], [1330, 15], [1560, -170], [1660, 15], [1890, -170], [1990, 15], [2250, -160]];
        if (t >= 1000) { let a = -160;
          for (let i = 0; i < keys.length - 1; i++) { if (t >= keys[i][0] && t < keys[i + 1][0]) { const q = (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]); a = lerp(keys[i][1], keys[i + 1][1], keys[i + 1][1] > keys[i][1] ? q * q : ease(q)); } }
          if (t >= 2250) a = -160 + Math.sin((t - 2250) / 90) * 8; P.aR = a; P.shout = true; P.lean = (a > -40 && t < 2000) ? 12 : 0; P.tilt = -4;
          if (t >= 2100) P.aL = lerp(0, 150, ease((t - 2100) / 250)); }
        P.stage = t < 1330 ? 0 : t < 1660 ? 1 : 2; P.impacts = [1330, 1660, 1990]; P.crowd = t > 1990; return P; } },
    sprint: { o: { skin: SK3, shirt: '#f5c518', shorts: '#f5c518', shortsH: 8, shoe: '#1e66d0', lh: 19, tw: 24, hair: '#1a1a1a' },
      anim: t => {
        let P = t < 850 ? walkTo(t, 0, 850, -30, 225, true) : { x: 225 };
        if (t >= 850 && t < 1650) { const p = t - 850; const hop = Math.abs(Math.sin(p / 110)); P.x = lerp(225, 250, cl(p / 800)); P.y = -hop * 7; P.legR = -45; P.aR = lerp(0, 22, ease(p / 120)); P.aL = lerp(0, -70, ease(p / 150)) + Math.sin(p / 70) * 15; P.pain = true; P.lean = lerp(0, 14, ease(p / 150)); }
        if (t >= 1650 && t < 1850) { const p = (t - 1650) / 200; P.x = 250; P.y = -Math.sin(p * Math.PI) * 16; P.aL = lerp(-70, 150, ease(p)); P.aR = lerp(22, -150, ease(p)); P.grin = true; }
        if (t >= 1850 && t < 2150) { P.x = 250; P.wink = true; P.aL = 150; P.aR = -150; P.grin = true; }
        if (t >= 2150 && t < 2400) { const p = (t - 2150) / 250; P.x = 250; P.sxScale = Math.abs(Math.cos(p * Math.PI)); P.back = p > 0.5; P.aL = lerp(150, 60, p); P.aR = lerp(-150, -60, p); }
        if (t >= 2400) { const p = t - 2400; P.x = 250; P.back = true; const w = Math.sin(p / 75); P.hipX = w * 3.5; P.hipRot = w * 12; P.lean = -w * 5; P.lg = w * 0.35; P.aL = 70 + w * 20; P.aR = -70 + w * 20; P.y = -Math.abs(w) * 1.5; P.crowd = true; }
        if (t >= 1650 && t < 2400) P.crowd = true;
        return P; } }
  };
  let cur = 'tennis', start = 0, running = false;
  function frame(now) {
    const t = now - start; const ch = CH[cur];
    let s = 1; if (t < 450) s = lerp(0.5, 1, ease(t / 450)); else if (t > 3500) s = lerp(1, 0.5, ease((t - 3500) / 450));
    const sh = shake > 0 ? (st.rnd() - 0.5) * shake : 0; shake = Math.max(0, shake - 0.6);
    cam.setAttribute('transform', 'translate(' + (250 + sh) + ' 175) scale(' + s.toFixed(3) + ') translate(-250 -175)');
    vlag(t);
    const P = Object.assign({ x: 220, y: 0, lg: 0, aL: 0, aR: 0, lean: 0, tilt: 0 }, ch.anim(t));
    parts.legs[0].setAttribute('transform', 'rotate(' + (26 * P.lg) + ' -6 -14)'); parts.legs[1].setAttribute('transform', 'rotate(' + (P.legR !== undefined ? P.legR : -26 * P.lg) + ' 6 -14)');
    parts.aL.setAttribute('transform', 'rotate(' + P.aL + ' ' + (-parts.sx) + ' -38)'); parts.aR.setAttribute('transform', 'rotate(' + P.aR + ' ' + parts.sx + ' -38)');
    parts.up.setAttribute('transform', 'rotate(' + P.lean + ' 0 -20)'); parts.head.setAttribute('transform', 'rotate(' + P.tilt + ' 0 -43)');
    parts.hips.setAttribute('transform', 'translate(' + (P.hipX || 0).toFixed(1) + ' 0) rotate(' + (P.hipRot || 0).toFixed(1) + ' 0 -17)');
    const back = !!P.back; parts.faceG.setAttribute('visibility', back ? 'hidden' : 'visible'); parts.backG.setAttribute('visibility', back ? 'visible' : 'hidden');
    const pain = !!P.pain, wk = !!P.wink;
    parts.eo.setAttribute('visibility', pain || wk ? 'hidden' : 'visible'); parts.es.setAttribute('visibility', pain ? 'visible' : 'hidden'); parts.wink.setAttribute('visibility', wk ? 'visible' : 'hidden');
    const sht = P.shout || pain; parts.shout.setAttribute('visibility', sht ? 'visible' : 'hidden'); parts.grin.setAttribute('visibility', P.grin && !sht ? 'visible' : 'hidden'); parts.smile.setAttribute('visibility', !sht && !P.grin ? 'visible' : 'hidden');
    if (cur === 'tennis' && parts.prop) {
      parts.prop.hd.setAttribute('visibility', P.stage === 0 ? 'visible' : 'hidden'); parts.prop.bent.setAttribute('visibility', P.stage === 1 ? 'visible' : 'hidden');
      P.impacts.forEach((ti, i) => { if (t >= ti && !hit[i]) { hit[i] = true; shake = 6; const gx = P.x + (parts.sx + 6) * 1.5; burst(gx, 212, 8, ['#c9c2b0', '#5fd38d'], false); if (i === 1) burst(gx, 205, 7, ['#1f9d63', '#1f9d63', '#d5dbe2'], true); } });
    }
    const sc = P.sxScale === undefined ? 1 : Math.max(0.05, P.sxScale);
    figG.setAttribute('transform', 'translate(' + P.x.toFixed(1) + ' ' + (214 + P.y).toFixed(1) + ') scale(' + (1.5 * sc).toFixed(3) + ' 1.5)'); shadow.setAttribute('cx', P.x);
    publiekSpringt(st.crowdG, P.crowd && t < 3500, t);
    pieces = pieces.filter(q => { q.x += q.vx; q.y += q.vy; q.vy += 0.2; q.rot += q.vr; q.life -= q.big ? 0.012 : 0.03; if (q.y > 213 && q.big) { q.y = 213; q.vy = 0; q.vx *= 0.8; q.vr = 0; }
      if (q.life <= 0) { q.el.remove(); return false; } q.el.setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ') rotate(' + q.rot.toFixed(0) + ')'); q.el.setAttribute('opacity', Math.min(1, q.life * 1.5).toFixed(2)); return true; });
    if (t < 3950) requestAnimationFrame(frame); else running = false;
  }
  function play(k) { cur = k; parts = build(CH[k].o); pieces.forEach(q => q.el.remove()); pieces = []; hit = [false, false, false]; shake = 0; st.reseed(6); start = performance.now(); if (!running) { running = true; requestAnimationFrame(frame); } }
  CELEB.tennis = { naam: 'Tennisser', scene: 'scene-tennissprint', speel: () => play('tennis') };
  CELEB.sprint = { naam: 'Sprinter', scene: 'scene-tennissprint', speel: () => play('sprint') };
})();

/* =========================================================
   6. BASKETBALLER – crossover, over tegenstander stappen, dunk
   ========================================================= */
(function () {
  const cam = document.getElementById('cam10'); const T = maakTekenaar(cam); const { el, O, R, C, E, Pt, L } = T;
  const SK1 = '#f2c9a0', SK3 = '#5a3a28', HR = 23, HX = 30;
  const st = stadion(T, 8);
  const hoopClip = el('g', { 'clip-path': 'url(#grond10)' }); const hoopBack = el('g', {}, hoopClip);
  R(hoopBack, 318 + HX, 105, 7, 110, 2, '#4b5563', O); R(hoopBack, 312 + HX, 72, 6, 52, 1, '#ffffff', O); R(hoopBack, 312 + HX, 88, 6, 16, 0, 'none', { stroke: '#e8412f', 'stroke-width': 1.5 });
  const dshadow = E(cam, 0, 216, 24, 5, '#000000', { opacity: 0.2 });
  const defG = el('g', {}); const starsG = el('g', { visibility: 'hidden' });
  for (let i = 0; i < 3; i++) Pt(starsG, 'M0,-4 L1.2,-1.2 L4,0 L1.2,1.2 L0,4 L-1.2,1.2 L-4,0 L-1.2,-1.2 Z', '#f5c518', { stroke: '#1f1f1f', 'stroke-width': 0.8 });
  const shadow = E(cam, 0, 216, 26, 5, '#000000', { opacity: 0.2 });
  const figG = el('g', {}); const ballEl = el('g', {}); C(ballEl, 0, 0, 7.5, '#f08a24', O); L(ballEl, 'M-7.5,0 L7.5,0 M0,-7.5 L0,7.5', '#7a3e0c', 0.9);
  const hoopFrontClip = el('g', { 'clip-path': 'url(#grond10)' }); const hoopFront = el('g', {}, hoopFrontClip);
  E(hoopFront, 298 + HX, 121, 14, 3.5, 'none', { stroke: '#e8412f', 'stroke-width': 3 });
  L(hoopFront, 'M' + (285 + HX) + ',122 L' + (290 + HX) + ',140 M' + (291 + HX) + ',123 L' + (294 + HX) + ',140 M' + (298 + HX) + ',124 L' + (298 + HX) + ',141 M' + (305 + HX) + ',123 L' + (302 + HX) + ',140 M' + (311 + HX) + ',122 L' + (306 + HX) + ',140 M' + (287 + HX) + ',131 L' + (309 + HX) + ',131 M' + (289 + HX) + ',138 L' + (307 + HX) + ',138', '#ffffff', 1);
  const partsG = el('g', {});
  function build(o, root) {
    const tw = o.tw || 26, sx = tw / 2 + 3, lh = o.lh || 13, dl = lh - 13;
    const legs = [-6, 6].map(x => { const g = el('g', {}, root); R(g, x - 4, -lh - 1, 8, lh, 3, o.legs || o.skin, O); if (o.sock) R(g, x - 4.5, -9, 9, 8, 2, o.sock, O); E(g, x, -1, 7, 3.5, o.shoe || '#1f2937', O); return g; });
    const wrap = el('g', { transform: 'translate(0 ' + (-dl) + ')' }, root); const up = el('g', {}, wrap);
    R(up, -tw / 2 + 1, -22, tw - 2, o.shortsH || 10, 4, o.shorts, O);
    function arm(side) { const g = el('g', {}, up); const x = side * sx; R(g, x - 3.5, -41, 7, 17, 3.5, o.arm || o.skin, O); C(g, x, -23, 4, o.skin, O); return g; }
    const aL = arm(-1); R(up, -tw / 2, -42, tw, 22, 8, o.shirt, O); if (o.romp) o.romp(up, tw);
    const aR = arm(1);
    const head = el('g', {}, up); const hy = -61; C(head, 0, hy, HR, o.skin, O);
    Pt(head, 'M' + (-HR) + ',' + (hy - 1) + ' Q' + (-HR + 1) + ',' + (hy - HR - 3) + ' 0,' + (hy - HR - 2) + ' Q' + (HR - 1) + ',' + (hy - HR - 3) + ' ' + HR + ',' + (hy - 1) + ' Q' + (HR / 2) + ',' + (hy - HR * 0.58) + ' 0,' + (hy - HR * 0.56) + ' Q' + (-HR / 2) + ',' + (hy - HR * 0.58) + ' ' + (-HR) + ',' + (hy - 1) + ' Z', o.hair, O);
    const eo = el('g', {}, head); E(eo, -8, hy + 1, 3.2, 4.2, '#1f1f1f'); E(eo, 8, hy + 1, 3.2, 4.2, '#1f1f1f'); C(eo, -7, hy - 0.5, 1.2, '#ffffff'); C(eo, 9, hy - 0.5, 1.2, '#ffffff');
    const ex = el('g', { visibility: 'hidden' }, head); L(ex, 'M-11,' + (hy - 2) + ' L-5,' + (hy + 4) + ' M-11,' + (hy + 4) + ' L-5,' + (hy - 2) + ' M5,' + (hy - 2) + ' L11,' + (hy + 4) + ' M5,' + (hy + 4) + ' L11,' + (hy - 2), '#1f1f1f', 1.8);
    C(head, -14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 }); C(head, 14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 });
    const smile = L(head, 'M-5,' + (hy + 10) + ' Q0,' + (hy + 14) + ' 5,' + (hy + 10), '#1f1f1f', 1.8);
    const grin = Pt(head, 'M-7,' + (hy + 9) + ' Q0,' + (hy + 19) + ' 7,' + (hy + 9) + ' Z', '#7a1f1f', { stroke: '#1f1f1f', 'stroke-width': 1.5, visibility: 'hidden' });
    const shout = E(head, 0, hy + 12, 4.5, 5.5, '#7a1f1f', { stroke: '#1f1f1f', 'stroke-width': 1.5, visibility: 'hidden' });
    return { legs: legs, up: up, aL: aL, aR: aR, head: head, eo: eo, ex: ex, smile: smile, grin: grin, shout: shout, sx: sx, dl: dl };
  }
  function pose(pt, P, root, scale) {
    const lA = P.legsA !== undefined ? P.legsA : 26 * P.lg, rA = P.legsB !== undefined ? P.legsB : -26 * P.lg;
    pt.legs[0].setAttribute('transform', 'rotate(' + lA + ' -6 -14)'); pt.legs[1].setAttribute('transform', 'rotate(' + rA + ' 6 -14)');
    pt.aL.setAttribute('transform', 'rotate(' + P.aL + ' ' + (-pt.sx) + ' -38)'); pt.aR.setAttribute('transform', 'rotate(' + P.aR + ' ' + pt.sx + ' -38)');
    pt.up.setAttribute('transform', 'rotate(' + P.lean + ' 0 -20)'); pt.head.setAttribute('transform', 'rotate(' + P.tilt + ' 0 -43)');
    pt.eo.setAttribute('visibility', P.dizzy ? 'hidden' : 'visible'); pt.ex.setAttribute('visibility', P.dizzy ? 'visible' : 'hidden');
    pt.shout.setAttribute('visibility', P.shout ? 'visible' : 'hidden'); pt.grin.setAttribute('visibility', P.grin && !P.shout ? 'visible' : 'hidden'); pt.smile.setAttribute('visibility', !P.shout && !P.grin ? 'visible' : 'hidden');
    root.setAttribute('transform', 'translate(' + P.x.toFixed(1) + ' ' + (214 + P.y).toFixed(1) + ') scale(' + scale + ')');
  }
  function run(t, t0, t1, x0, x1) { const p = cl((t - t0) / (t1 - t0)); const c = Math.sin(t / 95) * (p < 1 ? 1 : 0); return { x: lerp(x0, x1, p), y: -Math.abs(c) * 4, lg: c * 1.1, aL: 30 * c, aR: 30 * c }; }
  let dust = [];
  function puff(x, y) { for (let i = 0; i < 8; i++) { const c = el('circle', { r: 3, fill: '#c9c2b0' }, partsG); dust.push({ x: x + (st.rnd() - 0.5) * 20, y: y, vx: (st.rnd() - 0.5) * 3, vy: -st.rnd() * 1.2, life: 1, el: c }); } }
  // De tegenstander: in de app wordt dit het poppetje van een ander team (hier als voorbeeld de voetballer)
  const VOET = { skin: SK1, shirt: '#ffffff', shorts: '#1f2937', sock: '#ffffff', hair: '#4a2f1d', romp: (u, tw) => { R(u, -6, -41, 4, 20, 0, '#7cc4ec'); R(u, 2, -41, 4, 20, 0, '#7cc4ec'); R(u, -tw / 2, -42, tw, 22, 8, 'none', O); } };
  const BASKET = { skin: SK3, shirt: '#d62828', shorts: '#d62828', shortsH: 13, shoe: '#ffffff', tw: 30, lh: 17, hair: '#1a1a1a' };
  const parts = build(BASKET, figG), dparts = build(VOET, defG);
  const S = {}; const END = 5800, ZO = 5300;
  function anim(t) {
    let P = t < 1000 ? run(t, 0, 1000, -30, 190) : { x: 190 }; let D = { x: 262, y: 0, aL: 55, aR: -55, lean: 0, legsA: 18, legsB: -18 };
    S.ball = { mode: 'R', dribble: Math.abs(Math.sin(t / 120)) }; S.hoopY = 140; S.stars = false;
    if (t >= 1000 && t < 1300) { const p = (t - 1000) / 300; P.lean = lerp(0, 9, ease(p)); P.x = 190; S.ball.dribble = Math.abs(Math.sin(t / 80)); D.lean = lerp(0, 8, ease(p)); D.x = lerp(262, 266, p); }
    if (t >= 1300 && t < 1450) { const p = (t - 1300) / 150; P.x = lerp(190, 180, p); P.lean = lerp(9, -12, ease(p)); S.ball = { mode: 'cross', p: p }; D.lean = lerp(8, 30, ease(p)); D.x = lerp(266, 276, p); D.shout = true; }
    if (t >= 1450) { S.ball = { mode: 'L', dribble: Math.abs(Math.sin(t / 110)) }; P.lean = lerp(-12, 0, ease((t - 1450) / 200)); P.grin = true; }
    if (t >= 1450 && t < 1750) { const p = (t - 1450) / 300; D.x = 276; D.lean = lerp(30, 0, ease(p)); D.y = lerp(0, 14, ease(p)); D.legsA = lerp(18, -75, ease(p)); D.legsB = lerp(-18, 75, ease(p)); D.aL = lerp(55, 120, p); D.aR = -D.aL; D.dizzy = true; if (p > 0.9 && !S.l1) { S.l1 = true; puff(276, 212); } }
    if (t >= 1750) { D.x = 276; D.y = 14; D.legsA = -75; D.legsB = 75; D.aL = 110; D.aR = -110; D.dizzy = true; D.tilt = Math.sin(t / 200) * 6; S.stars = true; }
    if (t >= 1750 && t < 2250) { Object.assign(P, run(t, 1750, 2250, 180, 262)); P.grin = true; S.ball = { mode: 'L', dribble: Math.abs(Math.sin(t / 110)) }; }
    if (t >= 2250 && t < 2700) { const p = (t - 2250) / 450; P.x = lerp(262, 282, ease(p)); P.y = -Math.sin(p * Math.PI) * 10; P.legsA = -Math.sin(p * Math.PI) * 45; P.legsB = 0; P.tilt = 10; P.grin = true; S.ball = { mode: 'L', dribble: 0 }; }
    if (t >= 2700 && t < 2950) { P.x = 282; P.tilt = 12; P.grin = true; S.ball = { mode: 'L', dribble: 0 }; }
    if (t >= 2600) S.hoopY = t < ZO ? lerp(140, 0, ease((t - 2600) / 600)) : lerp(0, 140, ease((t - ZO) / 400));
    if (t >= 2950 && t < 3200) { Object.assign(P, run(t, 2950, 3200, 282, 295)); S.ball = { mode: 'R', dribble: Math.abs(Math.sin(t / 90)) }; }
    if (t >= 3200 && t < 3350) { const p = (t - 3200) / 150; P.x = 295; P.y = 4 * Math.sin(p * Math.PI); P.aR = lerp(0, -100, p); P.aL = -20; S.ball = { mode: 'R' }; }
    if (t >= 3350 && t < 3750) { const p = (t - 3350) / 400; P.x = lerp(295, 313, ease(p)); P.y = -42 * Math.sin(p * Math.PI / 2); P.aR = lerp(-100, -178, ease(p)); P.aL = lerp(-20, 40, p); P.legsA = 12; P.legsB = -12; P.shout = p > 0.6; S.ball = { mode: 'R' }; }
    if (t >= 3750 && t < 3900) { P.x = 313; P.y = lerp(-42, -30, (t - 3750) / 150); P.aR = -178; P.shout = true; S.ball = { mode: 'free', x: 298 + HX, y: lerp(106, 150, (t - 3750) / 150) }; }
    if (t >= 3900 && t < 4450) { const p = t - 3900; P.x = 313; P.y = -30; P.aR = -178; P.lean = Math.sin(p / 110) * 9 * (1 - p / 550); P.legsA = Math.sin(p / 110) * 15; P.legsB = Math.sin(p / 110) * 15; P.shout = true;
      const q = cl(p / 450); S.ball = { mode: 'free', x: lerp(298 + HX, 355, q), y: Math.min(207, 150 + q * 57) - (q > 0.5 ? Math.abs(Math.sin(q * 8)) * 18 * (1 - q) : 0) }; }
    if (t >= 4450 && t < 4650) { const p = (t - 4450) / 200; P.x = lerp(313, 302, p); P.y = lerp(-30, 0, p * p); P.aR = lerp(-178, -120, p); S.ball = { mode: 'free', x: 355, y: 207 }; if (p > 0.95 && !S.l2) { S.l2 = true; puff(302, 212); } }
    if (t >= 4650) { const p = t - 4650; P.x = 302; const k = ease(p / 250); P.aL = lerp(40, 125, k); P.aR = lerp(-120, -125, k); P.shout = true; P.tilt = -5; if (p > 300 && p < 1100) { const f = Math.sin((p - 300) / 90) * 10; P.aL += f; P.aR -= f; } S.ball = { mode: 'free', x: 355, y: 207 }; }
    S.D = D; P.crowd = t > 1450; return P;
  }
  function handWorld(P, side) {
    const a = (side < 0 ? P.aL : P.aR) * Math.PI / 180; const sx = side * parts.sx; const hx = sx - 19 * Math.sin(a), hy = -38 + 19 * Math.cos(a) - parts.dl; const rl = (P.lean || 0) * Math.PI / 180;
    const rx = hx * Math.cos(rl) - (hy + 20) * Math.sin(rl), ry = hx * Math.sin(rl) + (hy + 20) * Math.cos(rl) - 20; return [P.x + rx * 1.5, 214 + P.y + ry * 1.5];
  }
  let start = 0, running = false;
  function frame(now) {
    const t = now - start;
    let s = 1; if (t < 450) s = lerp(0.5, 1, ease(t / 450)); else if (t > ZO) s = lerp(1, 0.5, ease((t - ZO) / 450));
    const camX = lerp(240, 275, ease((t - 2500) / 800));
    cam.setAttribute('transform', 'translate(' + camX.toFixed(1) + ' 170) scale(' + s.toFixed(3) + ') translate(' + (-camX).toFixed(1) + ' -170)');
    const base = { x: 220, y: 0, lg: 0, aL: 0, aR: 0, lean: 0, tilt: 0 };
    const P = Object.assign({}, base, anim(t)); pose(parts, P, figG, 1.5); shadow.setAttribute('cx', P.x);
    const D = Object.assign({}, base, S.D); pose(dparts, D, defG, 1.3); dshadow.setAttribute('cx', D.x);
    if (S.stars) { starsG.setAttribute('visibility', 'visible'); const hx = D.x, hy = 214 + D.y - 90 * 1.3; Array.from(starsG.children).forEach((sg, i) => { const a = t / 250 + i * 2.1; sg.setAttribute('transform', 'translate(' + (hx + Math.cos(a) * 16).toFixed(1) + ' ' + (hy + Math.sin(a) * 5).toFixed(1) + ')'); }); } else starsG.setAttribute('visibility', 'hidden');
    hoopBack.setAttribute('transform', 'translate(0 ' + S.hoopY.toFixed(1) + ')'); hoopFront.setAttribute('transform', 'translate(0 ' + S.hoopY.toFixed(1) + ')');
    let bx, by; const B = S.ball;
    if (B.mode === 'R' || B.mode === 'L') { const h = handWorld(P, B.mode === 'R' ? 1 : -1); bx = h[0]; by = h[1] + 9; if (B.dribble) by = lerp(by, 207, B.dribble); }
    else if (B.mode === 'cross') { const a = handWorld(P, 1), b = handWorld(P, -1); bx = lerp(a[0], b[0], B.p); by = lerp(a[1] + 9, b[1] + 9, B.p) + Math.sin(B.p * Math.PI) * (207 - a[1] - 9); }
    else { bx = B.x; by = B.y; }
    ballEl.setAttribute('transform', 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ')');
    dust = dust.filter(q => { q.x += q.vx; q.y += q.vy; q.life -= 0.025; if (q.life <= 0) { q.el.remove(); return false; } q.el.setAttribute('cx', q.x.toFixed(1)); q.el.setAttribute('cy', q.y.toFixed(1)); q.el.setAttribute('r', (3 + (1 - q.life) * 5).toFixed(1)); q.el.setAttribute('opacity', (q.life * 0.6).toFixed(2)); return true; });
    publiekSpringt(st.crowdG, P.crowd && t < ZO, t);
    if (t < END) requestAnimationFrame(frame); else running = false;
  }
  CELEB.basket = { naam: 'Basketballer', scene: 'scene-basket', speel: () => { dust.forEach(q => q.el.remove()); dust = []; S.l1 = false; S.l2 = false; st.reseed(8); start = performance.now(); if (!running) { running = true; requestAnimationFrame(frame); } } };
})();

/* =========================================================
   7. WIELRENNER (wheelie) en F1-COUREUR (champagne)
   ========================================================= */
(function () {
  const cam = document.getElementById('cam12'); const T = maakTekenaar(cam); const { el, O, R, C, E, Pt, L } = T;
  const SK = '#f2c9a0', Y = '#f5c518';
  const st = stadion(T, 12);
  const vlag = hoekvlag(T, 345);
  const shadow = E(cam, 0, 215, 40, 5, '#000000', { opacity: 0.22 });
  const bikeG = el('g', { visibility: 'hidden' }); const carG = el('g', { visibility: 'hidden' }); const drvG = el('g', { visibility: 'hidden' }); const fxG = el('g', {});
  // --- fiets met renner (zijaanzicht) ---
  const B = {};
  (function () {
    const g = bikeG;
    B.farArm = el('g', {}, g); R(B.farArm, -3.5, 0, 7, 15, 3.5, '#d9ac10', O); C(B.farArm, 0, 15, 3, '#e0b896', O);
    B.farThigh = Pt(g, '', 'none', { stroke: '#1f1f1f', 'stroke-width': 7.4, 'stroke-linecap': 'round' }); B.farThighC = Pt(g, '', 'none', { stroke: '#d9ac10', 'stroke-width': 4.4, 'stroke-linecap': 'round' });
    B.farShin = Pt(g, '', 'none', { stroke: '#1f1f1f', 'stroke-width': 7, 'stroke-linecap': 'round' }); B.farShinC = Pt(g, '', 'none', { stroke: '#e0b896', 'stroke-width': 4, 'stroke-linecap': 'round' });
    B.rear = el('g', {}, g); C(B.rear, -26, -15, 14, '#2b2b2b', O); C(B.rear, -26, -15, 11, 'none', { stroke: Y, 'stroke-width': 1.2, opacity: 0.8 }); R(B.rear, -27, -28, 2, 6, 1, Y); C(B.rear, -26, -15, 2.6, '#9aa5b1', O);
    B.front = el('g', {}, g); C(B.front, 27, -15, 14, 'none', { stroke: '#1f1f1f', 'stroke-width': 3.6 }); C(B.front, 27, -15, 10, 'none', { stroke: '#2b2b2b', 'stroke-width': 4.5 }); B.spokes = L(B.front, 'M27,-21.5 L27,-8.5 M20.5,-15 L33.5,-15', '#9aa5b1', 0.9); C(B.front, 27, -15, 2.6, '#9aa5b1', O);
    L(g, 'M-26,-15 L-9,-35 L17,-33 L27,-15', '#1f1f1f', 4.5); L(g, 'M-9,-35 L1,-15 L-26,-15', '#1f1f1f', 4); L(g, 'M17,-33 L1,-15', '#1f1f1f', 4.5); L(g, 'M-26,-15 L-9,-35 L17,-33', '#3a3a3a', 2.2);
    L(g, 'M17,-33 L19,-38 L33,-39', '#1f1f1f', 2.6); L(g, 'M19,-38 L24,-41', '#1f1f1f', 2.4); L(g, 'M-13,-38 L-4,-38', '#1f1f1f', 3.5);
    B.crank = el('g', {}, g); C(B.crank, 1, -15, 4, '#2b2b2b', O); B.crankArm = L(B.crank, '', '#4b5563', 2);
    B.torso = el('g', {}, g); R(B.torso, -13, -64, 14, 26, 7, Y, O); C(B.torso, -6, -77, 13, SK, O);
    Pt(B.torso, 'M-20,-74 Q-20,-92 -4,-92 Q9,-91 9,-81 L1,-83 Q-10,-84 -24,-70 Z', Y, O);
    Pt(B.torso, 'M1,-83 Q8,-84 10,-78 L9,-74 Q4,-77 1,-76 Z', '#1f2937', O);
    C(B.torso, -9, -71, 2.6, '#ff9aa2', { opacity: 0.6 }); B.smile = L(B.torso, 'M-2,-69 Q1,-67.5 4,-69', '#1f1f1f', 1.4); B.shout = E(B.torso, 1, -68.5, 2.6, 3, '#7a1f1f', { stroke: '#1f1f1f', 'stroke-width': 1.2, visibility: 'hidden' });
    B.thigh = Pt(g, '', 'none', { stroke: '#1f1f1f', 'stroke-width': 7.4, 'stroke-linecap': 'round' }); B.thighC = Pt(g, '', 'none', { stroke: Y, 'stroke-width': 4.4, 'stroke-linecap': 'round' });
    B.shin = Pt(g, '', 'none', { stroke: '#1f1f1f', 'stroke-width': 7, 'stroke-linecap': 'round' }); B.shinC = Pt(g, '', 'none', { stroke: SK, 'stroke-width': 4, 'stroke-linecap': 'round' }); B.shoe = E(g, 0, 0, 4.5, 2.4, Y, O);
    B.nearArm = el('g', {}, g); R(B.nearArm, -3.5, 0, 7, 15, 3.5, Y, O); C(B.nearArm, 0, 15, 3, SK, O);
  })();
  function rot(px, py, cx, cy, deg) { const a = deg * Math.PI / 180; const dx = px - cx, dy = py - cy; return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)]; }
  function legPts(H, F) { const vx = F[0] - H[0], vy = F[1] - H[1]; const n = Math.hypot(vx, vy); const l = 14.5; const d = Math.min(n, 2 * l - 0.5); const h = Math.sqrt(l * l - (d / 2) * (d / 2)); const mx = (H[0] + F[0]) / 2, my = (H[1] + F[1]) / 2; let px = -vy / n, py = vx / n; if (px < 0) { px = -px; py = -py; } return [mx + px * h, my + py * h]; }
  function poseBike(p) {
    const H = [-6, -41]; B.torso.setAttribute('transform', 'rotate(' + p.r + ' -6 -41)');
    const sh = rot(-6, -62, -6, -41, p.r);
    B.nearArm.setAttribute('transform', 'translate(' + sh[0].toFixed(1) + ' ' + sh[1].toFixed(1) + ') rotate(' + p.aN + ')'); B.farArm.setAttribute('transform', 'translate(' + (sh[0] - 2).toFixed(1) + ' ' + sh[1].toFixed(1) + ') rotate(' + p.aF + ')');
    const ph = p.crank * Math.PI / 180; const P1 = [1 + 6 * Math.cos(ph), -15 + 6 * Math.sin(ph)], P2 = [1 - 6 * Math.cos(ph), -15 - 6 * Math.sin(ph)];
    B.crankArm.setAttribute('d', 'M' + P1[0].toFixed(1) + ',' + P1[1].toFixed(1) + ' L' + P2[0].toFixed(1) + ',' + P2[1].toFixed(1));
    const K1 = legPts(H, P1), K2 = legPts(H, P2);
    const th = K => 'M' + H[0] + ',' + H[1] + ' L' + K[0].toFixed(1) + ',' + K[1].toFixed(1); const sn = (K, P) => 'M' + K[0].toFixed(1) + ',' + K[1].toFixed(1) + ' L' + P[0].toFixed(1) + ',' + P[1].toFixed(1);
    [B.thigh, B.thighC].forEach(e => e.setAttribute('d', th(K1))); [B.shin, B.shinC].forEach(e => e.setAttribute('d', sn(K1, P1)));
    [B.farThigh, B.farThighC].forEach(e => e.setAttribute('d', th(K2))); [B.farShin, B.farShinC].forEach(e => e.setAttribute('d', sn(K2, P2)));
    B.shoe.setAttribute('cx', P1[0].toFixed(1)); B.shoe.setAttribute('cy', P1[1].toFixed(1));
    B.rear.setAttribute('transform', 'rotate(' + p.wheel + ' -26 -15)'); B.spokes.setAttribute('transform', 'rotate(' + p.wheel + ' 27 -15)');
    B.smile.setAttribute('visibility', p.shout ? 'hidden' : 'visible'); B.shout.setAttribute('visibility', p.shout ? 'visible' : 'hidden');
    bikeG.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' 213) scale(1.45) rotate(' + (-p.wheelie).toFixed(1) + ' -26 -1)'); shadow.setAttribute('cx', p.x); shadow.setAttribute('rx', '42');
  }
  // --- F1-auto ---
  const Ca = {};
  (function () {
    const g = carG; R(g, -46, -36, 6, 20, 0, '#b51d1d', O); R(g, -50, -40, 15, 6, 2, '#d62828', O);
    Pt(g, 'M-44,-17 L-38,-25 L-8,-28 L14,-29 Q34,-25 48,-16 L48,-10 L-44,-10 Z', '#d62828', O); R(g, 32, -12, 18, 4, 1, '#b51d1d', O); R(g, -22, -21, 26, 3.5, 1.5, '#ffffff');
    Ca.helmet = el('g', {}, g); C(Ca.helmet, -4, -40, 15, Y, O); Pt(Ca.helmet, 'M-4,-48 Q8,-48 10,-40 Q8,-34 -4,-34 Z', '#1f2937', O);
    L(g, 'M-18,-28 Q-4,-60 12,-30', '#1f1f1f', 2.5);
    Ca.w1 = el('g', {}, g); C(Ca.w1, -30, -10, 10, '#1f1f1f', O); L(Ca.w1, 'M-30,-15 L-30,-5 M-35,-10 L-25,-10', '#9aa5b1', 1.5); C(Ca.w1, -30, -10, 3, '#9aa5b1');
    Ca.w2 = el('g', {}, g); C(Ca.w2, 34, -10, 9, '#1f1f1f', O); L(Ca.w2, 'M34,-14.5 L34,-5.5 M29.5,-10 L38.5,-10', '#9aa5b1', 1.5); C(Ca.w2, 34, -10, 2.6, '#9aa5b1');
  })();
  // --- coureur die op de auto staat, met champagnefles ---
  const Dr = {};
  (function () {
    const g = drvG, HR = 23; [-6, 6].forEach(x => { R(g, x - 4, -14, 8, 13, 3, '#d62828', O); E(g, x, -1, 7, 3.5, '#1f1f1f', O); });
    R(g, -12, -22, 24, 10, 4, '#d62828', O);
    Dr.aL = el('g', {}, g); R(Dr.aL, -19.5, -41, 7, 17, 3.5, '#d62828', O); C(Dr.aL, -16, -23, 4, '#1f1f1f', O);
    R(g, -13, -42, 26, 22, 8, '#d62828', O); R(g, -13, -34, 26, 4, 0, '#ffffff'); R(g, -13, -42, 26, 22, 8, 'none', O);
    Dr.aR = el('g', {}, g); R(Dr.aR, 12.5, -41, 7, 17, 3.5, '#d62828', O);
    R(Dr.aR, 12, -24, 8, 16, 2.5, '#1f6b3a', O); R(Dr.aR, 12, -19, 8, 5, 0, '#f4e3c3'); R(Dr.aR, 14, -9, 4, 6, 1, '#1f6b3a', O); Dr.foil = R(Dr.aR, 13.5, -4, 5, 4, 1, '#d4a92a', O);
    C(Dr.aR, 16, -23, 4, '#1f1f1f', O);
    const hy = -61; C(g, 0, hy, HR, SK, O); Pt(g, 'M' + (-HR) + ',' + (hy - 1) + ' Q' + (-HR + 1) + ',' + (hy - HR - 3) + ' 0,' + (hy - HR - 2) + ' Q' + (HR - 1) + ',' + (hy - HR - 3) + ' ' + HR + ',' + (hy - 1) + ' Q' + (HR / 2) + ',' + (hy - HR * 0.58) + ' 0,' + (hy - HR * 0.56) + ' Q' + (-HR / 2) + ',' + (hy - HR * 0.58) + ' ' + (-HR) + ',' + (hy - 1) + ' Z', '#c9a35a', O);
    E(g, -8, hy + 1, 3.2, 4.2, '#1f1f1f'); E(g, 8, hy + 1, 3.2, 4.2, '#1f1f1f'); C(g, -7, hy - 0.5, 1.2, '#ffffff'); C(g, 9, hy - 0.5, 1.2, '#ffffff'); C(g, -14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 }); C(g, 14, hy + 9, 3.5, '#ff9aa2', { opacity: 0.6 });
    Dr.smile = L(g, 'M-5,' + (hy + 10) + ' Q0,' + (hy + 14) + ' 5,' + (hy + 10), '#1f1f1f', 1.8); Dr.shout = E(g, 0, hy + 12, 4.5, 5.5, '#7a1f1f', { stroke: '#1f1f1f', 'stroke-width': 1.5, visibility: 'hidden' });
  })();
  let fx = [];
  function drop(x, y, vx, vy) { const c = el('circle', { r: 1.8, fill: '#fff3b0' }, fxG); fx.push({ x: x, y: y, vx: vx, vy: vy, life: 1, el: c }); }
  const MODES = {
    wheelie: { kind: 'bike', dur: 3800,
      f: t => { const p = { x: 0, r: 70, aN: -62, aF: -58, crank: t * 0.55, wheel: t * 0.9, wheelie: 0, shout: false };
        if (t < 1200) { p.x = lerp(-90, 150, t / 1200); }
        else if (t < 1500) { const q = (t - 1200) / 300; p.x = lerp(150, 170, q); p.r = lerp(70, 25, ease(q)); p.aN = lerp(-62, -45, q); p.aF = -45; }
        else if (t < 3000) { const q = (t - 1500) / 1500; p.x = lerp(170, 290, q); p.r = lerp(25, 8, ease(q * 3)); p.wheelie = lerp(0, 24, ease(q * 4)) + Math.sin(t / 140) * 2.5; p.aN = -45; p.aF = -45; p.crank = t * 0.4; p.shout = q > 0.2;
          if (q > 0.5) { p.aF = lerp(-45, 160, ease((q - 0.5) * 4)); } }
        else { const q = (t - 3000) / 300; p.x = lerp(290, 300, cl(q)); p.wheelie = lerp(24, 0, ease(q)); p.r = 8; p.aN = -45; p.aF = 160; p.crank = 3000 * 0.4; p.shout = true; }
        return p; } },
    champagne: { kind: 'car', dur: 4300,
      f: t => { const p = { x: 230, sx: 1, wheel: 0, drv: false };
        if (t < 1200) { p.x = lerp(-110, 230, ease(t / 1200)); p.wheel = t * 2; }
        if (t >= 1350) { p.drv = true; p.dy = lerp(28, 0, ease(cl((t - 1350) / 350))); p.aR = -30; p.aL = 0; }
        if (t >= 1700 && t < 2250) { p.aR = -40 + Math.sin((t - 1700) / 45) * 22; p.aL = lerp(0, -30, cl((t - 1700) / 150)); }
        if (t >= 2250) { const q = t - 2250; p.aR = lerp(-40, -150, ease(q / 200)) + Math.sin(q / 90) * 5; p.aL = lerp(-30, 150, ease((q - 100) / 250)); p.shout = true; p.spray = q > 80 && q < 1600; p.cork = q < 900 ? q : null; }
        return p; } }
  };
  let cur = 'wheelie', start = 0, running = false;
  const cork = C(fxG, 0, 0, 2.6, '#c9a35a', { stroke: '#1f1f1f', 'stroke-width': 0.8, visibility: 'hidden' }); let corkStart = null;
  function frame(now) {
    const t = now - start; const M = MODES[cur];
    camera(cam, t, 250, 170, M.dur - 450); vlag(t);
    const p = M.f(t); let celeb = false;
    if (M.kind === 'bike') { poseBike(p); celeb = t > 1500; }
    else {
      carG.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' 213) scale(1.5)');
      Ca.w1.setAttribute('transform', 'rotate(' + (p.wheel || 0) + ' -30 -10)'); Ca.w2.setAttribute('transform', 'rotate(' + (p.wheel || 0) + ' 34 -10)');
      shadow.setAttribute('cx', p.x); shadow.setAttribute('rx', '46');
      Ca.helmet.setAttribute('visibility', p.drv ? 'hidden' : 'visible'); drvG.setAttribute('visibility', p.drv ? 'visible' : 'hidden');
      if (p.drv) {
        const ox = p.x - 4, oy = 213 - 29 * 1.5 + p.dy; drvG.setAttribute('transform', 'translate(' + ox.toFixed(1) + ' ' + oy.toFixed(1) + ') scale(1.3)');
        Dr.aR.setAttribute('transform', 'rotate(' + p.aR + ' 16 -38)'); Dr.aL.setAttribute('transform', 'rotate(' + p.aL + ' -16 -38)');
        Dr.smile.setAttribute('visibility', p.shout ? 'hidden' : 'visible'); Dr.shout.setAttribute('visibility', p.shout ? 'visible' : 'hidden');
        // punt van de fles: 38 eenheden vanaf de schouder, in de richting van de arm
        const a = p.aR * Math.PI / 180, dx = -Math.sin(a), dy = Math.cos(a); const shx = ox + 16 * 1.3, shy = oy - 38 * 1.3; const tipx = shx + dx * 38 * 1.3, tipy = shy + dy * 38 * 1.3;
        Dr.foil.setAttribute('visibility', t > 2250 ? 'hidden' : 'visible');
        if (p.spray) { for (let i = 0; i < 3; i++) { const sp = 3.5 + st.rnd() * 2.5, j = (st.rnd() - 0.5) * 0.5; const vx = dx * Math.cos(j) - dy * Math.sin(j), vy = dx * Math.sin(j) + dy * Math.cos(j); drop(tipx, tipy, vx * sp, vy * sp); } }
        if (p.cork !== null && p.cork !== undefined) { if (corkStart === null) corkStart = [tipx, tipy]; const c = p.cork; cork.setAttribute('visibility', 'visible'); cork.setAttribute('cx', (corkStart[0] + c * 0.05).toFixed(1)); cork.setAttribute('cy', (corkStart[1] - c * 0.3 + c * c * 0.0003).toFixed(1)); } else cork.setAttribute('visibility', 'hidden');
      }
      celeb = t > 1200;
    }
    fx = fx.filter(q => { q.x += q.vx; q.y += q.vy; q.vy += 0.12; q.life -= 0.03; if (q.life <= 0 || q.y > 214) { q.el.remove(); return false; } q.el.setAttribute('cx', q.x.toFixed(1)); q.el.setAttribute('cy', q.y.toFixed(1)); q.el.setAttribute('opacity', q.life.toFixed(2)); return true; });
    publiekSpringt(st.crowdG, celeb && t < M.dur - 450, t);
    if (t < M.dur + 50) requestAnimationFrame(frame); else running = false;
  }
  function play(k) {
    cur = k; const M = MODES[k]; bikeG.setAttribute('visibility', M.kind === 'bike' ? 'visible' : 'hidden'); carG.setAttribute('visibility', M.kind === 'car' ? 'visible' : 'hidden'); drvG.setAttribute('visibility', 'hidden');
    fx.forEach(q => q.el.remove()); fx = []; cork.setAttribute('visibility', 'hidden'); corkStart = null; Dr.foil.setAttribute('visibility', 'visible'); st.reseed(12); start = performance.now();
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  CELEB.wiel = { naam: 'Wielrenner', scene: 'scene-voertuig', speel: () => play('wheelie') };
  CELEB.f1 = { naam: 'F1-coureur', scene: 'scene-voertuig', speel: () => play('champagne') };
})();
