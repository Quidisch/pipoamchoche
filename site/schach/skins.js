/* Skins für das Schach (Pipo 17.12.2026: «mit mehr Punkten kann man neue Skins kaufen»).
   Bezahlt wird mit Sternen (sterne.js). Gekauft und gewählt wird pro Gerät (localStorage schach.skins). */

export const BRETTER = [
  { id: "klassisch", name: "Paprika", preis: 0, hell: "#f1e6d3", dunkel: "#b86a50" },
  { id: "wald", name: "Wald", preis: 8, hell: "#e3eadb", dunkel: "#4d7a5e" },
  { id: "meer", name: "Meer", preis: 8, hell: "#e4eef4", dunkel: "#5a87ad" },
  { id: "schoggi", name: "Schoggi", preis: 12, hell: "#f0dcc4", dunkel: "#7b4f33" },
  { id: "eis", name: "Gletscher", preis: 15, hell: "#f4f9fc", dunkel: "#93bfdc" },
  { id: "bonbon", name: "Bonbon", preis: 20, hell: "#fde8f1", dunkel: "#d886b0" },
  { id: "lava", name: "Lava", preis: 25, hell: "#f8d9b4", dunkel: "#c2410c" },
  { id: "nacht", name: "Sternennacht", preis: 30, hell: "#a9b2d0", dunkel: "#2e3558" },
  { id: "gold", name: "Goldschatz", preis: 45, hell: "#f8eab9", dunkel: "#b98d1c" }
];

/* Figurensätze (Bilder in figuren/<id>/, Lizenzen in figuren/LIZENZEN.txt) */
export const FIGUREN = [
  { id: "celtic", name: "Stein", preis: 0 },
  { id: "cburnett", name: "Klassisch", preis: 0 },
  { id: "merida", name: "Turnier", preis: 6 },
  { id: "fineliner", name: "Fineliner", preis: 8 },
  { id: "chessnut", name: "Tinte", preis: 10 },
  { id: "totoy", name: "Comic", preis: 12 },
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
