/* Skins für das Schach (Pipo 17.12.2026: «mit mehr Punkten kann man neue Skins kaufen»).
   Bezahlt wird mit Sternen (sterne.js). Preise nach der gemeinsamen Preisleiter PREISE in sterne.js
   (Pipo 17.12.2026: Schach, Kartenspiel und Klassenhof gleich teuer). Gekauft und gewählt wird pro Gerät (localStorage schach.skins). */

/* hell/dunkel: Farbe oder CSS-Hintergrund (Muster). ko = Farbe der Koordinaten auf hellen/dunklen Feldern.
   brett = Hintergrund unter allen Feldern (für Muster über das ganze Brett). */
import { TIERBILD } from "./tierbilder.js";
const KREUZ = "linear-gradient(#fff,#fff) center/16% 52% no-repeat,linear-gradient(#fff,#fff) center/52% 16% no-repeat,#d52b1e";
export const BRETTER = [
  { id: "klassisch", name: "Paprika", preis: 0, hell: "#f1e6d3", dunkel: "#b86a50" },
  { id: "wald", name: "Wald", preis: 15, hell: "#e3eadb", dunkel: "#4d7a5e" },
  { id: "meer", name: "Meer", preis: 15, hell: "#e4eef4", dunkel: "#5a87ad" },
  { id: "schoggi", name: "Schoggi", preis: 15, hell: "#f0dcc4", dunkel: "#7b4f33" },
  { id: "holz", name: "Holz", preis: 30,
    hell: "repeating-linear-gradient(100deg,#e9c995 0 7%,#e2bd84 7% 9%,#ecd0a0 9% 16%,#dfb87d 16% 17%),#e6c38e",
    dunkel: "repeating-linear-gradient(97deg,#9a6334 0 6%,#8c5629 6% 8%,#a46c3b 8% 15%,#865026 15% 16%),#94602f", ko: ["#8c5629", "#f1dcb4"] },
  { id: "eis", name: "Gletscher", preis: 30, hell: "#f4f9fc", dunkel: "#93bfdc" },
  { id: "marmor", name: "Marmor", preis: 60,
    hell: "linear-gradient(125deg,transparent 40%,rgba(160,160,170,.35) 42%,transparent 45%),linear-gradient(35deg,transparent 60%,rgba(150,150,160,.25) 62%,transparent 64%),#f2f0ec",
    dunkel: "linear-gradient(120deg,transparent 35%,rgba(255,255,255,.18) 37%,transparent 40%),linear-gradient(40deg,transparent 65%,rgba(255,255,255,.12) 67%,transparent 69%),#5d6670", ko: ["#5d6670", "#f2f0ec"] },
  { id: "bonbon", name: "Bonbon", preis: 60, hell: "#fde8f1", dunkel: "#d886b0" },
  { id: "rasen", name: "Fussballrasen", preis: 60,
    hell: "repeating-linear-gradient(90deg,#8fcf6a 0 25%,#84c45f 25% 50%)", dunkel: "repeating-linear-gradient(90deg,#4f9a3a 0 25%,#478f33 25% 50%)", ko: ["#2f6a22", "#e8f7d8"] },
  { id: "lebkuchen", name: "Lebkuchen", preis: 60,
    hell: "radial-gradient(circle at 25% 25%,#fff 0 6%,transparent 7%),radial-gradient(circle at 75% 75%,#fff 0 6%,transparent 7%),#e9b97c",
    dunkel: "radial-gradient(circle at 50% 50%,#fff 0 8%,transparent 9%),radial-gradient(circle at 15% 80%,#e5484d 0 6%,transparent 7%),#8b5a2b", ko: ["#8b5a2b", "#ffe9c9"] },
  { id: "lava", name: "Lava", preis: 60, hell: "#f8d9b4", dunkel: "radial-gradient(circle at 30% 30%,#ff8a3d,#c2410c 60%,#7c2d12)", ko: ["#c2410c", "#ffe2c4"] },
  { id: "schweiz", name: "Schweiz", preis: 60, hell: "#ffffff", dunkel: KREUZ, ko: ["#d52b1e", "#ffffff"] },
  { id: "nacht", name: "Sternennacht", preis: 120,
    hell: "#b3bbd8",
    dunkel: "radial-gradient(circle at 20% 30%,#fff 0 2%,transparent 3%),radial-gradient(circle at 70% 60%,#fff 0 1.6%,transparent 2.6%),radial-gradient(circle at 45% 85%,#ffe08a 0 2%,transparent 3%),#2a3157", ko: ["#2a3157", "#dfe4f5"] },
  { id: "regenbogen", name: "Regenbogen", preis: 120, brett: "linear-gradient(135deg,#ff6b6b,#ffb347,#ffe66d,#7ed957,#4fc3f7,#9b7bff)",
    hell: "rgba(255,255,255,.72)", dunkel: "rgba(0,0,0,.08)", ko: ["#7a3fbf", "#ffffff"] },
  { id: "neon", name: "Neon", preis: 120, hell: "radial-gradient(circle,#b8f4fb 35%,#5fd0e8)", dunkel: "radial-gradient(circle,#d35bd0 30%,#7c2391)", ko: ["#7c2391", "#b8f4fb"] },
  { id: "gold", name: "Goldschatz", preis: 200, hell: "linear-gradient(135deg,#fff3c4,#f3dc8f)", dunkel: "linear-gradient(135deg,#d4a72c,#9c7414)", ko: ["#9c7414", "#fff3c4"] }
];

/* Figurensätze (Bilder in figuren/<id>/, Lizenzen in figuren/LIZENZEN.txt) */
export const FIGUREN = [
  { id: "celtic", name: "Stein", preis: 0 },
  { id: "cburnett", name: "Klassisch", preis: 0 },
  { id: "merida", name: "Turnier", preis: 15 },
  { id: "fineliner", name: "Fineliner", preis: 30 },
  { id: "chessnut", name: "Tinte", preis: 30 },
  { id: "totoy", name: "Comic", preis: 30 },
  { id: "kiwen-suwi", name: "Schatten", preis: 60 },
  { id: "rhosgfx", name: "Kupfer", preis: 60 },
  { id: "papercut", name: "Papier", preis: 60 },
  { id: "spatial", name: "Kristall", preis: 120 },
  { id: "fantasy", name: "Fantasie", preis: 200 }
];

/* Farbe für den letzten Zug und das gewählte Feld */
export const FARBEN = [
  { id: "gold", name: "Gold", preis: 0, farbe: "rgba(242,190,50,.48)" },
  { id: "gruen", name: "Grün", preis: 15, farbe: "rgba(110,200,90,.5)" },
  { id: "blau", name: "Himmel", preis: 15, farbe: "rgba(80,160,240,.5)" },
  { id: "pink", name: "Pink", preis: 15, farbe: "rgba(240,90,170,.5)" },
  { id: "orange", name: "Orange", preis: 15, farbe: "rgba(255,140,40,.52)" },
  { id: "lila", name: "Lila", preis: 30, farbe: "rgba(150,90,230,.5)" },
  { id: "tuerkis", name: "Türkis", preis: 30, farbe: "rgba(40,200,200,.5)" },
  { id: "rot", name: "Feuer", preis: 30, farbe: "rgba(230,60,50,.5)" }
];

/* Profilbilder (erscheinen bei dir in der Spielerleiste und im Profil) */
export const BILDER = [
  { id: "bauer", name: "Bauer", preis: 0, svg: "" },
  { id: "fuchs", name: "Fuchs", preis: 15, svg: TIERBILD.fuchs },
  { id: "katze", name: "Katze", preis: 15, svg: TIERBILD.katze },
  { id: "hund", name: "Hund", preis: 15, svg: TIERBILD.hund },
  { id: "baer", name: "Bär", preis: 30, svg: TIERBILD.baer },
  { id: "panda", name: "Panda", preis: 30, svg: TIERBILD.panda },
  { id: "frosch", name: "Frosch", preis: 30, svg: TIERBILD.frosch },
  { id: "pinguin", name: "Pinguin", preis: 30, svg: TIERBILD.pinguin },
  { id: "eule", name: "Eule", preis: 30, svg: TIERBILD.eule },
  { id: "kuh", name: "Kuh", preis: 60, svg: TIERBILD.kuh },
  { id: "steinbock", name: "Steinbock", preis: 60, svg: TIERBILD.steinbock },
  { id: "loewe", name: "Löwe", preis: 60, svg: TIERBILD.loewe },
  { id: "tiger", name: "Tiger", preis: 60, svg: TIERBILD.tiger },
  { id: "einhorn", name: "Einhorn", preis: 120, svg: TIERBILD.einhorn },
  { id: "rakete", name: "Rakete", preis: 120, svg: TIERBILD.rakete },
  { id: "drache", name: "Drache", preis: 120, svg: TIERBILD.drache },
  { id: "krone", name: "Krone", preis: 200, svg: TIERBILD.krone }
];

const LISTE = { brett: BRETTER, figuren: FIGUREN, farbe: FARBEN, bild: BILDER };
const START = { brett: "klassisch", figuren: "celtic", farbe: "gold", bild: "bauer", gekauft: [] };
const KEY = "tafel.schach.skins";   /* «tafel.»: das Website-Konto nimmt die Skins auf alle Geräte mit */
const lesen = () => { try{ const v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && typeof v === "object") return Object.assign({}, START, v, { gekauft: Array.isArray(v.gekauft) ? v.gekauft : [] }); }catch(e){} return Object.assign({}, START, { gekauft: [] }); };
const schreiben = v => { try{ localStorage.setItem(KEY, JSON.stringify(v)); }catch(e){} };

export const liste = art => LISTE[art] || [];
export const stand = lesen;
export const hat = (art, id) => { const s = lesen(); const x = liste(art).find(i => i.id === id); return !!x && (x.preis === 0 || s.gekauft.includes(art + ":" + id)); };
export function kaufen(art, id){ if (!LISTE[art]) return; const s = lesen(); if (!s.gekauft.includes(art + ":" + id)) s.gekauft.push(art + ":" + id); s[art] = id; schreiben(s); }
export function waehlen(art, id){ if (!hat(art, id)) return; const s = lesen(); s[art] = id; schreiben(s); }
const aktuell = art => liste(art).find(x => x.id === lesen()[art] && hat(art, x.id)) || liste(art)[0];
export const brett = () => aktuell("brett");
export const figuren = () => aktuell("figuren");
export const farbe = () => aktuell("farbe");
export const bild = () => aktuell("bild");
