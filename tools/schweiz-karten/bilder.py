# Karten fuer die NMG-Uebungspruefungen «Die Schweiz» (Pipo 8.12.). Daten: swiss-maps (npm, LV95-Shapefiles 2026) + fluesse.json (geo.admin ch.bafu.vec25-gewaessernetz_2000). Aufruf: python3 bilder.py <zielordner>
exec(open('/tmp/ch/karte.py').read())
import json, random
OUT=sys.argv[1]
L=json.load(open('/tmp/ch/kt_label.json')); L['SG']=[482,114]
def lv(x,y): return P(x,y)
def leader(o,x,y,bx,by):
    o.append(f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{bx:.1f}" y2="{by:.1f}" stroke="{INK}" stroke-width="1.1"/>')
# ---------- 1 Kantone mit Nummern ----------
KNUM={'GE':1,'VS':2,'TI':3,'GR':4,'UR':5,'VD':6,'FR':7,'NE':8,'JU':9,'BE':10,'SO':11,'BL':12,'BS':13,'AG':14,'LU':15,'OW':16,'NW':17,'ZG':18,'SZ':19,'GL':20,'ZH':21,'SH':22,'TG':23,'SG':24,'AR':25,'AI':26}
# eigene, gemischte Nummerierung (nicht wie im Lehrmittel)
random.seed(1291); nums=list(range(1,27)); random.shuffle(nums)
KNUM={k:nums[i] for i,k in enumerate(KNUM)}
OFF={'BS':(-29,-18),'GE':(-3,-31),'ZG':(0,0),'NW':(5,-5),'AR':(39,-44),'AI':(23,10),'OW':(-5,8),'SH':(0,0)}
o=head(); base(o)
for k,(x,y) in L.items():
    dx,dy=OFF.get(k,(0,0))
    if dx or dy: leader(o,x,y,x+dx,y+dy)
    badge(o,x+dx,y+dy,KNUM[k],r=12.5,fs=14)
save(o,OUT+'/schweiz-kantone.svg'); json.dump(KNUM,open('/tmp/ch/knum.json','w'))
# ---------- 2 Hauptorte ----------
HO={'Zürich':(2683200,1247800),'Bern':(2600600,1199700),'Luzern':(2666000,1211500),'Altdorf':(2691400,1192600),'Schwyz':(2692300,1208600),
'Sarnen':(2661600,1194100),'Stans':(2670300,1201700),'Glarus':(2723800,1211900),'Zug':(2681500,1224600),'Freiburg':(2578500,1183900),
'Solothurn':(2607100,1228600),'Basel':(2611300,1267500),'Liestal':(2622200,1259400),'Schaffhausen':(2690300,1284800),'Herisau':(2738900,1250000),
'Appenzell':(2749000,1244000),'St. Gallen':(2746000,1254500),'Chur':(2759100,1191500),'Aarau':(2646200,1249100),'Frauenfeld':(2709700,1268600),
'Bellinzona':(2722400,1117200),'Lausanne':(2538000,1152500),'Sitten':(2593500,1119500),'Neuenburg':(2561300,1204800),'Genf':(2500300,1118000),'Delsberg':(2593300,1245600)}
random.seed(26); hn=list(HO); random.shuffle(hn); HNUM={n:i+1 for i,n in enumerate(hn)}
HOFF={'Zürich':(0,-21),'Bern':(0,-21),'Luzern':(-21,-8),'Altdorf':(18,8),'Schwyz':(21,-3),'Sarnen':(-21,5),'Stans':(16,20),'Glarus':(21,0),'Zug':(-5,-21),
'Freiburg':(-21,5),'Solothurn':(0,-21),'Basel':(-21,-13),'Liestal':(13,-20),'Schaffhausen':(-20,-10),'Herisau':(-18,-13),'Appenzell':(18,13),'St. Gallen':(16,-18),
'Chur':(21,0),'Aarau':(0,-21),'Frauenfeld':(18,-16),'Bellinzona':(21,0),'Lausanne':(-18,-13),'Sitten':(0,21),'Neuenburg':(-21,-8),'Genf':(0,21),'Delsberg':(-8,-21)}
o=head(); base(o,landfill='#f7efe2')
for n,(X,Y) in HO.items():
    x,y=P(X,Y); dx,dy=HOFF[n]; leader(o,x,y,x+dx,y+dy)
for n,(X,Y) in HO.items():
    x,y=P(X,Y); dx,dy=HOFF[n]
    o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.4" fill="#c0392b" stroke="#fff" stroke-width="1"/>')
    badge(o,x+dx,y+dy,HNUM[n],r=10.5,fs=12.5)
save(o,OUT+'/schweiz-hauptorte.svg'); json.dump(HNUM,open('/tmp/ch/hnum.json','w'))
# ---------- 3 Flüsse ----------
FN={'Aare':(306,113),'Rhein':(326,60),'Rhône':(272,339.5),'Reuss':(382.5,140.5),'Limmat':(391,94.5),'Ticino':(457,316.5),'Inn':(640,235),'Thur':(459,52.5),
'Saane':(192.5,231.5),'Emme':(283.5,196),'Linth':(476.5,196),'Doubs':(169,119),'Maggia':(422.5,326),'Vorderrhein':(475,239.5),'Hinterrhein':(543.5,245)}
FNUM={'Rhône':1,'Thur':2,'Saane':3,'Inn':4,'Reuss':5,'Doubs':6,'Limmat':7,'Ticino':8,'Aare':9,'Emme':10,'Hinterrhein':11,'Linth':12,'Rhein':13,'Maggia':14,'Vorderrhein':15}
FOFF={'Aare':(0,-20),'Rhein':(0,-18),'Rhône':(0,20),'Reuss':(-18,8),'Limmat':(5,-20),'Ticino':(20,0),'Inn':(18,-10),'Thur':(0,-18),'Saane':(-20,0),'Emme':(-18,-8),
'Linth':(20,-3),'Doubs':(-8,-20),'Maggia':(-20,-5),'Vorderrhein':(0,18),'Hinterrhein':(18,5)}
o=head(); base(o,landfill='#f7efe2'); rivers(o,[n for n in riv if n!='Linthkanal'],2.2); rivers(o,['Linthkanal'],2.2)
for n,(x,y) in FN.items():
    dx,dy=FOFF[n]; leader(o,x,y,x+dx,y+dy); badge(o,x+dx,y+dy,FNUM[n],r=11.5,fs=13.5,stroke=FLUSS,col='#1f5f99')
save(o,OUT+'/schweiz-fluesse.svg')
# ---------- 4 Seen ----------
SK={'Lac Léman':'Genfersee','Lac de Neuchâtel':'Neuenburgersee','Bielersee / Lac de Bienne':'Bielersee','Murtensee/Lac de Morat':'Murtensee','Thunersee':'Thunersee',
'Brienzersee':'Brienzersee','Vierwaldstättersee':'Vierwaldstättersee','Zugersee':'Zugersee','Zürichsee':'Zürichsee','Walensee':'Walensee','Bodensee':'Bodensee',
'Sempachersee':'Sempachersee','Hallwilersee':'Hallwilersee','Sihlsee':'Sihlsee','Lago di Lugano':'Luganersee','Lago Maggiore':'Lago Maggiore'}
SNUM={'Zürichsee':1,'Lago Maggiore':2,'Bielersee':3,'Sihlsee':4,'Genfersee':5,'Hallwilersee':6,'Walensee':7,'Neuenburgersee':8,'Brienzersee':9,
'Vierwaldstättersee':10,'Luganersee':11,'Murtensee':12,'Bodensee':13,'Zugersee':14,'Thunersee':15,'Sempachersee':16}
SOFF={'Genfersee':(0,-23),'Neuenburgersee':(-23,-13),'Bielersee':(-13,-21),'Murtensee':(-21,13),'Thunersee':(-18,16),'Brienzersee':(13,18),'Vierwaldstättersee':(5,23),
'Zugersee':(-21,-5),'Zürichsee':(-8,-23),'Walensee':(5,-21),'Bodensee':(18,-18),'Sempachersee':(-21,3),'Hallwilersee':(-18,-16),'Sihlsee':(21,8),'Luganersee':(21,5),'Lago Maggiore':(-23,5)}
o=head(); base(o,landfill='#f7efe2',seen=False)
for n,rs in lakes.items():
    on=n in SK
    o.append(f'<path d="{path(rs,0.25)}" fill="{SEE if on else "#d5e8f5"}" stroke="{SEEL}" stroke-width="{0.9 if on else 0.4}"/>')
for rs in ctry: o.append(f'<path d="{path(rs)}" fill="none" stroke="{INK}" stroke-width="1.8" stroke-linejoin="round"/>')
for n,rs in lakes.items():
    if n not in SK: continue
    x,y=label(rs); k=SK[n]; dx,dy=SOFF[k]; leader(o,x,y,x+dx,y+dy); badge(o,x+dx,y+dy,SNUM[k],r=11.5,fs=13.5,stroke=SEEL,col='#1f5f99')
save(o,OUT+'/schweiz-seen.svg')
# ---------- 5 Berge ----------
BG={'Dufourspitze':(2633206,1087350),'Matterhorn':(2617049,1091673),'Dom':(2632500,1104798),'Jungfrau':(2640192,1154077),'Titlis':(2676315,1180581),
'Pilatus':(2662050,1203547),'Tödi':(2715167,1184560),'Piz Bernina':(2789947,1139765),'Chasseral':(2571227,1220302),'Dents du Midi':(2561112,1113106),
'Rigi':(2679519,1212281),'Niesen':(2616363,1166131),'Säntis':(2744200,1234950),'Churfirsten':(2740596,1224335),'Schnebelhorn':(2716485,1242781),
'Weissenstein':(2605930,1233222),'Brienzer Rothorn':(2646446,1181950),'Chasseron':(2531330,1189357),'Napf':(2638133,1205962),'Monte Tamaro':(2710366,1106823)}
random.seed(4634); bn=list(BG); random.shuffle(bn); BNUM={n:i+1 for i,n in enumerate(bn)}
BOFF={'Dufourspitze':(13,13),'Matterhorn':(-18,8),'Dom':(10,-18),'Jungfrau':(0,18),'Titlis':(16,10),'Pilatus':(-18,-5),'Tödi':(17,8),'Piz Bernina':(0,18),
'Chasseral':(-8,-18),'Dents du Midi':(-18,8),'Rigi':(5,-18),'Niesen':(-18,5),'Säntis':(18,-10),'Churfirsten':(-13,16),'Schnebelhorn':(-18,-8),'Weissenstein':(0,-18),
'Brienzer Rothorn':(-5,-18),'Chasseron':(-18,-5),'Napf':(-18,0),'Monte Tamaro':(-18,5)}
o=head(); base(o,landfill='#f7efe2'); rivers(o,[n for n in riv],1.0)
for n,(X,Y) in BG.items():
    x,y=P(X,Y); dx,dy=BOFF[n]; leader(o,x,y,x+dx,y+dy)
    o.append(f'<path d="M{x-5:.1f} {y+3.5:.1f} L{x:.1f} {y-5:.1f} L{x+5:.1f} {y+3.5:.1f}Z" fill="#6b5a4a" stroke="#fff" stroke-width="0.8"/>')
    badge(o,x+dx,y+dy,BNUM[n],r=10.5,fs=12.5)
save(o,OUT+'/schweiz-berge.svg')
json.dump({'kantone':KNUM,'hauptorte':HNUM,'fluesse':FNUM,'seen':SNUM,'berge':BNUM},open('/tmp/ch/nummern.json','w'),ensure_ascii=False,indent=0)
