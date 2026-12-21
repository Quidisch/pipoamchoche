/* Gemeinsame Passwortsperre für Gemeinde-Jagd und Alpstein-Blick (Pipo 10.12.2026: «Passwort auf alle 3 Spiele;
   wer es schon einmal eingegeben hat, bei dem bleibt es offen»).
   Gleiches Passwort und gleicher Speicher wie Biber-Sprung (localStorage schueler.biber.frei, nur die SHA-256-Prüfsumme).
   Einmal auf einem Gerät richtig eingegeben = alle drei Spiele offen. In OHNE (Tag, Minuten) braucht es kein Passwort. */
"use strict";
(function(){
  const PW_HASH = "303183b7184214314bef74a53082f39692250b710a9c08822f62212432c1850f";
  const PW_KEY = "schueler.biber.frei";
  const OHNE = { "2026-12-11": [[0, 15 * 60 + 10]], /* Pipo 11.12. 14.22: «im Moment kein Passwort anfordern», ab 15.10 wieder (ausser Gerät hat es schon) */ "2026-12-10": [[10 * 60 + 10, 11 * 60 + 40]] }; /* Pipo 10.12.: heute 10.10–11.40 ohne Passwort */
  /* Pipo 11.12.: andere Spiele können ein eigenes Passwort haben: opt = { hash, key, text, voll } (voll ersetzt den ganzen Text).
     Pipo 17.12.: Schach + Kartenspiel = window.SpielPasswort.ZUSATZ (key schueler.zusatz.frei). Pipo 18.12.: neues Passwort «ZusatzfürdieFerien», alle Geräte wieder gesperrt */
  const get = (key = PW_KEY) => { try{ return JSON.parse(localStorage.getItem(key) || '""'); }catch(e){ return ""; } };
  /* Pipo 17.12. 16.59: Passwort wieder für ALLE Spiele (auch neue), solange das Gerät es nicht eingegeben hat. Immer das Biber-Passwort. */
  const ohne = (d = new Date()) => { const m = d.getHours() * 60 + d.getMinutes(); return (OHNE[`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`] || []).some(f => m >= f[0] && m < f[1]); };
  /* Pipo 18.12.: Diese Konten (angemeldet) brauchen kein Spiel-Passwort, weder Biber- noch Zusatz-Passwort.
     Erkannt am gemerkten Konto (konto.stand: uid + Name bzw. E-Mail, gesetzt von konto/konto.js). Spielzeiten gelten weiter. */
  const FREI_NAMEN = ["lio47"], FREI_MAIL = ["ph.wetter@bluewin.ch", "ph.wetter@icloud.com"];
  /* Pipo 18.12. 19.34: Lio47 ist nur beim Klassenhof angemeldet → auch der Klassenhof-Spielername zählt (Namen sind in der Klasse eindeutig) */
  const hofName = () => { try{ const a = localStorage.getItem("schueler.hof.vorschau.name"); if (a) return a;
    return (JSON.parse(localStorage.getItem("schueler.hof.vorschau") || "null") || {}).ich || ""; }catch(e){ return ""; } };
  const kontoFrei = () => { if (FREI_NAMEN.includes(String(hofName()).normalize("NFC").trim().toLowerCase())) return true;
    try{ const k = JSON.parse(localStorage.getItem("konto.stand") || "null"); if (!k || !k.uid) return false;
    const m = String(k.mail || ""), n = String(k.name || "");
    return FREI_NAMEN.includes(n) || FREI_MAIL.includes(m) || FREI_NAMEN.includes(m.split("@")[0]); }catch(e){ return false; } };
  const gesperrt = (opt = {}) => !ohne() && !kontoFrei() && get(opt.key || PW_KEY) !== (opt.hash || PW_HASH);
  async function hash(t){
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t.normalize("NFC").trim().toLowerCase()));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  }
  const SCHLOSS = `<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M14 27V17a10 10 0 0 1 20 0v10" fill="none" stroke="#8d8781" stroke-width="6" stroke-linecap="round"/>
    <rect x="5" y="25" width="38" height="28" rx="7" fill="#f2b632" stroke="#6b4423" stroke-width="3"/><circle cx="24" cy="36" r="4.5" fill="#6b4423"/><path d="M24 38v7" stroke="#6b4423" stroke-width="4.5" stroke-linecap="round"/></svg>`;
  let offen = null;
  /* Zeigt das Pop-up in el (dem Spiel-Overlay). ok() nach richtigem Passwort. */
  function fragen(el, ok, bild = "", opt = {}){
    const HASH = opt.hash || PW_HASH, KEY = opt.key || PW_KEY;
    if (!el || el.querySelector(".sp-pw")) return;
    el.insertAdjacentHTML("beforeend", `<div class="sp-pw" role="dialog" aria-modal="true" aria-labelledby="spT"><form class="sp-k" autocomplete="off">
      <div class="sp-bild">${bild ? `<span class="sp-tier">${bild}</span>` : ""}<span class="sp-schloss">${SCHLOSS}</span></div>
      <h2 id="spT">Passwort, bitte!</h2>
      <p class="sp-text">${opt.voll !== undefined ? opt.voll : `Frag deine Eltern nach dem Passwort. Sie haben es per <b>Klapp</b> bekommen.${opt.text === undefined ? " Es ist das gleiche wie beim Biber-Sprung." : opt.text} Auch während der Festtage dürfen sich deine Eltern jederzeit bei Herrn Wetter melden.`}</p>
      <input class="sp-in" aria-label="Passwort" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="40" placeholder="Passwort">
      <p class="sp-f" aria-live="polite"></p>
      <div class="sp-btns"><button class="sp-b2" type="button" data-sp-zu>Zurück</button><button class="sp-b1" type="submit">Öffnen</button></div>
      <p class="sp-klein">Du musst es nur einmal eingeben.</p></form></div>`);
    const pw = el.querySelector(".sp-pw"), f = pw.querySelector(".sp-k"), i = f.querySelector(".sp-in"), m = f.querySelector(".sp-f");
    offen = pw;
    const weg = () => { pw.remove(); if (offen === pw) offen = null; };
    pw.querySelector("[data-sp-zu]").addEventListener("click", e => { e.stopPropagation(); weg(); });
    pw.addEventListener("click", e => e.stopPropagation());
    i.addEventListener("input", () => { m.textContent = ""; });
    f.addEventListener("submit", async e => {
      e.preventDefault(); if (f.classList.contains("sp-auf")) return;
      if (!i.value.trim()){ m.textContent = "Tippe zuerst das Passwort ein."; i.focus({ preventScroll: true }); return; }
      let h = ""; try{ h = await hash(i.value); }catch(x){}
      if (!pw.isConnected) return;
      if (h === HASH){
        try{ localStorage.setItem(KEY, JSON.stringify(h)); }catch(x){}
        f.classList.add("sp-auf"); m.textContent = "Richtig! Viel Spass!"; i.blur();
        setTimeout(() => { weg(); ok && ok(); }, 900);
      } else {
        m.textContent = "Das stimmt leider nicht. Frag deine Eltern.";
        f.animate?.([{ transform: "translateX(0)" }, { transform: "translateX(-10px)" }, { transform: "translateX(10px)" }, { transform: "translateX(0)" }], { duration: 350 });
        i.select();
      }
    });
    i.focus({ preventScroll: true });
  }
  /* iPad mit Hardware-Tastatur: Tasten landen manchmal nicht im Feld (wie beim Biber, PR #297) */
  addEventListener("keydown", e => {
    if (!offen || !offen.isConnected || e.metaKey || e.ctrlKey || e.altKey) return;
    const i = offen.querySelector(".sp-in"); if (!i) return;
    if (e.key === "Escape"){ e.preventDefault(); e.stopImmediatePropagation(); offen.querySelector("[data-sp-zu]").click(); return; }
    if (document.activeElement === i) return;
    if (e.key === "Enter"){ e.preventDefault(); offen.querySelector("form").requestSubmit(); return; }
    if (e.key === "Backspace"){ e.preventDefault(); i.value = i.value.slice(0, -1); }
    else if (e.key.length === 1 && /[\p{L}\p{N}\s]/u.test(e.key)){ e.preventDefault(); i.value += e.key; }
    else return;
    i.dispatchEvent(new Event("input")); i.focus({ preventScroll: true });
  }, true);
  const ZUSATZ = { hash: "eae73393cfcebbf82d9588149764ad3ffb6d8c77d64ea1f71d84db36a54743e3", key: "schueler.zusatz.frei",
    voll: "Deine Eltern müssen <b>Herrn Wetter</b> eine <b>Klapp</b>-Nachricht senden, dann bekommst du das Passwort für Schach, das Kartenspiel und den Klassenhof. Du musst es nur einmal eingeben, dann sind alle drei offen. Auch während der Festtage dürfen sich deine Eltern jederzeit bei Herrn Wetter melden." };
  window.SpielPasswort = { gesperrt, fragen, ohne, kontoFrei, ZUSATZ };
})();
