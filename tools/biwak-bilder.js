const { chromium } = require("playwright");
const fs = require("fs");
function om(url){
  const u = new URL(url); const lats = u.searchParams.get("latitude").split(",");
  const one = (lat) => {
    const now = new Date(); const d0 = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1));
    const days = +u.searchParams.get("forecast_days") + 1; const time = [], H = {};
    const v = u.searchParams.get("hourly").split(","); v.forEach(k => H[k] = []);
    for (let h = 0; h < days * 24; h++){
      const t = new Date(d0.getTime() + h * 3600e3); time.push(t.toISOString().slice(0, 13) + ":00");
      const hr = h % 24, day = Math.floor(h / 24);
      H.temperature_2m.push(+(-3 + 5 * Math.sin((hr - 9) / 24 * 2 * Math.PI) - day).toFixed(1));
      H.apparent_temperature.push(+(-7 + 5 * Math.sin((hr - 9) / 24 * 2 * Math.PI) - day).toFixed(1));
      H.dew_point_2m.push(-6); H.relative_humidity_2m.push(80); H.precipitation.push(day === 3 && hr > 18 ? 0.8 : 0);
      H.precipitation_probability.push(day === 3 ? 70 : 10); H.snowfall.push(day === 4 && hr > 18 ? 1.2 : 0);
      H.weather_code.push(day === 5 ? 95 : 1); H.cloud_cover.push(day * 15 % 100); H.cloud_cover_low.push(10);
      H.wind_speed_10m.push(8 + day * 4); H.wind_gusts_10m.push(18 + day * 9); H.wind_direction_10m.push(250);
      H.cape.push(day === 5 ? 1200 : 20); H.freezing_level_height.push(1800); H.visibility.push(20000);
    }
    const dt = [], sr = [], ss = [];
    for (let i = 0; i < days; i++){ const d = new Date(d0.getTime() + i * 864e5).toISOString().slice(0, 10); dt.push(d); sr.push(d + "T07:45"); ss.push(d + "T16:40"); }
    return { latitude:+lat, elevation:+(u.searchParams.get("elevation") || "2100").split(",")[0] || 2100, utc_offset_seconds:3600, hourly:{ time, ...H }, daily:{ time:dt, sunrise:sr, sunset:ss } };
  };
  return lats.length > 1 ? lats.map(one) : one(lats[0]);
}
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [w, h, name] of [[1400, 1000, "pc"], [390, 844, "handy"]]){
    const p = await b.newPage({ viewport:{ width:w, height:h }, deviceScaleFactor:2 });
    p.on("pageerror", e => errs.push(name + ": " + e.message)); p.on("console", m => { if (m.type() === "error") errs.push(name + " console: " + m.text()); });
    await p.goto("http://localhost:8765/biwak/");
    await p.fill("#sperrePw", "MSR"); await p.press("#sperrePw", "Enter");
    await p.waitForTimeout(9000);
    await p.screenshot({ path:"shots" + `/${name}-uebersicht.png`, fullPage:true });
    for (const t of ["naechte", "huetten", "regeln", "packliste", "links"]){ await p.click(`[data-tab="${t}"]`); await p.waitForTimeout(300); await p.screenshot({ path:"shots" + `/${name}-${t}.png`, fullPage:true }); }
    await p.click('[data-tab="lage"]');
    if (name === "pc"){ await p.fill("#stoFeld", "Mutthorn"); await p.click(".sto-form .haupt"); await p.waitForTimeout(3000); const t = await p.$("#stoTreffer button"); if (t){ await t.click(); await p.waitForTimeout(6000); } await p.screenshot({ path:"shots/pc-huette.png", fullPage:true }); }
  }
  console.log(errs.join("\n") || "keine Fehler"); await b.close();
})();
