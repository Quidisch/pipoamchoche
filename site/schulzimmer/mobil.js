/* Klassenzimmer-Übersicht auf dem Handy: Kopfzeile oben, Leiste unten, «Mehr» als Blatt von unten.
   Die Knöpfe unten lösen nur die bestehenden Knöpfe der Seitenleiste aus; am Computer ist nichts davon sichtbar. */
(() => {
  "use strict";
  const home = document.getElementById("home"), side = home && home.querySelector(".hside");
  if (!home || !side) return;
  const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const top = document.createElement("div");
  top.className = "mtop";
  top.innerHTML = `<a class="mbrand" href="#uebersicht"><img src="tafel-logo.svg?v=2" alt=""><b>Klassenzimmer</b></a>`;
  const nav = document.createElement("nav");
  nav.className = "mnav"; nav.setAttribute("aria-label", "Bereiche");
  const items = [
    ["tafeln", "Tafeln", '<rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/>'],
    ["klassen", "Klassen", '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'],
    ["hintergruende", "Bilder", '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>'],
    ["mehr", "Mehr", '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>']
  ];
  nav.innerHTML = items.map(([k, l, d]) => `<button type="button" data-m="${k}">${ic(d)}<span>${l}</span></button>`).join("");
  const scrim = document.createElement("div");
  scrim.className = "mscrim"; scrim.hidden = true;
  home.prepend(top); home.append(scrim, nav);

  const setMore = on => { home.classList.toggle("more-open", on); scrim.hidden = !on; nav.querySelector('[data-m="mehr"]').setAttribute("aria-expanded", on); };
  nav.addEventListener("click", e => {
    const b = e.target.closest("[data-m]"); if (!b) return;
    if (b.dataset.m === "mehr"){ setMore(!home.classList.contains("more-open")); return; }
    setMore(false);
    side.querySelector(`.hnav[data-sec="${b.dataset.m}"]`)?.click();
    home.querySelector(".hmain")?.scrollTo({ top: 0 });
  });
  scrim.addEventListener("click", () => setMore(false));
  side.addEventListener("click", e => { if (e.target.closest("button,a") && !e.target.closest('[data-bk="theme"]')) setMore(false); });
  addEventListener("keydown", e => { if (e.key === "Escape") setMore(false); });

  const sync = () => {
    const cur = side.querySelector('.hnav[data-sec][aria-current="true"]')?.dataset.sec;
    nav.querySelectorAll("[data-m]").forEach(b => { if (b.dataset.m !== "mehr") b.setAttribute("aria-current", b.dataset.m === cur); });
  };
  new MutationObserver(sync).observe(side, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  sync();
})();

/* Werkzeugleiste der Tafel auf dem Handy: nie seitlich wischen. Was nicht Platz hat, wird ausgeblendet
   und ist unter «Mehr» erreichbar (dort sind alle Werkzeuge in Ordnern). */
(() => {
  "use strict";
  const dock = document.getElementById("dock"); if (!dock) return;
  const small = matchMedia("(max-width:760px), (max-height:500px)");
  let busy = false;
  const fit = () => {
    if (busy) return; busy = true;
    dock.querySelectorAll(".dk.mhide").forEach(b => b.classList.remove("mhide"));
    if (small.matches && !document.body.classList.contains("home")){
      const cand = [...dock.querySelectorAll(":scope > .dk[data-add]")].reverse();
      const bg = dock.querySelector(":scope > .dk[data-bgp]"); if (bg) cand.push(bg);
      for (const b of cand){ if (dock.scrollWidth <= dock.clientWidth + 1) break; b.classList.add("mhide"); }
    }
    busy = false;
  };
  new MutationObserver(() => requestAnimationFrame(fit)).observe(dock, { childList: true });
  new MutationObserver(() => requestAnimationFrame(fit)).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  addEventListener("resize", () => requestAnimationFrame(fit));
  fit();
})();

/* Seitenleiste der Übersicht am Computer: Konto, Pausen, Hell/Dunkel, Sichern, Laden und Rezepte unten
   nur als kleine Symbole in einer Zeile (Name erscheint beim Darüberfahren). Auf dem Handy bleiben sie im «Mehr»-Blatt mit Text. */
(() => {
  "use strict";
  const side = document.querySelector("#home .hside"), grow = side && side.querySelector(".grow");
  if (!grow) return;
  const foot = document.createElement("div");
  foot.className = "hfoot";
  grow.after(foot);
  const gather = () => { let n = foot.nextSibling; while (n){ const nx = n.nextSibling; foot.append(n); n = nx; } };
  gather();
  new MutationObserver(gather).observe(side, { childList: true });
})();
