# Erzeugt Grundriss-Zeichnungen für «Quel plan?» (Dis donc! Unité 2, 1B)
import sys
INK = "#231f20"; WALL = "#3a3633"
P = 230  # Planbreite innen
LH = 40  # Platz für das Stockwerk unter dem Plan
def f(v): return f"{v:.1f}"

def stove(x, y, s):  # Herd mit 4 Platten + Spüle daneben (Küchenzeile)
    w = s*0.9; h = s*0.32
    o = [f'<rect x="{f(x-w/2)}" y="{f(y-h/2)}" width="{f(w)}" height="{f(h)}" fill="#fff" stroke="{INK}" stroke-width="2"/>']
    hx = x - w/2 + w*0.25
    for dx in (-0.1, 0.1):
        for dy in (-0.08, 0.08):
            o.append(f'<circle cx="{f(hx+dx*s)}" cy="{f(y+dy*s)}" r="{f(s*0.055)}" fill="none" stroke="{INK}" stroke-width="1.8"/>')
    sx = x + w*0.22
    o.append(f'<rect x="{f(sx-s*0.13)}" y="{f(y-h*0.32)}" width="{f(s*0.26)}" height="{f(h*0.64)}" rx="4" fill="none" stroke="{INK}" stroke-width="1.8"/>')
    o.append(f'<circle cx="{f(sx)}" cy="{f(y)}" r="2" fill="{INK}"/>')
    o.append(f'<line x1="{f(x)}" y1="{f(y-h/2)}" x2="{f(x)}" y2="{f(y+h/2)}" stroke="{INK}" stroke-width="1.5"/>')
    return o

def table(x, y, s, n=3):  # Esstisch mit Stühlen
    w = s*0.62; h = s*0.3
    o = [f'<rect x="{f(x-w/2)}" y="{f(y-h/2)}" width="{f(w)}" height="{f(h)}" rx="3" fill="#fff" stroke="{INK}" stroke-width="2"/>']
    for i in range(n):
        cx = x - w/2 + w*(i+0.5)/n
        for sy in (-1, 1):
            cy = y + sy*(h/2 + s*0.07)
            o.append(f'<path d="M{f(cx-s*0.06)} {f(cy+sy*s*0.03)} Q{f(cx)} {f(cy-sy*s*0.05)} {f(cx+s*0.06)} {f(cy+sy*s*0.03)}" fill="none" stroke="{INK}" stroke-width="2"/>')
    return o

def plant(x, y, r):
    o = [f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r*0.35)}" fill="none" stroke="{INK}" stroke-width="1.6"/>']
    for i in range(8):
        import math
        a = i*math.pi/4
        o.append(f'<circle cx="{f(x+math.cos(a)*r*0.75)}" cy="{f(y+math.sin(a)*r*0.75)}" r="{f(r*0.3)}" fill="none" stroke="{INK}" stroke-width="1.4"/>')
    return o

def sofa(x, y, s):  # Sofa (oben), Sessel links, Tischchen, Pflanze
    w = s*0.62; h = s*0.2
    sx, sy = x + s*0.05, y - s*0.16
    o = [f'<rect x="{f(sx-w/2)}" y="{f(sy-h/2)}" width="{f(w)}" height="{f(h)}" rx="5" fill="#fff" stroke="{INK}" stroke-width="2"/>',
         f'<rect x="{f(sx-w/2+s*0.07)}" y="{f(sy-h/2+s*0.06)}" width="{f(w-s*0.14)}" height="{f(h-s*0.06)}" rx="3" fill="none" stroke="{INK}" stroke-width="1.5"/>']
    a = s*0.2
    ax, ay = x - s*0.32, y + s*0.12
    o += [f'<rect x="{f(ax-a/2)}" y="{f(ay-a/2)}" width="{f(a)}" height="{f(a)}" rx="5" fill="#fff" stroke="{INK}" stroke-width="2"/>',
          f'<rect x="{f(ax-a/2+s*0.05)}" y="{f(ay-a/2+s*0.04)}" width="{f(a-s*0.05)}" height="{f(a-s*0.08)}" rx="3" fill="none" stroke="{INK}" stroke-width="1.5"/>']
    t = s*0.16
    o.append(f'<rect x="{f(sx-t)}" y="{f(y+s*0.06)}" width="{f(2*t)}" height="{f(t*0.9)}" rx="2" fill="#fff" stroke="{INK}" stroke-width="1.8"/>')
    o += plant(x + s*0.36, y + s*0.24, s*0.09)
    return o

def bed(x, y, s):
    w = s*0.4; h = s*0.6
    o = [f'<rect x="{f(x-w/2)}" y="{f(y-h/2)}" width="{f(w)}" height="{f(h)}" rx="3" fill="#fff" stroke="{INK}" stroke-width="2"/>',
         f'<rect x="{f(x-w/2+s*0.05)}" y="{f(y-h/2+s*0.04)}" width="{f(w-s*0.1)}" height="{f(s*0.1)}" rx="4" fill="none" stroke="{INK}" stroke-width="1.6"/>',
         f'<path d="M{f(x-w/2)} {f(y-h/2+s*0.2)}H{f(x+w/2)}" stroke="{INK}" stroke-width="1.6"/>',
         f'<path d="M{f(x-w/2)} {f(y-h/2+s*0.24)}L{f(x+w/2)} {f(y-h/2+s*0.34)}" stroke="{INK}" stroke-width="1.2"/>']
    n = s*0.12
    o.append(f'<rect x="{f(x+w/2+s*0.05)}" y="{f(y-h/2)}" width="{f(n)}" height="{f(n)}" fill="#fff" stroke="{INK}" stroke-width="1.6"/>')
    o.append(f'<circle cx="{f(x+w/2+s*0.05+n/2)}" cy="{f(y-h/2+n/2)}" r="{f(n*0.25)}" fill="none" stroke="{INK}" stroke-width="1.3"/>')
    return o

def tub(x, y, s):  # Badewanne + Lavabo
    w = s*0.32; h = s*0.66
    o = [f'<rect x="{f(x-w/2-s*0.12)}" y="{f(y-h/2)}" width="{f(w)}" height="{f(h)}" rx="7" fill="#fff" stroke="{INK}" stroke-width="2"/>',
         f'<rect x="{f(x-w/2-s*0.12+s*0.05)}" y="{f(y-h/2+s*0.05)}" width="{f(w-s*0.1)}" height="{f(h-s*0.1)}" rx="{f(s*0.1)}" fill="none" stroke="{INK}" stroke-width="1.6"/>',
         f'<circle cx="{f(x-s*0.12)}" cy="{f(y+h/2-s*0.12)}" r="2.2" fill="{INK}"/>']
    lx = x + s*0.24
    o += [f'<rect x="{f(lx-s*0.1)}" y="{f(y-s*0.3)}" width="{f(s*0.2)}" height="{f(s*0.16)}" rx="3" fill="#fff" stroke="{INK}" stroke-width="1.8"/>',
          f'<ellipse cx="{f(lx)}" cy="{f(y-s*0.22)}" rx="{f(s*0.06)}" ry="{f(s*0.045)}" fill="none" stroke="{INK}" stroke-width="1.5"/>']
    return o

def toilet(x, y, s):
    k = min(s, 90); x -= k*0.12
    o = [f'<rect x="{f(x-k*0.14)}" y="{f(y-k*0.3)}" width="{f(k*0.28)}" height="{f(k*0.12)}" rx="2" fill="#fff" stroke="{INK}" stroke-width="1.8"/>',
         f'<ellipse cx="{f(x)}" cy="{f(y-k*0.02)}" rx="{f(k*0.12)}" ry="{f(k*0.17)}" fill="#fff" stroke="{INK}" stroke-width="1.8"/>',
         f'<ellipse cx="{f(x)}" cy="{f(y+k*0.0)}" rx="{f(k*0.065)}" ry="{f(k*0.1)}" fill="none" stroke="{INK}" stroke-width="1.4"/>']
    lx = x + k*0.38
    o += [f'<rect x="{f(lx-k*0.1)}" y="{f(y-k*0.3)}" width="{f(k*0.2)}" height="{f(k*0.15)}" rx="3" fill="#fff" stroke="{INK}" stroke-width="1.6"/>',
          f'<ellipse cx="{f(lx)}" cy="{f(y-k*0.225)}" rx="{f(k*0.06)}" ry="{f(k*0.04)}" fill="none" stroke="{INK}" stroke-width="1.4"/>']
    return o

def washer(x, y, s):  # 2 Waschmaschinen + Wäscheständer
    a = s*0.24
    o = []
    for dx in (-0.16, 0.12):
        cx = x + dx*s; cy = y - s*0.18
        o += [f'<rect x="{f(cx-a/2)}" y="{f(cy-a/2)}" width="{f(a)}" height="{f(a)}" rx="3" fill="#fff" stroke="{INK}" stroke-width="2"/>',
              f'<circle cx="{f(cx)}" cy="{f(cy+a*0.06)}" r="{f(a*0.3)}" fill="none" stroke="{INK}" stroke-width="1.8"/>',
              f'<line x1="{f(cx-a*0.35)}" y1="{f(cy-a*0.36)}" x2="{f(cx+a*0.1)}" y2="{f(cy-a*0.36)}" stroke="{INK}" stroke-width="1.3"/>']
    rw = s*0.5; rh = s*0.22; ry = y + s*0.2
    o.append(f'<rect x="{f(x-rw/2)}" y="{f(ry-rh/2)}" width="{f(rw)}" height="{f(rh)}" fill="none" stroke="{INK}" stroke-width="1.8"/>')
    for i in range(1, 6):
        lx = x - rw/2 + rw*i/6
        o.append(f'<line x1="{f(lx)}" y1="{f(ry-rh/2)}" x2="{f(lx)}" y2="{f(ry+rh/2)}" stroke="{INK}" stroke-width="1.2"/>')
    return o

def stairs(x, y, w, h):
    o = []
    n = 7
    for i in range(1, n):
        ly = y + h*i/n
        o.append(f'<line x1="{f(x+4)}" y1="{f(ly)}" x2="{f(x+w-4)}" y2="{f(ly)}" stroke="{INK}" stroke-width="1.5"/>')
    o.append(f'<path d="M{f(x+w/2)} {f(y+h-6)}V{f(y+10)}M{f(x+w/2-5)} {f(y+17)}L{f(x+w/2)} {f(y+10)}L{f(x+w/2+5)} {f(y+17)}" fill="none" stroke="{INK}" stroke-width="1.5"/>')
    return o

ICON = {"cuisine": stove, "manger": table, "salon": sofa, "chambre": bed, "bain": tub, "wc": toilet, "buanderie": washer}

LAY = {
 2: [(0,0,1,.45),(0,.45,.66,.55)],
 3: [(0,0,.5,.55),(.5,0,.5,.55),(0,.55,.66,.45)],
 4: [(0,0,.5,.5),(.5,0,.5,.5),(0,.5,.4,.5),(.4,.5,.3,.5)],
 1: [(0,0,.66,1)],
}
CORNER = {2: (.66,.45,.34,.55), 3: (.66,.55,.34,.45), 4: (.7,.5,.3,.5), 1: (.66,.4,.34,.6)}

def plan(ox, oy, num, rooms, appart=False, label=""):
    o = [f'<rect x="{ox}" y="{oy}" width="{P+40}" height="{P+40+LH}" rx="14" fill="#fff" stroke="#2f2a24" stroke-width="1.6"/>']
    x0, y0 = ox+20, oy+20
    lay = LAY[len(rooms)]
    for (rx, ry, rw, rh), typ in zip(lay, rooms):
        X, Y, W, H = x0+rx*P, y0+ry*P, rw*P, rh*P
        o.append(f'<rect x="{f(X)}" y="{f(Y)}" width="{f(W)}" height="{f(H)}" fill="none" stroke="{WALL}" stroke-width="3"/>')
        s = min(W, H)*0.95 if typ != "salon" else min(W, H*1.25)*0.95
        o += ICON[typ](X+W/2, Y+H/2, s)
    cx, cy, cw, ch = CORNER[len(rooms)]
    X, Y, W, H = x0+cx*P, y0+cy*P, cw*P, ch*P
    o.append(f'<rect x="{f(X)}" y="{f(Y)}" width="{f(W)}" height="{f(H)}" fill="none" stroke="{WALL}" stroke-width="3"/>')
    if appart:  # Eingang statt Treppe
        o.append(f'<rect x="{f(X+W*0.25)}" y="{f(Y+H-8)}" width="{f(W*0.5)}" height="12" fill="#fff"/>')
        o.append(f'<path d="M{f(X+W*0.25)} {f(Y+H)}L{f(X+W*0.25)} {f(Y+H-W*0.5)}A{f(W*0.5)} {f(W*0.5)} 0 0 1 {f(X+W*0.75)} {f(Y+H)}" fill="none" stroke="{INK}" stroke-width="1.3"/>')
    else:
        o += stairs(X+W*0.15, Y+H*0.08, W*0.7, H*0.84)
    # Aussenmauer dick
    o.append(f'<rect x="{x0}" y="{y0}" width="{P}" height="{P}" fill="none" stroke="{WALL}" stroke-width="7"/>')
    o.append(f'<circle cx="{ox+4}" cy="{oy+4}" r="17" fill="#fbe3cf" stroke="#2f2a24" stroke-width="2"/><text x="{ox+4}" y="{oy+11}" text-anchor="middle" font-size="20" font-weight="800" fill="#2f2a24" font-family="Nunito, Arial, sans-serif">{num}</text>')
    # Stockwerk unter dem Plan (Pipo 7.12.)
    o.append(f'<text x="{ox+20+P/2}" y="{oy+P+40+LH/2+4}" text-anchor="middle" font-size="19" font-weight="700" fill="#2f2a24" font-family="Nunito, Arial, sans-serif">{label}</text>')
    return o

def sheet(plans, cols, path, appart=()):
    rows = (len(plans)+cols-1)//cols
    gap = 34; cw = P+40
    Wt = 24 + cols*cw + (cols-1)*gap + 10; Ht = 24 + rows*(cw+LH) + (rows-1)*gap + 10
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {Wt} {Ht}">', f'<rect width="{Wt}" height="{Ht}" fill="#fff"/>']
    for i, (label, rooms) in enumerate(plans):
        r, c = divmod(i, cols)
        o += plan(24 + c*(cw+gap), 24 + r*(cw+LH+gap), i+1, rooms, (i+1) in appart, label)
    o.append("</svg>")
    open(path, "w").write("\n".join(o))

# Aufgabe 1 (★★): 6 Pläne
sheet([
 ("Au rez-de-chaussée", ["cuisine", "manger", "wc"]),        # 1 = B rez
 ("Au premier étage", ["chambre", "chambre", "bain"]),     # 2 = A 1er
 ("Au premier étage", ["chambre", "chambre", "wc"]),       # 3 = C 1er
 ("Au rez-de-chaussée", ["cuisine", "salon"]),               # 4 = A rez
 ("Au rez-de-chaussée", ["buanderie", "manger", "salon"]),   # 5 = C rez
 ("Au premier étage", ["chambre", "salon", "bain"]),       # 6 = B 1er
], 3, sys.argv[1] + "/quel-plan-1.svg")
# Aufgabe 2 (★★★): 8 Pläne, 2 passen zu keinem Text
sheet([
 ("Au premier étage", ["bain", "chambre", "chambre"]),          # 1 = B 1er
 ("Au rez-de-chaussée", ["cuisine", "manger", "salon"]),          # 2 = –
 ("Appartement", ["cuisine", "salon", "chambre", "bain"]), # 3 = A (Wohnung)
 ("Au premier étage", ["chambre", "chambre", "chambre"]),       # 4 = C 1er
 ("Au sous-sol", ["buanderie"]),                           # 5 = B sous-sol
 ("Au rez-de-chaussée", ["salon", "cuisine", "bain"]),            # 6 = C rez
 ("Appartement", ["cuisine", "salon", "chambre", "wc"]),   # 7 = – (Wohnung)
 ("Au rez-de-chaussée", ["manger", "cuisine", "wc"]),             # 8 = B rez
], 3, sys.argv[1] + "/quel-plan-2.svg", appart=(3, 7))
