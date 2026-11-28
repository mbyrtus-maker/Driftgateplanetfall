# Driftgate Beyond: the Freehold line's capital ships for declared player factions (preview, not in the model pack yet). First
# pass, 28 Nov 2026. The user: "Capital ships need to be variants of current capital ships that match the new aesthetic"; on a
# first draft that kept the Halcyon layouts: "way too much like the current ones. Please use the inspiration pictures." Second
# pass: each keeps its class's working parts (torpedoes, point defence, bridge, assault bay, shield generator, flight deck and
# launch mouths, main gun) but takes its shape from the Freehold fighters and the reference traits - a round central hull in a
# great ribbed ring, huge flat wing arms whose spear tips reach past the nose, wing-mounted engines, a wedge hull between long
# side hulls with engines and canted fins at its rear corners - original, not any one reference ship:
#   Marshal   (escort)    a round hull through a great ribbed ring; two broad wings that sweep out and run forward into spears
#             past the bow, torpedo pods on the spears, point defence along the wings, engines under the wing roots
#   Arbiter   (destroyer) a long round hull through the ring; a tall forward-raked dorsal arm and a short keel arm, forward-
#             swept spear wings, the main gun a run of ribbed collars out of the nose, turrets on the arm and spears
#   Homestead (carrier)   a wedge hull whose top is the flight deck between two long side hulls: each a hangar forward (its
#             launch mouth at the bow) and an engine aft under a tall canted fin, joined to the wedge by flat wing plates
# Capitals keep a bridge with a lit window band (no bubble canopies).
import math
import numpy as np
from beyond_hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,ring,on_hull,loft_side
from beyond_work import finish,lights
from beyond_capitals import tube,pd,spots,mouth,shieldgen,windows,sidewin,bore
from beyond_recon import dish
PI=math.pi
# shared shapes, kept local (the work-ship file is reworked separately)
def RR(w,h,c,dx=0.0,dy=0.0,k=4):
    P=[];ctr=[(w-c,h-c),(-(w-c),h-c),(-(w-c),-(h-c)),(w-c,-(h-c))]
    for q,(cx,cy) in enumerate(ctr):
        for j in range(k):a=(q+j/(k-1))*PI/2;P.append((cx+math.cos(a)*c+dx,cy+math.sin(a)*c+dy))
    return P
def rr_role(i,j):
    if j==3:return (LIGHT,1.0)
    if j in (0,1,2,4,5,6):return (LIGHT,.96)
    if j in (7,15):return (LIGHT,.9)
    if j==11:return (MID,.85)
    return (MID,.9)
def collar(M,z0,z1,R,n,x=0.0,y=0.0):
    tube(M,[(x,y,z0),(x,y,z1)],[R,R],DARK,1.05,16)
    for k in range(n):ring(M,(x,y,z0+(z1-z0)*(k+.5)/n),R*1.03,R*.07,MID,seg=20,sides=4)
    ring(M,(x,y,z1),R*1.05,R*.06,ACC,seg=20,sides=4)
def side(M,H,z0,z1,y0,y1,role=ACC,d=.004,sh=.95):
    for sx in (1,-1):
        P=[(sx*(loft_side(H,z,y)+d),y,z) for z,y in ((z0,y0),(z1,y0),(z1,y1),(z0,y1))];plate(M,P,.006,role,sh)
def hatch2(M,H,z0,z1,hw,dx=0.0):
    on_hull(M,H,z0,z1,hw,.005,ACC,.9,dx=dx);on_hull(M,H,z0+.025,z1-.025,hw-.025,.009,DARK,.75,dx=dx)

def C(r,dy=0.0,dx=0.0,n=14):return [(math.cos(a)*r+dx,math.sin(a)*r+dy) for a in np.linspace(0,2*PI,n,endpoint=False)]
def c_role(i,j):return (LIGHT,1.0) if 0<j<7 else (MID,.9)
def band(M,z0,z1,w,h,c,dx=0.0,dy=0.0,role=ACC):
    # a company-colour band round a rounded-box hull or prong
    loft(M,[(z0,RR(w+.012,h+.012,c+.006,dx,dy)),(z1,RR(w+.012,h+.012,c+.006,dx,dy))],(role,.92))
def sponson(M,x,y,z0,z1,r):
    # a round turret sponson along the flank, tapered ends, company bands near each end
    loft(M,[(z0,C(r*.35,y,x)),(z0+.3,C(r,y,x)),(z1-.3,C(r,y,x)),(z1,C(r*.35,y,x))],c_role)
    for z in (z0+.38,z1-.38):ring(M,(x,y,z),r*1.03,r*.08,ACC,seg=22,sides=4)
def blade(M,sx,x,y,z0,z1,w=.14,th=.04):
    # a forward-reaching blade on a prong's outer flank (the Freehold fighters' signature), a knife tip in company colour
    P=[(sx*x,y,z0),(sx*(x+w),y,z0+.3),(sx*(x+w*.45),y,z1),(sx*x,y,z1-.12)];plate(M,P,th,LIGHT,.95)
    t=.3;plate(M,[(sx*(x+w*(.45+.55*t)),y+th/2+.003,z1-(z1-z0-.3)*t),(sx*(x+w*.45),y+th/2+.003,z1),(sx*x+sx*w*.2,y+th/2+.003,z1-.1)],.006,ACC,.95)
def keel(M,z0,z1,w,h,y):
    # a lower hull layer under the main hull: capitals read layered, not as one slab
    loft(M,[(z0,RR(w*.6,h*.6,h*.3,0,y)),(z0+.3,RR(w,h,h*.45,0,y)),(z1-.3,RR(w,h,h*.45,0,y)),(z1,RR(w*.5,h*.6,h*.3,0,y+.02))],rr_role)
def bell(M,z,R,r,y=0.0,x=0.0):
    # a nozzle bell standing out of a collar's aft end, so the drive's glow shows
    tube(M,[(x,y,z),(x,y,z-.06),(x,y,z-.1)],[R,R*.9,r*1.12],MID,.9,16,cap0=False,cap1=False);M.vent((x,y,z-.1),r)
def fh_bridge(M,c,s=1.0):
    # the Freehold bridge: a rounded-box pedestal and a wider head with a wrap-round lit window band, a company band and a mast
    x,y,z=c
    loft(M,[(z-.45*s,RR(.12*s,.05*s,.03*s,x,y)),(z-.3*s,RR(.18*s,.12*s,.06*s,x,y+.04*s)),(z+.1*s,RR(.18*s,.12*s,.06*s,x,y+.04*s)),(z+.22*s,RR(.1*s,.06*s,.04*s,x,y+.01*s))],rr_role)
    yb=y+.2*s
    Hh=[(z-.32*s,RR(.18*s,.06*s,.04*s,x,yb)),(z-.17*s,RR(.27*s,.1*s,.05*s,x,yb)),(z+.18*s,RR(.27*s,.1*s,.05*s,x,yb)),(z+.32*s,RR(.15*s,.06*s,.03*s,x,yb-.01*s))]
    loft(M,Hh,rr_role)
    band(M,z-.12*s,z-.04*s,.27*s,.1*s,.05*s,x,yb)
    windows(M,x,.34*s,yb+.02*s,z+.26*s)
    for sx in (1,-1):sidewin(M,x+sx*.278*s,yb+.02*s,z+.0*s,z+.17*s)
    tube(M,[(x,yb+.08*s,z-.2*s),(x,yb+.45*s,z-.22*s)],[.016,.009],LIGHT,.9,5);ring(M,(x,yb+.32*s,z-.21*s),.045*s,.008,ACC,seg=10,sides=4,axis='y')
    dish(M,(x+.12*s,yb+.13*s,z-.18*s),.06*s);tube(M,[(x+.12*s,yb+.09*s,z-.18*s),(x+.12*s,yb+.12*s,z-.18*s)],[.012,.012],LIGHT,.9,5)

def inl(M,P,th,u0,u1,v0,v1,role=ACC):
    # a company-colour panel on a flat plate's upper face; P a quad (P0,P1 along u, P3,P2 at v=1)
    P=[np.array(p,float) for p in P];n=np.cross(P[1]-P[0],P[3]-P[0]);n/=np.linalg.norm(n)
    if n[1]<0:n=-n
    q=lambda u,v:(1-v)*((1-u)*P[0]+u*P[1])+v*((1-u)*P[3]+u*P[2])+n*(th/2+.004)
    plate(M,[q(u0,v0),q(u1,v0),q(u1,v1),q(u0,v1)],.006,role,.95)
def wing(M,sx,pts,y,th,role=LIGHT,sh=1.0):
    P=[(sx*x,y,z) for x,z in pts];plate(M,P,th,role,sh);return P
def ringhull(M,z0,z1,R,n,y=0.0):
    # the great ribbed ring round a capital's hull: a dark drum, raised ribs, company lips, a lit band
    collar(M,z0,z1,R,n,0,y);ring(M,(0,y,z0),R*1.05,R*.05,ACC,seg=28,sides=4)
    ring(M,(0,y,(z0+z1)/2),R*1.035,R*.02,WIN,seg=28,sides=4)
def pod(M,secs,x=0.0,y=0.0):
    loft(M,[(z,C(r,y+dy,x)) for z,r,dy in secs],c_role)
def tfin(M,x,y,z,h,l,lean):
    sx=1 if x>=0 else -1
    plate(M,[(x,y,z),(x+sx*lean,y+h,z-l*.5),(x+sx*lean,y+h,z-l*.8),(x,y,z-l)],.05,LIGHT,.95)
    plate(M,[(x+sx*lean*.75,y+h*.75,z-l*.38),(x+sx*lean,y+h,z-l*.5),(x+sx*lean,y+h,z-l*.8),(x+sx*lean*.75,y+h*.75,z-l*.84)],.056,ACC,.95)

# ============================================================== Marshal: escort
def marshal():
    M=Mesh(221)
    pod(M,[(-2.0,.22,0),(-1.8,.3,0),(.6,.33,0),(1.4,.26,-.02),(1.85,.12,-.04),(1.95,.04,-.05)])                     # round hull
    ringhull(M,-1.15,-.35,.46,8)
    for sx in (1,-1):
        W=wing(M,sx,[(.4,-1.15),(1.55,-.95),(1.65,.2),(.4,-.25)],0,.07)                                              # broad wing
        inl(M,W,.07,.12,.45,.15,.85);inl(M,W,.07,.55,.88,.15,.85)
        S=wing(M,sx,[(1.12,.05),(1.62,.2),(1.22,2.05),(1.02,.5)],.012,.07,LIGHT,.97)                                   # the spear, past the bow
        plate(M,[(sx*1.17,.054,1.15),(sx*1.32,.054,1.0),(sx*1.24,.054,1.85),(sx*1.18,.054,1.7)],.006,ACC,.95)
        pod(M,[(.95,.03,.07),(1.1,.075,.07),(1.65,.075,.07),(1.8,.03,.07)],sx*1.22)                                  # torpedo pod on the spear
        for dx in (-.03,.03):tube(M,[(sx*1.22+dx,.07,1.7),(sx*1.22+dx,.07,1.82)],[.022,.022],DARK,.8,6,cap1=False)
        pod(M,[(-1.55,.08,-.13),(-1.4,.16,-.13),(-.4,.16,-.13),(-.15,.06,-.13)],sx*.85)                                # engine under the wing root
        collar(M,-1.75,-1.45,.17,3,sx*.85,-.13);M.vent((sx*.85,-.13,-1.79),.13)
        for x,z in ((1.0,-.65),(1.38,-.3),(1.32,.55)):pd(M,(sx*x,.035,z),.075)
        tfin(M,sx*1.5,.035,-.6,.32,.38,.1)
    fh_bridge(M,(0,.31,.65),.85)
    shieldgen(M,(0,.33,-1.65),.12)
    box(M,(0,-.35,.3),(.3,.12,.6),DARK,sh=.8)                                                                    # ventral assault bay
    collar(M,-2.3,-1.95,.28,4);bell(M,-2.3,.24,.19)
    for z in (.1,.95):ring(M,(0,0,z),.335,.02,ACC,seg=24,sides=4)
    lights(M,[(1.22,.08,1.95),(-1.22,.08,1.95),(0,-.02,1.95)],.04)
    return finish(M,3.6,1.0)

# ============================================================== Arbiter: destroyer
def arbiter():
    M=Mesh(222)
    pod(M,[(-2.3,.22,0),(-2.1,.32,0),(1.0,.33,0),(1.8,.25,0),(2.15,.15,0)])
    ringhull(M,-1.3,-.45,.47,8)
    tube(M,[(0,0,2.1),(0,0,3.05)],[.08,.065],DARK,.95,10,cap0=False,cap1=False)                                   # the main gun out of the nose
    for z in (2.2,2.55):collar(M,z,z+.2,.14-.03*(z-2.2),3);ring(M,(0,0,z+.27),.1,.016,WIN,seg=16,sides=5)
    ring(M,(0,0,3.05),.07,.016,ACC,seg=14,sides=4);bore(M,(0,0,3.05),.055)
    plate(M,[(0,.42,-1.3),(0,.42,-.45),(0,1.45,.55),(0,1.45,.12)],.08,LIGHT,.97)                                    # the tall forward-raked dorsal arm
    plate(M,[(.044,.75,-.6),(.044,.75,-.35),(.044,1.3,.3),(.044,1.3,.1)],.006,ACC,.95);plate(M,[(-.044,.75,-.6),(-.044,.75,-.35),(-.044,1.3,.3),(-.044,1.3,.1)],.006,ACC,.95)
    pod(M,[(-.1,.03,1.45),(.05,.08,1.45),(.55,.08,1.45),(.7,.03,1.45)]);pd(M,(0,1.53,.3),.08)
    plate(M,[(0,-.42,-1.3),(0,-.42,-.5),(0,-.85,-.25),(0,-.85,-.65)],.08,MID,.95)                                    # keel arm
    for sx in (1,-1):
        W=wing(M,sx,[(.42,-1.3),(1.2,-1.05),(1.35,-.2),(.42,-.5)],0,.06);inl(M,W,.06,.2,.8,.2,.8)
        S=wing(M,sx,[(1.0,-.4),(1.38,-.25),(1.15,1.6),(.98,.4)],.01,.06,LIGHT,.97)
        plate(M,[(sx*1.08,.047,.45),(sx*1.22,.047,.3),(sx*1.15,.047,1.35),(sx*1.08,.047,1.2)],.006,ACC,.95)
        pd(M,(sx*1.12,.04,.9),.07);pd(M,(sx*.95,.03,-.85),.07)
        pod(M,[(-1.75,.07,-.12),(-1.6,.14,-.12),(-.6,.14,-.12),(-.4,.05,-.12)],sx*.8)
        collar(M,-1.95,-1.65,.15,3,sx*.8,-.12);M.vent((sx*.8,-.12,-1.99),.11)
        for z0,z1 in ((-.2,.5),(1.1,1.7)):sidewin(M,sx*.33,.05,z0,z1)
    fh_bridge(M,(0,.31,-1.85),.9)
    shieldgen(M,(0,-.33,.6),.12,up=False)
    collar(M,-2.65,-2.25,.3,4);bell(M,-2.65,.26,.2)
    for z in (.2,1.3):ring(M,(0,0,z),.335,.02,ACC,seg=24,sides=4)
    return finish(M,4.1,1.0)

# ============================================================== Homestead: carrier
def homestead():
    M=Mesh(223)
    H=[(-2.0,RR(.85,.3,.14)),(-1.7,RR(.9,.34,.15)),(.6,RR(.62,.3,.13)),(1.9,RR(.3,.18,.08,0,-.04)),(2.2,RR(.18,.1,.05,0,-.05))]
    loft(M,H,rr_role)                                                                                             # the wedge
    plate(M,[(-.7,.345,-1.55),(.7,.345,-1.55),(.5,.305,.55),(-.5,.305,.55)],.012,MID,.95)                         # flight deck
    spots(M,[(-.3,-1.1),(.3,-1.1),(0,.15)],.13,.32)
    for x in (-.3,.3):plate(M,[(x-.012,.354,-1.5),(x+.012,.354,-1.5),(x+.012,.316,.45),(x-.012,.316,.45)],.003,WIN,.9)
    windows(M,0,.26,.02,2.08)
    for sx in (1,-1):
        x=sx*1.38;Hs=[(-2.35,RR(.24,.22,.1,x)),(-2.1,RR(.3,.28,.12,x)),(1.5,RR(.3,.28,.12,x)),(1.85,RR(.26,.24,.11,x,-.01))]
        loft(M,Hs,rr_role)                                                                                        # side hull: hangar forward, engine aft
        mouth(M,(x,-.01,1.85),.36,.26)
        band(M,1.55,1.62,.3,.28,.12,x);band(M,-.2,-.12,.3,.28,.12,x)
        collar(M,-2.7,-2.3,.26,4,x);bell(M,-2.7,.22,.17,0,x)
        tfin(M,x,.27,-1.4,.55,.7,sx*.0+.18)
        W=wing(M,sx,[(.6,-1.75),(1.1,-1.75),(1.1,.9),(.6,.4)],-.02,.08);inl(M,W,.08,.15,.85,.12,.5);inl(M,W,.08,.15,.85,.58,.9)
        S=wing(M,sx,[(1.6,.6),(1.82,.85),(1.72,2.35),(1.6,1.8)],0,.06,LIGHT,.97)                                     # a spear blade off the hangar's outer flank
        plate(M,[(sx*1.67,.034,1.6),(sx*1.75,.034,1.6),(sx*1.72,.034,2.2),(sx*1.66,.034,1.95)],.006,ACC,.95)
        for z in (-1.3,-.35,.6):pd(M,(x,.28,z),.075)
        for z0,z1 in ((-1.8,-.6),(.0,1.2)):sidewin(M,x+sx*.303,.08,z0,z1)
    fh_bridge(M,(.42,.33,-1.05),1.05)
    shieldgen(M,(-.45,.34,-1.6),.15)
    for x in (-.4,.4):collar(M,-2.35,-1.95,.2,3,x,0);bell(M,-2.35,.17,.14,0,x)
    lights(M,[(1.38,.2,1.9),(-1.38,.2,1.9),(0,.06,2.2)],.04)
    return finish(M,4.6,1.0)

FREEHOLD_CAP=[('Marshal','Escort',marshal,'Shrike'),('Arbiter','Destroyer',arbiter,'Peregrine'),('Homestead','Carrier',homestead,'Sovereign')]
