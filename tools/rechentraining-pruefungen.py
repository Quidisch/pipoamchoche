#!/usr/bin/env python3
"""10 Übungsprüfungen «Rechentraining» (Pipo 17.12.): klassisch plus, minus, mal, geteilt im Kopf, 5. Klasse.
Training 1–3 ★, 4–7 ★★, 8–10 ★★★. Divisionen ohne Rest, nie negativ. Alle Lösungen werden hier berechnet.
zufall/stufe/anzahl: im Browser bei jedem Start neue Zahlen (pruefung-aufgaben.js ZUFALL), liste = feste Ersatzliste."""
import random, json
def z(n):
    s = str(n)
    if n >= 10000:
        g = []
        while s: g.insert(0, s[-3:]); s = s[:-3]
        s = "'".join(g)
    return s
def plus(s, R):
    if s == 1: f = R.choice([lambda: (R.randint(12, 89), R.randint(11, 89)), lambda: (R.randint(101, 899), R.randint(1, 9) * 10), lambda: (R.randint(101, 699), R.randint(1, 3) * 100)])
    elif s == 2: f = R.choice([lambda: (R.randint(11, 89) * 10, R.randint(11, 89) * 10), lambda: (R.randint(101, 899), R.randint(11, 99)), lambda: (R.randint(11, 89) * 100, R.randint(11, 89) * 100)])
    else: f = R.choice([lambda: (R.randint(101, 899), R.randint(101, 899)), lambda: (R.randint(101, 899) * 1000, R.randint(11, 99) * 1000), lambda: (R.randint(1001, 8999), R.randint(11, 99) * 10)])
    a, b = f(); return f"{z(a)} + {z(b)} = __", a + b
def minus(s, R):
    a, b = plus(s, R)[1], None
    for _ in range(50):
        t, c = plus(s, R); x, y = [int(v.replace("'", "")) for v in t.replace(" = __", "").split(" + ")]
        if x != y: break
    return f"{z(c)} − {z(y)} = __", x
def minus2(s, R):
    t, c = minus(s, R)
    if s >= 2 and R.random() < .25:
        g = R.choice([1000, 10000] if s == 3 else [1000]); n = R.randint(1, g // 10 - 1) * (10 if s == 2 else R.choice([1, 10]))
        return f"{z(g)} − {z(n)} = __", g - n
    return t, c
def mal(s, R):
    if s == 1: a, b = R.choice([lambda: (R.randint(2, 9), R.randint(2, 10)), lambda: (R.randint(2, 5), R.randint(11, 25)), lambda: (R.randint(2, 9), R.randint(2, 9) * 10)])()
    elif s == 2: a, b = R.choice([lambda: (R.randint(3, 9), R.randint(13, 99)), lambda: (R.randint(2, 9) * 10, R.randint(2, 9) * 10), lambda: (R.randint(2, 9), R.randint(11, 50) * 10)])()
    else: a, b = R.choice([lambda: (R.randint(3, 9), R.randint(101, 499)), lambda: (R.choice([11, 12, 15, 25]), R.randint(11, 19)), lambda: (R.randint(11, 30), R.randint(2, 9) * 10), lambda: (R.choice([25, 50]), R.randint(4, 40) * 2)])()
    if R.random() < .5: a, b = b, a
    return f"{z(a)} · {z(b)} = __", a * b
def geteilt(s, R):
    if s == 1: d, q = R.choice([lambda: (R.randint(2, 9), R.randint(2, 10)), lambda: (R.randint(2, 5), R.randint(11, 25)), lambda: (R.randint(2, 9), R.randint(2, 9) * 10)])()
    elif s == 2: d, q = R.choice([lambda: (R.randint(3, 9), R.randint(12, 49)), lambda: (R.randint(2, 9) * 10, R.randint(2, 9) * 10), lambda: (R.randint(3, 9), R.randint(2, 9) * 100)])()
    else: d, q = R.choice([lambda: (R.randint(4, 9), R.randint(51, 150)), lambda: (R.choice([12, 15, 25, 50]), R.randint(4, 40)), lambda: (R.randint(11, 19), R.randint(2, 9) * 10)])()
    return f"{z(d * q)} : {z(d)} = __", q
def luecke(s, R):
    k = R.randint(0, 3)
    if k == 0: t, c = plus(s, R); x, y = t.replace(" = __", "").split(" + "); return f"{x} + __ = {z(c)}", int(y.replace("'", ""))
    if k == 1: t, c = minus(s, R); x, y = t.replace(" = __", "").split(" − "); return f"{x} − __ = {z(c)}", int(y.replace("'", ""))
    if k == 2: t, c = mal(s, R); x, y = t.replace(" = __", "").split(" · "); return f"__ · {y} = {z(c)}", int(x.replace("'", ""))
    t, c = geteilt(s, R); x, y = t.replace(" = __", "").split(" : "); return f"{x} : __ = {z(c)}", int(y.replace("'", ""))
TIPP = {
 "plus": "Zerlege die zweite Zahl: 47 + 38 = 47 + 30 + 8. Oder rechne zuerst die Hunderter, dann die Zehner, dann die Einer.",
 "minus": "Ziehe in Schritten ab: 83 − 48 = 83 − 40 − 8. Oder ergänze von der kleineren zur grösseren Zahl.",
 "mal": "Zerlege die grössere Zahl: 7 · 48 = 7 · 40 + 7 · 8. Bei Nullen rechnest du ohne sie und hängst sie am Schluss an.",
 "geteilt": "Denke an die Malrechnung: 56 : 7 = 8, weil 7 · 8 = 56. Grosse Zahlen zerlegst du: 156 : 6 = 120 : 6 + 36 : 6.",
 "luecke": "Rechne mit der Umkehraufgabe: __ · 8 = 640 → 640 : 8. Prüfe am Schluss, ob die Rechnung stimmt."}
EX = []
for i in range(1, 11):
    s = 1 if i <= 3 else 2 if i <= 7 else 3
    R = random.Random(1700 + i)
    def rows(fn, n):
        seen, out = set(), []
        while len(out) < n:
            t, a = fn(s, R)
            if t in seen or a < 0: continue
            seen.add(t); out.append(f"{t} | {a}")
        return "\n".join(out)
    tasks = [
     {"typ": "rechnen", "auftrag": "Plus: Rechne im Kopf.", "tipp": TIPP["plus"], "zufall": "plus", "stufe": s, "anzahl": 8, "liste": rows(plus, 8)},
     {"typ": "rechnen", "auftrag": "Minus: Rechne im Kopf.", "tipp": TIPP["minus"], "zufall": "minus", "stufe": s, "anzahl": 8, "liste": rows(minus2, 8)},
     {"typ": "rechnen", "auftrag": "Mal: Rechne im Kopf.", "tipp": TIPP["mal"], "zufall": "mal", "stufe": s, "anzahl": 8, "liste": rows(mal, 8)},
     {"typ": "rechnen", "auftrag": "Geteilt: Rechne im Kopf.", "tipp": TIPP["geteilt"], "zufall": "geteilt", "stufe": s, "anzahl": 8, "liste": rows(geteilt, 8)},
     {"typ": "rechnen", "auftrag": "Finde die fehlende Zahl.", "tipp": TIPP["luecke"], "zufall": "luecke", "stufe": s, "anzahl": 6, "liste": rows(luecke, 6)}]
    EX.append({"id": f"pub-mathe-training-{i}", "test": True, "name": "Rechentraining", "fach": "Mathematik", "stufe": "5. Klasse", "sterne": s,
               "thema": f"Training {i}: plus, minus, mal und geteilt im Kopf", "tasks": tasks})
# Prüfen
import re
bad = 0
for e in EX:
    for t in e["tasks"]:
        for line in t["liste"].split("\n"):
            txt, a = line.split(" | ")
            ex = txt.replace("'", "").replace("·", "*").replace(":", "//").replace("−", "-").replace("__", a)
            l, r = ex.split("=")
            ok = eval(l) == eval(r) and int(a) >= 0
            if "//" in ex:
                for m in re.finditer(r"(\d+) // (\d+)", ex):
                    if int(m.group(1)) % int(m.group(2)): ok = False
            if not ok: print("BAD", txt, a); bad += 1
print("Fehler", bad)
out = ",\n".join(" " + json.dumps(e, ensure_ascii=False) for e in reversed(EX))
open(__import__("sys").argv[1] if len(__import__("sys").argv) > 1 else "training.json.js", "w").write(out)
for e in EX[::3]: print(e["id"], e["sterne"], e["tasks"][0]["liste"].split("\n")[:3], e["tasks"][3]["liste"].split("\n")[:3])
