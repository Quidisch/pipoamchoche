const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* Symbole: Lucide (ISC-Lizenz, lucide.dev) */
const ICON = {
  egg:'<circle cx="11.5" cy="12.5" r="3.5"/><path d="M3 8c0-3.5 2.5-6 6.5-6 5 0 4.83 3 7.5 5s5 2 5 6c0 4.5-2.5 6.5-7 6.5-2.5 0-2.5 2.5-6 2.5s-7-2-7-5.5c0-3 1.5-3 1.5-5C3.5 10 3 9 3 8Z"/>',
  wheat:'<path d="M2 22 16 8"/><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"/><path d="M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"/><path d="M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"/><path d="M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"/>',
  soup:'<path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M7 21h10"/><path d="M19.5 12 22 6"/><path d="M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62"/><path d="M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62"/><path d="M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.74 1.62"/>',
  salad:'<path d="M7 21h10"/><path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M11.38 12a2.4 2.4 0 0 1-.4-4.77 2.4 2.4 0 0 1 3.2-2.77 2.4 2.4 0 0 1 3.47-.63 2.4 2.4 0 0 1 3.37 3.37 2.4 2.4 0 0 1-1.1 3.7 2.51 2.51 0 0 1 .03 1.1"/><path d="m13 12 4-4"/><path d="M10.9 7.25A3.99 3.99 0 0 0 4 10c0 .73.2 1.41.54 2"/>',
  cake:'<circle cx="9" cy="7" r="2"/><path d="M7.2 7.9 3 11v9c0 .6.4 1 1 1h16c.6 0 1-.4 1-1v-9c0-2-3-6-7-8l-3.6 2.6"/><path d="M16 13H3"/><path d="M16 17H3"/>',
  pot:'<path d="M2 12h20"/><path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="m4 8 16-4"/><path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8"/>',
  drink:'<path d="m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8"/><path d="M5 8h14"/><path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/><path d="m12 8 1-6h2"/>',
  meat:'<circle cx="12.5" cy="8.5" r="2.5"/><path d="M12.5 2a6.5 6.5 0 0 0-6.22 4.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3A6.5 6.5 0 0 0 12.5 2Z"/><path d="m18.5 6 2.19 4.5a6.48 6.48 0 0 1 .31 2 6.49 6.49 0 0 1-2.6 5.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5"/>',
  fish:'<path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/><path d="M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4"/><path d="m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98"/>',
  carrot:'<path d="M2.27 21.7s9.87-3.5 12.73-6.36a4.5 4.5 0 0 0-6.36-6.37C5.77 11.84 2.27 21.7 2.27 21.7zM8.64 14l-2.05-2.04M15.34 15l-2.46-2.46"/><path d="M22 9s-1.33-2-3.5-2C16.86 7 15 9 15 9s1.33 2 3.5 2S22 9 22 9z"/><path d="M15 2s-2 1.33-2 3.5S15 9 15 9s2-1.84 2-3.5C17 3.33 15 2 15 2z"/>',
  dish:'<path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"/><path d="M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7"/><path d="m2.1 21.8 6.4-6.3"/><path d="m19 5-7 7"/>',
  clock:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  list:'<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
  printer:'<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  back:'<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  cart:'<path d="m15 11-1 9"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="M4.5 15.5h15"/><path d="m5 11 4-7"/><path d="m9 11 1 9"/>',
  x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  home:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  phone:'<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
  timer:'<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
  chef:'<path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z"/><path d="M6 17h12"/>',
  leaf:'<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  next:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  pause:'<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  play:'<polygon points="6 3 20 12 6 21 6 3"/>',
  drop:'<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  user:'<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

/* Kategorien: Symbol und Farbe. Neue Kategorie hier ergänzen, sonst gilt das Standard-Symbol. */
const CATS = {
  "Brot & Backen": { icon:"wheat",  tint:"#a0742a" },
  "Hauptgerichte": { icon:"pot",    tint:"#b8432f" },
  "Suppen":        { icon:"soup",   tint:"#c07a2c" },
  "Salate":        { icon:"salad",  tint:"#2f6b4f" },
  "Gemüse":        { icon:"carrot", tint:"#c4662a" },
  "Fleisch":       { icon:"meat",   tint:"#8f3b3b" },
  "Fisch":         { icon:"fish",   tint:"#2f5f7a" },
  "Desserts":      { icon:"cake",   tint:"#9a4d6e" },
  "Frühstück":     { icon:"egg",    tint:"#b08a2e" },
  "Getränke":      { icon:"drink",  tint:"#4a6fa0" },
  "Saucen":        { icon:"drop",   tint:"#7a7a2e" },
  "Beilagen":      { icon:"dish",   tint:"#b08a2e" }
};
const cat = t => CATS[t] || { icon:"dish", tint:"#6e675d" };

const RECIPES = [
  { id:"focaccia", draw:"zeichnungen/focaccia.svg", name:"Focaccia", tags:["Brot & Backen"], season:"ganzjährig", color:"#a0742a", time:"ca. 5 Std.", serves:1, unit:"Blech",
    times:[["Zubereiten","ca. 45 Min."],["Gehen","ca. 4 Std."],["Backen","20 Min."]],
    ing:[[500,"g","Weissmehl (evtl. Zopfmehl)","Vorteig"],[400,"g","Wasser, kalt","Vorteig"],[40,"g","Eiswürfel","Hefewasser"],[45,"g","Wasser, kalt","Hefewasser"],[15,"g","Hefe","Hefewasser"],[15,"g","Salz","Teig"],[15,"g","Olivenöl","Teig"],[null,"","Olivenöl, grobes Salz und Rosmarin","Belag"]],
    steps:["Für den Vorteig Mehl und Wasser 3–5 Minuten in der Küchenmaschine kneten und 30 Minuten ruhen lassen.","Für das Hefewasser Eiswürfel, Wasser und Hefe in einem Messbecher mischen, bis sich die Hefe aufgelöst hat.","Den Vorteig mit dem Salz 15–20 Minuten auf höchster Stufe kneten und dabei das Hefewasser nach und nach dazugeben.","Das Olivenöl dazugeben und weitere 15 Minuten kneten.","Den Teig 2–3× dehnen und falten, jeweils mit 30 Minuten Pause. Danach 2 Stunden ruhen lassen.","Den Teig aufs Blech geben und 30 Minuten ruhen lassen. In dieser Zeit den Ofen auf 230 °C Ober-/Unterhitze vorheizen.","Mit Olivenöl, grobem Salz und Rosmarin belegen.","In der Ofenmitte 20 Minuten backen."] },
  { id:"sauerteig-weizenbrot", von:"Leonie", draw:"zeichnungen/sauerteig-weizenbrot.svg", name:"Sauerteig-Weizenbrot", tags:["Brot & Backen"], season:"ganzjährig", color:"#a0742a", time:"ca. 1 Tag", serves:1, unit:"Brot",
    times:[["Zubereiten","ca. 30 Min."],["Gehen","ca. 20 Std."],["Backen","ca. 35 Min."]],
    ing:[[40,"g","Sauerteig (Anstellgut)","Starter"],[40,"g","Mehl","Starter"],[40,"g","Wasser","Starter"],[270,"g","Wasser, lauwarm","Teig"],[460,"g","Mehl","Teig"],[15,"g","Salz","Teig"],[10,"g","Wasser","Teig"],[1,"","Eiswürfel","Zum Backen"]],
    steps:["Für den Starter Anstellgut, Mehl und Wasser mischen und 6 Stunden stehen lassen, bis er aktiv ist. Das ergibt etwa 130 g Starter.","Das lauwarme Wasser mit dem Starter verrühren, bis die Flüssigkeit milchig ist. Das Mehl dazugeben, mischen und 30 Minuten ruhen lassen.","Salz und 10 g Wasser in den Teig einarbeiten und 30 Minuten ruhen lassen.","Den Teig von allen Seiten dehnen und falten, dann 30 Minuten ruhen lassen. Das Ganze 2× wiederholen.","Einen Coil-Fold machen (den Teig von unten anheben und unter sich falten), dann 30 Minuten ruhen lassen. Das Ganze 2× wiederholen.","Den Teig 4–6 Stunden gehen lassen.","Das Brot auf einer bemehlten Fläche formen, ins Gärkörbchen legen und den Schluss «zunähen».","Über Nacht im Kühlschrank gehen lassen.","Den Ofen mit dem Topf darin auf 250 °C vorheizen.","Das Brot einschneiden und mit dem Eiswürfel in den heissen Topf legen. Mit Deckel 25 Minuten backen.","Den Deckel abnehmen und 6–10 Minuten fertig backen.","Auf einem Gitter auskühlen lassen."] },
  { id:"sauerteig-basler-brot", von:"Leonie", draw:"zeichnungen/sauerteig-basler-brot.svg", name:"Sauerteig-Basler-Brot", tags:["Brot & Backen"], season:"ganzjährig", color:"#8a5a2b", time:"ca. 1 Tag", serves:1, unit:"Brot",
    times:[["Zubereiten","ca. 30 Min."],["Gehen","ca. 20 Std."],["Backen","50 Min."]],
    ing:[[180,"g","aktiver Starter (Sauerteig)","Teig"],[250,"g","Wasser","Teig"],[300,"g","Weizenmehl","Teig"],[100,"g","Ruchmehl","Teig"],[12,"g","Salz","Teig"],[null,"","etwas Wasser für das Salz","Teig"]],
    steps:["Den Starter ansetzen und 6 Stunden ruhen lassen, bis er aktiv ist.","Das Wasser mit 180 g aktivem Starter verrühren. Weizenmehl und Ruchmehl dazugeben, mischen und 30 Minuten ruhen lassen.","Das Salz in etwas Wasser auflösen und in den Teig kneten.","Den Teig 4 Stunden gehen lassen und dabei alle 30 Minuten dehnen und falten.","Das Brot formen, ins Gärkörbchen legen und über Nacht gehen lassen.","Den Ofen auf 230 °C vorheizen.","Das Brot 30 Minuten backen, dann weitere 20 Minuten fertig backen.","Auf einem Gitter auskühlen lassen."] },
  { id:"pulled-beef-burger", draw:"zeichnungen/pulled-beef-burger.svg", name:"Pulled Pork Burger", tags:["Fleisch"], season:"ganzjährig", color:"#8f3b3b", time:"ca. 1½ Tage", serves:10, unit:"Burger",
    times:[["Zubereiten","ca. 30 Min."],["Marinieren","24 Std."],["Garen","ca. 7 Std."]],
    ing:[[2,"","Knoblauchzehen","Rub"],[1,"TL","Salz","Rub"],[8,"EL","brauner Zucker","Rub"],[8,"EL","Paprika edelsüss","Rub"],[2,"TL","schwarzer Pfeffer, grob gemahlen","Rub"],[1,"TL","Chilipulver","Rub"],[4,"","Lorbeerblätter, grob gehackt","Rub"],[2,"kg","Schweinehals","Fleisch"],[2,"EL","Olivenöl","Fleisch"],[5,"EL","BBQ-Sauce","Fleisch"],[10,"","Burgerbrötchen","Zum Servieren"],[null,"","Salat, Tomaten, Gurken und rote Zwiebeln","Zum Servieren"]],
    steps:["Für den Rub den Knoblauch pressen und mit dem Salz zu einer Paste zerreiben. Mit Zucker, Paprika, Pfeffer, Chilipulver und Lorbeer mischen.","Das Fleisch mit Olivenöl bestreichen und die Hälfte des Rubs kräftig einmassieren. In Alufolie wickeln und 24 Stunden im Kühlschrank marinieren.","Das Fleisch 2 Stunden vor dem Garen aus dem Kühlschrank nehmen.","Den Ofen auf 120 °C Ober-/Unterhitze vorheizen. Das Fleisch mit einem Fleischthermometer auf den Rost in die Ofenmitte legen und ein Blech darunter schieben, das den Saft auffängt.","Etwa 7 Stunden garen. Nach 6 Stunden den restlichen Rub auf dem Fleisch verteilen.","Sobald die Kerntemperatur 90–95 °C erreicht, das Fleisch herausnehmen, in Alufolie wickeln und 15 Minuten ruhen lassen.","Das Fleisch mit zwei Gabeln zerzupfen und mit dem aufgefangenen Saft und der BBQ-Sauce mischen.","Die Brötchen kurz rösten und mit Fleisch, Salat, Tomaten, Gurken und Zwiebeln belegen."],
    notes:["Dazu passt Coleslaw."] },
  { id:"croissants", draw:"zeichnungen/croissants.svg", name:"Croissants", tags:["Brot & Backen"], season:"ganzjährig", color:"#c08a3e", time:"2 Tage", serves:8, unit:"Croissants",
    times:[["Zubereiten","ca. 1½ Std."],["Gehen und Kühlen","ca. 14 Std."],["Backen","15–20 Min."]],
    ing:[[500,"g","Weissmehl (am besten Typ 550)","Teig"],[7,"g","Trockenhefe","Teig"],[60,"g","Zucker","Teig"],[10,"g","Salz","Teig"],[140,"g","Wasser, kalt","Teig"],[140,"g","Milch, kalt","Teig"],[50,"g","Butter, in Würfeln","Teig"],[250,"g","Butter, kalt","Butterplatte"],[1,"","Eigelb","Zum Bestreichen"],[1,"TL","Milch","Zum Bestreichen"]],
    steps:["Tag 1: Mehl, Hefe, Zucker und Salz in einer Schüssel mischen.","Kaltes Wasser und kalte Milch dazugeben und 5 Minuten auf kleiner Stufe zu einem glatten Teig kneten. 10 Minuten ruhen lassen.","Die Butterwürfel dazugeben und weitere 5 Minuten kneten.","Den Teig zu einer Kugel formen, oben kreuzweise einschneiden und zugedeckt an einem warmen Ort 1–2 Stunden gehen lassen. Danach 30 Minuten kühl stellen.","Für die Butterplatte die kalte Butter in Würfel schneiden, auf Backpapier legen und das Papier zu einem Quadrat von 20 × 20 cm falten. Mit dem Wallholz flach klopfen, bis die Butter das Quadrat füllt, und kühl stellen.","Den Teig auf etwa 40 × 20 cm auswallen, die Butterplatte in die Mitte legen, die Teigränder darüber schlagen und die Nähte gut verschliessen.","Den Teig um eine Vierteldrehung drehen und auf etwa 60 × 20 cm auswallen.","Erste Tour: beide Enden zur Mitte falten, dann wie ein Buch zusammenklappen. Eine Vierteldrehung, länglich auswallen, in Folie wickeln und 30 Minuten in den Kühlschrank legen.","Zweite Tour: ein Drittel zur Mitte falten und das andere Drittel darüber legen. Eine Vierteldrehung, zu einem grossen Rechteck auswallen, in Folie wickeln und über Nacht in den Kühlschrank legen.","Tag 2: Den Teig auf wenig Mehl zu einem Rechteck von 30 × 48 cm auswallen und die Ränder gerade schneiden.","Vier Streifen von 12 × 30 cm schneiden und jeden Streifen diagonal halbieren. So entstehen 8 Dreiecke.","Jedes Dreieck von der breiten Seite zur Spitze aufrollen, die Spitze liegt unten.","Eine Schale mit kochendem Wasser in den ausgeschalteten Ofen stellen, bis es darin etwa 27–30 °C warm und feucht ist. Dann das Wasser herausnehmen.","Die Croissants auf ein Blech mit Backpapier legen und im Ofen 1–1,5 Stunden gehen lassen, bis sie doppelt so gross sind.","Das Blech herausnehmen und den Ofen auf 180 °C Umluft (190–200 °C Ober-/Unterhitze) vorheizen.","Eigelb und Milch verrühren und die Croissants vorsichtig bestreichen, ohne die Schnittkanten.","15–20 Minuten goldbraun backen. Die Ofentür dabei möglichst geschlossen lassen.","Einige Minuten auf einem Gitter auskühlen lassen."],
    notes:["Die geformten Croissants lassen sich vor dem Gehen einfrieren."] },
  { id:"vanille-granola", von:"Leonie", draw:"zeichnungen/vanille-granola.svg", name:"Vanille-Granola", tags:["Frühstück"], season:"ganzjährig", color:"#b08a2e", time:"ca. 45 Min.", serves:8, unit:"Portionen",
    times:[["Zubereiten","15 Min."],["Backen","ca. 30 Min."]],
    ing:[[350,"g","Haferflocken (grob)","Trockene Zutaten"],[90,"g","Mandelblättchen","Trockene Zutaten"],[80,"g","Weizenkeime oder Weizenkleie (oder Haferkleie)","Trockene Zutaten"],[40,"g","Kokosraspel","Trockene Zutaten"],[50,"g","brauner Zucker","Trockene Zutaten"],[0.25,"TL","Salz","Trockene Zutaten"],[null,"","1 Prise Zimt","Trockene Zutaten"],[null,"","Kürbis- und Sonnenblumenkerne nach Belieben","Trockene Zutaten"],[0.5,"TL","Pflanzenöl","Sirup"],[4,"EL","Honig","Sirup"],[1,"EL","Vanilleextrakt","Sirup"],[1,"TL","Mandelextrakt","Sirup"],[null,"","getrocknete Cranberries oder Rosinen nach Belieben","Nach dem Backen"]],
    steps:["Den Ofen auf 150 °C vorheizen, eher etwas weniger. Ein grosses Blech leicht einfetten.","Haferflocken, Mandeln, Weizenkeime oder Kleie, Kokos, Zucker, Salz, Zimt und nach Belieben die Kerne in einer grossen Schüssel mischen.","Für den Sirup Öl und Honig in einem kleinen Topf aufkochen. Vom Herd nehmen und Vanille- und Mandelextrakt einrühren.","Den heissen Sirup über die Haferflockenmischung giessen und gut mischen, bis alles überzogen ist.","Das Granola auf dem Blech verteilen und in der Ofenmitte etwa 30 Minuten goldbraun backen. Ab und zu wenden.","Das Blech auf ein Gitter stellen und das Granola ganz auskühlen lassen. Dann nach Belieben Cranberries oder Rosinen untermischen."],
    notes:["Luftdicht verschlossen hält das Granola bei Zimmertemperatur etwa 2 Wochen. Es lässt sich auch gut einfrieren.","Ohne Weizenkeime und Kleie ist es glutenfrei.","Das Rezept lässt sich gut verdoppeln oder verdreifachen."] },
  { id:"schoko-hafer-cookies", von:"Leonie", draw:"zeichnungen/schoko-hafer-cookies.svg", name:"Schoko-Hafer-Cookies", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 45 Min.", serves:60, unit:"Cookies",
    times:[["Zubereiten","20 Min."],["Backen","9–12 Min. pro Blech"]],
    ing:[[225,"g","Butter oder Margarine, weich","Teig"],[300,"g","brauner Zucker","Teig"],[100,"g","Zucker","Teig"],[2,"","Eier","Teig"],[2,"EL","Milch (evtl. etwas mehr)","Teig"],[2,"TL","Vanilleextrakt","Teig"],[220,"g","Weissmehl","Teig"],[1,"TL","Natron","Teig"],[0.5,"TL","Salz","Teig"],[225,"g","Haferflocken","Zum Unterheben"],[340,"g","Schokoladenstückchen","Zum Unterheben"],[120,"g","gehackte Nüsse","Zum Unterheben"],[null,"","Kokosraspel nach Belieben (ca. 60 g)","Zum Unterheben"]],
    steps:["Den Ofen auf 160 °C vorheizen.","Butter mit beiden Zuckersorten cremig rühren. Eier, Milch und Vanille dazugeben und gut verrühren.","Mehl, Natron und Salz dazugeben und gut mischen.","Haferflocken, Schokolade, Nüsse und nach Belieben Kokosraspel unterrühren.","Mit einem Teelöffel kleine Häufchen auf ein ungefettetes Blech setzen.","9–10 Minuten backen für weiche Cookies, 10–12 Minuten für knusprige.","Die Cookies 1 Minute auf dem Blech ruhen lassen, dann auf einem Gitter ganz auskühlen lassen."],
    notes:["Mit Kokos etwas weniger Zucker nehmen und gut aufpassen, Kokos verbrennt schnell. Mit etwa 60 g Kokos gibt es rund 52 kleine Cookies.","Das Rezept gelingt auch in der 1½-fachen oder doppelten Menge, dafür braucht es eine sehr grosse Schüssel."] },
  { id:"beef-dumplings", draw:"zeichnungen/beef-dumplings.svg", name:"Beef Dumplings", tags:["Fleisch"], season:"ganzjährig", color:"#8f3b3b", time:"ca. 1 Std.", serves:35, unit:"Dumplings",
    times:[["Zubereiten","ca. 45 Min."],["Ruhen","30 Min."],["Braten","7 Min."]],
    ing:[[290,"g","Weissmehl","Teig"],[0.5,"TL","Salz","Teig"],[150,"g","Wasser, kochend heiss","Teig"],[2,"","Knoblauchzehen, fein gehackt","Chili-Öl"],[2,"TL","Ingwer, frisch gerieben","Chili-Öl"],[1,"TL","Chiliflocken","Chili-Öl"],[1,"TL","Paprikapulver","Chili-Öl"],[1,"EL","Sesam","Chili-Öl"],[80,"g","Raps- oder Sonnenblumenöl","Chili-Öl"],[20,"g","Sesamöl, geröstet","Chili-Öl"],[1,"EL","Honig","Chili-Öl"],[5,"EL","Sojasauce","Chili-Öl"],[1,"TL","Hot Sauce (nach Belieben)","Chili-Öl"],[330,"g","Rindshackfleisch","Füllung"],[90,"g","Weisskabis, fein gehackt","Füllung"],[2,"TL","Ingwer, frisch gerieben","Füllung"],[3,"EL","Sojasauce","Füllung"],[1,"","Frühlingszwiebel, fein gehackt","Füllung"],[5,"g","Salz","Füllung"],[null,"","Stärke zum Bestäuben","Formen und Braten"],[null,"","etwas Öl","Formen und Braten"],[100,"ml","Wasser","Formen und Braten"],[null,"","Frühlingszwiebelgrün","Zum Garnieren"]],
    steps:["Mehl und Salz in einer Schüssel mischen. Das kochend heisse Wasser dazugiessen und 3–4 Minuten mit dem Handmixer oder in der Küchenmaschine kneten. Ohne Maschine zuerst mit einer Kelle rühren und dann von Hand glatt kneten, sobald der Teig nicht mehr zu heiss ist.","Den Teig in eine verschliessbare Schüssel legen und 30 Minuten ruhen lassen. In dieser Zeit Chili-Öl und Füllung zubereiten.","Für das Chili-Öl Knoblauch, Ingwer, Chiliflocken, Paprika und Sesam in einen kleinen Topf geben. In einem zweiten Topf Raps- und Sesamöl erhitzen, sofort über die Gewürze giessen und 5 Minuten ziehen lassen. Dann Honig, Sojasauce und nach Belieben Hot Sauce einrühren.","Für die Füllung Hackfleisch, Kabis, Ingwer, Sojasauce und Frühlingszwiebel am besten von Hand gut vermengen und mit dem Salz würzen.","Den Teig auf der Arbeitsfläche etwa 1 mm dünn und möglichst rechteckig auswallen. Mit Stärke bestäuben, nicht mit Mehl, sonst kleben die Dumplings zusammen. In Quadrate von etwa 6 cm schneiden.","Auf jedes Quadrat einen gehäuften Teelöffel Füllung geben. Die Ränder mit nassen Fingern befeuchten, die Ecken über der Füllung zusammenführen und die Ränder gut andrücken. Die Dumplings auf ein mit Stärke bestäubtes Blech legen.","Etwas Öl in einer Bratpfanne mit passendem Deckel bei mittlerer bis hoher Hitze erwärmen. Die Dumplings 3 Minuten anbraten.","Etwa 100 ml Wasser dazugiessen, sofort den Deckel auflegen und 4 Minuten dämpfen.","Die Dumplings anrichten, mit dem Chili-Öl beträufeln und mit Frühlingszwiebelgrün garnieren."] },
  { id:"fladenbrot", draw:"zeichnungen/fladenbrot.svg", name:"Fladenbrot", tags:["Brot & Backen"], season:"ganzjährig", color:"#a0742a", time:"ca. 1 Tag", serves:4, unit:"Fladenbrote",
    times:[["Zubereiten","ca. 30 Min."],["Gehen","8–16 Std. + 2 Std."],["Backen","12–15 Min."]],
    ing:[[260,"g","Weissmehl (Typ 00 oder 405)","Poolish (Vorteig)"],[260,"g","Wasser, kalt","Poolish (Vorteig)"],[0.5,"g","frische Hefe","Poolish (Vorteig)"],[260,"g","Weissmehl (Typ 00 oder 405)","Hauptteig"],[60,"g","Wasser, kalt","Hauptteig"],[12,"g","Salz","Hauptteig"],[5,"g","frische Hefe","Hauptteig"],[15,"g","Olivenöl","Hauptteig"],[15,"g","griechischer Joghurt","Hauptteig"],[1,"","Eigelb","Belag"],[30,"g","griechischer Joghurt","Belag"],[null,"","etwas Schwarzkümmel","Belag"],[null,"","etwas Sesam","Belag"]],
    steps:["Am Vortag für den Poolish Mehl, Wasser und Hefe zu einer Paste vermengen. Luftdicht verschliessen und 8–16 Stunden bei Zimmertemperatur stehen lassen.","Am nächsten Tag den Poolish mit allen Zutaten für den Hauptteig in eine Schüssel geben und kneten, bis der Teig geschmeidig ist.","Den Teig dehnen und falten und rund schleifen, bis er Spannung hat. In einer leicht geölten Schüssel mit einem feuchten Küchentuch zugedeckt 60 Minuten ruhen lassen.","Den Teig auf die Arbeitsfläche stürzen und in vier gleich grosse Stücke teilen. Die Ränder jeweils zur Mitte ziehen, wenden und rund schleifen.","Die Teiglinge auf ein Blech mit Backpapier legen und zugedeckt nochmals 60 Minuten ruhen lassen. In dieser Zeit den Ofen auf 250 °C Ober-/Unterhitze vorheizen.","Joghurt und Eigelb verrühren und die Teiglinge damit bestreichen. Mit den Fingern die typischen Mulden hineindrücken und mit Schwarzkümmel und Sesam bestreuen.","Mit viel Dampf 12–15 Minuten backen."],
    notes:["Für den Dampf eine ofenfeste Schale auf den Ofenboden stellen und beim Einschieben heisses Wasser hineingiessen."] },
  { id:"ciabatta", von:"Pipo", draw:"zeichnungen/ciabatta.svg", name:"Ciabatta", tags:["Brot & Backen"], season:"ganzjährig", color:"#a0742a", time:"ca. 1 Tag", serves:4, unit:"Brote",
    times:[["Zubereiten","ca. 45 Min."],["Gehen","18–24 Std. + ca. 2½ Std."],["Backen","20–25 Min."]],
    ing:[[350,"g","Weissmehl (Typ 00 oder Pizzamehl)","Biga (Vorteig)"],[180,"g","Wasser","Biga (Vorteig)"],[2,"g","frische Hefe","Biga (Vorteig)"],[360,"g","Wasser","Hauptteig"],[450,"g","Weissmehl (Typ 00 oder Pizzamehl)","Hauptteig"],[10,"g","frische Hefe","Hauptteig"],[50,"g","Olivenöl","Hauptteig"],[15,"g","Meersalz","Hauptteig"],[null,"","etwas Olivenöl zum Einfetten","Zum Formen"],[null,"","etwas Weissmehl zum Bestäuben","Zum Formen"],[null,"","etwas Hartweizengriess für den Brotschieber","Zum Formen"]],
    steps:["Am Vortag für die Biga die Hefe im Wasser auflösen, das Mehl dazugeben und kurz von Hand zu einem festen Teig kneten. Locker zugedeckt bei Zimmertemperatur 18–24 Stunden gehen lassen.","Am nächsten Tag das Wasser in die Schüssel der Küchenmaschine geben, dann Biga, Mehl und Hefe dazugeben. Mit dem Flachrührer auf niedriger Stufe mischen, bis das Wasser aufgenommen ist.","Das Olivenöl dazugeben und 5 Minuten weiterkneten.","Auf mittlere bis hohe Stufe schalten und das Salz dazugeben. Kneten, bis der Teig geschmeidig und elastisch ist und sich vom Schüsselrand löst. Zum Schluss kurz von Hand mit dem Teigschaber auf der Arbeitsfläche fertig kneten.","Eine Schüssel und die Teigoberfläche mit Olivenöl einfetten. Zugedeckt etwa 45 Minuten gehen lassen, bis der Teig aufgegangen ist und Blasen wirft.","Den Teig dehnen und falten: die Seiten rundherum anheben und unter den Teig falten, viermal rundherum. Das Ganze noch zweimal wiederholen, jeweils mit 45 Minuten Pause dazwischen.","Den Ofen mit Backstein oder Blech auf 250 °C Ober-/Unterhitze vorheizen.","Die Arbeitsfläche bemehlen und den Teig in einem Stück darauf stürzen. Die Oberfläche bemehlen und den Teig sanft zu einem Rechteck drücken.","Den Teig in 4 Streifen schneiden. Auf ein bemehltes Brett legen und mit einem Küchentuch zugedeckt 10 Minuten ruhen lassen.","Einen Brotschieber mit Griess bestreuen. Jedes Stück aufnehmen, leicht in die Länge ziehen und auf den Schieber legen, so entsteht die typische Pantoffelform.","Die Brote auf den heissen Stein gleiten lassen, für Dampf etwa 50 ml Wasser in eine heisse Schale auf dem Ofenboden giessen und die Ofentür mindestens 5 Minuten geschlossen lassen. 20–25 Minuten goldbraun backen.","Vor dem Anschneiden auskühlen lassen."],
    notes:["Im Pizzaofen (z. B. Gozney) bei etwa 330 °C Steintemperatur backen: nach 10 Minuten drehen, nach weiteren 5 Minuten nochmals drehen und grössere Brote noch 5–15 Minuten fertig backen."] },
  { id:"butterzopf", draw:"zeichnungen/butterzopf.svg", name:"Butterzopf", tags:["Brot & Backen"], season:"ganzjährig", color:"#a0742a", time:"ca. 2½ Std.", serves:1, unit:"Zopf",
    times:[["Zubereiten","20 Min."],["Gehen und Kühlen","ca. 1½ Std."],["Backen","50–60 Min."]],
    ing:[[1,"kg","Zopfmehl","Teig"],[1,"EL","Salz (bis 1½ EL)","Teig"],[150,"g","Butter, weich","Teig"],[42,"g","frische Hefe, zerbröckelt","Teig"],[550,"ml","Milch, lauwarm","Teig"],[1,"","Ei, verquirlt","Zum Bestreichen"]],
    steps:["Mehl und Salz in einer Schüssel mischen und in der Mitte eine Mulde formen. Die Butter in kleinen Stücken dazugeben.","Die Hefe in der Milch auflösen, in die Mulde giessen, alles mischen und zu einem Teig zusammenfügen.","Den Teig kneten und schlagen, bis er weich und elastisch ist. Beim Anschneiden sind kleine Luftbläschen sichtbar.","Den Teig zugedeckt mit einem feuchten Tuch bei Zimmertemperatur etwa 1 Stunde aufs Doppelte aufgehen lassen.","Den Teig halbieren und zu zwei gleich langen Strängen formen, die in der Mitte etwas dicker sind. Die Stränge kreuzweise hinlegen und zu einem Zopf flechten.","Den Zopf auf ein Blech mit Backpapier legen und 10 Minuten gehen lassen. Dann 15 Minuten kühl stellen. In dieser Zeit den Ofen auf 200 °C Ober-/Unterhitze (180 °C Umluft) vorheizen.","Den Zopf mit dem Ei bestreichen und in der unteren Ofenhälfte 50–60 Minuten backen.","Auf einem Gitter auskühlen lassen."],
    notes:["Den Teig kann man am Vorabend zubereiten und zugedeckt im Kühlschrank aufgehen lassen. Den Zopf erst am Morgen formen, dann geht er im Ofen schön auf."] },
  { id:"capuns", draw:"zeichnungen/capuns.svg", name:"Capuns", tags:["Hauptgerichte"], season:"ganzjährig", color:"#b8432f", time:"ca. 1¼ Std.", serves:4,
    times:[["Zubereiten","50 Min."],["Ziehen lassen","15–20 Min."]],
    ing:[[1,"","Salsiz, gehäutet und gewürfelt","Füllung"],[75,"g","Speckwürfeli, mager","Füllung"],[75,"g","Weissbrot ohne Rinde, gewürfelt","Füllung"],[1,"","Zwiebel, fein gehackt","Füllung"],[null,"","etwas Butter zum Dünsten","Füllung"],[0.5,"Bund","Peterli, fein gehackt","Füllung"],[0.5,"Bund","Schnittlauch, fein gehackt","Füllung"],[200,"g","Weissmehl","Teig"],[0.5,"TL","Salz","Teig"],[50,"ml","Milch","Teig"],[50,"ml","Wasser","Teig"],[2,"","Eier","Teig"],[24,"","Schnittmangoldblätter oder halbe Krautstielblätter, ohne dicke Rippen","Blätter"],[500,"ml","Gemüsebouillon","Zum Garen"],[50,"g","Butter","Zum Servieren"],[100,"g","Alpkäse, gerieben","Zum Servieren"]],
    steps:["Salsiz, Speck, Brot und Zwiebel in etwas Butter bei mittlerer Hitze 3 Minuten dünsten. Die Pfanne vom Herd nehmen und die Kräuter untermischen.","Mehl und Salz in einer Schüssel mischen und eine Mulde formen. Milch, Wasser und Eier verquirlen, in die Mulde giessen und mit einer Kelle zu einem Teig rühren. Klopfen, bis er glatt ist und Blasen wirft. Die Fleisch-Kräuter-Mischung untermischen.","Die Mangoldblätter 1–2 Minuten in siedendem Salzwasser blanchieren, kalt abschrecken, abtropfen lassen und auf einem Küchentuch auslegen.","Je 1 EL Füllung in die Mitte eines Blatts geben, die Längsseiten darüber schlagen und aufrollen.","Die Capuns in eine weite Pfanne legen und die Bouillon dazugiessen. Zugedeckt knapp unter dem Siedepunkt 15–20 Minuten ziehen lassen. Mit einer Schaumkelle herausheben und auf einer Platte warm stellen.","Die Butter in einer kleinen Pfanne aufschäumen lassen und vom Herd nehmen. Den Käse über die Capuns streuen und die Butter darüber träufeln."] },
  { id:"capuns-aus-dem-ofen", draw:"zeichnungen/capuns-aus-dem-ofen.svg", name:"Capuns aus dem Ofen", tags:["Hauptgerichte"], season:"ganzjährig", color:"#b8432f", time:"ca. 1¼ Std.", serves:4,
    times:[["Zubereiten","30 Min."],["Backen","35–40 Min."]],
    ing:[[500,"g","Schnittmangold oder Krautstielblätter","Gemüse"],[350,"g","Mehl","Teig"],[1,"TL","Salz","Teig"],[null,"","Pfeffer und Muskatnuss","Teig"],[350,"ml","Milch","Teig"],[3,"","Eier","Teig"],[null,"","1–2 Handvoll Peterli, fein gehackt","Teig"],[1,"","Schalotte, fein gehackt","Teig"],[100,"g","Salsiz, fein gewürfelt","Teig"],[75,"g","Bündner Bergkäse, gerieben","Teig"],[null,"","Butter für die Form","Guss"],[180,"ml","Saucenhalbrahm","Guss"],[75,"g","Bündner Bergkäse, gerieben","Guss"],[null,"","Pfeffer","Guss"]],
    steps:["Den Mangold in siedendem Salzwasser knapp weich kochen, kalt abspülen und abtropfen lassen.","Für den Teig Mehl, Salz, Pfeffer und Muskat mischen. Mit der Milch glatt rühren. Eier, Peterli und Schalotte untermischen. Salsiz und Käse dazugeben und kurz kneten.","Den Ofen auf 180 °C Umluft (200 °C Ober-/Unterhitze) vorheizen.","Eine ofenfeste Form von etwa 2,5 l ausbuttern. Mangold und Teig abwechselnd einschichten, mit Mangold abschliessen.","Den Rahm darüber giessen, mit Käse bestreuen und mit Pfeffer würzen.","In der Ofenmitte 35–40 Minuten gratinieren und heiss servieren."],
    notes:["Der Gratin lässt sich vorbereiten und zugedeckt im Kühlschrank aufbewahren. Die Backzeit verlängert sich dann um 5–10 Minuten."] },
  { id:"kuerbissuppe", draw:"zeichnungen/kuerbissuppe.svg", name:"Kürbissuppe", tags:["Suppen"], season:[9,10,11,12,1,2], color:"#c07a2c", time:"ca. 45 Min.", serves:4,
    times:[["Zubereiten","20 Min."],["Kochen","20–25 Min."]],
    ing:[[1,"","Zwiebel, gehackt","Suppe"],[1,"TL","Curry","Suppe"],[null,"","etwas Butter zum Dünsten","Suppe"],[500,"g","Kürbis (z. B. Hokkaido, Butternuss oder Moschus), in Stücken","Suppe"],[1,"","kleines Rüebli oder kleiner Knollensellerie, in Stücken","Suppe"],[1,"","kleine Kartoffel, in Stücken","Suppe"],[500,"ml","Gemüsebouillon","Suppe"],[null,"","Salz und Pfeffer","Suppe"],[100,"g","Crème fraîche","Zum Servieren"],[null,"","Kürbiskerne","Zum Servieren"]],
    steps:["Zwiebel und Curry in etwas Butter andünsten.","Kürbis, Rüebli oder Sellerie und Kartoffel dazugeben und kurz mitdünsten.","Die Bouillon dazugiessen, aufkochen und würzen. Zugedeckt 20–25 Minuten köcheln lassen.","Die Suppe pürieren und abschmecken.","Mit Crème fraîche und Kürbiskernen anrichten."],
    notes:["Hokkaido (Knirps) kann man mit der Schale verwenden, nur unschöne Stellen wegschneiden.","Mit Moschuskürbis wird die Suppe dünner, mit Hokkaido oder Butternuss sämiger.","Die Suppe lässt sich portionenweise etwa 1 Jahr einfrieren."] },
  { id:"magenbrot", draw:"zeichnungen/magenbrot.svg", name:"Magenbrot", tags:["Desserts"], season:[10,11,12], color:"#9a4d6e", time:"ca. 3¼ Std.", serves:40, unit:"Stück",
    times:[["Zubereiten","50 Min."],["Backen","15–20 Min."],["Trocknen","mind. 2 Std."]],
    ing:[[250,"g","Ruchmehl","Teig"],[125,"g","Zucker","Teig"],[1,"EL","Backpulver","Teig"],[1,"EL","Schokoladenpulver","Teig"],[0.5,"EL","Birnbrot- oder Lebkuchengewürz","Teig"],[0.5,"EL","Zimt","Teig"],[null,"","1 Prise Salz","Teig"],[150,"ml","Milchwasser (halb Milch, halb Wasser)","Teig"],[50,"g","flüssiger Honig","Teig"],[50,"g","dunkle Schokolade, zerbröckelt","Glasur"],[1,"EL","Butter","Glasur"],[50,"ml","Wasser","Glasur"],[0.5,"EL","Schokoladenpulver","Glasur"],[1,"TL","Birnbrot- oder Lebkuchengewürz","Glasur"],[150,"g","Puderzucker","Glasur"]],
    steps:["Den Ofen auf 180 °C Ober-/Unterhitze (160 °C Umluft) vorheizen und ein Blech mit Backpapier belegen.","Mehl, Zucker, Backpulver, Schokoladenpulver, Gewürz, Zimt und Salz in einer Schüssel mischen und eine Mulde formen. Milchwasser und Honig verrühren, in die Mulde giessen und zu einem glatten Teig mischen.","Zwei bis vier Rollen von etwa 3 cm Durchmesser formen und aufs Blech legen. In der Ofenmitte 15–20 Minuten backen und auskühlen lassen.","Die Rollen in etwa 2 cm breite Stücke schneiden. Die Enden fein hacken.","Für die Glasur Schokolade und Butter mit dem Wasser langsam schmelzen. Schokoladenpulver, Gewürz und Puderzucker dazusieben und glatt rühren. Die gehackten Enden untermischen.","Einen Viertel der Stücke in eine Schüssel geben, einen Viertel der Glasur darüber giessen und schwenken, bis alle Stücke gleichmässig überzogen sind. Auf ein Gitter legen. Mit dem Rest gleich weiterfahren.","Mindestens 2 Stunden trocknen lassen."],
    notes:["Gut verpackt hält das Magenbrot im Kühlschrank etwa eine Woche, tiefgekühlt 2–3 Monate.","Übrige Glasur in heisser Milch auflösen oder als Brotaufstrich verwenden."] },
  { id:"naan", draw:"zeichnungen/naan.svg", name:"Naan", tags:["Brot & Backen"], season:"ganzjährig", color:"#a0742a", time:"ca. 1½ Std.", serves:6, unit:"Naan",
    times:[["Zubereiten","20 Min."],["Gehen","ca. 1 Std."],["Backen","ca. 1 Min. pro Stück"]],
    ing:[[1,"TL","Trockenhefe","Teig"],[0.25,"TL","Zucker","Teig"],[100,"ml","Milch, lauwarm","Teig"],[250,"g","Weissmehl","Teig"],[100,"g","Naturjoghurt","Teig"],[0.5,"TL","Salz","Teig"],[0.5,"TL","Backpulver","Teig"],[null,"","Butter oder Ghee, flüssig","Zum Servieren"]],
    steps:["Hefe und Zucker in die lauwarme Milch rühren. Das Mehl in eine Schüssel geben, in der Mitte eine tiefe Mulde formen und die Hefemilch hineingiessen. Etwas Mehl vom Rand untermischen und 10 Minuten an einem warmen Ort stehen lassen.","Joghurt, Salz und Backpulver dazugeben und etwa 5 Minuten mit den Knethaken zu einem glatten Teig kneten, der sich vom Schüsselrand löst. Bei Bedarf 1 EL Milch mehr dazugeben.","Zugedeckt an einem warmen Ort etwa 1 Stunde gehen lassen.","Den Teig in 6 gleich grosse Stücke teilen und zu Kugeln formen. Jede Kugel von Hand wie eine Pizza zu einem kleinen Fladen ziehen, am Rand etwas dicker, oder auf wenig Mehl auswallen. Nicht zu dick, damit sie durchbacken.","Eine grosse beschichtete Bratpfanne ohne Fett sehr heiss werden lassen. 1–3 Naan hineinlegen und backen, bis der Teig Blasen wirft, etwa 40–60 Sekunden. Wenden und die andere Seite backen. Sie werden schnell dunkel.","Mit dem restlichen Teig gleich weiterfahren. Zum Servieren mit flüssiger Butter oder Ghee bestreichen."],
    notes:["Fertige Naan unter Alufolie gestapelt warm halten.","Vegan mit Pflanzenmilch und Sojajoghurt. Statt Trockenhefe geht auch frische Hefe."] },
  { id:"gulasch", draw:"zeichnungen/gulasch.svg", name:"Ungarisches Gulasch", tags:["Fleisch"], season:"ganzjährig", color:"#8f3b3b", time:"ca. 3¾ Std.", serves:4,
    times:[["Zubereiten","ca. 30 Min."],["Schmoren","ca. 3 Std."]],
    ing:[[5,"","Zwiebeln (500 g)","Gulasch"],[1,"","rote Peperoni (200 g)","Gulasch"],[1,"","gelbe Peperoni (200 g)","Gulasch"],[1200,"g","Rindfleisch zum Schmoren (Schulter oder Wade)","Gulasch"],[null,"","Salz und schwarzer Pfeffer","Gulasch"],[1,"EL","Paprika edelsüss","Gulasch"],[1,"EL","Paprika rosenscharf","Gulasch"],[1,"EL","Mehl","Gulasch"],[3,"EL","Pflanzenöl","Gulasch"],[2,"EL","Tomatenpüree","Gulasch"],[250,"ml","kräftiger Rotwein","Gulasch"],[1200,"ml","Bratenfond","Gulasch"],[1,"","mehligkochende Kartoffel (200 g)","Gulasch"],[1,"EL","Paprika edelsüss","Gewürzmischung"],[1,"","kleine Knoblauchzehe","Gewürzmischung"],[2,"","Zweige Majoran (oder 2 Prisen getrocknet)","Gewürzmischung"],[null,"","abgeriebene Schale von ½ Bio-Zitrone","Gewürzmischung"],[null,"","1 Messerspitze Kümmel, gemahlen","Gewürzmischung"],[null,"","1 Messerspitze Cayennepfeffer","Gewürzmischung"]],
    steps:["Die Zwiebeln schälen und in 1 cm grosse Würfel schneiden. Die Peperoni waschen, halbieren, entkernen und in 1 cm breite Streifen schneiden.","Das Fleisch in etwa 5 cm grosse Stücke schneiden. In einer grossen Schüssel mit Salz, Pfeffer und beiden Paprikapulvern würzen, mit dem Mehl bestäuben und gut mischen.","Das Öl in einem grossen Topf erhitzen. Das Fleisch pro Seite 2 Minuten anbraten. Die Zwiebeln dazugeben und 3 Minuten mitbraten.","Das Tomatenpüree einrühren und bei mittlerer Hitze unter Rühren etwa 10 Minuten rösten. Mit einem Schuss Wein ablöschen und etwa 2 Minuten einkochen lassen. Den restlichen Wein dazugiessen und nochmals 2 Minuten einkochen.","Den Fond dazugiessen und aufkochen. Zugedeckt bei schwacher Hitze 2 Stunden schmoren lassen.","Die Kartoffel schälen und fein reiben. Mit den Peperonistreifen unter das Gulasch rühren und etwa 1 Stunde weiterschmoren, bis das Fleisch weich ist.","Für die Gewürzmischung das Paprikapulver mit einem Schuss kaltem Wasser zu einer Paste rühren. Knoblauch und Majoran sehr fein hacken und mit Zitronenschale, Kümmel und Cayennepfeffer unter die Paste rühren.","Das Gulasch ohne Deckel 10–15 Minuten sämig einkochen lassen. Zum Schluss die Gewürzmischung einrühren und mit Salz und Pfeffer abschmecken."],
    notes:["Dazu passen Spätzli, Kartoffeln, Reis oder Nudeln.","Aufgewärmt schmeckt Gulasch noch besser."] },
  { id:"rindstatar", draw:"zeichnungen/rindstatar.svg", name:"Rindstatar", von:"Pipo", tags:["Fleisch"], season:"ganzjährig", color:"#8f3b3b", time:"ca. 20 Min.", serves:4,
    times:[["Zubereiten","20 Min."]],
    ing:[[600,"g","Rindshuft","Tatar"],[1,"","Zwiebel, fein gehackt","Tatar"],[5,"","Essiggurken, fein gehackt","Tatar"],[2,"EL","Kapern, fein gehackt","Tatar"],[3,"EL","Ketchup","Tatar"],[2,"EL","Worcestershire-Sauce","Tatar"],[2,"EL","Rapsöl","Tatar"],[1,"TL","Paprika","Tatar"],[2,"","Eigelb (nach Belieben)","Tatar"],[null,"","Cognac oder Whisky (nach Belieben)","Tatar"],[null,"","Salz und Pfeffer","Tatar"],[12,"","Scheiben Toastbrot oder geröstetes Brot","Zum Servieren"],[50,"g","Butter","Zum Servieren"],[null,"","Peterli zum Garnieren","Zum Servieren"]],
    steps:["Das Fleisch mit einem scharfen Messer sehr fein schneiden.","Fleisch, Zwiebel, Essiggurken, Kapern, Ketchup, Worcestershire-Sauce, Öl und Paprika in einer Schüssel gut mischen. Nach Belieben Eigelb und einen Schuss Cognac oder Whisky darunterrühren. Mit Salz und Pfeffer abschmecken.","Das Tatar auf Tellern anrichten, leicht andrücken und mit Peterli garnieren.","Mit dem gerösteten Brot und der Butter servieren."],
    notes:["Fleisch und Gewürze erst kurz vor dem Servieren mischen.","Das Tatar am gleichen Tag essen."] },
  { id:"karottensuppe", draw:"zeichnungen/karottensuppe.svg", name:"Karottensuppe", von:"Pipo", tags:["Suppen"], season:"ganzjährig", color:"#c07a2c", time:"ca. 45 Min.", serves:4,
    times:[["Zubereiten","15 Min."],["Kochen","20–30 Min."]],
    ing:[[1,"EL","Öl oder Butter","Suppe"],[0.5,"","Zwiebel, gehackt","Suppe"],[500,"g","Karotten, in Scheiben","Suppe"],[650,"ml","Wasser","Suppe"],[1,"TL","Salz oder Gemüsebouillon (bis 1½ TL)","Suppe"],[null,"","1 Prise Zucker","Suppe"],[null,"","etwas Curry und Cayennepfeffer","Suppe"],[75,"ml","Rahm","Zum Servieren"],[null,"","glattblättriger Peterli","Zum Servieren"]],
    steps:["Öl oder Butter in einem Topf erwärmen.","Zwiebel und Karotten dazugeben, sofort auf kleine Hitze zurückschalten und unter Rühren andämpfen.","Mit dem Wasser ablöschen, aufkochen und mit Salz oder Bouillon würzen.","Zugedeckt auf kleiner Hitze 20–30 Minuten köcheln lassen, bis die Karotten weich sind.","Die Suppe fein pürieren, nach Wunsch durch ein Sieb streichen und nochmals aufkochen.","Mit Zucker, Curry und Cayennepfeffer abschmecken und den Rahm einrühren.","Anrichten und mit Peterli garnieren."],
    notes:["Den Rahm schlagen und als Haube auf die Suppe geben.","Fein gewürfelte rohe Karotten oder Croûtons passen gut darüber."] },
  { id:"buendner-gerstensuppe", draw:"zeichnungen/buendner-gerstensuppe.svg", name:"Bündner Gerstensuppe", von:"Pipo", tags:["Suppen"], season:[10,11,12,1,2,3], color:"#c07a2c", time:"ca. 3 Std.", serves:4,
    times:[["Zubereiten","20 Min."],["Kochen","2–3 Std."]],
    ing:[[1,"EL","Öl oder Butter","Suppe"],[80,"g","Rollgerste","Suppe"],[1,"","Karotte (bis 2), gewürfelt","Suppe"],[null,"","etwas Knollensellerie, gewürfelt","Suppe"],[0.5,"","Lauch, in Streifen","Suppe"],[0.5,"","Zwiebel, gehackt","Suppe"],[1500,"ml","Wasser","Suppe"],[1,"","Zwiebel, besteckt (mit Lorbeerblatt und Nelke)","Suppe"],[1,"","Kalbsfuss","Suppe"],[100,"g","geräuchertes Schweinefleisch (z. B. Rippli)","Suppe"],[2,"TL","Salz oder Bouillon","Suppe"],[null,"","etwas Pfeffer","Suppe"],[3,"EL","Rahm","Zum Servieren"],[null,"","Schnittlauch","Zum Servieren"]],
    steps:["Öl oder Butter in einem grossen Topf erwärmen und die Rollgerste kurz mitdünsten.","Karotte, Sellerie, Lauch und Zwiebel dazugeben. Sofort auf kleine Hitze zurückschalten und unter ständigem Rühren andünsten.","Mit dem Wasser ablöschen und aufkochen.","Besteckte Zwiebel, Kalbsfuss und Rauchfleisch dazugeben und mit Salz oder Bouillon und Pfeffer würzen.","Zugedeckt auf kleiner Hitze 2–3 Stunden köcheln lassen und ab und zu umrühren.","Besteckte Zwiebel und Kalbsfuss herausnehmen. Das Fleisch klein würfeln und zurück in die Suppe geben.","Den Rahm einrühren, anrichten und mit geschnittenem Schnittlauch bestreuen."] },
  { id:"minestrone", draw:"zeichnungen/minestrone.svg", name:"Minestrone", von:"Pipo", tags:["Suppen"], season:[6,7,8,9,10], color:"#c07a2c", time:"ca. 2 Std. + Einweichen", serves:4,
    times:[["Einweichen","8–12 Std."],["Zubereiten","30 Min."],["Kochen","1–1½ Std."]],
    ing:[[50,"g","Borlottibohnen, getrocknet","Bohnen"],[50,"g","Speckwürfeli (nach Belieben)","Suppe"],[null,"","etwas Öl","Suppe"],[1,"","Zwiebel, gehackt","Suppe"],[1,"","Knoblauchzehe, gehackt","Suppe"],[1,"","Karotte, gewürfelt","Suppe"],[0.25,"","Knollensellerie, gewürfelt","Suppe"],[0.5,"","Lauch, in Streifen","Suppe"],[0.25,"","Wirz, in Streifen","Suppe"],[1,"","Kartoffel, gewürfelt","Suppe"],[4,"","Tomaten, gewürfelt","Suppe"],[null,"","Basilikum, Thymian und Salbei","Suppe"],[1000,"ml","Wasser","Suppe"],[1,"TL","Salz oder Gemüsebouillon (bis 1½ TL)","Suppe"],[null,"","etwas Pfeffer","Suppe"],[2,"EL","kleine Teigwaren, z. B. Maccheroni (oder 1 EL Risottoreis)","Suppe"],[100,"g","Parmesan, gerieben","Zum Servieren"]],
    steps:["Die Bohnen am Vortag 8–12 Stunden in kaltem Wasser einweichen. Das Einweichwasser abgiessen.","Nach Belieben die Speckwürfeli in einem grossen Topf glasig braten. Ohne Speck etwas Öl erwärmen.","Das Gemüse, die Tomaten und die Kräuter dazugeben. Sofort auf kleine Hitze zurückschalten und unter Rühren andämpfen.","Mit dem Wasser ablöschen, aufkochen und die eingeweichten Bohnen dazugeben.","Zugedeckt auf kleiner Hitze 60–90 Minuten köcheln lassen. Mit Salz oder Bouillon und Pfeffer würzen.","Die Teigwaren oder den Reis in den letzten 20 Minuten mitkochen.","Mit dem Parmesan servieren."] },
  { id:"mayonnaise", draw:"zeichnungen/mayonnaise.svg", name:"Mayonnaise", von:"Pipo", tags:["Saucen"], season:"ganzjährig", color:"#b08a2e", time:"ca. 10 Min.", serves:4,
    times:[["Zubereiten","10 Min."]],
    ing:[[1,"","Eigelb, frisch","Mayonnaise"],[null,"","etwas Salz, Pfeffer und Senf","Mayonnaise"],[125,"ml","Öl, nicht kaltgepresst (1–1½ dl)","Mayonnaise"],[0.5,"TL","Zitronensaft oder Essig (bis 1 TL)","Mayonnaise"]],
    steps:["Alle Zutaten auf Zimmertemperatur bringen.","Eigelb mit Salz, Pfeffer und Senf in einer kleinen Schüssel gut verrühren.","Das Öl unter ständigem Rühren tropfenweise dazugeben. Sobald die Mayonnaise dick wird, kann das Öl in einem dünnen Faden dazulaufen.","Zitronensaft oder Essig einrühren, wenn die Mayonnaise dick ist, und abschmecken."],
    notes:["Mit dem Mixstab geht es schneller: Dann kann man das ganze Ei nehmen und das Öl rascher dazugeben.","Kaltgepresstes Öl macht die Mayonnaise bitter.","Leichter wird sie mit geschlagenem Eiweiss oder 1–2 EL Quark oder Joghurt.","Gerinnt die Mayonnaise, ein frisches Eigelb in eine Schüssel geben und die geronnene Masse tropfenweise unterrühren.","Mayonnaise und alles, was damit gemacht ist, sofort kühl stellen, rasch aufbrauchen und nicht auf Vorrat zubereiten."] },
  { id:"salatsauce", draw:"zeichnungen/salatsauce.svg", name:"Salatsauce", von:"Pipo", tags:["Saucen"], season:"ganzjährig", color:"#7a7a2e", time:"ca. 10 Min.", serves:7, unit:"dl",
    times:[["Zubereiten","10 Min."]],
    ing:[[500,"ml","Rapsöl","Sauce"],[100,"ml","Essig","Sauce"],[1,"EL","Senf","Sauce"],[1,"EL","Maggi-Würze, flüssig","Sauce"],[1,"","Ei, frisch","Sauce"],[1,"","Zwiebel","Sauce"],[1,"","Knoblauchzehe","Sauce"],[2,"EL","Streuwürze (Aromat)","Sauce"],[1,"EL","Kräutersalz","Sauce"],[null,"","Salatkräuter (Maggikraut, Schnittlauch; nach Belieben)","Sauce"],[1,"EL","Zucker","Sauce"],[null,"","etwas Paprika und Pfeffer","Zum Abschmecken"],[null,"","etwas Zitronensaft (nach Belieben)","Zum Abschmecken"],[null,"","Joghurt nature und/oder Quark (nach Belieben)","Zum Abschmecken"]],
    steps:["Öl, Essig, Senf und Maggi-Würze in einen Litermessbecher geben.","Ei, Zwiebel, Knoblauch, Streuwürze, Kräutersalz, Salatkräuter und Zucker dazugeben.","Alles mit dem Mixstab gut mixen.","Mit Paprika und Pfeffer würzen und nach Belieben einen Schuss Zitronensaft dazugeben.","Wer die Sauce cremiger mag, gibt etwas Joghurt und/oder Quark dazu und mixt nochmals kurz."],
    notes:["Die Menge reicht für mehrere Salate. In einer verschlossenen Flasche im Kühlschrank aufbewahren und vor dem Gebrauch gut schütteln.","Weil ein rohes Ei drin ist, die Sauce immer kühl stellen und innert weniger Tage aufbrauchen."] },
  { id:"tzatziki", draw:"zeichnungen/tzatziki.svg", name:"Tzatziki", von:"Pipo", tags:["Saucen"], season:"ganzjährig", color:"#2f6b4f", time:"ca. 45 Min.", serves:4,
    times:[["Zubereiten","15 Min."],["Kühlen","mind. 30 Min."]],
    ing:[[1,"","Gurke","Tzatziki"],[null,"","etwas Salz","Tzatziki"],[250,"g","griechischer Joghurt","Tzatziki"],[1,"","Knoblauchzehe (bis 2)","Tzatziki"],[1,"EL","Olivenöl (bis 2 EL)","Tzatziki"],[1,"TL","Zitronensaft","Tzatziki"],[null,"","etwas Pfeffer","Tzatziki"]],
    steps:["Die Gurke waschen, längs halbieren, nach Wunsch entkernen und grob raffeln.","Mit etwas Salz bestreuen und ziehen lassen.","Den Joghurt in eine Schüssel geben und den Knoblauch dazupressen.","Olivenöl, Zitronensaft und Pfeffer dazugeben und verrühren.","Die Flüssigkeit der Gurke abgiessen, die Gurke gut ausdrücken und unter den Joghurt mischen.","Nach Bedarf mit Salz abschmecken und zugedeckt mindestens 30 Minuten kühl stellen."],
    notes:["Statt griechischem Joghurt geht auch Joghurt nature mit 2 EL Sauerrahm.","Wer mag, mischt etwas fein geschnittenen Dill darunter.","Passt zu rohem Gemüse, Schalenkartoffeln, grilliertem Fleisch oder Fisch."] },
  { id:"guacamole", draw:"zeichnungen/guacamole.svg", name:"Guacamole", von:"Pipo", tags:["Saucen"], season:"ganzjährig", color:"#2f6b4f", time:"ca. 15 Min.", serves:4,
    times:[["Zubereiten","15 Min."]],
    ing:[[2,"","Avocados, reif","Guacamole"],[1,"","Tomate","Guacamole"],[1,"","kleine Zwiebel","Guacamole"],[1,"","Knoblauchzehe (bis 2)","Guacamole"],[null,"","etwas Koriander","Guacamole"],[1,"","Peperoncino","Guacamole"],[null,"","etwas Salz und Pfeffer","Guacamole"],[null,"","etwas Limetten- oder Zitronensaft","Guacamole"]],
    steps:["Die Avocados halbieren und entsteinen, die Steine beiseitelegen. Das Fruchtfleisch aus der Schale lösen und in einer Schüssel mit der Gabel fein zerdrücken.","Die Tomate nach Wunsch schälen, klein würfeln und dazugeben.","Zwiebel, Knoblauch und Koriander fein schneiden und untermischen.","Den Peperoncino halbieren, entkernen, in feine Streifchen schneiden und dazugeben.","Mit Salz und Pfeffer würzen und mit Limetten- oder Zitronensaft abschmecken.","Anrichten und einen Avocadostein in die Guacamole drücken."],
    notes:["Schneller geht es, wenn man alle Zutaten im Messbecher mit dem Mixstab püriert.","Statt Koriander passt auch glattblättriger Peterli."] },
  { id:"nasi-goreng", draw:"zeichnungen/nasi-goreng.svg", name:"Nasi Goreng", von:"Pipo", tags:["Fleisch"], season:"ganzjährig", color:"#8f3b3b", time:"ca. 45 Min.", serves:4,
    times:[["Reis kochen","ca. 20 Min."],["Zubereiten","25 Min."]],
    ing:[[250,"g","Reis","Reis"],[1,"EL","Öl (bis 2 EL)","Pfanne"],[400,"g","Pouletgeschnetzeltes","Pfanne"],[2,"","Frühlingszwiebeln","Pfanne"],[2,"","Knoblauchzehen","Pfanne"],[0.5,"","Peperoni","Pfanne"],[1,"","Karotte (nach Belieben)","Pfanne"],[0.5,"TL","Salz","Pfanne"],[1,"TL","Curry (bis 2 TL)","Pfanne"],[0.5,"TL","Sambal Oelek (bis 1 TL)","Pfanne"],[1,"EL","Sojasauce","Pfanne"],[100,"g","Schinken","Pfanne"],[1,"","Omelette (nach Belieben, bis 2)","Zum Servieren"],[1,"TL","Kokosraspel (nach Belieben)","Zum Servieren"],[2,"EL","Erdnüsse (nach Belieben)","Zum Servieren"]],
    steps:["Den Reis kochen und etwas auskühlen lassen.","Das Öl in einer grossen Bratpfanne oder einem Wok erhitzen. Das Poulet auf grosser Hitze kurz anbraten und herausnehmen.","Frühlingszwiebeln, Knoblauch, Peperoni und nach Belieben die Karotte fein schneiden und in die Pfanne geben. Sofort auf kleine Hitze zurückschalten und unter Rühren andämpfen.","Mit Salz, Curry, Sambal Oelek und Sojasauce würzen.","Den Schinken in feine Streifchen schneiden und dazugeben. Poulet und Reis zurück in die Pfanne geben und alles zusammen kurz braten.","Nach Belieben Omeletten aufrollen, in feine Streifen schneiden und darüber verteilen.","Kokosraspel und Erdnüsse nach Belieben in einer trockenen Pfanne hellbraun rösten und darüberstreuen."],
    notes:["Pipos Tipp: Eine Karotte macht das Gericht noch feiner.","Dazu passen Kroepoek, Mango-Chutney, Ananasstücke, geröstete Mandeln oder Cashewnüsse."] },
  { id:"kartoffelsalat", draw:"zeichnungen/kartoffelsalat.svg", name:"Kartoffelsalat", von:"Pipo", tags:["Salate"], season:"ganzjährig", color:"#2f6b4f", time:"ca. 1¼ Std.", serves:4,
    times:[["Kartoffeln kochen","20–25 Min."],["Zubereiten","15 Min."],["Ziehen lassen","30 Min."]],
    ing:[[800,"g","Kartoffeln, festkochend","Salat"],[100,"ml","Wasser","Bouillon"],[2,"TL","Gemüsebouillon","Bouillon"],[4,"EL","Essig","Bouillon"],[0.5,"EL","Senf","Sauce"],[2,"EL","Mayonnaise","Sauce"],[2,"EL","Joghurt nature","Sauce"],[null,"","etwas Salz und Pfeffer","Sauce"],[0.5,"","Zwiebel (nach Belieben)","Sauce"],[null,"","Schnittlauch","Zum Servieren"]],
    steps:["Die Kartoffeln mit der Schale in Salzwasser 20–25 Minuten weich kochen.","Die Kartoffeln noch warm schälen, in Scheiben oder Würfel schneiden und in eine Schüssel geben.","Wasser und Bouillon aufkochen, den Essig dazugeben und über die Kartoffeln giessen. Zugedeckt etwa 30 Minuten ziehen lassen.","Senf, Mayonnaise und Joghurt verrühren und mit Salz und Pfeffer würzen.","Nach Belieben die Zwiebel fein schneiden und untermischen. Die Sauce über die Kartoffeln giessen und sorgfältig mischen.","Mit fein geschnittenem Schnittlauch bestreuen."],
    notes:["Statt Senf, Mayonnaise und Joghurt geht auch eine Essig-Öl-Salatsauce.","Statt Schnittlauch passen Peterli, Basilikum, Kerbel oder Dill.","Feine Ergänzungen: Schinken, Wurst, Thon, Käse, hart gekochte Eier, Radieschen, Peperoni, Tomaten, Erbsen, Essiggurken, Oliven, Äpfel, Birnen, Nüsse oder Kerne."] },
  { id:"knoepfli-spaetzli", draw:"zeichnungen/knoepfli-spaetzli.svg", name:"Knöpfli", von:"Pipo", tags:["Beilagen"], season:"ganzjährig", color:"#b08a2e", time:"ca. 50 Min.", serves:4,
    times:[["Zubereiten","10 Min."],["Ruhen","30 Min."],["Kochen","3–5 Min. pro Portion"]],
    ing:[[300,"g","Knöpflimehl","Teig"],[1,"TL","Salz","Teig"],[150,"ml","Wasser","Teig"],[3,"","Eier, frisch","Teig"],[2,"l","Wasser","Zum Kochen"],[1,"EL","Salz","Zum Kochen"],[null,"","Butterflöckchen (nach Belieben)","Zum Servieren"]],
    steps:["Knöpflimehl und Salz in eine Schüssel geben.","Wasser und Eier im Messbecher gut verquirlen. Das Mehl mit der Flüssigkeit von der Mitte aus anrühren.","Den Teig klopfen, bis er glatt ist, Blasen wirft und schwer von der Kelle fällt. Zugedeckt bei Zimmertemperatur etwa 30 Minuten ruhen lassen.","Das Wasser in einem grossen Topf aufkochen und salzen.","Für Knöpfli den Teig portionenweise durch das Knöpflisieb ins siedende Wasser streichen. Für Spätzli den Teig auf ein nasses Brettchen geben und mit einem Messer oder Teigschaber feine Streifen ins Wasser schaben.","Je Portion 3–5 Minuten ziehen lassen, bis sie oben schwimmen. Mit der Schaumkelle herausheben, gut abtropfen lassen und zugedeckt warm stellen.","Nach Belieben Butterflöckchen darüber verteilen."],
    notes:["Pipo nimmt für den Teig immer Knöpflimehl."] },
  { id:"omeletten", draw:"zeichnungen/omeletten.svg", name:"Omeletten", von:"Pipo", tags:["Hauptgerichte"], season:"ganzjährig", color:"#b8432f", time:"ca. 1 Std.", serves:8, unit:"Omeletten",
    times:[["Zubereiten","10 Min."],["Ruhen","30 Min."],["Backen","ca. 20 Min."]],
    ing:[[200,"g","Mehl","Teig"],[1,"TL","Salz","Teig"],[200,"ml","Wasser","Teig"],[200,"ml","Milch","Teig"],[4,"","Eier, frisch","Teig"],[null,"","etwas Öl oder Bratbutter","Zum Backen"]],
    steps:["Mehl und Salz in eine Schüssel geben.","Wasser, Milch und Eier im Messbecher gut verquirlen. Das Mehl mit der Flüssigkeit von der Mitte aus glatt anrühren.","Den Teig zugedeckt bei Zimmertemperatur etwa 30 Minuten ruhen lassen.","Wenig Öl oder Bratbutter in einer beschichteten Bratpfanne erhitzen. Mit der Schöpfkelle Teig hineingeben und durch Schwenken gleichmässig verlaufen lassen.","Die Omelette auf mittlerer Hitze beidseitig goldgelb backen.","Zugedeckt warm stellen und mit dem restlichen Teig gleich weiterfahren."],
    notes:["Ein Teil oder alles Mehl kann durch Halbweiss-, Ruch- oder Vollkornmehl ersetzt werden. Mit Vollkornmehl braucht es etwas mehr Flüssigkeit.","Die Mengen reichen für etwa 4 Personen."] },
  { id:"apfelstrudel", draw:"zeichnungen/apfelstrudel.svg", name:"Apfelstrudel", von:"Pipo", tags:["Desserts"], season:[9,10,11,12,1,2,3], color:"#9a4d6e", time:"ca. 1¾ Std.", serves:3, unit:"Strudel",
    times:[["Zubereiten","ca. 45 Min."],["Ruhen","30 Min."],["Backen","ca. 40 Min."]],
    ing:[[50,"g","neutrales Öl (z. B. Sonnenblumenöl)","Strudelteig"],[1,"","Ei, verquirlt","Strudelteig"],[2,"TL","Weissweinessig","Strudelteig"],[null,"","1 Prise Salz","Strudelteig"],[125,"ml","Wasser","Strudelteig"],[300,"g","Weissmehl (Dunst oder Typ 550)","Strudelteig"],[100,"g","Butter","Füllung"],[100,"g","Paniermehl","Füllung"],[1.5,"kg","Äpfel","Füllung"],[null,"","Zimtzucker, Rosinen und Mandelstifte nach Belieben","Füllung"],[1,"","Eigelb, verquirlt","Zum Bestreichen"],[null,"","Puderzucker","Zum Servieren"]],
    steps:["Für den Teig Öl und Ei in einer Schüssel verquirlen. Essig und Salz dazugeben, dann abwechselnd Wasser und Mehl einrühren und mit einer kräftigen Holzkelle glatt schlagen.","Den Teig ein paarmal auf ein Holzbrett schlagen, bis sich kleine Bläschen bilden. In drei Stücke teilen, zu glatten Kugeln formen, mit etwas Öl bestreichen und unter einer umgedrehten Schüssel etwa 30 Minuten ruhen lassen.","In dieser Zeit die Butter in einer Pfanne schmelzen und so viel Paniermehl dazugeben, wie die Butter aufnimmt. Etwas abkühlen lassen. Die Äpfel schälen und klein würfeln.","Den Ofen auf 180 °C Ober-/Unterhitze vorheizen und ein grosses Blech mit Backpapier belegen.","Eine Teigkugel auf wenig Mehl auswallen, dann über beide Handrücken vorsichtig weiter ausziehen (Ringe vorher ablegen).","Den Teig auf ein bemehltes Küchentuch legen und mit den Fingern zu einem Rechteck in Blechgrösse ausziehen. Er soll so dünn sein, dass das Tuch durchscheint. Kleine Löcher sind nicht schlimm.","Ein Drittel der Paniermehl-Butter und ein Drittel der Äpfel darauf verteilen, dabei rundum einen Rand frei lassen. Nach Belieben mit Zimtzucker, Rosinen und Mandelstiften bestreuen.","Die kurzen Seiten einschlagen und den Strudel mit Hilfe des Tuchs der Länge nach aufrollen. Mit der Naht nach unten aufs Blech legen.","Mit den beiden anderen Teigkugeln gleich weiterfahren. Die Strudel nah nebeneinander aufs Blech legen und mit dem Eigelb bestreichen.","In der Ofenmitte etwa 40 Minuten goldbraun backen. Mit Puderzucker bestäuben."],
    notes:["Pro Strudel braucht es etwa 500 g Äpfel. Gut eignen sich Gartenäpfel, Braeburn oder Elstar.","Die Paniermehl-Butter saugt den Saft der Äpfel auf, so bleibt der Teig knusprig.","Dazu passen Vanillesauce oder Vanilleglace. Strudel lassen sich gut einfrieren."] },
  { id:"doenerbrot", draw:"zeichnungen/doenerbrot.svg", name:"Dönerbrot", von:"Pipo", tags:["Brot & Backen"], season:"ganzjährig", color:"#a0742a", time:"ca. 1 Tag", serves:6, unit:"Fladenbrote",
    times:[["Zubereiten","ca. 30 Min."],["Gehen","über Nacht + 1¼ Std."],["Backen","ca. 15 Min."]],
    ing:[[500,"g","Weissmehl (oder Dinkelmehl)","Teig"],[10,"g","frische Hefe","Teig"],[1,"TL","Zucker","Teig"],[320,"g","Wasser, lauwarm","Teig"],[12,"g","Salz","Teig"],[20,"g","Olivenöl","Teig"],[7,"TL","Olivenöl","Zum Bestreichen"],[1,"EL","Sesam, schwarz oder weiss","Zum Bestreichen"],[0.5,"EL","Schwarzkümmel","Zum Bestreichen"]],
    steps:["Am Vortag das Mehl in eine grosse Schüssel geben. Hefe und Zucker im lauwarmen Wasser auflösen.","Das Hefewasser zum Mehl geben und kurz mischen, bis sich alles verbindet. Zugedeckt 10 Minuten ruhen lassen.","Salz und Olivenöl dazugeben und 8–10 Minuten kneten, bis der Teig glatt ist und sich vom Schüsselrand löst.","Den Teig zu einer Kugel formen, in eine Schüssel legen und mit 1 TL Olivenöl bestreichen. Gut zugedeckt über Nacht im Kühlschrank gehen lassen.","Am nächsten Tag den Teig 1 Stunde vor dem Formen aus dem Kühlschrank nehmen.","Den Teig auf wenig Mehl in 6 gleich grosse Stücke teilen, zu Kugeln formen und mit der Hand oder dem Wallholz zu etwa 1 cm dicken Fladen drücken.","Zwei Bleche mit Backpapier belegen, je 3 Fladen darauflegen und zugedeckt 15 Minuten ruhen lassen. In dieser Zeit den Ofen auf 220 °C Ober-/Unterhitze vorheizen.","Jeden Fladen mit 1 TL Olivenöl bestreichen und mit Sesam und Schwarzkümmel bestreuen.","In der Ofenmitte etwa 15 Minuten goldbraun backen. Backen beide Bleche gleichzeitig, das untere 1–2 Minuten länger drin lassen. Auf einem Gitter auskühlen lassen."],
    notes:["Pipo lässt den Teig über Nacht im Kühlschrank gehen, deshalb braucht es weniger Hefe. Für Brot am gleichen Tag 21 g Hefe nehmen und den Teig 45 Minuten an einem warmen Ort gehen lassen.","Frisch schmeckt es am besten. Luftdicht verpackt hält es 2–3 Tage, vor dem Essen kurz toasten oder bei 200 °C 5–10 Minuten aufbacken. Gebacken lässt es sich gut einfrieren."] },
  { id:"roggenmischbrot", von:"Pipo", draw:"zeichnungen/roggenmischbrot.svg", name:"Roggenmischbrot", tags:["Brot & Backen"], season:"ganzjährig", color:"#7a5232", time:"ca. 10 Std.", serves:1, unit:"Brot",
    times:[["Zubereiten","ca. 10 Min."],["Gehen","6–10 Std."],["Backen","50–55 Min."]],
    ing:[[370,"g","Wasser, ca. 35 °C warm","Teig"],[50,"g","Sauerteig (Anstellgut)","Teig"],[12,"g","Salz","Teig"],[100,"g","Weissmehl","Teig"],[400,"g","Roggenmehl, dunkel","Teig"],[1,"TL","Brotgewürz (nach Belieben)","Teig"],[null,"","etwas Roggenmehl zum Bestäuben","Zum Formen"]],
    steps:["Das Wasser in eine grosse Schüssel geben und den Sauerteig darin auflösen.","Salz, Weissmehl, Roggenmehl und nach Belieben Brotgewürz dazugeben. Gründlich mischen, bis keine trockenen Stellen mehr da sind. Kneten ist nicht nötig.","Zugedeckt bei Raumtemperatur 6–10 Stunden gehen lassen.","Den Ofen mit einem Backstahl oder Blech in der unteren Hälfte auf 250 °C Ober-/Unterhitze vorheizen.","Die Arbeitsfläche grosszügig mit Roggenmehl bestäuben. Den Teig vorsichtig daraufgeben und oben ebenfalls bemehlen.","Den Teig im Mehl kräftig rund schleifen, bis die Oberfläche schön ist. Dabei nicht kneten und genug Mehl nehmen, Roggenteig klebt stark.","Den Teigling auf einen bemehlten Brotschieber oder auf Backpapier setzen und 2–3 Minuten stehen lassen, bis sich erste Risse zeigen.","Das Brot in den heissen Ofen schieben und sofort kräftig bedampfen. Die Temperatur auf 230 °C senken und 50–55 Minuten backen.","Auf einem Gitter vollständig auskühlen lassen, am besten über Nacht. So wird das Aroma am besten."],
    notes:["Es gehen bis 450 g Wasser, dann wird der Teig aber sehr weich und läuft breit. Lieber mit 370 g anfangen und bei Bedarf schluckweise mehr dazugeben.","Statt 6–10 Stunden bei Raumtemperatur: den Teig 3–4 Stunden anspringen lassen und dann bis 24 Stunden in den Kühlschrank stellen. Vor dem Formen 2 Stunden auf Raumtemperatur kommen lassen.","Roggenteig muss nicht gedehnt und gefaltet werden, gründliches Mischen reicht.","Hält im Stoffbeutel oder Brotkasten 4–6 Tage, eingefroren etwa 2 Monate."] },
  { id:"muehlebrot", von:"Pipo", draw:"zeichnungen/muehlebrot.svg", name:"Mühlebrot", tags:["Brot & Backen"], season:"ganzjährig", color:"#8a5a2b", time:"ca. 3 Tage", serves:1, unit:"Brot",
    times:[["Zubereiten","ca. 30 Min."],["Gehen","48–72 Std. + ca. 2¾ Std."],["Backen","50–55 Min."]],
    ing:[[380,"g","Wasser, kalt","Teig"],[250,"g","Weissmehl","Teig"],[100,"g","Ruchmehl","Teig"],[50,"g","Roggenmehl, dunkel","Teig"],[100,"g","Dinkel-Vollkornmehl","Teig"],[12,"g","Salz","Teig"],[2,"g","frische Hefe","Teig"],[50,"g","Sauerteig (Anstellgut)","Teig"],[null,"","etwas Mehl zum Bestäuben","Zum Formen"]],
    steps:["Alle Zutaten in eine Schüssel geben und nur kurz mischen, bis keine Mehlnester mehr zu sehen sind. Nicht kneten.","Den Teig 3-mal im Abstand von 30 Minuten dehnen und falten: von allen Seiten zur Mitte ziehen, am besten mit leicht feuchten Händen.","Den Teig in eine leicht gefettete Box geben, zudecken und 48–72 Stunden im Kühlschrank reifen lassen.","Den Teig etwa 2 Stunden vor dem Formen aus dem Kühlschrank nehmen.","Auf eine gut bemehlte Arbeitsfläche geben und locker zu einer Kugel formen, ohne viel Spannung aufzubauen.","Mit dem Schluss nach oben in einen gut bemehlten Gärkorb legen und 40–50 Minuten bei Raumtemperatur gehen lassen.","Den Ofen mit einem Backstein oder Blech auf 250 °C Ober-/Unterhitze vorheizen.","Den Teigling auf Backpapier stürzen und mit einem Messer kreuzweise einschneiden.","Das Brot in den heissen Ofen schieben und sofort kräftig bedampfen. Die Temperatur auf 210 °C senken und 50–55 Minuten backen. Nach 20 Minuten den Dampf ablassen (Ofentür kurz öffnen).","Auf einem Gitter vollständig auskühlen lassen."],
    notes:["Der Sauerteig ist für das Aroma da und kann weggelassen werden. Das Brot gelingt auch nur mit Hefe.","Die Mehle lassen sich tauschen, solange es dieselbe Getreideart bleibt (Weizen zu Weizen, Dinkel zu Dinkel).","Statt auf dem Stein geht auch ein Gusseisentopf.","Hält im Stoffbeutel oder Brotkasten 3–4 Tage, eingefroren etwa 2 Monate."] },
  { id:"pan-de-cristal", von:"Pipo", draw:"zeichnungen/pan-de-cristal.svg", name:"Pan de Cristal", tags:["Brot & Backen"], season:"ganzjährig", color:"#b08a4e", time:"ca. 1½ Tage", serves:6, unit:"Brote",
    times:[["Zubereiten","ca. 30 Min."],["Gehen","ca. 30 Std."],["Backen","35–40 Min."]],
    ing:[[100,"g","Wasser, 35 °C warm","Sauerteig-Vorteig"],[50,"g","Sauerteig (Anstellgut)","Sauerteig-Vorteig"],[100,"g","Weissmehl (oder Manitobamehl)","Sauerteig-Vorteig"],[800,"g","Wasser, eiskalt","Autolyse"],[820,"g","Weissmehl (oder Manitobamehl)","Autolyse"],[80,"g","Roggenmehl, hell","Autolyse"],[23,"g","Salz","Autolyse"],[100,"g","Wasser (Bassinage), 35 °C warm","Hauptteig"],[null,"","etwas Olivenöl für das Becken","Hauptteig"],[null,"","reichlich Roggenmehl zum Bestäuben","Zum Formen"]],
    steps:["Für den Vorteig das warme Wasser mit dem Sauerteig gut verrühren. Das Mehl dazugeben und klumpenfrei mischen.","Den Vorteig zudecken und 5–6 Stunden bei etwa 30 °C gehen lassen (Ofen mit Licht oder Gärschrank), bis er sich verdoppelt hat.","Gleichzeitig für die Autolyse eiskaltes Wasser, Weissmehl, Roggenmehl und Salz in der Küchenmaschine etwa 2 Minuten mischen. In der Schüssel zugedeckt 5–6 Stunden in den Kühlschrank stellen.","Den Vorteig zur Autolyse geben und auf hoher Stufe etwa 20 Minuten kneten.","Das Bassinage-Wasser schluckweise unterkneten, bis es ganz aufgenommen ist.","Den Teig mit feuchten Händen in ein gefettetes Becken geben, zudecken und 4–5 Stunden bei Raumtemperatur gehen lassen.","In den ersten 2 Stunden alle 30 Minuten dehnen und falten, insgesamt 3- bis 4-mal: eine Seite leicht hochziehen und an den gegenüberliegenden Rand legen, von allen vier Seiten.","Danach den Teig zugedeckt 16 Stunden in den Kühlschrank stellen.","Den Teig aus dem Kühlschrank nehmen, nochmals dehnen und falten und 2 Stunden bei Raumtemperatur akklimatisieren lassen.","Die Arbeitsfläche grosszügig mit Roggenmehl bestäuben. Den Teig vorsichtig daraufgeben und von oben und unten je zur gegenüberliegenden Kante falten.","Gut bemehlen und in 6 gleich grosse Stücke teilen. Jedes Stück auf etwas Roggenmehl nochmals von unten und oben falten.","Die Teiglinge mit dem Schluss nach oben auf ein gut bemehltes Bäckertuch legen, bemehlen und zwischen den Stücken mit dem Tuch eine Falte bilden.","Zugedeckt 30 Minuten bei Raumtemperatur gehen lassen, danach 2–3 Stunden in den Kühlschrank stellen.","Den Ofen mit einem Backstahl in der unteren Hälfte auf 250 °C Ober-/Unterhitze vorheizen.","Die Teiglinge vorsichtig vom Tuch lösen, wenden und mit dem Schluss nach unten auf Backpapier legen. Mit dem Papier auf den heissen Stahl schieben.","Ohne Dampf 35–40 Minuten backen. Nach etwa 15 Minuten die Temperatur auf 230 °C senken."],
    notes:["Wenn nicht alle Brote auf einmal in den Ofen passen, den Teig erst kurz vor dem Backen portionieren.","Hält im Stoffbeutel oder Brotkasten 3–4 Tage, eingefroren etwa 2 Monate."] },
  { id:"manakish", von:"Pipo", draw:"zeichnungen/manakish.svg", name:"Manakish", tags:["Brot & Backen"], season:"ganzjährig", color:"#7a7a2e", time:"ca. 1 Tag", serves:6, unit:"Fladen",
    times:[["Zubereiten","ca. 30 Min."],["Gehen","12–16 Std. + ca. 1½ Std."],["Backen","3–4 Min. pro Fladen"]],
    ing:[[100,"g","Wasser, kalt","Vorteig"],[1,"g","frische Hefe","Vorteig"],[100,"g","Weissmehl","Vorteig"],[20,"g","Olivenöl","Hauptteig"],[10,"g","Salz","Hauptteig"],[5,"g","Rohzucker","Hauptteig"],[7,"g","frische Hefe","Hauptteig"],[400,"g","Weissmehl","Hauptteig"],[200,"g","Wasser, handwarm","Hauptteig"],[20,"g","Zaatar (Thymian-Sumach-Sesam-Mischung)","Belag"],[20,"g","Olivenöl","Belag"],[2,"EL","Wasser (nach Belieben)","Belag"],[null,"","etwas Weissmehl zum Bestäuben","Zum Formen"]],
    steps:["Für den Vorteig Wasser, Hefe und Mehl in der Küchenmaschine klumpenfrei mischen. Zugedeckt 12–16 Stunden bei Raumtemperatur gehen lassen.","Den Vorteig mit allen Zutaten für den Hauptteig in die Küchenmaschine geben. 3–4 Minuten auf kleiner Stufe kneten, dann auf mittlerer Stufe 10–12 Minuten weiterkneten.","Den Teig in ein gefettetes Becken geben, zudecken und 1 Stunde bei Raumtemperatur gehen lassen.","Für den Belag Zaatar und Olivenöl gut verrühren. Ist die Masse zu dick, mit 1–2 EL Wasser streichfähig machen.","Den Teig auf eine leicht bemehlte Arbeitsfläche geben, in Stücke von 140 g teilen und rund formen. Zugedeckt 10 Minuten ruhen lassen.","Die Kugeln bemehlen, im Mehl flach drücken und nochmals 10–20 Minuten ruhen lassen.","Den Ofen mit einem Backstahl in der unteren Hälfte auf 280 °C Ober-/Unterhitze vorheizen, oder so heiss, wie der Ofen geht.","Die Teiglinge nochmals flach drücken und mit dem Wallholz zu gleichmässigen, etwa 5 mm dicken Fladen ausrollen.","Die Fladen mit einer Gabel rundherum einstechen und gleichmässig mit der Zaatar-Mischung bestreichen.","Einzeln auf dem heissen Stahl 3–4 Minuten backen. Sie sollen nicht knusprig werden, sondern weich und faltbar bleiben."],
    notes:["Andere Variante: die Fladen zuerst ohne Belag 1–2 Minuten backen, bis sich Blasen bilden. Dann herausnehmen, einstechen, bestreichen und noch 2–3 Minuten fertig backen. So saugt der Teig etwas mehr Öl auf.","Reicht der Belag nicht, einfach mehr im gleichen Verhältnis (gleich viel Zaatar wie Olivenöl) anrühren.","Im Stoffbeutel 1–2 Tage haltbar, eingefroren etwa 2 Monate."] },
  { id:"pad-thai", von:"Pipo", draw:"zeichnungen/pad-thai.svg", name:"Pad Thai", tags:["Hauptgerichte"], season:"ganzjährig", color:"#b8432f", time:"ca. 30 Min.", serves:2, unit:"Personen",
    times:[["Vorbereiten","ca. 20 Min."],["Kochen","ca. 10 Min."]],
    ing:[[4,"","Knoblauchzehen","Vorbereiten"],[2,"","Frühlingszwiebeln","Vorbereiten"],[250,"g","Tofu","Vorbereiten"],[200,"g","Reisnudeln (3 mm breit)","Vorbereiten"],[2,"EL","Sesamöl","Pfanne"],[1,"EL","Kurkuma","Pfanne"],[2,"","Eier","Pfanne"],[4,"TL","Fischsauce","Pfanne"],[5,"TL","Austernsauce","Pfanne"],[2,"TL","Zucker","Pfanne"],[2,"EL","Wasser","Pfanne"],[250,"g","Mungobohnensprossen","Zum Anrichten"],[2,"EL","Erdnüsse, ungesalzen","Zum Anrichten"],[1,"TL","Chiligewürz (oder Chiliflocken)","Zum Anrichten"],[0.5,"","Limette","Zum Anrichten"]],
    steps:["Den Knoblauch in dünne Scheiben, die Frühlingszwiebeln in Ringe und den Tofu in grobe Würfel schneiden. Alles bereitstellen.","Die Reisnudeln nach Packungsangabe zubereiten und abtropfen lassen.","Das Sesamöl in einer grossen Bratpfanne bei mittlerer Hitze warm werden lassen. Den Knoblauch darin leicht anrösten.","Tofu und Kurkuma dazugeben und rundherum goldbraun und knusprig braten.","Den Tofu an den Pfannenrand schieben, die Eier in die freie Stelle schlagen, kurz stocken lassen und mit dem Tofu vermischen.","Fischsauce, Austernsauce, Zucker, Wasser und die Nudeln dazugeben und alles gut durchmischen, bis die Nudeln die Sauce aufgenommen haben.","Auf zwei Teller verteilen. Sprossen, Frühlingszwiebeln, Erdnüsse und Chiligewürz darüberstreuen. Die Limette vierteln und je ein Stück dazulegen."],
    notes:["Wer es schärfer mag, nimmt mehr Chili oder stellt es separat auf den Tisch.","Die Erdnüsse schmecken noch besser, wenn man sie kurz ohne Fett röstet und grob hackt."] },
  { id:"linsen-dal", von:"Pipo", draw:"zeichnungen/linsen-dal.svg", name:"Linsen-Dal", tags:["Hauptgerichte"], season:"ganzjährig", color:"#c07a2c", time:"ca. 30 Min.", serves:4, unit:"Personen",
    times:[["Zubereiten","ca. 15 Min."],["Kochen","ca. 15 Min."]],
    ing:[[null,"","etwas Butter zum Andünsten","Dal"],[2,"TL","Ingwer, gehackt","Dal"],[3,"","Knoblauchzehen, gehackt","Dal"],[2,"","Zwiebeln, gehackt","Dal"],[1.5,"EL","Garam Masala (oder Curry)","Dal"],[null,"","Gewürze nach Belieben (z. B. Kardamom, Kreuzkümmel, Chili, Paprika)","Dal"],[600,"ml","Gemüsebouillon","Dal"],[200,"g","rote Linsen","Dal"],[200,"g","Pelati (oder Tomaten), gewürfelt","Dal"],[null,"","1 Prise Salz","Abschmecken"],[1,"TL","Zucker","Abschmecken"],[1,"","Limette (Saft)","Abschmecken"],[1,"Bund","Peterli oder Koriander, fein gehackt","Abschmecken"],[180,"g","Joghurt nature","Zum Servieren"]],
    steps:["Die Butter in einer Pfanne warm werden lassen. Ingwer, Knoblauch und Zwiebeln darin andünsten.","Garam Masala oder Curry und die übrigen Gewürze kurz mitdünsten.","Mit der Bouillon ablöschen, die Linsen dazugeben und aufkochen. 10 Minuten köcheln lassen.","Die Tomaten dazugeben und nochmals etwa 5 Minuten kochen, bis die Linsen weich sind.","Mit Salz, Zucker, Limettensaft und den Kräutern abschmecken.","Anrichten und mit dem Joghurt servieren."],
    notes:["Passt zu Reis, Naan, Fladenbrot oder Paratha.","Für den Kräuterteil reichen 2–3 EL gehackter Peterli oder Koriander."] },
  { id:"butter-chicken", von:"Pipo", draw:"zeichnungen/butter-chicken.svg", name:"Butter Chicken", tags:["Fleisch"], season:"ganzjährig", color:"#8f3b3b", time:"ca. 45 Min.", serves:4, unit:"Personen",
    times:[["Vorbereiten","ca. 20 Min."],["Marinieren","20–30 Min."],["Kochen","ca. 25 Min."]],
    ing:[[600,"g","Pouletbrust, ohne Haut, gewürfelt","Marinade"],[4,"","Knoblauchzehen, gepresst","Marinade"],[2,"EL","Joghurt nature","Marinade"],[3,"EL","Olivenöl","Marinade"],[0.5,"","Zitrone (Saft)","Marinade"],[0.5,"TL","Kurkuma","Marinade"],[1,"TL","Chilipulver","Marinade"],[1,"TL","Paprikapulver","Marinade"],[1,"TL","Garam Masala","Marinade"],[null,"","Salz und Pfeffer","Marinade"],[60,"ml","Sonnenblumenöl","Sauce"],[4,"","Knoblauchzehen","Sauce"],[15,"g","Ingwer","Sauce"],[1,"","grosse Zwiebel, gewürfelt","Sauce"],[80,"g","Butter","Sauce"],[60,"g","Cashewnüsse","Sauce"],[0.5,"TL","Kurkuma","Sauce"],[1,"TL","Paprikapulver","Sauce"],[1,"TL","Chilipulver","Sauce"],[1,"TL","Korianderpulver","Sauce"],[1,"TL","Garam Masala","Sauce"],[1,"TL","Kreuzkümmel, gemahlen","Sauce"],[500,"ml","passierte Tomaten","Sauce"],[200,"ml","Vollrahm","Sauce"],[1,"EL","getrocknete Bockshornkleeblätter","Sauce"],[null,"","1 Prise Zucker","Sauce"],[1,"Bund","Koriander oder Peterli, gehackt","Zum Servieren"],[1,"TL","Chiliflocken (nach Belieben)","Zum Servieren"]],
    steps:["Das Poulet mit allen Zutaten für die Marinade mischen und zugedeckt 20–30 Minuten ziehen lassen.","Knoblauch und Ingwer schälen und im Mörser zu einer Paste zerstossen.","Das Öl in einer Pfanne erhitzen und die Zwiebel darin andünsten.","Die Hälfte der Butter darin schmelzen lassen.","Die Hitze etwas reduzieren. Knoblauch-Ingwer-Paste, Gewürze und Cashewnüsse dazugeben und 30–40 Sekunden mitdünsten, ohne dass etwas anbrennt.","Mit den passierten Tomaten ablöschen, aufkochen und zugedeckt bei kleiner Hitze etwa 6 Minuten köcheln lassen.","Die Sauce vom Herd nehmen und etwas abkühlen lassen. Inzwischen das Poulet in einer zweiten Pfanne rundherum scharf anbraten und beiseitestellen. Es muss noch nicht ganz durch sein.","Die Sauce im Mixer oder mit dem Stabmixer cremig pürieren.","Zurück in die Pfanne geben, Bockshornklee, Zucker und zwei Drittel des Rahms dazugeben und aufkochen. Ist die Sauce zu dick, mit etwas Wasser verdünnen.","Das Poulet und die restliche Butter dazugeben und zugedeckt 3–5 Minuten köcheln lassen. Mit Salz und Pfeffer abschmecken.","Mit Koriander bestreuen, nach Belieben Chiliflocken darüberstreuen und mit dem restlichen Rahm verzieren."],
    notes:["Passt zu Basmatireis oder Naan.","Statt passierter Tomaten gehen auch 5 frische Tomaten, gewürfelt, oder gehackte Tomaten aus der Dose.","Das Poulet nur kurz anbraten, es gart in der Sauce fertig und bleibt so zart."] },
  { id:"spaghetti-carbonara", von:"Pipo", draw:"zeichnungen/spaghetti-carbonara.svg", name:"Spaghetti Carbonara", tags:["Hauptgerichte"], season:"ganzjährig", color:"#b8432f", time:"ca. 25 Min.", serves:4, unit:"Personen",
    times:[["Vorbereiten","ca. 15 Min."],["Kochen","ca. 10 Min."]],
    ing:[[400,"g","Spaghetti","Pasta"],[null,"","Salz für das Kochwasser","Pasta"],[150,"g","Guanciale (Schweinebackenspeck)","Sauce"],[6,"","Eigelb","Sauce"],[40,"g","Pecorino, gerieben","Sauce"],[null,"","schwarzer Pfeffer, frisch gemahlen","Sauce"]],
    steps:["Reichlich Salzwasser aufkochen und die Spaghetti darin al dente kochen.","Inzwischen beim Guanciale die Rinde wegschneiden und den Speck würfeln. In einer beschichteten Pfanne ohne Öl bei mittlerer Hitze knusprig braten, dann die Herdplatte ausschalten.","Eigelb, Pecorino, viel Pfeffer und eine Schöpfkelle Kochwasser in einer Schüssel mit dem Schwingbesen zu einer glatten Sauce verrühren.","Vor dem Abgiessen noch 1–2 Schöpfkellen Kochwasser beiseitestellen.","Die Spaghetti abgiessen und direkt in die nur noch lauwarme Pfanne zum Speck geben. Die Eiersauce dazugiessen und sofort gut mischen. Ist es zu wenig cremig, etwas vom beiseitegestellten Kochwasser dazugeben.","Mit Pfeffer abschmecken und sofort in vorgewärmten tiefen Tellern servieren."],
    notes:["Die Pfanne darf nicht mehr heiss sein, sonst stockt das Eigelb und es gibt Rührei statt einer cremigen Sauce.","Klassisch ohne Rahm: die Cremigkeit kommt nur vom Eigelb, Käse und Kochwasser.","Die übrigen Eiweisse lassen sich z. B. für Meringues oder ein Omelett brauchen."] },
  { id:"cannelloni", von:"Pipo", draw:"zeichnungen/cannelloni.svg", name:"Cannelloni", tags:["Hauptgerichte"], season:"ganzjährig", color:"#b8432f", time:"ca. 1½ Std.", serves:4, unit:"Personen",
    times:[["Vorbereiten","ca. 50 Min."],["Backen","ca. 30 Min."]],
    ing:[[null,"","etwas Olivenöl","Tomatensauce"],[1,"","Knoblauchzehe","Tomatensauce"],[700,"ml","passierte Tomaten","Tomatensauce"],[null,"","Salz und Pfeffer","Tomatensauce"],[300,"g","frischer Spinat","Füllung"],[300,"g","Ricotta","Füllung"],[20,"g","Parmesan, gerieben","Füllung"],[250,"g","Cannelloni","Füllung"],[150,"g","Mozzarella","Zum Überbacken"]],
    steps:["Etwas Olivenöl in einer Pfanne warm werden lassen. Den Knoblauch in dünne Scheiben schneiden und einige Minuten darin andünsten.","Mit den passierten Tomaten ablöschen, mit Salz und Pfeffer würzen und bei kleiner Hitze 30 Minuten köcheln lassen.","Inzwischen den Spinat kurz blanchieren, in einem Sieb gut abtropfen und abkühlen lassen. Gut ausdrücken und klein schneiden.","Spinat, Ricotta und Parmesan mischen und mit Salz und Pfeffer würzen.","Den Ofen auf 180 °C Umluft vorheizen.","Den Boden einer rechteckigen Gratinform mit etwas Tomatensauce bedecken.","Die Cannelloni mit der Füllung füllen (am einfachsten mit einem Spritzsack) und nebeneinander in die Form legen.","Mit der restlichen Tomatensauce bedecken und den Mozzarella in Scheiben darauf verteilen.","Mit Alufolie zudecken und etwa 20 Minuten backen. Die Folie entfernen und nochmals 10 Minuten backen, bis der Käse geschmolzen und leicht braun ist.","Vor dem Servieren kurz abkühlen lassen."],
    notes:["Die Cannelloni ungekocht füllen, sie garen in der Sauce im Ofen.","Statt frischem Spinat gehen auch etwa 250 g aufgetauter Tiefkühl-Blattspinat."] },
  { id:"tagliatelle-lachs", von:"Pipo", draw:"zeichnungen/tagliatelle-lachs.svg", name:"Tagliatelle mit Lachs", tags:["Fisch"], season:"ganzjährig", color:"#2f5f7a", time:"ca. 30 Min.", serves:4, unit:"Personen",
    times:[["Vorbereiten","ca. 10 Min."],["Kochen","ca. 20 Min."]],
    ing:[[null,"","Salz für das Kochwasser","Pasta"],[400,"g","Tagliatelle","Pasta"],[0.5,"","Lauch (ca. 50 g)","Sauce"],[125,"g","frischer Blattspinat","Sauce"],[50,"g","Rucola","Sauce"],[250,"g","Lachsfilet, ohne Haut","Sauce"],[null,"","etwas Olivenöl","Sauce"],[100,"ml","Weisswein, trocken","Sauce"],[125,"ml","Vollrahm","Sauce"],[1,"EL","Zitronensaft","Sauce"],[125,"g","Mascarpone","Sauce"],[null,"","Salz und Pfeffer","Sauce"]],
    steps:["Reichlich Salzwasser in einem grossen Topf aufkochen.","Den Lauch rüsten und in grobe Ringe schneiden. Spinat und Rucola waschen und trocken schütteln. Den Lachs trocken tupfen und grob würfeln.","Etwas Olivenöl in einer grossen Pfanne erhitzen und den Lachs darin kurz scharf anbraten. Herausnehmen und beiseitestellen.","Die Tagliatelle ins kochende Wasser geben und al dente kochen.","Den Spinat in der Pfanne bei mittlerer Hitze zusammenfallen lassen, den Lauch dazugeben und kurz mitdünsten.","Mit dem Weisswein ablöschen und etwas einkochen lassen. Rahm, Zitronensaft und Mascarpone dazugeben und bei kleiner Hitze etwa 8 Minuten köcheln lassen.","Den Lachs wieder dazugeben und mit Salz und Pfeffer abschmecken.","Die Tagliatelle abgiessen, gut abtropfen lassen und direkt in die Pfanne geben. Alles gut mischen und 1 Minute ziehen lassen.","In tiefen Tellern anrichten, je eine Handvoll Rucola darauflegen und heiss servieren."],
    notes:["Statt Tagliatelle passen auch Linguine oder Pappardelle.","Etwas abgeriebene Zitronenschale macht die Sauce noch frischer.","Leichter wird es mit Frischkäse oder Crème fraîche statt Mascarpone."] },
  { id:"spaghetti-sardellen", von:"Pipo", draw:"zeichnungen/spaghetti-sardellen.svg", name:"Spaghetti mit Sardellen", tags:["Fisch"], season:"ganzjährig", color:"#2f5f7a", time:"ca. 45 Min.", serves:4, unit:"Personen",
    times:[["Vorbereiten","ca. 30 Min."],["Kochen","ca. 15 Min."]],
    ing:[[500,"g","frische Sardellen","Sauce"],[1,"Bund","Peterli","Sauce"],[1,"","Knoblauchzehe","Sauce"],[4,"EL","Olivenöl","Sauce"],[1,"","Bio-Zitrone (Saft und abgeriebene Schale)","Sauce"],[null,"","Salz","Sauce"],[400,"g","Spaghetti","Pasta"],[null,"","Salz für das Kochwasser","Pasta"]],
    steps:["Die Sardellen ausnehmen, Kopf, Schwanz und Mittelgräte entfernen und die Filets je nach Grösse in 2–3 Stücke schneiden.","Peterli und Knoblauch fein hacken. Etwas Peterli zum Bestreuen beiseitelegen.","Das Olivenöl in einer grossen Pfanne erhitzen und Knoblauch und Peterli darin andünsten, ohne dass sie dunkel werden.","Inzwischen die Spaghetti in reichlich Salzwasser al dente kochen.","Die Sardellen in die Pfanne geben und einige Minuten garen. Mit Salz und dem Zitronensaft abschmecken und bei kleiner Hitze warm halten.","Vor dem Abgiessen etwas Kochwasser beiseitestellen. Die Spaghetti abgiessen, in die Pfanne geben und mit der Sauce mischen. Nach Bedarf schluckweise Kochwasser dazugeben.","Zum Schluss Zitronenschale und den restlichen Peterli unterheben und sofort servieren."],
    notes:["Die Sardellen kann man sich am Fischstand auch gleich filetieren lassen.","Das Kochwasser nur nach und nach dazugeben, damit die Sauce nicht zu flüssig wird."] },
  { id:"panettone", von:"Pipo", draw:"zeichnungen/panettone.svg", name:"Panettone", tags:["Brot & Backen"], season:[11,12,1], color:"#c08a3e", time:"ca. 3 Tage", serves:4, unit:"Panettoni (à 500 g)",
    times:[["Auffrischen","ca. 12 Std."],["Kneten","ca. 3 Std."],["Gehen","ca. 1 Tag"],["Backen","45–50 Min."],["Hängen und Ruhen","ca. 18 Std. + 3–7 Tage"]],
    ing:[[50,"g","Sauerteig (Lievito madre)","Lievito madre auffrischen"],[250,"g","Panettone- oder Manitobamehl","Lievito madre auffrischen"],[125,"g","Wasser, 22–24 °C","Lievito madre auffrischen"],
      [40,"g","Akazienhonig (oder Agavensirup)","Mix aromatico"],[2,"","Vanilleschoten","Mix aromatico"],[2,"","Bio-Orangen (abgeriebene Schale)","Mix aromatico"],[2,"","Bio-Zitronen (abgeriebene Schale)","Mix aromatico"],
      [260,"g","Rosinen","Früchte"],[260,"g","getrocknete Cranberries","Früchte"],
      [180,"g","Zucker","1. Teig"],[160,"g","Wasser","1. Teig"],[460,"g","Panettone- oder Manitobamehl","1. Teig"],[14,"","Eigelb (ca. 260 g)","1. Teig"],[280,"g","Butter, weich","1. Teig"],
      [120,"g","Panettone- oder Manitobamehl","2. Teig"],[30,"g","Zucker","2. Teig"],[3,"","Eigelb (ca. 50 g)","2. Teig"],[54,"g","Butter, weich","2. Teig"],[10,"g","Salz","2. Teig"],[50,"g","Wasser","2. Teig"],
      [null,"","etwas Butter zum Einfetten","Formen und Backen"],[4,"","Panettone-Papierformen (für 500 g)","Formen und Backen"]],
    steps:["Den Lievito madre mindestens eine Woche lang jeden Tag füttern und bei Raumtemperatur stehen lassen, damit er richtig kräftig ist. Zum Füttern dasselbe Mehl nehmen wie für den Panettone.","Am Backtag um etwa 8 Uhr 50 g Lievito madre mit 50 g Mehl und 25 g Wasser verkneten, zu einer Kugel formen und in ein hohes, schmales Glas geben. Bei etwa 28 °C stehen lassen (ausgeschalteter Ofen mit Licht oder Gärbox).","Nach etwa 4 Stunden 100 g davon mit 100 g Mehl und 50 g Wasser verkneten und zurück ins Glas geben. Den Rest im Kühlschrank aufbewahren.","Nach weiteren 4 Stunden nochmals 100 g mit 100 g Mehl und 50 g Wasser auffrischen. Er sollte sich jedes Mal in 3–4 Stunden verdoppeln.","Für den Mix aromatico Honig, das Mark der Vanilleschoten und die abgeriebene Schale von Orangen und Zitronen mischen. Zugedeckt in den Kühlschrank stellen.","Rosinen und Cranberries mit heissem Wasser übergiessen und 30 Minuten quellen lassen. Gut abtropfen, in ein altes Küchentuch wickeln und über Nacht trocknen lassen.","Die Butter für beide Teige bei Raumtemperatur weich werden lassen. Den Zucker für den 1. Teig im Wasser auflösen und kalt stellen. Eigelb abwägen und kalt stellen, das Mehl sieben. Schüssel und Knethaken der Küchenmaschine für einige Stunden in den Tiefkühler stellen.","Gegen 20 Uhr für den 1. Teig 230 g vom aufgefrischten Lievito madre in Stücke zupfen und mit dem Zuckerwasser in die Schüssel geben. Mit dem Flachrührer rühren, bis er sich langsam mit dem Wasser verbindet.","Löffelweise Mehl dazugeben, bis der Teig dicker wird. Auf den Knethaken wechseln und auf kleinster Stufe abwechselnd Mehl und Eigelb einarbeiten, bis der Teig Spannung hat und sich von der Schüssel löst.","Die Teigtemperatur immer wieder messen: Sie darf nie über 26 °C steigen. Wird es zu warm, den Teig zugedeckt 15–30 Minuten in den Tiefkühler stellen.","Die Butter stückweise einarbeiten, jedes Stück erst, wenn das vorherige ganz aufgenommen ist. Das dauert mit Pausen 45–90 Minuten. Am Ende lässt sich ein hauchdünnes Fenster ziehen, ohne dass der Teig reisst.","Den Teig in eine leicht gefettete Teigwanne geben, die Höhe markieren, zudecken und bei etwa 28 °C gehen lassen, bis er sich verdreifacht hat. Das dauert 10–16 Stunden.","Die Luft aus dem Teig drücken und ihn 30–60 Minuten kühl stellen. Inzwischen die Zutaten für den 2. Teig bereitstellen.","Den 1. Teig mit Mehl und Zucker auf kleinster Stufe etwa 15 Minuten kneten, bis er wieder elastisch ist.","Das Eigelb in 2–3 Portionen einarbeiten. Dann abwechselnd Butter, 50 g Mix aromatico und Salz dazugeben. Zum Schluss schluckweise bis zu 50 g Wasser einarbeiten, bis der Teig weich und elastisch ist. Auch hier nie über 26 °C.","Die Früchte kurz (etwa 30 Sekunden) auf kleiner Stufe untermischen. Den Teig auf eine mit Butter gefettete Arbeitsfläche stürzen und die Früchte von Hand sanft verteilen.","Den Teig in 4 Stücke zu je 550 g teilen und ungedeckt 1 Stunde bei Raumtemperatur stehen lassen, damit sich eine Haut bildet.","Mit gebutterten Händen jedes Stück zu einer straffen Kugel formen und 30 Minuten ruhen lassen. Das noch zweimal wiederholen.","Die Kugeln mit dem Schluss nach unten in die Papierformen legen. Unten zwei kleine Löcher für die Nadeln einstechen. Mit Folie zudecken und bei etwa 28 °C gehen lassen, bis der Teig 2 cm unter dem Rand ist. Das dauert 5–10 Stunden.","Die Folie entfernen und die Panettoni 45 Minuten stehen lassen, damit sich eine Haut bildet. Den Ofen auf 165 °C Ober-/Unterhitze vorheizen.","Die Panettoni mit einer Rasierklinge kreuzweise einschneiden und ein kleines Stück Butter in die Mitte legen.","Etwa 45–50 Minuten backen, bis die Kerntemperatur 92–94 °C erreicht. Nicht länger, sonst wird er trocken.","Sofort zwei lange Metallstäbe oder Stricknadeln durch die Löcher stechen und die Panettoni kopfüber etwa 12 Stunden aufhängen, damit sie nicht zusammenfallen.","Umdrehen, die Nadeln entfernen und noch etwa 6 Stunden auskühlen lassen. Dann in Cellophansäcke packen und mindestens 3 Tage, besser eine Woche, ruhen lassen."],
    notes:["Ein Panettone braucht viel Zeit. Am besten einen ruhigen Zeitraum ohne Stress wählen.","Für 2 Panettoni à 1 kg den Teig in 2 Stücke zu 1100 g teilen und etwa 70 Minuten backen.","Statt Cranberries passen auch getrocknete Aprikosen oder gute kandierte Früchte.","Wer mag, besprüht die Oberfläche hauchdünn mit Feinsprit (aus der Apotheke). So hält der Panettone etwa 4 Wochen.","Die Gärtemperatur von etwa 28 °C erreicht man im ausgeschalteten Ofen mit eingeschaltetem Licht. Die Temperatur immer wieder prüfen."] },
  { id:"pizza", von:"Pipo", draw:"zeichnungen/pizza.svg", name:"Pizza", tags:["Hauptgerichte"], season:"ganzjährig", color:"#b8432f", time:"ca. 2 Tage", serves:6, unit:"Pizzen",
    times:[["Zubereiten","ca. 30 Min."],["Gehen","ca. 49 Std."],["Backen","60–90 Sek. pro Pizza"]],
    ing:[[1000,"g","Pizzamehl (Weizenmehl Typ 00)","Teig"],[2.5,"g","frische Hefe","Teig"],[680,"g","Wasser, kalt","Teig"],[30,"g","Meersalz","Teig"],[400,"g","Pelati (San Marzano)","Tomatensauce"],[5,"g","Olivenöl","Tomatensauce"],[5,"g","Salz","Tomatensauce"],[1,"Bund","Basilikum (für Sauce und Belag)","Tomatensauce"],[null,"","etwas Hartweizengriess (Semola)","Zum Formen"],[30,"g","Parmesan","Belag"],[375,"g","Mozzarella (Fior di Latte)","Belag"],[null,"","etwas Olivenöl","Belag"]],
    steps:["Mehl, Hefe und Wasser in der Küchenmaschine auf kleiner Stufe 2–3 Minuten mischen.","Schneller kneten. Nach etwa 9 Minuten das Salz dazugeben und unterkneten.","Zum Schluss etwa 1 Minute auf höchster Stufe kneten und den Teig aus der Maschine nehmen.","Den Teig einmal dehnen und falten, zudecken und 15 Minuten ruhen lassen.","Den Teig in 6 gleich grosse Stücke von etwa 280 g teilen und rund formen.","Die Teiglinge in eine Gärbox legen, zudecken und 1 Stunde bei Raumtemperatur gehen lassen. Danach für 46 Stunden in den Kühlschrank stellen.","Für die Tomatensauce Pelati, Olivenöl, Salz und eine Handvoll Basilikum im Mixer fein pürieren.","Die Teiglinge 2 Stunden vor dem Backen aus dem Kühlschrank nehmen und bei Raumtemperatur akklimatisieren lassen.","Den Pizzaofen auf 420 °C vorheizen.","Jeden Teigling in Hartweizengriess wenden. Auf dem Griess mit den Fingerkuppen flach drücken und so die Luft in den Rand schieben. Wenden und wiederholen.","Den Teig ohne Mehl vorsichtig etwas auseinanderziehen.","Etwas Tomatensauce verteilen, ein paar Basilikumblätter vom Bund darauflegen, etwa 5 g Parmesan darüberreiben und mit Mozzarella belegen. Mit wenig Olivenöl beträufeln.","Die Pizza auf die Pizzaschaufel ziehen, kurz in Form bringen und in den heissen Ofen schieben. 60–90 Sekunden backen."],
    notes:["Ohne Pizzaofen: den Backofen mit einem Pizzastein in der unteren Hälfte auf 290 °C Ober-/Unterhitze (oder so heiss wie möglich) vorheizen und die Pizzen 4–5 Minuten backen.","Die Mozzarella-Menge ist ein Richtwert, etwa eine halbe Kugel pro Pizza.","Ungebackene Teiglinge lassen sich gut einfrieren."] },
  { id:"burebrot", von:"Hüttenrezept", draw:"zeichnungen/burebrot.svg", name:"Burebrot", tags:["Brot & Backen"], season:"ganzjährig", color:"#a0742a", time:"ca. 2 Std.", serves:2, unit:"Brote",
    times:[["Kneten","12 Min."],["Gehen","30 Min. + 20 Min."],["Backen","ca. 40 Min."]],
    ing:[[1000,"g","Burebrot-Mehl (Typ 1100, hell oder dunkel)","Teig"],[20,"g","Salz","Teig"],[14,"g","Trockenhefe","Teig"],[710,"ml","Wasser, kalt","Teig"],[null,"","etwas Mehl","Zum Bestäuben"]],
    steps:["Zwei Cakeformen (ca. 30 cm) mit Backpapier auslegen.","Mehl, Salz und Hefe mischen. Das Wasser dazugeben, einen Teil davon zurückbehalten und erst nach und nach am Rand einfliessen lassen, damit sich keine Mehlnester bilden.","Den Teig 5 Minuten langsam und 7 Minuten schneller kneten (von Hand gut 15 Minuten). Er soll feucht bleiben.","Zugedeckt 30 Minuten gehen lassen, dabei 1–2 Mal die Luft herauskneten.","Den Teig halbieren, zwei längliche Brote formen (Verschluss nach unten) und in die Formen legen. 20 Minuten gehen lassen. In dieser Zeit den Ofen auf 230 °C vorheizen.","Die Brote mit Mehl bestäuben und tief einschneiden.","Ca. 40 Minuten backen. Sofort aus den Formen nehmen und auf einem Gitter auskühlen lassen."],
    notes:["Ein kompaktes, kräftiges Brot. Der Teig darf nicht zu warm werden: im Sommer kaltes, im Winter handwarmes Wasser nehmen.","Burebrot-Mehl gibt es in der Bäckerei oder im Online-Handel. Ersatz: halb Ruchmehl, halb Roggenmehl.","In der Hütte wird das Burebrot auch im Holzofen gebacken: runde Brote à 580 g Teig, bei 290–300 °C einschiessen, nach 20 Minuten umschichten. Ein Teil Sauerteigpulver (Levit) gibt mehr Aroma.","Variante mit Frischmilch: einen Viertel des Wassers durch Milch ersetzen."] },
  { id:"campagnard-brot", von:"Hüttenrezept", draw:"zeichnungen/campagnard-brot.svg", name:"Campagnard-Brot", tags:["Brot & Backen"], season:"ganzjährig", color:"#a0742a", time:"ca. 2½ Std.", serves:2, unit:"Brote",
    times:[["Kneten","12 Min."],["Gehen","60 Min. + 30 Min."],["Backen","ca. 40 Min."]],
    ing:[[1000,"g","Campagnard-Mehl, dunkel","Teig"],[670,"ml","Wasser, kalt","Teig"],[23,"g","Salz","Teig"],[13,"g","Trockenhefe","Teig"],[null,"","etwas Weissmehl","Zum Bestäuben"]],
    steps:["Zwei Cakeformen (ca. 30 cm) mit Backpapier auslegen.","Alle Zutaten 12 Minuten zu einem glatten Teig kneten (von Hand etwa 20 Minuten).","Den Teig zugedeckt 60 Minuten nicht zu warm ruhen lassen. Zum Schluss die Luft herauskneten.","Zwei längliche Brote formen, mit Weissmehl bestäuben und in die Formen legen. An der Wärme 30 Minuten gehen lassen. Den Ofen auf 200 °C vorheizen.","Ca. 40 Minuten backen. Sofort aus den Formen nehmen und auf einem Gitter auskühlen lassen."],
    notes:["Passt zum Frühstück, für Sandwiches, Fondue und Käseschnitten.","Campagnard-Mehl ist eine fertige Mehlmischung aus der Bäckerei. In der Hütte kommt noch etwas Backmittel dazu, zu Hause geht es ohne.","Ob das Brot durch ist, merkt man beim Klopfen auf den Boden: Es klingt hohl.","Erst ganz ausgekühlt in einem Papiersack aufbewahren. Für länger als drei Tage einfrieren."] },
  { id:"grahambrot", von:"Hüttenrezept", draw:"zeichnungen/grahambrot.svg", name:"Grahambrot", tags:["Brot & Backen"], season:"ganzjährig", color:"#8a5a2b", time:"ca. 2½ Std.", serves:2, unit:"Brote",
    times:[["Kneten","10 Min."],["Gehen","50 Min. + 30 Min."],["Backen","ca. 1 Std."]],
    ing:[[1000,"g","Grahammehl (Weizenvollkornmehl)","Teig"],[715,"ml","Wasser, kalt","Teig"],[14,"g","frische Hefe","Teig"],[35,"g","Rapsöl","Teig"],[21,"g","Salz","Teig"],[1,"","Eigelb (oder etwas Wasser)","Zum Bestreichen"]],
    steps:["Alle Zutaten 8–10 Minuten zu einem glatten Teig kneten. Der Teig soll nicht wärmer als 22 °C werden.","Zugedeckt 50 Minuten gehen lassen, dabei zweimal die Luft herauskneten.","Den Teig halbieren, zuerst rund, dann länglich formen und in zwei mit Backpapier ausgelegte Cakeformen legen.","Gehen lassen, bis die Brote gut aufgegangen sind, und mit Wasser oder Eigelb bestreichen. Den Ofen auf 220 °C vorheizen.","40–50 Minuten in der Form backen, dann aus der Form nehmen und nochmals 15–20 Minuten backen. So gibt es eine schöne, feste Kruste."] },
  { id:"huettenbrot", von:"Hüttenrezept", draw:"zeichnungen/huettenbrot.svg", name:"Hüttenbrot", tags:["Brot & Backen"], season:"ganzjährig", color:"#8a5a2b", time:"ca. 2½ Std.", serves:2, unit:"Brote",
    times:[["Kneten","10–20 Min."],["Gehen","45 Min. + 30 Min."],["Backen","ca. 40 Min."]],
    ing:[[1000,"g","Hüttenbrot-Mehl (Mehlmischung)","Teig"],[670,"ml","Wasser, kalt","Teig"],[15,"g","Trockenhefe","Teig"],[null,"","etwas Weissmehl","Zum Bestäuben"]],
    steps:["Zwei Cakeformen (ca. 30 cm) mit Backpapier auslegen.","Mehlmischung, Wasser und Hefe kräftig zu einem geschmeidigen Teig kneten. Mit der Maschine 10 Minuten, von Hand etwa 20 Minuten.","Zugedeckt 30–45 Minuten gehen lassen. Dann kurz die Luft herauskneten.","Zwei längliche Brote formen, mit Weissmehl bestäuben und in die Formen legen. An der Wärme 30 Minuten gehen lassen. Den Ofen auf 180 °C vorheizen.","Ca. 40 Minuten backen. Sofort aus den Formen nehmen und auf einem Gitter auskühlen lassen."],
    notes:["Das Hausbrot der Hütte, zum Frühstück, für Sandwiches, Fondue und Käseschnitten.","Die Hüttenbrot-Mischung enthält schon alles ausser Hefe und Wasser: Halbweissmehl, Ruchmehl, Roggenmehl, Dinkelmehl, Soja, Leinsamen, Sonnenblumenkerne, Buchweizen, Weizenschrot, Sauerteigpulver und Salz.","Der Teig darf beim Kneten nicht zu warm werden (22–24 °C).","Erst ganz ausgekühlt in einem Papiersack aufbewahren. Für länger als drei Tage einfrieren."] },
  { id:"kartoffelbrot", von:"Hüttenrezept", draw:"zeichnungen/kartoffelbrot.svg", name:"Kartoffelbrot", tags:["Brot & Backen"], season:"ganzjährig", color:"#a0742a", time:"ca. 1½ Std.", serves:2, unit:"Brote",
    times:[["Kneten","10 Min."],["Gehen","20 Min. + 20 Min."],["Backen","ca. 40 Min."]],
    ing:[[1000,"g","Kartoffelbrot-Mehl (Mehlmischung)","Teig"],[710,"ml","Wasser","Teig"],[17,"g","Trockenhefe","Teig"],[null,"","etwas Mehl","Zum Wenden"]],
    steps:["Zwei Cakeformen mit Backpapier auslegen.","Alle Zutaten zu einem geschmeidigen Teig kneten. Der Teig soll beim Kneten nicht wärmer als 22–24 °C werden. Er ist recht feucht.","Zugedeckt 20 Minuten gehen lassen und einmal die Luft herauskneten.","Den Teig in zwei Stücke à etwa 900 g teilen, in Mehl wenden und in die Formen legen.","Gehen lassen, bis die Brote etwa drei Viertel grösser sind. Den Ofen auf 200 °C vorheizen.","Ca. 40 Minuten rösch ausbacken, aus den Formen nehmen und auskühlen lassen."],
    notes:["Die Kartoffelbrot-Mischung enthält Halbweissmehl, Ruchmehl, Roggenmehl, Kartoffelflocken, Weizenmalzflocken, Sauerteigpulver und Salz.","Ersatz für zu Hause: 800 g Halbweissmehl, 100 g Roggenmehl, 100 g Kartoffelflocken (Stocki) und 20 g Salz."] },
  { id:"multikornbrot", von:"Hüttenrezept", draw:"zeichnungen/multikornbrot.svg", name:"Multikornbrot", tags:["Brot & Backen"], season:"ganzjährig", color:"#8a5a2b", time:"ca. 2½ Std.", serves:2, unit:"Brote",
    times:[["Kneten","12–20 Min."],["Gehen","50 Min. + 20 Min."],["Backen","ca. 40 Min."]],
    ing:[[1000,"g","Multikorn-Mehl, dunkel (Mehlmischung)","Teig"],[620,"ml","Wasser, kalt","Teig"],[14,"g","Trockenhefe","Teig"],[20,"g","Salz","Teig"],[null,"","etwas Mehl","Zum Bestäuben"]],
    steps:["Zwei Cakeformen mit Backpapier auslegen.","Alle Zutaten zu einem geschmeidigen Teig kneten. Mit der Maschine 12 Minuten, von Hand etwa 20 Minuten.","Zugedeckt 50 Minuten gehen lassen. Danach die Luft herauskneten.","Zwei Brote à etwa 820 g formen, mit Mehl bestäuben und in die Formen legen. 20 Minuten gehen lassen. Den Ofen auf 200 °C vorheizen.","Ca. 40 Minuten backen, nach der halben Zeit auf 180 °C zurückschalten. Sofort aus den Formen nehmen und auskühlen lassen."],
    notes:["Die Mischung enthält Weizenmehl, Sonnenblumenkerne, Leinsamen, Haferflocken, Roggen-, Gersten- und Dinkelmehl, Sesam, Buchweizen, Soja, Maisgries, Hirse und geröstetes Gerstenmalz.","Mit weniger Hefe (3 g) über Nacht gehen lassen: Das Brot bleibt länger frisch und ist bekömmlicher.","Eignet sich auch für Partybrötchen und Kleingebäck."] },
  { id:"roggenbrot", von:"Hüttenrezept", draw:"zeichnungen/roggenbrot.svg", name:"Roggenbrot", tags:["Brot & Backen"], season:"ganzjährig", color:"#6e4a2e", time:"ca. 2 Std.", serves:2, unit:"Brote",
    times:[["Kneten","10 Min."],["Gehen","30 Min. + 30 Min."],["Backen","ca. 40 Min."]],
    ing:[[900,"g","Roggenbrot-Mehl (Mehlmischung)","Teig"],[690,"ml","Wasser, 18 °C","Teig"],[17,"g","Salz","Teig"],[12,"g","Trockenhefe","Teig"],[null,"","etwas Weissmehl","Zum Bestäuben"]],
    steps:["Zwei Cakeformen mit Backpapier auslegen.","Alle Zutaten 10 Minuten kneten. Der Teig soll etwa 25 °C warm werden.","Zugedeckt 30 Minuten ruhen lassen. Zum Schluss die Luft herauskneten.","Zwei längliche Brote formen, mit Weissmehl bestäuben und in die Formen legen. An der Wärme 20–30 Minuten gehen lassen. Den Ofen auf 230 °C vorheizen.","Ca. 40 Minuten heiss backen. Sofort aus den Formen nehmen und auf einem Gitter auskühlen lassen."],
    notes:["Passt zum Frühstück und zu kalten Plättli.","Roggenbrot-Mehl (z. B. «Roggen Rustic») gibt es als fertige Mischung in der Bäckerei. Ersatz: 600 g Roggenmehl und 300 g Ruchmehl."] },
  { id:"ruchbrot", von:"Hüttenrezept", draw:"zeichnungen/ruchbrot.svg", name:"Ruchbrot", tags:["Brot & Backen"], season:"ganzjährig", color:"#a0742a", time:"ca. 1 Tag", serves:2, unit:"Brote",
    times:[["Vorteig","6–10 Std."],["Kneten","15 Min."],["Gehen","1 Std. + 30 Min."],["Backen","ca. 40 Min."]],
    ing:[[300,"g","Ruchmehl","Vorteig"],[250,"ml","Wasser","Vorteig"],[7,"g","Trockenhefe","Vorteig"],[450,"g","Ruchmehl","Teig"],[250,"ml","Wasser","Teig"],[15,"g","Salz","Teig"],[7,"g","Trockenhefe","Teig"],[null,"","etwas Weissmehl","Zum Bestäuben"]],
    steps:["Am Vorabend für den Vorteig Ruchmehl, Wasser und Hefe kräftig mischen und zugedeckt 6–10 Stunden kühl stellen.","Am nächsten Tag Ruchmehl, Wasser, Salz und Hefe zusammen mit dem Vorteig 15 Minuten kräftig kneten.","Den Teig zugedeckt 1 Stunde nicht zu warm ruhen lassen. Zum Schluss die Luft herauskneten.","Zwei längliche Brote formen, mit Weissmehl bestäuben und in zwei mit Backpapier ausgelegte Cakeformen legen. An der Wärme 30 Minuten gehen lassen. Den Ofen auf 180 °C vorheizen.","Ca. 40 Minuten backen. Sofort aus den Formen nehmen und auf einem Gitter auskühlen lassen."],
    notes:["Der Vorteig gibt dem Brot mehr Aroma und es bleibt länger frisch.","Ohne Vorteig: alles zusammen kneten und mit nur 3 g Hefe über Nacht gehen lassen.","In der Hütte wird das Ruchbrot auch im Holzofen gebacken, als frei geformte runde Brote."] },
  { id:"zaehringerbrot", von:"Hüttenrezept", draw:"zeichnungen/zaehringerbrot.svg", name:"Zähringerbrot", tags:["Brot & Backen"], season:"ganzjährig", color:"#8a5a2b", time:"ca. 2 Std.", serves:2, unit:"Brote",
    times:[["Kneten","12 Min."],["Gehen","30 Min. + 20 Min."],["Backen","ca. 40 Min."]],
    ing:[[700,"g","Zähringer-Mehl (5-Korn-Mischung)","Teig"],[14,"g","Salz","Teig"],[14,"g","Sauerteigpulver (Levit)","Teig"],[25,"g","frische Hefe","Teig"],[470,"ml","Wasser","Teig"],[null,"","etwas Mehl","Zum Bestäuben"]],
    steps:["Alle Zutaten 5 Minuten langsam und 7 Minuten schneller kneten. Einen Teil des Wassers zurückbehalten und am Rand einfliessen lassen, damit sich keine Mehlnester bilden.","Zugedeckt 30 Minuten gehen lassen und 1–2 Mal die Luft herauskneten.","Zwei runde Brote formen und auf einem bemehlten Tuch zugedeckt 20 Minuten ruhen lassen. Den Ofen mit einem Blech auf 250 °C vorheizen.","Die Brote mit Mehl bestäuben und tief einschneiden. Aufs heisse Blech setzen.","Ca. 40 Minuten backen, nach 10 Minuten auf 210 °C zurückschalten. Auf einem Gitter auskühlen lassen."],
    notes:["Ein kompaktes Mehrkornbrot. Es braucht etwas weniger Wasser als das Burebrot.","In der Hütte werden 33 «Pfünder» auf einmal im Holzofen bei 290–300 °C gebacken."] },
  { id:"pizzateig", von:"Pipo", draw:"zeichnungen/pizzateig.svg", name:"Pizzateig", tags:["Brot & Backen"], season:"ganzjährig", color:"#a0742a", time:"ca. 2 Tage", serves:6, unit:"Pizzen",
    times:[["Zubereiten","ca. 20 Min."],["Gehen","ca. 49 Std."]],
    ing:[[1000,"g","Pizzamehl (Weizenmehl Typ 00)","Teig"],[2.5,"g","frische Hefe","Teig"],[680,"g","Wasser, kalt","Teig"],[30,"g","Meersalz","Teig"],[null,"","etwas Hartweizengriess (Semola)","Zum Formen"]],
    steps:["Mehl, Hefe und Wasser in der Küchenmaschine auf kleiner Stufe 2–3 Minuten mischen.","Schneller kneten. Nach etwa 9 Minuten das Salz dazugeben und unterkneten.","Zum Schluss etwa 1 Minute auf höchster Stufe kneten und den Teig aus der Maschine nehmen.","Den Teig einmal dehnen und falten, zudecken und 15 Minuten ruhen lassen.","Den Teig in 6 gleich grosse Stücke von etwa 280 g teilen und rund formen.","Die Teiglinge in eine Gärbox legen, zudecken und 1 Stunde bei Raumtemperatur gehen lassen. Danach für 46 Stunden in den Kühlschrank stellen.","Die Teiglinge 2 Stunden vor dem Backen aus dem Kühlschrank nehmen und bei Raumtemperatur akklimatisieren lassen.","Jeden Teigling in Hartweizengriess wenden, mit den Fingerkuppen flach drücken, so dass die Luft in den Rand wandert, und ohne Mehl sanft auseinanderziehen."],
    notes:["Sauce, Belag und Backen stehen im Rezept «Pizza».","Ungebackene Teiglinge lassen sich gut einfrieren."] },
  { id:"nussgipfel", von:"Hüttenrezept", draw:"zeichnungen/nussgipfel.svg", name:"Nussgipfel", tags:["Brot & Backen"], season:"ganzjährig", color:"#c08a3e", time:"ca. 1¾ Std.", serves:6, unit:"Gipfel",
    times:[["Teig","15 Min."],["Gehen","30 Min. + 30 Min."],["Formen","20 Min."],["Backen","ca. 25 Min."]],
    ing:[[300,"g","Weissmehl","Hefeteig"],[5,"g","Salz","Hefeteig"],[50,"g","Zucker","Hefeteig"],[21,"g","frische Hefe","Hefeteig"],[0.5,"","Vanilleschote","Hefeteig"],[170,"ml","Milch, lauwarm","Hefeteig"],[50,"g","Butter, weich","Hefeteig"],[200,"g","gemahlene Haselnüsse","Nussfüllung"],[80,"g","Zucker","Nussfüllung"],[1,"","Eiweiss","Nussfüllung"],[4,"EL","Milch","Nussfüllung"],[1,"","Eigelb","Zum Bestreichen"],[3,"EL","Milch","Zum Bestreichen"],[1,"EL","Aprikosenkonfitüre","Zum Glasieren"],[2,"EL","Zucker","Zum Glasieren"]],
    steps:["Für den Hefeteig Mehl, Salz und Zucker mischen und die Hefe dazubröckeln. Die Vanilleschote auskratzen und das Mark dazugeben.","Die Milch dazugiessen und kurz mischen. Die Butter in Stücken dazugeben und etwa 5 Minuten zu einem glatten Teig kneten. Zugedeckt an einem warmen Ort 30 Minuten gehen lassen.","Für die Füllung Haselnüsse, Zucker, Eiweiss und Milch zu einer formbaren Masse mischen.","Den Teig zu einem Kreis von 40 cm Durchmesser auswallen und wie eine Pizza in sechs Dreiecke schneiden.","Je 60 g Füllung zu einer Wurst rollen und an die breite Kante eines Dreiecks legen. Die Ecken links und rechts einklappen und das Dreieck von unten her eng zur Spitze aufrollen.","Die Gipfel mit Abstand auf ein mit Backpapier belegtes Blech legen, mit einem feuchten Tuch zudecken und an einem warmen Ort 30 Minuten gehen lassen. Den Ofen auf 200 °C vorheizen.","Eigelb und Milch verrühren und die Gipfel damit bestreichen. 20–25 Minuten goldbraun backen und auskühlen lassen.","Die Konfitüre erwärmen, die Gipfel dünn damit bestreichen und im Zucker wenden."],
    notes:["In der Glecksteinhütte werden die Nussgipfel mit Blätterteig gemacht: Blätterteig in Quadrate und dann in Dreiecke schneiden, Nussfüllung mit dem Spritzsack als Wurst darauf, Ränder mit Ei bestreichen, einrollen und bei 220 °C 20–30 Minuten backen.","Mit Blätterteig rasch und an einem kühlen Ort arbeiten.","Fertig geformte, noch nicht bestrichene Gipfel kann man auf dem Blech einfrieren und später auftauen, bestreichen und backen."] },
  { id:"geriebener-teig", von:"Hüttenrezept", draw:"zeichnungen/geriebener-teig.svg", name:"Geriebener Teig", tags:["Brot & Backen"], season:"ganzjährig", color:"#c08a3e", time:"ca. 40 Min.", serves:1, unit:"Blech (28 cm)",
    times:[["Zubereiten","10 Min."],["Kühlen","30 Min."]],
    ing:[[200,"g","Weissmehl","Teig"],[0.5,"TL","Salz","Teig"],[80,"g","Butter, kalt","Teig"],[80,"ml","Wasser","Teig"],[0.5,"EL","Essig","Teig"]],
    steps:["Mehl und Salz in eine Schüssel geben.","Die Butter in Stücken dazugeben und sorgfältig mit dem Mehl verreiben, bis die Masse gleichmässig krümelig ist.","Wasser und Essig dazugeben und rasch zu einem Teig zusammenfügen, nicht kneten.","Mindestens 15–30 Minuten kühl stellen."],
    notes:["Für Wähen, Kuchen, Kräpfli und Pasteten.","In ein feuchtes Tuch gewickelt hält der Teig im Kühlschrank 3–4 Tage, im Tiefkühler 2–3 Monate."] },
  { id:"muerbeteig", von:"Hüttenrezept", draw:"zeichnungen/muerbeteig.svg", name:"Mürbeteig", tags:["Brot & Backen"], season:"ganzjährig", color:"#c08a3e", time:"ca. 40 Min.", serves:1, unit:"Blech (28 cm)",
    times:[["Zubereiten","10 Min."],["Kühlen","30 Min."]],
    ing:[[200,"g","Weissmehl","Teig"],[20,"g","Zucker","Teig"],[null,"","2 Prisen Salz","Teig"],[100,"g","Butter, kalt","Teig"],[0.5,"","Bio-Zitrone (Schale und Saft, nach Belieben)","Teig"],[1,"","Ei","Teig"],[2,"EL","Vollrahm","Teig"]],
    steps:["Mehl, Zucker und Salz in einer Schüssel mischen.","Die Butter in Stücken dazugeben und sorgfältig mit dem Mehl verreiben, bis die Masse gleichmässig krümelig ist.","Nach Belieben Zitronenschale dazureiben und den Saft dazugeben.","Ei und Rahm dazugeben und sorgfältig zu einem Teig zusammenfügen, nicht kneten.","Mindestens 30 Minuten kühl stellen."],
    notes:["Für feine Fruchtkuchen und Törtchen.","In ein feuchtes Tuch gewickelt hält der Teig im Kühlschrank 3–4 Tage, im Tiefkühler 2–3 Monate."] },
  { id:"apfelmus-streuselkuchen", von:"Hüttenrezept", draw:"zeichnungen/apfelmus-streuselkuchen.svg", name:"Apfelmus-Streuselkuchen", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 1 Std.", serves:20, unit:"Stück",
    times:[["Zubereiten","20 Min."],["Backen","ca. 40 Min."]],
    ing:[[170,"g","Butter, weich","Streuselteig"],[130,"g","Zucker","Streuselteig"],[1,"","Päckli Vanillezucker","Streuselteig"],[0.5,"TL","Zimt","Streuselteig"],[1,"","Ei","Streuselteig"],[330,"g","Weissmehl","Streuselteig"],[2,"TL","Backpulver","Streuselteig"],[800,"g","Apfelmus","Füllung"],[70,"g","Rosinen","Füllung"]],
    steps:["Ein Backblech mit Backpapier auslegen. Den Ofen auf 180 °C vorheizen.","Butter, Zucker, Vanillezucker und Zimt schaumig rühren. Das Ei darunterrühren.","Mehl und Backpulver mischen und darunterreiben, bis der Teig schön streuselig ist.","Etwas mehr als die Hälfte der Streusel aufs Blech geben und als Boden andrücken.","Apfelmus und Rosinen mischen und auf dem Boden verteilen. Die restlichen Streusel darüberstreuen.","In der Ofenmitte ca. 40 Minuten backen."],
    notes:["Schmeckt auch sehr gut mit Schlagrahm."] },
  { id:"apfelpastete", von:"Hüttenrezept", draw:"zeichnungen/apfelpastete.svg", name:"Apfelpastete", tags:["Desserts"], season:[9,10,11,12,1,2,3], color:"#9a4d6e", time:"ca. 2¾ Std.", serves:1, unit:"Springform (28 cm)",
    times:[["Teig","30 Min."],["Kühlen","1 Std."],["Füllen","30 Min."],["Backen","ca. 50 Min."]],
    ing:[[400,"g","Weissmehl","Teig"],[null,"","1 Messerspitze Salz","Teig"],[200,"g","Zucker","Teig"],[null,"","1 Messerspitze Zimt","Teig"],[null,"","1 Prise Nelkenpulver","Teig"],[1,"EL","Backpulver","Teig"],[160,"g","Butter, kalt","Teig"],[1,"","Ei","Teig"],[2,"","Eigelb","Teig"],[2,"EL","Milch","Teig"],[600,"g","Äpfel (z. B. Boskoop oder Sauergrauech)","Füllung"],[2,"EL","Zucker","Füllung"],[0.5,"TL","Zimt","Füllung"],[1,"","Eiweiss, leicht verquirlt","Füllung"],[1,"","Eigelb","Zum Bestreichen"],[1,"TL","Milch","Zum Bestreichen"],[null,"","etwas Zucker","Zum Bestreuen"]],
    steps:["Mehl, Salz, Zucker, Zimt, Nelkenpulver und Backpulver in einer Schüssel mischen.","Die kalte Butter in Stücken dazugeben und zu einer krümeligen Masse verreiben. Eine Mulde formen.","Ei, Eigelb und Milch verrühren, in die Mulde giessen und rasch zu einem Teig zusammenfügen. In Klarsichtfolie gewickelt 1 Stunde kühl stellen.","Eine Springform mit Backpapier auslegen. Den Ofen auf 180 °C vorheizen.","Zwei Drittel des Teigs auf wenig Mehl auswallen und die Form damit auslegen, mit Rand.","Die Äpfel schälen, in Scheiben schneiden und auf dem Teig verteilen. Mit Zucker und Zimt bestreuen.","Den überstehenden Teigrand über die Füllung legen und mit Eiweiss bepinseln.","Den restlichen Teig zu einem Deckel in der Grösse der Form auswallen, auf die Äpfel legen und den Rand gut andrücken.","Eigelb und Milch verrühren, den Deckel damit bestreichen und mit Zucker bestreuen.","In der unteren Ofenhälfte ca. 50 Minuten backen."],
    notes:["Lauwarm oder kalt servieren."] },
  { id:"brownies", von:"Hüttenrezept", draw:"zeichnungen/brownies.svg", name:"Brownies", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 50 Min.", serves:20, unit:"Stück",
    times:[["Zubereiten","20 Min."],["Backen","ca. 25 Min."]],
    ing:[[190,"g","Butter","Teig"],[250,"g","dunkle Schokolade (Couverture)","Teig"],[50,"g","dunkle Schokolade, gewürfelt","Teig"],[150,"g","Zucker","Teig"],[3,"","Eier","Teig"],[null,"","2 Prisen Salz","Teig"],[1,"","Päckli Vanillezucker","Teig"],[180,"g","Weissmehl","Teig"],[225,"g","Baumnüsse, gehackt","Teig"]],
    steps:["Eine eckige Backform (ca. 25 × 35 cm) mit Backpapier auslegen, die Ecken einschneiden. Den Ofen auf 200 °C vorheizen.","Butter und Couverture in Stücke brechen und zusammen im Wasserbad schmelzen.","Die gewürfelte Schokolade und den Zucker dazugeben und mischen.","Eier, Salz und Vanillezucker darunterrühren, dann das Mehl.","Die Baumnüsse gut untermischen.","Die Masse in die Form giessen und gleichmässig, nicht zu dünn verteilen.","Ca. 25 Minuten backen. In Stücke schneiden, wenn die Brownies ausgekühlt sind."],
    notes:["Brownies sollen nach dem Backen innen feucht sein: Bei der Nadelprobe bleibt noch etwas Teig hängen."] },
  { id:"caramelkoepfli", von:"Hüttenrezept", draw:"zeichnungen/caramelkoepfli.svg", name:"Caramelköpfli", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 2¼ Std.", serves:5, unit:"Köpfli",
    times:[["Zubereiten","15 Min."],["Kühlen","mind. 2 Std."]],
    ing:[[50,"g","Zucker","Caramel"],[50,"ml","Wasser","Caramel"],[500,"ml","Milch","Creme"],[55,"g","Caramelcreme-Pulver (Flanpulver)","Creme"],[null,"","Schlagrahm (nach Belieben)","Zum Garnieren"],[null,"","geröstete Mandelstifte (nach Belieben)","Zum Garnieren"]],
    steps:["Fünf Förmchen bereitstellen.","Den Zucker in einer Pfanne bernsteinfarben caramelisieren. Mit dem Wasser ablöschen und zu einem Sirup köcheln. Mit einem kalten Löffel die Dicke prüfen.","Den Caramelsirup gleichmässig in die Förmchen verteilen.","Die Milch auf ca. 80 °C erwärmen. Das Cremepulver mit dem Schwingbesen einrühren und kurz aufkochen.","Die Creme vorsichtig in die Förmchen füllen und mindestens 2 Stunden kühl stellen.","Zum Servieren auf Teller stürzen und mit Schlagrahm und Mandelstiften garnieren."],
    notes:["Einfach und schnell gemacht.","In der Hütte wird die Milch aus Milchpulver und Wasser angerührt."] },
  { id:"cremeschnitten", von:"Hüttenrezept", draw:"zeichnungen/cremeschnitten.svg", name:"Cremeschnitten", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 3 Std.", serves:12, unit:"Stück",
    times:[["Teig vorbereiten","20 Min. + 1 Std. kühlen"],["Backen","12–15 Min."],["Creme","20 Min."],["Zusammensetzen","20 Min."],["Gefrieren","1 Std."]],
    ing:[[450,"g","Blätterteig, ausgewallt","Teigböden"],[500,"ml","Milch","Backcreme"],[4,"EL","Maizena","Backcreme"],[8,"EL","Zucker","Backcreme"],[2,"","Eier","Backcreme"],[0.5,"","Vanilleschote","Backcreme"],[4,"","Blatt Gelatine","Backcreme"],[2,"EL","Kirsch (nach Belieben)","Backcreme"],[400,"ml","Vollrahm","Backcreme"],[1,"","Päckli Rahmhalter","Backcreme"],[500,"g","Himbeeren, tiefgekühlt","Füllung"],[null,"","Himbeergelee (nach Belieben)","Deckel"],[150,"g","Puderzucker","Glasur"],[2,"EL","Zitronensaft (oder Wasser oder Kirsch)","Glasur"]],
    steps:["Den Blätterteig in drei gleich grosse Teile schneiden. Alle Ränder mit einem scharfen, heissen und trockenen Messer gerade schneiden. Die Platten mit einer Gabel dicht einstechen, damit sie keine Blasen werfen.","Die Teigplatten mit Backpapier dazwischen möglichst 1 Stunde kühl stellen. Den Ofen auf 200 °C vorheizen.","Die Platten auf der Rückseite des Blechs in der Ofenmitte 12–15 Minuten backen und sofort vom Blech lösen.","Für die Creme Milch, Maizena, Zucker und Eier mischen. Die Vanilleschote aufschneiden, das Mark auskratzen und mit der Schote dazugeben. Unter Rühren mit dem Schwingbesen aufkochen und die Pfanne vom Feuer ziehen. Die Schote entfernen.","Die Gelatine in kaltem Wasser einweichen, leicht ausdrücken und unter die heisse Creme rühren. Nach Belieben den Kirsch beifügen. Die Creme kalt rühren.","Den Rahm mit dem Rahmhalter steif schlagen und unter die ausgekühlte, leicht fest gewordene Creme ziehen.","Die gebackenen Böden nochmals gleich gross schneiden. Den schönsten umgekehrt als Deckel verwenden.","Den ersten Boden mit den Himbeeren belegen und mit knapp der Hälfte der Creme bestreichen. Den zweiten Boden darauflegen, mit der restlichen Creme bestreichen und den Deckel darauflegen.","Nach Belieben den Deckel mit warmem Himbeergelee bestreichen und fest werden lassen.","Puderzucker und Flüssigkeit zu einer Glasur rühren, die einen Löffelrücken überzieht. Auf dem Deckel verstreichen.","Die Cremeschnitten etwa 1 Stunde in den Tiefkühler stellen. Dann lassen sie sich mit einem heissen Messer (Sägemesser) gut in Stücke schneiden."],
    notes:["Für ein Hüttenblech (30 × 40 cm) braucht es drei Blätterteigplatten und etwa die doppelte Menge Creme.","Das Messer zum Schneiden in heisses Wasser tauchen."] },
  { id:"englische-haferflockenguetzli", von:"Hüttenrezept", draw:"zeichnungen/englische-haferflockenguetzli.svg", name:"Englische Haferflockenguetzli", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 30 Min.", serves:1, unit:"Blech",
    times:[["Zubereiten","10 Min."],["Backen","10–15 Min."]],
    ing:[[150,"g","Butter","Teig"],[90,"g","Zucker","Teig"],[3,"EL","Honig","Teig"],[0.25,"TL","Salz","Teig"],[300,"g","Haferflocken","Teig"]],
    steps:["Ein Blech mit hohem Rand (oder eine eckige Form) mit Backpapier auslegen. Den Ofen auf 180 °C vorheizen.","Die Butter in einer grossen Pfanne schmelzen.","Zucker, Honig und Salz beigeben und auf kleinem Feuer gut darunter mischen. Vom Herd nehmen.","Die Haferflocken beigeben und gut mischen.","Die Masse 1 cm dick ins Blech streichen und glatt drücken.","In der Ofenmitte 10–15 Minuten backen.","Noch warm in viereckige Guetzli schneiden."],
    notes:["Passt zu Kaffee und Tee.","Die Brösmeli vom Schneiden sind ein feiner knuspriger Schmuck für Dessertcremen."] },
  { id:"fruechtekuchen", von:"Hüttenrezept", draw:"zeichnungen/fruechtekuchen.svg", name:"Früchtekuchen", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 1½ Std.", serves:1, unit:"Wähenblech (28 cm)",
    times:[["Zubereiten","30 Min."],["Kühlen","30 Min."],["Backen","30–45 Min."]],
    ing:[[100,"g","Zucker","Teig"],[null,"","1 Prise Salz","Teig"],[1,"","Ei, gross","Teig"],[100,"g","Butter, weich","Teig"],[200,"g","Weissmehl","Teig"],[2,"EL","gemahlene Haselnüsse oder Mandeln","Belag"],[750,"g","Früchte (Äpfel, Aprikosen, Zwetschgen, Rhabarber)","Belag"],[3,"","Eier","Guss"],[300,"ml","Milch","Guss"],[10,"g","Vanillecreme-Pulver","Guss"],[60,"g","Zucker","Guss"]],
    steps:["Die Butter rechtzeitig aus dem Kühlschrank nehmen. Das Wähenblech mit Backpapier auslegen.","Zucker, Salz, Ei und Butter schaumig rühren.","Das Mehl dazugeben und vorsichtig mischen, nicht kneten. Den Teig mindestens 30 Minuten kühl stellen.","Den Ofen auf 220 °C vorheizen. Den Teig leicht mehlen, rund auswallen und ins Blech legen.","Die gemahlenen Nüsse auf den Teigboden streuen.","Die Früchte schneiden und gleichmässig darauf verteilen: Äpfel in Schnitze, Aprikosen und Zwetschgen entsteinen und halbieren, Rhabarber in kleine Stücke.","Eier, Milch, Cremepulver und Zucker gut mischen und über die Früchte giessen.","In der Ofenmitte 30–45 Minuten backen."],
    notes:["Die gemahlenen Nüsse saugen den Saft auf, das ist vor allem bei saftigen Früchten wichtig.","Tiefgekühlte Früchte gefroren auf genug gemahlene Nüsse legen.","Den Teig kann man gut auf Vorrat machen: In Klarsichtfolie hält er im Kühlschrank bis 3 Tage."] },
  { id:"fruechte-blechkuchen", von:"Hüttenrezept", draw:"zeichnungen/fruechte-blechkuchen.svg", name:"Früchte-Blechkuchen", tags:["Desserts"], season:[6,7,8,9,10], color:"#9a4d6e", time:"ca. 1½ Std.", serves:20, unit:"Stück",
    times:[["Zubereiten","30 Min."],["Backen","ca. 50 Min."]],
    ing:[[130,"g","Butter, weich","Teig"],[130,"g","Zucker","Teig"],[3,"","Eier, klein","Teig"],[null,"","1 Prise Salz","Teig"],[1,"","Bio-Zitrone (abgeriebene Schale; oder Orange)","Teig"],[270,"g","Weissmehl","Teig"],[3,"TL","Backpulver","Teig"],[550,"g","Früchte (Aprikosen, Zwetschgen, Rhabarber, Äpfel)","Belag"],[40,"g","Mandelsplitter","Belag"],[40,"g","Zucker","Belag"],[null,"","etwas Puderzucker","Zum Servieren"]],
    steps:["Ein Backblech mit Backpapier auslegen, die Ecken einschneiden. Den Ofen auf 200 °C vorheizen.","Butter und Zucker schaumig rühren. Eier, Salz und Zitronenschale beigeben und weiterrühren.","Mehl und Backpulver mischen und darunter mischen.","Den Teig aufs Blech geben und mit einem nassen Spachtel gleichmässig verstreichen.","Die Früchte entsteinen, halbieren, vierteln oder in Stücke schneiden und dicht nebeneinander in den Teig stecken.","Mit Mandelsplittern und Zucker bestreuen.","Bei guter Mittelhitze 45–60 Minuten backen.","Vor dem Servieren mit Puderzucker bestäuben."] },
  { id:"haselnusskuchen", von:"Hüttenrezept", draw:"zeichnungen/haselnusskuchen.svg", name:"Haselnusskuchen", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 2 Std.", serves:1, unit:"Kuchenblech (28 cm)",
    times:[["Teig","10 Min. + 1 Std. kühlen"],["Füllung","10 Min."],["Backen","35–45 Min."]],
    ing:[[200,"g","Weissmehl","Teig"],[80,"g","Butter, kalt","Teig"],[80,"ml","Wasser","Teig"],[0.5,"EL","Essig","Teig"],[null,"","1 Prise Salz","Teig"],[2,"EL","Aprikosenkonfitüre","Teig"],[300,"g","gemahlene Haselnüsse","Füllung"],[3,"","Eier","Füllung"],[200,"g","Zucker","Füllung"],[1,"TL","Zimt","Füllung"],[null,"","1 Prise Salz","Füllung"],[100,"ml","Vollrahm","Füllung"],[100,"ml","Milch","Füllung"],[1,"EL","Weissmehl","Füllung"],[null,"","etwas Puderzucker","Zum Servieren"]],
    steps:["Mehl in eine Schüssel geben, die Butter in Flocken dazugeben und mit dem Mehl verreiben.","Wasser, Essig und Salz dazugeben und rasch zu einem glatten Teig kneten. 1 Stunde kühl stellen.","Das Kuchenblech mit Backpapier auslegen. Den Ofen auf 180 °C vorheizen.","Den Teig auswallen, ins Blech legen und den Boden mit der Konfitüre bestreichen.","Nach Belieben die Haselnüsse kurz rösten. Mit allen übrigen Zutaten der Füllung zu einem Guss mixen und auf den Teigboden geben.","35–45 Minuten backen.","Vor dem Servieren mit Puderzucker bestäuben."],
    notes:["Statt nur gemahlenen kann man zur Hälfte gehackte Haselnüsse nehmen.","Der Kuchen bleibt 4–5 Tage frisch."] },
  { id:"kastanienkuchen", von:"Hüttenrezept", draw:"zeichnungen/kastanienkuchen.svg", name:"Kastanienkuchen", tags:["Desserts"], season:[10,11,12,1,2], color:"#9a4d6e", time:"ca. 2 Std.", serves:1, unit:"Springform (26 cm)",
    times:[["Zubereiten","30 Min."],["Backen","ca. 40 Min."],["Glasieren","15 Min."]],
    ing:[[200,"g","Puderzucker","Teig"],[270,"g","Kastanienpüree","Teig"],[30,"ml","Kirsch","Teig"],[135,"g","Butter, flüssig","Teig"],[4,"","Eigelb","Teig"],[null,"","1 Prise Salz","Teig"],[200,"g","gemahlene Haselnüsse","Teig"],[4,"","Eiweiss","Teig"],[130,"g","dunkle Schokolade","Glasur"],[1.5,"EL","Butter, geschmolzen","Glasur"]],
    steps:["Den Boden der Springform mit Backpapier bespannen, den Rand mit Butter bestreichen und mehlen. Den Ofen auf 200 °C vorheizen.","Puderzucker, Kastanienpüree, Kirsch, flüssige Butter, Eigelb und Salz gut rühren.","Die Haselnüsse daruntermischen.","Das Eiweiss steif schlagen und sorgfältig darunterziehen. In die Form füllen.","Auf der untersten Rille ca. 40 Minuten backen und gut auskühlen lassen.","Die Schokolade langsam auf höchstens 50 °C erwärmen, mit der Butter mischen und den Kuchen gleichmässig damit überziehen."],
    notes:["Der Kuchen lässt sich gut aufbewahren und schmeckt am besten nach 2–3 Tagen.","Nicht zu kalt lagern, sonst wird die Schokoladenglasur grau.","Ergibt 12 Stücke."] },
  { id:"kokos-schokolade-wuerfel", von:"Hüttenrezept", draw:"zeichnungen/kokos-schokolade-wuerfel.svg", name:"Kokos-Schokolade-Würfel", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 1 Std.", serves:20, unit:"Stück",
    times:[["Zubereiten","20 Min."],["Backen","ca. 30 Min."],["Glasieren","10 Min."]],
    ing:[[230,"g","Weissmehl","Teig"],[190,"g","Zucker","Teig"],[1,"","Päckli Vanillezucker","Teig"],[2,"EL","Kakaopulver, ungesüsst","Teig"],[2,"TL","Backpulver","Teig"],[null,"","1 Prise Salz","Teig"],[165,"g","Butter","Teig"],[2,"","Eier","Teig"],[230,"ml","Milch","Teig"],[40,"g","Butter","Glasur"],[155,"g","Puderzucker","Glasur"],[2,"EL","Kakaopulver, ungesüsst","Glasur"],[3,"EL","Espresso, kalt","Glasur"],[50,"g","Kokosraspel","Glasur"]],
    steps:["Ein Backblech mit Backpapier auslegen, die Ecken einschneiden. Den Ofen auf 180 °C vorheizen.","Mehl, Zucker, Vanillezucker, Kakao, Backpulver und Salz in einer Schüssel mischen.","Die Butter schmelzen und etwas abkühlen lassen. Mit Eiern und Milch unter die Mehlmischung rühren.","Den Teig aufs Blech geben und in der Ofenmitte ca. 30 Minuten backen. Etwas abkühlen lassen und mit einem Holzspiessli mehrmals einstechen.","Für die Glasur die Butter schmelzen. Puderzucker, Kakao und Espresso darunterrühren und auf dem warmen Kuchen verteilen.","Mit Kokosraspeln bestreuen und in Würfel schneiden."],
    notes:["In der Hütte heisst er auch «Gmüürlikuchen»."] },
  { id:"lebkuchen", von:"Hüttenrezept", draw:"zeichnungen/lebkuchen.svg", name:"Lebkuchen", tags:["Desserts"], season:[11,12,1], color:"#9a4d6e", time:"ca. 50 Min.", serves:20, unit:"Stück",
    times:[["Zubereiten","15 Min."],["Backen","ca. 35 Min."]],
    ing:[[330,"g","Weissmehl","Teig"],[230,"g","Zucker","Teig"],[1.5,"EL","Lebkuchengewürz","Teig"],[1.5,"EL","Kakaopulver, ungesüsst","Teig"],[1,"EL","Schokoladenpulver (z. B. Caotina)","Teig"],[2,"TL","Backpulver","Teig"],[330,"ml","Milch, kalt","Teig"],[130,"ml","Vollrahm","Teig"],[130,"ml","Sonnenblumenöl","Teig"],[null,"","etwas Puderzucker","Zum Servieren"]],
    steps:["Ein Backblech mit Backpapier auslegen, die Ecken einschneiden. Den Ofen auf 160 °C vorheizen.","Mehl, Zucker, Lebkuchengewürz, Kakao, Schokoladenpulver und Backpulver in einer grossen Schüssel mit dem Schwingbesen gut mischen.","Milch, Rahm und Öl beigeben und glatt rühren.","Die Masse aufs Blech geben und ca. 35 Minuten backen.","Vor dem Servieren mit Puderzucker bestäuben."],
    notes:["Variante: mit Schokoladenglasur überziehen.","Schoggikuchen: statt Lebkuchengewürz zusätzlich 1½ EL Schokoladenpulver und 1 EL Kakao nehmen."] },
  { id:"linzertorte", von:"Hüttenrezept", draw:"zeichnungen/linzertorte.svg", name:"Linzertorte", tags:["Desserts"], season:[10,11,12,1], color:"#9a4d6e", time:"ca. 1¼ Std.", serves:1, unit:"Springform (28 cm)",
    times:[["Zubereiten","40 Min."],["Backen","ca. 30 Min."]],
    ing:[[225,"g","Butter, weich","Teig"],[225,"g","Zucker","Teig"],[1,"","Ei","Teig"],[0.5,"TL","Salz","Teig"],[1,"TL","Zimt","Teig"],[null,"","1 Prise Nelkenpulver","Teig"],[300,"g","gemahlene Haselnüsse oder Mandeln","Teig"],[300,"g","Weissmehl","Teig"],[450,"g","Konfitüre (Beeren oder Aprikosen)","Füllung"],[1,"","Eigelb","Zum Bestreichen"]],
    steps:["Den Boden der Springform mit Backpapier auslegen. Den Ofen auf 180 °C vorheizen.","Butter, Zucker und Ei zusammen schaumig rühren. Salz, Zimt und Nelkenpulver beimischen.","Nüsse und Mehl dazugeben und zu einem Teig kneten.","Aus zwei Dritteln des Teigs einen Boden mit Rand formen. Die Konfitüre darauf verteilen.","Den restlichen Teig auswallen, Streifen schneiden oder Formen ausstechen und auf die Konfitüre legen.","Das Eigelb mit wenig Wasser mischen und den Teig damit bestreichen.","Auf der untersten Rille ca. 30 Minuten backen."],
    notes:["Frisch gebackene Linzertorte nicht sofort anschneiden, sonst läuft die Konfitüre aus."] },
  { id:"meringuierter-beerenkuchen", von:"Hüttenrezept", draw:"zeichnungen/meringuierter-beerenkuchen.svg", name:"Meringuierter Beerenkuchen", tags:["Desserts"], season:[6,7,8,9], color:"#9a4d6e", time:"ca. 1½ Std.", serves:1, unit:"Springform (28 cm)",
    times:[["Zubereiten","20 Min."],["Backen","70–75 Min."]],
    ing:[[130,"g","Butter, weich","Teig"],[130,"g","Zucker","Teig"],[1,"","Päckli Vanillezucker","Teig"],[4,"","Eigelb","Teig"],[270,"g","Weissmehl","Teig"],[2,"TL","Backpulver","Teig"],[2,"EL","Milch","Teig"],[330,"g","Beeren oder Früchte","Belag"],[4,"","Eiweiss","Meringue"],[200,"g","Zucker","Meringue"],[100,"g","gemahlene Haselnüsse","Meringue"]],
    steps:["Den Boden der Springform mit Backpapier auslegen, den Rand mit Butter einfetten. Den Ofen auf 170 °C vorheizen.","Butter, Zucker, Vanillezucker und Eigelb gut rühren.","Mehl und Backpulver dazumischen. Wenig Milch dazugeben, damit der Teig weniger fest wird. In die Form füllen.","Den Teigboden mit den Beeren belegen.","Das Eiweiss steif schlagen. Den Zucker dazugeben und glänzend weiterschlagen. Die Haselnüsse darunterziehen.","Die Meringuemasse über die Beeren geben.","Bei mittlerer Hitze 70–75 Minuten backen."],
    notes:["Frisch hat der Kuchen einen knusprigen Meringuedeckel. Auch nach 1–3 Tagen mit weicherem Deckel schmeckt er noch fein."] },
  { id:"rueblitorte", von:"Hüttenrezept", draw:"zeichnungen/rueblitorte.svg", name:"Rüeblitorte", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 1 Std. + 2 Tage", serves:1, unit:"Springform (28 cm)",
    times:[["Zubereiten","25 Min."],["Backen","35–40 Min."],["Lagern","2–3 Tage"]],
    ing:[[6,"","Eier","Teig"],[200,"g","Zucker","Teig"],[null,"","1 Prise Salz","Teig"],[2,"EL","Wasser, warm","Teig"],[0.5,"","Bio-Zitrone (abgeriebene Schale)","Teig"],[330,"g","Rüebli","Teig"],[1,"EL","Zimt","Teig"],[null,"","2 Messerspitzen Nelkenpulver","Teig"],[330,"g","gemahlene Mandeln","Teig"],[100,"g","Weissmehl","Teig"],[1,"TL","Backpulver","Teig"],[300,"g","Puderzucker","Glasur"],[2,"EL","Zitronensaft","Glasur"],[null,"","etwas Wasser","Glasur"]],
    steps:["Den Boden der Springform mit Backpapier auslegen, den Rand mit Butter einpinseln. Den Ofen auf 180 °C vorheizen.","Die Eier trennen. Eigelb, Zucker, Salz, warmes Wasser und Zitronenschale schaumig rühren.","Die Rüebli schälen, fein raffeln und mit Zimt und Nelkenpulver dazumischen.","Das Eiweiss zu Schnee schlagen. Die Rüeblimasse auf den Eischnee geben, die Mandeln darüberstreuen und Mehl und Backpulver darübersieben. Alles sorgfältig mischen.","Auf der untersten Rille 35–40 Minuten backen.","Auskühlen lassen, in Folie einpacken und 2–3 Tage lagern.","Puderzucker, Zitronensaft und wenig Wasser zu einer glatten, dickflüssigen Glasur rühren, die Torte damit glasieren und trocknen lassen."],
    notes:["Ergibt 10 Stücke."] },
  { id:"schoggicake", von:"Hüttenrezept", draw:"zeichnungen/schoggicake.svg", name:"Schoggicake", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 2 Std.", serves:1, unit:"Cakeform (36 cm)",
    times:[["Zubereiten","30 Min."],["Backen","ca. 85 Min."]],
    ing:[[200,"g","Butter","Teig"],[280,"g","Zucker","Teig"],[5,"","Eigelb","Teig"],[100,"g","dunkle Schokolade (Kochschokolade)","Teig"],[100,"g","Milchschokolade","Teig"],[7,"EL","Kaffee","Teig"],[300,"g","gemahlene Mandeln","Teig"],[170,"g","Weissmehl","Teig"],[1,"TL","Backpulver","Teig"],[5,"","Eiweiss","Teig"],[null,"","1 Prise Salz","Teig"]],
    steps:["Eine grosse Cakeform mit Backpapier auslegen. Den Ofen auf 180 °C vorheizen.","Die Butter schmelzen, Zucker und Eigelb dazurühren.","Beide Schokoladen in einem Pfännchen schmelzen und mit der Eimasse mischen.","Kaffee, Mandeln, Mehl und Backpulver beigeben und mischen.","Eiweiss und Salz steif schlagen und unter die Masse ziehen.","In die Form füllen und bei mittlerer Hitze ca. 85 Minuten backen."],
    notes:["Nach dem Rezept aus Lidernen.","Gewürz-Variante: 1 Messerspitze Nelkenpulver, 1 TL Kardamom und 2 TL Zimt vor dem Mehl untermischen.","Für zwei kleinere Cakeformen (je 24 cm) die Backzeit auf ca. 60 Minuten verkürzen."] },
  { id:"schoggikuchen", von:"Hüttenrezept", draw:"zeichnungen/schoggikuchen.svg", name:"Schoggikuchen", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 35 Min.", serves:1, unit:"Springform (24 cm)",
    times:[["Zubereiten","15 Min."],["Backen","ca. 11 Min."]],
    ing:[[125,"g","Weissmehl","Teig"],[200,"g","Zucker","Teig"],[3,"","Eier","Teig"],[150,"g","dunkle Schokolade, gewürfelt","Teig"],[125,"g","Butter","Teig"],[1.5,"EL","Kirsch","Teig"],[null,"","etwas Puderzucker","Zum Servieren"]],
    steps:["Die Springform mit Backpapier auslegen. Den Ofen auf 250 °C vorheizen.","Mehl, Zucker und Eier mit dem Schwingbesen gut verrühren.","Schokolade und Butter in einer Pfanne schmelzen. Mit dem Kirsch unter die Masse rühren.","In die Form geben und in der unteren Ofenhälfte ca. 11 Minuten backen.","Auf einem Gitter leicht abkühlen lassen und lauwarm mit Puderzucker bestreuen."],
    notes:["Der Kuchen soll innen noch feucht sein."] },
  { id:"streuselkuchen-mit-beeren", von:"Hüttenrezept", draw:"zeichnungen/streuselkuchen-mit-beeren.svg", name:"Streuselkuchen mit Beeren", tags:["Desserts"], season:[6,7,8,9], color:"#9a4d6e", time:"ca. 1 Std.", serves:20, unit:"Stück",
    times:[["Zubereiten","25 Min."],["Backen","ca. 35 Min."]],
    ing:[[150,"g","gemahlene Mandeln","Streusel"],[75,"g","Zucker","Streusel"],[55,"g","Butter, flüssig, abgekühlt","Streusel"],[190,"g","Butter, weich","Rührteig"],[150,"g","Zucker","Rührteig"],[null,"","1 Prise Salz","Rührteig"],[3,"","Eier","Rührteig"],[0.5,"","Bio-Zitrone (Schale und Saft)","Rührteig"],[150,"ml","Milch","Rührteig"],[300,"g","Weissmehl","Rührteig"],[1.5,"TL","Backpulver","Rührteig"],[550,"g","Beeren, gemischt","Belag"]],
    steps:["Ein Backblech mit Backpapier auslegen, die Ecken einschneiden. Den Ofen auf 200 °C vorheizen.","Für die Streusel Mandeln, Zucker und Butter verrühren, bis die Masse krümelig ist. Beiseitestellen.","Butter, Zucker und Salz gut verrühren. Die Eier nacheinander darunterrühren, bis die Masse heller ist.","Zitronenschale, Zitronensaft und Milch darunterrühren.","Mehl und Backpulver mischen, darunter mischen und den Teig aufs Blech streichen.","Die Beeren darauf verteilen und leicht andrücken. Die Streusel gleichmässig darüberstreuen.","Ca. 35 Minuten backen."],
    notes:["Lässt sich einen Tag im Voraus backen: ausgekühlt und zugedeckt aufbewahren."] },
  { id:"studentenschnitten", von:"Hüttenrezept", draw:"zeichnungen/studentenschnitten.svg", name:"Studentenschnitten", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 1¼ Std.", serves:20, unit:"Stück",
    times:[["Zubereiten","30 Min."],["Backen","20–25 Min."],["Glasieren","15 Min."]],
    ing:[[75,"g","Butter, weich","Boden"],[110,"g","Zucker","Boden"],[1,"","Päckli Vanillezucker","Boden"],[2,"","Eier","Boden"],[225,"g","Weissmehl","Boden"],[1,"TL","Backpulver","Boden"],[200,"g","Himbeerkonfitüre","Füllung"],[375,"ml","Vollrahm","Füllung"],[225,"g","Zucker","Füllung"],[1.5,"EL","Kakaopulver, ungesüsst","Füllung"],[2,"TL","Zimt","Füllung"],[null,"","1 Prise Nelkenpulver","Füllung"],[110,"g","gemahlene Haselnüsse","Füllung"],[2,"TL","Backpulver","Füllung"],[225,"g","Weissmehl","Füllung"],[150,"g","Schokoladenglasur","Glasur"]],
    steps:["Ein Backblech mit Backpapier belegen. Den Ofen auf 200 °C vorheizen.","Für den Boden alle Zutaten zu einem Teig mischen und aufs Blech streichen oder wallen.","Die Konfitüre auf dem Teigboden verteilen.","Für die Füllung alle Zutaten mischen und auf der Konfitüre verteilen.","20–25 Minuten backen, nicht zu lange, sonst wird der Kuchen trocken.","Auskühlen lassen und mit der geschmolzenen Schokoladenglasur überziehen. In Schnitten schneiden."],
  },
  { id:"totenbeinli", von:"Hüttenrezept", draw:"zeichnungen/totenbeinli.svg", name:"Totenbeinli", tags:["Desserts"], season:[10,11,12,1], color:"#9a4d6e", time:"ca. 1¼ Std.", serves:1, unit:"Blech",
    times:[["Zubereiten","30 Min."],["Ruhen","30 Min."],["Backen","18–20 Min."]],
    ing:[[75,"g","Butter, weich","Teig"],[200,"g","Zucker","Teig"],[2,"","Eier","Teig"],[0.5,"","Bio-Zitrone (abgeriebene Schale)","Teig"],[2,"TL","Zimt","Teig"],[null,"","2 Messerspitzen Nelkenpulver","Teig"],[null,"","2 Prisen Salz","Teig"],[50,"g","gemahlene Haselnüsse","Teig"],[200,"g","Haselnüsse, ganz","Teig"],[250,"g","Weissmehl","Teig"],[1,"","Eiweiss","Zum Bestreichen"]],
    steps:["Die ganzen Haselnüsse auf einem Blech oder in einer Pfanne leicht rösten.","Butter, Zucker und Eier geschmeidig rühren. Die Zitronenschale beigeben und schaumig rühren.","Zimt, Nelkenpulver, Salz und gemahlene Haselnüsse darunter mischen.","Die gerösteten Haselnüsse und das Mehl beigeben und zu einem festen Teig kneten. 30 Minuten ruhen lassen.","Ein Blech mit Backpapier auslegen. Den Ofen auf 200 °C vorheizen.","Den Teig 1 cm dick auswallen und in fingerlange Stängeli schneiden. Mit Eiweiss bepinseln.","In der Ofenmitte 18–20 Minuten backen."],
    notes:["Passen zu Kaffee und Tee."] },
  { id:"truffestorte", von:"Hüttenrezept", draw:"zeichnungen/truffestorte.svg", name:"Truffestorte", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 1½ Std. + 1 Nacht", serves:1, unit:"Springform (24–26 cm)",
    times:[["Zubereiten","30 Min."],["Backen","ca. 30 Min."],["Kühlen","über Nacht"]],
    ing:[[150,"g","Butter, weich","Teig"],[225,"g","Zucker","Teig"],[6,"","Eigelb","Teig"],[225,"g","Schokoladenpulver","Teig"],[6,"","Eiweiss","Teig"],[null,"","1 Prise Salz","Teig"],[null,"","1 Messerspitze Backpulver","Teig"],[2,"EL","Zucker","Teig"],[100,"g","Weissmehl","Teig"],[240,"ml","Vollrahm","Überzug (nach Belieben)"],[250,"g","dunkle Schokolade","Überzug (nach Belieben)"]],
    steps:["Den Boden der Springform mit Backpapier belegen, den Rand einfetten und bemehlen. Den Ofen auf 150 °C vorheizen.","Die Butter weich rühren. Zucker und Eigelb beigeben und weiterrühren, bis die Masse hell ist. Das Schokoladenpulver darunterrühren.","Eiweiss, Salz und Backpulver zusammen steif schlagen. Die 2 EL Zucker beifügen und kurz weiterschlagen.","Das Mehl lagenweise mit dem Eischnee auf die gerührte Masse geben, mit dem Gummischaber gut darunterziehen und in die Form füllen.","Auf der untersten Rille ca. 30 Minuten backen. Im leicht geöffneten Ofen auskühlen lassen, so bleibt sie feuchter.","Vor dem Garnieren über Nacht kühl stellen, dann wird die Torte fest.","Für den Überzug den Rahm aufkochen, die Schokolade darin schmelzen und die Torte damit überziehen. Den Rest kühl stellen, bis er fest ist, und die Torte mit dem Spritzsack verzieren."],
    notes:["Feucht soll diese Torte sein, eine echte Versuchung!","Tipp: Die Torte nach dem Erkalten stürzen, dann ist der glatte Boden oben und sie lässt sich schöner garnieren.","Mit Folie bedeckt hält sie im Kühlschrank eine Woche."] },
  { id:"zimtfladen", von:"Hüttenrezept", draw:"zeichnungen/zimtfladen.svg", name:"Zimtfladen", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 1¼ Std.", serves:1, unit:"Kuchenblech (28 cm)",
    times:[["Teig","10 Min. + 30 Min. kühlen"],["Guss","5 Min."],["Backen","ca. 30 Min."]],
    ing:[[200,"g","Weissmehl","Teig"],[0.5,"TL","Salz","Teig"],[75,"g","Butter, kalt","Teig"],[100,"ml","Wasser","Teig"],[250,"ml","Vollrahm","Guss"],[120,"g","Zucker","Guss"],[1.5,"EL","Zimt","Guss"],[1,"EL","Weissmehl","Guss"],[1,"","Ei","Guss"]],
    steps:["Mehl und Salz in einer Schüssel mischen. Die Butter in Stücken beigeben und von Hand zu einer gleichmässig krümeligen Masse verreiben.","Das Wasser dazugiessen und rasch zu einem weichen Teig zusammenfügen, nicht kneten. Flach drücken und zugedeckt ca. 30 Minuten kühl stellen.","Das Kuchenblech mit Backpapier auslegen. Den Ofen auf 200 °C vorheizen.","Den Teig auswallen, ins Blech legen und mit einer Gabel einstechen.","Rahm, Zucker, Zimt, Mehl und Ei gut verrühren und auf den Teig giessen.","In der unteren Ofenhälfte ca. 30 Minuten backen, bis der Guss fest ist."],
    notes:["Im Hüttenrezept steht nur der Teig. Der Zimtguss ist ein klassischer Guss dazu."] },
  { id:"zitronen-blechkuchen", von:"Hüttenrezept", draw:"zeichnungen/zitronen-blechkuchen.svg", name:"Zitronen-Blechkuchen", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 1 Std.", serves:20, unit:"Stück",
    times:[["Zubereiten","20 Min."],["Backen","ca. 40 Min."]],
    ing:[[250,"g","Butter, weich","Teig"],[250,"g","Zucker","Teig"],[4,"","Eier","Teig"],[2,"","Bio-Zitronen","Teig"],[250,"g","Weissmehl","Teig"],[1,"TL","Backpulver","Teig"],[null,"","1 Prise Salz","Teig"],[1,"","Apfel","Teig"],[100,"g","Puderzucker","Glasur"],[60,"ml","Zitronensaft","Glasur"]],
    steps:["Die Butter rechtzeitig aus dem Kühlschrank nehmen. Ein Blech mit Backpapier auslegen, das Papier etwa 3 cm über den Rand hinaus. Den Ofen auf 180 °C vorheizen.","Butter, Zucker und Eier schaumig rühren.","Die Schale der Zitronen abreiben, den Saft auspressen und alles darunter mischen.","Den Apfel schälen und klein würfeln. Mit Mehl, Backpulver und Salz unter die Masse mischen und gleichmässig ins Blech streichen.","Auf der untersten Rille ca. 40 Minuten backen.","Puderzucker und Zitronensaft mischen und auf dem ausgekühlten Kuchen verteilen."] },
  { id:"zitronencake", von:"Hüttenrezept", draw:"zeichnungen/zitronencake.svg", name:"Zitronencake", tags:["Desserts"], season:"ganzjährig", color:"#9a4d6e", time:"ca. 1½ Std.", serves:1, unit:"Cakeform (28 cm)",
    times:[["Zubereiten","25 Min."],["Backen","ca. 55 Min."]],
    ing:[[250,"g","Butter, weich","Teig"],[250,"g","Zucker","Teig"],[null,"","1 Prise Salz","Teig"],[4,"","Eier","Teig"],[2,"","Bio-Zitronen","Teig"],[250,"g","Weissmehl","Teig"],[1,"TL","Backpulver","Teig"],[null,"","etwas Puderzucker","Zum Servieren"]],
    steps:["Die Cakeform mit Backpapier auslegen. Den Ofen auf 180 °C vorheizen.","Die Butter in einer Schüssel weich rühren. Zucker und Salz darunterrühren.","Die Eier dazugeben und rühren, bis die Masse hell ist.","Die Zitronenschale abreiben und beigeben. Den Saft auspressen und beiseitestellen.","Mehl und Backpulver mischen, darunter mischen und in die Form füllen.","In der unteren Ofenhälfte ca. 55 Minuten backen.","Den abgekühlten Cake oben mit einem Holzspiessli mehrmals einstechen und mit dem Zitronensaft tränken.","Mit Puderzucker bestäuben oder mit einer weissen Glasur überziehen."] },
  { id:"brotsuppe", von:"Hüttenrezept", draw:"zeichnungen/brotsuppe.svg", name:"Brotsuppe", tags:["Suppen"], season:"ganzjährig", color:"#c07a2c", time:"ca. 1 Std.", serves:4,
    times:[["Rösten","10 Min."],["Köcheln","ca. 25 Min."]],
    ing:[[200,"g","hartes Brot","Suppe"],[1,"EL","Butter oder Öl","Suppe"],[1.75,"l","Gemüsebouillon","Suppe"],[2,"","Knoblauchzehen","Suppe"],[150,"ml","Weisswein","Suppe"],[null,"","Salz und Pfeffer","Suppe"],[null,"","geröstete Brotwürfeli","Zum Servieren"],[null,"","Peterli","Zum Servieren"]],
    steps:["Das Brot klein schneiden und in einer Bratpfanne in Butter oder Öl goldgelb rösten.","Die Bouillon aufkochen und das Brot dazugeben.","Den Knoblauch dazupressen und alles ca. 20 Minuten köcheln lassen.","Die Suppe pürieren. Den Weisswein dazugeben und kurz weiterköcheln.","Mit Salz und Pfeffer abschmecken.","Mit gerösteten Brotwürfeli und gehacktem Peterli anrichten."],
    notes:["Eine feine Resteverwertung für altes Brot."] },
  { id:"gelberbsensuppe", von:"Hüttenrezept", draw:"zeichnungen/gelberbsensuppe.svg", name:"Gelberbsensuppe", tags:["Suppen"], season:[10,11,12,1,2,3], color:"#c07a2c", time:"ca. 5 Std. + Einweichen", serves:4,
    times:[["Einweichen","über Nacht"],["Zubereiten","15 Min."],["Köcheln","4–5 Std."]],
    ing:[[200,"g","Gelberbsen","Suppe"],[1,"EL","Rapsöl","Suppe"],[50,"g","Speckwürfeli (nach Belieben)","Suppe"],[1,"","Zwiebel","Suppe"],[2,"l","Wasser","Suppe"],[1,"EL","Gemüsebouillon","Suppe"],[20,"g","Kartoffelstock-Pulver","Suppe"],[null,"","Salz und Pfeffer","Suppe"]],
    steps:["Die Gelberbsen am Vorabend oder spätestens am Morgen gut bedeckt in kaltem Wasser einweichen.","Das Öl in einem grossen Topf erwärmen. Speckwürfeli und gehackte Zwiebel darin gut andünsten.","Die abgetropften Gelberbsen dazugeben, mit dem Wasser auffüllen und aufkochen.","Bouillon und Kartoffelstock-Pulver einrühren.","Köcheln lassen, bis die Gelberbsen ganz zerfallen sind, je nach Erbsen 4–5 Stunden.","Erst am Schluss mit Salz und Pfeffer abschmecken."],
    notes:["Ohne Speck ist die Suppe vegetarisch.","Geeignet bei Glutenunverträglichkeit."] },
  { id:"randensuppe", von:"Hüttenrezept", draw:"zeichnungen/randensuppe.svg", name:"Randensuppe", tags:["Suppen"], season:[9,10,11,12,1,2,3], color:"#a3384f", time:"ca. 2 Std.", serves:4,
    times:[["Zubereiten","20 Min."],["Köcheln","mind. 1½ Std."]],
    ing:[[1,"","Zwiebel","Suppe"],[1,"EL","Butter oder Öl","Suppe"],[300,"g","Randen, roh","Suppe"],[1.5,"l","Gemüsebouillon","Suppe"],[150,"g","Kartoffeln","Suppe"],[1,"","Lorbeerblatt","Suppe"],[1,"","Gewürznelke","Suppe"],[null,"","Salz und Pfeffer","Suppe"],[100,"ml","Vollrahm","Zum Servieren"]],
    steps:["Die Zwiebel fein hacken und in Butter oder Öl dünsten.","Die Randen roh schälen, grob raffeln oder würfeln und mitdünsten.","Mit der Bouillon auffüllen.","Die Kartoffeln schälen, würfeln und dazugeben. Lorbeerblatt und Nelke dazugeben.","Auf kleiner Flamme mindestens 1½ Stunden köcheln.","Lorbeerblatt und Nelke entfernen, die Suppe pürieren und abschmecken.","Mit einer Rahmhaube anrichten."],
    notes:["Fein: etwas geriebenen Meerrettich mitkochen und auf die Rahmhaube geben.","Statt nur Randen gehen auch Randen und Rüebli oder nur Rüebli. Zu Rüebli passen Curry, Ingwer oder Lebkuchengewürz."] },
  { id:"rotkrautsuppe", von:"Hüttenrezept", draw:"zeichnungen/rotkrautsuppe.svg", name:"Rotkrautsuppe", tags:["Suppen"], season:[10,11,12,1,2,3], color:"#7a3f6e", time:"ca. 1¼ Std.", serves:4,
    times:[["Zubereiten","15 Min."],["Köcheln","ca. 1 Std."]],
    ing:[[1,"","Zwiebel","Suppe"],[2,"","Knoblauchzehen","Suppe"],[1,"EL","Butter oder Öl","Suppe"],[320,"g","Rotkraut","Suppe"],[1.5,"l","Gemüsebouillon","Suppe"],[80,"ml","Vollrahm","Suppe"],[null,"","Salz und Pfeffer","Suppe"]],
    steps:["Zwiebel und Knoblauch hacken und in Butter oder Öl dünsten.","Das Rotkraut fein schneiden, beifügen und kurz mitdünsten.","Mit der Bouillon übergiessen und das Kraut ca. 1 Stunde weich kochen.","Pürieren, mit Rahm verfeinern und mit Salz und Pfeffer abschmecken."],
    notes:["Am feinsten aus frischem Rotkraut. Mit gekochtem Rotkraut (Resten oder aus der Dose) ist sie in 30 Minuten fertig. Dann ist sie leicht sauer: mit etwas Zucker ausgleichen.","Mit einer Rahmhaube anrichten."] },
  { id:"rueeblisuppe", von:"Hüttenrezept", draw:"zeichnungen/rueeblisuppe.svg", name:"Rüeblisuppe", tags:["Suppen"], season:"ganzjährig", color:"#c07a2c", time:"ca. 45 Min.", serves:4,
    times:[["Zubereiten","15 Min."],["Köcheln","ca. 25 Min."]],
    ing:[[400,"g","Rüebli","Suppe"],[1,"EL","Butter oder Öl","Suppe"],[1,"TL","Zucker","Suppe"],[1.5,"l","Gemüsebouillon","Suppe"],[80,"ml","Vollrahm","Suppe"],[null,"","Salz und Pfeffer","Suppe"],[null,"","etwas Muskatnuss, gerieben","Suppe"],[null,"","Peterli","Suppe"]],
    steps:["Die Rüebli schälen, in Scheiben schneiden und in Butter oder Öl kurz dünsten. Den Zucker beifügen.","Nur so viel Bouillon dazugeben, dass das Gemüse knapp bedeckt ist. Die Rüebli weich kochen und mit der Flüssigkeit pürieren.","Mit der restlichen Bouillon auffüllen.","Rahm, Salz, Pfeffer, wenig Muskatnuss und gehackten Peterli beigeben, erwärmen und servieren."],
    notes:["Statt Muskatnuss passt frisch geriebener Ingwer oder Curry (mit den Rüebli dünsten).","Statt Rahm geht auch Milch."] },
  { id:"zwiebel-safransuppe", von:"Hüttenrezept", draw:"zeichnungen/zwiebel-safransuppe.svg", name:"Zwiebel-Safransuppe", tags:["Suppen"], season:"ganzjährig", color:"#c99a2c", time:"ca. 45 Min.", serves:4,
    times:[["Zubereiten","15 Min."],["Köcheln","30 Min."]],
    ing:[[320,"g","Zwiebeln","Suppe"],[2,"","Knoblauchzehen","Suppe"],[1,"EL","Butter oder Öl","Suppe"],[1,"","Briefchen Safran","Suppe"],[1.75,"l","Gemüsebouillon","Suppe"],[null,"","Salz und Pfeffer","Suppe"],[null,"","einige Safranfäden","Zum Servieren"]],
    steps:["Zwiebeln und Knoblauch hacken und in Butter oder Öl glasig dünsten.","Mit dem Safran bestäuben.","Mit der Bouillon ablöschen und 30 Minuten köcheln lassen.","Mit Salz und Pfeffer abschmecken und mit wenigen Safranfäden anrichten."] },
  { id:"kaeseschnitte", von:"Hüttenrezept", draw:"zeichnungen/kaeseschnitte.svg", name:"Käseschnitte", tags:["Hauptgerichte"], season:"ganzjährig", color:"#b8432f", time:"ca. 15 Min.", serves:1,
    times:[["Zubereiten","5 Min."],["Backen","10 Min."]],
    ing:[[1,"","Ei","Käsemasse"],[50,"ml","Milch","Käsemasse"],[1,"EL","Weissmehl","Käsemasse"],[80,"g","würziger Käse","Käsemasse"],[null,"","Salz, Pfeffer und Muskat","Käsemasse"],[2,"","Brotscheiben, ca. 2 cm dick","Käsemasse"],[1,"EL","Rapsöl","Zum Backen"],[0.5,"","Essiggurke","Garnitur"],[3,"","Silberzwiebeln","Garnitur"],[1,"","Tomatenschnitz (nach Belieben)","Garnitur"]],
    steps:["Ei, Milch und Mehl in einer Schüssel verrühren. Den Käse mit der Bircherraffel dazureiben, würzen und alles gut mischen.","Die Brotscheiben beidseitig in die Masse tauchen.","Das Öl in einer vorgewärmten beschichteten Pfanne erhitzen. Die Brotscheiben hineinlegen und goldgelb backen.","Die restliche Käsemasse auf der Oberseite verteilen, wenden und ebenfalls goldgelb backen.","Die Essiggurke fächerförmig einschneiden und mit Silberzwiebeln und Tomatenschnitz an den Tellerrand legen."],
    notes:["Für mehrere Portionen reichen weniger Eier, z. B. 2 Eier für 3 Portionen.","Fein mit Spiegelei, oder mit Speck und Spiegelei."] },
  { id:"roesti", von:"Hüttenrezept", draw:"zeichnungen/roesti.svg", name:"Rösti", tags:["Hauptgerichte"], season:"ganzjährig", color:"#b8432f", time:"ca. 25 Min.", serves:1,
    times:[["Braten","ca. 20 Min."]],
    ing:[[350,"g","Rösti (aus dem Beutel)","Rösti"],[null,"","etwas Rapsöl","Rösti"],[3,"","Speck, geräuchert (Tranchen)","Belag"],[30,"g","würziger Käse","Belag"],[1,"","Ei","Belag"]],
    steps:["Den Teller vorwärmen. Den Speck in feine Tranchen und den Käse in dünne Streifen schneiden.","Die Rösti in eine kalte beschichtete Pfanne geben, anbraten und 2–3 Mal umrühren.","Gleichmässig in der Pfanne verteilen und formen. Wenig Öl am Rand einfliessen lassen und die Rösti goldgelb und knusprig braten.","Die Rösti wenden und mit dem Käse sternförmig belegen.","Den Speck am Pfannenrand oder in einer zweiten Pfanne knusprig braten und sternförmig auf der Rösti verteilen.","In der Speckpfanne oder mit wenig Öl ein Spiegelei braten.","Die Rösti auf den warmen Teller gleiten lassen und das Spiegelei in die Mitte setzen."],
    notes:["Die Hütten-Rösti hat Speck, Käse und Spiegelei. Rösti+ hat eine Zutat davon, Rösti++ zwei.","Die Rösti in der Luft wenden, nicht zu viel Schwung! Üben, üben, üben.","Nicht extra würzen, Salz und Pfeffer kommen auf den Tisch.","In der Hütte gibt es 500 g Rösti pro Portion.","Ohne Speck und Käse ist sie glutenfrei und laktosefrei."] },
  { id:"chili-sin-carne", von:"Hüttenrezept", draw:"zeichnungen/chili-sin-carne.svg", name:"Chili sin carne", tags:["Hauptgerichte"], season:"ganzjährig", color:"#b8432f", time:"ca. 1½ Std. + Einweichen", serves:4,
    times:[["Einweichen","über Nacht"],["Bohnen kochen","10 Min. (Dampfkochtopf) oder 1½ Std."],["Zubereiten","20 Min."],["Köcheln","30–45 Min."]],
    ing:[[125,"g","Borlottibohnen, getrocknet (oder Kidneybohnen)","Bohnen"],[200,"g","Rüebli","Chili"],[200,"g","Knollensellerie","Chili"],[1,"","grosse Zwiebel","Chili"],[1,"TL","Paprika","Chili"],[2,"","Knoblauchzehen","Chili"],[100,"ml","Rotwein","Chili"],[400,"g","Pelati (Dose)","Chili"],[1,"TL","Gemüsebouillon","Chili"],[null,"","Salz und Pfeffer","Chili"],[0.5,"TL","Sambal Oelek","Chili"],[null,"","1 Prise Zucker","Chili"],[1,"EL","Rapsöl","Chili"]],
    steps:["Die Bohnen über Nacht einweichen.","Die Bohnen im Dampfkochtopf gut mit Wasser bedeckt ca. 8 Minuten knapp weich kochen. Ohne Dampfkochtopf zugedeckt auf kleiner Stufe ca. 1½ Stunden kochen.","Rüebli und Sellerie in kleine Würfel (ca. 1 cm) schneiden und im Öl gut andünsten.","Die Zwiebel grob würfeln und mitdünsten. Paprika und gehackten Knoblauch kurz mitdünsten.","Die abgetropften Bohnen dazugeben und mit dem Rotwein ablöschen.","Pelati und Bouillon dazugeben. Mit Salz, Sambal Oelek, Pfeffer und Zucker würzen.","30–45 Minuten köcheln lassen."],
    notes:["Passt zu Polenta (nach Belieben mit Reibkäse) oder Reis."] },
  { id:"pizzoccheri", von:"Hüttenrezept", draw:"zeichnungen/pizzoccheri.svg", name:"Pizzoccheri", tags:["Hauptgerichte"], season:[10,11,12,1,2,3], color:"#b8432f", time:"ca. 45 Min.", serves:4,
    times:[["Zubereiten","20 Min."],["Kochen","15 Min."]],
    ing:[[300,"g","Kartoffeln","Gemüse"],[300,"g","Gemüse (Wirz, Mangold, Rüebli, Stangensellerie)","Gemüse"],[300,"g","Pizzoccheri","Teigwaren"],[200,"g","Käse (z. B. Bergkäse oder Raclettekäse)","Zum Schichten"],[50,"g","Butter","Salbeibutter"],[2,"","Knoblauchzehen","Salbeibutter"],[null,"","einige Salbeiblätter","Salbeibutter"]],
    steps:["Die Kartoffeln schälen, in mundgerechte Stücke schneiden und in Salzwasser aufsetzen. Das Gemüse in Streifen schneiden und nach ca. 5 Minuten dazugeben.","Die Pizzoccheri dazugeben und alles zusammen ca. 10 Minuten weich kochen. Abgiessen.","Den Käse in kleine Würfel schneiden.","Die Butter schmelzen. Knoblauch in Scheiben und gehackten Salbei kurz darin andünsten.","Pizzoccheri mit Gemüse und Kartoffeln abwechselnd mit dem Käse in eine vorgewärmte Schüssel schichten.","Zum Schluss die flüssige Salbei-Knoblauchbutter darübergiessen."] },
  { id:"riz-casimir", von:"Hüttenrezept", draw:"zeichnungen/riz-casimir.svg", name:"Riz Casimir", tags:["Fleisch"], season:"ganzjährig", color:"#8f3b3b", time:"ca. 1½ Std.", serves:4,
    times:[["Sauce","15 Min."],["Köcheln","ca. 1 Std."],["Reis und Fleisch","20 Min."]],
    ing:[[1,"","Zwiebel","Sauce"],[0.5,"EL","Rapsöl","Sauce"],[0.5,"EL","Curry, mild und scharf gemischt","Sauce"],[0.5,"EL","Weissmehl","Sauce"],[50,"ml","Weisswein","Sauce"],[200,"ml","Gemüsebouillon","Sauce"],[1,"","Dose Fruchtcocktail (ca. 450 g)","Sauce"],[200,"ml","Milch","Sauce"],[null,"","Salz","Sauce"],[300,"g","Pouletgeschnetzeltes","Fleisch"],[1,"EL","Rapsöl","Fleisch"],[400,"g","Reis","Reis"],[null,"","Schlagrahm und geröstete Mandelstifte (nach Belieben)","Zum Servieren"]],
    steps:["Die Zwiebel fein hacken und im Öl andünsten.","Das Currypulver dazugeben und gut mitdünsten, so entwickelt es Geschmack.","Das Mehl unter ständigem Rühren mitdünsten und mit dem Weisswein ablöschen.","Die Bouillon und den Sirup der Dosenfrüchte dazugeben und ca. 1 Stunde köcheln lassen. So wird die Säure von Zwiebeln und Wein milder.","Die Milch dazugeben und mit Salz abschmecken.","Den Reis kochen.","Das Poulet in heissem Öl kurz anbraten, wenig würzen und mit den Früchten in die Sauce geben. Nur noch warm halten, nicht mehr kochen, sonst wird das Fleisch zäh.","Mit dem Reis anrichten und nach Belieben mit Rahmhaube und gerösteten Mandeln garnieren."],
    notes:["Pro Person rechnet man etwa 1 dl Sauce und 90–110 g Reis.","In der Hütte wird die Milch aus Milchpulver angerührt («dicke Milch»)."] },
  { id:"wirzrouladen", von:"Hüttenrezept", draw:"zeichnungen/wirzrouladen.svg", name:"Wirzrouladen", tags:["Fleisch"], season:[10,11,12,1,2,3], color:"#8f3b3b", time:"ca. 1½ Std.", serves:4,
    times:[["Zubereiten","30 Min."],["Backen","ca. 1 Std."]],
    ing:[[12,"","grosse Wirzblätter","Rouladen"],[1,"l","Gemüsebouillon","Rouladen"],[1,"","Zwiebel","Füllung"],[2,"","Knoblauchzehen","Füllung"],[null,"","½ Bund Peterli","Füllung"],[100,"g","Speckwürfeli","Füllung"],[1,"","Rüebli","Füllung"],[1,"","Semmeli","Füllung"],[50,"ml","Milch","Füllung"],[400,"g","Hackfleisch","Füllung"],[1,"","Ei","Füllung"],[null,"","Salz, Pfeffer und Paprika","Füllung"],[200,"ml","Vollrahm","Guss"],[1,"EL","Weissmehl","Guss"],[null,"","etwas Muskat","Guss"],[50,"g","Reibkäse","Guss"]],
    steps:["Die Wirzblätter in der Bouillon ca. 5 Minuten kochen und abtropfen lassen. Die dicke Blattrippe flach schneiden.","Zwiebel, Knoblauch und Peterli hacken. Das Rüebli fein reiben. Das Semmeli würfeln und in der Milch einweichen.","Alle Zutaten der Füllung gut mischen und mit Salz, Pfeffer und Paprika würzen.","Aus der Fleischmasse längliche Röllchen formen und in die Wirzblätter einwickeln. In eine Gratinform legen. Den Ofen auf 200 °C vorheizen.","Rahm, Mehl und Muskat gut mischen und über die Rouladen giessen. Den Käse darüberstreuen.","Mit Alufolie zugedeckt ca. 50 Minuten backen. Dann ohne Folie goldbraun überbacken."] },
  { id:"lauch-linsengemuese", von:"Hüttenrezept", draw:"zeichnungen/lauch-linsengemuese.svg", name:"Lauch-Linsengemüse", tags:["Beilagen"], season:[9,10,11,12,1,2,3,4], color:"#b08a2e", time:"ca. 30 Min.", serves:4,
    times:[["Zubereiten","10 Min."],["Kochen","ca. 20 Min."]],
    ing:[[1,"","rote Zwiebel","Gemüse"],[1,"EL","Rapsöl","Gemüse"],[3,"","Lauchstangen","Gemüse"],[100,"ml","Weisswein","Gemüse"],[400,"ml","Vollrahm","Gemüse"],[80,"g","rote Linsen","Gemüse"],[null,"","Salz und Pfeffer","Gemüse"]],
    steps:["Die Zwiebel hacken und im Öl andünsten.","Den Lauch waschen, fein schneiden und dazugeben.","Mit dem Weisswein ablöschen.","Rahm und Linsen dazugeben und köcheln, bis der Lauch weich ist.","Mit Salz und Pfeffer abschmecken. Wenn nötig, ein wenig abbinden."],
    notes:["Passt zu Fleisch, Fisch oder Brätlingen, aber auch einfach zu Reis oder Kartoffeln."] },
  { id:"quinoa-braetlinge", von:"Hüttenrezept", draw:"zeichnungen/quinoa-braetlinge.svg", name:"Quinoa-Brätlinge", tags:["Hauptgerichte"], season:[6,7,8,9], color:"#b8432f", time:"ca. 1 Std.", serves:4,
    times:[["Quinoa","25 Min."],["Braten","15 Min."],["Gemüse","15 Min."]],
    ing:[[120,"g","Quinoa, dreifarbig","Brätlinge"],[300,"ml","Wasser","Brätlinge"],[100,"g","Frühlingszwiebeln","Brätlinge"],[100,"g","Rüebli","Brätlinge"],[100,"g","Tomaten","Brätlinge"],[null,"","Peterli","Brätlinge"],[null,"","Peperoncino (nach Belieben)","Brätlinge"],[1,"","grosses Ei","Brätlinge"],[2,"EL","Rapsöl","Brätlinge"],[null,"","Salz und Pfeffer","Brätlinge"],[200,"g","Zucchetti","Grillgemüse"],[200,"g","Auberginen","Grillgemüse"],[2,"EL","Olivenöl","Grillgemüse"],[1,"","Zwiebel","Cherrytomaten"],[1,"","Knoblauchzehe","Cherrytomaten"],[200,"g","Cherrytomaten","Cherrytomaten"],[1,"EL","Olivenöl","Cherrytomaten"],[null,"","einige Basilikumblätter","Cherrytomaten"]],
    steps:["Frühlingszwiebeln, Rüebli, Tomaten und nach Belieben Peperoncino in feine Streifen schneiden und mit 1 EL Rapsöl in einer beschichteten Pfanne andünsten.","Die Quinoa beigeben, kurz mitdünsten und würzen. Das Wasser dazugeben und aufkochen. Zugedeckt auf kleiner Hitze ca. 15 Minuten weich köcheln und auskühlen lassen.","Gehackten Peterli und das Ei darunter mischen und 8 kompakte Brätlinge formen.","Das restliche Rapsöl erhitzen und die Brätlinge portionenweise bei mittlerer Hitze beidseitig goldbraun braten.","Zucchetti und Auberginen in 0,5 cm dicke Längsscheiben schneiden, salzen, pfeffern und mit Olivenöl bestreichen. In der Grillpfanne pro Seite 2–3 Minuten grillieren.","Zwiebel und Knoblauch fein hacken, die Cherrytomaten vierteln. Zwiebel und Knoblauch im Olivenöl andünsten, die Tomaten kurz miterhitzen und mit Salz, Pfeffer und Basilikum abschmecken.","Brätlinge mit Grillgemüse und Tomaten anrichten."],
    notes:["Glutenfrei.","Ohne Grillpfanne geht auch eine gewöhnliche Bratpfanne."] },
  { id:"braune-sauce", von:"Hüttenrezept", draw:"zeichnungen/braune-sauce.svg", name:"Braune Sauce", tags:["Saucen"], season:"ganzjährig", color:"#7a7a2e", time:"ca. 30 Min.", serves:4,
    times:[["Zubereiten","10 Min."],["Köcheln","ca. 20 Min."]],
    ing:[[1,"TL","Zucker","Sauce"],[1,"","Zwiebel","Sauce"],[1,"EL","Tomatenpüree (nach Belieben)","Sauce"],[100,"ml","Rotwein","Sauce"],[1,"EL","Aceto balsamico (nach Belieben)","Sauce"],[400,"ml","Gemüsebouillon","Sauce"],[1.5,"EL","Weissmehl","Zum Binden"],[3,"EL","Wasser, kalt","Zum Binden"]],
    steps:["Den Zucker in einer Pfanne caramelisieren.","Die gehackte Zwiebel und nach Belieben das Tomatenpüree dazugeben und kurz mitrösten.","Mit Rotwein und nach Belieben Aceto balsamico ablöschen.","Die Bouillon dazugeben und aufkochen. Etwa 15 Minuten köcheln lassen.","Zum Binden das Mehl im kalten Wasser auflösen, einrühren und nochmals aufkochen."],
    notes:["Ein vegetarisches Grundrezept.","Feiner wird sie mit angedünstetem Sellerie, Rüebli oder Pilzen und Gewürzen wie Rosmarin, Lorbeer und Pfeffer.","Im Hüttenrezept stehen keine Mengen. Diese hier passen für etwa 4 dl Sauce."] },
  { id:"saemige-salatsauce", von:"Hüttenrezept", draw:"zeichnungen/saemige-salatsauce.svg", name:"Sämige Salatsauce", tags:["Saucen"], season:"ganzjährig", color:"#7a7a2e", time:"ca. 15 Min.", serves:5, unit:"dl",
    times:[["Zubereiten","15 Min."]],
    ing:[[170,"ml","Sonnenblumenöl","Mayonnaise"],[1,"","Ei","Mayonnaise"],[1,"","Knoblauchzehe","Sauce"],[1.5,"EL","Senf","Sauce"],[40,"ml","Essig","Sauce"],[1,"TL","Gemüsebouillon (Paste)","Sauce"],[250,"g","Joghurt nature","Sauce"],[null,"","Salatkräuter, Aromat, Pfeffer, Paprika, Curry (nach Belieben)","Zum Abschmecken"]],
    steps:["Öl und Ei auf die gleiche Temperatur bringen.","Das Ei in einen engen, hohen Becher aufschlagen und das Öl vorsichtig dazugiessen.","Den Mixstab über das Eigelb stellen, einschalten und erst langsam hochziehen, wenn die Masse unten zu binden beginnt.","Knoblauch, Senf, Essig und Bouillon zusammen mixen und mit dem Joghurt unter die Mayonnaise mischen.","Mit Salatkräutern, Aromat, Pfeffer, Paprika oder Curry abschmecken."],
    notes:["Eine dicke, cremige Hütten-Salatsauce mit Mayonnaise und Joghurt.","Weil ein rohes Ei drin ist: in einer Flasche im Kühlschrank aufbewahren und innert weniger Tage aufbrauchen."] },
  { id:"mueesli", von:"Hüttenrezept", draw:"zeichnungen/mueesli.svg", name:"Müesli", tags:["Frühstück"], season:"ganzjährig", color:"#b08a2e", time:"ca. 15 Min.", serves:4,
    times:[["Zubereiten","15 Min."]],
    ing:[[80,"g","Haferflocken (oder halb Müeslimischung)","Müesli"],[300,"g","Joghurt nature","Müesli"],[200,"ml","Milch, kalt","Müesli"],[1,"","Apfel","Früchte"],[1,"","Birne","Früchte"],[1,"","Banane","Früchte"],[100,"g","Beeren, frisch oder tiefgekühlt","Früchte"],[1,"EL","Sultaninen","Früchte"],[null,"","etwas Zucker (nach Belieben)","Früchte"]],
    steps:["Die Haferflocken in eine grosse Schüssel geben und mit dem Joghurt mischen.","Die Früchte je nach Angebot schneiden und dazumischen: Äpfel und Birnen in kleine Würfel, Bananen halbieren und in Scheiben, Trauben und Kirschen halbieren und entsteinen.","Beeren und Sultaninen dazugeben und nach Belieben süssen.","Mit kalter Milch oder Wasser so viel verdünnen, dass das Müesli dickflüssig wird.","Vor dem Servieren mit dünnen Fruchtschnitzen garnieren."],
    notes:["Auch Nektarinen, Pfirsiche, Trauben oder Kirschen passen.","Joghurt selber machen wie in der Hütte: 1 l Milch auf 42–45 °C erwärmen, 1 EL Joghurt einrühren und gut zugedeckt an der Wärme 6–8 Stunden ruhen lassen."] }
];
/* von = wer das Rezept gebracht hat (Autor-Tag, filterbar). Ältere Rezepte ohne Angabe sind von Pipo. */
RECIPES.forEach(r => { r.von ||= "Pipo"; });
const AUTHORS = [...new Set(RECIPES.map(r => r.von))].sort((a, b) => a.localeCompare(b, "de"));
/* Rezept-Felder: img = optionales Foto (z. B. "rezepte/focaccia.jpg"). */
const TAGS = [...new Set(RECIPES.flatMap(r => r.tags))];
/* Nur Kategorien, in denen es schon Rezepte gibt */
const TILE_CATS = [...new Set(["Brot & Backen","Hauptgerichte","Suppen","Salate","Desserts","Getränke", ...TAGS])].filter(t => TAGS.includes(t));
const art = (r, c) => r.img ? `<img src="${esc(r.img)}" alt="" loading="lazy">` : r.draw ? `<img class="draw" src="${esc(r.draw)}" alt="" loading="lazy">` : ic(c.icon);
const anzahl = n => n === 0 ? "Bald mehr" : n === 1 ? "1 Rezept" : n + " Rezepte";
/* Saison: season = "ganzjährig" oder Liste von Monaten 1–12, z. B. season:[9,10,11] für Herbst. */
const MONATE = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const inSeason = (r, m) => Array.isArray(r.season) && r.season.includes(m);
const allYear = r => r.season === "ganzjährig";
function seasonText(r){
  if (allYear(r)) return "Ganzes Jahr";
  if (!Array.isArray(r.season) || !r.season.length) return "";
  const ms = [...r.season].sort((a, b) => a - b), short = m => MONATE[m - 1].slice(0, 3);
  return "Saison: " + (ms.length > 2 ? short(ms[0]) + "–" + short(ms[ms.length - 1]) : ms.map(short).join(", "));
}
function renderTiles(){
  $("#tiles").innerHTML = TILE_CATS.map(t => { const c = cat(t), n = RECIPES.filter(r => r.tags.includes(t)).length;
    return `<button class="tile" type="button" data-tile="${esc(t)}" aria-pressed="${state.tag === t}" style="--tint:${c.tint}">${ic(c.icon)}<b>${esc(t)}</b><small>${anzahl(n)}</small></button>`; }).join("");
}
const store = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};
/* Im Browser gespeichert: Mengen, Favoriten, Einkaufsliste */
/* Abgehakte Zutaten und Schritte bleiben erhalten, solange der Tab offen ist (auch nach dem Neuladen) */
const merk = { get(){ try{ return JSON.parse(sessionStorage.getItem("rezepte.haken")) || {}; }catch(e){ return {}; } },
  set(){ try{ sessionStorage.setItem("rezepte.haken", JSON.stringify(state.done)); }catch(e){} } };
const state = { tag:null, von:null, q:"", fav:false, zeit:null, done:merk.get(),
  factor: store.get("rezepte.mengen", {}),
  favs: store.get("rezepte.favoriten", []),
  shop: store.get("rezepte.einkauf", []),          /* [{id, n}] n = Menge (Personen/Blech) */
  shopDone: store.get("rezepte.einkauf.erledigt", []),
  vorrat: store.get("rezepte.vorrat", ["Salz", "Pfeffer", "Öl", "Wasser"]),            /* Zutaten, die man zu Hause hat */
  trotzdem: store.get("rezepte.einkauf.trotzdem", []) };  /* trotz Vorrat auf die Liste */
const save = () => { store.set("rezepte.mengen", state.factor); store.set("rezepte.favoriten", state.favs);
  store.set("rezepte.vorrat", state.vorrat); store.set("rezepte.einkauf.trotzdem", state.trotzdem);
  store.set("rezepte.einkauf", state.shop); store.set("rezepte.einkauf.erledigt", state.shopDone); renderShopCount(); };
const isFav = id => state.favs.includes(id);
const onShop = id => state.shop.find(x => x.id === id);
const unitOf = (r, n) => r.unit || (n === 1 ? "Person" : "Personen");
const heart = r => `<button class="heart" type="button" data-fav="${r.id}" aria-pressed="${isFav(r.id)}" aria-label="${isFav(r.id) ? "Aus den Favoriten entfernen" : "Zu den Favoriten"}" title="${isFav(r.id) ? "Aus den Favoriten entfernen" : "Zu den Favoriten"}">${ic("heart")}</button>`;
function toggleFav(id){ state.favs = isFav(id) ? state.favs.filter(x => x !== id) : [...state.favs, id]; save(); }
function renderShopCount(){ const c = $("#shop-count"); c.textContent = state.shop.length; c.hidden = !state.shop.length; }

function fmt(n){
  if (n >= 10) return String(Math.round(n));
  const r = Math.round(n * 4) / 4;
  const whole = Math.floor(r), frac = r - whole;
  const f = {0:"",0.25:"¼",0.5:"½",0.75:"¾"}[frac];
  return (whole ? whole : (f ? "" : "0")) + f;
}

/* Gesamtdauer in Minuten aus dem Text («ca. 1½ Std.», «2 Tage», «ca. 2 Std. + Einweichen») */
function dauer(r){
  const BR = { "¼":.25, "½":.5, "¾":.75 }; let min = 0;
  for (const [, z, b, e] of r.time.matchAll(/(\d*)([¼½¾]?)\s*(Min|Std|Tag|Nacht)/g)) min += ((+z || 0) + (BR[b] || 0)) * { Min:1, Std:60, Tag:1440, Nacht:720 }[e];
  return /Einweichen/.test(r.time) ? min + 480 : min;
}
const ZEITEN = [[30, "bis 30 Min."], [60, "bis 1 Std."], [120, "bis 2 Std."]];

/* ---------- Übersicht ---------- */
function renderTags(){
  const chip = (on, attr, label) => `<button class="chip" aria-pressed="${on}" ${attr}>${label}</button>`;
  const tags = ["Alle", ...TAGS, ...(state.tag && !TAGS.includes(state.tag) ? [state.tag] : [])];
  $("#tags").innerHTML =
    `<h3>Kategorie</h3><div class="chips">` + tags.map(t => chip((t === "Alle" && !state.tag && !state.fav && !state.von && !state.zeit) || t === state.tag, `data-tag="${esc(t)}"`, esc(t))).join("") + `</div>` +
    `<h3>Dauer</h3><div class="chips">` + ZEITEN.map(([m, t]) => chip(state.zeit === m, `data-zeit="${m}"`, t)).join("") + `</div>` +
    `<h3>Rezepte von</h3><div class="chips">` + AUTHORS.map(a => chip(state.von === a, `data-von="${esc(a)}"`, esc(a))).join("") + `</div>` +
    `<h3>Meine</h3><div class="chips">` + chip(state.fav, "data-favfilter", "Favoriten" + (state.favs.length ? " · " + state.favs.length : "")) + `</div>`;
  const teile = [state.tag, state.zeit && ZEITEN.find(z => z[0] === state.zeit)[1], state.von && "von " + state.von, state.fav && "Favoriten"].filter(Boolean);
  $("#filter-label").textContent = teile.length ? teile.join(" · ") : "Filter";
  $("#filter").classList.toggle("aktiv", teile.length > 0);
}
function setTag(t){ state.tag = t; state.fav = false; renderTags(); renderTiles(); renderGrid(); }
function filtered(){
  /* Suche findet auch die Kategorie («Brot» zeigt alle Brote) und ist unempfindlich für Akzente (é, à) */
  const n = x => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), q = n(state.q.trim());
  return RECIPES.filter(r => (!state.tag || r.tags.includes(state.tag)) && (!state.fav || isFav(r.id)) && (!state.von || r.von === state.von) && (!state.zeit || dauer(r) <= state.zeit) &&
    (!q || n(r.name).includes(q) || n(r.von).includes(q) || r.tags.some(t => n(t).includes(q)) || r.ing.some(i => n(i[2]).includes(q))));
}
/* Karten behalten, die schon da sind, damit sie beim Filtern sanft an den neuen Platz gleiten (siehe animiert.js) */
function setKeyed(box, html){
  const tpl = document.createElement("template"); tpl.innerHTML = html;
  const neu = [...tpl.content.children];
  if (!neu.length || !neu.every(n => n.dataset.k)){ box.replaceChildren(...tpl.content.childNodes); return; }
  const alt = new Map([...box.children].filter(c => c.dataset.k).map(c => [c.dataset.k, c]));
  const soll = neu.map(n => { const o = alt.get(n.dataset.k); return o && o.outerHTML === n.outerHTML ? o : n; });
  [...box.children].forEach(c => { if (!soll.includes(c)) c.remove(); });
  soll.forEach((n, i) => { if (box.children[i] !== n) box.insertBefore(n, box.children[i] || null); });
}
function karte(r){
  const c = cat(r.tags[0]);
  return `<div class="card" data-k="${r.id}">
    <div class="art" style="--tint:${c.tint}">${art(r, c)}</div>${heart(r)}
    <div class="card-body">
      <span class="cat">${esc(r.tags.join(" · "))}</span>
      <h2><a href="rezept/${r.id}/">${esc(r.name)}</a></h2>
      <div class="meta"><span>${ic("clock")}${esc(r.time)}</span><span>${ic("list")}${r.ing.length} Zutaten</span><span class="von">${ic("user")}${esc(r.von)}</span></div>
    </div></div>`;
}
function renderGrid(){
  const list = filtered();
  $("#anzahl").textContent = list.length ? anzahl(list.length) : "";
  $("#view-list").classList.toggle("sucht", !!state.q.trim());   /* beim Suchen stehen die Treffer direkt unter dem Suchfeld */
  setKeyed($("#grid"), list.length ? list.map(karte).join("") : `<p class="empty">${state.fav && !state.q ? "Noch keine Favoriten. Mit dem Herz merkst du dir ein Rezept." : state.tag && !state.q && !state.zeit && !state.von ? "In dieser Kategorie gibt es noch keine Rezepte. Bald kommt etwas dazu!" : state.q ? "Nichts gefunden. Vielleicht ein anderer Suchbegriff?" : "Dazu passt noch kein Rezept. Nimm im Filter etwas weg."}</p>`);
}

/* ---------- Einzelnes Rezept ---------- */
const grpRow = (ing, i, tag) => ing[i][3] && ing[i][3] !== (ing[i-1] || [])[3] ? `<${tag} class="grp">${esc(ing[i][3])}</${tag}>` : "";
/* «Zu Hause vorhanden» (gemerkter Vorrat): auf der Rezeptseite markiert, kommt nicht auf die Einkaufsliste */
const zuHause = name => inVorrat(produktVon(name).name) || inVorrat(name);
function toggleZuHause(name){
  const pn = produktVon(name).name;
  if (zuHause(name)){
    const alle = state.vorrat;
    state.vorrat = alle.filter(v => { state.vorrat = [v]; const m = inVorrat(pn) || inVorrat(name); state.vorrat = alle; return !m; });
  } else addVorrat(pn);
  save();
}
/* Mengen direkt beim Schritt, in dem man sie braucht (Zuordnung in schrittzutaten.js); ohne Mengenangabe wird nichts gezeigt */
const schrittCache = {};
function schrittMengen(r, si, k){
  const z = (schrittCache[r.id] ||= schrittZutaten(r))[si].filter(({ i }) => r.ing[i][0] != null || /[\d¼½¾]/.test(r.ing[i][2]));
  if (!z.length) return "";
  return `<ul class="step-ing" aria-label="Zutaten für diesen Schritt">${z.map(({ i, teil }) => { const [q, u, n] = r.ing[i];
    const kurz = q == null ? n : n.replace(/\s*\([^)]*\)/g, "").split(",")[0].replace(/\s*·\s*Teil\s*\d+/i, "");
    return `<li>${teil ? "insgesamt " : ""}${q == null ? "" : `<b>${fmt(q * k)}${u ? " " + esc(u) : ""}</b> `}${esc(kurz)}</li>`; }).join("")}</ul>`;
}
/* Ähnliche Rezepte: gleiche Kategorie, dann möglichst viele gemeinsame Zutaten */
function aehnliche(r){
  const wort = x => new Set(x.ing.map(i => norm(shortName(i[2]))).filter(n => !/^(salz|pfeffer|wasser|salz und pfeffer|zucker)$/.test(n))), a = wort(r);
  return RECIPES.filter(x => x.id !== r.id && x.tags.some(t => r.tags.includes(t)))
    .map(x => ({ x, p:[...wort(x)].filter(n => a.has(n)).length })).sort((m, n) => n.p - m.p).slice(0, 4).map(m => m.x);
}
function renderRecipe(r){
  const serves = state.factor[r.id] ?? r.serves;
  const k = serves / r.serves;
  const unit = unitOf(r, serves);
  const done = state.done[r.id] ||= { i:[], s:[] };
  const inShop = onShop(r.id), aehnlich = aehnliche(r);
  $("#view-recipe").innerHTML = `<table class="pframe" role="presentation"><thead><tr><td><div class="pspace top"></div></td></tr></thead><tbody><tr><td>
    <a class="back" href="#rezepte">${ic("back")}Alle Rezepte</a>
    <div class="rhead${r.draw ? " has-draw" : ""}">${r.draw ? `<img class="rdraw draw" src="${esc(r.draw)}" alt="">` : ""}
      <span class="eyebrow">${esc(r.tags.join(" · "))}</span>
      <h1>${esc(r.name)}</h1>
      <p class="rmeta">${r.times ? r.times.map(([k, v]) => `<span>${esc(k)} <b>${esc(v)}</b></span>`).join("") : `<span><b>${esc(r.time)}</b></span>`}<span>${r.ing.length} Zutaten</span>${saisonMeta(r)}${r.von ? `<a href="#von/${encodeURIComponent(r.von)}" title="Alle Rezepte von ${esc(r.von)}">von ${esc(r.von)}</a>` : ""}</p>
      <div class="ractions">
        <button class="btn on" type="button" data-cook>${ic("chef")}Kochmodus</button>
        <span class="ricons">${heart(r)}<button class="heart" type="button" data-share title="Teilen" aria-label="Teilen">${ic("share")}</button><button class="heart print" type="button" data-print title="Drucken" aria-label="Drucken">${ic("printer")}</button></span>
      </div>
    </div>
    <div class="sprung no-print" role="group" aria-label="Springen zu"><button type="button" data-jump="zutaten" aria-current="true">Zutaten</button><button type="button" data-jump="zubereitung">Zubereitung</button></div>
    <div class="cols">
      <section class="ingredients" id="zutaten" aria-label="Zutaten">
        <div class="sec-title"><h2>Zutaten</h2>
          <span class="scaler"><button data-s="-1" aria-label="Weniger">−</button><span>${serves} ${esc(unit)}</span><button data-s="1" aria-label="Mehr">+</button></span>
        </div>
        <ul class="ing">${r.ing.map(([q,u,n], i) => { const h = zuHause(n); return `${grpRow(r.ing, i, "li")}<li class="has-home${h ? " zuhause" : ""}"><button type="button" data-i="${i}" aria-pressed="${done.i.includes(i)}"><span class="box">${ic("check")}</span><span class="q">${q == null ? "" : fmt(q*k) + (u ? " " + esc(u) : "")}</span><span class="n">${esc(n)}${h ? `<span class="from">zuhause</span>` : ""}</span></button><button type="button" class="home-btn" data-home="${i}" aria-pressed="${h}" title="${h ? "Doch kaufen" : "Habe ich zuhause"}" aria-label="${esc(n)}: ${h ? "doch kaufen" : "habe ich zuhause"}">${ic("home")}<span class="hl">${h ? "Zuhause" : "Habe ich"}</span></button></li>`; }).join("")}</ul>
        <div class="ing-shop no-print">
          <button class="btn${inShop ? " on" : ""}" type="button" data-shop aria-pressed="${!!inShop}">${ic(inShop ? "check" : "cart")}${inShop ? `Auf der Einkaufsliste (${serves} ${esc(unit)})` : `Für ${serves} ${esc(unit)} auf die Einkaufsliste`}</button>
          <a class="bring" href="${esc(bringLink(r, serves))}" target="_blank" rel="noopener">oder in Bring! übernehmen</a>
          ${r.ing.some(z => zuHause(z[2])) ? `<p class="ing-hint">Was du zuhause hast, kommt nicht auf die Einkaufsliste. In Bring! kannst du es beim Übernehmen antippen und abwählen.</p>` : ""}
        </div>
      </section>
      <section id="zubereitung" aria-label="Zubereitung">
        <div class="steps-kopf"><h2 class="steps-title">Zubereitung</h2>${done.i.length || done.s.length ? `<button class="haken-weg no-print" type="button" data-reset>Haken entfernen</button>` : ""}</div>
        <ol class="steps">${r.steps.map((s, i) => `<li><button type="button" data-st="${i}" aria-pressed="${done.s.includes(i)}"><span>${esc(s)}</span></button>${schrittMengen(r, i, k)}${chips(s, r.name, i)}</li>`).join("")}</ol>
        ${r.notes ? `<h3 class="notes-title">Hinweise</h3><ul class="notes">${r.notes.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
      </section>
    </div>
    ${aehnlich.length ? `<section class="aehnlich no-print" aria-labelledby="h-aehnlich"><h2 id="h-aehnlich">Ähnliche Rezepte</h2><div class="grid">${aehnlich.map(karte).join("")}</div></section>` : ""}
    </td></tr></tbody><tfoot><tr><td><div class="pspace bottom"></div></td></tr></tfoot></table>`;
}

/* ---------- Timer ---------- */
/* Zeitangaben in Schritten («30 Minuten», «15–20 Minuten», «2 Stunden») bekommen einen Startknopf. Bei einer Spanne gilt die kürzere Zeit. */
/* Timer erst ab 7 Minuten (Pipo): kürzere Zeiten bekommen keinen Knopf. Bei einer Spanne zählt die längere Zeit. */
const MIN_TIMER = 7 * 60;
function stepTimes(text){
  const out = [], re = /(\d+(?:[.]\d+)?)(?:\s*[–-]\s*(\d+(?:[.]\d+)?))?\s*(Minuten|Minute|Min\.?|Stunden|Stunde|Std\.?)/gi;
  let m; while ((m = re.exec(text))){
    const n = parseFloat(m[1].replace(",", ".")), h = /^(Std|Stunde)/i.test(m[3]);
    const max = m[2] ? parseFloat(m[2].replace(",", ".")) : n;
    if (max * (h ? 3600 : 60) < MIN_TIMER) continue;
    out.push({ sec: Math.round(n * (h ? 3600 : 60)), label: m[0].replace(/\s+/g, " ") });
  }
  return out;
}
/* Laufende Timer werden mit ihrer Endzeit im Browser gespeichert und laufen nach dem Neuladen weiter.
   Solange ein Timer läuft, bleibt der Bildschirm an (wo möglich). Am Ende: Ton, Vibration und – wenn erlaubt – eine Mitteilung. */
const timers = store.get("rezepte.timer", []).filter(t => t && t.id && (t.paused || t.done || t.end > Date.now() - 6 * 3600e3));
let tick = null, audio = null, timerLock = null;
const isAndroid = /Android/i.test(navigator.userAgent);
const fmtT = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
  return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };
const shortT = sec => sec >= 3600 ? String(sec / 3600).replace(".", ",") + " Std." : Math.round(sec / 60) + " Min.";
const saveTimers = () => store.set("rezepte.timer", timers);
/* Android: öffnet die Uhr-App mit einem fertig eingestellten Timer. */
const androidTimer = (sec, label) => "intent:#Intent;action=android.intent.action.SET_TIMER;i.android.intent.extra.alarm.LENGTH=" + sec +
  ";S.android.intent.extra.alarm.MESSAGE=" + encodeURIComponent(label) + ";B.android.intent.extra.alarm.SKIP_UI=false;end";
function chips(text, rname, si){
  const ts = stepTimes(text); if (!ts.length) return "";
  const label = rname + " · Schritt " + (si + 1);
  return `<div class="tchips">${ts.map((t, k) => { const id = `${rname}|${si}|${k}`, run = timers.find(x => x.id === id && !x.done);
    return `<button class="tchip${run ? " run" : ""}" type="button" data-timer="${esc(id)}" data-sec="${t.sec}" data-label="${esc(label)}">${ic("timer")}${run ? "Läuft" : shortT(t.sec) + " starten"}</button>` +
      (isAndroid ? `<a class="tchip alt" href="${esc(androidTimer(t.sec, label))}">${ic("phone")}${shortT(t.sec)} im Handy-Timer</a>` : ""); }).join("")}</div>`;
}
function startTimer(id, sec, label){
  if (timers.some(x => x.id === id && !x.done)) return;
  const old = timers.findIndex(x => x.id === id); if (old > -1) timers.splice(old, 1);
  timers.push({ id, label, end: Date.now() + sec * 1000, left: sec, paused: false, done: false });
  unlockAudio();
  try { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); } catch(e) {}
  saveTimers(); runTick(); renderTimers();
}
/* Musik anderer Apps soll weiterlaufen: Ton wird nur vorbereitet, wenn ein Timer läuft, und die Seite
   mischt sich («ambient»). Nur für den Piepton selbst kurz «playback» (hörbar trotz Lautlos-Schalter). */
let sessT = null;
function session(t){ try { if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch(e) {} }
session("ambient");
function unlockAudio(){ if (!timers.length) return dropAudio();
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch(e) {} }
function dropAudio(){ if (!audio) return; try { audio.close(); } catch(e) {} audio = null; session("ambient"); }
function beep(){
  navigator.vibrate?.([300, 150, 300, 150, 300]);
  if (!audio) return;
  session("playback"); clearTimeout(sessT); sessT = setTimeout(() => session("ambient"), 1500);
  try { [0, .35, .7].forEach(d => { const o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime + d;
    o.frequency.value = 880; g.gain.setValueAtTime(.0001, t0);
    g.gain.exponentialRampToValueAtTime(.35, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .28);
    o.connect(g).connect(audio.destination); o.start(t0); o.stop(t0 + .3); }); } catch(e) {}
}
function notify(t){
  try { if ("Notification" in window && Notification.permission === "granted")
    new Notification("Timer fertig", { body: t.label, tag: t.id, requireInteraction: true }); } catch(e) {}
}
async function holdScreen(){
  const running = timers.some(t => !t.done && !t.paused);
  try {
    if (running && !timerLock && !document.hidden && "wakeLock" in navigator){ timerLock = await navigator.wakeLock.request("screen"); timerLock.addEventListener("release", () => { timerLock = null; }); }
    else if (!running && timerLock){ const l = timerLock; timerLock = null; l.release(); }
  } catch(e) {}
}
let lastBeep = 0;
function runTick(){
  holdScreen();
  if (tick || !timers.length) return;
  tick = setInterval(() => {
    let changed = false;
    for (const t of timers){ if (t.paused || t.done) continue;
      t.left = (t.end - Date.now()) / 1000;
      if (t.left <= 0){ t.done = true; t.left = 0; changed = true; notify(t); } }
    if (changed){ saveTimers(); holdScreen(); }
    if (timers.some(t => t.done) && Date.now() - lastBeep > 4000){ lastBeep = Date.now(); beep(); }
    renderTimers(changed);
    if (!timers.length){ clearInterval(tick); tick = null; holdScreen(); }
  }, 500);
}
function renderTimers(rerender){
  $("#timers").innerHTML = timers.map(t => `<div class="timer${t.done ? " done" : ""}"><span>${esc(t.label)}</span><b>${t.done ? "Fertig" : fmtT(t.left)}</b>${t.done ? "" : `<button type="button" data-tpause="${esc(t.id)}" aria-label="${t.paused ? "Weiter" : "Pause"}">${ic(t.paused ? "play" : "pause")}</button>`}<button type="button" data-tstop="${esc(t.id)}" aria-label="${t.done ? "Ausschalten" : "Abbrechen"}">${ic("x")}</button></div>`).join("");
  if (rerender) refreshChips();
}
function refreshChips(){
  document.querySelectorAll("[data-timer]").forEach(b => { const run = timers.some(x => x.id === b.dataset.timer && !x.done);
    b.classList.toggle("run", run); b.innerHTML = ic("timer") + (run ? "Läuft" : shortT(+b.dataset.sec) + " starten"); });
}
$("#timers").addEventListener("click", e => {
  unlockAudio();
  const p = e.target.closest("[data-tpause]"), s = e.target.closest("[data-tstop]");
  if (p){ const t = timers.find(x => x.id === p.dataset.tpause); if (!t) return;
    if (t.paused){ t.end = Date.now() + t.left * 1000; t.paused = false; } else { t.left = (t.end - Date.now()) / 1000; t.paused = true; } }
  if (s){ const i = timers.findIndex(x => x.id === s.dataset.tstop); if (i > -1) timers.splice(i, 1); }
  saveTimers(); runTick(); renderTimers(true);
  if (!timers.length) dropAudio();
});
document.addEventListener("click", e => { const b = e.target.closest("[data-timer]"); if (!b) return;
  e.stopPropagation(); startTimer(b.dataset.timer, +b.dataset.sec, b.dataset.label); refreshChips(); }, true);
/* Nach dem Neuladen: gespeicherte Timer weiterlaufen lassen; Ton geht erst nach dem nächsten Tippen (Browser-Regel). */
document.addEventListener("pointerdown", () => { if (timers.some(t => !t.done) && !audio) unlockAudio(); }, true);
document.addEventListener("visibilitychange", () => { if (!document.hidden){ timers.forEach(t => { if (!t.paused && !t.done) t.left = (t.end - Date.now()) / 1000; }); holdScreen(); } });
timers.forEach(t => { if (!t.paused && !t.done) t.left = (t.end - Date.now()) / 1000; });
if (timers.length){ renderTimers(); runTick(); }

/* ---------- Teilen ---------- */
async function shareRecipe(r, btn){
  const url = location.origin + location.pathname + "#rezept/" + r.id;
  if (navigator.share){ try { await navigator.share({ title: r.name, text: r.name + " · Pipo am choche", url }); return; } catch(e){ if (e.name === "AbortError") return; } }
  let ok = false;
  try { await navigator.clipboard.writeText(url); ok = true; } catch(e) {
    const ta = document.createElement("textarea"); ta.value = url; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.append(ta); ta.select(); try { ok = document.execCommand("copy"); } catch(_) {} ta.remove(); }
  btn.innerHTML = ic(ok ? "check" : "share"); btn.title = ok ? "Link kopiert" : url;
  setTimeout(() => { if (btn.isConnected){ btn.innerHTML = ic("share"); btn.title = "Teilen"; } }, 2500);
}

/* ---------- Was kann ich kochen? ---------- */
/* Die Zutaten zu Hause (Vorrat, gleich wie bei der Einkaufsliste) werden mit jedem Rezept verglichen.
   Rezepte mit den wenigsten fehlenden Zutaten stehen zuerst. Zeilen «nach Belieben» zählen nicht. */
const norm = x => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s*·\s*teil\s*\d+/g, "").trim();
const stem = w => w.replace(/(en|er|e|n|s)$/, "");
function ingMatches(ingName, want){ const a = norm(ingName), w = norm(want); return w.length > 1 && (a.includes(w) || a.split(/[^a-z0-9]+/).some(t => t && stem(t) === stem(w))); }
const shortName = n => n.replace(/\([^)]*\)/g, "").split(",")[0].replace(/^(etwas|1 Prise)\s+/i, "").trim();
function missingFor(r){
  const seen = new Set(), out = [];
  for (const [, , name] of r.ing){
    if (/nach Belieben/i.test(name) || inVorrat(name, true)) continue;
    const parts = /\b(und|oder)\b/.test(name) ? ingParts(name).filter(x => !vorratHas(x, true)) : [];
    for (const x of parts.length ? parts : [name]){ const s = shortName(x), k = norm(s); if (seen.has(k)) continue; seen.add(k); out.push(s); } }
  return out;
}
function renderFridge(){
  $("#fchips").innerHTML = state.vorrat.map((f, i) => `<span class="fchip">${esc(f)}<button type="button" data-fdel="${i}" aria-label="${esc(f)} entfernen">${ic("x")}</button></span>`).join("");
  const hits = RECIPES.map(r => ({ r, miss: missingFor(r) })).filter(x => x.miss.length <= 2)
    .sort((a, b) => a.miss.length - b.miss.length || a.r.name.localeCompare(b.r.name, "de"));
  const card = ({ r, miss }) => { const c = cat(r.tags[0]);
    const txt = miss.length ? `Es fehlt: ${esc(miss.join(", "))}` : `<span class="have">Alles da</span>`;
    return `<a class="mini" href="rezept/${r.id}/"><span class="thumb" style="--tint:${c.tint}">${art(r, c)}</span><span><b>${esc(r.name)}</b><small>${txt}</small></span></a>`; };
  const ready = hits.filter(x => !x.miss.length), almost = hits.filter(x => x.miss.length);
  $("#fridge-res").innerHTML = !hits.length ? `<p class="none">Mit diesen Zutaten passt noch kein Rezept.</p>`
    : (ready.length ? `<h3 class="fr-h">Das kannst du kochen</h3>${ready.map(card).join("")}` : "")
    + (almost.length ? `<h3 class="fr-h">Fast möglich</h3>${almost.slice(0, fridgeMehr ? almost.length : 3).map(card).join("")}`
      + (almost.length > 3 ? `<button type="button" class="btn fr-mehr" data-frmehr aria-expanded="${fridgeMehr}">${fridgeMehr ? "Weniger" : `Mehr (${almost.length - 3})`}</button>` : "") : "");
}
let fridgeMehr = false;
$("#fridge-res").addEventListener("click", e => { if (!e.target.closest("[data-frmehr]")) return; fridgeMehr = !fridgeMehr; renderFridge(); });
function addFridge(v){ addVorrat(v.replace(/,$/, "")); save(); renderFridge(); }
$("#fridge-q").addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === ","){ e.preventDefault(); e.target.value.split(",").forEach(addFridge); e.target.value = ""; }
  else if (e.key === "Backspace" && !e.target.value && state.vorrat.length){ state.vorrat.pop(); save(); renderFridge(); }
});
$("#fridge-q").addEventListener("blur", e => { if (e.target.value.trim()){ e.target.value.split(",").forEach(addFridge); e.target.value = ""; } });
$("#fridge-in").addEventListener("click", e => { const b = e.target.closest("[data-fdel]"); if (!b) return; e.preventDefault();
  state.vorrat.splice(+b.dataset.fdel, 1); save(); renderFridge(); $("#fridge-q").focus(); });

/* ---------- Saison-Daten ---------- */
/* Gemüse und Früchte aus der Schweiz, frisch oder aus dem Lager (Richtwerte). Monate 1–12.
   Dient als Grundlage für das Feld season der Rezepte und für «Jetzt frisch» auf der Rezeptseite. */
const SAISON = {
  "Gemüse": [
    ["Auberginen",[7,8,9]],["Blumenkohl",[6,7,8,9,10]],["Bohnen",[6,7,8,9]],["Broccoli",[6,7,8,9,10]],["Chicorée",[1,2,3,4,10,11,12]],
    ["Erbsen",[6,7]],["Federkohl",[1,2,11,12]],["Fenchel",[6,7,8,9,10]],["Gurken",[5,6,7,8,9]],["Kabis",[1,2,3,4,5,6,7,8,9,10,11,12]],
    ["Karotten",[1,2,3,4,5,6,7,8,9,10,11,12]],["Kartoffeln",[1,2,3,4,5,6,7,8,9,10,11,12]],["Knollensellerie",[1,2,3,4,8,9,10,11,12]],["Kohlrabi",[5,6,7,8,9,10]],
    ["Kopfsalat",[4,5,6,7,8,9,10]],["Kürbis",[1,2,8,9,10,11,12]],["Lauch",[1,2,3,4,8,9,10,11,12]],["Mais",[8,9]],["Nüsslisalat",[1,2,3,10,11,12]],
    ["Pastinaken",[1,2,3,10,11,12]],["Peperoni",[6,7,8,9,10]],["Radieschen",[4,5,6,7,8,9,10]],["Randen",[1,2,3,4,5,6,7,8,9,10,11,12]],["Rosenkohl",[1,2,10,11,12]],
    ["Spargeln",[4,5,6]],["Spinat",[3,4,5,9,10,11]],["Tomaten",[5,6,7,8,9,10]],["Wirz",[1,2,3,7,8,9,10,11,12]],["Zucchetti",[6,7,8,9]],
    ["Zwiebeln",[1,2,3,4,5,6,7,8,9,10,11,12]]],
  "Früchte": [
    ["Äpfel",[1,2,3,4,5,8,9,10,11,12]],["Aprikosen",[7,8]],["Birnen",[1,2,3,8,9,10,11,12]],["Brombeeren",[7,8,9]],["Erdbeeren",[5,6,7]],
    ["Heidelbeeren",[7,8,9]],["Himbeeren",[6,7,8,9]],["Johannisbeeren",[6,7,8]],["Kirschen",[6,7]],["Pflaumen",[7,8,9]],
    ["Quitten",[9,10,11]],["Rhabarber",[4,5,6]],["Trauben",[9,10]],["Zwetschgen",[8,9,10]]]
};
const SYN = { Karotten:["Rüebli"], Kabis:["Weisskabis","Rotkabis"], Zwiebeln:["Zwiebel"], Tomaten:["Tomate"], Gurken:["Gurke"], "Äpfel":["Apfel"] };

const hatZutat = (r, item) => r.ing.some(([, , n]) => [item, ...(SYN[item] || [])].some(w => ingMatches(n, w)));
/* Zutaten des Rezepts, die jetzt Saison haben (ohne Ganzjahres-Lagerware wie Kartoffeln). */
function jetztFrisch(r, m){
  return Object.values(SAISON).flat().filter(([, ms]) => ms.length < 12 && ms.includes(m)).filter(([n]) => hatZutat(r, n)).map(([n]) => n).slice(0, 3);
}
function saisonMeta(r){
  const m = new Date().getMonth() + 1, out = [];
  if (Array.isArray(r.season) && r.season.length) out.push(inSeason(r, m) ? `<span><b>Jetzt in Saison</b></span>` : `<span>${esc(seasonText(r))}</span>`);
  const f = jetztFrisch(r, m);
  if (f.length) out.push(`<span>Jetzt frisch: <b>${esc(f.join(", "))}</b></span>`);
  return out.join("");
}

/* ---------- Kochmodus ---------- */
const cook = { r:null, i:0, lock:null };
async function keepAwake(){
  try { if ("wakeLock" in navigator && !cook.lock && !document.hidden && cook.r){ cook.lock = await navigator.wakeLock.request("screen");
    cook.lock.addEventListener("release", () => { cook.lock = null; renderCook(); }); renderCook(); } } catch(e) {}
}
/* Kochlöffel: langes Drücken auf den Titel im Kochmodus. */
const LOEFFEL = `<svg viewBox="0 0 240 180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M58 96c22-10 102-10 124 0 6 30-10 56-62 56s-68-26-62-56z" fill="var(--basil)" fill-opacity=".22" stroke="none"/>
  <g class="steam" stroke-width="1.5"><path d="M92 70c-6-8 6-12 0-22M120 66c-6-8 6-12 0-22M148 70c-6-8 6-12 0-22"/></g>
  <g class="spoon"><path d="M150 18 124 88"/><path d="M127 82c-6 4-9 12-6 17 3 4 10 3 14-2 3-5 2-12-2-15"/></g>
  <ellipse cx="120" cy="94" rx="64" ry="10"/>
  <path d="M56 94c0 34 26 56 64 56s64-22 64-56"/>
  <path d="M56 100c-10 0-16 4-16 8M184 100c10 0 16 4 16 8"/>
  <path d="M96 150l-4 10M144 150l4 10" stroke-width="1.5"/>
</svg>`;
let loeffelT = null;
function loeffel(){ if (document.querySelector(".loeffel")) return; const d = document.createElement("div"); d.className = "loeffel"; d.innerHTML = LOEFFEL;
  document.body.append(d); setTimeout(() => d.remove(), 2700); }
$("#cook").addEventListener("pointerdown", e => { if (!e.target.closest(".cook-top b")) return; clearTimeout(loeffelT); loeffelT = setTimeout(loeffel, 700); });
["pointerup", "pointerleave", "pointercancel"].forEach(t => $("#cook").addEventListener(t, () => clearTimeout(loeffelT)));
$("#cook").addEventListener("contextmenu", e => { if (e.target.closest(".cook-top b")) e.preventDefault(); });
/* Kochmodus: weiter beim ersten Schritt, der noch nicht abgehakt ist; «Weiter» hakt den Schritt ab */
function kochStart(r){ const s = state.done[r.id]?.s || [], i = r.steps.findIndex((_, j) => !s.includes(j)); return i < 0 ? 0 : i; }
function kochHaken(){ const d = state.done[cook.r.id] ||= { i:[], s:[] }; if (!d.s.includes(cook.i)) d.s.push(cook.i); merk.set(); }
function kochSchritt(d){
  const i = cook.i + d; if (i < 0 || i >= cook.r.steps.length) return;
  if (d > 0) kochHaken();
  cook.i = i; renderCook(); $("#cook .cook-main").scrollTop = 0;
}
function openCook(r){ cook.r = r; cook.i = kochStart(r); $("#cook").hidden = false; document.body.style.overflow = "hidden"; document.body.classList.add("cooking"); renderCook(); keepAwake(); $("#cook .next")?.focus(); }
function closeCook(){ const l = cook.lock; cook.r = null; cook.lock = null; l?.release(); $("#cook").hidden = true; document.body.style.overflow = ""; document.body.classList.remove("cooking"); }
/* Kochmodus schliessen: abgehakte Schritte auch in der Rezeptansicht zeigen */
function kochEnde(){ const r = cook.r; closeCook(); renderRecipe(r); $("#view-recipe [data-cook]")?.focus({ preventScroll:true }); }
function renderCook(){
  const r = cook.r; if (!r) return;
  const n = r.steps.length, i = cook.i, k = (state.factor[r.id] ?? r.serves) / r.serves;
  $("#cook").innerHTML = `
    <div class="cook-top"><div><b>${esc(r.name)}</b><small>Kochmodus${cook.lock ? " · Bildschirm bleibt an" : ""}</small></div>
      <button class="cook-x" type="button" data-cclose aria-label="Kochmodus beenden" title="Beenden">${ic("x")}</button></div>
    <div class="cook-main">
      <span class="cook-n">Schritt ${i + 1} von ${n}</span>
      <p class="cook-step">${esc(r.steps[i])}</p>
      ${schrittMengen(r, i, k)}
      ${chips(r.steps[i], r.name, i)}
      <details class="cook-ing"><summary>Alle Zutaten (${r.ing.length})</summary><ul>${r.ing.map(([q,u,nm], i) => `${grpRow(r.ing, i, "li")}<li><span class="q">${q == null ? "" : fmt(q*k) + (u ? " " + esc(u) : "")}</span>${esc(nm)}</li>`).join("")}</ul></details>
    </div>
    <div class="cook-nav">
      <button type="button" data-cprev ${i === 0 ? "disabled" : ""} aria-label="Zurück">${ic("back")}<span class="lbl">Zurück</span></button>
      <div class="dots" aria-hidden="true">${r.steps.map((_, j) => `<i class="${j === i ? "on" : ""}"></i>`).join("")}</div>
      <button type="button" class="next" ${i === n - 1 ? "data-cclose" : "data-cnext aria-label=\"Weiter\""}>${i === n - 1 ? "Fertig" : `<span class="lbl">Weiter</span>${ic("next")}`}</button>
    </div>`;
}
$("#cook").addEventListener("click", e => {
  if (e.target.closest(".next[data-cclose]")) kochHaken();
  if (e.target.closest("[data-cclose]")){ kochEnde(); return; }
  if (e.target.closest("[data-cnext]")){ kochSchritt(1); $("#cook .next")?.focus(); }
  else if (e.target.closest("[data-cprev]")) kochSchritt(-1);
});
addEventListener("keydown", e => {
  if ($("#cook").hidden || !cook.r) return;
  if (e.key === "Escape") kochEnde();
  else if (e.key === "ArrowRight") kochSchritt(1);
  else if (e.key === "ArrowLeft") kochSchritt(-1);
});
/* Kochmodus auf dem Handy: nach links wischen = weiter, nach rechts = zurück */
{ let sw = null;
  $("#cook").addEventListener("touchstart", e => { sw = e.touches.length === 1 && !e.target.closest("details,button,a") ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive:true });
  $("#cook").addEventListener("touchend", e => { if (!sw || !cook.r) return; const t = e.changedTouches[0], dx = t.clientX - sw[0], dy = t.clientY - sw[1]; sw = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    kochSchritt(dx < 0 ? 1 : -1); }, { passive:true }); }
document.addEventListener("visibilitychange", () => { if (!document.hidden && cook.r) keepAwake(); });

/* ---------- Einkaufsliste ---------- */
/* Gleiche Produkte werden zusammengezählt, auf Ladenpackungen aufgerundet und nach dem Weg durch die Migros sortiert (einkauf.js). */
const shopItems = () => einkaufPosten(state.shop, RECIPES);
/* Bring!: offizieller Rezept-Import. Bring! liest die statische Seite /rezept/<id>/<n>/ (schema.org-Daten) mit der Einkaufsliste für n Personen. */
const bringLink = (r, n) => "https://api.getbring.com/rest/bringrecipes/deeplink?url=" + encodeURIComponent("https://pipoamchoche.ch/rezept/" + r.id + "/" + (bringN(r, n) ? n + "/" : "") + "?v=3") +
  "&source=web&baseQuantity=" + (bringN(r, n) ? n : r.serves) + "&requestedQuantity=" + n;
/* Für diese Personenzahlen gibt es fertige Einkaufsseiten (tools/rezeptseiten.js), sonst rechnet Bring! selbst um. */
const bringN = (r, n) => n >= 1 && n <= Math.min(120, Math.max(40, r.serves * 2));
/* Vorrat: Zutaten, die man zu Hause hat, erscheinen nicht auf der Einkaufsliste.
   Treffer bei ganzen Wörtern oder Wortenden ab 4 Buchstaben: «Mehl» passt zu «Weissmehl», «Öl» aber nicht zu «Olivenöl». */
function vorratHas(part, loose){
  const toks = norm(part).split(/[^a-z0-9]+/).filter(Boolean);
  return state.vorrat.some(v => { const w = norm(v.replace(/\([^)]*\)/g, "")); if (!w) return false;
    return w.includes(" ") ? norm(part).includes(w) : toks.some(t => t === w || stem(t) === stem(w) || ((loose ? w.length > 1 : w.length > 3) && (t.endsWith(w) || stem(t).endsWith(stem(w))))); });
}
/* Mehrteilige Zeilen («Olivenöl, grobes Salz und Rosmarin») gelten nur als vorhanden, wenn jede Zutat darin vorhanden ist.
   Teile ohne Nomen (Grossbuchstabe), z. B. «kalt», zählen nicht. */
const ingParts = name => name.replace(/\([^)]*\)/g, "").replace(/·.*$/, "").split(/,|\bund\b|\boder\b/).map(x => x.trim()).filter(x => /[A-ZÄÖÜ]/.test(x) && !/^(in|im|zum|zur|für|ohne|mit|von)\b/i.test(x));
function inVorrat(name, loose){
  const parts = ingParts(name);
  return parts.length > 0 && (/\boder\b/.test(name) ? parts.some(x => vorratHas(x, loose)) : parts.every(x => vorratHas(x, loose)));
}
/* Kleine Zeile unter dem Produkt: genaue Menge aus den Rezepten und für welche Rezepte (mit Personenzahl) */
function shopDetail(it){
  const genau = it.genau && it.genau !== it.kauf ? "Rezept: " + it.genau : "";
  const von = state.shop.length > 1 ? [...it.from].map(([n, p]) => n + " (" + p + ")").join(", ") : "";
  return genau || von ? `<span class="from">${esc(genau)}${genau && von ? "<span class=\"von\"> · </span>" : ""}${von ? `<span class="von">${esc(von)}</span>` : ""}</span>` : "";
}
function shopText(){
  const items = shopItems().filter(i => !atHome(i) && !state.shopDone.includes(i.key));
  const rez = state.shop.map(({ id, n }) => { const r = RECIPES.find(x => x.id === id); return r ? r.name + " (" + n + " " + unitOf(r, n) + ")" : ""; }).filter(Boolean);
  let g = -1, out = "Einkaufsliste für " + rez.join(", ") + "\n";
  for (const it of items){ if (it.gang !== g){ g = it.gang; out += "\n" + GANG[g] + "\n"; } out += "- " + (it.kauf ? it.kauf + " " : "") + it.name + "\n"; }
  return out.trim();
}
async function shareShop(btn){
  const text = shopText();
  if (navigator.share){ try { await navigator.share({ title:"Einkaufsliste", text }); return; } catch(e){ if (e.name === "AbortError") return; } }
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch(e) {}
  btn.innerHTML = ic(ok ? "check" : "share") + (ok ? "Liste kopiert" : "Kopieren nicht möglich");
  setTimeout(() => { if (btn.isConnected) btn.innerHTML = ic("share") + "Liste teilen"; }, 2500);
}
const atHome = it => inVorrat(it.name) && !state.trotzdem.includes(it.key);
function vorratHTML(){
  return `<section class="vorrat" aria-labelledby="h-vorrat"><h2 class="steps-title" id="h-vorrat">Zu Hause vorhanden</h2>
    <label class="fridge-in" id="vorrat-in"><span style="display:contents">${state.vorrat.map((f, i) => `<span class="fchip">${esc(f)}<button type="button" data-vdel="${i}" aria-label="${esc(f)} entfernen">${ic("x")}</button></span>`).join("")}</span><input id="vorrat-q" type="text" placeholder="Zutat, z. B. Salz" aria-label="Zutat zum Vorrat hinzufügen" enterkeyhint="done" autocomplete="off"></label></section>`;
}
function renderShop(){
  const all = shopItems();
  const items = all.filter(i => !atHome(i)), home = all.filter(atHome);
  const v = $("#view-shop");
  if (!state.shop.length){
    v.innerHTML = `<a class="back" href="#rezepte">${ic("back")}Alle Rezepte</a>
      <div class="rhead"><span class="eyebrow">Einkaufen</span><h1>Einkaufsliste</h1></div>
      <p class="empty-shop">Die Einkaufsliste ist leer. Öffne ein Rezept und wähle «Auf die Einkaufsliste». Die Zutaten mehrerer Rezepte werden hier zusammengezählt.</p>
      <div style="max-width:560px">${vorratHTML()}</div>`;
    return;
  }
  const open = items.filter(i => !state.shopDone.includes(i.key)).length;
  v.innerHTML = `<table class="pframe" role="presentation"><thead><tr><td><div class="pspace top"></div></td></tr></thead><tbody><tr><td>
    <a class="back" href="#rezepte">${ic("back")}Alle Rezepte</a>
    <div class="rhead"><span class="eyebrow">Einkaufen</span><h1>Einkaufsliste</h1>
      <div class="facts"><span class="fact">${ic("list")}<b>${open}</b> von ${items.length} offen</span>
        <span class="actions"><button class="btn" type="button" data-sharelist>${ic("share")}Liste teilen</button>
        <button class="btn" type="button" data-clear>${ic("trash")}Liste leeren</button>
        <button class="btn print" type="button" data-print>${ic("printer")}Drucken</button></span></div></div>
    <div class="shop-cols">
      <section class="ingredients" aria-label="Zutaten">
        ${items.length ? `<ul class="ing">${items.map((it, i) => `${it.gang !== (items[i-1] || {}).gang ? `<li class="grp">${esc(GANG[it.gang])}</li>` : ""}<li><button type="button" data-item="${esc(it.key)}" aria-pressed="${state.shopDone.includes(it.key)}"><span class="box">${ic("check")}</span><span class="q">${esc(it.kauf)}</span><span class="n">${esc(it.name)}${shopDetail(it)}</span></button><button type="button" class="home-btn" data-have="${esc(it.key)}" title="Habe ich zu Hause" aria-label="${esc(it.name)}: habe ich zu Hause">${ic("home")}<span class="hl">Habe ich</span></button></li>`).join("")}</ul>` : `<p class="empty-shop" style="padding:8px 0">Alles ist zu Hause vorhanden.</p>`}
        ${home.length ? `<details class="athome"><summary>Zu Hause vorhanden (${home.length})</summary><ul>${home.map(it => `<li><span>${esc(it.name)}</span><button type="button" class="home-btn" data-buy="${esc(it.key)}">${ic("cart")}Trotzdem kaufen</button></li>`).join("")}</ul></details>` : ""}
      </section>
      <div>
        <section aria-label="Rezepte auf der Liste"><h2 class="steps-title">Für diese Rezepte</h2>
          <ul class="srcs">${state.shop.map(({ id, n }) => { const r = RECIPES.find(x => x.id === id); if (!r) return "";
            return `<li><span><a href="#rezept/${r.id}">${esc(r.name)}</a><span class="src-n no-print"><button type="button" data-n="${r.id}" data-d="-1" aria-label="Weniger ${esc(unitOf(r, 2))}">−</button><b>${n} ${esc(unitOf(r, n))}</b><button type="button" data-n="${r.id}" data-d="1" aria-label="Mehr ${esc(unitOf(r, 2))}">+</button></span><small class="print-only">${n} ${esc(unitOf(r, n))}</small><a class="bring no-print" href="${esc(bringLink(r, n))}" target="_blank" rel="noopener">${ic("cart")}In Bring! übernehmen</a></span><button type="button" class="no-print" data-remove="${r.id}" aria-label="${esc(r.name)} entfernen" title="Entfernen">${ic("x")}</button></li>`; }).join("")}</ul></section>
        ${vorratHTML()}
      </div>
    </div>
    </td></tr></tbody><tfoot><tr><td><div class="pspace bottom"></div></td></tr></tfoot></table>`;
}
/* Tippfehler beim Vorrat: «Buter» → Butter, «Zwibel» → Zwiebel, «Kuerbis» → Kürbis. */
const fkey = x => norm(x).replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");
function lev(a, b){ const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
  return d[a.length][b.length]; }
let vocab = null;
function fixWord(v){
  if (!vocab){ vocab = new Map();
    const add = w => { const k = fkey(w); if (k.length > 1 && !vocab.has(k)) vocab.set(k, w); };
    ["Salz", "Pfeffer", "Öl", "Wasser", "Butter", "Mehl", "Milch", "Eier", "Zucker", "Hefe", "Zwiebel", "Knoblauch", "Rahm", "Käse", "Reis", "Nudeln", "Kartoffeln", "Tomaten", "Rüebli"].forEach(add);
    RECIPES.forEach(r => r.ing.forEach(([, , n]) => (n.replace(/\([^)]*\)/g, "").match(/[A-ZÄÖÜ][\wäöüÄÖÜß-]+/g) || []).forEach(add))); }
  const k = fkey(v); if (k.length < 2 || vocab.has(k)) return vocab.get(k) || v;
  let best = null, bd = 9; for (const [kk, w] of vocab){ const dd = lev(k, kk); if (dd < bd){ bd = dd; best = w; } }
  return best && bd <= (k.length <= 4 ? 1 : 2) ? best : v;
}
function addVorrat(v){ v = v.replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").trim(); if (v && !v.includes(" ")) v = fixWord(v); if (v && !state.vorrat.some(x => norm(x) === norm(v))) state.vorrat.push(v); }
function shopChanged(focusSel){
  const valid = new Set(shopItems().map(i => i.key)); state.shopDone = state.shopDone.filter(k => valid.has(k));
  save(); renderShop(); if (focusSel) $("#view-shop").querySelector(focusSel)?.focus({preventScroll:true});
}
$("#view-shop").addEventListener("click", e => {
  const t = e.target.closest("[data-item],[data-remove],[data-clear],[data-print],[data-have],[data-buy],[data-vdel],[data-sharelist],[data-n]"); if (!t) return;
  if (t.dataset.print !== undefined){ print(); return; }
  if (t.dataset.clear !== undefined){ if (!confirmClear(t)) return; state.shop = []; state.shopDone = []; }
  if (t.dataset.sharelist !== undefined){ shareShop(t); return; }
  if (t.dataset.n){ const it = onShop(t.dataset.n); if (it){ it.n = Math.max(1, Math.min(200, it.n + Number(t.dataset.d))); state.factor[it.id] = it.n; } }
  if (t.dataset.remove){ state.shop = state.shop.filter(x => x.id !== t.dataset.remove); }
  if (t.dataset.item){ const k = t.dataset.item;
    state.shopDone = state.shopDone.includes(k) ? state.shopDone.filter(x => x !== k) : [...state.shopDone, k]; }
  if (t.dataset.have){ const it = shopItems().find(i => i.key === t.dataset.have);
    if (it){ addVorrat(it.name); state.trotzdem = state.trotzdem.filter(k => k !== it.key); } }
  if (t.dataset.buy){ state.trotzdem = [...state.trotzdem, t.dataset.buy]; }
  if (t.dataset.vdel){ e.preventDefault(); state.vorrat.splice(+t.dataset.vdel, 1); shopChanged("#vorrat-q"); return; }
  shopChanged(t.dataset.item ? `[data-item="${CSS.escape(t.dataset.item)}"]` : t.dataset.n ? `[data-n="${CSS.escape(t.dataset.n)}"][data-d="${t.dataset.d}"]` : null);
});
$("#view-shop").addEventListener("keydown", e => {
  if (e.target.id !== "vorrat-q") return;
  if (e.key === "Enter" || e.key === ","){ e.preventDefault(); e.target.value.split(",").forEach(addVorrat); shopChanged("#vorrat-q"); }
  else if (e.key === "Backspace" && !e.target.value && state.vorrat.length){ state.vorrat.pop(); shopChanged("#vorrat-q"); }
});
$("#view-shop").addEventListener("focusout", e => {
  if (e.target.id === "vorrat-q" && e.target.value.trim()){ e.target.value.split(",").forEach(addVorrat); shopChanged(); }
});
/* «Liste leeren» braucht einen zweiten Klick, damit nichts aus Versehen verschwindet. */
function confirmClear(btn){
  if (btn.dataset.sure) return true;
  btn.dataset.sure = "1"; btn.innerHTML = ic("trash") + "Wirklich leeren?";
  setTimeout(() => { if (btn.isConnected){ delete btn.dataset.sure; btn.innerHTML = ic("trash") + "Liste leeren"; } }, 4000);
  return false;
}

/* ---------- Navigation ---------- */
let listeY = 0;
history.scrollRestoration = "manual";   /* die Stelle merkt sich route() selbst */
function route(){
  document.dispatchEvent(new Event("rezepte:wechsel"));
  if (cook.r) closeCook();
  if (location.hash === "#schulzimmer"){ location.replace("schulzimmer/"); return; }
  if (location.hash === "#saison") history.replaceState(null, "", location.pathname + location.search + "#rezepte");
  const vm = location.hash.match(/^#von\/(.+)$/);
  if (vm){ state.von = decodeURIComponent(vm[1]); state.tag = null; state.fav = false; history.replaceState(null, "", location.pathname + location.search + "#alle"); }
  const m = location.hash.match(/^#rezept\/(.+)$/);
  const r = m && RECIPES.find(x => x.id === decodeURIComponent(m[1]));
  const shop = location.hash === "#einkaufsliste";
  /* Eingangsseite entfernt (Pipo 2026-12-08): «/» zeigt wieder direkt die Rezepte */
  const list = !r && !shop;
  /* Von einem Rezept zurück: Übersicht an der gleichen Stelle wie vorher */
  if (!list && !$("#view-list").hidden) listeY = scrollY;
  const oben = y => scrollTo({ top:y, behavior:"instant" });
  $("#view-list").hidden = !list;
  $("#view-recipe").hidden = !r;
  $("#view-shop").hidden = !shop;
  $("#nav-rezepte").setAttribute("aria-current", list || r ? "page" : "false");
  $("#nav-shop").setAttribute("aria-current", shop ? "page" : "false");
  if (r){ renderRecipe(r); document.title = r.name + " · Pipo am choche"; oben(0); }
  else if (shop){ renderShop(); document.title = "Einkaufsliste · Pipo am choche"; oben(0); }
  else { renderTags(); renderGrid(); renderFridge(); document.title = "Pipo am choche"; if (location.hash === "#alle") { $("#alle").scrollIntoView(); } else oben(listeY); }
}

$("#tags").addEventListener("click", e => {
  if (e.target.closest("button")) setTimeout(() => { $("#filter").open = false; });
  if (e.target.closest("[data-favfilter]")){ state.fav = !state.fav; state.tag = null; renderTags(); renderTiles(); renderGrid(); return; }
  const z = e.target.closest("[data-zeit]");
  if (z){ state.zeit = state.zeit === +z.dataset.zeit ? null : +z.dataset.zeit; renderTags(); renderGrid(); return; }
  const v = e.target.closest("[data-von]");
  if (v){ state.von = state.von === v.dataset.von ? null : v.dataset.von; state.fav = false; renderTags(); renderGrid(); return; }
  const b = e.target.closest("[data-tag]"); if(!b) return;
  if (b.dataset.tag === "Alle"){ state.von = null; state.zeit = null; }
  setTag(b.dataset.tag === "Alle" || state.tag === b.dataset.tag ? null : b.dataset.tag); });   /* nochmals antippen = Filter aus */
document.addEventListener("click", e => { if ($("#filter").open && !e.target.closest("#filter")) $("#filter").open = false; });
$("#grid").addEventListener("click", e => { const b = e.target.closest("[data-fav]"); if(!b) return;
  toggleFav(b.dataset.fav); renderGrid(); renderTags();
  $("#grid").querySelector(`[data-fav="${b.dataset.fav}"]`)?.focus({preventScroll:true}); });
$("#tiles").addEventListener("click", e => { const b = e.target.closest("[data-tile]"); if(!b) return;
  setTag(state.tag === b.dataset.tile ? null : b.dataset.tile);
  $("#alle").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); });
/* «Wer kocht?» statt Zufallsrezept (Pipo 2026-12-08): Auswahl der Personen, zeigt deren Rezepte */
function renderWer(){
  $("#wer-liste").innerHTML = AUTHORS.map(a => `<button type="button" data-wer="${esc(a)}" aria-pressed="${state.von === a}">${esc(a)} <small>${RECIPES.filter(r => r.von === a).length}</small></button>`).join("");
}
$("#wer").addEventListener("click", () => {
  const offen = $("#wer-liste").hidden;
  if (offen) renderWer();
  $("#wer-liste").hidden = !offen; $("#wer").setAttribute("aria-expanded", offen); });
$("#wer-liste").addEventListener("click", e => { const b = e.target.closest("[data-wer]"); if(!b) return;
  state.von = state.von === b.dataset.wer ? null : b.dataset.wer; state.tag = null; state.fav = false;
  $("#wer-liste").hidden = true; $("#wer").setAttribute("aria-expanded", false);
  renderTags(); renderTiles(); renderGrid();
  if (state.von) $("#alle").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); });
$("#q").addEventListener("input", e => { state.q = e.target.value; renderGrid(); });
$("#view-recipe").addEventListener("click", e => {
  const m = location.hash.match(/^#rezept\/(.+)$/); if (!m) return;
  const r = RECIPES.find(x => x.id === decodeURIComponent(m[1])); if (!r) return;
  const t = e.target.closest("[data-s],[data-i],[data-st],[data-print],[data-fav],[data-shop],[data-cook],[data-share],[data-home],[data-jump],[data-reset]"); if (!t) return;
  if (t.dataset.share !== undefined){ shareRecipe(r, t); return; }
  if (t.dataset.print !== undefined){ print(); return; }
  if (t.dataset.cook !== undefined){ openCook(r); return; }
  if (t.dataset.jump){ document.getElementById(t.dataset.jump).scrollIntoView({ behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); return; }
  if (t.dataset.reset !== undefined){ state.done[r.id] = { i:[], s:[] }; merk.set(); renderRecipe(r); return; }
  if (t.dataset.fav){ toggleFav(t.dataset.fav); }
  if (t.dataset.home){ toggleZuHause(r.ing[+t.dataset.home][2]); }
  if (t.dataset.shop !== undefined){ const n = state.factor[r.id] ?? r.serves;
    state.shop = onShop(r.id) ? state.shop.filter(x => x.id !== r.id) : [...state.shop, { id:r.id, n }]; save(); }
  if (t.dataset.s){ const cur = state.factor[r.id] ?? r.serves;
    state.factor[r.id] = Math.max(1, Math.min(200, cur + Number(t.dataset.s)));
    const it = onShop(r.id); if (it) it.n = state.factor[r.id];
    save(); }
  const d = state.done[r.id];
  const tog = (arr, v) => arr.includes(v) ? arr.splice(arr.indexOf(v), 1) : arr.push(v);
  if (t.dataset.i) tog(d.i, Number(t.dataset.i));
  if (t.dataset.st) tog(d.s, Number(t.dataset.st));
  merk.set();
  const key = ["s","i","st","fav","shop","home"].find(a => t.dataset[a] !== undefined);
  const sel = t.dataset[key] ? `[data-${key}="${t.dataset[key]}"]` : `[data-${key}]`;
  renderRecipe(r);
  $("#view-recipe").querySelector(sel)?.focus({preventScroll:true});
});
addEventListener("hashchange", route);
/* Rezeptkarten verlinken auf /rezept/<id>/, damit Google die Rezepte von der Startseite aus findet (Hash-Links liest
   Google nicht). Auf der Website selbst öffnet ein Klick das Rezept wie bisher ohne Neuladen. */
document.addEventListener("click", e => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href^="rezept/"]'); if (!a) return;
  const m = a.getAttribute("href").match(/^rezept\/([^\/]+)\/$/); if (!m) return;
  e.preventDefault(); location.hash = "#rezept/" + m[1];
});
renderShopCount(); renderTiles(); renderTags(); renderGrid(); route();

/* Sprungleiste auf dem Handy: zeigt, ob man gerade bei den Zutaten oder bei der Zubereitung ist */
{ const leiste = () => {
    const z = document.getElementById("zubereitung"); if (!z || $("#view-recipe").hidden) return;
    const unten = z.getBoundingClientRect().top < innerHeight * .4;
    document.querySelectorAll(".sprung button").forEach(b => b.setAttribute("aria-current", String((b.dataset.jump === "zubereitung") === unten)));
  };
  const kopf = () => document.documentElement.style.setProperty("--kopf", document.querySelector("header").offsetHeight + "px");
  new ResizeObserver(kopf).observe(document.querySelector("header"));
  addEventListener("scroll", leiste, { passive:true }); }
