# Driftgate Beyond: the declared player factions' own hull line, "Freehold" (preview, not in the model pack yet). First pass,
# 28 Nov 2026. The user, with a set of reference pictures: a declared faction needs its own ship designs; fighters, scouts and
# bombers first, capital variants later. An original design language that sits beside the three powers':
#   round pods (Halcyon is lens, Varkesh hex, Ostrova diamond) with a ribbed DRIVE COLLAR round the aft hull,
#   big BUBBLE CANOPIES with frame bows, flat angular wings whose BLADE TIPS reach forward, engine NACELLES on the wings,
#   forked PRONGS under the nose, and PANEL INLAYS on worn grey plating in the company's own colour (the ACC role), so every
#   declared faction's fleet wears its founder's colour.
# Second pass, 28 Nov 2026 (the user: "pretty good but could use some polish and structural changes"): rounder pods with
# longer noses, plating seams and company bands; the collar ends in a tail cone and a bell nozzle; wings, blades and fins are
# bevelled slabs with knife edges (they were flat plates), their panels cut to the planform; nacelles are small pod-and-collar
# engines; each hull has a silhouette of its own (see each builder).
# Same conventions as beyond_hulls.py: nose +z, up +y, a colour ROLE per triangle; finish() sets the length.
import math
import numpy as np
from beyond_hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,barrel,ring,on_hull,cheek,loft_top,loft_side,DIA
from beyond_work import finish,tube
from beyond_recon import torpedo,seat,dish,limpets
PI=math.pi
N=16

# ------------------------------------------------------------------ sections, pods and their plating
def C(r,dy=0.0,dx=0.0,rx=None,n=N,flat=.82):
    # a round section (an ellipse when rx is given), its belly a little flatter
    rx=rx or r;return [(math.cos(a)*rx+dx,math.sin(a)*r*(1 if math.sin(a)>0 else flat)+dy) for a in np.linspace(0,2*PI,n,endpoint=False)]
def PR(n=N):
    # worn grey plating: light above, mid below, each facet a shade apart; the same either side
    h=n//2
    def f(i,j):
        if j<h:return (LIGHT,(.92,.97,1.0,1.03)[min(j,h-1-j,3)])
        return (MID,(.96,.89,.84,.8)[min(j-h,n-1-j,3)])
    return f
pod_role=PR()
def sec_at(H,z):
    S=sorted(H,key=lambda s:s[0]);z=min(max(z,S[0][0]),S[-1][0])
    for i in range(len(S)-1):
        if S[i][0]<=z<=S[i+1][0]:break
    t=(z-S[i][0])/((S[i+1][0]-S[i][0]) or 1);return [((1-t)*a[0]+t*b[0],(1-t)*a[1]+t*b[1]) for a,b in zip(S[i][1],S[i+1][1])]
def band(M,H,z0,z1,role,sh=1.0,lift=.006,js=None):
    # a strip of plating wrapped on a pod from z0 to z1, standing lift proud of it and sunk a little into it: a company
    # band, a seam (dark, thin) or a panel (js=(j0,j1): only between those points of the section, counted from the right
    # side over the crown, so (0,8) is the upper half)
    zs=sorted({z0,z1,*[s[0] for s in H if z0<s[0]<z1]});n=len(H[0][1]);rows=[]
    for z in zs:
        P=sec_at(H,z);cx=sum(p[0] for p in P)/n;cy=sum(p[1] for p in P)/n;row=[]
        for x,y in P:
            d=math.hypot(x-cx,y-cy) or 1;ux,uy=(x-cx)/d,(y-cy)/d
            row.append((np.array([x+ux*lift,y+uy*lift,z]),np.array([x-ux*.006,y-uy*.006,z])))
        rows.append(row)
    J=list(range(n)) if js is None else list(range(js[0],js[1]));ref=sum(p[1] for r in rows for k in ({*J,*[(j+1)%n for j in J]}) for p in [r[k]])/(len(rows)*len({*J,*[(j+1)%n for j in J]}))
    q=lambda a,b,c,d,s:(M.tri(a,b,c,role,s,ref=ref),M.tri(a,c,d,role,s,ref=ref))
    for i in range(len(rows)-1):
        for j in J:k=(j+1)%n;q(rows[i][j][0],rows[i][k][0],rows[i+1][k][0],rows[i+1][j][0],sh*(.94+.06*math.sin(PI*(j+.5)/(n/2))) if j<n//2 else sh*.85)
    for r in (rows[0],rows[-1]):
        for j in J:k=(j+1)%n;q(r[j][0],r[k][0],r[k][1],r[j][1],sh*.85)
    if js is not None:
        for j in (J[0],(J[-1]+1)%n):
            for i in range(len(rows)-1):q(rows[i][j][0],rows[i+1][j][0],rows[i+1][j][1],rows[i][j][1],sh*.85)
def worn(M,H,*ps):
    # worn plating: replaced panels a shade off the rest, each (z0,z1,j0,j1,shade) as band()'s js
    for z0,z1,j0,j1,sh in ps:band(M,H,z0,z1,LIGHT,sh,lift=.003,js=(j0,j1))
def seams(M,H,zs,w=.007):
    for z in zs:band(M,H,z-w/2,z+w/2,DARK,1.25,lift=.002)
def collar(M,z0,z1,R,n,x=0.0,y=0.0,tail=.09):
    # the drive collar, the line's signature: a dark sleeve round the aft hull with raised ribs and a company ring at its
    # fore end; aft of it a short tail cone and the bell nozzle (the nozzle's lip is at z0-tail)
    r=R*.74;zl=z0-tail
    tube(M,[(x,y,zl+.04),(x,y,z0),(x,y,z1)],[r*.9,R,R],DARK,1.05,16,cap0=False,cap1=True)
    for k in range(n):ring(M,(x,y,z0+(z1-z0)*(k+.5)/n),R*1.03,R*.07,MID,seg=20,sides=4)
    ring(M,(x,y,z1),R*1.05,R*.06,ACC,seg=20,sides=4);ring(M,(x,y,z0),R*.99,R*.05,MID,seg=20,sides=4)
    ring(M,(x,y,zl+.012),r*1.13,r*.06,MID,seg=20,sides=4);M.vent((x,y,zl),r)
def canopy(M,H,z,r,sq,bows=2,dy=0.0):
    # a bubble canopy seated on a pod at z: a sill, the glass, frame bows across it and a centre rail
    a,b,l=r*sq[0],r*sq[1],r*sq[2];c=np.array([0,min(loft_top(H,z+l*.8),loft_top(H,z-l*.8))-.006+dy,z])
    M.blob(tuple(c),r,MID,sub=2,squash=(sq[0]*1.1,sq[1]*.32,sq[2]*1.05),noise=0)
    M.blob(tuple(c),r,GLASS,sub=2,squash=sq,noise=0)
    for k in range(bows):
        dz=l*(-.5+(k+.5)/bows)*.95;f=math.sqrt(max(0,1-(dz/l)**2))
        pts=[c+[math.cos(t)*a*f*1.03,math.sin(t)*b*f*1.03,dz] for t in np.linspace(0,PI,11)]
        M.tube(pts,[.007]*len(pts),5,lambda i,j,n,p:(MID,.9),cap0=False,cap1=False)
    pts=[c+[0,b*1.02*math.sqrt(max(0,1-t*t)),t*l*.94] for t in np.linspace(-.97,.97,11)]
    M.tube(pts,[.006]*len(pts),5,lambda i,j,n,p:(MID,.9),cap0=False,cap1=False)   # the centre rail
    return c

# ------------------------------------------------------------------ wings, blades and fins: bevelled slabs
def cut(poly,ax,lo,hi):
    # the part of a convex polygon with lo <= p[ax] <= hi
    for bound,keep in ((lo,lambda v:v>=lo-1e-9),(hi,lambda v:v<=hi+1e-9)):
        out=[];n=len(poly)
        for i in range(n):
            p,q=poly[i],poly[(i+1)%n];kp,kq=keep(p[ax]),keep(q[ax])
            if kp:out.append(tuple(p))
            if kp!=kq:t=(bound-p[ax])/(q[ax]-p[ax]);out.append(tuple(p[m]+(q[m]-p[m])*t if m!=ax else bound for m in (0,1)))
        poly=out
        if len(poly)<3:return []
    return poly
def inset(poly,d):
    # a convex polygon drawn in by d (one number, or one per edge, edge i running from point i)
    n=len(poly);P=[np.array(p,float) for p in poly];c=sum(P)/n;D=d if isinstance(d,(list,tuple)) else [d]*n;L=[]
    for i in range(n):
        a,b=P[i],P[(i+1)%n];e=b-a;m=np.array([-e[1],e[0]]);m/=np.linalg.norm(m)+1e-12
        if m@(c-a)<0:m=-m
        L.append((a+m*D[i],e))
    out=[]
    for i in range(n):
        (p1,e1),(p2,e2)=L[i-1],L[i];A=np.array([e1,-e2]).T
        out.append(tuple(p2) if abs(np.linalg.det(A))<1e-9 else tuple(p1+np.linalg.solve(A,p2-p1)[0]*e1))
    return out
def _area(P):return .5*sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P)))
def _convex(P):
    s=[(P[(i+1)%len(P)][0]-P[i][0])*(P[(i+2)%len(P)][1]-P[(i+1)%len(P)][1])-(P[(i+1)%len(P)][1]-P[i][1])*(P[(i+2)%len(P)][0]-P[(i+1)%len(P)][0]) for i in range(len(P))]
    return all(v>=-1e-9 for v in s) or all(v<=1e-9 for v in s)
def _on(p,e):
    (ax,ay),(bx,by)=e;return abs((bx-ax)*(p[1]-ay)-(by-ay)*(p[0]-ax))<1e-7
def slab(M,poly,m3,th,role,sh=1.0,bev=.03,flat=None):
    # a bevelled slab: a convex outline (2D points, set in space by m3) whose faces are drawn in by bev, so every edge is
    # a knife edge; flat(a,b) names the edges left square (a root sunk in the hull, a joint with the next panel)
    poly=[tuple(p) for p in poly if p is not None]
    if len(poly)<3:return
    assert _convex(poly),('not convex',poly)
    n=len(poly);D=[0 if (flat and flat(poly[i],poly[(i+1)%n])) else bev for i in range(n)]
    while True:
        I=inset(poly,D)
        if _area(I)*_area(poly)>0 and abs(_area(I))>.2*abs(_area(poly)) and _convex(I):break
        D=[d*.6 for d in D]
        if max(D)<1e-4:I=poly;break
    P=[np.array(m3(p),float) for p in poly];Q=[np.array(m3(p),float) for p in I]
    nr=np.cross(P[1]-P[0],P[2]-P[0]);nr/=np.linalg.norm(nr)+1e-12;o=nr*th/2;c=sum(P)/n
    Ft=[q+o for q in Q];Fb=[q-o for q in Q]
    for F,k in ((Ft,1.0),(Fb,.8)):
        for i in range(1,n-1):M.tri(F[0],F[i],F[i+1],role,sh*k,ref=c)
        for i in range(n):
            j=(i+1)%n
            if D[i]:M.tri(P[i],P[j],F[j],role,sh*k*.9,ref=c);M.tri(P[i],F[j],F[i],role,sh*k*.9,ref=c)
    for i in range(n):
        j=(i+1)%n
        if D[i]:continue
        M.tri(Ft[i],Ft[j],Fb[j],role,sh*.88,ref=c);M.tri(Ft[i],Fb[j],Fb[i],role,sh*.88,ref=c)
        for v in (i,j):
            if np.linalg.norm(P[v]-Q[v])>1e-6:M.tri(P[v],Ft[v],Fb[v],role,sh*.88,ref=c)
def wing(M,sx,poly,y,th,role=LIGHT,sh=.98,bev=.03,k=0.0,x0=0.0,tip=None,root=None,sq=()):
    # a flat angular wing panel: (x,z) points on the right side, mirrored by sx; k: droop or rise per unit span outboard
    # of x0; tip: its part forward of that z is in the company colour (a blade's tip); sq: edges left square (edge i runs
    # from point i), as the root edge always is
    rx=min(p[0] for p in poly) if root is None else root;m3=lambda p:(sx*p[0],y+k*(p[0]-x0),p[1])
    E=[(tuple(poly[i]),tuple(poly[(i+1)%len(poly)])) for i in sq]
    fl=lambda a,b:(a[0]<=rx+1e-6 and b[0]<=rx+1e-6) or (tip is not None and abs(a[1]-tip)<1e-6 and abs(b[1]-tip)<1e-6) or any(_on(a,e) and _on(b,e) for e in E)
    if tip is None:slab(M,poly,m3,th,role,sh,bev,fl)
    else:slab(M,cut(poly,1,-9,tip),m3,th,role,sh,bev,fl);slab(M,cut(poly,1,tip,9),m3,th,ACC,.95,bev,fl)
def inlay(M,sx,poly,y,th,role=ACC,sh=.95,k=0.0,x0=0.0,t=.007):
    # a panel laid on the top face of a wing built with the same y, th, k and x0
    if len(poly)>=3:plate(M,[(sx*p[0],y+k*(p[0]-x0)+th/2+t/2-.002,p[1]) for p in poly],t,role,sh)
def panels(M,sx,poly,y,th,xs,d=.05,role=ACC,sh=.95,**kw):
    # company panels on a wing: its planform drawn in by d, kept between each pair of spans in xs
    P=inset(poly,d)
    for a,b in xs:inlay(M,sx,cut(P,0,a,b),y,th,role,sh,**kw)
def fin(M,sx,base,poly,cant=0.0,th=.024,split=None,tip=None,role=LIGHT,bev=.014):
    # a fin: (z,h) points, h up from base=(x,y) along a line canted outboard by cant degrees (h below 0 hangs down);
    # the part beyond h=split, or forward of z=tip, is in the company colour
    ca,sa=math.cos(math.radians(cant)),math.sin(math.radians(cant));m3=lambda p:(sx*(base[0]+p[1]*sa),base[1]+p[1]*ca,p[0])
    ax,v=(1,split) if split is not None else (0,tip)
    fl=lambda a,b:(abs(a[1])<1e-6 and abs(b[1])<1e-6) or (v is not None and abs(a[ax]-v)<1e-6 and abs(b[ax]-v)<1e-6)
    if v is None:slab(M,poly,m3,th,role,.96,bev,fl)
    else:
        lo,hi=(cut(poly,ax,-9,v),cut(poly,ax,v,9)) if (v>0 or ax==0) else (cut(poly,ax,v,9),cut(poly,ax,-9,v))
        slab(M,lo,m3,th,role,.96,bev,fl);slab(M,hi,m3,th,ACC,.95,bev,fl)
def nacelle(M,c,r,L,ribs=3):
    # a wing engine, a small pod and collar of its own: a light cowl with a company intake ring, a dark intake and its
    # spinner; a ribbed dark sleeve aft and a bell nozzle (its lip at the nacelle's aft end)
    x,y,z=c;z0,z1=z-L/2,z+L/2;rv=r*.76;zc=z0+L*.34
    M.tube([(x,y,z0+.04),(x,y,z0+.1),(x,y,zc),(x,y,zc+.001),(x,y,z1-L*.2),(x,y,z1)],[rv*.9,r*.96,r*.96,r,r,r*.9],12,lambda i,j,n,p:(DARK,1.05) if i<2 else ((LIGHT,.96) if p[1]>y else (MID,.92)),cap0=False,cap1=False)
    for k in range(ribs):ring(M,(x,y,z0+.1+(zc-z0-.1)*(k+.5)/ribs),r*.99,r*.075,MID,seg=14,sides=4)
    ring(M,(x,y,zc),r*1.02,r*.06,ACC,seg=14,sides=4)
    ring(M,(x,y,z1-.004),r*.92,r*.12,ACC,seg=14,sides=4)
    tube(M,[(x,y,z1-.06),(x,y,z1-.02)],[r*.89,r*.89],DARK,.5,12,cap0=False,cap1=True)
    M.blob((x,y,z1-.02),r*.34,MID,sub=1,squash=(1,1,1.5),noise=0)
    M.vent((x,y,z0),rv)
def prong(M,x,y,z0,z1,w,h):
    # a forked prong reaching forward under the nose, a company band behind its point
    loft(M,[(z0,DIA(w,h,x,y)),(z1-.2,DIA(w*.85,h*.85,x,y)),(z1,DIA(.004,.004,x*.85,y))],lambda i,j:(LIGHT,1.0) if j<2 else (MID,.9))
    loft(M,[(z1-.26,DIA(w*.97,h*.97,x,y)),(z1-.2,DIA(w*.93,h*.93,x,y)),(z1-.15,DIA(w*.7,h*.7,x*.96,y))],(ACC,.95))
def scoop(M,x,y,z0,z1,r):
    # an intake scoop half sunk in a pod's flank, feeding the collar: open and dark at the front, tapering aft
    tube(M,[(x,y,z0),(x,y,z0+(z1-z0)*.6),(x,y,z1)],[r*.45,r,r],MID,.95,8,cap0=True,cap1=True)
    tube(M,[(x,y,z1-.004),(x,y,z1+.003)],[r*.78,r*.78],DARK,.5,8,cap0=False,cap1=True)
def lamp(M,p,r=.016):M.blob(tuple(p),r,WIN,sub=1,noise=0)
def strips(M,H,z0,z1,n=2):
    # sensor strips let into a pod's flanks: a dark panel either side with lit windows in it (the scouts)
    for js in ((0,1),(7,8)):
        band(M,H,z0,z1,DARK,1.2,lift=.004,js=js)
        for k in range(n):a=z0+(z1-z0)*(k+.18)/n;band(M,H,a,a+(z1-z0)*.64/n,WIN,1.0,lift=.008,js=js)

# ------------------------------------------------------------------ Quill: light fighter
def quill():   # a dart: a slim pod and collar, short swept wings whose long blades reach forward past the canopy, a vee tail
    M=Mesh(201)
    H=[(-.62,C(.125)),(-.3,C(.14)),(.1,C(.135)),(.4,C(.115,-.005)),(.62,C(.085,-.012)),(.8,C(.05,-.02)),(.9,C(.022,-.026)),(.95,C(.006,-.03))]
    loft(M,H,pod_role);collar(M,-.74,-.44,.152,4)
    canopy(M,H,.3,.105,(.8,.85,2.0))
    band(M,H,.6,.66,ACC);seams(M,H,(.02,-.24));band(M,H,-.2,-.03,ACC,js=(3,5));worn(M,H,(.68,.78,1,4,.9),(-.2,-.0,5,7,.9),(.04,.2,0,2,.92))
    WI=[(.1,.08),(.5,-.28),(.5,-.56),(.1,-.62)];BL=[(.44,-.6),(.66,-.5),(.7,.4),(.5,-.2)]
    for sx in (1,-1):
        prong(M,sx*.085,-.08,.2,1.07,.028,.034)
        wing(M,sx,WI,-.02,.034,sq=(1,))
        panels(M,sx,WI,-.02,.034,((.19,.3),(.32,.43)));inlay(M,sx,cut(inset(WI,.04),1,-.5,-.488),-.02,.034,DARK,1.2)
        wing(M,sx,BL,-.02,.03,bev=.022,tip=.1)
        barrel(M,(sx*.19,-.035,-.02),.46,.014)
        scoop(M,sx*.135,.045,-.44,-.16,.04)
        fin(M,sx,(.07,.11),[(-.36,0),(-.62,.27),(-.74,.27),(-.72,0)],cant=28,th=.022,split=.19)
    fin(M,1,(0,-.1),[(-.4,0),(-.6,-.12),(-.72,-.12),(-.72,0)],th=.02,split=-.07)
    return finish(M,2.05,1.0)

# ------------------------------------------------------------------ Spur: medium fighter
def spur():    # the pod and collar, a nacelle on each wing, drooped outer panels ending in tall spur blades that point forward, a chin gun in the fork
    M=Mesh(202)
    H=[(-.75,C(.15)),(-.4,C(.175)),(.0,C(.18)),(.4,C(.16,-.005)),(.68,C(.115,-.012)),(.86,C(.07,-.02)),(.98,C(.03,-.026)),(1.04,C(.008,-.03))]
    loft(M,H,pod_role);collar(M,-.9,-.52,.197,5)
    canopy(M,H,.42,.125,(.82,.85,2.1))
    band(M,H,.74,.8,ACC);seams(M,H,(.12,));worn(M,H,(.82,.92,4,7,.9),(-.4,-.16,1,3,.9),(.14,.3,6,8,.92))
    on_hull(M,H,-.5,.1,.04,.02,MID,.95);on_hull(M,H,-.2,-.08,.046,.026,ACC,.95);on_hull(M,H,-.44,-.3,.03,.026,DARK,1.1)   # spine fairing, its company block and a vent
    barrel(M,(0,-.15,.35),.6,.02)                                                                                    # the chin gun, between the prongs
    WI=[(.14,.22),(.56,-.08),(.56,-.6),(.14,-.72)];WO=[(.6,-.1),(.98,-.36),(.98,-.6),(.6,-.64)]
    for sx in (1,-1):
        prong(M,sx*.1,-.12,.3,1.17,.03,.036)
        wing(M,sx,WI,-.03,.046,sq=(1,))
        panels(M,sx,WI,-.03,.046,((.23,.35),(.37,.49)),.055);inlay(M,sx,cut(inset(WI,.045),1,-.56,-.546),-.03,.046,DARK,1.2)
        nacelle(M,(sx*.6,-.03,-.3),.088,.95)
        barrel(M,(sx*.36,-.055,.0),.5,.017)
        wing(M,sx,WO,-.03,.036,k=-.33,x0=.6,bev=.026,sq=(1,))
        inlay(M,sx,cut(inset(WO,.045),0,.7,.9),-.03,.036,k=-.33,x0=.6)
        fin(M,sx,(.97,-.15),[(-.66,.2),(-.54,.22),(.3,-.02),(-.16,-.11),(-.62,-.1)],cant=38,th=.03,tip=.0,bev=.018)   # the spur blade
        scoop(M,sx*.17,.06,-.52,-.2,.045)
        lamp(M,(sx*1.09,.0,-.62))
    fin(M,1,(0,-.13),[(-.5,0),(-.72,-.13),(-.86,-.13),(-.86,0)],th=.022,split=-.08)
    return finish(M,2.4,1.0)

# ------------------------------------------------------------------ Warden: heavy fighter
def warden():  # a trident: the pod between two long gun booms that reach past the nose, a broad wing joining them, forward-swept outer blades
    M=Mesh(203)
    H=[(-.8,C(.19)),(-.4,C(.22)),(.0,C(.225)),(.4,C(.2,-.005)),(.66,C(.15,-.012)),(.84,C(.095,-.02)),(.96,C(.045,-.028)),(1.02,C(.012,-.032))]
    loft(M,H,pod_role);collar(M,-.94,-.52,.24,6)
    canopy(M,H,.42,.14,(.82,.85,2.1))
    band(M,H,.7,.76,ACC);seams(M,H,(.1,));worn(M,H,(.78,.9,1,4,.9),(.12,.3,6,8,.9),(-.5,-.2,1,3,.92))
    on_hull(M,H,-.44,-.02,.1,.05,MID,.95);on_hull(M,H,-.4,-.06,.078,.056,DARK,.9)                                  # dorsal missile box
    for z in (-.31,-.23,-.15):on_hull(M,H,z-.006,z+.006,.085,.06,MID,.9)
    WI=[(.2,.36),(.6,.14),(.6,-.7),(.2,-.84)];WO=[(.62,-.76),(1.12,-.6),(1.22,.24),(.62,-.02)]
    for sx in (1,-1):
        prong(M,sx*.1,-.16,.4,1.14,.03,.036)
        B=[(z,C(r,0,sx*.62,n=12)) for z,r in ((-.72,.085),(-.3,.1),(.5,.095),(.9,.07),(1.1,.04),(1.22,.008))]
        loft(M,B,PR(12));collar(M,-.84,-.6,.112,3,sx*.62)                                                           # gun boom, its own collar and drive
        band(M,B,.9,.96,ACC);seams(M,B,(.3,));worn(M,B,(.34,.6,1,3,.9) if sx>0 else (.0,.28,3,5,.9))
        for dy in (.075,-.075):barrel(M,(sx*.71,dy,.5),.56,.02)
        wing(M,sx,WI,0,.055,sq=(1,))
        P=inset(WI,.055);inlay(M,sx,cut(P,1,-.08,.3),0,.055);inlay(M,sx,cut(P,1,-.66,-.16),0,.055,MID,.9);inlay(M,sx,cut(cut(P,1,-.58,-.24),0,.3,.5),0,.055,DARK,1.2,t=.012)
        wing(M,sx,WO,-.01,.04,tip=.0)
        inlay(M,sx,cut(cut(inset(WO,.05),0,.7,1.05),1,-.56,-.3),-.01,.04,MID,.9)
        tube(M,[(sx*.95,-.065,-.5),(sx*.95,-.065,-.08)],[.04,.04],DARK,.9,8);M.blob((sx*.95,-.065,-.08),.04,ACC,sub=1,squash=(1,1,1.6),noise=0)   # missile pod under the blade
        fin(M,sx,(.62,.07),[(-.4,0),(-.72,.36),(-.84,.36),(-.8,0)],cant=8,th=.03,split=.26)
        fin(M,sx,(.62,-.06),[(-.5,0),(-.72,-.15),(-.82,-.15),(-.8,0)],th=.024)
        scoop(M,sx*.2,.1,-.52,-.16,.05)
    return finish(M,2.8,1.0)

# ------------------------------------------------------------------ Lantern: scout
def outrider(): # a slim round pod with a glazed lantern nose in a frame cage, a sensor lance under it, tip nacelles with small blades, a dorsal dish
    M=Mesh(204)
    H=[(-.6,C(.095,flat=1)),(-.3,C(.11,flat=1)),(.1,C(.112,flat=1)),(.5,C(.104,flat=1))]
    loft(M,H,pod_role);collar(M,-.72,-.46,.122,3)
    M.blob((0,0,.5),.104,GLASS,sub=2,squash=(1,1,2.1),noise=0)                                                      # the glass nose
    ring(M,(0,0,.5),.106,.014,MID,seg=20,sides=4);ring(M,(0,0,.61),.092,.007,MID,seg=16,sides=4)
    for a in (PI/2,PI/2+2*PI/3,PI/2-2*PI/3):
        pts=[(math.cos(a)*.106*math.sqrt(max(0,1-t*t)),math.sin(a)*.106*math.sqrt(max(0,1-t*t)),.5+t*.218) for t in np.linspace(0,.97,8)]
        M.tube(pts,[.007]*len(pts),5,lambda i,j,n,p:(MID,.9),cap0=False,cap1=False)
    lamp(M,(0,0,.712),.022)                                                                                          # the lantern's eye, where the cage meets
    loft(M,[(.02,C(.02,-.1,n=8,flat=1)),(.2,C(.045,-.1,n=8,flat=1)),(.48,C(.04,-.1,n=8,flat=1)),(.62,C(.018,-.125,n=8,flat=1))],(MID,.92))   # chin fairing
    tube(M,[(0,-.128,.5),(0,-.128,1.16)],[.016,.008],LIGHT,.9,6);lamp(M,(0,-.128,1.16),.024)                        # the sensor lance, under the glass
    for sx in (1,-1):plate(M,[(0,-.128,1.0),(sx*.08,-.128,.9),(sx*.08,-.128,.87),(0,-.128,.93)],.006,ACC)
    band(M,H,.38,.44,ACC);seams(M,H,(.0,));strips(M,H,.06,.34);worn(M,H,(.04,.3,2,4,.9),(-.4,-.2,5,7,.9))
    dish(M,(0,.128,-.14),.078)
    limpets(M,(0,-.118,-.1))
    WI=[(.09,.0),(.44,-.2),(.44,-.46),(.09,-.56)];BL=[(.5,-.52),(.6,-.46),(.63,.1),(.53,-.2)]
    for sx in (1,-1):
        wing(M,sx,WI,-.01,.026,bev=.02,sq=(1,))
        panels(M,sx,WI,-.01,.026,((.17,.26),(.28,.37)),.04)
        nacelle(M,(sx*.48,-.01,-.3),.052,.56,ribs=2)
        wing(M,sx,BL,-.01,.022,bev=.016,tip=-.08)
        barrel(M,(sx*.2,-.03,-.13),.34,.011)
        tube(M,[(sx*.1,.03,.4),(sx*.3,.03,.08)],[.007,.005],LIGHT,.9,5);M.blob((sx*.3,.03,.08),.014,ACC,sub=1,noise=0)   # whisker aerials
    fin(M,1,(0,.09),[(-.34,0),(-.58,.24),(-.7,.24),(-.7,0)],th=.02,split=.16)
    fin(M,1,(0,-.09),[(-.4,0),(-.58,-.12),(-.68,-.12),(-.68,0)],th=.018)
    return finish(M,2.1,1.0)

# ------------------------------------------------------------------ Pathfinder: advanced scout
def pathfinder():  # a bigger pod carrying a forward-facing sensor dish on a raked dorsal mast, wing nacelles and blades, limpet racks, a beacon device
    M=Mesh(205)
    H=[(-.72,C(.13)),(-.4,C(.155)),(.0,C(.16)),(.36,C(.145,-.005)),(.62,C(.1,-.012)),(.8,C(.06,-.02)),(.9,C(.028,-.026)),(.96,C(.008,-.03))]
    loft(M,H,pod_role);collar(M,-.86,-.52,.177,4);cheek(M,H,.2,.34,.013,-.05)
    canopy(M,H,.38,.115,(.82,.85,2.0))
    band(M,H,.66,.72,ACC);seams(M,H,(.1,));strips(M,H,-.36,.04,3);worn(M,H,(.74,.84,4,7,.9),(-.3,.06,1,3,.9),(.12,.22,5,8,.92))
    fin(M,1,(0,.13),[(-.1,0),(-.14,.3),(-.3,.3),(-.44,0)],th=.04,role=MID,bev=.012)                                 # the dorsal mast
    D=np.array([0,.43,-.1]);dish(M,tuple(D),.17,MID,axis='z')                                                        # the forward-facing dish, its feed on three struts
    for a in (PI/2,PI/2+2*PI/3,PI/2-2*PI/3):tube(M,[D+[math.cos(a)*.15,math.sin(a)*.15,.01],D+[0,0,.14]],[.006,.006],LIGHT,.9,4)
    lamp(M,D+[0,0,.14],.026)
    box(M,(0,-.15,.0),(.1,.06,.22),ACC);lamp(M,(0,-.18,.06),.02)                                                    # beacon device
    WI=[(.14,.12),(.6,-.2),(.6,-.55),(.14,-.68)];BL=[(.66,-.66),(.78,-.58),(.82,.12),(.7,-.2)]
    for sx in (1,-1):
        prong(M,sx*.08,-.1,.3,1.06,.026,.032)
        wing(M,sx,WI,-.02,.036,sq=(1,))
        panels(M,sx,WI,-.02,.036,((.24,.37),(.39,.52)));inlay(M,sx,cut(inset(WI,.04),1,-.52,-.508),-.02,.036,DARK,1.2)
        nacelle(M,(sx*.64,-.02,-.36),.068,.72)
        wing(M,sx,BL,-.02,.028,bev=.018,tip=-.1)
        tube(M,[(sx*.36,-.06,-.42),(sx*.36,-.06,-.1)],[.035,.035],DARK,.9,6);limpets(M,(sx*.36,-.095,-.15),3)       # limpet rack
        fin(M,sx,(.08,.13),[(-.44,0),(-.66,.25),(-.78,.25),(-.76,0)],cant=32,th=.022,split=.17)
    return finish(M,2.3,1.0)

# ------------------------------------------------------------------ Ram: bomber
def ram():     # a broad flat pod on twin collared drives, a heavy fork braced by a ram bar under the nose, torpedoes slung under forward-reaching wings, a turret on the spine
    M=Mesh(206)
    H=[(-.95,C(.13,0,0,.24)),(-.6,C(.17,0,0,.32)),(-.1,C(.185,0,0,.35)),(.4,C(.165,-.005,0,.3)),(.7,C(.125,-.012,0,.2)),(.9,C(.075,-.02,0,.11)),(1.0,C(.035,-.026,0,.05)),(1.05,C(.01,-.03,0,.014))]
    loft(M,H,pod_role);cheek(M,H,.55,.4,.017,-.04)
    canopy(M,H,.5,.125,(.85,.85,2.0))
    seat(M,(0,loft_top(H,-.3)+.02,-.3),.115)                                                                        # the turret's seat, on the spine
    band(M,H,.76,.83,ACC);seams(M,H,(.2,-.55));band(M,H,-.1,.14,ACC,js=(3,5));worn(M,H,(.86,.96,1,4,.9),(.22,.5,6,8,.9),(-.5,-.1,1,3,.92),(-.9,-.6,4,6,.9))
    WI=[(.3,.28),(.85,-.16),(.85,-.66),(.3,-.82)];BL=[(.78,-.74),(1.0,-.62),(1.06,.42),(.84,-.08)]
    for sx in (1,-1):
        loft(M,[(z,C(r,0,sx*.2,n=12)) for z,r in ((-1.0,.125),(-.6,.125),(-.25,.05))],PR(12));collar(M,-1.08,-.8,.135,4,sx*.2)
        prong(M,sx*.13,-.11,.15,1.3,.05,.06)
        wing(M,sx,WI,-.02,.05,sq=(1,))
        panels(M,sx,WI,-.02,.05,((.4,.57),(.6,.77)),.06);inlay(M,sx,cut(inset(WI,.05),1,-.6,-.586),-.02,.05,DARK,1.2)
        wing(M,sx,BL,-.02,.038,bev=.028,tip=.08)
        box(M,(sx*.58,-.065,-.3),(.03,.06,.3),DARK,sh=.9);torpedo(M,(sx*.58,-.13,-.62),.85,.058)                     # torpedo slung on a pylon
        fin(M,sx,(.22,.1),[(-.7,0),(-.96,.34),(-1.08,.34),(-1.06,0)],cant=20,th=.028,split=.25)
    box(M,(0,-.11,1.0),(.27,.03,.05),DARK,sh=1.1)                                                                    # the ram bar across the fork
    loft(M,[(-.55,C(.03,-.14,0,.06,n=12)),(-.3,C(.07,-.145,0,.13,n=12)),(.15,C(.07,-.145,0,.13,n=12)),(.35,C(.03,-.14,0,.06,n=12))],lambda i,j:(MID,.9) if 0<j<6 else (DARK,1.2))   # bomb bay
    return finish(M,2.7,1.0)

# ------------------------------------------------------------------ Breaker: heavy bomber
def breaker(): # a long pod, tandem canopies, a big collar, a shoulder wing on two heavy nacelles with four torpedoes under it and blades at its tips, a twin-fin tail clear of the rear turret
    M=Mesh(207)
    H=[(-.95,C(.19)),(-.5,C(.225)),(.0,C(.23)),(.45,C(.205,-.005)),(.78,C(.15,-.012)),(.98,C(.09,-.02)),(1.1,C(.04,-.028)),(1.16,C(.012,-.032))]
    loft(M,H,pod_role);collar(M,-1.12,-.7,.245,6);cheek(M,H,.62,.4,.018,-.07)
    canopy(M,H,.64,.105,(.85,.85,1.7));canopy(M,H,.3,.105,(.85,.85,1.7))
    seat(M,(0,loft_top(H,-.42)+.03,-.42),.123)                                                                      # the rear turret's seat
    band(M,H,.86,.92,ACC);seams(M,H,(.08,-.6));band(M,H,-.22,.04,ACC,js=(3,5));worn(M,H,(.94,1.06,1,4,.9),(.1,.4,0,2,.9),(-.56,-.2,6,8,.92))
    WI=[(.16,.22),(1.12,-.12),(1.12,-.5),(.16,-.68)];BL=[(1.04,-.56),(1.28,-.44),(1.34,.34),(1.1,-.06)];TP=[(.2,-.8),(.6,-.94),(.6,-1.12),(.2,-1.1)]
    for sx in (1,-1):
        prong(M,sx*.11,-.14,.4,1.3,.036,.044)
        wing(M,sx,WI,.1,.055,sq=(1,))
        P=inset(WI,.06);inlay(M,sx,cut(P,0,.26,.5),.1,.055);inlay(M,sx,cut(P,0,.76,1.02),.1,.055);inlay(M,sx,cut(cut(P,0,.55,.7),1,-.42,-.2),.1,.055,DARK,1.2,t=.012)
        inlay(M,sx,cut(inset(WI,.05),1,-.5,-.486),.1,.055,DARK,1.2)
        nacelle(M,(sx*.62,-.02,-.3),.105,.95,ribs=4)
        wing(M,sx,BL,.1,.04,bev=.028,tip=.04)
        for x,z in ((.36,-.6),(.9,-.56)):box(M,(sx*x,.045,-.3),(.03,.06,.3),DARK,sh=.9);torpedo(M,(sx*x,-.01,z),.74,.05)   # torpedoes on pylons under the wing
        wing(M,sx,TP,.05,.035,bev=.022,sq=(1,))
        fin(M,sx,(.6,.05),[(-.78,-.02),(-.96,.34),(-1.16,.34),(-1.14,-.14),(-.9,-.14)],th=.03,split=.24)             # the tail's end fins
    loft(M,[(-.5,C(.03,-.185,0,.06,n=12)),(-.25,C(.07,-.19,0,.13,n=12)),(.25,C(.07,-.19,0,.13,n=12)),(.45,C(.03,-.185,0,.06,n=12))],lambda i,j:(MID,.9) if 0<j<6 else (DARK,1.2))   # bomb bay
    return finish(M,2.9,1.0)

FREEHOLD=[('Fighters',[('Quill','Light fighter',quill),('Spur','Medium fighter',spur),('Warden','Heavy fighter',warden)]),
          ('Scouts',[('Outrider','Scout',outrider),('Pathfinder','Advanced scout',pathfinder)]),
          ('Bombers',[('Ram','Bomber',ram),('Breaker','Heavy bomber',breaker)])]
