/* =========================================================
   POPPETJES (stijl B1)
   Overgenomen uit poppetjes.html. Elk poppetje staat met zijn
   voeten op (0,0). Gebruik:  Pop.teken('voet', svgGroep)
   ========================================================= */
const Pop = (function () {
  const SVGNS = 'http://www.w3.org/2000/svg';

  /* ---------- 1. Tekenhulpjes ---------- */
  function el(tag, attrs, ouder) {
    const n = document.createElementNS(SVGNS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    ouder.appendChild(n);
    return n;
  }
  const RAND = { stroke: '#1f1f1f', 'stroke-width': 2, 'stroke-linejoin': 'round' };   // dikke zwarte rand
  function R(g, x, y, w, h, rx, kleur, extra) { return el('rect', Object.assign({ x: x, y: y, width: w, height: h, rx: rx, fill: kleur }, extra || {}), g); }
  function C(g, cx, cy, r, kleur, extra) { return el('circle', Object.assign({ cx: cx, cy: cy, r: r, fill: kleur }, extra || {}), g); }
  function E(g, cx, cy, rx, ry, kleur, extra) { return el('ellipse', Object.assign({ cx: cx, cy: cy, rx: rx, ry: ry, fill: kleur }, extra || {}), g); }
  function Pt(g, d, kleur, extra) { return el('path', Object.assign({ d: d, fill: kleur }, extra || {}), g); }
  function L(g, d, kleur, dikte) { return Pt(g, d, 'none', { stroke: kleur, 'stroke-width': dikte, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); }
  function LR(g, d, kleur, dikte) { L(g, d, '#1f1f1f', dikte + 3.2); L(g, d, kleur, dikte); }   // lijn mét zwarte rand

  const HUID_LICHT = '#f2c9a0', HUID_GETINT = '#d9a679', HUID_DONKER = '#5a3a28';
  const HOOFD = 23;   // straal van het hoofd

  /* ---------- 2. Gezicht en haar ---------- */
  function gezicht(g, cx, hy, hr) {
    E(g, cx - hr * 0.35, hy + hr * 0.05, 3.2, 4.2, '#1f1f1f');
    E(g, cx + hr * 0.35, hy + hr * 0.05, 3.2, 4.2, '#1f1f1f');
    C(g, cx - hr * 0.35 + 1, hy - hr * 0.02, 1.2, '#ffffff');
    C(g, cx + hr * 0.35 + 1, hy - hr * 0.02, 1.2, '#ffffff');
    C(g, cx - hr * 0.6, hy + hr * 0.38, 3.5, '#ff9aa2', { opacity: 0.6 });
    C(g, cx + hr * 0.6, hy + hr * 0.38, 3.5, '#ff9aa2', { opacity: 0.6 });
    L(g, 'M' + (cx - 5) + ',' + (hy + hr * 0.45) + ' Q' + cx + ',' + (hy + hr * 0.62) + ' ' + (cx + 5) + ',' + (hy + hr * 0.45), '#1f1f1f', 1.8);
  }
  function kortHaar(g, cx, hy, hr, kleur) {
    Pt(g, 'M' + (cx - hr) + ',' + (hy - 1) + ' Q' + (cx - hr + 1) + ',' + (hy - hr - 3) + ' ' + cx + ',' + (hy - hr - 2) +
          ' Q' + (cx + hr - 1) + ',' + (hy - hr - 3) + ' ' + (cx + hr) + ',' + (hy - 1) +
          ' Q' + (cx + hr / 2) + ',' + (hy - hr * 0.58) + ' ' + cx + ',' + (hy - hr * 0.56) +
          ' Q' + (cx - hr / 2) + ',' + (hy - hr * 0.58) + ' ' + (cx - hr) + ',' + (hy - 1) + ' Z', kleur, RAND);
  }

  /* ---------- 3. Standaard poppetje (staand) ---------- */
  function poppetje(g, o) {
    const benen = o.benenLengte || 13, verschil = benen - 13, breed = o.breedte || 26;
    R(g, -10, -benen - 1, 8, benen, 3, o.benen || o.huid, RAND);
    R(g, 2, -benen - 1, 8, benen, 3, o.benen || o.huid, RAND);
    if (o.sokken) { R(g, -10.5, -9, 9, 8, 2, o.sokken, RAND); R(g, 1.5, -9, 9, 8, 2, o.sokken, RAND); }
    E(g, -6, -1, 7, 3.5, o.schoenen || '#1f2937', RAND);
    E(g, 6, -1, 7, 3.5, o.schoenen || '#1f2937', RAND);
    const boven = el('g', { transform: 'translate(0 ' + (-verschil) + ')' }, g);   // bovenlijf schuift mee met beenlengte
    R(boven, -breed / 2 + 1, -22, breed - 2, o.broekHoogte || 10, 4, o.broek, RAND);
    R(boven, -breed / 2 - 6, -40, 7, 16, 3.5, o.mouw || o.huid, RAND);
    R(boven, breed / 2 - 1, -40, 7, 16, 3.5, o.mouw || o.huid, RAND);
    if (o.mouw) { C(boven, -breed / 2 - 2.5, -24, 3.5, o.huid, RAND); C(boven, breed / 2 + 2.5, -24, 3.5, o.huid, RAND); }
    if (o.buik) E(boven, 0, -31, breed / 2 + 3, 14, o.shirt, RAND);
    else R(boven, -breed / 2, -42, breed, 22, 8, o.shirt, RAND);
    if (o.romp) o.romp(boven, breed);
    if (o.polsbandjes) { R(boven, -breed / 2 - 6.5, -30, 8, 4, 1.5, '#ffffff', RAND); R(boven, breed / 2 - 1.5, -30, 8, 4, 1.5, '#ffffff', RAND); }
    if (o.handschoenen) { C(boven, -breed / 2 - 2.5, -24, 5.5, '#1f1f1f', RAND); C(boven, breed / 2 + 2.5, -24, 5.5, '#1f1f1f', RAND); }
    const hy = -61;
    if (o.haar === 'lang') Pt(boven, 'M' + (-HOOFD - 2) + ',' + (hy + 13) + ' Q' + (-HOOFD - 3) + ',' + (hy - HOOFD - 4) + ' 0,' + (hy - HOOFD - 3) + ' Q' + (HOOFD + 3) + ',' + (hy - HOOFD - 4) + ' ' + (HOOFD + 2) + ',' + (hy + 13) + ' Z', '#3b2416', RAND);
    C(boven, 0, hy, HOOFD, o.huid, RAND);
    if (o.haar === 'hanenkam') R(boven, -4.6, hy - HOOFD - 10, 9.2, 22, 4.6, '#1a1a1a', RAND);
    else if (o.haar === 'kaal') E(boven, -8, hy - HOOFD * 0.68, 7, 3.5, '#ffffff', { opacity: 0.7 });
    else if (o.haar === 'lang') kortHaar(boven, 0, hy, HOOFD, '#3b2416');
    else kortHaar(boven, 0, hy, HOOFD, o.haar);
    if (o.haarband) R(boven, -HOOFD + 1, hy - HOOFD * 0.66, HOOFD * 2 - 2, 5, 2.5, o.haarband, RAND);
    gezicht(boven, 0, hy, HOOFD);
    if (o.spullen) o.spullen(boven, breed, g);
  }

  /* ---------- 4. Bijzondere poppetjes ---------- */
  function wielrenner(g) {   // helemaal geel op een tijdritfiets
    const GEEL = '#f5c518', HUID = HUID_LICHT;
    C(g, -26, -15, 14, '#2b2b2b', RAND); C(g, -26, -15, 11, 'none', { stroke: GEEL, 'stroke-width': 1.2, opacity: 0.8 }); C(g, -26, -15, 2.6, '#9aa5b1', RAND);
    C(g, 27, -15, 14, 'none', { stroke: '#1f1f1f', 'stroke-width': 3.6 }); C(g, 27, -15, 10, 'none', { stroke: '#2b2b2b', 'stroke-width': 4.5 });
    L(g, 'M27,-21.5 L27,-8.5 M20.5,-15 L33.5,-15', '#9aa5b1', 0.9); C(g, 27, -15, 2.6, '#9aa5b1', RAND);
    L(g, 'M-26,-15 L-9,-35 L17,-33 L27,-15', '#1f1f1f', 4.5); L(g, 'M-9,-35 L1,-15 L-26,-15', '#1f1f1f', 4); L(g, 'M17,-33 L1,-15', '#1f1f1f', 4.5);
    L(g, 'M-26,-15 L-9,-35 L17,-33', '#3a3a3a', 2.2);
    L(g, 'M17,-33 L19,-38 L33,-39', '#1f1f1f', 2.6);
    L(g, 'M-13,-38 L-4,-38', '#1f1f1f', 3.5);
    C(g, 1, -15, 4, '#2b2b2b', RAND);
    LR(g, 'M-6,-41 L9,-30 L3,-18', HUID, 4.8);
    LR(g, 'M-6,-41 L5,-33', GEEL, 6);
    E(g, 3, -16, 4.5, 2.4, GEEL, RAND);
    Pt(g, 'M-12,-38 Q-10,-47 2,-52 L18,-52 Q22,-49 18,-45 L2,-42 Q-4,-38 -6,-36 Z', GEEL, RAND);
    LR(g, 'M16,-49 L21,-40 L32,-41', GEEL, 4.6);
    C(g, 32, -41, 2.8, HUID, RAND);
    C(g, 24, -58, 13, HUID, RAND);
    Pt(g, 'M3,-63 Q6,-74 22,-73 Q36,-72 37,-60 L34,-57 Q24,-61 12,-60 Z', GEEL, RAND);
    Pt(g, 'M24,-62 Q32,-63 37,-60 L36,-56 Q30,-58 24,-57 Z', '#1f2937', RAND);
    C(g, 19, -53, 2.6, '#ff9aa2', { opacity: 0.6 });
    L(g, 'M26,-51 Q29,-49.5 32,-51', '#1f1f1f', 1.4);
  }
  function f1Coureur(g) {   // rode auto met grote gele helm
    R(g, -46, -32, 6, 20, 0, '#b51d1d', RAND); R(g, -50, -36, 15, 6, 2, '#d62828', RAND);
    Pt(g, 'M-44,-13 L-38,-21 L-8,-24 L14,-25 Q34,-21 48,-12 L48,-6 L-44,-6 Z', '#d62828', RAND);
    R(g, 32, -8, 18, 4, 1, '#b51d1d', RAND); R(g, -22, -17, 26, 3.5, 1.5, '#ffffff');
    C(g, -4, -36, 15, '#f5c518', RAND);
    Pt(g, 'M-4,-44 Q8,-44 10,-36 Q8,-30 -4,-30 Z', '#1f2937', RAND);
    L(g, 'M-18,-24 Q-4,-56 12,-26', '#1f1f1f', 2.5);
    C(g, -30, -6, 10, '#1f1f1f', RAND); C(g, -30, -6, 3.5, '#9aa5b1');
    C(g, 34, -6, 9, '#1f1f1f', RAND); C(g, 34, -6, 3, '#9aa5b1');
  }

  /* ---------- 5. Alle tien ----------
     id    = zelfde sleutel als de celebration (CELEB[id])
     team  = voorgestelde teamnaam
     hoofd = uitsnede (viewBox) voor de ronde avatar */
  const STANDAARD_HOOFD = '-27 -97 54 54';
  const LIJST = [
    { id: 'voet', naam: 'Voetballer', team: 'De Kniesliders', hoofd: STANDAARD_HOOFD,
      teken: g => poppetje(g, { huid: HUID_LICHT, shirt: '#ffffff', broek: '#1f2937', sokken: '#ffffff', haar: '#4a2f1d',
        romp: (b, w) => { R(b, -6, -41, 4, 20, 0, '#7cc4ec'); R(b, 2, -41, 4, 20, 0, '#7cc4ec'); R(b, -w / 2, -42, w, 22, 8, 'none', RAND); },
        spullen: (b, w, g2) => { C(g2, 29, -8, 8, '#ffffff', RAND); Pt(g2, 'M29,-12 L32,-9.5 L31,-6 L27,-6 L26,-9.5 Z', '#1f1f1f'); } }) },
    { id: 'wiel', naam: 'Wielrenner', team: 'De Wheelies', hoofd: '5 -79 40 40', teken: wielrenner },
    { id: 'f1', naam: 'F1-coureur', team: 'Pitstop Ploeg', hoofd: '-24 -57 40 40', teken: f1Coureur },
    { id: 'basket', naam: 'Basketballer', team: 'De Dunkers', hoofd: '-27 -101 54 54',
      teken: g => poppetje(g, { huid: HUID_DONKER, shirt: '#d62828', broek: '#d62828', broekHoogte: 13, schoenen: '#ffffff', breedte: 30, benenLengte: 17, haar: '#1a1a1a',
        spullen: (b, w) => { const x = w / 2 + 11; C(b, x, -26, 9, '#f08a24', RAND); L(b, 'M' + (x - 9) + ',-26 L' + (x + 9) + ',-26 M' + x + ',-35 L' + x + ',-17', '#7a3e0c', 1); } }) },
    { id: 'tennis', naam: 'Tennisser', team: 'De Smashers', hoofd: STANDAARD_HOOFD,
      teken: g => poppetje(g, { huid: HUID_GETINT, shirt: '#ffffff', broek: '#ffffff', schoenen: '#ffffff', haar: 'lang', haarband: '#e8412f', polsbandjes: true,
        spullen: (b, w) => { L(b, 'M' + (w / 2 + 3) + ',-25 L' + (w / 2 + 11) + ',-38', '#1f1f1f', 3);
          E(b, w / 2 + 15, -48, 7, 10, 'none', { stroke: '#1f9d63', 'stroke-width': 3, transform: 'rotate(25 ' + (w / 2 + 15) + ' -48)' }); } }) },
    { id: 'sprint', naam: 'Sprinter', team: 'De Raketten', hoofd: '-27 -103 54 54',
      teken: g => poppetje(g, { huid: HUID_DONKER, shirt: '#f5c518', broek: '#f5c518', broekHoogte: 8, schoenen: '#1e66d0', benenLengte: 19, breedte: 24, haar: '#1a1a1a' }) },
    { id: 'darts', naam: 'Darter', team: 'Bullseye Boys', hoofd: STANDAARD_HOOFD,
      teken: g => poppetje(g, { huid: HUID_LICHT, shirt: '#2fbf5a', mouw: '#2fbf5a', broek: '#2b2b2b', benen: '#2b2b2b', buik: true, breedte: 34, haar: 'kaal',
        spullen: (b, w) => { L(b, 'M' + (w / 2 + 3) + ',-26 L' + (w / 2 + 14) + ',-37', '#9aa5b1', 2.2); Pt(b, 'M' + (w / 2 + 12) + ',-39 L' + (w / 2 + 17) + ',-38 L' + (w / 2 + 14) + ',-34 Z', '#e8412f'); } }) },
    { id: 'golf', naam: 'Golfer', team: 'Hole-in-One', hoofd: STANDAARD_HOOFD,
      teken: g => poppetje(g, { huid: HUID_DONKER, shirt: '#d62828', mouw: '#d62828', benen: '#2b2b2b', broek: '#2b2b2b', schoenen: '#ffffff', haar: '#1a1a1a',
        romp: b => { R(b, -5, -43, 10, 5, 1.5, '#b51d1d', RAND); },
        spullen: (b, w, g2) => { L(g2, 'M' + (w / 2 + 3) + ',-24 L' + (w / 2 + 15) + ',-3', '#9aa5b1', 2.4); R(g2, w / 2 + 12, -5, 10, 4, 1.5, '#4b5563', RAND); } }) },
    { id: 'mma', naam: 'MMA-vechter', team: 'Kooiklimmers', hoofd: '-27 -99 54 54',
      teken: g => poppetje(g, { huid: HUID_LICHT, shirt: HUID_LICHT, broek: '#1f9d63', broekHoogte: 12, schoenen: HUID_LICHT, breedte: 28, haar: 'hanenkam', handschoenen: true,
        romp: (b, w) => { const T = '#2a4b6e';
          L(b, 'M-8,-37 Q0,-32 8,-37', T, 1.5); L(b, 'M-6,-31 Q0,-27 6,-31 M0,-35 L0,-25 M-4,-27 L0,-23 L4,-27', T, 1.4);
          L(b, 'M' + (-w / 2 - 3) + ',-38 q3,3 0,6 q-3,3 0,6', T, 1.4); L(b, 'M' + (w / 2 + 1) + ',-38 l3,3 l-3,3 l3,3', T, 1.4); } }) },
    { id: 'student', naam: 'Student', team: 'De Adtjes', hoofd: STANDAARD_HOOFD,
      teken: g => poppetje(g, { huid: HUID_LICHT, shirt: '#ffffff', mouw: '#ffffff', broek: '#3b5b8c', benen: '#3b5b8c', schoenen: '#5b3a1e', breedte: 28, haar: '#6b4423',
        romp: b => {
          R(b, -13, -24, 26, 3.5, 1.5, '#5b3a1e', RAND);                       // riem
          R(b, -2.5, -24.5, 5, 4.5, 1, '#c9a35a', RAND);                       // gesp
          Pt(b, 'M-7,-42 L0,-36 L-3,-42 Z', '#ffffff', RAND);                   // kraag links
          Pt(b, 'M7,-42 L0,-36 L3,-42 Z', '#ffffff', RAND);                     // kraag rechts
          Pt(b, 'M-2.6,-39 L2.6,-39 L1.6,-36 L-1.6,-36 Z', '#1e3a8a', RAND);    // knoop stropdas
          Pt(b, 'M-1.6,-36 L1.6,-36 L3,-26 L0,-23 L-3,-26 Z', '#1e3a8a', RAND); // stropdas
        },
        spullen: (b, w) => {                                                   // pul bier in de rechterhand
          const x = w / 2 + 6;
          R(b, x - 5, -36, 11, 15, 2, '#f5b512', RAND);
          R(b, x - 5, -37, 11, 4, 2, '#ffffff', RAND);
          L(b, 'M' + (x + 6) + ',-32 Q' + (x + 10) + ',-29 ' + (x + 6) + ',-25', '#1f1f1f', 1.6);
        } }) }
  ];

  function zoek(id) { return LIJST.find(p => p.id === id) || LIJST[0]; }

  // Tekent het hele poppetje in groep g (voeten op 0,0)
  function teken(id, g) { zoek(id).teken(g); }

  // Maakt een losse <svg> met alleen het hoofd, voor de ronde avatar
  function avatar(id, grootte) {
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', zoek(id).hoofd);
    svg.setAttribute('width', grootte);
    svg.setAttribute('height', grootte);
    svg.setAttribute('aria-hidden', 'true');
    teken(id, svg);
    return svg;
  }

  return { LIJST: LIJST, zoek: zoek, teken: teken, avatar: avatar };
})();
