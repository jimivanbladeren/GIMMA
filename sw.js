/* =========================================================
   OFFLINE SPELEN (service worker)
   Dit bestand draait op de achtergrond in de browser.
   - Met internet: altijd de nieuwste versie ophalen, en die
     meteen ook bewaren.
   - Zonder internet: de bewaarde versie gebruiken.
   Zo krijg je updates gewoon binnen, en werkt de app ook
   op plekken zonder bereik.
   ========================================================= */
const BAK = 'gimma-v1';   // naam van de opslag op de telefoon

// Bestanden die meteen bij de eerste keer openen bewaard worden
const APP = [
  './', 'index.html', 'icoon.png',
  'js/poppetjes.js', 'js/bord.js', 'js/data.js', 'js/celebrations.js', 'js/spel.js',
  'data/categorieen.json'
];

// 1. Installeren: de app en alle CSV's uit categorieen.json bewaren
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const bak = await caches.open(BAK);
    await bak.addAll(APP);
    try {
      const lijst = await (await fetch('data/categorieen.json', { cache: 'no-cache' })).json();
      const csvs = [];
      lijst.groepen.forEach(g => g.categorieen.forEach(c => csvs.push('data/' + c.bestand)));
      await bak.addAll(csvs);
    } catch (e) { /* lukt later wel, bij gewoon gebruik */ }
    self.skipWaiting();   // nieuwe versie meteen actief maken
  })());
});

// 2. Actief worden: oude opslag van eerdere versies opruimen
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const namen = await caches.keys();
    await Promise.all(namen.filter(n => n !== BAK).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

// 3. Elk verzoek: eerst internet proberen (max 4 sec), anders de bewaarde versie
self.addEventListener('fetch', event => {
  const verzoek = event.request;
  if (verzoek.method !== 'GET') return;
  const url = new URL(verzoek.url);
  const eigen = url.origin === self.location.origin;
  const lettertype = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!eigen && !lettertype) return;   // al het andere gewoon laten

  event.respondWith((async () => {
    const bak = await caches.open(BAK);
    const sleutel = eigen ? url.origin + url.pathname : verzoek;   // zonder ?-stukje, zodat het altijd gevonden wordt
    try {
      const antwoord = await Promise.race([
        fetch(verzoek, { cache: 'no-cache' }),
        new Promise((_, nee) => setTimeout(() => nee(new Error('te traag')), 4000))
      ]);
      if (antwoord && (antwoord.ok || antwoord.type === 'opaque')) bak.put(sleutel, antwoord.clone());
      return antwoord;
    } catch (e) {
      const bewaard = await bak.match(sleutel) || (eigen && url.pathname.endsWith('/') ? await bak.match(url.origin + url.pathname + 'index.html') : null);
      if (bewaard) return bewaard;
      throw e;
    }
  })());
});
