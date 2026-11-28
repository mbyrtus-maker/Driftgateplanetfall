# Driftgate Beyond: the declared player factions' own hull line, "Freehold" (preview, not in the model pack yet). First pass,
# 28 Nov 2026. The user, with a set of reference pictures: a declared faction needs its own ship designs; fighters, scouts and
# bombers first, capital variants later. An original design language that sits beside the three powers':
#   round pods (Halcyon is lens, Varkesh hex, Ostrova diamond) with a ribbed DRIVE COLLAR round the aft hull,
#   big BUBBLE CANOPIES with frame bows, flat angular wings whose BLADE TIPS reach forward, engine NACELLES on the wings,
#   forked PRONGS under the nose, and PANEL INLAYS on worn grey plating in the company's own colour (the ACC role), so every
#   declared faction's fleet wears its founder's colour.
# Same conventions as beyond_hulls.py: nose +z, up +y, a colour ROLE per triangle; finish() sets the length.
import math
import numpy as np
from beyond_hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,barrel,ring,on_hull,cheek,loft_top,DIA
from beyond_work import finish,tube
from beyond_recon import torpedo,seat,dish,limpets
PI=math.pi

def C(r,dy=0.0,dx=0.0,rx=None,n=12):
    # a round section (an ellipse when rx is given), its belly a little flatter
    rx=rx or r;return [(math.cos(a)*rx+dx,math.sin(a)*r*(1 if math.sin(a)>0 else .82)+dy) for a in np.linspace(0,2*PI,n,endpoint=False)]
def pod_role(i,j):return (LIGHT,1.0) if 0<j<6 else ((LIGHT,.94) if j in (0,6) else (MID,.9))
def collar(M,z0,z1,R,n,x=0.0,y=0.0):
    # the drive collar: a dark sleeve round the aft hull with raised ribs, the line's signature
    tube(M,[(x,y,z0),(x,y,z1)],[R,R],DARK,1.05,16,cap0=True,cap1=True)
    for k in range(n):ring(M,(x,y,z0+(z1-z0)*(k+.5)/n),R*1.03,R*.07,MID,seg=20,sides=4)
    ring(M,(x,y,z1),R*1.05,R*.06,ACC,seg=20,sides=4)
def canopy(M,c,r,sq,bows=2):
    # a bubble canopy and its frame bows
    c=np.array(c,float);a,b,l=r*sq[0],r*sq[1],r*sq[2];M.blob(tuple(c),r,GLASS,sub=2,squash=sq,noise=0)
    for k in range(bows):
        dz=l*(-.45+.9*(k+.5)/bows*.9);f=math.sqrt(max(0,1-(dz/l)**2))
        pts=[c+[math.cos(t)*a*f*1.04,math.sin(t)*b*f*1.04,dz] for t in np.linspace(0,PI,11)]
        M.tube(pts,[.007]*len(pts),5,lambda i,j,n,p:(MID,.9),cap0=False,cap1=False)
    pts=[c+[0,b*1.03*math.sqrt(max(0,1-t*t)),t*l*.92] for t in np.linspace(-.95,.95,11)]
    M.tube(pts,[.006]*len(pts),5,lambda i,j,n,p:(MID,.9),cap0=False,cap1=False)   # the centre rail
def inlay(M,pts_xz,y,role=ACC):
    # a company-colour panel laid on a flat wing whose top face is at y
    plate(M,[(x,y+.003,z) for x,z in pts_xz],.006,role,.95)
def wing(M,pts_xz,y,th,role=LIGHT,sh=1.0):plate(M,[(x,y,z) for x,z in pts_xz],th,role,sh)
def nacelle(M,c,r,L,ring_role=ACC):
    # a wing engine: a round pod, an intake ring and dark intake with a spinner forward, a nozzle aft
    x,y,z=c;z0,z1=z-L/2,z+L/2
    tube(M,[(x,y,z0+.03),(x,y,z0+L*.25),(x,y,z1-L*.18),(x,y,z1)],[r*.92,r,r,r*.96],MID,1.0,12,cap0=False,cap1=False)
    ring(M,(x,y,z1-.005),r*.98,r*.13,ring_role,seg=16,sides=4)
    tube(M,[(x,y,z1-.05),(x,y,z1-.004)],[r*.84,r*.84],DARK,.5,12,cap0=False,cap1=True)
    M.blob((x,y,z1-.01),r*.32,MID,sub=1,squash=(1,1,1.3),noise=0)
    for k in range(2):ring(M,(x,y,z0+L*(.12+.07*k)),r*1.02,r*.07,DARK,seg=16,sides=4)
    M.vent((x,y,z0),r*.86)
def prong(M,x,y,z0,z1,w,h):
    # a forked prong reaching forward under the nose, an accent tip
    loft(M,[(z0,DIA(w,h,x,y)),(z1-.18,DIA(w*.85,h*.85,x,y)),(z1,DIA(.004,.004,x*.8,y))],lambda i,j:(LIGHT,1.0) if j<2 else (MID,.9))
    loft(M,[(z1-.2,DIA(w*.9,h*.9,x,y)),(z1-.12,DIA(w*.62,h*.62,x*.95,y))],(ACC,.95))
def blade(M,sx,root_a,root_b,tip,mid,y,th):
    # a forward-reaching wing blade: (x,z) points, convex, tip forward; an accent tip panel
    wing(M,[(sx*root_a[0],root_a[1]),(sx*root_b[0],root_b[1]),(sx*tip[0],tip[1]),(sx*mid[0],mid[1])],y,th,LIGHT,.97)
    t=.32;p=lambda a,b:(sx*(a[0]+(b[0]-a[0])*t),a[1]+(b[1]-a[1])*t)
    inlay(M,[p(tip,root_b),(sx*tip[0],tip[1]),p(tip,mid)],y+th/2)
def stripes(M,H,zs,hw):
    for z in zs:on_hull(M,H,z-.03,z+.03,hw,.008,ACC,.9)

# ------------------------------------------------------------------ Quill: light fighter
def quill():   # a slim round pod, a ribbed drive collar, a bubble canopy, twin nose prongs, wing blades reaching forward
    M=Mesh(201)
    H=[(-.78,C(.1)),(-.7,C(.13)),(-.2,C(.14)),(.25,C(.13)),(.6,C(.08,-.01)),(.92,C(.02,-.02))]
    loft(M,H,pod_role);collar(M,-.7,-.42,.15,4);M.vent((0,0,-.8),.09)
    canopy(M,(0,.12,.27),.1,(.8,.72,2.0))
    for sx in (1,-1):
        prong(M,sx*.11,-.07,.15,1.04,.03,.035)
        barrel(M,(sx*.14,-.11,.2),.36,.014)
        wing(M,[(sx*.12,-.1),(sx*.6,-.32),(sx*.6,-.56),(sx*.12,-.6)],-.02,.03)
        inlay(M,[(sx*.22,-.2),(sx*.5,-.34),(sx*.5,-.5),(sx*.22,-.52)],-.005)
        blade(M,sx,(.58,-.6),(.72,-.52),(.76,.28),(.66,-.22),-.02,.026)
        plate(M,[(sx*.1,.1,-.38),(sx*.22,.3,-.6),(sx*.22,.3,-.68),(sx*.1,.1,-.66)],.02,MID,.95)
        plate(M,[(sx*.18,.23,-.53),(sx*.22,.3,-.6),(sx*.22,.3,-.68),(sx*.18,.23,-.64)],.024,ACC,.95)
    stripes(M,H,(-.05,-.17),.06)
    return finish(M,2.05,1.0)

# ------------------------------------------------------------------ Spur: medium fighter
def spur():    # the pod and collar, a nacelle on each wing, drooped outer panels ending in tall tip blades, chin prongs
    M=Mesh(202)
    H=[(-.95,C(.12)),(-.85,C(.17)),(-.2,C(.18)),(.35,C(.16)),(.75,C(.09,-.01)),(1.05,C(.02,-.02))]
    loft(M,H,pod_role);collar(M,-.86,-.5,.195,5);M.vent((0,0,-.98),.11)
    canopy(M,(0,.15,.38),.12,(.85,.75,2.2))
    for sx in (1,-1):
        prong(M,sx*.09,-.12,.3,1.18,.03,.035)
        wing(M,[(sx*.15,.15),(sx*.55,-.15),(sx*.55,-.62),(sx*.15,-.72)],-.03,.04)
        inlay(M,[(sx*.22,-.05),(sx*.46,-.22),(sx*.46,-.55),(sx*.22,-.62)],-.01)
        nacelle(M,(sx*.58,-.03,-.25),.08,.9)
        barrel(M,(sx*.48,-.05,.16),.36,.018)
        wing(M,[(sx*.64,-.1),(sx*.95,-.36),(sx*.95,-.6),(sx*.64,-.6)],-.07,.03,LIGHT,.95)
        inlay(M,[(sx*.7,-.2),(sx*.9,-.4),(sx*.9,-.55),(sx*.7,-.55)],-.055)
        plate(M,[(sx*.965,-.25,-.32),(sx*.965,.16,-.48),(sx*.965,.16,-.64),(sx*.965,-.25,-.62)],.03,LIGHT,.95)   # tall tip blade
        plate(M,[(sx*.965,.08,-.45),(sx*.965,.16,-.48),(sx*.965,.16,-.64),(sx*.965,.08,-.63)],.034,ACC,.95)
    stripes(M,H,(-.05,-.2,-.35),.075)
    return finish(M,2.4,1.0)

# ------------------------------------------------------------------ Warden: heavy fighter
def warden():  # a trident: the pod between two long gun booms that reach past the nose, a broad wing joining them
    M=Mesh(203)
    H=[(-1.0,C(.14)),(-.9,C(.2)),(-.2,C(.22)),(.4,C(.19)),(.8,C(.1,-.01)),(1.0,C(.03,-.02))]
    loft(M,H,pod_role);collar(M,-.9,-.5,.235,6);M.vent((0,0,-1.03),.13)
    canopy(M,(0,.19,.45),.13,(.85,.75,2.2))
    box(M,(0,.235,-.22),(.18,.06,.36),MID,sh=.95);box(M,(0,.268,-.22),(.14,.012,.3),DARK,sh=.8)   # dorsal missile box
    for sx in (1,-1):
        B=[(-.98,C(.07,0,sx*.62)),(-.9,C(.095,0,sx*.62)),(.5,C(.09,0,sx*.62)),(.95,C(.05,0,sx*.62)),(1.25,C(.006,0,sx*.6))]
        loft(M,B,pod_role);collar(M,-.9,-.66,.105,3,sx*.62);M.vent((sx*.62,0,-1.01),.075)        # gun boom, its own collar and drive
        loft(M,[(.98,C(.054,0,sx*.62)),(1.06,C(.045,0,sx*.62))],(ACC,.95))
        for dy in (.07,-.07):barrel(M,(sx*.7,dy,.45),.48,.02)
        wing(M,[(sx*.2,.3),(sx*.56,.1),(sx*.56,-.75),(sx*.2,-.85)],0,.05)
        inlay(M,[(sx*.26,.15),(sx*.5,.0),(sx*.5,-.3),(sx*.26,-.2)],.025);inlay(M,[(sx*.26,-.32),(sx*.5,-.42),(sx*.5,-.7),(sx*.26,-.75)],.025)
        blade(M,sx,(.68,-.75),(1.2,-.62),(1.28,.15),(.68,-.1),-.02,.035)
        tube(M,[(sx*.95,-.06,-.1),(sx*.95,-.06,-.55)],[.038,.038],DARK,.9,8)                                # missile pod under the outer wing
        plate(M,[(sx*.62,.08,-.55),(sx*.62,.42,-.85),(sx*.62,.42,-.95),(sx*.62,.08,-.92)],.03,LIGHT,.95)
        plate(M,[(sx*.62,.34,-.77),(sx*.62,.42,-.85),(sx*.62,.42,-.95),(sx*.62,.34,-.93)],.034,ACC,.95)
    stripes(M,H,(.05,-.48),.09)
    return finish(M,2.8,1.0)

# ------------------------------------------------------------------ Lantern: scout
def lantern(): # a slim pod with a glass nose, a sensor lance forward, stub wings with small nacelles, a dorsal sensor blister
    M=Mesh(204)
    H=[(-.8,C(.07)),(-.72,C(.1)),(-.2,C(.11)),(.2,C(.105)),(.5,C(.09))]
    loft(M,H,pod_role);collar(M,-.72,-.47,.12,3);M.vent((0,0,-.82),.07)
    canopy(M,(0,.01,.52),.1,(1.0,.98,2.1),bows=3)                                                                  # the glass nose
    ring(M,(0,0,.5),.104,.014,MID,seg=20,sides=4)
    tube(M,[(0,-.03,.7),(0,-.03,1.12)],[.014,.009],LIGHT,.9,5);M.blob((0,-.03,1.12),.025,ACC,sub=1,noise=0)
    ring(M,(0,-.03,.95),.04,.007,ACC,seg=10,sides=4);plate(M,[(-.04,-.03,.95),(.04,-.03,.95),(0,-.025,.954)],.005,ACC)
    dish(M,(0,.11,-.18),.065)
    limpets(M,(0,-.1,-.05))
    for sx in (1,-1):
        wing(M,[(sx*.1,-.05),(sx*.44,-.22),(sx*.44,-.45),(sx*.1,-.55)],-.02,.025)
        inlay(M,[(sx*.17,-.13),(sx*.36,-.24),(sx*.36,-.42),(sx*.17,-.47)],-.0075)
        nacelle(M,(sx*.49,-.02,-.3),.05,.56)
        barrel(M,(sx*.42,-.035,-.05),.26,.011)
    plate(M,[(0,.1,-.42),(0,.3,-.66),(0,.3,-.74),(0,.09,-.72)],.02,ACC,.95)
    return finish(M,2.1,1.0)

# ------------------------------------------------------------------ Pathfinder: advanced scout
def pathfinder():  # a bigger pod carrying a forward-facing sensor dish on a dorsal mast, wing nacelles, limpet pods, a beacon device
    M=Mesh(205)
    H=[(-.95,C(.1)),(-.85,C(.15)),(-.2,C(.16)),(.3,C(.15)),(.7,C(.08,-.01)),(.95,C(.02,-.02))]
    loft(M,H,pod_role);collar(M,-.85,-.55,.175,4);M.vent((0,0,-.98),.09)
    canopy(M,(0,.135,.35),.11,(.85,.75,2.1))
    plate(M,[(-.02,.14,-.05),(-.02,.36,-.18),(-.02,.36,-.3),(-.02,.14,-.35)],.035,MID,.95)                       # dorsal mast
    dish(M,(0,.4,-.2),.17,MID,axis='z');M.blob((0,.4,-.15),.035,WIN,sub=1,noise=0)                                 # the forward-facing dish and its feed
    box(M,(0,-.145,.0),(.1,.06,.22),ACC)                                                                            # beacon device
    for sx in (1,-1):
        cheek(M,H,.15,.3,.013,-.05)
        wing(M,[(sx*.14,.05),(sx*.6,-.25),(sx*.6,-.55),(sx*.14,-.65)],-.03,.03)
        inlay(M,[(sx*.22,-.07),(sx*.5,-.27),(sx*.5,-.5),(sx*.22,-.57)],-.015)
        nacelle(M,(sx*.64,-.03,-.35),.065,.7)
        tube(M,[(sx*.38,-.075,-.1),(sx*.38,-.075,-.45)],[.035,.035],DARK,.9,6);limpets(M,(sx*.38,-.11,-.15),3)
        blade(M,sx,(.66,-.68),(.74,-.62),(.76,.0),(.7,-.2),-.03,.024)
        plate(M,[(sx*.1,.12,-.6),(sx*.22,.32,-.84),(sx*.22,.32,-.92),(sx*.1,.11,-.88)],.02,ACC,.95)
    return finish(M,2.3,1.0)

# ------------------------------------------------------------------ Ram: bomber
def ram():     # a broad flat pod on twin collared drives, torpedoes slung under forward-reaching wings, a turret on the spine
    M=Mesh(206)
    H=[(-1.02,C(.12,0,0,.2)),(-.92,C(.16,0,0,.3)),(-.2,C(.18,0,0,.34)),(.4,C(.16,0,0,.3)),(.85,C(.09,-.01,0,.16)),(1.05,C(.03,-.02,0,.04))]
    loft(M,H,pod_role);cheek(M,H,.55,.34,.017,-.04)
    canopy(M,(0,.165,.5),.12,(.85,.75,2.0))
    seat(M,(0,loft_top(H,-.35)+.02,-.35),.115)                                                                      # the turret's seat, on the spine
    for sx in (1,-1):
        tube(M,[(sx*.2,0,-1.1),(sx*.2,0,-.55)],[.12,.12],MID,.95,12);collar(M,-1.1,-.82,.13,4,sx*.2);M.vent((sx*.2,0,-1.13),.1)
        wing(M,[(sx*.3,.2),(sx*.85,-.2),(sx*.85,-.66),(sx*.3,-.8)],-.02,.045)
        inlay(M,[(sx*.38,.05),(sx*.76,-.22),(sx*.76,-.6),(sx*.38,-.7)],.0025)
        blade(M,sx,(.82,-.72),(.98,-.62),(1.02,.35),(.9,-.1),-.02,.035)
        tube(M,[(sx*.56,-.04,-.28),(sx*.56,-.085,-.28)],[.02,.02],DARK,.9,4);torpedo(M,(sx*.56,-.12,-.6),.8,.055)   # torpedo slung on a pylon
        plate(M,[(sx*.2,.1,-.68),(sx*.32,.42,-.98),(sx*.32,.42,-1.08),(sx*.2,.1,-1.05)],.025,LIGHT,.95)
        plate(M,[(sx*.29,.34,-.9),(sx*.32,.42,-.98),(sx*.32,.42,-1.08),(sx*.29,.34,-1.06)],.03,ACC,.95)
    loft(M,[(-.55,C(.03,-.135,0,.06)),(-.3,C(.07,-.14,0,.13)),(.15,C(.07,-.14,0,.13)),(.35,C(.03,-.135,0,.06))],lambda i,j:(MID,.9) if 0<j<6 else (DARK,1.2))   # bomb bay
    stripes(M,H,(.1,-.05,-.6),.12)
    return finish(M,2.7,1.0)

# ------------------------------------------------------------------ Breaker: heavy bomber
def breaker(): # a long pod, tandem canopies, a big collar, a shoulder wing with four nacelles and torpedoes under it, a rear turret
    M=Mesh(207)
    H=[(-1.2,C(.14)),(-1.1,C(.2)),(-.3,C(.22)),(.45,C(.2)),(.95,C(.1,-.01)),(1.15,C(.025,-.02))]
    loft(M,H,pod_role);collar(M,-1.1,-.7,.235,6);M.vent((0,0,-1.23),.13);cheek(M,H,.6,.38,.018,-.06)
    canopy(M,(0,.19,.6),.1,(.85,.75,1.7));canopy(M,(0,.2,.3),.1,(.85,.75,1.7))
    seat(M,(0,loft_top(H,-.55)+.03,-.55),.123)                                                                      # the rear turret's seat
    for sx in (1,-1):
        wing(M,[(sx*.18,.15),(sx*1.25,-.2),(sx*1.25,-.5),(sx*.18,-.7)],.08,.05)
        inlay(M,[(sx*.3,.0),(sx*.5,-.08),(sx*.5,-.45),(sx*.3,-.55)],.105);inlay(M,[(sx*.68,-.13),(sx*.88,-.2),(sx*.88,-.45),(sx*.68,-.48)],.105)
        for x in (.6,1.0):
            nacelle(M,(sx*x,-.05,-.25),.085,.78)
            box(M,(sx*x,.03,-.3),(.05,.07,.4),MID,sh=.9)                                                               # pylon up into the wing
        tube(M,[(sx*.8,.055,-.3),(sx*.8,-.06,-.3)],[.018,.018],DARK,.9,4);torpedo(M,(sx*.8,-.1,-.62),.75,.05)
        plate(M,[(sx*1.26,-.12,-.18),(sx*1.26,.24,-.32),(sx*1.26,.24,-.48),(sx*1.26,-.12,-.52)],.03,LIGHT,.95)    # tip blades
        plate(M,[(sx*1.26,.16,-.29),(sx*1.26,.24,-.32),(sx*1.26,.24,-.48),(sx*1.26,.16,-.47)],.034,ACC,.95)
        plate(M,[(sx*.18,0,-.85),(sx*.6,0,-1.05),(sx*.6,0,-1.15),(sx*.18,0,-1.12)],.025,LIGHT,.95)              # tailplanes
        inlay(M,[(sx*.45,-1.0),(sx*.58,-1.06),(sx*.58,-1.13),(sx*.45,-1.12)],.0125)
    plate(M,[(0,.2,-.75),(0,.55,-1.08),(0,.55,-1.18),(0,.18,-1.15)],.03,LIGHT,.95)                                  # dorsal fin
    plate(M,[(0,.46,-.99),(0,.55,-1.08),(0,.55,-1.18),(0,.44,-1.16)],.034,ACC,.95)
    stripes(M,H,(.05,-.12),.1)
    return finish(M,2.9,1.0)

FREEHOLD=[('Fighters',[('Quill','Light fighter',quill),('Spur','Medium fighter',spur),('Warden','Heavy fighter',warden)]),
          ('Scouts',[('Lantern','Scout',lantern),('Pathfinder','Advanced scout',pathfinder)]),
          ('Bombers',[('Ram','Bomber',ram),('Breaker','Heavy bomber',breaker)])]
