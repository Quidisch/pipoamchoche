/* Klassenhof Sonnweid – Täglicher Besuch (Pipo 18.12.: aus den Ideen «Täglicher Besuch» gewählt).
   Wer jeden Tag vorbeischaut, bekommt eine kleine Überraschung für das Dorf-Lager (Waren und Taler, keine Sterne).
   Serie wie beim Tagesgeschenk im Kartenspiel: 7 Tage, Tag 7 ist der grosse Korb; ein verpasster Tag = wieder Tag 1.
   Pro Gerät gespeichert (schueler.hof.besuch). */
(function(){
  "use strict";
  const KEY = "schueler.hof.besuch";
  const GABEN = [
    { taler: 5 },
    { holz: 4, stein: 3 },
    { taler: 8, eier: 3 },
    { weizen: 5, ruebli: 4 },
    { taler: 12 },
    { milch: 3, wolle: 3, honig: 2 },
    { taler: 20, bretter: 4, brot: 3, kaese: 2 }
  ];
  const tagNr = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);
  const lesen = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { tag: 0, serie: 0 }; } catch (e){ return { tag: 0, serie: 0 }; } };
  const frei = () => lesen().tag !== tagNr();
  const serieHeute = () => { const b = lesen(); return b.tag === tagNr() - 1 ? b.serie + 1 : 1; };
  const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function name(k){ return k === "taler" ? "Taler" : (window.HofDaten && HofDaten.SACHEN[k] ? HofDaten.SACHEN[k].name : k); }
  function bild(k, I){ return k === "taler" ? `<span class="kh-btaler">T</span>` : `<img src="${I.symbolUrl(k)}" alt="">`; }
  function zeigen(){
    const I = KlassenHof._innen(), S = KlassenHof._S(), schon = !frei(), n = schon ? lesen().serie : serieHeute(), platz = (n - 1) % 7, gabe = GABEN[platz];
    const tage = GABEN.map((g, i) => `<div class="kh-btag${i < platz || (schon && i === platz) ? " hat" : i === platz ? " heute" : ""}"><small>Tag ${i + 1}</small>${i === 6 ? "<b>Korb</b>" : ""}<span>${Object.keys(g).slice(0, 2).map(k => bild(k, I)).join("")}</span></div>`).join("");
    const liste = Object.entries(gabe).map(([k, v]) => `${v} ${E(name(k))}`).join(", ");
    I.menu("Täglicher Besuch", `<p>Schön, dass du heute vorbeischaust! ${n > 1 ? `Du kommst schon <b>${n} Tage</b> hintereinander.` : "Komm morgen wieder, dann wird die Überraschung grösser."}</p>
      <div class="kh-besuch">${tage}</div><p class="kh-klein">${schon ? `Heute schon abgeholt: <b>${liste}</b>. Morgen gibt es die nächste Überraschung.` : `Heute für das Dorf-Lager: <b>${liste}</b>.`} Wenn du einen Tag auslässt, beginnt die Serie wieder bei Tag 1.</p>`,
      schon ? [] : [{ t: "Überraschung abholen", sub: liste, go: () => {
        if (!frei()){ I.zu(); return; } for (const [k, v] of Object.entries(gabe)) S.lager[k] = (S.lager[k] || 0) + v;
        try { localStorage.setItem(KEY, JSON.stringify({ tag: tagNr(), serie: n })); } catch (e){}
        I.log(S.ich, `hat beim täglichen Besuch etwas mitgebracht (Tag ${n})`); I.speichern(); I.zu(); I.oben(); I.hinweis(`Danke! Im Lager: ${liste}`, true);
      } }]);
  }
  /* Nach dem Öffnen warten, bis nichts anderes offen ist (Name, Erste Schritte, Auftrag) */
  function anbieten(versuch = 0){
    if (!frei() || versuch > 20) return;
    const ov = document.querySelector(".kh"); if (!ov || !window.KlassenHof) return;
    const S = KlassenHof._S(), m = ov.querySelector(".kh-menu"), a = ov.querySelector(".kh-aufgabe");
    if (S.ich === "Du" || (m && !m.hidden) || (a && !a.hidden) || (window.KlassenHofInnen && KlassenHofInnen.offen())) return setTimeout(() => anbieten(versuch + 1), 3000);
    zeigen();
  }
  window.KlassenHofBesuch = { anbieten, zeigen, frei, _GABEN: GABEN, _KEY: KEY };
})();
