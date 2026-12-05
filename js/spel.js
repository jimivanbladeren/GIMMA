/* =========================================================
   GIMMA – SPELLOGICA
   Volgorde: Teams -> Categorieën -> Regels -> (Beurt -> Kaartje
   -> Uitslag -> bord) x rondes. Aan het eind van elke ronde
   wordt de hoekregel bekeken en volgen de celebrations.
   ========================================================= */
(function () {

  /* ---------- 0. Kleine hulpjes ---------- */
  const $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wacht = ms => new Promise(klaar => setTimeout(klaar, ms));
  const TEAMKLEUREN = ['#2f8fc4', '#2fbf5a', '#e85d4a', '#9b6dd6', '#f29e4c', '#ff7eb6', '#14b8a6', '#e9eef5'];
  const VINK = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';

  function bewaar(sleutel, waarde) { try { localStorage.setItem(sleutel, JSON.stringify(waarde)); } catch (e) { /* opslag niet beschikbaar */ } }
  function lees(sleutel) { try { return JSON.parse(localStorage.getItem(sleutel)); } catch (e) { return null; } }
  function wis(sleutel) { try { localStorage.removeItem(sleutel); } catch (e) { /* niets */ } }

  function toonScherm(naam) {
    document.querySelectorAll('.scherm').forEach(s => s.classList.toggle('aan', s.id === 's-' + naam));
    window.scrollTo(0, 0);
  }
  let meldingKlok = null;
  function melding(tekst) {
    const m = $('melding');
    m.textContent = tekst;
    m.classList.add('aan');
    clearTimeout(meldingKlok);
    meldingKlok = setTimeout(() => m.classList.remove('aan'), 2600);
  }
  function zetFout(id, tekst) { $(id).textContent = tekst || ''; $(id).classList.toggle('aan', !!tekst); }
  function avatarIn(doel, team, grootte) {
    doel.innerHTML = '';
    doel.style.background = team.kleur;
    doel.appendChild(Pop.avatar(team.soort, grootte));
  }

  /* ---------- 1. Instellingen (blijven bewaard op deze telefoon) ---------- */
  let DATA = [];        // categorieën met namen, uit de CSV's
  let IN = null;        // instellingen
  let SPEL = null;      // lopend spel

  function nieuwTeam(i, bezet) {
    const vrij = Pop.LIJST.filter(p => bezet.indexOf(p.id) < 0);
    const pop = vrij[0] || Pop.LIJST[i % Pop.LIJST.length];
    const vrijeKleur = TEAMKLEUREN.find(k => !IN || IN.teams.every(t => t.kleur !== k)) || TEAMKLEUREN[i % 8];
    return { naam: '', soort: pop.id, kleur: vrijeKleur, spelers: [] };
  }
  function standaardInstellingen() {
    IN = { teams: [], keuze: {}, namen: 5, tijd: 30, tegels: 30, hoeken: null, geluid: true };
    IN.teams.push(nieuwTeam(0, []));
    IN.teams.push(nieuwTeam(1, IN.teams.map(t => t.soort)));
    DATA.forEach(g => g.categorieen.forEach(c => { IN.keuze[c.id] = beschikbareNiveaus(c).slice(0, 2); }));
  }
  function beschikbareNiveaus(cat) { return Object.keys(cat.namen).map(Number).filter(n => cat.namen[n].length).sort(); }
  function bewaarIn() { bewaar('gimma-instellingen', IN); }

  /* ---------- 2. Scherm 1: Teams ---------- */
  function tekenTeams() {
    const box = $('teams');
    box.innerHTML = '';
    IN.teams.forEach((team, i) => {
      const kaart = document.createElement('div');
      kaart.className = 'team';
      kaart.innerHTML =
        '<div class="teamrij">' +
          '<div class="avatar"></div>' +
          '<input aria-label="Naam team ' + (i + 1) + '" placeholder="Team ' + (i + 1) + '" maxlength="24" value="' + esc(team.naam) + '">' +
          '<button class="wissel">Wissel</button>' +
          (IN.teams.length > 1 ? '<button class="weg" aria-label="Verwijder team">×</button>' : '') +
        '</div>' +
        '<div class="spelers"></div>';
      avatarIn(kaart.querySelector('.avatar'), team, 40);
      const invoer = kaart.querySelector('input');
      invoer.addEventListener('input', () => { team.naam = invoer.value; bewaarIn(); });
      // Wissel: volgend poppetje dat nog niet bij een ander team hoort
      kaart.querySelector('.wissel').addEventListener('click', () => {
        const bezet = IN.teams.filter(t => t !== team).map(t => t.soort);
        let k = Pop.LIJST.findIndex(p => p.id === team.soort);
        do { k = (k + 1) % Pop.LIJST.length; } while (bezet.indexOf(Pop.LIJST[k].id) >= 0);
        team.soort = Pop.LIJST[k].id;
        bewaarIn(); tekenTeams();
      });
      const weg = kaart.querySelector('.weg');
      if (weg) weg.addEventListener('click', () => { IN.teams.splice(i, 1); bewaarIn(); tekenTeams(); });
      tekenSpelers(kaart.querySelector('.spelers'), team);
      box.appendChild(kaart);
    });
    const knop = $('teamErbij');
    knop.innerHTML = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f5c518" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' +
      'Team toevoegen <span>(' + IN.teams.length + ' van 8)</span>';
    knop.disabled = IN.teams.length >= 8;
    knop.style.opacity = knop.disabled ? 0.4 : 1;
  }
  function tekenSpelers(box, team) {
    box.innerHTML = '';
    team.spelers.forEach((naam, j) => {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.innerHTML = esc(naam) + '<button aria-label="Verwijder ' + esc(naam) + '">×</button>';
      chip.querySelector('button').addEventListener('click', () => { team.spelers.splice(j, 1); bewaarIn(); tekenSpelers(box, team); });
      box.appendChild(chip);
    });
    const plus = document.createElement('button');
    plus.className = 'nieuwespeler';
    plus.textContent = '+ Speler';
    plus.addEventListener('click', () => {
      // de knop wordt een invulveld; Enter of wegtikken voegt de speler toe
      const veld = document.createElement('input');
      veld.className = 'spelerinvoer'; veld.placeholder = 'Naam'; veld.maxLength = 20; veld.setAttribute('aria-label', 'Naam speler');
      let klaar = false;
      const voegToe = () => {
        if (klaar) return; klaar = true;
        const naam = veld.value.trim();
        if (naam) { team.spelers.push(naam); bewaarIn(); }
        tekenSpelers(box, team);
        if (naam) box.querySelector('.nieuwespeler').click();   // meteen de volgende naam kunnen typen
      };
      veld.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); voegToe(); } });
      veld.addEventListener('blur', () => { if (!klaar) { klaar = true; const naam = veld.value.trim(); if (naam) { team.spelers.push(naam); bewaarIn(); } tekenSpelers(box, team); } });
      plus.replaceWith(veld);
      veld.focus();
    });
    box.appendChild(plus);
  }
  $('teamErbij').addEventListener('click', () => {
    if (IN.teams.length >= 8) return;
    IN.teams.push(nieuwTeam(IN.teams.length, IN.teams.map(t => t.soort)));
    bewaarIn(); tekenTeams();
  });

  /* ---------- 3. Scherm 2: Categorieën ---------- */
  function tekenVrijgeven() {
    const aantal = gebruikteNamen().length, knop = $('vrijgeven');
    knop.dataset.zeker = '';
    knop.style.borderColor = '';
    knop.disabled = aantal === 0;
    knop.style.opacity = aantal ? 1 : 0.4;
    knop.textContent = aantal ? 'Alle namen weer vrijgeven (' + aantal + ' al geweest)' : 'Nog geen namen geweest';
  }
  $('vrijgeven').addEventListener('click', () => {
    const knop = $('vrijgeven');
    if (knop.dataset.zeker !== 'ja') { knop.dataset.zeker = 'ja'; knop.textContent = 'Zeker? Tik nog een keer'; knop.style.borderColor = '#e8412f'; return; }
    geefNamenVrij();
    tekenVrijgeven();
  });
  function tekenCats() {
    tekenVrijgeven();
    const box = $('cats');
    box.innerHTML = '';
    DATA.forEach(groep => {
      const g = document.createElement('div');
      g.className = 'groep';
      g.innerHTML = '<div class="groepkop">' + esc(groep.titel) + '</div>';
      groep.categorieen.forEach(cat => {
        const gekozen = IN.keuze[cat.id] = (IN.keuze[cat.id] || []).filter(n => cat.namen[n] && cat.namen[n].length);
        const aan = gekozen.length > 0, beschikbaar = beschikbareNiveaus(cat);
        const rij = document.createElement('div');
        rij.className = 'cat' + (aan ? ' aan' : '');
        rij.innerHTML =
          '<button class="vink" aria-label="' + (aan ? 'Zet ' + esc(cat.naam) + ' uit' : 'Kies ' + esc(cat.naam)) + '" style="color:#141414">' + (aan ? VINK : '') + '</button>' +
          '<span class="catnaam">' + esc(cat.naam) + '</span><div class="niveaus"></div>';
        rij.querySelector('.vink').addEventListener('click', () => {
          IN.keuze[cat.id] = aan ? [] : beschikbaar.slice(0, 2);
          bewaarIn(); tekenCats();
        });
        const niv = rij.querySelector('.niveaus');
        const hoogste = Math.max(4, ...beschikbaar);
        for (let n = 1; n <= hoogste; n++) {
          const b = document.createElement('button');
          const geen = beschikbaar.indexOf(n) < 0, gepakt = gekozen.indexOf(n) >= 0;
          b.textContent = n;
          b.disabled = geen;
          if (gepakt) b.classList.add('aan');
          b.setAttribute('aria-pressed', gepakt ? 'true' : 'false');
          b.setAttribute('aria-label', 'Niveau ' + n + (geen ? ' (geen namen)' : ''));
          b.addEventListener('click', () => {
            IN.keuze[cat.id] = gepakt ? gekozen.filter(x => x !== n) : gekozen.concat([n]).sort();
            bewaarIn(); tekenCats();
          });
          niv.appendChild(b);
        }
        g.appendChild(rij);
      });
      box.appendChild(g);
    });
  }

  /* ---------- 4. Scherm 3: Regels ----------
     De baan loopt linksom rond het veld. Start en finish liggen naast elkaar
     onderaan in het midden, de 4 standaardhoeken precies op de hoeken. */
  function baan(N, breed, hoog) {
    const x0 = 24, x1 = breed - 24, y0 = 24, y1 = hoog - 26, cx = (x0 + x1) / 2;
    const omtrek = 2 * (x1 - x0) + 2 * (y1 - y0);
    const half = Math.min(14, omtrek / N / 2);
    const S = [cx - half, cx + half];
    const stukken = [
      { van: [S[0], y1], naar: [x0, y1] }, { van: [x0, y1], naar: [x0, y0] }, { van: [x0, y0], naar: [x1, y0] },
      { van: [x1, y0], naar: [x1, y1] }, { van: [x1, y1], naar: [S[1], y1] }
    ];
    stukken.forEach(k => { k.len = Math.hypot(k.naar[0] - k.van[0], k.naar[1] - k.van[1]); });
    const aantal = Bord.perZijde(N);   // zelfde verdeling als op het echte bord
    const tegels = [[S[0], y1]], standaard = [];
    let kleinste = 2 * half;
    stukken.forEach((k, i) => {
      const n = aantal[i];
      kleinste = Math.min(kleinste, k.len / (n + 1));
      for (let j = 1; j <= n; j++) { const f = j / (n + 1); tegels.push([k.van[0] + (k.naar[0] - k.van[0]) * f, k.van[1] + (k.naar[1] - k.van[1]) * f]); }
      if (i < 4) { standaard.push(tegels.length); tegels.push(k.naar); }
    });
    tegels.push([S[1], y1]);
    return { tegels: tegels, stap: kleinste, standaard: standaard };
  }
  function hoekenNu() {
    if (IN.hoeken) return IN.hoeken.filter(h => h > 0 && h < IN.tegels - 1);
    return Bord.maakTegels(IN.tegels).standaardHoeken;
  }
  function tekenRegels() {
    $('r-namen').value = IN.namen; $('o-namen').textContent = IN.namen;
    $('r-tijd').value = IN.tijd; $('o-tijd').textContent = IN.tijd + ' sec';
    $('r-tegels').value = IN.tegels; $('o-tegels').textContent = IN.tegels;
    tekenBaan();
  }
  function tekenBaan() {
    const vak = $('baan');
    vak.querySelectorAll('button').forEach(b => b.remove());
    const N = IN.tegels, b = baan(N, vak.clientWidth || 318, vak.clientHeight || 270), hoeken = hoekenNu();
    const r = Math.max(3.5, Math.min(16, b.stap * 0.47)), maat = r * 2;
    $('o-hoeken').textContent = hoeken.length + (hoeken.length === 1 ? ' hoek' : ' hoeken') + ' gekozen';
    const knoppen = b.tegels.map((p, i) => {
      const start = i === 0, finish = i === N - 1, gekozen = hoeken.indexOf(i) >= 0;
      const knop = document.createElement('button');
      knop.setAttribute('aria-label', start ? 'Start' : finish ? 'Finish' : 'Tegel ' + (i + 1) + (gekozen ? ', hoek' : ''));
      knop.setAttribute('aria-pressed', gekozen ? 'true' : 'false');
      knop.disabled = start || finish;
      const vulling = start ? '#2fbf5a' : finish ? 'repeating-conic-gradient(#1f1f1f 0 25%, #ffffff 0 50%) 0 0 / 8px 8px' : gekozen ? '#f5c518' : (i % 2 ? '#f6eedb' : '#e7d8b4');
      knop.style.cssText = 'left:' + (p[0] - maat / 2).toFixed(1) + 'px;top:' + (p[1] - maat / 2).toFixed(1) + 'px;width:' + maat.toFixed(1) + 'px;height:' + maat.toFixed(1) +
        'px;background:' + vulling + ';border:' + (gekozen ? '2px solid #0a1220' : '1.5px solid #6b5530') + ';box-shadow:' + (gekozen ? '0 0 0 2px #e8412f' : 'none');
      if (gekozen && maat >= 18) knop.innerHTML = '<svg aria-hidden="true" width="12" height="14" viewBox="0 0 22 26" style="display:block;margin:auto"><line x1="4" y1="2" x2="4" y2="25" stroke="#1f1f1f" stroke-width="3" stroke-linecap="round"/><path d="M5 3 L19 7 L5 12 Z" fill="#e8412f" stroke="#1f1f1f" stroke-width="1.5" stroke-linejoin="round"/></svg>';
      knop.addEventListener('click', () => {
        const h = hoekenNu().slice(), k = h.indexOf(i);
        if (k >= 0) h.splice(k, 1); else h.push(i);
        IN.hoeken = h.sort((a, c) => a - c);
        bewaarIn(); tekenBaan();
      });
      return { knop: knop, gekozen: gekozen };
    });
    // gekozen hoeken als laatste, zodat ze bovenop hun buren liggen
    knoppen.filter(k => !k.gekozen).concat(knoppen.filter(k => k.gekozen)).forEach(k => vak.appendChild(k.knop));
  }
  $('r-namen').addEventListener('input', e => { IN.namen = Number(e.target.value); $('o-namen').textContent = IN.namen; bewaarIn(); });
  $('r-tijd').addEventListener('input', e => { IN.tijd = Number(e.target.value); $('o-tijd').textContent = IN.tijd + ' sec'; bewaarIn(); });
  $('r-tegels').addEventListener('input', e => { IN.tegels = Number(e.target.value); IN.hoeken = null; $('o-tegels').textContent = IN.tegels; bewaarIn(); tekenBaan(); });
  window.addEventListener('resize', () => { if ($('s-regels').classList.contains('aan')) tekenBaan(); });
  // − en + knoppen: zet de balk 1 lager of hoger, binnen min en max
  document.querySelectorAll('.pm').forEach(knop => {
    knop.addEventListener('click', () => {
      const schuif = $(knop.dataset.voor);
      const nieuw = Number(schuif.value) + Number(knop.dataset.stap);
      schuif.value = Math.min(Number(schuif.max), Math.max(Number(schuif.min), nieuw));
      // laat de bestaande input-listeners de rest doen (tonen, opslaan, tekenen)
      schuif.dispatchEvent(new Event('input'));
    });
  });

  /* ---------- 5. Wisselen tussen de setup-schermen ---------- */
  function controleerTeams() {
    if (!IN.teams.length) return 'Voeg minstens één team toe.';
    IN.teams.forEach((t, i) => { t.naam = (t.naam || '').trim(); });
    return '';
  }
  function namenInPot() {
    let totaal = 0;
    DATA.forEach(g => g.categorieen.forEach(c => (IN.keuze[c.id] || []).forEach(n => { totaal += (c.namen[n] || []).length; })));
    return totaal;
  }
  function controleerCats() {
    const totaal = namenInPot();
    if (!totaal) return 'Kies minstens één categorie met een niveau.';
    if (totaal < IN.namen) return 'Er zitten maar ' + totaal + ' namen in de pot; kies meer categorieën of minder namen per kaartje.';
    return '';
  }
  function gaNaar(naam) {
    zetFout('teamFout'); zetFout('catFout'); zetFout('regelFout');
    if (naam !== 'teams') { const f = controleerTeams(); if (f) { zetFout('teamFout', f); toonScherm('teams'); return; } }
    if (naam === 'regels') { const f = controleerCats(); if (f) { tekenCats(); zetFout('catFout', f); toonScherm('cats'); return; } }
    if (naam === 'teams') tekenTeams();
    if (naam === 'cats') tekenCats();
    toonScherm(naam);
    if (naam === 'regels') tekenRegels();
  }
  document.querySelectorAll('[data-naar]').forEach(b => b.addEventListener('click', () => gaNaar(b.dataset.naar)));

  /* ---------- 6. Spel starten ---------- */
  let pot = null;
  /* Gebruikte namen worden op deze telefoon bewaard, over alle potjes heen.
     Een naam komt pas terug als alle namen van dat niveau geweest zijn. */
  function gebruikteNamen() { return lees('gimma-gebruikt') || []; }
  function bewaarGebruikt() { if (pot) bewaar('gimma-gebruikt', pot.gebruikt()); }
  function maakSpelPot() { pot = Data.maakPot(DATA, SPEL.keuze, gebruikteNamen()); }
  function geefNamenVrij() { wis('gimma-gebruikt'); if (SPEL) maakSpelPot(); }
  $('aftrap').addEventListener('click', () => {
    const f = controleerTeams() || controleerCats();
    if (f) { zetFout('regelFout', f); return; }
    SPEL = {
      N: IN.tegels,
      hoeken: hoekenNu().slice().sort((a, b) => a - b),
      namen: IN.namen, tijd: IN.tijd,
      keuze: JSON.parse(JSON.stringify(IN.keuze)),
      teams: IN.teams.map((t, i) => ({ naam: t.naam.trim() || 'Team ' + (i + 1), soort: t.soort, kleur: t.kleur, spelers: t.spelers.slice(), pos: 0, uitlegger: 0 })),
      beurt: 0, ronde: 1,
      rondeGoed: {},        // team -> aantal goed deze ronde
      geclaimd: {},         // tegelnummer -> team dat de hoek won
      gelijk: [],           // [{ tegel, teams }] gelijkstand die de volgende ronde beslist
      klaar: false
    };
    maakSpelPot();
    bewaarSpel();
    houdSchermAan();
    toonBeurt();
  });
  function bewaarSpel() { if (SPEL) bewaar('gimma-spel', SPEL); }

  // Scherm niet laten uitgaan tijdens het spel (als de telefoon dat toestaat)
  let schermSlot = null;
  async function houdSchermAan() {
    try { if ('wakeLock' in navigator && !schermSlot) { schermSlot = await navigator.wakeLock.request('screen'); schermSlot.addEventListener('release', () => { schermSlot = null; }); } } catch (e) { /* niet erg */ }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && SPEL && !SPEL.klaar) houdSchermAan(); });

  /* ---------- 7. Het bord ---------- */
  function mijlpalen() { return SPEL.hoeken.concat([SPEL.N - 1]); }
  function heeftVlag(team) {   // voorlopig vlaggetje: staat op of voorbij een nog niet gewonnen hoek
    return mijlpalen().some(m => SPEL.geclaimd[m] === undefined && team.pos >= m);
  }
  function bordOpties(actief) {
    const geclaimd = {};
    Object.keys(SPEL.geclaimd).forEach(t => { geclaimd[t] = SPEL.teams[SPEL.geclaimd[t]].kleur; });
    return {
      N: SPEL.N, hoeken: SPEL.hoeken, geclaimd: geclaimd,
      teams: SPEL.teams.map((t, i) => ({ tegel: Math.min(t.pos, SPEL.N - 1), soort: t.soort, kleur: t.kleur, aan: i === actief, vlag: heeftVlag(t) }))
    };
  }
  function tekenBord(actief) { Bord.teken($('bord'), bordOpties(actief)); }
  function uitlegger(team) { return team.spelers.length ? team.spelers[team.uitlegger % team.spelers.length] : null; }
  function toonBeurt() {
    const team = SPEL.teams[SPEL.beurt];
    toonScherm('beurt');
    tekenBord(SPEL.beurt);
    $('ronde').textContent = 'Ronde ' + SPEL.ronde;
    avatarIn($('beurtAvatar'), team, 48);
    const wie = uitlegger(team);
    $('beurtTeam').textContent = wie ? team.naam : '';
    $('beurtWie').textContent = wie ? wie + ' legt uit' : team.naam;
    $('startBeurt').innerHTML = 'Start beurt <small>(' + SPEL.tijd + ' sec)</small>';
    $('startBeurt').disabled = false;
  }

  /* ---------- 8. Het kaartje met de timer ---------- */
  let kaart = [], goed = [], klok = null, eindTijd = 0, tijdIsOp = false, laatsteSeconde = -1;
  $('startBeurt').addEventListener('click', () => {
    const team = SPEL.teams[SPEL.beurt];
    Geluid.ontgrendel();                         // iPhone: geluid mag alleen na een tik starten
    kaart = pot.trek(SPEL.namen);
    goed = kaart.map(() => false);
    bewaarGebruikt();
    bewaarSpel();
    const bol = $('kaartBol');
    avatarIn(bol, team, 34);
    const wie = uitlegger(team);
    $('kaartTeam').textContent = team.naam;
    $('kaartWie').textContent = wie ? wie + ' legt uit' : 'Aan de beurt';
    tekenKaart();
    $('tijdOp').classList.remove('aan');
    tijdIsOp = false;
    laatsteSeconde = -1;
    toonScherm('kaart');
    eindTijd = Date.now() + SPEL.tijd * 1000;
    clearInterval(klok);
    tikKlok();
    klok = setInterval(tikKlok, 200);
  });
  function tekenKaart() {
    const box = $('kaart');
    box.innerHTML = '';
    kaart.forEach((naam, i) => {
      const b = document.createElement('button');
      b.className = 'naam' + (goed[i] ? ' goed' : '');
      b.setAttribute('aria-pressed', goed[i] ? 'true' : 'false');
      b.innerHTML = '<span class="rondje" style="color:#fff">' + (goed[i] ? VINK : '') + '</span><span style="flex-grow:1;min-width:0">' + esc(naam) + '</span>';
      b.addEventListener('click', () => { goed[i] = !goed[i]; if (goed[i]) Geluid.ping(); tekenKaart(); });
      box.appendChild(b);
    });
    $('kaartGoed').textContent = goed.filter(Boolean).length;
  }
  function tikKlok() {
    const over = Math.max(0, Math.ceil((eindTijd - Date.now()) / 1000));
    const kleur = over <= 5 ? '#e8412f' : '#f5c518';
    $('timerTekst').textContent = over;
    $('timerTekst').style.color = kleur;
    $('timerRing').setAttribute('stroke', kleur);
    $('timerRing').setAttribute('stroke-dashoffset', (188.5 * (1 - over / SPEL.tijd)).toFixed(1));
    $('timer').setAttribute('aria-label', over + ' seconden over');
    if (over !== laatsteSeconde) {                 // tik in de laatste 5 seconden
      laatsteSeconde = over;
      if (over > 0 && over <= 5 && !tijdIsOp) Geluid.tik();
    }
    if (over === 0 && !tijdIsOp) {
      tijdIsOp = true;
      clearInterval(klok);
      $('tijdOp').classList.add('aan');
      Geluid.zoemer();
    }
  }
  /* Geluiden, zelf gemaakt met de Web Audio API (geen geluidsbestanden nodig).
     iPhone laat geluid pas toe na een tik, daarom ontgrendel() bij Start beurt.
     Let op: met de stille-modus-schakelaar aan hoor je niets. */
  const Geluid = (function () {
    let ac = null;
    function ontgrendel() {
      try {
        if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
        if (ac.state === 'suspended') ac.resume();
        const stil = ac.createBuffer(1, 1, 22050), bron = ac.createBufferSource();   // heel kort stil geluidje
        bron.buffer = stil; bron.connect(ac.destination); bron.start(0);
      } catch (e) { /* geen geluid mogelijk */ }
    }
    // één toon: frequentie (hoogte), duur in seconden, vorm en volume
    function toon(hoogte, duur, vorm, volume) {
      if (!ac || IN.geluid === false) return;
      try {
        const osc = ac.createOscillator(), vol = ac.createGain(), nu = ac.currentTime;
        osc.type = vorm; osc.frequency.value = hoogte;
        osc.connect(vol); vol.connect(ac.destination);
        vol.gain.setValueAtTime(volume, nu);
        vol.gain.exponentialRampToValueAtTime(0.001, nu + duur);
        osc.start(nu); osc.stop(nu + duur);
      } catch (e) { /* niet erg */ }
    }
    return {
      ontgrendel: ontgrendel,
      tik: () => toon(1000, 0.06, 'square', 0.12),
      ping: () => toon(1320, 0.18, 'sine', 0.25),
      zoemer: () => { toon(150, 0.9, 'sawtooth', 0.3); toon(155, 0.9, 'sawtooth', 0.2); }
    };
  })();
  $('stopTijd').addEventListener('click', () => { clearInterval(klok); toonUitslag(); });
  $('naarUitslag').addEventListener('click', toonUitslag);

  /* ---------- 9. Uitslag: controleren en verbeteren ---------- */
  function toonUitslag() {
    toonScherm('uitslag');
    $('uitTeam').textContent = SPEL.teams[SPEL.beurt].naam;
    tekenUitslag();
  }
  function tekenUitslag() {
    const n = goed.filter(Boolean).length;
    $('uitPlus').textContent = '+' + n;
    $('uitStappen').textContent = n === 1 ? '1 stap vooruit' : n + ' stappen vooruit';
    const box = $('uitNamen');
    box.innerHTML = '';
    kaart.forEach((naam, i) => {
      const b = document.createElement('button');
      b.className = 'rij' + (goed[i] ? ' goed' : '');
      b.setAttribute('aria-pressed', goed[i] ? 'true' : 'false');
      b.innerHTML = '<i>' + (goed[i] ? '✓' : '–') + '</i><span>' + esc(naam) + '</span>';
      b.addEventListener('click', () => { goed[i] = !goed[i]; tekenUitslag(); });
      box.appendChild(b);
    });
  }

  /* ---------- 10. Pion verzetten en volgende beurt ---------- */
  let bezig = false;
  $('naarBord').addEventListener('click', async () => {
    if (bezig) return;
    bezig = true;
    // kopie van het spel vóór deze beurt, voor "Vorige beurt terug"
    const kopie = JSON.parse(JSON.stringify(SPEL)); delete kopie.vorige;
    SPEL.vorige = kopie;
    const nr = SPEL.beurt, team = SPEL.teams[nr], stappen = goed.filter(Boolean).length;
    SPEL.rondeGoed[nr] = stappen;
    toonScherm('beurt');
    $('startBeurt').disabled = true;
    tekenBord(nr);
    // stap voor stap vooruit lopen (wat voorbij de finish gaat telt mee voor "het verst")
    const doel = team.pos + stappen, zichtbaarDoel = Math.min(doel, SPEL.N - 1);
    await wacht(400);
    const opties = bordOpties(nr);
    await Bord.loop($('bord'), opties, opties.teams[nr], team.pos, zichtbaarDoel);
    team.pos = doel;
    tekenBord(nr);
    if (team.spelers.length) team.uitlegger = (team.uitlegger + 1) % team.spelers.length;
    await wacht(900);
    SPEL.beurt++;
    if (SPEL.beurt >= SPEL.teams.length) {      // iedereen is geweest: einde van de ronde
      SPEL.beurt = 0;
      const winnaars = rondeKlaar();
      SPEL.ronde++;
      SPEL.rondeGoed = {};
      bewaarSpel();
      if (winnaars.length) SPEL.vorige = null;   // na een celebration kan de beurt niet meer terug
      for (const w of winnaars) await celebration(w);
      if (SPEL.klaar) { bezig = false; toonEindstand(); return; }
    }
    bewaarSpel();
    bezig = false;
    toonBeurt();
  });

  /* ---------- 11. De hoekregel ----------
     Elke hoek (en de finish) wordt één keer gewonnen.
     - Eén team haalt hem deze ronde: dat team wint.
     - Meerdere teams: wie het verst voorbij staat wint.
     - Precies gelijk: volgende ronde wint wie de meeste namen goed heeft.
     Geeft de lijst winnaars terug: [{ tegel, team }]. */
  function rondeKlaar() {
    const winnaars = [];
    mijlpalen().forEach(m => {
      if (SPEL.geclaimd[m] !== undefined) return;
      const open = SPEL.gelijk.find(g => g.tegel === m);
      let kandidaten, score;
      if (open) {                                    // gelijkstand van vorige ronde: meeste namen goed
        kandidaten = open.teams;
        score = i => SPEL.rondeGoed[i] || 0;
      } else {
        kandidaten = SPEL.teams.map((t, i) => i).filter(i => SPEL.teams[i].pos >= m);
        score = i => SPEL.teams[i].pos - m;          // hoe ver voorbij de hoek
      }
      if (!kandidaten.length) return;
      const beste = Math.max(...kandidaten.map(score));
      const top = kandidaten.filter(i => score(i) === beste);
      SPEL.gelijk = SPEL.gelijk.filter(g => g.tegel !== m);
      if (top.length === 1) {
        SPEL.geclaimd[m] = top[0];
        winnaars.push({ tegel: m, team: top[0] });
        if (m === SPEL.N - 1) SPEL.klaar = true;
      } else {
        SPEL.gelijk.push({ tegel: m, teams: top });
        melding('Gelijkspel om de ' + (m === SPEL.N - 1 ? 'finish' : 'hoek') + '! Volgende ronde beslist.');
      }
    });
    return winnaars;
  }

  /* ---------- 12. Celebration tonen ---------- */
  function celebration(w) {
    return new Promise(klaar => {
      const team = SPEL.teams[w.team], finish = w.tegel === SPEL.N - 1;
      const c = CELEB[team.soort] || CELEB.voet;
      $('celebKop').textContent = finish ? team.naam + ' wint GIMMA!' : team.naam + ' pakt de hoek!';
      const knop = $('celebVerder');
      knop.textContent = finish ? 'Bekijk eindstand' : 'Verder';
      knop.classList.add('verborgen');
      document.querySelectorAll('#l-celeb .scene').forEach(s => s.classList.toggle('aan', s.id === c.scene));
      $('l-celeb').classList.add('aan');
      c.speel();
      setTimeout(() => knop.classList.remove('verborgen'), 2600);
      knop.onclick = () => { $('l-celeb').classList.remove('aan'); klaar(); };
    });
  }

  /* ---------- 13. Stand, menu en einde ---------- */
  function tekenStand() {
    const volgorde = SPEL.teams.map((t, i) => i).sort((a, b) => SPEL.teams[b].pos - SPEL.teams[a].pos);
    $('stand').innerHTML = volgorde.map((i, plek) => {
      const t = SPEL.teams[i], hoeken = Object.keys(SPEL.geclaimd).filter(k => SPEL.geclaimd[k] === i && Number(k) !== SPEL.N - 1).length;
      return '<div class="standrij"><b>' + (plek + 1) + '</b><div class="avatar" style="width:36px;height:36px" data-i="' + i + '"></div><span>' + esc(t.naam) + '</span><small>tegel ' +
        Math.min(t.pos + 1, SPEL.N) + '/' + SPEL.N + (hoeken ? ' · ' + hoeken + (hoeken === 1 ? ' hoek' : ' hoeken') : '') + '</small></div>';
    }).join('');
    $('stand').querySelectorAll('[data-i]').forEach(a => avatarIn(a, SPEL.teams[Number(a.dataset.i)], 30));
  }
  function knoppen(lijst) {
    const box = $('standKnoppen');
    box.innerHTML = '';
    lijst.forEach(([tekst, klasse, actie]) => {
      const b = document.createElement('button');
      b.className = klasse; b.textContent = tekst; b.addEventListener('click', actie);
      box.appendChild(b);
    });
  }
  $('menu').addEventListener('click', () => {
    $('standKop').textContent = 'Stand';
    tekenStand();
    knoppen([
      ['Verder spelen', 'hoofdknop', () => $('l-stand').classList.remove('aan')],
      ['Geluid: ' + (IN.geluid === false ? 'uit' : 'aan'), 'tweedeknop', e => {
        IN.geluid = IN.geluid === false;          // omzetten
        bewaarIn();
        e.currentTarget.textContent = 'Geluid: ' + (IN.geluid ? 'aan' : 'uit');
      }],
    ].concat(SPEL.vorige ? [
      ['Vorige beurt terug', 'tweedeknop', () => {
        SPEL = SPEL.vorige;                       // spel terugzetten naar vóór de laatste beurt
        bewaarSpel();
        $('l-stand').classList.remove('aan');
        toonBeurt();
      }]
    ] : []).concat([
      ['Spel stoppen', 'tweedeknop', e => {
        // eerst tikken vraagt bevestiging, nog een keer tikken stopt echt
        const knop = e.currentTarget;
        if (knop.dataset.zeker !== 'ja') {
          knop.dataset.zeker = 'ja';
          knop.textContent = 'Zeker? Tik nog een keer (stand gaat verloren)';
          knop.style.borderColor = '#e8412f';
          return;
        }
        stopSpel();
      }]
    ]));
    $('l-stand').classList.add('aan');
  });
  function toonEindstand() {
    $('standKop').textContent = 'Eindstand';
    tekenStand();
    knoppen([
      ['Nog een keer', 'hoofdknop', () => { $('l-stand').classList.remove('aan'); wis('gimma-spel'); SPEL = null; gaNaar('regels'); }],
      ['Nieuwe teams', 'tweedeknop', () => { stopSpel(); }]
    ]);
    $('l-stand').classList.add('aan');
    tekenBord(-1);
    wis('gimma-spel');
  }
  function stopSpel() {
    $('l-stand').classList.remove('aan');
    wis('gimma-spel');
    SPEL = null;
    if (schermSlot) { schermSlot.release(); schermSlot = null; }
    gaNaar('teams');
  }

  /* ---------- 14. Opstarten ---------- */
  // Offline spelen: de service worker (sw.js) bewaart de app op de telefoon
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* lukt niet, dan gewoon online */ });
  }

  async function start() {
    try {
      DATA = await Data.laad();
    } catch (e) {
      $('laadtekst').textContent = 'De namen konden niet geladen worden. Open de app via de website (GitHub Pages) en niet als los bestand.';
      return;
    }
    IN = lees('gimma-instellingen');
    if (!IN || !IN.teams) standaardInstellingen();
    IN.teams.forEach(t => { if (t.eigenNaam === false) t.naam = ''; delete t.eigenNaam; });
    // nieuwe categorieën (een CSV erbij) krijgen standaard hun eerste twee niveaus
    DATA.forEach(g => g.categorieen.forEach(c => { if (!(c.id in IN.keuze)) IN.keuze[c.id] = beschikbareNiveaus(c).slice(0, 2); }));
    const bewaard = lees('gimma-spel');
    if (bewaard && bewaard.gebruikt) {                 // oude opslag: namen overzetten
      bewaar('gimma-gebruikt', Array.from(new Set(gebruikteNamen().concat(bewaard.gebruikt))));
      delete bewaard.gebruikt;
    }
    if (bewaard && bewaard.teams && !bewaard.klaar) {     // lopend spel gaat verder na verversen
      SPEL = bewaard;
      maakSpelPot();
      houdSchermAan();
      toonBeurt();
    } else {
      gaNaar('teams');
    }
  }
  start();
})();
