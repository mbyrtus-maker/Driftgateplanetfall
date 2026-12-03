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
# Third pass, 28 Nov 2026 (a polish pass, to the finish of the Freehold fighters and work ships; the concepts stay). Shared:
# the fighters' plating on the round hulls (seams, company nose bands, worn panels, window strips); wings and blades are
# bevelled slabs with knife edges, in layers (a thick root, an armour course, company panels cut to the planform, a dark
# course underneath); every spear is a blade with a LANCE hull along its outer edge, so it has body; the great ring wears
# armour shells over its ribs and fairs down to the hull at both ends; drives are collars that end in a tail cone and a bell nozzle with a lip ring; the bridge is a
# three-tier tower (a deckhouse, a neck, a wide head with a wrap-round lit band under a brow); bellies are worked (keels, bay
# doors, skids, ventral fins). Ribs and lips are short sleeves, not torus rings (a third of the triangles).
# Structural changes are named at each builder.
import math
import numpy as np
from beyond_hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,ring,on_hull,loft_side,loft_top
from beyond_work import finish,lights
from beyond_capitals import tube,pd,spots,mouth,bayat,shieldgen,windows,sidewin,bore
from beyond_recon import dish
import beyond_freehold as FH
from beyond_freehold import cut,inset
PI=math.pi
# ------------------------------------------------------------------ shared shapes, kept local
def RR(w,h,c,dx=0.0,dy=0.0,k=4):
    # a rounded box section, half-width w, half-height h, corner radius c (16 points at k=4, an 8-point chamfered box at k=2)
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
def r8_role(i,j):return ((LIGHT,.95),(LIGHT,1.0),(LIGHT,.95),(LIGHT,.88),(MID,.88),(MID,.82),(MID,.88),(LIGHT,.88))[j]
C=FH.C;pod_role=FH.pod_role
def hoop(M,c,R,w,role,sh=1.0,sides=16):
    # a band round a tube (a rib, a strap, a lip): a short capped sleeve
    tube(M,[(c[0],c[1],c[2]-w/2),(c[0],c[1],c[2]+w/2)],[R,R],role,sh,sides)
def drive(M,z0,z1,R,n,x=0.0,y=0.0,tail=.1,sides=16):
    # the Freehold drive collar: a dark ribbed sleeve with a company lip at its fore end, a tail cone aft of it and a bell
    # nozzle with a lip ring (the nozzle's lip is at z0-tail, facing aft, nothing behind it)
    r=R*.74;zl=z0-tail
    tube(M,[(x,y,zl+.04),(x,y,z0),(x,y,z1)],[r*.92,R,R],DARK,1.05,sides,cap0=False,cap1=True)
    for k in range(n):hoop(M,(x,y,z0+(z1-z0)*(k+.5)/n),R*1.06,(z1-z0)/n*.45,MID,.95,sides)
    hoop(M,(x,y,z1-.015),R*1.1,.034,ACC,.95,sides)
    ring(M,(x,y,zl+.016),r*1.12,r*.07,MID,seg=16,sides=4);M.vent((x,y,zl),r)
def shell(M,z0,z1,R0,R1,a0,a1,role=LIGHT,sh=1.0,seg=6,b=.05,y=0.0):
    # an armour shell over part of a drum: an arc of plating from angle a0 to a1 (degrees, 90 = the crown), its ends bevelled
    A=np.linspace(math.radians(a0),math.radians(a1),seg+1);prof=[(z0,R0),(z0+b,R1),(z1-b,R1),(z1,R0)]
    P=[[np.array([math.cos(a)*R,math.sin(a)*R+y,z]) for a in A] for z,R in prof];ref=np.array([0,y,(z0+z1)/2])
    for i in range(3):
        for j in range(seg):
            s=sh*(.93+.07*math.sin((A[j]+A[j+1])/2))*(1 if i==1 else .9)
            M.tri(P[i][j],P[i][j+1],P[i+1][j+1],role,s,ref=ref);M.tri(P[i][j],P[i+1][j+1],P[i+1][j],role,s,ref=ref)
    am=(A[0]+A[-1])/2;mid=np.array([math.cos(am)*R0,math.sin(am)*R0+y,(z0+z1)/2])
    for j in (0,seg):M.tri(P[0][j],P[1][j],P[2][j],role,sh*.82,ref=mid);M.tri(P[0][j],P[2][j],P[3][j],role,sh*.82,ref=mid)
def ringhull(M,z0,z1,R,n,y=0.0):
    # the great ribbed ring round a capital's hull: a dark drum and its ribs, company lips at both ends, a lit band, and
    # armour shells over the crown and the keel (the wings join it at the sides, where the ribs show)
    tube(M,[(0,y,z0),(0,y,z1)],[R,R],DARK,1.05,20)
    for k in range(n):hoop(M,(0,y,z0+(z1-z0)*(k+.5)/n),R*1.04,(z1-z0)/n*.45,MID,.95,20)
    for z in (z0+.05,z1-.05):hoop(M,(0,y,z),R*1.075,.05,ACC,.95,20)
    hoop(M,(0,y,(z0+z1)/2),R*1.055,.022,WIN,1.0,20)
    for z,d in ((z0,-1),(z1,1)):tube(M,[(0,y,z-d*.01),(0,y,z+d*.17)],[R*.95,R*.6],MID,.9,20,cap0=False,cap1=False)   # fairings down to the hull
    for a0,a1,role in ((48,132,LIGHT),(228,312,MID)):
        shell(M,z0+.09,z1-.09,R*1.0,R*1.13,a0,a1,role,1.0 if role==LIGHT else .92,y=y)
        shell(M,(z0+z1)/2-.1,(z0+z1)/2+.1,R*1.1,R*1.17,a0+16,a1-16,ACC,.95,seg=4,b=.03,y=y)
def under(M,sx,poly,y,th,role=DARK,sh=1.1,t=.01,k=0.0,x0=0.0):
    # a course of plating on a wing's underside (FH.inlay lays one on its top)
    if len(poly)>=3:plate(M,[(sx*p[0],y+k*(p[0]-x0)-th/2-t/2+.002,p[1]) for p in poly],t,role,sh)
def wingslab(M,sx,poly,y,th,pan=(),d=.07,bev=.045,sq=(),seam=None,arm=.016):
    # a capital's wing: a bevelled slab with knife edges, an armour course on its top face, company panels cut to the
    # planform between the spans in pan, a dark seam across it at z=seam, and a dark course underneath
    FH.wing(M,sx,poly,y,th,bev=bev,sq=sq);A=inset(poly,d)
    FH.inlay(M,sx,A,y,th,LIGHT,1.03,t=arm);under(M,sx,A,y,th,DARK,1.15,t=arm)
    for a,b in pan:FH.inlay(M,sx,cut(inset(poly,d+.035),0,a,b),y+arm,th,ACC,.95,t=.008)
    if seam is not None:FH.inlay(M,sx,cut(A,1,seam-.008,seam+.008),y+arm,th,DARK,1.2,t=.004)
def lance(M,sx,secs,tipband=.3):
    # a lance hull along a spear's outer edge: a chamfered-box loft to a point, a company band behind the point and a
    # plating seam; secs: (z,x,y,w,h)
    L=[(z,RR(w,h,min(w,h)*.45,sx*x,y,k=2)) for z,x,y,w,h in secs];loft(M,L,r8_role)
    z1=secs[-1][0];FH.band(M,L,z1-tipband,z1-tipband+.09,ACC,.95,lift=.007)
    zm=(secs[1][0]+secs[-2][0])/2;FH.band(M,L,zm-.005,zm+.005,DARK,1.25,lift=.003)
    return L
def pod(M,secs,x=0.0,y=0.0):
    H=[(z,C(r,y+dy,x)) for z,r,dy in secs];loft(M,H,pod_role);return H
def nacelle(M,x,y,z0,z1,r,ribs=3):
    # a wing-root engine: a light cowl with a dark intake and a company intake ring, then a drive collar and bell (lip at z0-.09)
    zc=z0+.36
    H=pod(M,[(zc-.03,r*.97,0),(zc+.08,r,0),(z1-.2,r,0),(z1,r*.76,0)],x,y)
    FH.band(M,H,z1-.26,z1-.2,ACC,.95);FH.seams(M,H,((zc+z1)/2,))
    tube(M,[(x,y,z1-.02),(x,y,z1+.006)],[r*.6,r*.6],DARK,.5,12,cap0=False,cap1=True)
    M.blob((x,y,z1+.004),r*.24,MID,sub=1,squash=(1,1,1.5),noise=0)
    drive(M,z0,zc,r*1.02,ribs,x,y,tail=.09,sides=14)
def fh_bridge(M,c,s=1.0,deck=True):
    # the Freehold capital bridge, a three-tier tower: a long deckhouse with lit ports, a neck, and a wide head with a
    # wrap-round lit window band under a brow, a company band, a sensor block with a dish, and a mast. c: on the hull top.
    x,y,z=c
    if deck:
        D=[(z-.66*s,RR(.1*s,.04*s,.02*s,x,y)),(z-.52*s,RR(.19*s,.085*s,.04*s,x,y+.02*s)),(z+.3*s,RR(.19*s,.085*s,.04*s,x,y+.02*s)),(z+.5*s,RR(.11*s,.04*s,.02*s,x,y-.01*s))]
        loft(M,D,rr_role);FH.band(M,D,z+.2*s,z+.25*s,ACC,.95,lift=.005)
        for sx in (1,-1):sidewin(M,x+sx*.193*s,y+.045*s,z-.4*s,z-.05*s);sidewin(M,x+sx*.193*s,y+.045*s,z+.02*s,z+.16*s)
    loft(M,[(z-.44*s,RR(.1*s,.06*s,.03*s,x,y+.1*s)),(z-.34*s,RR(.14*s,.1*s,.05*s,x,y+.16*s)),(z+.06*s,RR(.14*s,.1*s,.05*s,x,y+.16*s)),(z+.2*s,RR(.09*s,.05*s,.03*s,x,y+.11*s))],rr_role)   # the neck
    yb=y+.31*s
    Hh=[(z-.42*s,RR(.2*s,.05*s,.03*s,x,yb)),(z-.28*s,RR(.3*s,.09*s,.04*s,x,yb)),(z+.14*s,RR(.3*s,.09*s,.04*s,x,yb)),(z+.3*s,RR(.22*s,.04*s,.025*s,x,yb-.025*s))]
    loft(M,Hh,rr_role)
    FH.band(M,Hh,z+.165*s,z+.25*s,WIN,1.0,lift=.006,js=(0,8))                                    # the window band, wrapped over the head's front slope
    FH.band(M,Hh,z+.115*s,z+.15*s,LIGHT,1.04,lift=.02*s,js=(0,8))                               # the brow over it
    FH.band(M,Hh,z-.2*s,z-.12*s,ACC,.95,lift=.006)
    for sx in (1,-1):sidewin(M,x+sx*.305*s,yb+.012*s,z-.06*s,z+.12*s)
    box(M,(x-.1*s,yb+.105*s,z-.22*s),(.2*s,.05*s,.22*s),LIGHT,(.8,.8),.96)                        # sensor block
    dish(M,(x-.1*s,yb+.19*s,z-.22*s),.075*s);tube(M,[(x-.1*s,yb+.12*s,z-.22*s),(x-.1*s,yb+.175*s,z-.22*s)],[.014,.014],LIGHT,.9,5)
    tube(M,[(x+.14*s,yb+.07*s,z-.24*s),(x+.14*s,yb+.5*s,z-.27*s)],[.018,.009],LIGHT,.9,5)       # mast
    tube(M,[(x+.14*s,yb+.35*s,z-.262*s),(x+.14*s,yb+.365*s,z-.262*s)],[.04*s,.04*s],ACC,.95,8)
    box(M,(x+.14*s,yb+.25*s,z-.255*s),(.13*s,.012,.03*s),MID,sh=.95)                            # yard
def bay(M,x,y,z0,z1,hw):
    # a bay in a belly at height y, facing down: a company frame, two dark doors and the seam between them, clamps at the corners
    q=lambda a,b,h,yy:[(x-h,yy,a),(x+h,yy,a),(x+h,yy,b),(x-h,yy,b)]
    plate(M,q(z0,z1,hw,y),.014,ACC,.9);plate(M,q(z0+.03,z1-.03,hw-.03,y-.006),.014,DARK,.8)
    plate(M,q(z0+.03,z1-.03,.008,y-.01),.012,MID,.75)
    for sx in (1,-1):
        for z in (z0+.05,z1-.05):box(M,(x+sx*(hw+.012),y-.012,z),(.04,.05,.07),MID,sh=.8)
def tank(M,x,y,z0,z1,r,n=3):
    # a capacitor tank half sunk in a flank: a tube with domed ends, straps and a company end band
    tube(M,[(x,y,z0),(x,y,z0+.07),(x,y,z1-.07),(x,y,z1)],[r*.55,r,r,r*.55],MID,.95,10)
    for k in range(n):hoop(M,(x,y,z0+.12+(z1-z0-.24)*k/(n-1)),r*1.07,.03,DARK if 0<k<n-1 else ACC,1.15 if 0<k<n-1 else .95,10)
def fin(M,sx,base,poly,cant=0.0,th=.05,split=None,tip=None,bev=.03,role=LIGHT):FH.fin(M,sx,base,poly,cant=cant,th=th,split=split,tip=tip,bev=bev,role=role)
def launcher(M,x,y,z0,z1,w,h):
    # a twin torpedo launcher: a chamfered box, two dark tubes open at its fore end with the warheads showing, a company band
    L=[(z0,RR(w*.6,h*.6,h*.3,x,y-h*.3,k=2)),(z0+.12,RR(w,h,h*.4,x,y,k=2)),(z1,RR(w,h,h*.4,x,y,k=2))];loft(M,L,r8_role)
    FH.band(M,L,z1-.14,z1-.08,ACC,.95,lift=.006)
    for dx in (-w*.46,w*.46):
        tube(M,[(x+dx,y,z1-.05),(x+dx,y,z1+.035)],[h*.62,h*.62],DARK,.8,8,cap1=False)
        tube(M,[(x+dx,y,z1-.02),(x+dx,y,z1+.012)],[h*.44,h*.44],DARK,.4,8)
        M.blob((x+dx,y,z1+.012),h*.36,ACC,sub=1,noise=0)

# ============================================================== Marshal: escort
def marshal():
    # third pass. Structure: the spears are blades with a lance hull along the outer edge, running aft as the wing's tip
    # rail; the wing has a thick shouldered root that the engine hangs under; the torpedo pods are twin-tube launchers; a
    # dorsal deckhouse runs from the ring to the bridge tower; a keel under the forward hull carries the assault bay; a
    # ventral fin under the ring; canted tip fins with a ventral stub
    M=Mesh(221)
    H=pod(M,[(-2.0,.24,0),(-1.75,.31,0),(-.3,.34,0),(.7,.34,0),(1.25,.3,-.008),(1.62,.22,-.025),(1.86,.13,-.04),(1.97,.055,-.05)])
    ringhull(M,-1.15,-.35,.5,7)
    FH.band(M,H,1.5,1.58,ACC);FH.seams(M,H,(1.2,-.05,-1.42,-1.72));FH.band(M,H,.98,1.16,ACC,js=(2,6))
    FH.worn(M,H,(1.24,1.44,1,4,.9),(-.02,.4,5,8,.92),(.5,.9,0,2,.9),(-1.7,-1.45,3,6,.9))
    FH.strips(M,H,.25,.9,3);FH.strips(M,H,-1.68,-1.3,2)
    tube(M,[(0,-.05,1.95),(0,-.05,2.0)],[.05,.03],DARK,1.1,8);FH.lamp(M,(0,-.05,2.0),.028)                     # nose sensor
    on_hull(M,H,-.36,1.0,.15,.05,LIGHT,.97);on_hull(M,H,-.3,-.02,.09,.075,MID,.95);on_hull(M,H,.78,.94,.11,.056,ACC,.9)   # dorsal deckhouse
    fh_bridge(M,(0,.33,.42),.95,deck=False)
    on_hull(M,H,-1.86,-1.4,.14,.03,MID,.95);shieldgen(M,(0,.345,-1.63),.13)
    WI=[(.42,-1.15),(1.55,-.95),(1.66,.2),(.42,-.3)];RT=[(.42,-1.1),(.88,-1.02),(.88,-.14),(.42,-.34)]
    BL=[(1.08,.02),(1.6,.18),(1.3,1.95),(1.1,.9)]
    for sx in (1,-1):
        wingslab(M,sx,WI,0,.09,((.94,1.14),(1.3,1.5)),seam=-.6,sq=(1,))
        FH.wing(M,sx,RT,0,.18,MID,.97,bev=.05);FH.inlay(M,sx,inset(RT,.09),0,.18,LIGHT,.98,t=.008)                     # the shouldered root
        for z in (-.9,-.72,-.54):FH.inlay(M,sx,[(.5,z),(.8,z+.02),(.8,z+.07),(.5,z+.05)],.006,.18,DARK,1.2,t=.004)
        nacelle(M,sx*.86,-.2,-1.72,-.12,.2)
        FH.wing(M,sx,BL,0,.075,bev=.05,tip=1.45)                                                                          # the spear blade
        FH.inlay(M,sx,cut(inset(BL,.07),1,.45,1.3),0,.075,ACC,.95,t=.008);under(M,sx,inset(BL,.07),0,.075)
        lance(M,sx,[(-1.22,1.6,0,.03,.03),(-1.02,1.61,0,.085,.085),(.2,1.62,0,.1,.095),(1.5,1.36,0,.075,.07),(2.02,1.27,0,.03,.03),(2.14,1.25,0,.004,.004)],.34)
        launcher(M,sx*1.3,.075,.62,1.42,.1,.05)                                                                         # torpedo launcher on the spear
        for x,z in ((1.0,-.62),(1.4,-.28)):pd(M,(sx*x,.059,z),.075)
        pd(M,(sx*1.3,.036,.38),.075)
        fin(M,sx,(1.6,.07),[(-.3,0),(-.72,.4),(-.95,.4),(-1.0,0)],cant=12,th=.05,split=.26)
        fin(M,sx,(1.6,-.07),[(-.5,0),(-.8,-.16),(-.96,-.16),(-1.0,0)],cant=-12,th=.04,split=-.1)
        FH.lamp(M,(sx*1.25,0,2.14),.022)
    K=[(-.36,RR(.1,.06,.03,0,-.28)),(-.2,RR(.21,.1,.045,0,-.31)),(1.0,RR(.21,.1,.045,0,-.31)),(1.3,RR(.1,.05,.025,0,-.26))];loft(M,K,rr_role)   # keel
    bay(M,0,-.412,.02,.86,.16)                                                                                       # ventral assault bay
    FH.band(M,K,1.02,1.07,ACC,.9,lift=.005)
    fin(M,1,(0,-.5),[(-1.1,0),(-.95,-.3),(-.62,-.3),(-.4,0)],th=.07,split=-.2)                                       # ventral fin under the ring
    drive(M,-2.3,-1.92,.3,4,tail=.12)
    return finish(M,3.6,1.0)

# ============================================================== Arbiter: destroyer
def arbiter():
    # third pass. Structure: the dorsal arm is a bevelled blade on a thick root, its turret pod a hull of its own; the keel
    # arm carries a ventral turret pod; the spears are blades with lance hulls; the main gun runs out of the nose between
    # two rails, through ribbed collars and lit charge rings to a muzzle brake; capacitor tanks along the forward flanks
    M=Mesh(222)
    H=pod(M,[(-2.3,.24,0),(-2.05,.32,0),(-.3,.34,0),(1.0,.34,0),(1.6,.3,0),(1.95,.24,0),(2.12,.19,0)])
    ringhull(M,-1.3,-.45,.5,7)
    FH.band(M,H,1.72,1.8,ACC);FH.seams(M,H,(1.45,.45,-1.55,-2.0));FH.band(M,H,1.05,1.3,ACC,js=(2,6))
    FH.worn(M,H,(.5,.9,1,4,.9),(-.35,.3,5,8,.92),(1.48,1.68,3,6,.9),(-1.95,-1.6,0,2,.9))
    FH.strips(M,H,-.25,.35,3);FH.strips(M,H,-2.0,-1.6,2)
    # the main gun
    tube(M,[(0,0,2.05),(0,0,3.12)],[.085,.07],DARK,.95,10,cap0=False,cap1=False)
    tube(M,[(0,0,2.08),(0,0,2.2),(0,0,2.26)],[.2,.2,.15],MID,.95,14);hoop(M,(0,0,2.14),.212,.04,ACC,.95,14)
    for z0,z1,R in ((2.27,2.5,.15),(2.6,2.78,.125)):
        tube(M,[(0,0,z0),(0,0,z1)],[R,R],DARK,1.05,14)
        for k in range(3):hoop(M,(0,0,z0+(z1-z0)*(k+.5)/3),R*1.07,(z1-z0)/3*.45,MID,.95,14)
        hoop(M,(0,0,z1+.045),R*.78,.022,WIN,1.0,12)
    for sx in (1,-1):
        box(M,(sx*.135,0,2.6),(.035,.07,.9),LIGHT,(1,.6),.95);box(M,(sx*.155,0,2.5),(.012,.03,.5),ACC,sh=.95)      # rails
    tube(M,[(0,0,2.96),(0,0,3.0),(0,0,3.1),(0,0,3.14)],[.075,.105,.105,.08],MID,.95,10,cap0=True,cap1=False)       # muzzle brake
    hoop(M,(0,0,3.05),.11,.03,ACC,.95,10);bore(M,(0,0,3.14),.066)
    # the dorsal arm and the keel arm
    fin(M,1,(0,.42),[(-1.3,0),(-.45,0),(.6,1.05),(.1,1.05)],th=.1,bev=.05)
    fin(M,1,(0,.42),[(-1.26,0),(-.5,0),(-.16,.34),(-.92,.34)],th=.2,bev=.05,role=MID)
    for sx in (1,-1):
        P=[(sx*.054,.42+h,z) for z,h in ((-.78,.42),(-.48,.42),(.2,.95),(.02,.95))];plate(M,P,.008,ACC,.95)
        P=[(sx*.052,.42+h,z) for z,h in ((-.2,.42),(-.17,.42),(.38,.97),(.35,.97))];plate(M,P,.006,DARK,1.2)
    T=pod(M,[(-.12,.04,0),(.02,.1,0),(.62,.105,0),(.86,.07,-.01),(.98,.02,-.02)],0,1.5);FH.band(M,T,.66,.72,ACC,.95)
    pd(M,(0,1.6,.3),.08);FH.lamp(M,(0,1.48,.98),.022)
    for sx in (1,-1):tube(M,[(sx*.085,1.47,.5),(sx*.085,1.47,1.08)],[.016,.013],DARK,1.0,5)                           # the pod's light guns
    fin(M,1,(0,-.42),[(-1.3,0),(-.5,0),(-.15,-.46),(-.7,-.46)],th=.09,bev=.045,role=MID)
    T=pod(M,[(-.95,.04,0),(-.82,.09,0),(-.25,.095,0),(-.02,.06,.01),(.08,.02,.015)],0,-.9);FH.band(M,T,-.2,-.14,ACC,.95)
    pd(M,(0,-.995,-.5),.075,up=False)
    WI=[(.42,-1.3),(1.2,-1.05),(1.38,-.2),(.42,-.5)];RT=[(.42,-1.25),(.82,-1.14),(.82,-.33),(.42,-.52)]
    BL=[(.98,-.4),(1.36,-.26),(1.17,1.6),(.98,.6)]
    for sx in (1,-1):
        wingslab(M,sx,WI,0,.085,((.88,1.2),),seam=-.72,sq=(1,))
        FH.wing(M,sx,RT,0,.17,MID,.97,bev=.05);FH.inlay(M,sx,inset(RT,.09),0,.17,LIGHT,.98,t=.008)
        for z in (-1.02,-.86,-.7):FH.inlay(M,sx,[(.5,z),(.74,z+.02),(.74,z+.07),(.5,z+.05)],.006,.17,DARK,1.2,t=.004)
        nacelle(M,sx*.8,-.19,-1.9,-.36,.185)
        FH.wing(M,sx,BL,0,.07,bev=.045,tip=1.15)
        FH.inlay(M,sx,cut(inset(BL,.06),1,.2,1.0),0,.07,ACC,.95,t=.008);under(M,sx,inset(BL,.06),0,.07)
        lance(M,sx,[(-1.3,1.25,0,.03,.03),(-1.1,1.26,0,.075,.08),(-.25,1.36,0,.09,.09),(1.2,1.2,0,.065,.065),(1.68,1.15,0,.028,.028),(1.8,1.135,0,.004,.004)],.32)
        pd(M,(sx*.95,.057,-.86),.072);pd(M,(sx*1.14,.034,.5),.072)
        fin(M,sx,(1.3,-.07),[(-.5,0),(-.78,-.2),(-1.0,-.2),(-1.08,0)],cant=-10,th=.04,split=-.12)
        tank(M,sx*.33,-.1,.5,1.45,.1)
        FH.lamp(M,(sx*1.135,0,1.8),.02)
    fh_bridge(M,(0,loft_top(H,-1.8)-.035,-1.72),.92)
    shieldgen(M,(0,-.3,.75),.13,up=False)
    K=[(.2,RR(.08,.05,.025,0,-.27)),(.38,RR(.17,.08,.035,0,-.3)),(1.5,RR(.15,.08,.035,0,-.3)),(1.75,RR(.07,.04,.02,0,-.24))];loft(M,K,rr_role)   # forward keel
    FH.band(M,K,1.38,1.43,ACC,.9,lift=.005)
    drive(M,-2.65,-2.22,.31,4,tail=.12)
    return finish(M,4.1,1.0)

# ============================================================== Homestead: carrier
def homestead():
    # third pass. Structure: each side hull is three parts, not one box: a hangar block forward (a framed launch mouth, a
    # door in its flank, the spear blade and its lance outboard), a ribbed waist drum, and an engine block aft under the
    # canted fin; the bridge is an island tower beside the deck on the starboard wing plate (it stood on the deck), a
    # shield-generator block opposite it to port; the wing plates are layered and carry two spars; a keel hull and a
    # ventral bay under the wedge; the deck has coamings, guide lights and four spots, and is clear from above
    M=Mesh(223)
    H=[(-2.0,RR(.85,.3,.14)),(-1.7,RR(.9,.34,.15)),(.6,RR(.62,.3,.13)),(1.9,RR(.3,.18,.08,0,-.04)),(2.2,RR(.18,.1,.05,0,-.05))]
    loft(M,H,rr_role)                                                                                             # the wedge
    FH.band(M,H,1.72,1.8,ACC,.95);FH.seams(M,H,(1.3,.72,-1.72));windows(M,0,.24,-.03,2.205)
    # (2 Dec 2026) no flight deck: craft launch and land through the bays only. Where the deck lay stands a hangar hall, a
    # ribbed armoured roof down the wedge's back with roof lights and a lit gallery, its mouth facing forward over the bow
    # (a third bay beside the two in the side hulls' hangar blocks; bayat records it, the game sets its field door there)
    HL=[(-1.62,RR(.48,.1,.05,0,.36)),(-1.42,RR(.62,.2,.08,0,.41)),(.42,RR(.47,.2,.08,0,.41)),(.62,RR(.44,.2,.07,0,.41))]
    loft(M,HL,rr_role);bayat(M,(0,.41,.62))
    FH.band(M,HL,.44,.52,ACC,.95);FH.band(M,HL,-1.4,-1.33,ACC,.95);FH.seams(M,HL,(-.95,-.5,-.05))
    for k in range(4):
        z0=-1.22+k*.45;on_hull(M,HL,z0,z0+.3,.12,.008,WIN,.95);on_hull(M,HL,z0-.05,z0+.35,.2,.004,LIGHT,1.03)       # roof lights in their frames
    for sx in (1,-1):
        for z0,z1 in ((-1.25,-.65),(-.45,.25)):xs=sx*(loft_side(HL,(z0+z1)/2,.43)+.004);plate(M,[(xs,.415,z0),(xs,.415,z1),(xs,.45,z1),(xs,.45,z0)],.02,WIN,1.0)   # the hall's gallery
        for z in (-1.1,-.3,.3):box(M,(sx*(loft_side(HL,z,.3)+.02),.3,z),(.08,.14,.12),MID,sh=.93)                  # buttresses to the wedge
    plate(M,[(-.42,.625,.6),(.42,.625,.6),(.38,.64,.76),(-.38,.64,.76)],.03,LIGHT,.98)                             # a brow over the hall's mouth
    for x in (-.3,.3):plate(M,[(x-.01,.318,.66),(x+.01,.318,.66),(x*.8+.01,.27,1.2),(x*.8-.01,.27,1.2)],.006,WIN,.9)   # guide lights down the bow
    on_hull(M,H,.68,1.25,.2,.03,LIGHT,1.0);on_hull(M,H,.8,1.12,.12,.036,DARK,.8)                                   # the bow: an armoured apron before the hall's mouth
    on_hull(M,H,-1.96,-1.6,.5,.035,LIGHT,.98)
    for x in (-.25,0,.25):box(M,(x,.385,-1.78),(.17,.03,.22),DARK,(.9,.9),1.15)                                    # exhaust grilles aft of the deck
    for sx in (1,-1):
        P=[(sx*(loft_side(H,z,y)+.004),y,z) for z,y in ((-1.5,-.02),(-.2,-.02),(-.2,.1),(-1.5,.1))];plate(M,P,.008,ACC,.95)
        sidewin(M,sx*(loft_side(H,1.0,.02)+.004),.02,.7,1.3)
    K=[(-1.9,RR(.4,.1,.05,0,-.3)),(-1.6,RR(.52,.14,.06,0,-.32)),(.4,RR(.36,.13,.06,0,-.31)),(1.5,RR(.14,.07,.03,0,-.2))];loft(M,K,rr_role)   # keel hull
    bay(M,0,-.462,-1.3,-.3,.3);FH.band(M,K,.2,.26,ACC,.9,lift=.005)
    for x in (-.4,.4):drive(M,-2.32,-1.95,.21,3,x,0,tail=.1)
    box(M,(0,0,-2.02),(.3,.3,.06),DARK,sh=1.1);box(M,(0,.0,-2.05),(.2,.06,.04),ACC,sh=.9)                           # stern hatch between the drives
    WP=[(.55,-1.8),(1.2,-1.8),(1.2,1.0),(.55,.45)]
    BL=[(1.66,.3),(1.95,.75),(1.85,2.4),(1.66,1.8)]
    for sx in (1,-1):
        x=sx*1.38
        Hs=[(-2.32,RR(.2,.2,.1,x)),(-2.08,RR(.3,.29,.14,x)),(-.82,RR(.3,.29,.14,x)),(-.68,RR(.2,.2,.09,x)),(.08,RR(.2,.2,.09,x)),(.24,RR(.33,.3,.1,x)),(1.74,RR(.33,.3,.1,x)),(1.92,RR(.3,.27,.1,x,-.01))]
        loft(M,Hs,rr_role)                                                                                        # side hull: hangar block, waist, engine block
        mouth(M,(x,-.01,1.95),.46,.34,d=.3)
        loft(M,[(1.86,RR(.31,.28,.1,x,-.01)),(1.97,RR(.285,.255,.09,x,-.01))],(LIGHT,.92),cap0=False,cap1=False)    # the mouth's frame
        FH.band(M,Hs,1.62,1.7,ACC,.95);FH.band(M,Hs,.3,.35,ACC,.95);FH.seams(M,Hs,(1.0,-1.45))
        on_hull(M,Hs,.5,1.5,.2,.022,LIGHT,1.03,dx=x);on_hull(M,Hs,-1.95,-.95,.17,.022,LIGHT,1.03,dx=x)
        tube(M,[(x,0,-.7),(x,0,.1)],[.25,.25],DARK,1.05,16,cap0=False,cap1=False)                                 # the ribbed waist
        for k in range(5):hoop(M,(x,0,-.62+.16*k),.262,.07,MID,.95,16)
        for z in (-.69,.09):hoop(M,(x,0,z),.275,.04,ACC,.95,16)
        drive(M,-2.68,-2.28,.27,4,x,0,tail=.12)
        fin(M,sx,(1.38,.27),[(-1.12,0),(-1.6,.66),(-1.98,.66),(-2.06,0)],cant=15,th=.06,split=.46)
        loft(M,[(-2.02,RR(.06,.04,.02,x,.3)),(-1.9,RR(.09,.07,.03,x,.31)),(-1.3,RR(.09,.07,.03,x,.31)),(-1.08,RR(.05,.03,.015,x,.29))],rr_role)   # fin root
        fin(M,sx,(1.38,-.27),[(-1.3,0),(-1.6,-.2),(-1.9,-.2),(-2.02,0)],cant=-15,th=.05,split=-.12)
        wingslab(M,sx,WP,-.02,.09,((.7,.8),(.98,1.08)),d=.06,sq=(1,),seam=-.55)
        for z in (-1.45,.2):box(M,(sx*.88,-.02,z),(.66,.15,.14),LIGHT,sh=.95);box(M,(sx*.88,-.02,z),(.2,.165,.155),ACC,sh=.95)      # spars
        FH.wing(M,sx,BL,0,.08,bev=.05,tip=1.85)                                                                   # a spear blade off the hangar's outer flank
        FH.inlay(M,sx,cut(inset(BL,.06),1,.9,1.6),0,.08,ACC,.95,t=.008);under(M,sx,inset(BL,.06),0,.08)
        lance(M,sx,[(.35,1.7,0,.03,.04),(.75,1.93,0,.07,.075),(1.9,1.87,0,.055,.06),(2.42,1.84,0,.025,.025),(2.54,1.835,0,.004,.004)],.32)
        for z in (-.98,.52,1.42):pd(M,(x,loft_top(Hs,z,x)+(.02 if z>0 else .0),z),.075)
        fx=lambda z,y:sx*(loft_side([(a,[(p-x,q) for p,q in P]) for a,P in Hs],z,y)+.004)+x
        P=[(fx(z,y),y,z) for z,y in ((.55,-.12),(1.45,-.12),(1.45,.12),(.55,.12))];plate(M,P,.008,ACC,.95)        # the hangar's flank door
        P=[(fx(z,y)+sx*.004,y,z) for z,y in ((.6,-.09),(1.4,-.09),(1.4,.09),(.6,.09))];plate(M,P,.008,DARK,1.1)
        sidewin(M,fx(-1.4,.1),.1,-1.9,-1.0)
        plate(M,[(x-.14,-.305,.4),(x+.14,-.305,.4),(x+.14,-.305,1.6),(x-.14,-.305,1.6)],.014,DARK,1.1)             # belly plates
        plate(M,[(x-.12,-.295,-1.95),(x+.12,-.295,-1.95),(x+.12,-.295,-.95),(x-.12,-.295,-.95)],.014,DARK,1.1)
        FH.lamp(M,(sx*1.835,0,2.54),.022)
    # the island: a tower beside the deck on the starboard wing plate; a shield-generator block opposite it to port
    I=[(-1.5,RR(.12,.1,.04,.95,.14)),(-1.36,RR(.21,.17,.06,.95,.19)),(-.42,RR(.21,.17,.06,.95,.19)),(-.2,RR(.12,.08,.04,.95,.12))];loft(M,I,rr_role)
    FH.band(M,I,-.52,-.46,ACC,.95);sidewin(M,.95-.213,.24,-1.2,-.6)
    fh_bridge(M,(.96,.3,-.82),.85,deck=False)
    I=[(-1.3,RR(.12,.1,.04,-.95,.14)),(-1.18,RR(.2,.17,.06,-.95,.19)),(-.62,RR(.2,.17,.06,-.95,.19)),(-.46,RR(.12,.08,.04,-.95,.12))];loft(M,I,rr_role)
    FH.band(M,I,-.72,-.67,ACC,.95);shieldgen(M,(-.95,.365,-.92),.16)
    return finish(M,4.6,1.0)

FREEHOLD_CAP=[('Marshal','Escort',marshal,'Shrike'),('Arbiter','Destroyer',arbiter,'Peregrine'),('Homestead','Carrier',homestead,'Sovereign')]
