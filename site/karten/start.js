/* Startet «Fünf Reiche» auf der Seite /karten/ (zuerst Passwort, Pipo 17.12.) */
import { starten } from "./spiel.js?v=23";
import { sperre } from "./sperre.js?v=2";
const el = document.getElementById("karten");
sperre(el, () => starten(el, { kinder: false }));
