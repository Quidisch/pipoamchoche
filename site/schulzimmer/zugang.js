/* Zugang mit Benutzer und Passwort (Pipo 1.12.): Veröffentlichte Karteikarten-Stapel und Übungsprüfungen
   sind erst sichtbar, wenn man sich mit einem der Benutzer aus zugang-daten.js freischaltet.
   Bewusst einfach (keine starke Verschlüsselung nötig): Im Repo liegen nur SHA-256-Prüfsummen der Passwörter.
   Das Freischalten gilt nur für dieses Gerät (localStorage «zugang.user», wird nicht ins Konto übertragen).
   Veröffentlichte Inhalte können mit fuer: ["5a", ...] auf bestimmte Benutzer beschränkt werden;
   ohne fuer sieht sie jeder freigeschaltete Benutzer. Benutzer mit alle: true sehen alles. */
"use strict";
window.Zugang = (() => {
const KEY = "zugang.user";
const LIST = () => Array.isArray(window.ZUGANG_BENUTZER) ? window.ZUGANG_BENUTZER : [];
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const low = s => String(s || "").trim().toLowerCase();
const listeners = new Set();

async function hash(u, pw){
  const data = new TextEncoder().encode("pipo:" + low(u) + ":" + pw);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
function stored(){ try{ return JSON.parse(localStorage.getItem(KEY)); }catch(e){ return null; } }
/* Angemeldeter Benutzer, nur solange sein Passwort noch gültig ist (Pipo kann Passwörter ändern) */
function user(){
  const s = stored(); if (!s || !s.u || !s.h) return null;
  const b = LIST().find(x => low(x.u) === low(s.u) && x.h === s.h);
  return b ? { u: b.u, name: b.name || b.u, alle: !!b.alle } : null;
}
function allowed(fuer){
  const u = user(); if (!u) return false;
  if (u.alle) return true;
  const f = Array.isArray(fuer) ? fuer : fuer ? [fuer] : [];
  return !f.length || f.some(x => low(x) === low(u.u));
}
const fire = () => listeners.forEach(fn => { try{ fn(user()); }catch(e){} });
async function tryLogin(u, pw){
  const h = await hash(u, pw), b = LIST().find(x => low(x.u) === low(u) && x.h === h);
  if (!b) return false;
  try{ localStorage.setItem(KEY, JSON.stringify({ u: b.u, h })); }catch(e){}
  fire(); return true;
}
function logout(){ try{ localStorage.removeItem(KEY); }catch(e){} fire(); }

/* Dialog zum Freischalten */
let dlg = null;
function login(what){
  return new Promise(res => {
    dlg?.remove();
    dlg = document.createElement("div"); dlg.className = "zgov"; dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true"); dlg.setAttribute("aria-label", "Freischalten");
    dlg.innerHTML = `<form class="zgcard" novalidate>
      <div class="zglock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/><circle cx="12" cy="16" r="1.4"/></svg></div>
      <h2>Freischalten</h2>
      <p>${E(what || "Übungsprüfungen und Karteikarten")} sind mit einem Passwort geschützt. Du bekommst Benutzer und Passwort von deiner Lehrperson.</p>
      <label>Benutzer<input name="u" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
      <label>Passwort<input name="p" type="password" autocomplete="current-password" required></label>
      <p class="zgerr" role="alert" hidden>Benutzer oder Passwort stimmt nicht.</p>
      <div class="zgbtns"><button type="button" class="zgb2" data-zc>Abbrechen</button><button type="submit" class="zgb">Freischalten</button></div>
    </form>`;
    document.body.append(dlg);
    const f = dlg.firstElementChild, err = f.querySelector(".zgerr");
    const done = ok => { dlg?.remove(); dlg = null; removeEventListener("keydown", esc, true); res(ok); };
    const esc = e => { if (e.key === "Escape"){ e.preventDefault(); e.stopPropagation(); done(false); } };
    addEventListener("keydown", esc, true);
    f.querySelector("[data-zc]").onclick = () => done(false);
    dlg.addEventListener("pointerdown", e => { if (e.target === dlg) done(false); });
    f.onsubmit = async e => {
      e.preventDefault(); err.hidden = true;
      const u = f.u.value.trim(), p = f.p.value;
      if (!u || !p){ err.textContent = "Bitte Benutzer und Passwort eingeben."; err.hidden = false; return; }
      if (await tryLogin(u, p)) done(true);
      else { err.textContent = "Benutzer oder Passwort stimmt nicht."; err.hidden = false; f.p.select(); }
    };
    setTimeout(() => f.u.focus(), 30);
  });
}
/* Kleine Leiste: «Freigeschaltet als 5a · Abmelden» oder Knopf «Freischalten» */
function bar(what){
  const u = user();
  return u ? `<div class="zgbar"><span class="zgok"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 7.6-1.8"/></svg>Freigeschaltet als <b>${E(u.name)}</b></span><button type="button" class="zglink" data-zg-out>Abmelden</button></div>`
    : `<div class="zgbar zgbar-off"><span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>${E(what || "Veröffentlichte Inhalte")} sind geschützt.</span><button type="button" class="zgb" data-zg-in>Freischalten</button></div>`;
}
/* Klicks auf diese Leiste überall behandeln */
document.addEventListener("click", e => {
  if (e.target.closest("[data-zg-in]")){ login(e.target.closest("[data-zg-in]").dataset.zgIn || ""); }
  else if (e.target.closest("[data-zg-out]")) logout();
});
addEventListener("storage", e => { if (e.key === KEY) fire(); });
return { user, allowed, login, logout, bar, hash, onChange(fn){ listeners.add(fn); return () => listeners.delete(fn); } };
})();
