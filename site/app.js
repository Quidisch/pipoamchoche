/* Web-App: meldet den Service Worker an (Offline-Grundseiten, siehe /sw.js).
   Eigene Datei, weil die Sicherheitsregeln (CSP) keinen Inline-Code erlauben. */
(function(){
  if (!("serviceWorker" in navigator)) return;
  if (location.protocol !== "https:" && location.hostname !== "localhost") return;
  window.addEventListener("load", function(){
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(function(){});
  });
})();

/* Neue Version automatisch laden (Pipo 1.12.): Beim Veröffentlichen schreibt GitHub die Versionsnummer in /version.txt.
   Ist eine offene Seite veraltet (z.B. Klassenzimmer seit Stunden offen), wird sie neu geladen, sobald man zurück
   zur Seite kommt oder gerade nichts eintippt und kein Fenster offen hat. Alles Gespeicherte bleibt erhalten. */
(function(){
  var start = null, alt = false;
  function holen(){
    return fetch("/version.txt?t=" + Date.now(), { cache: "no-store" })
      .then(function(r){ return r.ok ? r.text() : null; }).then(function(t){ return t && t.trim(); }).catch(function(){ return null; });
  }
  function ruhig(){
    var a = document.activeElement;
    if (a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return false;
    if (document.querySelector('[aria-modal="true"], .kov, .kdlg, dialog[open]')) return false;
    return true;
  }
  function pruefen(zurueck){
    if (alt){ if (ruhig()) location.reload(); return; }
    holen().then(function(v){
      if (!v) return;
      if (start === null){ start = v; return; }
      if (v !== start){ alt = true; if (ruhig()) location.reload(); }
    });
  }
  pruefen(false);
  document.addEventListener("visibilitychange", function(){ if (document.visibilityState === "visible") pruefen(true); });
  setInterval(function(){ if (document.visibilityState === "visible") pruefen(false); }, 3 * 60 * 1000);
})();
