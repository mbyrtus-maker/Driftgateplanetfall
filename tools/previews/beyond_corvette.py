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

# ------------------------------------------------------------------ HALCYON: Heron
def heron(pods=(None,None,None)):
    M=Mesh(301);S=[]
    H=[(-2.6,LENS(.36,.3)),(-1.9,LENS(.6,.48)),(-.4,LENS(.66,.52)),(.9,LENS(.52,.42)),(1.9,LENS(.26,.22,-.02)),(2.6,LENS(.07,.06,-.04)),(2.85,LENS(.012,.012,-.05))]
    loft(M,H,lens_role);cheek(M,H,1.7,.6,.028,-.08)
    y=loft_top(H,1.35);M.blob((0,y-.04,1.3),.34,MID,sub=2,squash=(1.0,.3,2.0),noise=0)             # the bridge: a sill,
    M.blob((0,y-.01,1.33),.3,GLASS,sub=2,squash=(.95,.55,1.75),noise=0)                              # its glass,
    for dz in (-.25,.1,.4):tube(M,[(math.cos(t)*.27*math.sqrt(max(0,1-(dz/.55)**2)),y-.01+math.sin(t)*.16*math.sqrt(max(0,1-(dz/.55)**2)),1.33+dz) for t in np.linspace(0,PI,9)],[.008]*9,MID,.9,5,cap0=False,cap1=False)   # and frame bows
    loft(M,[(-2.2,LENS(.06,.05,loft_top(H,-2.2)-.02)),(-1.6,LENS(.16,.1,loft_top(H,-1.6)-.02)),(-.15,LENS(.16,.1,loft_top(H,-.15)-.02)),(.7,LENS(.04,.04,loft_top(H,.7)-.03))],lens_role)   # a dorsal spine fairing either side of the socket
    for z0,z1,w in ((1.75,1.88,.2),(-1.0,-.88,.42)):
        for sx in (1,-1):plate(M,[(sx*.05,loft_top(H,z1)+.004,z1),(sx*w,loft_top(H,z1-.25)-w*.25,z1-.25),(sx*w,loft_top(H,z0-.25)-w*.25,z0-.25),(sx*.05,loft_top(H,z0)+.004,z0)],.012,ACC,.95)   # swept company chevrons
    loft(M,[(-.2,LENS(.18,.06,-.5)),(.4,LENS(.24,.1,-.52)),(.9,LENS(.16,.07,-.48))],(MID,.85));box(M,(0,-.5,.88),(.3,.08,.03),DARK,sh=1.5)   # a ventral intake
    tube(M,[(0,-.05,2.8),(0,-.05,3.15)],[.012,.006],LIGHT,.9,5)                                         # nose probe
    socket(M,(0,loft_top(H,-.55)-.035,-.55),(0,1,0),S)                                                   # spine socket
    for sx in (1,-1):
        sp=[(-1.85,[(a+sx*.78,b-.05) for a,b in LENS(.08,.07)]),(-1.4,[(a+sx*.78,b-.05) for a,b in LENS(.26,.22)]),(.3,[(a+sx*.78,b-.05) for a,b in LENS(.26,.22)]),(.9,[(a+sx*.7,b-.05) for a,b in LENS(.06,.05)])]
        loft(M,sp,lens_role)                                                                             # a faired sponson
        n=(sx*1.0,.28,0);socket(M,(sx*1.02,-.005,-.55),n,S)                                              # flank socket on its outer face
        plate(M,[(sx*.9,-.06,-1.0),(sx*2.15,.22,-2.05),(sx*2.12,.22,-2.3),(sx*.86,-.06,-1.85)],.05,LIGHT)  # gull wing, swept aft and up
        plate(M,[(sx*.96,-.05,-1.15),(sx*1.9,.17,-1.98),(sx*1.86,.17,-2.08),(sx*.94,-.05,-1.4)],.056,ACC,.95)
        M.blob((sx*2.13,.22,-2.18),.08,WIN,sub=1,noise=0)                                                # shield node
        plate(M,[(sx*.2,.36,-1.9),(sx*.42,.78,-2.45),(sx*.42,.78,-2.6),(sx*.2,.34,-2.5)],.035,ACC,.95)   # raked tail fins
        M.vent((sx*.78,-.05,-1.88),.13)
    M.vent((0,0,-2.63),.22)
    fit(M,S,pods);return finish(M,5.7,1.0)

# ------------------------------------------------------------------ VARKESH: Mastiff
def mastiff(pods=(None,None,None)):
    M=Mesh(302);S=[]
    H=[(-2.5,SMH(.56,.42)),(-1.7,SMH(.78,.52)),(.6,SMH(.78,.52)),(1.6,SMH(.52,.37,-.03)),(2.45,SMH(.16,.11,-.07)),(2.6,SMH(.05,.04,-.08))]
    loft(M,H,smh_role)
    abox(M,(0,.62,.95),(.8,.3,1.1),MID,(.8,.75));abox(M,(0,.86,.8),(.5,.22,.6),LIGHT,(.8,.7))          # a stepped bridge block
    box(M,(0,.86,1.105),(.36,.06,.02),GLASS,sh=1.0);box(M,(0,.66,1.505),(.56,.07,.02),GLASS,sh=1.0)   # its slit windows
    tube(M,[(0,.97,.6),(0,1.35,.45)],[.022,.012],LIGHT,.9,5);ring(M,(0,1.2,.51),.06,.01,ACC,seg=10,sides=4,axis='y')   # a mast
    abox(M,(0,-.1,2.45),(.5,.18,.5),DARK,(.4,.5))                                                       # a prow ram under the nose
    for sx in (1,-1):
        for z in (-.1,-1.05):plate(M,[(sx*.64,.47,z+.4),(sx*.64,.47,z-.4),(sx*.78,.3,z-.42),(sx*.78,.3,z+.42)],.04,LIGHT,.9)   # armour plates on the shoulders
        for k in range(4):box(M,(sx*.5,.35,-1.6-k*.13),(.22,.03,.06),DARK,sh=1.3)                       # heat vents
        plate(M,[(sx*.22,loft_top(H,1.45)+.008,1.45),(sx*.6,loft_top(H,1.2)-.1,1.2),(sx*.6,loft_top(H,1.08)-.1,1.08),(sx*.22,loft_top(H,1.33)+.008,1.33)],.02,ACC,.95)      # company slashes on the bow
    socket(M,(0,.52,-.7),(0,1,0),S)
    for sx in (1,-1):
        abox(M,(sx*.86,-.08,-.55),(.3,.4,1.9),MID,(1,.9))                                                # a flank shelf
        plate(M,[(sx*.98,.18,.5),(sx*1.06,.2,-1.6),(sx*1.06,-.36,-1.6),(sx*.98,-.34,.5)],.03,DARK,.9)   # armour skirt behind the socket
        socket(M,(sx*1.03,-.08,-.55),(sx*1.0,.12,0),S)
        barrel(M,(sx*.28,-.38,1.2),.7,.035)                                                              # exposed chin guns
        for dy in (.18,-.2):drivebox(M,(sx*.36,dy,-2.6),(.3,.27,.22),-2.75,.11)                          # four square drives
        plate(M,[(sx*.4,.5,-1.7),(sx*.5,.95,-2.2),(sx*.5,.95,-2.35),(sx*.4,.48,-2.3)],.05,ACC,.9)       # twin tail fins
    for z in (.2,-1.4):box(M,(0,.0,z),(1.58,.06,.08),DARK,sh=1.15)                                       # armour seams
    return (fit(M,S,pods),finish(M,5.4,1.0))[1]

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

# ------------------------------------------------------------------ FREEHOLD: Yeoman
def yeoman(pods=(None,None,None)):
    M=Mesh(304);S=[];C=FH.C
    H=[(-2.3,C(.36,0,0,.5)),(-1.7,C(.47,0,0,.66)),(-.2,C(.52,0,0,.72)),(1.0,C(.46,-.01,0,.62)),(1.8,C(.3,-.04,0,.38)),(2.35,C(.14,-.06,0,.16)),(2.55,C(.03,-.07,0,.04))]
    loft(M,H,FH.pod_role);FH.collar(M,-2.55,-2.0,.4,5)
    FH.canopy(M,H,1.45,.26,(.95,.8,1.9),bows=3)
    FH.band(M,H,1.9,2.02,ACC);FH.seams(M,H,(.4,-1.2));FH.band(M,H,-.2,.15,ACC,js=(3,5));FH.worn(M,H,(2.05,2.2,1,4,.9),(.5,1.0,6,8,.9),(-1.1,-.5,1,3,.92))
    box(M,(0,.5,-.6),(.6,.08,1.4),MID,sh=1.0);socket(M,(0,.545,-.6),(0,1,0),S)                         # the spine saddle and its socket
    for sx in (1,-1):
        FH.wing(M,sx,[(.6,.4),(1.12,.25),(1.12,-1.45),(.6,-1.6)],-.04,.2,MID,.95)   # a stub wing
        box(M,(sx*1.18,-.04,-.6),(.12,.32,1.5),LIGHT,sh=.95)                                             # its end plate
        socket(M,(sx*1.24,-.04,-.6),(sx*1.0,0,0),S)
        FH.prong(M,sx*.18,-.22,.6,2.55,.07,.08)                                                         # forked prongs under the nose
        loft(M,[(z,C(r,-.3,sx*.62,n=12)) for z,r in ((-1.9,.14),(-1.2,.15),(-.7,.06))],FH.PR(12));FH.collar(M,-2.05,-1.75,.16,3,sx*.62,-.3)   # small drives under the wings
        FH.fin(M,sx,(.3,.3),[(-1.5,0),(-1.9,.6),(-2.05,.6),(-2.05,0)],cant=18,th=.04,split=.3)
    cheek(M,H,1.7,.55,.028,-.1)
    return (fit(M,S,pods),finish(M,5.5,1.0))[1]

CORVETTES=[('halcyon','Halcyon Accord','Heron',heron,('weapons','hangar','tender')),
           ('varkesh','Varkesh Dominion','Mastiff',mastiff,('weapons','troops','payload')),
           ('ostrova','Ostrova Collective','Monolith',monolith,('intel','prospector','stealth')),
           ('fh_amber','Freehold line','Yeoman',yeoman,('cargo','booster','smuggling'))]
