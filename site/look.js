/* Hell/Dunkel für die Rezeptseiten (Pipo 2026-12-01). Ohne eigene Wahl folgt die Seite dem Gerät.
   Wird früh im <head> geladen, damit die Seite nicht kurz in der falschen Farbe aufblitzt. */
(function(){
  var KEY = "rezepte.look", root = document.documentElement, mq = matchMedia("(prefers-color-scheme: dark)");
  function get(){ try{ var v = localStorage.getItem(KEY); return v === "dark" || v === "light" ? v : ""; }catch(e){ return ""; } }
  function dark(){ return (get() || (mq.matches ? "dark" : "light")) === "dark"; }
  var SUN = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  function apply(){
    var v = get(); if (v) root.dataset.theme = v; else delete root.dataset.theme;
    var b = document.getElementById("lookBtn"); if (!b) return;
    var d = dark(), t = d ? "Hell darstellen" : "Dunkel darstellen";
    b.innerHTML = d ? SUN : MOON; b.title = t; b.setAttribute("aria-label", t);
  }
  apply();
  if (mq.addEventListener) mq.addEventListener("change", apply);
  document.addEventListener("DOMContentLoaded", function(){
    apply();
    var b = document.getElementById("lookBtn"); if (!b) return;
    b.addEventListener("click", function(){
      try{ localStorage.setItem(KEY, dark() ? "light" : "dark"); }catch(e){ root.dataset.theme = dark() ? "light" : "dark"; }
      apply();
    });
  });
})();
