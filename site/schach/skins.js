/* Skins für das Schach (Pipo 17.12.2026: «mit mehr Punkten kann man neue Skins kaufen»).
   Bezahlt wird mit Sternen (sterne.js). Gekauft und gewählt wird pro Gerät (localStorage schach.skins). */

/* hell/dunkel: Farbe oder CSS-Hintergrund (Muster). ko = Farbe der Koordinaten auf hellen/dunklen Feldern.
   brett = Hintergrund unter allen Feldern (für Muster über das ganze Brett). */
const KREUZ = "linear-gradient(#fff,#fff) center/16% 52% no-repeat,linear-gradient(#fff,#fff) center/52% 16% no-repeat,#d52b1e";
export const BRETTER = [
  { id: "klassisch", name: "Paprika", preis: 0, hell: "#f1e6d3", dunkel: "#b86a50" },
  { id: "wald", name: "Wald", preis: 6, hell: "#e3eadb", dunkel: "#4d7a5e" },
  { id: "meer", name: "Meer", preis: 6, hell: "#e4eef4", dunkel: "#5a87ad" },
  { id: "schoggi", name: "Schoggi", preis: 8, hell: "#f0dcc4", dunkel: "#7b4f33" },
  { id: "holz", name: "Holz", preis: 10,
    hell: "repeating-linear-gradient(100deg,#e9c995 0 7%,#e2bd84 7% 9%,#ecd0a0 9% 16%,#dfb87d 16% 17%),#e6c38e",
    dunkel: "repeating-linear-gradient(97deg,#9a6334 0 6%,#8c5629 6% 8%,#a46c3b 8% 15%,#865026 15% 16%),#94602f", ko: ["#8c5629", "#f1dcb4"] },
  { id: "eis", name: "Gletscher", preis: 12, hell: "#f4f9fc", dunkel: "#93bfdc" },
  { id: "marmor", name: "Marmor", preis: 15,
    hell: "linear-gradient(125deg,transparent 40%,rgba(160,160,170,.35) 42%,transparent 45%),linear-gradient(35deg,transparent 60%,rgba(150,150,160,.25) 62%,transparent 64%),#f2f0ec",
    dunkel: "linear-gradient(120deg,transparent 35%,rgba(255,255,255,.18) 37%,transparent 40%),linear-gradient(40deg,transparent 65%,rgba(255,255,255,.12) 67%,transparent 69%),#5d6670", ko: ["#5d6670", "#f2f0ec"] },
  { id: "bonbon", name: "Bonbon", preis: 15, hell: "#fde8f1", dunkel: "#d886b0" },
  { id: "rasen", name: "Fussballrasen", preis: 18,
    hell: "repeating-linear-gradient(90deg,#8fcf6a 0 25%,#84c45f 25% 50%)", dunkel: "repeating-linear-gradient(90deg,#4f9a3a 0 25%,#478f33 25% 50%)", ko: ["#2f6a22", "#e8f7d8"] },
  { id: "lebkuchen", name: "Lebkuchen", preis: 20,
    hell: "radial-gradient(circle at 25% 25%,#fff 0 6%,transparent 7%),radial-gradient(circle at 75% 75%,#fff 0 6%,transparent 7%),#e9b97c",
    dunkel: "radial-gradient(circle at 50% 50%,#fff 0 8%,transparent 9%),radial-gradient(circle at 15% 80%,#e5484d 0 6%,transparent 7%),#8b5a2b", ko: ["#8b5a2b", "#ffe9c9"] },
  { id: "lava", name: "Lava", preis: 22, hell: "#f8d9b4", dunkel: "radial-gradient(circle at 30% 30%,#ff8a3d,#c2410c 60%,#7c2d12)", ko: ["#c2410c", "#ffe2c4"] },
  { id: "schweiz", name: "Schweiz", preis: 25, hell: "#ffffff", dunkel: KREUZ, ko: ["#d52b1e", "#ffffff"] },
  { id: "nacht", name: "Sternennacht", preis: 28,
    hell: "#b3bbd8",
    dunkel: "radial-gradient(circle at 20% 30%,#fff 0 2%,transparent 3%),radial-gradient(circle at 70% 60%,#fff 0 1.6%,transparent 2.6%),radial-gradient(circle at 45% 85%,#ffe08a 0 2%,transparent 3%),#2a3157", ko: ["#2a3157", "#dfe4f5"] },
  { id: "regenbogen", name: "Regenbogen", preis: 35, brett: "linear-gradient(135deg,#ff6b6b,#ffb347,#ffe66d,#7ed957,#4fc3f7,#9b7bff)",
    hell: "rgba(255,255,255,.72)", dunkel: "rgba(0,0,0,.08)", ko: ["#7a3fbf", "#ffffff"] },
  { id: "neon", name: "Neon", preis: 40, hell: "radial-gradient(circle,#b8f4fb 35%,#5fd0e8)", dunkel: "radial-gradient(circle,#d35bd0 30%,#7c2391)", ko: ["#7c2391", "#b8f4fb"] },
  { id: "gold", name: "Goldschatz", preis: 50, hell: "linear-gradient(135deg,#fff3c4,#f3dc8f)", dunkel: "linear-gradient(135deg,#d4a72c,#9c7414)", ko: ["#9c7414", "#fff3c4"] }
];

/* Figurensätze (Bilder in figuren/<id>/, Lizenzen in figuren/LIZENZEN.txt) */
export const FIGUREN = [
  { id: "celtic", name: "Stein", preis: 0 },
  { id: "cburnett", name: "Klassisch", preis: 0 },
  { id: "merida", name: "Turnier", preis: 6 },
  { id: "fineliner", name: "Fineliner", preis: 8 },
  { id: "chessnut", name: "Tinte", preis: 10 },
  { id: "totoy", name: "Comic", preis: 12 },
  { id: "kiwen-suwi", name: "Schatten", preis: 15 },
  { id: "rhosgfx", name: "Kupfer", preis: 18 },
  { id: "papercut", name: "Papier", preis: 25 },
  { id: "spatial", name: "Kristall", preis: 35 },
  { id: "fantasy", name: "Fantasie", preis: 50 }
];

const KEY = "tafel.schach.skins";   /* «tafel.»: das Website-Konto nimmt die Skins auf alle Geräte mit */
const lesen = () => { try{ const v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && typeof v === "object") return Object.assign({ brett: "klassisch", figuren: "celtic", gekauft: [] }, v); }catch(e){} return { brett: "klassisch", figuren: "celtic", gekauft: [] }; };
const schreiben = v => { try{ localStorage.setItem(KEY, JSON.stringify(v)); }catch(e){} };

export const stand = lesen;
export const hat = (art, id) => { const s = lesen(); const l = art === "brett" ? BRETTER : FIGUREN; const x = l.find(i => i.id === id); return !!x && (x.preis === 0 || s.gekauft.includes(art + ":" + id)); };
export function kaufen(art, id){ const s = lesen(); if (!s.gekauft.includes(art + ":" + id)) s.gekauft.push(art + ":" + id); s[art === "brett" ? "brett" : "figuren"] = id; schreiben(s); }
export function waehlen(art, id){ if (!hat(art, id)) return; const s = lesen(); s[art === "brett" ? "brett" : "figuren"] = id; schreiben(s); }
export const brett = () => BRETTER.find(b => b.id === lesen().brett && hat("brett", b.id)) || BRETTER[0];
export const figuren = () => FIGUREN.find(f => f.id === lesen().figuren && hat("figuren", f.id)) || FIGUREN[0];
