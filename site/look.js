/* Hell/Dunkel für die Rezeptseiten (Pipo 2026-12-01). Standard ist immer hell.
   Dunkel nur für angemeldete Personen, die es in den Konto-Einstellungen gewählt haben
   (rezepte.look, wird mit dem Konto abgeglichen und beim Abmelden vom Gerät entfernt).
   Wird früh im <head> geladen, damit die Seite nicht kurz in der falschen Farbe aufblitzt. */
(function(){
  var root = document.documentElement;
  function lies(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function angemeldet(){ try{ var s = JSON.parse(lies("konto.stand")); return !!(s && s.uid); }catch(e){ return false; } }
  function apply(){ root.dataset.theme = angemeldet() && lies("rezepte.look") === "dark" ? "dark" : "light"; }
  apply();
  window.addEventListener("storage", apply);
  document.addEventListener("DOMContentLoaded", apply);
})();
