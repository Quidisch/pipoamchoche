import shapefile, json, sys, math
D='/tmp/sm/package/2026/'
X0,Y0,S=2482000,1298000,500.0   # 1 px = 500 m
W,H=716,464
def P(x,y): return ((x-X0)/S,(Y0-y)/S)
def rings(shp):
    out=[]
    for s in shp.shapes():
        pts=s.points; parts=list(s.parts)+[len(pts)]
        rs=[pts[parts[i]:parts[i+1]] for i in range(len(parts)-1)]
        out.append(rs)
    return out
def simp(pts,eps=0.35):
    if len(pts)<3: return pts
    a,b=pts[0],pts[-1]; dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy)
    dm,ix=0,0
    for i in range(1,len(pts)-1):
        p=pts[i]; d=abs(dy*(p[0]-a[0])-dx*(p[1]-a[1]))/L if L else math.hypot(p[0]-a[0],p[1]-a[1])
        if d>dm: dm,ix=d,i
    if dm>eps: return simp(pts[:ix+1],eps)[:-1]+simp(pts[ix:],eps)
    return [a,b]
def path(rs,eps=0.45,close=True):
    d=''
    for r in rs:
        q=simp([P(*p) for p in r],eps)
        if len(q)<3 and close: continue
        d+='M'+' '.join(f'{x:.0f} {y:.0f}' if eps>=0.4 else f'{x:.1f} {y:.1f}' for x,y in q)+('Z' if close else '')
    return d
cant=rings(shapefile.Reader(D+'cantons',dbf=None) if False else shapefile.Reader(shp=open(D+'cantons.shp','rb'),shx=open(D+'cantons.shx','rb')))
ctry=rings(shapefile.Reader(shp=open(D+'country.shp','rb'),shx=open(D+'country.shx','rb')))
lr=shapefile.Reader(D+'lakes'); lakes={rec[1]:rs for rec,rs in zip(lr.records(),rings(lr))}
riv=json.load(open('/tmp/ch/fluesse.json'))
def rp(n):  # river units (250 m from 2480000/1300000) -> px
    return [[((2480000+x*250-X0)/S,(Y0-(1300000-y*250))/S) for x,y in l] for l in riv[n]]
F='font-family="Nunito, Arial, sans-serif"'
LAND='#f6ead6'; LINE='#8a6d55'; SEE='#a9d3ee'; SEEL='#5b97c4'; FLUSS='#3d86c6'; INK='#2f2a24'
def head(): return [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">','<rect width="100%" height="100%" fill="#fff"/>']
def base(o,kant=True,landfill=LAND,seen=True,cfill=None):
    for i,rs in enumerate(cant):
        f=(cfill or {}).get(i+1,landfill)
        o.append(f'<path d="{path(rs)}" fill="{f}" stroke="{LINE if kant else "none"}" stroke-width="{0.8 if kant else 0}" stroke-linejoin="round" stroke-opacity="0.7"/>')
    if seen:
        for n,rs in lakes.items(): o.append(f'<path d="{path(rs,0.25)}" fill="{SEE}" stroke="{SEEL}" stroke-width="0.6"/>')
    for rs in ctry: o.append(f'<path d="{path(rs)}" fill="none" stroke="{INK}" stroke-width="1.8" stroke-linejoin="round"/>')
def badge(o,x,y,t,r=10,fill='#fff',stroke=INK,col=INK,fs=12):
    o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="1.6"/><text x="{x:.1f}" y="{y+fs*0.36:.1f}" text-anchor="middle" font-size="{fs}" font-weight="800" fill="{col}" {F}>{t}</text>')
def rivers(o,names,w=1.8):
    for n in names:
        for l in rp(n): o.append(f'<polyline points="{" ".join(f"{x:.0f},{y:.0f}" for x,y in l)}" fill="none" stroke="{FLUSS}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')
def save(o,fn):
    o.append('</svg>'); open(fn,'w').write('\n'.join(o)); print(fn, sum(len(x) for x in o))
KT=['','ZH','BE','LU','UR','SZ','OW','NW','GL','ZG','FR','SO','BS','BL','SH','AR','AI','SG','GR','AG','TG','TI','VD','VS','NE','GE','JU']
def inside(pt,ring):
    x,y=pt;c=False
    for i in range(len(ring)):
        x1,y1=ring[i];x2,y2=ring[i-1]
        if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1: c=not c
    return c
def segd(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1];L=dx*dx+dy*dy
    t=0 if L==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L))
    return math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)
def label(rs):
    big=max(rs,key=lambda r:abs(sum(r[i][0]*r[i-1][1]-r[i-1][0]*r[i][1] for i in range(len(r)))))
    q=[P(*p) for p in big]; q=simp(q,0.3)
    xs=[p[0] for p in q]; ys=[p[1] for p in q]; best=(0,None)
    x=min(xs)
    while x<max(xs):
        y=min(ys)
        while y<max(ys):
            if inside((x,y),q):
                d=min(segd((x,y),q[i-1],q[i]) for i in range(len(q)))
                if d>best[0]: best=(d,(x,y))
            y+=1
        x+=1
    return best[1]
