/* Startet das Schach auf der Seite /schach/.
   Pipo 17.12.: Schach ist mit dem Passwort «Zusatz» gesperrt (gleich wie das Kartenspiel), einmal pro Gerät. */
import { starten } from "./schach.js?v=11";
const el = document.getElementById("schach");
const los = () => starten(el, { kinder: false });
const P = window.SpielPasswort, Z = P?.ZUSATZ;
if (!Z || !P.gesperrt(Z)) los();
else {
  el.classList.add("sch-gesperrt");
  P.fragen(el, () => { el.classList.remove("sch-gesperrt"); los(); }, `<img src="figuren/celtic/wN.svg" alt="" style="width:100%;height:100%">`, Z);
  el.querySelector("[data-sp-zu]")?.addEventListener("click", () => { location.href = "../schueler/"; });
}
