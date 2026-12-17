/* Startet «Fünf Reiche» auf der Seite /karten/ */
import { starten } from "./spiel.js?v=2";
starten(document.getElementById("karten"), { kinder: false });
