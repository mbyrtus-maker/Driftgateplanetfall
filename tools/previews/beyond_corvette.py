# Driftgate Beyond: the Corvette (preview, not in the model pack yet). Fourth pass, 29 Nov 2026.
# The biggest ship a pilot flies directly: about twice a heavy bomber (radius ~40 against ~20), half an escort. One hull per
# line, always THREE module sockets: one on the spine and one on each flank (the user: "Keep it always at three"). Each
# socket is a mounting cradle (rails, studs, a dark well) that any of the eleven shared module pods bolts onto; the pods are
# built once in a local frame (base on the plate at y=0, nose +z) and turned onto a socket, so every line carries the same
# pods in its own colours and anyone can read a corvette's fit at a glance (the hulls differ, the pods don't).
#   Halcyon "Egret"      - a needle prow on a long neck inside two emitter rings, a deep lens body, the flank pods on its shoulders, gull wings behind them, a fan tail
#   Varkesh "Mastiff"    - a gun monitor in three armoured blocks: a smooth faired wedge bow with a gun in each cheek, a waist where the flank pods sit on a sill, an engine block with a conning bridge
#   Ostrova "Reliquary"  - a spire that opens into an eight-sided gem carrying the pods on its facets, a sensor ring ahead, the reactor halo behind
#   Freehold "Yeoman"    - a round pod and drive collar, four collared drive nacelles in an X round its after half, the pods on its flanks and back
# Every hull has a small raised bridge with narrow windows. The hulls are built at their final size and not rescaled, so a pod
# is the same size on every line.
# Conventions as beyond_hulls.py: nose +z, up +y, a colour ROLE per triangle; built at its final length (5 to 6).
import math
import numpy as np
from beyond_hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,cbox,plate,barrel,ring,LENS,HEX,DIA,lens_role,hex_role,on_hull,cheek,loft_top,loft_side,drivebox,vanes
from beyond_work import finish,tube,abox,crystal,SP,STAR
from beyond_recon import SMH,smh_role,dish,vee_tail
import beyond_freehold as FH
import beyond_freehold_capitals as FC
import beyond_capitals as BC
PI=math.pi
L_POD,W_POD=1.15,.56          # the module envelope: every pod fits a 1.15 x .56 footprint, at most .42 tall

# ------------------------------------------------------------------ sockets and mounting
def frame(n):
    n=np.array(n,float);n/=np.linalg.norm(n);z=np.array([0,0,1.0]);ex=np.cross(n,z);ex/=np.linalg.norm(ex);ez=np.cross(ex,n)
    return ex,n,ez
def mount(M,build,c,n,s=1.0):
    # build a part in a local frame (base at y=0, nose +z) and bolt it on at c, its up along n, scaled by s
    P=Mesh(7);build(P);ex,ey,ez=frame(n);c=np.array(c,float);R=np.array([ex,ey,ez]).T*s
    for t,r in zip(P.T,P.R):M.T.append(np.array([c+R@np.array(v,float) for v in t]));M.R.append(r)
    for e in P.eng:M.eng.append([c+R@np.array(e[0],float),e[1]*s,*e[2:]])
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
def socket(M,c,n,sock,s=1.0):
    # s: this socket's scale (29 Nov 2026): a hull may carry the shared pods a little smaller or larger, cradle and pod together
    M.socks=getattr(M,'socks',[]);M.socks.append((np.array(c,float),np.array(n,float),s));mount(M,_socket,c,n,s);sock.append((c,n,s))
def fit(M,sock,pods):
    for (c,n,s),pod in zip(sock,pods):
        if pod:mount(M,PODS[pod][1],np.array(c,float)+np.array(n,float)/np.linalg.norm(n)*.03*s,n,s)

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
    for z in (-.3,.25):box(P,(0,.07,z),(.36,.14,.16),MID,sh=.9)                                          # two cradle saddles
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
def _pallet(fn):
    # every pod rides a pallet a little larger than the socket's cradle, so whatever its shape a fitted pod hides its socket
    def g(P):box(P,(0,.02,0),(W_POD-.03,.04,L_POD-.02),DARK,sh=1.15);box(P,(0,.02,0),(W_POD-.01,.016,L_POD-.2),MID,sh=.9);fn(P)
    return g
PODS={'weapons':('Weapons Bay',p_weapons),'hangar':('Hangar Bay',p_hangar),'troops':('Troop Bay',p_troops),'cargo':('Cargo Bay',p_cargo),
      'payload':('Payload Bay',p_payload),'intel':('Intel Suite',p_intel),'stealth':('Stealth Suite',p_stealth),'smuggling':('Smuggling Bay',p_smuggling),
      'booster':('Engine Booster',p_booster),'tender':('Tender Bay',p_tender),'prospector':('Prospector',p_prospector)}
PODS={k:(nm,_pallet(fn)) for k,(nm,fn) in PODS.items()}

# ------------------------------------------------------------------ shared hull dressing
def _plinth(sink,l=L_POD-.06,w=W_POD-.08):
    def b(P):
        r=lambda hw,y1:[(-hw-sink*.7,-sink),(hw+sink*.7,-sink),(hw,y1),(-hw,y1)]
        loft(P,[(-l/2-.18,r(w*.28,-sink*.55)),(-l/2,r(w/2,.006)),(l/2,r(w/2,.006)),(l/2+.18,r(w*.28,-sink*.55))],lambda i,j:(MID,(.8,.9,1.0,.9)[j] if i>=0 else .85))
    return b
def pad(M,H,z,n,S,lift=.02,sink=.2,s=1.0):
    # a socket on a faired plinth laid on a lofted hull at z, facing n (no z part): the plinth's top is set just clear of
    # the hull along the pod's whole length, so the cradle sits flat on a curved hull and nothing of the hull pokes through
    n=np.array(n,float);n/=np.linalg.norm(n);n2=n[:2];t2=np.array([-n2[1],n2[0]]);d=-9
    for zz in np.linspace(z-L_POD*s/2,z+L_POD*s/2,9):d=max(d,float((np.array(FH.sec_at(H,zz))@n2).max()))
    Pm=np.array(FH.sec_at(H,z));q=Pm@n2;s0=float((Pm[q>q.max()-1e-6]@t2).mean())
    c2=n2*(d+lift)+t2*s0;c=(float(c2[0]),float(c2[1]),z);mount(M,_plinth(sink/s),c,n,s);socket(M,c,n,S,s);return c
def ports(M,H,y,zs,l=.07,h=.02,role=WIN):
    # a row of lit ports along both flanks of a lofted hull at height y
    for z in zs:
        for sx in (1,-1):
            a,b=loft_side(H,z-l/2,y)+.004,loft_side(H,z+l/2,y)+.004
            plate(M,[(sx*a,y-h,z-l/2),(sx*b,y-h,z+l/2),(sx*b,y+h,z+l/2),(sx*a,y+h,z-l/2)],.008,role,1.0)
def done(M,S,pods):
    # fit the pods and centre the model at its built size (no rescale: a pod is the same size on every line)
    fit(M,S,pods);P=np.array(M.T,float).reshape(-1,3);return finish(M,float(P[:,2].max()-P[:,2].min()),1.0)

# ------------------------------------------------------------------ HALCYON: Egret (fourth pass, 29 Nov 2026). A wading bird in
# flight: a needle prow on a long slender neck, a deep lens body with a raised dorsal deck, the flank pods carried on the
# shoulders like folded coverts (canted 25 degrees up), gull wings spread BEHIND them (up to a knee, down to a shield node),
# the spine pod aft between the wings, a fan tail over three drives. The bridge is a small lens pod on the neck's root with a
# wrap-round slit. (It was the Heron; the Halcyon heavy miner already has that name.)
def egret(pods=(None,None,None)):
    M=Mesh(301);S=[]
    L=lambda w,h,dy=0.0,dx=0.0:[(a+dx,b+dy) for a,b in LENS(w,h)]
    H=[(-2.35,L(.44,.3)),(-1.85,L(.64,.42)),(-.7,L(.74,.48)),(.45,L(.66,.44)),(1.15,L(.4,.31,-.02)),(1.75,L(.27,.22,-.04)),(2.35,L(.19,.15,-.06)),(2.8,L(.07,.06,-.08)),(3.02,L(.012,.012,-.09))]
    loft(M,H,lens_role);top=lambda z:loft_top(H,z);PS=.8   # PS: this hull carries the pods at four fifths size, to sit within its shoulders and deck
    D=[(-2.2,L(.1,.05,top(-2.2)-.03)),(-1.8,L(.34,.14,top(-1.8)-.03)),(.3,L(.3,.13,top(.3)-.03)),(1.0,L(.2,.1,top(1.0)-.03)),(1.5,L(.07,.04,top(1.5)-.03))]
    loft(M,D,lens_role)                                                                                   # the dorsal deck
    pad(M,D,-1.0,(0,1,0),S,sink=.1,s=PS)                                                                   # spine socket, aft
    for sx in (1,-1):pad(M,H,.1,(sx*.906,.423,0),S,sink=.17,s=PS)                                             # shoulder sockets, forward
    # the bridge: a small lens pod on a pedestal at the root of the neck, a narrow window wrapped round its brow, side slits
    bz=1.2;yb=loft_top(D,bz)+.07
    loft(M,[(bz-.3,L(.05,.05,yb-.07)),(bz-.18,L(.11,.1,yb-.09)),(bz+.12,L(.1,.1,yb-.09)),(bz+.22,L(.04,.05,yb-.1))],lens_role)
    Bp=[(bz-.32,L(.09,.03,yb)),(bz-.18,L(.19,.062,yb)),(bz+.14,L(.18,.058,yb)),(bz+.32,L(.07,.022,yb-.012))];loft(M,Bp,lens_role)
    FH.band(M,Bp,bz+.17,bz+.26,GLASS,1.0,lift=.006,js=(0,6))
    for js in ((0,1),(5,6)):FH.band(M,Bp,bz-.12,bz+.1,GLASS,1.0,lift=.005,js=js)
    FH.band(M,Bp,bz-.22,bz-.18,ACC,.95,lift=.004,js=(0,6))
    BC.tube(M,[(0,yb+.05,bz-.2),(0,yb+.2,bz-.24)],[.012,.006],LIGHT,.9,5)
    for sx in (1,-1):
        # gull wings behind the shoulder pods: the inner panel rises to a knee, the outer sweeps back and down to a shield node
        FH.wing(M,sx,[(.5,-.5),(1.35,-1.0),(1.35,-1.95),(.5,-2.05)],.02,.14,LIGHT,.98,k=.36,x0=.5,root=.5,bev=.04)
        FH.wing(M,sx,[(1.35,-1.0),(2.3,-1.92),(2.3,-2.2),(1.35,-1.95)],.326,.08,LIGHT,.98,k=-.36,x0=1.35,root=1.35)
        FH.inlay(M,sx,[(1.52,-1.3),(2.16,-1.92),(2.16,-2.08),(1.52,-1.62)],.326,.08,ACC,.95,k=-.36,x0=1.35)
        FH.inlay(M,sx,[(.8,-.86),(1.22,-1.1),(1.22,-1.22),(.8,-1.0)],.02,.14,ACC,.95,k=.36,x0=.5)
        FH.inlay(M,sx,[(.8,-1.2),(1.22,-1.4),(1.22,-1.8),(.8,-1.85)],.02,.14,MID,1.0,k=.36,x0=.5)
        loft(M,[(-2.1,L(.03,.03,.326,sx*1.35)),(-1.9,L(.075,.07,.326,sx*1.35)),(-1.1,L(.075,.07,.326,sx*1.35)),(-.78,L(.02,.02,.32,sx*1.35))],lens_role)   # the knee fairing
        M.blob((sx*2.32,-.016,-2.06),.085,WIN,sub=1,squash=(1,1,1.5),noise=0);ring(M,(sx*2.32,-.016,-2.06),.09,.012,ACC,seg=12,sides=4,axis='y')   # shield node
        M.blob((sx*1.35,.33,-.78),.045,WIN,sub=1,squash=(1,1,1.6),noise=0)
        plate(M,[(sx*.1,top(-1.95)-.06,-1.95),(sx*.78,.46,-2.62),(sx*.7,.46,-2.86),(sx*.1,.2,-2.42)],.035,LIGHT,.98)   # the fan tail
        plate(M,[(sx*.5,.4,-2.36),(sx*.78,.463,-2.62),(sx*.7,.463,-2.86),(sx*.42,.38,-2.62)],.04,ACC,.95)
        M.vent((sx*.29,.0,-2.4),.1)
    M.tube([(0,.02,-2.3),(0,.02,-2.42)],[.22,.2],12,lambda i,j,n,p:(DARK,.95),cap0=False,cap1=False);M.vent((0,.02,-2.46),.17)
    # two emitter rings round the neck ahead of the bridge, each on four short struts from a collar on the hull, a lit inner band
    for z,R in ((1.72,.46),(2.22,.34)):
        cy=FH.sec_at(H,z)[0][1]+.15*(loft_top(H,z)-FH.sec_at(H,z)[0][1])                                   # the lens section's middle (its belly is shallower than its back)
        ring(M,(0,cy,z),R,.032,LIGHT,seg=28,sides=6);ring(M,(0,cy,z),R-.03,.012,WIN,seg=28,sides=4);ring(M,(0,cy,z-.035),R+.004,.012,ACC,seg=28,sides=4)
        FH.band(M,H,z-.05,z+.05,ACC,.95,lift=.006)
        for a in (PI/4,PI*3/4,PI*5/4,PI*7/4):plate(M,[(math.cos(a)*.1,cy+math.sin(a)*.08,z+.07),(math.cos(a)*R,cy+math.sin(a)*R,z+.025),(math.cos(a)*R,cy+math.sin(a)*R,z-.025),(math.cos(a)*.1,cy+math.sin(a)*.08,z-.09)],.022,LIGHT,.95)
    cheek(M,H,2.3,.5,.024,-.07)
    ports(M,H,.02,[.95+.13*k for k in range(6)]);ports(M,H,-.02,[-2.0+.13*k for k in range(3)])
    BC.pd(M,(0,loft_top(D,.62)-.006,.62),.075);BC.pd(M,(0,loft_top(D,-1.82)-.01,-1.82),.07)
    BC.shieldgen(M,(0,-.27,.75),.12,up=False);abox(M,(0,-.31,-.7),(.42,.12,.9),DARK,(.9,.9))
    for z in (-.1,.25,.6):on_hull(M,D,z,z+.2,.1,.008,ACC,.9)
    return done(M,S,pods)

# ------------------------------------------------------------------ VARKESH: Mastiff (fourth pass, 29 Nov 2026). A gun monitor:
# an armoured slab hull in three blocks. A smooth faired wedge bow tapering to a blunt chisel, a heavy gun set into each cheek; a narrow waist
# where the flank pods sit on a sill, walled in astern by the engine block and open ahead (a hangar door and a turret need
# the room); a broad engine block with four square drives, heat sinks and stacks, and on it a small conning bridge on a
# pedestal, its slit looking over the spine pod.
def mastiff(pods=(None,None,None)):
    M=Mesh(302);S=[]
    B=lambda w,h,dy=0:[(w,dy-h*.55),(w,dy+h*.6),(w*.78,dy+h),(-w*.78,dy+h),(-w,dy+h*.6),(-w,dy-h*.55),(-w*.75,dy-h*.85),(w*.75,dy-h*.85)]
    br=lambda i,j:([MID,MID,MID,MID,MID,DARK,DARK,DARK][j],[.95,1.0,1.06,1.06,1.0,.9,.82,.9][j]) if i>=0 else (MID,.85)
    loft(M,[(-2.2,B(.52,.5)),(1.3,B(.52,.5))],br)                                                          # the core (the waist)
    BOW=[(.92,B(.54,.505)),(1.1,B(.7,.525)),(1.3,B(.8,.54)),(1.6,B(.82,.535,-.01)),(1.95,B(.74,.49,-.03)),(2.3,B(.6,.41,-.06)),(2.6,B(.44,.31,-.09)),(2.8,B(.3,.21,-.115)),(2.88,B(.2,.14,-.125))];loft(M,BOW,br)
    ENG=[(-2.42,B(.86,.48)),(-2.12,B(.97,.54)),(-.8,B(.97,.54)),(-.64,B(.82,.52))];loft(M,ENG,br)
    cbox(M,(0,-.39,.2),(1.84,.16,2.0),DARK,sh=1.0)                                                         # the sill under the pods
    socket(M,(0,.5,0),(0,1,0),S)
    for sx in (1,-1):socket(M,(sx*.52,.01,0),(sx*1.0,0,0),S)
    # the bow (29 Nov 2026, the user: "smooth out the front"): one faired wedge that swells out of the waist and tapers to a
    # blunt chisel, no mantlet plate, ram or bolted cheek slabs; the two heavy guns lie in its cheeks, their breeches set
    # into the armour; the company slashes and a point-defence mount on its back
    cheek(M,BOW,2.05,.95,.058,-.1)
    BC.pd(M,(0,loft_top(BOW,1.45)-.004,1.45),.085,MID)
    for sx in (1,-1):
        for k in range(2):z=2.25-.22*k;plate(M,[(sx*.12,loft_top(BOW,z,.12)+.006,z),(sx*.34,loft_top(BOW,z-.2,.34)+.006,z-.2),(sx*.34,loft_top(BOW,z-.32,.34)+.006,z-.32),(sx*.12,loft_top(BOW,z-.12,.12)+.006,z-.12)],.018,ACC,.95)
        box(M,(sx*.985,.02,-1.45),(.06,.56,1.0),LIGHT,sh=.9)
        for zz in (-1.85,-1.45,-1.05):
            for yy in (-.18,.22):M.blob((sx*1.016,yy,zz),.022,DARK,sub=0,noise=0)
        box(M,(sx*.99,.02,-1.45),(.062,.07,.9),ACC,sh=.95)
        for dy in (.22,-.22):drivebox(M,(sx*.44,dy,-2.5),(.36,.34,.26),-2.68,.13)                         # four square drives
        box(M,(sx*.62,.72,-1.95),(.15,.4,.15),DARK,sh=1.1);box(M,(sx*.62,.9,-1.95),(.17,.04,.17),ACC,sh=.9)   # exhaust stacks
        box(M,(sx*.9,-.3,.2),(.05,.06,1.5),MID,sh=.9)                                                    # the sill's rail
    vanes(M,(0,.0,-2.44),.3,.72,5,.07,vert=True)
    for z in (-2.0,-.9):loft(M,[(z-.045,B(.99,.553)),(z+.045,B(.99,.553))],(ACC,.95))                    # armour bands
    FH.band(M,BOW,1.34,1.42,ACC,.95,lift=.012)
    # the conning bridge, aft: a pedestal and a small slit-windowed house, a mast
    abox(M,(0,.72,-1.4),(.46,.4,.66),MID,(.85,.8));abox(M,(0,.98,-1.36),(.38,.17,.44),LIGHT,(.82,.75))
    box(M,(0,.985,-1.136),(.25,.04,.02),GLASS,sh=1.0)
    for sx in (1,-1):plate(M,[(sx*.176,.965,-1.2),(sx*.19,.965,-1.45),(sx*.19,1.0,-1.45),(sx*.176,1.0,-1.2)],.012,GLASS,1.0)
    BC.tube(M,[(0,1.05,-1.5),(0,1.42,-1.56)],[.018,.01],LIGHT,.9,5);ring(M,(0,1.26,-1.535),.05,.008,ACC,seg=10,sides=4,axis='y')
    box(M,(0,.56,-.95),(.5,.06,.2),DARK,sh=1.1)
    return done(M,S,pods)

# ------------------------------------------------------------------ OSTROVA: Reliquary (fourth pass, 29 Nov 2026). A cut gem
# on a spire: the diamond spire opens amidships into an eight-sided gem whose top and side facets carry the three pods,
# crystal panels glowing on the facets between them; a slim sensor ring ahead of the pods and the great reactor halo
# behind them, on three blade spokes; a keel crystal, a crystal eye, lances, a small spire bridge. (It was the Monolith;
# the Ostrova heavy hauler already has that name.)
def reliquary(pods=(None,None,None)):
    M=Mesh(303);S=[]
    # one eight-faceted crystal from eye to drive: O8(a,c) is an octagon of half-width a whose top, bottom and side facets
    # are 2c wide; at c=0 it is the Ostrova diamond. The facets open slowly from the nose to the gem and close again aft
    # (29 Nov 2026, the user: "looks a little rough": the diamond used to snap open into the gem over a short step)
    O8=lambda a,c:[(a,-c),(a,c),(c,a),(-c,a),(-a,c),(-a,-c),(-c,-a),(c,-a)]
    gr=lambda i,j:((MID,1.02),(LIGHT,.97),(LIGHT,1.05),(LIGHT,.97),(MID,1.02),(MID,.88),(MID,.8),(MID,.88))[j]
    H=[(-2.8,O8(.09,.02)),(-2.3,O8(.26,.07)),(-1.75,O8(.42,.16)),(-1.2,O8(.5,.24)),(.2,O8(.5,.24)),(.9,O8(.42,.17)),(1.6,O8(.29,.09)),(2.3,O8(.15,.03)),(3.0,O8(.012,0))]
    loft(M,H,gr);crystal(M,2.6,3.25,.06,.06)
    socket(M,(0,.5,-.5),(0,1,0),S)
    for sx in (1,-1):socket(M,(sx*.5,0,-.5),(sx*1.0,0,0),S)
    for sx in (1,-1):
        for sy in (1,-1):                                                                                  # one long crystal panel let into each diagonal facet
            plate(M,[(sx*(.37+e*.085+.005),sy*(.37-e*.085+.005),z) for e,z in ((1,-1.1),(1,.1),(-1,.1),(-1,-1.1))],.01,WIN,.85 if sy>0 else .7)
        barrel(M,(sx*.19,-.19,1.0),.8,.02,ACC)                                                            # a lance under each side of the spire
    BC.bridge_ostrova(M,(0,loft_top(H,.72)-.02,.72),.5)
    def halo(z,R,r,spokes,node):
        # a ring on three slim blade spokes that sweep aft from the crystal to its rim, a small crystal node on each
        ring(M,(0,0,z),R,r,ACC,seg=40,sides=6)
        for a in spokes:
            ca,sa=math.cos(a),math.sin(a);r0=.2
            plate(M,[(ca*r0,sa*r0,z+R*.42),(ca*(R-r*.3),sa*(R-r*.3),z+r*1.1),(ca*(R-r*.3),sa*(R-r*.3),z-r*1.1),(ca*r0,sa*r0,z+R*.12)],r*.55,LIGHT,.95)
            M.blob((ca*R,sa*R,z),node,GLASS,sub=1,squash=(1,1,1.6),noise=0)
    halo(.62,.86,.03,(PI/6,PI*5/6,PI*3/2),.045)                                                           # the sensor ring, ahead of the pods
    halo(-1.72,1.26,.07,(PI/2,PI*7/6,PI*11/6),.08);ring(M,(0,0,-1.72),1.175,.028,GLOW,seg=40,sides=4)     # the reactor halo, behind them
    plate(M,[(0,-.47,.05),(0,-.86,-.6),(0,-.82,-.9),(0,-.47,-1.15)],.03,WIN,.8)                           # the keel crystal
    M.vent((0,0,-2.83),.085)
    return done(M,S,pods)

# ------------------------------------------------------------------ FREEHOLD: Yeoman (fifth pass, 29 Nov 2026; the user: "get
# rid of pointy pylons and add two more engine pylons in an x formation"). One broad round pod with the line's ribbed drive
# collar, and four collared drive nacelles on short pylons in an X round its after half (two above, two below), clear of
# the flank pods amidships and the spine pod between the upper pair. No blades or fins: prongs under the nose, a deckhouse
# along the back from a small ported cupola to the spine socket.
def yeoman(pods=(None,None,None)):
    M=Mesh(304);S=[];C=FH.C
    H=[(-2.1,C(.38,0,0,.42)),(-1.6,C(.48,0,0,.6)),(-.1,C(.54,0,0,.72)),(1.0,C(.47,-.01,0,.6)),(1.8,C(.3,-.04,0,.36)),(2.3,C(.13,-.06,0,.15)),(2.5,C(.03,-.07,0,.04))]
    loft(M,H,FH.pod_role);FH.collar(M,-2.42,-1.92,.47,5,tail=.1)
    on_hull(M,H,-1.5,.95,.2,.05,LIGHT,.97);on_hull(M,H,.55,.72,.15,.058,ACC,.9)                          # the deckhouse
    pad(M,H,-.45,(0,1,0),S,lift=.065,sink=.2)
    for sx in (1,-1):pad(M,H,.15,(sx*1.0,0,0),S,sink=.26)
    # the bridge: a squat cupola at the deckhouse's head, a narrow band of glass under a brow
    y=loft_top(H,1.2);cz=1.2
    BC.tube(M,[(0,y-.06,cz),(0,y+.07,cz)],[.19,.175],MID,1.0,14,cap0=False);BC.tube(M,[(0,y+.07,cz),(0,y+.105,cz)],[.178,.172],GLASS,1.0,14,cap0=False,cap1=False)
    BC.tube(M,[(0,y+.105,cz),(0,y+.125,cz)],[.195,.19],LIGHT,1.0,14);M.blob((0,y+.125,cz),.17,LIGHT,sub=2,squash=(1,.3,1),noise=0)
    ring(M,(0,y+.13,cz),.19,.012,ACC,seg=16,sides=4,axis='y')
    BC.tube(M,[(.07,y+.15,cz-.1),(.07,y+.36,cz-.13)],[.012,.006],LIGHT,.9,5)
    FH.band(M,H,1.85,1.97,ACC);FH.seams(M,H,(1.5,.85,-.78));FH.worn(M,H,(2.0,2.2,1,4,.92),(-.75,-.5,5,7,.93))
    FH.strips(M,H,.95,1.4,3)
    # the X of drives: each a collared nacelle on a broad pylon, a company panel on the pylon's upper face
    for sx in (1,-1):
        for sy in (1,-1):
            a=math.radians(38);ca,sa=math.cos(a),sy*math.sin(a);R=1.12;px,py=sx*ca*R,sa*R
            m3=lambda p:(sx*ca*p[0],sa*p[0],p[1]);PY=[(.36,-1.0),(R-.08,-1.12),(R-.08,-1.66),(.36,-1.78)]
            FH.slab(M,PY,m3,.13,MID,.96,bev=.035,flat=lambda p,q:True)
            nrm=np.array([-sx*sa,ca,0.0])*.066;plate(M,[np.array(m3(p))+nrm for p in FH.inset(PY,.1)],.012,ACC if sy>0 else LIGHT,.95)
            FC.nacelle(M,px,py,-2.0,-.86,.19)
        FH.prong(M,sx*.17,-.24,.6,2.45,.065,.075)
    FH.band(M,H,-1.0,-.84,ACC,js=(3,5))
    BC.pd(M,(0,loft_top(H,.75)+.045,.75),.075)
    FC.bay(M,0,-.455,-.45,.55,.2)
    cheek(M,H,1.65,.5,.026,-.1)
    return done(M,S,pods)

from brood import styled as _styled
egret,mastiff,reliquary,yeoman=_styled('halcyon')(egret),_styled('varkesh')(mastiff),_styled('ostrova')(reliquary),_styled('halcyon')(yeoman)
CORVETTES=[('halcyon','Halcyon Accord','Egret',egret,('weapons','hangar','tender')),
           ('varkesh','Varkesh Dominion','Mastiff',mastiff,('weapons','troops','payload')),
           ('ostrova','Ostrova Collective','Reliquary',reliquary,('intel','prospector','stealth')),
           ('fh_amber','Freehold line','Yeoman',yeoman,('cargo','booster','smuggling'))]
