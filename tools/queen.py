# Driftgate Planetfall: the Brood Queen and her chrysalis (PREVIEW: not in the model pack yet; see tools/previews/queen_sheet.py).
# Grown, not built, in tools/brood.py's language: chitin, carapace plates, bone, flesh, glowing sacs, no shields.
# From PLANETFALL_DESIGN.md "4. The Devouring" and "5. Boarding the Queen":
#   queen(torn=0..4)  v2 (9 Dec 2026, the user: "Make her more unique"; v1 read as a giant Gullet). She is no longer a tube:
#       she stands UPRIGHT, as tall as she is long, a crowned figure in a gown. Nose +z, up +y, about 2 tall. She carries
#       - a CROWN: four ARMOURED BLADDERS (her shield's hit points) set like jewels round her head between tall bone tines
#         and a central spire; torn=n shows the first n burst (the wounds boarders enter by),
#       - the GREAT MAW: not a bell: three great hooked jaws open round a short throat on her breast, three charge sacs
#         between them, veined up to the crown (the long charge),
#       - a GIRDLE OF SPITTERS: twelve large point-defence polyps on a bone ring round her waist,
#       - BROODLING WOMBS: eight birthing mouths round the brood skirt at her hips, an egg cluster hanging beneath,
#       - a TRAIN: seven long bone ribs webbed with skin, streaming back and down from her hips (no fins, no tail).
#   queen_v1(torn)    the first pass (a long segmented tube with a bell mouth), kept for comparison sheets only.
#   chrysalis()       the pod she hatches from, grown on a hive: unmoving, about a level 5 Station. Up +y (its roots at -y).
# QUEEN_PARTS lists the organs' places in model space, for the game's sub-targets when she is built.
import math,sys,os
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from brood import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,body,plates,_arch,carapace_role,fin,styled

# the body's sections, tail to neck
ZS=np.array([-1.0,-.94,-.85,-.74,-.62,-.5,-.38,-.28,-.19,-.08,.04,.16,.26,.33,.38,.44,.52])
RX=np.array([.05,.12,.2,.27,.33,.37,.385,.375,.4,.45,.47,.46,.42,.36,.31,.28,.27])
RY=RX*np.array([.8,.8,.82,.84,.86,.86,.86,.86,.86,.86,.86,.86,.86,.88,.9,.95,1.0])
bx=lambda z:float(np.interp(z,ZS,RX))
by=lambda z:float(np.interp(z,ZS,RY))
V1_BLADDERS=[((.2,.37,.19),(.5,1,.2)),((-.2,.37,.19),(-.5,1,.2)),((.21,.36,-.11),(.5,1,-.2)),((-.21,.36,-.11),(-.5,1,-.2))]
BLADDER_R=.15
WOMB_Z=(-.33,-.49,-.65,-.8)
COLLAR_Z=.37;N_SPIT=12

QUEEN_PARTS={}
BLADDER_R=.17
# the upright body's sections, foot to crown (a tube along +y; a is the angle round it, 90 degrees is dead ahead)
YS=np.array([-.5,-.46,-.4,-.3,-.2,-.08,.04,.12,.22,.32,.4,.48,.55,.6,.63])
BRX=np.array([.05,.18,.3,.4,.43,.39,.33,.31,.34,.39,.4,.36,.27,.16,.05])
LEAN=.14
rx=lambda y:float(np.interp(y,YS,BRX))
rz=lambda y:rx(y)*1.12
zc=lambda y:LEAN*y
def S(y,a,lift=1.0,out=0.0):
    # a point on the body's skin at height y, angle a (lifted off it by a factor, or pushed out by a distance)
    return np.array([math.cos(a)*(rx(y)*lift+out),y,zc(y)+math.sin(a)*(rz(y)*lift+out)])
def _bez(P0,d1,d2,L,n):
    P0=np.array(P0,float);d1=np.array(d1,float);d1/=np.linalg.norm(d1);d2=np.array(d2,float);d2/=np.linalg.norm(d2)
    P1=P0+d1*L*.55;P2=P0+d2*L;return [(1-t)**2*P0+2*(1-t)*t*P1+t*t*P2 for t in np.linspace(0,1,n+1)]
GIRDLE_Y=.1;N_SPIT=12;SKIRT_Y=-.26;CROWN_Y=.52
BLADDER_A=[math.radians(a) for a in (45,135,315,225)]
WOMB_A=[math.radians(a) for a in (-50,-17,17,50)]
MAW_C=np.array([0,-.15,-.1]);JAW_A=[math.radians(a) for a in (90,210,330)]
def _frame(n):
    n=np.array(n,float);n/=np.linalg.norm(n);u=np.cross(n,[0,0,1.0]);u/=np.linalg.norm(u);return n,u,np.cross(n,u)
def _ring(M,c,n,r,t,role,sides=6,k=18,sh=.9,wob=0.0):
    # a closed ring of flesh or bone round axis n
    n,u,v=_frame(n);c=np.array(c,float);P=[]
    for i in range(k):
        a=i/k*2*math.pi;w=1+wob*(M.rng.random()-.5);P.append(c+(u*math.cos(a)+v*math.sin(a))*r*w)
    for i in range(k):
        a,b=P[i],P[(i+1)%k];M.tube([a,(a+b)/2,b],[t,t*1.04,t],sides,lambda i_,j,nn,p:(role,sh+.08*(j%2)),cap0=False,cap1=False)
def bladder(M,c,n,r,torn=False):
    # an armoured bladder: a glowing sac swelling out of the back, rooted in a collar of flesh, under a cracked shell of five
    # bone plates and a crown boss; the glow shows through every crack. Torn: the sac burst to a dark wound, ragged flaps
    # of skin round it, two plates left as broken stumps.
    c=np.array(c,float);n,u,v=_frame(n);R=r*1.13
    sph=lambda th,az,q=R:c+(n*math.cos(th)+(u*math.cos(az)+v*math.sin(az))*math.sin(th))*q
    _ring(M,c-n*r*.52,n,r*.97,r*.17,ACC,wob=.12)
    if not torn:
        M.blob(c,r,WIN,sub=2,noise=.05)
        for k in range(5):
            a0=k/5*2*math.pi+.3;span=2*math.pi/5*.8;NA,NT=3,4;th0,th1=.36,1.5
            G=[[sph(th0+(th1-th0)*i/NT,a0+span*j/NA) for j in range(NA+1)] for i in range(NT+1)]
            for i in range(NT):
                for j in range(NA):
                    A,B,C,D=G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j];sh=.9+.1*((i+j+k)%2);ro=LIGHT if i<NT-1 else MID
                    M.tri(A,B,C,ro,sh,ref=c);M.tri(A,C,D,ro,sh,ref=c)
                    q=lambda p:c+(p-c)*.955
                    M.tri(q(A),q(B),q(C),DARK,.8,ref=c,inward=True);M.tri(q(A),q(C),q(D),DARK,.8,ref=c,inward=True)
            # a knuckle of bone where each plate roots
            M.blob(sph(1.5,a0+span/2),r*.13,LIGHT,sub=1,noise=.1)
        top=sph(0,0,R*1.03);rim=[sph(.27,k/7*2*math.pi) for k in range(7)]
        for k in range(7):M.tri(top,rim[k],rim[(k+1)%7],MID,.95+.08*(k%2),ref=c)
        for k in range(7):M.tri(c+(top-c)*.9,rim[k],rim[(k+1)%7],DARK,.8,ref=c,inward=True)
    else:
        M.blob(c-n*r*.42,r*.86,ACC,sub=2,squash=(1,.5,1),noise=.12)                 # the collapsed sac
        M.blob(c-n*r*.2,r*.55,DARK,sub=2,squash=(1,.42,1),noise=.1)                 # the wound: the way in
        for k in range(4):
            a=k*1.7+.4;M.blob(c-n*r*.16+(u*math.cos(a)+v*math.sin(a))*r*.36,r*.07,GLOW if k%2 else WIN,sub=1)
        for k in range(9):                                                         # ragged flaps of skin
            a=k/9*2*math.pi+.2*M.rng.random();w=.26;h=r*(.45+.5*M.rng.random());lean=.25+.5*M.rng.random()
            A=c-n*r*.3+(u*math.cos(a-w)+v*math.sin(a-w))*r*.8;B=c-n*r*.3+(u*math.cos(a+w)+v*math.sin(a+w))*r*.8
            T=c-n*r*.3+(u*math.cos(a)+v*math.sin(a))*r*(.8+lean*.5)+n*h;Mi=(A+B)/2+n*h*.4
            M.membrane([A,Mi,T],ACC,.95);M.membrane([B,T,Mi],ACC,.8)
        for k in (0,3):                                                            # two broken plates
            a0=k/5*2*math.pi+.3;span=2*math.pi/5*.8;NA=3;th1=1.5;cut=[.95+.3*M.rng.random() for _ in range(NA+1)]
            for j in range(NA):
                A,B=sph(cut[j],a0+span*j/NA),sph(cut[j+1],a0+span*(j+1)/NA);C,D=sph(th1,a0+span*(j+1)/NA),sph(th1,a0+span*j/NA)
                M.tri(A,B,C,LIGHT,.9,ref=c);M.tri(A,C,D,LIGHT,.84,ref=c)
                q=lambda p:c+(p-c)*.955
                M.tri(q(A),q(B),q(C),DARK,.8,ref=c,inward=True);M.tri(q(A),q(C),q(D),DARK,.8,ref=c,inward=True)
            M.blob(sph(1.5,a0+span/2),r*.13,LIGHT,sub=1,noise=.1)
def _womb_v1(M,c,s,r):
    # a birthing mouth on the flank: a dark throat opening outward and a little down, tusks splayed round it, brood glowing inside
    c=np.array(c,float);n=np.array([s,-.28,0.]);n/=np.linalg.norm(n)
    M.tube([c-n*.05,c+n*.035,c+n*.06],[(r*1.2,r*1.05),(r*1.18,r*1.0),(r*.98,r*.85)],12,lambda i,j,nn,p:(DARK,.82+.08*(j%2)),cap0=False,cap1=False,up=(0,0,1))
    M.tube([c+n*.06,c+n*.066],[(r*1.06,r*.92),(r*1.0,r*.86)],12,lambda i,j,nn,p:(ACC,.9),cap0=False,cap1=False,up=(0,0,1))
    M.blob(c+n*.005,r*.74,WIN,sub=1,squash=(.6,1,1),noise=.06)
    for sy,sz in ((1,1),(1,-1),(-1,1),(-1,-1)):
        M.spine(c+np.array([0,sy*r*.8,sz*r*.95]),[s,sy*.7,sz*.5],[s,sy*.1,sz*.2],r*1.5,r*.2,LIGHT,sides=5,segs=5)
def spitter(M,c,n,r=.044,fwd=.25):
    # a point-defence polyp: a dark knob, a short stalk, a glowing tip
    c=np.array(c,float);n=np.array(n,float);n/=np.linalg.norm(n)
    M.blob(c,r*1.25,DARK,sub=1);t=M.spine(c,n+np.array([0,0,fwd]),n+np.array([0,0,fwd*2]),r*3.4,r*.62,MID,sides=5,segs=4);M.blob(t,r*.72,WIN,sub=1)
    return t

@styled('brood')
def queen_v1(torn=0):
    M=Mesh(77)
    body(M,list(ZS),list(RX),list(RY),sides=22,segs=2,noise=.02)
    plates(M,list(ZS[2:9]),list(RX[2:9]),list(RY[2:9]),n=6,lift=1.07)
    # ---- the core: a ribbed cradle of bone holding four armoured bladders on her back
    for z in (.33,.04,-.26):_arch(M,z,bx(z),by(z),r=.034,lift=1.1)
    M.tube([[0,by(z)*1.05,z] for z in (.34,.2,.04,-.12,-.27)],[(.04,.035)]*5,6,lambda i,j,n,p:(LIGHT,.9+.1*(i%2)),up=(0,1,0))   # the keel between them
    for k,(c,n) in enumerate(V1_BLADDERS):bladder(M,c,n,.15,torn=k<torn)
    # ---- the Great Maw: a bell of chitin, a double ring of teeth, six jaw-mandibles, the charge deep in the throat
    mz=[.5,.6,.7,.8,.89,.96,1.0];mr=[.27,.3,.35,.4,.44,.465,.47]
    M.tube([[0,0,z] for z in mz],[(r,r) for r in mr],24,carapace_role(1),cap0=False,cap1=False,noise=.012)
    M.tube([[0,0,z] for z in mz[::-1]],[(r*.91,r*.91) for r in mr[::-1]],24,lambda i,j,n,p:(DARK,.7),cap0=False,cap1=False)
    M.tube([[0,0,1.0],[0,0,1.03]],[(.5,.5),(.475,.475)],24,lambda i,j,n,p:(ACC,.9),cap0=False,cap1=False)
    for k,(z,r) in enumerate(((.56,.22),(.7,.2),(.83,.14))):M.blob([0,0,z],r,WIN if k<2 else GLOW,sub=2,squash=(1,1,.5),noise=.04)
    for k in range(20):
        a=k/20*2*math.pi;c=[math.cos(a)*.455,math.sin(a)*.455,1.01]
        M.spine(c,[-math.cos(a)*.6,-math.sin(a)*.6,1],[-math.cos(a),-math.sin(a),.4],.12+.05*(k%2),.022,LIGHT,sides=5,segs=4)
    for k in range(14):
        a=(k+.5)/14*2*math.pi;c=[math.cos(a)*.37,math.sin(a)*.37,.86]
        M.spine(c,[-math.cos(a)*.7,-math.sin(a)*.7,.8],[-math.cos(a),-math.sin(a),.3],.1,.018,LIGHT,sides=4,segs=3)
    for k in range(6):
        a=k*math.pi/3+math.pi/6;c=[math.cos(a)*.44,math.sin(a)*.44,.93]
        M.spine(c,[math.cos(a)*.55,math.sin(a)*.55,1],[-math.cos(a)*.35,-math.sin(a)*.35,1],.36,.05,LIGHT,sides=6,segs=9,joint=.5)
    # the charge nodes: eight sacs round the bell, veined back to the bladders (they light in turn through the long charge)
    for k in range(8):
        a=k/8*2*math.pi+math.pi/8;r=.345;c=np.array([math.cos(a)*r,math.sin(a)*r,.71]);M.blob(c,.058,WIN,sub=1,squash=(1,1,1.3),noise=.05)
        M.tube([c+[0,0,.04],[math.cos(a)*.41,math.sin(a)*.41,.84],[math.cos(a)*.455,math.sin(a)*.455,.95]],[.013,.012,.01],5,lambda i,j,n,p:(GLOW,1.0),cap0=False,cap1=False)
    for s in (1,-1):
        M.tube([[s*.2,.43,.3],[s*.17,.33,.42],[s*.14,.3,.54],[s*.13,.33,.66]],[.016,.016,.014,.012],5,lambda i,j,n,p:(GLOW,1.0),cap0=False,cap1=False)
    # ---- her crown: five horns swept back over the neck, eyes clustered under them
    for x,h in ((0,.5),(.13,.42),(-.13,.42),(.25,.3),(-.25,.3)):
        y=math.sqrt(max(.33**2-x*x,0));M.spine([x,y,.64],[x*2.2,1,-.15],[x*2.2,.75,-1],h,.04,LIGHT,sides=6,segs=8)
    M.eyes([0,.41,.84],7,.11,.03);M.mirror(lambda s:M.eyes([.3*s,.3,.88],4,.045,.024))
    # feeding tendrils under the jaw (she grazes as she goes)
    for k in range(7):
        x=(k-3)*.075;M.spine([x,-math.sqrt(.3**2-x*x),.62],[x*1.5,-1,.5],[x*2,-.7,1.1],.42+.06*(k%2),.026,ACC,sides=5,segs=9,joint=.5)
    # ---- the ring of spitters: a bone collar behind the maw, twelve polyps round it
    cr=(bx(COLLAR_Z)*1.07,by(COLLAR_Z)*1.07);P=[np.array([math.cos(a)*cr[0],math.sin(a)*cr[1],COLLAR_Z]) for a in np.linspace(0,2*math.pi,25)]
    M.tube(P,[.032]*25,6,lambda i,j,n,p:(LIGHT,.9+.1*((i+j)%2)),cap0=False,cap1=False)
    for k in range(N_SPIT):
        a=(k+.5)/N_SPIT*2*math.pi;n=np.array([math.cos(a),math.sin(a),0.]);t=spitter(M,[n[0]*cr[0]*1.04,n[1]*cr[1]*1.04,COLLAR_Z],n)
    # ---- the abdomen: brood galleries down the flanks, four wombs a side, ribs, spines, store sacs, fins
    for z in (-.42,-.58,-.74):_arch(M,z,bx(z),by(z),r=.026,lift=1.13)
    for i in range(7):
        z=-.36-i*.085;M.spine([0,by(z)*1.04,z],[0,1,-.4],[0,.5,-1],.2-.012*i+.04*(i%2),.026,LIGHT)
    def flank(s):
        gz=np.linspace(-.9,-.22,11);gr=[.03,.07,.095,.11,.115,.12,.12,.115,.1,.07,.03]
        M.tube([[s*bx(z)*.9,-.1,z] for z in gz],[(r,r*1.25) for r in gr],12,lambda i,j,n,p:((MID if n[1]>-.2 else DARK),.9+.08*(i%2)),noise=.03)
        for k,z in enumerate(WOMB_Z):
            c=[s*(bx(z)*.9+.085-.006*k),-.125,z];_womb_v1(M,c,s,.07-.006*k)
        for z in (-.41,-.57,-.725):M.blob([s*(bx(z)*.9+.09),-.03,z],.036,WIN,sub=1,squash=(.7,1.1,1))
        for i in range(5):
            z=-.2-i*.14;M.blob([s*bx(z)*.42,-by(z)*.93,z],.065-.006*i,WIN,sub=1,squash=(1,.8,1.2))       # biomass stores under the belly
        for z in (.12,-.3,-.62):fin(M,[s*bx(z)*.6,-by(z)*.8,z],s,.4,.3)
        a=np.array([s*.3,.14,-.72]);b=np.array([s*.78,.26,-1.12]);c2=np.array([s*.72,.2,-.74]);d=np.array([s*.36,.16,-.5])
        M.membrane([a,b,c2,d]);M.spine(a,[s,.1,-.6],[s,.25,-.85],.62,.022,LIGHT,segs=6);M.spine(d,[s,.05,-.2],[s,.1,-.6],.44,.016,LIGHT,segs=5)
    M.mirror(flank)
    # ---- the tail: long trailing tendrils round three drive pores
    for k in range(9):
        a=k/9*2*math.pi+.2;M.spine([math.cos(a)*.09,math.sin(a)*.07,-.95],[math.cos(a)*.5,math.sin(a)*.4,-1],[math.cos(a)*.7,math.sin(a)*.5,-.35],.5+.1*(k%2),.024,ACC,segs=9)
    M.vent([0,0,-1.0],.05);M.mirror(lambda s:M.vent([.1*s,-.01,-.95],.036))
    return M


def womb(M,c,n,r):
    # a birthing mouth: a dark throat opening along n, a flesh lip, brood glowing inside, four tusks splayed round it
    c=np.array(c,float);n,u,v=_frame(n)
    M.tube([c-n*.06,c+n*.03,c+n*.06],[(r*1.2,r*1.05),(r*1.18,r*1.0),(r*.98,r*.85)],12,lambda i,j,nn,p:(DARK,.82+.08*(j%2)),cap0=False,cap1=False,up=u)
    M.tube([c+n*.06,c+n*.068],[(r*1.06,r*.92),(r*1.0,r*.86)],12,lambda i,j,nn,p:(ACC,.9),cap0=False,cap1=False,up=u)
    M.blob(c+n*.005,r*.74,WIN,sub=1,noise=.06)
    for su,sv in ((1,1),(1,-1),(-1,1),(-1,-1)):
        M.spine(c+u*su*r*.85+v*sv*r*.9,n+u*su*.7+v*sv*.5,n+u*su*.1+v*sv*.2,r*1.5,r*.2,LIGHT,sides=5,segs=5)
def jaw(M,c,a,L=.5,w=.14):
    # one of the Great Maw's three jaws: a broad hooked blade of bone, flesh on its inner face, teeth down both edges
    r=np.array([math.cos(a),math.sin(a),0.]);t=np.array([-math.sin(a),math.cos(a),0.]);z=np.array([0,0,1.])
    P=_bez(c+r*.2+z*.56,r*.95+z*.5,r*-.16+z*1.0,L,11);P=[p+(r*.0) for p in P]
    rad=[(w*(1-.55*k/11)*(1 if k<11 else .12),.055*(1-.7*k/11)) for k in range(12)]
    M.tube(P,rad,8,lambda i,j,n,p:((LIGHT,.9+.1*(i%2)) if (p-(P[i]+P[min(i+1,11)])/2)@r>-.008 else (ACC,.8+.1*(i%2))),up=r)
    M.blob(P[0]+r*.01,.085,LIGHT,sub=1,squash=(1,1,1),noise=.12)                  # the knuckle it hinges on
    for k in range(2,11):
        for s in (1,-1):
            M.spine(P[k]+t*s*rad[k][0]*.85,-r+t*s*.5,-r+z*.3,.085-.004*k,.018,LIGHT,sides=4,segs=3)
    return P[-1]

@styled('brood')
def queen(torn=0):
    M=Mesh(77);up=np.array([0,1.,0]);QUEEN_PARTS.clear()
    od=lambda a:np.array([math.cos(a),0,math.sin(a)])
    # ---- the body: an upright bulb of banded chitin leaning a little forward, flesh on her breast and underneath
    def skin(i,j,n,p):
        if p[1]<-.4 or (p[2]-zc(p[1])>.3 and -.35<p[1]<.06):return(ACC,.84+.1*((i+j)%2))
        return(DARK,.9) if i%2==0 else (MID,.94+.08*((i//2)%2))
    yy=np.linspace(YS[0],YS[-1],31)
    M.tube([[0,y,zc(y)] for y in yy],[(rx(y),rz(y)) for y in yy],24,skin,noise=.015,up=(0,0,1))
    # her mantle: overlapping carapace plates hanging from the girdle round her flanks and back, each drawn to a point
    PA=[math.radians(a) for a in (163,206,249,291,334,377)]
    for k,a0 in enumerate(PA):
        if k==2:continue                                                             # the drive pores sit in this gap
        sp=math.radians(40);NA,NY=4,4
        yb=lambda j:-.2+.13*abs(j-NA/2)/(NA/2)
        G=[[S(GIRDLE_Y-.02+(yb(j)-GIRDLE_Y+.02)*i/NY,a0+sp*j/NA,1.04+.05*i/NY) for j in range(NA+1)] for i in range(NY+1)]
        for i in range(NY):
            for j in range(NA):
                A,B,C,D=G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j];ax=[0,A[1],zc(A[1])];sh=.95+.07*((i+k)%2)
                M.tri(A,B,C,MID,sh,ref=ax);M.tri(A,C,D,MID,sh,ref=ax)
                q=lambda p:np.array([p[0]*.965,p[1],zc(p[1])+(p[2]-zc(p[1]))*.965])
                M.tri(q(A),q(B),q(C),DARK,.8,ref=ax,inward=True);M.tri(q(A),q(C),q(D),DARK,.8,ref=ax,inward=True)
    # ---- the crown: four armoured bladders set round her head, bone tines between them rising to the back, a spire
    for a in BLADDER_A+[math.radians(v) for v in (0,180,270)]:                       # bone ribs up her shoulders
        Y=np.linspace(GIRDLE_Y,.5,8);M.tube([S(y,a,1.03) for y in Y],[.034]*8,6,lambda i,j,n,p:(LIGHT,.9+.1*((i+j)%2)),up=od(a))
    B=[]
    for k,a in enumerate(BLADDER_A):
        c=np.array([math.cos(a)*.37,CROWN_Y,zc(CROWN_Y)+math.sin(a)*.4]);n=od(a)*.72+up*.7;B.append(tuple(round(float(v),3) for v in c))
        bladder(M,c,n,BLADDER_R,torn=k<torn)
        nn=n/np.linalg.norm(n)
        for q in (-1,1):                                                             # two claws of bone clasp each sac
            t=np.cross(nn,up);t/=np.linalg.norm(t);b=c-nn*BLADDER_R*.5+t*q*BLADDER_R*1.12-up*.03
            M.spine(b,t*q*.8+nn,nn-t*q*.75,BLADDER_R*1.55,.03,LIGHT,sides=5,segs=7)
    QUEEN_PARTS['bladder']=B
    for a,h in ((math.radians(270),.8),(0,.64),(math.pi,.64),(math.radians(90),.42)):
        o=od(a);M.spine(S(.46,a),o*.95+up,o*-.12+up+np.array([0,0,-.12]),h,.066,LIGHT,sides=6,segs=9)
        for q in (-1,1):
            b=a+q*.2;o2=od(b);M.spine(S(.43,b),o2*1.1+up,o2*.2+up+np.array([0,0,-.1]),h*.5,.036,LIGHT,sides=5,segs=7)
    M.blob([0,.61,zc(.61)],.13,LIGHT,sub=1,squash=(1,.7,1),noise=.12)
    M.spine([0,.61,zc(.61)],[0,1,.2],[0,1,-.2],.66,.075,LIGHT,sides=7,segs=10)
    for k in range(5):
        a=k/5*2*math.pi+.4;o=od(a);M.spine([o[0]*.08,.62,zc(.61)+o[2]*.08],o*.9+up,o*.25+up,.24,.03,LIGHT,sides=4,segs=5)
    # her eyes: a cluster on her brow under the crown, more on her cheeks
    M.eyes(S(.27,math.pi/2,1.0)+[0,0,-.005],7,.075,.03);M.mirror(lambda s:M.eyes(S(.24,math.pi/2-s*.55,1.0),4,.04,.022))
    # ---- the girdle of spitters: a knuckled bone ring round her waist, twelve polyps standing off it
    G=[S(GIRDLE_Y,a,1.0,.06) for a in np.linspace(0,2*math.pi,37)]
    M.tube(G,[.04]*37,6,lambda i,j,n,p:(LIGHT,.88+.12*(i%2)),cap0=False,cap1=False)
    QUEEN_PARTS['pd']=[]
    for k in range(N_SPIT):
        a=(k+.5)/N_SPIT*2*math.pi;c=S(GIRDLE_Y,a,1.0,.07);M.blob(c,.07,LIGHT,sub=1,noise=.1)
        t=spitter(M,c+od(a)*.03,od(a)+up*.12,r=.058,fwd=0);QUEEN_PARTS['pd'].append(tuple(round(float(v),3) for v in t))
    # ---- the Great Maw: three hooked jaws round a short throat on her breast; three charge sacs between them
    c=MAW_C;z=np.array([0,0,1.])
    mz=[.3,.45,.56,.62];mr=[.19,.2,.22,.245]
    M.tube([c+z*v for v in mz],mr,18,lambda i,j,n,p:(ACC if i<2 else MID,.86+.1*(j%2)),cap0=False,cap1=False,noise=.02)
    M.tube([c+z*v for v in mz[::-1]],[r*.88 for r in mr[::-1]],18,lambda i,j,n,p:(DARK,.7),cap0=False,cap1=False)
    M.tube([c+z*.62,c+z*.64],[.26,.235],18,lambda i,j,n,p:(ACC,.92),cap0=False,cap1=False)
    M.blob(c+z*.5,.18,WIN,sub=2,squash=(1,1,.5),noise=.04);M.blob(c+z*.585,.1,GLOW,sub=2,squash=(1,1,.5),noise=.04)
    for k in range(15):
        a=(k+.5)/15*2*math.pi;r=np.array([math.cos(a),math.sin(a),0]);M.spine(c+r*.22+z*.62,-r*.6+z,-r+z*.35,.1,.02,LIGHT,sides=4,segs=3)
    for a in JAW_A:jaw(M,c,a,L=.56 if a==JAW_A[0] else .5)
    for k,a in enumerate(JAW_A):
        a2=a+math.pi/3;r=np.array([math.cos(a2),math.sin(a2),0]);n0=c+r*.275+z*.56
        M.blob(n0,.082,WIN,sub=2,squash=(1,1,1.2),noise=.05)                          # a charge sac
        M.tube([n0,c+r*.25+z*.45,c+r*.23+z*.36],[.02,.018,.016],5,lambda i,j,n,p:(GLOW,1.0),cap0=False,cap1=False)
    for s in (1,-1):                                                                 # the veins from the maw up to her crown
        P=[c+np.array([s*.19,.12,.44]),S(.0,math.pi/2-s*.7,1.03),S(.2,math.pi/2-s*.75,1.03),S(.34,math.pi/2-s*.78,1.03),S(.44,math.pi/2-s*.78,1.03)]
        M.tube(P,[.02,.018,.016,.014,.012],5,lambda i,j,n,p:(GLOW,1.0),cap0=False,cap1=False)
    QUEEN_PARTS['maw']=tuple(round(float(v),3) for v in c+z*.8)
    # ---- the brood skirt: a swollen gallery round her hips, eight wombs opening out and down, sacs between them
    K=[S(SKIRT_Y,a,1.0,.0) for a in np.linspace(math.radians(128),math.radians(412),31)];kr=[(.1,.085)]*29;kr=[(.05,.04)]+kr+[(.05,.04)]
    M.tube(K,kr,10,lambda i,j,n,p:((MID if p[1]>SKIRT_Y-.02 else DARK),.9+.08*(i%2)),noise=.03)
    QUEEN_PARTS['bay']=[]
    for s in (1,-1):
        for k,a in enumerate(WOMB_A):
            a=a if s>0 else math.pi-a;n=od(a)-up*.4;n/=np.linalg.norm(n);c=S(SKIRT_Y,a,1.0,.0)+n*.105;womb(M,c,n,.072)
            QUEEN_PARTS['bay'].append(tuple(round(float(v),3) for v in c+n*.07))
            if k<3:
                b=a+(math.radians(16.5) if s>0 else -math.radians(16.5));M.blob(S(SKIRT_Y+.03,b,1.0,.1),.04,WIN,sub=1)
    # under her: an egg cluster on a stalk of flesh, feeding tendrils trailing round it
    M.blob([0,-.5,zc(-.5)],.18,ACC,sub=2,squash=(1,.75,1),noise=.1)
    for k in range(11):
        a=k*2.4;r=.04+.07*((k*7)%5)/5;y=-.6-.03*(k%4);M.blob([math.cos(a)*r*1.3,y,zc(-.5)-.02+math.sin(a)*r*1.3],.05+.012*(k%3),WIN,sub=1,noise=.06)
    for k in range(10):
        a=k/10*2*math.pi+.15;o=od(a);M.spine([o[0]*.19,-.47,zc(-.47)+o[2]*.19],o*.6-up,o*.15-up+np.array([0,0,-.6]),.5+.12*(k%2),.028,ACC,sides=5,segs=9)
    # ---- the train: seven long bone ribs streaming back and down from her hips, skin webbed between them
    TA=[math.radians(v) for v in (198,222,246,270,294,318,342)];TL=[.6,.78,.9,.96,.9,.78,.6];ribs=[]
    for a,L in zip(TA,TL):
        o=od(a);P=_bez(S(-.17,a,1.0,-.02),o-up*.1,np.array([o[0]*.6,-.82,-.62+.2*(o[2]+1)]),L,12);ribs.append(P)
        M.tube(P,[.036*(1-.8*k/12) for k in range(13)],5,lambda i,j,n,p:(LIGHT,.9+.1*((i+j)%2)),cap0=False,cap1=False)
        M.blob(P[0],.055,LIGHT,sub=1,noise=.12)
    for k in range(6):
        A,Bq=ribs[k],ribs[k+1]
        for i in range(9):
            # scalloped: the web falls short of the rib tips and sags between them
            M.membrane([A[i],A[i+1],Bq[i+1],Bq[i]],ACC,.95 if (i+k)%2 else .82)
        m=(A[9]+Bq[9])/2-(A[10]-A[8])*.0;M.membrane([A[9],A[10],(A[10]+Bq[10])/2-(A[10]-A[9])*.9,Bq[10],Bq[9]][0:3],ACC,.9)
        M.membrane([Bq[9],(A[10]+Bq[10])/2-(A[10]-A[9])*.9,Bq[10]],ACC,.9)
    # ---- drive pores in the gap of her mantle, above the train's root
    M.vent(S(-.04,math.radians(270),1.0)+[0,0,.0],.07)
    M.mirror(lambda s:M.vent(S(-.06,math.radians(270+s*21),1.0)+[0,0,.01],.048))
    return M

@styled('brood')
def chrysalis():
    # a great teardrop pod standing on its roots: a calyx of chitin plates round its foot, skin above stretched thin between
    # six bone ribs so the glow of what grows inside shows through six tall windows, four swellings high up where her
    # bladders are forming, the crown clasped shut by six horn petals (where she will tear her way out)
    M=Mesh(78);N=24
    ys=[-.8,-.74,-.64,-.48,-.28,-.06,.16,.38,.58,.74,.87,.95,1.0];rr=[.16,.27,.38,.48,.55,.575,.555,.5,.42,.33,.23,.13,.04]
    R=lambda y:float(np.interp(y,ys,rr))
    def skin(i,j,n,p):
        if j%4==0 and 3<=i<=9:return(WIN,.8+.2*(i%2))           # the windows
        if j%4 in (1,3) and 3<=i<=9:return(ACC,.8+.1*(i%2))     # thin skin beside them
        return(MID if i%2 else DARK,.92) if j%4==2 else (ACC,.72)
    M.tube([[0,y,0] for y in ys],rr,N,skin,noise=.02,up=(0,0,1))
    # the calyx: overlapping chitin plates cupping the foot
    for k in range(8):
        a0=k/8*2*math.pi;sp=2*math.pi/8*.92;NA,NY=3,4;y0,y1=-.84,-.2+.1*(k%2)
        G=[[np.array([math.cos(a0+sp*j/NA)*R(y)*1.09,y,math.sin(a0+sp*j/NA)*R(y)*1.09]) for j in range(NA+1)] for y in np.linspace(y0,y1,NY+1)]
        for i in range(NY):
            for j in range(NA):
                A,B,C,D=G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j];ax=[0,A[1],0];sh=.92+.08*((i+k)%2)
                M.tri(A,B,C,MID,sh,ref=ax);M.tri(A,C,D,MID,sh,ref=ax)
                q=lambda p:np.array([p[0]*.96,p[1],p[2]*.96]);M.tri(q(A),q(B),q(C),DARK,.8,ref=ax,inward=True);M.tri(q(A),q(C),q(D),DARK,.8,ref=ax,inward=True)
        M.blob([math.cos(a0+sp/2)*R(y1)*1.1,y1+.03,math.sin(a0+sp/2)*R(y1)*1.1],.045,WIN,sub=1)
    # six bone ribs from foot to crown, between the windows, and the horn petals that clasp the crown shut
    for k in range(6):
        a=(k+.5)/6*2*math.pi;ca,sa=math.cos(a),math.sin(a);Y=np.linspace(-.7,.9,13)
        M.tube([[ca*R(y)*1.05,y,sa*R(y)*1.05] for y in Y],[.04-.016*(i/12) for i in range(13)],6,lambda i,j,n,p:(LIGHT,.9+.1*((i+j)%2)),up=(ca,0,sa))
        M.spine([ca*R(.86)*1.05,.86,sa*R(.86)*1.05],[ca*.6,1,sa*.6],[-ca*.5,1,-sa*.5],.3,.034,LIGHT,sides=6,segs=7)
    # two girdles of flesh, and the four swellings where her bladders are forming
    for y in (-.02,.5):_ring(M,[0,y,0],[0,1,0],R(y)*1.02,.03,ACC,k=24,wob=.04)
    for k in range(4):
        a=k/4*2*math.pi+math.pi/4+.26;M.blob([math.cos(a)*R(.62)*.8,.62,math.sin(a)*R(.62)*.8],.14,WIN,sub=2,noise=.06)
    # roots: thick holdfasts spreading out and down to grip the hive, thinner feeders between them
    for k in range(7):
        a=k/7*2*math.pi+.2;ca,sa=math.cos(a),math.sin(a)
        M.spine([ca*.2,-.72,sa*.2],[ca,-.05,sa],[ca*.9,-.75,sa*.9],.52+.08*(k%2),.085,MID if k%2 else ACC,sides=7,segs=9,r1=.015)
        b=a+.45;M.spine([math.cos(b)*.16,-.76,math.sin(b)*.16],[math.cos(b),-.4,math.sin(b)],[math.cos(b)*.5,-1,math.sin(b)*.5],.34,.04,ACC,sides=5,segs=7)
    M.blob([0,-.8,0],.2,ACC,sub=2,squash=(1,.6,1),noise=.1)
    return M
