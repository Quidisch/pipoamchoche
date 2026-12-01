/* Durchschnitt aller Nutzerinnen und Nutzer bei den veröffentlichten Übungsprüfungen (Pipo 1.12.).
   Ohne Anmeldung: Gespeichert wird pro Übungsprüfung nur { n: Anzahl Durchgänge, s: Summe der Prozente }.
   Keine Namen, keine Zeiten, nichts über das Gerät. Jedes Gerät zählt pro Übungsprüfung nur den ersten
   ganzen Durchgang, damit Wiederholen den Schnitt nicht verzerrt.
   Firestore-Sammlung pruefSchnitt/{id}, direkt über die REST-Schnittstelle (ohne Firebase-Bibliothek).
   Die Regeln in firestore.rules erlauben pro Schreibvorgang nur +1 Durchgang und +0…100 Prozent. */
(() => {
  const PROJ = "pipoamchoche", KEYAPI = "AIzaSyAjKgqvkNQ1zk3K98kkLHEQqJJ8e2niwMA";
  const BASE = `https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents`;
  const DONE = "tafel.pruefSchnittGemeldet";
  const ID = /^pub-[a-z0-9-]{1,80}$/;
  const LS = { get(k, d){ try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
    set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} } };
  let daten = {}, geladen = null;
  const zahl = f => f ? +(f.integerValue ?? f.doubleValue ?? 0) : 0;
  const melde = () => document.dispatchEvent(new Event("pschnitt"));

  function laden(){
    return geladen ||= fetch(`${BASE}/pruefSchnitt?pageSize=300&key=${KEYAPI}`)
      .then(r => r.ok ? r.json() : {}).then(j => {
        const o = {};
        (j.documents || []).forEach(d => { const id = d.name.split("/").pop(), n = zahl(d.fields?.n), s = zahl(d.fields?.s);
          if (n > 0) o[id] = { n, pct: Math.round(s / n) }; });
        daten = o; melde();
      }).catch(() => {});
  }

  /* Ein ganzer Durchgang ist fertig: pct = 0…100 */
  function eintragen(id, pct){
    if (!ID.test(id)) return;
    const gem = LS.get(DONE, {}) || {}; if (gem[id]) return;
    const p = Math.max(0, Math.min(100, Math.round(+pct || 0)));
    gem[id] = 1; LS.set(DONE, gem);
    const name = `projects/${PROJ}/databases/(default)/documents/pruefSchnitt/${id}`;
    fetch(`${BASE}:commit?key=${KEYAPI}`, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ writes: [{ transform: { document: name, fieldTransforms: [
        { fieldPath: "n", increment: { integerValue: "1" } }, { fieldPath: "s", increment: { integerValue: String(p) } }] } }] }) })
      .then(r => { if (!r.ok) throw 0;
        const a = daten[id] || { n: 0, pct: 0 }, n = a.n + 1; daten[id] = { n, pct: Math.round((a.pct * a.n + p) / n) }; melde(); })
      .catch(() => { const g = LS.get(DONE, {}) || {}; delete g[id]; LS.set(DONE, g); });
  }

  const get = id => daten[id] || null;
  /* Text für die Karten: «Ø aller 78 % · 23 Mal gemacht» */
  const text = id => { const a = get(id); return a ? `Ø aller ${a.pct} % · ${a.n === 1 ? "1 Mal" : a.n + " Mal"} gemacht` : ""; };

  window.PruefSchnitt = { laden, eintragen, get, text };
  laden();
})();
