# Driftgate Beyond: the Corvette (preview, not in the model pack yet). First pass, 29 Nov 2026.
# The biggest ship a pilot flies directly: about twice a heavy bomber (radius ~40 against ~20), half an escort. One hull per
# line, always THREE module sockets: one on the spine and one on each flank (the user: "Keep it always at three"). Each
# socket is a mounting cradle (rails, studs, a dark well) that any of the eleven shared module pods bolts onto; the pods are
# built once in a local frame (base on the plate at y=0, nose +z) and turned onto a socket, so every line carries the same
# pods in its own colours and anyone can read a corvette's fit at a glance (the hulls differ, the pods don't).
#   Halcyon "Heron"    - a long lens hull, gull wings, a glass bridge, its flank sockets on faired sponsons, shield nodes
#   Varkesh "Mastiff"  - an armoured smoothed-hex brick, a raised bridge block, flank shelves under armour skirts, four square drives
#   Ostrova "Monolith" - a diamond spire inside a reactor halo; the flank sockets hang on halo pylons, crystal fins, a vee tail
#   Freehold "Yeoman"  - a round pod with the ribbed drive collar, a bubble canopy, stub wings carrying the flank sockets, prongs
# Conventions as beyond_hulls.py: nose +z, up +y, a colour ROLE per triangle; built at its final length (~5.6), finish() keeps it.
import math
import numpy as np
from beyond_hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,barrel,ring,LENS,HEX,DIA,lens_role,hex_role,on_hull,cheek,loft_top,drivebox
from beyond_work import finish,tube,abox,crystal,SP,STAR
from beyond_recon import SMH,smh_role,dish,vee_tail
import beyond_freehold as FH
PI=math.pi
L_POD,W_POD=1.15,.56          # the module envelope: every pod fits a 1.15 x .56 footprint, at most .42 tall

# ------------------------------------------------------------------ sockets and mounting
def frame(n):
    n=np.array(n,float);n/=np.linalg.norm(n);z=np.array([0,0,1.0]);ex=np.cross(n,z);ex/=np.linalg.norm(ex);ez=np.cross(ex,n)
    return ex,n,ez
def mount(M,build,c,n):
    # build a part in a local frame (base at y=0, nose +z) and bolt it on at c, its up along n
    P=Mesh(7);build(P);ex,ey,ez=frame(n);c=np.array(c,float);R=np.array([ex,ey,ez]).T
    for t,r in zip(P.T,P.R):M.T.append(np.array([c+R@np.array(v,float) for v in t]));M.R.append(r)
    for e in P.eng:M.eng.append([c+R@np.array(e[0],float),*e[1:]])
    return M
def _socket(P):
    # the cradle: a dark well inside a raised rim, a rail down each side, four studs, a lit index lamp at the fore edge
    l,w=L_POD+.12,W_POD+.1
    box(P,(0,.012,0),(w,.024,l),MID,sh=.95);box(P,(0,.026,0),(w-.12,.006,l-.12),DARK,sh=1.25)
    for sx in (1,-1):box(P,(sx*(w/2-.025),.045,0),(.05,.04,l),LIGHT,sh=.92)
    for sx in (1,-1):
        for sz in (1,-1):P.blob((sx*(w/2-.08),.035,sz*(l/2-.09)),.022,ACC,sub=1,noise=0)
    P.blob((0,.035,l/2-.03),.018,WIN,sub=1,noise=0)
def socket(M,c,n,sock):M.socks=getattr(M,'socks',[]);M.socks.append((np.array(c,float),np.array(n,float)));mount(M,_socket,c,n);sock.append((c,n))
def fit(M,sock,pods):
    for (c,n),pod in zip(sock,pods):
        if pod:mount(M,PODS[pod][1],np.array(c,float)+np.array(n,float)/np.linalg.norm(n)*.03,n)

# ------------------------------------------------------------------ the eleven module pods (shared by every line)
def housing(P,h=.3,l=L_POD,w=W_POD,role=MID,taper=.9,dy=0.0):
    # a chamfered pod housing on the plate, a company band round it
    loft(P,[(-l/2,[(a,b+h/2+dy) for a,b in HEX(w/2,h/2)]),(l/2*.7,[(a,b+h/2+dy) for a,b in HEX(w/2,h/2)]),(l/2,[(a,b+h/2+dy) for a,b in HEX(w/2*taper,h/2*taper)])],(role,1.0))
    loft(P,[(-.1,[(a*1.02,b*1.02+h/2+dy) for a,b in HEX(w/2,h/2)]),(.0,[(a*1.02,b*1.02+h/2+dy) for a,b in HEX(w/2,h/2)])],(ACC,.95),cap0=False,cap1=False)
def p_weapons(P):   # a low armoured ring base and a twin-barrelled turret looking forward
    housing(P,.12,taper=.95);c=np.array([0,.2,.0])
    ring(P,(0,.13,0),.25,.03,DARK,seg=18,sides=4,axis='y');P.blob(tuple(c),.2,MID,sub=2,squash=(1,.55,1.15),noise=0)
    box(P,(0,.22,.12),(.18,.08,.14),DARK,sh=1.1)
    for sx in (1,-1):tube(P,[(sx*.06,.22,.15),(sx*.06,.22,.62)],[.026,.02],DARK,1.0,7);ring(P,(sx*.06,.22,.5),.032,.008,ACC,seg=10,sides=4)
    P.blob((0,.31,-.05),.06,GLASS,sub=1,squash=(1,.6,1.3),noise=0)
def p_cargo(P):     # a container: ribbed sides, end frames in the company colour
    housing(P,.36,taper=1.0,role=LIGHT)
    for z in (-.3,0,.3):box(P,(0,.18,z),(W_POD+.03,.37,.04),MID,sh=.9)
    for z in (-L_POD/2+.02,L_POD/2-.02):box(P,(0,.18,z),(W_POD+.04,.38,.04),ACC,sh=.95)
    box(P,(0,.365,0),(.3,.01,.7),DARK,sh=1.1)
def p_smuggling(P): # looks like a Cargo Bay on purpose (scans and eyes see a container), a darker false panel the only tell
    p_cargo(P);box(P,(0,.18,-.15),(W_POD+.035,.12,.22),DARK,sh=1.15)
def p_hangar(P):    # a tall bay, its door forward: a dark mouth in a lit frame, a deck lip, a ribbed roof
    housing(P,.42,taper=1.0)
    box(P,(0,.2,L_POD/2+.005),(W_POD-.1,.3,.02),DARK,sh=1.5)
    for sx in (1,-1):P.blob((sx*(W_POD/2-.06),.2,L_POD/2+.01),.018,WIN,sub=1,noise=0);P.blob((sx*(W_POD/2-.06),.06,L_POD/2+.01),.018,WIN,sub=1,noise=0)
    box(P,(0,.04,L_POD/2+.06),(W_POD-.08,.02,.12),MID,sh=.9)
    for z in (-.35,-.15,.05,.25):box(P,(0,.425,z),(W_POD-.06,.02,.04),MID,sh=.92)
def p_troops(P):    # a troop bay: a row of ports down each side, a dorsal assault hatch framed in the company colour
    housing(P,.32,taper=.92)
    for sx in (1,-1):
        for z in (-.36,-.18,0,.18,.36):P.blob((sx*(W_POD/2+.002),.2,z),.022,WIN,sub=1,squash=(.4,1,1.4),noise=0)
    box(P,(0,.325,-.05),(.3,.02,.4),ACC,sh=.95);box(P,(0,.335,-.05),(.22,.01,.32),DARK,sh=1.2)
    for sx in (1,-1):box(P,(sx*(W_POD/2+.01),.06,-.1),(.02,.1,.5),DARK,sh=1.1)
def p_payload(P):   # a launcher: a grid of cell hatches on its back, a blast deflector forward
    housing(P,.26,taper=.85)
    for i in range(3):
        for j in range(4):x,z=(i-1)*.15,(j-1.5)*.2;box(P,(x,.27,z),(.12,.012,.15),DARK,sh=1.2);box(P,(x,.278,z),(.07,.006,.09),ACC,sh=.9)
    plate(P,[(-.25,.1,L_POD/2),(.25,.1,L_POD/2),(.2,.25,L_POD/2-.05),(-.2,.25,L_POD/2-.05)],.02,DARK,.95)
def p_intel(P):     # a low base, a mast with a big dish and a radome: the mobile beacon
    housing(P,.12,taper=.95);tube(P,[(0,.12,-.1),(0,.36,-.1)],[.04,.03],LIGHT,.9,6)
    P.blob((0,.47,-.1),.36,MID,sub=2,squash=(1,.26,1),noise=0);ring(P,(0,.47,-.1),.36,.016,ACC,seg=22,sides=4,axis='y');P.blob((0,.57,-.1),.05,WIN,sub=1,noise=0)
    P.blob((0,.16,.36),.11,LIGHT,sub=2,squash=(1,.8,1),noise=0)
def p_stealth(P):   # a faceted dark wedge, its emitter seams glowing faintly
    loft(P,[(-L_POD/2,DIA(W_POD/2,.05,0,.08)),(-.1,DIA(W_POD/2,.16,0,.12)),(L_POD/2,DIA(.08,.04,0,.07))],(DARK,1.05))
    for z in (-.3,0,.3):plate(P,[(-.2,.2,z-.01),(.2,.2,z-.01),(.2,.2,z+.01),(-.2,.2,z+.01)],.004,GLOW,.6)
def p_booster(P):   # an engine pod: a cowled nacelle on a pylon, intake rings forward, a big nozzle aft
    box(P,(0,.06,-.05),(.16,.12,.7),MID,sh=.9)
    tube(P,[(0,.24,-.6),(0,.24,-.45),(0,.24,.3),(0,.24,.55)],[.17,.2,.2,.14],LIGHT,1.0,14)
    for z in (-.3,0,.3):ring(P,(0,.24,z),.205,.016,MID,seg=18,sides=4)
    ring(P,(0,.24,.5),.16,.02,ACC,seg=18,sides=4);ring(P,(0,.24,-.45),.205,.025,ACC,seg=18,sides=4);P.vent((0,.24,-.62),.15)
def p_tender(P):    # a tender: a store block, a jointed refuelling boom with a probe, a hose drum, guide lamps
    housing(P,.28,taper=.95)
    tube(P,[(.12,.3,-.3),(.12,.45,-.1),(.12,.42,.35)],[.03,.026,.022],LIGHT,.95,6);P.blob((.12,.45,-.1),.04,DARK,sub=1,noise=0)
    tube(P,[(.12,.42,.35),(.12,.38,.55)],[.03,.012],ACC,1.0,6)
    tube(P,[(-.14,.28,-.25),(-.14,.4,-.25)],[.1,.1],DARK,1.0,12);ring(P,(-.14,.4,-.25),.1,.012,ACC,seg=14,sides=4,axis='y')
    for z in (-.4,.4):P.blob((-.22,.29,z),.022,WIN,sub=1,noise=0)
    for z in (.05,.25):plate(P,[(-.24,.285,z),(0,.285,z+.08),(.0,.285,z+.12),(-.24,.285,z+.04)],.004,ACC,.95)   # chevrons
def p_prospector(P): # a survey head on a short boom (a lens in a ring) and a fan of ground-sounding vanes under it
    housing(P,.2,taper=.9)
    tube(P,[(0,.2,.1),(0,.3,.35),(0,.3,.55)],[.05,.045,.04],LIGHT,.95,8);tube(P,[(0,.3,.55),(0,.3,.68)],[.09,.09],MID,1.0,12);P.blob((0,.3,.7),.07,WIN,sub=1,squash=(1,1,.5),noise=0)
    ring(P,(0,.3,.62),.11,.014,ACC,seg=16,sides=4)
    for k in range(5):a=(k-2)*.28;plate(P,[(math.sin(a)*.04,.21,-.2),(math.sin(a)*.24,.21+math.cos(a)*.0,-.3),(math.sin(a)*.24,.24,-.45),(math.sin(a)*.04,.21,-.42)],.008,DARK,1.0)
    P.blob((0,.22,-.3),.06,ACC,sub=1,noise=0)
PODS={'weapons':('Weapons Bay',p_weapons),'hangar':('Hangar Bay',p_hangar),'troops':('Troop Bay',p_troops),'cargo':('Cargo Bay',p_cargo),
      'payload':('Payload Bay',p_payload),'intel':('Intel Suite',p_intel),'stealth':('Stealth Suite',p_stealth),'smuggling':('Smuggling Bay',p_smuggling),
      'booster':('Engine Booster',p_booster),'tender':('Tender Bay',p_tender),'prospector':('Prospector',p_prospector)}

# ------------------------------------------------------------------ HALCYON: Heron (second pass, 29 Nov 2026: "too similar")
# A manta: a short lens body sunk into a broad gull-winged flying wing; the flank pods hang UNDER the wings, the spine pod
# rides a dorsal hump behind a wide glass bridge; shield nodes on the tips, twin fins on the trailing edge, wide flat drives.
def heron(pods=(None,None,None)):
    M=Mesh(301);S=[]
    H=[(-1.9,LENS(.4,.22)),(-1.2,LENS(.72,.36)),(.4,LENS(.66,.36)),(1.4,LENS(.42,.26,-.02)),(2.1,LENS(.14,.1,-.04)),(2.35,LENS(.02,.02,-.05))]
    loft(M,H,lens_role)
    y=loft_top(H,1.15);M.blob((0,y-.03,1.1),.4,MID,sub=2,squash=(1.25,.28,1.3),noise=0);M.blob((0,y,1.12),.36,GLASS,sub=2,squash=(1.2,.42,1.15),noise=0)   # a wide glass bridge
    loft(M,[(-1.7,LENS(.12,.06,loft_top(H,-1.7)-.02)),(-1.2,LENS(.38,.16,loft_top(H,-1.2)-.02)),(.1,LENS(.38,.16,loft_top(H,.1)-.02)),(.55,LENS(.1,.06,loft_top(H,.55)-.03))],lens_role)   # the dorsal hump
    socket(M,(0,loft_top(H,-.55)+.12,-.55),(0,1,0),S)
    for sx in (1,-1):
        # the gull wing: an inner panel rising to the knee, an outer panel falling to the tip, both long in chord
        FH.wing(M,sx,[(.5,1.0),(1.35,.35),(1.35,-1.6),(.5,-1.85)],.02,.12,LIGHT,.98,k=.18,x0=.5)
        FH.wing(M,sx,[(1.35,.35),(2.6,-.55),(2.6,-1.35),(1.35,-1.6)],.17,.09,LIGHT,.98,k=-.12,x0=1.35,root=1.35)
        FH.inlay(M,sx,[(1.5,.05),(2.45,-.6),(2.45,-.85),(1.5,-.3)],.17,.09,ACC,.95,k=-.12,x0=1.35)
        FH.inlay(M,sx,[(.62,.7),(1.25,.25),(1.25,.05),(.62,.48)],.02,.12,ACC,.95,k=.18,x0=.5)
        M.blob((sx*2.62,.03,-.95),.1,WIN,sub=1,noise=0);ring(M,(sx*2.62,.03,-.95),.1,.014,ACC,seg=12,sides=4,axis='x')   # shield node
        socket(M,(sx*1.3,-.06,-.6),(sx*.3,-1.0,0),S)                                                       # flank socket under the wing
        box(M,(sx*1.3,.0,-.6),(.5,.1,1.3),MID,sh=.9)                                                       # its hardpoint
        plate(M,[(sx*1.32,.2,-1.1),(sx*1.42,.72,-1.55),(sx*1.42,.72,-1.72),(sx*1.32,.2,-1.62)],.04,ACC,.95)   # fins on the trailing edge
        loft(M,[(-1.95,[(a+sx*.7,b-.04) for a,b in LENS(.08,.04)]),(-1.8,[(a+sx*.7,b-.04) for a,b in LENS(.26,.09)]),(-1.0,[(a+sx*.7,b-.04) for a,b in LENS(.26,.09)]),(-.6,[(a+sx*.7,b-.04) for a,b in LENS(.08,.04)])],lens_role)   # a wide flat drive
        for dx in (-.12,.12):M.vent((sx*.7+dx,-.04,-1.96),.07)
    cheek(M,H,1.55,.55,.026,-.08)
    M.vent((0,0,-1.92),.14)
    return (fit(M,S,pods),finish(M,4.9,1.0))[1]

# ------------------------------------------------------------------ VARKESH: Mastiff (second pass, 29 Nov 2026: "too similar")
# A gun tank: a short, tall, square armoured hull with a flat mantlet bow (no point), a bridge tower set forward, the flank
# pods in armoured shoulder bays, a ram under the mantlet, and a deep drive block of four square drives under exhaust stacks.
def mastiff(pods=(None,None,None)):
    M=Mesh(302);S=[]
    B=lambda w,h,dy=0:[(w,dy-h*.55),(w,dy+h*.6),(w*.78,dy+h),(-w*.78,dy+h),(-w,dy+h*.6),(-w,dy-h*.55),(-w*.75,dy-h*.85),(w*.75,dy-h*.85)]
    br=lambda i,j:([MID,MID,MID,MID,MID,DARK,DARK,DARK][j],[.95,1.0,1.06,1.06,1.0,.9,.82,.9][j])
    H=[(-2.0,B(.72,.55)),(-1.6,B(.86,.66)),(1.2,B(.86,.66)),(1.75,B(.8,.58,-.02)),(2.0,B(.7,.5,-.04))]
    loft(M,H,br)
    plate(M,[(-.78,-.42,2.05),(.78,-.42,2.05),(.78,.42,2.05),(-.78,.42,2.05)],.08,DARK,1.0)            # the flat mantlet bow
    for x in (-.5,0,.5):box(M,(x,0,2.11),(.06,.7,.04),MID,sh=.95)                                       # its armour ribs
    abox(M,(0,-.5,2.15),(1.1,.2,.5),DARK,(.6,.6))                                                       # a ram under the mantlet
    for sx in (1,-1):barrel(M,(sx*.42,-.28,2.12),.55,.045)                                              # bow guns through the mantlet
    abox(M,(0,.86,1.0),(.9,.4,.9),MID,(.85,.8));abox(M,(0,1.14,.95),(.6,.2,.6),LIGHT,(.85,.8))         # the bridge tower, forward
    box(M,(0,.92,1.455),(.74,.08,.02),GLASS,sh=1.0);box(M,(0,1.16,1.25),(.46,.05,.02),GLASS,sh=1.0)
    tube(M,[(0,1.24,.8),(0,1.7,.65)],[.024,.012],LIGHT,.9,5);ring(M,(0,1.52,.7),.07,.01,ACC,seg=10,sides=4,axis='y')
    socket(M,(0,.63,-.6),(0,1,0),S)
    for sx in (1,-1):
        abox(M,(sx*.98,-.05,-.4),(.36,.95,1.7),MID,(1,.95))                                             # an armoured shoulder bay
        plate(M,[(sx*1.0,.5,.55),(sx*1.0,.5,-1.35),(sx*1.12,.38,-1.35),(sx*1.12,.38,.55)],.04,LIGHT,.9)   # its armour lip
        socket(M,(sx*1.17,-.08,-.4),(sx*1.0,0,0),S)
        plate(M,[(sx*.4,.6,1.62),(sx*.78,.38,1.62),(sx*.8,.36,1.45),(sx*.4,.63,1.45)],.02,ACC,.95)      # company stripes across the bow
        for dy in (.25,-.25):drivebox(M,(sx*.42,dy,-2.1),(.36,.34,.3),-2.3,.14)                          # four square drives
        for k in range(2):box(M,(sx*(.25+.25*k),.82,-1.65),(.14,.3,.14),DARK,sh=1.1);box(M,(sx*(.25+.25*k),.99,-1.65),(.15,.04,.15),ACC,sh=.9)   # exhaust stacks
    for z in (.3,-1.2):box(M,(0,0,z),(1.74,.05,.06),DARK,sh=1.2)                                       # armour seams
    return (fit(M,S,pods),finish(M,4.6,1.0))[1]

# ------------------------------------------------------------------ OSTROVA: Monolith
def monolith(pods=(None,None,None)):
    M=Mesh(303);S=[]
    loft(M,[(-2.7,DIA(.16,.16)),(-1.7,DIA(.46,.46)),(.5,DIA(.5,.5)),(1.8,DIA(.2,.2)),(2.75,DIA(.015,.015))],SP)
    crystal(M,2.2,2.95,.07,.07)                                                                          # the crystal eye at the tip
    ring(M,(0,0,-.55),1.18,.07,ACC,seg=36,sides=6)                                                       # the reactor halo
    ring(M,(0,0,-.55),1.1,.03,GLOW,seg=36,sides=4)
    for a in (PI/2,PI*7/6,PI*11/6):tube(M,[(math.cos(a)*.3,math.sin(a)*.3,-.55),(math.cos(a)*1.12,math.sin(a)*1.12,-.55)],[.045,.04],LIGHT,.9,5)
    box(M,(0,.44,-1.35),(.42,.14,1.4),MID,sh=1.0);socket(M,(0,.51,-1.35),(0,1,0),S)                    # the spine saddle and its socket
    for sx in (1,-1):
        box(M,(sx*1.2,0,-.55),(.2,.5,1.3),MID,sh=.95)   # a halo pylon
        tube(M,[(sx*.5,0,-.55),(sx*1.12,0,-.55)],[.06,.05],LIGHT,.9,5)
        socket(M,(sx*1.31,0,-.55),(sx*1.0,0,0),S)
        plate(M,[(sx*.18,-.12,.6),(sx*.75,-.4,-.1),(sx*.72,-.42,-.5),(sx*.18,-.14,-.3)],.03,WIN,.85)    # crystal fins
        M.vent((sx*.2,-.05,-2.62),.07)
    vee_tail(M,-1.9,.9);M.vent((0,0,-2.72),.12)
    for sx in (1,-1):barrel(M,(sx*.16,-.16,1.0),.75,.022,ACC)                                             # lances under the spire
    return (fit(M,S,pods),finish(M,5.8,1.0))[1]

# ------------------------------------------------------------------ FREEHOLD: Yeoman (second pass, 29 Nov 2026: "too similar")
# A catamaran: a short round cab with a big bubble canopy carried between two long collared drive booms on a broad bridging
# wing; the spine pod sits on the cab's back, the flank pods on the booms' outer faces; prongs and forward blades on the booms.
def yeoman(pods=(None,None,None)):
    M=Mesh(304);S=[];C=FH.C
    H=[(-1.2,C(.3,0,0,.4)),(-.7,C(.42,0,0,.56)),(.6,C(.44,0,0,.56)),(1.3,C(.36,-.02,0,.44)),(1.75,C(.2,-.05,0,.24)),(1.95,C(.05,-.07,0,.06))]
    loft(M,H,FH.pod_role);FH.canopy(M,H,1.15,.3,(1.0,.85,1.6),bows=3)
    FH.band(M,H,1.45,1.55,ACC);FH.seams(M,H,(.2,-.6));FH.worn(M,H,(.4,.9,6,8,.9),(-1.0,-.5,1,3,.92))
    loft(M,[(-1.6,C(.16,0,0,.2,n=12)),(-1.2,C(.26,0,0,.3,n=12))],FH.PR(12),cap1=False);FH.collar(M,-1.75,-1.45,.2,3)   # a small centre drive
    socket(M,(0,loft_top(H,-.2)-.02,-.2),(0,1,0),S)
    for sx in (1,-1):
        X=sx*1.25;Bm=[(-2.3,C(.24,0,X)),(-1.8,C(.33,0,X)),(.8,C(.33,0,X)),(1.6,C(.22,-.02,X)),(2.0,C(.06,-.04,X))]
        loft(M,Bm,FH.pod_role);FH.collar(M,-2.45,-1.85,.3,4,X)                                          # a drive boom
        FH.band(M,Bm,1.2,1.32,ACC)
        FH.wing(M,sx,[(.3,.5),(1.0,.4),(1.0,-1.1),(.3,-1.2)],.0,.14,MID,.95)                             # the bridging wing
        FH.inlay(M,sx,[(.45,.2),(.9,.15),(.9,-.15),(.45,-.1)],.0,.14,ACC,.95)
        socket(M,(X+sx*.33,0,-.5),(sx*1.0,0,0),S)                                                        # flank socket on the boom
        FH.prong(M,X+sx*.0,-.24,.8,2.25,.06,.07)
        FH.fin(M,sx,(abs(X),.3),[(-1.5,0),(-1.95,.55),(-2.1,.55),(-2.1,0)],cant=8,th=.04,split=.3)
    cheek(M,H,1.4,.45,.026,-.1)
    return (fit(M,S,pods),finish(M,5.0,1.0))[1]

CORVETTES=[('halcyon','Halcyon Accord','Heron',heron,('weapons','hangar','tender')),
           ('varkesh','Varkesh Dominion','Mastiff',mastiff,('weapons','troops','payload')),
           ('ostrova','Ostrova Collective','Monolith',monolith,('intel','prospector','stealth')),
           ('fh_amber','Freehold line','Yeoman',yeoman,('cargo','booster','smuggling'))]
