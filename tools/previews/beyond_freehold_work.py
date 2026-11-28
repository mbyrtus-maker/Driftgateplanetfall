# Driftgate Beyond: the Freehold line's work ships (miners and haulers) for declared player factions (preview, not in the model
# pack yet). First pass, 28 Nov 2026, alongside the Freehold fighters (beyond_freehold.py) in the same design language: round
# pods, ribbed drive collars, bubble canopies, forward prongs and blades, panel inlays in the company colour (ACC). Work ships
# take the powers' work-ship conventions (beyond_work.py): about 12% more girth, mining heads recorded with lens_head (the
# game's beams leave from them), charge launchers, hatches, and a gun or two.
# Helpers are kept local (not imported from beyond_freehold.py) so the two files can be reworked independently.
import math
import numpy as np
from beyond_hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,barrel,ring,on_hull,cheek,loft_top,DIA
from beyond_work import finish,tube,drill,lens_head,launcher,hatch,lights
PI=math.pi

def C(r,dy=0.0,dx=0.0,rx=None,n=12):
    rx=rx or r;return [(math.cos(a)*rx+dx,math.sin(a)*r*(1 if math.sin(a)>0 else .82)+dy) for a in np.linspace(0,2*PI,n,endpoint=False)]
def pod_role(i,j):return (LIGHT,1.0) if 0<j<6 else ((LIGHT,.94) if j in (0,6) else (MID,.9))
def collar(M,z0,z1,R,n,x=0.0,y=0.0,role=DARK):
    tube(M,[(x,y,z0),(x,y,z1)],[R,R],role,1.05,16)
    for k in range(n):ring(M,(x,y,z0+(z1-z0)*(k+.5)/n),R*1.03,R*.07,MID,seg=20,sides=4)
    ring(M,(x,y,z1),R*1.05,R*.06,ACC,seg=20,sides=4)
def canopy(M,c,r,sq,bows=2):
    c=np.array(c,float);a,b,l=r*sq[0],r*sq[1],r*sq[2];M.blob(tuple(c),r,GLASS,sub=2,squash=sq,noise=0)
    for k in range(bows):
        dz=l*(-.4+.8*(k+.5)/bows);f=math.sqrt(max(0,1-(dz/l)**2))
        pts=[c+[math.cos(t)*a*f*1.04,math.sin(t)*b*f*1.04,dz] for t in np.linspace(0,PI,11)]
        M.tube(pts,[.008]*len(pts),5,lambda i,j,n,p:(MID,.9),cap0=False,cap1=False)
def inlay(M,pts_xz,y,role=ACC):plate(M,[(x,y+.003,z) for x,z in pts_xz],.006,role,.95)
def wing(M,pts_xz,y,th,role=LIGHT,sh=1.0):plate(M,[(x,y,z) for x,z in pts_xz],th,role,sh)
def prong(M,x,y,z0,z1,w,h):
    loft(M,[(z0,DIA(w,h,x,y)),(z1-.15,DIA(w*.85,h*.85,x,y)),(z1,DIA(w*.3,h*.3,x*.9,y))],lambda i,j:(LIGHT,1.0) if j<2 else (MID,.9))
    loft(M,[(z1-.17,DIA(w*.9,h*.9,x,y)),(z1-.1,DIA(w*.7,h*.7,x*.95,y))],(ACC,.95))
def drum(M,c,r,L,bands=3,role=MID):
    # a cargo or ore drum along z: a round tank with end caps, ribbed bands and company-colour hoops
    x,y,z=c;tube(M,[(x,y,z-L/2),(x,y,z-L/2+.04),(x,y,z+L/2-.04),(x,y,z+L/2)],[r*.86,r,r,r*.86],role,.95,14)
    for k in range(bands):ring(M,(x,y,z-L/2+L*(k+.5)/bands),r*1.03,r*.06,DARK,seg=22,sides=4)
    for s in (-1,1):ring(M,(x,y,z+s*(L/2-.07)),r*1.04,r*.05,ACC,seg=22,sides=4)
def crate(M,c,size):
    # a container module: a box, company-colour end frames, a dark door panel on top
    x,y,z=c;w,h,l=size;box(M,c,size,LIGHT,sh=.9)
    for s in (-1,1):box(M,(x,y,z+s*(l/2-.02)),(w*1.04,h*1.04,.04),ACC,sh=.9)
    plate(M,[(x-w*.3,y+h/2+.004,z-l*.25),(x+w*.3,y+h/2+.004,z-l*.25),(x+w*.3,y+h/2+.004,z+l*.25),(x-w*.3,y+h/2+.004,z+l*.25)],.006,DARK,.8)
def stripes(M,H,zs,hw):
    for z in zs:on_hull(M,H,z-.03,z+.03,hw,.008,ACC,.9)

# ============================================================== MINERS
def spade():      # light miner: a chubby pod with a big bubble, two fork arms holding a mining lens between their tips, a ribbed ore drum underneath
    M=Mesh(211)
    H=[(-.72,C(.16)),(-.62,C(.22)),(-.1,C(.25)),(.3,C(.23)),(.55,C(.16,-.01))]
    loft(M,H,pod_role);collar(M,-.66,-.4,.24,4);M.vent((-.0,0,-.76),.11)
    canopy(M,(0,.2,.3),.15,(.95,.8,1.5))
    drum(M,(0,-.26,-.1),.13,.75,3)
    for sx in (1,-1):
        prong(M,sx*.17,-.1,.1,.95,.06,.07)                                                                       # fork arm
        drill(M,(sx*.17,-.1,.78),.25,.05)
        wing(M,[(sx*.22,.05),(sx*.62,-.2),(sx*.62,-.42),(sx*.22,-.5)],-.02,.04)
        inlay(M,[(sx*.3,-.05),(sx*.54,-.22),(sx*.54,-.38),(sx*.3,-.43)],0)
        M.blob((sx*.62,-.02,-.31),.04,WIN,sub=1,noise=0)
        plate(M,[(sx*.12,.2,-.42),(sx*.22,.4,-.62),(sx*.22,.4,-.7),(sx*.12,.19,-.68)],.025,ACC,.95)
        barrel(M,(sx*.45,-.045,-.1),.3,.015)
    box(M,(0,-.1,.62),(.3,.06,.1),MID,sh=.9);lens_head(M,(0,-.1,.69),.07)                                       # the lens on a crossbar between the fork arms
    launcher(M,(0,-.39,-.05),2,pylon=.0)
    stripes(M,H,(-.25,),.1);lights(M,[(.15,.02,.55),(-.15,.02,.55)])
    return finish(M,2.0)

def quarry():     # medium miner: a cockpit pod forward of two big ore hoppers on blade wings; each hopper collared, a lens and drill at its nose
    M=Mesh(212)
    H=[(-.9,C(.13)),(-.8,C(.18)),(-.1,C(.2)),(.45,C(.18)),(.85,C(.1,-.01)),(1.0,C(.04,-.02))]
    loft(M,H,pod_role);collar(M,-.8,-.5,.2,4);M.vent((0,0,-.93),.1);cheek(M,H,.55,.3,.015,-.05)
    canopy(M,(0,.17,.45),.13,(.9,.75,1.9))
    for sx in (1,-1):
        x=sx*.62
        loft(M,[(-1.0,C(.14,0,x)),(-.9,C(.2,0,x)),(.35,C(.21,0,x)),(.7,C(.15,0,x)),(.85,C(.08,0,x))],pod_role)   # ore hopper
        collar(M,-.95,-.65,.22,4,x);M.vent((x,0,-1.04),.12)
        for z in (-.35,-.05,.25):hatch(M,(x,.205,z),.16,.2)
        drill(M,(x,0,.84),.38,.08);lens_head(M,(x,-.13,.72),.06)
        wing(M,[(sx*.18,.3),(sx*.43,.15),(sx*.43,-.55),(sx*.18,-.65)],0,.05)
        inlay(M,[(sx*.24,.15),(sx*.37,.06),(sx*.37,-.45),(sx*.24,-.5)],.025)
        wing(M,[(sx*.8,-.2),(sx*1.08,-.4),(sx*1.1,.15),(sx*.8,.05)],-.02,.035,LIGHT,.95)                          # outer blade reaching forward
        inlay(M,[(sx*.96,-.05),(sx*1.08,-.12),(sx*1.09,.12),(sx*.98,.06)],-.0025)
        launcher(M,(x,-.23,.1),3,pylon=.07)
        plate(M,[(x,.22,-.55),(x,.48,-.85),(x,.48,-.95),(x,.22,-.93)],.03,ACC,.95)
    stripes(M,H,(.05,-.2),.08);lights(M,[(.12,-.03,.85),(-.12,-.03,.85)])
    return finish(M,2.6)

def bedrock():    # heavy miner: a broad flat hull whose prow forks into two great prongs, lenses at their tips and a big drill between; twin side drums; twin collared drives
    M=Mesh(213)
    H=[(-1.1,C(.15,0,0,.3)),(-1.0,C(.22,0,0,.45)),(-.2,C(.25,0,0,.5)),(.35,C(.22,0,0,.45)),(.6,C(.16,-.02,0,.32))]
    loft(M,H,pod_role)
    canopy(M,(0,.25,.28),.15,(.95,.75,1.6))
    tube(M,[(0,-.04,.5),(0,-.04,.75)],[.12,.11],DARK,.9,12);drill(M,(0,-.04,.75),.55,.11)                          # the great drill between the prongs
    for sx in (1,-1):
        prong(M,sx*.32,-.03,.3,1.25,.1,.11)
        lens_head(M,(sx*.32,-.15,1.0),.07)
        drum(M,(sx*.68,-.02,-.3),.2,1.1,4,LIGHT)                                                                       # ore drum on each flank
        plate(M,[(sx*.4,-.02,.1),(sx*.52,-.02,.1),(sx*.52,-.02,-.7),(sx*.4,-.02,-.7)],.08,DARK,.9)               # its clamp to the hull
        tube(M,[(sx*.25,0,-1.25),(sx*.25,0,-.8)],[.15,.15],MID,.95,14);collar(M,-1.22,-.9,.16,4,sx*.25);M.vent((sx*.25,0,-1.28),.13)
        plate(M,[(sx*.25,.12,-.85),(sx*.36,.5,-1.15),(sx*.36,.5,-1.25),(sx*.25,.12,-1.2)],.03,LIGHT,.95)
        plate(M,[(sx*.335,.42,-1.07),(sx*.36,.5,-1.15),(sx*.36,.5,-1.25),(sx*.335,.42,-1.24)],.034,ACC,.95)
        launcher(M,(sx*.68,-.2,.25),3,pylon=.03)
        barrel(M,(sx*.5,.1,.0),.32,.018)
        for z in (-.6,-.25):hatch(M,(sx*.2,loft_top(H,z,sx*.2)+.005,z),.18,.22)
    stripes(M,H,(-.85,),.2);lights(M,[(.2,.05,.6),(-.2,.05,.6)])
    return finish(M,3.2)

# ============================================================== HAULERS
def packet():     # light hauler: a cockpit pod forward of one big ribbed cargo drum, a forked tail, a forward blade each side
    M=Mesh(214)
    H=[(-.1,C(.16)),(.3,C(.18)),(.6,C(.12,-.01)),(.8,C(.04,-.02))]
    loft(M,H,pod_role);canopy(M,(0,.15,.38),.12,(.9,.75,1.7))
    drum(M,(0,0,-.35),.27,.75,4,LIGHT)                                                                           # the hold
    collar(M,-.88,-.7,.2,3);M.vent((0,0,-.92),.11)
    for sx in (1,-1):
        wing(M,[(sx*.25,-.1),(sx*.55,-.25),(sx*.6,.3),(sx*.45,.1)],-.02,.035)
        inlay(M,[(sx*.45,0),(sx*.55,-.1),(sx*.58,.22),(sx*.48,.1)],-.0025)
        plate(M,[(sx*.1,.15,-.72),(sx*.3,.45,-.95),(sx*.3,.45,-1.03),(sx*.1,.14,-.98)],.025,ACC,.95)              # forked tail
        hatch(M,(sx*.2,.205,-.35),.1,.45)
        barrel(M,(sx*.12,-.1,.35),.3,.014)
    stripes(M,H,(.05,),.08);lights(M,[(.12,0,.6),(-.12,0,.6)])
    return finish(M,2.0)

def drover():     # medium hauler: a spine with a cockpit pod forward and four cargo drums clamped round it, wing nacelles, a collared drive
    M=Mesh(215)
    H=[(-1.0,C(.12)),(-.9,C(.16)),(.5,C(.16)),(.8,C(.2)),(1.05,C(.15,-.01)),(1.2,C(.05,-.02))]
    loft(M,H,pod_role);collar(M,-.95,-.65,.19,4);M.vent((0,0,-1.03),.11)
    canopy(M,(0,.2,.85),.13,(.9,.75,1.6))
    for sx in (1,-1):
        for sy in (1,-1):drum(M,(sx*.27,sy*.18,-.05),.15,1.0,3,LIGHT)
        plate(M,[(sx*.1,0,.4),(sx*.4,0,.4),(sx*.4,0,-.5),(sx*.1,0,-.5)],.06,DARK,.9)                             # clamp plate between the drums
        wing(M,[(sx*.4,.2),(sx*.85,-.1),(sx*.85,-.5),(sx*.4,-.55)],0,.04)
        inlay(M,[(sx*.48,.1),(sx*.78,-.1),(sx*.78,-.42),(sx*.48,-.47)],.02)
        tube(M,[(sx*.88,0,-.75),(sx*.88,0,.15)],[.09,.09],MID,.95,12);ring(M,(sx*.88,0,.15),.09,.012,ACC,seg=16,sides=4);M.vent((sx*.88,0,-.76),.08)
        plate(M,[(sx*.88,.08,-.4),(sx*.88,.38,-.68),(sx*.88,.38,-.78),(sx*.88,.08,-.76)],.03,ACC,.95)
        barrel(M,(sx*.17,-.08,.95),.3,.015)
    stripes(M,H,(.62,),.1);lights(M,[(.15,0,1.0),(-.15,0,1.0)])
    return finish(M,2.6)

def caravan():    # heavy hauler: a long spine carrying a 3x3 rack of container modules, a raised bridge forward, a broad collared drive block with three drives
    M=Mesh(216)
    H=[(-1.25,C(.18)),(-1.15,C(.22)),(.9,C(.22)),(1.2,C(.26)),(1.45,C(.18,-.01)),(1.6,C(.06,-.02))]
    loft(M,H,pod_role)
    tube(M,[(0,.2,1.05),(0,.3,1.15)],[.1,.12],MID,.95,12);canopy(M,(0,.38,1.2),.14,(1.0,.65,1.3))             # raised bridge
    for i,z in enumerate((.6,0.0,-.6)):
        for x in (-.42,0,.42):
            if x==0:crate(M,(0,.38,z),(.38,.28,.52))                                                              # top row rides on the spine
            crate(M,(x,0,z),(.38,.36,.52)) if x else None
        box(M,(0,.18,z),(.12,.12,.4),DARK,sh=.9)
    for sx in (1,-1):
        box(M,(sx*.21,0,0),(.06,.1,1.9),DARK,sh=.9)                                                              # rack rails
        tube(M,[(sx*.42,-.05,-1.45),(sx*.42,-.05,-.95)],[.14,.14],MID,.95,14);collar(M,-1.42,-1.1,.15,4,sx*.42,-.05);M.vent((sx*.42,-.05,-1.48),.12)
        box(M,(sx*.3,-.03,-1.05),(.25,.12,.2),MID,sh=.9)
        plate(M,[(sx*.42,.1,-1.05),(sx*.42,.5,-1.3),(sx*.42,.5,-1.42),(sx*.42,.1,-1.4)],.03,ACC,.95)
        barrel(M,(sx*.2,-.1,1.35),.3,.016)
    collar(M,-1.35,-1.0,.25,5);M.vent((0,0,-1.38),.14)
    lights(M,[(.2,0,1.4),(-.2,0,1.4)])
    return finish(M,3.3)

FREEHOLD_WORK=[('Miners',[('Spade','Light miner',spade),('Quarry','Medium miner',quarry),('Bedrock','Heavy miner',bedrock)]),
               ('Haulers',[('Packet','Light hauler',packet),('Drover','Medium hauler',drover),('Caravan','Heavy hauler',caravan)])]
