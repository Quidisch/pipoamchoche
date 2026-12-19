/* Klassenhof Sonnweid: Tag und Nacht, Jahreszeiten und Töne (Pipo 17.12.2026, Ideenliste «alles umsetzen»).
   - Tag/Nacht nach der echten Uhrzeit: am Abend wird es dunkel, Laternen und Türen leuchten.
   - Jahreszeiten nach dem echten Monat: Frühling Blüten, Sommer klar, Herbst Blätter, Winter leichter Schnee (kein Weihnachtsthema).
   - Töne mit Web Audio (keine Dateien), mit Knopf ausschaltbar, gespeichert pro Gerät (schueler.hof.ton).
   Braucht hof.js (KlassenHof._innen). */
"use strict";
(function(){
  const I = () => window.KlassenHof._innen();
  const ALT_LAMPEN = [[13.2, 12], [18.6, 12], [10.6, 16], [10.6, 8], [20.4, 12]];   /* Laternen am Dorfplatz (hof-altstadt.js) */
  const LICHT = new Set(["strassenlaterne", "laterne", "lampe", "mondlampe", "fackel", "lichterkette", "leuchtturm"]);

  /* ---------- Tageszeit ---------- */
  /* Pipo 18.12.: «mache, dass ein Tag 1 h geht» → Dorfuhr: 24 Dorfstunden in einer echten Stunde (alle Geräte gleich) */
  const TAG_MS = 3600000;
  /* Pipo 18.12.: «die Nacht soll doppelt so schnell gehen wie der Tag» → Tag 6–19 Uhr normal, Nacht 19–6 Uhr doppelt so schnell; ein ganzer Tag bleibt 1 echte Stunde
     (13 Tagesstunden + 11 Nachtstunden / 2 = 18,5 Teile: Tag ≈ 42 Min., Nacht ≈ 18 Min.) */
  const TAG_H = 13, NACHT_H = 11, TEILE = TAG_H + NACHT_H / 2;
  function stunde(){ const u = (Date.now() % TAG_MS) / TAG_MS * TEILE; return u < TAG_H ? 6 + u : (19 + (u - TAG_H) * 2) % 24; }
  function uhr(){ const h = stunde(); return { h: Math.floor(h), m: Math.floor(h % 1 * 60) }; }
  function uhrText(){ const u = uhr(); return `${u.h}.${String(u.m).padStart(2, "0")} Uhr`; }
  function dunkel(){
    const h = stunde();
    if (h >= 7.5 && h < 17) return 0;
    if (h >= 17 && h < 19) return (h - 17) / 2 * .6;
    if (h >= 6 && h < 7.5) return (7.5 - h) / 1.5 * .6;
    return .6;
  }
  function jahreszeit(d = new Date()){ const m = d.getMonth() + 1; return m >= 3 && m <= 5 ? "fruehling" : m >= 6 && m <= 8 ? "sommer" : m >= 9 && m <= 11 ? "herbst" : "winter"; }
  const NAMEN = { fruehling: "Frühling", sommer: "Sommer", herbst: "Herbst", winter: "Winter" };

  let teile = [], test = null;
  function zeichnen(g, t, dt, cam, vw, vh){
    const { S, T } = I(); if (!S) return;
    const jz = (test && test.jz) || jahreszeit(), dk = test && test.dk !== undefined ? test.dk : dunkel();
    /* Jahreszeiten-Teilchen */
    const farbe = { fruehling: ["#f8c8d8", "#ffffff", "#f0a0c0"], herbst: ["#d8782a", "#e8a030", "#b84a20", "#c89a30"], winter: ["#ffffff", "#e8f0f8"] }[jz];
    if (farbe){
      const soll = jz === "winter" ? 60 : 26;
      while (teile.length < soll) teile.push({ x: cam.x + Math.random() * vw, y: cam.y + Math.random() * vh, vx: (Math.random() - .3) * .012, vy: .01 + Math.random() * .015, p: Math.random() * 6, f: farbe[Math.floor(Math.random() * farbe.length)] });
      for (const p of teile){
        p.p += dt / 600; p.x += (p.vx + Math.sin(p.p) * .01) * dt; p.y += p.vy * dt;
        if (p.y > cam.y + vh + 4 || p.x < cam.x - 8 || p.x > cam.x + vw + 8){ p.y = cam.y - 4; p.x = cam.x + Math.random() * vw; }
        g.fillStyle = p.f; const s = jz === "winter" ? 1 : (Math.floor(p.p) % 2 ? 2 : 1);
        g.fillRect(Math.round(p.x), Math.round(p.y), s, jz === "herbst" ? 1 : s);
      }
    } else teile = [];
    if (jz === "winter"){ g.fillStyle = "rgba(235,242,250,.10)"; g.fillRect(cam.x, cam.y, vw, vh); }
    if (jz === "herbst"){ g.fillStyle = "rgba(200,120,40,.06)"; g.fillRect(cam.x, cam.y, vw, vh); }
    /* Nacht */
    if (dk <= 0) return;
    /* Pipo 18.12.: «das Licht ist nicht passend» → Licht schneidet Löcher in die Dunkelheit (wird nie weiss),
       dazu nur ein leiser warmer Schein. Nacht-Ebene in eigener Leinwand. */
    const W = Math.ceil(vw), H = Math.ceil(vh);
    if (!nachtC) nachtC = document.createElement("canvas");
    if (nachtC.width !== W || nachtC.height !== H){ nachtC.width = W; nachtC.height = H; }
    const n = nachtC.getContext("2d"); n.globalCompositeOperation = "source-over"; n.clearRect(0, 0, W, H);
    n.fillStyle = `rgba(14,18,52,${dk})`; n.fillRect(0, 0, W, H);
    const stark = dk / .6, flacker = t => .9 + Math.sin(t / 180) * .05 + Math.sin(t / 47) * .03;
    const lichter = [];
    for (const d of S.deko || []) if (LICHT.has(d.id) || /^la_/.test(d.id)) lichter.push([d.x * T + 8, d.y * T - 2, 34, flacker(t + d.x * 90)]);
    for (const l of (I().lampen ? I().lampen() : [])) lichter.push([l.x * T + (l.seite ? 4 : 9), l.y * T - 7, 36, flacker(t + l.x * 70 + l.y * 13)]);
    const AL = window.KlassenHofAltstadt && KlassenHofAltstadt.lichter ? KlassenHofAltstadt.lichter() : ALT_LAMPEN.map(([lx, ly]) => [lx * T + 1, ly * T - 12, 36]);
    for (const [lx, ly, r] of AL) lichter.push([lx, ly, r, r > 20 ? flacker(t + lx * 50) : .45]);
    for (const p of I().PLAETZE){ const b = S.bau[p.id]; if (!b || !b.fertig) continue; lichter.push([(p.x + p.w / 2) * T, (p.y + p.h) * T - 6, 18, .5]); }
    const sicht = lichter.filter(([x, y, r]) => x > cam.x - r && x < cam.x + vw + r && y > cam.y - r && y < cam.y + vh + r);
    /* Lichtmaske mit «lighten» (Maximum): viele Lampen nebeneinander machen es nicht heller als eine */
    if (!maskeC) maskeC = document.createElement("canvas");
    if (maskeC.width !== W || maskeC.height !== H){ maskeC.width = W; maskeC.height = H; }
    const mk = maskeC.getContext("2d"); mk.globalCompositeOperation = "source-over"; mk.clearRect(0, 0, W, H); mk.globalCompositeOperation = "lighten";
    for (const [x, y, r, f] of sicht){ const lx = x - cam.x, ly = y - cam.y, gr = mk.createRadialGradient(lx, ly, 0, lx, ly, r);
      gr.addColorStop(0, `rgba(0,0,0,${.75 * f})`); gr.addColorStop(.35, `rgba(0,0,0,${.45 * f})`); gr.addColorStop(1, "rgba(0,0,0,0)"); mk.fillStyle = gr; mk.fillRect(lx - r, ly - r, r * 2, r * 2); }
    n.globalCompositeOperation = "destination-out"; n.drawImage(maskeC, 0, 0);
    g.drawImage(nachtC, cam.x, cam.y, W, H);
    g.save(); g.globalCompositeOperation = "lighter";
    for (const [x, y, r, f] of sicht){ const rr = r * .6, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(255,200,110,${.16 * stark * f})`); gr.addColorStop(1, "rgba(255,200,110,0)"); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    g.restore();
  }
  let nachtC = null, maskeC = null;

  /* ---------- Töne ---------- */
  const KEY = "schueler.hof.ton";
  let ac = null;
  const an = () => { try { return localStorage.getItem(KEY) !== "aus"; } catch (e){ return true; } };
  function ton(art){
    if (!an()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
      const TOENE = { klick: [[660, .05]], pling: [[880, .08], [1320, .12]], ernte: [[523, .07], [659, .07], [784, .12]], level: [[523, .1], [659, .1], [784, .1], [1047, .25]], fehler: [[220, .15]], muh: [[140, .3]] };
      let z = ac.currentTime;
      for (const [f, d] of TOENE[art] || TOENE.klick){
        const o = ac.createOscillator(), v = ac.createGain(); o.type = art === "fehler" || art === "muh" ? "triangle" : "square"; o.frequency.value = f;
        v.gain.setValueAtTime(.0001, z); v.gain.exponentialRampToValueAtTime(art === "klick" ? .03 : .06, z + .01); v.gain.exponentialRampToValueAtTime(.0001, z + d);
        o.connect(v).connect(ac.destination); o.start(z); o.stop(z + d + .02); z += d * .8;
      }
    } catch (e){}
  }
  function tat(n, w){
    if (n !== I().S.ich && n !== "Das Dorf") return;
    if (/geerntet|geholt|gefangen/.test(w)) ton("ernte");
    else if (/fertig gebaut|feiert|Abzeichen|gekauft/.test(w)) ton("level");
    else ton("pling");
  }
  function knopf(ov){
    const z = ov.querySelector(".kh-zoom"); if (!z || z.querySelector("[data-ton]")) return;
    const b = document.createElement("button"); b.dataset.ton = "1";
    const zeig = () => { b.textContent = an() ? "Ton an" : "Ton aus"; b.setAttribute("aria-label", an() ? "Töne ausschalten" : "Töne einschalten"); b.className = "kh-tonknopf" + (an() ? "" : " aus"); };
    b.onclick = e => { e.stopPropagation(); try { localStorage.setItem(KEY, an() ? "aus" : "an"); } catch (x){} zeig(); ton("klick"); };
    zeig(); z.prepend(b);
    if (window.KlassenHofMusik) KlassenHofMusik.knopf(ov);
    const jz = document.createElement("span"); jz.className = "kh-jahreszeit"; const jzZeig = () => { if (!jz.isConnected && jz.dataset.weg) return clearInterval(jzT); jz.dataset.weg = 1; const h = stunde(); jz.textContent = `${NAMEN[jahreszeit()]}, ${uhrText()}`; jz.title = h >= 19.5 || h < 6 ? "Nacht im Dorf" : h >= 17 ? "Abend im Dorf" : h < 7.5 ? "Morgen im Dorf" : "Tag im Dorf"; }, jzT = setInterval(jzZeig, 2500); jzZeig(); z.prepend(jz);
    ov.addEventListener("click", e => { if (e.target.closest(".kh-knopf, .kh-geb, .kh-leiste button")) ton("klick"); });
  }

  window.KlassenHofWelt = { zeichnen, ton, tat, knopf, dunkel, jahreszeit, stunde, uhr, uhrText, _test: o => { test = o; teile = []; } };
})();
