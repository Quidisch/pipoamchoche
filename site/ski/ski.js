/* Privater Ski- und Skitouren-Bereich «Pipo am skifahren» (Pipo 2026-12-02), Aufbau wie /fliegen/.
   Quellen (alle gratis):
   - Open-Meteo: Prognose (Neuschnee, Schneehöhe, Nullgradgrenze, Wind, Sonne, Temperaturen), im Browser
   - SLF und Lawinenwarndienste der EAWS: Lawinenbulletin (beim Veröffentlichen geholt: lawinen.json, tools/ski-lawinen.js)
   - Schweiz Tourismus, Wintersportbericht (Meldungen der Bergbahnen über infosnow): offene Anlagen und Pisten (stündlich: pisten.json, tools/ski-pisten.js)
   - SLF-Messstationen (IMIS): Schneehöhe, Wind, Temperatur (beim Veröffentlichen: schnee.json, tools/ski-schnee.js)
   - swisstopo/SAC: Winterkarte, Skitouren, Schneeschuhrouten, Wanderwege, Hangneigung, Luftbild; BAFU: Wildruhezonen
   - © OpenStreetMap-Mitwirkende über OpenSnowMap: Pisten und Lifte; Esri: Luftbild ausserhalb der Schweiz
   - Mapzen/AWS Terrain Tiles: Höhe, Neigung und Exposition beim Antippen der Karte
   Das Passwort ist nur eine Türe (statische Website); im Code steht nur die SHA-256-Prüfsumme. */

import { angemeldetFrei } from "../konto/frei.js?v=1";
import { SKIGEBIETE, FAVORITEN, STAND } from "./skigebiete.js?v=2";

const PW_HASH = "d1c23d37d4b887d4365136c66f9f050be94d7d0bc59637745cf3f308e989d8e3";
const PW_SALZ = "pipoamchoche-ski:";
const OK_KEY = "ski.ok";
const ALLE = 15 * 60 * 1000;

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const rund = v => v == null || isNaN(v) ? "–" : Math.round(v) || 0;
const grad = v => v == null || isNaN(v) ? "–" : String(Math.round(v) || 0);
const lies = k => { try{ return localStorage.getItem(k); }catch(e){ return null; } };
const schreib = (k, v) => { try{ localStorage.setItem(k, v); }catch(e){} };
const liesSitz = k => { try{ return sessionStorage.getItem(k); }catch(e){ return null; } };
const schreibSitz = (k, v) => { try{ sessionStorage.setItem(k, v); }catch(e){} };
const km = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; };
const summe = a => a.reduce((s, v) => s + (v || 0), 0);
const max = a => a.reduce((m, v) => v != null && v > m ? v : m, -Infinity);
const min = a => a.reduce((m, v) => v != null && v < m ? v : m, Infinity);
const zeit = d => d.toLocaleTimeString("de-CH", { hour:"2-digit", minute:"2-digit", timeZone:"Europe/Zurich" });
const heuteISO = (plus = 0) => new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Zurich" }).format(new Date(Date.now() + plus * 864e5));
const jetztStd = () => new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Zurich", year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", hour12:false }).format(new Date()).replace(" ", "T").slice(0, 13);
const datumKurz = d => new Date(d + "T12:00").toLocaleDateString("de-CH", { day:"numeric", month:"numeric" });
const tagName = (d, i) => i === 0 ? "Heute" : i === 1 ? "Morgen" : new Date(d + "T12:00").toLocaleDateString("de-CH", { weekday:"short", day:"numeric", month:"numeric" });
const RICHT = ["N","NNO","NO","ONO","O","OSO","SO","SSO","S","SSW","SW","WSW","W","WNW","NW","NNW"];
const richtung = d => d == null || isNaN(d) ? "–" : RICHT[Math.round(((d % 360) + 360) % 360 / 22.5) % 16];
const windKl = v => v == null || isNaN(v) ? "w0" : v < 10 ? "ws" : v < 20 ? "w1" : v < 40 ? "w2" : v < 60 ? "w3" : v < 80 ? "w4" : "w5";
const pfeil = (d, v, gr = 18) => d == null || isNaN(d) ? "" :
  `<svg class="pf ${windKl(v)}" width="${gr}" height="${gr}" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${(d + 180) % 360}deg)"><path d="M12 2.5 19.5 21 12 16.2 4.5 21z"/></svg>`;
const vor = ms => { if (!isFinite(ms)) return ""; const m = Math.round((Date.now() - ms) / 60000); return m < 1 ? "gerade eben" : m < 60 ? `vor ${m} Min` : `vor ${Math.round(m / 60)} Std`; };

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

/* ---------- Passwort (eigenes Passwort für den Ski-Bereich, nur für die laufende Sitzung) ---------- */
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

/* ---------- Lawinengefahr ---------- */
const STUFEN = ["", "gering", "mässig", "erheblich", "gross", "sehr gross"];
const ST_FARBE = ["#cfcac2", "#ccff66", "#ffff00", "#ff9900", "#ff0000", "#a50000"];
const SUB = { plus:"+", minus:"−", neutral:"=" };
const ASP = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const ASP_DE = { N:"N", NE:"NO", E:"O", SE:"SO", S:"S", SW:"SW", W:"W", NW:"NW" };
const stufeVon = b => b ? Math.max(0, ...b.dr.map(d => d.st)) : 0;
const subVon = b => { if (!b) return ""; const m = stufeVon(b), d = b.dr.find(x => x.st === m && x.sub); return d ? SUB[d.sub] || "" : ""; };
const stufeTxt = b => { const s = stufeVon(b); return s ? `${s}${subVon(b)} ${STUFEN[s]}` : "–"; };
const ampelLawine = s => s >= 4 ? 2 : s === 3 ? 1 : 0;
const hoehe = h => h == null ? null : /treeline/i.test(h) ? "Waldgrenze" : `${h} m`;
const hoeheTxt = p => p.u && p.o ? `${hoehe(p.u)} bis ${hoehe(p.o)}` : p.u ? `über ${hoehe(p.u)}` : p.o ? `unter ${hoehe(p.o)}` : "alle Höhenlagen";
/* Expositionsrose: kritische Hänge gefüllt */
function rose(asp, gr = 46){
  const c = gr / 2, r = c - 2;
  const seg = ASP.map((a, i) => {
    const w1 = (i * 45 - 22.5 - 90) * Math.PI / 180, w2 = (i * 45 + 22.5 - 90) * Math.PI / 180;
    return `<path d="M${c},${c} L${(c + r * Math.cos(w1)).toFixed(1)},${(c + r * Math.sin(w1)).toFixed(1)} A${r},${r} 0 0 1 ${(c + r * Math.cos(w2)).toFixed(1)},${(c + r * Math.sin(w2)).toFixed(1)} Z" class="${asp.includes(a) ? "an" : ""}"/>`;
  }).join("");
  return `<svg class="rose" width="${gr}" height="${gr}" viewBox="0 0 ${gr} ${gr}" aria-label="Expositionen ${esc(asp.map(a => ASP_DE[a]).join(", "))}">${seg}<text x="${c}" y="8" text-anchor="middle">N</text></svg>`;
}
/* Punkt im Polygon (Strahl-Methode) */
function inRing(x, y, ring){
  let drin = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++){
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) drin = !drin;
  }
  return drin;
}
/* nur Regionen, für die es ein Bulletin gibt */
function mitBulletin(){
  if (!D.lawinen) return [];
  if (D.lawinen._mb) return D.lawinen._mb;
  const ids = new Set(D.lawinen.bulletins.flatMap(b => b.reg.map(r => r[0])));
  return D.lawinen._mb = Object.entries(D.lawinen.regionen || {}).filter(([id]) => ids.has(id));
}
function regionBei(lat, lon){
  for (const [id, polys] of mitBulletin())
    for (const p of polys) if (inRing(lon, lat, p[0]) && !p.slice(1).some(h => inRing(lon, lat, h))) return id;
  return null;
}
const bulletinFuer = id => id && D.lawinen ? D.lawinen.bulletins.find(b => b.reg.some(r => r[0] === id)) : null;
const regionName = id => { const b = bulletinFuer(id); const r = b && b.reg.find(x => x[0] === id); return r ? r[1] : id || ""; };
/* nächste Region, wenn der Ort knapp ausserhalb liegt (z. B. Mittelland) */
function regionNahe(lat, lon){
  const id = regionBei(lat, lon); if (id) return { id, nah:false };
  let best = null, bd = 1e9;
  for (const [rid, polys] of mitBulletin())
    for (const p of polys) for (const [x, y] of p[0]){ const d = km(lat, lon, y, x); if (d < bd){ bd = d; best = rid; } }
  return best && bd < 40 ? { id:best, nah:true, d:bd } : null;
}

/* ---------- Daten ---------- */
const D = { sto:null, gebiete:null, lawinen:null, schnee:null, zeit:0, fehler:[] };
const STO_STANDARD = { n:"St. Gallen", lat:47.4245, lon:9.3767 };
const STO = (() => { try{ const o = JSON.parse(lies("ski.standort")); if (o && isFinite(o.lat) && isFinite(o.lon) && o.n) return o; }catch(e){} return { ...STO_STANDARD }; })();
const OM = "https://api.open-meteo.com/v1/forecast";
const STO_V = ["temperature_2m","snowfall","snow_depth","precipitation","freezing_level_height","wind_speed_10m","wind_gusts_10m","wind_direction_10m",
  "wind_speed_700hPa","wind_direction_700hPa","temperature_850hPa","temperature_700hPa","cloud_cover","sunshine_duration","weather_code","visibility"].join(",");
async function standortProg(){
  try{ D.sto = await holen(`${OM}?latitude=${STO.lat}&longitude=${STO.lon}&hourly=${STO_V}&past_days=2&forecast_days=5&timezone=Europe%2FZurich&wind_speed_unit=kmh`); }
  catch(e){ D.sto = null; D.fehler.push("Prognose Standort"); }
}
/* Skigebiete: Tageswerte auf 2/3 der Höhe (Temperatur wird von Open-Meteo auf diese Höhe umgerechnet) */
const GEB_D = ["sunshine_duration","snowfall_sum","precipitation_sum","wind_speed_10m_max","wind_gusts_10m_max","temperature_2m_max","temperature_2m_min","weather_code"].join(",");
async function gebieteProg(){
  const L = SKIGEBIETE;
  const url = `${OM}?latitude=${L.map(g => g.lat).join(",")}&longitude=${L.map(g => g.lon).join(",")}&elevation=${L.map(g => Math.round(g.u + (g.o - g.u) * 0.66)).join(",")}`
    + `&daily=${GEB_D}&hourly=snow_depth,wind_speed_700hPa,cloud_cover&past_days=2&forecast_days=5&timezone=Europe%2FZurich&wind_speed_unit=kmh`;
  const d = await holen(url);
  const arr = Array.isArray(d) ? d : [d];
  const out = {}; L.forEach((g, i) => { out[g.id] = arr[i]; });
  return out;
}
async function laden(){
  $("#neu").classList.add("dreht");
  D.fehler = [];
  const [g, l, s, , pi] = await Promise.allSettled([gebieteProg(), holen("lawinen.json?t=" + Date.now()), holen("schnee.json?t=" + Date.now()), standortProg(), holen("pisten.json?t=" + Date.now())]);
  if (g.status === "fulfilled") D.gebiete = g.value; else D.fehler.push("Prognose Skigebiete");
  if (l.status === "fulfilled") D.lawinen = l.value; else if (!D.lawinen) D.fehler.push("Lawinenbulletin");
  if (s.status === "fulfilled") D.schnee = s.value; else if (!D.schnee) D.fehler.push("SLF-Stationen");
  if (pi.status === "fulfilled") D.pisten = pi.value; else if (!D.pisten) D.fehler.push("Pistenbericht");
  D.zeit = Date.now();
  $("#neu").classList.remove("dreht");
  alles();
}
function alles(){ stand(); standortKopf(); lage(); morgen(); wochen(); lawinen(); gebiete(); matrix(); stationen(); karte(); if (ORT.lat != null) ortZeigen(); }
const naechsteViertel = (ab = D.zeit || Date.now()) => Math.floor(ab / ALLE) * ALLE + ALLE;
function stand(){
  $("#stand").innerHTML = `<span>Aktualisiert <b>${zeit(new Date(D.zeit))}</b></span><span>Nächstes Mal <b>${zeit(new Date(naechsteViertel()))}</b></span>`
    + (D.fehler.length ? ` · <span class="fehl">nicht erreichbar: ${esc(D.fehler.join(", "))}</span>` : "");
}

/* ---------- Auswertung Prognose ---------- */
function stundenAus(p){
  if (!p || !p.hourly) return [];
  const h = p.hourly;
  return h.time.map((t, i) => ({ t, tag:t.slice(0, 10), std:+t.slice(11, 13),
    temp:h.temperature_2m[i], schnee:h.snowfall[i], hs:h.snow_depth[i], regen:h.precipitation[i], nullg:h.freezing_level_height[i],
    w10:h.wind_speed_10m[i], g10:h.wind_gusts_10m[i], d10:h.wind_direction_10m[i], w70:h.wind_speed_700hPa[i], d70:h.wind_direction_700hPa[i],
    t85:h.temperature_850hPa[i], t70:h.temperature_700hPa[i], wolken:h.cloud_cover[i], sonne:h.sunshine_duration[i], code:h.weather_code[i], sicht:h.visibility[i] }));
}
/* Temperatur auf 2000 m aus 850 hPa (~1500 m) und 700 hPa (~3000 m) */
const t2000 = x => x && x.t85 != null && x.t70 != null ? x.t85 + (x.t70 - x.t85) / 3 : null;
/* gefühlte Temperatur (Windchill, Umrechnung nach Environment Canada) */
const chill = (t, v) => t == null || v == null || t > 10 || v < 5 ? t : 13.12 + 0.6215 * t - 11.37 * v ** 0.16 + 0.3965 * t * v ** 0.16;
function tagWerte(S, datum){
  const h = S.filter(x => x.tag === datum), tags = h.filter(x => x.std >= 9 && x.std <= 16);
  if (!h.length) return null;
  const mitte = h.find(x => x.std === 12) || h[Math.floor(h.length / 2)];
  return { schnee:summe(h.map(x => x.schnee)), regen:summe(h.map(x => x.regen)), sonne:summe(tags.map(x => x.sonne)) / 3600,
    nullg:mitte.nullg, nullMax:max(h.map(x => x.nullg)), w70:max(tags.map(x => x.w70)), d70:mitte.d70, boe:max(tags.map(x => x.g10)),
    t2000:t2000(mitte), tmin:min(h.map(x => x.temp)), tmax:max(h.map(x => x.temp)), wolken:summe(tags.map(x => x.wolken)) / (tags.length || 1),
    hs:mitte.hs, nebel:tags.filter(x => x.sicht != null && x.sicht < 1000).length };
}
const sonneTxt = h => h >= 6 ? "sonnig" : h >= 3.5 ? "teils sonnig" : h >= 1 ? "wenig Sonne" : "bedeckt";
/* Sonne/Wolke/Schnee als kleines Zeichen */
function wetterIc(sonne, schnee){
  if (schnee >= 1) return `<svg class="wic schnee" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 15a4.5 4.5 0 1 1 1.3-8.8A6 6 0 0 1 19 9a3.5 3.5 0 0 1-.5 7"/><path d="M8 19h.01M12 18h.01M16 19h.01M10 22h.01M14 22h.01"/></svg>`;
  if (sonne >= 5) return `<svg class="wic sonne" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>`;
  if (sonne >= 2) return `<svg class="wic teil" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M9 2.5v1.2M3.5 8h1.2M5.1 4.1l.9.9M12.9 4.1l-.9.9"/><path d="M8 20a4 4 0 0 1 .3-8 5.5 5.5 0 0 1 10.4 1.6A3.2 3.2 0 0 1 18.5 20z"/></svg>`;
  return `<svg class="wic wolke" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 19a4.5 4.5 0 0 1 .4-9 6 6 0 0 1 11.3 1.9A3.6 3.6 0 0 1 18.3 19z"/></svg>`;
}

/* ---------- Schneestationen (SLF) ---------- */
const stationenNah = (lat, lon, r = 30) => ((D.schnee && D.schnee.stationen) || []).map(s => ({ ...s, d:km(lat, lon, s.lat, s.lon) })).filter(s => s.d <= r).sort((a, b) => a.d - b.d);

/* ---------- Skigebiete: Meldung der Bergbahnen (offene Anlagen und Pisten) ---------- */
/* pisten.json: Wintersportbericht Schweiz Tourismus, die Bahnen melden über infosnow (tools/ski-pisten.js) */
const isoZH = ms => new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Zurich" }).format(new Date(ms));
function bericht(g){
  const p = D.pisten && D.pisten.gebiete && D.pisten.gebiete[g.id];
  if (!p || p.alt || p.an == null || !p.akt) return null;
  const tage = Math.round((Date.parse(heuteISO()) - Date.parse(isoZH(p.akt))) / 864e5);
  return tage > 7 ? null : { ...p, tage };
}
/* Für Skifahrer offen = Pisten-km offen (eine Bahn allein reicht nicht) */
const pistenOffen = b => (b.km || 0) > 0 || b.an >= 3;
const km1 = v => v == null ? "–" : (Math.round(v * 10) / 10).toLocaleString("de-CH");
const wann = b => b.tage === 0 ? "heute" : b.tage === 1 ? "gestern" : `vor ${b.tage} Tagen`;

/* ---------- Skigebiete: Saison und «lohnt sich» ---------- */
function saison(g, datum = heuteISO()){
  if (!g.start) return { st:"?", txt:"Saisonstart unbekannt", offen:null };
  if (g.ende && datum > g.ende) return { st:"zu", txt:`Saison vorbei (bis ${datumKurz(g.ende)})`, offen:false };
  if (datum < g.start) return { st:"zu", txt:`öffnet am ${datumKurz(g.start)}`, offen:false };
  if (g.voll && datum < g.voll) return { st:"teil", txt:`Teilbetrieb, ganz offen ab ${datumKurz(g.voll)}`, offen:true };
  return { st:"offen", txt:`offen${g.ende ? ` bis ${datumKurz(g.ende)}` : ""}`, offen:true };
}
/* Anfahrt grob: Strassen ~1,35 × Luftlinie, im Schnitt 65 km/h */
const anfahrt = g => { const d = km(STO.lat, STO.lon, g.lat, g.lon) * 1.35; return { km:d, min:d / 65 * 60 + 10 }; };
const dauerTxt = m => m < 60 ? `${Math.round(m / 5) * 5} Min` : `${Math.floor(m / 60)} h ${String(Math.round((m % 60) / 5) * 5).padStart(2, "0")}`;
function gebietTag(g, i){
  const p = D.gebiete && D.gebiete[g.id]; if (!p || !p.daily) return null;
  const d = p.daily, tagL = d.time, idx = tagL.indexOf(heuteISO(i)); if (idx < 0) return null;
  const neu48 = summe(d.snowfall_sum.slice(Math.max(0, idx - 2), idx + 1));
  const hsI = p.hourly.time.indexOf(heuteISO(i) + "T12:00");
  const wHoch = p.hourly.time.map((t, k) => t.startsWith(heuteISO(i)) && +t.slice(11, 13) >= 9 && +t.slice(11, 13) <= 16 ? p.hourly.wind_speed_700hPa[k] : null);
  return { datum:heuteISO(i), sonne:(d.sunshine_duration[idx] || 0) / 3600, schnee:d.snowfall_sum[idx] || 0, neu48, regen:d.precipitation_sum[idx] || 0,
    wind:d.wind_speed_10m_max[idx], boe:d.wind_gusts_10m_max[idx], w70:max(wHoch), tmax:d.temperature_2m_max[idx], tmin:d.temperature_2m_min[idx],
    hs:hsI >= 0 ? p.hourly.snow_depth[hsI] : null };
}
/* Punkte: Wetter (Sonne, wenig Wind, kein Regen) + Neuschnee + Grösse − Anfahrt − Preis. Jeder Teil wird angezeigt. */
function lohnt(g, i){
  let s = saison(g, heuteISO(i));
  const w = gebietTag(g, i), a = anfahrt(g);
  const b = i === 0 ? bericht(g) : null, heute = b && b.tage === 0;
  if (heute){
    if (pistenOffen(b)) s = { st:b.kmT && b.km / b.kmT < 0.6 ? "teil" : "offen", txt:`heute offen: ${b.an} von ${b.anT} Anlagen`, offen:true, bahn:true };
    else s = { st:"zu", txt:"heute geschlossen (Meldung der Bahnen)", offen:false, bahn:true };
  }
  if (!w) return { g, s, w, a, punkte:-99, gruende:["keine Prognose"], st:9 };
  const gr = []; let p = 0;
  p += Math.min(w.sonne, 7) * 1.2; gr.push(`${sonneTxt(w.sonne)} (${w.sonne.toFixed(1)} h Sonne)`);
  if (w.neu48 >= 10){ p += Math.min(w.neu48, 40) / 5; gr.push(`${rund(w.neu48)} cm Neuschnee in 48 h`); }
  if (w.schnee >= 5 && w.sonne < 2){ p -= 2; gr.push("Schneefall, schlechte Sicht"); }
  if (w.regen - w.schnee / 10 > 2){ p -= 4; gr.push("Regen"); }
  if (w.boe >= 70){ p -= 5; gr.push(`Sturmböen ${rund(w.boe)} km/h, Bahnen evtl. zu`); } else if (w.boe >= 50){ p -= 2; gr.push(`Böen ${rund(w.boe)} km/h`); }
  if (w.hs != null && w.hs < 0.3){ p -= 3; gr.push(`wenig Schnee (${rund(w.hs * 100)} cm)`); }
  if (w.tmax > 5){ p -= 1; gr.push("weicher Schnee am Nachmittag"); }
  if (w.tmin < -15){ p -= 1; gr.push("sehr kalt"); }
  if (heute && b.km != null){ p += Math.log2(Math.max(b.km, 3) / 10) * 1.5; gr.push(`${km1(b.km)} von ${km1(b.kmT)} km Pisten offen`); }
  else p += Math.log2((g.km || 20) / 10) * 1.5;
  p -= a.min / 30 + Math.max(0, a.min - 120) / 20;   /* Tagesausflug: über 2 Std. Fahrt zählt doppelt */
  p -= (g.preis || 60) / 40;
  const bAlt = i === 0 && !heute && bericht(g);
  if (bAlt && bAlt.tage <= 3 && !pistenOffen(bAlt) && s.offen){ p -= 3; gr.push(`laut Meldung von ${wann(bAlt)} noch zu`); }
  if (s.st === "teil" && !heute){ p -= 2; gr.push("nur Teilbetrieb"); }
  if (s.offen === false) p -= 50;
  const st = s.offen === false ? 9 : p >= 6 ? 0 : p >= 2 ? 1 : 2;
  return { g, s, w, a, punkte:p, gruende:gr, st };
}
const LOHNT = ["lohnt sich", "geht", "eher nicht"];

/* ---------- Standort ---------- */
function standortKopf(){ $("#stoName").textContent = STO.n; $("#titelOrt").textContent = STO.n; favZeichnen(); }
async function standortSetzen(o){
  Object.assign(STO, { n:o.n, lat:+(+o.lat).toFixed(4), lon:+(+o.lon).toFixed(4) });
  schreib("ski.standort", JSON.stringify(STO));
  $("#stoTreffer").innerHTML = ""; $("#stoFeld").value = ""; standortKopf();
  $("#lage").classList.add("laedt");
  await standortProg();
  $("#lage").classList.remove("laedt");
  alles();
  if (KARTE) KARTE.flyTo([STO.lat, STO.lon], Math.max(KARTE.getZoom(), 10), { duration:0.8 });
}
function favZeichnen(){
  const box = $("#stoFav"); if (!box) return;
  box.innerHTML = `<span class="fav-t">Skigebiete heute</span>` + FAVORITEN.map(id => SKIGEBIETE.find(g => g.id === id)).filter(Boolean).map(g => {
    const an = Math.abs(STO.lat - g.lat) < 0.002 && Math.abs(STO.lon - g.lon) < 0.002;
    const l = D.gebiete ? lohnt(g, 0) : null, k = l ? (l.st === 9 ? "x" : l.st) : "x";
    return `<button type="button" class="fav${an ? " an" : ""}" data-fav="${g.id}" title="${esc(l ? `${l.s.txt}${l.st < 9 ? ", " + LOHNT[l.st] : ""}` : g.n)}"><i class="s${k}"></i>${esc(g.n)}</button>`; }).join("");
}
async function standortSuchen(text){
  const box = $("#stoTreffer");
  if (!text.trim()){ box.innerHTML = ""; return; }
  box.innerHTML = `<p class="leer">Suche …</p>`;
  try{
    const j = await holen(`https://api3.geo.admin.ch/rest/services/api/SearchServer?type=locations&origins=gg25,gazetteer&limit=30&sr=4326&lang=de&searchText=${encodeURIComponent(text.trim())}`);
    const OK = /^(|Ort|Gipfel|Hauptgipfel|Alpiner Gipfel|Haupthügel|Hügel|Felskopf|Grat|Pass|Aussichtspunkt|Gebiet|Flurname swisstopo|Tal|Alp|Gletscher)$/i;
    const q = text.trim().toLowerCase();
    const roh = (j.results || []).map(r => r.attrs).filter(a => a && isFinite(a.lat) && isFinite(a.lon)).map(a => {
      const art = ((a.label.match(/<i>(.*?)<\/i>/) || [])[1] || "").trim();
      const name = ((a.label.match(/<b>([\s\S]*?)<\/b>/) || [])[1] || a.label).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().replace(/\s*\((?:[A-Z]{2},?)+\)$/, "");
      const kt = (a.label.replace(/<b>[\s\S]*?<\/b>/, "").match(/\(([A-Z]{2})/) || a.label.match(/\(([A-Z]{2})\)/) || [])[1] || "";
      return { art, name, kt, lat:a.lat, lon:a.lon, gem:a.origin === "gg25" };
    }).filter(x => x.gem || OK.test(x.art));
    roh.sort((a, b) => (b.name.toLowerCase() === q) - (a.name.toLowerCase() === q) || b.gem - a.gem);
    const t = [];
    for (const x of roh){ if (t.some(y => y.name.toLowerCase() === x.name.toLowerCase() && km(y.lat, y.lon, x.lat, x.lon) < 5)) continue; t.push(x); if (t.length >= 5) break; }
    box.innerHTML = t.length ? t.map((x, i) => `<button type="button" data-sto="${i}">${esc(x.name)}${x.kt ? ` (${x.kt})` : ""}${x.art && !x.gem ? ` · ${esc(x.art)}` : ""}</button>`).join("") : `<p class="leer">Nichts gefunden.</p>`;
    box.onclick = e => { const b = e.target.closest("[data-sto]"); if (b){ const x = t[+b.dataset.sto]; standortSetzen({ n:x.name, lat:x.lat, lon:x.lon }); } };
  }catch(e){ box.innerHTML = `<p class="leer">Suche gerade nicht erreichbar.</p>`; }
}

/* ---------- Übersicht: 8 Kacheln ---------- */
function lage(){
  const S = stundenAus(D.sto), j = S.find(x => x.t.slice(0, 13) === jetztStd());
  const heute = heuteISO(), tw = tagWerte(S, heute);
  const vergangen = S.filter(x => x.t.slice(0, 13) <= jetztStd()), zuk = S.filter(x => x.t.slice(0, 13) > jetztStd());
  const neu24 = summe(vergangen.slice(-24).map(x => x.schnee)), neu48z = summe(zuk.slice(0, 48).map(x => x.schnee));
  const R = regionNahe(STO.lat, STO.lon), B = R && bulletinFuer(R.id), lst = stufeVon(B);
  const nah = stationenNah(STO.lat, STO.lon, 30), hsSt = nah.filter(s => s.hs != null).sort((a, b) => b.alt - a.alt)[0];
  const wSt = nah.filter(s => s.w != null).sort((a, b) => (b.g || 0) - (a.g || 0))[0];
  const best = D.gebiete ? SKIGEBIETE.map(g => lohnt(g, 0)).filter(x => x.s.offen).sort((a, b) => b.punkte - a.punkte)[0] : null;
  const t2 = t2000(j), gef = chill(t2, j && j.w70 != null ? j.w70 * 0.6 : null);
  const probleme = B ? [...new Set(B.pr.filter(p => p.typ !== "no_distinct_avalanche_problem" && p.typ !== "favourable_situation").map(p => p.n))] : [];
  const k = (titel, wert, txt, st = 0, ziel = "") => `<button type="button" class="kachel s${st}" data-ziel="${ziel}"><span class="kt">${titel}</span><b>${wert}</b><span class="kx">${txt}</span></button>`;
  $("#lage").innerHTML =
    k("Lawinengefahr", B ? `<i class="lst" style="--c:${ST_FARBE[lst]}">${lst}</i>${subVon(B)} ${STUFEN[lst]}` : "–",
      B ? `${esc(regionName(R.id))}${R.nah ? `<small>nächste Warnregion, ${rund(R.d)} km entfernt</small>` : ""}${probleme.length ? `<small>${esc(probleme.join(", "))}</small>` : ""}<small>gültig bis ${new Date(B.bis).toLocaleString("de-CH", { weekday:"short", hour:"2-digit", minute:"2-digit", timeZone:"Europe/Zurich" })}</small>`
        : D.lawinen ? "kein Bulletin für diesen Ort<small>Lawinenbulletin gilt in den Alpen und im Jura</small>" : "Bulletin wird geladen", ampelLawine(lst), "lawinen") +
    k("Neuschnee", `${rund(neu24)} cm`, `letzte 24 Std. (Modell)<small>nächste 48 Std.: ${rund(neu48z)} cm</small>${hsSt && hsSt.d24 != null ? `<small>gemessen ${esc(hsSt.n)}: ${hsSt.d24 > 0 ? "+" : ""}${rund(hsSt.d24)} cm in 24 Std.</small>` : ""}`, 0, "prognose") +
    k("Schneehöhe", hsSt ? `${rund(hsSt.hs)} cm` : j && j.hs != null ? `${rund(j.hs * 100)} cm` : "–",
      hsSt ? `gemessen, ${esc(hsSt.n)} (${hsSt.alt} m)<small>${rund(hsSt.d)} km entfernt · SLF · ${vor(hsSt.t)}</small>` : j ? "Modell am Standort<small>keine SLF-Station in 30 km</small>" : "", 0, "schnee") +
    k("Nullgradgrenze", j && j.nullg != null ? Math.round(j.nullg / 50) * 50 + " m" : "–", tw ? `heute bis ${Math.round(tw.nullMax / 50) * 50} m<small>${tw.nullMax > 2500 ? "Nassschnee am Nachmittag möglich" : tw.nullMax < 1000 ? "kalt, Pulver bleibt" : "Frühjahrs-/Sulzschnee nur an Südhängen"}</small>` : "", j && j.nullg > 2800 ? 1 : 0, "prognose") +
    k("Wind am Berg", j ? `${pfeil(j.d70, j.w70, 22)} ${rund(j.w70)} km/h` : "–", j ? `auf 3000 m aus ${richtung(j.d70)}${j.w70 >= 30 ? "<small>Triebschnee wird verfrachtet</small>" : ""}${wSt ? `<small>gemessen ${esc(wSt.n)} (${wSt.alt} m): ${rund(wSt.w)}, Böen ${rund(wSt.g)} km/h</small>` : ""}` : "", j && j.w70 >= 60 ? 2 : j && j.w70 >= 35 ? 1 : 0, "karte") +
    k("Temperatur 2000 m", t2 != null ? `${grad(t2)} °C` : "–", t2 != null ? `jetzt${gef != null && gef < t2 - 2 ? `, gefühlt ${grad(gef)} °C` : ""}<small>am Standort ${j && j.temp != null ? grad(j.temp) + " °C" : "–"}${tw ? ` · heute ${grad(tw.tmin)} bis ${grad(tw.tmax)} °C` : ""}</small>` : "", gef != null && gef < -25 ? 1 : 0, "prognose") +
    k("Sonne heute", tw ? `${wetterIc(tw.sonne, tw.schnee)} ${tw.sonne.toFixed(1)} h` : "–", tw ? `${sonneTxt(tw.sonne)}, 9–17 Uhr${tw.nebel >= 3 ? "<small>Nebel/schlechte Sicht möglich</small>" : ""}${tw.schnee >= 3 ? `<small>Schneefall ${rund(tw.schnee)} cm</small>` : ""}` : "", tw && tw.sonne < 1 ? 1 : 0, "prognose") +
    k("Lohnt sich heute", best ? esc(best.g.n) : "–", best ? `${esc(best.gruende.slice(0, 2).join(", "))}<small>${dauerTxt(best.a.min)} Anfahrt · ${(b => b && b.tage === 0 ? `${b.an} von ${b.anT} Anlagen offen · ` : best.g.km ? best.g.km + " km Pisten · " : "")(bericht(best.g))}CHF ${best.g.preis}</small>` : D.gebiete ? "kein Gebiet offen" : "wird geladen", best ? best.st : 0, "gebiete");
}
function morgen(){
  const S = stundenAus(D.sto), m = tagWerte(S, heuteISO(1)), box = $("#morgen");
  if (!m){ box.hidden = true; return; }
  const best = D.gebiete ? SKIGEBIETE.map(g => lohnt(g, 1)).filter(x => x.s.offen).sort((a, b) => b.punkte - a.punkte)[0] : null;
  box.hidden = false;
  box.innerHTML = `${wetterIc(m.sonne, m.schnee)}<span><b>Morgen:</b> ${sonneTxt(m.sonne)}, ${m.schnee >= 1 ? `${rund(m.schnee)} cm Neuschnee, ` : ""}Nullgrad ${Math.round(m.nullg / 50) * 50} m, Wind am Berg ${rund(m.w70)} km/h${best ? ` · am meisten lohnt sich <b>${esc(best.g.n)}</b>` : ""}</span>`;
}
function wochen(){
  const S = stundenAus(D.sto), T = [...new Set(S.map(x => x.tag))].filter(d => d >= heuteISO()).slice(0, 5);
  if (!T.length){ $("#wochen").innerHTML = `<p class="leer">Prognose nicht verfügbar.</p>`; return; }
  const W = T.map(d => tagWerte(S, d));
  const z = (n, f) => `<tr><th>${n}</th>${W.map(f).join("")}</tr>`;
  $("#wochen").innerHTML = `<table><thead><tr><th></th>${T.map((d, i) => `<th>${tagName(d, i)}</th>`).join("")}</tr></thead><tbody>
    ${z("Wetter", w => `<td>${wetterIc(w.sonne, w.schnee)}<small>${w.sonne.toFixed(1)} h</small></td>`)}
    ${z("Neuschnee", w => `<td class="${w.schnee >= 10 ? "viel" : ""}">${w.schnee >= 0.5 ? rund(w.schnee) + " cm" : "–"}</td>`)}
    ${z("Nullgrad", w => `<td>${Math.round(w.nullg / 50) * 50} m</td>`)}
    ${z("2000 m", w => `<td>${w.t2000 != null ? grad(w.t2000) + " °C" : "–"}</td>`)}
    ${z("Wind 3000 m", w => `<td>${pfeil(w.d70, w.w70, 14)} <b class="${windKl(w.w70)}">${rund(w.w70)}</b></td>`)}
    ${z("Böen Tal", w => `<td>${rund(w.boe)}</td>`)}
  </tbody></table>`;
}

/* ---------- Lawinen-Reiter ---------- */
let LW_REG = null;
function problemHtml(p){
  return `<div class="lw-pr"><div class="lw-pr-k">${rose(p.asp)}<span><b>${esc(p.n)}</b><small>${esc(hoeheTxt(p))}${p.asp.length && p.asp.length < 8 ? " · " + esc(p.asp.map(a => ASP_DE[a]).join(", ")) : p.asp.length === 8 ? " · alle Expositionen" : ""}${p.zeit === "later" ? " · im Tagesverlauf" : ""}</small></span></div>
    ${p.kern ? `<p class="lw-kern">${esc(p.kern)}</p>` : ""}${p.t ? `<p>${esc(p.t)}</p>` : ""}</div>`;
}
function bulletinHtml(b, rid){
  const s = stufeVon(b), q = D.lawinen.quellen[b.q] || {};
  const zeiten = b.dr.length > 1 ? `<p class="lw-zeit">${b.dr.map(d => `${d.zeit === "earlier" ? "Vormittag" : d.zeit === "later" ? "Nachmittag" : "ganzer Tag"}: ${d.st}${SUB[d.sub] || ""} ${STUFEN[d.st]}${d.h && (d.h.u || d.h.o) ? ` (${esc(hoeheTxt(d.h))})` : ""}`).join(" · ")}</p>` : "";
  return `<div class="lw-kopf"><i class="lst gross" style="--c:${ST_FARBE[s]}">${s || "–"}</i><div><h3>${s}${subVon(b)} ${STUFEN[s] || ""}</h3>
      <p>${esc(regionName(rid))}${b.reg.length > 1 ? ` <small>und ${b.reg.length - 1} weitere Region${b.reg.length > 2 ? "en" : ""} mit gleicher Einschätzung</small>` : ""}</p>
      <small>gültig bis ${new Date(b.bis).toLocaleString("de-CH", { weekday:"long", hour:"2-digit", minute:"2-digit", timeZone:"Europe/Zurich" })} Uhr · ${esc(q.n || "")}</small></div></div>
    ${zeiten}${b.titel ? `<p class="lw-titel">${esc(b.titel)}</p>` : ""}
    <div class="lw-probleme">${b.pr.map(problemHtml).join("")}</div>
    ${b.akt ? `<details class="lw-mehr"><summary>Gefahrenbeschreibung</summary><p>${esc(b.akt)}</p></details>` : ""}
    ${b.decke ? `<details class="lw-mehr"><summary>Schneedecke</summary><p>${esc(b.decke)}</p></details>` : ""}
    ${b.tend ? `<details class="lw-mehr"><summary>Tendenz</summary><p>${esc(b.tend)}</p></details>` : ""}
    ${q.link ? `<a class="lw-link" href="${esc(q.link)}" target="_blank" rel="noopener">Ganzes Bulletin bei ${esc(q.n)} ↗</a>` : ""}`;
}
function lawinen(){
  const box = $("#lwOrt"), liste = $("#lwListe");
  if (!D.lawinen || !D.lawinen.bulletins.length){ box.innerHTML = `<p class="leer">Lawinenbulletin gerade nicht verfügbar. Im Sommer gibt das SLF kein tägliches Bulletin heraus.</p>`; liste.innerHTML = ""; return; }
  const R = LW_REG ? { id:LW_REG } : regionNahe(STO.lat, STO.lon), b = R && bulletinFuer(R.id);
  box.innerHTML = b ? (R.nah ? `<p class="hinweis">${esc(STO.n)} liegt ausserhalb der Warnregionen. Gezeigt wird die nächste Region (${rund(R.d)} km).</p>` : "") + bulletinHtml(b, R.id) : `<p class="leer">Für ${esc(STO.n)} gibt es kein Bulletin (ausserhalb der Warnregionen). Wähle unten eine Region oder tippe auf der Karte in ein Gebiet.</p>`;
  /* alle Regionen nach Gefahrenstufe */
  const gruppen = [5, 4, 3, 2, 1].map(s => ({ s, l:D.lawinen.bulletins.filter(x => stufeVon(x) === s) })).filter(x => x.l.length);
  liste.innerHTML = gruppen.map(g => `<details class="lw-gr"${g.s >= 3 ? " open" : ""}><summary><i class="lst" style="--c:${ST_FARBE[g.s]}">${g.s}</i> ${STUFEN[g.s]} <small>${summe(g.l.map(x => x.reg.length))} Regionen</small></summary>
    <div class="lw-regs">${g.l.flatMap(x => x.reg.map(r => `<button type="button" data-lwreg="${esc(r[0])}"${R && r[0] === R.id ? ' aria-pressed="true"' : ""}>${esc(r[1])}${subVon(x) ? ` <small>${subVon(x)}</small>` : ""}</button>`)).join("")}</div></details>`).join("");
}

/* ---------- Skigebiete-Reiter ---------- */
/* Offene Anlagen und Pisten laut Meldung der Bergbahnen */
function pistenHtml(g){
  const p = D.pisten && D.pisten.gebiete && D.pisten.gebiete[g.id], b = bericht(g);
  if (!D.pisten) return "";
  if (!b) return `<div class="gb-p leer"><span>${p && p.alt ? "Die Bergbahnen melden gerade keine aktuellen Daten." : "Keine aktuelle Meldung der Bergbahnen."}</span></div>`;
  const balken = (n, t) => t ? `<i class="gb-bar" style="--p:${Math.min(1, n / t)}"></i>` : "";
  return `<div class="gb-p${pistenOffen(b) ? "" : " zu"}"><span class="gb-pt">${b.tage === 0 ? "Heute" : wann(b)[0].toUpperCase() + wann(b).slice(1)} offen${b.spaet ? " (Tagesbetrieb)" : ""}</span>
      <span class="gb-pz"><b>${b.an}</b> von ${b.anT} Anlagen ${balken(b.an, b.anT)}</span>
      ${b.km != null ? `<span class="gb-pz"><b>${km1(b.km)}</b> von ${km1(b.kmT)} km Pisten ${balken(b.km, b.kmT)}</span>` : ""}
      <span class="gb-pd">${[b.talT ? `Talabfahrten ${b.tal} von ${b.talT}` : "", b.zu ? `Pisten ${b.zu}` : "", b.hsO != null ? `Schnee oben ${b.hsO} cm` : "", b.hsU != null ? `unten ${b.hsU} cm` : ""].filter(Boolean).map(esc).join(" · ")}</span></div>
    ${b.info ? `<p class="gb-info">${esc(b.info)}</p>` : ""}`;
}
let GEB_TAG = 0, GEB_ALLE = false;
function gebiete(){
  const T = [0, 1, 2, 3, 4];
  $("#gebTage").innerHTML = T.map(i => `<button type="button" data-gt="${i}" aria-pressed="${i === GEB_TAG}">${tagName(heuteISO(i), i)}</button>`).join("");
  if (!D.gebiete){ $("#gebListe").innerHTML = `<p class="leer">Prognose wird geladen …</p>`; return; }
  const L = SKIGEBIETE.map(g => lohnt(g, GEB_TAG)).sort((a, b) => b.punkte - a.punkte);
  const offen = L.filter(x => x.s.offen !== false), zu = L.filter(x => x.s.offen === false);
  const karte = (x, rang) => { const w = x.w;
    return `<div class="gb s${Math.min(x.st, 3)}"><div class="gb-kopf">${rang ? `<span class="gb-rang">${rang}</span>` : ""}<div class="gb-n"><b>${esc(x.g.n)}</b><small class="gb-s ${x.s.st}">${esc(x.s.txt)}</small></div>
        ${x.st < 9 ? `<span class="gb-l">${LOHNT[x.st]}</span>` : ""}</div>
      ${w ? `<div class="gb-w">${wetterIc(w.sonne, w.schnee)}<span>${w.sonne.toFixed(1)} h Sonne</span><span>${w.neu48 >= 1 ? `<b>${rund(w.neu48)} cm</b> neu (48 h)` : "kein Neuschnee"}</span><span>${w.hs != null ? `Schnee ~${rund(w.hs * 100)} cm` : ""}</span><span>Böen ${rund(w.boe)} km/h</span><span>${rund(w.tmin)} bis ${rund(w.tmax)} °C</span></div>` : ""}
      <div class="gb-f"><span>${x.g.km ? `<b>${x.g.km} km</b> Pisten${x.g.kmTxt ? ` (${esc(x.g.kmTxt)})` : ""}` : "Pisten-km unbekannt"}</span><span>Tageskarte <b>${x.g.dyn ? "ab " : ""}CHF ${x.g.preisVon && !x.g.dyn ? `${x.g.preisVon}–${x.g.preisBis || x.g.preis}` : x.g.dyn && x.g.preisVon ? x.g.preisVon : x.g.preis}</b>${x.g.dyn ? " (dynamisch)" : ""}</span><span>${x.g.u}–${x.g.o} m</span><span>Anfahrt ~${dauerTxt(x.a.min)} (${rund(x.a.km)} km)</span></div>
      ${x.gruende.length ? `<p class="gb-gr">${esc(x.gruende.join(" · "))}</p>` : ""}
      ${pistenHtml(x.g)}
      <div class="gb-links"><button type="button" class="gb-karte" data-geb="${x.g.id}">Auf der Karte</button></div></div>`; };
  const zeig = GEB_ALLE ? offen : offen.slice(0, 8);
  $("#gebListe").innerHTML = (offen.length ? zeig.map((x, i) => karte(x, i + 1)).join("") : `<p class="leer">An diesem Tag ist laut Saisonkalender noch kein Gebiet offen.</p>`)
    + (offen.length > 8 ? `<button type="button" class="gb-mehr" id="gebMehr">${GEB_ALLE ? "Weniger zeigen" : `Alle ${offen.length} offenen Gebiete zeigen`}</button>` : "")
    + (zu.length ? `<details class="gb-zu"><summary>${GEB_TAG === 0 ? "Heute geschlossen" : "Noch geschlossen"} (${zu.length})</summary><ul>${zu.sort((a, b) => (a.g.start || "9") < (b.g.start || "9") ? -1 : 1).map(x => { const b = GEB_TAG === 0 && bericht(x.g);
        return `<li><b>${esc(x.g.n)}</b> ${esc(x.s.bahn ? `heute geschlossen, Saison ab ${datumKurz(x.g.start)}` : x.s.txt)} · CHF ${x.g.preis}${x.g.km ? ` · ${x.g.km} km` : ""}${b && b.info ? `<small>${esc(b.info)}</small>` : ""}</li>`; }).join("")}</ul></details>` : "")
    + `<p class="gb-quelle">Offene Anlagen und Pisten: Wintersportbericht von Schweiz Tourismus, gemeldet von den Bergbahnen (infosnow). Wird stündlich geholt, ohne Gewähr.</p>`;
}
/* Skiwetter-Matrix: Gebiete nach Anfahrt, 5 Tage */
function matrix(){
  if (!D.gebiete){ $("#matrix").innerHTML = `<p class="leer">Prognose wird geladen …</p>`; return; }
  const T = [0, 1, 2, 3, 4], L = [...SKIGEBIETE].sort((a, b) => anfahrt(a).min - anfahrt(b).min).slice(0, 14);
  $("#matrix").innerHTML = `<table><thead><tr><th></th>${T.map(i => `<th>${tagName(heuteISO(i), i)}</th>`).join("")}</tr></thead><tbody>${L.map(g => `<tr><th>${esc(g.n)}<small>${dauerTxt(anfahrt(g).min)}</small></th>${T.map(i => {
    const x = lohnt(g, i), w = x.w; if (!w) return "<td></td>";
    return `<td><button type="button" class="mz s${Math.min(x.st, 3)}" data-mg="${g.id}" data-mt="${i}" title="${esc(`${g.n}, ${tagName(heuteISO(i), i)}: ${x.s.txt}${x.st < 9 ? ", " + LOHNT[x.st] : ""}`)}">${wetterIc(w.sonne, w.schnee)}<b>${w.schnee >= 1 ? rund(w.schnee) + " cm" : ""}</b></button></td>`; }).join("")}</tr>`).join("")}</tbody></table>`;
}

/* ---------- SLF-Stationen ---------- */
let ST_F = lies("ski.stfilter") || "nah";
function stationen(){
  const l0 = ((D.schnee && D.schnee.stationen) || []).map(s => ({ ...s, d:km(STO.lat, STO.lon, s.lat, s.lon) }));
  const kt = [...new Set(l0.map(s => s.kt))].sort();
  $("#stFilter").innerHTML = `<select id="stSel" aria-label="Stationen filtern"><option value="nah">In der Nähe (60 km)</option><option value="alle">Alle</option>${kt.map(k => `<option value="${k}">${k}</option>`).join("")}</select>`;
  $("#stSel").value = ST_F;
  const l = (ST_F === "nah" ? l0.filter(s => s.d <= 60) : ST_F === "alle" ? l0 : l0.filter(s => s.kt === ST_F)).sort((a, b) => ST_F === "nah" ? a.d - b.d : b.alt - a.alt);
  if (!l.length){ $("#stationen").innerHTML = `<p class="leer">${D.schnee ? "Keine Station in dieser Auswahl." : "Messwerte gerade nicht verfügbar."}</p>`; return; }
  $("#stationen").innerHTML = `<div class="st sst kopf"><span>Station</span><span>Schnee</span><span>24 h</span><span>Wind</span><span>°C</span></div>` + l.map(s =>
    `<div class="st sst"><span class="sn"><b>${esc(s.n)}</b><small>${s.alt} m · ${esc(s.kt)}${ST_F === "nah" ? ` · ${rund(s.d)} km` : ""} · ${vor(s.t)}</small></span>
      <span><b>${s.hs != null ? rund(s.hs) : "–"}</b>${s.hs != null ? " cm" : ""}</span><span class="${s.d24 >= 10 ? "viel" : ""}">${s.d24 == null ? "–" : (s.d24 > 0 ? "+" : "") + rund(s.d24)}</span>
      <span class="sw">${pfeil(s.dir, s.w, 14)}<b class="${windKl(s.w)}">${rund(s.w)}</b>${s.g != null ? `<small>${rund(s.g)}</small>` : ""}</span><span>${s.ta == null ? "–" : s.ta.toFixed(1)}</span></div>`).join("");
}

/* ---------- Karte ---------- */
const kart = Object.assign({ lawinen:true, neigung:false, touren:false, schneeschuh:false, wander:false, wrz:false, jagd:false, pisten:true, gebiete:true, stationen:false },
  (() => { try{ return JSON.parse(lies("ski.ebenen")) || {}; }catch(e){ return {}; } })());
const WMTS = { neigung:["ch.swisstopo.hangneigung-ueber_30", 0.55], touren:["ch.swisstopo-karto.skitouren", 0.95], schneeschuh:["ch.swisstopo-karto.schneeschuhrouten", 0.95],
  wander:["ch.swisstopo.swisstlm3d-wanderwege", 0.85], wrz:["ch.bafu.wrz-wildruhezonen_portal", 0.7], jagd:["ch.bafu.bundesinventare-jagdbanngebiete", 0.6] };
let KARTE = null, GRUND = "winter";
const EB = {}, BASIS = {};
function kartenStart(){
  if (!window.L || KARTE) return;
  KARTE = L.map("karte", { zoomSnap:0.5, scrollWheelZoom:false, minZoom:7, maxZoom:17, maxBounds:[[44.8, 4.8], [48.6, 12.4]], attributionControl:false })
    .setView([STO.lat, STO.lon], 9);
  /* Grund: ausserhalb der Schweiz Esri-Luftbild, darüber swisstopo (Winterkarte oder SWISSIMAGE) */
  BASIS.esri = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom:17, maxNativeZoom:17, className:"grund" }).addTo(KARTE);
  BASIS.winter = L.tileLayer("https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe-winter/default/current/3857/{z}/{x}/{y}.jpeg", { maxZoom:17, maxNativeZoom:17, bounds:[[45.4, 5.1], [48.3, 11.1]], className:"grund" });
  BASIS.luft = L.tileLayer("https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/{z}/{x}/{y}.jpeg", { maxZoom:17, maxNativeZoom:17, bounds:[[45.4, 5.1], [48.3, 11.1]], className:"grund" });
  for (const [k, [id, op]] of Object.entries(WMTS))
    EB[k] = L.tileLayer(`https://wmts.geo.admin.ch/1.0.0/${id}/default/current/3857/{z}/{x}/{y}.png`, { maxZoom:17, maxNativeZoom:17, opacity:op });
  EB.pisten = L.tileLayer("https://tiles.opensnowmap.org/pistes/{z}/{x}/{y}.png", { maxZoom:17, maxNativeZoom:18, minZoom:9 });
  KARTE.createPane("lw").style.zIndex = 380;
  EB.lawinen = L.layerGroup(); EB.gebiete = L.layerGroup(); EB.stationen = L.layerGroup();
  EB.ort = L.layerGroup().addTo(KARTE);
  radErstNachKlick(KARTE);
  KARTE.on("click", e => ortWaehlen(e.latlng.lat, e.latlng.lng));
  const Knopf = L.Control.extend({ options:{ position:"topleft" }, onAdd(){
    const d = L.DomUtil.create("div", "leaflet-bar kknopf");
    d.innerHTML = `<a href="#" role="button" data-kk="voll" title="Vollbild" aria-label="Vollbild"><svg class="ic" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></a><a href="#" role="button" data-kk="ich" title="Mein Standort" aria-label="Mein Standort"><svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg></a>`;
    L.DomEvent.disableClickPropagation(d);
    d.addEventListener("click", e => { const a = e.target.closest("[data-kk]"); if (!a) return; e.preventDefault();
      if (a.dataset.kk === "voll"){ $(".karte-box").classList.toggle("voll"); document.body.classList.toggle("kvoll"); setTimeout(() => KARTE.invalidateSize(), 50); }
      else if (navigator.geolocation) navigator.geolocation.getCurrentPosition(p => { KARTE.setView([p.coords.latitude, p.coords.longitude], 13); ortWaehlen(p.coords.latitude, p.coords.longitude); }, () => {}, { timeout:10000 });
    });
    return d; } });
  new Knopf().addTo(KARTE);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("kvoll")){ $(".karte-box").classList.remove("voll"); document.body.classList.remove("kvoll"); setTimeout(() => KARTE.invalidateSize(), 50); } });
  grund(lies("ski.grund") || "winter");
}
function grund(g){
  GRUND = g === "luft" ? "luft" : "winter"; schreib("ski.grund", GRUND);
  if (!KARTE) return;
  for (const k of ["winter", "luft"]) if (k !== GRUND && KARTE.hasLayer(BASIS[k])) KARTE.removeLayer(BASIS[k]);
  if (!KARTE.hasLayer(BASIS[GRUND])) BASIS[GRUND].addTo(KARTE);
  document.querySelectorAll("#grundWahl [data-grund]").forEach(b => b.setAttribute("aria-pressed", b.dataset.grund === GRUND));
}
function radErstNachKlick(map){
  const el = map.getContainer(); let tipp = null, t = 0;
  map.on("click focus", () => { map.scrollWheelZoom.enable(); if (tipp) tipp.classList.remove("zeigen"); });
  el.addEventListener("mouseleave", () => map.scrollWheelZoom.disable());
  el.addEventListener("wheel", () => {
    if (map.scrollWheelZoom.enabled()) return;
    if (!tipp){ tipp = document.createElement("div"); tipp.className = "rad-tipp"; tipp.textContent = "In die Karte klicken, dann mit dem Mausrad zoomen"; el.appendChild(tipp); }
    tipp.classList.add("zeigen"); clearTimeout(t); t = setTimeout(() => tipp.classList.remove("zeigen"), 1400);
  }, { passive:true });
}
const MODI = {
  lawinen:{ lawinen:true, neigung:false, touren:false, schneeschuh:false, pisten:false, gebiete:false, stationen:true, wrz:false },
  touren:{ lawinen:false, neigung:true, touren:true, schneeschuh:true, pisten:false, gebiete:false, stationen:false, wrz:true },
  gebiete:{ lawinen:false, neigung:false, touren:false, schneeschuh:false, pisten:true, gebiete:true, stationen:false, wrz:false },
};
function modus(m){
  if (!MODI[m]) m = "lawinen";
  Object.assign(kart, MODI[m]); schreib("ski.ebenen", JSON.stringify(kart)); schreib("ski.modus", m);
  document.querySelectorAll("#modi [data-modus]").forEach(b => b.setAttribute("aria-pressed", b.dataset.modus === m));
  document.querySelectorAll("#kartenSchalter [data-k]").forEach(c => { c.checked = !!kart[c.dataset.k]; });
  if (KARTE){
    if (m === "touren" && KARTE.getZoom() < 11) KARTE.setZoom(11);
    if (m === "gebiete" && KARTE.getZoom() > 9.5) KARTE.setView([STO.lat - 0.35, STO.lon], 9);
    if (m === "lawinen" && KARTE.getZoom() > 10) KARTE.setZoom(9);
  }
  karte();
}
function karte(){
  if (!KARTE) return;
  EB.lawinen.clearLayers(); EB.gebiete.clearLayers(); EB.stationen.clearLayers();
  if (D.lawinen) for (const b of D.lawinen.bulletins){
    const s = stufeVon(b);
    for (const [rid, rn] of b.reg){
      const polys = D.lawinen.regionen[rid]; if (!polys) continue;
      L.polygon(polys.map(p => p.map(r => r.map(([x, y]) => [y, x]))), { pane:"lw", color:"#4a4038", weight:0.6, fillColor:ST_FARBE[s], fillOpacity:0.5 })
        .on("click", e => { L.DomEvent.stopPropagation(e); LW_REG = rid; ortWaehlen(e.latlng.lat, e.latlng.lng); })
        .bindTooltip(`${esc(rn)}: ${stufeTxt(b)}`, { sticky:true, direction:"top", className:"lw-tt" }).addTo(EB.lawinen);
    }
  }
  for (const g of SKIGEBIETE){
    const x = D.gebiete ? lohnt(g, 0) : { s:saison(g), st:9 };
    L.marker([g.lat, g.lon], { icon:L.divIcon({ className:`gm s${Math.min(x.st, 3)} ${x.s.st}`, iconSize:[24, 24], iconAnchor:[12, 12], html:`<svg viewBox="0 0 24 24"><path d="m3 19 6.5-11 3.5 6 2.5-4L21 19z"/></svg><em>${esc(g.n)}</em>` }), title:g.n })
      .bindPopup(`<div class="pop"><b>${esc(g.n)}</b><small>${g.u}–${g.o} m · ${esc(x.s.txt)}</small>${x.w ? `<div>${x.w.sonne.toFixed(1)} h Sonne · ${x.w.neu48 >= 1 ? rund(x.w.neu48) + " cm neu" : "kein Neuschnee"} · Böen ${rund(x.w.boe)} km/h</div>` : ""}
        ${(b => b ? `<div>${wann(b)} offen: <b>${b.an} von ${b.anT}</b> Anlagen${b.km != null ? `, <b>${km1(b.km)} von ${km1(b.kmT)}</b> km Pisten` : ""}</div>` : "")(bericht(g))}
        <div>${g.km ? g.km + " km Pisten · " : ""}Tageskarte ${g.dyn ? "ab " : ""}CHF ${g.preis} · Anfahrt ~${dauerTxt(anfahrt(g).min)}</div>${x.st < 9 ? `<p><b>${LOHNT[x.st]}</b>${x.gruende && x.gruende.length ? ": " + esc(x.gruende.slice(0, 3).join(", ")) : ""}</p>` : ""}</div>`).addTo(EB.gebiete);
  }
  for (const s of (D.schnee && D.schnee.stationen) || []) if (s.hs != null)
    L.marker([s.lat, s.lon], { icon:L.divIcon({ className:"sm", iconSize:[34, 18], iconAnchor:[17, 9], html:`<b>${rund(s.hs)}</b>` }), title:s.n })
      .bindPopup(`<div class="pop"><b>${esc(s.n)}</b><small>${s.alt} m · SLF · ${vor(s.t)}</small><div>Schneehöhe <b>${rund(s.hs)} cm</b>${s.d24 != null ? ` (${s.d24 > 0 ? "+" : ""}${rund(s.d24)} in 24 h)` : ""}</div>${s.ta != null ? `<div>${s.ta.toFixed(1)} °C${s.w != null ? ` · Wind ${rund(s.w)}, Böen ${rund(s.g)} km/h aus ${richtung(s.dir)}` : ""}</div>` : ""}</div>`).addTo(EB.stationen);
  for (const k of ["lawinen", "gebiete", "stationen", "pisten", ...Object.keys(WMTS)]){
    const an = !!kart[k];
    if (an && !KARTE.hasLayer(EB[k])) EB[k].addTo(KARTE);
    if (!an && KARTE.hasLayer(EB[k])) KARTE.removeLayer(EB[k]);
  }
  $("#lwLeg").hidden = !kart.lawinen;
}

/* ---------- Gelände am angetippten Punkt (Mapzen/AWS Terrain Tiles, Terrarium-Kodierung) ---------- */
const KACHEL = {};
function kachelLaden(z, x, y){
  const k = `${z}/${x}/${y}`;
  return KACHEL[k] ||= new Promise((ok, nein) => {
    const img = new Image(); img.crossOrigin = "anonymous";
    img.onload = () => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d", { willReadFrequently:true }); g.drawImage(img, 0, 0); ok(g.getImageData(0, 0, 256, 256).data); };
    img.onerror = () => { delete KACHEL[k]; nein(new Error("Gelände")); };
    img.src = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${k}.png`;
  });
}
async function gelaende(lat, lon){
  const z = 14, n = 2 ** z, px = (lon + 180) / 360 * n * 256, s = Math.sin(lat * Math.PI / 180), py = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n * 256;
  const h = async (X, Y) => { const tx = Math.floor(X / 256), ty = Math.floor(Y / 256), d = await kachelLaden(z, tx, ty), i = ((Math.floor(Y) - ty * 256) * 256 + (Math.floor(X) - tx * 256)) * 4; return d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768; };
  const m = 40075016.686 * Math.cos(lat * Math.PI / 180) / (n * 256);   /* Meter pro Pixel */
  const st = 2, [zm, l, r, o, u] = await Promise.all([h(px, py), h(px - st, py), h(px + st, py), h(px, py - st), h(px, py + st)]);
  const dx = (r - l) / (2 * st * m), dy = (u - o) / (2 * st * m);
  const neig = Math.atan(Math.hypot(dx, dy)) * 180 / Math.PI;
  /* Exposition = Richtung, in die der Hang abfällt */
  const exp = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
  return { hoehe:zm, neig, exp:neig < 3 ? null : exp };
}
const ASP_VON = g => g == null ? null : ASP[Math.round(g / 45) % 8];
/* Hang-Check nach den Faustregeln des SLF: Steilheit, Exposition und Höhe gegen das Bulletin */
function hangCheck(b, ge){
  if (!b || !ge) return null;
  const s = stufeVon(b), asp = ASP_VON(ge.exp), hm = ge.hoehe;
  const imKern = b.pr.some(p => p.typ !== "no_distinct_avalanche_problem" && p.typ !== "favourable_situation" && (!asp || !p.asp.length || p.asp.includes(asp))
    && (!p.u || /treeline/i.test(p.u) || hm >= +p.u) && (!p.o || /treeline/i.test(p.o) || hm <= +p.o));
  const n = ge.neig;
  let st = 0, txt;
  if (s >= 4){ st = n >= 30 ? 2 : n >= 25 ? 1 : 0; txt = n >= 30 ? "Steiler als 30° bei «gross»: meiden, auch Auslaufzonen." : "Bei «gross» nur flaches Gelände ohne steile Hänge darüber."; }
  else if (s === 3){ st = n >= 35 ? 2 : n >= 30 && imKern ? 2 : n >= 30 ? 1 : 0; txt = n >= 30 && imKern ? "Erheblich und Hang in der Kernzone, steiler als 30°: meiden." : n >= 35 ? "Erheblich: Hänge steiler als 35° meiden." : n >= 30 ? "Erheblich: über 30° nur mit Erfahrung, Kernzone liegt anderswo." : "Unter 30°: bei «erheblich» vergleichsweise günstig, steile Hänge darüber beachten."; }
  else if (s === 2){ st = n >= 40 ? 2 : n >= 35 && imKern ? 1 : 0; txt = n >= 35 && imKern ? "Mässig und Hang in der Kernzone, steiler als 35°: vorsichtig, einzeln fahren." : n >= 40 ? "Sehr steil (über 40°): auch bei «mässig» heikel." : "Bei «mässig» meist günstig, Kernzone des Bulletins beachten."; }
  else if (s === 1){ st = n >= 40 ? 1 : 0; txt = n >= 40 ? "Gering, aber extrem steil: Absturz und Mitreissen beachten." : "Gering: allgemein günstige Verhältnisse."; }
  else return null;
  return { st, txt, imKern, asp };
}

/* ---------- Angetippter Ort ---------- */
const ORT = { lat:null, lon:null };
async function ortWaehlen(lat, lon){
  Object.assign(ORT, { lat, lon, ge:null, prog:null });
  EB.ort && EB.ort.clearLayers();
  if (KARTE) L.circleMarker([lat, lon], { radius:7, color:"#c8452c", weight:3, fillColor:"#fff", fillOpacity:1 }).addTo(EB.ort);
  $("#ortBox").hidden = false; $("#ort").innerHTML = `<p class="leer">Wird geladen …</p>`;
  const [ge, pr] = await Promise.allSettled([gelaende(lat, lon), holen(`${OM}?latitude=${lat}&longitude=${lon}&hourly=${STO_V}&past_days=1&forecast_days=3&timezone=Europe%2FZurich&wind_speed_unit=kmh`)]);
  if (ORT.lat !== lat || ORT.lon !== lon) return;
  ORT.ge = ge.status === "fulfilled" ? ge.value : null; ORT.prog = pr.status === "fulfilled" ? pr.value : null;
  ortZeigen();
  lawinen();
}
function ortZeigen(){
  if (ORT.lat == null) return;
  const rid = regionBei(ORT.lat, ORT.lon), b = bulletinFuer(rid), ge = ORT.ge, hc = hangCheck(b, ge);
  const S = stundenAus(ORT.prog), j = S.find(x => x.t.slice(0, 13) === jetztStd()), h = tagWerte(S, heuteISO()), m = tagWerte(S, heuteISO(1));
  const vg = S.filter(x => x.t.slice(0, 13) <= jetztStd());
  const nah = stationenNah(ORT.lat, ORT.lon, 15).filter(s => s.hs != null)[0];
  $("#ort").innerHTML = `<div class="ort-k">
      <div><span class="kt">Gelände</span>${ge ? `<b>${rund(ge.hoehe)} m</b><span>Neigung <b class="neig ${ge.neig >= 35 ? "n3" : ge.neig >= 30 ? "n2" : ""}">${rund(ge.neig)}°</b>${ge.exp != null ? ` · Exposition ${ASP_DE[ASP_VON(ge.exp)]}` : ""}</span>` : `<span class="leer">nicht verfügbar</span>`}</div>
      <div><span class="kt">Lawinengefahr</span>${b ? `<b><i class="lst" style="--c:${ST_FARBE[stufeVon(b)]}">${stufeVon(b)}</i> ${stufeTxt(b).replace(/^\S+\s/, "")}</b><span>${esc(regionName(rid))}</span>` : `<span class="leer">ausserhalb der Warnregionen</span>`}</div>
      <div><span class="kt">Schnee</span>${nah ? `<b>${rund(nah.hs)} cm</b><span>gemessen ${esc(nah.n)} (${nah.alt} m)</span>` : j && j.hs != null ? `<b>${rund(j.hs * 100)} cm</b><span>Modell</span>` : "–"}<span>Neuschnee 24 h: ${rund(summe(vg.slice(-24).map(x => x.schnee)))} cm</span></div>
      <div><span class="kt">Wetter heute</span>${h ? `<b>${wetterIc(h.sonne, h.schnee)} ${h.sonne.toFixed(1)} h Sonne</b><span>Nullgrad ${Math.round(h.nullg / 50) * 50} m · Wind 3000 m ${rund(h.w70)} km/h</span>` : "–"}${m ? `<span>Morgen: ${sonneTxt(m.sonne)}${m.schnee >= 1 ? `, ${rund(m.schnee)} cm Schnee` : ""}</span>` : ""}</div>
    </div>
    ${hc ? `<p class="hc s${hc.st}"><b>Hang-Check:</b> ${esc(hc.txt)}${hc.imKern ? " Exposition und Höhe liegen in der Kernzone des Bulletins." : ""}</p>` : ""}
    <div class="ort-l"><button type="button" class="sto-knopf" id="ortAlsSto">Als Standort setzen</button>
      <a href="https://map.geo.admin.ch/?lang=de&topic=ech&layers=ch.swisstopo-karto.skitouren,ch.swisstopo.hangneigung-ueber_30&bgLayer=ch.swisstopo.pixelkarte-farbe-winter&lat=${ORT.lat.toFixed(5)}&lon=${ORT.lon.toFixed(5)}&zoom=9" target="_blank" rel="noopener">swisstopo ↗</a>
      <a href="https://www.skitourenguru.ch/" target="_blank" rel="noopener">Skitourenguru ↗</a>
      <a href="https://www.sac-cas.ch/de/huetten-und-touren/sac-tourenportal/" target="_blank" rel="noopener">SAC-Tourenportal ↗</a></div>
    <p class="hinweis">Neigung aus einem Geländemodell (~10 m Raster), Hang-Check nach den Faustregeln des SLF. Ersetzt keine eigene Beurteilung vor Ort.</p>`;
}

/* ---------- Reiter ---------- */
function reiter(id){
  if (!document.querySelector(`[data-panel="${id}"]`)) id = "lage";
  document.querySelectorAll("[data-panel]").forEach(p => { p.hidden = p.dataset.panel !== id; });
  document.querySelectorAll("#reiter [data-tab]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === id));
  schreib("ski.reiter", id);
  if (id === "lage" && KARTE) setTimeout(() => KARTE.invalidateSize(), 0);
}

/* ---------- Start ---------- */
function start(){
  $("#inhalt").hidden = false;
  $("#stand0").textContent = STAND;
  $("#neu").addEventListener("click", laden);
  $("#reiter").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) reiter(b.dataset.tab); });
  $("#lage").addEventListener("click", e => { const b = e.target.closest(".kachel"); if (!b) return; const z = b.dataset.ziel;
    if (z === "karte") $(".karte-box").scrollIntoView({ behavior:"smooth", block:"start" });
    else if (z){ reiter(z); window.scrollTo({ top:0, behavior:"smooth" }); } });
  $("#stoFav").addEventListener("click", e => { const b = e.target.closest("[data-fav]"); if (!b) return; const g = SKIGEBIETE.find(x => x.id === b.dataset.fav); if (g) standortSetzen({ n:g.n, lat:g.lat, lon:g.lon }); });
  $("#stoForm").addEventListener("submit", e => { e.preventDefault(); standortSuchen($("#stoFeld").value); });
  $("#stoIch").addEventListener("click", () => { if (!navigator.geolocation) return; $("#stoTreffer").innerHTML = `<p class="leer">Standort wird bestimmt …</p>`;
    navigator.geolocation.getCurrentPosition(p => standortSetzen({ n:"Mein Standort", lat:p.coords.latitude, lon:p.coords.longitude }), () => { $("#stoTreffer").innerHTML = `<p class="leer">Standort nicht freigegeben.</p>`; }, { timeout:10000 }); });
  $("#stoStd").addEventListener("click", () => standortSetzen(STO_STANDARD));
  document.querySelectorAll("#kartenSchalter [data-k]").forEach(c => { c.checked = !!kart[c.dataset.k]; });
  $("#kartenSchalter").addEventListener("change", e => { const c = e.target.closest("[data-k]"); if (!c) return; kart[c.dataset.k] = c.checked; schreib("ski.ebenen", JSON.stringify(kart)); karte(); });
  $("#modi").addEventListener("click", e => { const b = e.target.closest("[data-modus]"); if (b) modus(b.dataset.modus); });
  $("#grundWahl").addEventListener("click", e => { const b = e.target.closest("[data-grund]"); if (b) grund(b.dataset.grund); });
  $("#lwListe").addEventListener("click", e => { const b = e.target.closest("[data-lwreg]"); if (!b) return; LW_REG = b.dataset.lwreg; lawinen(); $("#lwOrt").scrollIntoView({ behavior:"smooth", block:"start" }); });
  $("#gebTage").addEventListener("click", e => { const b = e.target.closest("[data-gt]"); if (!b) return; GEB_TAG = +b.dataset.gt; gebiete(); });
  $("#gebListe").addEventListener("click", e => {
    if (e.target.closest("#gebMehr")){ GEB_ALLE = !GEB_ALLE; gebiete(); return; }
    const b = e.target.closest("[data-geb]"); if (!b) return; const g = SKIGEBIETE.find(x => x.id === b.dataset.geb);
    reiter("lage"); modus("gebiete"); $(".karte-box").scrollIntoView({ behavior:"smooth", block:"start" }); setTimeout(() => KARTE && KARTE.flyTo([g.lat, g.lon], 12, { duration:0.8 }), 300);
  });
  $("#matrix").addEventListener("click", e => { const b = e.target.closest("[data-mg]"); if (!b) return; GEB_TAG = +b.dataset.mt; gebiete(); reiter("gebiete"); window.scrollTo({ top:0 }); });
  $("#stFilter").addEventListener("change", e => { if (e.target.id === "stSel"){ ST_F = e.target.value; schreib("ski.stfilter", ST_F); stationen(); } });
  $("#ort").addEventListener("click", e => { if (e.target.closest("#ortAlsSto")) standortSetzen({ n:"Gewählter Ort", lat:ORT.lat, lon:ORT.lon }); });
  standortKopf();
  kartenStart();
  modus(lies("ski.modus") || "lawinen");
  reiter(lies("ski.reiter") || "lage");
  laden();
  const faellig = () => Date.now() >= naechsteViertel();
  setInterval(() => { if (faellig()) laden(); else stand(); }, 20000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && faellig()) laden(); });
}
tuer();
