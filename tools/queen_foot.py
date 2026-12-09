# Driftgate Planetfall: boarding the Brood Queen, the on-foot art (PREVIEW: nothing here is in the game or the model pack;
# sheets by tools/previews/queen_foot_sheet.py). From PLANETFALL_DESIGN.md "5. Boarding the Queen".
# Everything is in METRES, feet on y=0, facing +z, in tools/brood.py's roles (LIGHT bone, MID chitin, DARK deep chitin, ACC
# flesh, GLASS eyes, GLOW veins, WIN glowing sacs), grown in the approved Queen's language (tools/queen.py, v2): a crown of
# bone tines round armoured glowing sacs, THREE hooked jaws round a throat, a girdle of polyps, a gown of webbed bone ribs.
#   mite()         a walking bladder on three legs, three jaws: knee high, swarms
#   spitter()      a girdle polyp that walked off: a trunk on four webbed rib-legs, a big acid sac at its throat, a long snout
#   warrior()      a walking Great Maw: two scythe-jaws as forelimbs and a hood-jaw over a glowing throat, on four pillar legs
#   royal_guard()  the Queen in small: crowned, two shoulder sacs, a girdle, a train, two lance arms, walking on its gown's ribs
#   queen_heart()  the Queen on foot, the living heart of the ship: 12 m, rooted by her gown in her chamber's floor
#   corridor(), door(state), acid_pool(), chamber(flood), guard_pod(): her insides
#   soldier()      a 1.8 m boarding soldier, for scale only (roles 9..12: armour, undersuit, visor, trim)
# Each creature is built from named rigid PARTS (M.parts: name, triangle range, pivot), the way the game's on-foot figures are
# animated: posed(M,{part:[('r',axis,degrees)|('s',factor)|('t',vector)]}) swings them, for the sheets' attack poses.
import math,sys,os,contextlib
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from brood import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,carapace_role,styled
import queen as Q
ARM,SUIT,VISOR,TRIM=9,10,11,12
A3=lambda *v:np.array(v,float)
def unit(v):v=np.array(v,float);return v/(np.linalg.norm(v)+1e-12)

class Cr(Mesh):
    def __init__(s,seed=1):super().__init__(seed);s.parts=[]
    @contextlib.contextmanager
    def part(s,name,pivot):
        n0=len(s.T);yield;s.parts.append(dict(name=name,a=n0,b=len(s.T),pivot=np.array(pivot,float)))
    def box(s,c,size,role,sh=1.0):
        c=np.array(c,float);h=np.array(size,float)/2;V=[c+h*[sx,sy,sz] for sx in (-1,1) for sy in (-1,1) for sz in (-1,1)]
        for q in ((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)):
            s.tri(V[q[0]],V[q[1]],V[q[2]],role,sh,ref=c);s.tri(V[q[0]],V[q[2]],V[q[3]],role,sh,ref=c)
    def scale(s,k,o=(0,0,0)):
        o=np.array(o,float);s.T=[(t-o)*k for t in s.T]
        for p in s.parts:p['pivot']=(p['pivot']-o)*k
    def leg(s,hip,knee,foot,r0,r1,role=LIGHT,sides=5,segs=6,knuckle=1.4):
        # a limb from hip through knee to foot, a knuckle at the knee
        hip,knee,foot=(np.array(v,float) for v in (hip,knee,foot));C=2*knee-(hip+foot)/2;P=[];R=[]
        for k in range(segs+1):
            t=k/segs;P.append((1-t)**2*hip+2*(1-t)*t*C+t*t*foot);R.append((r0*(1-t)+r1*t)*(knuckle if abs(t-.5)<.09 else 1))
        s.tube(P,R,sides,lambda i,j,n,p:(role,.9+.1*((i+j)%2)),cap0=False)
class W:
    def __init__(s,T,R,parts=()):s.T=np.array(T,float).reshape(-1,3,3);s.R=list(R);s.parts=list(parts)
def wrap(M):return W(M.T,M.R,getattr(M,'parts',()))
def _rot(axis,deg):
    a=unit(axis);t=math.radians(deg);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+math.sin(t)*K+(1-math.cos(t))*K@K
def posed(M,pose):
    # the model with some parts swung about their pivots (a part made inside another moves with it: inner ones go first)
    M=wrap(M) if not isinstance(M,W) else W(M.T.copy(),M.R,M.parts);T=M.T
    for p in M.parts:
        for op in pose.get(p['name'],()):
            a,b,pv=p['a'],p['b'],p['pivot']
            if op[0]=='r':T[a:b]=(T[a:b]-pv)@_rot(op[1],op[2]).T+pv
            elif op[0]=='s':T[a:b]=(T[a:b]-pv)*op[1]+pv
            elif op[0]=='t':T[a:b]=T[a:b]+np.array(op[1],float)
    return M
def place(M,pos=(0,0,0),yaw=0.0,k=1.0):
    M=wrap(M) if not isinstance(M,W) else M;return W((M.T*k)@_rot([0,1,0],yaw).T+np.array(pos,float),M.R)
def join(*Ms):
    Ms=[wrap(m) if not isinstance(m,W) else m for m in Ms];return W(np.concatenate([m.T for m in Ms]),sum((m.R for m in Ms),[]))

# ------------------------------------------------------------------ shared organs
def sac(M,c,n,r,npl=4,sub=1,NA=2,NT=3,ring=True,role=WIN):
    # an armoured sac, as the bladders of her crown: a glowing sac under cracked bone plates, a collar of flesh at its root
    c=np.array(c,float);n,u,v=Q._frame(n);R=r*1.13
    sph=lambda th,az,q=R:c+(n*math.cos(th)+(u*math.cos(az)+v*math.sin(az))*math.sin(th))*q
    M.blob(c,r,role,sub=sub,noise=.05)
    for k in range(npl):
        a0=k/npl*2*math.pi+.3;span=2*math.pi/npl*.78;th0,th1=.36,1.5
        G=[[sph(th0+(th1-th0)*i/NT,a0+span*j/NA) for j in range(NA+1)] for i in range(NT+1)]
        for i in range(NT):
            for j in range(NA):
                A,B,C,D=G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j];sh=.9+.1*((i+j+k)%2);ro=LIGHT if i<NT-1 else MID
                M.tri(A,B,C,ro,sh,ref=c);M.tri(A,C,D,ro,sh,ref=c)
                q=lambda p:c+(p-c)*.95
                M.tri(q(A),q(B),q(C),DARK,.8,ref=c,inward=True);M.tri(q(A),q(C),q(D),DARK,.8,ref=c,inward=True)
    top=sph(0,0,R*1.03);rim=[sph(.27,k/5*2*math.pi) for k in range(5)]
    for k in range(5):M.tri(top,rim[k],rim[(k+1)%5],MID,.95+.08*(k%2),ref=c)
    if ring:
        P=[c-n*r*.5+(u*math.cos(a)+v*math.sin(a))*r*.95 for a in np.linspace(0,2*math.pi,9)]
        M.tube(P,[r*.16]*9,4,lambda i,j,nn,p:(ACC,.85+.1*(i%2)),cap0=False,cap1=False)
def jawblade(M,root,out,fwd,L,w,th,teeth=6,segs=8,hook=.16,sides=6,tl=None):
    # one hooked jaw of the Great Maw: a broad blade of bone curving out and back in, flesh on its inner face, teeth down both edges
    root=np.array(root,float);out=unit(out);fwd=unit(fwd);t=unit(np.cross(fwd,out))
    P=Q._bez(root,out*.95+fwd*.5,-out*hook+fwd,L,segs)
    rad=[(w*(1-.55*k/segs)*(1 if k<segs else .12),th*(1-.7*k/segs)) for k in range(segs+1)]
    M.tube(P,rad,sides,lambda i,j,n,p:((LIGHT,.9+.1*(i%2)) if (p-(P[i]+P[min(i+1,segs)])/2)@out>-th*.12 else (ACC,.8+.1*(i%2))),up=out)
    tl=tl or w*.6
    for k in range(2,segs):
        if (k-2)%max(1,(segs-2)//teeth+0)!=0 and teeth<segs-2:continue
        for s in (1,-1):M.spine(P[k]+t*s*rad[k][0]*.85,-out+t*s*.5,-out+fwd*.3,tl*(1-.04*k),tl*.2,LIGHT,sides=4,segs=2)
    return P[-1]
def eye(M,c,r):M.blob(c,r,GLASS,sub=0,noise=0)
def banded(flesh=lambda p,n:False):
    return lambda i,j,n,p:(ACC,.84+.1*((i+j)%2)) if flesh(p,n) else ((DARK,.9) if i%2==0 else (MID,.94+.08*((i//2)%2)))
od=lambda a:np.array([math.cos(a),0,math.sin(a)])
UP=A3(0,1,0);FW=A3(0,0,1)

# ------------------------------------------------------------------ the boarding soldier (scale only)
def soldier(gun=True):
    M=Cr(1)
    for s in (-1,1):
        M.box([s*.11,.45,0],[.15,.9,.18],SUIT);M.box([s*.11,.06,.04],[.16,.12,.3],ARM,.8);M.box([s*.11,.5,.02],[.17,.22,.2],ARM)
        M.box([s*.31,1.2,.0],[.12,.5,.14],SUIT);M.box([s*.31,1.42,0],[.16,.16,.2],ARM)
    M.box([0,1.2,0],[.46,.6,.26],ARM);M.box([0,.93,0],[.4,.14,.22],SUIT);M.box([0,1.25,-.18],[.3,.4,.12],SUIT)
    M.box([0,1.67,0],[.24,.26,.26],ARM,1.05);M.box([0,1.68,.125],[.2,.1,.03],VISOR);M.box([0,1.3,.135],[.16,.1,.02],TRIM)
    if gun:
        M.box([.26,1.05,.3],[.07,.1,.62],SUIT,1.3);M.box([.26,.98,.12],[.05,.14,.07],SUIT)
        M.box([.29,1.1,.2],[.1,.34,.1],SUIT);M.box([-.2,1.1,.3],[.3,.1,.1],SUIT)
    return M

# ------------------------------------------------------------------ the defenders
@styled('brood')
def mite():
    # a bladder that grew legs: a glowing sac under three cracked bone plates on a chitin belly, THREE legs, three hooked
    # jaws round a glowing gullet, two little tines. About 0.65 m to the top of its shell.
    M=Cr(31);c=A3(0,.34,0)
    with M.part('body',c):
        M.blob([0,.31,0],.21,MID,sub=1,squash=(1.1,.62,1.25),noise=.1)
        M.blob([0,.25,.02],.17,ACC,sub=0,squash=(1,.5,1.2),noise=.1)
        with M.part('sac',[0,.4,-.05]):sac(M,[0,.42,-.06],[0,1,-.3],.2,npl=3,sub=1)
        for s in (-1,1):M.spine([s*.09,.52,-.16],[s*.4,1,-.5],[s*.2,.5,-1],.3,.032,LIGHT,sides=4,segs=4)
        for x,y in ((0,.4),(-.09,.36),(.09,.36)):eye(M,[x,y,.24],.035)
        g=A3(0,.27,.25);M.blob(g,.075,GLOW,sub=0,noise=0)
    for k,a in enumerate((90,210,330)):
        r=A3(math.cos(math.radians(a)),math.sin(math.radians(a)),0);root=g+r*.085
        with M.part('jaw%d'%k,root):M.spine(root,r+FW*.7,-r*.25+FW,.27,.036,LIGHT,sides=4,segs=4)
    for k,a in enumerate((30,150,270)):
        d=od(math.radians(a));hip=d*.17+[0,.3,0]
        with M.part('leg%d'%k,hip):
            M.leg(hip,d*.42+[0,.5,0],d*.56,.05,.016,LIGHT,sides=4,segs=6);M.blob(hip,.06,LIGHT,sub=0,noise=.1)
    return M

@styled('brood')
def spitter():
    # one of her girdle's polyps, walked off: a banded trunk on four short rib-legs webbed to it like a gown, a big acid sac
    # swelling at its throat between two bone clasps, a dark head, a long snout with a glowing three-toothed tip. About 1.5 m.
    M=Cr(32)
    M.blob([0,.5,0],.23,ACC,sub=1,squash=(1,.8,1),noise=.1)
    for k,a in enumerate((45,135,225,315)):
        d=od(math.radians(a));hip=d*.15+[0,.55,0];kn=d*.5+[0,.62,0];ft=d*.62
        with M.part('leg%d'%k,hip):
            M.leg(hip,kn,ft,.05,.02,LIGHT,sides=4,segs=6)
            M.membrane([hip,kn,(kn+ft)/2+d*.02,d*.2+[0,.2,0]],ACC,.9)
    piv=A3(0,.55,0)
    with M.part('trunk',piv):
        P=[A3(0,.5,0),A3(0,.8,.03),A3(0,1.05,.07),A3(0,1.26,.15)]
        M.tube(P,[.17,.15,.14,.12],8,banded(lambda p,n:n[2]>.5),up=(0,0,1))
        with M.part('sac',[0,.95,.14]):
            M.blob([0,.95,.24],.215,WIN,sub=2,squash=(1,1.12,.9),noise=.05)
            for s in (-1,1):M.spine([s*.17,.8,.1],[s,.3,.6],[-s*.2,.9,.8],.42,.03,LIGHT,sides=4,segs=5)
        hd=A3(0,1.33,.2);M.blob(hd,.13,DARK,sub=1,noise=.08)
        for x,y,z in ((.09,.06,.08),(-.09,.06,.08),(.11,-.02,.03),(-.11,-.02,.03)):eye(M,hd+[x,y,z],.032)
        for x,L in ((0,.42),(-.09,.32),(.09,.32)):M.spine(hd+[x,.08,-.06],[x*3,1,-.5],[x*3,.45,-1],L,.03,LIGHT,sides=4,segs=4)
        M.tube([A3(0,1.12,.3),A3(0,1.22,.3),hd+[0,-.02,.1]],[.018]*3,4,lambda i,j,n,p:(GLOW,1.0),cap0=False,cap1=False)
        with M.part('snout',hd):
            tip=M.spine(hd+[0,0,.08],[0,.35,1],[0,-.12,1],.62,.062,MID,sides=5,segs=5,r1=.035);M.blob(tip,.062,WIN,sub=1,noise=.05)
            for a in (90,210,330):
                r=A3(math.cos(math.radians(a)),math.sin(math.radians(a)),0);M.spine(tip+r*.05,r+FW,-r*.3+FW,.12,.016,LIGHT,sides=3,segs=2)
    return M

@styled('brood')
def warrior():
    # a walking Great Maw: a heavy barrel of banded chitin under overlapping mantle plates, on four pillar legs; in front a
    # glowing throat ringed by her three jaws, the top one a broad hood it turns to a blast, the two lower ones grown long:
    # its scythes. Three tines on its back, a short webbed train. About 2.1 m at the hood, 2.5 at the tines, 3.6 long.
    M=Cr(33)
    zs=[-1.5,-1.2,-.8,-.4,0,.35,.62];ys=[1.0,1.1,1.2,1.3,1.33,1.3,1.25];rx=[.12,.38,.55,.63,.63,.53,.4]
    with M.part('body',[0,1.2,-.4]):
        M.tube([[0,y,z] for y,z in zip(ys,zs)],[(r,r*.85) for r in rx],10,carapace_role(1,top=.2,bot=-.4),noise=.03)
        for k in range(4):                                                      # the mantle: four overlapping plates
            z0,z1=zs[k+1],zs[k+2];R0=rx[k+2]*1.12;y0=ys[k+2];N=6;arc=[(math.cos(a)*R0,math.sin(a)*R0*.85) for a in [math.pi*(.04+.92*j/N) for j in range(N+1)]]
            for j in range(N):
                (x0,h0),(x1,h1)=arc[j],arc[j+1];A=[x0,y0+h0,z1];B=[x1,y0+h1,z1];C=[x1*.88,y0+h1*.88-.03,z0-.12];D=[x0*.88,y0+h0*.88-.03,z0-.12]
                ax=[0,y0,(z0+z1)/2];sh=.98+.06*(k%2);M.tri(A,C,B,MID,sh,ax);M.tri(A,D,C,MID,sh,ax)
                q=lambda p:[p[0]*.95,(p[1]-y0)*.95+y0,p[2]];M.tri(q(A),q(B),q(C),DARK,.8,ax,True);M.tri(q(A),q(C),q(D),DARK,.8,ax,True)
        for z,L in ((.1,.62),(-.35,.78),(-.8,.6)):
            M.spine([0,float(np.interp(z,zs,ys))+float(np.interp(z,zs,rx))*.9,z],[0,1,-.15],[0,.8,-.75],L,.07,LIGHT,sides=5,segs=6)
            for s in (-1,1):M.spine([s*.22,float(np.interp(z,zs,ys))+float(np.interp(z,zs,rx))*.82,z],[s*.5,1,-.2],[s*.4,.7,-.8],L*.5,.04,LIGHT,sides=4,segs=4)
        ribs=[]
        for a in (-40,0,40):                                                    # the train
            d=A3(math.sin(math.radians(a)),-.25,-math.cos(math.radians(a)));P=Q._bez([0,1.02,-1.42],d+[0,.5,0],d+[0,-.45,0],.95,5);ribs.append(P)
            M.tube(P,[.04*(1-.8*k/5) for k in range(6)],4,lambda i,j,n,p:(LIGHT,.9+.1*(i%2)),cap0=False,cap1=False)
        for k in range(2):
            for i in range(4):M.membrane([ribs[k][i],ribs[k][i+1],ribs[k+1][i+1],ribs[k+1][i]],ACC,.95 if (i+k)%2 else .82)
        # the throat
        C=A3(0,1.25,.6)
        M.tube([C,C+FW*.14,C+FW*.26],[.4,.4,.44],12,lambda i,j,n,p:(MID if i else ACC,.86+.1*(j%2)),cap0=False,cap1=False)
        M.tube([C+FW*.26,C+FW*.1],[.39,.33],12,lambda i,j,n,p:(DARK,.7),cap0=False,cap1=False)
        M.blob(C+FW*.1,.3,GLOW,sub=1,squash=(1,1,.45),noise=.04)
        for k in range(9):
            a=(k+.5)/9*2*math.pi;r=A3(math.cos(a),math.sin(a),0);M.spine(C+r*.4+FW*.26,-r*.6+FW,-r+FW*.3,.16,.03,LIGHT,sides=3,segs=2)
        for a in (30,150,270):
            r=A3(math.cos(math.radians(a)),math.sin(math.radians(a)),0);M.blob(C+r*.47+FW*.2,.11,WIN,sub=1,noise=.05)
        for x in (-.2,-.1,0,.1,.2):eye(M,C+[x,.34+.04*(abs(x)<.15),.3],.04)
    C=A3(0,1.25,.6);r=A3(0,1,0);root=C+r*.38+FW*.12
    with M.part('hood',root):
        M.blob(root,.14,LIGHT,sub=0,noise=.12);jawblade(M,root,r,FW,1.15,.46,.1,teeth=4,segs=8,hook=.3,tl=.16)
    for nm,a in (('scytheL',205),('scytheR',335)):
        r=A3(math.cos(math.radians(a)),math.sin(math.radians(a)),0);root=C+r*.44+FW*.1
        with M.part(nm,root):
            M.blob(root,.17,LIGHT,sub=1,noise=.12);jawblade(M,root,r+A3(0,.25,0),FW,1.8,.2,.11,teeth=6,segs=9,hook=.42,tl=.15)
    for nm,hip,kn,ft,r0 in (('legFL',(.48,1.05,.2),(.82,.72,.36),(.74,0,.22),.17),('legFR',(-.48,1.05,.2),(-.82,.72,.36),(-.74,0,.22),.17),
                            ('legRL',(.44,1.0,-.9),(.76,.78,-1.12),(.68,0,-.94),.15),('legRR',(-.44,1.0,-.9),(-.76,.78,-1.12),(-.68,0,-.94),.15)):
        with M.part(nm,hip):
            M.leg(hip,kn,ft,r0,r0*.62,MID,sides=6,segs=6,knuckle=1.25);M.blob(hip,r0*1.25,MID,sub=0,noise=.1)
            M.blob(A3(*ft)+[0,.07,.04],r0*.85,LIGHT,sub=0,squash=(1,.6,1.3),noise=.1)
            s=1 if ft[0]>0 else -1
            for q in (-1,1):M.spine(A3(*ft)+[q*.06,.08,.12],[q*.3,.3,1],[q*.3,-.5,1],.22,.04,LIGHT,sides=3,segs=2)
    return M

@styled('brood')
def royal_guard():
    # the Queen in small, her courtier: an upright banded body leaning a little forward, a crown of tines and a spire over
    # two armoured shoulder sacs, a girdle of polyps, a three-jawed face on its breast, two long lance arms, a webbed train;
    # it walks on four ribs of its own gown, so the body glides level. About 2.3 m at the shoulder, 3.2 m at the spire.
    M=Cr(34);YS=np.linspace(1.12,2.28,10);BR=np.array([.1,.25,.31,.3,.24,.2,.24,.29,.25,.12]);ln=lambda y:.13*(y-1.2)
    S=lambda y,a,out=0.0:np.array([math.cos(a)*(float(np.interp(y,YS,BR))+out),y,ln(y)+math.sin(a)*(float(np.interp(y,YS,BR))*1.1+out)])
    with M.part('body',[0,1.25,0]):
        M.tube([[0,y,ln(y)] for y in YS],[(r,r*1.1) for r in BR],10,banded(lambda p,n:p[2]-ln(p[1])>.17 and p[1]>1.65),up=(0,0,1),noise=.02)
        gy=1.74;G=[S(gy,a,.035) for a in np.linspace(0,2*math.pi,13)]
        M.tube(G,[.034]*13,4,lambda i,j,n,p:(LIGHT,.88+.12*(i%2)),cap0=False,cap1=False)
        for k in range(6):
            a=(k+.5)/6*2*math.pi;c=S(gy,a,.05);t=M.spine(c,od(a)+UP*.2,od(a)+UP*.5,.14,.022,MID,sides=3,segs=2);M.blob(t,.035,WIN,sub=0,noise=0)
        f=S(2.0,math.pi/2,.0)+[0,0,-.02];M.blob(f,.085,GLOW,sub=1,squash=(1,1,.5),noise=0)             # its face
        for a in (90,210,330):
            r=A3(math.cos(math.radians(a)),math.sin(math.radians(a)),0);M.spine(f+r*.09,r+FW*.8,-r*.3+FW,.25,.032,LIGHT,sides=4,segs=4)
        for x,y in ((0,.2),(-.08,.17),(.08,.17),(-.15,.11),(.15,.11)):eye(M,f+[x,y,-.03-abs(x)*.3],.028)
        for s in (-1,1):                                                         # the shoulder sacs, clasped
            c=A3(s*.3,2.2,ln(2.2)-.02);n=unit([s*.75,.7,0.05]);sac(M,c,n,.16,npl=4,sub=1)
            for q in (-1,1):M.spine(c-n*.08+[0,-.03,q*.17],[0,.2,q]+n,n-[0,0,q*.7],.25,.026,LIGHT,sides=4,segs=4)
        top=A3(0,2.3,ln(2.3));M.blob(top,.12,LIGHT,sub=0,squash=(1,.7,1),noise=.12)
        M.spine(top,[0,1,.15],[0,1,-.12],.92,.06,LIGHT,sides=6,segs=7)                                  # the spire
        for a,L in ((270,.62),(215,.5),(325,.5),(160,.36),(20,.36),(90,.22)):
            o=od(math.radians(a));M.spine(top+o*.1,o*.9+UP,o*-.1+UP+[0,0,-.1],L,.04,LIGHT,sides=4,segs=5)
        ribs=[]                                                                  # the train: five webbed ribs trailing behind
        for a in (205,237,270,303,335):
            o=od(math.radians(a));P=Q._bez(S(1.3,math.radians(a))-o*.03,o-UP*.2,o*.75+[0,-1.2/1.25,-.2],1.5,7);ribs.append(P)
            M.tube(P,[.036*(1-.8*k/7) for k in range(8)],4,lambda i,j,n,p:(LIGHT,.9+.1*(i%2)),cap0=False,cap1=False)
        for k in range(4):
            for i in range(6):M.membrane([ribs[k][i],ribs[k][i+1],ribs[k+1][i+1],ribs[k+1][i]],ACC,.95 if (i+k)%2 else .82)
    for nm,s in (('armL',1),('armR',-1)):
        sh=A3(s*.27,2.02,ln(2.0)+.1);el=A3(s*.5,1.62,.42)
        with M.part(nm,sh):
            M.blob(sh,.075,LIGHT,sub=0,noise=.1);M.leg(sh,(sh+el)/2+[s*.1,.0,-.05],el,.05,.04,MID,sides=5,segs=4,knuckle=1)
            with M.part(nm.replace('arm','lance'),el):
                M.blob(el,.07,LIGHT,sub=0,noise=.1);d=unit([-s*.05,-.62,.78]);P=[el+d*t for t in np.linspace(0,1.55,7)]
                M.tube(P,[(.035,.05),(.05,.1),(.045,.1),(.04,.09),(.03,.07),(.02,.04),(.004,.008)],6,lambda i,j,n,p:(LIGHT,.86+.14*((i+j)%2)),up=(s,0,0))
                for t in (.35,.6,.85):M.spine(el+d*t+[0,-.03,-.05],[0,-1,-.6],[0,-.6,.4],.12,.022,LIGHT,sides=3,segs=2)
    for k,a in enumerate((52,128,232,308)):
        d=od(math.radians(a));hip=d*.2+[0,1.22,0];kn=d*.46+[0,.68,0];ft=d*.4
        with M.part('leg%d'%k,hip):
            M.blob(hip,.07,LIGHT,sub=0,noise=.1);M.leg(hip,kn,ft,.062,.026,LIGHT,sides=5,segs=6,knuckle=1.5)
            M.spine(ft+[0,.03,0],d+[0,.2,0],d-[0,.6,0],.14,.03,LIGHT,sides=3,segs=2)
    return M

# ------------------------------------------------------------------ the Queen on foot
YF=-.78          # the chamber floor, in the ship model's units (her body is built in tools/queen.py's frame, then scaled)
HEART_K=12.0/(1.26-YF)
@styled('brood')
def queen_heart():
    # The living heart of the ship: the same crowned figure as the hull she wears (four armoured sacs between tall tines and
    # a spire, the three-jawed Great Maw on her breast, a girdle of twelve spitters, birthing mouths round her hips), but her
    # gown is rooted: nine bone ribs run out and down into the chamber floor, webbed between, open at the front over her
    # HEART, a glowing sac in a cage of ribs at her foot. Two acid cisterns swell at her sides; cords tie her to the ceiling.
    # She cannot walk: she turns at the waist, leans, and strikes with her jaws. 12 m to the spire, about 13 m across the gown.
    M=Cr(77);S=Q.S;zc=Q.zc;rxq=Q.rx
    def skin(i,j,n,p):
        if p[1]<-.4 or (p[2]-zc(p[1])>.3 and -.35<p[1]<.06):return(ACC,.84+.1*((i+j)%2))
        return(DARK,.9) if i%2==0 else (MID,.94+.08*((i//2)%2))
    yy=np.linspace(Q.YS[0],Q.YS[-1],23)
    M.tube([[0,y,zc(y)] for y in yy],[(Q.rx(y),Q.rz(y)) for y in yy],20,skin,noise=.015,up=(0,0,1))
    for k,a0 in enumerate([math.radians(a) for a in (163,206,249,291,334,377)]):                         # her mantle
        sp=math.radians(40);NA,NY=3,3;yb=lambda j:-.2+.13*abs(j-NA/2)/(NA/2)
        G=[[S(Q.GIRDLE_Y-.02+(yb(j)-Q.GIRDLE_Y+.02)*i/NY,a0+sp*j/NA,1.04+.05*i/NY) for j in range(NA+1)] for i in range(NY+1)]
        for i in range(NY):
            for j in range(NA):
                A,B,C,D=G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j];ax=[0,A[1],zc(A[1])];sh=.95+.07*((i+k)%2)
                M.tri(A,B,C,MID,sh,ref=ax);M.tri(A,C,D,MID,sh,ref=ax)
                q=lambda p:np.array([p[0]*.965,p[1],zc(p[1])+(p[2]-zc(p[1]))*.965])
                M.tri(q(A),q(B),q(C),DARK,.8,ref=ax,inward=True);M.tri(q(A),q(C),q(D),DARK,.8,ref=ax,inward=True)
    # ---- the crown
    for a in Q.BLADDER_A+[math.radians(v) for v in (0,180,270)]:
        Y=np.linspace(Q.GIRDLE_Y,.5,7);M.tube([S(y,a,1.03) for y in Y],[.034]*7,5,lambda i,j,n,p:(LIGHT,.9+.1*((i+j)%2)),up=od(a))
    for k,a in enumerate(Q.BLADDER_A):
        c=np.array([math.cos(a)*.37,Q.CROWN_Y,zc(Q.CROWN_Y)+math.sin(a)*.4]);n=unit(od(a)*.72+UP*.7)
        with M.part('sac%d'%k,c):
            sac(M,c,n,Q.BLADDER_R,npl=5,sub=2,NA=3,NT=4)
        for q in (-1,1):
            t=unit(np.cross(n,UP));b=c-n*Q.BLADDER_R*.5+t*q*Q.BLADDER_R*1.12-UP*.03;M.spine(b,t*q*.8+n,n-t*q*.75,Q.BLADDER_R*1.55,.03,LIGHT,sides=5,segs=6)
    for a,h in ((math.radians(270),.8),(0,.64),(math.pi,.64),(math.radians(90),.42)):
        o=od(a);M.spine(S(.46,a),o*.95+UP,o*-.12+UP+np.array([0,0,-.12]),h,.066,LIGHT,sides=6,segs=8)
        for q in (-1,1):
            b=a+q*.2;o2=od(b);M.spine(S(.43,b),o2*1.1+UP,o2*.2+UP+np.array([0,0,-.1]),h*.5,.036,LIGHT,sides=5,segs=6)
    M.blob([0,.61,zc(.61)],.13,LIGHT,sub=1,squash=(1,.7,1),noise=.12)
    M.spine([0,.61,zc(.61)],[0,1,.2],[0,1,-.2],.66,.075,LIGHT,sides=7,segs=9)
    for k in range(5):
        a=k/5*2*math.pi+.4;o=od(a);M.spine([o[0]*.08,.62,zc(.61)+o[2]*.08],o*.9+UP,o*.25+UP,.24,.03,LIGHT,sides=4,segs=4)
    b=S(.27,math.pi/2,1.0)
    for k in range(7):a=k/7*2*math.pi;eye(M,b+[math.cos(a)*.075,math.sin(a)*.045,-.005],.03)
    for s in (-1,1):
        b2=S(.24,math.pi/2-s*.55,1.0)
        for k in range(4):a=k/4*2*math.pi;eye(M,b2+[math.cos(a)*.04,math.sin(a)*.024,0],.022)
    # ---- the girdle of spitters
    G=[S(Q.GIRDLE_Y,a,1.0,.06) for a in np.linspace(0,2*math.pi,25)]
    M.tube(G,[.04]*25,5,lambda i,j,n,p:(LIGHT,.88+.12*(i%2)),cap0=False,cap1=False)
    for k in range(12):
        a=(k+.5)/12*2*math.pi;c=S(Q.GIRDLE_Y,a,1.0,.07);M.blob(c,.07,LIGHT,sub=0,noise=.1)
        with M.part('spit%d'%k,c):
            M.blob(c+od(a)*.03,.07,DARK,sub=0);t=M.spine(c+od(a)*.03,od(a)+UP*.12,od(a)+UP*.12,.2,.036,MID,sides=4,segs=3);M.blob(t,.045,WIN,sub=1,noise=0)
    # ---- the Great Maw
    c=Q.MAW_C;z=FW;mz=[.3,.45,.56,.62];mr=[.19,.2,.22,.245]
    M.tube([c+z*v for v in mz],mr,14,lambda i,j,n,p:(ACC if i<2 else MID,.86+.1*(j%2)),cap0=False,cap1=False,noise=.02)
    M.tube([c+z*v for v in mz[::-1]],[r*.88 for r in mr[::-1]],14,lambda i,j,n,p:(DARK,.7),cap0=False,cap1=False)
    with M.part('throat',c+z*.5):                                              # the glow in her throat (in the game: her heart, bare in the last phase)
        M.blob(c+z*.5,.18,WIN,sub=2,squash=(1,1,.5),noise=.04);M.blob(c+z*.585,.1,GLOW,sub=1,squash=(1,1,.5),noise=.04)
    for k in range(12):
        a=(k+.5)/12*2*math.pi;r=np.array([math.cos(a),math.sin(a),0]);M.spine(c+r*.22+z*.62,-r*.6+z,-r+z*.35,.1,.02,LIGHT,sides=4,segs=2)
    for k,a in enumerate(Q.JAW_A):
        r=np.array([math.cos(a),math.sin(a),0.])
        with M.part('jaw%d'%k,c+r*.2+z*.56):Q.jaw(M,c,a,L=.56 if k==0 else .5)
    for k,a in enumerate(Q.JAW_A):
        a2=a+math.pi/3;r=np.array([math.cos(a2),math.sin(a2),0]);n0=c+r*.275+z*.56
        M.blob(n0,.082,WIN,sub=1,squash=(1,1,1.2),noise=.05)
        M.tube([n0,c+r*.25+z*.45,c+r*.23+z*.36],[.02,.018,.016],4,lambda i,j,n,p:(GLOW,1.0),cap0=False,cap1=False)
    for s in (1,-1):
        P=[c+np.array([s*.19,.12,.44]),S(.0,math.pi/2-s*.7,1.03),S(.2,math.pi/2-s*.75,1.03),S(.34,math.pi/2-s*.78,1.03),S(.44,math.pi/2-s*.78,1.03)]
        M.tube(P,[.02,.018,.016,.014,.012],4,lambda i,j,n,p:(GLOW,1.0),cap0=False,cap1=False)
    # ---- the brood skirt: six birthing mouths (mites drop from them)
    K=[S(Q.SKIRT_Y,a,1.0,.0) for a in np.linspace(math.radians(128),math.radians(412),23)];kr=[(.05,.04)]+[(.1,.085)]*21+[(.05,.04)]
    M.tube(K,kr,8,lambda i,j,n,p:((MID if p[1]>Q.SKIRT_Y-.02 else DARK),.9+.08*(i%2)),noise=.03)
    for s in (1,-1):
        for k,a in enumerate([math.radians(v) for v in (-45,-5,35)]):
            a=a if s>0 else math.pi-a;n=unit(od(a)-UP*.4);cc=S(Q.SKIRT_Y,a,1.0,.0)+n*.105;n_,u,v=Q._frame(n);r=.075
            M.tube([cc-n*.06,cc+n*.03,cc+n*.06],[(r*1.2,r*1.05),(r*1.18,r),(r*.98,r*.85)],8,lambda i,j,nn,p:(DARK,.82+.08*(j%2)),cap0=False,cap1=False,up=u)
            M.blob(cc+n*.005,r*.74,WIN,sub=0,noise=.06)
            for su,sv in ((1,1),(1,-1),(-1,1),(-1,-1)):M.spine(cc+u*su*r*.85+v*sv*r*.9,n+u*su*.7+v*sv*.5,n+u*su*.1+v*sv*.2,r*1.5,r*.2,LIGHT,sides=4,segs=3)
    # ---- her root: a trunk of flesh into the floor, holdfasts spreading from it
    M.blob([0,-.52,zc(-.5)],.3,ACC,sub=2,squash=(1,.8,1),noise=.1)
    M.tube([[0,y,zc(-.5)] for y in (-.5,-.6,-.7,YF)],[.25,.24,.28,.4],12,lambda i,j,n,p:(ACC if (i+j)%3 else MID,.8+.1*(j%2)),cap0=False,cap1=False,up=(0,0,1),noise=.06)
    for k in range(9):
        a=k/9*2*math.pi+.35;o=od(a);M.spine(o*.3+[0,YF+.1,zc(-.5)],o+UP*.15,o-UP*.14,.55+.14*(k%2),.085,MID if k%2 else ACC,sides=6,segs=6,r1=.015)
    # ---- the rooted gown: nine ribs out and down into the floor round her back and flanks, webbed; open at the front
    TA=[math.radians(v) for v in np.linspace(152,388,9)];ribs=[]
    for k,a in enumerate(TA):
        o=od(a);s0=S(-.17,a,1.0,-.02);e=o*(1.0+.08*(k%2))+[0,YF-.03,zc(-.5)];C=np.array([o[0]*.78,-.2,zc(-.2)+o[2]*.78])
        P=[(1-t)**2*s0+2*(1-t)*t*C+t*t*e for t in np.linspace(0,1,11)];ribs.append(P)
        M.tube(P,[.04*(1-.45*i/10) for i in range(11)],5,lambda i,j,n,p:(LIGHT,.9+.1*((i+j)%2)),cap0=False,cap1=False)
        M.blob(P[0],.055,LIGHT,sub=0,noise=.12);M.blob(P[-1]+[0,.03,0],.07,LIGHT,sub=0,squash=(1,.6,1),noise=.15)
    for k in range(8):
        A,B=ribs[k],ribs[k+1];top=7 if k%2 else 8
        for i in range(top):M.membrane([A[i],A[i+1],B[i+1],B[i]],ACC,.95 if (i+k)%2 else .82)
        M.membrane([A[top],A[top+1],(A[top+1]+B[top+1])/2-(A[top+1]-A[top])*.8],ACC,.9);M.membrane([B[top],(A[top+1]+B[top+1])/2-(A[top+1]-A[top])*.8,B[top+1]],ACC,.9)
    # ---- her heart: a glowing sac at her foot in a cage of five ribs (the last weak point), veined to the trunk
    H=A3(0,-.56,zc(-.5)+.47)
    with M.part('heart',H):
        M.blob(H,.17,WIN,sub=2,squash=(1,1.15,1),noise=.07);M.blob(H+[0,.02,.0],.1,GLOW,sub=1,noise=.05)
    for k,x in enumerate((-.24,-.12,0,.12,.24)):
        b=A3(x*.7,-.32,zc(-.3)+.36);e=A3(x*1.25,YF,zc(-.5)+.74-.08*abs(x)/.24);C=A3(x*1.2,-.34,zc(-.5)+.78)
        P=[(1-t)**2*b+2*(1-t)*t*C+t*t*e for t in np.linspace(0,1,8)];M.tube(P,[.032]*8,4,lambda i,j,n,p:(LIGHT,.9+.1*(i%2)),cap0=False,cap1=False)
    for s in (-1,1):M.tube([H+[s*.1,-.05,-.08],H+[s*.16,-.12,-.25],A3(s*.2,-.6,zc(-.5)+.1)],[.02,.02,.02],4,lambda i,j,n,p:(GLOW,1.0),cap0=False,cap1=False)
    # ---- two acid cisterns at her flanks (they tear open to flood the chamber), banded with bone, veined to her root
    for s in (-1,1):
        cc=A3(s*.7,YF+.17,zc(-.5)+.52)
        with M.part('cistern'+('L' if s>0 else 'R'),cc):
            M.blob(cc,.2,WIN,sub=2,squash=(1,.95,1),noise=.06)
            for q in (-.5,.5):
                P=[cc+[math.cos(a)*.2*math.cos(q*.9),math.sin(a)*.195*math.cos(q*.9),q*.21] for a in np.linspace(0,2*math.pi,11)]
                M.tube(P,[.022]*11,4,lambda i,j,n,p:(LIGHT,.9+.1*(i%2)),cap0=False,cap1=False)
        M.tube([cc+[-s*.17,-.1,-.05],A3(s*.42,YF+.04,zc(-.5)+.3),A3(s*.3,YF+.08,zc(-.5)+.1)],[.03,.028,.03],5,lambda i,j,n,p:(GLOW,1.0),cap0=False,cap1=False)
    # ---- the cords that tie her to the ship
    for a,h in ((228,1.2),(270,1.3),(312,1.2)):
        o=od(math.radians(a));M.spine(S(.3,math.radians(a),1.0),o+UP*.2,o*1.0+UP*(h-.3)/1.1,1.1,.06,ACC,sides=6,segs=7,r1=.045)
    M.scale(HEART_K,(0,YF,0))
    return M
QUEEN_POSES={
 'acid':{'jaw0':[('r',(1,0,0),-30)],'jaw1':[('r',(-.5,.866,0),30)],'jaw2':[('r',(-.5,-.866,0),-30)]},
}

# ------------------------------------------------------------------ her insides
def _creep(M,x0,x1,z0,z1,n=1.0,seed=3,hole=None,y=lambda x,z:0.0):
    # a creep floor: lumpy flesh in two tones with dark seams and small glowing pustules
    rng=np.random.default_rng(seed);nx=max(2,int((x1-x0)/n));nz=max(2,int((z1-z0)/n))
    X=np.linspace(x0,x1,nx+1);Z=np.linspace(z0,z1,nz+1);Hh=rng.random((nx+1,nz+1))*.14
    P=lambda i,j:np.array([X[i],y(X[i],Z[j])+Hh[i,j],Z[j]])
    for i in range(nx):
        for j in range(nz):
            cx,cz=(X[i]+X[i+1])/2,(Z[j]+Z[j+1])/2
            if hole and hole(cx,cz):continue
            q=rng.random();ro=DARK if q<.1 else ACC;sh=.55+.3*rng.random() if ro==ACC else 1.6
            M.tri(P(i,j),P(i,j+1),P(i+1,j+1),ro,sh);M.tri(P(i,j),P(i+1,j+1),P(i+1,j),ro,sh*.93)
            if q>.94:M.blob([cx,y(cx,cz)+.1,cz],.09,WIN,sub=0,noise=0)
def _rib_arch(M,z,w,h,r=.16,lean=0.0):
    # one rib of the gullet: a bone arch from floor to floor, knuckles at its feet
    P=[np.array([math.cos(a)*w,max(0,math.sin(a))*h,z+lean*math.sin(a)]) for a in np.linspace(-.12,math.pi+.12,15)]
    M.tube(P,[r*(1.25-.35*math.sin(a)) for a in np.linspace(0,math.pi,15)],5,lambda i,j,n,p:(LIGHT,.86+.14*((i+j)%2)),cap0=False,cap1=False)
    for s in (-1,1):M.blob([s*w,.12,z],r*1.9,LIGHT,sub=0,squash=(1,.8,1),noise=.15)
def _wall(M,z0,z1,w,h,a0,a1,n=5,k=0):
    # the skin between two ribs: banded chitin low, thin flesh high, a glowing vein through it (seen from inside)
    A=np.linspace(a0,a1,n+1);P=lambda a,z:np.array([math.cos(a)*w*1.03,math.sin(a)*h*1.03,z])
    for i in range(n):
        ro,sh=((DARK,1.8) if i%2==0 else (MID,1.15)) if i<3 else (ACC,.62+.12*((i+k)%2))
        M.tri(P(A[i],z0),P(A[i+1],z0),P(A[i+1],z1),ro,sh);M.tri(P(A[i],z0),P(A[i+1],z1),P(A[i],z1),ro,sh*.92)
def cover_stump(M,x,z,h=1.0,r=.55,seed=1):
    # cover: a cyst mound ringed by rib stumps (what a Spitter holds behind)
    M.blob([x,h*.35,z],r,MID,sub=1,squash=(1,h*.9/r,1),noise=.12)
    for k in range(4):
        a=k*1.6+seed;M.spine([x+math.cos(a)*r*.6,.1,z+math.sin(a)*r*.6],[math.cos(a)*.3,1,math.sin(a)*.3],[-math.cos(a)*.2,1,-math.sin(a)*.2],h*(1+.2*(k%2)),.09,LIGHT,sides=4,segs=3)
    M.blob([x,h*.8,z],.12,WIN,sub=0)
@styled('brood')
def corridor(L=16.0,w=2.6,h=3.9):
    # a gullet: a creep floor, a bone rib every 2 m, skin between the ribs on the far side (the near side is cut away), sacs
    # hung from the ribs for light, a spine along the roof, rib-stump cover
    M=Cr(41);_creep(M,-w,w,0,L,.65,5)
    zs=np.arange(0,L+.1,2.0)
    for k,z in enumerate(zs):
        _rib_arch(M,z,w,h)
        if k<len(zs)-1:
            _wall(M,z,z+2,w,h,math.radians(88),math.radians(178),6,k)
            if k%2==0:
                c=A3(-w*.72,h*.62,z+1);M.blob(c,.2,WIN,sub=1,noise=.06);M.tube([c+[0,.15,0],c+[-.1,.6,0]],[.035,.03],4,lambda i,j,n,p:(ACC,.8),cap0=False,cap1=False)
            M.tube([A3(-w*1.0,1.5+.25*math.sin(k),z),A3(-w*1.0,1.7+.25*math.cos(k*2),z+1),A3(-w*1.0,1.5+.25*math.sin(k+1),z+2)],[.045]*3,4,lambda i,j,n,p:(GLOW,1.0),cap0=False,cap1=False)
    M.tube([[0,h+.02,z] for z in zs],[.2]*len(zs),5,lambda i,j,n,p:(LIGHT,.8+.15*(i%2)))
    return M
@styled('brood')
def door(state='closed',w=1.7,h=3.3):
    # a membrane door in its rib frame: taut skin in three lobes that meet at a pucker (the Maw's three-fold seam), veined
    # with glow. state: 'closed' · 'cut' (the torch: a burned slot traced down it, edges glowing) · 'blown' (charges: torn
    # to ragged flaps, the frame's knuckles cracked)
    M=Cr(42);_rib_arch(M,0,w,h,r=.2)
    for s in (-1,1):M.spine([s*w*.98,h*.5,0],[s*.2,1,.5],[-s*.5,.6,.9],.7,.08,LIGHT,sides=4,segs=4)
    c=A3(0,h*.45,0);NR,NA=6,24;rng=np.random.default_rng(7)
    def edge(a):                                  # the frame's inner line along direction a from the pucker
        d=A3(math.cos(a),math.sin(a),0);t=1.0
        for _ in range(40):
            p=c+d*t
            if p[1]<=0.02 or (p[0]/(w*.97))**2+(max(p[1],0)/(h*.97))**2>=1:break
            t+=.06
        return t
    E=[edge(j/NA*2*math.pi) for j in range(NA)]
    P=lambda i,j:c+A3(math.cos(j%NA/NA*2*math.pi),math.sin(j%NA/NA*2*math.pi),0)*E[j%NA]*(i/NR)+[0,0,.05*math.sin(i/NR*math.pi)]
    def gone(p):
        if state=='cut':return abs(p[0]-.05)<.52 and .25<p[1]<2.25
        if state=='blown':return ((p[0])/1.25)**2+((p[1]-1.5)/1.55)**2<1+.25*math.sin(math.atan2(p[1]-1.5,p[0])*5)
        return False
    for i in range(NR):
        for j in range(NA):
            A,B,C,D=P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j);m=(A+B+C+D)/4
            if gone(m):continue
            seam=j%8==0;ro=DARK if seam else ACC;sh=1.5 if seam else .62+.22*((i+j)%2)+.1*(i/NR)
            near=state!='closed' and any(gone(m+A3(dx,dy,0)) for dx,dy in ((.17,0),(-.17,0),(0,.17),(0,-.17)))
            if near:ro,sh=(GLOW,1.0) if state=='cut' else (DARK,1.2)
            M.tri(A,B,C,ro,sh);M.tri(A,C,D,ro,sh*.93)
    if state!='blown':
        M.blob(c+[0,0,.06],.16,ACC,sub=1,squash=(1,1,.5),noise=.1)
        for k in range(3):
            a=k/3*2*math.pi+math.pi/6;M.tube([c+A3(math.cos(a),math.sin(a),0)*E[int(a/(2*math.pi)*NA)%NA]*t+[0,0,.07] for t in (.12,.4,.7,.95)],[.03,.026,.022,.018],4,lambda i,j,n,p:(GLOW,1.0),cap0=False,cap1=False)
    else:
        for k in range(9):
            a=k/9*2*math.pi+.3;d=A3(math.cos(a),math.sin(a),0);b=A3(d[0]*1.25,1.5+d[1]*1.55,0)
            if b[1]<.1:continue
            M.membrane([b-A3(-d[1],d[0],0)*.3,b+A3(-d[1],d[0],0)*.3,b-d*.25+[0,-.35,-.5-.3*rng.random()]],ACC,.8)
        for k in range(6):M.blob([rng.uniform(-1.2,1.2),.08,-rng.uniform(.4,1.6)],.12,ACC,sub=0,noise=.3)
    return M
@styled('brood')
def acid_pool(R=5.0):
    # an acid pool in a floor of creep: a sunken glowing basin with a rim of bone knuckles, bubbles, a dripping polyp over
    # it, one rib across as a bridge (the safe way; the rest eats armour)
    M=Cr(43);rng=np.random.default_rng(4)
    rr=lambda a:2.3+.45*math.sin(a*3+.5)+.25*math.sin(a*5)
    inp=lambda x,z:math.hypot(x,z)<rr(math.atan2(z,x))*1.02
    _creep(M,-R,R,-R*.8,R*.8,.55,8,hole=inp)
    AA=np.linspace(0,2*math.pi,33)[:-1];rim=[A3(math.cos(a)*rr(a),.05,math.sin(a)*rr(a)) for a in AA]
    for k in range(32):
        A,B=rim[k],rim[(k+1)%32];a2,b2=A*[.93,1,.93]-[0,.32,0],B*[.93,1,.93]-[0,.32,0]
        M.tri(A,B,b2,ACC,.5);M.tri(A,b2,a2,ACC,.45)
        M.tri(A3(0,-.27,0),a2,b2,WIN,.82+.1*(k%2))
        if k%2==0:M.blob(A*1.04+[0,.05,0],.2+.08*rng.random(),LIGHT,sub=0,squash=(1,.7,1),noise=.2)
    for a,r in ((.6,.9),(2.2,1.4),(4.0,.7),(5.1,1.5)):
        M.tri(*[A3(math.cos(a)*r+math.cos(q)*.5,-.265,math.sin(a)*r+math.sin(q)*.5) for q in (0,2.1,4.2)],GLOW,1.0)
        M.blob([math.cos(a)*r,-.22,math.sin(a)*r],.14,GLOW,sub=1,noise=0)
    P=[A3(x,.28-.05*(x/3)**2,.5+.25*math.sin(x)) for x in np.linspace(-3.1,3.1,9)]
    M.tube(P,[(.5,.12)]*9,6,lambda i,j,n,p:(LIGHT,.8+.16*(i%2)),up=(0,1,0))
    for x in (-2.2,-.8,.8,2.2):M.spine([x,.2,.5+.25*math.sin(x)],[0,-.3,1],[0,-1,.6],.5,.06,LIGHT,sides=4,segs=3)
    cover_stump(M,-3.6,-2.6,1.1,.6,2);cover_stump(M,3.7,2.4,.9,.5,5)
    return M
@styled('brood')
def guard_pod(open_=False):
    # a Royal Guard's cell against the chamber wall: her chrysalis in small (glow through windows of thin skin between bone
    # ribs, horn petals clasping its crown); open: the petals spread, the cell dark and empty
    M=Cr(44);ys=[0,.3,.9,1.7,2.5,3.1,3.5,3.75];rr=[.5,.8,1.0,1.0,.82,.55,.3,.08]
    M.tube([[0,y,0] for y in ys],rr,10,lambda i,j,n,p:((DARK,.9) if open_ and j%2==0 and 1<=i<=4 else (WIN,.8+.2*(i%2)) if j%2==0 and 1<=i<=4 else (ACC,.8+.1*(i%2)) if i>0 else (MID,.9)),up=(0,0,1),noise=.03)
    for k in range(5):
        a=(k+.5)/5*2*math.pi;ca,sa=math.cos(a),math.sin(a);Y=np.linspace(.1,3.3,8);Rr=lambda y:float(np.interp(y,ys,rr))
        M.tube([[ca*Rr(y)*1.05,y,sa*Rr(y)*1.05] for y in Y],[.09-.04*i/7 for i in range(8)],4,lambda i,j,n,p:(LIGHT,.9+.1*(i%2)),up=(ca,0,sa))
        q=1.3 if open_ else .5;M.spine([ca*.45,3.25,sa*.45],[ca*q,1,sa*q],[ca*(q*1.6-1),1 if not open_ else .3,sa*(q*1.6-1)],.9,.08,LIGHT,sides=4,segs=4)
    return M
@styled('brood')
def chamber(flood=False,R=17.0,cut=(150,338)):
    # her chamber (the room only; the sheet stands her in it): a round floor of creep, a ring MOAT of acid round her crossed
    # by three rib bridges, four raised bone mounds (the high ground when she floods the chamber), the wall's ribs rising and
    # leaning in to a ring at the roof, skin between them, six guard pods against the wall, the cords from her back to the roof
    M=Cr(45);rng=np.random.default_rng(11);NS=40;RI,RO=8.0,9.6
    rings=[0,2.5,5,RI,RO,12,14.5,R]
    for i in range(len(rings)-1):
        r0,r1=rings[i],rings[i+1];moat=(r0==RI)
        for j in range(NS):
            a0,a1=j/NS*2*math.pi,(j+1)/NS*2*math.pi;y=-.3 if moat else 0
            A,B,C,D=[A3(math.cos(a)*r,y+(0 if moat else rng.random()*.12),math.sin(a)*r) for a,r in ((a0,r0),(a1,r0),(a1,r1),(a0,r1))]
            if moat:ro,sh=WIN,.8+.12*((j)%2)
            else:q=rng.random();ro=DARK if q<.08 else ACC;sh=1.5 if ro==DARK else .5+.3*rng.random()
            M.tri(A,B,C,ro,sh);M.tri(A,C,D,ro,sh*.94)
            if moat:
                for r in (r0,r1):
                    M.tri(A3(math.cos(a0)*r,0,math.sin(a0)*r),A3(math.cos(a1)*r,0,math.sin(a1)*r),A3(math.cos(a1)*r,-.3,math.sin(a1)*r),ACC,.4)
                    M.tri(A3(math.cos(a0)*r,0,math.sin(a0)*r),A3(math.cos(a1)*r,-.3,math.sin(a1)*r),A3(math.cos(a0)*r,-.3,math.sin(a0)*r),ACC,.4)
                    if j%2==0:M.blob([math.cos(a0)*r*(1.02 if r==r1 else .98),.1,math.sin(a0)*r*(1.02 if r==r1 else .98)],.3,LIGHT,sub=0,squash=(1,.7,1),noise=.2)
    for a in (90,210,330):                                                       # the bridges
        o=od(math.radians(a));t=A3(-o[2],0,o[0])
        for q in (-.7,0,.7):
            M.tube([o*r+t*q+[0,.2+.25*math.sin((r-RI+.6)/(RO-RI+1.2)*math.pi),0] for r in np.linspace(RI-.6,RO+.6,6)],[(.34,.14)]*6,5,lambda i,j,n,p:(LIGHT,.8+.16*((i+j)%2)),up=(0,1,0))
    for a in (45,135,225,315):                                                   # the high ground
        o=od(math.radians(a))*12.6;M.blob(o+[0,.3,0],2.0,MID,sub=2,squash=(1,.55,1),noise=.08)
        for k in range(7):
            b=k/7*2*math.pi;M.spine(o+[math.cos(b)*1.7,.2,math.sin(b)*1.7],[math.cos(b)*.4,1,math.sin(b)*.4],[-math.cos(b)*.3,1,-math.sin(b)*.3],1.5+.3*(k%2),.16,LIGHT,sides=4,segs=3)
    if flood:
        for j in range(NS):
            a0,a1=j/NS*2*math.pi,(j+1)/NS*2*math.pi
            for r0,r1 in ((0,5),(5,10),(10,13.5),(13.5,R-.2)):
                A,B,C,D=[A3(math.cos(a)*r,.75,math.sin(a)*r) for a,r in ((a0,r0),(a1,r0),(a1,r1),(a0,r1))];sh=.72+.1*((j+int(r0))%2)
                M.tri(A,B,C,WIN,sh);M.tri(A,C,D,WIN,sh)
    # the wall and roof, on the far side only
    NRib=20;H1=9.0;apex=A3(0,17.5,0)
    def rib(a):
        o=od(a);b=o*R;m=o*(R-1.2)+[0,H1,0];e=o*3.2+apex
        return [b+(m-b)*t for t in np.linspace(0,1,5)[:-1]]+[(1-t)**2*m+2*(1-t)*t*(o*(R-2.5)+[0,apex[1]-.5,0])+t*t*e for t in np.linspace(0,1,8)]
    for k in range(NRib):
        a=math.radians(k/NRib*360+9)
        deg=(math.degrees(a)-cut[0])%360
        if deg>cut[1]-cut[0]:continue
        P=rib(a);M.tube(P,[.42-.02*i for i in range(len(P))],5,lambda i,j,n,p:(LIGHT,.85+.15*((i+j)%2)),cap0=False,cap1=False)
        M.blob(P[0]+[0,.3,0],.8,LIGHT,sub=0,noise=.15)
        a2=math.radians((k+1)/NRib*360+9)
        if (math.degrees(a2)-cut[0])%360<=cut[1]-cut[0]:
            Q2=rib(a2)
            for i in range(len(P)-1):
                ro,sh=((DARK,1.8) if i%2==0 else (MID,1.0)) if i<3 else (ACC,.42+.08*((i+k)%2))
                A,B,C,D=P[i]*[1.02,1,1.02],Q2[i]*[1.02,1,1.02],Q2[i+1]*[1.02,1,1.02],P[i+1]*[1.02,1,1.02];M.tri(A,B,C,ro,sh);M.tri(A,C,D,ro,sh*.93)
            if k%2==0:M.blob((P[3]+Q2[3])/2*[.97,1,.97],.55,WIN,sub=1,noise=.05)
    M.tube([apex+od(a)*3.2 for a in np.linspace(0,2*math.pi,17)],[.5]*17,5,lambda i,j,n,p:(LIGHT,.85+.15*(i%2)),cap0=False,cap1=False)
    M.blob(apex+[0,.4,0],2.4,ACC,sub=2,squash=(1,.5,1),noise=.1)
    return M
POD_A=(170,200,232,262,292,322)
