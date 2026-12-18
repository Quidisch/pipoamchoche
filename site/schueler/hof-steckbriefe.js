/* Klassenhof Sonnweid: Tier-Steckbriefe für NMG (Pipo 17.12.2026, Ideenliste «alles umsetzen»).
   Pro Tier: Lebensraum | Nahrung | Grösse/Gewicht | Wie alt (ungefähr) | Besonders. Werte gerundet, für die 5. Klasse.
   Wird im Tier-Menü angezeigt (window.HofSteckbrief). */
"use strict";
(function(){
  const T = `
kuh|Bauernhof, Weide|Gras, Heu|bis 1,5 m hoch, 700 kg|bis 20 Jahre|Hat 4 Mägen und kaut das Futter mehrmals wieder.
schaf|Bauernhof, Weide, Alp|Gras, Kräuter|bis 1 m hoch, 80 kg|10 bis 12 Jahre|Seine Wolle wächst immer weiter und wird einmal im Jahr geschoren.
huhn|Bauernhof|Körner, Würmer, Grünzeug|bis 45 cm, 2,5 kg|5 bis 10 Jahre|Ein Huhn legt fast jeden Tag ein Ei.
schwein|Bauernhof|Getreide, Gemüse, fast alles|bis 1 m hoch, 250 kg|15 bis 20 Jahre|Schweine sind sehr schlau und baden gern im Schlamm, weil sie nicht schwitzen.
ente|Teich, See, Bach|Pflanzen, Insekten, Schnecken|bis 60 cm, 1,5 kg|5 bis 10 Jahre|Ihr Gefieder ist eingefettet, darum wird sie im Wasser nicht nass.
katze|Bauernhof, Haus|Mäuse, Katzenfutter|bis 50 cm lang, 5 kg|15 bis 20 Jahre|Katzen sehen in der Dämmerung sehr gut.
ziege|Bauernhof, Berge|Gras, Blätter, Zweige|bis 80 cm hoch, 60 kg|12 bis 15 Jahre|Ziegen klettern sehr gut und knabbern an allem.
pferd|Bauernhof, Weide|Gras, Heu, Hafer|bis 1,8 m hoch, 600 kg|25 bis 30 Jahre|Pferde können im Stehen schlafen.
pony|Bauernhof, Weide|Gras, Heu|bis 1,48 m hoch, 300 kg|bis 30 Jahre|Ein Pony ist ein kleines Pferd, kein Pferdekind.
esel|Bauernhof, trockene Gebiete|Gras, Heu, Disteln|bis 1,4 m hoch, 250 kg|25 bis 40 Jahre|Esel sind vorsichtig und bleiben stehen, wenn ihnen etwas gefährlich vorkommt.
hahn|Bauernhof|Körner, Würmer|bis 50 cm, 3 kg|5 bis 10 Jahre|Der Hahn kräht schon früh am Morgen und passt auf die Hühner auf.
gans|Bauernhof, Wiesen am Wasser|Gras, Körner|bis 90 cm, 6 kg|bis 20 Jahre|Gänse schnattern laut, wenn Fremde kommen, wie ein Wachhund.
truthahn|Bauernhof, Wald in Nordamerika|Körner, Insekten, Beeren|bis 1,2 m, 10 kg|bis 10 Jahre|Wenn er aufgeregt ist, färbt sich sein Hautlappen am Kopf rot.
hase|Felder, Wiesen|Gras, Kräuter, Rinde|bis 70 cm, 5 kg|bis 12 Jahre|Ein Feldhase kann bis zu 70 km/h schnell rennen.
meerschwein|Südamerika, Haus|Heu, Gemüse|bis 30 cm, 1 kg|5 bis 8 Jahre|Meerschweinchen pfeifen und quieken, um sich zu unterhalten.
alpaka|Anden in Südamerika|Gras, Heu|bis 1 m Schulterhöhe, 70 kg|15 bis 20 Jahre|Aus seiner Wolle macht man sehr warme Pullover.
lama|Anden in Südamerika|Gras, Blätter|bis 1,2 m Schulterhöhe, 150 kg|15 bis 25 Jahre|Lamas tragen Lasten und spucken, wenn sie sich ärgern.
hund|Haus, Bauernhof|Fleisch, Hundefutter|je nach Rasse 20 cm bis 1 m|10 bis 15 Jahre|Hunde riechen viel besser als Menschen.
wasserbueffel|Asien, Sumpf und Felder|Gras, Wasserpflanzen|bis 1,8 m hoch, 1000 kg|bis 25 Jahre|Wasserbüffel liegen gern stundenlang im Wasser.
hochlandrind|Schottland, Weiden|Gras, Kräuter|bis 1,3 m hoch, 700 kg|bis 20 Jahre|Sein langes Fell schützt es vor Regen und Kälte.
reh|Wald, Waldrand, Felder|Knospen, Kräuter, Blätter|bis 75 cm hoch, 25 kg|bis 12 Jahre|Nur der Rehbock hat ein Geweih, er verliert es jeden Herbst.
hirsch|Wald, Berge|Gras, Knospen, Rinde|bis 1,5 m hoch, 200 kg|bis 15 Jahre|Im Herbst röhren die Hirsche laut, das heisst Brunft.
fuchs|Wald, Felder, auch Städte|Mäuse, Beeren, Insekten|bis 90 cm lang, 8 kg|bis 10 Jahre|Der Fuchs hört eine Maus sogar unter dem Schnee.
dachs|Wald|Würmer, Insekten, Beeren|bis 90 cm lang, 15 kg|bis 15 Jahre|Der Dachs gräbt grosse Baue mit vielen Gängen.
wildschwein|Wald|Wurzeln, Eicheln, Würmer|bis 1 m hoch, 150 kg|bis 12 Jahre|Die Jungen heissen Frischlinge und haben Streifen.
eichhorn|Wald, Parks|Nüsse, Samen, Knospen|bis 25 cm, Schwanz gleich lang|bis 7 Jahre|Es versteckt im Herbst Nüsse und findet nicht alle wieder, so wachsen neue Bäume.
igel|Gärten, Hecken, Waldrand|Käfer, Würmer, Schnecken|bis 30 cm, 1,2 kg|bis 6 Jahre|Ein Igel hat etwa 7000 Stacheln und hält Winterschlaf.
uhu|Felsen, Wald|Mäuse, Ratten, Vögel|bis 75 cm, Flügel 1,7 m|bis 20 Jahre|Der Uhu ist die grösste Eule Europas und fliegt fast lautlos.
specht|Wald|Insekten unter der Rinde|bis 25 cm|bis 10 Jahre|Er hämmert bis zu 20 Mal pro Sekunde gegen den Baum.
wolf|Wald, Berge|Rehe, Hirsche, Wildschweine|bis 80 cm hoch, 45 kg|bis 13 Jahre|Wölfe leben in Familien, die man Rudel nennt.
luchs|Wald, Berge|Rehe, Gämsen, Hasen|bis 70 cm hoch, 25 kg|bis 15 Jahre|Man erkennt ihn an den Haarpinseln auf den Ohren.
braunbaer|Wald, Berge|Beeren, Wurzeln, Fische, Fleisch|bis 2,5 m aufgerichtet, 300 kg|bis 30 Jahre|Im Winter hält der Bär Winterruhe in einer Höhle.
waschbaer|Wald am Wasser, Städte|Früchte, Fische, Insekten|bis 70 cm, 9 kg|bis 6 Jahre|Er tastet das Futter mit seinen Pfoten im Wasser ab.
biber|Flüsse, Bäche|Rinde, Zweige, Wasserpflanzen|bis 1 m plus Schwanz, 30 kg|bis 15 Jahre|Biber bauen Dämme und Burgen aus Ästen und Schlamm.
marder|Wald, Dörfer|Mäuse, Vögel, Früchte|bis 50 cm plus Schwanz, 2 kg|bis 10 Jahre|Steinmarder schlafen manchmal unter Motorhauben von Autos.
steinbock|Alpen, über der Waldgrenze|Gras, Kräuter|bis 1 m hoch, 100 kg|bis 18 Jahre|Seine Hörner können über 1 Meter lang werden.
gaemse|Alpen, Felsen|Gras, Kräuter, Flechten|bis 80 cm hoch, 40 kg|bis 20 Jahre|Gämsen springen sicher über steile Felsen.
murmeltier|Alpen, Wiesen|Gras, Kräuter, Blüten|bis 55 cm, 6 kg|bis 15 Jahre|Bei Gefahr pfeift es laut. Im Winter schläft es etwa 6 Monate.
schneehase|Alpen, Norden|Gras, Zweige, Rinde|bis 60 cm, 3 kg|bis 9 Jahre|Im Winter wird sein Fell weiss, im Sommer braun.
adler|Alpen, Felsen|Murmeltiere, Hasen, Vögel|Flügel bis 2,3 m, 6 kg|bis 30 Jahre|Steinadler sehen ein Murmeltier aus über einem Kilometer Entfernung.
bartgeier|Alpen|vor allem Knochen|Flügel bis 2,9 m, 6 kg|bis 40 Jahre|Er lässt Knochen auf Felsen fallen, damit sie zerbrechen.
schneeleopard|Hochgebirge in Asien|Wildschafe, Steinböcke|bis 1,3 m plus Schwanz, 50 kg|bis 18 Jahre|Mit seinem dicken, langen Schwanz hält er Gleichgewicht und wärmt sich die Nase.
yak|Hochland von Tibet|Gras, Moos, Flechten|bis 1,8 m hoch, 500 kg|bis 20 Jahre|Sein Fell ist so dicht, dass ihm Kälte von minus 40 Grad nichts macht.
alpendohle|Alpen|Insekten, Beeren, Reste|bis 38 cm|bis 20 Jahre|Sie hat einen gelben Schnabel und fliegt sehr geschickt im Wind.
rotpanda|Bergwälder im Himalaya|Bambus, Früchte|bis 60 cm plus Schwanz, 5 kg|bis 14 Jahre|Er wickelt sich zum Schlafen in seinen buschigen Schwanz.
panda|Bambuswälder in den Bergen Chinas|fast nur Bambus, bis 14 Stunden am Tag|bis 1,8 m, 120 kg|bis 30 Jahre|Er hat einen extra «Daumen» am Handgelenk, mit dem er den Bambus festhält.
nebelparder|Regenwälder in Südostasien|Affen, Vögel, kleine Hirsche|bis 1 m plus fast so langer Schwanz, 20 kg|bis 17 Jahre|Er kann kopfüber an Ästen klettern und hat im Verhältnis die längsten Eckzähne aller Katzen.
loewe|Savanne in Afrika|Zebras, Gnus, Antilopen|bis 1,2 m hoch, 190 kg|bis 15 Jahre|Löwen leben in Rudeln. Meist jagen die Weibchen.
gepard|Savanne in Afrika|Gazellen, Antilopen|bis 80 cm hoch, 60 kg|bis 12 Jahre|Der Gepard ist das schnellste Landtier, bis etwa 100 km/h.
leopard|Afrika und Asien|Antilopen, Affen|bis 70 cm hoch, 70 kg|bis 15 Jahre|Er schleppt seine Beute auf einen Baum, damit sie niemand stiehlt.
zebra|Savanne in Afrika|Gras|bis 1,4 m hoch, 350 kg|bis 25 Jahre|Jedes Zebra hat ein eigenes Streifenmuster.
giraffe|Savanne in Afrika|Blätter von Akazien|bis 5,5 m hoch, 1200 kg|bis 25 Jahre|Ihre Zunge ist etwa 45 cm lang und dunkelblau.
elefant|Afrika und Asien|Gras, Blätter, Früchte|bis 4 m hoch, 6000 kg|bis 70 Jahre|Elefanten essen pro Tag bis zu 150 kg Pflanzen.
nashorn|Afrika und Asien|Gras, Blätter|bis 1,8 m hoch, 2300 kg|bis 45 Jahre|Sein Horn besteht aus dem gleichen Stoff wie unsere Fingernägel.
nilpferd|Flüsse und Seen in Afrika|Gras (in der Nacht)|bis 1,6 m hoch, 3000 kg|bis 45 Jahre|Es verbringt den Tag im Wasser, damit seine Haut nicht austrocknet.
strauss|Savanne in Afrika|Pflanzen, Samen, Insekten|bis 2,7 m hoch, 130 kg|bis 40 Jahre|Der grösste Vogel kann nicht fliegen, aber 70 km/h rennen.
antilope|Savanne in Afrika|Gras, Blätter|je nach Art 30 cm bis 1,8 m hoch|bis 15 Jahre|Antilopen springen hoch und weit, um vor Raubtieren zu fliehen.
gnu|Savanne in Afrika|Gras|bis 1,4 m hoch, 250 kg|bis 20 Jahre|Jedes Jahr wandern über eine Million Gnus auf der Suche nach Gras.
hyaene|Savanne in Afrika|Fleisch, Aas, Knochen|bis 90 cm hoch, 70 kg|bis 20 Jahre|Hyänen haben sehr starke Kiefer und machen Laute, die wie Lachen klingen.
erdmann|Wüsten im Süden Afrikas|Insekten, Skorpione, Eidechsen|bis 30 cm, 1 kg|bis 12 Jahre|Ein Erdmännchen steht Wache, während die anderen fressen.
warzenschwein|Savanne in Afrika|Gras, Wurzeln|bis 85 cm hoch, 100 kg|bis 15 Jahre|Beim Fressen kniet es auf den Vorderbeinen.
flamingo|Salzseen, Lagunen|kleine Krebse, Algen|bis 1,5 m hoch|bis 40 Jahre|Flamingos sind rosa, weil sie rosa Krebse und Algen fressen.
katta|Madagaskar|Früchte, Blätter, Blüten|bis 45 cm plus Schwanz, 3 kg|bis 20 Jahre|Kattas sonnen sich am Morgen mit ausgebreiteten Armen.
vari|Regenwald auf Madagaskar|Früchte, Nektar|bis 55 cm plus Schwanz, 4 kg|bis 20 Jahre|Varis rufen sehr laut, man hört sie weit durch den Wald.
rotvari|Regenwald auf Madagaskar|Früchte, Nektar|bis 55 cm plus Schwanz, 4 kg|bis 20 Jahre|Er lebt nur in einem kleinen Gebiet und ist stark bedroht.
mausmaki|Wald auf Madagaskar|Insekten, Früchte, Nektar|bis 12 cm plus Schwanz, 60 g|bis 10 Jahre|Einer der kleinsten Affen der Welt, er passt in eine Hand.
kronensifaka|Trockenwald auf Madagaskar|Blätter, Blüten, Früchte|bis 50 cm plus Schwanz, 4 kg|bis 25 Jahre|Am Boden hüpft er seitwärts wie beim Tanzen.
schimpanse|Regenwald in Afrika|Früchte, Blätter, Insekten|bis 1,2 m aufgerichtet, 60 kg|bis 50 Jahre|Schimpansen benutzen Stöcke als Werkzeug, um Termiten zu angeln.
gorilla|Regenwald in Afrika|Blätter, Stängel, Früchte|bis 1,8 m aufgerichtet, 200 kg|bis 40 Jahre|Der grösste Affe ist friedlich und frisst fast nur Pflanzen.
orang|Regenwald auf Borneo und Sumatra|Früchte, Blätter|bis 1,5 m, 90 kg|bis 45 Jahre|Orang-Utan heisst «Waldmensch». Er baut jeden Abend ein neues Schlafnest.
kapuziner|Wälder in Mittel- und Südamerika|Früchte, Insekten, Nüsse|bis 45 cm plus Schwanz, 4 kg|bis 40 Jahre|Kapuzineraffen knacken Nüsse mit Steinen.
tiger|Wälder in Asien|Hirsche, Wildschweine|bis 3 m lang mit Schwanz, 250 kg|bis 20 Jahre|Tiger sind die grössten Katzen und schwimmen gern.
jaguar|Regenwald in Südamerika|Wasserschweine, Fische, Kaimane|bis 75 cm hoch, 100 kg|bis 15 Jahre|Er hat den stärksten Biss aller Katzen in Amerika.
tapir|Wälder in Südamerika und Asien|Blätter, Früchte|bis 1 m hoch, 300 kg|bis 30 Jahre|Mit seinem kurzen Rüssel greift er nach Blättern.
faultier|Regenwald in Südamerika|Blätter|bis 70 cm, 6 kg|bis 30 Jahre|Es hängt fast den ganzen Tag kopfüber im Baum und bewegt sich sehr langsam.
papagei|Regenwald, warme Länder|Früchte, Samen, Nüsse|je nach Art 10 cm bis 1 m|bis 60 Jahre|Viele Papageien können Wörter nachsprechen.
tukan|Regenwald in Südamerika|Früchte, Insekten|bis 60 cm|bis 20 Jahre|Sein riesiger Schnabel ist innen hohl und darum leicht.
chamaeleon|Madagaskar, Afrika|Insekten|je nach Art 3 bis 60 cm|bis 8 Jahre|Es ändert seine Farbe und fängt Insekten mit der langen Zunge.
panther|Afrika und Asien|Antilopen, Affen|bis 70 cm hoch, 70 kg|bis 15 Jahre|Ein schwarzer Panther ist ein dunkler Leopard, die Flecken sieht man nur im Licht.
eisbaer|Arktis|Robben|bis 2,5 m lang, 600 kg|bis 25 Jahre|Seine Haut ist schwarz, das Fell durchsichtig, es sieht nur weiss aus.
pinguin|Südhalbkugel, Meer und Küste|Fische, Krill|je nach Art 30 cm bis 1,2 m|bis 20 Jahre|Pinguine können nicht fliegen, aber sehr schnell schwimmen.
kaiserpinguin|Antarktis|Fische, Tintenfische, Krill|bis 1,2 m, 40 kg|bis 20 Jahre|Der Vater wärmt das Ei zwei Monate lang auf seinen Füssen.
robbe|Meer und Küste|Fische|je nach Art 1 bis 3 m|bis 30 Jahre|Robben können lange tauchen und schlafen manchmal im Wasser.
seeloewe|Pazifik, Küste|Fische, Tintenfische|bis 2,4 m, 300 kg|bis 25 Jahre|Seelöwen haben kleine Ohren und können an Land auf allen Vieren gehen.
walross|Arktis|Muscheln|bis 3,5 m, 1200 kg|bis 40 Jahre|Mit seinen langen Stosszähnen zieht es sich aufs Eis.
polarfuchs|Arktis|Lemminge, Vögel, Aas|bis 60 cm plus Schwanz, 5 kg|bis 6 Jahre|Im Winter ist sein Fell weiss, im Sommer braun-grau.
schneeeule|Arktis, Tundra|Lemminge, Hasen|bis 65 cm, Flügel 1,5 m|bis 10 Jahre|Sie jagt auch am Tag, weil es im Sommer in der Arktis nie dunkel wird.
rentier|Norden, Tundra|Flechten, Gras|bis 1,2 m hoch, 150 kg|bis 15 Jahre|Bei Rentieren haben Männchen und Weibchen ein Geweih.
delfin|Meer|Fische, Tintenfische|bis 4 m, 300 kg|bis 40 Jahre|Delfine sind Säugetiere und verständigen sich mit Pfiffen.
clownfisch|Korallenriff|Algen, Plankton|bis 11 cm|bis 10 Jahre|Er wohnt in einer Seeanemone, deren Nesseln ihm nichts tun.
goldfisch|Teich, Aquarium|Fischfutter, Pflanzen|bis 30 cm|bis 20 Jahre|Goldfische stammen von Karpfen aus China ab.
koi|Teich|Pflanzen, Insekten, Futter|bis 90 cm|über 50 Jahre|Kois sind bunte Karpfen und werden sehr alt.
kugelfisch|warme Meere|Muscheln, Krebse, Algen|bis 50 cm|bis 10 Jahre|Bei Gefahr pumpt er sich mit Wasser zu einer Kugel auf.
seepferd|Seegraswiesen im Meer|winzige Krebse|bis 30 cm|bis 5 Jahre|Beim Seepferdchen bekommt der Vater die Babys.
rochen|Meer|Muscheln, Krebse, Fische|je nach Art bis 7 m breit|bis 25 Jahre|Rochen sind flache Fische und mit den Haien verwandt.
hai|Meer|Fische, Robben, Plankton|je nach Art 20 cm bis 12 m|bis 30 Jahre und mehr|Haie verlieren immer wieder Zähne, neue wachsen nach.
meeresschildkroete|warme Meere|Seegras, Quallen|bis 1,5 m, 200 kg|bis 80 Jahre|Sie legt ihre Eier am Strand, wo sie selbst geschlüpft ist.
otter|Flüsse, Seen, Küste|Fische, Krebse, Frösche|bis 90 cm plus Schwanz, 10 kg|bis 15 Jahre|Otter haben ein sehr dichtes Fell und spielen gern.
schildkroete|Wiesen, trockene Gebiete|Gras, Kräuter, Blüten|je nach Art 10 cm bis 1,3 m|bis 100 Jahre und mehr|Ihr Panzer wächst mit und gehört zum Skelett.
krokodil|Flüsse, Sümpfe in warmen Ländern|Fische, Vögel, Säugetiere|bis 6 m, 1000 kg|bis 70 Jahre|Krokodile gibt es schon seit der Zeit der Dinosaurier.
leguan|Mittel- und Südamerika|Blätter, Blüten, Früchte|bis 2 m mit Schwanz|bis 20 Jahre|Der Grüne Leguan kann gut schwimmen und von Bäumen ins Wasser springen.
gecko|warme Länder|Insekten|je nach Art 2 bis 35 cm|bis 20 Jahre|Mit feinen Härchen an den Füssen läuft er sogar an der Decke.
python|Asien, Afrika, Australien|Mäuse, Vögel, grössere Tiere|je nach Art 1 bis 7 m|bis 30 Jahre|Pythons sind nicht giftig, sie umschlingen ihre Beute.
axolotl|Seen in Mexiko|Würmer, kleine Krebse|bis 25 cm|bis 15 Jahre|Ein Axolotl kann verlorene Beine nachwachsen lassen.
pfau|Indien, Parks|Körner, Insekten, Pflanzen|bis 1 m, mit Schleppe 2,2 m|bis 20 Jahre|Das Männchen schlägt ein Rad mit vielen «Augen» auf den Federn.
fasan|Felder, Waldrand|Körner, Samen, Insekten|bis 90 cm mit Schwanz|bis 8 Jahre|Der Hahn ist bunt, die Henne braun, so ist sie beim Brüten gut versteckt.
kakadu|Australien|Samen, Nüsse, Wurzeln|bis 50 cm|bis 60 Jahre|Kakadus stellen ihre Federhaube auf, wenn sie aufgeregt sind.
ara|Regenwald in Südamerika|Nüsse, Früchte, Samen|bis 90 cm|bis 60 Jahre|Aras knacken mit dem kräftigen Schnabel harte Nüsse.
wellensittich|Australien|Grassamen|bis 18 cm|bis 10 Jahre|In Australien fliegen sie in riesigen Schwärmen.
kolibri|Amerika|Nektar, kleine Insekten|je nach Art 5 bis 20 cm|bis 6 Jahre|Kolibris können sogar rückwärts fliegen.
eisvogel|Bäche, Flüsse|kleine Fische|bis 16 cm|bis 5 Jahre|Er stürzt sich kopfüber ins Wasser, um Fische zu fangen.
rabe|Wald, Berge, Felder|fast alles, auch Aas|bis 65 cm, Flügel 1,2 m|bis 20 Jahre|Kolkraben sind sehr schlau und lösen sogar Rätsel.
storch|Wiesen, Sümpfe|Frösche, Mäuse, Insekten|bis 1 m, Flügel 2 m|bis 30 Jahre|Im Herbst fliegt der Storch nach Afrika und kommt im Frühling zurück.
kranich|Sümpfe, Felder|Pflanzen, Insekten, Mäuse|bis 1,2 m, Flügel 2,2 m|bis 25 Jahre|Kraniche tanzen, um sich zu begrüssen.
graureiher|Seen, Bäche, Wiesen|Fische, Frösche, Mäuse|bis 1 m, Flügel 1,8 m|bis 25 Jahre|Er steht lange still im Wasser und wartet auf einen Fisch.
pelikan|Seen, Küsten|Fische|bis 1,8 m, Flügel bis 3 m|bis 25 Jahre|In seinem Kehlsack hat viel Wasser mit Fischen Platz.
fledermaus|Höhlen, Dachböden, Wald|Insekten, je nach Art Früchte|je nach Art 3 bis 40 cm|bis 30 Jahre|Fledermäuse finden sich im Dunkeln mit Ultraschall zurecht.
fennek|Wüste Sahara|Insekten, Mäuse, Früchte|bis 40 cm plus Schwanz, 1,5 kg|bis 14 Jahre|Seine riesigen Ohren geben Wärme ab und hören Beute im Sand.
springmaus|Wüsten|Samen, Pflanzen, Insekten|bis 15 cm plus Schwanz|bis 6 Jahre|Sie springt auf den Hinterbeinen wie ein kleines Känguru.
stachelschwein|Afrika, Italien|Wurzeln, Rinde, Früchte|bis 80 cm, 25 kg|bis 20 Jahre|Seine Stacheln sind bis 40 cm lang, schiessen kann es sie aber nicht.
guerteltier|Süd- und Nordamerika|Insekten, Würmer|je nach Art 15 cm bis 1,5 m|bis 15 Jahre|Ein Gürteltier hat einen Panzer aus Knochenplatten.
plumplori|Wälder in Asien|Insekten, Baumsaft, Früchte|bis 35 cm, 2 kg|bis 20 Jahre|Er bewegt sich sehr langsam und ist in der Nacht wach.
koboldmaki|Inseln in Südostasien|Insekten|bis 15 cm plus Schwanz|bis 12 Jahre|Jedes seiner Augen ist so gross wie sein Gehirn.
erdferkel|Afrika|Ameisen, Termiten|bis 1,6 m, 70 kg|bis 23 Jahre|Mit der klebrigen Zunge frisst es in einer Nacht Tausende Termiten.
kiwi|Neuseeland|Würmer, Insekten|bis 45 cm|bis 30 Jahre|Der Kiwi kann nicht fliegen und hat die Nasenlöcher vorne am Schnabel.
schuppentier|Afrika und Asien|Ameisen, Termiten|bis 1 m, 30 kg|bis 20 Jahre|Bei Gefahr rollt es sich zu einer Kugel aus Schuppen.
kaninchen|Wiesen, Bauernhof|Gras, Heu, Gemüse|bis 50 cm, 2 kg|8 bis 12 Jahre|Kaninchen graben Höhlen und leben in Gruppen.
zwergziege|Bauernhof|Gras, Heu, Zweige|bis 50 cm hoch, 25 kg|bis 15 Jahre|Zwergziegen sind klein, verspielt und klettern gern.
wollschwein|Bauernhof, Weide|Gras, Wurzeln, Eicheln|bis 90 cm hoch, 200 kg|bis 15 Jahre|Es hat ein lockiges Fell wie ein Schaf.
maultier|Bauernhof, Berge|Gras, Heu|bis 1,7 m hoch, 500 kg|bis 40 Jahre|Ein Maultier hat eine Pferdemutter und einen Eselvater.
perlhuhn|Afrika, Bauernhof|Körner, Insekten|bis 60 cm|bis 12 Jahre|Seine Federn haben viele weisse Punkte wie Perlen.
wachtel|Felder, Wiesen|Samen, Insekten|bis 18 cm|bis 5 Jahre|Die Wachtel ist der kleinste Hühnervogel Europas.
elch|Wälder im Norden|Blätter, Wasserpflanzen|bis 2,3 m hoch, 600 kg|bis 20 Jahre|Der Elch ist der grösste Hirsch der Welt.
wisent|Wälder in Osteuropa|Gras, Blätter, Rinde|bis 1,9 m hoch, 900 kg|bis 25 Jahre|Fast wäre er ausgestorben, heute leben wieder einige tausend.
siebenschlaefer|Laubwald|Nüsse, Früchte, Knospen|bis 18 cm plus Schwanz|bis 9 Jahre|Er schläft im Winter etwa 7 Monate lang, daher der Name.
hermelin|Wiesen, Waldrand, Berge|Mäuse|bis 30 cm plus Schwanz|bis 7 Jahre|Im Winter ist es weiss, nur die Schwanzspitze bleibt schwarz.
auerhahn|Bergwald|Knospen, Nadeln, Beeren|bis 1 m, 5 kg|bis 12 Jahre|Im Frühling balzt der Hahn mit gefächertem Schwanz.
feuersalamander|feuchter Wald, Bäche|Würmer, Schnecken, Insekten|bis 20 cm|bis 20 Jahre|Seine gelben Flecken warnen: Seine Haut ist leicht giftig.
ringelnatter|Teiche, Bäche, Wiesen|Frösche, Fische|bis 1,2 m|bis 20 Jahre|Man erkennt sie an den gelben Flecken hinter dem Kopf. Sie ist harmlos.
schneeziege|Gebirge in Nordamerika|Gras, Moos, Flechten|bis 1 m hoch, 100 kg|bis 15 Jahre|Ihre Hufe haben weiche Polster, die auf Felsen nicht rutschen.
takin|Gebirge in Asien|Blätter, Gras, Bambus|bis 1,3 m hoch, 350 kg|bis 16 Jahre|Seine Nase ist sehr gross und wärmt die kalte Luft an.
schneehuhn|Alpen, Norden|Knospen, Beeren, Blätter|bis 35 cm|bis 8 Jahre|Im Winter ist es weiss und hat befiederte Füsse wie Schneeschuhe.
pika|Gebirge in Asien und Amerika|Gras, Kräuter|bis 20 cm|bis 7 Jahre|Er sammelt im Sommer Heu als Vorrat für den Winter.
mufflon|Berge, Wälder|Gras, Kräuter|bis 90 cm hoch, 50 kg|bis 15 Jahre|Der Widder hat grosse, schneckenförmige Hörner.
gibbon|Regenwald in Asien|Früchte, Blätter|bis 65 cm, 8 kg|bis 30 Jahre|Gibbons schwingen sich mit langen Armen schnell von Ast zu Ast.
mandrill|Regenwald in Afrika|Früchte, Samen, Insekten|bis 80 cm, 30 kg|bis 30 Jahre|Das Männchen hat ein buntes Gesicht in Rot und Blau.
totenkopfaeffchen|Regenwald in Südamerika|Insekten, Früchte|bis 35 cm plus Schwanz, 1 kg|bis 20 Jahre|Sie leben in grossen Gruppen mit bis zu 100 Tieren.
bonobo|Regenwald in Afrika|Früchte, Blätter|bis 1,2 m, 40 kg|bis 40 Jahre|Bonobos lösen Streit oft friedlich und mögen enge Nähe.
okapi|Regenwald in Afrika|Blätter, Früchte|bis 1,7 m hoch, 250 kg|bis 30 Jahre|Es sieht aus wie ein Zebra, ist aber mit der Giraffe verwandt.
nasenbaer|Wälder in Amerika|Insekten, Früchte, Eier|bis 65 cm plus Schwanz, 6 kg|bis 15 Jahre|Mit seiner langen Nase stöbert er im Laub nach Futter.
dromedar|Wüsten in Afrika und Arabien|trockene Pflanzen|bis 2 m hoch, 600 kg|bis 40 Jahre|Im Höcker speichert es Fett, nicht Wasser.
kudu|Savanne in Afrika|Blätter, Gras|bis 1,5 m hoch, 300 kg|bis 20 Jahre|Das Männchen hat lange, gedrehte Hörner.
bueffel|Savanne in Afrika|Gras|bis 1,7 m hoch, 900 kg|bis 25 Jahre|Kaffernbüffel leben in grossen Herden und helfen einander.
wildhund|Savanne in Afrika|Antilopen|bis 75 cm hoch, 30 kg|bis 11 Jahre|Jeder Afrikanische Wildhund hat ein eigenes Fleckenmuster.
serval|Savanne in Afrika|Mäuse, Vögel, Frösche|bis 60 cm hoch, 15 kg|bis 20 Jahre|Er springt bis 3 m hoch, um Vögel aus der Luft zu fangen.
karakal|Afrika und Asien|Vögel, Hasen|bis 50 cm hoch, 18 kg|bis 16 Jahre|Seine Ohren haben lange schwarze Haarpinsel.
narwal|Arktisches Meer|Fische, Tintenfische|bis 5 m plus Zahn|bis 50 Jahre|Sein langer Stosszahn ist ein Zahn und bis 3 m lang.
beluga|Arktisches Meer|Fische, Krebse|bis 5 m, 1500 kg|bis 50 Jahre|Der weisse Wal pfeift und zwitschert und heisst darum «Kanarienvogel des Meeres».
moschusochse|Arktis, Tundra|Gras, Moos, Flechten|bis 1,5 m hoch, 400 kg|bis 20 Jahre|Bei Gefahr stellen sich die Tiere im Kreis um die Jungen.
papageitaucher|Nordatlantik, Klippen|kleine Fische|bis 30 cm|bis 30 Jahre|Er trägt viele Fische auf einmal quer im bunten Schnabel.
doktorfisch|Korallenriff|Algen|je nach Art bis 40 cm|bis 30 Jahre|Am Schwanz hat er eine scharfe Klinge wie ein Skalpell.
kofferfisch|Korallenriff|Algen, kleine Tiere|bis 45 cm|bis 10 Jahre|Sein Körper ist eckig wie eine Kiste mit festem Panzer.
tintenfisch|Meer|Krebse, Fische|je nach Art 2 cm bis 10 m|1 bis 3 Jahre|Bei Gefahr spritzt er Tinte und verschwindet in der dunklen Wolke.
muraene|Felsen und Riffe im Meer|Fische, Tintenfische|bis 1,5 m|bis 30 Jahre|Sie öffnet und schliesst das Maul, so atmet sie.
mondfisch|offenes Meer|Quallen|bis 3 m, 1000 kg|bis 10 Jahre und mehr|Der schwerste Knochenfisch der Welt sieht aus wie ein halber Fisch.
hammerhai|warme Meere|Fische, Rochen|bis 6 m|bis 30 Jahre|Seine Augen sitzen an den Enden des hammerförmigen Kopfes.
bartagame|Wüsten in Australien|Insekten, Pflanzen|bis 60 cm mit Schwanz|bis 12 Jahre|Bei Gefahr stellt sie einen stacheligen «Bart» auf.
kornnatter|Nordamerika|Mäuse|bis 1,5 m|bis 20 Jahre|Sie ist nicht giftig und hat ein Muster wie Maiskörner.
pfeilgiftfrosch|Regenwald in Südamerika|Ameisen, Milben|bis 5 cm|bis 10 Jahre|Seine bunte Farbe warnt: Seine Haut ist sehr giftig.
waran|Afrika, Asien, Australien|Fleisch, Eier, Insekten|je nach Art 20 cm bis 3 m|bis 30 Jahre|Der Komodowaran ist die grösste Echse der Welt.
koala|Eukalyptuswälder in Australien|nur Eukalyptusblätter|bis 85 cm, 14 kg|bis 18 Jahre|Ein Koala schläft bis zu 20 Stunden am Tag.
axolotl_gold|Seen in Mexiko, gezüchtet|Würmer, kleine Krebse|bis 25 cm|bis 15 Jahre|Goldene Axolotl gibt es fast nur bei Züchtern.
axolotl_wild|Seen bei Mexiko-Stadt|Würmer, Larven, kleine Fische|bis 25 cm|bis 15 Jahre|So sehen Axolotl in der Natur aus: dunkel mit Flecken.
axolotl_weiss|Seen in Mexiko, gezüchtet|Würmer, kleine Krebse|bis 25 cm|bis 15 Jahre|Seine rosa Kiemen sehen aus wie kleine Federn.
landschildkroete|trockene Wiesen in Südeuropa|Löwenzahn, Klee, Kräuter|bis 30 cm|bis 100 Jahre|Im Winter hält sie eine lange Winterstarre.
sumpfschildkroete|Teiche und Sümpfe, auch in Europa|Würmer, Schnecken, kleine Fische|bis 20 cm|bis 60 Jahre|Sie sonnt sich gern auf einem Stamm im Wasser.
riesenschildkroete|Galápagos und Seychellen|Gras, Blätter, Kakteen|bis 1,3 m, 250 kg|über 150 Jahre|Sie kann bis zu einem Jahr ohne Essen und Trinken auskommen.
schnappschildkroete|Flüsse in Nordamerika|Fische, Frösche, Pflanzen|bis 50 cm|bis 50 Jahre|Sie hat sehr starke Kiefer und schnappt blitzschnell zu.`;
  const B = {};
  for (const z of T.trim().split("\n")){ const [id, wo, isst, gross, alt, extra] = z.split("|"); B[id] = { wo, isst, gross, alt, extra }; }
  window.HofSteckbrief = B;
})();
