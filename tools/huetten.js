/* Hütten, Biwakschachteln und Schutzhütten der Schweiz aus OpenStreetMap (Overpass, gratis, ODbL)
   → site/biwak/huetten.json. Läuft beim Veröffentlichen höchstens einmal pro Woche
   (siehe deploy.yml); sonst bleibt die eingecheckte Datei. Fehler stoppen nichts. */
const fs = require("fs");
const ZIEL = "site/biwak/huetten.json";
/* Rechteck um die Schweiz (schneller als die Landesfläche), danach grob auf die Schweiz und die Grenzgebiete beschränkt */
const Q = `[out:json][timeout:180][bbox:45.8,5.9,47.85,10.55];
(nwr["tourism"="alpine_hut"];
 nwr["tourism"="wilderness_hut"];
 nwr["amenity"="shelter"]["shelter_type"~"^(basic_hut|lean_to)$"];);
out tags center;`;
const SERVER = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"];
const zahl = v => { const m = String(v || "").replace(",", ".").match(/\d+(\.\d+)?/); return m ? Math.round(+m[0]) : null; };
const ja = v => /^(yes|true|1)$/i.test(String(v || ""));
(async () => {
  let j = null;
  for (const s of [...SERVER, ...SERVER]){
    try{
      const r = await fetch(s, { method:"POST", body:"data=" + encodeURIComponent(Q), headers:{ "content-type":"application/x-www-form-urlencoded", "user-agent":"pipoamchoche.ch Biwak-Seite (statisch, wöchentlich)" } });
      if (!r.ok) throw new Error(r.status);
      j = await r.json(); if (j.elements && j.elements.length > 200) break;
    }catch(e){ console.log("Overpass", s, "fehlgeschlagen:", e.message); }
  }
  if (!j || !j.elements || j.elements.length < 200){ console.log("Keine Hütten geholt, alte Datei bleibt."); return; }
  const h = [];
  for (const e of j.elements){
    const t = e.tags || {}, lat = e.lat ?? (e.center && e.center.lat), lon = e.lon ?? (e.center && e.center.lon);
    if (lat == null || lon == null) continue;
    if (/^(private|no)$/.test(t.access || "")) continue;
    if (/^(disused|abandoned)/.test(Object.keys(t).join(" "))) continue;
    const art = t.tourism === "alpine_hut" ? "h" : t.tourism === "wilderness_hut" ? "b" : "s";
    const n = t.name || t["name:de"] || "";
    if (!n && art === "s") continue;           /* namenlose Unterstände weglassen */
    const o = { n:n.replace(/^["«»]+|["«»]+$/g, "").trim() || (art === "b" ? "Biwak ohne Namen" : "Hütte ohne Namen"), a:art, lat:+lat.toFixed(5), lon:+lon.toFixed(5) };
    const ele = zahl(t.ele); if (ele) o.e = ele;
    if (t.operator) o.op = t.operator.slice(0, 80);
    const web = t.website || t["contact:website"] || t.url; if (web && /^https?:\/\//.test(web)) o.w = web.slice(0, 200);
    const tel = t.phone || t["contact:phone"]; if (tel) o.tel = tel.split(";")[0].trim().slice(0, 30);
    const bet = zahl(t.beds || t.capacity); if (bet) o.b = bet;
    if (ja(t.winter_room)) o.wr = 1;
    if (t.opening_hours) o.oh = t.opening_hours.slice(0, 60);
    if (ja(t.fireplace)) o.f = 1;
    if (t.fee) o.fee = ja(t.fee) ? 1 : 0;
    if (/sac/i.test(t.operator || "") || /sac/i.test(t["operator:short"] || "")) o.sac = 1;
    h.push(o);
  }
  h.sort((a, b) => a.n.localeCompare(b.n, "de"));
  const aus = { stand:new Date().toISOString().slice(0, 10), quelle:"© OpenStreetMap-Mitwirkende (ODbL)", huetten:h };
  fs.mkdirSync("site/biwak", { recursive:true });
  fs.writeFileSync(ZIEL, JSON.stringify(aus));
  const z = h.reduce((m, x) => (m[x.a] = (m[x.a] || 0) + 1, m), {});
  console.log("Hütten geschrieben:", h.length, JSON.stringify(z), Math.round(fs.statSync(ZIEL).size / 1024) + " KB");
})();
