/* Passwortsperre für /karten/ (Pipo 17.12.2026: «schach und magic sperren mit einem Passwort: Zusatz»).
   Gleicher Speicher wie Schach (localStorage schueler.zusatz.frei, nur die SHA-256-Prüfsumme):
   einmal auf einem Gerät richtig eingegeben = offen. Pipo 18.12.: neues Passwort «ZusatzfürdieFerien» (altes gilt nicht mehr). */
const PW_HASH = "eae73393cfcebbf82d9588149764ad3ffb6d8c77d64ea1f71d84db36a54743e3";
const PW_KEY = "schueler.zusatz.frei";

const lies = () => { try{ return JSON.parse(localStorage.getItem(PW_KEY) || '""'); }catch(e){ return ""; } };
async function hash(t){
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t.normalize("NFC").trim().toLowerCase()));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}

/* Pipo 18.12.: freigeschaltete Konten (z. B. «Lio47») brauchen kein Passwort, gleiche Liste wie schueler/passwort.js */
const FREI_NAMEN = ["lio47"], FREI_MAIL = ["ph.wetter@bluewin.ch", "ph.wetter@icloud.com"];
const kontoFrei = () => { try{ const k = JSON.parse(localStorage.getItem("konto.stand") || "null"); if (!k || !k.uid) return false;
  const m = String(k.mail || ""), n = String(k.name || "");
  return FREI_NAMEN.includes(n) || FREI_MAIL.includes(m) || FREI_NAMEN.includes(m.split("@")[0]); }catch(e){ return false; } };

export function sperre(el, ok){
  if (lies() === PW_HASH || kontoFrei()) return ok();
  el.innerHTML = `<form class="fr-sperre" autocomplete="off">
    <svg viewBox="0 0 48 56" aria-hidden="true"><path d="M14 27V17a10 10 0 0 1 20 0v10" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><rect x="6" y="25" width="36" height="27" rx="7" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="36" r="4" fill="currentColor"/><path d="M24 38v7" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>
    <h1>Passwort, bitte!</h1>
    <p>Deine Eltern müssen <b>Herrn Wetter</b> eine <b>Klapp</b>-Nachricht senden, dann bekommst du das Passwort für Schach und das Kartenspiel. Du musst es nur einmal eingeben. Auch während der Festtage dürfen sich deine Eltern jederzeit bei Herrn Wetter melden.</p>
    <div class="fr-sperre-zeile"><input aria-label="Passwort" type="password" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="40" placeholder="Passwort"><button class="fr-knopf haupt" type="submit">Öffnen</button></div>
    <p class="fr-sperre-f" aria-live="polite"></p></form>`;
  const f = el.querySelector("form"), i = f.querySelector("input"), m = f.querySelector(".fr-sperre-f");
  i.addEventListener("input", () => { m.textContent = ""; });
  f.addEventListener("submit", async e => {
    e.preventDefault();
    let h = ""; try{ h = await hash(i.value); }catch(x){}
    if (h === PW_HASH){ try{ localStorage.setItem(PW_KEY, JSON.stringify(h)); }catch(x){} el.innerHTML = ""; ok(); }
    else { m.textContent = "Das Passwort stimmt nicht."; i.select(); }
  });
  i.focus();
}
