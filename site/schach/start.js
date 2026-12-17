/* Startet das Schach auf der Seite /schach/ */
import { starten } from "./schach.js?v=1";
starten(document.getElementById("schach"), { kinder: false });
