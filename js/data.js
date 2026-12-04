/* =========================================================
   NAMEN INLEZEN EN KAARTJES TREKKEN
   De app leest data/categorieen.json en daarna elk CSV-bestand
   (kolommen: naam,niveau). Niveaus en aantallen worden uit de
   bestanden zelf gehaald, dus je kunt de CSV's altijd aanpassen.
   ========================================================= */
const Data = (function () {

  /* ---------- 1. Eén CSV-regel opknippen ----------
     Werkt met komma of puntkomma (Excel in het Nederlands),
     en met "aanhalingstekens" rond een naam met een komma erin. */
  function knipRegel(regel, scheiding) {
    const velden = [];
    let huidig = '', binnenQuotes = false;
    for (let i = 0; i < regel.length; i++) {
      const teken = regel[i];
      if (teken === '"') {
        if (binnenQuotes && regel[i + 1] === '"') { huidig += '"'; i++; }   // "" betekent een echte "
        else binnenQuotes = !binnenQuotes;
      } else if (teken === scheiding && !binnenQuotes) {
        velden.push(huidig); huidig = '';
      } else {
        huidig += teken;
      }
    }
    velden.push(huidig);
    return velden.map(v => v.trim());
  }

  /* ---------- 2. Een heel CSV-bestand lezen ----------
     Geeft terug: { 1: [namen], 2: [namen], ... } */
  function leesCsv(tekst) {
    tekst = tekst.replace(/^﻿/, '');                 // onzichtbaar BOM-teken aan het begin weghalen
    const regels = tekst.split(/\r?\n/).filter(r => r.trim() !== '');
    const kop = regels.shift() || '';
    const scheiding = kop.indexOf(';') >= 0 && kop.indexOf(',') < 0 ? ';' : ',';
    const koppen = knipRegel(kop, scheiding).map(k => k.toLowerCase());
    let kolNaam = koppen.indexOf('naam'), kolNiveau = koppen.indexOf('niveau');
    if (kolNaam < 0) kolNaam = 0;
    if (kolNiveau < 0) kolNiveau = 1;
    const perNiveau = {}, gezien = new Set();
    regels.forEach(r => {
      const v = knipRegel(r, scheiding);
      const naam = v[kolNaam], niveau = parseInt(v[kolNiveau], 10);
      if (!naam || !(niveau >= 1)) return;                // lege of kapotte regel overslaan
      if (gezien.has(naam.toLowerCase())) return;         // dubbele naam overslaan
      gezien.add(naam.toLowerCase());
      (perNiveau[niveau] = perNiveau[niveau] || []).push(naam);
    });
    return perNiveau;
  }

  /* ---------- 3. Alles laden ---------- */
  async function laad() {
    const lijst = await fetch('data/categorieen.json', { cache: 'no-cache' }).then(r => r.json());
    const groepen = [];
    for (const groep of lijst.groepen) {
      const cats = await Promise.all(groep.categorieen.map(async c => {
        try {
          const tekst = await fetch('data/' + c.bestand, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); });
          return { id: c.id, naam: c.naam, namen: leesCsv(tekst) };
        } catch (fout) {
          console.warn('Kon ' + c.bestand + ' niet lezen', fout);
          return null;
        }
      }));
      groepen.push({ titel: groep.titel, categorieen: cats.filter(Boolean) });
    }
    return groepen;
  }

  /* ---------- 4. De pot: kaartjes trekken ----------
     keuze = { voetbal: [1, 2], tennis: [3], ... }
     Per niveau komt er één bak met namen uit alle gekozen categorieën.
     Een kaartje verdeelt zijn namen gelijk over de gekozen niveaus.
     Getrokken namen komen pas terug als een bak leeg is. */
  function schud(lijst) {
    for (let i = lijst.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lijst[i], lijst[j]] = [lijst[j], lijst[i]];
    }
    return lijst;
  }
  function maakPot(groepen, keuze, gebruikt) {
    const bakken = {};                       // niveau -> alle namen
    groepen.forEach(g => g.categorieen.forEach(c => {
      (keuze[c.id] || []).forEach(niv => {
        (c.namen[niv] || []).forEach(naam => (bakken[niv] = bakken[niv] || []).push(naam));
      });
    }));
    const niveaus = Object.keys(bakken).map(Number).sort();
    gebruikt = new Set(gebruikt || []);      // namen die al eens op een kaartje stonden

    function trekUit(niv, alOpKaart) {
      let over = bakken[niv].filter(n => !gebruikt.has(n) && !alOpKaart.has(n));
      if (!over.length) {                    // bak leeg: dit niveau opnieuw vrijgeven
        bakken[niv].forEach(n => gebruikt.delete(n));
        over = bakken[niv].filter(n => !alOpKaart.has(n));
      }
      if (!over.length) return null;
      const naam = over[Math.floor(Math.random() * over.length)];
      gebruikt.add(naam);
      return naam;
    }
    function trek(aantal) {
      const kaart = [], opKaart = new Set();
      const volgorde = schud(niveaus.slice());
      for (let i = 0; i < aantal * 3 && kaart.length < aantal; i++) {
        const naam = trekUit(volgorde[i % volgorde.length], opKaart);
        if (naam) { kaart.push(naam); opKaart.add(naam); }
      }
      return schud(kaart);
    }
    const totaal = niveaus.reduce((s, n) => s + bakken[n].length, 0);
    return { trek: trek, totaal: totaal, gebruikt: () => Array.from(gebruikt) };
  }

  return { laad: laad, leesCsv: leesCsv, maakPot: maakPot };
})();
