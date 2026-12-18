/* Sterne als Gemeinschaftswährung im Schülerbereich (Schach-Laden, Kartenspiel, Rennen).
   Pipo 17.12.2026: «die Kinder sollen mehr Sterne verdienen können», «auch in den Spielen,
   aber nicht so viele wie in den Aufgaben». Verdient werden Sterne
   AUFGABEN (viele Sterne)
   - Übungsprüfungen: bestes Ergebnis jeder Prüfung: ab 50 % 2 Sterne, ab 70 % 4, ab 90 % 6, 100 % 8 (tafel.pruefStand),
     dazu jedes Wiederholen nochmals nach denselben Stufen (tafel.pruefSterne, höchstens 3-mal pro Prüfung und Tag),
   - Karteikarten: 1 Stern für jede Karte, die «sicher» sitzt (tafel.karten, Lernstand 3; der höchste Stand zählt),
   - Adventskalender: 3 Sterne für jedes richtig gelöste Türchen (schueler.advent),
     dazu einmalig 250 Sterne für das richtige Lösungswort (schueler.advent.w, Pipo 17.12.),
   SPIELE (weniger Sterne)
   - Gemeinde-Jagd, Alpstein-Blick, Schweiz-Reise, Kopfrechnen-Rennen: ihre eigenen Sterne,
   - Biber-Sprung: 1 Stern für je 40 gesammelte Äste (schueler.biber), dazu pro Stufe einmal bis 3 Sterne (schueler.biber.sterne),
   - Schach: Sieg online 3, Remis 1 (höchstens 15 pro Tag); Bot besiegt: Level 1–4 gibt 1, 2, 4, 10 Sterne.
   - Kopfrechnen-Rennen: im Laden mit Talern gekaufte Sterne (100 Taler = 1 Stern, schueler.rennen.kauf).
   Ausgegeben werden sie in den Läden. Alles pro Gerät (mit Website-Konto auf allen Geräten). */

/* Gemeinsame Preisleiter (Pipo 17.12.2026: «gleiche die Preise von Schach, Bauernhof und dem Kartenspiel ab,
   dass alles gleich ist»). Jeder Laden nimmt nur diese Preise:
   - mini 5:  kleine Hilfe, einmal verbraucht (Klassenhof: Lieferung, Dünger, Futter, Helfer-Trupp klein, Bauplatz frei)
   - klein 15: Kleinigkeit (Schach: einfache Farben/Bilder; Klassenhof: grosser Trupp, Putztrupp)
   - normal 30: normaler Kauf (Kartenspiel: Booster und Reich-Booster; Schach: mittlere Skins; Klassenhof: goldene Deko)
   - gross 60: grösserer Kauf (Kartenspiel: grosser Booster; Schach: schöne Skins)
   - teuer 120: teuer (Kartenspiel: Alpha-Booster; Schach: besondere Skins)
   - top 200: das Teuerste (Schach: Goldschatz, Fantasie, Krone)
   Einzelkarten: gewöhnlich 1, ungewöhnlich 5, selten 15, mythisch 30, Alpha ×4. */
/* Pipo 18.12.2026: «kannst du meinem account 10000 sterne geben» → Geschenk für Pipos Konten (angemeldet, konto.stand.mail) */
const GESCHENK = { "ph.wetter@bluewin.ch": 10000, "ph.wetter@icloud.com": 10000 };
const geschenk = () => { try{ const s = JSON.parse(localStorage.getItem("konto.stand")); return s && s.uid && GESCHENK[s.mail] || 0; }catch(e){ return 0; } };

export const PREISE = { gratis: 0, mini: 5, klein: 15, normal: 30, gross: 60, teuer: 120, top: 200 };

const K = k => k.startsWith("schach.") ? "tafel." + k : k;   /* mit dem Konto auf allen Geräten */
const get = (k, d) => { try{ const v = localStorage.getItem(K(k)); return v == null ? d : JSON.parse(v); }catch(e){ return d; } };
const set = (k, v) => { try{ localStorage.setItem(K(k), JSON.stringify(v)); }catch(e){} };
const summe = o => Object.values(o && typeof o === "object" ? o : {}).reduce((s, n) => s + (Number.isFinite(+n) ? Math.max(0, Math.min(10, Math.round(+n))) : 0), 0);

const roh = k => { try{ const v = localStorage.getItem(k); return v == null ? null : JSON.parse(v); }catch(e){ return null; } };
/* Höchster je erreichter Wert: so gehen Sterne nicht verloren, wenn eine Karte wieder auf «noch lernen» fällt */
function hoch(name, n){
  const h = get("schach.hoch", {}) || {};
  if (n > (+h[name] || 0)){ h[name] = n; set("schach.hoch", h); return n; }
  return +h[name] || 0;
}

export function aufstellung(){
  let pruef = 0;
  const st = get("tafel.pruefStand", {}) || {};
  for (const v of Object.values(st)){
    const b = v && Array.isArray(v.b) ? v.b : null; if (!b || !(b[1] > 0)) continue;
    const q = b[0] / b[1]; pruef += q >= 1 ? 8 : q >= 0.9 ? 6 : q >= 0.7 ? 4 : q >= 0.5 ? 2 : 0;
  }
  /* Pipo 17.12.: Sterne fürs Wiederholen (pruefungen.js, tafel.pruefSterne {id: Summe}) */
  const wied = get("tafel.pruefSterne", {}) || {};
  if (wied && typeof wied === "object") for (const n of Object.values(wied)) if (Number.isFinite(+n)) pruef += Math.max(0, Math.min(100000, Math.round(+n)));
  let sicher = 0;
  const kart = roh("tafel.karten");
  if (Array.isArray(kart)) for (const d of kart) if (d && Array.isArray(d.cards)) for (const c of d.cards) if (c && +c.l === 3) sicher++;
  const karten = hoch("karten", Math.min(sicher, 2000));
  const adv = roh("schueler.advent"), advent = adv && adv.a && typeof adv.a === "object" ? Object.values(adv.a).filter(x => x === "ok").length * 3 + (adv.w === true ? 250 : 0) : 0;
  const bib = roh("schueler.biber"), biber = hoch("biber", Math.floor(Math.max(0, +(bib && bib.aeste) || 0) / 40))
    + Object.values(bib && bib.sterne && typeof bib.sterne === "object" ? bib.sterne : {}).reduce((s, n) => s + Math.max(0, Math.min(3, Math.round(+n) || 0)), 0); /* Pipo 18.12.: bis 3 Sterne pro Stufe */
  const spiele = ["schueler.gemeinden", "schueler.alpstein", "schueler.schweiz", "schueler.rennen"].reduce((s, k) => s + summe((get(k, {}) || {}).sterne), 0) + biber;
  const schach = Object.values(get("schach.sterne", {}) || {}).reduce((s, n) => s + (Number.isFinite(+n) ? Math.max(0, Math.min(10, +n)) : 0), 0);
  /* Kopfrechnen-Rennen: mit Talern gekaufte Sterne (Pipo 17.12.: 100 Taler = 1 Stern) */
  const kauf = Math.max(0, Math.min(100000, Math.round(+((get("schueler.rennen", {}) || {}).kauf) || 0)));
  let ausgegeben = Math.max(0, +get("schach.ausgegeben", 0) || 0);
  const aufgaben = pruef + karten + advent;
  /* Pipo 18.12.: «von den Übungsprüfungen werden die Sterne nicht gutgeschrieben». Stand «ausgegeben» höher als alles
     Verdiente (z. B. Spielstand-Code von einem anderen Gerät, gelöschte Ergebnisse), blieb das Guthaben bei 0 und neue
     Sterne verschwanden darin. Darum wird «ausgegeben» dann auf das Verdiente gekürzt: jeder neue Stern zählt sofort. */
  const gesch = geschenk();
  const verdient = aufgaben + spiele + schach + kauf + gesch;
  if (ausgegeben > verdient){ ausgegeben = verdient; set("schach.ausgegeben", verdient); }
  return { pruef, karten, advent, aufgaben, biber, spiele, schach, kauf, geschenk: gesch, ausgegeben, guthaben: Math.max(0, verdient - ausgegeben) };
}
export const guthaben = () => aufstellung().guthaben;
/* Schach-Sterne für eine Partie (einmal pro Partie). Online höchstens 15 Sterne pro Tag. */
export function gutschreiben(id, n, online){
  const s = get("schach.sterne", {}) || {}; if (s[id] != null) return 0;
  if (online){
    const tag = new Date().toISOString().slice(0, 10), t = get("schach.sterneTag", {}) || {};
    const heute = t.tag === tag ? t.n : 0; n = Math.max(0, Math.min(n, 15 - heute));
    set("schach.sterneTag", { tag, n: heute + n });
  }
  s[id] = n; set("schach.sterne", s); return n;
}
export function ausgeben(n){ if (guthaben() < n) return false; set("schach.ausgegeben", (+get("schach.ausgegeben", 0) || 0) + n); return true; }
