/* Web-App: meldet den Service Worker an (Offline-Grundseiten, siehe /sw.js).
   Eigene Datei, weil die Sicherheitsregeln (CSP) keinen Inline-Code erlauben. */
(function(){
  if (!("serviceWorker" in navigator)) return;
  if (location.protocol !== "https:" && location.hostname !== "localhost") return;
  window.addEventListener("load", function(){
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(function(){});
  });
})();
