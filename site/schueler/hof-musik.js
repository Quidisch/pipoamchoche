/* Klassenhof Sonnweid – leise Hintergrundmusik (Pipo 18.12.: «erstelle oder nimm leichte Hintergrundmusik»).
   Eigene Musik, live mit Web Audio erzeugt (keine Dateien, keine fremden Stücke).
   Tag: heitere Melodie in C-Dur, Nacht: ruhiger und leiser in a-Moll. Knopf «Musik an/aus», pro Gerät (schueler.hof.musik). */
(function(){
  "use strict";
  const KEY = "schueler.hof.musik", LAUT = .05;
  const an = () => { try { return localStorage.getItem(KEY) !== "aus"; } catch (e){ return true; } };
  let ac = null, haupt = null, echo = null, uhr = null, naechste = 0, takt = 0, schlag = 0, ov = null, zuletzt = 0;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  /* Akkorde als MIDI-Töne: [Grundton, Terz, Quinte] */
  const TAG = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50], [48, 52, 55], [41, 45, 48], [43, 47, 50], [48, 52, 55]];
  const NACHT = [[45, 48, 52], [41, 45, 48], [48, 52, 55], [40, 43, 47]];
  const PENTA = [0, 2, 4, 7, 9];
  function nacht(){ try { return window.KlassenHofWelt && KlassenHofWelt.dunkel && KlassenHofWelt.dunkel() > .3; } catch (e){ return false; } }
  function bauen(){
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (haupt) return;
    haupt = ac.createGain(); haupt.gain.value = 0; haupt.connect(ac.destination);
    /* weiches Echo für Wärme */
    echo = ac.createDelay(1.5); echo.delayTime.value = .42; const fb = ac.createGain(); fb.gain.value = .28; const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800;
    echo.connect(lp).connect(fb).connect(echo); lp.connect(haupt);
  }
  function note(f, z, dauer, laut, typ, mitEcho){
    const o = ac.createOscillator(), v = ac.createGain(); o.type = typ; o.frequency.value = f;
    v.gain.setValueAtTime(.0001, z); v.gain.exponentialRampToValueAtTime(laut, z + (typ === "sine" && dauer > 1.5 ? .6 : .02)); v.gain.exponentialRampToValueAtTime(.0001, z + dauer);
    o.connect(v); v.connect(haupt); if (mitEcho) v.connect(echo); o.start(z); o.stop(z + dauer + .05);
  }
  let letzte = 72;
  function planen(){
    if (!ov || !ov.isConnected){ stopp(); return; }
    const dn = nacht(), sek = dn ? .95 : .78;   /* Sekunden pro Schlag */
    while (naechste < ac.currentTime + 1.2){
      const reihe = dn ? NACHT : TAG, ak = reihe[takt % reihe.length], z = naechste;
      if (schlag === 0){
        for (const m of ak) note(hz(m + 12), z, sek * 4.2, dn ? .05 : .06, "sine", false);   /* Flächenklang */
        note(hz(ak[0] - 12), z, sek * 1.8, .12, "triangle", false);                         /* Bass */
      }
      if (schlag === 2 && !dn) note(hz(ak[0] - 5), z, sek * 1.5, .08, "triangle", false);
      /* Melodie: Töne aus der Pentatonik, meist nahe am letzten Ton, betont Akkordtöne */
      const p = dn ? .45 : .7;
      if (Math.random() < p){
        const wahl = [];
        for (let o = 60; o <= 84; o++) if (PENTA.includes((o - (dn ? 57 : 60) + 120) % 12) && Math.abs(o - letzte) <= 5) wahl.push(o);
        const akTon = wahl.filter(o => ak.some(a => (o - a) % 12 === 0));
        const m = schlag === 0 && akTon.length ? akTon[Math.floor(Math.random() * akTon.length)] : wahl[Math.floor(Math.random() * wahl.length)] || 72;
        letzte = m; const halb = !dn && Math.random() < .25;
        note(hz(m), z, sek * (dn ? 2.2 : 1.4), dn ? .05 : .065, "triangle", true);
        if (halb){ const m2 = m + (Math.random() < .5 ? 2 : -3); note(hz(m2), z + sek / 2, sek, .045, "triangle", true); }
      }
      schlag = (schlag + 1) % 4; if (!schlag) takt++;
      naechste += sek;
    }
  }
  function start(){
    if (!an() || uhr) return;
    try {
      bauen(); if (ac.state === "suspended") ac.resume();
      haupt.gain.cancelScheduledValues(ac.currentTime); haupt.gain.setValueAtTime(haupt.gain.value, ac.currentTime); haupt.gain.linearRampToValueAtTime(LAUT, ac.currentTime + 3);
      naechste = ac.currentTime + .1; takt = 0; schlag = 0; uhr = setInterval(planen, 250); planen();
    } catch (e){}
  }
  function stopp(){
    if (uhr){ clearInterval(uhr); uhr = null; }
    try { if (haupt){ haupt.gain.cancelScheduledValues(ac.currentTime); haupt.gain.setValueAtTime(haupt.gain.value, ac.currentTime); haupt.gain.linearRampToValueAtTime(0, ac.currentTime + .8); } } catch (e){}
  }
  /* Browser erlauben Ton erst nach einem Tippen: beim ersten Tippen im Spiel starten */
  function knopf(o){
    ov = o; const z = ov.querySelector(".kh-zoom"); if (!z || z.querySelector("[data-musik]")) return;
    const b = document.createElement("button"); b.dataset.musik = "1";
    const zeig = () => { b.textContent = an() ? "Musik an" : "Musik aus"; b.setAttribute("aria-label", an() ? "Musik ausschalten" : "Musik einschalten"); b.className = "kh-tonknopf" + (an() ? "" : " aus"); };
    b.onclick = e => { e.stopPropagation(); try { localStorage.setItem(KEY, an() ? "aus" : "an"); } catch (x){} zeig(); an() ? start() : stopp(); };
    zeig(); z.prepend(b);
    const los = () => { if (an() && !uhr) start(); };
    ov.addEventListener("pointerdown", los); ov.addEventListener("keydown", los);
    document.addEventListener("visibilitychange", () => { if (document.hidden) stopp(); });
  }
  window.KlassenHofMusik = { knopf, start, stopp, an, _laeuft: () => !!uhr };
})();
