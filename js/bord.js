/* =========================================================
   SPELBORD (2.5D stadion)
   Overgenomen uit bord.html, iets steiler bekeken zodat het
   het telefoonscherm vult (tekenvlak 390 x 690).
   Gebruik:  Bord.teken(svg, { N, hoeken, geclaimd, teams })
   ========================================================= */
const Bord = (function () {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const BREED = 390, HOOG = 690;

  /* ---------- 1. Perspectief ----------
     u = links-rechts in veldmeters (0..68), v = van je eigen doel af (0..105),
     e = hoogte. P() zet zo'n punt om naar een plek op het scherm. */
  const D = 2.15;   // hoeveel kleiner de verre kant is dan de dichtbije kant
  const Y0 = 640;   // schermhoogte van de dichtbije rand
  const K = 4.4;    // pixels per veldmeter (dichtbij)
  const CX = 195;   // midden van het scherm
  const H = (150 * D - Y0) / (D - 1);   // horizon, zodat de verre kant op y=150 valt
  function P(u, v, e) {
    e = e || 0;
    const t = (v + 5) / 115;            // 0 = dichtbij, 1 = ver weg
    const s = 1 / (1 + t * (D - 1));    // schaal: 1 dichtbij, kleiner ver weg
    return { x: CX + (u - 34) * K * s, y: H + (Y0 - H) * s - e * K * s, s: s };
  }

  /* ---------- 2. Tekenhulpjes ---------- */
  function el(tag, attrs, ouder) {
    const n = document.createElementNS(SVGNS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    ouder.appendChild(n);
    return n;
  }
  const punten = l => l.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ');
  const veelhoek = (g, l, attrs) => el('polygon', Object.assign({ points: punten(l) }, attrs), g);
  const vlak = (g, u1, v1, u2, v2, attrs, e) => veelhoek(g, [P(u1, v1, e), P(u2, v1, e), P(u2, v2, e), P(u1, v2, e)], attrs);
  const lijn = (g, a, b, attrs) => el('line', Object.assign({ x1: a.x.toFixed(1), y1: a.y.toFixed(1), x2: b.x.toFixed(1), y2: b.y.toFixed(1), 'stroke-linecap': 'round' }, attrs), g);

  /* ---------- 3. Stadion (wordt één keer getekend) ---------- */
  function tekenStadion(g) {
    let zaad = 7;
    const toeval = () => { zaad = (zaad * 9301 + 49297) % 233280; return zaad / 233280; };
    const kleuren = ['#e85d4a', '#f5c518', '#7cc4ec', '#ffffff', '#9b6dd6', '#f29e4c', '#5fd38d', '#ff7eb6'];
    el('rect', { x: -200, y: -400, width: BREED + 400, height: HOOG + 800, fill: '#0f1e33' }, g);
    for (let i = 0; i < 40; i++) {
      el('circle', { cx: (toeval() * 380 + 5).toFixed(1), cy: (toeval() * 90 + 4).toFixed(1), r: (toeval() * 0.8 + 0.3).toFixed(2), fill: '#ffffff', opacity: 0.6 }, g);
    }
    // Tribune: 6 treden in een U (links, achter, rechts), vol publiek
    const DICHTBIJ = -20, STAP = 1.7, DIEPTE = 3;
    const uVorm = (uL, vA, uR, e) => [P(uL, DICHTBIJ, e), P(uL, vA, e), P(uR, vA, e), P(uR, DICHTBIJ, e)];
    for (let i = 5; i >= 0; i--) {
      const o = i * DIEPTE, e = i * STAP;
      const bL = -13 - o, bR = 81 + o, bA = 115 + o, uL = bL - DIEPTE, uR = bR + DIEPTE, uA = bA + DIEPTE;
      if (i > 0) veelhoek(g, uVorm(bL, bA, bR, e).concat(uVorm(bL, bA, bR, e - STAP).reverse()), { fill: '#1b2a40' });
      veelhoek(g, uVorm(uL, uA, uR, e).concat(uVorm(bL, bA, bR, e).reverse()), { fill: i % 2 ? '#33496a' : '#2b405e' });
      const mL = (bL + uL) / 2, mR = (bR + uR) / 2, mA = (bA + uA) / 2, fe = e + 0.7, fans = [];
      for (let v = DICHTBIJ + 1; v < mA; v += 3.4) { fans.push(P(mL, v + (i % 2) * 1.7, fe)); fans.push(P(mR, v + (i % 2) * 1.7, fe)); }
      for (let u = mL + 2; u < mR - 1; u += 2.8) fans.push(P(u + (i % 2) * 1.4, mA, fe));
      fans.forEach(p => el('circle', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: Math.max(1, 2.6 * p.s).toFixed(2), fill: kleuren[Math.floor(toeval() * kleuren.length)] }, g));
    }
    // Lichtmasten in de verre hoeken
    [[-31, 133], [99, 133]].forEach(m => {
      const voet = P(m[0], m[1], 10), top = P(m[0], m[1], 34);
      lijn(g, voet, top, { stroke: '#8796ab', 'stroke-width': 1.6 });
      el('rect', { x: (top.x - 6).toFixed(1), y: (top.y - 3).toFixed(1), width: 12, height: 6, fill: '#fffbe0', stroke: '#8796ab', 'stroke-width': 0.6 }, g);
    });
    // Rode baan, gras, gemaaide stroken en lijnen
    vlak(g, -10, -12, 78, 113, { fill: '#b8553a' });
    vlak(g, -1.5, -1.5, 69.5, 106.5, { fill: '#2f7d3b' });
    for (let i = 0; i < 10; i++) vlak(g, 0, i * 10.5, 68, (i + 1) * 10.5, { fill: i % 2 ? '#47a852' : '#3f9b4a' });
    const wit = { stroke: '#ffffff', 'stroke-width': 1.3, fill: 'none' };
    veelhoek(g, [P(0, 0), P(68, 0), P(68, 105), P(0, 105)], wit);
    lijn(g, P(0, 52.5), P(68, 52.5), wit);
    const cirkel = [];
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; cirkel.push(P(34 + 9.15 * Math.cos(a), 52.5 + 9.15 * Math.sin(a))); }
    veelhoek(g, cirkel, wit);
    vlak(g, 13.84, 0, 54.16, 16.5, wit); vlak(g, 13.84, 88.5, 54.16, 105, wit);
    vlak(g, 24.84, 0, 43.16, 5.5, wit); vlak(g, 24.84, 99.5, 43.16, 105, wit);
    tekenDoel(g, 105);
  }

  // Doel op afstand v (0 = jouw doel, 105 = het verre doel)
  function tekenDoel(g, v) {
    const a = P(30.34, v), b = P(37.66, v), h = 2.44 * K * a.s * 2.4;
    for (let i = 1; i < 6; i++) {
      const x = a.x + (b.x - a.x) * i / 6;
      lijn(g, { x: x, y: a.y - h }, { x: x, y: a.y }, { stroke: '#ffffff', 'stroke-width': 0.5, opacity: 0.6 });
    }
    lijn(g, { x: a.x, y: a.y - h / 2 }, { x: b.x, y: b.y - h / 2 }, { stroke: '#ffffff', 'stroke-width': 0.5, opacity: 0.6 });
    el('polyline', { points: punten([a, { x: a.x, y: a.y - h }, { x: b.x, y: b.y - h }, b]), stroke: '#ffffff', 'stroke-width': (2.2 * a.s + 0.6).toFixed(2), 'stroke-linecap': 'round', fill: 'none' }, g);
  }

  /* ---------- 4. Tegels verdelen ----------
     De route loopt linksom: start -> links onder -> linkerkant -> achterkant
     -> rechterkant -> rechts onder -> finish. Start, finish en de 4 standaard-
     hoeken liggen vast; de rest wordt eerlijk verdeeld naar de lengte van elk stuk. */
  const STUKKEN = [
    { lengte: 35.5, plek: a => ({ u: 30.5 - 35.5 * a, v: -5 }) },  // start -> hoek linksvoor
    { lengte: 115,  plek: a => ({ u: -5, v: -5 + 115 * a }) },      // linkerkant
    { lengte: 78,   plek: a => ({ u: -5 + 78 * a, v: 110 }) },      // achterkant
    { lengte: 115,  plek: a => ({ u: 73, v: 110 - 115 * a }) },     // rechterkant
    { lengte: 35.5, plek: a => ({ u: 73 - 35.5 * a, v: -5 }) }      // hoek rechtsvoor -> finish
  ];
  function verdeel(N, lengtes) {   // hoeveel tegels per stuk (grootste-rest-methode)
    const rest = N - 6, totaal = lengtes.reduce((s, x) => s + x, 0);
    const exact = lengtes.map(x => rest * x / totaal), aantal = exact.map(Math.floor);
    const over = rest - aantal.reduce((a, b) => a + b, 0);
    exact.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).slice(0, over).forEach(p => aantal[p[1]]++);
    return aantal;
  }
  function maakTegels(N) {
    const aantal = verdeel(N, STUKKEN.map(g => g.lengte));
    const tegels = [{ u: 30.5, v: -5 }], standaardHoeken = [];
    STUKKEN.forEach((g, k) => {
      for (let j = 1; j <= aantal[k]; j++) tegels.push(g.plek(j / (aantal[k] + 1)));
      if (k < 4) standaardHoeken.push(tegels.length);
      tegels.push(g.plek(1));
    });
    tegels.forEach((t, i) => t.nr = i);
    const kleinsteAfstand = Math.min(7, ...STUKKEN.map((g, k) => g.lengte / (aantal[k] + 1)));
    return { tegels: tegels, straal: Math.min(3.1, 0.44 * kleinsteAfstand), standaardHoeken: standaardHoeken };
  }

  /* ---------- 5. Pionnen ----------
     Elk poppetje wordt één keer in <defs> getekend en daarna
     met <use> hergebruikt; dat houdt het bord snel. */
  function zorgVoorDefs(svg) {
    if (svg.querySelector('#pop-voet')) return;
    const defs = el('defs', {}, svg);
    const ruit = el('pattern', { id: 'ruit', patternUnits: 'userSpaceOnUse', width: 6, height: 6 }, defs);
    el('rect', { width: 6, height: 6, fill: '#ffffff' }, ruit);
    el('rect', { width: 3, height: 3, fill: '#1f1f1f' }, ruit);
    el('rect', { x: 3, y: 3, width: 3, height: 3, fill: '#1f1f1f' }, ruit);
    Pop.LIJST.forEach(p => { const g = el('g', { id: 'pop-' + p.id }, defs); Pop.teken(p.id, g); });
  }
  function tekenPion(g, team, x, y, schaal) {
    const p = el('g', { transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + schaal.toFixed(3) + ')' }, g);
    el('ellipse', { cx: 0, cy: 0, rx: 24, ry: 9, fill: team.kleur, stroke: team.aan ? '#f5c518' : '#0a1220', 'stroke-width': team.aan ? 5 : 3.5 }, p);
    el('use', { href: '#pop-' + team.soort }, p);
    if (team.vlag) {   // voorlopig vlaggetje: deze ronde een hoek gehaald
      el('line', { x1: 30, y1: -4, x2: 30, y2: -70, stroke: '#ffffff', 'stroke-width': 4, 'stroke-linecap': 'round' }, p);
      el('path', { d: 'M31,-70 L58,-61 L31,-52 Z', fill: '#e8412f', stroke: '#1f1f1f', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, p);
    }
  }
  // Plekjes op één tegel als er meerdere teams staan
  function opstelling(n, r, ry) {
    if (n === 1) return [[0, 0]];
    if (n <= 3) return Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * r * 1.1, 0]);
    const uit = [], kolommen = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const rij = Math.floor(i / kolommen), kol = i % kolommen;
      uit.push([(kol - (kolommen - 1) / 2) * r * 0.9 + rij * r * 0.3, (rij - 0.5) * ry * 1.6]);
    }
    return uit;
  }

  /* ---------- 6. Het hele bord tekenen ----------
     opties.N         aantal tegels
     opties.hoeken    tegelnummers die een hoek zijn
     opties.geclaimd  { tegelnummer: teamkleur } voor gewonnen hoeken
     opties.teams     [{ tegel, soort, kleur, aan, vlag }] */
  function teken(svg, opties) {
    svg.setAttribute('viewBox', '0 0 ' + BREED + ' ' + HOOG);
    zorgVoorDefs(svg);
    let achter = svg.querySelector('g.achtergrond'), voor = svg.querySelector('g.spelstand');
    if (!achter) { achter = el('g', { class: 'achtergrond' }, svg); tekenStadion(achter); }
    if (voor) voor.remove();
    voor = el('g', { class: 'spelstand' }, svg);

    const N = opties.N, res = maakTegels(N), tegels = res.tegels, straal = res.straal;
    const hoeken = opties.hoeken || res.standaardHoeken, geclaimd = opties.geclaimd || {};
    const pionMaat = Math.max(0.65, Math.min(1, straal / 3.1));   // kleiner bij veel tegels (maar niet te klein)
    tegels.forEach(t => {
      t.soort = t.nr === 0 ? 'start' : t.nr === N - 1 ? 'finish' : hoeken.indexOf(t.nr) >= 0 ? 'hoek' : 'gewoon';
      t.teams = [];
    });
    (opties.teams || []).filter(tm => !tm.verborgen).forEach(tm => tegels[Math.min(N - 1, Math.max(0, tm.tegel))].teams.push(tm));

    function tekenTegel(t) {
      const p = P(t.u, t.v);
      let r = straal * K * p.s;
      if (t.soort === 'hoek') r *= 1.2;
      if (t.soort === 'start' || t.soort === 'finish') r = Math.max(r, 2.6 * K * p.s);
      const ry = r * 0.55;
      el('ellipse', { cx: p.x.toFixed(1), cy: (p.y + 2 * p.s).toFixed(1), rx: r.toFixed(1), ry: ry.toFixed(1), fill: '#000000', opacity: 0.3 }, voor);
      let vulling = t.nr % 2 ? '#f6eedb' : '#e7d8b4', rand = '#9c8250';
      if (t.soort === 'hoek') { vulling = '#f5c518'; rand = '#9c7a0a'; }
      if (t.soort === 'start') { vulling = '#2fbf5a'; rand = '#1d7a39'; }
      if (t.soort === 'finish') { vulling = 'url(#ruit)'; rand = '#1f1f1f'; }
      el('ellipse', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), rx: r.toFixed(1), ry: ry.toFixed(1), fill: vulling, stroke: rand, 'stroke-width': 0.9 }, voor);
      if (t.soort !== 'finish') el('ellipse', { cx: p.x.toFixed(1), cy: (p.y - ry * 0.25).toFixed(1), rx: (r * 0.6).toFixed(1), ry: (ry * 0.42).toFixed(1), fill: '#ffffff', opacity: 0.25 }, voor);
      if (t.soort === 'start' && !t.teams.length) {
        el('polygon', { points: (p.x + 5) + ',' + (p.y - 3) + ' ' + (p.x - 6) + ',' + p.y + ' ' + (p.x + 5) + ',' + (p.y + 3), fill: '#ffffff' }, voor);
      }
      if (t.soort === 'hoek') {   // hoekvlag; een gewonnen hoek krijgt de kleur van de winnaar
        const h = 26 * p.s + 8, fw = 10 * p.s + 4;
        lijn(voor, p, { x: p.x, y: p.y - h }, { stroke: '#ffffff', 'stroke-width': 1.4 });
        veelhoek(voor, [{ x: p.x, y: p.y - h }, { x: p.x + fw, y: p.y - h + fw * 0.4 }, { x: p.x, y: p.y - h + fw * 0.8 }],
                 { fill: geclaimd[t.nr] || '#e8412f', stroke: '#1f1f1f', 'stroke-width': 0.6 });
      }
      if (t.teams.length) {
        const n = t.teams.length, plekken = opstelling(n, r, ry);
        const basis = Math.max(0.26, p.s * 0.45) * pionMaat * (n > 1 ? 0.8 : 1);
        t.teams.map((tm, i) => ({ tm: tm, x: p.x + plekken[i][0], y: p.y + plekken[i][1] }))
          .sort((a, b) => a.y - b.y || (a.tm.aan ? 1 : 0) - (b.tm.aan ? 1 : 0))
          .forEach(q => tekenPion(voor, q.tm, q.x, q.y, basis * (q.tm.aan ? 1.15 : 1)));
      }
    }
    // Van ver naar dichtbij tekenen, zodat dichtbije dingen ervoor staan
    const gesorteerd = tegels.slice().sort((a, b) => b.v - a.v || a.nr - b.nr);
    gesorteerd.filter(t => t.v > 0).forEach(tekenTegel);
    tekenDoel(voor, 0);
    gesorteerd.filter(t => t.v <= 0).forEach(tekenTegel);
  }


  /* ---------- 7. Vloeiend lopen ----------
     De pion loopt in één beweging over de tegels: rustig op gang komen,
     een klein hupje per tegel, een beetje heen-en-weer wiebelen, en
     rustig afremmen. Daarna wordt het bord weer normaal getekend.
     opties = zelfde als bij teken(); team = de pion die loopt. */
  function loop(svg, opties, team, van, naar) {
    return new Promise(klaar => {
      const N = opties.N, res = maakTegels(N), tegels = res.tegels;
      van = Math.min(N - 1, van); naar = Math.min(N - 1, naar);
      const stappen = naar - van;
      if (stappen <= 0) { klaar(); return; }
      const pionMaat = Math.max(0.65, Math.min(1, res.straal / 3.1));
      // bord tekenen zonder deze pion, de lopende pion komt er los bovenop
      teken(svg, Object.assign({}, opties, { teams: opties.teams.map(t => t === team ? Object.assign({}, t, { verborgen: true }) : t) }));
      const laag = el('g', {}, svg.querySelector('g.spelstand'));
      const perTegel = stappen > 12 ? 190 : 280;            // milliseconden per tegel
      const duur = perTegel * stappen;
      const zacht = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;   // rustig begin en eind
      const begin = performance.now();
      function beeld(nu) {
        const f = Math.min(1, (nu - begin) / duur);
        const pos = van + zacht(f) * stappen;                 // waar op de route (bijv. 3.4 = tussen tegel 3 en 4)
        const i = Math.min(N - 2, Math.floor(pos)), deel = pos - i;
        const a = tegels[i], c = tegels[i + 1];
        const p = P(a.u + (c.u - a.u) * deel, a.v + (c.v - a.v) * deel);   // tussenpunt in veldmeters, dus perspectief klopt
        const hup = Math.sin(Math.PI * (pos - Math.floor(pos))) * 7 * p.s; // hupje per tegel
        const wiebel = Math.sin(Math.PI * pos) * 6;                          // links-rechts wiebelen
        const schaal = Math.max(0.26, p.s * 0.45) * pionMaat * 1.15;
        laag.innerHTML = '';
        el('ellipse', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), rx: (24 * schaal * (1 - hup / 40)).toFixed(1), ry: (9 * schaal).toFixed(1), fill: '#000000', opacity: 0.3 }, laag);
        const g = el('g', { transform: 'translate(' + p.x.toFixed(1) + ' ' + (p.y - hup).toFixed(1) + ') rotate(' + wiebel.toFixed(1) + ')' }, laag);
        tekenPion(g, team, 0, 0, schaal);
        if (f < 1) requestAnimationFrame(beeld);
        else klaar();
      }
      requestAnimationFrame(beeld);
    });
  }

  // aantal tegels per zijde, zodat het hoekenbaantje bij Regels precies gelijk loopt met het bord
  function perZijde(N) { return verdeel(N, STUKKEN.map(g => g.lengte)); }

  return { teken: teken, loop: loop, maakTegels: maakTegels, perZijde: perZijde };
})();
