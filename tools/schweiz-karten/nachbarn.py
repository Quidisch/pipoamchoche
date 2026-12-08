import json, math, sys
exec(open('/tmp/ch/karte.py').read().split("cant=rings")[0])  # simp only
def lv95(lon,lat):
    p=(lat*3600-169028.66)/10000; l=(lon*3600-26782.5)/10000
    E=2600072.37+211455.93*l-10938.51*l*p-0.36*l*p*p-44.54*l**3
    N=1200147.07+308807.95*p+3745.25*l*l+76.63*p*p-194.56*l*l*p+119.79*p**3
    return E,N
X0,Y0,S,W,H=2390000,1350000,800.0,700,420
def pp(lon,lat):
    E,N=lv95(lon,lat); return ((E-X0)/S,(Y0-N)/S)
d=json.load(open('/tmp/ne/adm50.geojson'))
COL={'France':'#e9dcf3','Germany':'#fbe3c4','Italy':'#d8ecd2','Austria':'#f6d3d3','Liechtenstein':'#fff2a8','Switzerland':'#ffffff'}
o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">','<rect width="100%" height="100%" fill="#eaf3fa"/>']
def polys(f):
    g=f['geometry']; return g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
for name in ['France','Germany','Italy','Austria','Liechtenstein','Switzerland']:
    f=next(x for x in d['features'] if x['properties']['NAME']==name)
    dd=''
    for poly in polys(f):
        for ring in poly:
            q=[pp(*c) for c in ring]
            if all(x<-200 or x>W+200 or y<-200 or y>H+200 for x,y in q): continue
            q=[(min(max(x,-60),W+60),min(max(y,-60),H+60)) for x,y in q]
            q=simp(q,0.6)
            if len(q)<3: continue
            dd+='M'+' L'.join(f'{x:.0f} {y:.0f}' for x,y in q)+'Z'
    sw=2.2 if name=='Switzerland' else 1
    o.append(f'<path d="{dd}" fill="{COL[name]}" stroke="#2f2a24" stroke-width="{sw}" stroke-linejoin="round"/>')
F='font-family="Nunito, Arial, sans-serif"'
# Schweizer Kreuz in der Mitte
cx,cy=pp(8.23,46.80)
o.append(f'<rect x="{cx-17:.0f}" y="{cy-17:.0f}" width="34" height="34" rx="3" fill="#d52b1e"/><path d="M{cx-4:.0f} {cy-12:.0f}h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#fff"/>')
def badge(x,y,t,r=15):
    o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="#fff" stroke="#2f2a24" stroke-width="2"/><text x="{x:.0f}" y="{y+6:.0f}" text-anchor="middle" font-size="17" font-weight="800" fill="#2f2a24" {F}>{t}</text>')
B={'Italien':('A',pp(9.4,45.55)),'Frankreich':('B',pp(5.6,46.9)),'Deutschland':('C',pp(8.6,48.15)),'Österreich':('E',pp(11.2,47.15))}
for k,(t,(x,y)) in B.items(): badge(x,y,t)
lx,ly=pp(9.55,47.15); bx,by=lx+26,ly-40
o.append(f'<line x1="{lx:.0f}" y1="{ly:.0f}" x2="{bx:.0f}" y2="{by:.0f}" stroke="#2f2a24" stroke-width="1.5"/>'); badge(bx,by,'D',13)
o.append('</svg>'); open(sys.argv[1],'w').write('\n'.join(o)); print(sum(map(len,o)))
