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
    notes:["Nach einem Rezept von Lilian Gubelmann aus St. Antönien.","Die Menge reicht für mehrere Salate. In einer verschlossenen Flasche im Kühlschrank aufbewahren und vor dem Gebrauch gut schütteln.","Weil ein rohes Ei drin ist, die Sauce immer kühl stellen und innert weniger Tage aufbrauchen."] },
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
    notes:["Pipo lässt den Teig über Nacht im Kühlschrank gehen, deshalb braucht es weniger Hefe. Für Brot am gleichen Tag 21 g Hefe nehmen und den Teig 45 Minuten an einem warmen Ort gehen lassen.","Frisch schmeckt es am besten. Luftdicht verpackt hält es 2–3 Tage, vor dem Essen kurz toasten oder bei 200 °C 5–10 Minuten aufbacken. Gebacken lässt es sich gut einfrieren."] }
];
/* von = wer das Rezept gebracht hat (Autor-Tag, filterbar). Ältere Rezepte ohne Angabe sind von Pipo. */
RECIPES.forEach(r => { r.von ||= "Pipo"; });
const AUTHORS = [...new Set(RECIPES.map(r => r.von))].sort((a, b) => a.localeCompare(b, "de"));
/* Rezept-Felder: img = optionales Foto (z. B. "rezepte/focaccia.jpg"). */
const TAGS = [...new Set(RECIPES.flatMap(r => r.tags))];
const TILE_CATS = [...new Set(["Brot & Backen","Hauptgerichte","Suppen","Salate","Desserts","Getränke", ...TAGS])];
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
function renderSeason(){
  const m = new Date().getMonth() + 1;
  const now = RECIPES.filter(r => inSeason(r, m)), year = RECIPES.filter(allYear);
  const list = [...now, ...year].slice(0, 4);
  $("#h-saison").textContent = "Saisonal im " + MONATE[m - 1];
  $("#saison-block").hidden = !list.length;
  $("#saison").innerHTML = list.map(r => { const c = cat(r.tags[0]);
    return `<a class="mini" href="#rezept/${r.id}"><span class="thumb" style="--tint:${c.tint}">${art(r, c)}</span><span><b>${esc(r.name)}</b><small>${esc(r.tags[0])}<span class="tag">· ${inSeason(r, m) ? "Jetzt in Saison" : "Ganzes Jahr"}</span></small></span></a>`; }).join("");
  /* Eingangsseite: dieselben Saisonrezepte als Vorgeschmack */
  $("#e-h-saison").textContent = $("#h-saison").textContent; $("#e-saison-block").hidden = !list.length; $("#e-saison").innerHTML = $("#saison").innerHTML;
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
const state = { tag:null, von:null, q:"", fav:false, done:{},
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

/* ---------- Übersicht ---------- */
function renderTags(){
  const chip = (on, attr, label) => `<button class="chip" aria-pressed="${on}" ${attr}>${label}</button>`;
  const tags = ["Alle", ...TAGS, ...(state.tag && !TAGS.includes(state.tag) ? [state.tag] : [])];
  $("#tags").innerHTML =
    `<h3>Kategorie</h3><div class="chips">` + tags.map(t => chip((t === "Alle" && !state.tag && !state.fav && !state.von) || t === state.tag, `data-tag="${esc(t)}"`, esc(t))).join("") + `</div>` +
    `<h3>Rezepte von</h3><div class="chips">` + AUTHORS.map(a => chip(state.von === a, `data-von="${esc(a)}"`, esc(a))).join("") + `</div>` +
    `<h3>Meine</h3><div class="chips">` + chip(state.fav, "data-favfilter", "Favoriten" + (state.favs.length ? " · " + state.favs.length : "")) + `</div>`;
  const teile = [state.tag, state.von && "von " + state.von, state.fav && "Favoriten"].filter(Boolean);
  $("#filter-label").textContent = teile.length ? teile.join(" · ") : "Filter";
  $("#filter").classList.toggle("aktiv", teile.length > 0);
}
function setTag(t){ state.tag = t; state.fav = false; renderTags(); renderTiles(); renderGrid(); }
function filtered(){
  /* Suche findet auch die Kategorie («Brot» zeigt alle Brote) und ist unempfindlich für Akzente (é, à) */
  const n = x => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), q = n(state.q.trim());
  return RECIPES.filter(r => (!state.tag || r.tags.includes(state.tag)) && (!state.fav || isFav(r.id)) && (!state.von || r.von === state.von) &&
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
function renderGrid(){
  const list = filtered();
  setKeyed($("#grid"), list.length ? list.map(r => {
    const c = cat(r.tags[0]);
    return `<div class="card" data-k="${r.id}">
      <div class="art" style="--tint:${c.tint}">${art(r, c)}</div>${heart(r)}
      <div class="card-body">
        <span class="cat">${esc(r.tags.join(" · "))}</span>
        <h2><a href="#rezept/${r.id}">${esc(r.name)}</a></h2>
        <div class="meta"><span>${ic("clock")}${esc(r.time)}</span><span>${ic("list")}${r.ing.length} Zutaten</span><span class="von">${ic("user")}${esc(r.von)}</span></div>
      </div></div>`;
  }).join("") : `<p class="empty">${state.fav && !state.q ? "Noch keine Favoriten. Mit dem Herz merkst du dir ein Rezept." : state.tag && !state.q ? "In dieser Kategorie gibt es noch keine Rezepte. Bald kommt etwas dazu!" : "Nichts gefunden. Vielleicht ein anderer Suchbegriff?"}</p>`);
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
function renderRecipe(r){
  const serves = state.factor[r.id] ?? r.serves;
  const k = serves / r.serves;
  const unit = unitOf(r, serves);
  const done = state.done[r.id] ||= { i:[], s:[] };
  const inShop = onShop(r.id);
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
    <div class="cols">
      <section class="ingredients" aria-label="Zutaten">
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
      <section aria-label="Zubereitung">
        <h2 class="steps-title">Zubereitung</h2>
        <ol class="steps">${r.steps.map((s, i) => `<li><button type="button" data-st="${i}" aria-pressed="${done.s.includes(i)}"><span>${esc(s)}</span></button>${chips(s, r.name, i)}</li>`).join("")}</ol>
        ${r.notes ? `<h3 class="notes-title">Hinweise</h3><ul class="notes">${r.notes.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
      </section>
    </div>
    </td></tr></tbody><tfoot><tr><td><div class="pspace bottom"></div></td></tr></tfoot></table>`;
}

/* ---------- Timer ---------- */
/* Zeitangaben in Schritten («30 Minuten», «15–20 Minuten», «2 Stunden») bekommen einen Startknopf. Bei einer Spanne gilt die kürzere Zeit. */
/* Timer erst ab 7 Minuten (Pipo): kürzere Zeiten bekommen keinen Knopf. Bei einer Spanne zählt die längere Zeit. */
const MIN_TIMER = 7 * 60;
function stepTimes(text){
  const out = [], re = /(\d+(?:[.,]\d+)?)(?:\s*[–-]\s*(\d+(?:[.,]\d+)?))?\s*(Minuten|Minute|Min\.?|Stunden|Stunde|Std\.?)/gi;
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
    return `<a class="mini" href="#rezept/${r.id}"><span class="thumb" style="--tint:${c.tint}">${art(r, c)}</span><span><b>${esc(r.name)}</b><small>${txt}</small></span></a>`; };
  const ready = hits.filter(x => !x.miss.length), almost = hits.filter(x => x.miss.length);
  $("#fridge-res").innerHTML = !hits.length ? `<p class="none">Mit diesen Zutaten passt noch kein Rezept.</p>`
    : (ready.length ? `<h3 class="fr-h">Das kannst du kochen</h3>${ready.map(card).join("")}` : "")
    + (almost.length ? `<h3 class="fr-h">Fast möglich</h3>${almost.map(card).join("")}` : "");
}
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
function openCook(r){ cook.r = r; cook.i = 0; $("#cook").hidden = false; document.body.style.overflow = "hidden"; document.body.classList.add("cooking"); renderCook(); keepAwake(); $("#cook .next")?.focus(); }
function closeCook(){ const l = cook.lock; cook.r = null; cook.lock = null; l?.release(); $("#cook").hidden = true; document.body.style.overflow = ""; document.body.classList.remove("cooking"); }
function renderCook(){
  const r = cook.r; if (!r) return;
  const n = r.steps.length, i = cook.i, k = (state.factor[r.id] ?? r.serves) / r.serves;
  $("#cook").innerHTML = `
    <div class="cook-top"><div><b>${esc(r.name)}</b><small>Kochmodus${cook.lock ? " · Bildschirm bleibt an" : ""}</small></div>
      <button class="cook-x" type="button" data-cclose aria-label="Kochmodus beenden" title="Beenden">${ic("x")}</button></div>
    <div class="cook-main">
      <span class="cook-n">Schritt ${i + 1} von ${n}</span>
      <p class="cook-step">${esc(r.steps[i])}</p>
      ${chips(r.steps[i], r.name, i)}
      <details class="cook-ing"><summary>Zutaten (${r.ing.length})</summary><ul>${r.ing.map(([q,u,nm], i) => `${grpRow(r.ing, i, "li")}<li><span class="q">${q == null ? "" : fmt(q*k) + (u ? " " + esc(u) : "")}</span>${esc(nm)}</li>`).join("")}</ul></details>
    </div>
    <div class="cook-nav">
      <button type="button" data-cprev ${i === 0 ? "disabled" : ""} aria-label="Zurück">${ic("back")}<span class="lbl">Zurück</span></button>
      <div class="dots" aria-hidden="true">${r.steps.map((_, j) => `<i class="${j === i ? "on" : ""}"></i>`).join("")}</div>
      <button type="button" class="next" ${i === n - 1 ? "data-cclose" : "data-cnext aria-label=\"Weiter\""}>${i === n - 1 ? "Fertig" : `<span class="lbl">Weiter</span>${ic("next")}`}</button>
    </div>`;
}
$("#cook").addEventListener("click", e => {
  if (e.target.closest("[data-cclose]")){ closeCook(); return; }
  if (e.target.closest("[data-cnext]") && cook.i < cook.r.steps.length - 1){ cook.i++; renderCook(); $("#cook .next")?.focus(); }
  else if (e.target.closest("[data-cprev]") && cook.i > 0){ cook.i--; renderCook(); }
});
addEventListener("keydown", e => {
  if ($("#cook").hidden || !cook.r) return;
  if (e.key === "Escape") closeCook();
  else if (e.key === "ArrowRight" && cook.i < cook.r.steps.length - 1){ cook.i++; renderCook(); }
  else if (e.key === "ArrowLeft" && cook.i > 0){ cook.i--; renderCook(); }
});
/* Kochmodus auf dem Handy: nach links wischen = weiter, nach rechts = zurück */
{ let sw = null;
  $("#cook").addEventListener("touchstart", e => { sw = e.touches.length === 1 && !e.target.closest("details,button,a") ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive:true });
  $("#cook").addEventListener("touchend", e => { if (!sw || !cook.r) return; const t = e.changedTouches[0], dx = t.clientX - sw[0], dy = t.clientY - sw[1]; sw = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0 && cook.i < cook.r.steps.length - 1){ cook.i++; renderCook(); }
    else if (dx > 0 && cook.i > 0){ cook.i--; renderCook(); } }, { passive:true }); }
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
function route(){
  if (cook.r) closeCook();
  if (location.hash === "#schulzimmer"){ location.replace("schulzimmer/"); return; }
  if (location.hash === "#saison") history.replaceState(null, "", location.pathname + location.search + "#rezepte");
  const vm = location.hash.match(/^#von\/(.+)$/);
  if (vm){ state.von = decodeURIComponent(vm[1]); state.tag = null; state.fav = false; history.replaceState(null, "", location.pathname + location.search + "#alle"); }
  const m = location.hash.match(/^#rezept\/(.+)$/);
  const r = m && RECIPES.find(x => x.id === decodeURIComponent(m[1]));
  const shop = location.hash === "#einkaufsliste";
  /* Eingangsseite (Pipo 2026-12-02): ohne Anker zeigt «/» die neutrale Eingangsseite, die Rezepte liegen unter #rezepte */
  const list = !r && !shop && /^#(rezepte|alle)$/.test(location.hash);
  const home = !r && !shop && !list;
  $("#view-home").hidden = !home;
  $("#view-list").hidden = !list;
  $("#view-recipe").hidden = !r;
  $("#view-shop").hidden = !shop;
  document.body.classList.toggle("eingang-an", home);
  $("#nav-rezepte").setAttribute("aria-current", list || r ? "page" : "false");
  $("#nav-shop").setAttribute("aria-current", shop ? "page" : "false");
  if (r){ renderRecipe(r); document.title = r.name + " · Pipo am choche"; scrollTo(0, 0); }
  else if (shop){ renderShop(); document.title = "Einkaufsliste · Pipo am choche"; scrollTo(0, 0); }
  else if (list){ renderTags(); renderGrid(); renderFridge(); document.title = "Rezepte · Pipo am choche"; if (location.hash === "#alle") $("#alle").scrollIntoView(); else scrollTo(0, 0); }
  else { document.title = "Pipo am choche"; scrollTo(0, 0); }
}

$("#tags").addEventListener("click", e => {
  if (e.target.closest("button")) setTimeout(() => { $("#filter").open = false; });
  if (e.target.closest("[data-favfilter]")){ state.fav = !state.fav; state.tag = null; renderTags(); renderTiles(); renderGrid(); return; }
  const v = e.target.closest("[data-von]");
  if (v){ state.von = state.von === v.dataset.von ? null : v.dataset.von; state.fav = false; renderTags(); renderGrid(); return; }
  const b = e.target.closest("[data-tag]"); if(!b) return;
  if (b.dataset.tag === "Alle") state.von = null;
  setTag(b.dataset.tag === "Alle" || state.tag === b.dataset.tag ? null : b.dataset.tag); });   /* nochmals antippen = Filter aus */
document.addEventListener("click", e => { if ($("#filter").open && !e.target.closest("#filter")) $("#filter").open = false; });
$("#grid").addEventListener("click", e => { const b = e.target.closest("[data-fav]"); if(!b) return;
  toggleFav(b.dataset.fav); renderGrid(); renderTags();
  $("#grid").querySelector(`[data-fav="${b.dataset.fav}"]`)?.focus({preventScroll:true}); });
$("#tiles").addEventListener("click", e => { const b = e.target.closest("[data-tile]"); if(!b) return;
  setTag(state.tag === b.dataset.tile ? null : b.dataset.tile);
  $("#alle").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); });
$("#random").addEventListener("click", () => {
  const cur = (location.hash.match(/^#rezept\/(.+)$/) || [])[1];
  const pool = RECIPES.length > 1 ? RECIPES.filter(r => r.id !== cur) : RECIPES;
  location.hash = "rezept/" + pool[Math.floor(Math.random() * pool.length)].id; });
$("#q").addEventListener("input", e => { state.q = e.target.value; renderGrid(); });
$("#view-recipe").addEventListener("click", e => {
  const m = location.hash.match(/^#rezept\/(.+)$/); if (!m) return;
  const r = RECIPES.find(x => x.id === decodeURIComponent(m[1])); if (!r) return;
  const t = e.target.closest("[data-s],[data-i],[data-st],[data-print],[data-fav],[data-shop],[data-cook],[data-share],[data-home]"); if (!t) return;
  if (t.dataset.share !== undefined){ shareRecipe(r, t); return; }
  if (t.dataset.print !== undefined){ print(); return; }
  if (t.dataset.cook !== undefined){ openCook(r); return; }
  if (t.dataset.fav){ toggleFav(r.id); }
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
  const key = ["s","i","st","fav","shop","home"].find(a => t.dataset[a] !== undefined);
  const sel = t.dataset[key] ? `[data-${key}="${t.dataset[key]}"]` : `[data-${key}]`;
  renderRecipe(r);
  $("#view-recipe").querySelector(sel)?.focus({preventScroll:true});
});
addEventListener("hashchange", route);
renderShopCount(); renderSeason(); renderTiles(); renderTags(); renderGrid(); route();
