# Kartendaten für das Spiel «Schweiz-Reise» (Pipo 11.12.): site/schueler/schweiz-karte.js
# Gleiche Projektion, Namen und Nummern wie die Prüfungsbilder (bilder.py), damit Spiel und Prüfung zusammenpassen.
# Aufruf: python3 spiel.py <swiss-maps/package/2026/> <ausgabe.js>
#   swiss-maps: npm pack swiss-maps && tar xzf swiss-maps-*.tgz ; pyshp: pip install pyshp
import shapefile, json, sys, math, random, os
D = sys.argv[1].rstrip('/') + '/'
HIER = os.path.dirname(os.path.abspath(__file__))
X0, Y0, S = 2482000, 1298000, 500.0
def P(x, y): return ((x - X0) / S, (Y0 - y) / S)
def rings(r):
    out = []
    for s in r.shapes():
        pts = s.points; parts = list(s.parts) + [len(pts)]
        out.append([pts[parts[i]:parts[i + 1]] for i in range(len(parts) - 1)])
    return out
def simp(pts, eps):
    if len(pts) < 3: return pts
    a, b = pts[0], pts[-1]; dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy)
    dm, ix = 0, 0
    for i in range(1, len(pts) - 1):
        p = pts[i]; d = abs(dy * (p[0] - a[0]) - dx * (p[1] - a[1])) / L if L else math.hypot(p[0] - a[0], p[1] - a[1])
        if d > dm: dm, ix = d, i
    if dm > eps: return simp(pts[:ix + 1], eps)[:-1] + simp(pts[ix:], eps)
    return [a, b]
def path(rs, eps=0.45):
    d = ''
    for r in rs:
        q = simp([P(*p) for p in r], eps)
        if len(q) < 3: continue
        d += 'M' + ' '.join(f'{x:.1f} {y:.1f}'.replace('.0 ', ' ') for x, y in q) + 'Z'
    return d.replace('.0Z', 'Z')
def rd(r):
    return shapefile.Reader(shp=open(D + r + '.shp', 'rb'), shx=open(D + r + '.shx', 'rb'))
cant = rings(rd('cantons'))
ctry = rings(rd('country'))
lr = shapefile.Reader(D + 'lakes'); lakes = {rec[1]: rs for rec, rs in zip(lr.records(), rings(lr))}
riv = json.load(open(HIER + '/fluesse.json'))
def rp(n): return [[((2480000 + x * 250 - X0) / S, (Y0 - (1300000 - y * 250)) / S) for x, y in l] for l in riv[n]]
def inside(pt, ring):
    x, y = pt; c = False
    for i in range(len(ring)):
        x1, y1 = ring[i]; x2, y2 = ring[i - 1]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
def segd(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]; L = dx * dx + dy * dy
    t = 0 if L == 0 else max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L))
    return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)
def label(rs):
    big = max(rs, key=lambda r: abs(sum(r[i][0] * r[i - 1][1] - r[i - 1][0] * r[i][1] for i in range(len(r)))))
    q = simp([P(*p) for p in big], 0.3)
    xs = [p[0] for p in q]; ys = [p[1] for p in q]; best = (0, None)
    x = min(xs)
    while x < max(xs):
        y = min(ys)
        while y < max(ys):
            if inside((x, y), q):
                d = min(segd((x, y), q[i - 1], q[i]) for i in range(len(q)))
                if d > best[0]: best = (d, (x, y))
            y += 1
        x += 1
    return best[1]

KT = ['', 'ZH', 'BE', 'LU', 'UR', 'SZ', 'OW', 'NW', 'GL', 'ZG', 'FR', 'SO', 'BS', 'BL', 'SH', 'AR', 'AI', 'SG', 'GR', 'AG', 'TG', 'TI', 'VD', 'VS', 'NE', 'GE', 'JU']
KN = {'ZH': 'Zürich', 'BE': 'Bern', 'LU': 'Luzern', 'UR': 'Uri', 'SZ': 'Schwyz', 'OW': 'Obwalden', 'NW': 'Nidwalden', 'GL': 'Glarus', 'ZG': 'Zug',
      'FR': 'Freiburg', 'SO': 'Solothurn', 'BS': 'Basel-Stadt', 'BL': 'Basel-Landschaft', 'SH': 'Schaffhausen', 'AR': 'Appenzell Ausserrhoden',
      'AI': 'Appenzell Innerrhoden', 'SG': 'St. Gallen', 'GR': 'Graubünden', 'AG': 'Aargau', 'TG': 'Thurgau', 'TI': 'Tessin', 'VD': 'Waadt',
      'VS': 'Wallis', 'NE': 'Neuenburg', 'GE': 'Genf', 'JU': 'Jura'}
# Nummern genau wie bilder.py (gleiche Zufallszahlen)
KNUM = {'GE':1,'VS':2,'TI':3,'GR':4,'UR':5,'VD':6,'FR':7,'NE':8,'JU':9,'BE':10,'SO':11,'BL':12,'BS':13,'AG':14,'LU':15,'OW':16,'NW':17,'ZG':18,'SZ':19,'GL':20,'ZH':21,'SH':22,'TG':23,'SG':24,'AR':25,'AI':26}
random.seed(1291); nums = list(range(1, 27)); random.shuffle(nums); KNUM = {k: nums[i] for i, k in enumerate(KNUM)}
HO = {'Zürich':(2683200,1247800),'Bern':(2600600,1199700),'Luzern':(2666000,1211500),'Altdorf':(2691400,1192600),'Schwyz':(2692300,1208600),
'Sarnen':(2661600,1194100),'Stans':(2670300,1201700),'Glarus':(2723800,1211900),'Zug':(2681500,1224600),'Freiburg':(2578500,1183900),
'Solothurn':(2607100,1228600),'Basel':(2611300,1267500),'Liestal':(2622200,1259400),'Schaffhausen':(2690300,1284800),'Herisau':(2738900,1250000),
'Appenzell':(2749000,1244000),'St. Gallen':(2746000,1254500),'Chur':(2759100,1191500),'Aarau':(2646200,1249100),'Frauenfeld':(2709700,1268600),
'Bellinzona':(2722400,1117200),'Lausanne':(2538000,1152500),'Sitten':(2593500,1119500),'Neuenburg':(2561300,1204800),'Genf':(2500300,1118000),'Delsberg':(2593300,1245600)}
random.seed(26); hn = list(HO); random.shuffle(hn); HNUM = {n: i + 1 for i, n in enumerate(hn)}
HK = {'Zürich':'ZH','Bern':'BE','Luzern':'LU','Altdorf':'UR','Schwyz':'SZ','Sarnen':'OW','Stans':'NW','Glarus':'GL','Zug':'ZG','Freiburg':'FR','Solothurn':'SO',
'Basel':'BS','Liestal':'BL','Schaffhausen':'SH','Herisau':'AR','Appenzell':'AI','St. Gallen':'SG','Chur':'GR','Aarau':'AG','Frauenfeld':'TG','Bellinzona':'TI',
'Lausanne':'VD','Sitten':'VS','Neuenburg':'NE','Genf':'GE','Delsberg':'JU'}
FN = {'Aare':(306,113),'Rhein':(326,60),'Rhône':(272,339.5),'Reuss':(382.5,140.5),'Limmat':(391,94.5),'Ticino':(457,316.5),'Inn':(640,235),'Thur':(459,52.5),
'Saane':(192.5,231.5),'Emme':(283.5,196),'Linth':(476.5,196),'Doubs':(169,119),'Maggia':(422.5,326),'Vorderrhein':(475,239.5),'Hinterrhein':(543.5,245)}
FNUM = {'Rhône':1,'Thur':2,'Saane':3,'Inn':4,'Reuss':5,'Doubs':6,'Limmat':7,'Ticino':8,'Aare':9,'Emme':10,'Hinterrhein':11,'Linth':12,'Rhein':13,'Maggia':14,'Vorderrhein':15}
SK = {'Lac Léman':'Genfersee','Lac de Neuchâtel':'Neuenburgersee','Bielersee / Lac de Bienne':'Bielersee','Murtensee/Lac de Morat':'Murtensee','Thunersee':'Thunersee',
'Brienzersee':'Brienzersee','Vierwaldstättersee':'Vierwaldstättersee','Zugersee':'Zugersee','Zürichsee':'Zürichsee','Walensee':'Walensee','Bodensee':'Bodensee',
'Sempachersee':'Sempachersee','Hallwilersee':'Hallwilersee','Sihlsee':'Sihlsee','Lago di Lugano':'Luganersee','Lago Maggiore':'Lago Maggiore'}
SNUM = {'Zürichsee':1,'Lago Maggiore':2,'Bielersee':3,'Sihlsee':4,'Genfersee':5,'Hallwilersee':6,'Walensee':7,'Neuenburgersee':8,'Brienzersee':9,
'Vierwaldstättersee':10,'Luganersee':11,'Murtensee':12,'Bodensee':13,'Zugersee':14,'Thunersee':15,'Sempachersee':16}
BG = {'Dufourspitze':(2633206,1087350),'Matterhorn':(2617049,1091673),'Dom':(2632500,1104798),'Jungfrau':(2640192,1154077),'Titlis':(2676315,1180581),
'Pilatus':(2662050,1203547),'Tödi':(2715167,1184560),'Piz Bernina':(2789947,1139765),'Chasseral':(2571227,1220302),'Dents du Midi':(2561112,1113106),
'Rigi':(2679519,1212281),'Niesen':(2616363,1166131),'Säntis':(2744200,1234950),'Churfirsten':(2740596,1224335),'Schnebelhorn':(2716485,1242781),
'Weissenstein':(2605930,1233222),'Brienzer Rothorn':(2646446,1181950),'Chasseron':(2531330,1189357),'Napf':(2638133,1205962),'Monte Tamaro':(2710366,1106823)}
random.seed(4634); bn = list(BG); random.shuffle(bn); BNUM = {n: i + 1 for i, n in enumerate(bn)}
# andere Schreibweisen, die auch gelten
ALT = {'Rhône': ['Rhone'], 'Sitten': ['Sion'], 'Delsberg': ['Delémont', 'Delemont'], 'Freiburg': ['Fribourg'], 'Neuenburg': ['Neuchâtel', 'Neuchatel'],
       'Genf': ['Genève', 'Geneve'], 'Tessin': ['Ticino'], 'Basel-Landschaft': ['Baselland', 'Basel-Land'], 'Basel-Stadt': ['Baselstadt'],
       'Genfersee': ['Lac Léman', 'Lac Leman'], 'Luganersee': ['Lago di Lugano'], 'Lago Maggiore': ['Langensee'], 'Graubünden': ['Graubuenden'],
       'Waadt': ['Vaud'], 'Wallis': ['Valais'], 'Saane': ['Sarine'], 'Dufourspitze': ['Dufour'], 'Ticino': ['Tessin']}
r1 = lambda v: round(v, 1)
kantone = []
for i, rs in enumerate(cant):
    k = KT[i + 1]; lx, ly = label(rs)
    if k == 'SG': lx, ly = 482, 114
    kantone.append({'id': k, 'n': KN[k], 'nr': KNUM[k], 'd': path(rs, 0.45), 'lx': r1(lx), 'ly': r1(ly), **({'alt': ALT[KN[k]]} if KN[k] in ALT else {})})
# Farben: Nachbarkantone bekommen verschiedene Farben (gierig, 5 Farben)
def pts(d): return [tuple(map(float, q.split(' ')[i:i + 2])) for q in d.replace('Z', '').split('M') if q for i in range(0, len(q.split(' ')), 2)]
cell = {}
for k in kantone:
    for x, y in pts(k['d']): cell.setdefault((round(x / 2), round(y / 2)), set()).add(k['id'])
nb = {k['id']: set() for k in kantone}
for ids in cell.values():
    for a in ids: nb[a] |= ids - {a}
farbe = {}
for k in sorted(kantone, key=lambda k: -len(nb[k['id']])):
    farbe[k['id']] = next(c for c in range(9) if all(farbe.get(n) != c for n in nb[k['id']]))
for k in kantone: k['c'] = farbe[k['id']]
seen, seenDeko = [], []
for n, rs in lakes.items():
    if n in SK:
        k = SK[n]; lx, ly = label(rs)
        seen.append({'id': 's' + str(SNUM[k]), 'n': k, 'nr': SNUM[k], 'd': path(rs, 0.25), 'lx': r1(lx), 'ly': r1(ly), **({'alt': ALT[k]} if k in ALT else {})})
    else: seenDeko.append(path(rs, 0.25))
def lines(n): return [[[r1(x), r1(y)] for x, y in simp(l, 0.3)] for l in rp(n)]
fl = {n: lines(n) for n in riv}
# Vorderrhein steckt in den Linien vom «Rhein»: kleine Stücke in Graubünden, und die lange Linie wird bei Reichenau
# (wo der Hinterrhein mündet) geteilt
vr = [l for l in fl['Rhein'] if len(l) < 10 and sum(p[1] for p in l) / len(l) > 200]
rh = []
hr = min((l[-1] for l in fl['Hinterrhein']), key=lambda p: p[1])  # nördlichstes Ende vom Hinterrhein = Mündung
for l in fl['Rhein']:
    if l in vr: continue
    if l[0][1] > 200 and len(l) >= 10:
        i = min(range(len(l)), key=lambda i: math.hypot(l[i][0] - hr[0], l[i][1] - hr[1]))
        vr.append(l[:i + 1]); rh.append(l[i:])
    else: rh.append(l)
fl['Rhein'] = rh; fl['Vorderrhein'] = vr
fl['Linth'] = fl['Linth'] + fl.pop('Linthkanal')
fluesse = [{'id': 'f' + str(FNUM[n]), 'n': n, 'nr': FNUM[n], 'l': fl[n], 'lx': FN[n][0], 'ly': FN[n][1], **({'alt': ALT[n]} if n in ALT else {})} for n in FNUM]
orte = []
for n, (X, Y) in HO.items():
    x, y = P(X, Y); orte.append({'id': 'h' + str(HNUM[n]), 'n': n, 'nr': HNUM[n], 'k': HK[n], 'lx': r1(x), 'ly': r1(y), **({'alt': ALT[n]} if n in ALT else {})})
berge = []
for n, (X, Y) in BG.items():
    x, y = P(X, Y); berge.append({'id': 'b' + str(BNUM[n]), 'n': n, 'nr': BNUM[n], 'lx': r1(x), 'ly': r1(y), **({'alt': ALT[n]} if n in ALT else {})})
K = {'vb': [0, 0, 716, 464], 'land': ''.join(path(rs, 0.45) for rs in ctry), 'kantone': kantone, 'seen': seen, 'seenDeko': seenDeko,
     'fluesse': fluesse, 'orte': orte, 'berge': berge}
open(sys.argv[2], 'w').write('/* Erzeugt von tools/schweiz-karten/spiel.py (Daten: swiss-maps, geo.admin). Nummern = Prüfungsbilder «Die Schweiz». */\nwindow.SCHWEIZ_KARTE = '
                             + json.dumps(K, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('ok', len(kantone), len(seen), len(seenDeko), {n: len(v['l']) for v in fluesse for n in [v['n']]}, os.path.getsize(sys.argv[2]))
