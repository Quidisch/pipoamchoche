/* Klassenhof Sonnweid: Lehrer-Ansicht für Herrn Wetter (Pipo 17.12.2026, Ideenliste «alles umsetzen»).
   Im Rathaus «Für Herrn Wetter» → Passwort (nur der SHA-256 steht in hof.js, LEHRER_HASH).
   - Übersicht: pro Kind Baupunkte, richtige und falsche Aufgaben in Mathe und Deutsch.
   - Häufige Fehler: nach Thema gruppiert, mit Beispielen.
   - Einstellungen: Fach für alle (gemischt / nur Mathe / nur Deutsch), Auftrag der Woche, Klassenfest auslösen.
   Braucht hof.js (KlassenHof._innen) und hof-feste.js. */
"use strict";
(function(){
  const I = () => window.KlassenHof._innen();
  let frei = false;   /* nur bis die Seite neu geladen wird */
  const pz = (r, f) => r + f ? Math.round(r / (r + f) * 100) + " %" : "–";

  function oeffnen(){
    if (frei){ ansicht("kinder"); return; }
    const { menu, ov } = I();
    menu("Für Herrn Wetter", `<p>Hier sieht Herr Wetter, wie die Klasse arbeitet, und stellt das Spiel ein.</p>
      <div class="kh-nein"><input type="password" placeholder="Passwort" aria-label="Passwort von Herrn Wetter" autocomplete="off"><button class="kh-knopf klein" data-act="lehrerlos"><b>Öffnen</b></button></div><p class="kh-warn" hidden></p>`, []);
    const m = ov().querySelector(".kh-menu"), ein = m.querySelector("input"), w = m.querySelector(".kh-warn");
    const go = async () => { if (await I().lehrerOk(ein.value)){ frei = true; ansicht("kinder"); } else { w.hidden = false; w.textContent = "Falsches Passwort."; } };
    m.querySelector("[data-act=lehrerlos]").onclick = go; ein.onkeydown = e => { if (e.key === "Enter") go(); }; setTimeout(() => ein.focus(), 30);
  }

  function ansicht(tab){
    const { S, menu, E: e, ov, lv } = I();
    const reiter = `<div class="kh-lreiter">${[["kinder", "Kinder"], ["fehler", "Häufige Fehler"], ["einst", "Einstellungen"]].map(([k, t]) => `<button class="${k === tab ? "an" : ""}" data-lt="${k}">${t}</button>`).join("")}</div>`;
    let html = "";
    if (tab === "kinder"){
      const st = S.statistik || {}, namen = [...new Set([...Object.keys(S.rang || {}), ...Object.keys(st)])].filter(n => n && n !== "Du");
      namen.sort((a, b) => (S.rang[b] || 0) - (S.rang[a] || 0));
      html = namen.length ? `<table class="kh-ltab"><thead><tr><th>Kind</th><th>Baupunkte</th><th>Aufgaben</th><th>Mathe richtig</th><th>Deutsch richtig</th><th>Zuletzt</th></tr></thead><tbody>${namen.map(n => {
        const x = st[n] || { r: 0, f: 0, m: [0, 0], d: [0, 0] }, zl = (S.log || []).find(l => l.n === n);
        return `<tr><td><b>${e(n)}</b></td><td>${S.rang[n] || 0}</td><td>${x.r + x.f}</td><td>${pz(x.m[0], x.m[1])}</td><td>${pz(x.d[0], x.d[1])}</td><td class="kh-klein">${zl ? e(zl.w) : ""}</td></tr>`; }).join("")}</tbody></table>`
        : "<p>Noch hat kein Kind gespielt.</p>";
      html += `<p class="kh-klein">Dorf-Level ${lv()}, ${Object.values(S.bau).filter(b => b && b.fertig).length} Gebäude, ${(S.tiere || []).length} Tiere.</p>`;
    } else if (tab === "fehler"){
      const f = S.fehler || [], g = {};
      for (const x of f){ const k = x.fach + " · " + x.thema; (g[k] ||= []).push(x); }
      const liste = Object.entries(g).sort((a, b) => b[1].length - a[1].length);
      html = liste.length ? liste.map(([k, xs]) => `<div class="kh-lfehler"><b>${e(k)}</b><span class="kh-lzahl">${xs.length} Mal falsch</span><small>${xs.slice(0, 4).map(x => `${e(x.n)}: ${e(x.l)}`).join(" · ")}</small></div>`).join("")
        : "<p>Noch keine Fehler gespeichert.</p>";
      html += `<p class="kh-klein">Gezeigt werden die letzten 60 falschen Aufgaben der ganzen Klasse.</p>`;
    } else {
      const fa = S.lehrerFach || "";
      html = `<h4 class="kh-festh">Aufgaben für alle</h4><div class="kh-lwahl">${[["", "Mathe und Deutsch gemischt"], ["mathe", "Nur Mathe"], ["deutsch", "Nur Deutsch"]].map(([k, t]) => `<button class="${fa === k ? "an" : ""}" data-fach2="${k}">${t}</button>`).join("")}</div>
        <h4 class="kh-festh">Auftrag der Woche</h4><p class="kh-klein">Die Kinder sehen ihn beim Öffnen des Spiels und in der Zeitung.</p>
        <div class="kh-nein"><input maxlength="120" placeholder="z. B. Baut diese Woche die Bäckerei fertig!" value="${e((S.auftrag && S.auftrag.t) || "")}" aria-label="Auftrag der Woche"><button class="kh-knopf klein" data-act="auftrag"><b>Speichern</b></button></div>
        <h4 class="kh-festh">Klassenfest</h4><p class="kh-klein">Ein Fest mit Feuerwerk und Pokal, zum Beispiel als Belohnung für die ganze Klasse.</p>`;
    }
    menu("Für Herrn Wetter", reiter + html, tab === "einst" ? [{ t: "Klassenfest jetzt feiern", sub: "Feuerwerk, Pokal, +100 Taler", go: () => window.KlassenHofFeste && KlassenHofFeste.klassenfest(I().lv(), true) },
      { t: "Alle Namen löschen", sub: "Jedes Kind wählt seinen Namen neu. Baupunkte und Statistik beginnen bei 0.", go: namenLoeschen }] : [], true);
    const m = ov().querySelector(".kh-menu");
    m.querySelectorAll("[data-lt]").forEach(b => b.onclick = () => ansicht(b.dataset.lt));
    m.querySelectorAll("[data-fach2]").forEach(b => b.onclick = () => { S.lehrerFach = b.dataset.fach2; I().log("Herr Wetter", S.lehrerFach ? `stellt die Aufgaben auf ${S.lehrerFach === "mathe" ? "Mathe" : "Deutsch"}` : "stellt Mathe und Deutsch gemischt ein"); I().speichern(); ansicht("einst"); });
    const au = m.querySelector("[data-act=auftrag]");
    if (au) au.onclick = () => { const t = String(m.querySelector(".kh-nein input").value).replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 120); S.auftrag = t ? { t, d: Date.now() } : null; if (t) I().log("Herr Wetter", `gibt den Auftrag: ${t}`); I().speichern(); I().hinweis(t ? "Auftrag gespeichert." : "Auftrag gelöscht."); ansicht("einst"); };
  }

  function namenLoeschen(){
    const { S, speichern, hinweis } = I();
    S.namenRunde = (S.namenRunde || 0) + 1; S.rang = {}; S.figur = {}; S.statistik = {}; S.fehler = []; S.lvGeber = {};
    S.log = (S.log || []).filter(l => l.n === "Das Dorf" || l.n === "Herr Wetter"); I().log("Herr Wetter", "hat alle Namen gelöscht");
    speichern(); hinweis("Alle Namen sind gelöscht. Jedes Kind gibt beim nächsten Öffnen seinen Namen neu ein.", true);
    setTimeout(() => window.KlassenHof._namenPruefen && KlassenHof._namenPruefen(), 2500);
  }
  /* Auftrag beim Öffnen zeigen (einmal pro Gerät und Auftrag) */
  function auftragZeigen(){
    const S = I().S; if (!S || !S.auftrag || !S.auftrag.t) return;
    const k = "schueler.hof.auftrag"; try { if (localStorage.getItem(k) === String(S.auftrag.d)) return; localStorage.setItem(k, String(S.auftrag.d)); } catch (e){}
    I().hinweis(`Auftrag von Herrn Wetter: ${S.auftrag.t}`, true);
  }

  window.KlassenHofLehrer = { oeffnen, auftragZeigen, knopf: () => ({ t: "Für Herrn Wetter", sub: "Lehrer-Ansicht mit Passwort", go: oeffnen }) };
})();
