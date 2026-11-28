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

def lodestar():
    # (28 Nov 2026, the user: "the Lodestar design with more ship to it") a heavier hull: a longer, broader pod with an armoured
    # nose, a dorsal spine and a ventral power core feeding the beam; the arms grow from a great ribbed ring, are thick bevelled
    # blades with a conduit sleeve along the leading edge, and end in collared emitter housings; bigger drives
    M=Mesh(231)
    H=[(-1.15,C(.16)),(-1.02,C(.24)),(.15,C(.27)),(.6,C(.23,-.01)),(1.0,C(.14,-.02)),(1.22,C(.05,-.03))]
    loft(M,H,c_role)
    for z in (.78,.88):ring(M,(0,-.016,z),.19,.016,ACC,seg=22,sides=4)                                               # nose bands
    canopy(M,(0,.23,.42),.13,(.85,.72,1.9))
    S=[(-1.0,C(.05,.24)),(-.85,C(.09,.26)),(.05,C(.09,.27)),(.2,C(.04,.25))]
    loft(M,S,c_role)                                                                                                # dorsal spine behind the canopy
    collar(M,-.62,-.02,.38,7)                                                                                       # the great ribbed ring the arms grow from
    ring(M,(0,0,-.32),.392,.007,WIN,seg=32,sides=4)
    loft(M,[(-.9,C(.06,-.24)),(-.75,C(.13,-.27,0)),(.35,C(.13,-.27,0)),(.55,C(.05,-.25))],(MID,.92))              # ventral power core
    for z in (-.55,-.3,-.05,.2):ring(M,(0,-.27,z),.135,.01,WIN,seg=18,sides=4)
    # (28 Nov 2026, the user: "add more ship parts to the hull so it's not just a cylinder with wings")
    from beyond_hulls import barrel
    for sx in (1,-1):
        Ck=[(-.05,RR(.05,.06,.03,sx*.22,-.04)),(.15,RR(.1,.11,.045,sx*.25,-.05)),(.78,RR(.09,.1,.04,sx*.23,-.06)),(.95,RR(.07,.08,.035,sx*.2,-.07))]
        loft(M,Ck,rr_role)                                                                                         # cheek sponson along each flank of the nose
        M.tube([(sx*.235,-.05,.955),(sx*.235,-.05,.935)],[(.05,.055)]*2,8,lambda i,j,n,p:(DARK,.5),cap0=False,cap1=True)   # its intake
        loft(M,[(.5,RR(.095,.105,.042,sx*.24,-.055)),(.56,RR(.095,.105,.042,sx*.24,-.055))],(ACC,.95))
        barrel(M,(sx*.3,-.1,.6),.42,.02)                                                                           # cheek gun under the sponson
        for z in (-.98,-.86,-.74):
            q=np.array([sx*.2,.1,z]);box(M,tuple(q),(.12,.17,.1),MID,sh=.92)                                      # overlapping armour plates aft of the ring
        box(M,(sx*.2,.1,-.62),(.13,.02,.02),ACC,sh=.95)
        plate(M,[(sx*.12,.255,.62),(sx*.2,.22,.62),(sx*.2,.22,.78),(sx*.12,.255,.78)],.012,DARK,.8)               # nose hatches
    Ch=[(.2,RR(.06,.03,.02,0,-.25)),(.4,RR(.13,.07,.04,0,-.26)),(.85,RR(.1,.06,.035,0,-.2)),(1.0,RR(.04,.03,.015,0,-.15))]
    loft(M,Ch,rr_role);M.blob((0,-.31,.62),.045,WIN,sub=1,squash=(1,.6,1.3),noise=0)                                 # chin fairing with a targeting eye
    A=[(-.1,RR(.07,.03,.02,0,.27)),(.0,RR(.11,.07,.035,0,.3)),(.18,RR(.1,.06,.03,0,.3)),(.26,RR(.05,.03,.015,0,.28))]
    loft(M,A,rr_role)                                                                                             # avionics block behind the canopy
    dish(M,(0,.375,.08),.05)
    tube(M,[(.06,.36,.0),(.06,.52,-.04)],[.01,.006],LIGHT,.9,5);ring(M,(.06,.46,-.03),.025,.005,ACC,seg=10,sides=4,axis='y')
    for k in range(ARMS):                                                                                          # heat-sink vanes between the arm roots, aft of the ring
        a=PI/2+(k+.5)*2*PI/ARMS;u=np.array([math.cos(a),math.sin(a),0.0])
        for dz in (-.0,):plate(M,[u*.18+[0,0,-1.02],u*.18+[0,0,-.66],u*.33+[0,0,-.68],u*.3+[0,0,-1.0]],.025,DARK,.95)
        M.blob(tuple(u*.255+[0,0,-.84]),.025,WIN,sub=1,noise=0)
    M.tube([(0,0,.255),(0,0,.27)],[.28,.28],16,lambda i,j,n,p:(MID,.9),cap0=False,cap1=False)                        # canopy sill ring
    collar(M,-1.42,-1.05,.25,4)
    tube(M,[(0,0,-1.42),(0,0,-1.5),(0,0,-1.55)],[.22,.2,.19],MID,.9,16,cap0=False,cap1=False);M.vent((0,0,-1.55),.18)
    seat(M,(0,.395,-.32),.1)                                                                                         # the rear turret's seat, on the ring
    focus=np.array([0,0,2.6])
    for k in range(ARMS):
        a=PI/2+k*2*PI/ARMS;u=np.array([math.cos(a),math.sin(a),0.0])
        P=lambda r,z:u*r+np.array([0,0,z])
        th=.09;plate(M,[P(.3,-.6),P(.3,-.05),P(1.12,.85),P(1.12,.5)],th,LIGHT,.97)                                  # the arm: a thick blade raked forward
        nrm=np.cross(u,[0,0,1.0]);o=nrm*(th/2+.004)
        for sgn in (1,-1):
            plate(M,[P(.5,-.3)+o*sgn,P(.5,.08)+o*sgn,P(.95,.6)+o*sgn,P(.95,.36)+o*sgn],.006,ACC,.95)               # company panel, both faces
            plate(M,[P(.36,-.56)+o*sgn,P(.36,-.44)+o*sgn,P(1.06,.5)+o*sgn,P(1.06,.38)+o*sgn],.006,DARK,.85)         # trailing-edge seam
        tube(M,[P(.34,-.04),P(1.08,.84)],[.055,.045],MID,.92,8)                                                     # conduit sleeve along the leading edge
        for t in (.3,.62):q=P(.34+.74*t,-.04+.88*t);M.tube([q-np.array([0,0,.02]),q+np.array([0,0,.02])],[.062,.062],8,lambda i,j,n,p:(DARK,1.0),cap0=False,cap1=False)
        tip=P(1.2,.95);d=(focus-tip)/np.linalg.norm(focus-tip)
        tube(M,[P(1.1,.55),tip-d*.3],[.07,.07],MID,.9,10)                                                           # housing mount
        tube(M,[tip-d*.42,tip-d*.36],[.085,.085],DARK,1.0,12)
        emitter(M,tip,focus,.065)
    for k in (2,3):                                                                                                   # two drive nacelles on the lower arms
        a=PI/2+k*2*PI/ARMS;u=np.array([math.cos(a),math.sin(a),0.0]);c=u*.62
        tube(M,[c+[0,0,-1.0],c+[0,0,-.9],c+[0,0,.1],c+[0,0,.2]],[.1,.12,.12,.09],MID,.95,14)
        ring(M,tuple(c+[0,0,.12]),.122,.014,ACC,seg=16,sides=4);tube(M,[c+[0,0,.14],c+[0,0,.205]],[.1,.1],DARK,.5,14,cap0=False)
        collar(M,-1.2,-.95,.13,3,c[0],c[1]);M.vent(tuple(c+[0,0,-1.24]),.1)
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
