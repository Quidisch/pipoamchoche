#!/usr/bin/env python3
"""Generator für die Übungsprüfungen «Kopfrechnen» (5. Klasse, Lehrplan 21 AR, MA.1.A.2/3/4, MA.1.B).
Jede Rechnung: (Anzeige mit __, Python-Ausdruck für die Lösung). Lösungen werden hier ausgerechnet und geprüft."""
from fractions import Fraction as F
import json, sys

def zahl(v):
    v = F(v)
    if v.denominator == 1:
        n = int(v); s = str(abs(n))
        if abs(n) >= 10000:
            g = []
            while s: g.insert(0, s[-3:]); s = s[:-3]
            s = "'".join(g)
        return ("-" if n < 0 else "") + s
    d = float(v); s = ("%.2f" % d).rstrip("0").rstrip(".")
    return s.replace(".", ",")

def antw(v):
    v = F(v)
    assert v >= 0, v
    if v.denominator == 1: return str(int(v))
    d = float(v); assert abs(round(d, 2) - d) < 1e-9, v
    return ("%.2f" % d).rstrip("0").rstrip(".").replace(".", ",")

def ev(expr):
    import re as _r
    if _r.fullmatch(r"\d+,\d+", expr): return F(expr.replace(",", "."))
    return eval(expr, {"F": F})

def liste(rows):
    out = []
    for t, *xs in rows:
        assert t.count("__") == len(xs), t
        vals = [antw(ev(x) if isinstance(x, str) else x) for x in xs]
        assert "|" not in t
        out.append(t + " | " + "; ".join(vals))
    return "\n".join(out)

def R(auftrag, rows, tipp=None, fest=False):
    o = {"typ": "rechnen", "auftrag": auftrag}
    if fest: o["fest"] = True
    if tipp: o["tipp"] = tipp
    o["liste"] = liste(rows); return o

def A(auftrag, fragen, tipp=None, fest=False):
    """fragen: [(frage, richtig(list), falsch(list), check-expr or None)]"""
    blocks = []
    for f, ok, bad in fragen:
        blocks.append(f + "\n" + "\n".join(["* " + x for x in ok] + ["- " + x for x in bad]))
    o = {"typ": "auswahl", "auftrag": auftrag}
    if fest: o["fest"] = True
    if tipp: o["tipp"] = tipp
    o["fragen"] = "\n\n".join(blocks); return o

def KETTE(auftrag, ketten, tipp):
    rows = []
    for start, ops in ketten:
        cur = ev(start) if isinstance(start, str) else F(start)
        for k, (op, n) in enumerate(ops):
            nv = F(n.replace(",", ".")) if isinstance(n, str) else F(n)
            cur = cur + nv if op == "+" else cur - nv if op == "−" else cur * nv if op == "·" else cur / nv
            assert cur.denominator == 1 or cur * 100 % 1 == 0, cur
            assert cur >= 0
            left = (zahl(ev(start.replace(",", ".")) if isinstance(start, str) else start) if k == 0 else "…")
            if k == 0: left = start
            rows.append((f"{left} {op} {n} = __", antw(cur)))
    o = {"typ": "rechnen", "fest": True, "auftrag": auftrag, "tipp": tipp}
    o["liste"] = "\n".join(f"{t} | {a}" for t, a in rows); return o

def RF(auftrag, aussagen, tipp=None):
    lines = []
    for txt, wahr in aussagen:
        lines.append(("R: " if wahr else "F: ") + txt)
    o = {"typ": "richtigfalsch", "auftrag": auftrag}
    if tipp: o["tipp"] = tipp
    o["aussagen"] = "\n".join(lines); return o

def P(auftrag, paare, tipp=None):
    o = {"typ": "paare", "auftrag": auftrag}
    if tipp: o["tipp"] = tipp
    o["paare"] = "\n".join(f"{a} = {zahl(ev(b))}" for a, b in paare); return o

def ue(von, wahl, richtig):
    """Überschlag-Frage: prüft, dass die richtige Wahl am nächsten am exakten Wert liegt"""
    exakt = ev(von[1])
    best = min(wahl, key=lambda w: abs(w - exakt))
    assert best == richtig, (von, exakt, best)
    return (f"Ungefähr wie viel gibt {von[0]}?", ["≈ " + zahl(richtig)], ["≈ " + zahl(w) for w in wahl if w != richtig])

def stimmt(t, expr, behauptet):
    return (t, ev(expr) == behauptet)

T_1x1 = "Weisst du ein Ergebnis nicht sofort, nimm eine Nachbaraufgabe: 7 · 8 ist 8 mehr als 6 · 8."
T_10 = "Rechne zuerst ohne die Nullen und hänge sie am Schluss wieder an: 70 · 8 → 7 · 8 = 56 → 560."
T_ERG = "Ergänze in Schritten: zuerst bis zum nächsten Zehner, dann bis zum Hunderter, dann bis zum Tausender."
T_UE = "Runde die Zahlen zuerst auf Zehner, Hunderter oder Tausender und rechne dann im Kopf."
T_VOR = "Suche Zahlen, die zusammen eine runde Zahl geben: 25 · 4 = 100, 58 + 42 = 100."

EX = []

def ex(id_, sterne, thema, tasks):
    EX.append({"id": id_, "test": True, "name": "Kopfrechnen", "fach": "Mathematik", "stufe": "5. Klasse",
               "sterne": sterne, "thema": thema, "tasks": tasks})

# ---------------- ★ ----------------
ex("pub-mathe-kopf-1b", 1, "Einmaleins, Zehnereinmaleins, mal und geteilt durch 10, 100, 1000", [
  R("Einmaleins: Rechne so schnell du kannst.", [(f"{a} · {b} = __", f"{a}*{b}") for a, b in [(6,7),(8,9),(7,7),(4,8),(9,6)]] +
    [(f"{a*b} : {b} = __", f"{a}") for a, b in [(8,7),(6,8),(9,9),(7,6),(4,9)]], T_1x1),
  R("Zehnereinmaleins", [("60 · 7 = __", "420"), ("8 · 90 = __", "720"), ("30 · 40 = __", "1200"), ("500 · 6 = __", "3000"),
     ("490 : 7 = __", "70"), ("3600 : 9 = __", "400"), ("2400 : 60 = __", "40"), ("5600 : 8 = __", "700")], T_10),
  R("Mal und geteilt durch 10, 100 und 1000", [("38 · 10 = __", "380"), ("54 · 100 = __", "5400"), ("7 · 1000 = __", "7000"),
     ("260 : 10 = __", "26"), ("8100 : 100 = __", "81"), ("63'000 : 1000 = __", "63"), ("__ · 100 = 4900", "49"), ("__ : 10 = 72", "720")],
    "Mal 10: Jede Ziffer rutscht eine Stelle nach links. Geteilt durch 10: eine Stelle nach rechts."),
  R("Ergänze bis 1000.", [("400 + __ = 1000", "600"), ("750 + __ = 1000", "250"), ("380 + __ = 1000", "620"),
     ("910 + __ = 1000", "90"), ("645 + __ = 1000", "355"), ("__ + 125 = 1000", "875")], T_ERG),
  R("Addiere und subtrahiere im Kopf.", [("400 + 90 = __", "490"), ("2300 + 700 = __", "3000"), ("5600 − 800 = __", "4800"),
     ("6000 − 1500 = __", "4500"), ("47 + 38 = __", "85"), ("92 − 57 = __", "35"), ("350 + 270 = __", "620"), ("810 − 340 = __", "470")],
    "Zerlege eine Zahl: 47 + 38 = 47 + 30 + 8."),
  R("Verdopple oder halbiere.", [("Das Doppelte von 45: __", "90"), ("Das Doppelte von 260: __", "520"), ("Das Doppelte von 1500: __", "3000"),
     ("Die Hälfte von 84: __", "42"), ("Die Hälfte von 350: __", "175"), ("Die Hälfte von 7000: __", "3500")],
    "Halbiere Zehner und Einer einzeln: Die Hälfte von 84 ist die Hälfte von 80 plus die Hälfte von 4."),
  R("Zähle weiter in Schritten.", [("250, 500, 750, __, __", "1000", "1250"), ("4900, 5000, 5100, __, __", "5200", "5300"),
     ("12'000, 11'000, 10'000, __, __", "9000", "8000"), ("75, 70, 65, __, __", "60", "55")],
    "Schau zuerst, wie gross die Schritte sind und ob es vorwärts oder rückwärts geht."),
  A("Überschlage. Wähle das ungefähre Ergebnis.", [
     ue(("398 + 207", "398+207"), [500, 600, 700, 6000], 600),
     ue(("812 − 495", "812-495"), [200, 300, 400, 1300], 300),
     ue(("49 · 6", "49*6"), [200, 250, 300, 3000], 300)], T_UE),
  R("Rechne im Kopf.", [("Ein Buch kostet 9 Franken. Wie viel kosten 8 Bücher? __ Fr.", "72"),
     ("In einer Packung sind 6 Eier. Wie viele Eier sind in 7 Packungen? __ Eier", "42"),
     ("48 Kinder bilden Gruppen zu 6 Kindern. Wie viele Gruppen gibt es? __ Gruppen", "8"),
     ("Mia hat 1000 Punkte. Sie bekommt noch 350 Punkte dazu. Wie viele Punkte hat sie jetzt? __ Punkte", "1350")],
    "Überlege zuerst: Musst du plus, minus, mal oder geteilt rechnen?", fest=True),
])

ex("pub-mathe-kopf-1a", 1, "Einmaleins, Zehnereinmaleins, Ergänzen und Überschlagen", [
  R("Einmaleins: Rechne so schnell du kannst.", [(f"{a} · {b} = __", f"{a}*{b}") for a, b in [(7,8),(6,9),(8,8),(9,7),(3,8)]] +
    [(f"{a*b} : {b} = __", f"{a}") for a, b in [(8,9),(7,7),(6,6),(9,8),(4,7)]], T_1x1),
  R("Zehnereinmaleins", [("70 · 8 = __", "560"), ("6 · 90 = __", "540"), ("40 · 50 = __", "2000"), ("300 · 7 = __", "2100"),
     ("560 : 7 = __", "80"), ("4200 : 6 = __", "700"), ("3600 : 90 = __", "40"), ("2400 : 8 = __", "300")], T_10),
  R("Mal und geteilt durch 10, 100 und 1000", [("47 · 10 = __", "470"), ("35 · 100 = __", "3500"), ("8 · 1000 = __", "8000"),
     ("620 : 10 = __", "62"), ("9300 : 100 = __", "93"), ("45'000 : 1000 = __", "45"), ("__ · 10 = 860", "86"), ("__ : 100 = 37", "3700")],
    "Mal 10: Jede Ziffer rutscht eine Stelle nach links. Geteilt durch 10: eine Stelle nach rechts."),
  R("Ergänze bis 1000.", [("600 + __ = 1000", "400"), ("850 + __ = 1000", "150"), ("320 + __ = 1000", "680"),
     ("990 + __ = 1000", "10"), ("575 + __ = 1000", "425"), ("__ + 240 = 1000", "760")], T_ERG),
  R("Addiere und subtrahiere im Kopf.", [("500 + 80 = __", "580"), ("3400 + 600 = __", "4000"), ("7200 − 900 = __", "6300"),
     ("5000 − 2500 = __", "2500"), ("56 + 37 = __", "93"), ("83 − 48 = __", "35"), ("460 + 280 = __", "740"), ("720 − 350 = __", "370")],
    "Zerlege eine Zahl: 56 + 37 = 56 + 30 + 7."),
  R("Verdopple oder halbiere.", [("Das Doppelte von 35: __", "70"), ("Das Doppelte von 180: __", "360"), ("Das Doppelte von 2500: __", "5000"),
     ("Die Hälfte von 66: __", "33"), ("Die Hälfte von 450: __", "225"), ("Die Hälfte von 9000: __", "4500")],
    "Halbiere Zehner und Einer einzeln: Die Hälfte von 66 ist die Hälfte von 60 plus die Hälfte von 6."),
  R("Zähle weiter in Schritten.", [("200, 400, 600, __, __", "800", "1000"), ("2800, 2900, 3000, __, __", "3100", "3200"),
     ("25'000, 30'000, 35'000, __, __", "40000", "45000"), ("90, 81, 72, __, __", "63", "54")],
    "Schau zuerst, wie gross die Schritte sind und ob es vorwärts oder rückwärts geht."),
  A("Überschlage. Wähle das ungefähre Ergebnis.", [
     ue(("502 + 297", "502+297"), [700, 800, 900, 8000], 800),
     ue(("697 − 304", "697-304"), [300, 400, 500, 1000], 400),
     ue(("8 · 51", "8*51"), [300, 400, 500, 4000], 400)], T_UE),
  R("Rechne im Kopf.", [("Ein Heft kostet 4 Franken. Wie viel kosten 9 Hefte? __ Fr.", "36"),
     ("In einer Kiste sind 8 Flaschen. Wie viele Flaschen sind in 6 Kisten? __ Flaschen", "48"),
     ("63 Stühle werden in Reihen zu 9 Stühlen gestellt. Wie viele Reihen gibt es? __ Reihen", "7"),
     ("Ein Zug hat 1000 Plätze. 640 Plätze sind besetzt. Wie viele Plätze sind noch frei? __ Plätze", "360")],
    "Überlege zuerst: Musst du plus, minus, mal oder geteilt rechnen?", fest=True),
])

# ---------------- ★★ ----------------
ex("pub-mathe-kopf-2b", 2, "Grosse Zahlen, Rechenvorteile, Umkehraufgaben und Dezimalzahlen", [
  R("Rechne im Kopf mit grossen Zahlen.", [("240'000 + 50'000 = __", "290000"), ("608 + 70 = __", "678"), ("35'000 + 7000 = __", "42000"),
     ("90'000 − 6000 = __", "84000"), ("1'000'000 − 200'000 = __", "800000"), ("4500 + 3700 = __", "8200")],
    "Rechne mit den Tausendern wie mit Einern: 35 Tausend + 7 Tausend = 42 Tausend."),
  R("Ergänze bis 10'000 oder 100'000.", [("6500 + __ = 10'000", "3500"), ("8250 + __ = 10'000", "1750"), ("2900 + __ = 10'000", "7100"),
     ("70'000 + __ = 100'000", "30000"), ("45'000 + __ = 100'000", "55000"), ("__ + 99'000 = 100'000", "1000")], T_ERG),
  R("Multipliziere im Kopf. Zerlege die grössere Zahl.", [("6 · 24 = __", "144"), ("7 · 35 = __", "245"), ("8 · 42 = __", "336"),
     ("4 · 76 = __", "304"), ("9 · 15 = __", "135"), ("3 · 250 = __", "750")],
    "6 · 24 = 6 · 20 + 6 · 4 = 120 + 24."),
  R("Dividiere im Kopf.", [("96 : 4 = __", "24"), ("84 : 6 = __", "14"), ("135 : 5 = __", "27"), ("720 : 8 = __", "90"),
     ("1500 : 3 = __", "500"), ("4800 : 12 = __", "400")],
    "Zerlege die Zahl in Teile, die du gut teilen kannst: 96 : 4 = 80 : 4 + 16 : 4."),
  R("Rechne geschickt.", [("25 · 7 · 4 = __", "700"), ("136 + 58 + 42 = __", "236"), ("5 · 13 · 2 = __", "130"),
     ("74 + 99 = __", "173"), ("8 · 99 = __", "792"), ("365 − 98 = __", "267")],
    T_VOR + " Bei 99 rechnest du mit 100 und korrigierst danach."),
  R("Finde die fehlende Zahl.", [("__ · 8 = 640", "80"), ("7 · __ = 4900", "700"), ("__ : 6 = 90", "540"), ("3600 : __ = 40", "90"),
     ("__ + 370 = 900", "530"), ("1200 − __ = 450", "750")],
    "Rechne mit der Umkehraufgabe: __ · 8 = 640 → 640 : 8."),
  R("Rechne mit Franken und Rappen.", [("2,50 + 3,50 = __", "6"), ("4,80 + 1,30 = __", "6,1"), ("10 − 3,50 = __", "6,5"),
     ("7,60 − 2,40 = __", "5,2"), ("0,75 + 0,25 = __", "1"), ("5 − 1,20 = __", "3,8")],
    "Rechne zuerst die Franken, dann die Rappen: 4,80 + 1,30 = 5 + 1,10."),
  A("Überschlage. Wähle das ungefähre Ergebnis.", [
     ue(("4980 + 3020", "4980+3020"), [7000, 8000, 9000, 80000], 8000),
     ue(("6 · 397", "6*397"), [1800, 2400, 3000, 24000], 2400),
     ue(("3590 : 9", "F(3590,9)"), [40, 300, 400, 500], 400)], T_UE),
  R("Rechne im Kopf.", [("Ein Velo kostet 480 Franken. Lea hat schon 290 Franken gespart. Wie viel fehlt noch? __ Fr.", "190"),
     ("Ein Bus fährt jeden Tag 4-mal 35 km. Wie viele Kilometer sind das an einem Tag? __ km", "140"),
     ("4 Kinder teilen 96 Murmeln gerecht. Wie viele Murmeln bekommt jedes Kind? __ Murmeln", "24"),
     ("Ein Glacé kostet 2,40 Fr. Tim bezahlt mit 5 Franken. Wie viel bekommt er zurück? __ Fr.", "2,6")],
    "Überlege zuerst: Musst du plus, minus, mal oder geteilt rechnen?", fest=True),
])

ex("pub-mathe-kopf-2a", 2, "Grosse Zahlen, geschickt rechnen, Umkehraufgaben und Franken", [
  R("Rechne im Kopf mit grossen Zahlen.", [("320'000 + 38'000 = __", "358000"), ("402 + 90 = __", "492"), ("46'000 + 8000 = __", "54000"),
     ("80'000 − 5000 = __", "75000"), ("1'000'000 − 400'000 = __", "600000"), ("3800 + 2600 = __", "6400")],
    "Rechne mit den Tausendern wie mit Einern: 46 Tausend + 8 Tausend = 54 Tausend."),
  R("Ergänze bis 10'000 oder 100'000.", [("7500 + __ = 10'000", "2500"), ("6750 + __ = 10'000", "3250"), ("4800 + __ = 10'000", "5200"),
     ("60'000 + __ = 100'000", "40000"), ("72'000 + __ = 100'000", "28000"), ("__ + 98'000 = 100'000", "2000")], T_ERG),
  R("Multipliziere im Kopf. Zerlege die grössere Zahl.", [("7 · 23 = __", "161"), ("6 · 45 = __", "270"), ("8 · 34 = __", "272"),
     ("4 · 58 = __", "232"), ("9 · 16 = __", "144"), ("3 · 270 = __", "810")],
    "7 · 23 = 7 · 20 + 7 · 3 = 140 + 21."),
  R("Dividiere im Kopf.", [("78 : 3 = __", "26"), ("92 : 4 = __", "23"), ("125 : 5 = __", "25"), ("630 : 7 = __", "90"),
     ("2800 : 4 = __", "700"), ("3600 : 12 = __", "300")],
    "Zerlege die Zahl in Teile, die du gut teilen kannst: 78 : 3 = 60 : 3 + 18 : 3."),
  R("Rechne geschickt.", [("4 · 9 · 25 = __", "900"), ("247 + 66 + 34 = __", "347"), ("2 · 17 · 5 = __", "170"),
     ("58 + 99 = __", "157"), ("6 · 99 = __", "594"), ("432 − 99 = __", "333")],
    T_VOR + " Bei 99 rechnest du mit 100 und korrigierst danach."),
  R("Finde die fehlende Zahl.", [("__ · 9 = 450", "50"), ("6 · __ = 4200", "700"), ("__ : 8 = 70", "560"), ("2700 : __ = 30", "90"),
     ("__ + 450 = 1000", "550"), ("1500 − __ = 820", "680")],
    "Rechne mit der Umkehraufgabe: __ · 9 = 450 → 450 : 9."),
  R("Rechne mit Franken und Rappen.", [("1,50 + 2,50 = __", "4"), ("3,70 + 2,60 = __", "6,3"), ("10 − 4,50 = __", "5,5"),
     ("8,90 − 3,40 = __", "5,5"), ("0,60 + 0,40 = __", "1"), ("5 − 2,30 = __", "2,7")],
    "Rechne zuerst die Franken, dann die Rappen: 3,70 + 2,60 = 5 + 1,30."),
  A("Überschlage. Wähle das ungefähre Ergebnis.", [
     ue(("6010 + 2970", "6010+2970"), [8000, 9000, 10000, 90000], 9000),
     ue(("7 · 302", "7*302"), [1400, 2100, 2800, 21000], 2100),
     ue(("4810 : 8", "F(4810,8)"), [60, 500, 600, 700], 600)], T_UE),
  R("Rechne im Kopf.", [("Ein Skateboard kostet 350 Franken. Noah hat 175 Franken. Wie viel fehlt noch? __ Fr.", "175"),
     ("Eine Klasse läuft 5-mal um den Platz. Eine Runde ist 240 m lang. Wie viele Meter sind das? __ m", "1200"),
     ("3 Freundinnen teilen 84 Sticker gerecht. Wie viele Sticker bekommt jede? __ Sticker", "28"),
     ("Ein Sandwich kostet 6,50 Fr. Sara bezahlt mit 10 Franken. Wie viel bekommt sie zurück? __ Fr.", "3,5")],
    "Überlege zuerst: Musst du plus, minus, mal oder geteilt rechnen?", fest=True),
])

# ---------------- ★★★ ----------------
ex("pub-mathe-kopf-3b", 3, "Grosse Zahlen bis 1 Million, Rechentricks, Dezimalzahlen und Rechenketten", [
  R("Ergänze bis 1 Million.", [("650'000 + __ = 1'000'000", "350000"), ("999'000 + __ = 1'000'000", "1000"), ("425'000 + __ = 1'000'000", "575000"),
     ("990'500 + __ = 1'000'000", "9500"), ("__ + 1500 = 1'000'000", "998500")], T_ERG),
  R("Multipliziere im Kopf.", [("45 · 20 = __", "900"), ("25 · 36 = __", "900"), ("15 · 16 = __", "240"), ("12 · 25 = __", "300"),
     ("40 · 240 = __", "9600"), ("50 · 68 = __", "3400")],
    "Verdoppeln und halbieren: 25 · 36 = 50 · 18 = 100 · 9. Mal 50 ist die Hälfte von mal 100."),
  R("Rechne geschickt.", [("7 · 98 = __", "686"), ("9 · 102 = __", "918"), ("19 · 6 = __", "114"), ("8 · 125 = __", "1000"),
     ("998 + 457 = __", "1455"), ("2000 − 1997 = __", "3")],
    "7 · 98 = 7 · 100 − 7 · 2. Rechne mit einer runden Zahl und korrigiere danach."),
  R("Dividiere im Kopf.", [("231 : 7 = __", "33"), ("168 : 8 = __", "21"), ("612 : 6 = __", "102"), ("3500 : 50 = __", "70"),
     ("4800 : 16 = __", "300"), ("1000 : 25 = __", "40")],
    "Zerlege: 231 : 7 = 210 : 7 + 21 : 7."),
  R("Rechne mit Dezimalzahlen.", [("30,8 + 5,6 = __", "36,4"), ("12,5 − 4,8 = __", "7,7"), ("10 − 3,65 = __", "6,35"),
     ("0,7 + 0,35 = __", "1,05"), ("2,4 + 3,75 = __", "6,15"), ("5 − 0,25 = __", "4,75")],
    "Schreibe die Zahlen im Kopf mit gleich vielen Stellen nach dem Komma: 0,7 + 0,35 = 0,70 + 0,35."),
  KETTE("Rechenketten: Rechne immer mit dem letzten Ergebnis weiter. «…» ist das Ergebnis der Zeile darüber.", [
     ("36", [(":", "4"), ("·", "7"), ("+", "37"), (":", "10")]),
     ("250", [("·", "4"), ("−", "400"), (":", "6"), ("·", "8")]),
     ("7,5", [("+", "2,5"), ("·", "30"), (":", "6"), ("−", "49")])],
    "36 : 4 = 9. In der nächsten Zeile rechnest du mit der 9 weiter: 9 · 7."),
  RF("Stimmt die Rechnung? Prüfe mit einem Rechentrick oder der Umkehraufgabe.", [
     stimmt("8 · 26 = 4 · 52", "8*26 == 4*52", True), stimmt("16 · 25 = 400", "16*25", 400), stimmt("56 : 7 = 9", "56/7", 9),
     stimmt("48 + 49 + 50 + 51 + 52 = 5 · 50", "48+49+50+51+52 == 5*50", True), stimmt("99 · 5 = 500 − 1", "99*5 == 500-1", True),
     stimmt("3,5 + 1,75 = 5,25", "F(35,10)+F(175,100)", F(525,100)), stimmt("720 : 9 = 8", "720/9", 8)],
    "Umkehraufgabe: 56 : 7 = 8, weil 7 · 8 = 56."),
  A("Überschlage. Wähle das ungefähre Ergebnis.", [
     ue(("48 · 52", "48*52"), [200, 2000, 2500, 25000], 2500),
     ue(("29'800 + 40'300", "29800+40300"), [60000, 70000, 80000, 700000], 70000),
     ue(("8 · 4,9", "8*F(49,10)"), [32, 40, 48, 400], 40)], T_UE),
  R("Rechne im Kopf.", [("Ein Konzert hat 2500 Plätze. Es werden 1875 Billette verkauft. Wie viele Plätze bleiben leer? __ Plätze", "625"),
     ("Ein Velofahrer fährt jeden Tag 45 km. Wie weit fährt er in 20 Tagen? __ km", "900"),
     ("Eine Packung mit 24 Stiften kostet 12 Franken. Wie viel kostet ein Stift? __ Fr.", "0,5"),
     ("Jonas kauft ein Buch für 18,40 Fr. und ein Heft für 3,60 Fr. Er bezahlt mit 50 Franken. Wie viel bekommt er zurück? __ Fr.", "28")],
    "Schreibe dir die Zwischenergebnisse auf, wenn die Aufgabe mehrere Schritte hat.", fest=True),
])

ex("pub-mathe-kopf-3a", 3, "Bis 1 Million, Verdoppeln und Halbieren, Dezimalzahlen und Rechenketten", [
  R("Ergänze bis 1 Million.", [("750'000 + __ = 1'000'000", "250000"), ("998'000 + __ = 1'000'000", "2000"), ("380'000 + __ = 1'000'000", "620000"),
     ("995'500 + __ = 1'000'000", "4500"), ("__ + 2500 = 1'000'000", "997500")], T_ERG),
  R("Multipliziere im Kopf.", [("45 · 240 = __", "10800"), ("25 · 28 = __", "700"), ("15 · 18 = __", "270"), ("14 · 25 = __", "350"),
     ("30 · 120 = __", "3600"), ("50 · 46 = __", "2300")],
    "Verdoppeln und halbieren: 25 · 28 = 50 · 14 = 100 · 7. Mal 50 ist die Hälfte von mal 100."),
  R("Rechne geschickt.", [("6 · 98 = __", "588"), ("8 · 101 = __", "808"), ("29 · 4 = __", "116"), ("4 · 125 = __", "500"),
     ("999 + 286 = __", "1285"), ("5000 − 4996 = __", "4")],
    "6 · 98 = 6 · 100 − 6 · 2. Rechne mit einer runden Zahl und korrigiere danach."),
  R("Dividiere im Kopf.", [("287 : 7 = __", "41"), ("144 : 6 = __", "24"), ("824 : 8 = __", "103"), ("4500 : 50 = __", "90"),
     ("3600 : 15 = __", "240"), ("2000 : 25 = __", "80")],
    "Zerlege: 287 : 7 = 280 : 7 + 7 : 7."),
  R("Rechne mit Dezimalzahlen.", [("24,6 + 7,8 = __", "32,4"), ("15,3 − 6,7 = __", "8,6"), ("10 − 2,45 = __", "7,55"),
     ("0,8 + 0,45 = __", "1,25"), ("3,6 + 2,85 = __", "6,45"), ("8 − 0,75 = __", "7,25")],
    "Schreibe die Zahlen im Kopf mit gleich vielen Stellen nach dem Komma: 0,8 + 0,45 = 0,80 + 0,45."),
  KETTE("Rechenketten: Rechne immer mit dem letzten Ergebnis weiter. «…» ist das Ergebnis der Zeile darüber.", [
     ("48", [(":", "6"), ("·", "9"), ("+", "28"), (":", "25")]),
     ("125", [("·", "8"), ("−", "280"), (":", "9"), ("·", "6")]),
     ("4,5", [("+", "5,5"), ("·", "70"), (":", "7"), ("−", "99")])],
    "48 : 6 = 8. In der nächsten Zeile rechnest du mit der 8 weiter: 8 · 9."),
  RF("Stimmt die Rechnung? Prüfe mit einem Rechentrick oder der Umkehraufgabe.", [
     stimmt("6 · 32 = 12 · 16", "6*32 == 12*16", True), stimmt("24 · 25 = 600", "24*25", 600), stimmt("63 : 9 = 8", "63/9", 8),
     stimmt("19 + 20 + 21 = 3 · 20", "19+20+21 == 3*20", True), stimmt("99 · 4 = 400 − 1", "99*4 == 400-1", False),
     stimmt("2,5 + 1,75 = 4,15", "F(25,10)+F(175,100)", F(415,100)), stimmt("640 : 8 = 80", "640/8", 80)],
    "Umkehraufgabe: 63 : 9 = 7, weil 9 · 7 = 63."),
  A("Überschlage. Wähle das ungefähre Ergebnis.", [
     ue(("31 · 49", "31*49"), [150, 1200, 1500, 15000], 1500),
     ue(("59'700 + 20'400", "59700+20400"), [70000, 80000, 90000, 800000], 80000),
     ue(("6 · 5,1", "6*F(51,10)"), [24, 30, 36, 300], 30)], T_UE),
  R("Rechne im Kopf.", [("Ein Stadion hat 4000 Plätze. Es kommen 2650 Zuschauer. Wie viele Plätze bleiben leer? __ Plätze", "1350"),
     ("Ein Zug fährt jeden Tag 25-mal die Strecke von 36 km. Wie viele Kilometer sind das? __ km", "900"),
     ("Eine Packung mit 20 Kaugummis kostet 5 Franken. Wie viel kostet ein Kaugummi? __ Fr.", "0,25"),
     ("Lina kauft ein Spiel für 27,50 Fr. und eine Karte für 2,50 Fr. Sie bezahlt mit 50 Franken. Wie viel bekommt sie zurück? __ Fr.", "20")],
    "Schreibe dir die Zwischenergebnisse auf, wenn die Aufgabe mehrere Schritte hat.", fest=True),
])

# ---- Prüfen: explizite Lösungen gegen Rechnung, wo möglich ----
import re
def pyexpr(s):
    s = s.replace("'", "").replace("·", "*").replace(":", "/").replace("−", "-")
    return re.sub(r"(?<![\w'])(\d+(?:,\d+)?)", lambda m: "F('%s')" % m.group(1).replace(",", "."), s)
bad = 0
for e in EX:
    for t in e["tasks"]:
        if t["typ"] != "rechnen": continue
        for line in t["liste"].split("\n"):
            txt, ans = [x.strip() for x in line.split("|")]
            if "→" in txt:
                start = txt.split("→")[0].strip(); cur = eval(pyexpr(start), {"F": F})
                ops = re.findall(r"→ ([+\-*/:·−]) ([\d,]+) → __", txt)
                got = []
                for op, n in ops:
                    n = eval(pyexpr(n), {"F": F}); op = op.replace("·","*").replace(":","/").replace("−","-")
                    cur = cur + n if op == "+" else cur - n if op == "-" else cur * n if op == "*" else cur / n
                    got.append(antw(cur))
                if "; ".join(got) != ans: print("KETTE", txt, ans, got); bad += 1
                continue
            m = re.fullmatch(r"(.*?)=\s*(.*)", txt)
            if not m or not re.fullmatch(r"[\d',+\-·:−\s_]+", m.group(1) + m.group(2)):
                continue
            l, r = m.group(1), m.group(2)
            a = ans
            L = F(eval(pyexpr(l.replace("__", "(F('%s'))" % a.replace(",", ".")))) if True else 0, 1) if False else eval(pyexpr(l).replace("__", "F('%s')" % a.replace(",", ".")), {"F": F})
            Rv = eval(pyexpr(r).replace("__", "F('%s')" % a.replace(",", ".")), {"F": F})
            if F(L) != F(Rv): print("FALSCH", txt, ans, L, Rv); bad += 1
print("Fehler:", bad, file=sys.stderr)
out = ",\n".join(" " + json.dumps(e, ensure_ascii=False, indent=1).replace("\n", "\n ") for e in EX)
open("/home/user/scratch/kopf.json.js", "w").write(out)
