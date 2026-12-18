/* Pipo 18.12.2026: «oben neben Schülerbereich will ich eine Sterne-Anzeige oben rechts».
   Zeigt das Sterne-Guthaben (../schach/sterne.js, dieselbe Währung wie in den Läden) oben rechts im Kopf.
   Antippen öffnet eine kleine Übersicht, woher die Sterne kommen. Die Zahl wird laufend aufgefrischt
   (nach jedem Spiel, jeder Prüfung, beim Zurückkehren auf die Seite und wenn ein anderes Fenster etwas ändert). */
(function(){
  "use strict";
  const knopf = document.getElementById("ssterne");
  if (!knopf) return;
  const zahl = knopf.querySelector("b");
  let mod = null, letzte = null, pop = null;
  const laden = () => mod ||= import("../schach/sterne.js?v=11").catch(() => null);

  async function auffrischen(){
    const m = await laden(); if (!m) return;
    let a; try{ a = m.aufstellung(); }catch(e){ return; }
    if (a.guthaben !== letzte){
      const neu = letzte != null && a.guthaben > letzte;
      letzte = a.guthaben; zahl.textContent = a.guthaben;
      knopf.setAttribute("aria-label", `Du hast ${a.guthaben} Sterne`);
      if (neu){ knopf.classList.remove("s-sterne-neu"); void knopf.offsetWidth; knopf.classList.add("s-sterne-neu"); }
    }
    if (pop) fuellen(a);
    knopf.hidden = false;
  }

  const zeile = (t, n) => `<li><span>${t}</span><b>${n}</b></li>`;
  function fuellen(a){
    const spiele = a.spiele + a.schach + a.kauf;
    pop.querySelector(".s-sterne-liste").innerHTML =
      zeile("Übungsprüfungen", a.pruef) + zeile("Karteikarten", a.karten) + zeile("Adventskalender", a.advent)
      + zeile("Spiele", spiele) + (a.geschenk ? zeile("Geschenk", a.geschenk) : "") + (a.ausgegeben ? zeile("In Läden ausgegeben", "−" + a.ausgegeben) : "");
    pop.querySelector(".s-sterne-total").textContent = a.guthaben;
  }
  function zu(){ if (!pop) return; pop.remove(); pop = null; knopf.setAttribute("aria-expanded", "false"); }
  async function auf(){
    const m = await laden(); if (!m) return;
    pop = document.createElement("div");
    pop.className = "s-sterne-pop"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Deine Sterne");
    pop.innerHTML = `<p class="s-sterne-kopf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg><span><b class="s-sterne-total"></b> Sterne</span></p>
      <ul class="s-sterne-liste"></ul>
      <p class="s-sterne-tipp">Sterne verdienst du mit Übungsprüfungen, Karteikarten und Spielen. Ausgeben kannst du sie im Schach, im Kartenspiel und im Klassenhof.</p>`;
    knopf.parentNode.appendChild(pop);
    knopf.setAttribute("aria-expanded", "true");
    fuellen(m.aufstellung());
  }
  knopf.addEventListener("click", e => { e.stopPropagation(); pop ? zu() : auf(); });
  document.addEventListener("click", e => { if (pop && !pop.contains(e.target)) zu(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") zu(); });

  window.addEventListener("storage", auffrischen);
  window.addEventListener("focus", auffrischen);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) auffrischen(); });
  setInterval(() => { if (!document.hidden) auffrischen(); }, 2000);
  auffrischen();
})();
