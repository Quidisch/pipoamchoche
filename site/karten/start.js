/* Startet «Fünf Reiche» auf der Seite /karten/ (zuerst Passwort, Pipo 17.12.) */
import { starten } from "./spiel.js?v=27";
import { sperre } from "./sperre.js?v=3";
const el = document.getElementById("karten");
sperre(el, () => starten(el, { kinder: false }));
