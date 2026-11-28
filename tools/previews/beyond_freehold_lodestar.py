# Driftgate Beyond: the Freehold line's signature hull, the Lodestar (preview, not in the model pack yet). First pass, 28 Nov
# 2026. Each power has a signature craft built round one weapon (the Varkesh Bombard's shell cannons, the Ostrova Vesper's
# rail); the user's for declared player factions: a bomber whose "torpedo" is a several-point laser - beams from emitters
# spread across the ship meet at a focus ahead of it and become one heavy beam, near torpedo damage, and the ship can barely
# turn while it fires (so it is a siege weapon, not an anti-fighter laser). No torpedoes.
# The user's reference was a well-known film fighter firing such a composite beam; the design takes only the idea (emitters
# spread across the frame, converging), not that ship's shape: a round Freehold pod with a ribbed collar and bubble canopy,
# and five blade arms in a star round it, raked forward like a half-closed hand, an emitter at each tip aimed at the focus.
# Recorded: each emitter tip (M.emit: the game draws the beams from them), the focus point (M.focus, where they merge), the
# cheek guns (M.gun), the drives, and a turret seat (the bomber class's rear turret).
import math
import numpy as np
from beyond_hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,plate,ring
from beyond_work import tube
from beyond_recon import seat,dish
from beyond_hulls import box
import beyond_freehold as FH
PI=math.pi
ARMS=5;FOCUS_Z=2.3

def RR(w,h,c,dx=0.0,dy=0.0,k=4):
    P=[];ctr=[(w-c,h-c),(-(w-c),h-c),(-(w-c),-(h-c)),(w-c,-(h-c))]
    for q,(cx,cy) in enumerate(ctr):
        for j in range(k):a=(q+j/(k-1))*PI/2;P.append((cx+math.cos(a)*c+dx,cy+math.sin(a)*c+dy))
    return P
def rr_role(i,j):return (LIGHT,1.0) if j in (2,3,4) else ((LIGHT,.95) if j in (0,1,5,6,7,15) else (MID,.88))
def C(r,dy=0.0,dx=0.0,n=16):return [(math.cos(a)*r+dx,math.sin(a)*r*(1 if math.sin(a)>0 else .9)+dy) for a in np.linspace(0,2*PI,n,endpoint=False)]
def c_role(i,j):return (LIGHT,1.0) if 0<j<8 else (MID,.9)
def collar(M,z0,z1,R,n,x=0.0,y=0.0):
    tube(M,[(x,y,z0),(x,y,z1)],[R,R],DARK,1.05,16)
    for k in range(n):ring(M,(x,y,z0+(z1-z0)*(k+.5)/n),R*1.03,R*.07,MID,seg=20,sides=4)
    ring(M,(x,y,z1),R*1.05,R*.06,ACC,seg=20,sides=4)
def canopy(M,c,r,sq):
    c=np.array(c,float);a,b,l=r*sq[0],r*sq[1],r*sq[2];M.blob(tuple(c),r,GLASS,sub=2,squash=sq,noise=0)
    for dz in (-l*.3,l*.25):
        f=math.sqrt(max(0,1-(dz/l)**2));pts=[c+[math.cos(t)*a*f*1.04,math.sin(t)*b*f*1.04,dz] for t in np.linspace(0,PI,11)]
        M.tube(pts,[.008]*len(pts),5,lambda i,j,n,p:(MID,.9),cap0=False,cap1=False)
def emitter(M,tip,focus,r=.045):
    # an emitter head at an arm's tip, aimed at the focus: a collared housing, a company ring, a lit crystal lens
    tip=np.array(tip,float);d=np.array(focus,float)-tip;d/=np.linalg.norm(d);n0=len(M.T)
    b=tip-d*.22
    tube(M,[b,b+d*.05,b+d*.16,tip],[r*1.25,r*1.35,r*1.1,r*.8],MID,.95,10)
    for t in (.04,.1):ring_pt=b+d*t;M.tube([ring_pt-d*.012,ring_pt+d*.012],[r*1.42,r*1.42],10,lambda i,j,n,p:(DARK,1.0),cap0=False,cap1=False)
    M.tube([b+d*.14,b+d*.17],[r*1.18,r*1.18],10,lambda i,j,n,p:(ACC,.95),cap0=False,cap1=False)
    M.tube([tip-d*.01,tip+d*.05],[r*.75,r*.25],8,lambda i,j,n,p:(WIN,1.0),cap0=True,cap1=False)
    if not hasattr(M,'emit'):M.emit=[]
    M.emit.append(tip+d*.05)                                                                                       # the beam emitters, kept apart from the guns

# ---- the Lodestar's own parts (second pass). The helpers above are kept as they were for the Harrow and the Vise.
def ls_hoop(M,c,R,w,role,sh=1.0,sides=16):
    # a band round a tube (a rib, a strap, a lip): a short capped sleeve, a third of a torus ring's triangles
    tube(M,[(c[0],c[1],c[2]-w/2),(c[0],c[1],c[2]+w/2)],[R,R],role,sh,sides)
def ls_lip(M,c,R,w,role,sh=1.0,sides=10):
    # a rolled lip round a nozzle: an open sleeve with chamfered ends (no caps: nothing may lie across the throat)
    x,y,z=c;tube(M,[(x,y,z-w/2),(x,y,z-w/4),(x,y,z+w/4),(x,y,z+w/2)],[R*.93,R,R,R*.93],role,sh,sides,cap0=False,cap1=False)
def ls_shell(M,z0,z1,R0,R1,a0,a1,role=LIGHT,sh=1.0,seg=4,b=.035):
    # an armour shell over part of the great ring: an arc of plating from angle a0 to a1 (degrees, 90 = the crown), bevelled
    A=np.linspace(math.radians(a0),math.radians(a1),seg+1);prof=[(z0,R0),(z0+b,R1),(z1-b,R1),(z1,R0)]
    P=[[np.array([math.cos(a)*R,math.sin(a)*R,z]) for a in A] for z,R in prof];ref=np.array([0,0,(z0+z1)/2])
    for i in range(3):
        for j in range(seg):
            s=sh*(.93+.07*math.sin((A[j]+A[j+1])/2))*(1 if i==1 else .9)
            M.tri(P[i][j],P[i][j+1],P[i+1][j+1],role,s,ref=ref);M.tri(P[i][j],P[i+1][j+1],P[i+1][j],role,s,ref=ref)
    am=(A[0]+A[-1])/2;mid=np.array([math.cos(am)*R0,math.sin(am)*R0,(z0+z1)/2])
    for j in (0,seg):M.tri(P[0][j],P[1][j],P[2][j],role,sh*.82,ref=mid);M.tri(P[0][j],P[2][j],P[3][j],role,sh*.82,ref=mid)
def ls_blade(M,poly,m3,th,role,sh=1.0,bev=.03,flat=None):
    # a bevelled slab with knife edges (FH.slab) that stands on edge: both faces are sides, so both take the full shade
    # (a wing's underside is drawn a fifth darker, which left one face of every arm dark)
    n0=len(M.R);FH.slab(M,poly,m3,th,role,sh,bev,flat)
    for i in range(n0,len(M.R)):
        r,s=M.R[i]
        if s<sh*.81:M.R[i]=(r,s/.8)
def ls_lay(M,poly,m3,nrm,off,t,role,sh=1.0):
    # a course of plating laid on both faces of a blade (off: the face's height over the blade's mid-plane)
    if len(poly)<3:return
    for sg in (1,-1):
        P=[np.array(m3(p),float)+nrm*sg*(off+t/2-.002) for p in poly]
        if np.cross(P[1]-P[0],P[2]-P[0])@(nrm*sg)<0:P=P[::-1]
        plate(M,P,t,role,sh)
def ls_canopy(M,H,z,r,sq):
    # the bubble canopy seated on the pod: a sill, the glass, two frame bows and a centre rail
    a,b,l=r*sq[0],r*sq[1],r*sq[2];c=np.array([0,min(FH.loft_top(H,z+l*.8),FH.loft_top(H,z-l*.8))-.006,z])
    M.blob(tuple(c),r,MID,sub=1,squash=(sq[0]*1.12,sq[1]*.34,sq[2]*1.06),noise=0)
    M.blob(tuple(c),r,GLASS,sub=2,squash=sq,noise=0)
    for dz in (-l*.3,l*.25):
        f=math.sqrt(max(0,1-(dz/l)**2));pts=[c+[math.cos(t)*a*f*1.04,math.sin(t)*b*f*1.04,dz] for t in np.linspace(0,PI,8)]
        M.tube(pts,[.008]*len(pts),4,lambda i,j,n,p:(MID,.9),cap0=False,cap1=False)
    pts=[c+[0,b*1.03*math.sqrt(max(0,1-t*t)),t*l*.94] for t in np.linspace(-.97,.97,8)]
    M.tube(pts,[.007]*len(pts),4,lambda i,j,n,p:(MID,.9),cap0=False,cap1=False)
def ls_drive(M,z0,z1,R,n,x=0.0,y=0.0,tail=.1,sides=16):
    # the Freehold drive collar: a dark ribbed sleeve with a company lip at its fore end, a tail cone aft of it and a bell
    # nozzle with a lip ring (the nozzle's lip is at z0-tail, facing aft, nothing behind it)
    r=R*.74;zl=z0-tail
    tube(M,[(x,y,zl+.04),(x,y,z0),(x,y,z1)],[r*.92,R,R],DARK,1.05,sides,cap0=False,cap1=True)
    for k in range(n):ls_hoop(M,(x,y,z0+(z1-z0)*(k+.5)/n),R*1.06,(z1-z0)/n*.45,MID,.95,sides)
    ls_hoop(M,(x,y,z1-.012),R*1.1,.03,ACC,.95,sides)
    ls_lip(M,(x,y,zl+.018),r*1.2,.03,MID,.95);M.vent((x,y,zl),r)
def ls_emitter(M,tip,focus,r,nrm):
    # an emitter at an arm's tip, aimed at the focus: a capacitor breech, a barrel with cooling sleeves and a company band,
    # a focusing muzzle held in three claws, and the lit crystal lens whose point is the recorded emitter tip
    tip=np.array(tip,float);d=np.array(focus,float)-tip;d/=np.linalg.norm(d);Z=lambda s:tip+d*s;q=np.cross(d,nrm)
    M.tube([Z(-.5),Z(-.47),Z(-.435),Z(-.17),Z(-.08)],[r*.5,r*.92,r,r,r*.7],8,
           lambda i,j,n,p:(DARK,1.15) if i<2 else ((LIGHT,1.0) if i<3 else (MID,.95)),cap0=True,cap1=True,up=nrm)
    for s in (-.385,-.31):tube(M,[Z(s-.014),Z(s+.014)],[r*1.12,r*1.12],DARK,1.2,8)                            # cooling sleeves
    tube(M,[Z(-.235),Z(-.19)],[r*1.1,r*1.1],ACC,.95,8)                                                             # company band
    tube(M,[Z(-.1),Z(-.07)],[r*.8,r*.8],DARK,1.15,8)                                                               # muzzle lip
    M.tube([Z(-.085),Z(-.03),Z(.03)],[r*.6,r*.5,r*.1],6,lambda i,j,n,p:(WIN,1.0),cap0=False,cap1=True,up=nrm)       # the lens
    for a in (PI/2,PI*7/6,PI*11/6):
        e=nrm*math.cos(a)+q*math.sin(a)
        plate(M,[Z(-.19)+e*r*.95,Z(-.19)+e*r*1.34,Z(-.01)+e*r*.86,Z(-.06)+e*r*.62],.018,MID,.9)         # focusing claws
    if not hasattr(M,'emit'):M.emit=[]
    M.emit.append(Z(.03))                                                                                           # the beam emitters, kept apart from the guns

def lodestar():
    # (28 Nov 2026, the user: "the Lodestar design with more ship to it") a heavier hull: a longer, broader pod with an armoured
    # nose, a dorsal spine and a ventral power core feeding the beam; the arms grow from a great ribbed ring, are thick bevelled
    # blades with a conduit sleeve along the leading edge, and end in collared emitter housings; bigger drives
    # Second pass (a polish pass, to the finish of the Freehold fighters and capitals; the design stays): the pod wears the
    # fighters' plating (worn panels, seams, company nose bands, hatches let into the skin); ribs, lips and bands are sleeves,
    # not torus rings; the great ring carries armour shells between the arm roots and fairs down to the hull at both ends.
    # Structural: each arm is a bevelled blade with a heel, an armour course and a company panel on both faces, standing in
    # a root shoe on the ring, and it ends in a wrist block that holds the emitter barrel along the blade's end edge (the
    # barrel hung off a stub beside the tip); the nacelles stand clear of the hull on bevelled pylons and end in the line's
    # collar and bell; the turret seat moves off the ring, where the dorsal arm's root stood through it, onto a barbette on
    # the spine behind the ring, above the nacelles; the belly gets a keel shell on the ring, a capacitor hatch, framed
    # glow bands and heat-sink vanes between the power core and the low nacelles.
    M=Mesh(231);FC=FH.C
    H=[(-1.15,FC(.17)),(-1.02,FC(.24)),(.15,FC(.27)),(.6,FC(.23,-.01)),(.92,FC(.165,-.018)),(1.12,FC(.095,-.026)),(1.22,FC(.045,-.03)),(1.26,FC(.012,-.032))]
    loft(M,H,FH.pod_role)
    FH.band(M,H,.9,.95,ACC);FH.band(M,H,1.0,1.03,ACC)                                                               # nose bands
    FH.seams(M,H,(.82,.27));FH.worn(M,H,(1.05,1.16,1,4,.9),(.3,.56,0,2,.9),(.62,.8,6,8,.92))
    for js in ((2,3),(5,6)):FH.band(M,H,.69,.8,DARK,1.2,lift=.004,js=js)                                            # nose hatches, let into the skin
    ls_canopy(M,H,.43,.13,(.85,.72,1.9))
    A=[(-.04,RR(.07,.03,.02,0,.27)),(.04,RR(.11,.07,.035,0,.3)),(.2,RR(.1,.06,.03,0,.3)),(.27,RR(.05,.03,.015,0,.28))]
    loft(M,A,rr_role);FH.band(M,A,.1,.13,ACC,.95,lift=.004,js=(0,8))                                                         # avionics block behind the canopy
    M.blob((0,.375,.1),.05,MID,sub=1,squash=(1,.3,1),noise=0);tube(M,[(0,.369,.1),(0,.381,.1)],[.053,.053],ACC,.95,10)   # its dish
    tube(M,[(.06,.36,.04),(.06,.52,.0)],[.01,.006],LIGHT,.9,5);tube(M,[(.06,.45,.018),(.06,.465,.014)],[.022,.022],ACC,.95,6)
    # the great ribbed ring the arms grow from: a dark drum, ribs, company lips, a lit band, armour shells between the arms
    z0,z1,R=-.62,-.02,.38
    tube(M,[(0,0,z0),(0,0,z1)],[R,R],DARK,1.05,20)
    for z in (-.52,-.42,-.22,-.12):ls_hoop(M,(0,0,z),R*1.04,.045,MID,.95,20)
    for z in (z0+.019,z1-.019):ls_hoop(M,(0,0,z),R*1.07,.05,ACC,.95,20)
    ls_hoop(M,(0,0,-.32),R*1.035,.022,WIN,1.0,20)
    tube(M,[(0,0,z0+.01),(0,0,z0-.13)],[R*.95,.258],MID,.9,20,cap0=False,cap1=False)                                # fairings down to the hull
    tube(M,[(0,0,z1-.01),(0,0,z1+.14)],[R*.95,.268],MID,.9,20,cap0=False,cap1=False)
    for k in range(ARMS):
        g=126+k*72;role,sh=(LIGHT,1.0) if g%360<180 else (MID,.94)
        for a,b in ((-.565,-.355),(-.285,-.075)):ls_shell(M,a,b,R,R*1.12,g-21,g+21,role,sh)
        if g==270:
            ls_shell(M,-.5,-.14,R*1.1,R*1.17,g-11,g+11,ACC,.95,seg=2,b=.03)                                         # the keel shell over the power core
            for dx in (-.03,.03):plate(M,[(dx-.008,-R*1.17,-.44),(dx+.008,-R*1.17,-.44),(dx+.008,-R*1.17,-.2),(dx-.008,-R*1.17,-.2)],.012,WIN,1.0)
    # the dorsal spine: a barbette behind the ring carries the rear turret's seat, above the nacelles and clear of the arm
    Tw=[(-1.04,RR(.05,.03,.02,0,.24)),(-.93,RR(.125,.09,.04,0,.345)),(-.69,RR(.125,.09,.04,0,.345)),(-.6,RR(.1,.07,.03,0,.33))]
    loft(M,Tw,rr_role);FH.band(M,Tw,-.9,-.87,ACC,.95,lift=.005,js=(0,8))
    seat(M,(0,.452,-.8),.1)
    # the ventral power core: glow bands in dark frames, a capacitor hatch, heat-sink vanes out to the low nacelles
    KC=lambda r,dy:FH.C(r,dy,n=12)
    K=[(-.9,KC(.05,-.25)),(-.76,KC(.125,-.275)),(.34,KC(.125,-.275)),(.52,KC(.05,-.25))]
    loft(M,K,lambda i,j:(MID,(.93,.88,.84)[min(j-6,11-j)]) if j>=6 else (MID,.92))
    for z in (-.7,.02,.4):
        FH.band(M,K,z-.032,z+.032,DARK,1.2,lift=.004,js=(6,12));FH.band(M,K,z-.012,z+.012,WIN,1.0,lift=.009,js=(6,12))
    FH.band(M,K,.1,.32,ACC,.92,lift=.004,js=(8,10));FH.band(M,K,.12,.3,DARK,1.1,lift=.009,js=(8,10))               # capacitor hatch
    for sx in (1,-1):
        for z in (-.86,-.8,-.74,-.68):plate(M,[(sx*.09,-.27,z),(sx*.24,-.3,z),(sx*.24,-.37,z),(sx*.09,-.375,z)],.014,DARK,1.15)   # heat-sink vanes
    # (28 Nov 2026, the user: "add more ship parts to the hull so it's not just a cylinder with wings")
    from beyond_hulls import barrel
    for sx in (1,-1):
        Ck=[(-.05,RR(.05,.06,.03,sx*.22,-.04)),(.15,RR(.1,.11,.045,sx*.25,-.05)),(.78,RR(.09,.1,.04,sx*.23,-.06)),(.94,RR(.075,.085,.035,sx*.21,-.068))]
        loft(M,Ck,rr_role)                                                                                         # cheek sponson along each flank of the nose
        loft(M,[(.93,RR(.052,.06,.024,sx*.212,-.068)),(.945,RR(.052,.06,.024,sx*.212,-.068))],(DARK,.5))            # its intake
        Co=Ck if sx<0 else [(z,P[8:]+P[:8]) for z,P in Ck]                                                       # (its outboard half: points 4 to 12)
        FH.band(M,Co,.5,.56,ACC,.95,lift=.005,js=(4,12));FH.band(M,Co,.82,.86,ACC,.95,lift=.005,js=(4,12));FH.band(M,Co,.3,.308,DARK,1.25,lift=.003,js=(4,12))
        barrel(M,(sx*.3,-.1,.6),.42,.02)                                                                           # cheek gun under the sponson
    Ch=[(.2,RR(.06,.03,.02,0,-.25)),(.4,RR(.13,.07,.04,0,-.26)),(.85,RR(.1,.06,.035,0,-.2)),(1.0,RR(.04,.03,.015,0,-.15))]
    loft(M,Ch,rr_role);FH.band(M,Ch,.76,.8,ACC,.95,lift=.004,js=(8,16))                                                       # chin fairing with a targeting eye
    tube(M,[(0,-.3,.6),(0,-.338,.6)],[.062,.058],DARK,1.15,8);M.blob((0,-.335,.6),.042,WIN,sub=1,squash=(1,.55,1),noise=0)
    # the main drive
    ls_drive(M,-1.4,-1.05,.25,3,tail=.12)
    # the star: five blade arms raked forward, an emitter at each tip aimed at the focus
    focus=np.array([0,0,2.6]);Z3=np.array([0,0,1.0])
    T2=np.array([1.16,.97]);d2=np.array([0,2.6])-T2;d2/=np.linalg.norm(d2);q2=np.array([-d2[1],d2[0]])               # in the arm's plane (r,z): the tip, the aim, and the way into the blade
    if q2[0]>0:q2=-q2
    A2=T2-d2*.46;B2=T2-d2*.13
    BL=[(.32,-.58),(.32,-.02),tuple(B2),tuple(A2),(.6,-.42)]                                                        # the blade: root, leading edge, the end edge along the barrel, a heel
    SH=[(.3,-.6),(.3,.0),(.47,.17),(.54,.12),(.54,-.4)]                                                             # its root shoe on the ring
    WR=[tuple(A2+d2*.02),tuple(B2-d2*.02),tuple(B2-d2*.07+q2*.13),tuple(A2+d2*.07+q2*.13)]                         # the wrist block that holds the barrel
    on=lambda a,b,P,Q:FH._on(a,(P,Q)) and FH._on(b,(P,Q))
    for k in range(ARMS):
        a=PI/2+k*2*PI/ARMS;u=np.array([math.cos(a),math.sin(a),0.0]);nrm=np.cross(u,Z3)
        m3=lambda p,u=u:u*p[0]+Z3*p[1]
        th=.09;ls_blade(M,BL,m3,th,LIGHT,1.1,.06,lambda a,b:(a[0]<.33 and b[0]<.33) or on(a,b,BL[2],BL[3]))
        I=FH.inset(BL,[.0,.085,.0,.075,.075])
        ls_lay(M,FH.cut(I,0,.5,1.5),m3,nrm,th/2,.014,LIGHT,1.17)                                                    # armour course
        ls_lay(M,FH.cut(FH.inset(BL,[.0,.12,.0,.11,.11]),0,.62,1.0),m3,nrm,th/2+.012,.008,ACC,.95)                 # company panel, cut to the planform
        ls_lay(M,FH.cut(I,0,1.07,1.085),m3,nrm,th/2+.012,.005,DARK,1.2)                                             # seam
        ls_blade(M,SH,m3,.17,MID,.97,.035,lambda a,b:a[0]<.31 and b[0]<.31)
        ls_lay(M,FH.cut(FH.inset(SH,.05),1,-.3,-.16),m3,nrm,.085,.008,ACC,.95)
        ls_blade(M,WR,m3,.15,MID,.97,.03,lambda a,b:on(a,b,WR[0],WR[1]))
        c0=np.array([.36,.03]);c1=B2-d2*.05+q2*.035;tube(M,[m3(c0),m3(c1)],[.052,.044],MID,1.05,6)                  # conduit sleeve along the leading edge
        for t in (.28,.6):
            p=c0+(c1-c0)*t;e=(c1-c0)/np.linalg.norm(c1-c0);tube(M,[m3(p-e*.02),m3(p+e*.02)],[.062,.06],DARK,1.15,6)
        ls_emitter(M,m3(T2),focus,.078,nrm)
    # (28 Nov 2026, the user) the drives moved onto the main hull: four nacelles clustered round the main thruster, two low
    # and two high, each on a pylon to the hull behind the ring
    PY=[(.2,-1.12),(.2,-.74),(.45,-.8),(.45,-1.06)]
    for ang in (45,135,225,315):
        a=math.radians(ang);u=np.array([math.cos(a),math.sin(a),0.0]);c=u*.45;r=.11;nrm=np.cross(u,Z3);x,y=c[0],c[1]
        m3=lambda p,u=u:u*p[0]+Z3*p[1]
        M.tube([(x,y,-.665),(x,y,-.7),(x,y,-.8),(x,y,-1.1)],[r*.36,r*.72,r,r],10,
               lambda i,j,n,p,y=y:(LIGHT,.97) if p[1]>y else (MID,.92),cap0=True,cap1=False)                        # the cowl
        ls_hoop(M,(x,y,-.85),r*1.04,.035,ACC,.95,10)
        ls_drive(M,-1.36,-1.08,r*1.02,2,x,y,tail=.09,sides=10)
        ls_blade(M,PY,m3,.07,MID,.96,.03,lambda a,b:abs(a[0]-b[0])<1e-6)                                            # pylon
        ls_lay(M,FH.cut(FH.inset(PY,.035),0,.262,.335),m3,nrm,.035,.008,ACC,.95)
    return finish_focus(M,focus,3.0)

def E(rx,ry,dy=0.0,n=16):return [(math.cos(a)*rx,math.sin(a)*ry*(1 if math.sin(a)>0 else .75)+dy) for a in np.linspace(0,2*PI,n,endpoint=False)]
def finish_focus(M,focus,L):
    Pts=np.array(M.T,float).reshape(-1,3);lo,hi=Pts.min(0),Pts.max(0);cc=(lo+hi)/2;kk=L/(hi[2]-lo[2])
    M.xf(lambda Q:(Q-cc)*kk)
    for e in M.eng:e[1]*=kk
    M.focus=(np.array(focus,float)-cc)*kk;M.emit=[(np.array(e)-cc)*kk for e in getattr(M,'emit',[])];return M
def tfin(M,x,y,z,h,l,lean):
    sx=1 if x>=0 else -1
    plate(M,[(x,y,z),(x+sx*lean,y+h,z-l*.5),(x+sx*lean,y+h,z-l*.8),(x,y,z-l)],.03,LIGHT,.95)
    plate(M,[(x+sx*lean*.75,y+h*.75,z-l*.38),(x+sx*lean,y+h,z-l*.5),(x+sx*lean,y+h,z-l*.8),(x+sx*lean*.75,y+h*.75,z-l*.84)],.034,ACC,.95)

# ------------------------------------------------------------------ option B, the Harrow: a flat wedge flying-wing, its emitter array along the leading edges
def harrow():
    M=Mesh(232)
    w=lambda z:1.05-(z+.6)*.6                                                                                     # the wedge's half-width along z
    H=[(-1.0,E(.95,.1)),(-.6,E(1.05,.15)),(.2,E(w(.2),.17)),(.75,E(w(.75),.13,-.01)),(1.05,E(.06,.05,-.02))]
    from beyond_hulls import on_hull
    loft(M,H,lambda i,j:(LIGHT,1.0) if 0<j<8 else (MID,.9))
    canopy(M,(0,.16,.4),.11,(.9,.7,1.8))
    for dx in (.38,-.38):
        for z in (-.5,-.25):on_hull(M,H,z-.08,z+.08,.16,.006,ACC,.92,dx=dx)                                      # company panels on the wing's top
    on_hull(M,H,-.85,.15,.025,.008,ACC,.9)                                                                          # spine stripe
    focus=np.array([0,0,2.2])
    for sx in (1,-1):
        for z in (.3,-.25):
            x=w(z)*.96;tip=np.array([sx*(x+.06),0,z+.18])
            tube(M,[(sx*x*.9,0,z-.08),(sx*(x+.02),0,z+.06)],[.05,.04],MID,.9,8)                                  # pylon off the leading edge
            emitter(M,tip,focus,.055)
        x=sx*.72;collar(M,-1.2,-.88,.11,3,x);tube(M,[(x,0,-.9),(x,0,-.55)],[.11,.09],MID,.95,14);M.vent((x,0,-1.24),.09)
        tfin(M,x,.1,-.62,.34,.46,.1)
    tube(M,[(0,-.08,.7),(0,-.1,.95)],[.05,.04],MID,.9,8);emitter(M,(0,-.1,1.08),focus,.04)                        # chin emitter
    collar(M,-1.12,-.9,.12,3);M.vent((0,0,-1.16),.09)
    seat(M,(0,loft_top_(H,-.55)+.015,-.55),.1)
    return finish_focus(M,focus,2.8)
def loft_top_(H,z):
    from beyond_hulls import loft_top;return loft_top(H,z)

# ------------------------------------------------------------------ option C, the Vise: a ringed pod held in two claw booms that arc out and curl in ahead of the nose
def vise():
    M=Mesh(233)
    H=[(-1.0,C(.11)),(-.9,C(.17)),(.3,C(.19)),(.75,C(.15,-.01)),(1.0,C(.07,-.02)),(1.1,C(.02,-.03))]
    loft(M,H,c_role);canopy(M,(0,.16,.5),.11,(.85,.75,1.8))
    collar(M,-.55,-.05,.27,6);ring(M,(0,0,-.3),.28,.006,WIN,seg=28,sides=4)                                   # the great ribbed ring amidships
    collar(M,-1.05,-.85,.17,3);M.vent((0,0,-1.09),.12)
    seat(M,(0,.285,-.3),.09)
    focus=np.array([0,0,2.05])
    for sx in (1,-1):
        pts=[];rads=[]
        for k in range(15):
            t=k/14;a=-.25+t*(PI*.78)                                                                              # the claw: an arc out from the ring and back in
            pts.append((sx*(.26+.62*math.sin(min(a+.25,PI*.78))*(1-.55*t*t)),0,-.3+1.75*t));rads.append((.09*(1-.4*t)+.025,.14*(1-.45*t)+.03))
        M.tube(pts,rads,8,lambda i,j,n,p:(LIGHT,.97),cap0=True,cap1=True)
        for k in (2,6,11):M.tube([pts[k],pts[k+1]],[(rads[k][0]*1.1,rads[k][1]*1.1)]*2,8,lambda i,j,n,p:(ACC,.95),cap0=False,cap1=False)   # company bands round the claw
        for k in (4,9):
            q=np.array(pts[k]);tip=q+np.array([-sx*.12,0,.02]);emitter(M,tip,focus,.05)                         # emitters on the claw's inner face
        q=np.array(pts[13]);emitter(M,q+np.array([-sx*.06,0,.07]),focus,.04)                                    # and at its tip
        tube(M,[(sx*.26,-.14,-.95),(sx*.26,-.14,-.25)],[.075,.075],MID,.95,12);collar(M,-1.05,-.9,.085,2,sx*.26,-.14);M.vent((sx*.26,-.14,-1.09),.065)
    return finish_focus(M,focus,2.8)

FREEHOLD_SIG=[('Lodestar','A · star of emitter arms',lodestar),('Harrow','B · leading-edge array',harrow),('Vise','C · claw booms',vise)]
