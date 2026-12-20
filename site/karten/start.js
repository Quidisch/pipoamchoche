/* Startet «Fünf Reiche» auf der Seite /karten/ (zuerst Passwort, Pipo 17.12.) */
import { starten } from "./spiel.js?v=32";
import { sperre } from "./sperre.js?v=4";
const el = document.getElementById("karten");
sperre(el, () => starten(el, { kinder: false }));
