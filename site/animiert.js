/* Sanfte Bewegungen in Listen (AutoAnimate, MIT-Lizenz, auto-animate.formkit.com).
   Rezepte gleiten beim Filtern und Suchen an ihren neuen Platz, Zutaten-Chips blenden weich ein und aus.
   Wer im Gerät «Bewegung reduzieren» eingestellt hat, bekommt keine Animation (macht AutoAnimate selbst). */
import autoAnimate from "./vendor/auto-animate.mjs";
const alle = [];
const an = (sel, ms) => { const el = document.querySelector(sel); if (el) alle.push(autoAnimate(el, { duration: ms, easing: "ease-out" })); };
an("#grid", 260);
an("#fridge-res", 220);
an("#fchips", 180);
an("#saison", 220);
/* Beim Seitenwechsel (Rezept <-> Übersicht) ohne Bewegung: AutoAnimate würde sonst die gemerkte Stelle verschieben */
document.addEventListener("rezepte:wechsel", () => { alle.forEach(a => a.disable()); setTimeout(() => alle.forEach(a => a.enable()), 60); });
