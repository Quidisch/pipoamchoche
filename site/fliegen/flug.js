/* Privater Gleitschirm-Bereich (Pipo 2026-12-01): Wetterlage Schweiz, alle 15 Minuten frisch.
   Quellen (alle gratis, im Browser abgerufen):
   - MeteoSchweiz SwissMetNet, 10-Minuten-Messwerte (data.geo.admin.ch, GeoJSON)
   - winds.mobi: weitere Stationen (Holfuy, Windline, Pioupiou, SLF …)
   - Open-Meteo: Prognose (Wind am Boden, auf 1500 m und 3000 m, Temperaturen, Luftdruck)
   - RainViewer: Regenradar, swisstopo: Kartengrund
   Das Passwort ist nur eine Türe (statische Website); im Code steht nur die SHA-256-Prüfsumme. */

const PW_HASH = "0c3ad4222f9885a3d128085f67b584e09fc1add597af2b54cd1a3e64f36b3d41";
const PW_SALZ = "pipoamchoche-flug:";
const OK_KEY = "flug.ok";
const ALLE = 15 * 60 * 1000;

import { angemeldetFrei } from "../konto/frei.js?v=1";
import { VOLTEN, VFARBE, volteSvg, volteLegende, volteWahl } from "./volten.js?v=30";
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const rund = v => v == null || isNaN(v) ? "–" : Math.round(v);
const lies = k => { try{ return localStorage.getItem(k); }catch(e){ return null; } };
const schreib = (k, v) => { try{ localStorage.setItem(k, v); }catch(e){} };
/* Passwort-Freigabe nur für die laufende Sitzung (nicht dauerhaft): wer die URL kennt,
   muss das Passwort bei jedem neuen Besuch erneut eingeben. */
const liesSitz = k => { try{ return sessionStorage.getItem(k); }catch(e){ return null; } };
const schreibSitz = (k, v) => { try{ sessionStorage.setItem(k, v); }catch(e){} };

/* ---------- Passwort ---------- */
async function sha(t){
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
async function tuer(){
  if (liesSitz(OK_KEY) === PW_HASH) return start();
  if (await angemeldetFrei()){ schreibSitz(OK_KEY, PW_HASH); return start(); }   /* angemeldet: kein Passwort nötig */
  $("#sperre").hidden = false;
  $("#sperrePw").focus();
  $("#sperreForm").addEventListener("submit", async e => {
    e.preventDefault();
    const h = await sha(PW_SALZ + $("#sperrePw").value.trim().toLowerCase());
    if (h === PW_HASH){ schreibSitz(OK_KEY, h); $("#sperre").hidden = true; start(); }
    else { $("#sperreFehler").hidden = false; $("#sperrePw").select(); }
  });
}

/* ---------- Regionen und Druckpunkte ---------- */
const REG = [
  { id:"jura", n:"Jura",                   lat:47.13, lon:7.05 },
  { id:"fr",   n:"Freiburger Voralpen",    lat:46.56, lon:7.05 },
  { id:"bo",   n:"Berner Oberland",        lat:46.66, lon:7.86 },
  { id:"vs",   n:"Wallis",                 lat:46.25, lon:7.55 },
  { id:"zs",   n:"Zentralschweiz",         lat:46.95, lon:8.35 },
  { id:"gl",   n:"Glarnerland / Walensee", lat:47.07, lon:9.10 },
  { id:"os",   n:"Ostschweiz / Alpstein",  lat:47.27, lon:9.40 },
  { id:"gr",   n:"Graubünden",             lat:46.80, lon:9.55 },
  { id:"en",   n:"Engadin",                lat:46.52, lon:9.88 },
  { id:"ti",   n:"Tessin",                 lat:46.17, lon:8.85 },
];
const DRUCK = [
  { id:"LUG", lat:46.00, lon:8.96 }, { id:"ZRH", lat:47.38, lon:8.57 },
  { id:"KLO", lat:47.46, lon:8.54 }, { id:"GVE", lat:46.24, lon:6.12 },
];

/* ---------- Hilfen ---------- */
const RICHT = ["N","NNO","NO","ONO","O","OSO","SO","SSO","S","SSW","SW","WSW","W","WNW","NW","NNW"];
const richtung = d => d == null || isNaN(d) ? "–" : RICHT[Math.round(((d % 360) + 360) % 360 / 22.5) % 16];
/* Windfarben nach Fliegbarkeit (Pipo 2026-12-02, Skala wie Startplatzprognosen):
   schwach <7, spürbar 7–14 grün, gut spürbar 15–24 gelb, stark 25–30 orange, Stopp 31–36 rot, >36 schwarz */
const windKl = v => v == null || isNaN(v) ? "w0" : v < 6.5 ? "ws" : v < 14.5 ? "w1" : v < 24.5 ? "w2" : v < 30.5 ? "w3" : v < 36.5 ? "w4" : "w5";
/* Pfeil zeigt, wohin der Wind weht (Richtung + 180°) */
const pfeil = (d, v, gr = 18) => d == null || isNaN(d) ? `<span class="pf leer" style="width:${gr}px;height:${gr}px"></span>` :
  `<svg class="pf ${windKl(v)}" width="${gr}" height="${gr}" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${(d + 180) % 360}deg)"><path d="M12 2.5 19.5 21 12 16.2 4.5 21z"/></svg>`;
const zeit = d => d.toLocaleTimeString("de-CH", { hour:"2-digit", minute:"2-digit", timeZone:"Europe/Zurich" });
const vor = ms => { if (!isFinite(ms)) return "Zeit unbekannt"; const m = Math.round((Date.now() - ms) / 60000); return m < 1 ? "gerade eben" : m < 60 ? `vor ${m} Min` : `vor ${Math.round(m / 60)} Std`; };

/* LV95 (MeteoSchweiz) → WGS84, Näherungsformel von swisstopo */
function lv95(e, n){
  const y = (e - 2600000) / 1e6, x = (n - 1200000) / 1e6;
  const lon = 2.6779094 + 4.728982*y + 0.791484*y*x + 0.1306*y*x*x - 0.0436*y*y*y;
  const lat = 16.9023892 + 3.238272*x - 0.270978*y*y - 0.002528*x*x - 0.0447*y*y*x - 0.0140*x*x*x;
  return { lat: lat * 100 / 36, lon: lon * 100 / 36 };
}
const naechsteRegion = (lat, lon) => REG.reduce((b, r) => { const d = (r.lat - lat) ** 2 + ((r.lon - lon) * 0.68) ** 2; return d < b.d ? { r, d } : b; }, { r:null, d:1e9 }).r;
const inCH = (lat, lon) => lat > 45.75 && lat < 47.9 && lon > 5.85 && lon < 10.6;

/* Mit bis zu zwei Wiederholungen: Open-Meteo & Co. antworten bei vielen gleichzeitigen Abfragen kurz mit 429/5xx */
async function holen(url, versuche = 3){
  for (let n = 1; ; n++){
    try{
      const r = await fetch(url, { cache:"no-store" });
      if (r.ok) return r.json();
      if (n >= versuche || !(r.status === 429 || r.status >= 500)) throw new Error(r.status + " " + url);
    }catch(e){ if (n >= versuche) throw e; }
    await new Promise(res => setTimeout(res, 1200 * n));
  }
}

/* ---------- Daten ---------- */
const D = { prog:null, msw:null, wm:[], radar:null, dabs:null, sonden:null, shv:null, gebiete:null, metar:null, bericht:null, zeit:0, fehler:[] };
let tag = 0, stFilter = "alle", dabsTag = -1;

/* Fluggebiete der Flugschule (Pipo 2026-12-02): nur Eignung, kein Originaltext. Windrichtungen = woher der Wind kommt.
   Koordinaten = Startplatz, 2026-12-02 gegen swisstopo-Namen und Open-Meteo-Höhe geprüft (Montlinger Schwamm lag im Rheintal → falscher Talnebel). */
const RICHT_BEREICH = { bise:[20, 110], nw:[285, 345], west:[235, 300] };
const SCHULE = [
  { id:"s_kronberg", n:"Kronberg", lat:47.2915, lon:9.3290, ele:1640, info:"Startplätze in jede Himmelsrichtung, gut bei wechselnden Winden. Landeplatz Jakobsbad: Tal- und Gontenwind (Bise) wechseln.", richt:"alle" },
  { id:"s_ebenalp", n:"Ebenalp", lat:47.2840, lon:9.4110, ele:1590, info:"Vor allem bei Bise bis Nordwest und Hochdruck. SO-Start über der Äscherwand in der Thermiksaison gefährlich. Lee Alp Sigel beachten.", richt:["bise", "nw"] },
  { id:"s_hoherkasten", n:"Hoher Kasten", lat:47.2840, lon:9.4850, ele:1790, info:"Westwind-Fluggebiet. Am Landeplatz ab etwa 20 km/h auf den alten Landeplatz ausweichen.", richt:["west"] },
  { id:"s_stockberg", n:"Stockberg", lat:47.2288, lon:9.2431, ele:1780, info:"Landung bei Talwind in leichtes Lee, Zielpunkt auf Höhe Parkplatz.", richt:null },
  { id:"s_montlingen", n:"Montlinger Schwamm", lat:47.3115, lon:9.5093, ele:1130, info:"Sehr gutes Bisen-Fluggebiet.", richt:["bise"] },
  { id:"s_grabs", n:"Grabs – Studnerberg", lat:47.1727, lon:9.4371, ele:1070, info:"Grosser Landeplatz, Überflugverbot über die Villen westlich.", richt:null },
  { id:"s_rorschach", n:"Rorschacherberg", lat:47.4554, lon:9.5113, ele:960, info:"Ausweichgebiet: der Bodensee stabilisiert, fliegt oft noch, wenn es anderswo unsicher ist.", richt:null, ausweich:true },
  { id:"s_vaduz", n:"Vaduz", lat:47.1400, lon:9.5400, ele:1200, info:"Bei zu viel Westwind oder Nebel an den Voralpen, vor allem Herbst und Winter. In der Thermiksaison sportlich.", richt:null, west:true },
  { id:"s_fanas", n:"Fanas", lat:46.9929, lon:9.6761, ele:1700, info:"Hanglandung oder Landung im Tal.", richt:null },
  { id:"s_ilanz", n:"Ilanz", lat:46.7426, lon:9.1604, ele:2000, info:"Prüfungsgebiet, eher seltene Wetterlagen.", richt:null },
];
const imBereich = (d, [a, b]) => d != null && (a <= b ? d >= a && d <= b : d >= a || d <= b);
function schulGebiete(){
  const heute = heuteISO();
  const nebelVoralpen = (() => { const f = Object.values(D.msw || {}).filter(s => s.rh != null && s.alt < 900 && s.lat > 47.2 && s.lon > 8.9); return f.length && f.filter(s => s.rh >= 97).length / f.length > 0.5; })();
  return SCHULE.map(g => {
    const w = tagesWert(g.id, heute);
    if (!w) return { g, w:null, st:9, gr:["keine Prognose"] };
    let st = w.stufe; const gr = [...w.gruende];
    const d = w.d85, wind = w.w85;
    let passt = null;
    if (Array.isArray(g.richt)){
      passt = g.richt.some(r => imBereich(d, RICHT_BEREICH[r]));
      if (!passt && wind >= 10){ st = Math.max(st, 1); gr.push(`Wind aus ${richtung(d)} passt nicht`); }
      if (passt) gr.unshift(`Wind aus ${richtung(d)} passt`);
    }
    /* Messwerte in der Flughöhe des Platzes (Pipo 2026-12-02 «übernehme das bei allen plätzen»): ≤ 10 km immer, sonst ≤ 25 km und höchstens 1300 m über Start */
    const mess = [...Object.values(D.msw || {}), ...(D.wm || [])].filter(s => s.w != null && s.lat != null && s.alt >= Math.min(900, g.ele - 300))
      .map(s => ({ ...s, d:km(g.lat, g.lon, s.lat, s.lon) })).filter(s => s.d <= 10 || (s.d <= 25 && s.alt <= g.ele + 1300))
      .map(s => ({ ...s, st:windSt(s.w, s.g) })).sort((a, b) => b.st - a.st || b.w - a.w)[0];
    if (mess){ if (mess.st) gr.unshift(`gemessen ${mess.name} ${rund(mess.w)}/${rund(mess.g)} km/h – ${mess.st === 2 ? "zu viel Wind" : "windig"}`); st = Math.max(st, mess.st); }
    if (g.richt === "alle") gr.unshift("Start in jede Richtung möglich");
    if (g.ausweich && SCHULE.some(x => x !== g && (tagesWert(x.id, heute) || {}).cape > 300)) gr.unshift("Ausweichgebiet bei unsicherem Wetter");
    if (g.west && ((imBereich(d, RICHT_BEREICH.west) && wind >= 20) || nebelVoralpen)) gr.unshift(nebelVoralpen ? "Nebel an den Voralpen: hier oft frei" : "viel Westwind: hier oft besser");
    const rang = st * 10 - (passt ? 3 : 0) - (g.richt === "alle" ? 1 : 0) - (g.ausweich && (gr[0] || "").startsWith("Ausweich") ? 2 : 0) - (g.west && gr[0] && /oft/.test(gr[0]) ? 3 : 0);
    return { g, w, st, gr, rang };
  }).sort((a, b) => a.rang - b.rang);
}

async function prognose(){
  const pkt = [...REG, ...DRUCK, ...SCHULE];
  const v = ["wind_speed_10m","wind_gusts_10m","wind_direction_10m","wind_speed_850hPa","wind_direction_850hPa",
    "wind_speed_700hPa","wind_direction_700hPa","temperature_850hPa","temperature_700hPa","temperature_2m","dew_point_2m",
    "cape","freezing_level_height","pressure_msl","precipitation","cloud_cover","sunshine_duration"].join(",");
  const url = "https://api.open-meteo.com/v1/forecast?latitude=" + pkt.map(p => p.lat).join(",") + "&longitude=" + pkt.map(p => p.lon).join(",")
    + "&hourly=" + v + "&forecast_days=5&timezone=Europe%2FZurich&wind_speed_unit=kmh";
  const d = await holen(url);
  const arr = Array.isArray(d) ? d : [d];
  const out = {};
  pkt.forEach((p, i) => { out[p.id] = arr[i]; });
  return out;
}

async function meteoschweiz(){
  const b = "https://data.geo.admin.ch/ch.meteoschweiz.messwerte-";
  const teile = { wind:"windgeschwindigkeit-kmh-10min", boe:"wind-boeenspitze-kmh-10min", temp:"lufttemperatur-10min", qff:"luftdruck-qff-10min", feuchte:"luftfeuchtigkeit-10min", regen:"niederschlag-10min" };
  const res = await Promise.allSettled(Object.entries(teile).map(([k, n]) => holen(`${b}${n}/ch.meteoschweiz.messwerte-${n}_de.json`).then(j => [k, j])));
  const st = {};
  for (const r of res){
    if (r.status !== "fulfilled") continue;
    const [k, j] = r.value;
    for (const f of j.features || []){
      const p = f.properties || {}, id = f.id;
      const s = st[id] ||= { id, name:p.station_name, alt:+p.altitude, ...lv95(f.geometry.coordinates[0], f.geometry.coordinates[1]) };
      if (p.value == null || p.value === "-") continue;
      const val = +p.value;
      if (isNaN(val) || val >= 9999 || val <= -9999) continue;   /* 99999 = MeteoSchweiz-Fehlwert */
      if (k === "wind"){ s.w = val; s.dir = p.wind_direction != null && +p.wind_direction < 9999 ? p.wind_direction : null; s.t = Date.parse(p.reference_ts); }
      if (k === "boe") s.g = val;
      if (k === "temp") s.temp = val;
      if (k === "qff") s.qff = val;
      if (k === "feuchte") s.rh = val;
      if (k === "regen") s.regen = val;
    }
  }
  return st;
}

async function windsMobi(){
  /* winds.mobi liefert höchstens 500 Stationen pro Abfrage (sortiert nach Distanz). Darum die Schweiz in Kacheln abfragen,
     sonst fehlen ganze Regionen (Pipo 2026-12-02: Ostschweiz-Stationen fehlten). */
  const MITTE = [[46.25, 6.4], [46.85, 6.95], [46.45, 7.6], [47.3, 7.6], [46.75, 8.3], [47.4, 8.6], [46.2, 8.9], [46.85, 9.4], [47.35, 9.4], [46.55, 10.1]];
  const res = await Promise.allSettled(MITTE.map(([la, lo]) => holen(`https://winds.mobi/api/2.3/stations/?limit=500&near-lat=${la}&near-lon=${lo}&near-distance=55000`, 2)));
  const ok = res.filter(r => r.status === "fulfilled").map(r => r.value || []);
  if (!ok.length) throw new Error("winds.mobi");
  const seen = new Set(), j = [];
  for (const l of ok) for (const s of l) if (!seen.has(s._id)){ seen.add(s._id); j.push(s); }
  return j.filter(s => s.last && s.loc && s["pv-name"] !== "meteoswiss.ch").map(s => {
    const [lon, lat] = s.loc.coordinates;
    const l = s.last;
    return { id:s._id, name:s.short || s.name, alt:s.alt, lat, lon, w:l["w-avg"], g:l["w-max"], dir:l["w-dir"], temp:l.temp, t:l._id * 1000, quelle:s["pv-name"] };
  }).filter(s => inCH(s.lat, s.lon) && Date.now() - s.t < 2 * 3600e3);
}

async function radar(){
  const j = await holen("https://api.rainviewer.com/public/weather-maps.json");
  return { host:j.host, frames:(j.radar && j.radar.past) || [] };
}

async function dabs(){
  /* Wird alle 15 Minuten beim Veröffentlichen aus dem Skyguide-PDF erzeugt (tools/flugdaten.sh) */
  return holen("dabs.json?t=" + Date.now());
}

async function laden(){
  $("#neu").classList.add("dreht");
  D.fehler = [];
  const [p, m, w, r, a, so] = await Promise.allSettled([prognose(), meteoschweiz(), windsMobi(), radar(), dabs(), holen("sonden.json?t=" + Date.now()), standortProg()]);
  if (so.status === "fulfilled") D.sonden = so.value;
  if (!D.shv) try{ D.shv = await holen("shv-luftraum.json"); }catch(e){}
  if (!D.gebiete) try{ D.gebiete = await holen("fluggebiete.json"); }catch(e){}
  try{ D.metar = await holen("metar.json?t=" + Date.now()); }catch(e){}
  try{ D.bericht = await holen("wetterbericht.json?t=" + Date.now()); }catch(e){}
  try{ D.lokal = await holen("ms-lokal.json?t=" + Date.now()); }catch(e){}
  /* Europa-Bodenwetterkarte (DWD), beim Veröffentlichen geholt */
  try{ const wk = await holen("wetterkarte.json?t=" + Date.now()); const img = $("#wkBild");
    if (wk && wk.zeit && img){ const v = encodeURIComponent(wk.zeit); img.src = "wetterkarte.webp?v=" + v; $("#wkLink").href = "wetterkarte.webp?v=" + v; $("#wkLink").hidden = false; $("#wkLeer").hidden = true;
      $("#wkZeit").textContent = "Stand " + new Date(wk.zeit).toLocaleString("de-CH", { timeZone:"Europe/Zurich", weekday:"short", day:"numeric", month:"numeric", hour:"2-digit", minute:"2-digit" }) + " Uhr."; } }catch(e){}
  /* Leeres DABS nie über ein bereits geladenes schreiben */
  if (a.status === "fulfilled" && ((a.value && a.value.tage || []).some(t => t.datum) || !D.dabs)) D.dabs = a.value;
  if (a.status !== "fulfilled" && !D.dabs) D.fehler.push("DABS");
  if (p.status === "fulfilled") D.prog = p.value; else D.fehler.push("Prognose");
  if (m.status === "fulfilled") D.msw = m.value; else D.fehler.push("MeteoSchweiz");
  if (w.status === "fulfilled") D.wm = w.value; else D.fehler.push("weitere Stationen");
  /* Talstationen im Alpstein (Flugschule Alpstein, beim Veröffentlichen alle 15 Min. geholt, tools/alpstein.js) */
  try{ const al = await holen("alpstein.json?t=" + Date.now()); const fr = (al.stationen || []).filter(s => Date.now() - s.t < 2 * 3600e3);
    if (fr.length) D.wm = [...(D.wm || []).filter(s => !fr.some(f => km(f.lat, f.lon, s.lat, s.lon) < 0.3)), ...fr]; }catch(e){}
  if (r.status === "fulfilled") D.radar = r.value; else D.fehler.push("Radar");
  try{ await verlaufLaden(); }catch(e){ D.verlauf = []; }
  await Promise.allSettled([modelleLaden(), staubLaden()]);
  D.zeit = Date.now();
  $("#neu").classList.remove("dreht");
  alles();
}

/* ---------- Auswertung Prognose ---------- */
const stunden = id => stundenAus(D.prog && D.prog[id]);
function stundenAus(p){
  if (!p || !p.hourly) return [];
  const h = p.hourly, el = p.elevation || 0;
  return h.time.map((t, i) => {
    const T = h.temperature_2m[i], Td = h.dew_point_2m[i];
    return { t, tag:t.slice(0, 10), std:+t.slice(11, 13),
      w10:h.wind_speed_10m[i], g10:h.wind_gusts_10m[i], d10:h.wind_direction_10m[i],
      w85:h.wind_speed_850hPa[i], d85:h.wind_direction_850hPa[i], w70:h.wind_speed_700hPa[i], d70:h.wind_direction_700hPa[i],
      lapse:(h.temperature_850hPa[i] - h.temperature_700hPa[i]),
      basis: T != null && Td != null ? Math.round((el + 125 * (T - Td)) / 50) * 50 : null,
      cape:h.cape[i], frost:h.freezing_level_height[i], qnh:h.pressure_msl[i], regen:h.precipitation[i],
      wolken:h.cloud_cover[i], sonne:h.sunshine_duration[i] };
  });
}
function index(a, b){
  const A = stunden(a), B = stunden(b);
  return A.map((x, i) => ({ t:x.t, tag:x.tag, std:x.std, v: x.qnh != null && B[i] && B[i].qnh != null ? x.qnh - B[i].qnh : null }));
}
const foehnIdx = () => index("LUG", "ZRH");
const biseIdx = () => index("KLO", "GVE");

const tage = () => { const s = stunden(REG[0].id); return [...new Set(s.map(x => x.tag))].slice(0, 5); };
const max = a => a.reduce((m, v) => v != null && v > m ? v : m, -Infinity);
const summe = a => a.reduce((s, v) => s + (v || 0), 0);

const tagesWert = (id, datum) => tagesWertAus(stunden(id), datum);
function tagesWertAus(alle, datum){
  const h = alle.filter(x => x.tag === datum && x.std >= 10 && x.std <= 17);
  if (!h.length) return null;
  const fo = foehnIdx().filter(x => x.tag === datum && x.std >= 8 && x.std <= 18).map(x => x.v);
  const bi = biseIdx().filter(x => x.tag === datum && x.std >= 8 && x.std <= 18).map(x => x.v);
  const mitte = h.find(x => x.std === 13) || h[Math.floor(h.length / 2)];
  const r = {
    boe:max(h.map(x => x.g10)), w10:max(h.map(x => x.w10)), w85:max(h.map(x => x.w85)), w70:max(h.map(x => x.w70)),
    d85:mitte.d85, d70:mitte.d70, basis:max(h.map(x => x.basis)), lapse:max(h.map(x => x.lapse)), cape:max(h.map(x => x.cape)),
    regen:summe(h.map(x => x.regen)), sonne:summe(h.map(x => x.sonne)) / 3600, frost:mitte.frost,
    foehn:max(fo), bise:max(bi), stunden:alle.filter(x => x.tag === datum && x.std >= 8 && x.std <= 19),
  };
  const gruende = [];
  let stufe = 0;
  const pruef = (bed, s, txt) => { if (bed){ stufe = Math.max(stufe, s); gruende.push(txt); } };
  pruef(r.boe > 40, 2, "starke Böen"); pruef(r.boe > 28 && r.boe <= 40, 1, "Böen");
  pruef(r.w70 > 45, 2, "starker Höhenwind"); pruef(r.w70 > 30 && r.w70 <= 45, 1, "Höhenwind");
  pruef(r.w85 > 35, 2, "starker Wind auf 1500 m"); pruef(r.w85 > 25 && r.w85 <= 35, 1, "Wind auf 1500 m");
  pruef(r.foehn > 6, 2, "Föhn"); pruef(r.foehn > 4 && r.foehn <= 6, 1, "Föhntendenz");
  pruef(r.foehn < -6, 2, "Nordföhn"); pruef(r.foehn < -4 && r.foehn >= -6, 1, "Nordstau");
  pruef(r.bise > 5, 2, "starke Bise"); pruef(r.bise > 3 && r.bise <= 5, 1, "Bise");
  pruef(r.regen > 3, 2, "Regen"); pruef(r.regen > 0.5 && r.regen <= 3, 1, "Schauer");
  pruef(r.cape > 800, 1, "Gewittergefahr");
  r.stufe = stufe; r.gruende = gruende;
  r.thermik = r.sonne < 1.5 || r.lapse == null ? "kaum" : r.lapse >= 13 ? "kräftig" : r.lapse >= 11 ? "gut" : r.lapse >= 9 ? "schwach" : "stabil";
  if (r.thermik === "kaum" || r.thermik === "stabil") r.basis = null;
  return r;
}
const AMPEL = ["fliegbar", "aufpassen", "eher nicht"];

/* ---------- Darstellung ---------- */
function alles(){
  stand(); favZeichnen(); volteZeichnen(); lage(); morgenZeichnen(); flugPrognose(); nordSued(); bericht(); matrix(); dabsZeigen(); tagKnoepfe(); regionen(); druckKurve(); stationenFilter(); stationen(); karte(); sonden(); previLaden(); if (ORT.lat != null) ortLaden();
}

/* Nord–Süd-Druckunterschied aus Flughafen-QNH (METAR), Ersatz: MeteoSchweiz-Stationen (QFF) */
const NS_PAARE = [
  { n:"Lugano – Zürich", s:["LSZA", "LUG"], nn:["LSZH", "SMA"], info:"Hauptindex Südföhn Zentral- und Ostschweiz" },
  { n:"Locarno – Zürich", s:["LSZL", "OTL"], nn:["LSZH", "SMA"], info:"Föhn Reusstal, Gotthard" },
  { n:"Lugano – St. Gallen", s:["LSZA", "LUG"], nn:["LSZR", "STG"], info:"Föhn Rheintal, Alpstein" },
  { n:"Lugano – Bern", s:["LSZA", "LUG"], nn:["LSZB", "BER"], info:"Föhn Berner Oberland, Haslital" },
  { n:"Sion – Bern", s:["LSGS", "SIO"], nn:["LSZB", "BER"], info:"Wallis gegen Mittelland" },
];
const BISE = { n:"Zürich – Genf (Bise)", s:["LSZH", "SMA"], nn:["LSGG", "GVE"], info:"Ost gegen West über das Mittelland" };
function nordSued(){
  const fl = {}; for (const f of (D.metar && D.metar.flug) || []) if (f.qnh != null) fl[f.id] = f;
  const m = D.msw || {};
  const wert = ([icao, ms]) => fl[icao] ? { q:fl[icao].qnh, n:fl[icao].n, gem:true } : m[ms] && m[ms].qff != null ? { q:m[ms].qff, n:m[ms].name, gem:false } : null;
  const zeile = (p, bise) => {
    const a = wert(p.s), b = wert(p.nn);
    if (!a || !b) return `<tr><th>${esc(p.n)}<small>${esc(p.info)}</small></th><td colspan="3" class="leer">keine Messung</td></tr>`;
    const d = a.q - b.q;
    const st = bise ? (d > 5 ? 2 : d > 3 ? 1 : 0) : (Math.abs(d) > 8 ? 3 : Math.abs(d) > 4 ? 2 : Math.abs(d) > 2 ? 1 : 0);
    const txt = bise ? (d > 5 ? "starke Bise" : d > 3 ? "mässige Bise" : d > 1.5 ? "schwache Bise" : d < -3 ? "Westwind" : "keine Bise")
      : (d > 8 ? "starker Südföhn" : d > 4 ? "Südföhn" : d > 2 ? "Föhntendenz Süd" : d < -8 ? "starker Nordföhn" : d < -4 ? "Nordföhn" : d < -2 ? "Föhntendenz Nord" : "ruhig");
    const breite = Math.min(50, Math.abs(d) / 12 * 50);
    const balken = `<span class="nsb"><span class="nsb-m"></span><span class="nsb-w s${Math.min(st, 2)}" style="${d >= 0 ? "left:50%" : "right:50%"};width:${breite.toFixed(1)}%"></span></span>`;
    return `<tr class="s${Math.min(st, 2)}"><th>${esc(p.n)}<small>${esc(p.info)}</small></th>
      <td class="nsq">${a.q.toFixed(1)}<small>${esc(a.n)}</small></td><td class="nsq">${b.q.toFixed(1)}<small>${esc(b.n)}</small></td>
      <td class="nsd"><b>${d > 0 ? "+" : d < 0 ? "−" : ""}${Math.abs(d).toFixed(1)} hPa</b>${balken}<span>${txt}</span></td></tr>`;
  };
  $("#nordsued").innerHTML = `<table class="nstab"><thead><tr><th>Paar</th><th>Süd hPa</th><th>Nord hPa</th><th>Unterschied</th></tr></thead><tbody>
    ${NS_PAARE.map(p => zeile(p, false)).join("")}${zeile(BISE, true).replace("<tr", '<tr data-bise="1"')}</tbody></table>`;
}

/* Immer zur vollen Stunde, Viertel nach, halb und Viertel vor neu laden (Pipo 2026-12-02) */
const naechsteViertel = (ab = D.zeit || Date.now()) => Math.floor(ab / ALLE) * ALLE + ALLE;
function stand(){
  $("#stand").innerHTML = `<span>Aktualisiert <b>${zeit(new Date(D.zeit))}</b></span><span>Nächstes Mal <b>${zeit(new Date(naechsteViertel()))}</b></span>`
    + (D.fehler.length ? ` · <span class="fehl">nicht erreichbar: ${esc(D.fehler.join(", "))}</span>` : "");
}

/* ---------- Standort (Pipo 2026-12-02): Kacheln gelten für diesen Ort, Standard St. Gallen ---------- */
const STO_STANDARD = { n:"St. Gallen", lat:47.4245, lon:9.3767 };
const STO = (() => { try{ const o = JSON.parse(lies("flug.standort")); if (o && isFinite(o.lat) && isFinite(o.lon) && o.n){
  /* gespeicherter Schul-Platz mit alten Koordinaten → aktuelle übernehmen */
  const g = SCHULE.find(x => x.n === o.n); if (g) Object.assign(o, { lat:g.lat, lon:g.lon, ele:g.ele });
  return o; } }catch(e){} return { ...STO_STANDARD }; })();
const km = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; };
const PROG_V = ["wind_speed_10m","wind_gusts_10m","wind_direction_10m","wind_speed_850hPa","wind_direction_850hPa",
  "wind_speed_700hPa","wind_direction_700hPa","temperature_850hPa","temperature_700hPa","temperature_2m","dew_point_2m",
  "cape","freezing_level_height","pressure_msl","precipitation","cloud_cover","sunshine_duration"].join(",");
/* Am Standort zusätzlich das ganze Windprofil (900–650 hPa), Sicht, tiefe Wolken, Feuchte und Wettercode */
const STO_LEV = [900, 850, 800, 750, 700, 650];
const STO_V = [...new Set([...PROG_V.split(","), "visibility", "cloud_cover_low", "relative_humidity_2m", "weather_code", "soil_moisture_0_to_1cm",
  ...STO_LEV.flatMap(l => [`wind_speed_${l}hPa`, `wind_direction_${l}hPa`, `geopotential_height_${l}hPa`, `temperature_${l}hPa`])])].join(",");
async function standortProg(){
  try{
    D.sto = await holen(`https://api.open-meteo.com/v1/forecast?latitude=${STO.lat}&longitude=${STO.lon}&hourly=${STO_V}&forecast_days=3&timezone=Europe%2FZurich&wind_speed_unit=kmh`);
  }catch(e){ D.sto = null; }
}
async function standortSetzen(o){
  Object.assign(STO, { n:o.n, lat:+(+o.lat).toFixed(4), lon:+(+o.lon).toFixed(4), ele:o.ele || null });
  schreib("flug.standort", JSON.stringify(STO));
  $("#stoTreffer").innerHTML = ""; $("#stoFeld").value = ""; standortKopf();
  $("#lage").classList.add("laedt");
  await Promise.allSettled([standortProg(), verlaufLaden()]);
  await Promise.allSettled([modelleLaden(), staubLaden()]);
  $("#lage").classList.remove("laedt");
  lage(); volteZeichnen(); morgenZeichnen(); flugPrognose();
  if (KARTE) KARTE.flyTo([STO.lat, STO.lon], Math.max(KARTE.getZoom(), 9), { duration:0.8 });
}
/* Nur Stationen in der eigenen Flughöhe zählen (Pipo 2026-12-02 «wieso aufpassen» bei Vaduz wegen Wildseehorn 2689 m):
   bis 25 km und höchstens 1300 m über Start, sehr nahe Gipfel (≤ 10 km, z. B. Säntis bei Ebenalp) immer */
const startHoehe = () => STO.ele || (D.sto && D.sto.elevation) || 0;
const imFlugband = (alt, d) => d <= 10 || (d <= 25 && alt <= startHoehe() + 1300);
function standortKopf(){ $("#stoName").textContent = STO.n; $("#titelOrt").textContent = STO.n; favZeichnen(); volteZeichnen(); }
/* Favoriten = Fluggebiete der Flugschule (Pipo 2026-12-02): ein Tipp setzt den Standort, Punkt = Einschätzung heute */
/* Favoriten-Farbe = Lage JETZT, gleich gerechnet wie «Fliegen jetzt» (Pipo 2026-12-02 «Farbe passt nicht immer»):
   gewählter Platz = Flugprognose (fusion), andere = Modell dieser Stunde am Platz + Messung in der Flughöhe */
/* Sonnenuntergang (NOAA-Näherung, auf ein paar Minuten genau) als Zeitpunkt in ms */
function sonnenUnter(lat, lon, tag = new Date()){
  const r = Math.PI / 180, t0 = Date.UTC(tag.getFullYear(), tag.getMonth(), tag.getDate());
  const g = 2 * Math.PI / 365 * ((t0 - Date.UTC(tag.getFullYear(), 0, 1)) / 864e5);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const de = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * r) / (Math.cos(lat * r) * Math.cos(de)) - Math.tan(lat * r) * Math.tan(de)) / r;
  return t0 + (720 - 4 * (lon - ha) - eq) * 60e3;
}
/* Sonnenmittag; Sonnenaufgang = 2 × Mittag − Untergang */
function sonnenMittag(lat, lon, tag = new Date()){
  const t0 = Date.UTC(tag.getFullYear(), tag.getMonth(), tag.getDate());
  const g = 2 * Math.PI / 365 * ((t0 - Date.UTC(tag.getFullYear(), 0, 1)) / 864e5);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  return t0 + (720 - 4 * lon - eq) * 60e3;
}
/* Nacht = nach Sonnenuntergang oder vor Sonnenaufgang. Vollmond = Mondalter höchstens 1.5 Tage vom Vollmond entfernt
   (mittlerer Mondlauf, auf rund einen halben Tag genau). Pipo 2026-12-02: nach Sonnenuntergang rot, ausser bei Vollmond */
const nachtZeit = (ms, lat, lon) => { const d = new Date(ms); return ms > sonnenUnter(lat, lon, d) || ms < 2 * sonnenMittag(lat, lon, d) - sonnenUnter(lat, lon, d); };
const vollmond = ms => { const s = 29.530588853, a = (((ms - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % s + s) % s; return Math.abs(a - s / 2) <= 1.5; };
function nachtRegel(ms, lat, lon, p){
  if (!nachtZeit(ms, lat, lon)) return;
  if (vollmond(ms)) p(true, 0, "Nacht mit Vollmond (Nachtflug nur mit Licht und Anmeldung)"); else p(true, 2, "Nacht");
}
const hm = ms => new Date(ms).toLocaleTimeString("de-CH", { hour:"2-digit", minute:"2-digit" });
/* Stunden von jetzt bis Sonnenuntergang (Pipo 2026-12-02: «nicht fliegbar jetzt, sondern jetzt bis Sonnenuntergang») */
const bisAbend = (liste, lat, lon) => { const su = sonnenUnter(lat, lon), sa = 2 * sonnenMittag(lat, lon) - su, j = jetztStd(); return liste.filter(x => x.t.slice(0, 13) >= j && Date.parse(x.t) < su && Date.parse(x.t) + 3600e3 > sa); };
/* Ampel einer Prognosestunde (gleiche Regeln wie die Favoriten); mit Fluggebiet zusätzlich: passt die Windrichtung zum Start? */
function stdStufe(x, g, ort){
  let st = 0; const gr = [];
  const p = (b, s_, t) => { if (b){ st = Math.max(st, s_); if (!gr.includes(t)) gr.push(t); } };
  if (ort) nachtRegel(x.t.slice(0, 13) === jetztStd() ? Date.now() : Date.parse(x.t) + 30 * 60e3, ort.lat, ort.lon, p);
  const w = x.w85, gb = x.g10;
  p(w >= 30, 2, "starker Wind"); p(w >= 20 && w < 30, 1, "Wind");
  p(gb >= 40, 2, "starke Böen"); p(gb >= 28 && gb < 40, 1, "Böen");
  p(x.regen >= 0.1, 2, "Regen"); p(x.cape >= 800, 2, "Gewitter");
  const fo = (foehnIdx().find(h => h.t && h.t.slice(0, 13) === x.t.slice(0, 13)) || {}).v, bi = (biseIdx().find(h => h.t && h.t.slice(0, 13) === x.t.slice(0, 13)) || {}).v;
  p(fo != null && Math.abs(fo) > 6, 2, "Föhn"); p(fo != null && Math.abs(fo) > 4 && Math.abs(fo) <= 6, 1, "Föhntendenz");
  p(bi != null && bi > 5, 2, "Bise"); p(bi != null && bi > 3 && bi <= 5, 1, "Bise");
  if (g && Array.isArray(g.richt) && w >= 10 && !g.richt.some(r => imBereich(x.d85, RICHT_BEREICH[r]))) p(true, 1, "Windrichtung passt nicht");
  return { st, gr };
}
/* Morgen (Pipo 2026-12-02): bestes Fluggebiet der Flugschule und bestes Zeitfenster, 9 Uhr bis Sonnenuntergang */
function morgenPlan(){
  const tag = heuteISO(1), datum = new Date(tag + "T12:00:00");
  return SCHULE.map(g => {
    const su = sonnenUnter(g.lat, g.lon, datum);
    const hs = stunden(g.id).filter(x => x.tag === tag && x.std >= 9 && Date.parse(x.t) < su).map(x => ({ ...x, ...stdStufe(x, g) }));
    if (!hs.length) return null;
    /* längstes Fenster mit der besten erreichbaren Stufe */
    const ziel = Math.min(...hs.map(x => x.st));
    let best = null, a = null;
    hs.forEach((x, i) => { if (x.st === ziel){ if (a == null) a = i; const l = i - a + 1; if (!best || l > best.l) best = { a, b:i, l }; } else a = null; });
    const gr = [...new Set(hs.filter(x => x.st > ziel).flatMap(x => x.gr))].slice(0, 2);
    return { g, st:ziel, von:hs[best.a].std, bis:hs[best.b].std + 1, l:best.l, gr, alle:hs.every(x => x.st === ziel) };
  }).filter(Boolean).sort((x, y) => x.st - y.st || y.l - x.l);
}
function morgenZeichnen(){
  const box = $("#morgen"); if (!box) return;
  let m = []; try{ if (D.prog) m = morgenPlan(); }catch(e){}
  if (!m.length){ box.hidden = true; return; }
  const tagN = new Date(heuteISO(1) + "T12:00").toLocaleDateString("de-CH", { weekday:"long" });
  const top = m.filter(x => x.st === m[0].st).slice(0, 3);
  const txt = m[0].st === 2 ? `kein Fluggebiet fliegbar (${esc(m[0].gr.join(", ") || "Wetter")})`
    : top.map((x, i) => `${i ? "" : "<b>"}${esc(x.g.n)} ${x.von}–${x.bis} Uhr${i ? "" : "</b>"}`).join(" · ") + (m[0].st === 1 ? " – aufpassen" : " – fliegbar");
  box.hidden = false;
  box.innerHTML = `<i class="mo-p s${m[0].st}"></i><span><b>Morgen ${esc(tagN)}:</b> ${txt}</span>`;
}
/* Ampel der Kachel «Fliegen jetzt» für den gewählten Platz: der Favoriten-Punkt nimmt genau diese (Pipo 2026-12-02 «Punkt grün, soll gelb») */
let LAGE_JETZT = null;
function favJetzt(g, an){
  if (an) return LAGE_JETZT && LAGE_JETZT.key === STO.lat + "," + STO.lon ? { st:LAGE_JETZT.st, gr:LAGE_JETZT.gr } : null;
  const alle = stunden(g.id), fe = bisAbend(alle, g.lat, g.lon);
  const hs = fe.length ? fe : alle.filter(h => h.t.slice(0, 13) === jetztStd());
  if (!hs.length) return null;
  let st = 0; const gr = [];
  for (const x of hs){ const r = stdStufe(x, null, g); st = Math.max(st, r.st); for (const t of r.gr) if (!gr.includes(t)) gr.push(t); }
  const m = [...Object.values(D.msw || {}), ...(D.wm || [])].filter(s => s.w != null && s.lat != null && s.alt >= Math.min(900, g.ele - 300))
    .map(s => ({ ...s, d:km(g.lat, g.lon, s.lat, s.lon) })).filter(s => s.d <= 10 || (s.d <= 25 && s.alt <= g.ele + 1300))
    .map(s => ({ ...s, st:windSt(s.w, s.g) })).sort((a, b) => b.st - a.st || b.w - a.w)[0];
  if (m && m.st){ st = Math.max(st, m.st); gr.unshift(`gemessen ${m.name} ${rund(m.w)}/${rund(m.g)} km/h`); }
  return { st, gr };
}
function favZeichnen(){
  const box = $("#stoFav"); if (!box) return;
  box.innerHTML = `<span class="fav-t">Favoriten bis Sonnenuntergang</span>` + SCHULE.map(g => { const an = Math.abs(STO.lat - g.lat) < 0.002 && Math.abs(STO.lon - g.lon) < 0.002;
    let b = null; try{ if (D.prog) b = favJetzt(g, an); }catch(e){}
    const k = b ? b.st : "x";
    return `<button type="button" class="fav f${k}${an ? " an" : ""}" data-fav="${g.id}" title="${esc(b ? `${b.gr.includes("Nacht") ? "nicht fliegbar" : AMPEL[b.st]}${b.gr.length ? ": " + b.gr.slice(0, 3).join(", ") : ""}` : g.info)}"><i class="s${k}"></i>${esc(g.n)}</button>`; }).join("");
}
/* Volten des gewählten Schul-Platzes (Pipo 2026-12-02): eigene animierte Skizze, Variante wählbar, nur neu zeichnen wenn Platz/Variante wechselt */
let VO_KEY = "", VO_VAR = {};
function volteZeichnen(neu){
  const box = $("#volte"); if (!box) return;
  const g = SCHULE.find(x => Math.abs(STO.lat - x.lat) < 0.002 && Math.abs(STO.lon - x.lon) < 0.002);
  const vs = g && VOLTEN[g.id];
  if (!vs){ box.hidden = true; box.innerHTML = ""; VO_KEY = ""; return; }
  const vi = Math.min(VO_VAR[g.id] || 0, vs.length - 1);
  const v = vs[vi], ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Wind am Landeplatz jetzt (Pipo 2026-12-02): nur Stationen nahe am Landeplatz (bis 8 km) und auf gleicher Höhe (± 200 m) */
  const [llat, llon, lele] = v.ld || [g.lat, g.lon, g.ele];
  const lw = [...Object.values(D.msw || {}), ...(D.wm || [])].filter(s => s.w != null && s.dir != null && s.lat != null && s.alt != null && Math.abs(s.alt - lele) <= 200)
    .map(s => ({ ...s, d:km(llat, llon, s.lat, s.lon) })).filter(s => s.d <= 8).sort((a, b) => a.d - b.d)[0] || null;
  /* Ohne Messstation: Lokalprognose MeteoSchweiz für diese Stunde (Pipo 2026-12-02, Ilanz) */
  const lp = lw ? null : (() => { const p = Object.values((D.lokal && D.lokal.punkte) || {}).filter(q => Math.abs(q.alt - lele) <= 200)
      .map(q => ({ ...q, d:km(llat, llon, q.lat, q.lon) })).filter(q => q.d <= 8).sort((a, b) => a.d - b.d)[0];
    const jetzt = Date.now(), h = p && p.h.filter(x => Date.parse(x[0]) <= jetzt + 30 * 60e3 && x[2] != null).pop();
    return h && Date.parse(h[0]) > jetzt - 3 * 3600e3 ? { name:p.name, alt:p.alt, d:p.d, w:h[2], g:h[3], dir:h[1] } : null; })();
  const wahl = volteWahl(v, lw || lp || { w:0, dir:null }, new Date().getHours());
  const wahlTxt = wahl ? `<p class="vo-jetzt"><i class="vo-jc" style="background:${VFARBE[wahl.c]}"></i><span>Jetzt passt: <b>${esc(wahl.leg || "diese Volte")}</b> – ${!lw && lp ? (lp.w < 5 ? `kaum Wind laut Prognose MeteoSchweiz für ${esc(lp.name)} (${rund(lp.w)} km/h), Wahl nach Tageszeit` : `Prognose MeteoSchweiz für ${esc(lp.name)} (keine Windmessung im Tal): ${rund(lp.w)} km/h aus ${richtung(lp.dir)}, Endanflug gegen den Wind`) : !lw ? `keine Messstation nahe am Landeplatz auf gleicher Höhe, Wahl nach Tageszeit` : lw.w < 5 ? `kaum Wind (${esc(lw.name)}, ${rund(lw.alt)} m, ${lw.d.toFixed(0)} km: ${rund(lw.w)} km/h), Wahl nach Tageszeit` : `gemessen ${esc(lw.name)} (${rund(lw.alt)} m, ${lw.d.toFixed(0)} km vom Landeplatz): ${rund(lw.w)} km/h aus ${richtung(lw.dir)}, Endanflug gegen den Wind`}</span></p>` : "";
  const key = g.id + vi + (wahl ? wahl.c : "");
  if (key === VO_KEY && !neu) return;
  VO_KEY = key;
  box.hidden = false;
  box.innerHTML = `<div class="vo-kopf"><h3>Volte ${esc(g.n)}</h3>${vs.length > 1 ? `<div class="vo-var">${vs.map((x, i) => `<button type="button" data-vvar="${i}" aria-pressed="${i === vi}">${esc(x.n)}</button>`).join("")}</div>` : `<span class="vo-n">${esc(v.n)}</span>`}
    <button type="button" class="vo-nochmal" data-vnochmal title="Animation nochmals abspielen" aria-label="Animation nochmals abspielen">↻</button></div>
    ${wahlTxt}<div class="vo-bild">${volteSvg(v, ruhig, wahl && wahl.c)}</div>
    <div class="vo-leg">${volteLegende(v)}<span class="vo-chip"><i class="vo-i-ab"></i>Abbauraum</span><span class="vo-chip"><i class="vo-i-lp"></i>Landeplatz</span></div>
    ${v.tx && v.tx.length ? `<ul class="vo-tx">${v.tx.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
    ${v.nogm ? "" : `<a class="vo-gm" href="${v.gq ? `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(v.gq)}` : `https://www.google.com/maps/@?api=1&amp;map_action=map&amp;center=${llat},${llon}&amp;zoom=18&amp;basemap=satellite`}" target="_blank" rel="noopener">Landeplatz auf Google Maps ↗</a>`}
    <p class="vo-hin">Vereinfachte eigene Skizze, Norden oben, Pfeile zeigen woher der Wind kommt. Massgebend sind Flugschule und Tafel vor Ort.</p>`;
}
/* Mausrad (Pipo 2026-12-02): Seite scrollt normal weiter; Zoomen mit dem Rad erst nach Klick in die Karte, bis die Maus sie verlässt */
function radErstNachKlick(map){
  const el = map.getContainer(); let tipp = null, zeit = 0;
  map.on("click focus", () => { map.scrollWheelZoom.enable(); if (tipp) tipp.classList.remove("zeigen"); });
  el.addEventListener("mouseleave", () => map.scrollWheelZoom.disable());
  el.addEventListener("wheel", () => {
    if (map.scrollWheelZoom.enabled()) return;
    if (!tipp){ tipp = document.createElement("div"); tipp.className = "rad-tipp"; tipp.textContent = "In die Karte klicken, dann mit dem Mausrad zoomen"; el.appendChild(tipp); }
    tipp.classList.add("zeigen"); clearTimeout(zeit); zeit = setTimeout(() => tipp.classList.remove("zeigen"), 1400);
  }, { passive:true });
}
/* Ortssuche über swisstopo (Ortschaften, Berge, Flurnamen in der Schweiz) */
async function standortSuchen(text){
  const box = $("#stoTreffer");
  if (!text.trim()){ box.innerHTML = ""; return; }
  box.innerHTML = `<p class="leer">Suche …</p>`;
  try{
    /* Nur Gemeinden, Orte, Gipfel und Flurnamen; keine Gebäude, Bahnen, Ausfahrten; gleiche Orte nur einmal (Pipo 2026-12-02: zu viel Auswahl) */
    const j = await holen(`https://api3.geo.admin.ch/rest/services/api/SearchServer?type=locations&origins=gg25,gazetteer&limit=30&sr=4326&lang=de&searchText=${encodeURIComponent(text.trim())}`);
    const OK = /^(|Ort|Gipfel|Hauptgipfel|Alpiner Gipfel|Haupthügel|Hügel|Felskopf|Grat|Pass|Aussichtspunkt|Gebiet|Flurname swisstopo|Tal|Alp)$/i;
    const q = text.trim().toLowerCase();
    const roh = (j.results || []).map(r => r.attrs).filter(a => a && isFinite(a.lat) && isFinite(a.lon)).map(a => {
      const art = ((a.label.match(/<i>(.*?)<\/i>/) || [])[1] || "").trim();
      const name = ((a.label.match(/<b>([\s\S]*?)<\/b>/) || [])[1] || a.label).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().replace(/\s*\((?:[A-Z]{2},?)+\)$/, "");
      const kt = (a.label.replace(/<b>[\s\S]*?<\/b>/, "").match(/\(([A-Z]{2})/) || a.label.match(/\(([A-Z]{2})\)/) || [])[1] || "";
      const gde = ((a.label.match(/\s-\s([^,]+)/) || [])[1] || "").trim();
      return { art, name, kt, gde, lat:a.lat, lon:a.lon, gem:a.origin === "gg25" };
    }).filter(x => x.gem || OK.test(x.art));
    roh.sort((a, b) => (b.name.toLowerCase() === q) - (a.name.toLowerCase() === q) || b.gem - a.gem);
    const t = [];
    for (const x of roh){
      if (t.some(y => y.name.toLowerCase() === x.name.toLowerCase() && km(y.lat, y.lon, x.lat, x.lon) < 5)) continue;
      t.push({ ...x, n:x.name, zeig:`${x.name}${x.kt ? ` (${x.kt})` : ""}` });
      if (t.length >= 5) break;
    }
    for (const x of t) if (t.filter(y => y.zeig === x.zeig).length > 1 && x.gde) x.zeig2 = `${x.name} (${x.kt}, ${x.gde})`;
    for (const x of t) if (x.zeig2) x.zeig = x.zeig2;
    box.innerHTML = t.length ? t.map((x, i) => `<button type="button" data-sto="${i}">${esc(x.zeig)}</button>`).join("") : `<p class="leer">Nichts gefunden.</p>`;
    box.onclick = e => { const b = e.target.closest("[data-sto]"); if (b){ const x = t[+b.dataset.sto]; standortSetzen({ n:x.name, lat:x.lat, lon:x.lon }); } };
  }catch(e){ box.innerHTML = `<p class="leer">Suche gerade nicht erreichbar.</p>`; }
}

function lage(){
  const m = D.msw || {};
  const fl = {}; for (const f of (D.metar && D.metar.flug) || []) if (f.qnh != null) fl[f.id] = f;
  const wert = ([icao, ms]) => fl[icao] ? { q:fl[icao].qnh, gem:true } : m[ms] && m[ms].qff != null ? { q:m[ms].qff, gem:false } : null;
  /* Föhn: Paar mit der nächstgelegenen Nord-Station zum Standort */
  const NORD = [{ p:0, lat:47.46, lon:8.55 }, { p:2, lat:47.48, lon:9.56 }, { p:3, lat:46.91, lon:7.50 }];
  const wallis = STO.lat < 46.45 && STO.lon > 6.8 && STO.lon < 8.3;
  const paar = wallis ? NS_PAARE[4] : NS_PAARE[NORD.sort((x, y) => km(STO.lat, STO.lon, x.lat, x.lon) - km(STO.lat, STO.lon, y.lat, y.lon))[0].p];
  const sued = STO.lat < 46.45 && STO.lon > 8.3;
  const fa = wert(paar.s), fb = wert(paar.nn);
  const fo = fa && fb ? fa.q - fb.q : (foehnIdx().find(x => x.t.slice(0, 13) === jetztStd()) || {}).v;
  const ba = wert(BISE.s), bb = wert(BISE.nn);
  const bi = ba && bb ? ba.q - bb.q : (biseIdx().find(x => x.t.slice(0, 13) === jetztStd()) || {}).v;
  const foTxt = fo == null ? "–" : fo > 8 ? "starker Südföhn" : fo > 4 ? "Südföhn wahrscheinlich" : fo > 2 ? "leichte Föhntendenz" : fo < -8 ? "starker Nordföhn" : fo < -4 ? "Nordföhn möglich" : "kein Föhn";
  const biTxt = bi == null ? "–" : bi > 5 ? "starke Bise" : bi > 3 ? "mässige Bise" : bi > 1.5 ? "schwache Bise" : bi < -3 ? "Westwindlage" : "keine Bise";
  const foSt = fo == null ? 0 : Math.abs(fo) > 6 ? 2 : Math.abs(fo) > 4 ? 1 : 0;
  const biSt = bi == null ? 0 : bi > 5 ? 2 : bi > 3 ? 1 : 0;
  /* Bergwind in der Umgebung (60 km, ab 1500 m), sonst ganze Schweiz */
  const alleSt = [...Object.values(m), ...(D.wm || [])].filter(x => x.w != null && x.lat != null);
  const nah = alleSt.filter(x => x.alt >= 1500 && km(STO.lat, STO.lon, x.lat, x.lon) <= 60);
  const hoch = (nah.length ? nah : alleSt.filter(x => x.alt >= 2000)).sort((a, b) => b.w - a.w)[0];
  /* Prognose am Standort */
  const S = stundenAus(D.sto);
  const jetzt = S.find(x => x.t.slice(0, 13) === jetztStd());
  const heute = S.length ? S[0].tag : null;
  const tw = heute ? tagesWertAus(S, heute) : null;
  const morgenD = [...new Set(S.map(x => x.tag))][1];
  const tm = morgenD ? tagesWertAus(S, morgenD) : null;
  const heuteCH = tage()[0];
  const best = heuteCH ? REG.map(r => ({ r, w:tagesWert(r.id, heuteCH) })).filter(x => x.w).sort((a, b) => a.w.stufe - b.w.stufe || b.w.lapse - a.w.lapse)[0] : null;
  /* Temperatur: nächste Messstation (bis 25 km), dazu Prognose am Standort */
  const tSt = Object.values(m).filter(x => x.temp != null && x.lat != null).map(x => ({ ...x, d:km(STO.lat, STO.lon, x.lat, x.lon) })).sort((a, b) => a.d - b.d)[0];
  const tMess = tSt && tSt.d <= 25 ? tSt : null;
  const tProg = D.sto && D.sto.hourly ? D.sto.hourly.temperature_2m[D.sto.hourly.time.findIndex(t => t.slice(0, 13) === jetztStd())] : null;
  const tMax = heute ? max(S.filter(x => x.tag === heute && x.std >= 10 && x.std <= 17).map(x => (D.sto.hourly.temperature_2m[D.sto.hourly.time.indexOf(x.t)]))) : null;
  /* Messwerte der Stationen am Standort (ab 900 m, in der Flughöhe, siehe imFlugband) fliessen in die Ampel ein (Pipo 2026-12-02: Modell allein war zu optimistisch) */
  const umg = alleSt.filter(x => x.alt >= 900 && imFlugband(x.alt, km(STO.lat, STO.lon, x.lat, x.lon)))
    .map(x => ({ ...x, st:Math.max(x.w >= 20 ? 2 : x.w >= 14 ? 1 : 0, x.g >= 35 ? 2 : x.g >= 28 ? 1 : 0) }))
    .sort((a, b) => b.st - a.st || b.w - a.w);
  const mess = umg[0];
  const messSt = mess ? mess.st : 0;
  const FU = fusion();
  const su = sonnenUnter(STO.lat, STO.lon), fenster = FU ? bisAbend(FU.zuk, STO.lat, STO.lon) : [];
  const schlecht = fenster.length ? fenster.reduce((a, b) => b.st > a.st ? b : a) : null;
  const nachtSt = nachtZeit(Date.now(), STO.lat, STO.lon) && !vollmond(Date.now()) ? 2 : 0;
  const flugSt = schlecht ? schlecht.st : Math.max(nachtSt, FU && FU.jetzt ? FU.jetzt.st : Math.max(tw ? tw.stufe : 0, messSt));
  const jetztSt = FU && FU.jetzt ? FU.jetzt.st : flugSt;
  {
    const gr = [...(nachtSt ? ["Nacht"] : []), ...(schlecht ? schlecht.gr : FU && FU.jetzt ? FU.jetzt.gr : tw ? tw.gruende : [])];
    if (!FU && messSt) gr.unshift(`gemessen ${mess.name} ${rund(mess.w)}/${rund(mess.g)} km/h`);
    LAGE_JETZT = tw || mess ? { key:STO.lat + "," + STO.lon, st:flugSt, gr:[...new Set(gr)] } : null;
  }
  const fensterTxt = fenster.length ? `<small>${schlecht.st > jetztSt ? `jetzt ${AMPEL[jetztSt]}, ab ${schlecht.std} Uhr ${AMPEL[schlecht.st]}${schlecht.gr.length ? " (" + esc(schlecht.gr.slice(0, 2).join(", ")) + ")" : ""} · ` : ""}Sonnenuntergang ${hm(su)}</small>` : `<small>Sonne schon untergegangen (${hm(su)})${vollmond(Date.now()) ? ", aber Vollmond" : ", Nacht ohne Vollmond"}</small>`;
  const messTxt = mess ? `<small>Gemessen jetzt: ${esc(mess.name)} ${rund(mess.w)} km/h aus ${richtung(mess.dir)}${mess.g != null ? `, Böen ${rund(mess.g)}` : ""}${messSt ? (messSt === 2 ? " – zu viel Wind" : " – windig") : ""}</small>` : "";
  const k = (titel, wert, txt, st = 0) => `<button type="button" class="kachel s${st}"><span class="kt">${titel}</span><b>${wert}</b><span class="kx">${txt}</span></button>`;
  LAGE_HOCH = hoch || null;
  $("#lage").innerHTML =
    k(fenster.length ? "Fliegen bis Sonnenuntergang" : "Fliegen jetzt", nachtSt && !fenster.length ? "nicht fliegbar" : tw || mess ? AMPEL[flugSt] : "–", `${fensterTxt}${tw ? `Thermik ${tw.thermik}${tw.basis > 0 ? ", Basis ~" + tw.basis + " m" : ""}${tw.gruende.length ? "<small>" + esc(tw.gruende.slice(0, 3).join(", ")) + "</small>" : ""}${tm ? `<small>Morgen: ${AMPEL[tm.stufe]}</small>` : ""}` : (mess ? "" : "Prognose wird geladen")}${messTxt}`, flugSt) +
    k("Föhn", fo == null ? "–" : (fo > 0 ? "+" : "") + fo.toFixed(1) + " hPa", esc(foTxt) + `<small>Druck Süd − Nord, ${esc(paar.n)}${fa && fa.gem && fb && fb.gem ? " (gemessen)" : ""}${sued ? "<br>Minus = Nordföhn bei dir" : ""}</small>`, foSt) +
    k("Bise", bi == null ? "–" : (bi > 0 ? "+" : "") + bi.toFixed(1) + " hPa", esc(biTxt) + `<small>Zürich − Genf${ba && ba.gem && bb && bb.gem ? " (gemessen)" : ""}</small>`, biSt) +
    k("Wind auf 3000 m", jetzt ? `${pfeil(jetzt.d70, jetzt.w70, 22)} ${rund(jetzt.w70)} km/h` : "–", jetzt ? `aus ${richtung(jetzt.d70)}<small>1500 m: ${rund(jetzt.w85)} km/h aus ${richtung(jetzt.d85)}</small>` : "", jetzt && jetzt.w70 > 45 ? 2 : jetzt && jetzt.w70 > 30 ? 1 : 0) +
    k(nah.length ? "Bergwind in der Nähe" : "Stärkster Bergwind", hoch ? `${pfeil(hoch.dir, hoch.w, 22)} ${rund(hoch.w)} km/h` : "–", hoch ? esc(hoch.name) + ` (${rund(hoch.alt)} m)<small>Böen ${rund(hoch.g)} km/h${nah.length ? ` · ${rund(km(STO.lat, STO.lon, hoch.lat, hoch.lon))} km entfernt` : ""}</small>` : "", hoch && hoch.g > 50 ? 2 : hoch && hoch.g > 35 ? 1 : 0) +
    k("Temperatur", tMess ? `${(+tMess.temp).toFixed(1)} °C` : tProg != null ? `${(+tProg).toFixed(1)} °C` : "–", tMess ? `gemessen, ${esc(tMess.name)}<small>${rund(tMess.d)} km entfernt${isFinite(tMax) ? ` · heute bis ${Math.round(tMax)} °C` : ""}</small>` : tProg != null ? `Prognose am Standort${isFinite(tMax) ? `<small>heute bis ${Math.round(tMax)} °C</small>` : ""}` : "") +
    k("Nullgradgrenze", jetzt && jetzt.frost != null ? Math.round(jetzt.frost / 50) * 50 + " m" : "–", "jetzt" + (jetzt && jetzt.basis != null ? `<small>Wolkenbasis am Boden gerechnet ~${jetzt.basis} m</small>` : "")) +
    k("Beste Region heute", best ? esc(best.r.n) : "–", best ? `${AMPEL[best.w.stufe]}, Thermik ${best.w.thermik}${best.w.basis > 0 ? ", Basis ~" + best.w.basis + " m" : ""}<small>ganze Schweiz, unabhängig vom Standort</small>` : "", best ? best.w.stufe : 0);
  favZeichnen();
}
/* Kacheln anklickbar (Pipo 2026-12-02): direkt zum Thema springen oder Details zeigen */
let LAGE_HOCH = null;
const KACHEL_ZIEL = ["flug", "foehn", "bise", "wind", "berg", "temp", "null", "beste"];
function kachelKlick(i){
  const z = KACHEL_ZIEL[i], box = $("#kDetail");
  const hin = el => el && el.scrollIntoView({ behavior:"smooth", block:"start" });
  if (z !== "beste"){ box.hidden = true; box.innerHTML = ""; }
  if (z === "flug") hin($(".fp"));
  else if (z === "foehn" || z === "bise") hin($(".ns"));
  else if (z === "wind" || z === "null") ortWaehlen(STO.lat, STO.lon, STO.n);
  else if (z === "berg"){ hin($(".karte-box")); if (KARTE && LAGE_HOCH) setTimeout(() => KARTE.flyTo([LAGE_HOCH.lat, LAGE_HOCH.lon], 11, { duration:0.8 }), 300); }
  else if (z === "temp"){ reiter("stationen"); window.scrollTo({ top:0, behavior:"smooth" }); }
  else if (z === "beste"){
    if (!box.hidden && box.dataset.z === "beste"){ box.hidden = true; return; }
    const L_ = schulGebiete();
    box.dataset.z = "beste"; box.hidden = false;
    box.innerHTML = `<div class="kd-kopf"><h3>Deine Fluggebiete heute</h3><button type="button" class="kd-zu" aria-label="Schliessen">×</button></div>
      <p class="hinweis">Sortiert nach Eignung: Prognose für jedes Gebiet, passende Windrichtung und die Hinweise deiner Flugschule. Antippen zeigt Prognose und Temp.</p>
      <div class="kd-liste">${L_.map(x => `<button type="button" class="kd-geb s${Math.min(x.st, 2)}" data-lat="${x.g.lat}" data-lon="${x.g.lon}" data-n="${esc(x.g.n)}">
        <span class="amp"></span><span class="kd-t"><b>${esc(x.g.n)}</b><small>${x.w ? AMPEL[Math.min(x.st, 2)] : "–"}${x.gr.length ? ": " + esc(x.gr.slice(0, 3).join(", ")) : ""}</small>
        ${x.w ? `<small class="kd-w">1500 m ${pfeil(x.w.d85, x.w.w85, 12)} ${rund(x.w.w85)} km/h · Böen ${rund(x.w.boe)} · Thermik ${x.w.thermik}</small>` : ""}<small class="kd-i">${esc(x.g.info)}</small></span></button>`).join("")}</div>`;
    hin(box);
  }
}

/* ---------- Flugprognose aus allen Daten (Pipo 2026-12-02) ----------
   Vergangenheit: gemessener Verlauf der Stationen am Standort (winds.mobi, 6 Std).
   Jetzt: Messwerte. Zukunft: Modell am Standort, korrigiert mit der aktuellen Abweichung Messung–Modell
   (die Korrektur nimmt mit der Zeit ab), dazu Föhn/Bise (gemessen + Modelltrend), Luftraum (DABS in deiner Höhe)
   und Stichworte aus dem MeteoSchweiz-Bericht. */
const median = a => { const b = a.filter(v => v != null && isFinite(v)).sort((x, y) => x - y); return b.length ? (b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2) : null; };
function stoStationen(){
  const alle = [...Object.values(D.msw || {}).map(s => ({ ...s, wid:"meteoswiss-" + s.id, quelle:"MeteoSchweiz" })), ...(D.wm || []).filter(s => !String(s.id).startsWith("alpstein-")).map(s => ({ ...s, wid:s.id }))]
    .filter(s => s.w != null && s.lat != null).map(s => ({ ...s, d:km(STO.lat, STO.lon, s.lat, s.lon) }));
  const berg = alle.filter(s => s.alt >= 900 && imFlugband(s.alt, s.d)).sort((a, b) => a.d - b.d);
  return berg.length ? berg : alle.filter(s => s.d <= 40).sort((a, b) => a.d - b.d);
}
async function verlaufLaden(){
  const st = stoStationen().slice(0, 3);
  const res = await Promise.allSettled(st.map(s => holen(`https://winds.mobi/api/2.3/stations/${encodeURIComponent(s.wid)}/historic/?duration=21600&keys=w-avg&keys=w-max&keys=w-dir`, 2)
    .then(j => ({ name:s.name, alt:s.alt, lat:s.lat, lon:s.lon, pts:(j || []).map(p => ({ t:p._id * 1000, w:p["w-avg"], g:p["w-max"], d:p["w-dir"] })).filter(p => p.w != null).sort((a, b) => a.t - b.t) }))));
  D.verlauf = res.filter(r => r.status === "fulfilled" && r.value.pts.length > 2).map(r => r.value);
}
/* Modellvergleich (Pipo 2026-12-02, Idee aus Meteo-Parapente): mehrere Modelle gegen die Messung der letzten Stunden prüfen */
const VGL_MOD = [["meteoswiss_icon_ch1", "ICON-CH1", "1 km"], ["meteoswiss_icon_ch2", "ICON-CH2", "2 km"], ["icon_d2", "ICON-D2", "2 km"],
  ["meteofrance_arome_france_hd", "AROME", "1,5 km"], ["icon_eu", "ICON-EU", "7 km"], ["ecmwf_ifs025", "ECMWF", "25 km"]];
/* Saharastaub (Pipo 2026-12-02): CAMS-Aerosol über Open-Meteo Luftqualität; AOD ≥ 0.5 = deutlich Staub */
async function staubLaden(){
  try{ D.staub = await holen(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${STO.lat}&longitude=${STO.lon}&hourly=aerosol_optical_depth,dust&past_days=1&forecast_days=3&timezone=Europe%2FZurich`, 2); }
  catch(e){ D.staub = null; }
}
async function modelleLaden(){
  const v = (D.verlauf || [])[0];
  const pts = [{ lat:STO.lat, lon:STO.lon }, ...(v && v.lat != null ? [{ lat:v.lat, lon:v.lon }] : [])];
  try{
    const d = await holen(`https://api.open-meteo.com/v1/forecast?latitude=${pts.map(p => p.lat).join(",")}&longitude=${pts.map(p => p.lon).join(",")}&hourly=wind_speed_10m,wind_gusts_10m&models=${VGL_MOD.map(m => m[0]).join(",")}&past_days=1&forecast_days=2&timezone=Europe%2FZurich&wind_speed_unit=kmh`, 2);
    const a = Array.isArray(d) ? d : [d];
    D.mod = { sto:a[0], st:a[1] || null, name:v ? v.name : null };
  }catch(e){ D.mod = null; }
}
function modellVergleich(verg, zuk){
  if (!D.mod || !D.mod.sto || !D.mod.sto.hourly || !D.mod.sto.hourly.time) return null;
  verg = verg.filter(x => !x.live);
  const zeilen = VGL_MOD.map(([id, n, raster]) => {
    const hs = D.mod.st && D.mod.st.hourly && D.mod.st.hourly.time ? D.mod.st.hourly : null, hz = D.mod.sto.hourly;
    let fehler = null;
    if (hs && verg.length){ const e = verg.map(x => { const i = hs.time.indexOf(x.t + ":00"); const m = i >= 0 ? (hs[`wind_speed_10m_${id}`] || [])[i] : null; return m == null ? null : Math.abs(m - x.w); }).filter(x => x != null); if (e.length >= 2) fehler = e.reduce((a, b) => a + b, 0) / e.length; }
    const bei = std => { const t = zuk.find(x => x.std === std && x.tag === heuteISO()); if (!t) return null; const i = hz.time.indexOf(t.t); return i < 0 ? null : { w:(hz[`wind_speed_10m_${id}`] || [])[i], g:(hz[`wind_gusts_10m_${id}`] || [])[i] }; };
    return { id, n, raster, fehler, h13:bei(13), h16:bei(16) };
  }).filter(z => z.h13 && z.h13.w != null || z.fehler != null);
  const mitF = zeilen.filter(z => z.fehler != null).sort((a, b) => a.fehler - b.fehler);
  /* Böen pro Stunde über alle Modelle (Spannweite) */
  const hz = D.mod.sto.hourly;
  const boeen = {};
  for (const x of zuk){ const i = hz.time.indexOf(x.t); if (i < 0) continue; const g = VGL_MOD.map(([id]) => hz[`wind_gusts_10m_${id}`] && hz[`wind_gusts_10m_${id}`][i]).filter(v => v != null); if (g.length >= 2) boeen[x.t] = { min:Math.min(...g), max:Math.max(...g) }; }
  return { zeilen, bestes:mitF[0] || null, boeen };
}
/* CAPE = Energie für aufsteigende Luft (Pipo 2026-12-02 «CAPE?») */
const capeTxt = c => c == null ? "" : c < 50 ? "stabil, keine Quellwolken" : c < 300 ? "Quellwolken, gute Thermik" : c < 800 ? "Überentwicklung/Schauer möglich" : "Gewittergefahr";
const stdKey = ms => new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Zurich", year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", hour12:false }).format(new Date(ms)).replace(" ", "T").slice(0, 13);
const windSt = (w, g) => Math.max(w >= 20 ? 2 : w >= 14 ? 1 : 0, g >= 35 ? 2 : g >= 28 ? 1 : 0);
function fusion(){
  const S = stundenAus(D.sto);
  if (!S.length) return null;
  const jk = jetztStd();
  const i0 = Math.max(0, S.findIndex(x => x.t.slice(0, 13) === jk));
  const jetzt = S[i0];
  const umg = stoStationen().filter(s => s.alt >= 900 && imFlugband(s.alt, s.d));
  /* Räumliches Windbild (Pipo 2026-12-02): Modellprofil 900–650 hPa am Standort, Messungen auf ihrer Höhe verglichen,
     höhere Gipfel im Luv (z. B. Säntis) als Lee-Gefahr. */
  /* Höhe = echte Platzhöhe (SCHULE/Suche), nicht die geglättete Modellhöhe (Pipo 2026-12-02: «es hat keinen Nebel» am Montlinger Schwamm) */
  const H = D.sto.hourly, mEle = D.sto.elevation || 0, ele = STO.ele || mEle;
  const profil = i => {
    const pr = [{ z:mEle + 10, w:H.wind_speed_10m[i], d:H.wind_direction_10m[i] }];
    for (const l of STO_LEV){ const z = H[`geopotential_height_${l}hPa`] && H[`geopotential_height_${l}hPa`][i], w = H[`wind_speed_${l}hPa`] && H[`wind_speed_${l}hPa`][i]; if (z != null && w != null && z > ele + 10) pr.push({ z, w, d:H[`wind_direction_${l}hPa`][i] }); }
    return pr.sort((x, y) => x.z - y.z);
  };
  const windBei = (pr, z) => { if (!pr.length) return null; if (z <= pr[0].z) return pr[0]; for (let k = 1; k < pr.length; k++) if (z <= pr[k].z){ const a = pr[k - 1], b = pr[k], f = (z - a.z) / (b.z - a.z); return { z, w:a.w + (b.w - a.w) * f, d:f < 0.5 ? a.d : b.d }; } return pr[pr.length - 1]; };
  const iJ = H.time.findIndex(t => t.slice(0, 13) === jk);
  const pJ = profil(iJ >= 0 ? iJ : 0);
  /* Korrektur: jede nahe Station (25 km, ab Standorthöhe − 300 m) mit dem Modell auf ihrer Höhe vergleichen, höhere zählen mehr */
  const vgl = stoStationen().filter(s => s.d <= 25 && s.alt >= ele - 300).map(s => { const mo = windBei(pJ, s.alt); return { s, mo:mo ? mo.w : null }; })
    .filter(x => x.mo != null && (x.s.w >= 5 || x.mo >= 5));
  let fak = 1;
  if (vgl.length){ let su = 0, ge = 0; for (const x of vgl){ const g = 1 + Math.max(0, (x.s.alt - ele) / 800); su += g * x.s.w / Math.max(x.mo, 5); ge += g; } fak = Math.min(2.5, Math.max(0.5, su / ge)); }
  const mw = umg.length ? median(umg.map(s => s.w)) : null, mg = median(umg.map(s => s.g));
  /* Lee: höhere Station (bis 20 km, mind. 300 m höher) liegt in der Richtung, aus der der Wind kommt */
  const peil = (a, b) => { const r = Math.PI / 180, y = Math.sin((b.lon - a.lon) * r) * Math.cos(b.lat * r), x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lon - a.lon) * r); return (Math.atan2(y, x) / r + 360) % 360; };
  const wdiff = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  const leeKand = stoStationen().filter(s => s.d <= 20 && s.alt >= ele + 300 && s.d > 0.5).map(s => ({ ...s, b:peil(STO, s) }));
  const leeJetzt = leeKand.filter(s => s.dir != null && s.w >= 15 && wdiff(s.b, s.dir) <= 60).sort((a, b) => b.w - a.w)[0] || null;
  /* Nebel jetzt: Stationen bis 15 km auf ähnlicher Höhe mit Feuchte ≥ 97 % (Taupunkt fast gleich Temperatur) */
  const tau = (T, rh) => { const a = 17.62, b = 243.12, g = Math.log(rh / 100) + a * T / (b + T); return b * g / (a - g); };
  const feucht = Object.values(D.msw || {}).filter(s => s.rh != null && s.temp != null && s.lat != null).map(s => ({ ...s, d:km(STO.lat, STO.lon, s.lat, s.lon), spread:s.temp - tau(s.temp, s.rh) }));
  const nebelSt = feucht.filter(s => s.d <= 15 && Math.abs(s.alt - ele) <= 250 && s.spread <= 1 && (s.w == null || s.w < 12)).sort((a, b) => a.spread - b.spread)[0] || null;
  /* trockene Station auf Platzhöhe (± 250 m) = dort kein Nebel, auch wenn das Modell Nebel zeigt */
  const trockenSt = feucht.filter(s => s.d <= 20 && Math.abs(s.alt - ele) <= 250 && s.spread > 3).sort((a, b) => a.d - b.d)[0] || null;
  /* Hochnebel-Obergrenze grob: höchste Station bis 40 km im Nebel, darüber eine trockene */
  const neb40 = feucht.filter(s => s.d <= 40 && s.spread <= 1).sort((a, b) => b.alt - a.alt)[0];
  const tro40 = neb40 ? feucht.filter(s => s.d <= 40 && s.alt > neb40.alt && s.spread > 3).sort((a, b) => a.alt - b.alt)[0] : null;
  const hochnebel = neb40 && tro40 ? { unter:neb40, ueber:tro40 } : null;
  /* Modell-Nebel nur glauben, wenn die Modellhöhe zur Platzhöhe passt und der Platz nicht über der gemessenen Nebelobergrenze liegt */
  const ueberNebel = (hochnebel && ele >= (hochnebel.unter.alt + hochnebel.ueber.alt) / 2) || !!trockenSt;
  const modellNebelOk = Math.abs(mEle - ele) <= 300 && !ueberNebel;
  /* Regen jetzt gemessen (MeteoSchweiz, 10 Min, bis 15 km) */
  const regenSt = Object.values(D.msw || {}).filter(s => s.regen > 0 && s.lat != null && km(STO.lat, STO.lon, s.lat, s.lon) <= 15).sort((a, b) => b.regen - a.regen)[0] || null;
  /* Druck: gemessen jetzt gegen Modell jetzt, Differenz in die Zukunft mitnehmen */
  const fl = {}; for (const f of (D.metar && D.metar.flug) || []) if (f.qnh != null) fl[f.id] = f;
  const m = D.msw || {};
  const wert = ([icao, ms]) => fl[icao] ? fl[icao].qnh : m[ms] && m[ms].qff != null ? m[ms].qff : null;
  const NORD = [{ p:0, lat:47.46, lon:8.55 }, { p:2, lat:47.48, lon:9.56 }, { p:3, lat:46.91, lon:7.50 }];
  const wallis = STO.lat < 46.45 && STO.lon > 6.8 && STO.lon < 8.3;
  const paar = wallis ? NS_PAARE[4] : NS_PAARE[[...NORD].sort((x, y) => km(STO.lat, STO.lon, x.lat, x.lon) - km(STO.lat, STO.lon, y.lat, y.lon))[0].p];
  const foM = wert(paar.s) != null && wert(paar.nn) != null ? wert(paar.s) - wert(paar.nn) : null;
  const biM = wert(BISE.s) != null && wert(BISE.nn) != null ? wert(BISE.s) - wert(BISE.nn) : null;
  const FI = {}; for (const x of foehnIdx()) FI[x.t.slice(0, 13)] = x.v;
  const BI = {}; for (const x of biseIdx()) BI[x.t.slice(0, 13)] = x.v;
  const foOff = foM != null && FI[jk] != null ? foM - FI[jk] : 0, biOff = biM != null && BI[jk] != null ? biM - BI[jk] : 0;
  /* Luftraum in der Nähe (Rand höchstens 10 km entfernt), nur Zonen unter deiner Flughöhe */
  const T = dabsTageListe();
  const dz = [];
  for (const t of T) for (const g of t.gebiete) if (g.lat != null && g.km && dabsImBand(g) && km(STO.lat, STO.lon, g.lat, g.lon) - g.km <= 10)
    for (const [a, b] of g.zeiten){ const A = utc(t.datum, a), B = utc(t.datum, b); if (B < A) B.setUTCDate(B.getUTCDate() + 1); dz.push({ name:g.name, A:+A, B:+B, unten:g.unten.txt, oben:g.oben.txt, um:g.unten.m }); }
  /* MeteoSchweiz-Bericht: Stichworte */
  const txt = ((D.bericht && [...(D.bericht.lage || []), ...(D.bericht.nord || [])]) || []).join(" ");
  const worte = [["Föhn", /föhn/i], ["Bise", /\bbise/i], ["Gewitter", /gewitter/i], ["Sturm", /sturm|stürmisch/i], ["Nebel/Hochnebel", /nebel/i], ["Schauer", /schauer/i]].filter(([, r]) => r.test(txt)).map(([w]) => w);
  const MV = D.mod && D.mod.sto ? modellVergleich([], S.slice(i0).map(x => ({ t:x.t, std:x.std, tag:x.tag }))) : null;
  /* Zukunft: Stunden ab jetzt bis 20 Uhr morgen */
  const zuk = S.slice(i0).filter(x => x.tag <= heuteISO(1) && x.std >= 7 && x.std <= 20).slice(0, 26).map(x => {
    const h = (Date.parse(x.t) - Date.now()) / 3600e3;
    const decay = Math.exp(-Math.max(0, h) / 6);
    const k = 1 + (fak - 1) * decay;
    const iH = H.time.indexOf(x.t);
    const pr = profil(iH);
    /* Wind in der Flugschicht: Standort bis 1300 m darüber, stärkster Wert */
    const schicht = [0, 300, 600, 900, 1300].map(dz => windBei(pr, ele + dz)).filter(Boolean);
    const top = schicht.reduce((m, y) => !m || y.w > m.w ? y : m, null);
    const w = (top ? top.w : x.w85) * k;
    const gModell = x.g10 || 0;
    const g = Math.max(gModell, mg != null && mw ? mg / Math.max(mw, 1) * w : gModell * k, w * 1.3);
    const fo = FI[x.t.slice(0, 13)] != null ? FI[x.t.slice(0, 13)] + foOff * decay : foM;
    const bi = BI[x.t.slice(0, 13)] != null ? BI[x.t.slice(0, 13)] + biOff * decay : biM;
    const t0 = Date.parse(x.t);
    const luft = dz.filter(z => z.A < t0 + 3600e3 && z.B > t0);
    /* Lee aus dem Modell: Wind auf Höhe des Gipfels im Luv */
    let lee = null;
    for (const s of leeKand){ const mo = windBei(pr, s.alt); if (!mo) continue; const lw = mo.w * k; if (lw >= 15 && wdiff(s.b, mo.d) <= 60 && (!lee || lw > lee.w)) lee = { name:s.name, alt:s.alt, w:lw }; }
    if (h < 1 && leeJetzt && (!lee || leeJetzt.w > lee.w)) lee = { name:leeJetzt.name, alt:leeJetzt.alt, w:leeJetzt.w, gem:true };
    const vis = H.visibility ? H.visibility[iH] : null, rh = H.relative_humidity_2m ? H.relative_humidity_2m[iH] : null, low = H.cloud_cover_low ? H.cloud_cover_low[iH] : null;
    const code = H.weather_code ? H.weather_code[iH] : null;
    /* Trockenheit + überadiabatische Bodenluft (Faustregel): bodennah turbulent, Böen bis in den Abend */
    const T2 = H.temperature_2m[iH], T9 = H.temperature_900hPa ? H.temperature_900hPa[iH] : null, z9 = H.geopotential_height_900hPa ? H.geopotential_height_900hPa[iH] : null;
    const gradient = T2 != null && T9 != null && z9 != null && z9 > mEle + 150 ? (T2 - T9) / (z9 - mEle) * 100 : null;
    const boden = H.soil_moisture_0_to_1cm ? H.soil_moisture_0_to_1cm[iH] : null;
    const ueberad = gradient != null && gradient > 1.0 && x.sonne > 1200;
    const trocken = boden != null && boden < 0.15;
    const mb = MV && MV.boeen[x.t];
    const gr = [];
    let st = 0;
    const p = (b, s, t) => { if (b){ st = Math.max(st, s); gr.push(t); } };
    p(w >= 30, 2, "starker Wind"); p(w >= 20 && w < 30, 1, "Wind");
    p(g >= 40, 2, "starke Böen"); p(g >= 28 && g < 40, 1, "Böen");
    p(lee && lee.w >= 25, 2, "Lee"); p(lee && lee.w >= 15 && lee.w < 25, 1, "Lee");
    p(fo != null && Math.abs(fo) > 6, 2, fo > 0 ? "Föhn" : "Nordföhn"); p(fo != null && Math.abs(fo) > 4 && Math.abs(fo) <= 6, 1, "Föhntendenz");
    p(bi != null && bi > 5, 2, "Bise"); p(bi != null && bi > 3 && bi <= 5, 1, "Bise");
    /* Regen oder Gewitter = kein Flugwetter (Pipo 2026-12-02) */
    p(x.regen >= 0.1 || (code != null && code >= 51 && code < 95), 2, "Regen");
    p((code != null && code >= 95) || x.cape >= 800 || (x.cape >= 400 && x.regen > 0), 2, "Gewitter"); p(x.cape >= 250 && x.cape < 800 && !(x.regen > 0), 1, "Gewittergefahr");
    /* Nebel: Sichtweite, Feuchte, tiefe Wolken */
    const mn = h < 1 ? modellNebelOk : Math.abs(mEle - ele) <= 300 || !ueberNebel;
    p(mn && (vis != null && vis < 1000 || (code === 45 || code === 48)), 2, "Nebel"); p(mn && (vis != null && vis >= 1000 && vis < 4000 || (rh >= 97 && low >= 80)), 1, "Nebelgefahr");
    if (h < 1){ p(!!nebelSt, 2, "Nebel"); p(!!regenSt, 2, "Regen"); }
    p(ueberad && trocken && x.std >= 14 && x.std <= 19 && g >= 25, 2, "Bodenturbulenz"); p(ueberad && (trocken || x.std >= 14), 1, "Bodenturbulenz");
    /* Modelle: zeigt eines starke Böen, vorsichtiger einstufen */
    p(mb && mb.max >= 40, 2, "Modell zeigt starke Böen"); p(mb && mb.max >= 28 && mb.max < 40, 1, "Modelle uneinig");
    nachtRegel(h < 1 ? Date.now() : t0 + 30 * 60e3, STO.lat, STO.lon, p);
    if (luft.length) gr.push("Luftraum");
    return { t:x.t, tag:x.tag, std:x.std, w, g, d:top ? top.d : x.d85, st, gr:[...new Set(gr)], luft, lee, therm:x.lapse, sonne:x.sonne, vis, gradient, boden, ueberad, trocken };
  });
  /* Vergangenheit: Stundenmittel der nächsten Messstation mit Verlauf */
  const v = (D.verlauf || [])[0];
  const verg = [];
  if (v){
    const grp = {};
    for (const p of v.pts){ const kk = stdKey(p.t); (grp[kk] ||= []).push(p); }
    for (const [kk, ps] of Object.entries(grp)) if (kk < jk){
      const w = ps.reduce((s, p) => s + p.w, 0) / ps.length, g = max(ps.map(p => p.g));
      verg.push({ t:kk, std:+kk.slice(11, 13), w, g, d:ps[ps.length - 1].d, st:windSt(w, g), gem:true });
    }
    verg.sort((a, b) => a.t.localeCompare(b.t));
    /* Live-Wert (Pipo 2026-12-02 «bei Säntis nicht live»): letzte Messung als eigene Spalte «jetzt» */
    const lp = v.pts[v.pts.length - 1];
    if (lp && Date.now() - lp.t < 90 * 60000){
      const hm = new Intl.DateTimeFormat("de-CH", { timeZone:"Europe/Zurich", hour:"2-digit", minute:"2-digit" }).format(new Date(lp.t));
      verg.push({ t:stdKey(lp.t), std:hm, w:lp.w, g:lp.g, d:lp.d, st:windSt(lp.w, lp.g), gem:true, live:true });
    }
    for (const x of verg) x.gr = x.st === 2 ? ["zu viel Wind"] : x.st === 1 ? ["windig"] : [];
  }
  /* Trend der letzten 3 Stunden */
  let trend = null;
  if (v){
    const n = Date.now(), alt = v.pts.filter(p => p.t < n - 2.5 * 3600e3 && p.t > n - 3.5 * 3600e3), neu = v.pts.filter(p => p.t > n - 40 * 60e3);
    if (alt.length && neu.length){ const a = alt.reduce((s, p) => s + p.w, 0) / alt.length, b = neu.reduce((s, p) => s + p.w, 0) / neu.length; trend = { a, b, d:b - a, name:v.name }; }
  }
  /* Jetzt: Modell-korrigiert und Messung, dazu steigender Trend */
  const messSt = umg.length ? Math.max(...umg.map(s => windSt(s.w, s.g))) : 0;
  if (zuk[0]){
    zuk[0].st = Math.max(zuk[0].st, messSt);
    if (trend && trend.d >= 6 && trend.b >= 12) for (const z of zuk.slice(0, 3)){ z.st = Math.max(z.st, 1); if (!z.gr.includes("Wind nimmt zu")) z.gr.push("Wind nimmt zu"); }
  }
  /* Regen naht = Kaltluftausfluss/Böenwalze möglich (Pipo 2026-12-02): Stunde vor Regen «eher nicht», zwei Stunden davor «aufpassen»;
     jetzt zusätzlich gemessener Regen 15–40 km entfernt */
  const regenNah = Object.values(D.msw || {}).filter(s => s.regen > 0 && s.lat != null).map(s => ({ ...s, d:km(STO.lat, STO.lon, s.lat, s.lon) })).filter(s => s.d > 15 && s.d <= 40).sort((a, b) => a.d - b.d)[0] || null;
  const nass = z => z && (z.gr.includes("Regen") || z.gr.includes("Gewitter"));
  zuk.forEach((z, k) => {
    if (nass(z)) return;
    const lvl = nass(zuk[k + 1]) && zuk[k + 1].tag === z.tag ? 2 : nass(zuk[k + 2]) && zuk[k + 2].tag === z.tag ? 1 : (k === 0 && regenNah ? 1 : 0);
    if (lvl){ z.st = Math.max(z.st, lvl); z.gr.push("Regen naht"); }
  });
  /* Thermik pro Stunde (Pipo 2026-12-02, Faustregeln Thermikprognose): Blase vom Boden (trocken bis Basis, darüber ~6 °C/km)
     gegen Modellprofil am Standort. Nutzbar ab 800 m über Grund, gut ab 1000 m, sehr gut ab 1500 m. */
  const thermikBei = i => {
    const pr = [{ z:mEle, T:H.temperature_2m[i] }];
    for (const l of STO_LEV){ const z = (H[`geopotential_height_${l}hPa`] || [])[i], T = (H[`temperature_${l}hPa`] || [])[i]; if (z != null && T != null && z > mEle + 30) pr.push({ z, T }); }
    pr.sort((a, b) => a.z - b.z);
    const T0 = H.temperature_2m[i], Td0 = (H.dew_point_2m || [])[i];
    if (pr.length < 3 || T0 == null || Td0 == null) return null;
    const zK = mEle + 125 * Math.max(0, T0 - Td0);
    const env = z => { for (let k = 1; k < pr.length; k++) if (z <= pr[k].z) return pr[k - 1].T + (pr[k].T - pr[k - 1].T) * (z - pr[k - 1].z) / (pr[k].z - pr[k - 1].z); return null; };
    const bl = z => z <= zK ? T0 + 0.5 - 9.8 * (z - mEle) / 1000 : T0 + 0.5 - 9.8 * (zK - mEle) / 1000 - 6 * (z - zK) / 1000;
    let top = mEle;
    for (let z = mEle + 50; z <= pr[pr.length - 1].z; z += 50){ const e = env(z); if (e == null || bl(z) < e) break; top = z; }
    return { top, agl:top - mEle, basis:top > zK ? zK : null };
  };
  for (const z of zuk){
    const i = H.time.indexOf(z.t);
    if (i < 0 || !(z.sonne > 600) || z.std < 9 || z.std > 18) continue;
    const t = thermikBei(i); if (!t) continue;
    z.thermik = { ...t, kl:t.agl >= 1500 ? "sehr gut" : t.agl >= 1000 ? "gut" : t.agl >= 800 ? "schwach" : null, steigen:t.agl >= 1500 ? 2 : t.agl >= 1000 ? 1 : t.agl >= 800 ? 0.5 : 0 };
  }
  /* Luftraum nur, wenn erreichbar (Pipo 2026-12-02): Untergrenze unter Starthöhe bzw. Thermik-Obergrenze + 300 m */
  const sH = Math.max(startHoehe(), ele);
  for (const z of zuk){
    z.reich = Math.max(sH, z.thermik ? z.thermik.top : 0) + 300;
    const vor = z.luft.length;
    z.luft = z.luft.filter(l => l.um == null || l.um < z.reich);
    if (vor && !z.luft.length) z.gr = z.gr.filter(x => x !== "Luftraum");
  }
  const thH = zuk.filter(z => z.tag === heuteISO() && z.thermik);
  const thStart = thH.find(z => z.thermik.agl >= 800) || null;
  const thBest = thH.length ? thH.reduce((a, b) => b.thermik.agl > a.thermik.agl ? b : a) : null;
  const thermik = { start:thStart, best:thBest, n:thH.length };
  /* Saharastaub pro Stunde */
  const SH = D.staub && D.staub.hourly && D.staub.hourly.time ? D.staub.hourly : null;
  let staubMax = null;
  if (SH) for (const z of zuk){
    const i = SH.time.indexOf(z.t); if (i < 0) continue;
    const aod = (SH.aerosol_optical_depth || [])[i], du = (SH.dust || [])[i];
    z.aod = aod; z.dust = du;
    if (z.tag === heuteISO() && aod != null && (!staubMax || aod > staubMax.aod)) staubMax = { aod, dust:du, std:z.std };
    if (aod >= 0.5 || du >= 150){ z.st = Math.max(z.st, 1); z.gr.push("Saharastaub"); }
  }
  /* Kälte: Modelltemperatur auf maximaler Flughöhe (Basis oder Standort + 1300 m), Windchill bei Fluggeschwindigkeit */
  let kaelte = null;
  {
    const iK = iJ >= 0 ? iJ : 0, T0 = H.temperature_2m[iK];
    const tp = [{ z:ele, T:T0 }];
    for (const [l, k] of [[850, "temperature_850hPa"], [700, "temperature_700hPa"]]){ const z = H[`geopotential_height_${l}hPa`] && H[`geopotential_height_${l}hPa`][iK]; if (z != null && H[k] && H[k][iK] != null && z > ele) tp.push({ z, T:H[k][iK] }); }
    tp.sort((a, b) => a.z - b.z);
    const zTop = Math.max(ele + 1300, (S[i0] && S[i0].basis) || 0);
    const Tz = z => { for (let k = 1; k < tp.length; k++) if (z <= tp[k].z) return tp[k - 1].T + (tp[k].T - tp[k - 1].T) * (z - tp[k - 1].z) / (tp[k].z - tp[k - 1].z); const a = tp[tp.length - 1]; return a.T - 6.5 * (z - a.z) / 1000; };
    if (T0 != null){ const tz = Tz(zTop), v = 35; const gef = 13.12 + 0.6215 * tz - 11.37 * Math.pow(v, 0.16) + 0.3965 * tz * Math.pow(v, 0.16); kaelte = { t0:T0, z:zTop, tz, gef:Math.min(gef, tz) }; }
  }
  const MVv = modellVergleich(verg, zuk);
  return { zuk, verg, jetzt:zuk[0], regenNah, staubMax, thermik, umg, mw, fak, vgl, ele, kaelte, mv:MVv, leeJetzt, nebelSt, hochnebel, regenSt, trend, foM, biM, paar, dz, worte, v, messSt };
}
const bandTxt = () => DABS_B.von || DABS_B.bis ? `${DABS_B.von}–${DABS_B.bis ? DABS_B.bis + " m" : "ganz oben"}` : "alle Höhen";
let LEG_OFFEN = false;
let GR_OFFEN = false;
document.addEventListener("toggle", e => { if (!e.target.classList) return; if (e.target.classList.contains("fp-legd")) LEG_OFFEN = e.target.open; if (e.target.classList.contains("fp-grd")) GR_OFFEN = e.target.open; }, true);
function flugPrognose(){
  const el = $("#flugprog"); if (!el) return;
  const F = fusion();
  $("#fpOrt").textContent = STO.n;
  if (!F){ el.innerHTML = `<p class="leer">Prognose wird geladen …</p>`; return; }
  const zelle = (x, art) => `<div class="fp-h ${art} s${x.st}" title="${esc((x.gr || []).join(", ") || "ruhig")}">
      <span class="fp-z">${art === "jetzt" ? "jetzt" : x.live ? `jetzt<br>${x.std}` : String(x.std).padStart(2, "0")}</span><i class="fp-a"></i>
      <span class="fp-p">${pfeil(x.d, x.w, 14)}</span><b class="${windKl(x.w)}">${rund(x.w)}</b><small class="${windKl(x.g)}">${rund(x.g)}</small>${x.thermik && x.thermik.kl ? `<small class="fp-th" title="Thermik bis ${Math.round(x.thermik.top / 50) * 50} m, ${x.thermik.kl}">↑${Math.round(x.thermik.top / 50) * 50}</small>` : ""}
      <span class="fp-ic">${(x.gr || []).map(g => ({ "Föhn":"F", "Nordföhn":"F", "Föhntendenz":"f", "Bise":"B", "Regen":"R", "Schauer":"r", "Gewitter":"G", "Gewittergefahr":"g", "Luftraum":"L", "Nebel":"N", "Nebelgefahr":"n", "Lee":"Le", "Bodenturbulenz":"T", "Modell zeigt starke Böen":"M", "Modelle uneinig":"m", "Regen naht":"V", "Saharastaub":"S" })[g]).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).map(c => `<em class="ic-${c.toLowerCase()}">${c === "Le" ? "Lee" : c.toUpperCase()}</em>`).join("")}</span></div>`;
  const heute = F.zuk.filter(x => x.tag === heuteISO()), morgen = F.zuk.filter(x => x.tag !== heuteISO());
  const reihe = (titel, inhalt) => inhalt ? `<div class="fp-reihe"><span class="fp-t">${titel}</span><div class="fp-leiste">${inhalt}</div></div>` : "";
  const vergZ = F.verg.slice(-7).map(x => zelle(x, x.live ? "verg live" : "verg")).join("");
  const heuteZ = heute.map((x, i) => zelle(x, i === 0 ? "jetzt" : "zuk")).join("");
  const morgenZ = morgen.map(x => zelle(x, "zuk")).join("");
  /* Fenster: längste Folge «fliegbar» heute */
  let best = null, cur = null;
  for (const x of heute.filter(x => x.std >= 9 && x.std <= 18)){ if (x.st === 0){ cur = cur ? { ...cur, b:x.std } : { a:x.std, b:x.std }; if (!best || cur.b - cur.a > best.b - best.a) best = { ...cur }; } else cur = null; }
  const fazit = !F.jetzt ? "" : best ? `Bestes Fenster heute: <b>${best.a}–${best.b + 1} Uhr</b>` : heute.some(x => x.st === 1) ? "Heute nur mit Vorsicht, nirgends ganz ruhig." : "Heute eher nicht fliegen.";
  const f = [];
  if (F.umg.length) f.push(["Messung jetzt", `${F.umg.slice(0, 3).map(s => `${esc(s.name)} ${rund(s.w)}/${rund(s.g)} km/h`).join(", ")}${F.messSt ? (F.messSt === 2 ? " – zu viel Wind" : " – windig") : " – ruhig"}`]);
  else f.push(["Messung jetzt", "keine Bergstation in 25 km"]);
  if (F.trend) f.push(["Verlauf 3 Std", `${esc(F.trend.name)}: ${rund(F.trend.a)} → ${rund(F.trend.b)} km/h, ${F.trend.d >= 4 ? "Wind nimmt zu" : F.trend.d <= -4 ? "Wind nimmt ab" : "gleichbleibend"}`]);
  else f.push(["Verlauf 3 Std", "kein Verlauf verfügbar"]);
  f.push(["Wind räumlich", `Modellprofil vom Standort (${rund(F.ele)} m) bis ${rund(F.ele + 1300)} m, stärkste Schicht zählt.${F.vgl.length ? ` Verglichen mit ${F.vgl.length} Stationen auf ihrer Höhe: Modell ${Math.abs(F.fak - 1) < 0.15 ? "passt" : `${F.fak > 1 ? "unterschätzt" : "überschätzt"} den Wind, Prognose ${F.fak > 1 ? "erhöht" : "gesenkt"} um ${Math.round(Math.abs(F.fak - 1) * 100)} % (gegen später schwächer)`}.` : ""}`]);
  const leeH = F.zuk.find(x => x.lee);
  f.push(["Lee", F.leeJetzt ? `${esc(F.leeJetzt.name)} (${rund(F.leeJetzt.alt)} m) liegt im Luv und misst ${rund(F.leeJetzt.w)} km/h aus ${richtung(F.leeJetzt.dir)}: Rotoren und Turbulenz im Lee möglich` : leeH ? `ab ${leeH.std} Uhr Wind über ${esc(leeH.lee.name)} (${rund(leeH.lee.alt)} m) aus der Gegenrichtung deines Standorts: Lee möglich` : "kein höherer Gipfel mit starkem Wind im Luv"]);
  f.push(["Nebel", F.nebelSt ? `${esc(F.nebelSt.name)} (${rund(F.nebelSt.alt)} m): Feuchte ${rund(F.nebelSt.rh)} %, Taupunkt nur ${F.nebelSt.spread.toFixed(1)} °C unter der Temperatur: Nebel` : F.hochnebel ? `Hochnebel: ${esc(F.hochnebel.unter.name)} (${rund(F.hochnebel.unter.alt)} m) im Nebel, ${esc(F.hochnebel.ueber.name)} (${rund(F.hochnebel.ueber.alt)} m) trocken. Obergrenze etwa ${Math.round((F.hochnebel.unter.alt + F.hochnebel.ueber.alt) / 200) * 100} m${F.ele < F.hochnebel.unter.alt ? " – dein Standort liegt darin" : " – Landeplatz im Tal prüfen"}` : "Stationen und Prognose ohne Nebel (Sicht und Taupunkt)"]);
  /* Kälte (Pipo 2026-12-02): Temperatur am Start und auf der maximalen Flughöhe, gefühlt bei ~35 km/h Fluggeschwindigkeit */
  if (F.kaelte) f.push(["Kälte", `Am Standort ${F.kaelte.t0.toFixed(0)} °C, auf ${rund(F.kaelte.z)} m etwa ${F.kaelte.tz.toFixed(0)} °C, im Flug gefühlt ${F.kaelte.gef.toFixed(0)} °C (Fahrtwind ~35 km/h). ${F.kaelte.gef <= -10 ? "Sehr kalt: Winterhandschuhe, Sturmhaube, warme Schichten." : F.kaelte.gef <= 0 ? "Handschuhe und warme Jacke einpacken." : "Eine Schicht mehr als am Boden reicht."}`]);
  { const rn = F.zuk.filter(x => x.gr.includes("Regen naht") && x.tag === heuteISO()).map(x => x.std);
    if (rn.length || F.regenNah) f.push(["Regen naht", `${F.regenNah ? `${esc(F.regenNah.name)} (${Math.round(F.regenNah.d)} km) misst Regen. ` : ""}${rn.length ? `Vor dem Regen (heute ${rn.slice(0, 4).join(", ")} Uhr) ` : "Vor einem Regenband "}kann kalte Luft aus dem Regen vorauslaufen (Böenwalze): Temperatursturz und Böen über 50 km/h, auch ohne Gewitter. Keine schnellen Abgleiter vor dem Regen.`]); }
  { const th = F.thermik;
    if (th && th.n) f.push(["Thermik", !th.best || th.best.thermik.agl < 800
      ? `Heute keine nutzbare Thermik am Standort (Blase höchstens ${th.best ? Math.round(th.best.thermik.agl / 50) * 50 : 0} m über Grund, nutzbar erst ab etwa 800 m).`
      : `Nutzbar ab etwa <b>${th.start.std} Uhr</b> (800 m über Grund). Am besten um ${th.best.std} Uhr bis etwa <b>${Math.round(th.best.thermik.top / 50) * 50} m</b> (${Math.round(th.best.thermik.agl / 50) * 50} m über Grund, ${th.best.thermik.kl}, Steigen ${th.best.thermik.steigen >= 2 ? "um 2 m/s" : th.best.thermik.steigen >= 1 ? "um 1 m/s" : "unter 1 m/s"})${th.best.thermik.basis ? `, Quellwolken mit Basis um ${Math.round(th.best.thermik.basis / 50) * 50} m` : ", blau (keine Quellwolken)"}.`]); }
  if (F.staubMax) f.push(["Saharastaub", F.staubMax.aod >= 0.5 || F.staubMax.dust >= 150
    ? `Viel Staub in der Luft (Aerosol ${F.staubMax.aod.toFixed(2)}${F.staubMax.dust != null ? `, Staub ${Math.round(F.staubMax.dust)} µg/m³` : ""}): diesig, weniger Sonne am Boden, Thermik schwächer und kürzer als die Modelle rechnen, schlechte Sicht.`
    : `Wenig Staub (Aerosol höchstens ${F.staubMax.aod.toFixed(2)}, ab 0.5 wird es diesig und die Thermik schwächer).`]);
  f.push(["Regen/Gewitter", F.regenSt ? `${esc(F.regenSt.name)} misst Regen (${F.regenSt.regen.toFixed(1)} mm in 10 Min): kein Flugwetter` : F.zuk.some(x => x.gr.includes("Regen") || x.gr.includes("Gewitter")) ? `Prognose: ${[...new Set(F.zuk.filter(x => x.gr.includes("Regen") || x.gr.includes("Gewitter")).map(x => x.tag === heuteISO() ? x.std + " Uhr" : "morgen " + x.std + " Uhr"))].slice(0, 4).join(", ")} Regen oder Gewitter – dann kein Flugwetter` : "kein Regen und keine Gewitter erwartet"]);
  if (F.mv){
    const b = F.mv.bestes;
    f.push(["Modelle", `${b ? `Am besten getroffen hat heute <b>${esc(b.n)}</b> (im Schnitt ${b.fehler.toFixed(0)} km/h daneben bei ${esc(D.mod.name || "der Station")}).` : "Vergleich mit Messung noch nicht möglich."} ${(() => { const x = Object.values(F.mv.boeen); if (!x.length) return ""; const sp = Math.max(...x.map(y => y.max - y.min)); return sp >= 15 ? "Die Modelle sind sich bei den Böen uneinig – vorsichtig planen." : "Die Modelle sind sich weitgehend einig."; })()}`]);
  }
  const tu = F.zuk.find(x => x.ueberad);
  f.push(["Trockenheit", tu ? `Bodenluft überadiabatisch (${tu.gradient.toFixed(1)} °C/100 m)${tu.trocken ? ", Boden trocken" : ""}: bodennah turbulent, Böen nehmen bis in den Abend zu. Am ruhigsten am Morgen.` : `Bodenluft nicht überadiabatisch${F.zuk[0] && F.zuk[0].boden != null ? `, Bodenfeuchte ${Math.round(F.zuk[0].boden * 100)} %` : ""}: keine besondere Bodenturbulenz.`]);
  f.push(["Druck", `Föhn ${F.foM != null ? (F.foM > 0 ? "+" : "") + F.foM.toFixed(1) + " hPa (" + esc(F.paar.n) + ")" : "–"}, Bise ${F.biM != null ? (F.biM > 0 ? "+" : "") + F.biM.toFixed(1) + " hPa" : "–"}, gemessen und mit Modelltrend weitergerechnet`]);
  const dzH = F.dz.filter(z => z.B > Date.now() && z.A < Date.now() + 36 * 3600e3);
  { const rMax = Math.max(...F.zuk.filter(z => z.tag === heuteISO()).map(z => z.reich || 0), 0);
    const hoch = dzH.filter(z => z.um != null && z.um >= rMax), tief = dzH.filter(z => !(z.um != null && z.um >= rMax));
    if (hoch.length) f.push(["Luftraum", `${tief.length ? `${[...new Set(tief.map(z => z.name))].map(esc).join(", ")} aktiv und erreichbar. ` : ""}${[...new Set(hoch.map(z => z.name))].map(esc).join(", ")} ab ${[...new Set(hoch.map(z => z.unten))].map(esc).join(", ")}: mit der heutigen Thermik nicht erreichbar (höchstens etwa ${Math.round(rMax / 100) * 100} m).`]);
    else f.push(["Luftraum", dzH.length ? `${[...new Set(dzH.map(z => z.name))].map(esc).join(", ")} in der Nähe aktiv (${bandTxt()}), siehe Reiter Luftraum` : `keine DABS-Zone in der Nähe (${bandTxt()})`]); }
  if (F.worte.length) f.push(["MeteoSchweiz", "Bericht erwähnt: " + esc(F.worte.join(", "))]);
  el.innerHTML = `<p class="fp-fazit s${F.jetzt ? F.jetzt.st : 0}"><b>${F.jetzt ? AMPEL[F.jetzt.st] : "–"}</b> jetzt${F.jetzt && F.jetzt.gr.length ? ` (${esc(F.jetzt.gr.join(", "))})` : ""}. ${fazit}</p>`
    + reihe(F.v ? `Gemessen<small>${esc(F.v.name)}</small>` : "", vergZ)
    + reihe("Heute", heuteZ) + reihe("Morgen", morgenZ)
    + `<details class="fp-legd"${LEG_OFFEN ? " open" : ""}><summary>Legende</summary><p class="leg fp-leg"><span><i class="s0"></i>fliegbar</span><span><i class="s1"></i>aufpassen</span><span><i class="s2"></i>eher nicht</span><span>Zahlen: Wind / <small>Böen</small> km/h auf Flughöhe, <small class="fp-th">↑</small> Thermik bis (m)</span><span><em class="ic-f">F</em>Föhn <em class="ic-b">B</em>Bise <em class="ic-r">R</em>Regen <em class="ic-v">V</em>Regen naht (Böenwalze) <em class="ic-s">S</em>Saharastaub <em class="ic-g">G</em>Gewitter <em class="ic-n">N</em>Nebel <em class="ic-le">Lee</em>Lee hinter Gipfel <em class="ic-t">T</em>Bodenturbulenz <em class="ic-m">M</em>Modelle uneinig <em class="ic-l">L</em>Luftraum</span></p></details>`
    + `<details class="fp-grd"${GR_OFFEN ? " open" : ""}><summary>Gründe und Messwerte</summary><dl class="fp-gr">${f.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl></details>`
    + (F.mv && F.mv.zeilen.length ? `<details class="fp-mv"><summary>Modellvergleich (Wind / Böen am Boden, km/h)</summary><table><thead><tr><th>Modell</th><th>Raster</th><th>Fehler letzte Std</th><th>13 Uhr</th><th>16 Uhr</th></tr></thead><tbody>${F.mv.zeilen.map(z => `<tr${F.mv.bestes && z.id === F.mv.bestes.id ? ' class="best"' : ""}><th>${esc(z.n)}</th><td>${z.raster}</td><td>${z.fehler != null ? "±" + z.fehler.toFixed(0) : "–"}</td><td>${z.h13 && z.h13.w != null ? `${rund(z.h13.w)} / <span class="${windKl(z.h13.g)}">${rund(z.h13.g)}</span>` : "–"}</td><td>${z.h16 && z.h16.w != null ? `${rund(z.h16.w)} / <span class="${windKl(z.h16.g)}">${rund(z.h16.g)}</span>` : "–"}</td></tr>`).join("")}</tbody></table><p class="hinweis">Gratis über Open-Meteo. «Fehler» = mittlere Abweichung vom gemessenen Wind der nächsten Station in den letzten Stunden.</p></details>` : "");
}
function bericht(){
  const b = D.bericht; const el = $("#bericht"); if (!el) return;
  if (!b || (!b.lage && !b.nord)){ el.innerHTML = `<p class="leer">Textprognose gerade nicht verfügbar. <a href="https://www.meteoschweiz.admin.ch/wetter/wetterbericht.html" target="_blank" rel="noopener">Bei MeteoSchweiz öffnen</a></p>`; return; }
  /* Pipo 2026-12-02: Zeilen, die mitten im Satz umbrechen, wieder zusammenfügen; Tagesnamen als Überschrift, Tage als Karten nebeneinander */
  const istTitel = z => z.length <= 40 && !/[.,;!?]$/.test(z) && /^(Heute|Morgen|Übermorgen|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|Wochenende|Am |In der Nacht|Nacht|Abend)/.test(z) && !/\b(mit|und|in|der|die|das|um|bis|auf)$/.test(z);
  const gruppen = zeilen => { const g = []; let akt = { t:"", p:[] };
    for (const z of zeilen){
      if (istTitel(z)){ if (akt.t || akt.p.length) g.push(akt); akt = { t:z, p:[] }; continue; }
      const l = akt.p.length - 1;
      if (l >= 0 && (!/[.!?:]$/.test(akt.p[l]) || /^[a-zäöü]/.test(z))) akt.p[l] += " " + z; else akt.p.push(z);
    }
    if (akt.t || akt.p.length) g.push(akt); return g; };
  const block = (titel, zeilen) => { if (!zeilen || !zeilen.length) return "";
    const g = gruppen(zeilen), tage = g.filter(x => x.t).length >= 2;
    const inhalt = tage ? `<div class="bb-tage">${g.map(x => `<div class="bb-tag">${x.t ? `<h4>${esc(x.t)}</h4>` : ""}${x.p.map(z => `<p>${esc(z)}</p>`).join("")}</div>`).join("")}</div>`
      : g.map(x => (x.t ? `<h4>${esc(x.t)}</h4>` : "") + x.p.map(z => `<p>${esc(z)}</p>`).join("")).join("");
    return `<div class="bb${tage ? " bb-breit" : ""}"><h3>${titel}</h3>${inhalt}</div>`; };
  el.innerHTML = block("Allgemeine Lage", b.lage) + block("Deutschschweiz und Nordbünden", b.nord) + block("Aussichten", b.ausblick)
    + `<p class="quellen">Quelle: MeteoSchweiz. Massgebend ist der <a href="https://www.meteoschweiz.admin.ch/wetter/wetterbericht.html" target="_blank" rel="noopener">Originalbericht</a>.</p>`;
}
function jetztStd(){
  const p = new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Zurich", year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", hour12:false }).format(new Date());
  return p.replace(" ", "T").slice(0, 13);
}

/* ---------- Luftraum (DABS) ---------- */
const utc = (datum, hhmm) => new Date(`${datum}T${hhmm.slice(0, 2)}:${hhmm.slice(2)}:00Z`);
function dabsAktiv(g, datum, jetzt = Date.now()){
  return g.zeiten.some(([a, b]) => { const A = utc(datum, a), B = utc(datum, b); if (B < A) B.setUTCDate(B.getUTCDate() + 1); return jetzt >= +A && jetzt <= +B; });
}
const heuteISO = (plus = 0) => { const d = new Date(Date.now() + plus * 864e5); return new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Zurich" }).format(d); };
const dabsName = datum => datum === heuteISO() ? "Heute" : datum === heuteISO(1) ? "Morgen" : datum === heuteISO(-1) ? "Gestern" : new Date(datum + "T12:00").toLocaleDateString("de-CH", { weekday:"short", day:"numeric", month:"numeric" });
function dabsTageListe(){ return (D.dabs && D.dabs.tage || []).filter(t => t.datum); }
/* Eigene DABS-Karte (Pipo 2026-12-02): alle Gebiete eingezeichnet, aktive rot */
let DKARTE = null, DKREISE = {};
const DABS_GROSS = 40;
const DABS_STUFEN = [0, 300, 600, 900, 1200, 1500, 1800, 2100, 2400, 2700, 3000, 3500, 4000, 4500, 5000, 6000];
const DABS_B = (() => { try{ const o = JSON.parse(lies("flug.band")); if (o && DABS_STUFEN.includes(o.von) && DABS_STUFEN.includes(o.bis)) return o; }catch(e){} return { von:0, bis:0 }; })();
/* Zone berührt das Band: Untergrenze unter «bis» und Obergrenze über «von»; unbekannte Höhen immer zeigen */
const dabsImBand = g => (!DABS_B.bis || g.unten.m == null || g.unten.m < DABS_B.bis) && (!DABS_B.von || g.oben.m == null || g.oben.m > DABS_B.von);
const hTxt = h => /^FL/.test(h.txt) && h.m != null ? `${h.txt} (≈${Math.round(h.m / 50) * 50} m)` : h.txt;
function dabsKarte(t, geb){
  if (!window.L) return;
  if (DKARTE){ DKARTE.remove(); DKARTE = null; }
  DKREISE = {};
  DKARTE = L.map("dabsKarte", { zoomSnap:0.5, scrollWheelZoom:false, minZoom:7, maxZoom:13, maxBounds:[[45.2, 5.0], [48.4, 11.4]], attributionControl:false })
    .fitBounds([[45.82, 5.96], [47.81, 10.49]]);
  L.tileLayer("https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/{z}/{x}/{y}.jpeg", { maxZoom:16, className:"grund" }).addTo(DKARTE);
  radErstNachKlick(DKARTE);
  const jetzt = Date.now();
  /* Karte bei jeder Grössenänderung neu ausmessen (sonst verschobene Kacheln, wenn sie im versteckten Reiter entsteht) */
  if (window.ResizeObserver){ const el = $("#dabsKarte"), k = DKARTE; let b0 = 0; new ResizeObserver(() => { if (k !== DKARTE || !el.offsetWidth) return; k.invalidateSize(); if (!b0++) k.fitBounds([[45.82, 5.96], [47.81, 10.49]]); }).observe(el); }
  /* Grossräumige Zonen (über 40 km Radius) nur als Umriss ohne Füllung, damit sie nichts überdecken */
  for (const g of geb.filter(g => g.lat != null && g.lon != null && g.km)){
    const akt = dabsAktiv(g, t.datum);
    const ende = Math.max(...g.zeiten.map(([a, b]) => { const A = utc(t.datum, a), B = utc(t.datum, b); if (B < A) B.setUTCDate(B.getUTCDate() + 1); return +B; }));
    const art = akt ? "akt" : ende < jetzt ? "vorbei" : "spaeter";
    const farbe = { akt:"#c8352c", spaeter:"#d9822b", vorbei:"#8a8580" }[art];
    const zeiten = g.zeiten.map(([a, b]) => `${zeit(utc(t.datum, a))}–${zeit(utc(t.datum, b))}`).join(", ");
    const c = L.circle([g.lat, g.lon], { radius:g.km * 1000, color:farbe, weight:akt ? 2.5 : 1.5, dashArray:akt ? null : "5 4", fill:g.km <= DABS_GROSS, fillColor:farbe, fillOpacity:g.km > DABS_GROSS ? 0 : akt ? 0.3 : art === "spaeter" ? 0.12 : 0.05 })
      .bindTooltip(`${esc(g.name)}${akt ? " · aktiv" : ""}`, { permanent:true, direction:"top", className:"dabs-tt dt-" + art, offset:[0, -4] })
      .bindPopup(`<div class="pop"><b>${esc(g.name)}</b>${akt ? ` <span class="badge">aktiv</span>` : ""}<small>${esc(zeiten)}</small><div>${esc(hTxt(g.unten))} bis ${esc(hTxt(g.oben))} · Radius ${esc(g.km)} km</div><p>${esc(g.text)}</p></div>`)
      .addTo(DKARTE);
    if (g.km > DABS_GROSS) c.bringToBack(); else if (akt) c.bringToFront();
    DKREISE[g.name] = c;
  }
}
function dabsZeigen(){
  const T = dabsTageListe();
  if (!T.length){
    $("#dabsTage").innerHTML = "";
    $("#dabs").innerHTML = `<p class="leer">DABS gerade nicht verfügbar. <a href="https://www.skybriefing.com/o/dabs?today" target="_blank" rel="noopener">PDF bei Skyguide öffnen</a></p>`;
    return;
  }
  if (dabsTag < 0 || dabsTag >= T.length){ dabsTag = T.findIndex(t => t.datum === heuteISO()); if (dabsTag < 0) dabsTag = 0; }
  $("#dabsTage").innerHTML = T.map((t, i) => `<button type="button" data-dt="${i}" aria-pressed="${i === dabsTag}">${dabsName(t.datum)}</button>`).join("");
  const t = T[dabsTag], bild = dabsTag === 0 ? "dabs-heute.png" : "dabs-morgen.png";
  const alleGeb = [...t.gebiete].sort((a, b) => (a.zeiten[0] || [""])[0].localeCompare((b.zeiten[0] || [""])[0]));
  /* Eigenes Höhenband (Pipo 2026-12-02), z. B. 0–600 m: nur Zonen, die dieses Band berühren */
  const geb = alleGeb.filter(dabsImBand);
  const weg = alleGeb.length - geb.length;
  const opt = (v, sel, txt) => `<option value="${v}"${v === sel ? " selected" : ""}>${txt}</option>`;
  const hoeheWahl = `<div class="dabs-hoehe"><span class="dh-t">Meine Flughöhe</span>
    <label>von <select id="dabsVon">${DABS_STUFEN.map(h => opt(h, DABS_B.von, h + " m")).join("")}</select></label>
    <label>bis <select id="dabsBis">${DABS_STUFEN.filter(h => h > 0).map(h => opt(h, DABS_B.bis, h + " m")).join("")}${opt(0, DABS_B.bis, "ganz oben")}</select></label>
    <small>${DABS_B.von || DABS_B.bis ? `Gezeigt: Zonen zwischen ${DABS_B.von} m und ${DABS_B.bis ? DABS_B.bis + " m" : "ganz oben"} (Meter über Meer).${weg ? ` ${weg} ${weg === 1 ? "Zone liegt" : "Zonen liegen"} ausserhalb und ${weg === 1 ? "ist" : "sind"} ausgeblendet.` : ""}` : "Alle Zonen, unabhängig von der Höhe."} Flightlevels sind in Meter umgerechnet.</small></div>`;
  const liste = geb.length ? geb.map(g => {
    const akt = dabsAktiv(g, t.datum);
    const zeiten = g.zeiten.map(([a, b]) => `${zeit(utc(t.datum, a))}–${zeit(utc(t.datum, b))}`).join(", ");
    return `<div class="dg${akt ? " akt" : ""}${g.karte ? "" : " gross"}"${g.lat != null ? ` data-dg="${esc(g.name)}"` : ""}>
      <div class="dg-k"><b>${esc(g.name)}</b>${akt ? `<span class="badge">aktiv</span>` : ""}<span class="dz">${esc(zeiten)}</span></div>
      <div class="dg-h">${esc(hTxt(g.unten))} bis ${esc(hTxt(g.oben))}${g.km ? ` · Radius ${esc(g.km)} km` : ""}${g.km > DABS_GROSS ? ` · <i>grossräumig</i>` : ""}</div>
      <details><summary>Ganzer Text</summary><p>${esc(g.text)}</p></details></div>`;
  }).join("") : `<p class="leer">${weg ? "Keine Zonen in deinem Höhenband." : "Keine Einträge."}</p>`;
  $("#dabs").innerHTML = `${hoeheWahl}<div class="dabs-karte" id="dabsKarte"></div>
    <p class="leg dabs-leg"><span><i class="dl-akt"></i>jetzt aktiv</span><span><i class="dl-spaeter"></i>${dabsTag === 0 ? "kommt heute noch" : "aktiv an diesem Tag"}</span><span><i class="dl-vorbei"></i>heute vorbei</span><span>Kreis = Umkreis laut DABS, die genaue Form zeigt die Skyguide-Karte</span></p>
    <div class="dabs-liste">${liste}</div>
    <a class="dabs-bild" href="${bild}?v=${esc(t.version)}" target="_blank" rel="noopener"><img src="${bild}?v=${esc(t.version)}" alt="DABS-Karte ${esc(dabsName(t.datum))}" loading="lazy"></a>
    <p class="hinweis">Zeiten in Schweizer Zeit. DABS-Version ${esc(t.version)} von Skyguide. Massgebend ist immer das <a href="https://www.skybriefing.com/o/dabs?${dabsTag === 0 ? "today" : "tomorrow"}" target="_blank" rel="noopener">Original-PDF</a> (Skyguide-Karte daneben, antippen zum Vergrössern).</p>`;
  dabsKarte(t, geb);
}

/* ---------- Register und Übersichtstabelle ---------- */
function reiter(id){
  if (!document.querySelector(`[data-panel="${id}"]`)) id = "lage";
  document.querySelectorAll("[data-panel]").forEach(p => { p.hidden = p.dataset.panel !== id; });
  document.querySelectorAll("#reiter [data-tab]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === id));
  schreib("flug.reiter", id);
  if (id === "lage" && KARTE) setTimeout(() => KARTE.invalidateSize(), 0);
  if (id === "luftraum" && DKARTE) setTimeout(() => { DKARTE.invalidateSize(); DKARTE.fitBounds([[45.82, 5.96], [47.81, 10.49]]); }, 0);
}
function matrix(){
  const T = tage();
  if (!T.length){ $("#matrix").innerHTML = `<p class="leer">Prognose nicht verfügbar.</p>`; return; }
  let h = `<table><thead><tr><th></th>${T.map((d, i) => `<th>${tagName(d, i)}</th>`).join("")}</tr></thead><tbody>`;
  for (const r of REG){
    h += `<tr><th>${esc(r.n)}</th>` + T.map((d, i) => {
      const w = tagesWert(r.id, d); if (!w) return "<td></td>";
      return `<td><button type="button" class="mz s${w.stufe}" data-mr="${r.id}" data-mt="${i}" title="${esc(r.n)}, ${tagName(d, i)}: ${AMPEL[w.stufe]}${w.gruende.length ? " (" + esc(w.gruende.join(", ")) + ")" : ""}"><span class="amp"></span><b class="${windKl(w.w70)}">${rund(w.w70)}</b></button></td>`;
    }).join("") + "</tr>";
  }
  $("#matrix").innerHTML = h + "</tbody></table>";
}

function tagName(d, i){
  if (i === 0) return "Heute"; if (i === 1) return "Morgen";
  return new Date(d + "T12:00").toLocaleDateString("de-CH", { weekday:"short", day:"numeric", month:"numeric" });
}
/* Zeitwahl mit Knöpfen statt Schieber (Pipo 2026-12-02): oben der Tag, darunter die Uhrzeit.
   idx: [{ t:"2026-12-02T13:00", i }], pos: gewählte Stelle in idx. Gibt die neue Stelle an onWahl zurück. */
function zeitWahl(box, idx, pos, onWahl){
  if (!idx || !idx.length){ box.hidden = true; box.innerHTML = ""; return; }
  const heute = new Date(heuteISO() + "T12:00");
  const tageL = [...new Set(idx.map(x => x.t.slice(0, 10)))].slice(0, 3);
  const akt = idx[Math.min(pos, idx.length - 1)], aktTag = akt.t.slice(0, 10);
  const stunden = idx.map((x, n) => ({ ...x, n })).filter(x => x.t.slice(0, 10) === aktTag && (({ h }) => h >= 6 && h <= 20 && h % 2 === 0)({ h:+x.t.slice(11, 13) }) || x.n === pos && x.t.slice(0, 10) === aktTag);
  box.innerHTML = `<div class="schalter zw-tage">${tageL.map(d => `<button type="button" data-zt="${d}" aria-pressed="${d === aktTag}">${tagName(d, Math.round((new Date(d + "T12:00") - heute) / 864e5))}</button>`).join("")}</div>
    <div class="schalter zw-std">${stunden.map(x => `<button type="button" data-zn="${x.n}" aria-pressed="${x.n === pos}">${x.t.slice(11, 16)}</button>`).join("")}</div>`;
  box.hidden = false;
  box.onclick = e => {
    const t = e.target.closest("[data-zt]"), s = e.target.closest("[data-zn]");
    if (s) return onWahl(+s.dataset.zn);
    if (t){ const d = t.dataset.zt; const auf = idx.findIndex(x => x.t.slice(0, 10) === d && x.t.slice(11, 13) === "13");
      onWahl(auf >= 0 ? auf : idx.findIndex(x => x.t.slice(0, 10) === d)); }
  };
}
function tagKnoepfe(){
  const t = tage();
  $("#tage").innerHTML = t.map((d, i) => `<button type="button" role="tab" data-tag="${i}" aria-pressed="${i === tag}">${tagName(d, i)}</button>`).join("");
}

function regionen(offen){
  const d = tage()[tag];
  if (!d){ $("#regionen").innerHTML = `<p class="leer">Prognose nicht verfügbar.</p>`; return; }
  $("#regionen").innerHTML = REG.map(r => {
    const w = tagesWert(r.id, d); if (!w) return "";
    const zeile = w.stunden.map(x => `<div class="h"><span class="hz">${x.std}</span>${pfeil(x.d85, x.w85, 16)}<span class="${windKl(x.w85)}">${rund(x.w85)}</span><span class="hb ${windKl(x.g10)}">${rund(x.g10)}</span><span class="hr">${x.regen >= 0.2 ? x.regen.toFixed(1) : ""}</span></div>`).join("");
    return `<details class="region s${w.stufe}" data-reg="${r.id}"${offen === r.id ? " open" : ""}>
      <summary>
        <span class="amp" title="${AMPEL[w.stufe]}"></span>
        <span class="rn"><b>${esc(r.n)}</b><small>${AMPEL[w.stufe]}${w.gruende.length ? ": " + esc(w.gruende.slice(0, 3).join(", ")) : ""}</small></span>
        <span class="rw"><span title="Böen am Boden">Böen <b class="${windKl(w.boe)}">${rund(w.boe)}</b></span><span title="Wind auf 1500 m">1500 m ${pfeil(w.d85, w.w85, 14)}<b class="${windKl(w.w85)}">${rund(w.w85)}</b></span><span title="Wind auf 3000 m">3000 m ${pfeil(w.d70, w.w70, 14)}<b class="${windKl(w.w70)}">${rund(w.w70)}</b></span></span>
      </summary>
      <div class="rdet">
        <dl>
          <div><dt>Thermik</dt><dd>${w.thermik}</dd></div>
          <div><dt>Wolkenbasis</dt><dd>${w.basis > 0 ? "~" + w.basis + " m" : "–"}</dd></div>
          <div><dt>Sonne</dt><dd>${w.sonne.toFixed(1)} Std</dd></div>
          <div><dt>Regen</dt><dd>${w.regen.toFixed(1)} mm</dd></div>
          <div><dt>Nullgrad</dt><dd>${rund(w.frost)} m</dd></div>
          <div><dt>CAPE</dt><dd>${rund(w.cape)} J/kg<small class="cape-txt">${capeTxt(w.cape)}</small></dd></div>
        </dl>
        <div class="std" aria-label="Stündlich: Wind auf 1500 m, Böen am Boden, Regen"><div class="h kopf"><span class="hz">Uhr</span><span></span><span>1500 m</span><span class="hb">Böen</span><span class="hr">mm</span></div>${zeile}</div>
        <p class="rhin">Werte von 10 bis 17 Uhr, km/h. Thermik aus Temperaturabnahme zwischen 1500 und 3000 m und Sonnenschein.</p>
      </div>
    </details>`;
  }).join("");
}

/* Föhn und Bise (Pipo 2026-12-02 «nichts aussagend»): zwei getrennte Felder mit beschrifteten Zonen,
   dazu pro Tag ein klarer Satz (8–18 Uhr). */
function druckSatz(werte, art){
  const v = werte.filter(x => x != null); if (!v.length) return "keine Daten";
  const hi = Math.max(...v), lo = Math.min(...v), f = x => (x > 0 ? "+" : "") + x.toFixed(1).replace(".", ",");
  if (art === "f"){
    if (hi > 6) return `<b class="w4">Südföhn</b> (bis ${f(hi)} hPa) – in Föhntälern nicht fliegen`;
    if (hi > 4) return `<b class="w3">Südföhn möglich</b> (bis ${f(hi)} hPa)`;
    if (lo < -6) return `<b class="w4">Nordföhn</b> (bis ${f(lo)} hPa) – im Tessin/Süden nicht fliegen, Norden Stau`;
    if (lo < -4) return `<b class="w3">Nordföhn möglich</b> (bis ${f(lo)} hPa) – Süden böig, Norden eher Stau/Wolken`;
    if (hi > 2) return `<b class="w2">leichte Südföhn-Tendenz</b> (${f(hi)} hPa)`;
    if (lo < -2) return `<b class="w2">leichte Nordföhn-Tendenz</b> (${f(lo)} hPa)`;
    return `<b class="w1">kein Föhn</b> (${f(lo)} bis ${f(hi)} hPa)`;
  }
  if (hi > 6) return `<b class="w4">starke Bise</b> (bis ${f(hi)} hPa) – Mittelland und Jura nicht fliegen`;
  if (hi > 4) return `<b class="w3">Bise</b> (bis ${f(hi)} hPa) – nur Bise-Gebiete, böig`;
  if (hi > 2) return `<b class="w2">leichte Bise</b> (${f(hi)} hPa) – Bise-Gebiete gut`;
  if (lo < -4) return `<b class="w2">Westwind-Lage</b> (${f(lo)} hPa)`;
  return `<b class="w1">keine Bise</b> (${f(lo)} bis ${f(hi)} hPa)`;
}
function druckKurve(){
  const fo = foehnIdx(), bi = biseIdx();
  if (!fo.length){ $("#druckKurve").innerHTML = `<p class="leer">Nicht verfügbar.</p>`; return; }
  const jetzt = jetztStd();
  let s = fo.findIndex(x => x.t.slice(0, 13) >= jetzt); if (s < 0) s = 0;
  const n = Math.min(72, fo.length - s);
  const F = fo.slice(s, s + n), B = bi.slice(s, s + n);
  const feld = (A, kl, oben, unten, titel) => {
    const W = 720, H = 150, pl = 34, pr = 10, pt = 8, pb = 22;
    const lo = Math.min(-8, ...A.map(x => x.v ?? 0)), hi = Math.max(8, ...A.map(x => x.v ?? 0));
    const X = i => pl + (W - pl - pr) * i / Math.max(1, n - 1), Y = v => pt + (H - pt - pb) * (hi - v) / (hi - lo);
    const linie = A.map((x, i) => x.v == null ? "" : `${i && A[i - 1].v != null ? "L" : "M"}${X(i).toFixed(1)},${Y(x.v).toFixed(1)}`).join("");
    let g = "";
    for (let v = Math.ceil(lo / 4) * 4; v <= hi; v += 4) g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" class="${v === 0 ? "null" : "gl"}"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end">${v > 0 ? "+" : ""}${v}</text>`;
    const band = `<rect x="${pl}" width="${W - pl - pr}" y="${Y(hi)}" height="${Y(4) - Y(hi)}" class="band"/><rect x="${pl}" width="${W - pl - pr}" y="${Y(-4)}" height="${Y(lo) - Y(-4)}" class="band"/>`
      + `<text x="${W - pr - 6}" y="${Y(hi) + 14}" text-anchor="end" class="zone">${oben}</text><text x="${W - pr - 6}" y="${Y(lo) - 6}" text-anchor="end" class="zone">${unten}</text>`;
    A.forEach((x, i) => { if (x.std === 0 && i) g += `<line x1="${X(i)}" x2="${X(i)}" y1="${pt}" y2="${H - pb}" class="tg"/>`; if (x.std === 12) g += `<text x="${X(i)}" y="${H - 6}" text-anchor="middle">${tagName(x.tag, tage().indexOf(x.tag))}</text>`; });
    g += `<line x1="${X(0)}" x2="${X(0)}" y1="${pt}" y2="${H - pb}" class="jetzt-l"/><text x="${X(0) + 4}" y="${pt + 10}" class="zone">jetzt</text>`;
    return `<div class="dk-feld"><b class="dk-t">${titel}</b><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${titel}">${band}${g}<path d="${linie}" class="${kl}"/></svg></div>`;
  };
  const tageL = [...new Set(F.map(x => x.tag))].slice(0, 3);
  const satz = tageL.map(t => {
    const fT = fo.filter(x => x.tag === t && x.std >= 8 && x.std <= 18).map(x => x.v), bT = bi.filter(x => x.tag === t && x.std >= 8 && x.std <= 18).map(x => x.v);
    return `<li><b>${tagName(t, tage().indexOf(t))}:</b> ${druckSatz(fT, "f")}; ${druckSatz(bT, "b")}</li>`;
  }).join("");
  $("#druckKurve").innerHTML = `<ul class="dk-satz">${satz}</ul>`
    + feld(F, "lf", "Südföhn (Süd drückt)", "Nordföhn (Nord drückt)", "Föhn: Druck Lugano − Zürich")
    + feld(B, "lb", "Bise (Ost drückt)", "Westlage", "Bise: Druck Kloten − Genf")
    + `<p class="legende-d"><span><i class="band"></i>ab ±4 hPa kritisch</span><span>Werte am Tag 8–18 Uhr</span></p>`;
}

/* Stationsliste nach Regionen (Pipo 2026-12-02): Berg-Regionen wie in der Prognose,
   tiefe Stationen nördlich der Alpen in eigene Mittelland-Gruppen, von Ost nach West. */
const GRUPPEN = [   /* von Ost nach West (Pipo 2026-12-02) */
  { id:"os", n:"Ostschweiz / Alpstein" }, { id:"en", n:"Engadin" }, { id:"gr", n:"Graubünden" }, { id:"gl", n:"Glarnerland / Walensee" },
  { id:"mo", n:"Mittelland Ost (Zürich, Thurgau)" }, { id:"ti", n:"Tessin" }, { id:"zs", n:"Zentralschweiz" }, { id:"mm", n:"Mittelland Mitte (Aargau, Luzern)" },
  { id:"bo", n:"Berner Oberland" }, { id:"nw", n:"Nordwestschweiz / Basel" }, { id:"vs", n:"Wallis" }, { id:"mw", n:"Mittelland West (Bern, Freiburg)" },
  { id:"fr", n:"Freiburger Voralpen" }, { id:"jura", n:"Jura" }, { id:"gs", n:"Genferseegebiet" },
];
function gruppe(s, reg){
  if (reg.id === "fr" && s.lon < 6.5) return "jura";
  const alt = s.alt || 0, nord = reg.id !== "ti" && reg.id !== "vs" && reg.id !== "en";
  if (nord && alt < 1000){
    if (s.lat < 46.62 && s.lon < 7.1) return "gs";
    if (s.lat > 47.35 && s.lon < 7.9 && s.lon > 7.2) return "nw";
    if (reg.id === "jura" && (s.lat > 47.2 || s.lon < 7.0)) return "jura";
    if (reg.id === "os" && s.lon > 9.0 && s.lat > 47.2) return "os";
    /* Alpennordrand grob als Linie von Vevey bis Rheintal */
    if (s.lat > 46.7 + (s.lon - 7.0) * 0.2){
      if (s.lon < 7.65) return "mw";
      if (s.lon < 8.45) return "mm";
      return "mo";
    }
  }
  return reg.id;
}
function alleStationen(){
  const m = Object.values(D.msw || {}).filter(s => s.w != null).map(s => ({ ...s, quelle:"MeteoSchweiz" }));
  return [...m, ...D.wm].map(s => { const reg = naechsteRegion(s.lat, s.lon); return { ...s, reg, grp:gruppe(s, reg) }; });
}
function stationenFilter(){
  const opts = [["alle", "Alle Regionen"], ["berg", "Nur ab 1500 m"], ...GRUPPEN.map(r => [r.id, r.n])];
  $("#stFilter").innerHTML = `<select id="stSel" aria-label="Stationen filtern">${opts.map(([v, t]) => `<option value="${v}"${v === stFilter ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
}
function stationZeile(s){
  return `<div class="st"><span class="sn"><b>${esc(s.name)}</b><small>${rund(s.alt)} m · ${esc(s.quelle)} · ${vor(s.t)}</small></span>
     <span class="sw">${pfeil(s.dir, s.w)}<b class="${windKl(s.w)}">${rund(s.w)}</b><small>${richtung(s.dir)}</small></span>
     <span class="sg"><b class="${windKl(s.g)}">${rund(s.g)}</b>${s.g != null && s.w != null && s.g - s.w >= 15 ? `<small>böig</small>` : ""}</span><span>${s.temp == null ? "–" : (+s.temp).toFixed(1)}</span></div>`;
}
function stationen(){
  let l = alleStationen();
  if (stFilter === "berg") l = l.filter(s => s.alt >= 1500);
  else if (stFilter !== "alle") l = l.filter(s => s.grp === stFilter);
  else l = l.filter(s => s.alt >= 1000 || s.quelle === "MeteoSchweiz");
  if (!l.length){ $("#stationen").innerHTML = `<p class="leer">Keine aktuellen Messwerte.</p>`; return; }
  const kopf = `<div class="st kopf"><span>Station</span><span>Wind km/h</span><span>Spitze</span><span>°C</span></div>`;
  $("#stationen").innerHTML = kopf + GRUPPEN.map(g => {
    const st = l.filter(s => s.grp === g.id).sort((a, b) => (b.alt || 0) - (a.alt || 0));
    if (!st.length) return "";
    const max = st.reduce((m, s) => s.w > (m ? m.w : -1) ? s : m, null);
    return `<div class="st-reg"><b>${esc(g.n)}</b><small>${st.length} ${st.length === 1 ? "Station" : "Stationen"}${max ? ` · stärkster Wind ${rund(max.w)} km/h` : ""}</small></div>` + st.map(stationZeile).join("");
  }).join("");
}

/* ---------- Interaktive Karte (Leaflet, swisstopo) ---------- */
const kart = Object.assign({ radar:true, msw:true, wm:true, start:false, dabs:true, shv:true, hind:false, wrz:false, jagd:false, auen:false },
  (() => { try{ return JSON.parse(lies("flug.ebenen")) || {}; }catch(e){ return {}; } })());
/* Bundesdaten als Kacheln (map.geo.admin.ch) */
const WMTS = { wrz:"ch.bafu.wrz-wildruhezonen_portal", jagd:"ch.bafu.bundesinventare-jagdbanngebiete", auen:"ch.bafu.bundesinventare-auen", hind:"ch.bazl.luftfahrthindernis" };
let KARTE = null, radarIdx = -1, radarTimer = null;
const EB = {};   /* Ebenen */

function kartenStart(){
  if (!window.L || KARTE) return;
  KARTE = L.map("karte", { zoomSnap:0.5, scrollWheelZoom:false, minZoom:7, maxZoom:16, maxBounds:[[45.2, 5.0], [48.4, 11.4]], attributionControl:false })
    .fitBounds([[45.82, 5.96], [47.81, 10.49]]);
  L.tileLayer("https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/{z}/{x}/{y}.jpeg",
    { maxZoom:16, className:"grund", attribution:"© swisstopo" }).addTo(KARTE);
  radErstNachKlick(KARTE);
  EB.radar = L.tileLayer("", { maxNativeZoom:7, maxZoom:16, opacity:0.7, className:"radar", attribution:"Radar © RainViewer" });
  EB.dabs = L.layerGroup(); EB.msw = L.layerGroup(); EB.wm = L.layerGroup(); EB.shv = L.layerGroup(); EB.start = L.layerGroup();
  for (const [k, id] of Object.entries(WMTS))
    EB[k] = L.tileLayer(`https://wmts.geo.admin.ch/1.0.0/${id}/default/current/3857/{z}/{x}/{y}.png`, { maxZoom:16, opacity:0.75, attribution:"© BAFU/BAZL" });
  KARTE.createPane("luftraum").style.zIndex = 390;
  EB.ort = L.layerGroup().addTo(KARTE);
  KARTE.on("click", e => ortWaehlen(e.latlng.lat, e.latlng.lng, "Gewählter Ort"));
  const zoomKlasse = () => { const z = KARTE.getZoom(); $("#karte").classList.toggle("nah", z >= 8.5); $("#karte").classList.toggle("sehrnah", z >= 10); };
  KARTE.on("zoomend", zoomKlasse); zoomKlasse();
  /* Knöpfe: Vollbild und eigener Standort */
  const Knopf = L.Control.extend({ options:{ position:"topleft" }, onAdd(){
    const d = L.DomUtil.create("div", "leaflet-bar kknopf");
    d.innerHTML = `<a href="#" role="button" data-kk="voll" title="Vollbild" aria-label="Vollbild"><svg class="ic" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></a><a href="#" role="button" data-kk="ich" title="Mein Standort" aria-label="Mein Standort"><svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg></a>`;
    L.DomEvent.disableClickPropagation(d);
    d.addEventListener("click", e => { const a = e.target.closest("[data-kk]"); if (!a) return; e.preventDefault();
      if (a.dataset.kk === "voll"){ document.querySelector(".karte-box").classList.toggle("voll"); document.body.classList.toggle("kvoll"); setTimeout(() => KARTE.invalidateSize(), 50); }
      else if (navigator.geolocation) navigator.geolocation.getCurrentPosition(p => { KARTE.setView([p.coords.latitude, p.coords.longitude], 11); ortWaehlen(p.coords.latitude, p.coords.longitude, "Mein Standort", true); }, () => {}, { timeout:10000 });
    });
    return d; } });
  new Knopf().addTo(KARTE);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("kvoll")){ document.querySelector(".karte-box").classList.remove("voll"); document.body.classList.remove("kvoll"); setTimeout(() => KARTE.invalidateSize(), 50); } });
}

/* Windpfeile wie in der Flug-App: Farbe nach Stärke, weisser Punkt bei Windstille.
   Tiefe Stationen erscheinen erst beim Hineinzoomen, damit die Karte ruhig bleibt. */
const PF_FARBE = v => v < 10 ? "#8fe3e0" : v < 20 ? "#5cc94f" : v < 30 ? "#f2d13a" : v < 40 ? "#f08a2c" : "#e03a2a";
function windIcon(s, klein){
  const tief = (s.alt || 0) < 1000;
  const cls = `wa${tief ? " tief" : ""}${klein ? " wm" : ""}`;
  if (s.w == null || s.dir == null || s.w < 3)
    return L.divIcon({ className:cls + " still", iconSize:[12, 12], iconAnchor:[6, 6], html:"" });
  const g = Math.min(30, 18 + s.w * 0.3);
  const boe = s.g != null && !isNaN(s.g) ? `<i style="color:${PF_FARBE(s.g)}">${rund(s.g)}</i>` : "";
  return L.divIcon({ className:cls, iconSize:[g, g], iconAnchor:[g / 2, g / 2],
    html:`<svg viewBox="0 0 24 24" style="transform:rotate(${(s.dir + 180) % 360}deg)"><path d="M12 1.5 20.5 22.5 12 17.2 3.5 22.5z" fill="${PF_FARBE(s.w)}"/></svg><b><span style="color:${PF_FARBE(s.w)}">${rund(s.w)}</span>${boe}</b>` });
}
function stationPopup(s){
  return `<div class="pop"><b>${esc(s.name)}</b><small>${rund(s.alt)} m · ${esc(s.quelle || "MeteoSchweiz")} · ${vor(s.t)}</small>
    <div class="pop-w">${pfeil(s.dir, s.w, 22)}<span><b class="${windKl(s.w)}">${rund(s.w)}</b> km/h aus ${richtung(s.dir)}</span></div>
    <div>Böen <b class="${windKl(s.g)}">${rund(s.g)}</b> km/h${s.temp != null ? ` · ${(+s.temp).toFixed(1)} °C` : ""}${s.qff != null ? ` · ${(+s.qff).toFixed(1)} hPa` : ""}</div>
    <button type="button" class="pop-ort" data-lat="${s.lat}" data-lon="${s.lon}" data-n="${esc(s.name)}">Prognose und Temp hier</button></div>`;
}

function karte(){
  if (!KARTE) return;
  for (const k of ["msw", "wm", "dabs"]) EB[k].clearLayers();
  for (const s of Object.values(D.msw || {})) if (s.w != null)
    L.marker([s.lat, s.lon], { icon:windIcon(s), riseOnHover:true, title:s.name }).bindPopup(stationPopup({ ...s, quelle:"MeteoSchweiz" })).addTo(EB.msw);
  for (const s of D.wm)
    L.marker([s.lat, s.lon], { icon:windIcon(s, true), title:s.name }).bindPopup(stationPopup(s)).addTo(EB.wm);
  const t = dabsTageListe().find(x => x.datum === heuteISO()) || dabsTageListe()[0];
  if (t) for (const g of t.gebiete.filter(g => g.karte && g.km && g.km < 60)){
    const akt = dabsAktiv(g, t.datum);
    const zeiten = g.zeiten.map(([a, b]) => `${zeit(utc(t.datum, a))}–${zeit(utc(t.datum, b))}`).join(", ");
    L.circle([g.lat, g.lon], { radius:g.km * 1000, color:"#c8352c", weight:akt ? 2 : 1.5, dashArray:akt ? null : "5 4", fillOpacity:akt ? 0.22 : 0.07 })
      .bindPopup(`<div class="pop"><b>${esc(g.name)}</b>${akt ? ` <span class="badge">aktiv</span>` : ""}<small>${esc(zeiten)}</small><div>${esc(g.unten.txt)} bis ${esc(g.oben.txt)}</div><p>${esc(g.text)}</p></div>`)
      .addTo(EB.dabs);
  }
  shvZeichnen(); startZeichnen();
  for (const k of ["msw", "wm", "dabs", "radar", "shv", "start", ...Object.keys(WMTS)]){
    const an = kart[k] && (k !== "radar" || (D.radar && D.radar.frames.length));
    if (an && !KARTE.hasLayer(EB[k])) EB[k].addTo(KARTE);
    if (!an && KARTE.hasLayer(EB[k])) KARTE.removeLayer(EB[k]);
  }
  radarIdx = -1; radarZeigen();
}
/* SHV-Lufträume (map.shv-fsvl.ch, beim Veröffentlichen geholt: shv-luftraum.json) */
const AS_FARBE = t => ({ CTR:"#2b6cb0", TMA:"#3d6ea8", CTA:"#3d6ea8", FIZ:"#5a7fb0", RMZ:"#5a7fb0", AWY:"#7a8aa0", R:"#c8352c", Q:"#c8352c", W:"#d27c1e", Airfield:"#6a5acd", Heliport:"#8a6fd0" })[t] || "#4a5568";
const AS_NAME = { CTR:"Kontrollzone", TMA:"Nahkontrollbezirk", CTA:"Kontrollbezirk", FIZ:"Fluginformationszone", RMZ:"Funkpflichtzone", AWY:"Luftstrasse", R:"Sperrgebiet (R)", Q:"Gefahrengebiet (Q)", W:"Warngebiet (W)", Airfield:"Flugplatz", Heliport:"Heliport" };
let shvGez = false;
function shvZeichnen(){
  if (shvGez || !D.shv || !D.shv.features) return;
  shvGez = true;
  L.geoJSON(D.shv, {
    pane:"luftraum",
    filter:f => !["Airfield", "Heliport", "AWY"].includes(f.properties.ASType),
    style:f => { const t = f.properties.ASType, c = AS_FARBE(t), sperr = t === "R" || t === "Q";
      return { color:c, weight:sperr ? 1.3 : 0.8, opacity:sperr || t === "CTR" ? 0.8 : 0.35, fillColor:c, fillOpacity:sperr ? 0.08 : t === "CTR" ? 0.06 : 0, dashArray:t === "W" ? "4 3" : null }; },
    onEachFeature:(f, l) => { const p = f.properties || {};
      l.bindPopup(`<div class="pop"><b>${esc(p.Name)}</b><small>${esc(AS_NAME[p.ASType] || p.ASType || "")}${p.Frequency ? " · " + esc(p.Frequency) : ""}</small><div>${esc(p.unten || "")}${p.oben ? " bis " + esc(p.oben) : ""}</div>${p.DABS ? "<p>Aktivierung im DABS</p>" : ""}${p.info ? `<p>${esc(p.info)}</p>` : ""}</div>`); },
  }).addTo(EB.shv);
}
/* Start- und Landeplätze (OpenStreetMap, beim Veröffentlichen geholt: fluggebiete.json) */
/* Startrichtung gegen gemessenen Wind (Pipo 2026-12-02): grün passt, rot Böen > 20 oder falsche Richtung, grau keine Station */
const RGRAD = { N:0, NNE:22.5, NNO:22.5, NE:45, NO:45, ENE:67.5, ONO:67.5, E:90, O:90, ESE:112.5, OSO:112.5, SE:135, SO:135, SSE:157.5, SSO:157.5, S:180, SSW:202.5, SW:225, WSW:247.5, W:270, WNW:292.5, NW:315, NNW:337.5 };
function startRichtungen(txt, breit){
  if (!txt) return null;
  const bereiche = [];
  for (const teil of String(txt).toUpperCase().split(/[;,/ ]+/).filter(Boolean)){
    const r = teil.split("-").map(x => RGRAD[x] != null ? RGRAD[x] : /^\d+$/.test(x) ? +x : null);
    if (r.some(x => x == null)) continue;
    if (r.length === 1) bereiche.push([r[0] - (breit || 30), r[0] + (breit || 30)]);
    else { let a = r[0], b = r[1]; if (b < a) b += 360; bereiche.push([a - 20, b + 20]); }
  }
  return bereiche.length ? bereiche : null;
}
const imRBereich = (d, [a, b]) => { for (const k of [-360, 0, 360]) if (d + k >= a && d + k <= b) return true; return false; };
function startAmpel(o){
  const ber = startRichtungen(o.richt, o.richtQ === "gelaende" ? 50 : 35);
  const m = messNah(o.lat, o.lon, o.ele || null);
  if (!m) return { kl:"grau", txt:"keine Messstation in der Nähe" };
  const wo = `${esc(m.name)}: ${rund(m.w)}${m.g != null ? "/" + rund(m.g) : ""} km/h aus ${richtung(m.dir)}`;
  if (m.g != null && m.g > 20) return { kl:"rot", txt:`${wo} – Böen über 20 km/h` };
  if (!ber || m.dir == null) return { kl:m.w > 20 ? "rot" : "grau", txt:`${wo}${ber ? "" : " – Startrichtung unbekannt"}` };
  if (m.w < 6) return { kl:"gruen", txt:`${wo} – schwach, Richtung kaum wichtig` };
  return ber.some(b => imRBereich(m.dir, b)) ? { kl:"gruen", txt:`${wo} – passt zur Startrichtung` } : { kl:"rot", txt:`${wo} – passt nicht zur Startrichtung` };
}
let startGez = false; const START_M = [];
function startZeichnen(){
  if (!D.gebiete || !D.gebiete.orte || !D.gebiete.orte.length) return;
  if (!startGez){
    startGez = true;
    for (const o of D.gebiete.orte){
      const mk = L.marker([o.lat, o.lon], { title:o.n })
        .bindPopup(() => { const a = o.typ === "start" ? startAmpel(o) : null; return `<div class="pop"><b>${esc(o.n || (o.typ === "start" ? "Startplatz" : o.typ === "landung" ? "Landeplatz" : "Fluggebiet"))}</b><small>${o.typ === "start" ? "Startplatz" : o.typ === "landung" ? "Landeplatz" : "Fluggebiet"}${o.ele ? " · " + o.ele + " m" : ""}${o.hg ? " · auch Hängegleiter" : ""}</small>${o.richt ? `<div>Startrichtung ${esc(o.richt)}${o.richtQ === "gelaende" ? ` <small>(aus dem Gelände, Hang ${o.neigung}°)</small>` : o.richtQ === "name" ? " <small>(aus dem Namen)</small>" : ""}</div>` : ""}${a ? `<div class="sa sa-${a.kl}">${a.txt}</div>` : ""}
        <button type="button" class="pop-ort" data-lat="${o.lat}" data-lon="${o.lon}" data-n="${esc(o.n || (o.typ === "landung" ? "Landeplatz" : "Startplatz"))}" data-typ="${o.typ}">Prognose und Temp hier</button></div>`; }).addTo(EB.start);
      START_M.push([mk, o]);
    }
  }
  for (const [mk, o] of START_M){
    const cls = o.typ === "start" ? "fs-start fs-" + startAmpel(o).kl : o.typ === "landung" ? "fs-land" : "fs-geb";
    mk.setIcon(L.divIcon({ className:"fs " + cls, iconSize:[16, 16], iconAnchor:[8, 8], html:o.typ === "start" ? "▲" : o.typ === "landung" ? "L" : "" }));
  }
}
/* Ansicht Fluggebiete ohne Windwerte (Pipo 2026-12-02) */
const MODI = { meteo:{ radar:true, msw:true, wm:true, shv:false, dabs:false, start:false }, luftraum:{ radar:false, msw:false, wm:false, shv:true, dabs:true, start:false }, gebiete:{ radar:false, msw:false, wm:false, shv:false, dabs:false, start:true } };
function modus(m){
  Object.assign(kart, MODI[m] || MODI.meteo);
  document.querySelectorAll("#modi [data-modus]").forEach(b => b.setAttribute("aria-pressed", b.dataset.modus === m));
  document.querySelectorAll("#kartenSchalter [data-k]").forEach(c => { c.checked = !!kart[c.dataset.k]; });
  schreib("flug.ebenen", JSON.stringify(kart)); schreib("flug.modus", m); karte();
}
function radarZeigen(){
  const R = D.radar;
  if (!kart.radar || !R || !R.frames.length){ $("#radarZeit").textContent = kart.radar && !R ? "Radar nicht erreichbar" : ""; return; }
  const f = R.frames[radarIdx < 0 ? R.frames.length - 1 : radarIdx];
  EB.radar.setUrl(`${R.host}${f.path}/256/{z}/{x}/{y}/2/1_1.png`);
  $("#radarZeit").textContent = "Radar " + zeit(new Date(f.time * 1000));
}
function radarSpielen(){
  const R = D.radar; if (!R || !R.frames.length) return;
  const stopp = () => { clearInterval(radarTimer); radarTimer = null; radarIdx = -1; radarZeigen(); $("#radarPlay").classList.remove("an"); };
  if (radarTimer) return stopp();
  if (!kart.radar){ kart.radar = true; document.querySelector('[data-k="radar"]').checked = true; karte(); }
  $("#radarPlay").classList.add("an");
  radarIdx = 0; radarZeigen();
  radarTimer = setInterval(() => { radarIdx++; if (radarIdx >= R.frames.length) stopp(); else radarZeigen(); }, 700);
}

/* ---------- Ort: Prognose und Temp (Emagramm) ---------- */
/* Ortswahl = Favoriten (Schul-Fluggebiete), Pipo 2026-12-02 */
const ORTE = SCHULE.map(g => ({ n:g.n, lat:g.lat, lon:g.lon }));
/* Temps: ICON-D2 (2 km, DWD) über Open-Meteo, ab Tag 3 ICON-EU; nur die echten Modellflächen, keine aufgefüllten Werte anderer Modelle */
const TEMP_MODELL = "icon_seamless";
const LEV = [1000, 975, 950, 925, 900, 850, 800, 700, 600, 500, 400];
const ORT = (() => { try{ const o = JSON.parse(lies("flug.ort")); if (o && isFinite(o.lat) && isFinite(o.lon)) return { ...o, daten:null, pdaten:null }; }catch(e){} return { lat:null, lon:null, n:"", daten:null, pdaten:null }; })();

function ortKnoepfe(){
  $("#orte").innerHTML = ORTE.map((o, i) => `<button type="button" data-ort="${i}" aria-pressed="${o.n === ORT.n}">${esc(o.n)}</button>`).join("");
}
/* Start- oder Landeplatz gewählt: immer das Gegenstück dazunehmen (Pipo 2026-12-02).
   Start → nächster Landeplatz tiefer unten (bis 8 km), Landeplatz → nächster Start darüber (bis 8 km). */
function partnerVon(lat, lon, typ){
  const orte = (D.gebiete && D.gebiete.orte) || [];
  const ich = orte.find(o => Math.abs(o.lat - lat) < 1e-4 && Math.abs(o.lon - lon) < 1e-4) || {};
  const ziel = typ === "start" ? "landung" : "start";
  const c = orte.filter(o => o.typ === ziel).map(o => ({ ...o, d:km(lat, lon, o.lat, o.lon) }))
    .filter(o => o.d <= 8 && (ich.ele == null || o.ele == null || (typ === "start" ? o.ele < ich.ele : o.ele > ich.ele)))
    .sort((a, b) => a.d - b.d)[0];
  return c ? { lat:c.lat, lon:c.lon, n:c.n || (ziel === "start" ? "Startplatz" : "Landeplatz"), ele:c.ele, d:c.d, typ:ziel } : null;
}
function ortWaehlen(lat, lon, n, bleiben, typ){
  ORT.lat = +lat.toFixed(4); ORT.lon = +lon.toFixed(4); ORT.n = n; ORT.daten = null; ORT.typ = typ || null;
  ORT.partner = typ === "start" || typ === "landung" ? partnerVon(lat, lon, typ) : null;
  schreib("flug.ort", JSON.stringify({ lat:ORT.lat, lon:ORT.lon, n, typ:ORT.typ, partner:ORT.partner }));
  ortKnoepfe(); ortLaden();
  if (KARTE) KARTE.closePopup();
  if (!bleiben && !document.body.classList.contains("kvoll")) $("#ortBox").scrollIntoView({ behavior:"smooth", block:"start" });
}
async function ortLaden(){
  if (ORT.lat == null) return;
  if (KARTE){
    EB.ort.clearLayers(); L.circleMarker([ORT.lat, ORT.lon], { radius:7, color:"#fff", weight:2, fillColor:"#c8452c", fillOpacity:1 }).addTo(EB.ort);
    if (ORT.partner){ L.polyline([[ORT.lat, ORT.lon], [ORT.partner.lat, ORT.partner.lon]], { color:"#c8452c", weight:2, dashArray:"4 4" }).addTo(EB.ort); L.circleMarker([ORT.partner.lat, ORT.partner.lon], { radius:6, color:"#fff", weight:2, fillColor:"#2f7d4f", fillOpacity:1 }).addTo(EB.ort); }
  }
  ORT.pdaten = null;
  if (ORT.partner) holen(`https://api.open-meteo.com/v1/forecast?latitude=${ORT.partner.lat}&longitude=${ORT.partner.lon}&hourly=${PROG_V}&forecast_days=3&timezone=Europe%2FZurich&wind_speed_unit=kmh`)
    .then(d => { ORT.pdaten = d; if (ORT.daten) ortTage(); }).catch(() => {});
  $("#ort").hidden = false;
  $("#ortName").textContent = ORT.n;
  $("#ortInfo").textContent = "Wird geladen …";
  const v = ["wind_speed_10m","wind_gusts_10m","wind_direction_10m","wind_speed_850hPa","wind_direction_850hPa","wind_speed_700hPa","wind_direction_700hPa",
    "temperature_850hPa","temperature_700hPa","temperature_2m","dew_point_2m","cape","freezing_level_height","pressure_msl","precipitation","cloud_cover","sunshine_duration"];
  for (const l of LEV) v.push(`temperature_${l}hPa`, `dew_point_${l}hPa`, `wind_speed_${l}hPa`, `wind_direction_${l}hPa`, `geopotential_height_${l}hPa`);
  try{
    ORT.daten = await holen(`https://api.open-meteo.com/v1/forecast?latitude=${ORT.lat}&longitude=${ORT.lon}&hourly=${v.join(",")}&models=${TEMP_MODELL}&forecast_days=3&timezone=Europe%2FZurich&wind_speed_unit=kmh`);
  }catch(e){ $("#ortInfo").textContent = "Prognose für diesen Ort gerade nicht erreichbar. Tippe nochmals auf den Ort."; $("#ortWahl").hidden = true; return; }
  const h = ORT.daten.hourly, jetzt = jetztStd();
  const idx = h.time.map((t, i) => ({ t, i })).filter(x => x.t.slice(0, 13) >= jetzt && +x.t.slice(11, 13) >= 6 && +x.t.slice(11, 13) <= 21);
  ORT.idx = idx;
  const mittag = idx.findIndex(x => x.t.slice(11, 13) === "13");
  if (!ORT.gesetzt || ORT.pos == null || ORT.pos >= idx.length) ORT.pos = mittag >= 0 && idx[0].t.slice(0, 10) === idx[mittag].t.slice(0, 10) ? mittag : 0;
  ORT.gesetzt = true;
  ortTage(); tempZeichnen();
}
/* Nächste Messstation zu einem Punkt (bis 10 km), für Start bevorzugt ähnliche Höhe */
function messNah(lat, lon, ele){
  const st = [...Object.values(D.msw || {}), ...(D.wm || [])].filter(s => s.w != null && s.lat != null)
    .map(s => ({ ...s, d:km(lat, lon, s.lat, s.lon) })).filter(s => s.d <= 10 && (ele == null || Math.abs((s.alt || 0) - ele) < 500));
  return st.sort((a, b) => a.d - b.d)[0] || null;
}
function landeWert(alle, datum){
  const h = alle.filter(x => x.tag === datum && x.std >= 10 && x.std <= 18);
  if (!h.length) return null;
  const w = max(h.map(x => x.w10)), g = max(h.map(x => x.g10)), regen = summe(h.map(x => x.regen));
  const gr = []; let st = 0;
  const p = (b, s_, t) => { if (b){ st = Math.max(st, s_); gr.push(t); } };
  p(g > 40, 2, "starke Böen am Landeplatz"); p(g > 28 && g <= 40, 1, "Böen am Landeplatz");
  p(w > 25, 2, "starker Wind am Landeplatz"); p(w > 15 && w <= 25, 1, "Wind am Landeplatz");
  p(regen > 3, 2, "Regen"); p(regen > 0.5 && regen <= 3, 1, "Schauer");
  return { w, g, regen, stufe:st, gruende:gr, d10:(h.find(x => x.std === 14) || h[0]).d10 };
}
function ortTage(){
  const alle = stundenAus(ORT.daten);
  const T = [...new Set(alle.map(x => x.tag))].slice(0, 3);
  const P = ORT.partner, istStart = ORT.typ === "start";
  const start = P && !istStart ? { n:P.n, lat:P.lat, lon:P.lon, ele:P.ele } : { n:ORT.n, lat:ORT.lat, lon:ORT.lon, ele:null };
  const land = P ? (istStart ? { n:P.n, lat:P.lat, lon:P.lon, ele:P.ele } : { n:ORT.n, lat:ORT.lat, lon:ORT.lon, ele:null }) : null;
  /* Thermik und Höhenwind vom Start, Bodenwind vom Landeplatz */
  const startS = P && !istStart ? stundenAus(ORT.pdaten) : alle;
  const landS = P ? (istStart ? stundenAus(ORT.pdaten) : alle) : null;
  const mS = messNah(start.lat, start.lon, start.ele), mL = land ? messNah(land.lat, land.lon, land.ele) : null;
  const mTxt = (m, was) => m ? ` · gemessen ${was} ${esc(m.name)}: ${rund(m.w)}/${rund(m.g)} km/h` : "";
  $("#ortInfo").innerHTML = `${rund(ORT.daten.elevation)} m ü. M. (Modellgelände) · ${ORT.lat.toFixed(3)}, ${ORT.lon.toFixed(3)}`
    + (P ? `<br><b>${istStart ? "Start" : "Landeplatz"}:</b> ${esc(ORT.n)} · <b>${istStart ? "Landeplatz" : "Start"}:</b> ${esc(P.n)}${P.ele ? ` (${P.ele} m)` : ""}, ${P.d.toFixed(1)} km entfernt – beide werden berücksichtigt` : (ORT.typ ? `<br>Kein passender ${ORT.typ === "start" ? "Landeplatz" : "Startplatz"} in 8 km gefunden.` : ""))
    + mTxt(mS, "am Start") + mTxt(mL, "am Landeplatz");
  $("#ortTage").innerHTML = T.map((d, i) => {
    const w = tagesWertAus(startS.length ? startS : alle, d); if (!w) return "";
    const l = landS && landS.length ? landeWert(landS, d) : null;
    let stufe = Math.max(w.stufe, l ? l.stufe : 0);
    const gr = [...w.gruende, ...(l ? l.gruende : [])].filter((v, k, a) => a.indexOf(v) === k);
    if (i === 0){ const ms = Math.max(mS ? windSt(mS.w, mS.g) : 0, mL ? Math.max(mL.g >= 35 ? 2 : mL.g >= 28 ? 1 : 0, mL.w >= 25 ? 2 : mL.w >= 15 ? 1 : 0) : 0); if (ms > stufe){ stufe = ms; gr.unshift("Messung jetzt"); } }
    return `<div class="ot s${stufe}"><span class="amp"></span><span><b>${tagName(d, i)}</b><small>${AMPEL[stufe]}${gr.length ? ": " + esc(gr.slice(0, 3).join(", ")) : ""}</small></span>
      <span class="ow">${P ? "Start: " : ""}Böen <b class="${windKl(w.boe)}">${rund(w.boe)}</b> · 1500 m ${pfeil(w.d85, w.w85, 13)}<b class="${windKl(w.w85)}">${rund(w.w85)}</b> · 3000 m ${pfeil(w.d70, w.w70, 13)}<b class="${windKl(w.w70)}">${rund(w.w70)}</b> · Thermik ${w.thermik} · Basis ${w.basis > 0 ? "~" + w.basis + " m" : "–"}</span>
      ${l ? `<span class="ow">Landeplatz: Wind ${pfeil(l.d10, l.w, 13)}<b class="${windKl(l.w)}">${rund(l.w)}</b> · Böen <b class="${windKl(l.g)}">${rund(l.g)}</b>${l.regen > 0.2 ? ` · Regen ${l.regen.toFixed(1)} mm` : ""}</span>` : (P ? `<span class="ow">Landeplatz: wird geladen …</span>` : "")}</div>`;
  }).join("");
}

/* Emagramm: Höhe senkrecht, Temperatur waagrecht. Rot = Luft, blau = Taupunkt, orange gestrichelt = Thermikblase vom Boden */
function tempZeichnen(){
  const d = ORT.daten; if (!d || !ORT.idx || !ORT.idx.length) return;
  zeitWahl($("#ortWahl"), ORT.idx, ORT.pos, n => { ORT.pos = n; tempZeichnen(); });
  const sel = ORT.idx[Math.min(ORT.pos, ORT.idx.length - 1)], i = sel.i, h = d.hourly;
  $("#ortZeit").textContent = new Date(sel.t + ":00").toLocaleDateString("de-CH", { weekday:"short", day:"numeric", month:"numeric" }) + ", " + sel.t.slice(11, 16) + " Uhr";
  const z0 = d.elevation || 0;
  const lv = LEV.map(l => ({ p:l, z:h[`geopotential_height_${l}hPa`][i], T:h[`temperature_${l}hPa`][i], Td:h[`dew_point_${l}hPa`][i], w:h[`wind_speed_${l}hPa`][i], dir:h[`wind_direction_${l}hPa`][i] }))
    .filter(x => x.z != null && x.T != null && x.z > z0 - 50);
  const boden = { z:z0, T:h.temperature_2m[i], Td:h.dew_point_2m[i], w:h.wind_speed_10m[i], dir:h.wind_direction_10m[i] };
  const prof = [boden, ...lv.filter(x => x.z > z0 + 30)].sort((a, b) => a.z - b.z);
  const r = emagramm(prof, boden, z0);
  $("#temp").innerHTML = r.svg; $("#tempText").innerHTML = r.text;
}

/* Emagramm zeichnen (Prognose und gemessene Temps). prof: [{ z, T, Td, w, dir }] aufsteigend */
const dichte = spanne => { let letzt = -1e9; return x => { if (x.z - letzt < spanne / 14) return false; letzt = x.z; return true; }; };
function emagramm(prof, boden, z0){
  const ZMAX = 6000, ZMIN = Math.max(0, Math.floor((z0 - 300) / 500) * 500);
  const envT = z => { for (let k = 1; k < prof.length; k++) if (z <= prof[k].z){ const a = prof[k - 1], b = prof[k]; return a.T + (b.T - a.T) * (z - a.z) / (b.z - a.z); } return prof[prof.length - 1].T; };
  /* Thermikblase: trockenadiabatisch bis Kondensation, darüber feuchtadiabatisch (~6 °C/km) */
  const zKond = z0 + 125 * Math.max(0, boden.T - boden.Td);
  const blase = z => z <= zKond ? boden.T - 9.8 * (z - z0) / 1000 : boden.T - 9.8 * (zKond - z0) / 1000 - 6 * (z - zKond) / 1000;
  let top = null;
  for (let z = z0 + 50; z <= ZMAX; z += 25) if (blase(z) < envT(z)){ top = z; break; }
  const wolke = top != null && top > zKond;
  const W = 432, H = 440, pl = 52, pr = 70, pt = 12, pb = 28;
  const Ts = prof.filter(x => x.z <= ZMAX).map(x => x.T).filter(v => v != null);
  const tlo = Math.floor((Math.min(...Ts) - 12) / 5) * 5, thi = Math.ceil((Math.max(...Ts, boden.T) + 4) / 5) * 5;
  const X = t => pl + (W - pl - pr) * (t - tlo) / (thi - tlo), Y = z => pt + (H - pt - pb) * (ZMAX - z) / (ZMAX - ZMIN);
  let g = "";
  for (let z = Math.ceil(ZMIN / 1000) * 1000; z <= ZMAX; z += 1000) g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(z)}" y2="${Y(z)}" class="gl"/><text x="${pl - 5}" y="${Y(z) + 4}" text-anchor="end">${z} m</text>`;
  for (let t = tlo; t <= thi; t += 5) g += `<line y1="${pt}" y2="${H - pb}" x1="${X(t)}" x2="${X(t)}" class="${t === 0 ? "null" : "gl"}"/><text x="${X(t)}" y="${H - 10}" text-anchor="middle">${t}°</text>`;
  const pfad = (k) => prof.filter(x => x[k] != null && x.z <= ZMAX + 500).map((x, n) => `${n ? "L" : "M"}${X(Math.max(tlo, x[k])).toFixed(1)},${Y(Math.min(x.z, ZMAX + 500)).toFixed(1)}`).join("");
  /* Thermikblase gut sichtbar (Pipo 2026-12-02): dicke Linie, warme Fläche (Blase wärmer als Luft = Auftrieb),
     dünn weitergeführt über die Obergrenze, Kreis an der Obergrenze */
  const zEnde = top || ZMAX;
  let bl = ""; for (let z = z0; z <= zEnde; z += 25) bl += `${bl ? "L" : "M"}${X(Math.max(tlo, blase(z))).toFixed(1)},${Y(z).toFixed(1)}`;
  let fl = bl; for (let z = zEnde; z >= z0; z -= 25) fl += `L${X(Math.max(tlo, envT(z))).toFixed(1)},${Y(z).toFixed(1)}`;
  let bl2 = ""; for (let z = zEnde; z <= Math.min(ZMAX, zEnde + 1200); z += 50) bl2 += `${bl2 ? "L" : "M"}${X(Math.max(tlo, blase(z))).toFixed(1)},${Y(z).toFixed(1)}`;
  const blasePunkt = `<circle cx="${X(Math.max(tlo, blase(zEnde))).toFixed(1)}" cy="${Y(zEnde).toFixed(1)}" r="5" class="blp"/>`;
  const gelaende = `<rect x="${pl}" width="${W - pl - pr}" y="${Y(z0)}" height="${Math.max(0, H - pb - Y(z0))}" class="erde"/>`;
  const basisL = wolke ? `<line x1="${pl}" x2="${W - pr}" y1="${Y(zKond)}" y2="${Y(zKond)}" class="basis"/><text x="${W - pr - 4}" y="${Y(zKond) - 4}" text-anchor="end" class="bt">Basis ${Math.round(zKond / 50) * 50} m</text>` : "";
  const topL = top ? `<line x1="${pl}" x2="${W - pr}" y1="${Y(top)}" y2="${Y(top)}" class="top"/><text x="${pl + 4}" y="${Y(top) - 4}" class="tt">Thermik bis ~${Math.round(top / 50) * 50} m</text>` : "";
  const winde = prof.filter(x => x.z <= ZMAX && x.w != null).filter((x, n, A) => !n || x.z - A[n - 1].z >= 0 ).filter(dichte(ZMAX - ZMIN)).map(x => `<g transform="translate(${W - pr + 16},${Y(x.z)})">${pfeilSvg(x.dir, x.w)}</g><text x="${W - pr + 30}" y="${Y(x.z) + 4}" class="${windKl(x.w)} wz">${rund(x.w)}</text>`).join("");
  const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Prognose-Temp">${gelaende}${g}${basisL}${topL}
    <path d="${fl}Z" class="bla"/><path d="${pfad("Td")}" class="ltd"/><path d="${pfad("T")}" class="lt"/><path d="${bl2}" class="lbl2"/><path d="${bl}" class="lbl"/>${blasePunkt}${winde}
    <text x="${W - pr + 8}" y="${pt + 8}" class="wk">km/h</text></svg>`;
  const wTop = top ? Math.round(top / 50) * 50 : null;
  const text = top == null ? "Keine Thermik bis 6000 m berechnet (sehr labil oder Daten unvollständig)."
    : wTop - z0 < 300 ? "Stabil: Die Thermikblase wird fast sofort kälter als die Luft und steigt kaum (kleine orange Fläche)." : wolke ? `Thermik bis etwa <b>${wTop} m</b>, Wolkenbasis um <b>${Math.round(zKond / 50) * 50} m</b>.` : `Blauthermik bis etwa <b>${wTop} m</b> (keine Quellwolken).`;
  return { svg, text };
}
const pfeilSvg = (d, v) => d == null ? "" : `<g class="${windKl(v)}" transform="rotate(${(d + 180) % 360})"><path class="pa" d="M0,-8 L6,7 L0,3.4 L-6,7 Z" fill="currentColor"/></g>`;

/* ---------- Previtemps: Nord-Süd-Paare im gleichen Emagramm (wie MeteoSchweiz-App) ---------- */
const PAARE = [
  { n:"Zürich – Lugano", a:{ n:"Zürich", lat:47.38, lon:8.57 }, b:{ n:"Lugano", lat:46.00, lon:8.96 } },
  { n:"Altdorf – Locarno", a:{ n:"Altdorf", lat:46.88, lon:8.64 }, b:{ n:"Locarno", lat:46.17, lon:8.79 } },
  { n:"St. Gallen – Lugano", a:{ n:"St. Gallen", lat:47.42, lon:9.37 }, b:{ n:"Lugano", lat:46.00, lon:8.95 } },
  { n:"Luzern – Locarno", a:{ n:"Luzern", lat:47.05, lon:8.31 }, b:{ n:"Locarno", lat:46.17, lon:8.79 } },
  { n:"Chur – Chiavenna", a:{ n:"Chur", lat:46.85, lon:9.53 }, b:{ n:"Chiavenna", lat:46.32, lon:9.40 } },
  { n:"Interlaken – Domodossola", a:{ n:"Interlaken", lat:46.69, lon:7.85 }, b:{ n:"Domodossola", lat:46.12, lon:8.29 } },
  { n:"Genf – Aosta", a:{ n:"Genf", lat:46.20, lon:6.14 }, b:{ n:"Aosta", lat:45.74, lon:7.32 } },
  { n:"Bern – Sion", a:{ n:"Bern", lat:46.95, lon:7.44 }, b:{ n:"Sion", lat:46.23, lon:7.36 } },
];
const PV = { paar:+(lies("flug.paar2") ?? (lies("flug.paar") != null ? +lies("flug.paar") + 1 : 0)) || 0, daten:null, idx:null };
async function previLaden(){
  const P = PAARE[PV.paar] || PAARE[0];
  $("#paare").innerHTML = PAARE.map((x, i) => `<button type="button" data-paar="${i}" aria-pressed="${i === PV.paar}">${esc(x.n)}</button>`).join("");
  const v = ["temperature_2m", "dew_point_2m", "wind_speed_10m", "wind_direction_10m"];
  for (const l of LEV) v.push(`temperature_${l}hPa`, `dew_point_${l}hPa`, `wind_speed_${l}hPa`, `wind_direction_${l}hPa`, `geopotential_height_${l}hPa`);
  try{
    const d = await holen(`https://api.open-meteo.com/v1/forecast?latitude=${P.a.lat},${P.b.lat}&longitude=${P.a.lon},${P.b.lon}&hourly=${v.join(",")}&models=${TEMP_MODELL}&forecast_days=3&timezone=Europe%2FZurich&wind_speed_unit=kmh`);
    PV.daten = d;
  }catch(e){ PV.daten = null; $("#previWahl").hidden = true; $("#previZeit").textContent = "";
    $("#previ").innerHTML = `<p class="leer">Prognose gerade nicht erreichbar. <button type="button" class="knopf-klein" id="previNochmal">Nochmals versuchen</button></p>`; return; }
  const h = PV.daten[0].hourly, jetzt = jetztStd();
  PV.idx = h.time.map((t, i) => ({ t, i })).filter(x => x.t.slice(0, 13) >= jetzt);
  const m13 = PV.idx.findIndex(x => x.t.slice(11, 13) === "13");
  PV.pos = m13 >= 0 && PV.idx[0].t.slice(0, 10) === PV.idx[m13].t.slice(0, 10) ? m13 : 0;
  previZeichnen();
}
function profilAus(d, i){
  const h = d.hourly, z0 = d.elevation || 0;
  const boden = { z:z0, T:h.temperature_2m[i], Td:h.dew_point_2m[i], w:h.wind_speed_10m[i], dir:h.wind_direction_10m[i] };
  const lv = LEV.map(l => ({ z:h[`geopotential_height_${l}hPa`][i], T:h[`temperature_${l}hPa`][i], Td:h[`dew_point_${l}hPa`][i], w:h[`wind_speed_${l}hPa`][i], dir:h[`wind_direction_${l}hPa`][i] }))
    .filter(x => x.z != null && x.T != null && x.z > z0 + 30);
  return { z0, prof:[boden, ...lv].sort((a, b) => a.z - b.z) };
}
function previZeichnen(){
  if (!PV.daten || !PV.idx || !PV.idx.length) return;
  const P = PAARE[PV.paar] || PAARE[0];
  zeitWahl($("#previWahl"), PV.idx, PV.pos, n => { PV.pos = n; previZeichnen(); });
  const sel = PV.idx[Math.min(PV.pos, PV.idx.length - 1)];
  $("#previZeit").textContent = new Date(sel.t + ":00").toLocaleDateString("de-CH", { weekday:"short", day:"numeric", month:"numeric" }) + ", " + sel.t.slice(11, 16) + " Uhr";
  const A = profilAus(PV.daten[0], sel.i), B = profilAus(PV.daten[1], sel.i);
  const ZMAX = 9000, W = 452, H = 520, pl = 52, pr = 96, pt = 12, pb = 28;
  const alle = [...A.prof, ...B.prof].filter(x => x.z <= ZMAX).map(x => x.T);
  const tlo = Math.floor((Math.min(...alle) - 8) / 5) * 5, thi = Math.ceil((Math.max(...alle) + 4) / 5) * 5;
  const X = t => pl + (W - pl - pr) * (Math.max(tlo, t) - tlo) / (thi - tlo), Y = z => pt + (H - pt - pb) * (ZMAX - z) / ZMAX;
  let g = "";
  for (let z = 0; z <= ZMAX; z += 1000) g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(z)}" y2="${Y(z)}" class="gl"/><text x="${pl - 5}" y="${Y(z) + 4}" text-anchor="end">${z} m</text>`;
  for (let t = tlo; t <= thi; t += 5) g += `<line y1="${pt}" y2="${H - pb}" x1="${X(t)}" x2="${X(t)}" class="${t === 0 ? "null" : "gl"}"/><text x="${X(t)}" y="${H - 10}" text-anchor="middle">${t}°</text>`;
  const pfad = (pr_, k) => pr_.filter(x => x[k] != null && x.z <= ZMAX + 500).map((x, n) => `${n ? "L" : "M"}${X(x[k]).toFixed(1)},${Y(x.z).toFixed(1)}`).join("");
  const wind = (pr_, x0, cls) => pr_.filter(x => x.z <= ZMAX && x.w != null).filter(dichte(ZMAX / 1.2)).map(x => `<g transform="translate(${x0},${Y(x.z)})" class="${cls}">${x.w < 3 ? `<circle r="4" class="still"/>` : pfeilSvg(x.dir, x.w)}</g><text x="${x0 + 9}" y="${Y(x.z) + 4}" class="wz ${cls}">${rund(x.w)}</text>`).join("");
  $("#previ").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Previtemps ${esc(P.n)}">${g}
    <path d="${pfad(A.prof, "Td")}" class="pa-td"/><path d="${pfad(B.prof, "Td")}" class="pb-td"/>
    <path d="${pfad(A.prof, "T")}" class="pa-t"/><path d="${pfad(B.prof, "T")}" class="pb-t"/>
    ${wind(A.prof, W - pr + 14, "ca")}${wind(B.prof, W - pr + 54, "cb")}
    <text x="${W - pr + 8}" y="${pt + 8}" class="wk">km/h</text></svg>`;
  $("#previLeg").innerHTML = `<span><i class="pa"></i>${esc(P.a.n)} (${rund(A.z0)} m)</span><span><i class="pb"></i>${esc(P.b.n)} (${rund(B.z0)} m)</span><span>durchgezogen Temperatur, gestrichelt Taupunkt</span>`;
}

/* ---------- Gemessene Temps ---------- */
let sondeId = lies("flug.sonde") || "06610";
/* Alle drei Stationen immer wählbar (Pipo 2026-12-02), auch wenn eine gerade keine Daten hat */
const SONDEN = [{ id:"06610", n:"Payerne" }, { id:"10739", n:"Stuttgart" }, { id:"10868", n:"München" }];
function sonden(){
  const L = (D.sonden && D.sonden.sonden) || [];
  $("#sondenWahl").innerHTML = SONDEN.map(x => `<button type="button" data-sonde="${x.id}" aria-pressed="${x.id === sondeId}"${L.find(y => y.id === x.id) ? "" : ` class="ohne" title="Gerade keine Daten"`}>${x.n}</button>`).join("");
  const so = L.find(x => x.id === sondeId);
  if (!so){
    const n = (SONDEN.find(x => x.id === sondeId) || SONDEN[0]).n;
    $("#sonde").innerHTML = `<div class="temp-kopf"><b>${esc(n)}</b></div><p class="leer">Für ${esc(n)} liefert die Uni Wyoming gerade keine Messung (Server überlastet). Die Daten werden automatisch nachgeladen, sobald sie wieder antwortet.${L.length ? " Wähle solange eine andere Station." : ""}</p>`;
    return;
  }
  const st = so.stufen, boden = st[0];
  const r = emagramm(st, boden, boden.z);
  const wann = new Date(so.zeit);
  const alt = Date.now() - wann > 18 * 3600e3;
  $("#sonde").innerHTML = `<div class="temp-kopf"><b>${esc(so.n)}</b><span>Aufstieg ${wann.toLocaleDateString("de-CH", { weekday:"short", day:"numeric", month:"numeric", timeZone:"Europe/Zurich" })}, ${zeit(wann)} Uhr${alt ? " (ältere Messung)" : ""}</span></div>
    <div class="temp">${r.svg}</div><p class="temp-text">${r.text}</p>
    <p class="legende-d"><span><i class="lt"></i>Temperatur</span><span><i class="ltd"></i>Taupunkt</span><span><i class="lbl"></i>Thermikblase vom Boden (orange Fläche = Blase wärmer als Luft, steigt)</span><span>Pfeile: gemessener Wind</span></p>`;
}

/* ---------- Start ---------- */
function start(){
  $("#inhalt").hidden = false;
  $("#neu").addEventListener("click", laden);
  $("#radarPlay").addEventListener("click", radarSpielen);
  $("#tage").addEventListener("click", e => { const b = e.target.closest("[data-tag]"); if (!b) return; tag = +b.dataset.tag; tagKnoepfe(); regionen(); });
  $("#dabsTage").addEventListener("click", e => { const b = e.target.closest("[data-dt]"); if (!b) return; dabsTag = +b.dataset.dt; dabsZeigen(); });
  $("#dabs").addEventListener("change", e => {
    if (e.target.id !== "dabsVon" && e.target.id !== "dabsBis") return;
    DABS_B.von = +$("#dabsVon").value; DABS_B.bis = +$("#dabsBis").value;
    if (DABS_B.bis && DABS_B.bis <= DABS_B.von) DABS_B.bis = DABS_STUFEN.find(h => h > DABS_B.von) || 0;
    schreib("flug.band", JSON.stringify(DABS_B)); dabsZeigen(); lage(); flugPrognose();
  });
  /* Antippen eines Eintrags zeigt das Gebiet auf der Karte */
  $("#dabs").addEventListener("click", e => { if (e.target.closest("details, summary, a")) return; const d = e.target.closest("[data-dg]"); if (!d || !DKARTE) return; const c = DKREISE[d.dataset.dg]; if (!c) return;
    $("#dabsKarte").scrollIntoView({ behavior:"smooth", block:"center" }); DKARTE.fitBounds(c.getBounds(), { maxZoom:11, padding:[30, 30] }); c.openPopup(); });
  $("#lage").addEventListener("click", e => { const b = e.target.closest(".kachel"); if (b) kachelKlick([...$("#lage").children].indexOf(b)); });
  $("#kDetail").addEventListener("click", e => { if (e.target.closest(".kd-zu")){ $("#kDetail").hidden = true; return; } const b = e.target.closest(".kd-geb"); if (b) ortWaehlen(+b.dataset.lat, +b.dataset.lon, b.dataset.n); });
  $("#stFilter").addEventListener("change", e => { if (e.target.id === "stSel"){ stFilter = e.target.value; stationen(); } });
  document.querySelectorAll("#kartenSchalter [data-k]").forEach(c => { c.checked = !!kart[c.dataset.k]; });
  $("#kartenSchalter").addEventListener("change", e => {
    const c = e.target.closest("[data-k]"); if (!c) return;
    kart[c.dataset.k] = c.checked; schreib("flug.ebenen", JSON.stringify(kart)); karte();
  });
  $("#modi").addEventListener("click", e => { const b = e.target.closest("[data-modus]"); if (b) modus(b.dataset.modus); });
  $("#reiter").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) reiter(b.dataset.tab); });
  $("#matrix").addEventListener("click", e => {
    const z = e.target.closest("[data-mr]"); if (!z) return;
    tag = +z.dataset.mt; tagKnoepfe(); regionen(z.dataset.mr); reiter("prognose");
    const d = document.querySelector(`details[data-reg="${z.dataset.mr}"]`); if (d) d.scrollIntoView({ block:"center" });
  });
  $("#orte").addEventListener("click", e => { const b = e.target.closest("[data-ort]"); if (!b) return; const o = ORTE[+b.dataset.ort]; ortWaehlen(o.lat, o.lon, o.n); });
  $("#paare").addEventListener("click", e => { const b = e.target.closest("[data-paar]"); if (!b) return; PV.paar = +b.dataset.paar; schreib("flug.paar2", PV.paar); previLaden(); });
  $("#previ").addEventListener("click", e => { if (e.target.closest("#previNochmal")){ $("#previ").innerHTML = `<p class="leer">Wird geladen …</p>`; previLaden(); } });
  $("#sondenWahl").addEventListener("click", e => { const b = e.target.closest("[data-sonde]"); if (!b) return; sondeId = b.dataset.sonde; schreib("flug.sonde", sondeId); sonden(); });
  document.addEventListener("click", e => { const b = e.target.closest(".pop-ort"); if (b) ortWaehlen(+b.dataset.lat, +b.dataset.lon, b.dataset.n, false, b.dataset.typ); });
  standortKopf();
  $("#volte").addEventListener("click", e => { const b = e.target.closest("[data-vvar]"), r = e.target.closest("[data-vnochmal]"); if (!b && !r) return;
    const g = SCHULE.find(x => Math.abs(STO.lat - x.lat) < 0.002 && Math.abs(STO.lon - x.lon) < 0.002); if (!g) return;
    if (b) VO_VAR[g.id] = +b.dataset.vvar; volteZeichnen(true); });
  $("#stoFav").addEventListener("click", e => { const b = e.target.closest("[data-fav]"); if (!b) return; const g = SCHULE.find(x => x.id === b.dataset.fav); if (g) standortSetzen({ n:g.n, lat:g.lat, lon:g.lon, ele:g.ele }); });
  $("#stoForm").addEventListener("submit", e => { e.preventDefault(); standortSuchen($("#stoFeld").value); });
  $("#stoIch").addEventListener("click", () => { if (!navigator.geolocation) return; $("#stoTreffer").innerHTML = `<p class="leer">Standort wird bestimmt …</p>`;
    navigator.geolocation.getCurrentPosition(p => standortSetzen({ n:"Mein Standort", lat:p.coords.latitude, lon:p.coords.longitude }), () => { $("#stoTreffer").innerHTML = `<p class="leer">Standort nicht freigegeben.</p>`; }, { timeout:10000 }); });
  $("#stoStd").addEventListener("click", () => standortSetzen(STO_STANDARD));
  kartenStart();
  modus(lies("flug.modus") && MODI[lies("flug.modus")] ? lies("flug.modus") : "meteo");
  ortKnoepfe();
  reiter(lies("flug.reiter") || "lage");
  laden();
  const faellig = () => Date.now() >= naechsteViertel();
  setInterval(() => { if (faellig()) laden(); else stand(); }, 20000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && faellig()) laden(); });
}
tuer();

/* Laptop (Pipo 2026-12-02: «nicht in der Mitte»): Das Aufziehen mit zwei Fingern auf dem Trackpad vergrössert nur einen
   Ausschnitt der Seite, der dann seitlich verschoben steht. Darum hier kein Hineinzoomen per Trackpad (die Karten zoomen weiter
   selbst), Herauszoomen bleibt immer möglich. Ist die Seite schon vergrössert, zeigt ein Hinweis, wie es zurückgeht.
   ⌘ + und ⌘ − (ganze Seite grösser, bleibt mittig) funktionieren weiter. */
(() => {
  if (!matchMedia("(pointer:fine)").matches) return;
  addEventListener("wheel", e => { if (e.ctrlKey && e.deltaY < 0 && (!window.visualViewport || visualViewport.scale >= 0.999)) e.preventDefault(); }, { passive:false });
  const vv = window.visualViewport; if (!vv) return;
  let tipp = null;
  const pruefen = () => {
    const gross = vv.scale > 1.02;
    if (gross && !tipp){ tipp = document.createElement("div"); tipp.className = "zoom-tipp"; tipp.textContent = "Die Seite ist vergrössert und steht darum schief. Zum Zurücksetzen zwei Finger auf dem Trackpad zusammenziehen."; document.body.appendChild(tipp); }
    if (!tipp) return;
    tipp.hidden = !gross;
    /* im sichtbaren Ausschnitt oben in der Mitte, in normaler Grösse */
    if (gross) tipp.style.transform = `translate(${vv.pageLeft + vv.width / 2}px,${vv.pageTop + 12}px) translateX(-50%) scale(${1 / vv.scale})`;
  };
  vv.addEventListener("resize", pruefen); vv.addEventListener("scroll", pruefen); pruefen();
})();
