/* Privater Biwak- und Hütten-Bereich (Pipo 2026-12-02): gleich aufgebaut wie «Pipo am fliegen».
   Quellen (alle gratis):
   - Open-Meteo: Prognose für die Nacht am Standort (Temperatur auf Standorthöhe, Wind, Niederschlag, Gewitter)
   - OpenStreetMap (Overpass, beim Veröffentlichen höchstens wöchentlich geholt): Hütten, Biwaks, Schutzhütten → huetten.json
   - swisstopo: Karten, Ortssuche; BAFU: Schutzgebiete; RainViewer: Regenradar
   Das Passwort ist nur eine Türe (statische Website); im Code steht nur die SHA-256-Prüfsumme. */
import { angemeldetFrei } from "../konto/frei.js?v=1";

const PW_HASH = "b66a94c62ee64294172ed9efb24fbac108d17a48ce20b23c8b54fa80a127edbd";
const PW_SALZ = "pipoamchoche-biwak:";
const OK_KEY = "biwak.ok";
const ALLE = 30 * 60 * 1000;

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const rund = v => v == null || isNaN(v) ? "–" : Math.round(v);
const lies = k => { try{ return localStorage.getItem(k); }catch(e){ return null; } };
const schreib = (k, v) => { try{ localStorage.setItem(k, v); }catch(e){} };
const liesSitz = k => { try{ return sessionStorage.getItem(k); }catch(e){ return null; } };
const schreibSitz = (k, v) => { try{ sessionStorage.setItem(k, v); }catch(e){} };
const liesJson = (k, std) => { try{ const v = JSON.parse(lies(k)); return v == null ? std : v; }catch(e){ return std; } };

/* ---------- Passwort (gilt nur für die laufende Sitzung, wie beim Fliegen) ---------- */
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

/* ---------- Hilfen ---------- */
const RICHT = ["N","NNO","NO","ONO","O","OSO","SO","SSO","S","SSW","SW","WSW","W","WNW","NW","NNW"];
const richtung = d => d == null || isNaN(d) ? "–" : RICHT[Math.round(((d % 360) + 360) % 360 / 22.5) % 16];
const windKl = v => v == null || isNaN(v) ? "w0" : v < 6.5 ? "ws" : v < 14.5 ? "w1" : v < 24.5 ? "w2" : v < 30.5 ? "w3" : v < 36.5 ? "w4" : "w5";
const pfeil = (d, v, gr = 18) => d == null || isNaN(d) ? `<span class="pf leer" style="width:${gr}px;height:${gr}px"></span>` :
  `<svg class="pf ${windKl(v)}" width="${gr}" height="${gr}" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${(d + 180) % 360}deg)"><path d="M12 2.5 19.5 21 12 16.2 4.5 21z"/></svg>`;
const grad = v => v == null || isNaN(v) ? "–" : String(Math.round(v)).replace("-", "−");
const hm = ms => new Date(ms).toLocaleTimeString("de-CH", { hour:"2-digit", minute:"2-digit", timeZone:"Europe/Zurich" });
const km = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; };
const kmTxt = d => d < 10 ? d.toFixed(1).replace(".", ",") + " km" : Math.round(d) + " km";
const AMPEL = ["gut", "aufpassen", "eher nicht"];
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
/* Ortszeit-Schlüssel «2026-12-02T18» und Tagesname */
const tagName = (iso, i) => i === 0 ? "Heute" : i === 1 ? "Morgen" : new Date(iso + "T12:00").toLocaleDateString("de-CH", { weekday:"short", day:"numeric", month:"numeric" });
const wtag = iso => new Date(iso + "T12:00").toLocaleDateString("de-CH", { weekday:"short" });

/* Mondphase (mittlere synodische Periode, auf etwa einen halben Tag genau) */
function mond(ms){
  const s = 29.530588853, a = (((ms - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % s + s) % s;
  const hell = Math.round((1 - Math.cos(2 * Math.PI * a / s)) / 2 * 100);
  const n = a < 1.5 || a > s - 1.5 ? "Neumond" : a < 6.4 ? "zunehmende Sichel" : a < 8.4 ? "erstes Viertel" : a < 13.3 ? "zunehmender Mond"
    : a < 16.3 ? "Vollmond" : a < 21.1 ? "abnehmender Mond" : a < 23.1 ? "letztes Viertel" : "abnehmende Sichel";
  return { alter:a, hell, n };
}

/* ---------- Zustand ---------- */
const STO_STANDARD = { n:"St. Gallen", lat:47.4245, lon:9.3767 };
const STO = (() => { const o = liesJson("biwak.standort", null); return o && isFinite(o.lat) && isFinite(o.lon) && o.n ? o : { ...STO_STANDARD }; })();
let FAV = liesJson("biwak.fav", []); if (!Array.isArray(FAV)) FAV = [];
const D = { p:null, favP:null, h:[], hStand:"", radar:null, zeit:0 };
let nachtWahl = 0, hFilter = lies("biwak.hfilter") || "alle", hMehr = 60;

/* ---------- Daten ---------- */
const HV = ["temperature_2m","apparent_temperature","dew_point_2m","relative_humidity_2m","precipitation","precipitation_probability","snowfall",
  "weather_code","cloud_cover","cloud_cover_low","wind_speed_10m","wind_gusts_10m","wind_direction_10m","cape","freezing_level_height","visibility"].join(",");
const omUrl = (lat, lon, ele, tage = 7) => `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}${ele ? `&elevation=${ele}` : ""}&hourly=${HV}&daily=sunrise,sunset&past_days=1&forecast_days=${tage}&timezone=Europe%2FZurich&wind_speed_unit=kmh`;
async function prognose(){
  D.p = await holen(omUrl(STO.lat, STO.lon, STO.ele));
}
/* Favoriten in einem Abruf (Open-Meteo kann mehrere Orte auf einmal) */
async function favPrognose(){
  if (!FAV.length){ D.favP = []; return; }
  const j = await holen(`https://api.open-meteo.com/v1/forecast?latitude=${FAV.map(f => f.lat).join(",")}&longitude=${FAV.map(f => f.lon).join(",")}&elevation=${FAV.map(f => f.ele || "nan").join(",")}&hourly=${HV}&daily=sunrise,sunset&past_days=1&forecast_days=3&timezone=Europe%2FZurich&wind_speed_unit=kmh`);
  D.favP = Array.isArray(j) ? j : [j];
}
async function huetten(){
  const [j, st, sac] = await Promise.all([holen("huetten.json?v=" + Math.floor(Date.now() / 864e5)), holen("huetten-status.json?v=" + Math.floor(Date.now() / 36e5)).catch(() => null), holen("sac-huetten.json?v=" + Math.floor(Date.now() / 864e5)).catch(() => null)]);
  D.h = j.huetten || []; D.hStand = j.stand || "";
  /* Status aus dem Reservationssystem (hut-reservation.org) der passenden OSM-Hütte zuordnen (Prüfung 2026-12-02):
     zuerst gleicher Namenskern bis 40 km (einige Koordinaten im Reservationssystem sind falsch, z. B. Blüemlisalphütte 33 km daneben → OSM-Lage gilt),
     sonst nur sehr nahe (150 m); Testeinträge weglassen; sonst als eigene Hütte ergänzen */
  D.resStand = st && st.stand || "";
  const kern = D.kern = n => norm(n).replace(/hutte|huette|cabane|capanna|rifugio|chamanna|camona|refuge|berghaus|biwak|bivacco|\b(sac|cas|des|de|du|la|le|da|di|d|del|alp|alpe)\b|[^a-z ]/g, " ").split(/\s+/).filter(w => w.length > 2);
  for (const r of (st && st.huetten) || []){
    if (/^(zzz|test)/i.test(r.n)) continue;
    const kr = kern(r.n);
    let best = null, bd = 40;
    for (const h of D.h) if (h.a !== "s" && kern(h.n).some(w => kr.includes(w))){ const d = km(r.lat, r.lon, h.lat, h.lon); if (d < bd){ bd = d; best = h; } }
    if (!best){ bd = 0.15; for (const h of D.h) if (h.a !== "s"){ const d = km(r.lat, r.lon, h.lat, h.lon); if (d < bd){ bd = d; best = h; } } }
    if (!best){ best = { n:r.n, a:"h", lat:r.lat, lon:r.lon, e:r.e, w:r.w, b:r.b }; D.h.push(best); }
    if (best.res) continue;
    best.res = { id:r.id, tage:r.tage }; if (!best.b && r.b) best.b = r.b; if (!best.w && r.w) best.w = r.w;
  }
  /* SAC-Tourenportal: Bewartung und Schutzraum je Monat (zum Gegenprüfen). Zuordnung über den Namenskern,
     bei mehreren Treffern die SAC-Hütte (OSM operator SAC) mit der passendsten Höhe */
  for (const x of (sac && sac.huetten) || []){
    const kx = kern(x.n); if (!kx.length) continue;
    const tr = D.h.filter(h => h.a !== "s" && !h.sacK && kern(h.n).some(w => kx.includes(w)) && (!h.res || true));
    if (!tr.length) continue;
    tr.sort((a, b) => (b.sac || 0) - (a.sac || 0) || Math.abs((a.e || 9999) - (x.e || 0)) - Math.abs((b.e || 9999) - (x.e || 0)));
    const h = tr[0]; if (x.e && h.e && Math.abs(h.e - x.e) > 150) continue;
    h.sacK = { id:x.id, bew:x.bew, schutz:x.schutz };
  }
}
/* Offen oder nicht an einem Datum (JJJJ-MM-TT):
   1. Reservationssystem (bewartet / unbewartet / geschlossen, freie Plätze), 2. Biwaks immer offen,
   3. Öffnungszeiten aus OpenStreetMap (Monate wie «Jun-Sep»), sonst unbekannt */
const MON = { jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11 };
/* Nur eindeutige Saisonangaben aus OpenStreetMap übernehmen (z. B. «Jun-Sep», «Jun 15-Oct 15», «May-Oct Mo-Su; Nov-Apr closed»);
   alles andere (Wochentage, Uhrzeiten, Text, Jahreszahlen, «Jan-Jan») gilt als unbekannt (Prüfung 2026-12-02) */
function ohMonate(oh){
  const t = String(oh || "").toLowerCase().trim();
  if (/^(24\/7|jan\s*-\s*dec(\s+mo-su)?|jan\s*1\s*-\s*dec\s*31)$/.test(t)) return { ganz:true };
  const M = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)";
  const m = t.match(new RegExp(`^${M}\\s*(\\d{1,2})?\\s*-\\s*${M}\\s*(\\d{1,2})?(\\s+(mo-su|open)(,ph)?(\\s+sunrise-sunset)?)?(\\s*;\\s*${M}\\s*(\\d{1,2})?\\s*-\\s*${M}\\s*(\\d{1,2})?\\s+(closed|off))?$`));
  if (!m || m[1] === m[3] && !m[2]) return null;
  return { von:[MON[m[1]], +(m[2] || 1)], bis:[MON[m[3]], +(m[4] || 31)] };
}
/* Offen oder nicht an einem Datum (JJJJ-MM-TT), immer gegengeprüft (Pipo 2026-12-02 «immer gegenchecken»):
   Quellen: Reservationssystem (tagesgenau), SAC-Tourenportal (Monat: bewartet / teilweise / zu, Schutzraum), OpenStreetMap (Saison).
   Massgebend ist die genaueste Quelle; widersprechen sich zwei, steht ein Warnzeichen mit der Erklärung. */
function offen(h, datum){
  const q = [];   /* { quelle, bew:true|false|null (null = teilweise), schutz:true|false|undefined, txt } */
  if (h.res){
    const t = h.res.tage.find(x => x.d === datum);
    if (t){
      if (t.s === "SERVICED") q.push({ quelle:"Reservation", bew:true, txt:t.f != null ? `bewartet, ${t.f} frei` : "bewartet", f:t.f });
      else if (t.s === "UNSERVICED") q.push({ quelle:"Reservation", bew:false, schutz:true, txt:"nicht bewartet, Winterraum offen", f:t.f });
      else if (t.s === "CLOSED") q.push({ quelle:"Reservation", bew:false, txt:"nicht bewartet" });
    }
  }
  if (h.sacK){
    const m = new Date(datum + "T12:00").getMonth(), b = h.sacK.bew[m], sz = h.sacK.schutz ? h.sacK.schutz[m] : null;
    q.push({ quelle:"SAC", bew:b === "o" ? true : b === "z" ? false : null, schutz:sz === "o" ? true : sz === "z" ? false : undefined,
      txt:b === "o" ? "bewartet" : b === "t" ? "teilweise bewartet" : "nicht bewartet" });
  }
  const o = ohMonate(h.oh);
  if (o){
    let drin = true;
    if (!o.ganz){ const d = new Date(datum + "T12:00"), x = d.getMonth() * 100 + d.getDate(), a = o.von[0] * 100 + o.von[1], b = o.bis[0] * 100 + o.bis[1]; drin = a <= b ? x >= a && x <= b : x >= a || x <= b; }
    q.push({ quelle:"OSM", bew:drin, txt:drin ? "in der Saison" : "ausser Saison" });
  }
  if (!q.length){
    if (h.a === "b") return { k:"immer", txt:"unbewartet, immer offen", q };
    if (h.wr) return { k:"unbew", txt:"Winterraum vorhanden (laut OSM)", q };
    return { k:"?", txt:"offen? unbekannt", q };
  }
  /* Reservation meldet für Biwaks und Winter oft «bewartet» als Standard; der SAC-Kalender wird von den Hütten gepflegt.
     Widersprechen sich die beiden, gilt der SAC (Warnzeichen bleibt). */
  const sacQ = q.find(x => x.quelle === "SAC");
  const haupt = q[0].quelle === "Reservation" && sacQ && sacQ.bew !== null && q[0].bew !== null && sacQ.bew !== q[0].bew ? sacQ : q[0];
  /* Schutzraum / Winterraum: Reservation oder SAC */
  const schutz = q.find(x => x.schutz !== undefined && x.schutz !== null);
  let k, txt;
  if (haupt.bew === true){ k = "bew"; txt = haupt.txt; }
  else if (haupt.bew === null){ k = "bew"; txt = "teilweise bewartet" + (schutz && schutz.schutz ? ", Schutzraum offen" : ""); }
  else if (schutz && schutz.schutz){ k = "unbew"; txt = "nicht bewartet, " + (h.res && haupt.quelle === "Reservation" && haupt.schutz ? "Winterraum offen" : "Schutzraum offen"); }
  else if (schutz && schutz.schutz === false){ k = "zu"; txt = "geschlossen, kein Schutzraum"; }
  else if (h.wr){ k = "unbew"; txt = "nicht bewartet, Winterraum"; }
  else { k = "nb"; txt = "nicht bewartet, Winterraum prüfen"; }
  /* Gegenprüfung: Quellen mit klarer Aussage vergleichen (SAC «teilweise» passt zu beidem) */
  const klar = q.filter(x => x.bew !== null), stark = klar.filter(x => x.quelle !== "OSM");
  /* Stimmen Reservation und SAC überein, zählt eine veraltete OSM-Angabe nicht als Widerspruch */
  const basis = stark.length >= 2 ? stark : klar;
  const wid = basis.filter(x => x.bew !== basis[0].bew);
  const check = q.length < 2 ? "nur eine Quelle" : wid.length ? "Widerspruch" : "geprüft";
  const detail = q.map(x => `${x.quelle}: ${x.txt}`).join(" · ");
  /* Reservation und SAC widersprechen sich: nichts behaupten, als unklar markieren */
  if (wid.length && stark.length >= 2){ k = "?"; txt = "unklar, Quellen widersprechen sich"; }
  return { k, txt, q, check, detail, f:haupt.f };
}
const datumIn = n => new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Zurich" }).format(new Date(Date.now() + n * 864e5));
const ofSpan = o => `<span class="of of-${o.k === "?" ? "x" : o.k}" title="${esc(o.detail || o.txt)}">${o.check === "Widerspruch" ? "! " : o.check === "geprüft" ? "✓ " : ""}${esc(o.txt)}</span>`;
const offenBadge = h => { const o = offen(h, datumIn(0)); return o.k === "?" && o.check !== "Widerspruch" ? "" : ofSpan(o); };
async function radar(){
  const j = await holen("https://api.rainviewer.com/public/weather-maps.json");
  D.radar = { host:j.host, frames:(j.radar && j.radar.past) || [] };
}
async function laden(){
  $("#neu").classList.add("dreht");
  radar().then(karte).catch(() => {});   /* Radar kommt nach, die Seite wartet nicht darauf */
  await Promise.allSettled([prognose(), favPrognose(), D.h.length ? null : huetten()]);
  D.zeit = Date.now();
  $("#neu").classList.remove("dreht");
  alles();
}
/* ---------- Beste Hütte für morgen Nacht (Pipo 2026-12-02) ----------
   Hütten und Biwaks bis 50 km vom Standort, die morgen offen sind (geschlossene fallen weg),
   Wetter der Nacht für jede Hütte auf ihrer Höhe (ein Open-Meteo-Abruf für alle), dann die ruhigste Nacht. */
let BESTE = null, BESTE_KEY = "";
async function besteLaden(){
  const key = `${STO.lat},${STO.lon},${D.h.length},${datumIn(1)},${Math.floor(Date.now() / ALLE)}`;
  if (key === BESTE_KEY) return; BESTE_KEY = key;
  const morgen = datumIn(1);
  const kand = D.h.filter(h => h.a !== "s").map(h => ({ h, d:km(STO.lat, STO.lon, h.lat, h.lon), o:offen(h, morgen) }))
    .filter(x => x.d <= 50 && x.o.k !== "zu" && !(x.o.f === 0 && (x.o.k === "bew" || x.o.k === "unbew"))).sort((a, b) => a.d - b.d).slice(0, 40);
  if (!kand.length){ BESTE = []; return; }
  try{
    const j = await holen(`https://api.open-meteo.com/v1/forecast?latitude=${kand.map(x => x.h.lat).join(",")}&longitude=${kand.map(x => x.h.lon).join(",")}&elevation=${kand.map(x => x.h.e || "nan").join(",")}&hourly=${HV}&daily=sunrise,sunset&past_days=1&forecast_days=3&timezone=Europe%2FZurich&wind_speed_unit=kmh`);
    const arr = Array.isArray(j) ? j : [j];
    BESTE = kand.map((x, i) => ({ ...x, n:naechteAus(arr[i]).find(y => y.datum === morgen) })).filter(x => x.n).map(x => ({ ...x,
      punkte:x.n.st * 100 + (x.n.wolken || 0) / 4 + Math.max(0, -5 - x.n.tmin) * 2 + Math.max(0, x.n.gmax - 20) / 2 + x.d / 10 - (x.o.k === "bew" ? 6 : x.o.k === "?" || x.o.k === "nb" ? -4 : 0) + (/ohne Namen/.test(x.h.n) ? 15 : 0) }))
      .sort((a, b) => a.punkte - b.punkte);
  }catch(e){ BESTE = null; }
}
function besteZeigen(){
  const box = $("#beste");
  if (!BESTE){ box.innerHTML = `<p class="leer">Vorschlag wird berechnet …</p>`; return; }
  if (!BESTE.length){ box.innerHTML = `<p class="leer">Keine offene Hütte bis 50 km vom Standort gefunden.</p>`; return; }
  const z = (x, i) => `<div class="bh${i === 0 ? " erste" : ""}" data-h="${D.h.indexOf(x.h)}">
      <span class="bh-r">${i + 1}</span>
      <span class="bh-n"><b>${esc(x.h.n)}</b><small>${x.h.e ? x.h.e + " m · " : ""}${kmTxt(x.d)} · ${ofSpan(x.o)}</small></span>
      <span class="bh-w s${x.n.st}"><i class="amp"></i><span>${AMPEL[x.n.st]} · ${grad(x.n.tmin)} °C · Böen ${rund(x.n.gmax)} · ${wolkenTxt(x.n.wolken)}${x.n.gr.length ? `<small>${esc(x.n.gr.slice(0, 2).join(", "))}</small>` : ""}</span></span>
      <span class="hz-k"><button type="button" class="sto-knopf" data-hk="karte">Karte</button><button type="button" class="sto-knopf" data-hk="wetter">Wetter</button></span></div>`;
  box.innerHTML = BESTE.slice(0, 3).map(z).join("") + `<p class="hinweis">Morgen Nacht (${wtag(datumIn(1))}), Hütten und Biwaks bis 50 km von ${esc(STO.n)}, die offen sind. Bewertet nach Ampel, Wolken, Kälte, Wind und Weg.</p>`;
}
function alles(){
  besteZeigen(); besteLaden().then(besteZeigen);
  standortKopf(); lage(); favZeichnen(); naechte(); naechteStunden(); nahe(); hListe(); packliste(); karte(); stand();
}
function stand(){
  $("#stand").innerHTML = D.p ? `Prognose von <b>${hm(D.zeit)}</b>` : `<span class="fehl">Prognose gerade nicht erreichbar</span>`;
}

/* ---------- Nächte auswerten ---------- */
/* Eine Nacht = Sonnenuntergang bis Sonnenaufgang. Gibt die Stunden und Kennzahlen zurück. */
function naechteAus(p){
  if (!p || !p.hourly || !p.daily) return [];
  const H = p.hourly;
  const off = (p.utc_offset_seconds || 0) * 1000, lokal = t => Date.parse(t + ":00Z") - off;   /* richtige Zeitpunkte */
  const zeiten = H.time.map(lokal);
  const su = p.daily.sunset.map(lokal), sa = p.daily.sunrise.map(lokal), tage = p.daily.time;
  const jetzt = Date.now(), aus = [];
  for (let i = 0; i < tage.length - 1; i++){
    const von = su[i], bis = sa[i + 1];
    if (bis < jetzt) continue;
    const idx = []; zeiten.forEach((z, k) => { if (z >= von - 1800e3 && z <= bis) idx.push(k); });
    if (idx.length < 6) continue;
    const w = k => idx.map(i2 => H[k][i2]).filter(v => v != null);
    const mn = a => a.length ? Math.min(...a) : null, mx = a => a.length ? Math.max(...a) : null, sm = a => a.reduce((s, v) => s + v, 0), mi = a => a.length ? sm(a) / a.length : null;
    /* Gewitter: auch den Abend vorher (16 Uhr bis Sonnenuntergang) anschauen, da steht man schon am Platz */
    const abend = []; zeiten.forEach((z, k) => { if (z >= von - 3 * 3600e3 && z < von) abend.push(k); });
    const capeA = mx([...abend, ...idx].map(k => H.cape[k]).filter(v => v != null));
    const codes = [...abend, ...idx].map(k => H.weather_code[k]);
    const tmin = mn(w("temperature_2m")), kIdx = idx.find(k => H.temperature_2m[k] === tmin);
    const spread = mn(idx.map(k => H.temperature_2m[k] - H.dew_point_2m[k]).filter(v => !isNaN(v)));
    const gmax = mx(w("wind_gusts_10m")), gIdx = idx.find(k => H.wind_gusts_10m[k] === gmax);
    const n = {
      datum:tage[i], von, bis, idx,
      tmin, tminZeit:kIdx != null ? zeiten[kIdx] : null, gef:mn(w("apparent_temperature")),
      wmax:mx(w("wind_speed_10m")), gmax, gDir:gIdx != null ? H.wind_direction_10m[gIdx] : null,
      regen:sm(w("precipitation")), schnee:sm(w("snowfall")), pp:mx(w("precipitation_probability")),
      wolken:mi(w("cloud_cover")), tief:mi(w("cloud_cover_low")), nebel:idx.filter(k => H.visibility && H.visibility[k] != null && H.visibility[k] < 1000).length,
      cape:capeA, gewitter:codes.some(c => c >= 95), nullgrad:mn(w("freezing_level_height")), spread,
      feucht:mx(w("relative_humidity_2m"))
    };
    Object.assign(n, bewerten(n));
    aus.push(n);
  }
  return aus;
}
/* Ampel für eine Nacht (grob, ohne Gewähr): 0 gut, 1 aufpassen, 2 eher nicht */
function bewerten(n){
  const gr = []; let st = 0;
  const auf = (s, t) => { st = Math.max(st, s); gr.push(t); };
  if (n.gewitter || n.cape >= 1000) auf(2, "Gewittergefahr");
  else if (n.cape >= 400) auf(1, "Gewitter möglich");
  if (n.gmax >= 60 || n.wmax >= 40) auf(2, `Sturmböen ${rund(n.gmax)} km/h`);
  else if (n.gmax >= 40 || n.wmax >= 25) auf(1, `Böen ${rund(n.gmax)} km/h`);
  if (n.schnee >= 10) auf(2, `${rund(n.schnee)} cm Neuschnee`);
  else if (n.schnee >= 1) auf(1, `${rund(n.schnee)} cm Neuschnee`);
  if (n.regen >= 10 && n.schnee < 1) auf(2, `${rund(n.regen)} mm Regen`);
  else if (n.regen >= 1.5 && n.schnee < 1) auf(1, `${n.regen.toFixed(1).replace(".", ",")} mm Regen`);
  else if (n.pp >= 60 && n.regen < 1.5 && n.schnee < 1) auf(1, `Regen möglich (${rund(n.pp)} %)`);
  if (n.tmin <= -20) auf(2, `sehr kalt (${grad(n.tmin)} °C)`);
  else if (n.tmin <= -8) auf(1, `kalt (${grad(n.tmin)} °C)`);
  if (n.nebel >= 4) gr.push("Nebel");
  return { st, gr };
}
const wolkenTxt = c => c == null ? "–" : c < 20 ? "sternenklar" : c < 50 ? "teils klar" : c < 80 ? "meist bewölkt" : "bedeckt";
const capeTxt = c => c == null ? "–" : c < 100 ? "keine Gefahr" : c < 400 ? "kaum" : c < 1000 ? "möglich" : "wahrscheinlich";

/* ---------- Übersicht: 8 Kacheln ---------- */
function lage(){
  const N = naechteAus(D.p), n = N[0], m2 = N[1];
  if (!n){ $("#lage").innerHTML = `<p class="leer">${D.p ? "Keine Nacht in der Prognose." : "Prognose wird geladen …"}</p>`; $("#morgen").hidden = true; return; }
  const k = (titel, wert, txt, st = 0, ziel = "naechte") => `<button type="button" class="kachel s${st}" data-ziel="${ziel}"><span class="kt">${titel}</span><b>${wert}</b><span class="kx">${txt}</span></button>`;
  const nachtJetzt = Date.now() >= n.von;
  const titelN = nachtJetzt ? "Biwak diese Nacht" : "Biwak heute Nacht";
  const mo = mond((n.von + n.bis) / 2);
  const tSt = n.tmin <= -20 ? 2 : n.tmin <= -8 ? 1 : 0;
  const wSt = n.gmax >= 60 || n.wmax >= 40 ? 2 : n.gmax >= 40 || n.wmax >= 25 ? 1 : 0;
  const nSt = n.schnee >= 10 || n.regen >= 10 ? 2 : n.schnee >= 1 || n.regen >= 1.5 ? 1 : 0;
  const gSt = n.gewitter || n.cape >= 1000 ? 2 : n.cape >= 400 ? 1 : 0;
  const reif = n.tmin <= 0 && n.spread != null && n.spread < 2;
  $("#lage").innerHTML =
    k(titelN, AMPEL[n.st], `${n.gr.length ? esc(n.gr.slice(0, 3).join(", ")) : "ruhige Nacht"}<small>${hm(n.von)} bis ${hm(n.bis)} Uhr${m2 ? ` · nächste Nacht: ${AMPEL[m2.st]}` : ""}</small>`, n.st) +
    k("Tiefste Temperatur", `${grad(n.tmin)} °C`, `gefühlt ${grad(n.gef)} °C<small>${n.tminZeit ? `um ${hm(n.tminZeit)} Uhr · ` : ""}auf ${rund(D.p.elevation)} m</small>`, tSt) +
    k("Wind in der Nacht", `${pfeil(n.gDir, n.gmax, 22)} ${rund(n.gmax)} km/h`, `Böen aus ${richtung(n.gDir)}<small>Mittelwind bis ${rund(n.wmax)} km/h</small>`, wSt) +
    k("Niederschlag", n.schnee >= 0.5 ? `${rund(n.schnee)} cm Schnee` : `${n.regen.toFixed(1).replace(".", ",")} mm`, `${n.pp != null ? `Wahrscheinlichkeit bis ${rund(n.pp)} %` : ""}<small>${n.schnee >= 0.5 && n.regen >= 0.1 ? `${n.regen.toFixed(1).replace(".", ",")} mm Wasser · ` : ""}ganze Nacht</small>`, nSt) +
    k("Gewitter", capeTxt(n.cape), `ab 3 Std. vor Sonnenuntergang<small>CAPE bis ${rund(n.cape)} J/kg${n.gewitter ? " · Gewitter in der Prognose" : ""}</small>`, gSt) +
    k("Nullgradgrenze", n.nullgrad != null ? Math.round(n.nullgrad / 50) * 50 + " m" : "–", `${n.tmin <= 0 ? "Frost am Zelt" : "kein Frost"}<small>${reif ? "Reif am Zelt wahrscheinlich" : n.spread != null && n.spread < 2 ? "Tau am Zelt wahrscheinlich" : "wenig Kondenswasser"}</small>`, 0) +
    k("Sternenhimmel", wolkenTxt(n.wolken), `${rund(n.wolken)} % Wolken im Mittel<small>${n.nebel >= 2 ? "zeitweise Nebel" : n.tief > 60 ? "tiefe Wolken, eventuell Nebel" : "kein Nebel erwartet"}</small>`, 0) +
    k("Sonne und Mond", `${hm(n.von)} – ${hm(n.bis)}`, `Sonnenuntergang – Sonnenaufgang<small>${esc(mo.n)}, ${mo.hell} % beleuchtet</small>`, 0);
  const rest = N.slice(1, 5);
  $("#morgen").hidden = !rest.length;
  $("#morgen").innerHTML = `<b>Nächste Nächte:</b> ` + rest.map(x => `<span class="mz-k s${x.st}"><i class="amp"></i>${wtag(x.datum)} ${grad(x.tmin)}°</span>`).join(" ");
}

/* ---------- Favoriten (selbst gemerkte Orte) ---------- */
const gleich = (a, b) => Math.abs(a.lat - b.lat) < 0.002 && Math.abs(a.lon - b.lon) < 0.002;
function favZeichnen(){
  const box = $("#stoFav"), merk = $("#stoMerk");
  const drin = FAV.some(f => gleich(f, STO));
  merk.textContent = drin ? "★ Gemerkt" : "☆ Merken";
  merk.title = drin ? "Aus den Favoriten entfernen" : "Diesen Standort merken";
  if (!FAV.length){ box.innerHTML = `<span class="fav-t">Favoriten</span><span class="fav-leer">Mit «☆ Merken» Lieblingsplätze speichern.</span>`; return; }
  box.innerHTML = `<span class="fav-t">Favoriten heute Nacht</span>` + FAV.map((f, i) => {
    let st = "x", gr = ""; try{ const n = D.favP && naechteAus(D.favP[i])[0]; if (n){ st = n.st; gr = `${AMPEL[n.st]}, ${grad(n.tmin)} °C${n.gr.length ? ": " + n.gr.slice(0, 2).join(", ") : ""}`; } }catch(e){}
    return `<button type="button" class="fav${gleich(f, STO) ? " an" : ""}" data-fav="${i}" title="${esc(gr || f.n)}"><i class="s${st}"></i>${esc(f.n)}</button>`;
  }).join("");
}
function merken(){
  const i = FAV.findIndex(f => gleich(f, STO));
  if (i >= 0) FAV.splice(i, 1); else FAV.push({ n:STO.n, lat:STO.lat, lon:STO.lon, ele:STO.ele || null });
  schreib("biwak.fav", JSON.stringify(FAV));
  favZeichnen(); favPrognose().then(favZeichnen).catch(() => {});
}

/* ---------- Standort ---------- */
function standortKopf(){
  $("#stoName").textContent = STO.n; $("#titelOrt").textContent = STO.n; $("#nOrt").textContent = STO.n;
  const e = STO.ele || (D.p && D.p.elevation);
  $("#stoHoehe").textContent = e ? `${Math.round(e)} m ü. M.` : "";
}
async function standortSetzen(o){
  Object.assign(STO, { n:o.n, lat:+(+o.lat).toFixed(5), lon:+(+o.lon).toFixed(5), ele:o.ele || null });
  schreib("biwak.standort", JSON.stringify(STO));
  $("#stoTreffer").innerHTML = ""; $("#stoFeld").value = ""; standortKopf(); favZeichnen();
  $("#lage").classList.add("laedt");
  try{ await prognose(); }catch(e){ D.p = null; }
  $("#lage").classList.remove("laedt");
  D.zeit = Date.now(); nachtWahl = 0;
  alles();
  if (KARTE) KARTE.flyTo([STO.lat, STO.lon], Math.max(KARTE.getZoom(), 11), { duration:0.8 });
}
/* Suche: zuerst passende Hütten aus der Liste, dann Orte und Berge von swisstopo */
const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
async function standortSuchen(text){
  const box = $("#stoTreffer"), q = text.trim();
  if (!q){ box.innerHTML = ""; return; }
  box.innerHTML = `<p class="leer">Suche …</p>`;
  const nq = norm(q);
  const hut = D.h.filter(h => norm(h.n).includes(nq)).sort((a, b) => norm(a.n).indexOf(nq) - norm(b.n).indexOf(nq) || (a.a === "s") - (b.a === "s")).slice(0, 4)
    .map(h => ({ n:h.n, lat:h.lat, lon:h.lon, ele:h.e, zeig:`${ART[h.a].kurz} ${h.n}${h.e ? ` (${h.e} m)` : ""}` }));
  let orte = [];
  try{
    const j = await holen(`https://api3.geo.admin.ch/rest/services/api/SearchServer?type=locations&origins=gg25,gazetteer&limit=20&sr=4326&lang=de&searchText=${encodeURIComponent(q)}`);
    const OK = /^(|Ort|Gipfel|Hauptgipfel|Alpiner Gipfel|Haupthügel|Hügel|Felskopf|Grat|Pass|Aussichtspunkt|Gebiet|Flurname swisstopo|Tal|Alp|See|Gletscher|Hütte|Unterkunft)$/i;
    for (const r of j.results || []){
      const a = r.attrs; if (!a || !isFinite(a.lat) || !isFinite(a.lon)) continue;
      const art = ((a.label.match(/<i>(.*?)<\/i>/) || [])[1] || "").trim();
      if (a.origin !== "gg25" && !OK.test(art)) continue;
      const name = ((a.label.match(/<b>([\s\S]*?)<\/b>/) || [])[1] || a.label).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().replace(/\s*\((?:[A-Z]{2},?)+\)$/, "");
      const kt = (a.label.match(/\(([A-Z]{2})\)/) || [])[1] || "";
      if ([...hut, ...orte].some(y => y.n.toLowerCase() === name.toLowerCase() && km(y.lat, y.lon, a.lat, a.lon) < 3)) continue;
      orte.push({ n:name, lat:a.lat, lon:a.lon, zeig:`${name}${kt ? ` (${kt})` : ""}${art && art !== "Ort" ? ` · ${art}` : ""}` });
      if (orte.length >= 5) break;
    }
  }catch(e){}
  const t = [...hut, ...orte];
  box.innerHTML = t.length ? t.map((x, i) => `<button type="button" data-sto="${i}">${esc(x.zeig)}</button>`).join("") : `<p class="leer">Nichts gefunden.</p>`;
  box.onclick = e => { const b = e.target.closest("[data-sto]"); if (b) standortSetzen(t[+b.dataset.sto]); };
}

/* ---------- Hütten ---------- */
const ART = {
  h:{ n:"Berghütte", kurz:"⌂", farbe:"#b8432f" },
  b:{ n:"Biwak / Winterraum", kurz:"△", farbe:"#d98a1c" },
  s:{ n:"Schutzhütte", kurz:"▢", farbe:"#7a6a58" }
};
const mapLink = h => `https://map.geo.admin.ch/?lang=de&swisssearch=${encodeURIComponent(h.lat + "," + h.lon)}&zoom=10`;
function hInfo(h){
  const t = [ART[h.a].n];
  if (h.e) t.push(`${h.e} m`);
  if (h.b) t.push(`${h.b} Plätze`);
  if (h.wr) t.push("Winterraum");
  if (h.sac) t.push("SAC");
  return t;
}
function hZeile(h, d){
  return `<div class="hz-z" data-h="${D.h.indexOf(h)}">
    <i class="hz-a" style="--c:${ART[h.a].farbe}"></i>
    <span class="hz-n"><b>${esc(h.n)} ${h.a !== "s" ? offenBadge(h) : ""}</b><small>${esc(hInfo(h).join(" · "))}${h.op && !h.sac ? ` · ${esc(h.op)}` : ""}${(() => { if (h.a === "s") return ""; const o = offen(h, datumIn(0)); return o.check === "Widerspruch" ? `<br><span class="of-wid">Achtung: ${esc(o.detail)}</span>` : ""; })()}</small></span>
    <span class="hz-d">${d != null ? kmTxt(d) : ""}</span>
    <span class="hz-k"><button type="button" class="sto-knopf" data-hk="karte">Karte</button><button type="button" class="sto-knopf" data-hk="wetter">Wetter</button>${h.w ? `<a class="sto-knopf" href="${esc(h.w)}" target="_blank" rel="noopener">Website</a>` : ""}</span>
  </div>`;
}
function nahe(){
  if (!D.h.length){ $("#nahe").innerHTML = `<p class="leer">Hüttenliste nicht verfügbar.</p>`; return; }
  const l = D.h.filter(h => h.a !== "s").map(h => ({ h, d:km(STO.lat, STO.lon, h.lat, h.lon) })).sort((a, b) => a.d - b.d).slice(0, 8);
  $("#nahe").innerHTML = l.map(x => hZeile(x.h, x.d)).join("") + `<p class="hinweis">Luftlinie vom Standort. Alle Hütten im Reiter «Hütten».</p>`;
}
const FILTER = [["alle", "Alle"], ["offen", "Heute offen"], ["h", "Berghütten"], ["b", "Biwaks"], ["s", "Schutzhütten"], ["sac", "SAC"], ["wr", "mit Winterraum"]];
function hListe(){
  $("#hFilter").innerHTML = FILTER.map(([k, n]) => `<button type="button" data-hf="${k}" aria-pressed="${k === hFilter}">${n}</button>`).join("");
  const q = norm($("#hFeld").value.trim());
  const heute = datumIn(0);
  const l = D.h.filter(h => hFilter === "alle" || (hFilter === "offen" ? h.a !== "s" && ["bew", "unbew", "immer"].includes(offen(h, heute).k) : hFilter === "sac" ? h.sac : hFilter === "wr" ? h.wr : h.a === hFilter))
    .filter(h => !q || norm(h.n).includes(q) || norm(h.op || "").includes(q))
    .map(h => ({ h, d:km(STO.lat, STO.lon, h.lat, h.lon) })).sort((a, b) => a.d - b.d);
  $("#hInfo").textContent = D.h.length ? `${l.length} Einträge, nach Entfernung von ${STO.n} sortiert. Daten aus OpenStreetMap${D.hStand ? ", Stand " + new Date(D.hStand).toLocaleDateString("de-CH") : ""}. Bewartet / Schutzraum: Reservationssystem der Alpenvereine, SAC-Tourenportal und OpenStreetMap werden gegeneinander geprüft: ✓ = Quellen stimmen überein, ! = Widerspruch (vorher anrufen). Fahre mit der Maus über die Angabe oder tippe auf die Hütte für die Einzelheiten.` : "";
  $("#hListe").innerHTML = l.length ? l.slice(0, hMehr).map(x => hZeile(x.h, x.d)).join("") + (l.length > hMehr ? `<button type="button" class="sto-knopf h-mehr" id="hMehr">Weitere ${Math.min(60, l.length - hMehr)} zeigen</button>` : "") : `<p class="leer">${D.h.length ? "Keine Hütte gefunden." : "Hüttenliste nicht verfügbar."}</p>`;
}
function hPopup(h){
  const t = hInfo(h);
  const o0 = offen(h, datumIn(0)), o1 = offen(h, datumIn(1));
  return `<div class="pop"><b>${esc(h.n)}</b><small>${esc(t.join(" · "))}</small>
    ${h.a !== "s" ? `<div>Heute: ${ofSpan(o0)}<br>Morgen: ${ofSpan(o1)}</div>${o0.detail ? `<small>${o0.check === "Widerspruch" ? "Achtung: Quellen widersprechen sich, vorher anrufen. " : o0.check === "geprüft" ? "✓ Quellen stimmen überein. " : ""}${esc(o0.detail)}</small>` : ""}` : ""}
    ${h.op ? `<div>${esc(h.op)}</div>` : ""}
    ${h.oh ? `<div>Offen: ${esc(h.oh)}</div>` : ""}
    <div class="pop-l">${h.sacK ? `<a href="https://www.sac-cas.ch/de/huetten-und-touren/sac-tourenportal/${h.sacK.id}/" target="_blank" rel="noopener">SAC</a>` : ""}${h.res ? `<a href="https://www.hut-reservation.org/reservation/book-hut/${h.res.id}/wizard" target="_blank" rel="noopener">Reservieren</a>` : ""}${h.w ? `<a href="${esc(h.w)}" target="_blank" rel="noopener">Website</a>` : ""}${h.tel ? `<a href="tel:${esc(h.tel.replace(/\s+/g, ""))}">${esc(h.tel)}</a>` : ""}<a href="${mapLink(h)}" target="_blank" rel="noopener">swisstopo</a></div>
    <button type="button" class="pop-ort" data-hw="${D.h.indexOf(h)}">Biwakwetter hier</button></div>`;
}
function hZeigen(h){
  reiter("lage");
  if (!KARTE) return;
  const typ = h.a; if (!kart[typ]){ kart[typ] = true; document.querySelector(`[data-k="${typ}"]`).checked = true; karte(); }
  document.querySelector(".karte-box").scrollIntoView({ behavior:"smooth", block:"center" });
  KARTE.setView([h.lat, h.lon], 13);
  L.popup().setLatLng([h.lat, h.lon]).setContent(hPopup(h)).openOn(KARTE);
}

/* ---------- Nächte ---------- */
function naechte(){
  const N = naechteAus(D.p);
  if (!N.length){ $("#naechte").innerHTML = `<p class="leer">${D.p ? "Keine Nächte in der Prognose." : "Prognose wird geladen …"}</p>`; return; }
  const z = (titel, f) => `<tr><th>${titel}</th>${N.map(f).join("")}</tr>`;
  $("#naechte").innerHTML = `<table><thead><tr><th></th>${N.map((n, i) => `<th>${i === 0 && Date.now() >= n.von ? "Jetzt" : tagName(n.datum, D.p.daily.time.indexOf(n.datum) - 1)}</th>`).join("")}</tr></thead><tbody>` +
    z("Biwak", (n, i) => `<td><button type="button" class="mz s${n.st}" data-nw="${i}" title="${esc(AMPEL[n.st] + (n.gr.length ? ": " + n.gr.join(", ") : ""))}"><span class="amp"></span><b>${AMPEL[n.st]}</b></button></td>`) +
    z("Tiefstwert", n => `<td>${grad(n.tmin)} °C</td>`) +
    z("Gefühlt", n => `<td>${grad(n.gef)} °C</td>`) +
    z("Böen", n => `<td><b class="${windKl(n.gmax)}">${rund(n.gmax)}</b> km/h</td>`) +
    z("Regen", n => `<td>${n.regen.toFixed(1).replace(".", ",")} mm</td>`) +
    z("Schnee", n => `<td>${n.schnee >= 0.5 ? rund(n.schnee) + " cm" : "–"}</td>`) +
    z("Gewitter", n => `<td>${capeTxt(n.cape)}</td>`) +
    z("Wolken", n => `<td>${wolkenTxt(n.wolken)}</td>`) +
    z("Mond", n => `<td>${mond((n.von + n.bis) / 2).hell} %</td>`) +
    `</tbody></table>`;
}
function naechteStunden(){
  const N = naechteAus(D.p);
  if (!N.length){ $("#nWahl").innerHTML = ""; $("#nStd").innerHTML = ""; return; }
  if (nachtWahl >= N.length) nachtWahl = 0;
  $("#nWahl").innerHTML = N.map((n, i) => `<button type="button" data-nw="${i}" aria-pressed="${i === nachtWahl}">${wtag(n.datum)}</button>`).join("");
  const n = N[nachtWahl], H = D.p.hourly;
  $("#nStd").innerHTML = `<div class="h kopf"><span>Uhr</span><span></span><span>°C</span><span>km/h</span><span>mm</span></div>` + n.idx.map(k => {
    const t = H.time[k].slice(11, 13), r = H.snowfall[k] >= 0.1 ? `${(+H.snowfall[k]).toFixed(1).replace(".", ",")} cm` : H.precipitation[k] >= 0.1 ? (+H.precipitation[k]).toFixed(1).replace(".", ",") : "";
    return `<div class="h" title="${esc(`${t} Uhr: ${H.temperature_2m[k]} °C, Wind ${rund(H.wind_speed_10m[k])} km/h, Böen ${rund(H.wind_gusts_10m[k])} km/h aus ${richtung(H.wind_direction_10m[k])}, Wolken ${rund(H.cloud_cover[k])} %`)}"><span class="hz">${t}</span>${pfeil(H.wind_direction_10m[k], H.wind_gusts_10m[k], 16)}<span>${grad(H.temperature_2m[k])}</span><span class="${windKl(H.wind_gusts_10m[k])}">${rund(H.wind_gusts_10m[k])}</span><span class="hr">${r}</span></div>`;
  }).join("");
}

/* ---------- Packliste ---------- */
const PACK = [
  ["Schlafen", [["Zelt (mit Heringen)", "z"], ["Biwaksack", "b"], ["Schlafmatte", "zb"], ["Schlafsack", "zbh"], ["Hüttenschlafsack", "h"], ["Kopfkissen oder Stuffsack", "zb"], ["Zweite Isomatte (Schaum) unter 0 °C", "zb", 0]]],
  ["Kleidung", [["Daunenjacke", "zbh"], ["Mütze und Handschuhe", "zbh"], ["Warme Socken für die Nacht", "zbh"], ["Regenjacke und -hose", "zbh"], ["Ersatzwäsche", "zbh"], ["Daunenschuhe oder Hüttenfinken", "zb", -5]]],
  ["Kochen und Wasser", [["Kocher und Gas (Winter: Wintergas)", "zb"], ["Topf, Löffel, Tasse", "zb"], ["Feuerzeug (zwei)", "zb"], ["Wasserfilter oder Tabletten", "zb"], ["Trinkflasche, nachts in den Schlafsack", "zbh"], ["Thermosflasche", "zbh", 0], ["Abendessen und Frühstück", "zb"], ["Snacks", "zbh"]]],
  ["Sicherheit", [["Stirnlampe und Ersatzbatterie", "zbh"], ["Erste-Hilfe-Set", "zbh"], ["Handy, Powerbank, Rega-App", "zbh"], ["Karte oder Offline-Karte", "zbh"], ["Rettungsdecke", "zbh"], ["LVS, Schaufel, Sonde (Winter)", "zbh", -1]]],
  ["Sonstiges", [["Abfallsack (alles wieder mitnehmen)", "zbh"], ["Toilettenpapier und Schaufel", "zb"], ["Sonnencreme und Sonnenbrille", "zbh"], ["Bargeld für die Hütte", "h"], ["Mitgliederausweis SAC", "h"], ["Ohrstöpsel", "h"]]]
];
const PART = [["z", "Zelt"], ["b", "Biwaksack"], ["h", "Hütte"]];
function packliste(){
  const art = lies("biwak.packart") || "z", hak = liesJson("biwak.pack", {});
  const N = naechteAus(D.p), n = N[nachtWahl] || N[0], t = n ? n.tmin : 10;
  $("#pArt").innerHTML = PART.map(([k, x]) => `<button type="button" data-pa="${k}" aria-pressed="${k === art}">${x}</button>`).join("");
  $("#pListe").innerHTML = (n ? `<p class="p-temp">Tiefstwert ${n === N[0] ? "der nächsten Nacht" : "am " + wtag(n.datum)}: <b>${grad(t)} °C</b> auf ${rund(D.p.elevation)} m${t <= 0 ? " · Schlafsack mit Komforttemperatur darunter wählen" : ""}</p>` : "") +
    PACK.map(([g, l]) => {
      const it = l.filter(([x, a, bis]) => a.includes(art) && (bis == null || t <= bis));
      return it.length ? `<div class="p-gr"><h3>${g}</h3>${it.map(([x]) => `<label><input type="checkbox" data-p="${esc(x)}"${hak[x] ? " checked" : ""}> ${esc(x)}</label>`).join("")}</div>` : "";
    }).join("");
}

/* ---------- Karte ---------- */
const kart = Object.assign({ h:true, b:true, s:false, radar:true, wrz:true, jagd:true, np:false, moor:false, auen:false, natur:false, wander:false, hang:false, ski:false },
  liesJson("biwak.ebenen", {}));
const WMTS = { wrz:"ch.bafu.wrz-wildruhezonen_portal", jagd:"ch.bafu.bundesinventare-jagdbanngebiete", np:"ch.bafu.schutzgebiete-schweizerischer_nationalpark",
  moor:"ch.bafu.bundesinventare-moorlandschaften", auen:"ch.bafu.bundesinventare-auen", wander:"ch.swisstopo.swisstlm3d-wanderwege",
  hang:"ch.swisstopo.hangneigung-ueber_30", ski:"ch.swisstopo-karto.skitouren" };
const GRUND = { grau:["ch.swisstopo.pixelkarte-grau", "jpeg"], farbe:["ch.swisstopo.pixelkarte-farbe", "jpeg"], luft:["ch.swisstopo.swissimage", "jpeg"] };
let KARTE = null, GR = null, STO_M = null, radarAn = false;
const EB = {};
function kartenStart(){
  if (!window.L || KARTE) return;
  KARTE = L.map("karte", { zoomSnap:0.5, scrollWheelZoom:false, minZoom:7, maxZoom:17, maxBounds:[[45.2, 5.0], [48.4, 11.4]], attributionControl:false, preferCanvas:true })
    .fitBounds([[45.82, 5.96], [47.81, 10.49]]);
  radErstNachKlick(KARTE);
  EB.radar = L.tileLayer("", { maxNativeZoom:7, maxZoom:17, opacity:0.6, className:"radar" });
  for (const [k, id] of Object.entries(WMTS))
    EB[k] = L.tileLayer(`https://wmts.geo.admin.ch/1.0.0/${id}/default/current/3857/{z}/{x}/{y}.png`, { maxZoom:17, maxNativeZoom:k === "wander" || k === "hang" ? 18 : 16, opacity:k === "wander" ? 0.9 : 0.6 });
  for (const a of Object.keys(ART)) EB[a] = L.layerGroup();
  KARTE.on("click", e => {
    L.popup().setLatLng(e.latlng).setContent(`<div class="pop"><b>Gewählter Ort</b><small>${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)}</small><button type="button" class="pop-ort" data-lat="${e.latlng.lat}" data-lon="${e.latlng.lng}">Biwakwetter hier</button></div>`).openOn(KARTE);
  });
  const Knopf = L.Control.extend({ options:{ position:"topleft" }, onAdd(){
    const d = L.DomUtil.create("div", "leaflet-bar kknopf");
    d.innerHTML = `<a href="#" role="button" data-kk="voll" title="Vollbild" aria-label="Vollbild"><svg class="ic" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></a><a href="#" role="button" data-kk="ich" title="Mein Standort" aria-label="Mein Standort"><svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg></a>`;
    L.DomEvent.disableClickPropagation(d);
    d.addEventListener("click", e => { const a = e.target.closest("[data-kk]"); if (!a) return; e.preventDefault();
      if (a.dataset.kk === "voll"){ document.querySelector(".karte-box").classList.toggle("voll"); document.body.classList.toggle("kvoll"); setTimeout(() => KARTE.invalidateSize(), 50); }
      else if (navigator.geolocation) navigator.geolocation.getCurrentPosition(p => KARTE.setView([p.coords.latitude, p.coords.longitude], 13), () => {}, { timeout:10000 });
    });
    return d; } });
  new Knopf().addTo(KARTE);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("kvoll")){ document.querySelector(".karte-box").classList.remove("voll"); document.body.classList.remove("kvoll"); setTimeout(() => KARTE.invalidateSize(), 50); } });
  KARTE.on("zoomend", () => { const z = KARTE.getZoom(); for (const a of Object.keys(ART)) EB[a].eachLayer(m => m.setRadius(rad(a, z))); });
  modus(lies("biwak.modus") && GRUND[lies("biwak.modus")] ? lies("biwak.modus") : "grau");
}
const rad = (a, z) => (a === "s" ? 2.5 : 3.5) + Math.max(0, z - 9) * (a === "s" ? 0.6 : 0.9);
function modus(m){
  if (!KARTE) return;
  if (GR) KARTE.removeLayer(GR);
  const [id, fmt] = GRUND[m];
  GR = L.tileLayer(`https://wmts.geo.admin.ch/1.0.0/${id}/default/current/3857/{z}/{x}/{y}.${fmt}`, { maxZoom:17, maxNativeZoom:m === "luft" ? 19 : 18, className:m === "grau" ? "grund" : "" }).addTo(KARTE);
  GR.bringToBack();
  document.querySelectorAll("#modi [data-modus]").forEach(b => b.setAttribute("aria-pressed", b.dataset.modus === m));
  schreib("biwak.modus", m);
}
let hGez = false;
function karte(){
  if (!KARTE) return;
  if (!hGez && D.h.length){
    hGez = true;
    const z = KARTE.getZoom();
    for (const h of D.h)
      L.circleMarker([h.lat, h.lon], { radius:rad(h.a, z), color:"#fff", weight:1.2, fillColor:ART[h.a].farbe, fillOpacity:0.95 })
        .bindTooltip(esc(h.n) + (h.e ? ` · ${h.e} m` : ""), { direction:"top", offset:[0, -4] })
        .bindPopup(() => hPopup(h)).addTo(EB[h.a]);
  }
  if (STO_M) STO_M.remove();
  STO_M = L.marker([STO.lat, STO.lon], { icon:L.divIcon({ className:"sto-zelt", iconSize:[30, 30], iconAnchor:[15, 26],
    html:`<svg viewBox="0 0 24 24"><path d="M3 20 12 5l9 15z" fill="#2b2724" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 9.5 9.8 20h4.4z" fill="#e9a882"/></svg>` }), zIndexOffset:1000, title:STO.n }).addTo(KARTE);
  for (const k of ["radar", ...Object.keys(ART), ...Object.keys(WMTS)]){
    const an = kart[k] && (k !== "radar" || (D.radar && D.radar.frames.length));
    if (an && !KARTE.hasLayer(EB[k])) EB[k].addTo(KARTE);
    if (!an && KARTE.hasLayer(EB[k])) KARTE.removeLayer(EB[k]);
  }
  if (D.radar && D.radar.frames.length){ const f = D.radar.frames[D.radar.frames.length - 1]; EB.radar.setUrl(`${D.radar.host}${f.path}/256/{z}/{x}/{y}/2/1_1.png`); }
  if (!radarAn){ radarAn = true; KARTE.setView([STO.lat, STO.lon], 10); }
}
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

/* ---------- Reiter ---------- */
function reiter(id){
  if (!document.querySelector(`[data-panel="${id}"]`)) id = "lage";
  document.querySelectorAll("[data-panel]").forEach(p => { p.hidden = p.dataset.panel !== id; });
  document.querySelectorAll("#reiter [data-tab]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === id));
  schreib("biwak.reiter", id);
  if (id === "lage" && KARTE) setTimeout(() => KARTE.invalidateSize(), 0);
}

function start(){
  $("#inhalt").hidden = false;
  $("#neu").addEventListener("click", laden);
  $("#reiter").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) reiter(b.dataset.tab); });
  $("#lage").addEventListener("click", e => { const b = e.target.closest(".kachel"); if (b){ reiter(b.dataset.ziel); window.scrollTo({ top:0, behavior:"smooth" }); } });
  $("#morgen").addEventListener("click", () => reiter("naechte"));
  $("#naechte").addEventListener("click", e => { const b = e.target.closest("[data-nw]"); if (b){ nachtWahl = +b.dataset.nw; naechteStunden(); packliste(); $("#nStd").scrollIntoView({ behavior:"smooth", block:"center" }); } });
  $("#nWahl").addEventListener("click", e => { const b = e.target.closest("[data-nw]"); if (b){ nachtWahl = +b.dataset.nw; naechteStunden(); packliste(); } });
  $("#stoForm").addEventListener("submit", e => { e.preventDefault(); standortSuchen($("#stoFeld").value); });
  $("#stoIch").addEventListener("click", () => { if (!navigator.geolocation) return; $("#stoTreffer").innerHTML = `<p class="leer">Standort wird bestimmt …</p>`;
    navigator.geolocation.getCurrentPosition(p => standortSetzen({ n:"Mein Standort", lat:p.coords.latitude, lon:p.coords.longitude }), () => { $("#stoTreffer").innerHTML = `<p class="leer">Standort nicht freigegeben.</p>`; }, { timeout:10000 }); });
  $("#stoMerk").addEventListener("click", merken);
  $("#stoFav").addEventListener("click", e => { const b = e.target.closest("[data-fav]"); if (b) standortSetzen(FAV[+b.dataset.fav]); });
  document.querySelectorAll("#kartenSchalter [data-k]").forEach(c => { c.checked = !!kart[c.dataset.k]; });
  $("#kartenSchalter").addEventListener("change", e => { const c = e.target.closest("[data-k]"); if (!c) return; kart[c.dataset.k] = c.checked; schreib("biwak.ebenen", JSON.stringify(kart)); karte(); });
  $("#modi").addEventListener("click", e => { const b = e.target.closest("[data-modus]"); if (b) modus(b.dataset.modus); });
  /* Hütten-Liste: Karte / Wetter / Filter / Suche */
  const hKlick = e => { const k = e.target.closest("[data-hk]"); if (!k) return; const h = D.h[+k.closest("[data-h]").dataset.h]; if (!h) return;
    if (k.dataset.hk === "karte") hZeigen(h); else { reiter("lage"); window.scrollTo({ top:0, behavior:"smooth" }); standortSetzen({ n:h.n, lat:h.lat, lon:h.lon, ele:h.e }); } };
  $("#nahe").addEventListener("click", hKlick);
  $("#beste").addEventListener("click", hKlick);
  $("#hListe").addEventListener("click", e => { if (e.target.id === "hMehr"){ hMehr += 60; hListe(); return; } hKlick(e); });
  $("#hFilter").addEventListener("click", e => { const b = e.target.closest("[data-hf]"); if (!b) return; hFilter = b.dataset.hf; schreib("biwak.hfilter", hFilter); hMehr = 60; hListe(); });
  $("#hFeld").addEventListener("input", () => { hMehr = 60; hListe(); });
  $("#hSuch").addEventListener("submit", e => e.preventDefault());
  /* Popups auf der Karte */
  document.addEventListener("click", e => {
    const b = e.target.closest(".pop-ort"); if (!b) return;
    if (KARTE) KARTE.closePopup();
    if (b.dataset.hw != null){ const h = D.h[+b.dataset.hw]; if (h) standortSetzen({ n:h.n, lat:h.lat, lon:h.lon, ele:h.e }); }
    else standortSetzen({ n:"Gewählter Ort", lat:+b.dataset.lat, lon:+b.dataset.lon });
    window.scrollTo({ top:0, behavior:"smooth" });
  });
  /* Packliste */
  $("#pArt").addEventListener("click", e => { const b = e.target.closest("[data-pa]"); if (b){ schreib("biwak.packart", b.dataset.pa); packliste(); } });
  $("#pListe").addEventListener("change", e => { const c = e.target.closest("[data-p]"); if (!c) return; const hak = liesJson("biwak.pack", {}); if (c.checked) hak[c.dataset.p] = 1; else delete hak[c.dataset.p]; schreib("biwak.pack", JSON.stringify(hak)); });
  $("#pReset").addEventListener("click", () => { schreib("biwak.pack", "{}"); packliste(); });
  standortKopf(); favZeichnen();
  kartenStart();
  reiter(lies("biwak.reiter") || "lage");
  laden();
  setInterval(() => { if (Date.now() - D.zeit >= ALLE) laden(); }, 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - D.zeit >= ALLE) laden(); });
}
tuer();
