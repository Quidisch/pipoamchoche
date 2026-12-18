/* Animationen und Töne für das Spielfeld (Pipo 17.12.2026: «Animationen und Töne im Spiel»).
   Rein optisch: vergleicht den Zustand vor und nach dem Neuzeichnen und spielt passende Effekte ab.
   Am Spielverlauf ändert sich nichts (wichtig für Online-Partien im Gleichschritt). Töne werden live erzeugt, ohne Dateien. */

const KEY = "tafel.fr.ton";
export const tonAn = () => { try{ return localStorage.getItem(KEY) !== "0"; }catch(e){ return true; } };
export const tonSetzen = an => { try{ localStorage.setItem(KEY, an ? "1" : "0"); }catch(e){} };

let ctx = null;
function audio(){
  if (!tonAn()) return null;
  try{ ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; }catch(e){ return null; }
}
/* kleiner Synthesizer: Töne [frequenz, start, dauer, art, lautstärke, frequenz-ende] */
function spiel(noten){
  const a = audio(); if (!a) return;
  const t0 = a.currentTime + 0.01;
  for (const [f, s, d, art = "sine", v = 0.18, f2] of noten){
    const o = a.createOscillator(), g = a.createGain();
    o.type = art; o.frequency.setValueAtTime(f, t0 + s);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + s + d);
    g.gain.setValueAtTime(0.0001, t0 + s); g.gain.exponentialRampToValueAtTime(v, t0 + s + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + s + d);
    o.connect(g).connect(a.destination); o.start(t0 + s); o.stop(t0 + s + d + 0.05);
  }
}
function rauschen(dauer = 0.25, v = 0.25, hoch = 1800){
  const a = audio(); if (!a) return;
  const n = Math.floor(a.sampleRate * dauer), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buf; f.type = "lowpass"; f.frequency.value = hoch; g.gain.value = v;
  src.connect(f).connect(g).connect(a.destination); src.start();
}
export const TON = {
  quelle: () => spiel([[220, 0, 0.12, "triangle", 0.15], [330, 0.05, 0.14, "triangle", 0.12]]),
  wesen: () => spiel([[262, 0, 0.12, "triangle"], [330, 0.08, 0.12, "triangle"], [392, 0.16, 0.2, "triangle"]]),
  zauber: () => spiel([[660, 0, 0.35, "sine", 0.12, 1320], [990, 0.06, 0.3, "sine", 0.07, 1980]]),
  angriff: () => { rauschen(0.22, 0.2, 2500); spiel([[160, 0, 0.18, "sawtooth", 0.08, 90]]); },
  treffer: () => { rauschen(0.15, 0.3, 900); spiel([[120, 0, 0.15, "square", 0.08, 60]]); },
  weg: () => { rauschen(0.4, 0.25, 600); spiel([[300, 0, 0.4, "sawtooth", 0.07, 70]]); },
  heilen: () => spiel([[523, 0, 0.15, "sine", 0.12], [659, 0.1, 0.15, "sine", 0.12], [784, 0.2, 0.25, "sine", 0.12]]),
  ziehen: () => spiel([[880, 0, 0.06, "sine", 0.06, 1200]]),
  sieg: () => spiel([[523, 0, 0.18, "triangle"], [659, 0.15, 0.18, "triangle"], [784, 0.3, 0.18, "triangle"], [1047, 0.45, 0.5, "triangle", 0.2]]),
  niederlage: () => spiel([[392, 0, 0.3, "triangle", 0.15], [330, 0.25, 0.3, "triangle", 0.15], [262, 0.5, 0.6, "triangle", 0.15]])
};

/* ---------- Zustand merken ---------- */
export function merken(z, wurzel){
  if (!z) return null;
  const rects = {}, knoten = {};
  if (wurzel) for (const el of wurzel.querySelectorAll("[data-oid]")){ rects[el.dataset.oid] = el.getBoundingClientRect(); knoten[el.dataset.oid] = el; }
  const feld = {};
  for (const id of z.feld){ const o = z.obj[id]; feld[id] = { schaden: o.schaden || 0, wesen: !!(o && z.obj[id]) }; }
  return { leben: z.spieler.map(s => s.leben), hand: z.spieler.map(s => s.hand.length), feld, kette: z.kette.length,
    angreifer: z.kampf ? Object.keys(z.kampf.angreifer).length : 0, rects, knoten, ende: !!z.ende };
}

function schwebe(wurzel, rect, text, kl){
  if (!rect) return;
  const el = document.createElement("div");
  el.className = "fr-fx-zahl " + kl; el.textContent = text;
  el.style.left = (rect.left + rect.width / 2) + "px"; el.style.top = (rect.top + rect.height / 3) + "px";
  wurzel.append(el); setTimeout(() => el.remove(), 1300);
}

/* ---------- Effekte nach dem Neuzeichnen ---------- */
export function abspielen(alt, z, wurzel, { ich, karteEl, def, istWesen, ebene }){
  if (!alt || !z || !wurzel) return;
  const neu = merken(z, wurzel);
  const fx = ebene || document.body;
  let ton = null; const wahlTon = (t, p) => { if (!ton || p > ton[1]) ton = [t, p]; };
  /* neue Karten auf dem Feld */
  /* Gleiten statt Springen (Pipo 18.12.: «bei den Zügen spickt alles so komisch durch»):
     jede Karte, die es vorher schon gab, rutscht weich von ihrem alten Platz an den neuen (auch von der Hand aufs Feld). */
  const ruhig = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const [id, el] of Object.entries(neu.knoten)){
    const a = alt.rects && alt.rects[id], b = neu.rects[id]; if (!a || !b || ruhig || !el.animate) continue;
    const dx = (a.left + a.width / 2) - (b.left + b.width / 2), dy = (a.top + a.height / 2) - (b.top + b.height / 2), sx = a.width / (b.width || 1);
    const altEl = alt.knoten && alt.knoten[id];
    const warGetappt = altEl && altEl.parentElement && altEl.parentElement.classList.contains("getappt"), istGetappt = el.parentElement && el.parentElement.classList.contains("getappt");
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || Math.abs(sx - 1) > 0.03){
      el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sx})` }, { transform: "translate(0, 0) scale(1)" }],
        { duration: Math.min(420, 220 + Math.hypot(dx, dy) * 0.25), easing: "cubic-bezier(.22,.8,.3,1)", composite: "add" });
    }
    if (warGetappt !== istGetappt && el.parentElement) el.animate([{ filter: warGetappt ? "brightness(.62) saturate(.55)" : "none" }, { filter: istGetappt ? "brightness(.62) saturate(.55)" : "none" }], { duration: 280, easing: "ease-out" });
  }
  for (const id of z.feld) if (!(id in alt.feld)){
    const el = neu.knoten[id]; if (el && !(alt.rects && alt.rects[id])){ el.classList.add("fr-fx-auftritt"); }
    wahlTon(def(z.obj[id]).typ === "quelle" ? "quelle" : "wesen", 2);
  }
  /* Schaden an Wesen */
  for (const id of z.feld){
    const a = alt.feld[id]; if (!a) continue;
    const d = (z.obj[id].schaden || 0) - a.schaden;
    if (d > 0){ const el = neu.knoten[id]; if (el){ el.classList.add("fr-fx-treffer"); schwebe(fx, neu.rects[id], "−" + d, "schaden"); } wahlTon("treffer", 4); }
  }
  /* Karten, die das Feld verlassen haben (zerstört, zurück auf die Hand …) */
  for (const id of Object.keys(alt.feld)) if (!z.feld.includes(id) && alt.knoten[id] && alt.rects[id]){
    const r = alt.rects[id], g = alt.knoten[id].cloneNode(true);
    g.classList.add("fr-fx-geist"); Object.assign(g.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    fx.append(g); setTimeout(() => g.remove(), 900);
    if (z.obj[id] && istWesen && z.obj[id].zone === "ablage") wahlTon("weg", 5);
  }
  /* Lebenspunkte */
  z.spieler.forEach((s, p) => {
    const d = s.leben - alt.leben[p]; if (!d) return;
    const el = wurzel.querySelector(`.fr-info.fr-p${p} .fr-leben`);
    if (el){ el.classList.add(d < 0 ? "fr-fx-minus" : "fr-fx-plus"); schwebe(fx, el.getBoundingClientRect(), (d > 0 ? "+" : "−") + Math.abs(d), d < 0 ? "schaden" : "heilung"); }
    wahlTon(d < 0 ? "treffer" : "heilen", d < 0 ? 4 : 3);
  });
  /* Zauber auf die Kette */
  if (z.kette.length > alt.kette){
    const k = z.kette[z.kette.length - 1];
    const d = k.art === "zauber" ? def(z.obj[k.id]) : null;
    if (d){
      const gross = karteEl(d); gross.classList.add("fr-fx-zauber", k.kontrolle === ich ? "ich" : "gegner");
      fx.append(gross); setTimeout(() => gross.remove(), 1300);
      wahlTon("zauber", 3);
    } else wahlTon("zauber", 1);
  }
  /* Angriff */
  if (z.kampf && Object.keys(z.kampf.angreifer).length && !alt.angreifer){
    for (const id of Object.keys(z.kampf.angreifer)){ const el = neu.knoten[id]; if (el) el.classList.add("fr-fx-sturm", z.obj[id].kontrolle === ich ? "hoch" : "runter"); }
    wahlTon("angriff", 6);
  }
  if (!ton && z.spieler[ich].hand.length > alt.hand[ich]) wahlTon("ziehen", 0);
  if (z.ende && !alt.ende) ton = [z.ende.sieger === ich ? "sieg" : "niederlage", 9];
  if (ton) TON[ton[0]]();
}

/* Sterne beim Sieg */
export function sterne(wurzel){
  for (let i = 0; i < 28; i++){
    const s = document.createElement("i"); s.className = "fr-fx-stern"; s.textContent = "★";
    const w = Math.random() * Math.PI * 2, r = 120 + Math.random() * 260;
    s.style.setProperty("--dx", Math.cos(w) * r + "px"); s.style.setProperty("--dy", Math.sin(w) * r + "px");
    s.style.animationDelay = (Math.random() * 0.25) + "s"; s.style.fontSize = (14 + Math.random() * 22) + "px";
    s.style.color = ["#f2b632", "#e2694a", "#f3ead8", "#7fb0cc"][i % 4];
    wurzel.append(s); setTimeout(() => s.remove(), 1800);
  }
}
