/* Sanfte Bewegungen in Listen (AutoAnimate, MIT-Lizenz, auto-animate.formkit.com).
   Rezepte gleiten beim Filtern und Suchen an ihren neuen Platz, Zutaten-Chips blenden weich ein und aus.
   Wer im Gerät «Bewegung reduzieren» eingestellt hat, bekommt keine Animation (macht AutoAnimate selbst). */
import autoAnimate from "./vendor/auto-animate.mjs";
const an = (sel, ms) => { const el = document.querySelector(sel); if (el) autoAnimate(el, { duration: ms, easing: "ease-out" }); };
an("#grid", 260);
an("#fridge-res", 220);
an("#fchips", 180);
an("#saison", 220);
