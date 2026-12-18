/* Sammlung, Decks und Laden von «Fünf Reiche».
   Pipo 17.12.2026: Karten muss man mit den Sternen aus den Übungen kaufen (gleiche Sterne wie im Schach), eher teuer.
   Preise nach Pipos Zettel: gewöhnlich fast geschenkt, ungewöhnlich günstig, selten normal, mythisch teuer, Alpha-Set extra teuer.
  Pipo 17.12.2026 (spät): Preise in Schach, Kartenspiel und Klassenhof angleichen → Preisleiter PREISE in ../schach/sterne.js.
   Grund-Quellen sind gratis und unbegrenzt (wie im grossen Vorbild). Alles pro Gerät (mit Konto auf allen Geräten: Schlüssel tafel.*). */
import { KARTEN, SAMMEL, STARTDECKS } from "./karten.js";
import * as Sterne from "../schach/sterne.js?v=11";

const get = (k, d) => { try{ const v = localStorage.getItem("tafel.fr." + k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } };
const set = (k, v) => { try{ localStorage.setItem("tafel.fr." + k, JSON.stringify(v)); }catch(e){} };

/* Nur auf dem Testlink (…/karten/?test=1): eigene Test-Sterne, damit man den Laden ausprobieren kann */
export const TEST = false; /* Testlink ?test=1 seit Live (17.12.) aus */
export function guthaben(){ return TEST ? get("testSterne", 2000) : Sterne.guthaben(); }
function zahlen(n){
  if (TEST){ const g = get("testSterne", 2000); if (g < n) return false; set("testSterne", g - n); return true; }
  return Sterne.ausgeben(n);
}

/* Pipo 18.12.2026: «spielen gegen den Bot soll immer 1 Stern kosten» (auch die Übungspartie; Tutorial-Lektionen nicht).
   Pipo 18.12. später: «soll zwei Sterne kosten oder null mit 3 Aufgaben». */
export const BOT_PREIS = 2;
export const GRATIS_AUFGABEN = 3;
export const botPartieZahlen = () => zahlen(BOT_PREIS);
/* Pipo 18.12.2026: «gegen Bot gibt auch wenig Sterne»: ein Sieg gegen den Bot bringt ein paar Sterne zurück.
   Je stärker der Bot, desto mehr. Übungspartie 1 Stern. Höchstens 20 Sterne pro Tag aus Bot-Partien. */
export const SIEG_STERNE = { leicht: 1, mittel: 2, schwer: 3, profi: 5, ueben: 1 };
export const SIEG_MAX_TAG = 20;
export function siegSterne(stufe){
  if (TEST) return 0;
  const tag = new Date().toISOString().slice(0, 10), t = get("sterneTag", {}) || {}, heute = t.tag === tag ? +t.n || 0 : 0;
  const n = Math.max(0, Math.min(SIEG_STERNE[stufe] || 0, SIEG_MAX_TAG - heute)); if (!n) return 0;
  const gut = Sterne.gutschreiben("fr-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n, false);
  set("sterneTag", { tag, n: heute + gut }); return gut;
}
export const PREIS = { g: 1, u: 5, s: 15, m: 30 };
export const ALPHA_FAKTOR = 4;
/* Pipo 18.12.2026: «Alpha-Karten will ich nicht, dass man sie kaufen kann, man kann sie nur ziehen».
   Kein Alpha-Booster und keine Alpha-Einzelkarten mehr im Laden. Jede Karte aus einem Booster
   (auch Tagesgeschenk, Tutorial, Verdienst) ist mit 1 zu 20 eine Alpha-Karte. Wer schon Alpha-Karten hat, behält sie. */
export const ALPHA_CHANCE = 1 / 20;
export const ALPHA_ERKLAERUNG = "Alpha-Karten sind die erste Auflage. Sie haben einen α-Stempel. Man kann sie nicht kaufen. Man bekommt sie nur selten aus einem Booster: etwa jede 20. Karte. Sie sind 4-mal so viel wert. Im Spiel sind sie gleich stark.";
const R5 = { G: "Glut", F: "Flut", W: "Wald", L: "Licht", S: "Schatten" };
export const BOOSTER = {
  normal: { name: "Booster", preis: 30, text: "8 Karten aus allen Reichen: 5 gewöhnliche, 2 ungewöhnliche, 1 seltene (manchmal mythisch). Mit Glück ist eine Alpha-Karte dabei." },
  ...Object.fromEntries(Object.entries(R5).map(([f, n]) => [f, { name: n + "-Booster", preis: 30, reich: f, text: `8 Karten nur aus dem Reich ${n} (5 gewöhnliche, 2 ungewöhnliche, 1 seltene oder mythische)` }])),
  gross: { name: "Grosser Booster", preis: 60, text: "15 Karten: 9 gewöhnliche, 4 ungewöhnliche, 2 seltene (manchmal mythisch)" },
  alpha: { name: "Alpha-Booster", preis: null, text: "8 Karten der ersten Auflage mit Alpha-Stempel: 4 ungewöhnliche, 3 seltene, 1 mythische" },
  verdienst: { name: "Verdienst-Booster", preis: null, text: "Nur mit einem Gutscheincode: 8 Karten, 3 ungewöhnliche, 3 seltene, 2 mythische" },
  tag: { name: "Tagesgeschenk", preis: null, text: "Jeden Tag gratis 3 gewöhnliche Karten. Jeder 7. Tag in Folge: 1 ungewöhnliche dazu." },
  gold: { name: "Goldener Verdienst-Booster", preis: null, text: "Nur mit einem Gutscheincode: 8 Alpha-Karten, 2 ungewöhnliche, 3 seltene, 3 mythische" } };
export const SEL_NAME = { g: "gewöhnlich", u: "ungewöhnlich", s: "selten", m: "mythisch" };

export const sammlung = () => get("sammlung", {});
export const alpha = () => get("alpha", {});
export function anzahl(id){ const k = KARTEN[id]; if (k && k.grund) return Infinity; return (sammlung()[id] || 0) + (alpha()[id] || 0); }
/* Karten aus einer Packung einlegen. Gibt die Ids zurück, mit ids.alpha = [true/false pro Karte]. */
function einlegen(ids, art){
  const fl = alphaBooster(art) ? ids.map(() => true) : ids.map(() => Math.random() < ALPHA_CHANCE);
  dazu(ids.filter((_, i) => !fl[i]), false); dazu(ids.filter((_, i) => fl[i]), true);
  ids.alpha = fl; return ids;
}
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
  return einlegen(packen(art).map(k => k.id), art);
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
  const ids = einlegen(karten.map(k => k.id), "tag");
  return { ids, serie };
}

/* ---------- Gutscheincodes (Verdienst-Booster) ---------- */
async function sha(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
const LOKAL = typeof location !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]emu=1\b/.test(location.search);
export async function codeEinloesen(eingabe){
  const { SALZ, CODES } = await import("./codes.js?v=3");
  const c = String(eingabe || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (c.length !== 10) return { fehler: "Ein Code sieht so aus: VD-ABCD-EFGH." };
  const h1 = await sha(SALZ + c), h2 = (await sha(h1)).slice(0, 24), art = CODES[h2];
  if (!art) return { fehler: "Diesen Code gibt es nicht. Hast du dich vertippt?" };
  const lokal = get("codes", []);
  if (lokal.includes(h2)) return { fehler: "Diesen Code hast du schon eingelöst." };
  if (!LOKAL){
    try{
      const N = await import("../schach/netz.js?v=3");
      const { F, db, uid } = await N.verbinden();
      await F.setDoc(F.doc(db, "kartencodes", h1), { u: uid, t: F.serverTimestamp() });
    }catch(e){
      if (e && e.code === "permission-denied") return { fehler: "Dieser Code wurde schon eingelöst." };
      return { fehler: "Keine Verbindung. Versuch es nochmals, wenn du Internet hast." };
    }
  }
  lokal.push(h2); set("codes", lokal);
  const ids = einlegen(packen(art).map(k => k.id), art);
  return { art, ids };
}
export function einzelPreis(id, istAlpha){ const k = KARTEN[id]; return (PREIS[k.sel] || 1) * (istAlpha ? ALPHA_FAKTOR : 1); }
export function einzelKaufen(id, istAlpha){
  const k = KARTEN[id]; if (!k || k.grund || k.stein) return false;
  if (istAlpha) return false;   /* Alpha-Karten kann man nicht kaufen */
  if (!zahlen(einzelPreis(id, false))) return false;
  dazu([id], istAlpha); return true;
}

/* ---------- Tauschbörse (Pipo 17.12.: «Karten verschenken mit einem Code, für jede Karte ein individueller Code, ohne Ingame-Währung») ----------
   Verschenken: eine Karte verlässt die Sammlung, dafür entsteht kartengeschenk/{Code} in Firestore.
   Einlösen: Wer den Code eintippt, trägt sich als Empfänger ein (geht nur einmal) und bekommt die Karte.
   Zurücknehmen: Solange niemand eingelöst hat, kann man das Geschenk löschen und bekommt die Karte zurück. */
const ZEICHEN = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const geschenkCode = () => { const z = new Uint32Array(8); crypto.getRandomValues(z); return [...z].map(x => ZEICHEN[x % ZEICHEN.length]).join(""); };
export const codeZeigen = c => c.slice(0, 4) + "-" + c.slice(4);
function weg(id, istAlpha){
  const s = istAlpha ? alpha() : sammlung();
  if (!(s[id] > 0)) return false;
  s[id]--; if (!s[id]) delete s[id];
  set(istAlpha ? "alpha" : "sammlung", s); return true;
}
export const meineGeschenke = () => get("tausch", []);
const netz = () => import("../schach/netz.js?v=3").then(N => N.verbinden());
export async function verschenken(id, istAlpha){
  const k = KARTEN[id]; if (!k || k.grund || k.stein) return { fehler: "Diese Karte kann man nicht verschenken." };
  if (!((istAlpha ? alpha() : sammlung())[id] > 0)) return { fehler: "Du hast diese Karte nicht." };
  try{
    const { F, db, uid } = await netz();
    for (let i = 0; i < 5; i++){
      const code = geschenkCode();
      try{ await F.setDoc(F.doc(db, "kartengeschenk", code), { k: id, a: !!istAlpha, u: uid, e: "", t: F.serverTimestamp() }); }
      catch(e){ if (e.code === "permission-denied" && i < 4) continue; throw e; }
      weg(id, istAlpha);
      const l = meineGeschenke(); l.unshift({ c: code, k: id, a: !!istAlpha }); set("tausch", l.slice(0, 60));
      return { code };
    }
  }catch(e){ console.warn(e); return { fehler: "Keine Verbindung. Versuch es nochmals, wenn du Internet hast." }; }
}
export async function geschenkStatus(code){
  const { F, db } = await netz();
  const s = await F.getDoc(F.doc(db, "kartengeschenk", code));
  return s.exists() ? (s.get("e") ? "eingeloest" : "offen") : "weg";
}
export async function zuruecknehmen(code){
  const l = meineGeschenke(), g = l.find(x => x.c === code); if (!g) return { fehler: "Diesen Code kenne ich nicht." };
  try{
    const { F, db } = await netz();
    if (await geschenkStatus(code) !== "offen") return { fehler: "Dieser Code wurde schon eingelöst." };
    await F.deleteDoc(F.doc(db, "kartengeschenk", code));
  }catch(e){ console.warn(e); return { fehler: e && e.code === "permission-denied" ? "Dieser Code wurde schon eingelöst." : "Keine Verbindung." }; }
  dazu([g.k], g.a); set("tausch", l.filter(x => x.c !== code));
  return { id: g.k, alpha: g.a };
}
export function geschenkVergessen(code){ set("tausch", meineGeschenke().filter(x => x.c !== code)); }
export async function geschenkEinloesen(eingabe){
  const code = String(eingabe || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!/^[A-HJ-NP-Z2-9]{8}$/.test(code)) return { fehler: "Ein Karten-Code hat 8 Zeichen, zum Beispiel K7QM-2PXA." };
  try{
    const { F, db, uid } = await netz();
    const ref = F.doc(db, "kartengeschenk", code);
    const s = await F.getDoc(ref);
    if (!s.exists()) return { fehler: "Diesen Code gibt es nicht (oder er wurde zurückgenommen)." };
    const d = s.data();
    if (d.u === uid) return { fehler: "Das ist dein eigener Code. Gib ihn jemand anderem!" };
    if (d.e) return { fehler: "Dieser Code wurde schon eingelöst." };
    if (!KARTEN[d.k]) return { fehler: "Diese Karte kenne ich nicht." };
    await F.updateDoc(ref, { e: uid, te: F.serverTimestamp() });
    dazu([d.k], !!d.a);
    return { id: d.k, alpha: !!d.a };
  }catch(e){ console.warn(e); return { fehler: e && e.code === "permission-denied" ? "Dieser Code wurde schon eingelöst." : "Keine Verbindung. Versuch es nochmals, wenn du Internet hast." }; }
}

/* ---------- Tutorials (Pipo 17.12.) ---------- */
export const tutorialStand = () => get("tutorial", {});
export function lektionFertig(id){ const t = tutorialStand(); t[id] = 1; set("tutorial", t); }
export const lehrerStufe = () => get("lehrer", "einfach");
export const lehrerStufeSetzen = v => set("lehrer", v);
/* Einmal pro Tutorial-Stufe ein Booster gratis, wenn alle Lektionen geschafft sind */
export const belohnungGeholt = stufe => !!get("tutBel", {})[stufe];
export function belohnungHolen(stufe){
  const b = get("tutBel", {}); if (b[stufe]) return null;
  b[stufe] = 1; set("tutBel", b);
  return einlegen(packen("normal").map(k => k.id), "normal");
}
