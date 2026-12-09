# Driftgate Beyond: the Corvette (preview, not in the model pack yet). Fourth pass, 29 Nov 2026.
# The biggest ship a pilot flies directly: about twice a heavy bomber (radius ~40 against ~20), half an escort. One hull per
# line, always THREE module sockets: one on the spine and one on each flank (the user: "Keep it always at three"). Each
# socket is a mounting cradle (rails, studs, a dark well) that any of the thirteen shared module pods bolts onto; the pods are
# built once in a local frame (base on the plate at y=0, nose +z) and turned onto a socket, so every line carries the same
# pods in its own colours and anyone can read a corvette's fit at a glance (the hulls differ, the pods don't).
#   Halcyon "Egret"      - a slender lens cruiser: a needle neck, the flank pods set into gaps in its lens sponsons, the spine pod in a dorsal trough
#   Varkesh "Mastiff"    - a gun monitor in three armoured blocks: a smooth faired wedge bow with a gun in each cheek, a waist where the flank pods sit on a sill, an engine block with a conning bridge
#   Ostrova "Chancel"    - a slender spire through two halos; rails between the halos carry the pods and the reactor crystal; crystal blades and spires
#   Freehold "Yeoman"    - a long deep slab hull in layered plating tapering to a wedge, pods in flank trenches and a dorsal well, a ring of six drive pods round the stern
#   Unbound "Brigand"    - no sockets, an assigned configuration: a boarder, cargo raider and fighter tender welded from all three powers' parts
#   Brood "Matron"       - no sockets, grown: a brood-mother with brood sacs for mites, an ovipositor to latch on and infest, spitter polyps
# Every hull has a small raised bridge with narrow windows. The hulls are built at their final size and not rescaled, so a pod
# is the same size on every line.
# Conventions as hulls.py: nose +z, up +y, a colour ROLE per triangle; built at its final length (5 to 6).
import math
import numpy as np
from hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,cbox,plate,barrel,ring,LENS,HEX,DIA,lens_role,hex_role,on_hull,cheek,loft_top,loft_side,drivebox,vanes,heatvent
from work import finish,tube,abox,crystal,SP,STAR
from recon import SMH,smh_role,dish,vee_tail
import freehold as FH
import freehold_capitals as FC
import capital_designs as BC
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

# ------------------------------------------------------------------ the thirteen module pods (shared by every line)
def housing(P,h=.3,l=L_POD,w=W_POD,role=MID,taper=.9,dy=0.0):
    # a chamfered pod housing on the plate, a company band round it
    loft(P,[(-l/2,[(a,b+h/2+dy) for a,b in HEX(w/2,h/2)]),(l/2*.7,[(a,b+h/2+dy) for a,b in HEX(w/2,h/2)]),(l/2,[(a,b+h/2+dy) for a,b in HEX(w/2*taper,h/2*taper)])],(role,1.0))
    loft(P,[(-.1,[(a*1.02,b*1.02+h/2+dy) for a,b in HEX(w/2,h/2)]),(.0,[(a*1.02,b*1.02+h/2+dy) for a,b in HEX(w/2,h/2)])],(ACC,.95),cap0=False,cap1=False)
# (9 Dec 2026, the user: "graphically update the other modules to match" the Armour Bay) the twelve other pods in the Armour
# Bay's language: chamfered stepped slabs, lapped skirt plates with bolt heads, sloped glacis plates with a company panel, a
# crisp company band, dark strakes and a few small glowing lamps. Each keeps its own silhouette and its own place for the
# things the game hangs on it (the Weapons Bay's base under .118 for the battery mount, the Hangar Bay's flat roof at .42).
def _slab(P,y0,y1,w,l,role,sh=1.0,ch=.3,z=0.0,x=0.0,taper=(1,1)):cbox(P,(x,(y0+y1)/2,z),(w,y1-y0,l),role,taper=taper,sh=sh,ch=ch)
def _bolts(P,pts,r=.013):
    for p in pts:P.blob(tuple(p),r,LIGHT,sub=1,noise=0)
def _skirts(P,zs,y1=.2,xt=-.05,sides=(1,-1),alt=0,pitch=.25,th=.02,bolt=.07,y0=.03):
    # lapped skirt plates down a flank, as the Armour Bay's: each leans from the pallet's edge up to the slab above (xt: where
    # its top edge sits, from the pod's half-width), every other one stands proud and overlaps its neighbours
    w=W_POD/2
    for sx in sides:
        for k,zc in enumerate(zs):
            q=(k+alt)%2;o=(.0,.014)[q];h=pitch/2+(.005,.03)[q];xb,xt_=sx*(w+.022+o),sx*(w+xt+o);ym=y0+(y1-y0)*.22;xm=xb+(xt_-xb)*.22
            plate(P,[(xb,y0,zc-h+.03),(xb,y0,zc+h-.03),(xm,ym,zc+h),(xt_,y1,zc+h),(xt_,y1,zc-h),(xm,ym,zc-h)],th,(MID,DARK)[q],(1.0,1.2)[q])
            if bolt:_bolts(P,[(xb+(xt_-xb)*.45+sx*.008,y0+(y1-y0)*.45,zc+dz) for dz in (-bolt,bolt)],.013 if y1>.15 else .011)
def _glacis(P,sz,y1,z1,y0=.035,z0=L_POD/2+.01,wb=W_POD/2-.04,wt=W_POD/2-.09,role=MID,sh=.95,th=.03,acc=.12):
    # a sloped plate on an end (sz: +1 the nose, -1 the stern), a company panel proud on its face
    plate(P,[(-wb,y0,sz*z0),(wb,y0,sz*z0),(wt,y1,sz*z1),(-wt,y1,sz*z1)],th,role,sh)
    if acc:
        dy,dz=y1-y0,z1-z0;n=math.hypot(dy,dz);ny,nz=-dz/n*.011,dy/n*.011;f=lambda t:(y0+dy*t+ny,sz*(z0+dz*t+nz))
        (ya,za),(yb,zb)=f(.2),f(.74);plate(P,[(-acc,ya,za),(acc,ya,za),(acc*.84,yb,zb),(-acc*.84,yb,zb)],th,ACC,.95)
def _band(P,y0,y1,w,z,l=.09):box(P,(0,(y0+y1)/2,z),(w+.008,y1-y0+.008,l),ACC,sh=.95)
def _lamp(P,p,r=.014,role=GLOW):P.blob(tuple(p),r,role,sub=1,noise=0)

def p_weapons(P):   # a low armoured citadel (kept under .118: the battery mount in 634_battmounts.js cuts everything above and stands
    # on it) with shingled skirts, and a faceted twin-barrelled turret on a race looking forward
    w,l=W_POD/2,L_POD/2
    _slab(P,.02,.116,W_POD,L_POD-.06,DARK)
    for sz in (1,-1):_glacis(P,sz,.098,l-.075,th=.02,wt=w-.07,acc=.1)
    _skirts(P,[(k-2)*.2 for k in range(5)],y1=.104,xt=-.012,pitch=.2,th=.016,bolt=.05)
    box(P,(0,.1132,-.4),(W_POD-.06,.008,.07),ACC,sh=.95)
    tube(P,[(0,.1,0),(0,.152,0)],[.245,.235],DARK,1.1,14)                                      # the turret race
    cbox(P,(0,.205,-.03),(.37,.14,.44),MID,taper=(.6,.72),sh=1.0,ch=.42)                         # the turret house
    cbox(P,(0,.2,-.27),(.27,.1,.1),MID,sh=.9,ch=.35)                                            # bustle
    cbox(P,(0,.2,.2),(.21,.1,.09),DARK,sh=1.15,ch=.3)                                           # mantlet
    hw=lambda z:.185-(z+.25)/.44*.074
    for sx in (1,-1):
        plate(P,[(sx*(hw(-.2)+.01),.168,-.2),(sx*(hw(.02)+.01),.168,.02),(sx*(hw(.02)+.01),.24,.02),(sx*(hw(-.2)+.01),.24,-.2)],.016,DARK,1.25)
        _bolts(P,[(sx*(hw(z)+.02),.204,z) for z in (-.15,-.03)],.011)
        tube(P,[(sx*.06,.2,.2),(sx*.06,.2,.36)],[.036,.033],MID,.9,8);tube(P,[(sx*.06,.2,.3),(sx*.06,.2,.6)],[.025,.021],DARK,1.0,8)
        ring(P,(sx*.06,.2,.47),.03,.008,ACC,seg=10,sides=4);tube(P,[(sx*.06,.2,.57),(sx*.06,.2,.63)],[.03,.03],DARK,1.25,8)
    box(P,(0,.277,-.2),(.16,.012,.05),DARK,sh=1.2)
    P.blob((0,.272,-.06),.055,GLASS,sub=1,squash=(1,.6,1.3),noise=0)
    for sx in (1,-1):_lamp(P,(sx*.07,.268,.1),.012)
def p_cargo(P):     # a container on a sill: chamfered, ribbed, corrugated between the ribs, end frames in the company colour, door
    # rods aft
    w,l=W_POD/2,L_POD/2;cw,chh,cy=W_POD-.04,.33,.235
    _slab(P,.02,.09,W_POD,L_POD-.04,DARK)
    cbox(P,(0,cy,0),(cw,chh,L_POD-.1),LIGHT,sh=1.0,ch=.16)
    for z in (-.26,0,.26):cbox(P,(0,cy,z),(cw+.03,chh+.03,.045),MID,sh=.9,ch=.16)
    for sz in (1,-1):
        cbox(P,(0,cy,sz*(l-.07)),(cw+.04,chh+.04,.05),ACC,sh=.95,ch=.16)
        _bolts(P,[(sx*.2,y,sz*(l-.043)) for sx in (1,-1) for y in (.105,.365)],.014)
    for zc in (-.375,-.13,.13,.375):
        for sx in (1,-1):
            for y in (.19,.28):box(P,(sx*(cw/2+.002),y,zc),(.008,.022,.17),DARK,sh=1.3)
        box(P,(0,cy+chh/2+.002,zc),(.26,.012,.16),DARK,sh=1.15)
    box(P,(0,cy,-(l-.047)),(.012,.25,.008),DARK,sh=1.1)
    for sx in (1,-1):box(P,(sx*.075,cy,-(l-.045)),(.014,.27,.012),LIGHT,sh=.9);box(P,(sx*.075,cy-.03,-(l-.04)),(.04,.014,.012),DARK,sh=1.2)
    _lamp(P,(.19,.32,-(l-.045)),.013)
def p_smuggling(P): # looks like a Cargo Bay on purpose (scans and eyes see a container); the only tell is one flank panel a shade
    # darker and smooth where the others are corrugated
    p_cargo(P);box(P,(0,.235,-.13),(W_POD-.04+.016,.135,.185),DARK,sh=1.15)
def p_hangar(P):    # (2 Dec 2026, the user: "the hangar module should be facing outward as if in top of the module") a tall bay
                    # whose door is its roof, opening away from the hull: a stepped hull, skirted below, with a broad flat top
                    # for the door (the game sets its field door and lit hangar there: BAY.pod in 643_bays.js; the roof is
                    # at .42 as it was), lamps at the door's corners, strakes on the walls, a lit gallery port in each end
    w,l=W_POD/2,L_POD/2;lu=.52;wu=w-.03
    _slab(P,.02,.2,W_POD,L_POD-.04,DARK,ch=.25)
    sec=lambda o=0.0:[(wu+o,.1),(wu+o,.35+o*.4),(w-.05+o*.4,.42+o),(-(w-.05)-o*.4,.42+o),(-wu-o,.35+o*.4),(-wu-o,.1)]
    loft(P,[(-lu,sec()),(lu,sec())],lambda i,j:(MID,[1.0,1.05,1.1,1.05,1.0,.85][j]))
    for z in (-lu+.015,lu-.07):loft(P,[(z,sec(.008)),(z+.055,sec(.008))],(ACC,.95),cap0=False,cap1=False)
    _skirts(P,[(k-1.5)*.25 for k in range(4)],y1=.215,xt=-.03)
    for sx in (1,-1):
        for z in (-.3,-.1,.1,.3):box(P,(sx*(wu+.004),.275,z),(.018,.13,.045),DARK,sh=1.2)
        for sz in (1,-1):P.blob((sx*(w-.07),.428,sz*(l-.13)),.02,WIN,sub=1,noise=0);_lamp(P,(sx*(wu+.006),.31,sz*.2),.012)
    for sz in (1,-1):
        box(P,(0,.3,sz*(lu+.003)),(W_POD-.26,.06,.012),WIN,sh=1.0);box(P,(0,.245,sz*(lu+.004)),(W_POD-.2,.025,.014),DARK,sh=1.2)
        _glacis(P,sz,.225,lu+.006,wb=w-.04,wt=w-.07)
def p_troops(P):    # a troop bay: a stepped hull, a row of ports down each side, a big assault door in each flank between the
    # skirts, a dorsal assault hatch framed in the company colour
    w,l=W_POD/2,L_POD/2
    _slab(P,.02,.18,W_POD,L_POD-.06,DARK);_slab(P,.16,.315,W_POD-.1,L_POD-.24,MID)
    for sz in (1,-1):_glacis(P,sz,.215,l-.12)
    _skirts(P,[-.4,.4],y1=.2,alt=1,pitch=.25)
    for sx in (1,-1):
        xb,xt=sx*(w+.022),sx*(w-.05)
        plate(P,[(xb,.03,-.27),(xb,.03,.27),(xt,.2,.27),(xt,.2,-.27)],.02,DARK,1.25)             # the assault door
        for z in (-.09,.09):plate(P,[(xb+sx*.006,.05,z-.012),(xb+sx*.006,.05,z+.012),(xt+sx*.006,.18,z+.012),(xt+sx*.006,.18,z-.012)],.02,MID,.85)
        _bolts(P,[(xb+(xt-xb)*.12+sx*.01,.03+.17*.12,z) for z in (-.2,0,.2)],.012)
        for z in (-.3,-.15,0,.15,.3):box(P,(sx*(w-.048),.25,z),(.012,.062,.1),DARK,sh=1.1);box(P,(sx*(w-.046),.25,z),(.016,.034,.07),WIN,sh=1.0)
        for z in (-.2,.2):_lamp(P,(xt+sx*.012,.196,z),.012)
    _band(P,.16,.315,W_POD-.1,-.41,.07)
    box(P,(0,.32,-.03),(.3,.03,.42),ACC,sh=.95);box(P,(0,.338,-.03),(.22,.012,.34),DARK,sh=1.2)
    _bolts(P,[(-.125,.338,z) for z in (-.15,.09)],.012);box(P,(0,.318,.33),(.2,.012,.05),DARK,sh=1.2)
def p_payload(P):   # a launcher: a chamfered block of twelve cell hatches on a skirted citadel, a blast deflector raked up forward
    w,l=W_POD/2,L_POD/2;bw,bz,bl=W_POD-.1,-.04,.86
    _slab(P,.02,.15,W_POD,L_POD-.06,DARK);_slab(P,.13,.275,bw,bl,MID,z=bz)
    for i in range(3):
        for j in range(4):x,z=(i-1)*.14,bz+(j-1.5)*.2;box(P,(x,.278,z),(.12,.014,.16),DARK,sh=1.2);box(P,(x,.286,z),(.08,.008,.11),ACC,sh=.9)
    _glacis(P,1,.31,.415,wb=w-.04,wt=w-.08,role=DARK,sh=1.2,acc=.13);_glacis(P,-1,.2,l-.11)
    _skirts(P,[-.3,0,.3],y1=.17,pitch=.3,bolt=.085)
    for sx in (1,-1):
        for j in range(4):_lamp(P,(sx*(bw/2+.003),.235,bz+(j-1.5)*.2),.012)
        for j in range(3):box(P,(sx*(bw/2+.002),.225,bz+(j-1)*.2),(.012,.08,.03),DARK,sh=1.2)
    _band(P,.13,.275,bw,bz-bl/2+.03,.035)
def p_intel(P):     # the mobile beacon: a low skirted base, a braced mast carrying a big faceted dish with a lit feed, a radome in
    # a collar forward, two whip aerials aft
    w,l=W_POD/2,L_POD/2;mz=-.1
    _slab(P,.02,.13,W_POD,L_POD-.06,DARK);_slab(P,.11,.175,W_POD-.14,.6,MID,z=mz,ch=.35)
    for sz in (1,-1):_glacis(P,sz,.118,l-.08,th=.024,wt=w-.07,acc=.1)
    _skirts(P,[(k-1.5)*.25 for k in range(4)],y1=.118,xt=-.012,th=.016,bolt=.06)
    _band(P,.11,.175,W_POD-.14,mz-.24,.05)
    tube(P,[(0,.15,mz),(0,.42,mz)],[.046,.032],LIGHT,.9,6)
    for sx in (1,-1):
        plate(P,[(sx*.03,.17,mz),(sx*.15,.17,mz),(sx*.03,.3,mz)],.014,DARK,1.2)
        plate(P,[(0,.17,mz+sx*.03),(0,.17,mz+sx*.15),(0,.3,mz+sx*.03)],.014,DARK,1.2)
    tube(P,[(0,.395,mz),(0,.44,mz),(0,.485,mz),(0,.5,mz)],[.07,.27,.36,.35],MID,1.0,16)        # the dish
    tube(P,[(0,.497,mz),(0,.528,mz)],[.35,.09],MID,1.12,16)
    ring(P,(0,.493,mz),.356,.016,ACC,seg=16,sides=4,axis='y')
    for k in range(4):a=k*PI/2+PI/4;c,s=math.cos(a),math.sin(a);tube(P,[(c*.1,.528,mz+s*.1),(c*.32,.506,mz+s*.32)],[.012,.012],DARK,1.2,4)
    tube(P,[(0,.52,mz),(0,.555,mz)],[.07,.05],DARK,1.1,8);P.blob((0,.558,mz),.045,WIN,sub=1,noise=0)
    tube(P,[(0,.1,.36),(0,.165,.36)],[.14,.125],DARK,1.1,10);ring(P,(0,.168,.36),.118,.012,ACC,seg=14,sides=4,axis='y')
    P.blob((0,.185,.36),.105,LIGHT,sub=1,squash=(1,.9,1),noise=0)
    for sx in (1,-1):tube(P,[(sx*.17,.1,-.47),(sx*.19,.36,-.53)],[.012,.006],DARK,1.2,5);_lamp(P,(sx*.19,.365,-.53),.012)
def p_stealth(P):   # a faceted dark wedge with a sharp dorsal ridge, its emitter seams glowing faintly along the knee of each flank
    l=L_POD/2
    sec=lambda wb,yk,wt,h:[(wb,.03),(wb,yk),(wt,h),(-wt,h),(-wb,yk),(-wb,.03)]
    S=[(-l+.015,(.265,.06,.13,.1)),(-.15,(.28,.09,.07,.29)),(.2,(.24,.08,.04,.19)),(l-.005,(.1,.05,.02,.065))]
    loft(P,[(z,sec(*a)) for z,a in S],lambda i,j:(DARK,([.85,1.25,1.5,1.05,.8,.6][j] if i>=0 else .8)*(1.0,.86,1.0)[i if i>=0 else 0]))
    loft(P,[(-.52,[(.17,.06),(0,.15),(-.17,.06)]),(-.15,[(.14,.19),(0,.335),(-.14,.19)]),(.3,[(.07,.09),(0,.2),(-.07,.09)]),(.54,[(.03,.04),(0,.09),(-.03,.04)])],
         lambda i,j:(DARK,([1.7,1.2,.6][j] if i>=0 else .8)*(.9,1.0,.9)[i if i>=0 else 0]))
    for sx in (1,-1):tube(P,[(sx*(a[0]+.003),a[1],z) for z,a in S[:3]],[.007]*3,GLOW,.6,4)
    box(P,(0,.075,-l+.013),(.16,.012,.012),GLOW,sh=.6);box(P,(0,.048,-l+.013),(.34,.014,.01),ACC,sh=.9)
def p_booster(P):   # an engine pod: a cowled nacelle on two bolted pylons over a ramped base, a spiked intake forward, a stepped
    # nozzle aft, the company band round its waist
    w,l=W_POD/2,L_POD/2;y=.25
    _slab(P,.02,.1,W_POD-.06,.82,DARK,ch=.35,z=-.02)
    for sz in (1,-1):_glacis(P,sz,.092,.4,z0=l-.01,th=.02,wb=w-.05,wt=w-.08,acc=.1)
    for z in (-.27,.23):
        cbox(P,(0,.14,z),(.22,.14,.17),MID,sh=.95,ch=.3)
        for sx in (1,-1):_bolts(P,[(sx*.113,.13,z+dz) for dz in (-.045,.045)],.012)
    tube(P,[(0,y,-.36),(0,y,.3)],[.185,.185],LIGHT,1.0,12)
    tube(P,[(0,y,.29),(0,y,.5)],[.185,.15],MID,1.0,12);ring(P,(0,y,.5),.14,.02,ACC,seg=12,sides=4)
    tube(P,[(0,y,.4),(0,y,.6)],[.125,.02],DARK,1.2,12);_lamp(P,(0,y,.6),.02,WIN)
    tube(P,[(0,y,-.5),(0,y,-.35)],[.165,.187],DARK,1.15,12);tube(P,[(0,y,-.6),(0,y,-.49)],[.14,.15],DARK,1.3,12)
    for z in (-.33,.27):tube(P,[(0,y,z),(0,y,z+.03)],[.196,.196],MID,.9,12)
    tube(P,[(0,y,-.12),(0,y,-.03)],[.192,.192],ACC,.95,12)
    box(P,(0,y+.186,.0),(.06,.02,.5),DARK,sh=1.2);_bolts(P,[(0,y+.196,z) for z in (-.2,.12,.2)],.012)
    for sx in (1,-1):box(P,(sx*.186,y,.0),(.02,.06,.5),DARK,sh=1.2);_lamp(P,(sx*.197,y,-.2),.012)
    P.vent((0,y,-.62),.125)
def p_tender(P):    # a tender: a stepped store block, a jointed refuelling boom on a turntable with its probe forward in a rest, a
    # hose reel in a cradle, guide lamps and chevrons on the deck
    w,l=W_POD/2,L_POD/2;ty=.28
    _slab(P,.02,.18,W_POD,L_POD-.06,DARK);_slab(P,.16,ty,W_POD-.1,L_POD-.24,MID)
    for sz in (1,-1):_glacis(P,sz,.215,l-.12)
    _skirts(P,[-.3,0,.3],y1=.2,pitch=.3,alt=1,bolt=.085)
    _band(P,.16,ty,W_POD-.1,.4,.06)
    tube(P,[(.12,ty-.02,-.3),(.12,ty+.05,-.3)],[.06,.052],DARK,1.15,10)                          # the boom
    tube(P,[(.12,ty+.04,-.3),(.12,.45,-.08)],[.03,.027],LIGHT,.95,6);P.blob((.12,.45,-.08),.042,DARK,sub=1,noise=0)
    tube(P,[(.12,.45,-.08),(.12,.425,.36)],[.026,.022],LIGHT,.95,6);tube(P,[(.12,.425,.34),(.12,.39,.55)],[.032,.012],ACC,1.0,6)
    _lamp(P,(.12,.388,.56),.014);box(P,(.12,.35,.2),(.05,.15,.03),MID,sh=.9);box(P,(.12,.425,.2),(.085,.022,.04),DARK,sh=1.2)
    box(P,(-.12,ty+.02,-.27),(.2,.05,.12),DARK,sh=1.1)                                         # the hose reel
    tube(P,[(-.2,.375,-.27),(-.04,.375,-.27)],[.072,.072],DARK,1.35,12)
    for x in (-.205,-.035):tube(P,[(x-.007,.375,-.27),(x+.007,.375,-.27)],[.092,.092],LIGHT,.9,12)
    tube(P,[(-.225,.375,-.27),(-.015,.375,-.27)],[.026,.026],ACC,.95,6)
    for z in (-.42,.42):P.blob((-.2,ty+.008,z),.02,WIN,sub=1,noise=0)
    box(P,(-.12,ty+.003,.14),(.2,.012,.3),DARK,sh=1.15)
    for z in (.02,.14):plate(P,[(-.21,ty+.012,z),(-.03,ty+.012,z+.07),(-.03,ty+.012,z+.11),(-.21,ty+.012,z+.04)],.006,ACC,.95)   # chevrons
def p_prospector(P): # a survey head (a lens in a hooded ring) on a jointed boom reaching forward, a fan of sounding vanes standing
    # on the deck aft, on a low skirted base
    w,l=W_POD/2,L_POD/2;dz=-.12
    _slab(P,.02,.14,W_POD,L_POD-.06,DARK);_slab(P,.12,.21,W_POD-.12,.66,MID,z=dz,ch=.35)
    for sz in (1,-1):_glacis(P,sz,.128,l-.08,th=.024,wt=w-.07,acc=.1)
    _skirts(P,[-.3,0,.3],y1=.128,xt=-.012,pitch=.3,th=.016,bolt=.08)
    _band(P,.12,.21,W_POD-.12,.14,.06)
    tube(P,[(0,.19,.02),(0,.3,.33),(0,.3,.54)],[.058,.046,.04],LIGHT,.95,6);P.blob((0,.3,.33),.058,DARK,sub=1,noise=0)
    tube(P,[(0,.15,.3),(0,.27,.4)],[.016,.014],DARK,1.3,5)
    tube(P,[(0,.3,.5),(0,.3,.68)],[.095,.095],MID,1.0,10);ring(P,(0,.3,.6),.103,.014,ACC,seg=10,sides=4)
    P.blob((0,.3,.69),.07,WIN,sub=1,squash=(1,1,.5),noise=0);box(P,(0,.392,.64),(.13,.018,.14),DARK,sh=1.2)
    for sx in (1,-1):_lamp(P,(sx*.098,.3,.55),.013);tube(P,[(sx*.07,.25,.66),(sx*.075,.24,.75)],[.008,.005],DARK,1.3,4)
    hz=-.2;tube(P,[(0,.2,hz),(0,.25,hz)],[.07,.06],DARK,1.15,8);P.blob((0,.255,hz),.05,ACC,sub=1,noise=0)
    for k in range(5):
        a=(k-2)*.42;s,c=math.sin(a),math.cos(a)
        plate(P,[(s*.05,.2,hz-c*.05),(s*.25,.2,hz-c*.25),(s*.25,.3,hz-c*.25),(s*.05,.25,hz-c*.05)],.012,DARK,(1.0,1.3)[k%2])
def p_mining(P):     # (29 Nov 2026) a Mining Bay: a stepped launch bay, its framed mouth forward, four drone cradles racked on its
    # deck, each drone a squat faceted body with its mining-laser lens glowing forward, an ore chute down the right flank
    w,l=W_POD/2,L_POD/2;dw,dl,dz,ty=W_POD-.08,L_POD-.16,.02,.225
    _slab(P,.02,.16,W_POD,L_POD-.06,DARK);_slab(P,.14,ty,dw,dl,MID,z=dz)
    box(P,(0,.11,l-.03),(W_POD-.1,.15,.012),ACC,sh=.95);box(P,(0,.11,l-.027),(W_POD-.16,.11,.02),DARK,sh=1.5)   # the launch mouth
    for sx in (1,-1):P.blob((sx*(w-.065),.11,l-.022),.015,WIN,sub=1,noise=0)
    _glacis(P,-1,.2,l-.1)
    _skirts(P,[(k-1.5)*.25 for k in range(4)],y1=.19,xt=-.04,sides=(-1,));_skirts(P,[-.4,.43],y1=.19,xt=-.04,sides=(1,),alt=1,pitch=.2,bolt=.05)
    _band(P,.14,ty,dw,dz-dl/2+.028,.035)
    for x,z in ((-.125,-.28),(.125,-.28),(-.125,.1),(.125,.1)):
        cbox(P,(x,.235,z),(.2,.03,.25),DARK,sh=1.1,ch=.3)
        for sx in (1,-1):box(P,(x+sx*.085,.262,z-.02),(.018,.05,.05),LIGHT,sh=.9)
        cbox(P,(x,.298,z),(.13,.08,.19),LIGHT,taper=(.6,.7),sh=1.0,ch=.4);box(P,(x,.298,z-.05),(.138,.088,.03),ACC,sh=.95)
        _lamp(P,(x,.298,z+.097),.022);box(P,(x,.345,z-.04),(.012,.03,.05),DARK,sh=1.2)
    cbox(P,(w-.005,.1,.04),(.075,.1,.52),MID,sh=.95,ch=.3);box(P,(w-.02,.17,-.19),(.06,.12,.07),MID,sh=.9)      # the ore chute
    box(P,(w-.005,.1,.302),(.05,.066,.01),DARK,sh=1.4);_bolts(P,[(w+.034,.1,z) for z in (-.14,.04,.22)],.012)
def p_armour(P):     # (9 Dec 2026) an Armour Bay: a squat citadel of stepped slabs, shingled skirt plates lapping down each flank, a
    # sloped glacis at each end, the company band across its back, and a shield projector (a faintly glowing dome in a
    # collar, four emitter studs round it) on the roof. Low and wide so it reads as the heavy module it is (mass 3).
    w,l=W_POD/2,L_POD/2
    cbox(P,(0,.1,0),(W_POD,.16,L_POD-.06),DARK,sh=1.0,ch=.3)                                   # the citadel
    cbox(P,(0,.205,0),(W_POD-.1,.07,L_POD-.28),MID,sh=1.0,ch=.35)                             # second slab
    cbox(P,(0,.262,0),(W_POD-.22,.05,L_POD-.54),MID,sh=1.12,ch=.4)                            # roof slab
    for sz in (1,-1):                                                                        # glacis plates fore and aft
        plate(P,[(-w+.04,.035,sz*(l+.01)),(w-.04,.035,sz*(l+.01)),(w-.09,.215,sz*(l-.12)),(-w+.09,.215,sz*(l-.12))],.03,MID,.95)
        plate(P,[(-.12,.07,sz*(l+.001)),(.12,.07,sz*(l+.001)),(.1,.17,sz*(l-.07)),(-.1,.17,sz*(l-.07))],.03,ACC,.95)
    for sx in (1,-1):                                                                        # lapped skirts: the proud plates overlap their neighbours
        for k in range(4):
            o=(.0,.014)[k%2];zc=(k-1.5)*.25;h=(.13,.155)[k%2];xb,xt=sx*(w+.022+o),sx*(w-.05+o);ym=.03+.17*.22;xm=xb+(xt-xb)*.22
            plate(P,[(xb,.03,zc-h+.03),(xb,.03,zc+h-.03),(xm,ym,zc+h),(xt,.2,zc+h),(xt,.2,zc-h),(xm,ym,zc-h)],.02,(MID,DARK)[k%2],(1.0,1.2)[k%2])
            for dz in (-.07,.07):P.blob((xb+(xt-xb)*.45+sx*.008,.03+.17*.45,zc+dz),.013,LIGHT,sub=1,noise=0)
    box(P,(0,.2075,-.3),(W_POD-.1,.078,.09),ACC,sh=.95)                                         # the company band
    for sz in (1,-1):box(P,(0,.29,sz*.2),(.2,.012,.05),DARK,sh=1.2)                            # roof strakes
    tube(P,[(0,.285,0),(0,.315,0)],[.13,.115],DARK,1.1,12);ring(P,(0,.318,0),.1,.016,ACC,seg=16,sides=4,axis='y')
    P.blob((0,.318,0),.078,GLOW,sub=2,squash=(1,.5,1),noise=0)                                 # the shield projector
    for sx in (1,-1):
        for sz in (1,-1):tube(P,[(sx*.19,.24,sz*.34),(sx*.19,.262,sz*.34)],[.03,.024],DARK,1.1,6);P.blob((sx*.19,.264,sz*.34),.014,GLOW,sub=1,noise=0)
def _pallet(fn):
    # every pod rides a pallet a little larger than the socket's cradle, so whatever its shape a fitted pod hides its socket
    def g(P):box(P,(0,.02,0),(W_POD-.03,.04,L_POD-.02),DARK,sh=1.15);box(P,(0,.02,0),(W_POD-.01,.016,L_POD-.2),MID,sh=.9);fn(P)
    return g
PODS={'weapons':('Weapons Bay',p_weapons),'hangar':('Hangar Bay',p_hangar),'troops':('Troop Bay',p_troops),'cargo':('Cargo Bay',p_cargo),
      'payload':('Payload Bay',p_payload),'intel':('Intel Suite',p_intel),'stealth':('Stealth Suite',p_stealth),'smuggling':('Smuggling Bay',p_smuggling),
      'booster':('Engine Booster',p_booster),'tender':('Tender Bay',p_tender),'prospector':('Prospector',p_prospector),'mining':('Mining Bay',p_mining),'armour':('Armour Bay',p_armour)}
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

# ------------------------------------------------------------------ the hulls in the module pods' armour language (9 Dec 2026,
# PREVIEW ONLY: HULL_UP is False, so the pack and the game build the approved 29 Nov hulls unchanged). The user: "show me
# renders of the corvettes getting the same upgrade". Each line keeps its silhouette, sockets, bridge, guns and drives; what
# is added is surface armour in the pods' language, said in the line's own accent: lapped plates wrapped on the hull
# (_shingle) with LIGHT bolt heads, stepped chamfered slabs, glacis plates with a company panel, dark strakes, small lamps.
# Nothing added reaches past a hull's old bounds, so its centre, length and socket points are the same either way.
HULL_UP=False
def upgraded(fn):
    # a builder that makes its hull with the armour upgrade on (for the sheets; the pack never calls this)
    def g(*a,**k):
        global HULL_UP
        old=HULL_UP;HULL_UP=True
        try:return fn(*a,**k)
        finally:HULL_UP=old
    g.__name__=getattr(fn,'__name__','builder')+'_up';return g
def _hpt(H,z,jf,lift=0.0):
    # a point on a lofted hull's skin at z, jf of the way round its section's points (1.5: midway between points 1 and 2)
    P=FH.sec_at(H,z);n=len(P);cx=sum(p[0] for p in P)/n;cy=sum(p[1] for p in P)/n;j=int(math.floor(jf));t=jf-j;a,b=P[j%n],P[(j+1)%n]
    x,y=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t;d=math.hypot(x-cx,y-cy) or 1;return (x+(x-cx)/d*lift,y+(y-cy)/d*lift,z)
def _shingle(M,H,zs,jss,roles=(MID,DARK),lifts=(.014,.03),shs=(1.0,1.32),lap=.025,bolts=(),br=.018,alt=0,inset=.07):
    # lapped plates wrapped on a lofted hull between the stations zs, over the section points jss (as FH.band's js): every
    # other one stands proud and overlaps its neighbours, as the pods' skirt plates do; a bolt head near each end at bolts
    for k in range(len(zs)-1):
        q=(k+alt)%2;a,b=zs[k]-(lap if q else -.008),zs[k+1]+(lap if q else -.008)
        for js in jss:FH.band(M,H,a,b,roles[q],shs[q],lift=lifts[q],js=js)
        for jf in bolts:
            for z in (a+inset,b-inset):M.blob(_hpt(H,z,jf,lifts[q]+br*.2),br,LIGHT,sub=0,noise=0)
def _hbolts(P,pts,r=.016):
    for p in pts:P.blob(tuple(p),r,LIGHT,sub=0,noise=0)
def _up_mastiff(M,BOW,ENG):
    # Varkesh, the plainest reading: the engine block's flanks and shoulders in lapped bolted plates, a stepped citadel
    # under the conning bridge, shingled bow shoulders, a raised glacis under the bow's slashes, skirts along the pod sill
    zs=[-1.94,-1.7,-1.45,-1.2,-.96]
    _shingle(M,ENG,zs,[(0,1),(4,5)],lifts=(.014,.03),bolts=(.2,.8,4.2,4.8),br=.02)
    _shingle(M,ENG,zs,[(1,2),(3,4)],lifts=(.012,.026),bolts=(1.5,3.5),br=.018,alt=1)
    cbox(M,(0,.562,-1.3),(1.3,.044,.72),MID,sh=1.08,ch=.3);cbox(M,(0,.6,-1.4),(.86,.036,.56),DARK,sh=1.25,ch=.35)
    for sx in (1,-1):
        box(M,(sx*.3,.546,-1.92),(.05,.014,.3),DARK,sh=1.2);_lamp(M,(sx*.58,.586,-1.0),.022)
        _hbolts(M,[(sx*.58,.586,z) for z in (-1.2,-1.4,-1.6)],.016)
        for k in range(6):
            q=k%2;z=-.6+.3*k;x=sx*(.932+.012*q);h=.15+(.03 if q else 0)
            plate(M,[(x,-.462,z-h+.02),(x,-.462,z+h-.02),(x,-.338,z+h),(x,-.338,z-h)],.02,(MID,DARK)[q],(1.0,1.2)[q])
            _hbolts(M,[(x+sx*.012,-.395,z+dz) for dz in (-.08,.08)],.014)
    zb=[1.46,1.74,2.02,2.3,2.58]
    _shingle(M,BOW,zb,[(1,2),(3,4)],lifts=(.012,.026),bolts=(1.5,3.5),br=.018)
    _shingle(M,BOW,[1.46,1.72,1.98],[(0,1),(4,5)],lifts=(.014,.03),bolts=(.25,.82,4.18,4.75),br=.018,alt=1)
    on_hull(M,BOW,1.62,2.36,.42,.014,MID,1.1);on_hull(M,BOW,2.44,2.74,.03,.012,DARK,1.2)
def _up_egret(M,H,SPN):
    # Halcyon, fine and swept: lobster plates lapped over the neck, feather plates on the sponsons' shoulders fore and aft
    # of the pods, a glacis with a company panel where each sponson swells past its pod, a stepped slab ahead of the spine
    # pod, strakes on the dorsal ridges
    _shingle(M,H,[1.5,1.72,1.94,2.16],[(1,5)],roles=(MID,MID),shs=(1.1,.86),lifts=(.008,.02),bolts=(1.35,4.65),br=.014,lap=.02)
    FH.band(M,H,1.42,1.44,DARK,1.2,lift=.004,js=(0,6))
    for sx in (1,-1):
        A=SPN[sx];up=(0,3) if sx>0 else (3,6);jb=(1.0,2.0) if sx>0 else (4.0,5.0)
        _shingle(M,A,[.96,1.16,1.36,1.56],[up],roles=(MID,MID),shs=(1.1,.86),lifts=(.008,.02),bolts=jb,br=.013,lap=.02,inset=.05)
        _shingle(M,A,[-1.94,-1.72,-1.5],[(1,3) if sx>0 else (3,5)],roles=(MID,MID),shs=(1.1,.86),lifts=(.008,.02),bolts=((2.0,) if sx>0 else (4.0,)),br=.013,lap=.02,inset=.05)
        for a,b,c,d in ((.4,.7,.47,.62),(-1.22,-.98,-1.16,-1.04)):
            FH.band(M,A,a,b,MID,1.05,lift=.012,js=(0,2) if sx>0 else (4,6));FH.band(M,A,c,d,ACC,.95,lift=.021,js=(0,1) if sx>0 else (5,6))
        for z in (-1.35,-.85,-.35,.05):box(M,(sx*.42,.521,z),(.05,.014,.2),DARK,sh=1.2)
        _lamp(M,(sx*.42,.485,.47),.02)
    on_hull(M,H,-.12,.24,.24,.024,MID,1.05);on_hull(M,H,-.06,.18,.16,.044,MID,1.14);on_hull(M,H,0.0,.12,.09,.052,ACC,.95)
    _hbolts(M,[(sx*.2,loft_top(H,z,sx*.2)+.026,z) for sx in (1,-1) for z in (-.07,.19)],.013)
def _up_chancel(M,H,z0,z1,Rh,rr):
    # Ostrova, faceted: scale plates lapped down the spire's upper diagonal facets fore and aft, a stepped cap with bolt
    # heads on each rail end (the fore ones with a company panel and a lamp), a ring of studs on each halo's face, a dark
    # strake down the spire's back and a company band round its neck
    _shingle(M,H,[1.3,1.56,1.82,2.08],[(1,2),(3,4)],roles=(MID,MID),shs=(1.1,.86),lifts=(.008,.02),bolts=(1.5,3.5),br=.014,lap=.02,inset=.06)
    _shingle(M,H,[-1.94,-1.67,-1.4],[(1,2),(3,4)],roles=(MID,MID),shs=(1.1,.86),lifts=(.008,.02),bolts=(1.5,3.5),br=.014,lap=.02,inset=.06)
    FH.band(M,H,1.3,2.06,DARK,1.2,lift=.005,js=(2,3));FH.band(M,H,2.13,2.19,ACC,.95,lift=.008)
    def cap(fore):
        def b(P):
            _slab(P,0,.04,.42,.15,MID,ch=.35);_slab(P,.04,.066,.26,.1,DARK,sh=1.2,ch=.4)
            _hbolts(P,[(sx*.165,.042,sz*.04) for sx in (1,-1) for sz in (1,-1)],.012)
            if fore:box(P,(0,.069,0),(.12,.01,.06),ACC,sh=.95);_lamp(P,(0,.076,0),.014)
        return b
    for ux,uy in ((0,1),(1,0),(-1,0),(0,-1)):
        for z,fore in ((z0+.09,False),(z1-.09,True)):mount(M,cap(fore),(ux*(rr+.005),uy*(rr+.005),z),(ux,uy,0))
    for z,dz in ((z0,.058),(z1,.043)):
        for k in range(16):a=(k+.5)*PI/8;M.blob((math.cos(a)*Rh,math.sin(a)*Rh,z+dz),.02,LIGHT,sub=0,noise=0)
def _up_yeoman(M,AF,FW):
    # Freehold, already layered: the pod trenches get coamings of lapped, leaning skirt plates on eave and sill (the pods'
    # own skirts, hull-sized), the hull's chamfers lapped eave plates with bolt heads, a stepped slab under the deckhouse,
    # a company panel on the glacis at each end of a trench
    for sx in (1,-1):
        for sy in (1,-1):
            for k in range(6):
                q=k%2;z=-.74+.22*k;h=.11+(.025 if q else 0);o=.014*q
                plate(M,[(sx*(.704+o),sy*.275,z-h+.02),(sx*(.704+o),sy*.275,z+h-.02),(sx*(.684+o),sy*.42,z+h),(sx*(.684+o),sy*.42,z-h)],.02,(MID,DARK)[q],(1.0,1.2)[q])
                _hbolts(M,[(sx*(.706+o),sy*.35,z+dz) for dz in (-.055,.055)],.013)
            _lamp(M,(sx*.672,sy*.365,.6),.018)
        for z,d in ((.59,1),(-.95,-1)):
            xa,xb=loft_side(FW if d>0 else AF,z,0)+.012,loft_side(FW if d>0 else AF,z+d*.09,0)+.012
            plate(M,[(sx*xa,-.13,z),(sx*xb,-.13,z+d*.09),(sx*xb,.13,z+d*.09),(sx*xa,.13,z)],.016,ACC,.95)
    zf=[.8,1.08,1.36,1.64,1.92,2.2];za=[-1.9,-1.62,-1.34,-1.08]
    _shingle(M,FW,zf,[(0,1),(2,3)],lifts=(.01,.024),bolts=(.5,2.5),br=.015);_shingle(M,AF,za,[(0,1),(2,3)],lifts=(.01,.024),bolts=(.5,2.5),br=.016)
    _shingle(M,FW,zf,[(6,7),(4,5)],lifts=(.01,.024),bolts=(6.5,4.5),br=.015,alt=1);_shingle(M,AF,za,[(6,7),(4,5)],lifts=(.01,.024),bolts=(6.5,4.5),br=.016,alt=1)
    cbox(M,(0,.515,-1.5),(1.0,.05,.86),MID,sh=1.06,ch=.3)
    _hbolts(M,[(sx*.43,.542,z) for sx in (1,-1) for z in (-1.84,-1.16)],.016)
    for sx in (1,-1):_lamp(M,(sx*.43,.542,-1.5),.018)
def _up_brigand(M,HU,ST):
    # The Unbound, the same language scavenged: a few plates lapped where they would fit, none matching (one pale stolen
    # one), a gap where one is missing, bolts with some lost, one crooked glacis against the hold with an off-centre
    # panel; no new bands and no lamps
    for a,b,role,sh,lift,js,bj in ((-1.25,-.9,MID,.85,.016,(1,2),(1.3,1.7)),(-.94,-.58,DARK,.8,.034,(1,2),(1.5,)),(.32,.66,LIGHT,.9,.016,(1,2),(1.3,1.7)),(.62,.86,MID,.8,.032,(1,2),(1.6,)),
                              (.26,.6,DARK,.8,.03,(3,4),(3.4,)),(-1.22,-.94,MID,.9,.018,(3,4),(3.3,3.7)),(.48,.86,MID,.82,.018,(0,1),(.2,.8))):
        FH.band(M,HU,a,b,role,sh,lift=lift,js=js)
        for k,jf in enumerate(bj):
            for z in ((a+.06,b-.06) if k==0 else (a+.06,)):M.blob(_hpt(HU,z,jf,lift+.004),.018,LIGHT,sub=0,noise=0)
    FH.band(M,ST,-2.12,-1.74,MID,.8,lift=.022,js=(6,8));FH.band(M,ST,-1.78,-1.5,DARK,.8,lift=.036,js=(6,7))
    for z in (-2.05,-1.82):M.blob(_hpt(ST,z,7.0,.026),.018,LIGHT,sub=0,noise=0)
    plate(M,[(-.24,.505,.44),(.2,.505,.44),(.19,.67,.3),(-.22,.67,.3)],.025,MID,.8)
    g=lambda x,t:(x,.505+.165*t+.0105,.44-.14*t+.0125);plate(M,[g(-.17,.22),g(.0,.28),(g(.0,.72)),g(-.15,.7)],.02,ACC,.85)
    _hbolts(M,[g(x,t) for x,t in ((.13,.2),(.13,.75),(-.2,.85))],.015)
    for c,w,l,n in (((.2,.506,-.95),.2,.3,(0,1,0)),((-.565,.1,.55),.3,.34,(-1,0,0)),((.565,-.05,-.95),.3,.3,(1,0,0))):
        c=np.array(c,float);n=np.array(n,float);u=np.cross(n,[0,0,1.]);v=np.cross(n,u)
        _hbolts(M,[c+u*w*a+v*l*b+n*.01 for a,b in ((-.36,-.36),(.36,-.3),(.36,.36))],.015)
def _up_matron(M,R):
    # The Brood, grown: no bolts and no plates. Its own equivalent: a row of pointed chitin scutes lapping rearward down
    # each shoulder over the carapace's lower edge, knuckles of bone along the spine, and pores glowing in the seams
    # between the dorsal plates
    def at(s,e,z,l,zr):e=math.radians(e);return (s*math.cos(e)*R(zr)*l,math.sin(e)*R(zr)*.86*l,z)
    for s in (1,-1):
        for z in (.34,.1,-.14,-.38,-.62):
            zc=z-.02;plate(M,[at(s,10,zc+.1,1.11,zc),at(s,42,zc+.1,1.11,zc),at(s,37,zc-.06,1.14,zc),at(s,26,zc-.15,1.17,zc),at(s,13,zc-.05,1.14,zc)],.014,MID,1.12)
        for z in (.26,.02,-.22,-.46,-.7):M.blob(at(s,58,z,1.1,z),.011,GLOW,sub=1)
    for z in (.5,.32,.14,-.74,-.86):M.blob((0,R(z)*.86*1.1,z),.022,LIGHT,sub=1,squash=(1,.7,1.5))

# ------------------------------------------------------------------ HALCYON: Egret (fourth pass, 29 Nov 2026). A wading bird in
# flight: a needle prow on a long slender neck, a deep lens body with a raised dorsal deck, the flank pods carried on the
# shoulders like folded coverts (canted 25 degrees up), gull wings spread BEHIND them (up to a knee, down to a shield node),
# the spine pod aft between the wings, a fan tail over three drives. The bridge is a small lens pod on the neck's root with a
# wrap-round slit. (It was the Heron; the Halcyon heavy miner already has that name.)
def egret_old(pods=(None,None,None)):
    M=Mesh(301);S=[]
    L=lambda w,h,dy=0.0,dx=0.0:[(a+dx,b+dy) for a,b in LENS(w,h)]
    H=[(-2.35,L(.5,.33)),(-1.85,L(.76,.48)),(-.7,L(.88,.57)),(.45,L(.8,.53)),(1.15,L(.46,.35,-.02)),(1.75,L(.27,.22,-.04)),(2.35,L(.19,.15,-.06)),(2.8,L(.07,.06,-.08)),(3.02,L(.012,.012,-.09))]
    loft(M,H,lens_role);top=lambda z:loft_top(H,z);PS=1.0   # the user, 29 Nov 2026: "All lines use one size": full-size pods, the body and deck grown to seat them
    D=[(-2.2,L(.12,.05,top(-2.2)-.03)),(-1.8,L(.42,.15,top(-1.8)-.03)),(.3,L(.38,.14,top(.3)-.03)),(1.0,L(.2,.1,top(1.0)-.03)),(1.5,L(.07,.04,top(1.5)-.03))]
    loft(M,D,lens_role)                                                                                   # the dorsal deck
    pad(M,D,-1.0,(0,1,0),S,sink=.12,s=PS)                                                                   # spine socket, aft
    for sx in (1,-1):pad(M,H,.1,(sx*.94,.342,0),S,sink=.2,s=PS)                                             # shoulder sockets, forward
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
    BC.shieldgen(M,(0,-.31,.75),.12,up=False);abox(M,(0,-.37,-.7),(.42,.12,.9),DARK,(.9,.9))
    for z in (-.1,.25,.6):on_hull(M,D,z,z+.2,.1,.008,ACC,.9)
    return done(M,S,pods)

# ------------------------------------------------------------------ VARKESH: Mastiff (fourth pass, 29 Nov 2026). A gun monitor:
# an armoured slab hull in three blocks. A smooth faired wedge bow tapering to a blunt chisel, a heavy gun set into each cheek; a narrow waist
# where the flank pods sit on a sill, walled in astern by the engine block and open ahead (a hangar door and a turret need
# the room); a broad engine block with four square drives, heat sinks and vents, and on it a small conning bridge on a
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
        for k in range(2):z=2.25-.22*k;sl=.006+(.016 if HULL_UP else 0);plate(M,[(sx*.12,loft_top(BOW,z,.12)+sl,z),(sx*.34,loft_top(BOW,z-.2,.34)+sl,z-.2),(sx*.34,loft_top(BOW,z-.32,.34)+sl,z-.32),(sx*.12,loft_top(BOW,z-.12,.12)+sl,z-.12)],.018,ACC,.95)
        if not HULL_UP:
            box(M,(sx*.985,.02,-1.45),(.06,.56,1.0),LIGHT,sh=.9)
            for zz in (-1.85,-1.45,-1.05):
                for yy in (-.18,.22):M.blob((sx*1.016,yy,zz),.022,DARK,sub=0,noise=0)
        box(M,(sx*.99,.02,-1.45),(.062,.07,.9),ACC,sh=.95)
        for dy in (.22,-.22):drivebox(M,(sx*.44,dy,-2.5),(.36,.34,.26),-2.68,.13)                         # four square drives
        heatvent(M,(sx*.62,.54,-1.9),w=.18,l=.3)                                                          # heat vents in the engine block's back (29 Nov 2026: they were upright exhaust stacks)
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
    if HULL_UP:_up_mastiff(M,BOW,ENG)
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
def yeoman_old(pods=(None,None,None)):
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

# ------------------------------------------------------------------ HALCYON: Egret, the chosen design (29 Nov 2026: the user
# picked option A, the "Avocet", without its neck rings). A slender cruiser in the Shrike's family: a long lens hull with a
# needle prow on a slim neck; one flowing lens sponson down each flank, waisted amidships, the flank pod lying in the
# waist on a faired plinth (no shelves or sills); the spine pod lies in a trough between two
# dorsal ridges; short swept winglets with shield nodes on the after sponsons, a dorsal sail, three drives; a small lens
# bridge pod on a pedestal ahead of the trough.
def egret(pods=(None,None,None)):
    M=Mesh(301);S=[]
    L=lambda w,h,dy=0.0,dx=0.0:[(a+dx,b+dy) for a,b in LENS(w,h)]
    H=[(-2.4,L(.4,.3)),(-1.9,L(.52,.42)),(-.6,L(.56,.48)),(.6,L(.54,.46)),(1.25,L(.5,.42,-.01)),(1.8,L(.42,.34,-.03)),(2.3,L(.3,.24,-.05)),(2.7,L(.17,.13,-.07)),(2.95,L(.06,.045,-.085)),(3.02,L(.012,.01,-.09))]   # a full faired lens bow flowing out of the body (29 Nov 2026: it was a thin needle neck)
    loft(M,H,lens_role);SPN={}
    for sx in (1,-1):
        # one flowing lens sponson down each flank, waisted amidships; the flank pod lies in the waist on a faired plinth
        # (29 Nov 2026, the user: "smoothed over and remove the side shelves": no keel block, sills or cut ends)
        A=[(z,L(w,h,0,sx*dx)) for z,dx,w,h in ((-2.4,.82,.2,.18),(-1.95,.82,.3,.26),(-1.25,.8,.31,.28),(-.95,.68,.22,.27),(.35,.68,.22,.27),(.7,.78,.3,.27),(1.2,.72,.25,.23),(1.7,.58,.16,.15),(2.1,.42,.06,.06),(2.25,.36,.01,.01))];loft(M,A,lens_role);F=A;SPN[sx]=A
        pad(M,A,-.3,(sx*1.0,0,0),S,sink=.12)
        FH.band(M,A,-1.45,-1.39,ACC,.95,lift=.006,js=(0,6));FH.band(M,F,.84,.9,ACC,.95,lift=.006,js=(0,6))
        M.tube([(sx*.82,0,-2.38),(sx*.82,0,-2.47)],[.17,.155],10,lambda i,j,n,p:(DARK,.95),cap0=False,cap1=False);M.vent((sx*.82,0,-2.5),.13)
        FH.wing(M,sx,[(1.0,-1.15),(1.8,-2.05),(1.74,-2.3),(1.0,-2.1)],.04,.075,LIGHT,.98,k=.16,x0=1.0,root=1.0)                                             # a short swept winglet
        FH.inlay(M,sx,[(1.2,-1.5),(1.66,-2.02),(1.64,-2.16),(1.2,-1.8)],.04,.075,ACC,.95,k=.16,x0=1.0)
        M.blob((sx*1.8,.17,-2.17),.075,WIN,sub=1,squash=(1,1,1.5),noise=0);ring(M,(sx*1.8,.17,-2.17),.08,.011,ACC,seg=12,sides=4,axis='y')                    # shield node
        loft(M,[(-2.05,L(.05,.04,.4,sx*.42)),(-1.75,L(.11,.12,.4,sx*.42)),(.3,L(.11,.12,.4,sx*.42)),(.72,L(.05,.05,.38,sx*.42))],lens_role)                   # a dorsal ridge
    pad(M,H,-.9,(0,1,0),S,sink=.1)                                                                      # the spine socket, in the trough
    # the bridge: a small lens pod on a pedestal ahead of the trough, a narrow window wrapped round its brow, side slits
    bz=.98;yb=loft_top(H,bz)+.1
    loft(M,[(bz-.3,L(.05,.05,yb-.07)),(bz-.18,L(.11,.1,yb-.1)),(bz+.12,L(.1,.1,yb-.1)),(bz+.22,L(.04,.05,yb-.11))],lens_role)
    Bp=[(bz-.32,L(.09,.03,yb)),(bz-.18,L(.19,.062,yb)),(bz+.14,L(.18,.058,yb)),(bz+.32,L(.07,.022,yb-.012))];loft(M,Bp,lens_role)
    FH.band(M,Bp,bz+.17,bz+.26,GLASS,1.0,lift=.006,js=(0,6))
    for js in ((0,1),(5,6)):FH.band(M,Bp,bz-.12,bz+.1,GLASS,1.0,lift=.005,js=js)
    FH.band(M,Bp,bz-.22,bz-.18,ACC,.95,lift=.004,js=(0,6))
    BC.tube(M,[(0,yb+.05,bz-.2),(0,yb+.2,bz-.24)],[.012,.006],LIGHT,.9,5)
    for k in range(3):z=2.2+.15*k;FH.band(M,H,z,z+.05,ACC,.95,lift=.005,js=(1,5))                       # neck chevrons (the emitter rings are gone: the user, 29 Nov 2026)
    cheek(M,H,2.45,.5,.024,-.09)
    plate(M,[(0,.4,-1.7),(0,.86,-2.3),(0,.86,-2.5),(0,.3,-2.3)],.04,LIGHT,.98);plate(M,[(0,.7,-2.09),(0,.863,-2.3),(0,.863,-2.5),(0,.68,-2.42)],.046,ACC,.95)   # the dorsal sail
    M.tube([(0,.0,-2.36),(0,.0,-2.47)],[.2,.185],12,lambda i,j,n,p:(DARK,.95),cap0=False,cap1=False);M.vent((0,.0,-2.51),.16)
    ports(M,H,.06,[2.3+.11*k for k in range(3)],l=.06,h=.016)
    BC.pd(M,(0,loft_top(H,.35)-.006,.35),.075);BC.pd(M,(0,loft_top(H,-1.85)-.01,-1.85),.07)
    BC.shieldgen(M,(0,-.28,.9),.12,up=False)
    if HULL_UP:_up_egret(M,H,SPN)
    return done(M,S,pods)

# ------------------------------------------------------------------ OSTROVA: Chancel, the chosen design (29 Nov 2026: the user
# picked option A and asked for crystals on it). A slender eight-faceted spire through two equal halos; four rails span
# the halos round it. The top and side rails carry the three pods, which lie between the halos like the haulers' crystal
# holds; the bottom rail holds the reactor crystal. Crystal blades stand on the spire's diagonals in the gaps between the
# pods, a large crystal rides each halo at the diagonals, a crown of three great crystal fins stands off the spire ahead
# of the fore halo, and the prow is one long crystal; crystal tail fins; a main ring
# drive in the tail inside a drive ring, three slim drive spires round it.
def chancel(pods=(None,None,None)):
    M=Mesh(303);S=[]
    O8=lambda a,c:[(a,-c),(a,c),(c,a),(-c,a),(-a,c),(-a,-c),(-c,-a),(c,-a)]
    gr=lambda i,j:((MID,1.02),(LIGHT,.97),(LIGHT,1.05),(LIGHT,.97),(MID,1.02),(MID,.88),(MID,.8),(MID,.88))[j]
    H=[(-2.75,O8(.16,.05)),(-2.2,O8(.24,.08)),(-1.3,O8(.34,.13)),(.3,O8(.34,.13)),(1.2,O8(.27,.09)),(2.2,O8(.14,.03)),(3.1,O8(.012,0))]
    loft(M,H,gr);
    z0,z1,Rh,rr=-1.2,.3,.95,.56;zc=(z0+z1)/2                                                               # the halos' stations and radius, the rails' radius
    for z,r,gl in ((z0,.06,True),(z1,.045,False)):
        ring(M,(0,0,z),Rh,r,ACC,seg=40,sides=6)
        if gl:ring(M,(0,0,z),Rh-.075,.024,GLOW,seg=40,sides=4)
        for a in (PI/4,PI*3/4,PI*5/4,PI*7/4):crystal(M,z-(.5 if gl else .3),z+(.45 if gl else .8),.12 if gl else .1,.12 if gl else .1,math.cos(a)*(Rh+.03),math.sin(a)*(Rh+.03))   # a crystal spire on the halo at each diagonal (the user, 29 Nov 2026: "add crystals")
    for k,(ux,uy) in enumerate(((0,1),(1,0),(-1,0),(0,-1))):
        tx,ty=-uy,ux;P=lambda r,t,z:(ux*r+tx*t,uy*r+ty*t,z)
        # a rail: a flat beam from halo to halo, its ends swept out to the halos as blades, a web down to the spire
        for sg in (1,-1):
            plate(M,[P(rr,sg*.24,z0),P(rr,sg*.24,z1),P(rr-.07,sg*.2,z1),P(rr-.07,sg*.2,z0)],.02,MID,.95)
        plate(M,[P(rr-.01,-.24,z0-.02),P(rr-.01,.24,z0-.02),P(rr-.01,.24,z1+.02),P(rr-.01,-.24,z1+.02)],.03,MID if k<3 else DARK,1.0)
        for z,d in ((z0,-1),(z1,1)):
            if k:plate(M,[P(.2,0,z-d*.25),P(rr,0,z-d*.02),P(Rh-.02,0,z),P(Rh-.02,0,z+d*.06),P(.2,0,z+d*.12)],.035,LIGHT,.95)
            else:plate(M,[P(.2,0,z-d*.25),P(rr,0,z-d*.02),P(rr,0,z+d*.06),P(.2,0,z+d*.12)],.035,LIGHT,.95)   # the top rail's webs stop at the rail: nothing stands up off the spine to the halo (the user: "remove sail")
        if k<3:socket(M,P(rr+.005,0,zc),(ux,uy,0),S)
        else:
            # the reactor crystal in the keel slot, in a cradle of two clasps
            c=P(rr+.2,0,zc);loft(M,[(z0+.12,[(x*.2+c[0],y*.2+c[1]) for x,y in STAR(.1,.1)]),(z0+.4,[(x+c[0],y+c[1]) for x,y in STAR(.2,.19)]),(z1-.45,[(x+c[0],y+c[1]) for x,y in STAR(.18,.17)]),(z1-.1,[(x*.2+c[0],y*.2+c[1]) for x,y in STAR(.1,.1)])],lambda i,j:((WIN,1.0) if j%2 else (GLASS,1.0)))
            for z in (z0+.3,z1-.32):box(M,(0,-rr-.1,z),(.36,.2,.05),ACC,sh=.9)
    for a in (PI/4,PI*3/4,PI*5/4,PI*7/4):
        # a crystal blade standing on each diagonal facet of the spire between the halos, in the gaps between the pods
        ca,sa=math.cos(a),math.sin(a);plate(M,[(ca*.2,sa*.2,z0+.1),(ca*.66,sa*.66,zc-.3),(ca*.72,sa*.72,zc+.05),(ca*.2,sa*.2,z1-.1)],.03,WIN,.85)
        plate(M,[(ca*.2,sa*.2,z0+.3),(ca*.4,sa*.4,zc-.25),(ca*.42,sa*.42,zc),(ca*.2,sa*.2,z1-.3)],.05,GLASS,1.0)
    for a in (0,PI,PI*3/2):
        # the crown: three great crystal fins off the spire ahead of the fore halo, one each side and a keel (none above: the user, "remove sail")
        ca,sa=math.cos(a),math.sin(a);plate(M,[(ca*.14,sa*.14,z1+.12),(ca*.82,sa*.82,z1+.3),(ca*.7,sa*.7,z1+.85),(ca*.1,sa*.1,z1+1.7)],.04,WIN,.9)
        plate(M,[(ca*.14,sa*.14,z1+.2),(ca*.5,sa*.5,z1+.38),(ca*.42,sa*.42,z1+.8),(ca*.12,sa*.12,z1+1.3)],.06,GLASS,1.0)
    crystal(M,2.45,3.6,.11,.11)                                                                    # a dorsal crystal on the spire ahead of the bridge
    for sx in (1,-1):barrel(M,(sx*.15,-.15,1.15),.75,.018,ACC)                                            # a lance under each side of the spire
    BC.bridge_ostrova(M,(0,loft_top(H,.72)-.02,.72),.5)
    for a in (PI*4/3,PI*5/3):
        ca,sa=math.cos(a),math.sin(a);plate(M,[(ca*.15,sa*.15,-1.75),(ca*.45,sa*.45,-2.4),(ca*.4,sa*.4,-2.55),(ca*.1,sa*.1,-2.5)],.03,WIN,.85)   # tail fins of crystal
    # the drives (29 Nov 2026, the user: "The Chancel needs engines"): a main ring drive in the spire's tail inside a drive
    # ring, and three slim drive spires round it on swept struts, each a faceted nacelle with a violet collar and a lit vent
    tube(M,[(0,0,-2.55),(0,0,-3.0)],[.2,.2],MID,.95,8,cap1=False);ring(M,(0,0,-2.6),.215,.03,ACC,seg=16,sides=5);M.vent((0,0,-3.02),.17,.12)
    ring(M,(0,0,-2.72),.62,.035,ACC,seg=32,sides=5)
    for a in (PI/6,PI*5/6,PI*3/2):
        ca,sa=math.cos(a),math.sin(a);x,y=ca*.62,sa*.62
        plate(M,[(ca*.15,sa*.15,-2.0),(ca*.6,sa*.6,-2.5),(ca*.6,sa*.6,-2.85),(ca*.15,sa*.15,-2.6)],.04,LIGHT,.95)
        loft(M,[(-2.05,DIA(.02,.02,x,y)),(-2.4,DIA(.14,.14,x,y)),(-3.05,DIA(.12,.12,x,y))],SP,cap1=False)
        tube(M,[(x,y,-2.95),(x,y,-3.08)],[.115,.115],MID,.95,8,cap1=False);ring(M,(x,y,-2.92),.13,.022,ACC,seg=12,sides=4);M.vent((x,y,-3.1),.1,.1)
    if HULL_UP:_up_chancel(M,H,z0,z1,Rh,rr)
    return done(M,S,pods)

# ------------------------------------------------------------------ FREEHOLD: Yeoman, reworked (29 Nov 2026, from the user's
# reference: a long deep flat-sided capital hull tapering to a narrow wedge, heavy surface detail, a raised command deck
# toward the stern, a cluster of round engine pods round it). In the Freehold language and its own layout: a slab hull in
# layered worn plating with recessed panels, trenches and sparse company panels, ending forward in a small round nose
# pod; the flank pods lie in trenches down its flanks between an eave and a sill, the spine pod in a well in its back; a
# deckhouse aft carrying a small square, raked bridge block; the hull's big ribbed drive collar inside a ring of six long collared drive pods.
def yeoman(pods=(None,None,None)):
    M=Mesh(304);S=[];rng=np.random.default_rng(7)
    R8=lambda w,h,dy=0.0:FC.RR(w,h,min(w,h)*.2,0,dy,k=2)
    CO=[(-2.0,R8(.36,.4)),(.5,R8(.36,.4)),(1.6,R8(.24,.27,-.03)),(2.5,R8(.12,.15,-.07))];loft(M,CO,FC.r8_role)
    AF=[(-2.2,R8(.5,.42)),(-1.95,R8(.66,.5)),(-1.05,R8(.66,.5)),(-.93,R8(.54,.45))];loft(M,AF,FC.r8_role)
    FW=[(.55,R8(.5,.43)),(.72,R8(.66,.5)),(1.15,R8(.6,.47,-.01)),(1.9,R8(.38,.33,-.04)),(2.55,R8(.19,.19,-.07)),(2.82,R8(.11,.115,-.085))];loft(M,FW,FC.r8_role)
    NO=[(2.72,FH.C(.1,-.085,n=12)),(2.9,FH.C(.085,-.085,n=12)),(3.02,FH.C(.05,-.088,n=12)),(3.08,FH.C(.012,-.09,n=12))];loft(M,NO,FH.PR(12));FH.band(M,NO,2.84,2.9,ACC,.95,lift=.005)
    # the pod bays: a trench down each flank between an eave and a sill, a well in the back between two coamings
    socket(M,(0,.4,-.2),(0,1,0),S)
    for sx in (1,-1):
        socket(M,(sx*.36,0,-.2),(sx*1.0,0,0),S)
        for sy in (1,-1):box(M,(sx*.49,sy*.365,-.19),(.36,.1,1.52),LIGHT if sy>0 else MID,sh=.95);box(M,(sx*.655,sy*.365,-.19),(.03,.11,1.3),DARK,sh=1.15)
        box(M,(sx*.345,.47,-.2),(.07,.14,1.36),LIGHT,sh=.97);box(M,(sx*.345,.545,-.2),(.075,.02,1.0),ACC,sh=.95)
    # layered plating, recessed panels, trenches and fittings on the flat flanks and the back
    def side(H,z0,z1,y0,y1,t,role,sh):
        for sx in (1,-1):
            a,b=max(loft_side(H,z0,y0),loft_side(H,z0,y1))+t/2-.004,max(loft_side(H,z1,y0),loft_side(H,z1,y1))+t/2-.004
            plate(M,[(sx*a,y0,z0),(sx*b,y0,z1),(sx*b,y1,z1),(sx*a,y1,z0)],t,role,sh)
    for H,za,zb,dy in ((AF,-1.9,-1.1,0),(FW,.78,2.45,-.02)):
        n=int((zb-za)/.2);zs=np.linspace(za,zb,n+1)
        for k in range(n):
            q=rng.random();y0=-.26+.12*rng.random();y1=.02+.24*rng.random();sc=1-max(0,(zs[k]-1.1))*.45
            if q<.5:side(H,zs[k]+.01,zs[k+1]-.01,(y0+dy)*sc,(y1+dy)*sc,.02+.02*rng.random(),LIGHT,.9+.14*rng.random())
            elif q<.72:side(H,zs[k]+.03,zs[k+1]-.03,(-.1+dy)*sc,(.12+dy)*sc,.012,DARK,1.1)
            elif q<.82:side(H,zs[k]+.02,zs[k+1]-.02,(-.05+dy)*sc,(.2+dy)*sc,.03,ACC,.95)
        side(H,za,zb,(-.33+dy)*(1 if H is AF else .55),(-.3+dy)*(1 if H is AF else .55),.03,DARK,1.2)
    for H,za,zb in ((AF,-1.1,-1.02),(FW,.74,2.4)):
        n=max(1,int((zb-za)/.24));zs=np.linspace(za,zb,n+1)
        for k in range(n):
            w=FH.sec_at(H,(zs[k]+zs[k+1])/2)[1][0]*.8
            for sx in (1,-1):
                q=rng.random()
                if q<.55:on_hull(M,H,zs[k]+.015,zs[k+1]-.015,w*.42,.012+.02*rng.random(),LIGHT if q<.4 else MID,.92+.12*rng.random(),dx=sx*w*.5)
                elif q<.68:on_hull(M,H,zs[k]+.03,zs[k+1]-.03,w*.3,.014,ACC,.95,dx=sx*w*.5)
        on_hull(M,H,za,zb,.022,.006,DARK,1.25)
    on_hull(M,FW,.8,1.7,.05,.05,MID,.95);BC.pd(M,(0,loft_top(FW,1.0)+.045,1.0),.07)
    for sx in (1,-1):
        FC.tank(M,sx*.2,-.47,.9,1.6,.09);tube(M,[(sx*.67,.3,-1.9),(sx*.67,.3,-1.08)],[.025,.025],MID,.9,5);ports(M,FW,.14,[.9+.12*k for k in range(4)],l=.06,h=.016)
    cheek(M,FW,2.0,.5,.024,-.09)
    # the command deck toward the stern: a deckhouse, a neck and the line's small cupola with its narrow band of glass
    DH=[(-1.95,FC.RR(.2,.06,.03,0,.55)),(-1.82,FC.RR(.32,.09,.04,0,.57)),(-1.22,FC.RR(.32,.09,.04,0,.57)),(-1.08,FC.RR(.2,.05,.03,0,.54))];loft(M,DH,FC.rr_role)
    FH.band(M,DH,-1.3,-1.25,ACC,.95,lift=.005);y=.66;cz=-1.52
    for sx in (1,-1):BC.sidewin(M,sx*.324,.585,-1.75,-1.35)
    # the bridge (29 Nov 2026, the user: "square and angled ... not circle"): a small chamfered block raked forward, a narrow
    # band of glass round it under an overhanging angled brow
    cbox(M,(0,y+.035,cz),(.42,.15,.46),MID,(.78,.8),1.0,.25);box(M,(0,y+.125,cz+.005),(.33,.04,.4),GLASS,taper=(.74,1))
    cbox(M,(0,y+.175,cz-.02),(.4,.07,.46),LIGHT,(.72,.6),1.0,.3);box(M,(0,y+.215,cz-.1),(.2,.02,.16),ACC,sh=.95)
    BC.tube(M,[(.1,y+.2,cz-.14),(.1,y+.44,cz-.17)],[.012,.006],LIGHT,.9,5)
    # the drives: the hull's own ribbed collar, and six round collared pods on short pylons fanned in a ring round the stern
    FH.collar(M,-3.0,-2.18,.46,6,tail=.14)
    for k in range(6):
        a=k*PI/3;ca,sa=math.cos(a),math.sin(a);R=1.02;r0=.4 if abs(ca)>.9 else .36
        BC.tube(M,[(ca*r0,sa*r0,-1.95),(ca*(R-.12),sa*(R-.12),-2.2)],[.1,.085],MID,.95,6)
        FH.nacelle(M,(ca*R,sa*R,-2.55),.25,1.6,ribs=1)
    if HULL_UP:_up_yeoman(M,AF,FW)
    return done(M,S,pods)

# ------------------------------------------------------------------ THE UNBOUND: Brigand (first pass, 29 Nov 2026; the user:
# "the boarder / cargo raider, fearsome in the lanes. Equipped with jamming weapons as well as regular munitions"). Built at
# Scrapheart Haven from all three powers' parts, as every Unbound hull is, but put together as a predator: a dark Varkesh
# slab body whose bow is a boarding clamp (two toothed mandibles and a dorsal hook round a boarding tube with a lit
# docking ring), two cargo claws slung under it; a stolen Halcyon drive section welded on astern, with a strapped-on
# Varkesh drive and an Ostrova crystal boom engine; ragged forward-swept Halcyon wings. Jammers: an Ostrova halo round the
# tail, a rod array, and a forked emitter on each jaw root. Munitions: twin Varkesh guns, a chin gun and a rocket rack.
# The Unbound corvette is the exception to the three-socket rule: it carries an assigned configuration and no pods.
def brigand(pods=(None,None,None),docked=False):
    M=Mesh(305);S=[]
    B=lambda w,h,dy=0,dx=0:[(w+dx,dy-h*.55),(w+dx,dy+h*.6),(w*.78+dx,dy+h),(-w*.78+dx,dy+h),(-w+dx,dy+h*.6),(-w+dx,dy-h*.55),(-w*.75+dx,dy-h*.85),(w*.75+dx,dy-h*.85)]
    br=lambda i,j:([MID,MID,MID,MID,MID,DARK,DARK,DARK][j],[.74,.78,.84,.84,.78,.9,.82,.9][j]) if i>=0 else (MID,.7)
    HU=[(-1.35,B(.56,.5)),(.9,B(.56,.5)),(1.5,B(.46,.42,-.03)),(1.95,B(.34,.31,-.06))];loft(M,HU,br)
    # an assigned configuration (the user, 29 Nov 2026: "doesn't use the modules"): no sockets. In their place, built in:
    # a hold for plunder and boarders on the back under a maintenance gantry, and a fighter cradle on each flank (the
    # user: "a tender for the unbound fighters"): two pairs of clamp arms, a docking plate with guide lamps, a fuel boom
    # and a hose reel, where a Raider or Skiff latches on belly-in to rearm and refuel
    abox(M,(0,.58,-.3),(.62,.22,1.15),MID,(.9,.85),.72);plate(M,[(-.16,.695,-.7),(.16,.695,-.7),(.14,.695,.05),(-.14,.695,.05)],.012,ACC,.85)
    plate(M,[(-.11,.703,-.64),(.11,.703,-.64),(.1,.703,0),(-.1,.703,0)],.012,DARK,.7)
    for z in (-.82,.2):
        for sx in (1,-1):box(M,(sx*.4,.72,z),(.05,.46,.05),LIGHT,sh=.9)
        box(M,(0,.94,z),(.86,.05,.06),LIGHT,sh=.95)
    box(M,(.12,.94,-.31),(.05,.04,1.02),ACC,sh=.85);box(M,(.12,.86,-.45),(.08,.12,.1),DARK,sh=.9);BC.tube(M,[(.12,.8,-.45),(.12,.73,-.45)],[.012,.012],LIGHT,.9,4)
    for sx in (1,-1):
        plate(M,[(sx*.565,-.2,-.8),(sx*.565,-.2,.4),(sx*.565,.22,.4),(sx*.565,.22,-.8)],.03,DARK,.6)
        for z in (-.68,.28):
            for sy in (1,-1):
                BC.tube(M,[(sx*.5,sy*.26,z),(sx*.84,sy*.36,z),(sx*1.04,sy*.22,z)],[.05,.045,.03],MID,.8,6);M.blob((sx*.84,sy*.36,z),.055,DARK,sub=1,noise=0)
                BC.tube(M,[(sx*1.04,sy*.22,z),(sx*1.07,sy*.12,z)],[.03,.004],ACC,.9,5,cap1=False)
            M.blob((sx*.585,0,z+.12*(1 if z<0 else -1)),.022,WIN,sub=0,noise=0)
        BC.tube(M,[(sx*.5,.34,-.2),(sx*.78,.44,-.12),(sx*.86,.3,-.05)],[.035,.03,.024],LIGHT,.95,6);BC.tube(M,[(sx*.86,.3,-.05),(sx*.87,.2,-.02)],[.028,.012],ACC,.9,6)
        BC.tube(M,[(sx*.5,-.36,-.2),(sx*.68,-.36,-.2)],[.11,.11],DARK,.9,10);pass
        BC.tube(M,[(sx*.68,-.36,-.2),(sx*.7,-.36,-.2)],[.125,.125],ACC,.85,10)
    if docked:
        # a Skiff latched into the port cradle, belly to the hull (for the sheet: the game hangs the real fighter there)
        import unbound as BU
        K=BU.skiff()
        for t,r in zip(K.T,K.R):M.T.append(np.array([(-.92-v[1],v[0],v[2]-.2) for v in t]));M.R.append(r)
    # the boarding clamp: the tube and its docking ring, two mandibles with teeth, a dorsal hook
    tube(M,[(0,-.06,1.85),(0,-.06,2.5)],[.24,.21],DARK,1.0,12,cap1=False);tube(M,[(0,-.06,2.3),(0,-.06,2.47)],[.17,.17],DARK,.4,12)
    for z,r,role in ((1.98,.25,ACC),(2.2,.235,MID),(2.49,.215,WIN)):ring(M,(0,-.06,z),r,.022,role,seg=18,sides=4)
    for sx in (1,-1):
        J=[(1.1,HEX(.1,.16,-.06,sx*.56)),(1.7,HEX(.15,.2,-.06,sx*.64)),(2.3,HEX(.13,.17,-.06,sx*.58)),(2.75,HEX(.08,.1,-.06,sx*.42)),(3.02,HEX(.015,.02,-.06,sx*.27))]
        loft(M,J,lambda i,j:([MID,MID,MID,DARK,DARK,DARK][j],[.8,.86,.8,.9,.85,.9][j]))
        FH.band(M,J,2.3,2.36,ACC,.85,lift=.008)
        for z in (2.2,2.42,2.62,2.8):x=FH.sec_at(J,z);xi=min(p[0]*sx for p in x);BC.tube(M,[(sx*(xi+.03),-.06,z),(sx*(xi-.1),-.06,z+.06)],[.03,.002],LIGHT,1.0,5,cap1=False)   # teeth
        # a forked jammer emitter on the jaw's root, a bead of charge between its tines
        for dx in (-.06,.06):BC.tube(M,[(sx*.64+dx,.1,1.55),(sx*.64+dx,.42,1.7)],[.02,.008],LIGHT,.95,5)
        M.blob((sx*.64,.4,1.69),.035,GLOW,sub=1,noise=0)
        # a cargo claw under the bow: a jointed arm and a pincer
        BC.tube(M,[(sx*.3,-.34,1.0),(sx*.44,-.6,1.5),(sx*.3,-.52,2.05)],[.06,.05,.04],DARK,.95,6);M.blob((sx*.44,-.6,1.5),.07,MID,sub=1,noise=0)
        for q in (1,-1):abox(M,(sx*.3+q*.06,-.52,2.2),(.045,.08,.34),LIGHT,(.4,.4),.95)
    plate(M,[(0,.3,1.7),(0,.36,2.35),(0,.12,2.78),(0,.2,2.3)],.07,MID,.8);plate(M,[(0,.33,2.2),(0,.36,2.35),(0,.12,2.78),(0,.19,2.5)],.08,ACC,.85)   # the dorsal hook
    # astern: a stolen Halcyon drive section, welded on; three drives that don't match
    hp=lambda i,j:(LIGHT,1.05) if j<6 else (MID,.92)
    ST=[(-2.45,LENS(.42,.3)),(-1.95,LENS(.6,.44)),(-1.3,LENS(.64,.52))];loft(M,ST,hp)
    loft(M,[(-1.36,[(a*1.03,b*1.03) for a,b in B(.56,.5)]),(-1.31,[(a*1.03,b*1.03) for a,b in B(.56,.5)])],(ACC,.85))
    loft(M,[(.88,[(a*1.03,b*1.03) for a,b in B(.56,.5)]),(.93,[(a*1.03,b*1.03) for a,b in B(.56,.5)])],(ACC,.85))
    M.tube([(0,0,-2.4),(0,0,-2.52)],[.24,.22],12,lambda i,j,n,p:(DARK,.95),cap0=False,cap1=False);M.vent((0,0,-2.56),.19,style='halcyon')
    drivebox(M,(.62,-.12,-1.9),(.3,.28,.7),-2.32,.11,sh=.75)
    for z in (-1.7,-2.05):box(M,(.62,-.12,z),(.33,.31,.05),ACC,sh=.85)
    BC.tube(M,[(-.5,.6,-1.0),(-.5,.6,-2.5)],[.12,.14],GLASS,1.0,10,cap1=False);M.vent((-.5,.6,-2.51),.11,style='ostrova')
    for z in (-1.25,-1.7,-2.2):ring(M,(-.5,.6,z),.145,.014,WIN,seg=14,sides=4)
    for z in (-1.3,-1.9):abox(M,(-.44,.44,z),(.1,.3,.18),DARK,(1,1),.75)
    # forward-swept Halcyon wings, ragged: the port one long, the starboard one cut short and patched
    for sx,sp,zt in ((-1,1.8,-.45),(1,1.42,-.7)):
        plate(M,[(sx*.5,.04,-1.2),(sx*sp,.0,zt),(sx*sp,.0,zt-.32),(sx*.5,.04,-2.0)],.05,LIGHT,1.0)
        BC.tube(M,[(sx*.5,.04,-1.2),(sx*sp,.0,zt)],[.03,.022],ACC,.85,5,cap0=False)
        BC.tube(M,[(sx*sp,0,zt-.05),(sx*sp,0,zt+.4)],[.03,.002],DARK,.9,5,cap1=False)                       # a ram spike at the tip
    plate(M,[(.75,.07,-1.25),(1.15,.05,-1.0),(1.2,.05,-1.3),(.8,.07,-1.6)],.014,DARK,.75)
    # jammers: the halo round the tail, a rod array
    zh=-2.0;ring(M,(0,0,zh),.98,.04,ACC,seg=36,sides=6);ring(M,(0,0,zh),.92,.016,GLOW,seg=36,sides=4)
    for a in (PI*.25,PI*.75,PI*1.25,PI*1.75):
        BC.tube(M,[(math.cos(a)*.4,math.sin(a)*.3,zh),(math.cos(a)*.97,math.sin(a)*.97,zh)],[.025,.02],LIGHT,.9,5)
        BC.tube(M,[(math.cos(a)*.98,math.sin(a)*.98,zh),(math.cos(a)*1.02,math.sin(a)*1.02,zh+.45)],[.025,.003],LIGHT,1.0,5,cap1=False);M.blob((math.cos(a)*.98,math.sin(a)*.98,zh),.05,WIN,sub=1,noise=0)
    for k,(x,h) in enumerate(((.3,.5),(.42,.38),(.2,.34))):BC.tube(M,[(x,.42,-1.95-.1*k),(x+.08,.42+h,-2.15-.1*k)],[.012,.006],LIGHT,.9,4);M.blob((x+.08,.42+h,-2.15-.1*k),.028,GLOW,sub=1,noise=0)
    # munitions: twin guns on the bow, a chin gun, a rocket rack on the port shoulder
    abox(M,(.28,.5,1.0),(.3,.14,.4),DARK,(.8,.8),.75)
    for dx in (-.07,.07):barrel(M,(.28+dx,.52,1.05),.7,.03,style='varkesh')
    barrel(M,(0,-.42,1.35),.6,.04,style='varkesh');abox(M,(0,-.4,1.25),(.2,.14,.4),DARK,(.8,.8),.75)
    box(M,(-.3,.56,.95),(.34,.2,.5),MID,sh=.75);box(M,(-.3,.56,.95),(.37,.05,.3),ACC,sh=.85)
    for i in range(3):
        for j in range(2):x,y=-.3+(i-1)*.1,.56+(j-.5)*.09;BC.tube(M,[(x,y,1.15),(x,y,1.215)],[.036,.036],DARK,.6,6);M.blob((x,y,1.2),.026,ACC,sub=0,noise=0)
    # the bridge, aft and off-centre: a pedestal and a small slit-windowed house
    abox(M,(.16,.66,-1.55),(.42,.42,.6),MID,(.85,.8),.78);abox(M,(.16,.93,-1.51),(.36,.17,.42),LIGHT,(.82,.75))
    box(M,(.16,.935,-1.295),(.24,.04,.02),GLASS,sh=1.0)
    for sx in (1,-1):plate(M,[(.16+sx*.168,.915,-1.36),(.16+sx*.18,.915,-1.6),(.16+sx*.18,.95,-1.6),(.16+sx*.168,.95,-1.36)],.012,GLASS,1.0)
    BC.pd(M,(0,.5,.55),.08,MID)
    # scrap: patches riveted over the plating, ram spikes on the bow
    for c,w,l,n in (((.2,.506,-.95),.2,.3,(0,1,0)),((-.565,.1,.55),.3,.34,(-1,0,0)),((.565,-.05,-.95),.3,.3,(1,0,0)),((.1,.505,.2),.18,.2,(0,1,0))):
        c=np.array(c,float);n=np.array(n,float);u=np.cross(n,[0,0,1.]);v=np.cross(n,u);plate(M,[c-u*w/2-v*l/2,c+u*w/2-v*l/2*.8,c+u*w/2+v*l/2,c-u*w/2*.7+v*l/2],.014,DARK,.75)
    for x,y in ((.25,.2),(-.25,.2),(.3,-.25),(-.3,-.25)):BC.tube(M,[(x,y-.06,1.9),(x*.9,y-.06,2.12)],[.03,.002],DARK,.9,5,cap1=False)
    if HULL_UP:_up_brigand(M,HU,ST)
    return done(M,S,pods)

# ------------------------------------------------------------------ THE BROOD: Matron (first pass, 29 Nov 2026; the user: "Also
# need a Brood Corvette class"). Grown, not built (tools/brood.py's language), and like the Brigand an assigned
# configuration with no sockets: a brood-mother that leads and feeds a swarm. A swollen segmented abdomen under carapace
# plates and bone arches, four brood sacs down each flank with a birthing pore each (it gestates and releases mites: its
# hangar and tender); a long barbed ovipositor under the head between two clasper limbs, to latch onto a ship and
# infest it (its boarder's clamp); spitter polyps along its back and shoulders (its guns); a cluster of eyes under a
# sensory crest where a built ship has a bridge; fins, tail tendrils and three drive pores.
def matron(pods=(None,None,None)):
    import brood as BRD
    M=Mesh(306);zs=np.linspace(-1.0,.7,18);rx=np.array([.04,.1,.16,.21,.25,.27,.28,.28,.27,.25,.22,.19,.17,.16,.16,.15,.13,.11]);ry=rx*.86
    R=lambda z:float(np.interp(z,zs,rx))
    BRD.body(M,list(zs),list(rx),list(ry),sides=16,segs=2,noise=.02)
    BRD.plates(M,list(zs[2:16]),list(rx[2:16]),list(ry[2:16]),n=13,lift=1.09)
    for z in (-.62,-.4,-.18,.04):BRD._arch(M,z,R(z),R(z)*.86,r=.026,lift=1.2)
    # the head: a blunt wedge, eyes clustered on its brow under a fan of sensory spines
    BRD.body(M,[.66,.76,.88,.98,1.05],[.11,.16,.17,.13,.05],[.1,.13,.13,.1,.04],sides=14,segs=1)
    M.eyes([0,.1,.95],5,.07,.03);M.mirror(lambda s:M.blob([.13*s,.05,.98],.035,GLASS,sub=1,noise=0))
    tips=[];base=[]
    for k,a in enumerate((-.9,-.45,0,.45,.9)):
        b=np.array([math.sin(a)*.1,.12,.84]);tips.append(M.spine(b,[math.sin(a),1,-.2],[math.sin(a)*1.2,1,-.7],.24-.05*abs(a),.014,LIGHT,sides=4,segs=5));base.append(b)
    for k in range(4):M.membrane([base[k],tips[k],tips[k+1],base[k+1]],ACC,.85)
    # the ovipositor and its claspers
    t=M.spine([0,-.1,.82],[0,-.5,1],[0,.12,1],.78,.05,LIGHT,sides=6,segs=10,joint=.3)
    for k in range(3):q=np.array([0,-.115,1.2+.11*k]);M.spine(q,[0,-1,-.3],[0,-1,-1],.07,.014,LIGHT,sides=4,segs=3)       # barbs
    M.blob([0,-.17,.86],.085,WIN,sub=1,squash=(1,.8,1.5));M.blob(t,.022,GLOW,sub=1)
    M.mirror(lambda s:M.spine([.13*s,-.08,.8],[s*.9,-.5,.5],[s*.05,-.05,1],.6,.036,LIGHT,sides=6,segs=9,joint=.45))
    # brood sacs and birthing pores down the flanks; a mite half out of the foremost pore on each side
    def sacs(s):
        for i,z in enumerate((.1,-.14,-.38,-.62)):
            r=R(z);M.blob([s*r*.92,-.1,z],.1-.008*i,WIN,sub=1,squash=(1,1,1.15));BRD._pore(M,[s*(r+.085-.008*i),-.12,z],[s,-.25,0],.04)
            M.spine([s*r*.7,.02,z+.1],[s,.3,0],[s*.6,-1,-.1],.2,.014,ACC,sides=4,segs=5)
        M.blob([s*(R(.1)+.14),-.13,.1],.035,DARK,sub=1,squash=(1,.8,1.3))
    M.mirror(sacs)
    # spitter polyps: two a side on the shoulders, three along the back
    def spit(c,d):
        M.blob(c,.04,DARK,sub=1,squash=(1,.9,1));t=M.spine(c,d,[d[0],d[1],d[2]+.3],.12,.022,MID,sides=5,segs=4);M.blob(t,.026,WIN,sub=1)
    M.mirror(lambda s:[spit(np.array([s*R(z)*.75,R(z)*.6,z]),[s*.7,.8,0]) for z in (.42,.22)])
    for z in (-.05,-.3,-.55):spit(np.array([0,R(z)*.9,z]),[0,1,.1])
    M.mirror(lambda s:[BRD.fin(M,[.12*s,-R(z)*.7,z],s,.34,.24) for z in (.3,-.75)])
    for k in range(5):
        a=k/5*2*math.pi+.3;M.spine([math.cos(a)*.06,math.sin(a)*.06,-.97],[math.cos(a)*.4,math.sin(a)*.4,-1],[math.cos(a)*.6,math.sin(a)*.6,-.5],.5,.03,ACC,segs=8)
    for a in (PI/2,PI*7/6,PI*11/6):M.vent([math.cos(a)*.07,math.sin(a)*.06,-.99],.035)
    if HULL_UP:_up_matron(M,R)
    P=np.array(M.T,float).reshape(-1,3);return finish(M,5.6,1.0)

from brood import styled as _styled
egret,mastiff,reliquary,yeoman,matron=_styled('halcyon')(egret),_styled('varkesh')(mastiff),_styled('ostrova')(reliquary),_styled('halcyon')(yeoman),_styled('brood')(matron)
chancel,egret_old,yeoman_old=_styled('ostrova')(chancel),_styled('halcyon')(egret_old),_styled('halcyon')(yeoman_old)   # the old Egret, Reliquary and Yeoman are kept for reference
CORVETTES=[('halcyon','Halcyon Accord','Egret',egret,('weapons','hangar','tender')),
           ('varkesh','Varkesh Dominion','Mastiff',mastiff,('weapons','troops','payload')),
           ('ostrova','Ostrova Collective','Chancel',chancel,('intel','prospector','stealth')),
           ('fh_amber','Freehold line','Yeoman',yeoman,('cargo','booster','smuggling')),
           ('pirate','The Unbound','Brigand',brigand,None),
           ('brood','The Brood','Matron',matron,None)]
# the two with an assigned configuration (sample fit None: no sockets, no pods): what is built in, and the second view the sheet draws
FIXED={'Brigand':(('Boarding clamp and tube','Two cargo claws','Jammers: tail halo, rods, jaw forks','Twin guns, chin gun, rocket rack','Hold for plunder and boarders','Two fighter cradles: clamps,',' fuel booms, hose reels, a gantry'),lambda:brigand(docked=True),'With a Skiff latched on to rearm'),
       'Matron':(('Ovipositor and claspers: latches',' on to infest a ship','Eight brood sacs and pores:',' gestates and releases mites','Spitter polyps: acid and spores','Eyes under a sensory crest'),matron,'From astern')}
