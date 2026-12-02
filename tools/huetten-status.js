/* Hüttenstatus (bewartet / unbewartet / geschlossen, freie Plätze) von hut-reservation.org
   (Reservationssystem von SAC, DAV, ÖAV, AVS; öffentliche Abfragen ohne Anmeldung) → site/biwak/huetten-status.json.
   Hüttenverzeichnis (IDs) höchstens wöchentlich neu, Status höchstens alle 3 Stunden (siehe tools/huetten.sh).
   Sanft: eine Anfrage nach der anderen, kurze Pause dazwischen. Fehler stoppen nichts. */
const fs = require("fs");
const ZIEL = "site/biwak/huetten-status.json", VERZ = "site/biwak/huetten-verzeichnis.json";
const B = "https://www.hut-reservation.org/api/v1/reservation/";
const pause = ms => new Promise(r => setTimeout(r, ms));
const holen = async u => { try{ const r = await fetch(u, { headers:{ "user-agent":"pipoamchoche.ch Biwak-Seite (statisch)", accept:"application/json" } }); return r.ok ? r.json() : null; }catch(e){ return null; } };
const alt = (f, tage) => { try{ return Date.now() - Date.parse(JSON.parse(fs.readFileSync(f)).stand) > tage * 864e5; }catch(e){ return true; } };
(async () => {
  fs.mkdirSync("site/biwak", { recursive:true });
  /* 1. Verzeichnis: IDs durchgehen, bis 60 hintereinander fehlen */
  if (alt(VERZ, 7) || process.argv.includes("--alles")){
    const h = []; let leer = 0;
    for (let id = 1; leer < 60 && id < 3000; id++){
      const j = await holen(B + "hutInfo/" + id); await pause(120);
      if (!j || !j.hutId){ leer++; continue; } leer = 0;
      const [lat, lon] = String(j.coordinates || "").split(",").map(Number);
      if (!isFinite(lat) || !isFinite(lon)) continue;
      if (lat < 45.7 || lat > 47.9 || lon < 5.8 || lon > 10.6) continue;   /* Schweiz und Grenzgebiet */
      h.push({ id:j.hutId, n:j.hutName, lat, lon, e:parseInt(j.altitude) || null, w:j.hutWebsite || null, b:parseInt(j.totalBedsInfo) || null, land:j.tenantCountry, offen:!!j.hutUnlocked });
    }
    if (h.length > 30) fs.writeFileSync(VERZ, JSON.stringify({ stand:new Date().toISOString(), huetten:h }));
    console.log("Verzeichnis:", h.length, "Hütten");
  }
  let V; try{ V = JSON.parse(fs.readFileSync(VERZ)).huetten; }catch(e){ console.log("Kein Verzeichnis"); return; }
  /* 2. Status der nächsten 7 Tage je Hütte */
  if (!alt(ZIEL, 3 / 24) && !process.argv.includes("--alles")){ console.log("Status noch frisch"); return; }
  const aus = [];
  for (const x of V){
    const a = await holen(B + "getHutAvailability?hutId=" + x.id + "&step=WIZARD"); await pause(150);
    if (!Array.isArray(a)) continue;
    aus.push({ ...x, tage:a.slice(0, 7).map(t => ({ d:String(t.date).slice(0, 10), s:t.hutStatus, f:t.freeBeds ?? null, p:t.totalSleepingPlaces ?? null })) });
  }
  if (aus.length > 30){ fs.writeFileSync(ZIEL, JSON.stringify({ stand:new Date().toISOString(), quelle:"hut-reservation.org", huetten:aus })); }
  const z = {}; for (const x of aus){ const s = x.tage[0] && x.tage[0].s; z[s] = (z[s] || 0) + 1; }
  console.log("Status:", aus.length, JSON.stringify(z));
})();
