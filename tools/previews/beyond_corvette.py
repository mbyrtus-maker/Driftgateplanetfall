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
    # the cradle (29 Nov 2026: smaller than any pod's footprint, so a fitted pod hides it): a dark well inside a low rim, a
    # rail down each side, four studs and a lit index lamp
    l,w=L_POD-.16,W_POD-.12
    box(P,(0,.01,0),(w,.02,l),MID,sh=.95);box(P,(0,.022,0),(w-.1,.006,l-.1),DARK,sh=1.25)
    for sx in (1,-1):box(P,(sx*(w/2-.02),.03,0),(.04,.025,l),LIGHT,sh=.92)
    for sx in (1,-1):
        for sz in (1,-1):P.blob((sx*(w/2-.07),.028,sz*(l/2-.08)),.018,ACC,sub=1,noise=0)
    P.blob((0,.028,l/2-.03),.015,WIN,sub=1,noise=0)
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

# ------------------------------------------------------------------ HALCYON: Heron (third pass, 29 Nov 2026: between the long
# lens of the first pass and the manta of the second) - a long lens hull with a raised dorsal hump, broad gull wings of
# moderate span, the flank pods on the outer faces of wing-root nacelles, a framed glass bridge, shield nodes, twin fins
def heron(pods=(None,None,None)):
    M=Mesh(301);S=[]
    H=[(-2.3,LENS(.4,.3)),(-1.6,LENS(.62,.44)),(-.2,LENS(.64,.46)),(1.0,LENS(.5,.36)),(1.9,LENS(.26,.2,-.02)),(2.5,LENS(.06,.06,-.04)),(2.7,LENS(.012,.012,-.05))]
    loft(M,H,lens_role);cheek(M,H,1.75,.55,.026,-.08)
    # the bridge (29 Nov 2026, the user: the Mastiff's raised bridge "has the right idea", the cockpit "quite a bit smaller"):
    # a small streamlined fairing on the crest with a band of narrow windows round its brow
    y=loft_top(H,1.0)
    loft(M,[(.6,LENS(.05,.03,y-.03)),(.78,LENS(.2,.12,y-.02)),(1.15,LENS(.18,.11,y-.03)),(1.4,LENS(.05,.03,y-.06))],lens_role)
    for sx in (1,-1):plate(M,[(sx*.02,y+.075,1.21),(sx*.16,y+.02,1.17),(sx*.15,y+.0,1.22),(sx*.02,y+.05,1.26)],.012,GLASS,1.0)
    box(M,(0,y+.088,1.08),(.04,.01,.12),ACC,sh=.95)
    loft(M,[(-1.9,LENS(.1,.05,loft_top(H,-1.9)-.02)),(-1.4,LENS(.3,.12,loft_top(H,-1.4)-.02)),(.2,LENS(.3,.12,loft_top(H,.2)-.02)),(.65,LENS(.08,.05,loft_top(H,.65)-.03))],lens_role)   # the dorsal hump
    socket(M,(0,loft_top(H,-.6)+.09,-.6),(0,1,0),S)
    for sx in (1,-1):
        X=sx*.9;Nc=[(-2.05,[(a+X,b-.06) for a,b in LENS(.1,.08)]),(-1.75,[(a+X,b-.06) for a,b in LENS(.27,.23)]),(.45,[(a+X,b-.06) for a,b in LENS(.27,.23)]),(1.0,[(a+X,b-.06) for a,b in LENS(.07,.06)])]
        loft(M,Nc,lens_role)                                                                               # a wing-root nacelle
        for dx in (-.1,.1):M.vent((X+dx,-.06,-2.06),.07)
        socket(M,(X+sx*.27,-.06,-.6),(sx*1.0,-.25,0),S)                                                     # flank socket on its outer face
        FH.wing(M,sx,[(1.12,.0),(1.6,-.25),(1.6,-1.5),(1.12,-1.75)],.12,.09,LIGHT,.98,k=.2,x0=1.12,root=1.12)     # gull wing: up to the knee,
        FH.wing(M,sx,[(1.6,-.25),(2.25,-.95),(2.25,-1.4),(1.6,-1.5)],.215,.07,LIGHT,.98,k=-.18,x0=1.6,root=1.6)   # then down to the tip
        FH.inlay(M,sx,[(1.7,-.4),(2.12,-.9),(2.12,-1.05),(1.7,-.6)],.215,.07,ACC,.95,k=-.18,x0=1.6)
        M.blob((sx*2.27,.1,-1.18),.08,WIN,sub=1,noise=0);ring(M,(sx*2.27,.1,-1.18),.085,.012,ACC,seg=12,sides=4,axis='x')   # shield node
        plate(M,[(sx*.28,.4,-1.5),(sx*.5,.85,-2.0),(sx*.5,.85,-2.15),(sx*.28,.38,-2.05)],.035,ACC,.95)       # twin tail fins
        plate(M,[(sx*.05,loft_top(H,1.9)+.004,1.9),(sx*.22,loft_top(H,1.68)-.06,1.68),(sx*.22,loft_top(H,1.55)-.06,1.55),(sx*.05,loft_top(H,1.77)+.004,1.77)],.012,ACC,.95)   # company chevrons
    M.vent((0,0,-2.33),.18)
    return (fit(M,S,pods),finish(M,5.4,1.0))[1]

# ------------------------------------------------------------------ VARKESH: Mastiff (third pass, 29 Nov 2026: between the long
# smoothed-hex wedge and the square gun tank) - a long, deep armoured hull whose bow tapers to a blunt armoured mantlet (not a
# point), a stepped bridge tower, the flank pods in armoured shoulder bays, chin guns, four square drives under exhaust stacks
def mastiff(pods=(None,None,None)):
    M=Mesh(302);S=[]
    B=lambda w,h,dy=0:[(w,dy-h*.55),(w,dy+h*.6),(w*.78,dy+h),(-w*.78,dy+h),(-w,dy+h*.6),(-w,dy-h*.55),(-w*.75,dy-h*.85),(w*.75,dy-h*.85)]
    br=lambda i,j:([MID,MID,MID,MID,MID,DARK,DARK,DARK][j],[.95,1.0,1.06,1.06,1.0,.9,.82,.9][j])
    H=[(-2.4,B(.66,.5)),(-1.9,B(.8,.6)),(.5,B(.8,.6)),(1.6,B(.6,.46,-.03)),(2.35,B(.38,.3,-.07)),(2.5,B(.34,.27,-.08))]
    loft(M,H,br)
    plate(M,[(-.36,-.33,2.53),(.36,-.33,2.53),(.36,.19,2.53),(-.36,.19,2.53)],.06,DARK,1.0)              # the blunt mantlet
    for x in (-.18,.18):box(M,(x,-.07,2.57),(.05,.4,.03),MID,sh=.95)
    abox(M,(0,-.38,2.35),(.55,.14,.45),DARK,(.5,.6))                                                    # a ram under it
    for sx in (1,-1):barrel(M,(sx*.24,-.32,2.2),.6,.04)                                                 # chin guns
    abox(M,(0,.66,.85),(.5,.2,.62),MID,(.82,.75));abox(M,(0,.81,.8),(.32,.14,.36),LIGHT,(.82,.75))     # the stepped bridge tower (29 Nov 2026: a good deal smaller)
    box(M,(0,.68,1.165),(.4,.045,.02),GLASS,sh=1.0);box(M,(0,.82,.985),(.24,.035,.02),GLASS,sh=1.0)
    tube(M,[(0,.87,.65),(0,1.2,.55)],[.018,.01],LIGHT,.9,5);ring(M,(0,1.07,.59),.05,.008,ACC,seg=10,sides=4,axis='y')
    socket(M,(0,.6,-.75),(0,1,0),S)
    for sx in (1,-1):
        abox(M,(sx*.92,-.06,-.6),(.34,.85,1.8),MID,(1,.92))                                             # an armoured shoulder bay
        plate(M,[(sx*.94,.44,.4),(sx*.94,.44,-1.6),(sx*1.06,.34,-1.6),(sx*1.06,.34,.4)],.04,LIGHT,.9)
        socket(M,(sx*1.1,-.08,-.6),(sx*1.0,0,0),S)
        plate(M,[(sx*.26,loft_top(H,1.95)+.006,1.95),(sx*.5,loft_top(H,1.75)-.08,1.75),(sx*.5,loft_top(H,1.6)-.08,1.6),(sx*.26,loft_top(H,1.8)+.006,1.8)],.02,ACC,.95)   # company slashes
        for dy in (.22,-.22):drivebox(M,(sx*.38,dy,-2.5),(.32,.3,.26),-2.68,.12)                        # four square drives
        box(M,(sx*.3,.78,-1.95),(.14,.3,.14),DARK,sh=1.1);box(M,(sx*.3,.95,-1.95),(.15,.04,.15),ACC,sh=.9)   # exhaust stacks
    for z in (.1,-1.4):box(M,(0,0,z),(1.62,.05,.06),DARK,sh=1.2)                                       # armour seams
    return (fit(M,S,pods),finish(M,5.2,1.0))[1]

# ------------------------------------------------------------------ OSTROVA: Monolith
def monolith(pods=(None,None,None)):
    M=Mesh(303);S=[]
    loft(M,[(-2.7,DIA(.16,.16)),(-1.7,DIA(.46,.46)),(.5,DIA(.5,.5)),(1.8,DIA(.2,.2)),(2.75,DIA(.015,.015))],SP)
    crystal(M,2.2,2.95,.07,.07)                                                                          # the crystal eye at the tip
    # the bridge (29 Nov 2026: small, raised, Mastiff-style): a faceted block on the spire's crest with a slit of crystal glass
    loft(M,[(.7,DIA(.04,.03,0,.47)),(.85,DIA(.13,.1,0,.5)),(1.2,DIA(.12,.09,0,.47)),(1.35,DIA(.03,.02,0,.42))],lambda i,j:(MID,1.02) if j in (0,1) else (DARK,.9))
    for sx in (1,-1):plate(M,[(sx*.015,.6,1.19),(sx*.1,.54,1.16),(sx*.095,.52,1.2),(sx*.015,.58,1.23)],.01,GLASS,1.0)
    crystal(M,.75,1.05,.03,.03,0,.6)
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

# ------------------------------------------------------------------ FREEHOLD: Yeoman (third pass, 29 Nov 2026: between the single
# pod of the first pass and the catamaran of the second) - one big round pod (the line's drive collar, a bubble canopy, prongs)
# with short stub wings carrying two short collared drive nacelles; the flank pods sit on the nacelles' outer faces
def yeoman(pods=(None,None,None)):
    M=Mesh(304);S=[];C=FH.C
    H=[(-2.1,C(.36,0,0,.5)),(-1.5,C(.48,0,0,.66)),(-.1,C(.52,0,0,.7)),(1.0,C(.46,-.01,0,.6)),(1.8,C(.3,-.04,0,.36)),(2.3,C(.13,-.06,0,.15)),(2.5,C(.03,-.07,0,.04))]
    loft(M,H,FH.pod_role);FH.collar(M,-2.35,-1.8,.4,5)
    # the bridge (29 Nov 2026: small, raised, Mastiff-style): a squat round cupola on the crest with a ring of ports
    y=loft_top(H,1.15);tube(M,[(0,y-.06,1.15),(0,y+.12,1.15)],[.2,.17],MID,1.0,14,cap0=False);M.blob((0,y+.12,1.15),.17,LIGHT,sub=2,squash=(1,.4,1),noise=0)
    for k in range(7):a=-PI/2+(k-3)*.42;M.blob((math.sin(a)*.0+math.cos(a+PI/2)*.0+math.sin((k-3)*.42)*.185,y+.06,1.15+math.cos((k-3)*.42)*.185),.022,GLASS,sub=1,noise=0)
    ring(M,(0,y+.12,1.15),.175,.012,ACC,seg=16,sides=4,axis='y')
    FH.band(M,H,1.85,1.97,ACC);FH.seams(M,H,(.4,-1.0));FH.band(M,H,-.3,.05,ACC,js=(3,5));FH.worn(M,H,(2.0,2.2,1,4,.9),(.5,1.0,6,8,.9),(-.9,-.4,1,3,.92))
    socket(M,(0,loft_top(H,-.5)-.02,-.5),(0,1,0),S)
    for sx in (1,-1):
        X=sx*1.12;Nc=[(-1.85,C(.17,-.05,X)),(-1.5,C(.27,-.05,X)),(.2,C(.27,-.05,X)),(.75,C(.16,-.06,X)),(1.0,C(.05,-.07,X))]
        loft(M,Nc,FH.pod_role);FH.collar(M,-2.0,-1.6,.24,3,X,-.05);FH.band(M,Nc,.45,.55,ACC)             # a short drive nacelle
        FH.wing(M,sx,[(.6,.3),(1.0,.2),(1.0,-1.2),(.6,-1.4)],-.05,.16,MID,.95)                            # the stub wing
        socket(M,(X+sx*.27,-.05,-.55),(sx*1.0,0,0),S)                                                     # flank socket on the nacelle
        FH.prong(M,sx*.17,-.24,.6,2.45,.065,.075)
        FH.fin(M,sx,(abs(X),.2),[(-1.2,0),(-1.6,.5),(-1.75,.5),(-1.75,0)],cant=10,th=.04,split=.3)
    cheek(M,H,1.65,.5,.026,-.1)
    return (fit(M,S,pods),finish(M,5.3,1.0))[1]

CORVETTES=[('halcyon','Halcyon Accord','Heron',heron,('weapons','hangar','tender')),
           ('varkesh','Varkesh Dominion','Mastiff',mastiff,('weapons','troops','payload')),
           ('ostrova','Ostrova Collective','Monolith',monolith,('intel','prospector','stealth')),
           ('fh_amber','Freehold line','Yeoman',yeoman,('cargo','booster','smuggling'))]
