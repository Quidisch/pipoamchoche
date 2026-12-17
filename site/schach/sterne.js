/* Sterne als Währung im Schach (Pipo 17.12.2026: «bei Übungen gesammelte Sterne sind auch Währung für das Spiel»).
   Verdient werden Sterne
   - bei den Übungsprüfungen (bestes Ergebnis jeder Prüfung: ab 50 % 1 Stern, ab 70 % 2, ab 90 % 3; localStorage tafel.pruefStand),
   - in den Spielen des Schülerbereichs (Sterne von Gemeinde-Jagd, Alpstein-Blick, Schweiz-Reise, Kopfrechnen-Rennen),
   - im Schach selbst (Sieg online 3, Remis 1; Bot besiegt: Level 1–4 gibt 1, 2, 4, 10 Sterne).
   Ausgegeben werden sie im Skin-Laden. Alles pro Gerät, ohne Konto. */

const K = k => k.startsWith("schach.") ? "tafel." + k : k;   /* mit dem Konto auf allen Geräten */
const get = (k, d) => { try{ const v = localStorage.getItem(K(k)); return v == null ? d : JSON.parse(v); }catch(e){ return d; } };
const set = (k, v) => { try{ localStorage.setItem(K(k), JSON.stringify(v)); }catch(e){} };
const summe = o => Object.values(o && typeof o === "object" ? o : {}).reduce((s, n) => s + (Number.isFinite(+n) ? Math.max(0, Math.min(10, Math.round(+n))) : 0), 0);

export function aufstellung(){
  let pruef = 0;
  const st = get("tafel.pruefStand", {}) || {};
  for (const v of Object.values(st)){
    const b = v && Array.isArray(v.b) ? v.b : null; if (!b || !(b[1] > 0)) continue;
    const q = b[0] / b[1]; pruef += q >= 0.9 ? 3 : q >= 0.7 ? 2 : q >= 0.5 ? 1 : 0;
  }
  const spiele = ["schueler.gemeinden", "schueler.alpstein", "schueler.schweiz", "schueler.rennen"].reduce((s, k) => s + summe((get(k, {}) || {}).sterne), 0);
  const schach = Object.values(get("schach.sterne", {}) || {}).reduce((s, n) => s + (Number.isFinite(+n) ? Math.max(0, Math.min(10, +n)) : 0), 0);
  const ausgegeben = Math.max(0, +get("schach.ausgegeben", 0) || 0);
  return { pruef, spiele, schach, ausgegeben, guthaben: pruef + spiele + schach - ausgegeben };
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
