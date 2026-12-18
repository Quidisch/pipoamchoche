#!/usr/bin/env python3
"""Textverständnis-Ferienübungen 5. Klasse (Pipo 18.12.2026): je 20 längere Lesetexte mit Fragen für die 5. und 6. Klasse.
6. Klasse: Texte in tools/textverstaendnis-ferien-6-texte.py, ids pub-lesen-ferien6-1..20.
Fach «Ferientraining Deutsch» (rot), Text 1–7 ★, 8–14 ★★, 15–20 ★★★, lohn: 2 = doppelte Shop-Sterne.
Schreibt die Prüfungen pub-lesen-ferien-1..20 in site/schulzimmer/pruefungen-oeffentlich.js
(alte Einträge mit dieser id werden ersetzt). Aufruf: python3 tools/textverstaendnis-ferien.py"""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
ZIEL = ROOT / "site/schulzimmer/pruefungen-oeffentlich.js"
FACH = "Ferientraining Deutsch"

def A(auftrag, fragen, tipp=None, fest=False):
    t = {"typ": "auswahl", "auftrag": auftrag, "fragen": fragen.strip()}
    if tipp: t["tipp"] = tipp
    if fest: t["fest"] = True
    return t
def RF(aussagen, auftrag="Lies den Text genau. Richtig oder falsch?", tipp="Suche die Stelle im Text, bevor du antwortest."):
    return {"typ": "richtigfalsch", "auftrag": auftrag, "tipp": tipp, "aussagen": aussagen.strip()}
def L(text, extra, auftrag="Fülle die Lücken. So entsteht eine Zusammenfassung des Textes.", tipp="Nicht alle Wörter passen. Lies den Satz nochmals mit deinem Wort."):
    return {"typ": "lueckentext", "auftrag": auftrag, "tipp": tipp, "text": text.strip(), "bausteine": True, "extra": extra}
def E(fragen, auftrag="Schreibe die Antwort. Du findest sie im Text.", tipp="Schreibe nur das Wort oder die Zahl."):
    return {"typ": "eingabe", "auftrag": auftrag, "tipp": tipp, "fragen": fragen.strip(), "klein": True}
def R(teile, auftrag="Was geschieht zuerst? Bring die Ereignisse in die richtige Reihenfolge.", tipp="Lies den Text nochmals von oben nach unten und achte auf Zeitwörter wie «zuerst», «dann», «später»."):
    return {"typ": "reihenfolge", "auftrag": auftrag, "tipp": tipp, "teile": teile.strip(), "nebeneinander": False}
def P(paare, auftrag="Ordne zu, was zusammengehört."):
    return {"typ": "paare", "auftrag": auftrag, "paare": paare.strip()}

TEXTE, TEXTE6 = [], []
CUR = TEXTE
def text(titel, lesetext, *tasks):
    CUR.append((titel, "**" + titel + "**\n" + re.sub(r"\n[ \t]+", "\n", lesetext.strip()), list(tasks)))

# ───────────── ★ ─────────────
text("Gut eingepackt: Der Winterschlaf der Murmeltiere", """
Wenn im Herbst der erste Schnee auf die Alpweiden fällt, sind die Murmeltiere schon verschwunden. Sie leben hoch oben in den Bergen, meist über der Waldgrenze. Dort ist der Winter lang und kalt, und unter dem Schnee finden sie kein Futter. Darum machen Murmeltiere etwas Schlaues: Sie verschlafen den ganzen Winter.

Den ganzen Sommer über fressen die Murmeltiere Gräser, Kräuter und Blüten. Sie fressen so viel, dass sie eine dicke Fettschicht bekommen. Von diesem Fett leben sie während des Winterschlafs. Im Herbst polstern sie ihren Bau mit trockenem Gras aus. Dann verschliessen sie den Eingang mit Erde, Steinen und Kot. So bleibt die Kälte draussen.

Im Bau liegt die ganze Familie eng aneinandergekuschelt. Das hält warm. Während des Winterschlafs sinkt die Körpertemperatur der Murmeltiere stark: Im Sommer ist sie etwa so hoch wie bei uns Menschen, im Winter nur noch wenige Grad über null. Auch das Herz schlägt dann ganz langsam, nur noch wenige Male pro Minute. Die Tiere atmen kaum noch. So brauchen sie nur sehr wenig Energie.

Ganz durchschlafen können die Murmeltiere aber nicht. Alle paar Wochen wachen sie kurz auf. Dabei wärmen sie sich auf, bewegen sich ein wenig und schlafen dann wieder ein. Das Aufwachen kostet viel Kraft. Darum ist es gefährlich, wenn Murmeltiere im Winter gestört werden.

Der Winterschlaf dauert ungefähr sechs Monate, von Oktober bis April. Wenn die Murmeltiere im Frühling aus dem Bau kriechen, sind sie viel dünner als im Herbst. Sie haben bis zu einem Drittel ihres Gewichts verloren. Jetzt haben sie grossen Hunger! Im Frühsommer kommen dann die Jungen zur Welt.

Wer im Sommer wandert, hört die Murmeltiere oft, bevor er sie sieht: Mit einem lauten Pfiff warnen sie einander vor Gefahren, zum Beispiel vor einem Adler oder einem Fuchs. Dann verschwinden alle blitzschnell in ihren Löchern.
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Wo leben Murmeltiere meistens?
* hoch in den Bergen, über der Waldgrenze
- im Wald an einem Fluss
- in Gärten im Dorf

Wovon leben die Murmeltiere im Winterschlaf?
* von ihrer Fettschicht
- von Vorräten im Bau
- von Wurzeln unter dem Schnee

Warum kuscheln sich die Murmeltiere im Bau eng aneinander?
* Damit sie warm bleiben.
- Weil der Bau so klein ist.
- Damit sie nicht aufwachen.

Warum ist es gefährlich, Murmeltiere im Winter zu stören?
* Das Aufwachen kostet viel Kraft.
- Sie werden dann sehr wütend.
- Sie finden ihren Bau nicht mehr.

Wie warnen sich Murmeltiere vor Gefahren?
* mit einem lauten Pfiff
- mit Klopfen auf den Boden
- mit einem tiefen Brummen
"""),
RF("""
R: Murmeltiere fressen im Sommer Gräser, Kräuter und Blüten.
F: Murmeltiere sammeln im Herbst Nüsse als Vorrat.
R: Den Eingang des Baus verschliessen sie mit Erde, Steinen und Kot.
F: Im Winterschlaf schlägt das Herz schneller als im Sommer.
R: Murmeltiere wachen im Winter ab und zu kurz auf.
F: Der Winterschlaf dauert etwa zwei Monate.
R: Im Frühling sind die Murmeltiere viel dünner als im Herbst.
"""),
L("""Murmeltiere verschlafen den [Winter]. Im Sommer fressen sie sich eine dicke [Fettschicht] an. Im Herbst polstern sie ihren [Bau] mit trockenem Gras aus. Im Winterschlaf sinkt die [Körpertemperatur] stark, und das [Herz] schlägt ganz langsam. Der Winterschlaf dauert ungefähr [sechs] Monate. Mit einem [Pfiff] warnen sich die Tiere vor Gefahren.""", "Sommer, Nest, zwei, Ruf"),
E("""
Der Winterschlaf dauert von … = Oktober
… bis … = April
Welcher Vogel ist für Murmeltiere gefährlich? = Adler | ein Adler | der Adler
Welches andere Tier wird im Text als Gefahr genannt? = Fuchs | ein Fuchs | der Fuchs
"""),
)

text("Hilfe aus der Luft: Die Rega", """
Es ist ein sonniger Wintertag im Skigebiet. Lena fährt mit ihrer Familie die Piste hinunter. Plötzlich stürzt ein Mann vor ihr und bleibt im Schnee liegen. Er hat starke Schmerzen am Bein und kann nicht mehr aufstehen. Lenas Vater nimmt sein Handy und wählt die Nummer 1414. Das ist die Notrufnummer der Rega.

Die Rega ist die Schweizerische Rettungsflugwacht. Sie hilft Menschen in Not mit Helikoptern und Flugzeugen. In der Einsatzzentrale beim Flughafen Zürich nimmt eine Frau den Anruf entgegen. Sie fragt genau nach: Wo ist der Unfall passiert? Was ist geschehen? Ist der Verletzte wach? Dann alarmiert sie die Crew, die am nächsten beim Unfallort ist.

Nur wenige Minuten später hört Lena ein lautes Knattern. Ein rot-weisser Helikopter landet neben der Piste. An Bord sind drei Personen: ein Pilot, eine Notärztin und ein Rettungssanitäter. Die Notärztin untersucht den Mann, gibt ihm ein Mittel gegen die Schmerzen und schient sein Bein. Danach heben sie ihn vorsichtig in den Helikopter. Schon fliegt er ins Spital.

Die Rega hat Helikopter-Basen in der ganzen Schweiz. Von dort aus kann sie fast jeden Ort im Land in kurzer Zeit erreichen. Die Helikopter fliegen nicht nur bei Skiunfällen. Sie holen auch verletzte Bergsteigerinnen aus steilen Felswänden, bringen kranke Babys in ein besonderes Spital oder suchen in der Nacht mit einer Wärmebildkamera nach vermissten Menschen. Mit Ambulanzjets holt die Rega sogar Menschen aus dem Ausland zurück, die in den Ferien krank geworden sind.

Gegründet wurde die Rega im Jahr 1952. Bezahlt wird sie zu einem grossen Teil von Gönnerinnen und Gönnern. Das sind Menschen, die jedes Jahr einen Betrag spenden. Millionen von Menschen in der Schweiz machen mit.

Am Abend erzählt Lena ihrer Freundin von dem Erlebnis. «Ich habe gelernt, dass man ruhig bleiben und genau sagen muss, wo man ist», sagt sie. «Und ich weiss jetzt die Nummer: 1414.»
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Welche Nummer wählt Lenas Vater?
* 1414
- 117
- 118
- 144

Wo ist die Einsatzzentrale der Rega?
* beim Flughafen Zürich
- im Skigebiet
- in Bern

Wer ist im Helikopter an Bord?
* ein Pilot
* eine Notärztin
* ein Rettungssanitäter
- ein Polizist

Was macht die Notärztin?
* Sie gibt ein Mittel gegen die Schmerzen und schient das Bein.
- Sie fährt mit dem Mann ins Tal.
- Sie ruft die Polizei.

Wer bezahlt die Rega zu einem grossen Teil?
* Gönnerinnen und Gönner
- die Skigebiete
- die Spitäler
"""),
RF("""
R: Die Rega ist die Schweizerische Rettungsflugwacht.
F: Der Helikopter der Rega ist blau.
R: Die Frau in der Einsatzzentrale fragt, wo der Unfall passiert ist.
F: Die Rega fliegt nur bei Skiunfällen.
R: Die Rega holt auch Menschen aus dem Ausland zurück.
F: Die Rega wurde im Jahr 2002 gegründet.
R: Lena hat gelernt, dass man ruhig bleiben soll.
"""),
R("""
Ein Mann stürzt auf der Piste.
Lenas Vater ruft die Nummer 1414 an.
Die Einsatzzentrale alarmiert eine Crew.
Der Helikopter landet neben der Piste.
Die Notärztin schient das Bein.
Der Mann wird ins Spital geflogen.
Lena erzählt ihrer Freundin von dem Erlebnis.
"""),
E("""
In welchem Jahr wurde die Rega gegründet? = 1952
Wie viele Personen sind im Helikopter an Bord? = 3 | drei
Womit sucht die Rega in der Nacht nach vermissten Menschen? Mit einer … = Wärmebildkamera
"""),
)

text("Wer hat den Schlitten versteckt?", """
Es hatte die ganze Nacht geschneit. Als Nino am Samstagmorgen aus dem Fenster schaute, war das ganze Dorf weiss. «Schlittelwetter!», rief er und rannte in den Keller. Doch dort, wo sein roter Holzschlitten immer stand, war nur eine leere Ecke.

Nino lief zu seiner Schwester Aylin. «Hast du meinen Schlitten genommen?» Aylin schüttelte den Kopf. «Ich war die ganze Zeit hier und habe gelesen. Aber schau mal, die Kellertür steht offen.» Die beiden zogen ihre Stiefel an und gingen nach draussen. Im frischen Schnee vor der Kellertür entdeckten sie Spuren: zwei lange, schmale Streifen und daneben Fussabdrücke von Stiefeln. Und noch etwas: kleine Pfotenabdrücke.

«Ein Dieb mit Hund!», flüsterte Nino. Die Kinder folgten den Spuren. Sie führten am Brunnen vorbei, über die Wiese bis zum Haus von Frau Keller. Doch Frau Keller ist schon über achtzig Jahre alt und geht mit einem Stock. Schlitteln würde sie bestimmt nicht.

Hinter dem Haus von Frau Keller ging die Spur weiter, den kleinen Hügel hinauf. Oben stand jemand mit einer roten Mütze. Neben ihm sprang ein kleiner brauner Hund im Schnee herum. Es war Luca, der Nachbarsjunge. Und vor ihm lag Ninos Schlitten!

«Luca!», rief Nino. «Das ist mein Schlitten!» Luca wurde ganz rot im Gesicht. «Ich weiss», sagte er leise. «Ich wollte nur einmal ganz früh fahren, bevor alle anderen kommen. Mein Schlitten ist letzte Woche kaputtgegangen. Ich wollte ihn dir gleich zurückbringen. Ehrlich!»

Nino war zuerst wütend. Aylin aber sagte: «Du hättest fragen können, Luca.» Luca nickte. «Das stimmt. Es tut mir leid.» Nino dachte kurz nach. Dann grinste er. «Weisst du was? Der Schlitten ist gross genug für zwei. Wir fahren zusammen!» Und so sausten Nino und Luca den Hügel hinunter, während der kleine Hund bellend hinter ihnen herrannte.
""",
A("Lies die Geschichte. Wähle die richtige Antwort.", """
Warum will Nino am Samstagmorgen schlitteln?
* Es hat in der Nacht geschneit.
- Er hat Geburtstag.
- Er hat einen neuen Schlitten bekommen.

Welche Spuren finden die Kinder vor der Kellertür?
* zwei lange, schmale Streifen
* Fussabdrücke von Stiefeln
* kleine Pfotenabdrücke
- Reifenspuren von einem Velo

Warum glauben die Kinder nicht, dass Frau Keller den Schlitten genommen hat?
* Sie ist über achtzig Jahre alt und geht mit einem Stock.
- Sie hat keinen Hund.
- Sie war in den Ferien.

Warum hat Luca den Schlitten genommen?
* Sein eigener Schlitten ist kaputtgegangen.
- Er wollte Nino ärgern.
- Er wollte den Schlitten verkaufen.

Luca wird «ganz rot im Gesicht». Was zeigt das?
* Er schämt sich.
- Er ist stolz.
- Er hat Fieber.
"""),
RF("""
R: Ninos Schlitten ist aus Holz.
F: Aylin hat den Schlitten genommen.
R: Die Kellertür stand offen.
F: Die Spuren führten zum Schulhaus.
R: Luca trägt eine rote Mütze.
F: Lucas Hund ist gross und schwarz.
R: Am Schluss fahren Nino und Luca zusammen.
"""),
L("""Nino findet seinen [Schlitten] nicht im Keller. Mit seiner Schwester [Aylin] folgt er den Spuren im [Schnee]. Neben den Fussabdrücken sehen sie auch [Pfotenabdrücke]. Oben auf dem [Hügel] finden sie den Nachbarsjungen [Luca]. Er entschuldigt sich, und am Schluss fahren die beiden [zusammen].""", "Velo, Garten, Frau Keller, allein"),
E("""
Was hätte Luca besser machen sollen? Er hätte … können. = fragen
Wie viele Kinder fahren am Schluss auf dem Schlitten? = 2 | zwei
""", tipp="Die erste Antwort sagt Aylin in der Geschichte."),
)

text("Von der Kakaobohne zur Schokoladentafel", """
Die Schweiz ist berühmt für ihre Schokolade. Doch der wichtigste Teil der Schokolade wächst gar nicht bei uns: die Kakaobohne. Sie kommt vom Kakaobaum, und der braucht es warm und feucht. Er wächst nur in tropischen Ländern in der Nähe des Äquators, zum Beispiel in Ghana, an der Elfenbeinküste oder in Ecuador.

Die Früchte des Kakaobaums sehen aus wie kleine, längliche Kürbisse. Man nennt sie Kakaoschoten. Sie wachsen direkt am Stamm. In jeder Schote stecken etwa 30 bis 50 Kakaobohnen, eingebettet in weisses, süsses Fruchtfleisch. Die Bäuerinnen und Bauern schneiden die reifen Schoten mit einem Messer ab und öffnen sie.

Frisch aus der Frucht schmecken die Bohnen bitter. Darum legen die Bauern sie zusammen mit dem Fruchtfleisch für einige Tage unter Bananenblätter. Dort beginnen sie zu gären. Dabei bekommen sie ihr Aroma und werden braun. Danach trocknen die Bohnen in der Sonne. Erst dann werden sie in Säcke gefüllt und mit dem Schiff in andere Länder gebracht, auch in die Schweiz.

In der Schokoladenfabrik werden die Bohnen geröstet, so wie Kaffee. Dann werden sie geknackt und fein gemahlen. So entsteht eine dicke, braune Masse: die Kakaomasse. Für Milchschokolade mischt man Kakaomasse, Kakaobutter, Zucker und Milchpulver. Diese Mischung wird lange gerührt und gewalzt, bis sie ganz fein ist.

Dass Schweizer Schokolade so berühmt ist, hat mit zwei Erfindungen zu tun. Im Jahr 1875 mischte Daniel Peter in Vevey als Erster Milch in die Schokolade. So entstand die Milchschokolade. Und 1879 erfand Rodolphe Lindt in Bern eine Maschine, die die Schokolade stundenlang rührt. Dadurch wurde die Schokolade wunderbar zart und schmolz auf der Zunge.

Heute isst jede Person in der Schweiz durchschnittlich etwa 10 Kilogramm Schokolade im Jahr. Viele Menschen wissen aber nicht, dass in manchen Kakaoländern Kinder auf den Plantagen arbeiten müssen, statt zur Schule zu gehen. Darum gibt es Schokolade mit einem Fairtrade-Zeichen. Es zeigt, dass die Bauernfamilien einen fairen Preis bekommen.
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Wo wächst der Kakaobaum?
* in tropischen Ländern nahe am Äquator
- in den Schweizer Alpen
- in Nordeuropa

Wie nennt man die Früchte des Kakaobaums?
* Kakaoschoten
- Kakaonüsse
- Kakaobeeren

Wie schmecken die Bohnen frisch aus der Frucht?
* bitter
- süss
- salzig

Was erfand Rodolphe Lindt?
* eine Maschine, die die Schokolade lange rührt
- die Milchschokolade
- das Fairtrade-Zeichen

Was zeigt das Fairtrade-Zeichen?
* Die Bauernfamilien bekommen einen fairen Preis.
- Die Schokolade ist besonders süss.
- Die Schokolade kommt aus der Schweiz.
"""),
R("""
Die reifen Schoten werden abgeschnitten.
Die Bohnen gären unter Bananenblättern.
Die Bohnen trocknen in der Sonne.
Die Bohnen reisen mit dem Schiff.
In der Fabrik werden die Bohnen geröstet.
Die Bohnen werden zu Kakaomasse gemahlen.
Die Masse wird lange gerührt und gewalzt.
""", auftrag="Der Weg der Kakaobohne: Bring die Schritte in die richtige Reihenfolge."),
RF("""
R: In einer Kakaoschote stecken etwa 30 bis 50 Bohnen.
F: Die Kakaoschoten wachsen an den Spitzen der Äste.
R: Beim Gären werden die Bohnen braun.
F: Daniel Peter lebte in Bern.
R: Für Milchschokolade braucht man Milchpulver.
F: In der Schweiz isst jede Person etwa 100 Kilogramm Schokolade im Jahr.
"""),
P("""
1875 = Daniel Peter erfindet die Milchschokolade.
1879 = Rodolphe Lindt erfindet die Rührmaschine.
Ghana = ein Land, in dem Kakao wächst
Vevey = Ort der ersten Milchschokolade
Kakaomasse = gemahlene Kakaobohnen
"""),
)

text("Leuchtende Vorhänge am Himmel", """
Im Mai 2024 staunten viele Menschen in der Schweiz nicht schlecht: Am Nachthimmel leuchtete es rosa, violett und grün. Polarlichter! Normalerweise sieht man sie nur weit im Norden, zum Beispiel in Norwegen, Finnland oder Island. Doch in dieser Nacht, und im Oktober 2024 noch einmal, waren sie sogar über den Alpen zu sehen. Viele Leute machten Fotos mit dem Handy. Auf den Fotos waren die Farben oft noch kräftiger als mit blossem Auge.

Aber wie entstehen Polarlichter? Die Antwort liegt bei der Sonne. Die Sonne schleudert ständig winzige Teilchen ins Weltall. Diesen Strom nennt man Sonnenwind. Manchmal gibt es auf der Sonne riesige Ausbrüche. Dann fliegen besonders viele Teilchen in Richtung Erde.

Die Erde ist von einem unsichtbaren Schutzschild umgeben: dem Magnetfeld. Es lenkt die meisten Teilchen ab. Nur in der Nähe von Nord- und Südpol können die Teilchen in die Lufthülle der Erde eindringen. Dort stossen sie mit der Luft zusammen und bringen sie zum Leuchten. Grünes Licht entsteht meistens durch Sauerstoff. Rote und violette Farben entstehen sehr hoch oben in der Lufthülle oder durch andere Gase.

Warum sah man die Polarlichter 2024 auch in der Schweiz? Die Sonne ist nicht immer gleich aktiv. Etwa alle elf Jahre erreicht sie einen Höhepunkt mit besonders vielen Ausbrüchen. In den Jahren 2024 und 2025 war die Sonne sehr aktiv. Bei einem besonders starken Ausbruch reichen die Polarlichter viel weiter nach Süden als sonst.

Für die Menschen auf der Erde sind Polarlichter ungefährlich. Starke Sonnenstürme können aber Satelliten stören. Dann funktionieren zum Beispiel Navigationsgeräte schlechter. Darum beobachten Forscherinnen und Forscher die Sonne ganz genau.

Wer Polarlichter sehen möchte, braucht Glück und einen dunklen Ort ohne Strassenlampen. Am besten schaut man in einer klaren Nacht Richtung Norden. Und vielleicht leuchtet der Himmel ja bald wieder einmal über der Schweiz.
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Wo sieht man Polarlichter normalerweise?
* weit im Norden, zum Beispiel in Norwegen
- nur in der Wüste
- nur am Äquator

Wie nennt man den Strom von Teilchen, den die Sonne ins Weltall schleudert?
* Sonnenwind
- Sonnenregen
- Sternenstaub

Was schützt die Erde vor den meisten Teilchen?
* das Magnetfeld
- die Wolken
- der Mond

Welche Farbe entsteht meistens durch Sauerstoff?
* Grün
- Blau
- Gelb

Was braucht man, um Polarlichter gut zu sehen?
* einen dunklen Ort
* eine klare Nacht
- viel Sonnenschein
- eine Strassenlampe
"""),
RF("""
R: Im Mai 2024 sah man Polarlichter auch in der Schweiz.
F: Auf den Handyfotos waren die Farben schwächer.
R: Bei grossen Ausbrüchen fliegen besonders viele Teilchen zur Erde.
F: Die Sonne ist jedes Jahr gleich aktiv.
R: Etwa alle elf Jahre ist die Sonne besonders aktiv.
F: Polarlichter sind für Menschen auf der Erde gefährlich.
R: Starke Sonnenstürme können Satelliten stören.
"""),
L("""Polarlichter entstehen durch Teilchen von der [Sonne]. Das [Magnetfeld] der Erde lenkt die meisten Teilchen ab. Nur nahe bei den [Polen] dringen sie in die Lufthülle ein und bringen die [Luft] zum Leuchten. Etwa alle [elf] Jahre ist die Sonne besonders aktiv. Dann sieht man Polarlichter manchmal sogar in der [Schweiz]. Am besten schaut man Richtung [Norden].""", "Mond, Süden, zwanzig, Wolken"),
E("""
In welchem Monat 2024 sah man die Polarlichter zum zweiten Mal? = Oktober
In welchem Monat 2024 sah man sie zum ersten Mal? = Mai
"""),
)

text("Väter im Eissturm: Die Kaiserpinguine", """
In der Antarktis ist es so kalt wie nirgendwo sonst auf der Erde. Im Winter herrschen dort oft minus 40 Grad, und eisige Stürme fegen über das Land. Es ist monatelang fast ganz dunkel. Und doch lebt genau hier ein Vogel, der in dieser Zeit seine Jungen ausbrütet: der Kaiserpinguin.

Kaiserpinguine sind die grössten Pinguine der Welt. Sie werden über einen Meter gross und können mehr als 30 Kilogramm wiegen. Fliegen können sie nicht, dafür sind sie hervorragende Schwimmer und Taucher. Im Meer jagen sie Fische, Tintenfische und Krill. Dabei tauchen sie Hunderte Meter tief.

Im Herbst wandern die Kaiserpinguine vom Meer übers Eis zu ihren Brutplätzen. Der Weg kann über 100 Kilometer lang sein. Weil sie nicht fliegen können, watscheln sie oder rutschen auf dem Bauch. Am Brutplatz legt das Weibchen ein einziges Ei. Dann geschieht etwas Besonderes: Das Weibchen übergibt das Ei dem Männchen und wandert zurück ins Meer, um zu fressen.

Jetzt beginnt für die Väter die schwerste Zeit. Etwa zwei Monate lang halten sie das Ei auf ihren Füssen. Darüber liegt eine warme Hautfalte am Bauch, die Bruttasche. So bleibt das Ei warm, obwohl es draussen eiskalt ist. In dieser Zeit fressen die Männchen nichts. Sie verlieren fast die Hälfte ihres Gewichts.

Gegen die Kälte haben die Pinguine einen Trick: Tausende Männchen drängen sich eng zusammen. In der Mitte ist es warm. Die Tiere am Rand frieren. Darum wechseln sie ständig die Plätze. Langsam schieben sich die äusseren nach innen und die inneren nach aussen. So kommt jeder einmal in die warme Mitte.

Wenn das Küken schlüpft, kehren die Weibchen zurück. Sie haben ihren Magen voll mit Futter und füttern das Junge. Nun dürfen endlich die Väter ins Meer zum Fressen. Von da an wechseln sich die Eltern ab, bis das Junge gross genug ist, um selber schwimmen zu gehen.
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Wie kalt ist es im Winter in der Antarktis oft?
* minus 40 Grad
- minus 4 Grad
- plus 10 Grad

Was fressen Kaiserpinguine?
* Fische
* Tintenfische
* Krill
- Gras

Wie bewegen sich Kaiserpinguine auf dem Eis fort?
* Sie watscheln oder rutschen auf dem Bauch.
- Sie fliegen.
- Sie hüpfen auf einem Bein.

Wer brütet das Ei aus?
* das Männchen
- das Weibchen
- beide gleichzeitig

Warum wechseln die Pinguine in der Gruppe ständig die Plätze?
* Damit jeder einmal in die warme Mitte kommt.
- Damit sie besser sehen können.
- Weil sie Futter suchen.
"""),
RF("""
R: Kaiserpinguine sind die grössten Pinguine der Welt.
F: Kaiserpinguine können kurze Strecken fliegen.
R: Das Weibchen legt nur ein einziges Ei.
F: Die Männchen fressen während des Brütens viel Fisch.
R: Das Ei liegt auf den Füssen des Männchens.
F: Der Weg zum Brutplatz ist immer kürzer als ein Kilometer.
R: Nach dem Schlüpfen füttern die Weibchen das Küken.
"""),
L("""Im Winter ist es in der Antarktis kalt und [dunkel]. Das Weibchen legt ein [Ei] und gibt es dem [Männchen]. Dieses hält es etwa zwei [Monate] lang auf seinen Füssen unter der [Bruttasche]. In dieser Zeit [frisst] es nichts. Die Tiere drängen sich eng zusammen, denn in der [Mitte] ist es warm.""", "hell, Weibchen, Wochen, schläft"),
E("""
Wie heisst die warme Hautfalte am Bauch? = Bruttasche | die Bruttasche
Die Männchen verlieren fast die … ihres Gewichts. = Hälfte
Wie viele Eier legt das Weibchen? = 1 | ein | eins | eines | ein einziges
"""),
)

text("Barry, der berühmteste Hund der Schweiz", """
Hoch oben auf dem Grossen St. Bernhard, einem Pass zwischen dem Wallis und Italien, steht seit fast tausend Jahren ein Hospiz. Das ist ein Haus, in dem Mönche wohnen und Reisenden helfen. Früher mussten viele Menschen zu Fuss über diesen Pass. Im Winter war das sehr gefährlich: Es gab Schneestürme, dichten Nebel und Lawinen. Immer wieder verirrten sich Reisende und erfroren im Schnee.

Die Mönche hielten grosse, kräftige Hunde. Diese Hunde kannten den Weg auch im Nebel und spürten mit ihrer feinen Nase Menschen im Schnee auf. Der berühmteste von ihnen hiess Barry. Er lebte von 1800 bis 1814 im Hospiz. In seinem Leben soll er mehr als 40 Menschen das Leben gerettet haben.

Über Barry gibt es viele Geschichten. Die bekannteste erzählt von einem kleinen Jungen, der in einer Eishöhle lag. Barry habe ihn so lange geleckt und gewärmt, bis der Junge aufwachte. Dann sei der Junge auf Barrys Rücken geklettert, und Barry habe ihn zum Hospiz getragen. Ob das wirklich so passiert ist, weiss niemand genau.

Auch das Fässchen um den Hals, das man auf vielen Bildern sieht, ist eine Erfindung. Die Hunde der Mönche trugen kein Fässchen. Maler haben es auf ihren Bildern dazugemalt, und seither glauben viele Leute daran.

Als Barry alt wurde, brachte ihn ein Mönch nach Bern. Dort durfte er seine letzten Jahre in Ruhe verbringen. Nach seinem Tod wurde er ausgestopft. Noch heute kann man Barry im Naturhistorischen Museum in Bern besuchen.

Barry sah übrigens etwas anders aus als die heutigen Bernhardiner. Er war kleiner und leichter. Die Hunde von heute sind viel schwerer. Für die Rettung im Schnee setzt man heute meistens andere Hunde ein, zum Beispiel Schäferhunde. Sie sind leichter und beweglicher. Und statt zu Fuss kommen die Retter heute oft mit dem Helikopter.
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Was ist ein Hospiz?
* ein Haus, in dem Mönche wohnen und Reisenden helfen
- ein Spital für Hunde
- eine Hütte für Skifahrer

Warum war der Weg über den Pass im Winter gefährlich?
* Es gab Schneestürme.
* Es gab Lawinen.
* Es gab dichten Nebel.
- Es gab wilde Löwen.

Wie viele Menschen soll Barry gerettet haben?
* mehr als 40
- genau 4
- über 400

Was stimmt über das Fässchen am Hals?
* Es ist eine Erfindung von Malern.
- Barry trug es immer.
- Darin war Futter für den Hund.

Wo kann man Barry heute sehen?
* im Naturhistorischen Museum in Bern
- auf dem Grossen St. Bernhard
- im Zoo Zürich
"""),
RF("""
R: Der Grosse St. Bernhard ist ein Pass zwischen dem Wallis und Italien.
F: Barry lebte von 1900 bis 1914.
R: Die Hunde fanden mit ihrer Nase Menschen im Schnee.
F: Man weiss genau, dass die Geschichte mit dem Jungen wahr ist.
R: Barry verbrachte seine letzten Jahre in Bern.
F: Barry war grösser und schwerer als die heutigen Bernhardiner.
R: Heute kommen die Retter oft mit dem Helikopter.
"""),
E("""
In welchem Jahr starb Barry? = 1814
In welcher Stadt steht das Museum mit Barry? = Bern
Welche Hunde setzt man heute oft bei der Rettung im Schnee ein? = Schäferhunde | Schäferhund
Wer wohnt im Hospiz? = Mönche | die Mönche
"""),
L("""Auf dem Grossen St. Bernhard wohnen [Mönche] in einem Hospiz. Ihre Hunde fanden verirrte Menschen mit der [Nase]. Der berühmteste Hund hiess [Barry]. Er soll über [40] Menschen gerettet haben. Das Fässchen am Hals ist eine [Erfindung]. Heute steht Barry ausgestopft in einem [Museum] in Bern.""", "Bauern, Pfote, 400, Wahrheit, Zoo"),
)

# ───────────── ★★ ─────────────
text("Die grösste Fussball-WM aller Zeiten", """
Im Sommer 2026 schaute die ganze Welt nach Nordamerika. Zum ersten Mal fand eine Fussball-Weltmeisterschaft in drei Ländern gleichzeitig statt: in den USA, in Kanada und in Mexiko. Und noch nie war eine WM so gross. Früher spielten 32 Mannschaften um den Titel. 2026 waren es zum ersten Mal 48 Teams. Darum gab es auch viel mehr Spiele als früher, nämlich 104.

Für die Spieler und die Fans bedeutete das lange Reisen. Die Stadien lagen zum Teil Tausende Kilometer voneinander entfernt, zum Beispiel in Vancouver im Westen Kanadas, in Mexiko-Stadt oder in Miami im Süden der USA. Zwischen manchen Spielorten gibt es sogar verschiedene Zeitzonen. Wenn in Los Angeles ein Spiel am Nachmittag begann, war es in der Schweiz schon Mitternacht. Viele Kinder in Europa durften darum die Spiele nicht live schauen, sondern sahen am nächsten Morgen nur die Zusammenfassung.

Auch das Wetter war eine Herausforderung. In manchen Städten war es im Juni und Juli sehr heiss. Einige Stadien haben darum ein Dach, und während der Spiele gab es Trinkpausen.

Das Finale fand am 19. Juli 2026 im MetLife Stadium in der Nähe von New York statt. Über 80'000 Zuschauerinnen und Zuschauer waren im Stadion, Millionen schauten am Fernsehen zu. Es spielten Spanien gegen Argentinien. Argentinien war der Titelverteidiger, denn es hatte die letzte WM im Jahr 2022 gewonnen. Das Spiel war sehr spannend. Nach 90 Minuten stand es noch immer 0:0. Es gab eine Verlängerung. In der 106. Minute schoss Ferran Torres das entscheidende Tor für Spanien. Spanien gewann 1:0 und wurde nach 2010 zum zweiten Mal Weltmeister.

Für Spanien war es ein ganz besonderer Sommer, denn die Mannschaft hatte zwei Jahre zuvor schon die Europameisterschaft gewonnen. Die Spieler feierten mit dem goldenen Pokal, und in Madrid tanzten in der Nacht Tausende Menschen auf den Strassen.

Die nächste WM findet 2030 statt. Dann wird sogar auf drei Kontinenten gespielt. Viele Fans fragen sich schon jetzt: Wird die WM jedes Mal noch grösser?
""",
A("Lies den Text. Wähle die richtige Antwort.", """
In welchen Ländern fand die WM 2026 statt?
* USA
* Kanada
* Mexiko
- Brasilien

Wie viele Mannschaften spielten 2026 mit?
* 48
- 32
- 104

Warum konnten viele Kinder in Europa die Spiele nicht live schauen?
* Wegen der Zeitverschiebung waren viele Spiele bei uns in der Nacht.
- Die Spiele wurden nicht im Fernsehen gezeigt.
- Die Spiele fanden während der Schulzeit statt.

Warum gab es während der Spiele Trinkpausen?
* Weil es in manchen Städten sehr heiss war.
- Weil die Spiele so lange dauerten.
- Weil die Fans etwas kaufen wollten.

Was bedeutet «Titelverteidiger» im Text?
* die Mannschaft, die die letzte WM gewonnen hat
- die beste Abwehr des Turniers
- der Torhüter mit den meisten Paraden

Warum war es für Spanien ein «ganz besonderer Sommer»?
* Spanien wurde Weltmeister, nachdem es schon die Europameisterschaft gewonnen hatte.
- Spanien spielte zum ersten Mal an einer WM.
- Spanien gewann alle Spiele hoch.
"""),
RF("""
R: Die WM 2026 war die erste in drei Ländern gleichzeitig.
F: An der WM 2026 gab es weniger Spiele als früher.
R: Die Stadien lagen zum Teil Tausende Kilometer auseinander.
F: Das Finale fand in Mexiko-Stadt statt.
R: Nach 90 Minuten stand es im Finale 0:0.
F: Argentinien gewann das Finale.
R: Spanien wurde schon 2010 Weltmeister.
F: Die WM 2030 findet nur in einem Land statt.
"""),
E("""
Wer schoss das Tor im Finale? = Ferran Torres | Torres
In welcher Minute fiel das Tor? = 106 | 106.
Wie endete das Finale? = 1:0 | 1 : 0 | 1-0 | 1 zu 0
In welchem Jahr findet die nächste WM statt? = 2030
""", tipp="Bei Zahlen genügt die Zahl. Das Resultat schreibst du so: 2:1."),
)

text("Medaillenregen in Italien", """
Im Februar 2026 fanden in Italien die Olympischen Winterspiele statt. Sie hiessen «Milano Cortina 2026», weil die Wettkämpfe an vielen Orten in Norditalien stattfanden: in der grossen Stadt Mailand und in Bergorten wie Cortina d'Ampezzo, Bormio oder Livigno. Livigno liegt übrigens ganz nahe an der Schweizer Grenze. Viele Schweizer Fans reisten darum mit dem Auto oder dem Zug zu den Wettkämpfen.

Für die Schweiz wurden es sehr erfolgreiche Spiele. Die Schweizer Athletinnen und Athleten gewannen insgesamt 23 Medaillen: 6 goldene, 9 silberne und 8 bronzene. So viele Medaillen hatte die Schweiz an Winterspielen noch nie gewonnen. Im Medaillenspiegel, der Rangliste aller Länder, belegte die Schweiz den 8. Platz.

Der grosse Star war der Skirennfahrer Franjo von Allmen aus dem Berner Oberland. Er gewann gleich drei Goldmedaillen, unter anderem in der Abfahrt und im Super-G. In der Abfahrt rasen die Fahrer mit über 100 Kilometern pro Stunde den Berg hinunter. Schon ein kleiner Fehler kann den Sieg kosten. Auch Loïc Meillard jubelte: Er gewann Gold im Slalom, wo man ganz eng um viele Tore fahren muss.

Bei den Frauen begeisterte Mathilde Gremaud. Die Freestyle-Skifahrerin aus dem Kanton Freiburg gewann Gold im Slopestyle. Dabei springt man über Schanzen und fährt über Geländer und Kisten. Mathilde Gremaud hatte diese Disziplin schon 2022 gewonnen.

Eine besondere Medaille gewann Marianne Fatton. An diesen Spielen gab es zum ersten Mal Skibergsteigen. Bei dieser Sportart laufen die Athletinnen mit Fellen unter den Ski einen steilen Hang hinauf, tragen die Ski ein Stück auf dem Rücken und fahren dann so schnell wie möglich wieder hinunter. Marianne Fatton gewann den Sprint der Frauen. So gehört sie zu den allerersten Olympiasiegern in dieser Sportart.

Und noch ein Rekord: Der Skiakrobat Noé Roth holte Silber. Es war die 16. Medaille für die Schweiz an diesen Spielen. Damit war der alte Schweizer Rekord gebrochen. Am Ende kamen noch weitere Medaillen dazu.

Die nächsten Winterspiele finden 2030 in den französischen Alpen statt. Und vielleicht kommen die Spiele irgendwann wieder in die Schweiz: Die Schweiz möchte die Winterspiele 2038 durchführen.
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Warum hiessen die Spiele «Milano Cortina 2026»?
* Die Wettkämpfe fanden an vielen Orten in Norditalien statt, unter anderem in Mailand und Cortina.
- Zwei Sportler mit diesen Namen haben die Spiele erfunden.
- Mailand und Cortina sind zwei Länder.

Was ist ein Medaillenspiegel?
* eine Rangliste aller Länder
- ein Spiegel für die Siegerehrung
- eine Liste der Wettkampforte

Wie viele Goldmedaillen gewann Franjo von Allmen?
* drei
- eine
- sechs

Was macht man beim Slopestyle?
* Man springt über Schanzen und fährt über Geländer und Kisten.
- Man fährt eng um viele Tore.
- Man läuft mit Fellen den Berg hinauf.

Warum ist die Medaille von Marianne Fatton besonders?
* Skibergsteigen war zum ersten Mal olympisch.
- Sie war die jüngste Sportlerin der Spiele.
- Sie fuhr ohne Ski.

Was zeigt der Text über die Schweiz an diesen Spielen?
* Die Schweiz war so erfolgreich wie noch nie.
- Die Schweiz gewann keine Goldmedaille.
- Die Schweiz war das beste Land der Welt.
"""),
P("""
Franjo von Allmen = Abfahrt und Super-G
Loïc Meillard = Slalom
Mathilde Gremaud = Slopestyle
Marianne Fatton = Skibergsteigen
Noé Roth = Skiakrobatik
""", auftrag="Wer hat in welcher Sportart eine Medaille gewonnen? Ordne zu."),
RF("""
R: Livigno liegt nahe an der Schweizer Grenze.
F: Die Schweiz gewann 23 Goldmedaillen.
R: In der Abfahrt fährt man über 100 Kilometer pro Stunde.
F: Mathilde Gremaud gewann 2026 zum ersten Mal Gold im Slopestyle.
R: Beim Skibergsteigen trägt man die Ski ein Stück auf dem Rücken.
F: Die nächsten Winterspiele finden 2030 in Italien statt.
R: Die Schweiz möchte die Winterspiele 2038 durchführen.
"""),
E("""
Wie viele Silbermedaillen gewann die Schweiz? = 9 | neun
Auf welchem Platz im Medaillenspiegel landete die Schweiz? = 8 | 8. | acht | achter
Wie viele Medaillen gewann die Schweiz insgesamt? = 23
"""),
)

text("Der Wolf ist zurück", """
Lange Zeit gab es in der Schweiz keine Wölfe mehr. Vor über hundert Jahren wurden die letzten Wölfe gejagt und getötet. Die Menschen hatten Angst um ihre Schafe und Ziegen, und viele Geschichten erzählten vom «bösen Wolf». Dann, im Jahr 1995, tauchte plötzlich wieder ein Wolf im Wallis auf. Er war aus Italien über die Berge gewandert. Seither kamen immer mehr Wölfe in die Schweiz. Heute leben in vielen Kantonen wieder Wölfe, die meisten in Graubünden und im Wallis.

Wölfe leben in Familien, die man Rudel nennt. Ein Rudel besteht meistens aus den Eltern und ihren Jungen der letzten ein bis zwei Jahre. Wenn die Jungen erwachsen sind, verlassen sie das Rudel. Sie wandern manchmal Hunderte Kilometer weit, um ein eigenes Revier und eine Partnerin oder einen Partner zu finden. So kommen Wölfe auch in neue Gebiete.

Wölfe fressen vor allem Rehe, Hirsche und Gämsen. Dabei erbeuten sie oft kranke oder schwache Tiere. Forschende sagen, dass das gut für den Wald sein kann: Wenn es weniger Hirsche gibt, fressen diese weniger junge Bäume an. So kann der Wald besser nachwachsen.

Doch nicht alle freuen sich über die Rückkehr des Wolfes. Manchmal greifen Wölfe auch Schafe oder Ziegen auf der Alp an. Für die Bauernfamilien ist das sehr schlimm. Sie verlieren Tiere, die sie lange gepflegt haben. Um ihre Herden zu schützen, stellen viele Bauern Elektrozäune auf. Andere halten grosse Herdenschutzhunde. Diese leben mitten in der Schafherde und verteidigen sie gegen Wölfe. Das alles kostet aber viel Geld und Arbeit.

Darum wird in der Schweiz viel über den Wolf gestritten. Die einen sagen: «Der Wolf gehört zur Natur. Wir müssen lernen, mit ihm zu leben.» Die anderen sagen: «Es gibt zu viele Wölfe. Man muss mehr Wölfe schiessen dürfen, damit die Alpwirtschaft nicht verschwindet.» Heute ist es erlaubt, Wölfe zu schiessen, wenn sie zu viel Schaden anrichten. Trotzdem ist der Wolf ein geschütztes Tier.

Und was macht man, wenn man auf einer Wanderung einem Wolf begegnet? Fachleute sagen: Ruhig bleiben, nicht wegrennen und dem Wolf Platz lassen. Wölfe sind sehr scheu und gehen Menschen meistens aus dem Weg. Füttern darf man sie auf keinen Fall.
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Woher kam der Wolf, der 1995 im Wallis auftauchte?
* aus Italien
- aus Deutschland
- aus einem Zoo

Was ist ein Rudel?
* eine Wolfsfamilie
- ein Wolfsbau
- ein junger Wolf

Warum verlassen junge Wölfe das Rudel?
* Sie suchen ein eigenes Revier und einen Partner oder eine Partnerin.
- Die Eltern jagen sie fort, weil sie zu viel fressen.
- Sie wollen in die Stadt.

Warum kann der Wolf gut für den Wald sein?
* Es gibt weniger Hirsche, die junge Bäume anfressen.
- Wölfe pflanzen neue Bäume.
- Wölfe fressen Borkenkäfer.

Wie schützen Bauern ihre Herden?
* mit Elektrozäunen
* mit Herdenschutzhunden
- mit lauter Musik
- mit Vogelscheuchen

Was soll man tun, wenn man einem Wolf begegnet?
* ruhig bleiben und dem Wolf Platz lassen
- schnell wegrennen
- ihn füttern, damit er friedlich ist
"""),
A("Tatsache oder Meinung? Eine Tatsache kann man überprüfen. Eine Meinung sagt, was jemand denkt oder findet.", """
«Es gibt zu viele Wölfe.»
* Meinung
- Tatsache

«1995 tauchte im Wallis ein Wolf auf.»
* Tatsache
- Meinung

«Wir müssen lernen, mit dem Wolf zu leben.»
* Meinung
- Tatsache

«Wölfe fressen vor allem Rehe, Hirsche und Gämsen.»
* Tatsache
- Meinung

«Der Wolf ist das schönste Tier der Alpen.»
* Meinung
- Tatsache
""", tipp="Frage dich: Kann man das zählen, messen oder nachschauen? Dann ist es eine Tatsache.", fest=True),
RF("""
R: Vor über hundert Jahren wurden die letzten Wölfe in der Schweiz getötet.
F: Heute leben die meisten Wölfe im Kanton Zürich.
R: Junge Wölfe wandern manchmal Hunderte Kilometer weit.
F: Wölfe erbeuten vor allem gesunde, starke Tiere.
R: Herdenschutzhunde leben mitten in der Schafherde.
F: In der Schweiz darf man nie einen Wolf schiessen.
R: Wölfe sind scheu und gehen Menschen meistens aus dem Weg.
"""),
L("""Seit [1995] gibt es wieder Wölfe in der Schweiz. Sie leben in Familien, die man [Rudel] nennt. Sie fressen vor allem Rehe, [Hirsche] und Gämsen. Manchmal greifen sie aber auch [Schafe] an. Darum schützen Bauern ihre Herden mit Zäunen und [Herdenschutzhunden]. Über den Wolf wird viel [gestritten].""", "1985, Kühe, Katzen, gelacht"),
)

text("Der Knochenfresser kehrt zurück", """
Mit fast drei Metern Flügelspannweite gleitet er lautlos über die Felsen: der Bartgeier. Er ist einer der grössten Vögel Europas. Seinen Namen hat er von den schwarzen Federn unter seinem Schnabel, die wie ein kleiner Bart aussehen.

Früher lebten Bartgeier in den ganzen Alpen. Doch die Menschen hatten falsche Vorstellungen von ihm. Man erzählte sich, der Bartgeier würde Lämmer und sogar kleine Kinder rauben. Darum nannte man ihn auch «Lämmergeier». Das stimmte aber nicht. Trotzdem wurde er gejagt, vergiftet und abgeschossen. Vor gut hundert Jahren war der Bartgeier in den Alpen ausgestorben.

Heute weiss man: Der Bartgeier ist ein harmloser Aasfresser. Er tötet keine lebenden Tiere. Er frisst die Reste von toten Tieren, zum Beispiel von Gämsen oder Steinböcken, die im Winter in einer Lawine gestorben sind. Und er hat eine besondere Vorliebe: Knochen! Etwa drei Viertel seiner Nahrung sind Knochen. Seine Magensäure ist so stark, dass er sogar grosse Knochenstücke verdauen kann. Ist ein Knochen zu gross zum Schlucken, packt er ihn mit den Krallen, fliegt hoch in die Luft und lässt ihn auf einen Felsen fallen. Der Knochen zerbricht, und der Bartgeier kann die Stücke fressen.

Weil der Bartgeier so wichtig für die Natur ist, beschlossen Naturschützer, ihn zurückzubringen. Im Jahr 1986 wurden in Österreich die ersten jungen Bartgeier ausgesetzt, die in Zuchtstationen geschlüpft waren. 1991 folgten die ersten im Schweizerischen Nationalpark im Engadin. Man setzte die jungen Vögel in eine Felsnische, bevor sie fliegen konnten. Dort wurden sie mit Futter versorgt, bis sie selbstständig waren. So lernten sie die Gegend als ihre Heimat kennen.

Der Plan hat funktioniert. Heute leben in den Alpen wieder einige hundert Bartgeier, und sie brüten auch wieder in freier Natur. Jedes Jahr schlüpfen neue Junge.

Ein Rätsel gab der Bartgeier den Forschenden lange auf: Erwachsene Bartgeier haben ein orange-rotes Gefieder an Brust und Bauch. Eigentlich sind diese Federn aber weiss. Der Bartgeier badet in eisenhaltigem Schlamm und färbt sich so selbst. Warum er das macht, weiss man bis heute nicht genau. Vielleicht will er damit zeigen, wie stark und erfahren er ist.
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Woher hat der Bartgeier seinen Namen?
* von den schwarzen Federn unter dem Schnabel, die wie ein Bart aussehen
- von einem Forscher, der Bart hiess
- weil er sehr alt wird

Warum wurde der Bartgeier früher gejagt?
* Man glaubte fälschlicherweise, dass er Lämmer und Kinder raubt.
- Seine Federn waren sehr wertvoll.
- Er frass die Ernte der Bauern.

Was frisst der Bartgeier am liebsten?
* Knochen
- frisches Fleisch von lebenden Tieren
- Fische

Was macht der Bartgeier mit einem Knochen, der zu gross ist?
* Er lässt ihn aus der Luft auf einen Felsen fallen.
- Er vergräbt ihn.
- Er bringt ihn seinen Jungen.

Warum setzte man die jungen Bartgeier in eine Felsnische, bevor sie fliegen konnten?
* Damit sie die Gegend als ihre Heimat kennenlernen.
- Damit sie vor dem Regen geschützt sind.
- Damit die Leute sie besser sehen.

Was bedeutet «ein harmloser Aasfresser»?
* ein ungefährlicher Vogel, der tote Tiere frisst
- ein Vogel, der nur Pflanzen frisst
- ein gefährlicher Jäger
"""),
RF("""
R: Der Bartgeier hat fast drei Meter Flügelspannweite.
F: Der Bartgeier raubt Lämmer.
R: Die Magensäure des Bartgeiers ist sehr stark.
F: Die ersten Bartgeier wurden in der Schweiz ausgesetzt.
R: 1991 wurden Bartgeier im Schweizerischen Nationalpark ausgesetzt.
F: Heute gibt es in den Alpen keine Bartgeier mehr.
R: Die orange-rote Farbe kommt von eisenhaltigem Schlamm.
F: Man weiss ganz genau, warum sich der Bartgeier färbt.
"""),
R("""
Bartgeier leben in den ganzen Alpen.
Die Menschen jagen und vergiften den Bartgeier.
Der Bartgeier ist in den Alpen ausgestorben.
In Österreich werden die ersten jungen Bartgeier ausgesetzt.
Im Schweizerischen Nationalpark werden Bartgeier ausgesetzt.
Bartgeier brüten wieder in freier Natur.
"""),
E("""
Wie nannte man den Bartgeier früher auch? = Lämmergeier
Etwa drei … seiner Nahrung sind Knochen. = Viertel
In welchem Jahr wurden die ersten Bartgeier in Österreich ausgesetzt? = 1986
"""),
)

text("Shiva sucht im Schnee", """
Es ist kurz nach Mittag, als bei Andrea das Telefon klingelt. Eine Lawine ist an einem Hang oberhalb des Skigebiets niedergegangen. Ein Skitourenfahrer wird vermisst. Andrea ist Bergführerin und arbeitet in ihrer Freizeit mit ihrer Hündin Shiva als Lawinenhundeteam. Nur wenige Minuten später sitzen die beiden im Rettungshelikopter.

Bei einer Lawine zählt jede Minute. Wer unter dem Schnee begraben ist, hat in den ersten 15 Minuten gute Chancen zu überleben. Danach wird es schnell gefährlicher, denn unter dem Schnee fehlt die Luft zum Atmen. Darum haben Skitourengänger immer drei wichtige Dinge dabei: ein Lawinenverschütteten-Suchgerät, kurz LVS, eine Schaufel und eine Sonde. Das LVS sendet ein Signal. Damit können die Begleiter einen Verschütteten schnell finden. Doch der vermisste Mann war allein unterwegs.

Der Helikopter landet am Rand der Lawine. Shiva springt in den Schnee und wartet aufgeregt auf das Kommando. «Such!», ruft Andrea. Sofort rennt die Hündin los, die Nase dicht über dem Schnee. Hunde haben einen viel feineren Geruchssinn als Menschen. Shiva kann einen Menschen riechen, auch wenn er mehrere Meter tief unter dem Schnee liegt. Ein Hund sucht eine grosse Lawine viel schneller ab als eine ganze Gruppe von Helferinnen und Helfern mit Sonden.

Plötzlich bleibt Shiva stehen. Sie bellt und beginnt wie wild zu scharren. Andrea rennt hin und stösst ihre Sonde in den Schnee. In etwa einem Meter Tiefe spürt sie etwas Weiches. Jetzt schaufeln die Retter so schnell sie können. Nach wenigen Minuten sehen sie eine Hand, dann den Kopf des Mannes. Er ist unterkühlt, aber er lebt! Der Helikopter fliegt ihn sofort ins Spital.

Shiva bekommt zur Belohnung ihr Lieblingsspielzeug, einen alten Ball. Für sie ist die Suche nämlich ein Spiel. Damit ein Hund so gut suchen kann, braucht es aber jahrelanges Training. Zuerst versteckt sich ein Mensch nur hinter einem Schneehaufen. Später gräbt man ihn in einer Schneehöhle ein, immer tiefer. Jeden Winter müssen Hund und Mensch eine Prüfung bestehen.

Am Abend schaut Andrea auf das Lawinenbulletin. Das ist ein Bericht, den das Institut für Schnee- und Lawinenforschung in Davos jeden Tag herausgibt. Er zeigt, wie gross die Lawinengefahr in den verschiedenen Gebieten der Schweiz ist. «Viele Unfälle könnte man vermeiden», sagt Andrea, «wenn alle vor einer Tour das Bulletin lesen und nie allein gehen würden.»
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Warum zählt bei einer Lawine jede Minute?
* Unter dem Schnee fehlt die Luft zum Atmen.
- Der Schnee schmilzt schnell.
- Der Helikopter hat wenig Treibstoff.

Welche drei Dinge haben Skitourengänger immer dabei?
* ein LVS
* eine Schaufel
* eine Sonde
- ein Fernrohr

Warum konnte niemand den Mann mit einem LVS suchen?
* Er war allein unterwegs.
- Das Gerät war kaputt.
- Das Gerät funktioniert nur in der Nacht.

Wie zeigt Shiva, dass sie etwas gefunden hat?
* Sie bellt und scharrt.
- Sie legt sich hin und schläft.
- Sie rennt zurück zum Helikopter.

Warum sucht Shiva so gerne?
* Für sie ist die Suche ein Spiel.
- Sie bekommt dafür ein Steak.
- Sie hat Angst vor Andrea.

Was ist das Lawinenbulletin?
* ein täglicher Bericht über die Lawinengefahr
- eine Zeitung für Hundefreunde
- ein Gerät, das Signale sendet

Was möchte Andrea mit ihrem letzten Satz sagen?
* Man kann sich mit Vorsicht vor Lawinenunfällen schützen.
- Lawinenhunde braucht es bald nicht mehr.
- Skitouren sind verboten.
"""),
RF("""
R: Andrea ist Bergführerin.
F: Andrea und Shiva fahren mit dem Auto zur Lawine.
R: Hunde haben einen viel feineren Geruchssinn als Menschen.
F: Eine Gruppe mit Sonden sucht schneller als ein Hund.
R: Der Mann lag ungefähr einen Meter tief.
F: Der Mann war schon tot, als man ihn fand.
R: Das Training eines Lawinenhundes dauert mehrere Jahre.
F: Das Institut für Schnee- und Lawinenforschung ist in Zermatt.
"""),
R("""
Andreas Telefon klingelt.
Andrea und Shiva fliegen mit dem Helikopter zur Lawine.
Andrea gibt das Kommando «Such!».
Shiva bellt und scharrt.
Andrea stösst die Sonde in den Schnee.
Die Retter schaufeln den Mann frei.
Shiva bekommt ihren Ball.
"""),
E("""
In welchem Ort ist das Institut für Schnee- und Lawinenforschung? = Davos
In den ersten wie vielen Minuten hat man gute Chancen zu überleben? = 15 | fünfzehn
Was ist Shivas Lieblingsspielzeug? = Ball | ein Ball | ein alter Ball | alter Ball
"""),
)

text("Das Geräusch in der Nacht", """
Endlich war es so weit: Die Klasse 5b durfte zwei Tage in der Gamsboden-Hütte verbringen. Nach einer langen Wanderung kamen die Kinder am späten Nachmittag oben an. Die Hütte war klein und alt. Sie hatte keinen Strom, nur Kerzen und einen grossen Holzofen. Herr Sutter, der Lehrer, verteilte die Zimmer. Mira, Jonas, Elif und Tim schliefen zusammen im Zimmer unter dem Dach.

Nach dem Znacht erzählte der Hüttenwart Geschichten. Eine handelte vom «Hüttengeist», der in kalten Nächten über den Dachboden schleiche. «Das ist doch nur eine Geschichte», sagte Jonas laut. Aber als er mit den anderen die knarrende Treppe hinaufstieg, sah er sich doch zweimal um.

Mitten in der Nacht wachte Elif auf. Über ihr, auf dem Dachboden, kratzte und trippelte etwas. Dann polterte es, als ob etwas umgefallen wäre. Elif weckte Mira. «Hörst du das?», flüsterte sie. Mira nickte mit grossen Augen. Bald waren alle vier wach. Tim zog sich die Decke über den Kopf. «Der Hüttengeist», murmelte er.

Jonas nahm seine Stirnlampe. «Geister gibt es nicht», sagte er, aber seine Stimme zitterte ein bisschen. «Wir schauen nach.» Leise schlichen die vier zur Luke, die auf den Dachboden führte. Jonas leuchtete hinein. Zuerst sahen sie nur alte Kisten und einen umgefallenen Besen. Dann entdeckten sie auf dem staubigen Boden kleine Spuren mit fünf Zehen. Neben einer Kiste lag ein angebissenes Stück Brot. Und ganz hinten in der Ecke leuchteten zwei Augen im Licht der Lampe auf. Dann huschte ein schlanker, brauner Körper mit buschigem Schwanz durch ein Loch im Dach davon.

Am nächsten Morgen erzählten die Kinder beim Zmorge von ihrem Abenteuer. Der Hüttenwart lachte. «Da habt ihr unseren Hüttengeist kennengelernt», sagte er. «Es ist ein Steinmarder. Er wohnt schon seit dem Sommer bei uns unter dem Dach. Und er stiehlt gern Brot aus der Küche.» Herr Sutter fragte: «Und wer von euch hat sich gestern am meisten gefürchtet?» Alle schauten zu Tim. Doch Tim grinste nur. «Jonas», sagte er. «Er hat auf der Treppe zweimal nach hinten geschaut.»
""",
A("Lies die Geschichte. Wähle die richtige Antwort.", """
Warum gab es in der Hütte nur Kerzen?
* Die Hütte hatte keinen Strom.
- Die Kinder wollten es gemütlich haben.
- Die Lampen waren kaputt.

Wer hat die Geschichte vom Hüttengeist erzählt?
* der Hüttenwart
- Herr Sutter
- Jonas

Wer wachte in der Nacht zuerst auf?
* Elif
- Mira
- Tim
- Jonas

Welche Hinweise fanden die Kinder auf dem Dachboden?
* Spuren mit fünf Zehen
* ein angebissenes Stück Brot
* einen umgefallenen Besen
- ein weisses Tuch

Was war der «Hüttengeist» in Wirklichkeit?
* ein Steinmarder
- eine Katze
- eine Maus
- der Hüttenwart

Woran merkt man, dass auch Jonas ein wenig Angst hatte?
* Er sah sich auf der Treppe zweimal um.
* Seine Stimme zitterte.
- Er zog sich die Decke über den Kopf.
- Er weinte.

Warum grinst Tim am Schluss?
* Er hat bemerkt, dass auch Jonas Angst hatte.
- Er hat den Marder gefangen.
- Er hat in der Nacht gar nichts gehört.
"""),
RF("""
R: Die Klasse 5b verbrachte zwei Tage in der Hütte.
F: Die vier Kinder schliefen im Keller.
R: In der Hütte gab es einen grossen Holzofen.
F: Tim nahm die Stirnlampe und ging voraus.
R: Der Marder floh durch ein Loch im Dach.
F: Der Marder wohnt erst seit einer Woche in der Hütte.
R: Der Marder stiehlt gern Brot.
"""),
L("""In der Nacht hörte [Elif] ein Kratzen auf dem [Dachboden]. Die Kinder dachten an den [Hüttengeist]. Mit einer [Stirnlampe] schauten sie nach. Sie fanden Spuren und ein angebissenes Stück [Brot]. Am Morgen erklärte der [Hüttenwart], dass ein [Steinmarder] unter dem Dach wohnt.""", "Tim, Keller, Taschenlampe, Fuchs, Herr Sutter"),
)

text("57 Kilometer durch den Berg", """
Wer mit dem Zug von Zürich ins Tessin fährt, fährt mitten durch die Alpen. Früher ging die Reise lange über kurvige Strecken und durch Kehrtunnel den Berg hinauf. Heute geht es viel schneller: Seit dem Jahr 2016 fahren die Züge durch den Gotthard-Basistunnel. Er ist 57 Kilometer lang und damit der längste Eisenbahntunnel der Welt.

Ein «Basistunnel» heisst so, weil er ganz unten am Fuss der Berge gebaut wurde, also an der Basis. Darum müssen die Züge kaum bergauf fahren. Sie können mit bis zu 200 Kilometern pro Stunde durch den Tunnel fahren. Die Fahrt durch den Tunnel dauert nur etwa 20 Minuten. Auch sehr schwere Güterzüge kommen so leichter durch die Alpen. Das ist wichtig, denn viele Waren sollen nicht mit Lastwagen auf der Strasse, sondern mit der Bahn transportiert werden.

Der Bau war eine riesige Arbeit. Er dauerte 17 Jahre. Tausende Arbeiter waren beteiligt. Riesige Tunnelbohrmaschinen frassen sich durch den Fels. Jede war so lang wie vier Fussballfelder hintereinander. Vorne an der Maschine dreht sich ein Bohrkopf mit scharfen Rollen, der den harten Stein zertrümmert. An manchen Stellen musste auch gesprengt werden.

Tief im Berg war es heiss. Über dem Tunnel liegen an manchen Stellen über 2000 Meter Fels. Dort hatte das Gestein eine Temperatur von über 40 Grad. Grosse Lüftungsanlagen und Kühlmaschinen sorgten dafür, dass die Arbeiter es aushalten konnten.

Im Jahr 2010 kam der grosse Moment: Die Bohrmaschinen, die von Norden und von Süden aufeinander zu gebohrt hatten, trafen sich mitten im Berg. Die Abweichung war winzig: nur wenige Zentimeter. Die Arbeiter jubelten und lagen sich in den Armen.

Der Tunnel besteht übrigens aus zwei getrennten Röhren, eine für jede Fahrtrichtung. Alle paar hundert Meter gibt es Querstollen, die die beiden Röhren verbinden. Bei einem Unfall können sich die Reisenden so in die andere Röhre retten. Im Sommer 2023 entgleiste ein Güterzug im Tunnel. Verletzt wurde niemand, aber eine Röhre war stark beschädigt. Über ein Jahr lang mussten viele Züge wieder über die alte Bergstrecke fahren, bis die Reparatur fertig war.
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Warum heisst er «Basistunnel»?
* Er wurde ganz unten am Fuss der Berge gebaut.
- Er ist der erste Tunnel der Schweiz.
- Er führt zu einer Militärbasis.

Wie lange dauert die Fahrt durch den Tunnel ungefähr?
* 20 Minuten
- 2 Stunden
- 5 Minuten

Warum ist der Tunnel für Güterzüge wichtig?
* Waren können mit der Bahn statt mit Lastwagen durch die Alpen.
- Güterzüge dürfen nicht über Brücken fahren.
- Im Tunnel ist es für die Waren kühler.

Warum brauchte man beim Bau Kühlmaschinen?
* Das Gestein tief im Berg war über 40 Grad heiss.
- Die Bohrmaschinen brauchten Eis.
- Im Tunnel lag Schnee.

Wozu gibt es die Querstollen?
* Damit sich Reisende bei einem Unfall in die andere Röhre retten können.
- Damit die Züge wenden können.
- Damit Licht in den Tunnel kommt.

Was zeigt die winzige Abweichung im Jahr 2010?
* Die Arbeiter haben sehr genau gearbeitet.
- Die Maschinen waren zu langsam.
- Der Tunnel ist schief.
"""),
RF("""
R: Der Gotthard-Basistunnel ist der längste Eisenbahntunnel der Welt.
F: Der Tunnel wurde im Jahr 2006 eröffnet.
R: Eine Tunnelbohrmaschine war so lang wie vier Fussballfelder.
F: Im Tunnel gibt es nur eine Röhre für beide Richtungen.
R: Die Bohrmaschinen bohrten von Norden und von Süden aufeinander zu.
F: Beim Unfall 2023 wurden viele Menschen verletzt.
R: Nach dem Unfall fuhren viele Züge wieder über die Bergstrecke.
"""),
E("""
Wie lang ist der Tunnel in Kilometern? = 57
Wie viele Jahre dauerte der Bau? = 17
In welchem Jahr trafen sich die Bohrmaschinen? = 2010
Seit welchem Jahr fahren die Züge durch den Tunnel? = 2016
In welchem Jahr entgleiste der Güterzug? = 2023
"""),
)

# ───────────── ★★★ ─────────────
text("Vier Menschen fliegen um den Mond", """
Am 1. April 2026 bebte in Florida in den USA der Boden. Die riesige Rakete SLS hob mit einem gewaltigen Donnern ab. Ganz oben auf der Spitze sass die Raumkapsel Orion mit vier Menschen an Bord. Ihr Ziel: der Mond. Zum ersten Mal seit über 50 Jahren flogen wieder Menschen zum Mond. Das letzte Mal war das im Jahr 1972 gewesen, bei der Mission Apollo 17.

Die Mission hiess Artemis II. An Bord waren drei Astronauten und eine Astronautin: Kommandant Reid Wiseman, Pilot Victor Glover und Christina Koch aus den USA sowie Jeremy Hansen aus Kanada. Drei von ihnen schrieben Geschichte: Christina Koch war die erste Frau, Victor Glover der erste schwarze Mensch und Jeremy Hansen der erste Nicht-Amerikaner, der je zum Mond flog.

Artemis II sollte nicht auf dem Mond landen. Die Kapsel flog um den Mond herum und kehrte dann zur Erde zurück. Das klingt vielleicht weniger spannend als eine Landung. Doch die Mission war ein wichtiger Test. Die Fachleute wollten wissen, ob die Kapsel Orion sicher genug ist, damit später Menschen damit auf dem Mond landen können. Die Crew prüfte darum alles genau: die Luft zum Atmen, die Steuerung, die Raumanzüge und was zu tun ist, wenn etwas schiefgeht.

Am 6. April flog Orion an der Rückseite des Mondes vorbei. Die Astronauten kamen der Mondoberfläche dabei bis auf etwa 6500 Kilometer nahe. Sie sahen Teile des Mondes, die man von der Erde aus nie sehen kann. Und sie erlebten, wie die Erde hinter dem Mond auf- und unterging. Über 7000 Fotos schossen sie vom Mond. An ihrem weitesten Punkt waren sie über 406'000 Kilometer von der Erde entfernt. Noch nie waren Menschen so weit von der Erde weg gewesen. Damit brachen sie einen Rekord, den die Mission Apollo 13 im Jahr 1970 aufgestellt hatte.

Die Rückkehr war der gefährlichste Teil. Mit riesiger Geschwindigkeit tauchte die Kapsel in die Lufthülle der Erde ein. Dabei wurde der Hitzeschild an der Unterseite glühend heiss, fast 3000 Grad. Er schützte die Crew vor der Hitze. Danach öffneten sich grosse Fallschirme. Am 10. April landete die Kapsel im Pazifik vor der Küste von Kalifornien. Nach fast zehn Tagen im All waren die vier wieder sicher auf der Erde.

Der nächste Schritt ist schon geplant: Mit weiteren Artemis-Missionen sollen wieder Menschen auf dem Mond landen. Irgendwann möchte man dort sogar eine Station bauen, in der Astronautinnen und Astronauten längere Zeit leben können. Und vielleicht wird der Mond einmal zur Zwischenstation für eine Reise zum Mars.
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Wann flogen zuletzt Menschen zum Mond, bevor Artemis II startete?
* 1972
- 2002
- 1950

Warum ist Jeremy Hansen besonders?
* Er ist der erste Nicht-Amerikaner, der zum Mond flog.
- Er ist der jüngste Astronaut der Welt.
- Er war der Kommandant.

Warum landete Artemis II nicht auf dem Mond?
* Die Mission war ein Test für spätere Landungen.
- Die Kapsel hatte keinen Treibstoff mehr.
- Der Mond war zu weit weg.

Was sahen die Astronauten, das man von der Erde aus nie sieht?
* Teile der Rückseite des Mondes
- die Sonne
- die Sterne

Welchen Rekord brachen sie?
* Noch nie waren Menschen so weit von der Erde entfernt.
- Sie flogen am schnellsten zum Mars.
- Sie waren am längsten im All.

Wozu dient der Hitzeschild?
* Er schützt die Crew bei der Rückkehr vor der grossen Hitze.
- Er wärmt die Kapsel im kalten All.
- Er bremst die Kapsel auf dem Mond.

Was ist mit «Zwischenstation» im letzten Abschnitt gemeint?
* ein Ort, an dem man auf einer langen Reise Halt macht
- eine Bahnstation auf dem Mond
- das Ende einer Reise
"""),
P("""
Reid Wiseman = Kommandant
Victor Glover = Pilot
Christina Koch = erste Frau beim Mond
Jeremy Hansen = Astronaut aus Kanada
SLS = Rakete
Orion = Raumkapsel
"""),
RF("""
R: Die Rakete startete in Florida.
F: An Bord waren vier Frauen.
R: Die Kapsel flog um den Mond herum.
F: Die Astronauten kamen dem Mond bis auf 65 Kilometer nahe.
R: Die Astronauten machten über 7000 Fotos vom Mond.
F: Den alten Rekord hatte Apollo 17 aufgestellt.
R: Die Kapsel landete im Pazifik.
F: Die Mission dauerte fast zehn Wochen.
"""),
L("""Artemis II startete am 1. [April] 2026. Die Kapsel [Orion] flog mit vier Menschen um den Mond. Die Mission war ein [Test] für spätere Landungen. Die Crew war über 406'000 Kilometer von der [Erde] entfernt. Bei der Rückkehr schützte der [Hitzeschild] die Crew. Grosse [Fallschirme] bremsten die Kapsel, bevor sie im [Pazifik] landete.""", "Mai, Apollo, Atlantik, Mond, Raketen"),
)

text("Kann ein Computer denken?", """
«Schreib mir eine Geschichte über einen Drachen, der Angst vor Mäusen hat!» Ein paar Sekunden später erscheint auf dem Bildschirm eine lustige Geschichte. Geschrieben hat sie kein Mensch, sondern ein Computerprogramm: ein Chatbot. Solche Programme gehören zur Künstlichen Intelligenz, kurz KI. Seit einigen Jahren werden sie immer besser, und viele Menschen benutzen sie jeden Tag.

Aber wie funktioniert so ein Chatbot? Er wurde mit riesigen Mengen an Texten trainiert: mit Büchern, Zeitungsartikeln und Webseiten. Dabei hat das Programm gelernt, welche Wörter oft zusammen vorkommen und wie Sätze aufgebaut sind. Wenn man ihm eine Frage stellt, berechnet es Wort für Wort, welche Antwort am besten passen könnte. Das geht so schnell, dass es wirkt, als würde der Computer nachdenken wie ein Mensch.

KI kann vieles: Texte zusammenfassen, Fragen beantworten, beim Üben von Französischwörtern helfen oder Bilder erstellen. Ärztinnen und Ärzte nutzen KI, um auf Röntgenbildern Krankheiten zu entdecken. Und in manchen Autos hilft KI dabei, Verkehrsschilder zu erkennen.

Doch eine KI macht auch Fehler, und zwar manchmal ziemlich überzeugend. Sie kann eine Antwort geben, die völlig sicher klingt, aber falsch ist. Fachleute sagen dann, die KI habe «halluziniert». Die KI weiss nämlich nicht wirklich, was wahr ist. Sie hat auch keine Gefühle, auch wenn sie freundlich schreibt. Darum ist es wichtig, Informationen von einer KI immer zu überprüfen, zum Beispiel in einem Buch oder auf einer vertrauenswürdigen Webseite.

Es gibt noch weitere Dinge, auf die man achten sollte. Persönliche Daten wie den eigenen Namen, die Adresse oder Fotos gibt man einer KI besser nicht. Und mit KI können auch falsche Bilder und Videos hergestellt werden, die echt aussehen. Man nennt sie «Deepfakes». Nicht alles, was man im Internet sieht, ist also wirklich passiert.

Auch in der Schule wird über KI diskutiert. Darf man seine Hausaufgaben von einer KI schreiben lassen? Die meisten Lehrpersonen sagen: Nein, denn dann lernt man nichts. Wer aber die KI benutzt, um sich etwas erklären zu lassen, und danach selber denkt, kann viel profitieren. Eine Schülerin sagte es so: «Die KI ist wie ein Taschenrechner für Wörter. Er ist praktisch, aber rechnen muss ich trotzdem selber können.»
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Womit wurde ein Chatbot trainiert?
* mit riesigen Mengen an Texten
- mit Fotos von Menschen
- mit Musik

Wie entsteht die Antwort eines Chatbots?
* Das Programm berechnet Wort für Wort, was am besten passen könnte.
- Ein Mensch schreibt die Antwort ganz schnell.
- Das Programm schaut die Antwort in einem Wörterbuch nach.

Was bedeutet es, wenn eine KI «halluziniert»?
* Sie gibt eine falsche Antwort, die sicher klingt.
- Sie wird müde und langsam.
- Sie zeichnet ein Bild.

Was sind «Deepfakes»?
* falsche Bilder und Videos, die echt aussehen
- besonders tiefe Töne
- geheime Passwörter

Was soll man einer KI besser nicht geben?
* den eigenen Namen und die Adresse
* eigene Fotos
- eine Frage zu Dinosauriern
- eine Rechnung

Was meint die Schülerin mit «Taschenrechner für Wörter»?
* Die KI ist ein praktisches Werkzeug, aber man muss selber denken können.
- Die KI kann nur rechnen.
- Man soll keine Taschenrechner mehr benutzen.

Welcher Titel passt am besten zum vierten Abschnitt?
* KI macht auch Fehler
- KI hilft Ärzten
- So wird KI trainiert
"""),
RF("""
R: Ein Chatbot ist ein Computerprogramm.
F: Ein Chatbot hat echte Gefühle.
R: Ärztinnen und Ärzte nutzen KI bei Röntgenbildern.
F: Eine KI weiss immer, was wahr ist.
R: Man sollte Informationen von einer KI überprüfen.
F: Die meisten Lehrpersonen finden es gut, wenn die KI die Hausaufgaben schreibt.
R: Mit KI kann man falsche Videos herstellen, die echt aussehen.
"""),
A("Was ist klug? Wende an, was du im Text gelernt hast.", """
Lea fragt eine KI nach dem Geburtsjahr eines Forschers für ihren Vortrag. Was sollte sie tun?
* Die Zahl in einem Buch oder auf einer vertrauenswürdigen Webseite überprüfen.
- Die Zahl sofort übernehmen, die KI irrt sich nie.
- Den Vortrag absagen.

Ein Chatbot fragt Noah nach seiner Adresse. Was macht Noah?
* Er gibt sie nicht an.
- Er schreibt die Adresse seiner Grosseltern.
- Er schickt ein Foto von seinem Haus.

Mia sieht ein Video, in dem ein Fussballstar etwas sehr Seltsames sagt. Was macht sie?
* Sie denkt daran, dass es ein Deepfake sein könnte, und prüft es.
- Sie schickt es sofort allen weiter.
- Sie glaubt es, weil es echt aussieht.

Elias soll einen Aufsatz schreiben. Wie hilft ihm eine KI, ohne dass er nichts lernt?
* Er lässt sich etwas erklären und schreibt den Aufsatz dann selber.
- Er lässt die KI den ganzen Aufsatz schreiben.
- Er kopiert einen Aufsatz aus dem Internet.
"""),
)

text("Wie viel Bildschirm ist genug?", """
*Die Schülerzeitung «Pausenplatz» hat zwei Kinder aus der 6. Klasse zu einem Streitgespräch eingeladen. Selina findet, dass Kinder mehr Bildschirmzeit haben sollten. Ben findet, dass es eher weniger sein sollte.*

**Pausenplatz:** Selina, wie viel Zeit verbringst du am Tag mit Handy, Tablet und Konsole?
**Selina:** Unter der Woche darf ich eine Stunde, am Wochenende zwei. Das ist viel zu wenig! Meine Freundinnen chatten am Abend, und ich bin dann nicht dabei. Am nächsten Tag weiss ich nicht, worüber alle reden.
**Ben:** Ich verstehe das. Aber man kann sich doch auch draussen treffen. Wenn alle nur chatten, sieht man sich ja gar nicht mehr richtig.
**Selina:** Es ist nicht nur Chatten. Ich schaue auch Erklärvideos, wenn ich in Mathe etwas nicht verstehe. Und beim Gamen lerne ich, mit anderen zusammenzuarbeiten. In unserem Team muss jeder seine Aufgabe erfüllen, sonst verlieren wir.
**Ben:** Das stimmt schon. Aber viele Spiele und Apps sind extra so gemacht, dass man nicht mehr aufhören will. Es gibt immer noch ein Level, noch eine Belohnung, noch ein Video. Bei mir war das so: Ich habe einmal am Sonntag fünf Stunden gegamt. Am Abend hatte ich Kopfweh und war total schlecht gelaunt.
**Pausenplatz:** Was sagen denn die Fachleute?
**Ben:** Meine Mutter ist Kinderärztin. Sie sagt, dass Kinder genug Schlaf und Bewegung brauchen. Das helle Licht der Bildschirme kann das Einschlafen schwieriger machen. Darum soll man eine Stunde vor dem Schlafen kein Handy mehr benutzen.
**Selina:** Das finde ich auch gut. Bei uns liegen alle Handys in der Nacht in der Küche, auch das von meinem Vater. Aber ich finde, Kinder sollten selber mitbestimmen dürfen. Wir sind ja nicht mehr klein.
**Pausenplatz:** Habt ihr eine Idee, wie man das regeln könnte?
**Selina:** Eine Familien-Abmachung! Alle setzen sich zusammen und schreiben auf, was gilt. Auch die Eltern müssen sich daran halten. Mein Vater schaut beim Znacht nämlich auch immer aufs Handy.
**Ben:** Da bin ich einverstanden. Und ich habe noch einen Tipp: Zuerst Hausaufgaben und draussen spielen, dann Bildschirm. So hat man kein schlechtes Gewissen, wenn man gamet.
**Pausenplatz:** Also seid ihr euch am Schluss doch einig?
**Selina** (lacht): In einigen Punkten schon. Aber eine Stunde ist trotzdem zu wenig!
""",
A("Wer sagt das im Gespräch?", """
«Man kann sich doch auch draussen treffen.»
* Ben
- Selina

«Beim Gamen lerne ich, mit anderen zusammenzuarbeiten.»
* Selina
- Ben

«Viele Spiele sind extra so gemacht, dass man nicht mehr aufhören will.»
* Ben
- Selina

«Kinder sollten selber mitbestimmen dürfen.»
* Selina
- Ben

«Zuerst Hausaufgaben und draussen spielen, dann Bildschirm.»
* Ben
- Selina
""", fest=True),
A("Lies das Gespräch. Wähle die richtige Antwort.", """
Warum findet Selina eine Stunde zu wenig?
* Sie verpasst, wenn ihre Freundinnen am Abend chatten.
- Ihre Hausaufgaben dauern so lange.
- Ihr Bruder braucht das Tablet.

Was passierte, als Ben fünf Stunden gamte?
* Er hatte Kopfweh und war schlecht gelaunt.
- Er gewann ein Turnier.
- Er schlief sofort ein.

Warum soll man vor dem Schlafen kein Handy benutzen?
* Das helle Licht kann das Einschlafen schwieriger machen.
- Das Handy braucht dann zu viel Strom.
- Die Eltern wollen auch schlafen.

Worin sind sich Selina und Ben einig?
* Eine Familien-Abmachung ist eine gute Idee.
* Vor dem Schlafen gehört das Handy weg.
- Eine Stunde Bildschirmzeit ist genug.
- Gamen ist immer schlecht.

Warum erzählt Selina, dass ihr Vater beim Znacht aufs Handy schaut?
* Sie will zeigen, dass sich auch Erwachsene an Regeln halten sollen.
- Sie will ihren Vater loben.
- Sie erzählt, was es zum Znacht gab.

Was ist ein Streitgespräch?
* Zwei Personen mit verschiedenen Meinungen tauschen ihre Gründe aus.
- Zwei Personen schreien sich an.
- Eine Person erzählt eine Geschichte.
"""),
RF("""
R: Selina darf am Wochenende zwei Stunden Bildschirmzeit haben.
F: Ben und Selina gehen in die 4. Klasse.
R: Bens Mutter ist Kinderärztin.
F: Bei Selina liegen die Handys in der Nacht im Schlafzimmer.
R: Selina schaut Erklärvideos für Mathe.
F: Am Schluss findet Selina, eine Stunde sei genug.
""", auftrag="Lies das Gespräch genau. Richtig oder falsch?"),
E("""
Wie heisst die Schülerzeitung? = Pausenplatz
In welchem Raum liegen bei Selina die Handys in der Nacht? = Küche | in der Küche | die Küche
Wie viele Stunden hat Ben an einem Sonntag gegamt? = 5 | fünf
""", auftrag="Schreibe die Antwort. Du findest sie im Gespräch."),
)

text("Eine Plastikflasche auf Weltreise", """
Hallo, ich bin eine Plastikflasche. Vor einem Jahr war ich noch voller Eistee und stand in einem Kühlregal. Dann kaufte mich jemand, trank mich leer und warf mich nicht in den Abfalleimer, sondern einfach ins Gras am Ufer eines Flusses. Beim nächsten Regen spülte mich das Wasser in den Fluss. So begann meine lange Reise.

Ich trieb an Dörfern und Städten vorbei, bis ich ins Meer gelangte. Dort war ich nicht allein. Forschende schätzen, dass jedes Jahr mehrere Millionen Tonnen Plastik in die Meere gelangen. Ein grosser Teil davon kommt über Flüsse ins Meer. Säcke, Verpackungen, Fischernetze, Zahnbürsten, Spielzeug: Das alles treibt mit mir in den Wellen.

Meeresströmungen trugen mich weit hinaus. Mitten im Pazifik kam ich in einen riesigen Wirbel. Dort sammelt sich so viel Plastik, dass man vom «Müllstrudel» spricht. Er ist viele Male grösser als die Schweiz. Man darf ihn sich aber nicht wie eine Insel vorstellen, auf der man laufen kann. Die meisten Teile sind klein und schwimmen knapp unter der Oberfläche.

Das Gefährliche an mir ist: Ich verschwinde nicht. Holz oder Bananenschalen werden von kleinen Lebewesen zersetzt. Plastik aber nicht. Sonne, Salzwasser und Wellen machen mich nur brüchig. Ich zerfalle in immer kleinere Stücke, bis man mich kaum mehr sieht. Diese winzigen Teilchen nennt man Mikroplastik. Bis eine Flasche wie ich ganz zerfallen ist, dauert es wahrscheinlich Hunderte von Jahren.

Für die Tiere im Meer bin ich eine Gefahr. Schildkröten verwechseln Plastiksäcke mit Quallen, ihrer Lieblingsspeise. Seevögel picken bunte Plastikstücke auf, weil sie sie für Futter halten. Mit einem Bauch voller Plastik fühlen sie sich satt, obwohl sie nichts Nahrhaftes gefressen haben, und verhungern. Robben und Delfine verfangen sich in alten Fischernetzen. Und das Mikroplastik wird von Muscheln und Fischen aufgenommen. So kann es sogar wieder auf unseren Tellern landen.

Es gibt aber auch Menschen, die etwas dagegen tun. Freiwillige sammeln an Stränden und Flussufern Abfall ein, auch in der Schweiz am Rhein oder an den Seen. Organisationen bauen Sperren, die Plastik in Flüssen auffangen, bevor es ins Meer gelangt. Und jeder kann helfen: Abfall richtig entsorgen, PET-Flaschen ins Recycling bringen, eine Trinkflasche benutzen, die man immer wieder auffüllen kann.

Ich hätte meine Reise gerne anders gemacht. In der Schweiz werden die meisten PET-Flaschen gesammelt und wiederverwertet. Aus mir hätte eine neue Flasche oder sogar ein Pullover aus Fleece werden können. Stattdessen treibe ich jetzt im Meer. Bitte sorgt dafür, dass es meinen Schwestern besser geht!
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Wer erzählt diesen Text?
* eine Plastikflasche
- eine Schildkröte
- ein Forscher

Wie kam die Flasche in den Fluss?
* Der Regen spülte sie vom Ufer in den Fluss.
- Ein Fischer warf sie ins Wasser.
- Sie fiel von einem Schiff.

Wie muss man sich den «Müllstrudel» vorstellen?
* viele kleine Teile knapp unter der Wasseroberfläche
- eine feste Insel aus Plastik, auf der man laufen kann
- ein Berg aus Abfall am Strand

Was ist Mikroplastik?
* winzige Plastikteilchen
- besonders leichtes Plastik
- Plastik aus der Mikrowelle

Warum fressen Schildkröten Plastiksäcke?
* Sie verwechseln sie mit Quallen.
- Sie mögen den Geschmack.
- Sie wollen das Meer putzen.

Warum verhungern manche Seevögel, obwohl ihr Bauch voll ist?
* Ihr Bauch ist voller Plastik, das nicht nährt.
- Sie finden keinen Platz zum Schlafen.
- Sie fressen zu viele Fische.

Was meint die Flasche mit «meinen Schwestern»?
* andere Plastikflaschen
- ihre Familie im Kühlregal
- die Schildkröten

Was möchte der Text vor allem erreichen?
* Wir sollen Plastik richtig entsorgen und wiederverwerten.
- Wir sollen nie mehr Eistee trinken.
- Wir sollen Ferien am Meer machen.
"""),
RF("""
R: In der Flasche war früher Eistee.
F: Plastik wird wie Bananenschalen von kleinen Lebewesen zersetzt.
R: Ein grosser Teil des Plastiks kommt über Flüsse ins Meer.
F: Der Müllstrudel liegt mitten im Atlantik.
R: Mikroplastik kann über Fische auf unsere Teller kommen.
F: In der Schweiz wird kaum eine PET-Flasche gesammelt.
R: Aus PET-Flaschen kann man Pullover herstellen.
"""),
L("""Plastik [zerfällt] im Meer in immer kleinere Stücke, aber es verschwindet nicht. Die winzigen Teilchen heissen [Mikroplastik]. Schildkröten verwechseln Plastiksäcke mit [Quallen]. Robben und Delfine verfangen sich in alten [Fischernetzen]. Helfen kann man, wenn man PET-Flaschen ins [Recycling] bringt und eine [Trinkflasche] immer wieder auffüllt.""", "Makroplastik, Fischen, Sand, Kompost"),
)

text("Saurier im Aargau", """
Vor etwa 210 Millionen Jahren sah die Schweiz ganz anders aus als heute. Es gab keine Alpen und keine Seen. Das Land lag viel näher am Äquator, und es war heiss und trocken. Durch die Landschaft zogen grosse, langhalsige Tiere: die Plateosaurier. Sie gehörten zu den frühen Dinosauriern.

Dass wir das wissen, verdanken wir einer Tongrube in Frick im Kanton Aargau. Dort wird seit vielen Jahrzehnten Ton abgebaut, ein Rohstoff für Ziegel. Immer wieder stiessen die Arbeiter dabei auf Knochen. Inzwischen hat man in Frick so viele Plateosaurier gefunden wie fast nirgendwo sonst auf der Welt. Viele Fundstücke kann man heute im Sauriermuseum in Frick bestaunen.

Der Plateosaurus war fünf bis zehn Meter lang, so lang wie ein grosses Auto oder sogar ein Bus. Er hatte einen langen Hals, einen kleinen Kopf und einen kräftigen Schwanz. Meist lief er auf den Hinterbeinen. Mit seinen Vorderbeinen, die starke Krallen hatten, konnte er Äste zu sich heranziehen. Er war ein Pflanzenfresser und ernährte sich von Farnen, Schachtelhalmen und Blättern.

Warum liegen in Frick so viele Skelette? Die Forschenden haben eine Erklärung. Die Landschaft war damals von Schlammlöchern durchzogen. Die schweren Plateosaurier sanken darin ein und blieben stecken. Weil sie sich nicht mehr befreien konnten, starben sie. Später wurde der Schlamm zu Ton, und die Knochen blieben darin über Millionen von Jahren erhalten.

Aus Knochen werden Fossilien, wenn sie schnell von Schlamm oder Sand bedeckt werden. Dann können sie nicht verrotten und werden nicht von anderen Tieren gefressen. Über sehr lange Zeit lagern sich darin Mineralien ab, und die Knochen werden hart wie Stein.

In der Tongrube Frick wurden nicht nur Pflanzenfresser gefunden. Forschende haben dort auch das Skelett eines Raubsauriers entdeckt. Er war etwa drei Meter lang und gehört zu den ältesten Raubsauriern, die man in Europa kennt.

Die Arbeit der Fachleute ist sehr aufwendig. Wenn ein Knochen entdeckt wird, wird er vorsichtig mit Pinsel, Spachtel und kleinen Hämmern freigelegt. Oft packt man ihn in Gips ein, damit er beim Transport nicht zerbricht. Im Labor wird er dann gereinigt und genau untersucht. Für ein einziges Skelett braucht man oft mehrere Monate oder sogar Jahre. Und wer weiss: Vielleicht wartet in der Tongrube noch ein Saurier, den bisher niemand kennt.
""",
A("Lies den Text. Wähle die richtige Antwort.", """
Wie sah die Schweiz vor etwa 210 Millionen Jahren aus?
* Es war heiss und trocken, und es gab keine Alpen.
- Alles war von Eis bedeckt.
- Sie sah fast aus wie heute.

Wozu braucht man den Ton aus der Grube in Frick?
* für Ziegel
- für Schokolade
- für Glas

Was frass der Plateosaurus?
* Farne
* Schachtelhalme
* Blätter
- kleine Tiere

Warum findet man in Frick so viele Skelette?
* Die Saurier blieben in Schlammlöchern stecken und starben dort.
- Menschen haben dort einen Saurierfriedhof angelegt.
- Ein Vulkan hat alle Saurier auf einmal getötet.

Warum werden manche Knochen zu Fossilien?
* Sie werden schnell von Schlamm oder Sand bedeckt.
- Sie liegen lange in der Sonne.
- Sie werden von Tieren vergraben.

Warum packt man einen Knochen in Gips ein?
* Damit er beim Transport nicht zerbricht.
- Damit er schöner aussieht.
- Damit er schneller trocknet.

Was denkt der Autor über die Arbeit der Fachleute?
* Sie ist aufwendig, aber spannend.
- Sie ist einfach und schnell.
- Sie ist langweilig und unnötig.
"""),
R("""
Ein Plateosaurier sinkt in ein Schlammloch ein.
Der Saurier stirbt, weil er sich nicht befreien kann.
Schlamm bedeckt die Knochen.
Über Millionen Jahre werden die Knochen hart wie Stein.
Arbeiter stossen in der Tongrube auf Knochen.
Fachleute legen die Knochen mit Pinsel und Spachtel frei.
Im Labor wird das Skelett untersucht.
""", auftrag="Vom Saurier zum Museum: Bring die Schritte in die richtige Reihenfolge."),
RF("""
R: Der Plateosaurus lief meistens auf den Hinterbeinen.
F: Der Plateosaurus hatte einen grossen Kopf und einen kurzen Hals.
R: Frick liegt im Kanton Aargau.
F: In Frick wurden nur Pflanzenfresser gefunden.
R: Für ein einziges Skelett braucht man oft Monate oder Jahre.
F: Vor 210 Millionen Jahren gab es in der Schweiz schon die Alpen.
"""),
E("""
In welchem Kanton liegt Frick? = Aargau
Vor wie vielen Millionen Jahren lebte der Plateosaurus etwa? = 210
Wie lang war der Raubsaurier aus Frick ungefähr (in Metern)? = 3 | drei
"""),
)

text("Das Rätsel um die goldene Gämse", """
Im Ortsmuseum von Steinbach herrschte grosse Aufregung. Die «Goldene Gämse» war verschwunden, eine kleine Figur aus vergoldetem Holz. Sie war über 300 Jahre alt und das wertvollste Stück des Museums. Als die Museumsleiterin Frau Brunner um acht Uhr ins Museum kam, war die Glasvitrine leer. Sie rief sofort die Polizei. Zufällig war an diesem Morgen auch die Klasse von Zoe und Malik im Museum, denn sie hatten einen Ausflug geplant. Die beiden waren bekannt dafür, dass sie gerne Rätsel lösten.

Kommissar Frei befragte alle, die am Vortag im Museum gewesen waren. Es waren drei Personen.

Der Hauswart, Herr Oertli, sagte: «Ich habe um 17 Uhr die Vitrinen geputzt. Da war die Gämse noch da. Um 18 Uhr habe ich alle Türen abgeschlossen und bin nach Hause gegangen.»

Die junge Praktikantin, Frau Gerber, sagte: «Ich habe bis 17.30 Uhr Bilder für die neue Ausstellung aufgehängt. Danach habe ich den Bus um 17.45 Uhr genommen. Hier ist noch mein Billett.» Sie zeigte ein zerknittertes Billett, auf dem 17.45 Uhr stand.

Der Besucher, Herr Kaufmann, sammelt alte Figuren. Er sagte: «Ich war am Nachmittag hier, um 15 Uhr. Ich habe mir die Gämse angesehen, das stimmt. Sie ist wunderschön. Aber um 16 Uhr bin ich gegangen. Danach war ich den ganzen Abend im Restaurant Löwen.» Der Wirt bestätigte das.

Zoe und Malik sahen sich die Vitrine genau an. Das Schloss war nicht aufgebrochen worden. Jemand musste also einen Schlüssel gehabt haben. Malik fragte Frau Brunner: «Wer hat einen Schlüssel für die Vitrinen?» – «Nur ich und der Hauswart», antwortete sie. «Ich war gestern den ganzen Tag in Zürich an einer Sitzung.»

Zoe entdeckte am Boden vor der Vitrine etwas Glänzendes: ein bisschen goldenen Staub. Daneben war ein feuchter Abdruck einer Schuhsohle mit einem besonderen Muster: kleine Sterne. «Der Abdruck ist noch feucht», sagte Zoe. «Aber es hat doch erst heute Morgen um sieben Uhr angefangen zu regnen. Gestern Abend war es trocken.» Malik nickte langsam. «Dann war jemand nicht gestern Abend an der Vitrine, sondern heute Morgen.»

Kommissar Frei fragte: «Wer war heute Morgen vor acht Uhr im Museum?» Frau Brunner überlegte. «Der Hauswart kommt jeden Morgen um halb acht, um aufzuschliessen.» Alle schauten zu Herrn Oertli. Er trug Gummistiefel. Malik bückte sich und schaute auf die Sohle. Kleine Sterne.

Herr Oertli wurde blass. Dann gab er zu: «Ich wollte die Gämse nicht stehlen. Ich habe sie heute Morgen beim Putzen aus Versehen umgestossen. Dabei ist ein Stück vom Horn abgebrochen. Ich habe mich so geschämt, dass ich sie mitgenommen habe. Ich wollte sie zu Hause reparieren und heimlich zurückbringen.» Er holte die Figur aus seinem Rucksack. Frau Brunner seufzte. «Hätten Sie es mir doch einfach gesagt! Für so etwas gibt es Fachleute, die alte Figuren reparieren.»
""",
A("Lies die Geschichte. Wähle die richtige Antwort.", """
Was ist die «Goldene Gämse»?
* eine alte Figur aus vergoldetem Holz
- ein Gemälde
- eine echte Gämse aus dem Zoo

Was zeigte, dass jemand einen Schlüssel benutzt hatte?
* Das Schloss war nicht aufgebrochen.
- Der Schlüssel lag am Boden.
- Die Vitrine war zerbrochen.

Warum konnte Herr Kaufmann die Vitrine nicht geöffnet haben?
* Er hatte keinen Schlüssel für die Vitrine.
- Er mag keine Gämsen.
- Er war in Zürich.

Warum war der feuchte Schuhabdruck so wichtig?
* Weil es erst am Morgen zu regnen begann, war jemand am Morgen an der Vitrine.
- Weil nur Kinder nasse Schuhe haben.
- Weil der Abdruck sehr gross war.

Woher kam wohl der goldene Staub?
* vom abgebrochenen Horn der Figur
- von Frau Gerbers Bildern
- von Zoes Schuhen

Warum nahm Herr Oertli die Figur mit?
* Er hatte sie beschädigt und schämte sich.
- Er wollte sie verkaufen.
- Ein Sammler hatte ihn dafür bezahlt.

Was meint Frau Brunner mit «Hätten Sie es mir doch einfach gesagt»?
* Ehrlich sein wäre besser gewesen als verstecken.
- Sie wollte die Figur selber reparieren.
- Sie ist froh, dass sie nichts wusste.
"""),
RF("""
R: Die Figur war über 300 Jahre alt.
F: Frau Gerber nahm den Bus um 18.45 Uhr.
R: Herr Kaufmann sammelt alte Figuren.
F: Frau Brunner war am Vortag im Museum.
R: Am Abend vorher war es trocken.
F: Auf der Schuhsohle waren kleine Herzen.
R: Herr Oertli kommt jeden Morgen um halb acht.
"""),
R("""
Herr Kaufmann schaut sich die Gämse an.
Herr Oertli putzt die Vitrinen.
Frau Gerber nimmt den Bus.
Herr Oertli schliesst alle Türen ab.
Es beginnt zu regnen.
Herr Oertli stösst die Gämse um.
Frau Brunner findet die leere Vitrine.
""", auftrag="Was ist wirklich passiert? Bring die Ereignisse in die zeitlich richtige Reihenfolge.", tipp="Achte auf die Uhrzeiten im Text. Der Vortag kommt vor dem Morgen."),
L("""Der [Hauswart] hatte die Gämse am Morgen aus [Versehen] umgestossen. Dabei brach ein Stück vom [Horn] ab. Zoe fand goldenen [Staub] und einen feuchten [Abdruck]. Weil es erst am Morgen zu [regnen] begann, wusste Malik, dass jemand am [Morgen] an der Vitrine war.""", "Sammler, Absicht, Kopf, Abend, schneien"),
)

CUR = TEXTE6
exec(open(pathlib.Path(__file__).with_name('textverstaendnis-ferien-6-texte.py'), encoding='utf-8').read())

# ───────────── Ausgabe ─────────────
def sterne(nr): return 1 if nr <= 7 else 2 if nr <= 14 else 3

def pruefe(p):
    fehler = []
    for t in p["tasks"]:
        if t["typ"] == "auswahl":
            for b in re.split(r"\n\s*\n", t["fragen"]):
                L_ = [l for l in b.split("\n") if l.strip()]
                if not any(l.startswith("*") for l in L_) or sum(1 for l in L_ if l[:1] in "*-") < 2: fehler.append("auswahl: " + L_[0])
                if sum(1 for l in L_ if l[:1] not in "*-") != 1: fehler.append("auswahl Frage: " + L_[0])
        if t["typ"] == "richtigfalsch":
            for l in t["aussagen"].split("\n"):
                if not re.match(r"^[RF]: .+", l): fehler.append("rf: " + l)
        if t["typ"] == "reihenfolge":
            z = t["teile"].split("\n")
            if len(set(z)) != len(z): fehler.append("reihenfolge doppelt")
        if t["typ"] == "eingabe":
            for l in t["fragen"].split("\n"):
                if l.count("=") != 1: fehler.append("eingabe '=': " + l)
        if t["typ"] == "lueckentext":
            g = re.findall(r"\[([^\]]+)\]", t["text"])
            ex = [x.strip() for x in t["extra"].split(",")]
            if set(g) & set(ex): fehler.append("extra = Lösung: " + str(set(g) & set(ex)))
            if len(set(g)) != len(g): fehler.append("Lücke doppelt")
    return fehler

def main():
    assert len(TEXTE) == 20 and len(TEXTE6) == 20, (len(TEXTE), len(TEXTE6))
    out, alle_fehler = [], []
    for satz, prefix, klasse in [(TEXTE, "pub-lesen-ferien-", "5. Klasse"), (TEXTE6, "pub-lesen-ferien6-", "6. Klasse")]:
        teil = []
        for i, (titel, lese, tasks) in enumerate(satz, 1):
            ts = [dict(t, lesetext=lese) for t in tasks]
            p = {"id": f"{prefix}{i}", "name": "Textverständnis", "fach": FACH, "stufe": klasse,
                 "sterne": sterne(i), "lohn": 2, "thema": f"Text {i}: {titel}", "tasks": ts}
            f = pruefe(p)
            if f: alle_fehler += [f"{klasse} Text {i}: {x}" for x in f]
            woerter = len(re.findall(r"\w+", lese))
            print(f"{klasse[0]} {i:2d} {'★' * sterne(i):3s} {woerter:4d} Wörter  {len(ts)} Aufgaben  {titel}")
            teil.append(p)
        out += reversed(teil)  # neueste = weiter hinten: Text 1 kommt zuletzt, damit die Kinder ihn zuerst sehen
    if alle_fehler:
        print("\n".join(alle_fehler)); sys.exit(1)
    src = ZIEL.read_text(encoding="utf-8")
    src = "\n".join(z for z in src.split("\n") if not re.search(r'"id": "pub-lesen-ferien6?-', z))
    ende = src.rstrip().rfind("];")
    vor = src[:ende].rstrip()
    if not vor.endswith(","): vor += ","
    neu = ",\n".join(" " + json.dumps(p, ensure_ascii=False) for p in out)
    ZIEL.write_text(vor + "\n" + neu + "\n];\n", encoding="utf-8")
    print("geschrieben:", ZIEL)

if __name__ == "__main__":
    main()
