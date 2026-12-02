/* Besucher, die über Google (oder einen geteilten Link) auf /rezept/<id>/ landen, kommen sofort ins richtige Rezept
   der Website (/#rezept/<id>), ohne Zwischenklick (Pipo 2026-12-02). Suchmaschinen und Bring! (Rezept-Import) bleiben
   auf der statischen Seite, damit sie die Rezeptdaten weiterhin lesen. location.replace: «Zurück» führt zu Google. */
(function(){
  var ua = navigator.userAgent || "";
  if (/bot|crawl|spider|slurp|bring|preview|facebookexternalhit|whatsapp|telegram|lighthouse/i.test(ua)) return;
  var m = location.pathname.match(/^\/rezept\/([^\/]+)\/?/);
  if (m) location.replace("/#rezept/" + m[1]);
})();
