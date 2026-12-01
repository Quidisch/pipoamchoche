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

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const rund = v => v == null || isNaN(v) ? "–" : Math.round(v);
const lies = k => { try{ return localStorage.getItem(k); }catch(e){ return null; } };
const schreib = (k, v) => { try{ localStorage.setItem(k, v); }catch(e){} };

/* ---------- Passwort ---------- */
async function sha(t){
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
async function tuer(){
  if (lies(OK_KEY) === PW_HASH) return start();
  $("#sperre").hidden = false;
  $("#sperrePw").focus();
  $("#sperreForm").addEventListener("submit", async e => {
    e.preventDefault();
    const h = await sha(PW_SALZ + $("#sperrePw").value.trim().toLowerCase());
    if (h === PW_HASH){ schreib(OK_KEY, h); $("#sperre").hidden = true; start(); }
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
const windKl = v => v == null || isNaN(v) ? "w0" : v < 15 ? "w1" : v < 25 ? "w2" : v < 35 ? "w3" : "w4";
/* Pfeil zeigt, wohin der Wind weht (Richtung + 180°) */
const pfeil = (d, v, gr = 18) => d == null || isNaN(d) ? `<span class="pf leer" style="width:${gr}px;height:${gr}px"></span>` :
  `<svg class="pf ${windKl(v)}" width="${gr}" height="${gr}" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${(d + 180) % 360}deg)"><path d="M12 3l6 9h-4v9h-4v-9H6z"/></svg>`;
const zeit = d => d.toLocaleTimeString("de-CH", { hour:"2-digit", minute:"2-digit", timeZone:"Europe/Zurich" });
const vor = ms => { const m = Math.round((Date.now() - ms) / 60000); return m < 1 ? "gerade eben" : m < 60 ? `vor ${m} Min` : `vor ${Math.round(m / 60)} Std`; };

/* LV95 (MeteoSchweiz) → WGS84, Näherungsformel von swisstopo */
function lv95(e, n){
  const y = (e - 2600000) / 1e6, x = (n - 1200000) / 1e6;
  const lon = 2.6779094 + 4.728982*y + 0.791484*y*x + 0.1306*y*x*x - 0.0436*y*y*y;
  const lat = 16.9023892 + 3.238272*x - 0.270978*y*y - 0.002528*x*x - 0.0447*y*y*x - 0.0140*x*x*x;
  return { lat: lat * 100 / 36, lon: lon * 100 / 36 };
}
const naechsteRegion = (lat, lon) => REG.reduce((b, r) => { const d = (r.lat - lat) ** 2 + ((r.lon - lon) * 0.68) ** 2; return d < b.d ? { r, d } : b; }, { r:null, d:1e9 }).r;
const inCH = (lat, lon) => lat > 45.8 && lat < 47.85 && lon > 5.9 && lon < 10.55;

async function holen(url){
  const r = await fetch(url, { cache:"no-store" });
  if (!r.ok) throw new Error(r.status + " " + url);
  return r.json();
}

/* ---------- Daten ---------- */
const D = { prog:null, msw:null, wm:[], radar:null, dabs:null, zeit:0, fehler:[] };
let tag = 0, stFilter = "alle", dabsTag = -1;

async function prognose(){
  const pkt = [...REG, ...DRUCK];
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
  const teile = { wind:"windgeschwindigkeit-kmh-10min", boe:"wind-boeenspitze-kmh-10min", temp:"lufttemperatur-10min", qff:"luftdruck-qff-10min" };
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
      if (isNaN(val)) continue;
      if (k === "wind"){ s.w = val; s.dir = p.wind_direction; s.t = Date.parse(p.reference_ts); }
      if (k === "boe") s.g = val;
      if (k === "temp") s.temp = val;
      if (k === "qff") s.qff = val;
    }
  }
  return st;
}

async function windsMobi(){
  const j = await holen("https://winds.mobi/api/2.3/stations/?limit=500&near-lat=46.8&near-lon=8.25&near-distance=190000&is-peak=true");
  return (j || []).filter(s => s.last && s.loc && s["pv-name"] !== "meteoswiss.ch").map(s => {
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
  const [p, m, w, r, a] = await Promise.allSettled([prognose(), meteoschweiz(), windsMobi(), radar(), dabs()]);
  if (a.status === "fulfilled") D.dabs = a.value; else D.fehler.push("DABS");
  if (p.status === "fulfilled") D.prog = p.value; else D.fehler.push("Prognose");
  if (m.status === "fulfilled") D.msw = m.value; else D.fehler.push("MeteoSchweiz");
  if (w.status === "fulfilled") D.wm = w.value; else D.fehler.push("weitere Stationen");
  if (r.status === "fulfilled") D.radar = r.value; else D.fehler.push("Radar");
  D.zeit = Date.now();
  $("#neu").classList.remove("dreht");
  alles();
}

/* ---------- Auswertung Prognose ---------- */
function stunden(id){
  const p = D.prog && D.prog[id]; if (!p || !p.hourly) return [];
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

function tagesWert(id, datum){
  const h = stunden(id).filter(x => x.tag === datum && x.std >= 10 && x.std <= 17);
  if (!h.length) return null;
  const fo = foehnIdx().filter(x => x.tag === datum && x.std >= 8 && x.std <= 18).map(x => x.v);
  const bi = biseIdx().filter(x => x.tag === datum && x.std >= 8 && x.std <= 18).map(x => x.v);
  const mitte = h.find(x => x.std === 13) || h[Math.floor(h.length / 2)];
  const r = {
    boe:max(h.map(x => x.g10)), w10:max(h.map(x => x.w10)), w85:max(h.map(x => x.w85)), w70:max(h.map(x => x.w70)),
    d85:mitte.d85, d70:mitte.d70, basis:max(h.map(x => x.basis)), lapse:max(h.map(x => x.lapse)), cape:max(h.map(x => x.cape)),
    regen:summe(h.map(x => x.regen)), sonne:summe(h.map(x => x.sonne)) / 3600, frost:mitte.frost,
    foehn:max(fo), bise:max(bi), stunden:stunden(id).filter(x => x.tag === datum && x.std >= 8 && x.std <= 19),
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
  return r;
}
const AMPEL = ["fliegbar", "aufpassen", "eher nicht"];

/* ---------- Darstellung ---------- */
function alles(){
  stand(); lage(); dabsZeigen(); tagKnoepfe(); regionen(); druckKurve(); stationenFilter(); stationen(); karte();
}

/* Immer zur vollen Stunde, Viertel nach, halb und Viertel vor neu laden (Pipo 2026-12-02) */
const naechsteViertel = (ab = D.zeit || Date.now()) => Math.floor(ab / ALLE) * ALLE + ALLE;
function stand(){
  $("#stand").innerHTML = `Stand der Daten ${zeit(new Date(D.zeit))} · neu um ${zeit(new Date(naechsteViertel()))}`
    + (D.fehler.length ? ` · <span class="fehl">nicht erreichbar: ${esc(D.fehler.join(", "))}</span>` : "");
}

function lage(){
  const m = D.msw || {};
  const q = id => m[id] && m[id].qff;
  const fo = q("LUG") != null && q("SMA") != null ? q("LUG") - q("SMA") : (foehnIdx().find(x => x.t.slice(0, 13) === jetztStd()) || {}).v;
  const bi = q("KLO") != null && q("GVE") != null ? q("KLO") - q("GVE") : (biseIdx().find(x => x.t.slice(0, 13) === jetztStd()) || {}).v;
  const foTxt = fo == null ? "–" : fo > 8 ? "starker Südföhn" : fo > 4 ? "Südföhn wahrscheinlich" : fo > 2 ? "leichte Föhntendenz" : fo < -8 ? "starker Nordföhn" : fo < -4 ? "Nordföhn möglich" : "kein Föhn";
  const biTxt = bi == null ? "–" : bi > 5 ? "starke Bise" : bi > 3 ? "mässige Bise" : bi > 1.5 ? "schwache Bise" : bi < -3 ? "Westwindlage" : "keine Bise";
  const foSt = fo == null ? 0 : Math.abs(fo) > 6 ? 2 : Math.abs(fo) > 4 ? 1 : 0;
  const biSt = bi == null ? 0 : bi > 5 ? 2 : bi > 3 ? 1 : 0;
  const berg = Object.values(m).filter(s => s.alt >= 2000 && s.w != null);
  const hoch = berg.sort((a, b) => b.w - a.w)[0];
  const jetzt = REG.map(r => stunden(r.id).find(x => x.t.slice(0, 13) === jetztStd())).filter(Boolean);
  const w70 = jetzt.length ? Math.round(summe(jetzt.map(x => x.w70)) / jetzt.length) : null;
  const d70 = jetzt.length ? jetzt[Math.floor(jetzt.length / 2)].d70 : null;
  const frost = jetzt.length ? Math.round(summe(jetzt.map(x => x.frost)) / jetzt.length / 50) * 50 : null;
  const heute = tage()[0];
  const best = heute ? REG.map(r => ({ r, w:tagesWert(r.id, heute) })).filter(x => x.w).sort((a, b) => a.w.stufe - b.w.stufe || b.w.lapse - a.w.lapse)[0] : null;
  const k = (titel, wert, txt, st = 0, extra = "") => `<div class="kachel s${st}"><span class="kt">${titel}</span><b>${wert}</b><span class="kx">${txt}</span>${extra}</div>`;
  $("#lage").innerHTML =
    k("Föhn", fo == null ? "–" : (fo > 0 ? "+" : "") + fo.toFixed(1) + " hPa", esc(foTxt) + "<small>Lugano − Zürich</small>", foSt) +
    k("Bise", bi == null ? "–" : (bi > 0 ? "+" : "") + bi.toFixed(1) + " hPa", esc(biTxt) + "<small>Kloten − Genf</small>", biSt) +
    k("Wind auf 3000 m", w70 == null ? "–" : `${pfeil(d70, w70, 22)} ${w70} km/h`, "aus " + richtung(d70) + "<small>Mittel aller Regionen</small>", w70 > 45 ? 2 : w70 > 30 ? 1 : 0) +
    k("Stärkster Bergwind", hoch ? `${pfeil(hoch.dir, hoch.w, 22)} ${rund(hoch.w)} km/h` : "–", hoch ? esc(hoch.name) + ` (${rund(hoch.alt)} m)<small>Böen ${rund(hoch.g)} km/h</small>` : "", hoch && hoch.g > 50 ? 2 : hoch && hoch.g > 35 ? 1 : 0) +
    k("Nullgradgrenze", frost == null ? "–" : frost + " m", "jetzt, Mittel Schweiz") +
    k("Beste Region heute", best ? esc(best.r.n) : "–", best ? AMPEL[best.w.stufe] + ", Thermik " + best.w.thermik : "", best ? best.w.stufe : 0);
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
  const geb = [...t.gebiete].sort((a, b) => (a.zeiten[0] || [""])[0].localeCompare((b.zeiten[0] || [""])[0]));
  const liste = geb.length ? geb.map(g => {
    const akt = dabsAktiv(g, t.datum);
    const zeiten = g.zeiten.map(([a, b]) => `${zeit(utc(t.datum, a))}–${zeit(utc(t.datum, b))}`).join(", ");
    return `<div class="dg${akt ? " akt" : ""}${g.karte ? "" : " gross"}">
      <div class="dg-k"><b>${esc(g.name)}</b>${akt ? `<span class="badge">aktiv</span>` : ""}<span class="dz">${esc(zeiten)}</span></div>
      <div class="dg-h">${esc(g.unten.txt)} bis ${esc(g.oben.txt)}${g.km ? ` · Radius ${esc(g.km)} km` : ""}</div>
      <p>${esc(g.text)}</p></div>`;
  }).join("") : `<p class="leer">Keine Einträge.</p>`;
  $("#dabs").innerHTML = `<div class="dabs-liste">${liste}</div>
    <a class="dabs-bild" href="${bild}?v=${esc(t.version)}" target="_blank" rel="noopener"><img src="${bild}?v=${esc(t.version)}" alt="DABS-Karte ${esc(dabsName(t.datum))}" loading="lazy"></a>
    <p class="hinweis">Zeiten in Schweizer Zeit. DABS-Version ${esc(t.version)} von Skyguide. Massgebend ist immer das <a href="https://www.skybriefing.com/o/dabs?${dabsTag === 0 ? "today" : "tomorrow"}" target="_blank" rel="noopener">Original-PDF</a>.</p>`;
}

function tagName(d, i){
  if (i === 0) return "Heute"; if (i === 1) return "Morgen";
  return new Date(d + "T12:00").toLocaleDateString("de-CH", { weekday:"short", day:"numeric", month:"numeric" });
}
function tagKnoepfe(){
  const t = tage();
  $("#tage").innerHTML = t.map((d, i) => `<button type="button" role="tab" data-tag="${i}" aria-pressed="${i === tag}">${tagName(d, i)}</button>`).join("");
}

function regionen(){
  const d = tage()[tag];
  if (!d){ $("#regionen").innerHTML = `<p class="leer">Prognose nicht verfügbar.</p>`; return; }
  $("#regionen").innerHTML = REG.map(r => {
    const w = tagesWert(r.id, d); if (!w) return "";
    const zeile = w.stunden.map(x => `<div class="h"><span class="hz">${x.std}</span>${pfeil(x.d85, x.w85, 16)}<span class="${windKl(x.w85)}">${rund(x.w85)}</span><span class="hb ${windKl(x.g10)}">${rund(x.g10)}</span><span class="hr">${x.regen >= 0.2 ? x.regen.toFixed(1) : ""}</span></div>`).join("");
    return `<details class="region s${w.stufe}">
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
          <div><dt>CAPE</dt><dd>${rund(w.cape)} J/kg</dd></div>
        </dl>
        <div class="std" aria-label="Stündlich: Wind auf 1500 m, Böen am Boden, Regen"><div class="h kopf"><span class="hz">Uhr</span><span></span><span>1500 m</span><span class="hb">Böen</span><span class="hr">mm</span></div>${zeile}</div>
        <p class="rhin">Werte von 10 bis 17 Uhr, km/h. Thermik aus Temperaturabnahme zwischen 1500 und 3000 m und Sonnenschein.</p>
      </div>
    </details>`;
  }).join("");
}

function druckKurve(){
  const fo = foehnIdx(), bi = biseIdx();
  if (!fo.length){ $("#druckKurve").innerHTML = `<p class="leer">Nicht verfügbar.</p>`; return; }
  const jetzt = jetztStd();
  let s = fo.findIndex(x => x.t.slice(0, 13) >= jetzt); if (s < 0) s = 0;
  const n = Math.min(72, fo.length - s);
  const F = fo.slice(s, s + n), B = bi.slice(s, s + n);
  const W = 720, H = 200, pl = 34, pr = 10, pt = 10, pb = 26;
  const lo = Math.min(-8, ...F.map(x => x.v ?? 0), ...B.map(x => x.v ?? 0)), hi = Math.max(8, ...F.map(x => x.v ?? 0), ...B.map(x => x.v ?? 0));
  const X = i => pl + (W - pl - pr) * i / Math.max(1, n - 1), Y = v => pt + (H - pt - pb) * (hi - v) / (hi - lo);
  const linie = A => A.map((x, i) => x.v == null ? "" : `${i && A[i - 1].v != null ? "L" : "M"}${X(i).toFixed(1)},${Y(x.v).toFixed(1)}`).join("");
  let g = "";
  for (let v = Math.ceil(lo / 4) * 4; v <= hi; v += 4) g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" class="${v === 0 ? "null" : "gl"}"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end">${v > 0 ? "+" : ""}${v}</text>`;
  const band = `<rect x="${pl}" width="${W - pl - pr}" y="${Y(hi)}" height="${Y(4) - Y(hi)}" class="band"/><rect x="${pl}" width="${W - pl - pr}" y="${Y(-4)}" height="${Y(lo) - Y(-4)}" class="band"/>`;
  F.forEach((x, i) => { if (x.std === 0 && i) g += `<line x1="${X(i)}" x2="${X(i)}" y1="${pt}" y2="${H - pb}" class="tg"/>`; if (x.std === 12) g += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle">${tagName(x.tag, tage().indexOf(x.tag))}</text>`; });
  $("#druckKurve").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Föhn- und Bisenindex der nächsten 72 Stunden">${band}${g}<path d="${linie(F)}" class="lf"/><path d="${linie(B)}" class="lb"/></svg>
    <p class="legende-d"><span><i class="lf"></i>Föhn (Lugano − Zürich)</span><span><i class="lb"></i>Bise (Kloten − Genf)</span><span><i class="band"></i>ab ±4 hPa kritisch</span></p>`;
}

function alleStationen(){
  const m = Object.values(D.msw || {}).filter(s => s.w != null).map(s => ({ ...s, quelle:"MeteoSchweiz" }));
  return [...m, ...D.wm].map(s => ({ ...s, reg:naechsteRegion(s.lat, s.lon) }));
}
function stationenFilter(){
  const opts = [["alle", "Alle"], ["berg", "Ab 1500 m"], ...REG.map(r => [r.id, r.n])];
  $("#stFilter").innerHTML = `<select id="stSel" aria-label="Stationen filtern">${opts.map(([v, t]) => `<option value="${v}"${v === stFilter ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
}
function stationen(){
  let l = alleStationen();
  if (stFilter === "berg") l = l.filter(s => s.alt >= 1500);
  else if (stFilter !== "alle") l = l.filter(s => s.reg && s.reg.id === stFilter);
  else l = l.filter(s => s.alt >= 1000 || s.quelle === "MeteoSchweiz");
  l.sort((a, b) => (b.alt || 0) - (a.alt || 0));
  if (!l.length){ $("#stationen").innerHTML = `<p class="leer">Keine aktuellen Messwerte.</p>`; return; }
  $("#stationen").innerHTML = `<div class="st kopf"><span>Station</span><span>Wind</span><span>Böen</span><span>°C</span></div>` + l.slice(0, 120).map(s =>
    `<div class="st"><span class="sn"><b>${esc(s.name)}</b><small>${rund(s.alt)} m · ${esc(s.quelle)} · ${vor(s.t)}</small></span>
     <span class="sw">${pfeil(s.dir, s.w)}<b class="${windKl(s.w)}">${rund(s.w)}</b><small>${richtung(s.dir)}</small></span>
     <span class="${windKl(s.g)}">${rund(s.g)}</span><span>${s.temp == null ? "–" : (+s.temp).toFixed(1)}</span></div>`).join("");
}

/* ---------- Karte (Web-Mercator, Kacheln Zoom 8) ---------- */
const Z = 8, BOX = { w:5.85, e:10.6, s:45.75, n:47.88 };
const px = lon => (lon + 180) / 360 * 256 * 2 ** Z;
const py = lat => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 256 * 2 ** Z; };
const X0 = px(BOX.w), X1 = px(BOX.e), Y0 = py(BOX.n), Y1 = py(BOX.s), KW = X1 - X0, KH = Y1 - Y0;
const pct = (v, a, l) => ((v - a) / l * 100).toFixed(3) + "%";
const kart = { radar:true, msw:true, wm:false, dabs:true };
let radarIdx = -1, radarTimer = null;

function kacheln(z, url, cls){
  const f = 2 ** (Z - z), s = 256 * f;
  let h = "";
  for (let x = Math.floor(X0 / s); x <= Math.floor(X1 / s); x++)
    for (let y = Math.floor(Y0 / s); y <= Math.floor(Y1 / s); y++)
      h += `<img class="${cls}" alt="" loading="lazy" src="${url(z, x, y)}" style="left:${pct(x * s, X0, KW)};top:${pct(y * s, Y0, KH)};width:${(s / KW * 100).toFixed(3)}%;height:${(s / KH * 100).toFixed(3)}%">`;
  return h;
}
function karte(){
  const box = $("#karte");
  box.style.aspectRatio = `${KW.toFixed(0)} / ${KH.toFixed(0)}`;
  let h = `<div class="ebene grund">${kacheln(Z, (z, x, y) => `https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/${z}/${x}/${y}.jpeg`, "kg")}</div>`;
  h += `<div class="ebene" id="radarEbene"></div><div class="ebene punkte">`;
  const punkt = (s, cls) => inCH(s.lat, s.lon) ? `<span class="mp ${cls}" style="left:${pct(px(s.lon), X0, KW)};top:${pct(py(s.lat), Y0, KH)}" title="${esc(s.name)} ${rund(s.alt)} m: ${rund(s.w)} km/h, Böen ${rund(s.g)}">${pfeil(s.dir, s.w, cls === "wm" ? 14 : 18)}${cls === "msw" && s.alt >= 1500 ? `<em>${rund(s.w)}</em>` : ""}</span>` : "";
  if (kart.wm) h += D.wm.map(s => punkt(s, "wm")).join("");
  if (kart.dabs){
    const t = dabsTageListe().find(x => x.datum === heuteISO()) || dabsTageListe()[0];
    if (t) h += t.gebiete.filter(g => g.karte && g.km && g.km < 60).map(g => {
      const r = px(g.lon + g.km / (111.32 * Math.cos(g.lat * Math.PI / 180))) - px(g.lon);
      const akt = dabsAktiv(g, t.datum);
      return `<span class="dk${akt ? " akt" : ""}" title="${esc(g.name)}: ${esc(g.unten.txt)} bis ${esc(g.oben.txt)}" style="left:${pct(px(g.lon), X0, KW)};top:${pct(py(g.lat), Y0, KH)};width:${(2 * r / KW * 100).toFixed(3)}%"><em>${esc(g.name)}</em></span>`;
    }).join("");
  }
  if (kart.msw) h += Object.values(D.msw || {}).filter(s => s.w != null).map(s => punkt(s, "msw")).join("");
  h += `</div>`;
  $("#karteIn").innerHTML = h;
  radarIdx = -1; radarZeigen();
}
function radarZeigen(){
  const e = $("#radarEbene"); if (!e) return;
  const R = D.radar;
  if (!kart.radar || !R || !R.frames.length){ e.innerHTML = ""; $("#radarZeit").textContent = kart.radar && !R ? "Radar nicht erreichbar" : ""; return; }
  const i = radarIdx < 0 ? R.frames.length - 1 : radarIdx;
  const f = R.frames[i];
  e.innerHTML = kacheln(7, (z, x, y) => `${R.host}${f.path}/256/${z}/${x}/${y}/2/1_1.png`, "kr");
  $("#radarZeit").textContent = "Radar " + zeit(new Date(f.time * 1000));
}
function radarSpielen(){
  const R = D.radar; if (!R || !R.frames.length) return;
  if (radarTimer){ clearInterval(radarTimer); radarTimer = null; radarIdx = -1; radarZeigen(); $("#radarPlay").classList.remove("an"); return; }
  $("#radarPlay").classList.add("an");
  radarIdx = 0; radarZeigen();
  radarTimer = setInterval(() => {
    radarIdx++;
    if (radarIdx >= R.frames.length){ clearInterval(radarTimer); radarTimer = null; radarIdx = -1; $("#radarPlay").classList.remove("an"); }
    radarZeigen();
  }, 600);
}

/* ---------- Start ---------- */
function start(){
  $("#inhalt").hidden = false;
  $("#neu").addEventListener("click", laden);
  $("#radarPlay").addEventListener("click", radarSpielen);
  $("#tage").addEventListener("click", e => { const b = e.target.closest("[data-tag]"); if (!b) return; tag = +b.dataset.tag; tagKnoepfe(); regionen(); });
  $("#dabsTage").addEventListener("click", e => { const b = e.target.closest("[data-dt]"); if (!b) return; dabsTag = +b.dataset.dt; dabsZeigen(); });
  $("#stFilter").addEventListener("change", e => { if (e.target.id === "stSel"){ stFilter = e.target.value; stationen(); } });
  $("#kartenSchalter").addEventListener("click", e => {
    const b = e.target.closest("[data-k]"); if (!b) return;
    kart[b.dataset.k] = !kart[b.dataset.k]; b.setAttribute("aria-pressed", kart[b.dataset.k]); karte();
  });
  laden();
  const faellig = () => Date.now() >= naechsteViertel();
  setInterval(() => { if (faellig()) laden(); else stand(); }, 20000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && faellig()) laden(); });
}
tuer();
