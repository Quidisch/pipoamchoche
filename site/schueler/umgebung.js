/* Schülerbereich: kleine Helfer, die pruefungen.js sonst von tafel.js (Klassenzimmer) bekommt.
   Eigene Datei, weil die Sicherheitsregeln (CSP) keinen Inline-Code erlauben. Muss vor pruefungen.js laden. */
"use strict";
var sec = "schueler";
function $(s, r){ return (r || document).querySelector(s); }
function svg(){ return ""; }
function renderHome(){ if (window.Schueler) window.Schueler.render(); }
