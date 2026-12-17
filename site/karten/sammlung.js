/* Sammlung, Decks und Laden von «Fünf Reiche».
   Pipo 17.12.2026: Karten muss man mit den Sternen aus den Übungen kaufen (gleiche Sterne wie im Schach), eher teuer.
   Preise nach Pipos Zettel: gewöhnlich fast geschenkt, ungewöhnlich günstig, selten normal, mythisch teuer, Alpha-Set extra teuer.
   Grund-Quellen sind gratis und unbegrenzt (wie im grossen Vorbild). Alles pro Gerät (mit Konto auf allen Geräten: Schlüssel tafel.*). */
import { KARTEN, SAMMEL, STARTDECKS } from "./karten.js";
import * as Sterne from "../schach/sterne.js";

const get = (k, d) => { try{ const v = localStorage.getItem("tafel.fr." + k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } };
const set = (k, v) => { try{ localStorage.setItem("tafel.fr." + k, JSON.stringify(v)); }catch(e){} };

/* Nur auf dem Testlink (…/karten/?test=1): eigene Test-Sterne, damit man den Laden ausprobieren kann */
export const TEST = false; /* Testlink ?test=1 seit Live (17.12.) aus */
export function guthaben(){ return TEST ? get("testSterne", 2000) : Sterne.guthaben(); }
function zahlen(n){
  if (TEST){ const g = get("testSterne", 2000); if (g < n) return false; set("testSterne", g - n); return true; }
  return Sterne.ausgeben(n);
}

export const PREIS = { g: 1, u: 3, s: 10, m: 30 };
export const ALPHA_FAKTOR = 5;
const R5 = { G: "Glut", F: "Flut", W: "Wald", L: "Licht", S: "Schatten" };
export const BOOSTER = {
  normal: { name: "Booster", preis: 25, text: "8 Karten aus allen Reichen: 5 gewöhnliche, 2 ungewöhnliche, 1 seltene (manchmal mythisch)" },
  ...Object.fromEntries(Object.entries(R5).map(([f, n]) => [f, { name: n + "-Booster", preis: 35, reich: f, text: `8 Karten nur aus dem Reich ${n} (5 gewöhnliche, 2 ungewöhnliche, 1 seltene oder mythische)` }])),
  gross: { name: "Grosser Booster", preis: 70, text: "15 Karten: 9 gewöhnliche, 4 ungewöhnliche, 2 seltene (manchmal mythisch)" },
  alpha: { name: "Alpha-Booster", preis: 120, text: "8 Karten der ersten Auflage mit Alpha-Stempel: 4 ungewöhnliche, 3 seltene, 1 mythische" },
  verdienst: { name: "Verdienst-Booster", preis: null, text: "Nur mit einem Gutscheincode: 8 Karten, 3 ungewöhnliche, 3 seltene, 2 mythische" },
  tag: { name: "Tagesgeschenk", preis: null, text: "Jeden Tag gratis 3 gewöhnliche Karten. Jeder 7. Tag in Folge: 1 ungewöhnliche dazu." },
  gold: { name: "Goldener Verdienst-Booster", preis: null, text: "Nur mit einem Gutscheincode: 8 Alpha-Karten, 2 ungewöhnliche, 3 seltene, 3 mythische" } };
export const SEL_NAME = { g: "gewöhnlich", u: "ungewöhnlich", s: "selten", m: "mythisch" };

export const sammlung = () => get("sammlung", {});
export const alpha = () => get("alpha", {});
export function anzahl(id){ const k = KARTEN[id]; if (k && k.grund) return Infinity; return (sammlung()[id] || 0) + (alpha()[id] || 0); }
function dazu(ids, istAlpha){
  const s = istAlpha ? alpha() : sammlung();
  for (const id of ids) s[id] = (s[id] || 0) + 1;
  set(istAlpha ? "alpha" : "sammlung", s);
}
export const hatStart = () => !!get("start", null);
export function startWaehlen(name){
  if (hatStart() || !STARTDECKS[name]) return false;
  const d = STARTDECKS[name];
  dazu(d.karten.filter(id => !KARTEN[id].grund), false);
  set("start", name);
  set("decks", [{ name: d.name, karten: d.karten.slice() }]); set("deck", 0);
  return true;
}
export const decks = () => get("decks", []);
export function deckSpeichern(i, deck){ const a = decks(); if (i == null || i >= a.length) a.push(deck); else a[i] = deck; set("decks", a); return i == null ? a.length - 1 : i; }
export function deckLoeschen(i){ const a = decks(); a.splice(i, 1); set("decks", a); if (get("deck", 0) >= a.length) set("deck", 0); }
export const aktivesDeck = () => get("deck", 0);
export const aktivSetzen = i => set("deck", i);

/* Kann das Deck mit der eigenen Sammlung gebaut werden? */
export function fehlend(deck){
  const n = {}; for (const id of deck) n[id] = (n[id] || 0) + 1;
  return Object.entries(n).filter(([id, c]) => anzahl(id) < c).map(([id, c]) => ({ id, fehlt: c - anzahl(id) }));
}

const zufall = a => a[Math.floor(Math.random() * a.length)];
const pool = (sel, reich) => { const p = SAMMEL.filter(k => k.sel === sel && !k.grund && (!reich || k.reich === reich)); return p.length ? p : SAMMEL.filter(k => k.sel === sel && !k.grund); };
const zieh = (n, sel, reich) => [...Array(n)].map(() => zufall(pool(sel, reich)));
const selten = reich => zufall(pool(Math.random() < 1 / 7 ? "m" : "s", reich));
export const alphaBooster = art => art === "alpha" || art === "gold";
function packen(art){
  const b = BOOSTER[art];
  if (art === "alpha") return zieh(4, "u").concat(zieh(3, "s"), zieh(1, "m"));
  if (art === "verdienst") return zieh(3, "u").concat(zieh(3, "s"), zieh(2, "m"));
  if (art === "gold") return zieh(2, "u").concat(zieh(3, "s"), zieh(3, "m"));
  if (art === "tag") return zieh(3, "g");
  if (art === "gross") return zieh(9, "g").concat(zieh(4, "u"), [selten(), selten()]);
  return zieh(5, "g", b.reich).concat(zieh(2, "u", b.reich), [selten(b.reich)]);
}
export function boosterKaufen(art){
  const b = BOOSTER[art]; if (!b || b.preis == null || !zahlen(b.preis)) return null;
  const ids = packen(art).map(k => k.id);
  dazu(ids, alphaBooster(art));
  return ids;
}

/* Tagesgeschenk (Pipo 17.12.: «im Shop etwas, das nicht viel wert hat, pro Tag gratis») */
const tagNr = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
export const geschenkFrei = () => get("geschenk", { tag: 0, serie: 0 }).tag !== tagNr();
/* Serie: so viele Tage in Folge abgeholt (gestern abgeholt = Serie geht weiter). Jeder 7. Tag gibt eine ungewöhnliche Karte dazu. */
export function geschenkSerie(){ const g = get("geschenk", { tag: 0, serie: 0 }); return g.tag >= tagNr() - 1 ? g.serie : 0; }
export function geschenkHolen(){
  if (!geschenkFrei()) return null;
  const serie = geschenkSerie() + 1;
  set("geschenk", { tag: tagNr(), serie });
  const karten = packen("tag").concat(serie % 7 === 0 ? zieh(1, "u") : []);
  const ids = karten.map(k => k.id);
  dazu(ids, false);
  return { ids, serie };
}

/* ---------- Gutscheincodes (Verdienst-Booster) ---------- */
async function sha(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
const LOKAL = typeof location !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]emu=1\b/.test(location.search);
export async function codeEinloesen(eingabe){
  const { SALZ, CODES } = await import("./codes.js?v=1");
  const c = String(eingabe || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (c.length !== 10) return { fehler: "Ein Code sieht so aus: VD-ABCD-EFGH." };
  const h1 = await sha(SALZ + c), h2 = (await sha(h1)).slice(0, 24), art = CODES[h2];
  if (!art) return { fehler: "Diesen Code gibt es nicht. Hast du dich vertippt?" };
  const lokal = get("codes", []);
  if (lokal.includes(h2)) return { fehler: "Diesen Code hast du schon eingelöst." };
  if (!LOKAL){
    try{
      const N = await import("../schach/netz.js?v=2");
      const { F, db, uid } = await N.verbinden();
      await F.setDoc(F.doc(db, "kartencodes", h1), { u: uid, t: F.serverTimestamp() });
    }catch(e){
      if (e && e.code === "permission-denied") return { fehler: "Dieser Code wurde schon eingelöst." };
      return { fehler: "Keine Verbindung. Versuch es nochmals, wenn du Internet hast." };
    }
  }
  lokal.push(h2); set("codes", lokal);
  const ids = packen(art).map(k => k.id);
  dazu(ids, alphaBooster(art));
  return { art, ids };
}
export function einzelPreis(id, istAlpha){ const k = KARTEN[id]; return (PREIS[k.sel] || 1) * (istAlpha ? ALPHA_FAKTOR : 1); }
export function einzelKaufen(id, istAlpha){
  const k = KARTEN[id]; if (!k || k.grund || k.stein) return false;
  if (!zahlen(einzelPreis(id, istAlpha))) return false;
  dazu([id], istAlpha); return true;
}
