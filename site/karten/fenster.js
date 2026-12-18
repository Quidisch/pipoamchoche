/* «Fünf Reiche» als Fenster im Schülerbereich (Pipo 17.12.: Kartenspiel nur im Schülerbereich, Icon neben Schach).
   Gleiches Grundgerüst wie das Schach-Fenster (.sch-ov aus schach.css), damit die Zurück-Taste des Schülerbereichs greift. */
import { starten, appZurueck, beenden } from "./spiel.js?v=24";

let fenster = null;
export function oeffnenFenster(opt = {}){
  if (fenster) return;
  const ov = document.createElement("div");
  ov.className = "sch-ov fr-fenster"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Kartenspiel");
  ov.innerHTML = `<div class="sch-ov-kopf"><button type="button" class="sch-ov-zu" data-ovzu>‹ Zurück</button><b>Die Fünf Reiche Kartenspiel</b></div><div class="sch-ov-inhalt"></div>`;
  document.body.appendChild(ov); document.body.classList.add("sch-ov-offen");
  fenster = { ov, gestartet: false };
  ov.querySelector("[data-ovzu]").addEventListener("click", zurueckFenster);
  const los = () => { if (fenster && fenster.ov === ov && !fenster.gestartet){ fenster.gestartet = true; starten(ov.querySelector(".sch-ov-inhalt"), { kinder: true }); } };
  if (opt.vorher) opt.vorher(ov, los, () => setTimeout(schliessenFenster, 0)); else los();
}
export function zurueckFenster(){ if (!fenster) return; if (!fenster.gestartet || !appZurueck()) schliessenFenster(); }
export function schliessenFenster(){
  if (!fenster) return;
  if (fenster.gestartet) beenden();
  fenster.ov.remove(); fenster = null;
  document.body.classList.remove("sch-ov-offen");
  document.dispatchEvent(new CustomEvent("karten-zu"));
}
export const fensterOffen = () => !!fenster;
