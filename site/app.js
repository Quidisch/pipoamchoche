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
    /* Pipo 18.12. «es friert alles ein»: nie mitten in einem Spiel neu laden (Klassenhof, Biber, Schach …), erst wenn es zu ist */
    if (/(^|\s)([\w-]+-(offen|open))(\s|$)/.test(document.body ? document.body.className : "")) return false;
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

/* Besucherzähler GoatCounter (Pipo 1.12.): ohne Cookies, ohne Speichern von IP-Adressen, ohne Fingerprinting.
   Eigener Mini-Code statt count.js, damit kein fremdes Skript geladen wird (CSP: nur img-src für den Zähler).
   Gezählt werden nur Seitenaufrufe; auf der Rezeptseite auch die einzelnen Rezepte (#rezept/…).
   Andere Hash-Teile (z.B. #admin=… im Klassenzimmer) werden nie übertragen.
   Eigene Besuche nicht zählen: einmal pipoamchoche.ch/#nicht-zaehlen öffnen (rückgängig: #zaehlen). */
(function(){
  var ZAEHLER = "https://pipo.goatcounter.com/count";
  if (location.protocol !== "https:" || location.hostname !== "pipoamchoche.ch") return;
  if (navigator.webdriver) return;
  function lesen(){ try { return localStorage.getItem("skipgc") === "t"; } catch (e){ return false; } }
  function setzen(an){ try { if (an) localStorage.setItem("skipgc", "t"); else localStorage.removeItem("skipgc"); } catch (e){} }
  var startseite = location.pathname === "/" || location.pathname === "/index.html";
  function pfad(){
    if (startseite){
      var h = location.hash;
      var m = h.match(/^#(rezept|von)\/([^\/?#]+)$/);
      if (m) return "/" + m[1] + "/" + m[2];
      if (h === "#einkaufsliste") return "/" + h.slice(1);
      return "/";
    }
    return location.pathname;
  }
  var letzter = null;
  function zaehlen(erster){
    if (startseite){
      if (location.hash === "#nicht-zaehlen"){ setzen(true); return; }
      if (location.hash === "#zaehlen"){ setzen(false); return; }
    }
    if (lesen() || document.visibilityState === "prerender") return;
    var p = pfad();
    if (p === letzter) return;
    letzter = p;
    var r = "";
    if (erster && document.referrer){
      try { if (new URL(document.referrer).hostname !== location.hostname) r = document.referrer; } catch (e){}
    }
    var q = "p=" + encodeURIComponent(p) + "&t=" + encodeURIComponent(document.title.slice(0, 200)) +
      "&r=" + encodeURIComponent(r) + "&s=" + encodeURIComponent(screen.width + "," + screen.height + "," + (window.devicePixelRatio || 1)) +
      "&b=0&rnd=" + Math.random().toString(36).slice(2, 7);
    var img = new Image();
    img.referrerPolicy = "strict-origin-when-cross-origin";
    img.src = ZAEHLER + "?" + q;
  }
  /* kurz warten, damit der Titel (z.B. Rezeptname) schon gesetzt ist */
  function bald(erster){ setTimeout(function(){ zaehlen(erster); }, 300); }
  if (document.readyState === "complete") bald(true); else window.addEventListener("load", function(){ bald(true); });
  if (startseite) window.addEventListener("hashchange", function(){ bald(false); });
})();
