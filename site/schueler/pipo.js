/* Pipo 18.12.2026: «ich will nie ein timeout bekommen» → Herr Wetter bekommt keine Spielpause und keine Spielzeiten-Sperre.
   Erkannt am angemeldeten Konto (konto.stand: uid + E-Mail, gesetzt von konto/konto.js) oder am Klassenhof-Spieler «Herr Wetter».
   Kinder behalten Pause und Spielzeiten. Genutzt von pause.js, biber.js, gemeinden.js, alpstein.js, advent.js, schweiz.js. */
(function(){
  "use strict";
  const MAIL = ["ph.wetter@bluewin.ch", "ph.wetter@icloud.com"];
  const hofName = () => { try{ const a = localStorage.getItem("schueler.hof.vorschau.name"); if (a) return a;
    return (JSON.parse(localStorage.getItem("schueler.hof.vorschau") || "null") || {}).ich || ""; }catch(e){ return ""; } };
  window.istPipo = () => {
    try{ const k = JSON.parse(localStorage.getItem("konto.stand") || "null"); if (k && k.uid && MAIL.includes(String(k.mail || "").toLowerCase())) return true; }catch(e){}
    return String(hofName()).normalize("NFC").trim() === "Herr Wetter";
  };
})();
