# Driftgate Planetfall: the economy ships, one of each for Halcyon, Varkesh, Ostrova and the Freehold line (preview, not in the
# model pack yet), 22 Dec 2026. Matt: a Bulk Freighter, a Salvage ship and a Mining barge, "renders for each faction as well
# (unbound do not need any of them nor do Brood)".
#   BULK FREIGHTER, the biggest hold in the game, four of the heaviest guard drones: Roc, Stronghold, Megalith, Overland.
#   SALVAGE SHIP, a salvage laser, two arms that unfold and tractor emitters: Skua, Pincer, Reliquary, Gleaner.
#   MINING BARGE, ore hoppers, a refinery, container drones, mining drones and guards: Skimmer, Anvil, Crucible, Sluice.
# A ship is a list of rigid parts, as in battleforms.py: {n name, p parent, v pivot, m moves, M mesh}; a move is
# ('r',axis,deg0,deg1,t0,t1) about the pivot or ('s',(x,y,z),t0,t1). t runs from 0 (under way: arms folded, drones racked) to 1
# (working). Nose +z, up +y. Usage: python3 econships.py OUT.json (the viewer's data).
import base64,json,math,os,sys
import numpy as np
_d=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[_d,os.path.dirname(_d)]
from mdlcheck import zlift
from hulls import LENS,HEX,DIA,hex_role,cbox,drivebox,loft_top,vanes
from freehold import (Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,ring,on_hull,tube,PI,C,pod_role,band,seams,collar,
    canopy,slab,nacelle,lamp)

class Ship:
    def __init__(s,key,name,cls,fac,size):s.key,s.name,s.cls,s.fac,s.size,s.parts=key,name,cls,fac,size,[]
    def part(s,n,p=None,v=(0,0,0),m=(),seed=1):
        M=Mesh(seed);s.parts.append(dict(n=n,p=p,v=tuple(float(x) for x in v),m=list(m),M=M));return M
ease=lambda x:x*x*(3-2*x)
def rotm(ax,deg):
    a=math.radians(deg);x,y,z=np.array(ax,float)/np.linalg.norm(ax);c,s=math.cos(a),math.sin(a);k=1-c
    return np.array([[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]])
def pose(ship,t):
    W={}
    for q in ship.parts:
        A=np.eye(4);v=np.array(q['v'],float)
        for m in q['m']:
            t0,t1=m[-2:];k=ease(min(1,max(0,(t-t0)/(t1-t0))));B=np.eye(4)
            if m[0]=='r':R=rotm(m[1],m[2]+(m[3]-m[2])*k);B[:3,:3]=R;B[:3,3]=v-R@v
            elif m[0]=='g':g=max(k,1e-3);B[:3,:3]*=g;B[:3,3]=v*(1-g)
            else:B[:3,3]=np.array(m[1],float)*k
            A=A@B
        W[q['n']]=(W[q['p']] if q['p'] else np.eye(4))@A
    return W
SHIPS=[]
def ship(key,name,cls,fac,size):
    def deco(fn):
        def g():
            old=Mesh.style;Mesh.style='halcyon' if fac=='freehold' else fac
            try:S=Ship(key,name,cls,fac,size);fn(S);return S
            finally:Mesh.style=old
        SHIPS.append(g);return g
    return deco

# ------------------------------------------------------------------ shared shapes
def sup(w,h,dy=0,dx=0,n=2.7,N=20):
    f=lambda v:math.copysign(abs(v)**(2/n),v)
    return [(dx+w*f(math.cos(a)),dy+h*f(math.sin(a))) for a in (np.arange(N)+.5)/N*2*PI]
def suprole(i,j,N=20):return (MID,.85) if i<0 else ((LIGHT,1.0) if j<N//2 else (MID,.95))
def capsule(M,x,y,z0,z1,w,h=None,role=LIGHT,ends=1.0,N=18):
    # a smooth cargo pod: rounded both ends
    h=h or w;e=min(w,h)*1.1*ends;st=[(z0,.12),(z0+e*.12,.45),(z0+e*.4,.78),(z0+e,1),(z1-e,1),(z1-e*.4,.8),(z1-e*.12,.48),(z1,.14)]
    loft(M,[(z,sup(w*k,h*k,y,x,2.3,N)) for z,k in st],lambda i,j:(role,.95) if i<0 else ((role,1.0) if j<N//2 else ((MID if role==LIGHT else role),.92)))
def hoop(M,x,y,z,w,h=None,l=.02,role=ACC,g=1.03,N=18):
    h=h or w;loft(M,[(z-l/2,sup(w*g,h*g,y,x,2.3,N)),(z+l/2,sup(w*g,h*g,y,x,2.3,N))],(role,.95))
def foil(M,secs,f,role=LIGHT,sh=.98,edge=None):
    # a thin aerofoil wing skinned through sections (s, lead, trail, thickness); f(s,c,h) puts a point in space
    S_=[[np.array(f(s,a+(b-a)*k,h*t),float) for k,h in ((0,0),(.14,.42),(.5,.5),(1,0),(.5,-.5),(.14,-.42))] for s,a,b,t in secs]
    for A,B in zip(S_,S_[1:]):
        ref=(sum(A)+sum(B))/12
        for j in range(6):
            k=(j+1)%6;ro=edge if edge is not None and j in (0,5) else role;q=sh*(1,1,.96,.82,.84,.86)[j]
            M.tri(A[j],A[k],B[k],ro,q,ref=ref);M.tri(A[j],B[k],B[j],ro,q,ref=ref)
    ref=(sum(S_[0])+sum(S_[-1]))/12
    for e in (S_[0],S_[-1]):
        m=sum(e)/6
        for j in range(6):M.tri(m,e[j],e[(j+1)%6],role,sh*.85,ref=ref)
def crate(M,c,s,role=MID,ribs=5,sh=1.0,frame=DARK):
    # a freight container: corner posts, corrugated sides, doors at the front
    (x,y,z),(w,h,l)=c,s;box(M,c,(w*.94,h*.94,l*.98),role,sh=sh)
    for sx in (1,-1):
        for sy in (1,-1):box(M,(x+sx*w*.46,y+sy*h*.46,z),(w*.08,h*.08,l),frame,sh=1.2)
    for k in range(ribs):
        q=z+((k+.5)/ribs-.5)*l*.9;box(M,(x,y,q),(w*.985,h*.8,l*.45/ribs),role,sh=sh*.9);box(M,(x,y+h*.475,q),(w*.8,h*.03,l*.45/ribs),role,sh=sh*1.05)
    for dz in (l*.49,-l*.49):
        for dx in (-.12,.12):box(M,(x+dx*w,y,z+dz),(w*.03,h*.8,l*.03),frame,sh=1.3)
def ore(M,c,s,n,seed=3,r=.05):
    # a heap of broken rock in a hopper of size s=(w,l) centred on c
    g=np.random.default_rng(seed)
    for k in range(n):
        x,z=(g.random(2)-.5)*np.array(s);h=(1-(2*x/s[0])**2)*(1-(2*z/s[1])**2)
        M.blob((c[0]+x*.9,c[1]+h*r*1.2,c[2]+z*.9),r*(.7+.6*g.random()),DARK if k%3 else MID,sub=1,squash=(1,.8,1.1),noise=.5)
def pd(M,p,s,k=1.0,z=1):
    # a small point-defence turret standing on p: s=1 up, -1 down
    x,y,q=p;V=lambda a,b,c:(x+a*k,y+s*b*k,q+z*c*k);n=8 if Mesh.style=='varkesh' else 6 if Mesh.style=='ostrova' else 16
    M.tube([V(0,-.02,0),V(0,.02,0)],[.062*k]*2,n,lambda i,j,a,b:(MID,.95),up=(1,0,0));ring(M,V(0,.018,0),.056*k,.007*k,ACC,seg=n,sides=4,axis='y')
    M.blob(V(0,.045,0),.047*k,LIGHT,sub=1,squash=(1,.9,1.1),noise=0)
    for sx in (1,-1):M.tube([V(sx*.018,.055,.03),V(sx*.018,.075,.15)],[.0095*k]*2,7,lambda i,j,a,b:(DARK,1.35))
def lensrole(i,j,n=16):
    if i<0:return MID,.9
    return (LIGHT,(1.0,1.03,1.05,1.06,1.06,1.05,1.03,1.0)[j*8//(n//2)]) if j<n//2 else (MID,.93)
def bell(M,p,r,l=.12,sides=20):
    x,y,z=p;M.tube([(x,y,z+l),(x,y,z+l*.55),(x,y,z)],[r*.82,r*1.0,r*1.08],sides,lambda i,j,n,q:(MID,.95),cap0=False,cap1=False);ring(M,(x,y,z+l*.5),r*1.05,r*.08,ACC,seg=sides+4,sides=5);M.vent((x,y,z),r)
def dr(i,j):return (LIGHT,1.0) if j in (0,1) else (MID,.92)
def prism(M,c,w,h,z0,z1,tip=.12,role=None,sh=1.0):
    # an Ostrova hold: a long faceted crystal casket, pointed at both ends
    x,y=c;loft(M,[(z0,DIA(.01,.01,x,y)),(z0+tip,DIA(w,h,x,y)),(z1-tip,DIA(w,h,x,y)),(z1,DIA(.01,.01,x,y))],(lambda i,j:(role,sh*(1,.92,.84,.9)[j])) if role is not None else dr)

# ------------------------------------------------------------------ drones, one set per design line
def gdrone(S,n,par,at,to,k,t0=.15,t1=.85):
    # a super-heavy guard drone: twin guns and armour round a drive
    f=S.fac;M=S.part(n,par,at,[('s',to,t0,t1)],41);x,y,z=at;P=lambda a,b,c:(x+a*k,y+b*k,z+c*k)
    if f=='varkesh':
        cbox(M,P(0,0,0),(.1*k,.075*k,.17*k),MID,(.7,.7),1.0);box(M,P(0,.04,0),(.05*k,.015*k,.1*k),ACC);cbox(M,P(0,0,-.095),(.075*k,.055*k,.03*k),DARK,sh=1.1);box(M,P(0,0,-.112),(.05*k,.03*k,.006*k),GLOW)
        for sx in (1,-1):cbox(M,P(sx*.075,0,-.01),(.04*k,.055*k,.13*k),DARK,(.9,.9),1.3);box(M,P(sx*.098,0,-.01),(.012*k,.07*k,.09*k),ACC,sh=.9)
    elif f=='ostrova':
        loft(M,[(z-.1*k,DIA(.02*k,.02*k,x,y)),(z,DIA(.055*k,.045*k,x,y)),(z+.12*k,DIA(.006*k,.006*k,x,y))],dr);ring(M,P(0,0,-.01),.085*k,.012*k,ACC,seg=18,sides=5);M.blob(P(0,0,-.1),.022*k,GLOW,sub=1,noise=0)
        for sx in (1,-1):M.blob(P(sx*.085,0,0),.026*k,GLASS,sub=1,squash=(1,1,2),noise=0)
    else:
        M.blob(P(0,0,0),.055*k,LIGHT,sub=2,squash=(1,.8,1.6),noise=0);M.blob(P(0,.022,.035),.03*k,GLASS,sub=1,squash=(1,.8,1.4),noise=0);M.tube([P(0,0,-.06),P(0,0,-.105)],[.036*k,.032*k],12,lambda i,j,a,b:(DARK,1.1));M.blob(P(0,0,-.1),.026*k,GLOW,sub=1,squash=(1,1,.6),noise=0)
        for sx in (1,-1):capsule(M,x+sx*.075*k,y,z-.07*k,z+.06*k,.022*k,role=ACC,N=10);M.tube([P(sx*.03,0,0),P(sx*.075,0,0)],[.012*k]*2,6,lambda i,j,a,b:(DARK,1.2))
    for sx in (1,-1):
        for dy in (.012,-.012):M.tube([P(sx*.075,dy,.04),P(sx*.075,dy,.15)],[.008*k]*2,6,lambda i,j,a,b:(DARK,1.4))
def cdrone(S,n,par,at,to,k,t0=.1,t1=.9):
    # a cargo drone: a tractor frame with four thrusters clamped over a freight container; no weapons
    M=S.part(n,par,at,[('s',to,t0,t1)],42);x,y,z=at;P=lambda a,b,c:(x+a*k,y+b*k,z+c*k);f=S.fac
    if f=='halcyon':capsule(M,x,y,z-.15*k,z+.15*k,.075*k,.068*k,LIGHT,.7,16);[hoop(M,x,y,z+q*k,.075*k,.068*k,.014*k,N=16) for q in (-.06,.06)]
    elif f=='ostrova':prism(M,(x,y),.085*k,.075*k,z-.17*k,z+.17*k,.06*k,ACC,.85)
    else:crate(M,P(0,0,0),(.15*k,.125*k,.3*k),ACC if f=='freehold' else MID,4,.95 if f=='freehold' else 1.1,DARK if f=='freehold' else ACC)
    cbox(M,P(0,.086,-.0),(.07*k,.04*k,.24*k),DARK,(.8,.8),1.25);M.blob(P(0,.1,.1),.026*k,GLASS,sub=1,squash=(1,.8,1.3),noise=0)
    for sx in (1,-1):
        for q in (.1,-.1):
            M.tube([P(0,.088,q),P(sx*.115,.088,q)],[.012*k]*2,6,lambda i,j,a,b:(DARK,1.3));M.tube([P(sx*.115,.088,q-.045),P(sx*.115,.088,q+.04)],[.026*k,.021*k],10,lambda i,j,a,b:(MID,1.05));M.blob(P(sx*.115,.088,q-.043),.02*k,GLOW,sub=1,squash=(1,1,.5),noise=0)
def mdrone(S,n,par,at,to,k,t0=.05,t1=.8):
    # a mining drone: one eye, one cutting laser, a hopper
    M=S.part(n,par,at,[('s',to,t0,t1)],43);x,y,z=at;P=lambda a,b,c:(x+a*k,y+b*k,z+c*k)
    if S.fac=='varkesh':cbox(M,P(0,0,-.01),(.08*k,.07*k,.11*k),MID,(.7,.7),1.0)
    elif S.fac=='ostrova':loft(M,[(z-.07*k,DIA(.02*k,.02*k,x,y)),(z,DIA(.05*k,.045*k,x,y)),(z+.07*k,DIA(.018*k,.018*k,x,y))],dr)
    else:M.blob(P(0,0,-.005),.045*k,LIGHT,sub=2,squash=(1,.9,1.3),noise=0)
    M.tube([P(0,-.005,.04),P(0,-.005,.11)],[.014*k,.009*k],8,lambda i,j,a,b:(DARK,1.3));M.blob(P(0,-.005,.112),.012*k,WIN,sub=1,noise=0);cbox(M,P(0,-.045,-.015),(.05*k,.03*k,.07*k),ACC,sh=.9);M.blob(P(0,0,-.068),.022*k,GLOW,sub=1,squash=(1,1,.5),noise=0)

# ------------------------------------------------------------------ the salvage gear
def salv_laser(M,b,L,r):
    # a cutting laser: a finned housing, an open lens cage and a wide lit lens; nothing like a gun
    b=np.array(b,float);Z=lambda t:b+[0,0,L*t];n=8 if Mesh.style=='varkesh' else 6 if Mesh.style=='ostrova' else 16
    M.tube([Z(0),Z(.1),Z(.5),Z(.58)],[r*1.3,r*1.6,r*1.6,r*1.1],n,lambda i,j,a,p:(MID,1.0))
    for t in (.16,.26,.36,.46):ring(M,Z(t),r*1.62,r*.2,DARK if t!=.26 else ACC,seg=n+4,sides=4)
    M.tube([Z(.56),Z(.82)],[r*.75,r*.65],n,lambda i,j,a,p:(DARK,1.2));ring(M,Z(1),r*1.35,r*.2,MID,seg=n+8,sides=5)
    for k in range(4):a=(k+.5)*PI/2;o=np.array([math.cos(a),math.sin(a),0]);M.tube([Z(.55)+o*r*1.0,Z(1)+o*r*1.35],[r*.16]*2,5,lambda i,j,a_,p:(MID,.9))
    M.blob(tuple(Z(.93)),r*1.05,WIN,sub=2,squash=(1,1,.5),noise=0)
def tractor(M,p,d,r):
    # a mini tractor emitter: a shallow dish facing d with a lit node held over it
    p=np.array(p,float);d=np.array(d,float);d/=np.linalg.norm(d)
    M.tube([p-d*r*.5,p,p+d*r*.35],[r*.45,r*.7,r*1.15],14,lambda i,j,a,q:(MID,.95),cap1=False);M.tube([p+d*r*.12,p+d*r*.14],[r*.9]*2,14,lambda i,j,a,q:(DARK,1.0));M.blob(tuple(p+d*r*.62),r*.34,WIN,sub=1,noise=0);M.tube([p,p+d*r*.6],[r*.1]*2,5,lambda i,j,a,q:(MID,.9))
def arm(S,par,sx,base,L1,L2,r,drop,open1=38,open2=-72,claw=1.0,dy=0.0):
    # a two-joint arm, built stretched out ahead and folded back along the flank: shoulder, elbow, then a claw of three
    # fingers. The forearm hangs drop below the upper arm so the two lie side by side when folded.
    f=S.fac;sd='R' if sx>0 else 'L';b=np.array(base,float);e=b+[0,0,L1];w=e+[0,-drop,L2]
    U=S.part('up'+sd,par,b,[('r',(0,1,0),sx*178,sx*open1,.3,1)],51);F=S.part('fore'+sd,'up'+sd,e,[('r',(0,1,0),-sx*178,sx*open2,0,.6)],52)
    def knuckle(M,c,rr,h):
        c=np.array(c,float);n=8 if f=='varkesh' else 6 if f=='ostrova' else 18
        M.tube([c-[0,h/2,0],c+[0,h/2,0]],[rr]*2,n,lambda i,j,a,p:(MID,1.0),up=(1,0,0))
        for s in (1,-1):ring(M,c+[0,s*h/2,0],rr*.8,rr*.14,ACC,seg=n+4,sides=4,axis='y');M.tube([c+[0,s*h*.45,0],c+[0,s*(h/2+rr*.2),0]],[rr*.35]*2,6,lambda i,j,a,p:(DARK,1.3),up=(1,0,0))
    def beam(M,a,z,ra,rb):
        a,z=np.array(a,float),np.array(z,float);L=z[2]-a[2]
        if f=='varkesh':
            cbox(M,(a+z)/2,(ra*1.7,ra*1.9,L),MID,(rb/ra,rb/ra),1.0,.3);cbox(M,(a+z)/2+[0,0,L*.05],(ra*1.95,ra*1.0,L*.4),ACC,(.95,.95),.95)
            for s in (1,-1):M.tube([a+[s*ra*.6,ra*1.15,L*.12],a+[s*ra*.5,ra*1.05,L*.75]],[ra*.24,ra*.17],8,lambda i,j,q,p:(DARK,1.35))
        elif f=='ostrova':
            M.tube([a,a+[0,0,L*.35],z],[ra*.6,ra*1.15,rb*.7],6,lambda i,j,q,p:(LIGHT if j%2 else MID,1.0));ring(M,a+[0,0,L*.35],ra*1.25,ra*.2,ACC,seg=12,sides=4)
        elif f=='halcyon':
            M.tube([a,a+[0,0,L*.2],a+[0,0,L*.7],z],[ra*.8,ra*1.1,ra*.9,rb*.8],14,lambda i,j,q,p:(LIGHT,1.0));hz=a+[0,0,L*.3];ring(M,hz,ra*1.08,ra*.12,ACC,seg=18,sides=4)
        else:
            for s in (1,-1):M.tube([a+[0,s*ra*.62,0],z+[0,s*rb*.45,0]],[ra*.34,rb*.34],8,lambda i,j,q,p:(LIGHT,.95))
            for k in range(5):q=a+(z-a)*(k+.5)/5;s=1 if k%2 else -1;M.tube([q+[0,s*ra*.6,-L*.08],q+[0,-s*ra*.55,L*.08]],[ra*.16]*2,5,lambda i,j,o,p:(MID,.9))
            M.tube([a+[0,ra*1.25,L*.1],a+[0,ra*.95,L*.55]],[ra*.3,ra*.3],8,lambda i,j,q,p:(ACC,.95));M.tube([a+[0,ra*.95,L*.5],a+[0,ra*.6,L*.86]],[ra*.15]*2,6,lambda i,j,q,p:(DARK,1.5))
    knuckle(U,b,r*1.7,r*3.0);beam(U,b,e,r*1.25,r);knuckle(U,e,r*1.35,r*2.4);U.tube([e,e-[0,drop,0]],[r*.7]*2,8,lambda i,j,a,p:(DARK,1.2),up=(1,0,0))
    knuckle(F,e-[0,drop,0],r*1.25,r*2.0);beam(F,e-[0,drop,0],w,r,r*.75)
    F.tube([w-[0,0,r*.6],w+[0,0,r*.9]],[r*1.05,r*1.25],8 if f=='varkesh' else 12,lambda i,j,a,p:(DARK,1.25));ring(F,w+[0,0,r*.3],r*1.2,r*.2,ACC,seg=16,sides=4)
    for k in range(3):
        a=k/3*2*PI+PI/2;o=np.array([math.cos(a),math.sin(a),0]);ax=np.cross([0,0,1],o);pv=w+o*r*.8+[0,0,r*.8];q=claw*r
        G=S.part(f'fin{sd}{k}','fore'+sd,pv,[('r',tuple(ax),-4,34,.7,1)],53)
        ro=LIGHT if f in ('halcyon','freehold') else MID if f=='varkesh' else WIN
        G.tube([pv,pv+o*q*1.0+[0,0,q*1.6],pv+o*q*.8+[0,0,q*3.2],pv-o*q*.35+[0,0,q*4.6]],[q*.5,q*.55,q*.4,q*.05],4 if f=='varkesh' else 6,lambda i,j,b_,p:(ro,1.0 if j%2 else .9));G.blob(tuple(pv),q*.6,DARK,sub=1,noise=0)

# ================================================================== BULK FREIGHTERS
@ship('roc','Roc','Bulk Freighter','halcyon',160)
def roc(S):
    # a great bird carrying its freight under one broad wing: a lens-section back, a long neck to a glassed bridge, ten smooth pods
    M=S.part('hull',seed=101)
    H=[(-1.42,LENS(.24,.17,.1,16)),(-1.15,LENS(.38,.25,.1,16)),(-.5,LENS(.44,.3,.11,16)),(.35,LENS(.41,.28,.11,16)),(.8,LENS(.29,.21,.1,16)),(1.08,LENS(.18,.145,.09,16)),(1.32,LENS(.165,.135,.075,16)),(1.56,LENS(.1,.075,.045,16)),(1.7,LENS(.02,.016,.03,16))]
    loft(M,H,lensrole);M.blob((0,.165,1.32),.12,GLASS,sub=3,squash=(.98,.55,1.7),noise=0)
    for z in (1.0,.94,.88):band(M,H,z-.014,z+.014,ACC,.95)
    for k in range(5):on_hull(M,H,-1.02+k*.33,-.78+k*.33,.2,.014,DARK,1.2);on_hull(M,H,-1.0+k*.33,-.91+k*.33,.17,.022,LIGHT,.92);on_hull(M,H,-.89+k*.33,-.8+k*.33,.17,.022,ACC,.92)
    for k in range(9):
        for sx in (1,-1):lamp(M,(sx*(.425-.0*k),.13,-.95+k*.15),.011)
    for sx in (1,-1):
        # the wing: broad, gently drooped, its pods slung beneath
        w=lambda s,c,h:(sx*s,.13-.16*(s/1.0)**2+h,c)
        foil(M,[(.16,.62,-1.16,.13),(.5,.4,-1.14,.12),(.85,.06,-1.12,.09),(1.16,-.3,-1.14,.05),(1.32,-.66,-1.18,.02)],w,LIGHT,1.0,edge=None)
        foil(M,[(.5,.42,.24,.14),(.85,.08,-.11,.11),(1.15,-.27,-.42,.065)],w,ACC,.95)
        for x,z0,z1,w_ in ((.24,-1.2,.74,.21),(.655,-1.3,.42,.195),(1.02,-1.3,-.06,.16)):
            y=-.19-.16*x*x
            capsule(M,x*sx,y,z0,z1,w_,w_*1.02);n=6 if x<.8 else 4
            for k in range(n):hoop(M,x*sx,y,z0+(z1-z0)*(k+.8)/(n+.6),w_,w_*1.02,.022)
            for q in (.25,.7):zz=z0+(z1-z0)*q;M.tube([(sx*x,y+.05,zz),(sx*x,.09-.16*x*x,zz)],[(.05,.03)]*2,8,lambda i,j,n,p:(DARK,1.2),up=(1,0,0))
            lamp(M,(sx*x,y,z1+.0),.014)
        foil(M,[(0,-1.02,-1.42,.05),(.24,-1.22,-1.5,.035),(.46,-1.42,-1.58,.014)],lambda s,c,h:(sx*(.22+s*.5+h),.2+s*.85,c),ACC,.95)
        M.tube([(sx*.27,.09,-1.1),(sx*.27,.09,-1.36),(sx*.27,.09,-1.46)],[.09,.115,.1],18,lambda i,j,n,p:(MID,1.0));bell(M,(sx*.27,.09,-1.58),.1,.14)
    bell(M,(0,.12,-1.6),.15,.2,24)
    pd(M,(0,loft_top(H,.62),.62),1,1.15);pd(M,(0,-.07,.98),-1,1.1)
    for k,(x,z) in enumerate(((.66,-.35),(-.66,-.35),(.62,-.82),(-.62,-.82))):
        M.tube([(x,.06,z),(x,.155,z)],[.1,.09],14,lambda i,j,n,p:(DARK,1.2),up=(1,0,0));ring(M,(x,.155,z),.09,.008,WIN,seg=20,sides=4,axis='y')
        gdrone(S,f'g{k}','hull',(x,.2,z),(.32*np.sign(x)+(x*.3),.42 if z>-.5 else .3,.72 if z>-.5 else -.2),1.0)

@ship('stronghold','Stronghold','Bulk Freighter','varkesh',160)
def stronghold(S):
    # a rolling fortress: a chisel prow with a slit bridge, armoured freight blocks clamped in frames, a keep of a stern
    M=S.part('hull',seed=102);H=[(.86,HEX(.36,.3)),(1.12,HEX(.35,.29)),(1.36,HEX(.27,.2,-.05)),(1.62,HEX(.15,.07,-.12))]
    loft(M,H,hex_role);on_hull(M,H,1.17,1.3,.12,.03,GLASS);on_hull(M,H,1.1,1.17,.19,.05,ACC,.95)
    for sx in (1,-1):
        plate(M,[(sx*.05,loft_top(H,1.34)+.008,1.34),(sx*.13,loft_top(H,1.34)+.004,1.34),(sx*.075,loft_top(H,1.56)+.004,1.57),(sx*.03,loft_top(H,1.56)+.008,1.57)],.03,ACC)
        cbox(M,(sx*.35,-.02,1.06),(.12,.34,.4),MID,(.7,.8),1.0);cbox(M,(sx*.415,-.02,1.02),(.03,.2,.24),DARK,sh=1.25)
        for k in range(3):box(M,(sx*.41,.13-.0*k,.93+k*.07),(.02,.03,.03),WIN)
    cbox(M,(0,.0,-.2),(.16,.62,2.3),DARK,sh=1.15);cbox(M,(0,.33,-.2),(.2,.07,2.16),MID,sh=.95)                      # the keel wall down the middle
    n=5
    for i in range(n):
        z=.66-i*.385
        for sx in (1,-1):
            for y in (.155,-.165):
                cbox(M,(sx*.285,y,z),(.38,.29,.335),MID,sh=(.96 if (i+(y>0))%2 else 1.08),ch=.16);cbox(M,(sx*.47,y,z),(.035,.2,.24),DARK,sh=1.3)
                if (i*2+(y>0)+(sx>0))%3==0:cbox(M,(sx*.48,y,z),(.03,.12,.17),ACC,sh=.95)
                else:
                    for q in (-.07,0,.07):box(M,(sx*.483,y,z+q),(.02,.17,.025),MID,sh=.85)
            cbox(M,(sx*.285,.312,z),(.24,.03,.2),ACC if i%2==0 else DARK,sh=.95 if i%2==0 else 1.25)
    for i in range(n+1):                                                                                                # clamp frames between the blocks
        z=.85-i*.385
        for sx in (1,-1):
            cbox(M,(sx*.505,0,z),(.06,.7,.055),DARK,sh=1.35);cbox(M,(sx*.27,.345,z),(.5,.055,.06),DARK,sh=1.35);cbox(M,(sx*.27,-.345,z),(.5,.055,.06),DARK,sh=1.2);cbox(M,(sx*.505,.33,z),(.09,.09,.08),ACC,sh=.95)
    cbox(M,(0,0,-1.27),(1.0,.72,.24),MID,sh=1.0,ch=.25);cbox(M,(0,0,-1.27),(1.03,.74,.05),ACC,sh=.95,ch=.25)
    cbox(M,(0,.42,-1.2),(.46,.2,.3),MID,(.8,.8),1.05);cbox(M,(0,.555,-1.2),(.26,.1,.2),DARK,(.85,.8),1.3);box(M,(0,.45,-1.045),(.3,.03,.02),WIN)
    for sx in (1,-1):
        for y in (.17,-.17):drivebox(M,(sx*.31,y,-1.44),(.3,.28,.2),-1.6,.105)
        plate(M,[(sx*.42,.28,-1.18),(sx*.56,.58,-1.36),(sx*.56,.58,-1.52),(sx*.42,.28,-1.4)],.05,MID);plate(M,[(sx*.525,.505,-1.315),(sx*.563,.585,-1.36),(sx*.563,.585,-1.52),(sx*.525,.505,-1.485)],.062,ACC,.95)
    vanes(M,(0,0,-1.385),.2,.5,6,.06);M.tube([(.12,.6,-1.24),(.12,.86,-1.26)],[.012,.006],5,lambda i,j,n,p:(DARK,1.4));lamp(M,(.12,.87,-1.26),.014)
    pd(M,(0,.605,-1.2),1,1.3);pd(M,(0,-.31,1.0),-1,1.2)
    for k,(sx,z) in enumerate(((1,.27),(-1,.27),(1,-.5),(-1,-.5))):
        cbox(M,(sx*.27,.375,z),(.2,.05,.24),DARK,sh=1.2);box(M,(sx*.27,.402,z),(.14,.006,.18),GLOW,sh=.7)
        gdrone(S,f'g{k}','hull',(sx*.27,.444,z),(sx*(.62 if z>0 else .75),.26,.62 if z>0 else -.12),1.15)

@ship('megalith','Megalith','Bulk Freighter','ostrova',160)
def megalith(S):
    # a procession of crystal caskets round a long spire, held in three reactor halos
    M=S.part('hull',seed=103)
    loft(M,[(-1.5,DIA(.05,.05)),(-1.25,DIA(.15,.15)),(-.2,DIA(.13,.13)),(.75,DIA(.14,.14)),(1.02,DIA(.215,.2)),(1.3,DIA(.15,.14)),(1.66,DIA(.03,.03)),(1.9,DIA(.004,.004))],dr)
    M.blob((0,.15,1.08),.12,GLASS,sub=2,squash=(.95,.7,2.0),noise=0)
    for z,r in ((1.48,.115),(1.6,.085),(1.7,.055)):ring(M,(0,0,z),r,.012,ACC,seg=20,sides=5)
    for sx in (1,-1):foil(M,[(.12,1.12,.86,.05),(.36,.98,.8,.03),(.52,.8,.72,.01)],lambda s,c,h:(sx*s,h-.0,c),LIGHT,.98)
    R=.56
    for i,z in enumerate((.58,-.24,-1.04)):
        ring(M,(0,0,z),R,.042,ACC,seg=44,sides=8);ring(M,(0,0,z),R-.062,.011,WIN,seg=44,sides=5)
        for k in range(4):
            a=k*PI/2;o=np.array([math.cos(a),math.sin(a),0]);M.tube([o*.1+[0,0,z],o*(R+.02)+[0,0,z]],[.036,.026],6,lambda i,j,n,p:(LIGHT,.95));M.blob(tuple(o*(R+.03)+[0,0,z]),.062,GLASS,sub=1,squash=(1,1,1.7),noise=0)
    for k in range(4):                                                                                                    # the caskets: four rows, two long, on the diagonals
        a=k*PI/2+PI/4;x,y=math.cos(a)*.335,math.sin(a)*.335
        for z0,z1 in ((-.22,.76),(-1.2,-.26)):
            c=.19;P=lambda q:[(x+math.cos(t)*c*q,y+math.sin(t)*c*q) for t in (np.arange(6)+.5)/6*2*PI+a]
            loft(M,[(z0,P(.3)),(z0+.1,P(1)),(z1-.1,P(1)),(z1,P(.3))],lambda i,j:(LIGHT if j in (0,5) else MID,(1.02,.95,.88,.84,.9,1.0)[j]) if i>=0 else (WIN,.9))
            for q in (.24,.5,.76):zz=z0+(z1-z0)*q;loft(M,[(zz-.016,P(1.035)),(zz+.016,P(1.035))],(DARK,1.35) if q!=.5 else (ACC,.95))
            u=np.array([math.cos(a),math.sin(a),0]);v=np.array([-u[1],u[0],0]);f_=np.array([x,y,0])+u*c*.875                 # a violet pane let into the outer face
            for s0,s1 in ((.3,.44),(.56,.7)):A,B=z0+(z1-z0)*s0,z0+(z1-z0)*s1;plate(M,[f_+v*.05+[0,0,A],f_-v*.05+[0,0,A],f_-v*.05+[0,0,B],f_+v*.05+[0,0,B]],.014,WIN,.85)
    for k in range(3):
        a=PI/2+k*2*PI/3;o=(math.cos(a)*.15,math.sin(a)*.15)
        loft(M,[(-1.52,DIA(.09,.09,*o)),(-1.36,DIA(.115,.115,*o)),(-1.0,DIA(.05,.05,*o))],dr);M.vent((o[0],o[1],-1.58),.085,.1);ring(M,(*o,-1.42),.12,.013,ACC,seg=18,sides=5)
    foil(M,[(.52,-.98,-1.3,.04),(.78,-1.14,-1.42,.026),(1.0,-1.34,-1.5,.008)],lambda s,c,h:(h,s,c),MID,1.0)
    for sx in (1,-1):foil(M,[(.52,-.98,-1.3,.04),(.76,-1.14,-1.42,.026),(.95,-1.34,-1.5,.008)],lambda s,c,h:(sx*s*.92,-s*.32+h,c),MID,1.0)
    pd(M,(0,.185,.86),1,1.1);pd(M,(0,-.18,1.0),-1,1.1)
    for k in range(4):
        a=k*PI/2;o=np.array([math.cos(a),math.sin(a),0]);at=o*.37+[0,0,.2]
        M.tube([o*.11+[0,0,.2],o*.28+[0,0,.2]],[.02,.03],6,lambda i,j,n,p:(MID,1.0));gdrone(S,f'g{k}','hull',at,tuple(o*(.62 if k%2==0 else .42)+[0,0,.55 if k%2==0 else .25]),1.0)

@ship('overland','Overland','Bulk Freighter','freehold',160)
def overland(S):
    # freight first: a round-nosed command section and an engine house joined by one slim backbone, the containers hanging
    # openly on it in two rows a side, held by light frames (Matt, after a bare truss and then a full hull: "less structure")
    M=S.part('hull',seed=104);N=24
    ro=lambda i,j:(MID,.85) if i<0 else ((LIGHT,1.0) if j<N//2 else (MID,.98))
    H=[(.78,sup(.4,.34,0,0,2.7,N)),(.98,sup(.44,.37,0,0,2.7,N)),(1.16,sup(.4,.335,-.01,0,2.6,N)),(1.36,sup(.31,.26,-.04,0,2.4,N)),(1.53,sup(.19,.165,-.075,0,2.2,N)),(1.62,sup(.08,.07,-.09,0,2.0,N))]
    loft(M,H,ro);band(M,H,.84,.92,ACC,.95);band(M,H,1.1,1.115,DARK,1.2)
    cbox(M,(0,.32,1.08),(.4,.17,.36),LIGHT,(.82,.72),1.0,.35);cbox(M,(0,.335,1.222),(.33,.09,.1),GLASS,(.8,.8),ch=.3)
    for x in (-.11,0,.11):cbox(M,(x,.335,1.23),(.014,.108,.096),MID,(.9,.8),1.0)
    cbox(M,(0,.41,1.05),(.24,.045,.2),ACC,(.85,.8),.95);M.tube([(.13,.39,.97),(.14,.66,.92)],[.01,.006],6,lambda i,j,n,p:(LIGHT,.9));lamp(M,(.14,.67,.92),.014)
    for sx in (1,-1):
        for k in range(3):lamp(M,(sx*(.385-.045*k),.03,1.19+k*.07),.013)
        lamp(M,(sx*.1,-.115,1.565),.024);cbox(M,(sx*.435,-.02,1.0),(.05,.28,.14),DARK,(.9,.9),1.2);cbox(M,(sx*.45,-.02,1.0),(.035,.21,.09),ACC,(.9,.9),.95)
        M.tube([(sx*.22,-.27,.98),(sx*.22,-.29,1.36)],[.045,.042],10,lambda i,j,n,p:(MID,1.0));ring(M,(sx*.22,-.29,1.35),.042,.012,ACC,seg=16,sides=5)
    # the backbone: a slim spine over the containers and a keel beam under them
    B=[(-1.16,sup(.15,.075,.345,0,3,N)),(.86,sup(.15,.075,.345,0,3,N))];loft(M,B,ro);cbox(M,(0,0,-.14),(.1,.62,2.0),DARK,sh=1.15);cbox(M,(0,-.31,-.14),(.24,.05,2.0),MID,sh=1.0)
    zs=np.linspace(.7,-1.02,6);cols=[ACC,LIGHT,MID,LIGHT,MID,ACC,LIGHT,MID,LIGHT,ACC];l=abs(zs[1]-zs[0])*.87;q=0
    for i in range(5):
        z=(zs[i]+zs[i+1])/2;on_hull(M,B,z-.11,z+.11,.075,.012,DARK if i in (1,3) else ACC,1.1 if i in (1,3) else .95)
        for sx in (1,-1):
            for x in (.195,.475):
                for y in (.135,-.14):crate(M,(sx*x,y,z),(.265,.255,l),cols[(q*3+i)%10],4,1.0);q+=1
    for z in zs:                                                                                                            # light frames: a strap over, a strap under and a post each side
        for sx in (1,-1):
            cbox(M,(sx*.625,0,z),(.03,.56,.035),MID,sh=1.05);cbox(M,(sx*.32,.283,z),(.62,.028,.035),MID,sh=1.05);cbox(M,(sx*.32,-.288,z),(.62,.028,.035),MID,sh=1.0)
            for y in (.27,-.275):cbox(M,(sx*.622,y,z),(.05,.05,.055),ACC,sh=.95)
    # the engine house
    Q=[(-1.4,sup(.32,.26,0,0,2.7,N)),(-1.3,sup(.4,.33,0,0,2.7,N)),(-1.14,sup(.43,.35,0,0,2.7,N)),(-1.05,sup(.4,.33,0,0,2.7,N))];loft(M,Q,ro);band(M,Q,-1.24,-1.18,ACC,.95)
    for sx in (1,-1):
        for y in (.135,-.14):collar(M,-1.6,-1.34,.13,4,sx*.17,y)
        M.tube([(sx*.36,0,-1.2),(sx*.6,0,-1.2)],[(.05,.1)]*2,10,lambda i,j,n,p:(MID,1.0),up=(0,0,1));nacelle(M,(sx*.63,0,-1.28),.15,.56,4)
        slab(M,[(-1.06,0),(-1.36,0),(-1.5,.36),(-1.3,.36)],lambda p:(sx*(.26+p[1]*.3),.3+p[1],p[0]),.04,LIGHT,1.0,.016)
        slab(M,[(-1.193,.2),(-1.438,.2),(-1.486,.364),(-1.3,.364)],lambda p:(sx*(.26+p[1]*.3),.3+p[1],p[0]),.05,ACC,.95,.016)
    pd(M,(0,.335,-1.2),1,1.3);pd(M,(0,-.325,1.02),-1,1.25)
    for k,(sx,z) in enumerate(((1,.184),(-1,.184),(1,-.504),(-1,-.504))):
        cbox(M,(sx*.36,.302,z),(.2,.04,.26),DARK,(.95,.95),1.25);gdrone(S,f'g{k}','hull',(sx*.36,.368,z),(sx*(.62 if z>0 else .75),.3,.62 if z>0 else -.12),1.2)

# ================================================================== SALVAGE SHIPS
@ship('skua','Skua','Salvage ship','halcyon',70)
def skua(S):
    # a hunched sea bird: a split beak round the cutting laser, folded arms for legs, an open cradle between its wings
    M=S.part('hull',seed=201)
    H=[(-.98,LENS(.19,.14,.05,16)),(-.72,LENS(.29,.2,.05,16)),(-.2,LENS(.34,.25,.05,16)),(.3,LENS(.3,.24,.05,16)),(.62,LENS(.2,.17,.03,16)),(.78,LENS(.13,.115,.015,16))]
    loft(M,H,lensrole);M.blob((0,.215,.4),.135,GLASS,sub=3,squash=(.98,.75,1.75),noise=0)
    for z in (.02,-.06,-.14):band(M,H,z-.016,z+.016,ACC,.95)
    for s in (1,-1):                                                                                                        # the beak
        foil(M,[(-.15,.98,.6,.05),(0,1.16,.58,.085),(.15,.98,.6,.05)],lambda q,c,h:(q,.03+s*(.115-.05*(c-.6)/.5)+h,c),LIGHT if s>0 else MID,1.0)
        M.tube([(0,.03+s*.075,1.08),(0,.03+s*.052,1.19)],[.022,.004],8,lambda i,j,n,p:(ACC,.95))
    salv_laser(M,(0,.025,.74),.3,.042)
    # the cradle: a ribbed open hold on the back with cut plates in it
    for k in range(5):z=-.26-k*.12;M.tube([(math.cos(a)*.2,.2+math.sin(a)*.24,z) for a in np.linspace(-.1,PI+.1,13)],[.018]*13,6,lambda i,j,n,p:(LIGHT,.95),cap0=False,cap1=False)
    for x,y in ((.2,.22),(-.2,.22),(.0,.44)):M.tube([(x,y,-.22),(x,y,-.78)],[.014]*2,6,lambda i,j,n,p:(ACC,.95))
    g=np.random.default_rng(5)
    for k in range(9):plate(M,[np.array([(-.5+g.random())*.2,.26+.11*g.random(),-.3-.05*k])+np.array(v)@rotm(g.random(3)+.1,g.random()*160) for v in ((-.09,0,-.06),(.08,0,-.08),(.1,0,.05),(-.05,0,.08))],.018,(DARK,MID,LIGHT)[k%3],1.1)
    for sx in (1,-1):
        w=lambda s,c,h:(sx*s,.09+.34*(s-.25)-.42*max(0,s-.55)**1.0+h,c)
        foil(M,[(.2,.12,-.66,.09),(.55,-.12,-.72,.06),(.8,-.394,-.817,.038)],w,LIGHT,1.0);foil(M,[(.8,-.394,-.817,.038),(.86,-.46,-.84,.032),(1.02,-.72,-.92,.012)],w,ACC,.95)
        tractor(M,(sx*.23,-.09,.5),(sx*.35,-.25,1),.06);tractor(M,(sx*.57,.15,-.06),(sx*.2,.0,1),.055);M.tube([(sx*.57,.15,-.08),(sx*.57,.185,-.26)],[.02,.028],8,lambda i,j,n,p:(MID,.95))
        M.tube([(sx*.17,.03,-.8),(sx*.17,.03,-1.0)],[.1,.105],18,lambda i,j,n,p:(MID,1.0));bell(M,(sx*.17,.03,-1.14),.095,.15)
        foil(M,[(0,-.7,-1.0,.04),(.18,-.84,-1.06,.026),(.32,-.98,-1.12,.01)],lambda s,c,h:(sx*(.2+s*.6+h),.12+s*.9,c),ACC,.95)
        M.tube([(sx*.2,-.06,.22),(sx*.4,-.1,.22)],[.06,.05],12,lambda i,j,n,p:(MID,1.0));arm(S,'hull',sx,(sx*.42,-.1,.22),.56,.56,.034,.085)
    M.tube([(0,-.12,.3),(0,-.2,.34)],[.05,.04],10,lambda i,j,n,p:(MID,.9),up=(1,0,0));M.tube([(0,-.2,.32),(0,-.2,.5)],[.013]*2,7,lambda i,j,n,p:(DARK,1.4))

@ship('pincer','Pincer','Salvage ship','varkesh',70)
def pincer(S):
    # a wrecker with fists: a squat armoured tug, two hydraulic claws and a skip full of scrap
    M=S.part('hull',seed=202)
    H=[(-.1,HEX(.33,.25)),(.3,HEX(.33,.25)),(.56,HEX(.26,.18,-.02)),(.8,HEX(.17,.08,-.07))]
    loft(M,H,hex_role);on_hull(M,H,.36,.54,.12,.032,GLASS);on_hull(M,H,.29,.36,.17,.05,ACC,.95);box(M,(0,loft_top(H,.45)+.03,.45),(.014,.02,.18),DARK,sh=1.2)
    cbox(M,(0,-.03,-.52),(.72,.4,.86),MID,sh=1.0,ch=.2);cbox(M,(0,-.2,-.1),(.4,.13,1.1),DARK,(.8,.7),1.15)
    for sx in (1,-1):                                                                                                       # the skip's walls
        slab(M,[(-.92,.12),(-.14,.12),(-.08,.4),(-.98,.4)],lambda p:(sx*(.3+.12*(p[1]-.12)/.28),p[1],p[0]),.04,MID,.95,.012)
        for z in (-.84,-.62,-.4,-.2):cbox(M,(sx*.385,.27,z),(.05,.3,.05),DARK,sh=1.35)
        cbox(M,(sx*.42,.4,-.53),(.07,.05,.9),ACC,sh=.95);cbox(M,(sx*.375,-.03,-.55),(.06,.26,.5),DARK,sh=1.2)
        for k in range(3):cbox(M,(sx*.405,-.03,-.72+k*.17),(.03,.2,.11),ACC if k==1 else MID,sh=.95)
    slab(M,[(-.33,.12),(.33,.12),(.42,.4),(-.42,.4)],lambda p:(p[0],p[1],-.95),.04,MID,.95,.012);slab(M,[(-.33,.12),(.33,.12),(.4,.36),(-.4,.36)],lambda p:(p[0],p[1],-.11),.04,MID,.95,.012)
    box(M,(0,.21,-.53),(.56,.16,.7),DARK,sh=.9);g=np.random.default_rng(8)
    for k in range(26):
        c=np.array([(g.random()-.5)*.56,.22+.14*g.random(),-.2-.66*g.random()]);r_=rotm(g.random(3)+.1,g.random()*180);a,b=.05+.07*g.random(),.04+.06*g.random()
        plate(M,[c+np.array(v)@r_ for v in ((-a,0,-b),(a,0,-b*.7),(a*.8,0,b),(-a*.6,0,b*.9))],.03,(DARK,MID,LIGHT,DARK,ACC)[k%5],1.15)
    for k in range(5):x=(g.random()-.5)*.4;M.tube([(x,.2,-.3-.1*k),(x+.1*(g.random()-.5),.52,-.36-.1*k)],[.02,.018],6,lambda i,j,n,p:(DARK,1.4))
    salv_laser(M,(0,-.17,.62),.42,.055);cbox(M,(0,-.17,.52),(.2,.17,.26),MID,(.85,.85),1.0)
    for sx in (1,-1):
        cbox(M,(sx*.37,-.0,.12),(.18,.26,.34),MID,(.85,.85),1.05);cbox(M,(sx*.4,.0,.12),(.17,.29,.08),ACC,sh=.95)
        arm(S,'hull',sx,(sx*.58,-.02,.14),.54,.52,.052,.13,36,-70,1.15)
        tractor(M,(sx*.22,.1,.62),(sx*.15,.12,1),.055);tractor(M,(sx*.22,-.14,.57),(sx*.25,-.2,1),.055)
        for x in (.12,.29):drivebox(M,(sx*x*1.02,-.06,-1.04),(.17,.24,.2),-1.17,.066)
        plate(M,[(sx*.3,.33,-.86),(sx*.36,.6,-1.04),(sx*.36,.6,-1.16),(sx*.3,.33,-1.04)],.045,MID);plate(M,[(sx*.345,.54,-.998),(sx*.362,.605,-1.04),(sx*.362,.605,-1.16),(sx*.345,.54,-1.128)],.056,ACC,.95)
    cbox(M,(0,.27,.05),(.24,.12,.2),MID,(.8,.8),1.05);M.tube([(0,.34,.05),(0,.4,.05)],[.04,.04],8,lambda i,j,n,p:(DARK,1.3),up=(1,0,0));M.tube([(0,.39,.05),(0,.4,.3)],[.017]*2,6,lambda i,j,n,p:(DARK,1.4))
    M.tube([(-.17,.24,.0),(-.17,.62,-.03)],[.01,.006],5,lambda i,j,n,p:(DARK,1.4));lamp(M,(-.17,.63,-.03),.014)

@ship('reliquary','Reliquary','Salvage ship','ostrova',70)
def reliquary(S):
    # an archivist's grave robber: a tractor halo held before the prow, crystal-fingered arms, a glass-ribbed vault behind
    M=S.part('hull',seed=203)
    loft(M,[(-1.05,DIA(.07,.07)),(-.8,DIA(.17,.17)),(-.1,DIA(.2,.2)),(.3,DIA(.23,.22)),(.62,DIA(.13,.12)),(.8,DIA(.07,.065))],dr)
    M.blob((0,.185,.3),.115,GLASS,sub=2,squash=(.95,.75,2.0),noise=0);salv_laser(M,(0,0,.74),.36,.04)
    R=.36;ring(M,(0,0,.86),R,.03,ACC,seg=40,sides=8);ring(M,(0,0,.86),R-.046,.009,WIN,seg=40,sides=5)                     # the tractor halo
    for k in range(4):
        a=k*PI/2+PI/4;o=np.array([math.cos(a),math.sin(a),0]);M.tube([o*.13+[0,0,.42],o*R+[0,0,.86]],[.03,.018],6,lambda i,j,n,p:(LIGHT,.95));tractor(M,o*(R+.02)+[0,0,.9],(-o[0]*.25,-o[1]*.25,1),.055)
    # the vault: ribs and long panes round the aft spire, with relics glowing in it
    for k in range(6):
        a=k*PI/3+PI/6;o=np.array([math.cos(a),math.sin(a),0]);v=np.array([-o[1],o[0],0])
        M.tube([o*.16+[0,0,.12],o*.34+[0,0,-.06],o*.34+[0,0,-.62],o*.16+[0,0,-.86]],[.012,.03,.03,.012],6,lambda i,j,n,p:(LIGHT,.98))
        a2=a+PI/6;u=np.array([math.cos(a2),math.sin(a2),0]);t=np.array([-u[1],u[0],0]);c=u*.293
        for z0,z1 in ((-.1,-.32),(-.36,-.58)):plate(M,[c+t*.13+[0,0,z0],c-t*.13+[0,0,z0],c-t*.13+[0,0,z1],c+t*.13+[0,0,z1]],.014,ACC if (k+(z0<-.2))%3 else WIN,.9)
    for z in (-.06,-.34,-.62):ring(M,(0,0,z),.35,.02,MID,seg=6,sides=5);ring(M,(0,0,z),.345,.03,MID,seg=30,sides=5)
    for sx in (1,-1):
        M.tube([(sx*.16,-.02,.2),(sx*.42,-.04,.2)],[.05,.035],6,lambda i,j,n,p:(LIGHT,.95));M.blob((sx*.33,-.03,.2),.055,GLASS,sub=1,squash=(1.4,1,1),noise=0)
        arm(S,'hull',sx,(sx*.47,-.04,.2),.6,.6,.032,.085,40,-74,1.2)
        foil(M,[(.32,-.28,-.7,.05),(.6,-.52,-.86,.032),(.86,-.86,-1.0,.01)],lambda s,c,h:(sx*s,.06+.32*(s-.32)+h,c),LIGHT,.98)
        loft(M,[(-1.08,DIA(.075,.075,sx*.17,-.06)),(-.94,DIA(.1,.1,sx*.17,-.06)),(-.6,DIA(.03,.03,sx*.17,-.06))],dr);M.vent((sx*.17,-.06,-1.13),.07,.09);ring(M,(sx*.17,-.06,-.99),.105,.012,ACC,seg=18,sides=5)
    loft(M,[(-1.12,DIA(.085,.085,0,.15)),(-.96,DIA(.11,.11,0,.15)),(-.6,DIA(.03,.03,0,.15))],dr);M.vent((0,.15,-1.18),.08,.09);ring(M,(0,.15,-1.02),.115,.012,ACC,seg=18,sides=5)
    foil(M,[(.3,-.5,-.82,.045),(.55,-.72,-.94,.028),(.76,-.94,-1.04,.008)],lambda s,c,h:(h,s,c),MID,1.0)
    foil(M,[(.3,-.5,-.82,.045),(.46,-.68,-.9,.028),(.58,-.84,-.96,.008)],lambda s,c,h:(h,-s,c),MID,1.0)
    M.tube([(0,-.2,.32),(0,-.2,.56)],[.02,.01],6,lambda i,j,n,p:(MID,1.1));M.blob((0,-.19,.32),.04,GLASS,sub=1,squash=(1,1,1.6),noise=0)

@ship('gleaner','Gleaner','Salvage ship','freehold',70)
def gleaner(S):
    # a breaker's yard with engines: a bubble cab, lattice crane arms and a caged bed of scrap
    M=S.part('hull',seed=204)
    H=[(.0,C(.17)),(.08,C(.23)),(.36,C(.24)),(.56,C(.2,-.02)),(.7,C(.13,-.04)),(.78,C(.06,-.055))]
    loft(M,H,pod_role);canopy(M,H,.44,.15,(1.0,.85,1.3),3);band(M,H,.11,.17,ACC,.95);seams(M,H,(.24,))
    for k in range(4):ring(M,(0,0,.03-k*.045),.19,.018,ACC if k==0 else MID,seg=22,sides=5)
    for x in (.24,-.24):M.tube([(x,-.12,.06),(x,-.12,-.9)],[.042,.042],10,lambda i,j,n,p:(MID,1.05))
    cbox(M,(0,-.13,-.48),(.62,.07,.86),DARK,sh=1.25)
    for z in (-.1,-.29,-.48,-.67,-.86):                                                                                      # the cage
        for sx in (1,-1):M.tube([(sx*.33,-.12,z),(sx*.35,.26,z)],[.02,.018],6,lambda i,j,n,p:(ACC if abs(z+.48)<.01 else LIGHT,.95))
        M.tube([(-.33,-.105,z),(.33,-.105,z)],[.018]*2,6,lambda i,j,n,p:(MID,.95))
    for sx in (1,-1):
        for y in (.04,.15,.265):M.tube([(sx*(.338+.03*y),y,-.06),(sx*(.338+.03*y),y,-.9)],[.012 if y<.2 else .02]*2,6,lambda i,j,n,p:(MID,.95))
    g=np.random.default_rng(12)
    for k in range(34):
        c=np.array([(g.random()-.5)*.52,-.04+.28*g.random()*(1-.3*abs(k/34-.5)),-.14-.7*g.random()]);r_=rotm(g.random(3)+.1,g.random()*180);a,b=.05+.08*g.random(),.04+.07*g.random()
        plate(M,[c+np.array(v)@r_ for v in ((-a,0,-b),(a,0,-b*.7),(a*.8,0,b),(-a*.6,0,b*.9))],.026,(DARK,MID,LIGHT,MID,DARK,ACC)[k%6],1.1)
    M.tube([(.1,.1,-.2),(-.08,.2,-.55)],[.07,.07],10,lambda i,j,n,p:(MID,.8));ring(M,(.1,.1,-.2),.07,.015,DARK,seg=12,sides=4)
    salv_laser(M,(0,-.22,.36),.5,.05);M.tube([(0,-.12,.4),(0,-.22,.42)],[.06,.06],10,lambda i,j,n,p:(DARK,1.2),up=(1,0,0))
    for sx in (1,-1):
        M.tube([(sx*.17,-.02,.2),(sx*.44,.0,.2)],[.055,.05],10,lambda i,j,n,p:(DARK,1.2));ring(M,(sx*.36,.0,.2),.06,.014,ACC,seg=16,sides=4,axis='y')
        arm(S,'hull',sx,(sx*.49,.0,.2),.6,.56,.046,.12,38,-72,1.0)
        tractor(M,(sx*.2,.12,.5),(sx*.25,.15,1),.055);tractor(M,(sx*.36,.29,-.08),(sx*.1,.1,1),.06);M.tube([(sx*.35,.2,-.1),(sx*.36,.29,-.1)],[.018]*2,6,lambda i,j,n,p:(MID,.9),up=(1,0,0))
        for y in (.13,-.14):nacelle(M,(sx*.21,y,-1.02),.115,.34,3)
        slab(M,[(-.92,0),(-1.1,0),(-1.2,.26),(-1.08,.26)],lambda p:(sx*(.25+p[1]*.35),.22+p[1],p[0]),.028,ACC,.95,.012)
    M.tube([(.0,.0,-.86),(.0,.0,-.98)],[.18,.16],12,lambda i,j,n,p:(DARK,1.1));lamp(M,(.0,.19,.1),.016)
    M.tube([(-.13,.17,.12),(-.15,.45,.06)],[.008,.005],5,lambda i,j,n,p:(LIGHT,.9))

# ================================================================== MINING BARGES
def barge_drones(S,cargo,mine,guard,k=(1,1,1)):
    for i,(a,b) in enumerate(cargo):cdrone(S,f'c{i}','hull',a,b,k[0])
    for i,(a,b) in enumerate(mine):mdrone(S,f'm{i}','hull',a,b,k[1])
    for i,(a,b) in enumerate(guard):gdrone(S,f'g{i}','hull',a,b,k[2])
def pads(S,cx,y,cz,belt):
    # two landing pads let into the barge's own deck, open to space (Matt: "make the landing pads part of the ship not external
    # addons"): a sunk rim, a lit deck with clamps and guide bars, and a belt from each pad to a hopper at belt=(x,z). Each is
    # 49 m across, room for a 46 m Heavy Miner; one of the same line sets down on the right pad at work, for scale.
    M=S.parts[0]['M'];f=S.fac;sq=f=='varkesh';n=8 if sq else 6 if f=='ostrova' else 36;R=24.5*S.L/S.size*(1.04 if sq else 1.03 if n==6 else 1.0);off=PI/8 if sq else 0
    for sx in (1,-1):
        P=lambda r,h:[np.array([sx*cx+math.cos(a)*r,y+h,cz+math.sin(a)*r]) for a in np.arange(n)/n*2*PI+off]
        prof=[(R*1.08,-.05,MID,.9),(R*1.05,.022,LIGHT if not sq else MID,1.0),(R*.99,.03,ACC,.95),(R*.94,.012,DARK,1.2),(R*.0,.012,DARK,1.3)];c=np.array([sx*cx,y-.5,cz])
        for (r0,h0,_,_),(r1,h1,ro,sh) in zip(prof,prof[1:]):
            A,B=P(max(r0,1e-4),h0),P(max(r1,1e-4),h1)
            for j in range(n):k=(j+1)%n;M.tri(A[j],A[k],B[k],ro,sh,ref=c);M.tri(A[j],B[k],B[j],ro,sh,ref=c)
        for r0,r1,ro in ((R*.62,R*.67,ACC),(R*.2,R*.235,WIN)):
            A,B=P(r0,.018),P(r1,.018)
            for j in range(n):k=(j+1)%n;M.tri(A[j],A[k],B[k],ro,.95,ref=c);M.tri(A[j],B[k],B[j],ro,.95,ref=c)
        for a in (.25,.75,1.25,1.75):
            u=np.array([math.cos(a*PI),0,math.sin(a*PI)]);v=np.array([-u[2],0,u[0]]);o=np.array([sx*cx,y+.018,cz])
            plate(M,[o+u*R*.3+v*.012,o+u*R*.3-v*.012,o+u*R*.55-v*.012,o+u*R*.55+v*.012],.004,WIN,.8);w=o+u*R*.8;M.tube([w-u*.03,w+u*.03],[(.024,.02)]*2,6,lambda i,j,b,p:(ACC,.9))
        for a in np.arange(12)/12*2*PI+PI/12:lamp(M,(sx*cx+math.cos(a)*R*1.02,y+.03,cz+math.sin(a)*R*1.02),.011)
        a=np.array([sx*cx,y+.012,cz]);b=np.array([sx*belt[0],y+.012,belt[1]]);d=(b-a)/np.linalg.norm(b-a);v=np.array([-d[2],0,d[0]]);a=a+d*R*.96                  # the belt
        plate(M,[a+v*.05,a-v*.05,b-v*.05,b+v*.05],.02,DARK,1.1);k=int(np.linalg.norm(b-a)/.045)
        for q in range(k):o=a+(b-a)*(q+.5)/k+[0,.014,0];M.tube([o-v*.04,o+v*.04],[.012]*2,6,lambda i,j,b_,p:(MID,.95))
        for e in (.055,-.055):M.tube([a+v*e+[0,.014,0],b+v*e+[0,.014,0]],[.01]*2,5,lambda i,j,b_,p:(ACC,.95))
    T,r_,sh=VISITOR[f];T=T*(23*S.L/S.size);T=T+np.array([cx,y+.022-T[:,:,1].min(),cz]);away=np.array([0,1.0,.22])
    Q=S.part('miner','hull',tuple(np.array([cx,y+.2,cz])+away),[('s',tuple(-away),.35,1),('g',.3,.6)],60);Q.T+=[t+away for t in T];Q.R+=[(int(a),float(b)) for a,b in zip(r_,sh)]
class _V(dict):
    # each line's own Heavy Miner, from the game's model pack
    def __missing__(s,f):
        import gzip;from mdlcheck import pack_model;R=os.path.dirname(_d);s.idx=getattr(s,'idx',None) or json.load(open(R+'/models_idx.json'));s.blob=getattr(s,'blob',None) or gzip.decompress(base64.b64decode(open(R+'/models_gz.b64').read()))
        T,r,sh=pack_model(dict(halcyon='dz_heron',varkesh='dz_sledge',ostrova='dz_delve',freehold='dz_bedrock')[f],s.idx,s.blob);s[f]=(T,r,sh);return s[f]
VISITOR=_V()

def hopper(M,c,w,l,h,seed,style=None,n=26):
    # an open ore hopper: sloped walls round a heap of rock, a lit lip for ships coming to drop their load
    x,y,z=c
    for sx in (1,-1):slab(M,[(-l/2,0),(l/2,0),(l/2+h*.4,h),(-l/2-h*.4,h)],lambda p:(x+sx*(w/2+p[1]*.4),y+p[1],z+p[0]),.03,MID,.95,.01)
    for sz in (1,-1):slab(M,[(-w/2,0),(w/2,0),(w/2+h*.4,h),(-w/2-h*.4,h)],lambda p:(x+p[0],y+p[1],z+sz*(l/2+p[1]*.4)),.03,MID,.95,.01)
    box(M,(x,y+.01,z),(w,.02,l),DARK,sh=.8);ore(M,(x,y+h*.5,z),(w*1.05,l*1.05),n,seed,min(w,l)*.13)
    e=h*.4
    for sx in (1,-1):box(M,(x+sx*(w/2+e),y+h+.004,z),(.03,.026,l+2*e+.03),ACC,sh=.95)
    for sz in (1,-1):box(M,(x,y+h+.004,z+sz*(l/2+e)),(w+2*e,.026,.03),ACC,sh=.95)
    for sx in (1,-1):
        for sz in (1,-1):lamp(M,(x+sx*(w/2+e),y+h+.024,z+sz*(l/2+e)),.016)

@ship('skimmer','Skimmer','Mining barge','halcyon',180)
def skimmer(S):
    # a manta of a ship: broad wings that carry its landing pads, two horns either side of the ore intake, hoppers on its shoulders and the
    # refinery running down its spine in ribbed pods
    S.L=2.842
    M=S.part('hull',seed=301)
    H=[(-1.22,LENS(.17,.12,.04,16)),(-.95,LENS(.27,.19,.05,16)),(-.3,LENS(.33,.25,.06,16)),(.3,LENS(.32,.25,.07,16)),(.68,LENS(.25,.2,.08,16)),(.94,LENS(.15,.12,.08,16)),(1.08,LENS(.05,.04,.07,16))]
    loft(M,H,lensrole);M.blob((0,.2,.7),.12,GLASS,sub=3,squash=(1.0,.6,1.75),noise=0)
    for z in (.44,.38,.32):band(M,H,z-.014,z+.014,ACC,.95)
    for sx in (1,-1):
        w=lambda s,c,h:(sx*s,.05-.1*max(0,s-1.14)+h,c)
        foil(M,[(.12,.74,-1.04,.26),(.4,.66,-1.08,.21),(.78,.42,-1.08,.17),(1.14,.06,-1.04,.12)],w,LIGHT,1.0)
        foil(M,[(1.14,.06,-1.04,.12),(1.3,-.22,-1.08,.07),(1.46,-.7,-1.2,.014)],w,ACC,.95)
        # the horns that guide ships in to the intake
        L_=lambda w,h,y,n,x:[(a+x,b) for a,b in LENS(w,h,y,n)]
        G=[(.3,L_(.13,.1,.0,14,sx*.37)),(.75,L_(.11,.085,-.02,14,sx*.35)),(1.15,L_(.075,.06,-.04,14,sx*.31)),(1.42,L_(.03,.026,-.05,14,sx*.27)),(1.5,L_(.006,.006,-.05,14,sx*.26))]
        loft(M,G,lambda i,j:lensrole(i,j,14))
        for z in (.98,1.04):hoop(M,sx*(.31+(1.15-z)*.1),-.035,z,.092,.074,.018)
        for k in range(4):lamp(M,(sx*(.262-.012*k),-.03+(-.004*k),.86+k*.12),.013)
        # a hopper let into each shoulder
        hopper(M,(sx*.47,.12,.36),.17,.22,.09,7+sx,n=26)
        # refinery: a long ribbed pod each side of the spine, hot slots between the ribs
        x=sx*.2;capsule(M,x,.25,-.92,.06,.1,.09,LIGHT,1.0,16)
        for k in range(5):hoop(M,x,.25,-.74+k*.15,.1,.09,.045,MID if k%2 else ACC,1.06,16);hoop(M,x,.25,-.665+k*.15,.1,.09,.03,GLOW,1.015,16) if k<4 else None
        M.tube([(sx*.4,.16,.24),(sx*.32,.24,.14),(sx*.22,.26,.0)],[.035]*3,10,lambda i,j,n,p:(MID,1.05))
        # drives under the trailing edge, and the tails
        for x,r in ((.3,.1),(.58,.085)):M.tube([(sx*x,.02,-.7),(sx*x,.02,-1.02),(sx*x,.02,-1.12)],[r*.7,r*1.15,r],18,lambda i,j,n,p:(MID,1.02));bell(M,(sx*x,.02,-1.26),r,.16)
        foil(M,[(0,-.78,-1.12,.05),(.2,-.94,-1.2,.034),(.42,-1.14,-1.3,.012)],lambda s,c,h:(sx*(.3+s*.45+h),.1+s*.9,c),ACC,.95)
        for k in range(4):lamp(M,(sx*(1.2+.04*k),.075-.012*k,-.1-.11*k),.012)
    bell(M,(0,.04,-1.34),.13,.2,24)
    # the intake: a roller ramp running up under the nose
    cbox(M,(0,-.085,.82),(.5,.05,.56),DARK,(1,.9),1.2)
    for k in range(7):M.tube([(-.23,-.045,.6+k*.078),(.23,-.045,.6+k*.078)],[.024]*2,8,lambda i,j,n,p:(MID,.85 if j%2 else 1.0))
    pd(M,(0,loft_top(H,.12),.12),1,1.2);pd(M,(0,-.125,.1),-1,1.2)
    top=lambda s:.05
    cg=[((sx*x,top(x)+.17,z),(sx*dx,dy,dz)) for sx in (1,-1) for x,z,dx,dy,dz in ((.5,-.85,.32,.6,-.5),(.86,-.86,.5,.45,-.35))]
    for (x,y,z),_ in cg:cbox(M,(x,y-.095,z),(.12,.07,.22),DARK,sh=1.25)
    mn=[((sx*x,-.125,z),(sx*dx,dy,dz)) for sx in (1,-1) for x,z,dx,dy,dz in ((.85,-.05,.55,-.1,.9),(.85,-.35,.75,-.2,.75))]
    for (x,y,z),_ in mn:M.tube([(x,y+.1,z),(x,y+.035,z)],[.05,.035],10,lambda i,j,a,p:(DARK,1.2),up=(1,0,0))
    gd=[((sx*x,-.15,z),(sx*dx,dy,dz)) for sx in (1,-1) for x,z,dx,dy,dz in ((.5,.2,.45,-.05,.75),(.55,-.4,.6,-.35,-.1))]
    for (x,y,z),_ in gd:cbox(M,(x,-.08,z),(.09,.1,.16),DARK,sh=1.2)
    pads(S,.76,.13,-.26,(.52,.26))
    barge_drones(S,cg,mn,gd,(.95,1.0,.95))

@ship('anvil','Anvil','Mining barge','varkesh',180)
def anvil(S):
    # a flying spearhead: a jawed ore maw at the point, a narrow neck with the bridge and one great furnace, then armoured
    # shoulders flaring out round the landing deck and closing again on the drives (Matt: "not to be a square")
    S.L=2.75
    M=S.part('hull',seed=302)
    O=[(.3,.98),(.4,.72),(.5,.42),(.72,.08),(1.0,-.34),(.97,-.56),(.74,-1.0),(.5,-1.12)]                                     # half the plan, bow to stern: (x, z)
    def xat(z):
        for (x0,z0),(x1,z1) in zip(O,O[1:]):
            if z<=z0 and z>=z1:return x0+(x1-x0)*(z0-z)/(z0-z1)
        return O[0][0]
    def ringp(k,y,dz=0):
        L=[np.array([x*k,y,(z+.1)*(k*.5+.5)-.1+dz]) for x,z in O];return L+[p*np.array([-1,1,1]) for p in reversed(L)]
    lv=[(.78,-.24,DARK,1.1),(.98,-.1,MID,.92),(1.0,.0,MID,1.05),(.95,.075,MID,1.0)]
    R_=[ringp(k,y) for k,y,_,_ in lv];n=len(R_[0]);c0=np.array([0,-.05,-.15])
    for a,(A,B) in enumerate(zip(R_,R_[1:])):
        for j in range(n):
            k=(j+1)%n;m=(A[j]+A[k])/2;rf=np.array([m[0]*.3,-.05,m[2]*.5-.1]);M.tri(A[j],A[k],B[k],lv[a+1][2],lv[a+1][3],ref=rf);M.tri(A[j],B[k],B[j],lv[a+1][2],lv[a+1][3],ref=rf)
    for P,y,ro,sh in ((R_[0],-1,DARK,1.1),(R_[-1],1,DARK,1.35)):
        for j in range(n//2-1):
            q=n-1-j;rf=np.array([0,-y*9,0]);M.tri(P[j],P[j+1],P[q-1],ro,sh,ref=rf);M.tri(P[j],P[q-1],P[q],ro,sh,ref=rf)
    for sx in (1,-1):
        F=lambda p:p*np.array([sx,1,1]);mx=lambda a,b,t:a+(b-a)*t
        for i in range(1,7):                                                                                                # armour plates and ribs along each facet of the flank
            a0,a1,b0,b1=(F(R_[1][i]),F(R_[1][i+1]),F(R_[2][i]),F(R_[2][i+1]));out=np.array([sx*.012,.0,.0])
            ln=np.linalg.norm(a1-a0);u=max(1,round(ln/.24))
            for q in range(u):
                t0,t1=(q+.12)/u,(q+.88)/u;ro=ACC if i in (3,6) else MID;plate(M,[mx(a0,a1,t0)+out,mx(a0,a1,t1)+out,mx(b0,b1,t1)+out,mx(b0,b1,t0)+out],.03,ro,.95 if ro==ACC else 1.1)
            a,b=F(R_[3][i]),F(R_[3][i+1]);M.tube([a+[0,.012,0],b+[0,.012,0]],[(.026,.018)]*2,4,lambda i_,j,b_,p:(ACC if i in (3,4) else DARK,.95 if i in (3,4) else 1.4),up=(0,1,0))
        # the jaws of the maw
        slab(M,[(.7,-.19),(.7,.13),(1.24,.06),(1.42,-.08),(1.26,-.19)],lambda p:(sx*(.39-.13*(p[0]-.7)),p[1],p[0]),.13,MID,1.0,.03)
        slab(M,[(.8,-.11),(.8,.07),(1.14,.03),(1.2,-.08)],lambda p:(sx*(.465-.13*(p[0]-.7)),p[1],p[0]),.03,ACC,.95,.01)
        for k in range(4):cbox(M,(sx*(.285-.016*k),-.06,.9+k*.12),(.06,.14,.05),DARK,(.6,.6),1.4)
    cbox(M,(0,-.15,1.02),(.6,.05,.62),DARK,sh=1.2)
    for k in range(6):box(M,(0,-.12,.8+k*.09),(.5,.02,.035),MID,sh=.9)
    for z in (.86,1.05):M.tube([(-.27,-.03,z),(.27,-.03,z)],[.045,.045],8,lambda i,j,a,p:(DARK,1.3 if j%2 else 1.0))
    # the bridge keep, raked like the prow
    B=[(.34,HEX(.23,.17,.2)),(.6,HEX(.22,.15,.19)),(.8,HEX(.13,.05,.12))];loft(M,B,hex_role);on_hull(M,B,.63,.745,.11,.024,GLASS);on_hull(M,B,.57,.63,.15,.04,ACC,.95)
    M.tube([(.12,.34,.4),(.12,.6,.37)],[.012,.007],5,lambda i,j,a,p:(DARK,1.4));lamp(M,(.12,.61,.37),.015);pd(M,(0,.355,.44),1,1.2);pd(M,(0,-.23,.3),-1,1.2)
    # one great furnace behind it: sloped walls, hot louvres down both sides and across the crown
    f0=[(-.1,HEX(.27,.2,.21)),(-.02,HEX(.3,.24,.22)),(.24,HEX(.3,.24,.22)),(.32,HEX(.26,.19,.2))];loft(M,f0,hex_role);band(M,f0,.08,.14,ACC,.95)
    for k in range(4):
        z=.0+k*.062+(.03 if k>1 else 0);on_hull(M,f0,z,z+.034,.13,.012,GLOW,.95)
        for sx in (1,-1):box(M,(sx*.288,.2,z+.017),(.02,.13,.034),GLOW,sh=.95)
    for sx in (1,-1):
        hopper(M,(sx*.49,.085,.13),.15,.22,.11,9+sx,n=20);M.tube([(sx*.42,.12,.17),(sx*.28,.16,.17)],[.045,.045],8,lambda i,j,a,p:(DARK,1.2))
        for x in (.17,.45):drivebox(M,(sx*x,-.07,-1.14),(.26,.27,.22),-1.33,.09)
        plate(M,[(sx*.66,.06,-.96),(sx*.8,.46,-1.2),(sx*.8,.46,-1.36),(sx*.66,.06,-1.14)],.055,MID);plate(M,[(sx*.765,.36,-1.14),(sx*.803,.468,-1.2),(sx*.803,.468,-1.36),(sx*.765,.36,-1.305)],.068,ACC,.95)
    cbox(M,(0,.02,-1.08),(1.1,.16,.12),MID,(.9,.8),1.0);vanes(M,(0,.03,-1.14),.16,.18,4,.05)
    # haulers and guards hang under the shoulders, miners sit on the neck's flanks: the deck stays clear
    cg=[((sx*.6,-.345,z),(sx*dx,dy,dz)) for sx in (1,-1) for z,dx,dy,dz in ((-.26,.75,-.12,.1),(-.62,.6,-.3,-.35))]
    for (x,y,z),_ in cg:cbox(M,(x,-.245,z),(.1,.06,.2),DARK,sh=1.3)
    mn=[((sx*(xat(z)+.12),-.02,z),(sx*(.35 if z>.4 else .5),.15 if z>.4 else -.05,.75 if z>.4 else .6)) for sx in (1,-1) for z in (.52,.24)]
    for (x,y,z),_ in mn:cbox(M,(x-np.sign(x)*.075,-.03,z),(.08,.05,.11),DARK,sh=1.3)
    gd=[((sx*.22,-.345,z),(sx*dx,dy,dz)) for sx in (1,-1) for z,dx,dy,dz in ((.02,.6,-.2,.95),(-.45,1.15,.0,.1))]
    for (x,y,z),_ in gd:cbox(M,(x,y+.08,z),(.14,.08,.16),DARK,sh=1.25)
    pads(S,.42,.082,-.52,(.49,.03))
    barge_drones(S,cg,mn,gd,(1.0,1.0,1.0))

@ship('crucible','Crucible','Mining barge','ostrova',180)
def crucible(S):
    # a flat reactor halo: a crystal furnace burns in its forward half and the after half is floored in as the landing deck
    S.L=3.44
    M=S.part('hull',seed=303);R=1.12;Z0=-.1;ZF=.5;pt=lambda f,r=R,y=0:np.array([math.sin(math.radians(f))*r,y,math.cos(math.radians(f))*r+Z0])
    fs=np.linspace(0,360,73);M.tube([pt(f) for f in fs],[(.105,.075)]*73,8,lambda i,j,a,p:(ACC,1.0-.1*(i%2)),cap0=False,cap1=False);M.tube([pt(f,R-.135) for f in fs],[.016]*73,5,lambda i,j,a,p:(WIN,1.0),cap0=False,cap1=False)
    for f0 in (18,108,198,288):                                                                                               # pale armour along the halo between the spokes
        g=np.linspace(f0+4,f0+50,13);M.tube([pt(f,R+.05,.03) for f in g],[(.115*math.sin(PI*(i+.6)/13.2)+.01,.07*math.sin(PI*(i+.6)/13.2)+.008) for i in range(13)],6,lambda i,j,a,p:(LIGHT,1.0 if j%2 else .9))
    # the furnace: a tall double pyramid of glass and light in a cradle
    n=8;rad=lambda k:1.0 if k%2==0 else .8
    P=lambda r,y,k:np.array([math.sin(k/n*2*PI)*r*rad(k%n),y,math.cos(k/n*2*PI)*r*rad(k%n)+ZF])
    prof=[(.0,.34),(.13,.24),(.36,.06),(.34,-.06),(.16,-.2),(.0,-.32)]
    for i in range(5):
        (r0,y0),(r1,y1)=prof[i],prof[i+1]
        for k in range(n):
            ro=(WIN,.9) if i in (0,4) else (LIGHT,1.0-.07*((k+i)%2)) if i<3 else (MID,.95-.05*(k%2))
            A,B,C_,D=P(r0,y0,k),P(r0,y0,k+1),P(r1,y1,k+1),P(r1,y1,k);M.tri(A,B,C_,*ro,ref=(0,0,ZF));M.tri(A,C_,D,*ro,ref=(0,0,ZF))
    ring(M,(0,.245,ZF),.15,.014,GLOW,seg=24,sides=5,axis='y')
    for k in range(4):                                                                                                        # shards standing round the fire
        a=k*PI/2+PI/4;o=np.array([math.sin(a),0,math.cos(a)]);b=o*.24+np.array([0,.13,ZF]);M.tube([b,b+o*.03+[0,.13,0],b+o*.05+[0,.27,0]],[.018,.04,.003],5,lambda i,j,q,p:(GLASS if j%2 else WIN,1.0),up=(1,0,0))
    # the bow spire with the bridge, the stern spire with the drives, hoppers on the side spokes
    loft(M,[(.6,DIA(.1,.09)),(.82,DIA(.15,.14)),(1.14,DIA(.17,.155)),(1.46,DIA(.1,.09)),(1.76,DIA(.02,.02)),(1.92,DIA(.004,.004))],dr);M.blob((0,.12,1.2),.1,GLASS,sub=2,squash=(.95,.72,2.0),noise=0)
    for z,r in ((1.57,.095),(1.68,.065)):ring(M,(0,0,z),r,.011,ACC,seg=18,sides=5)
    loft(M,[(-1.44,DIA(.1,.1)),(-1.24,DIA(.17,.15)),(-.9,DIA(.13,.12)),(-.2,DIA(.07,.09)),(.4,DIA(.07,.08))],dr);M.vent((0,0,-1.52),.1,.1);ring(M,(0,0,-1.34),.15,.016,ACC,seg=20,sides=5)
    for sx in (1,-1):
        M.tube([(sx*.25,0,ZF),(sx*.98,0,ZF-.06)],[(.1,.05),(.12,.055)],6,lambda i,j,a,p:(LIGHT,.95))
        x0=sx*.62;W=lambda q:[(x0+math.cos(t)*q,math.sin(t)*q) for t in np.arange(6)/6*2*PI]
        for (r0,y0,ro) in ((.17,.05,0),):
            A=[np.array([x,y0,z+ZF]) for x,z in W(.15)];B=[np.array([x,y0+.13,z+ZF]) for x,z in W(.23)]
            for j in range(6):
                k=(j+1)%6;c=np.array([x0,.1,ZF]);M.tri(A[j],A[k],B[k],MID,1.0,ref=c);M.tri(A[j],B[k],B[j],MID,1.0,ref=c);d=lambda v:c+(v-c)*np.array([.88,1,.88])
                M.tri(d(A[j]),d(A[k]),d(B[k]),DARK,1.2,ref=c,inward=True);M.tri(d(A[j]),d(B[k]),d(B[j]),DARK,1.2,ref=c,inward=True);M.tri(B[j],B[k],d(B[k]),ACC,1.0,ref=c-[0,1,0]);M.tri(B[j],d(B[k]),d(B[j]),ACC,1.0,ref=c-[0,1,0])
                lamp(M,tuple(B[j]+[0,.012,0]),.015)
        ore(M,(x0,.12,ZF),(.3,.3),20,6+sx,.045)
        M.tube([(sx*.44,.12,ZF),(sx*.24,.12,ZF)],[.035,.03],6,lambda i,j,a,p:(GLASS,1))
        loft(M,[(-1.38,DIA(.08,.08,sx*.3,0)),(-1.2,DIA(.115,.115,sx*.3,0)),(-.9,DIA(.03,.03,sx*.3,0))],dr);M.vent((sx*.3,0,-1.44),.075,.09);ring(M,(sx*.3,0,-1.26),.12,.013,ACC,seg=18,sides=5);M.tube([(0,0,-1.18),(sx*.3,0,-1.18)],[.035]*2,6,lambda i,j,a,p:(MID,.95))
    foil(M,[(.05,-1.02,-1.34,.045),(.3,-1.14,-1.42,.03),(.55,-1.32,-1.5,.01)],lambda s,c,h:(h,s,c),MID,1.0);foil(M,[(.1,-.9,-1.24,.045),(.28,-1.06,-1.32,.03),(.42,-1.2,-1.38,.01)],lambda s,c,h:(h,-s,c),MID,1.0)
    pd(M,(0,.14,.92),1,1.0);pd(M,(0,-.15,1.06),-1,1.0)
    # the landing deck: the after half of the halo is floored in, from rim to rim
    for h,ro,sh in ((.045,LIGHT,.97),(-.045,MID,.85)):
        e=[np.array([math.sin(a)*(R-.06),h,math.cos(a)*(R-.06)+Z0]) for a in np.linspace(PI*.535,PI*1.465,33)];o=np.array([0,h,Z0-.45]);rf=np.array([0,-h*9,Z0-.45])
        for a,b in zip(e,e[1:]+e[:1]):M.tri(o,a,b,ro,sh,ref=rf)
    z=Z0+math.cos(PI*.535)*(R-.06);cbox(M,(0,0,z),(2.08,.11,.05),MID,sh=1.0);cbox(M,(0,.0,z+.02),(2.0,.05,.03),ACC,sh=.95)
    cg=[]
    for f,d in ((68,(.4,.62,-.1)),(292,(-.4,.62,-.1)),(50,(.3,.66,.3)),(310,(-.3,.66,.3))):p=pt(f,R,.165);cg.append((tuple(p),d));M.tube([pt(f,R,.05),pt(f,R,.105)],[.045,.06],6,lambda i,j,a,q:(DARK,1.2),up=(1,0,0))
    mn=[]
    for f,d in ((34,(.6,.0,.5)),(-34,(-.6,.0,.5)),(22,(.45,-.1,.85)),(-22,(-.45,-.1,.85))):p=pt(f,R,.125);mn.append((tuple(p),d));M.tube([pt(f,R,.05),pt(f,R,.09)],[.03,.04],6,lambda i,j,a,q:(DARK,1.2),up=(1,0,0))
    gd=[((sx*.2,y,z),(sx*dx,dy,dz)) for sx in (1,-1) for y,z,dx,dy,dz in ((-.14,.72,.75,-.3,.3),(-.125,-.5,.95,-.25,.0))]
    pads(S,.505,.05,-.52,(.62,.32))
    barge_drones(S,cg,mn,gd,(1.0,1.0,.95))

@ship('sluice','Sluice','Mining barge','freehold',180)
def sluice(S):
    # two round hulls with a working deck between them: ramp and hopper forward, refinery drums beside them, two landing pads aft
    S.L=2.332
    M=S.part('hull',seed=304);X=.88
    for sx in (1,-1):
        H=[(-.95,C(.17,0,sx*X)),(-.86,C(.215,0,sx*X)),(.5,C(.22,0,sx*X)),(.8,C(.19,-.01,sx*X)),(1.02,C(.11,-.03,sx*X)),(1.12,C(.03,-.04,sx*X))]
        loft(M,H,pod_role);band(M,H,.42,.5,ACC,.95);band(M,H,-.1,-.04,ACC,.95);seams(M,H,(.2,-.4,-.62));collar(M,-1.12,-.92,.19,4,sx*X,0)
        for k in range(5):lamp(M,(sx*(X+.215),.04,.34-k*.1),.012)
        lamp(M,(sx*X,-.06,1.08),.022)
        nacelle(M,(sx*(X+.3),.1,-.72),.105,.5,3);nacelle(M,(sx*(X+.3),-.12,-.72),.105,.5,3);M.tube([(sx*X,0,-.66),(sx*(X+.3),.1,-.66)],[.05,.04],8,lambda i,j,a,p:(MID,.95));M.tube([(sx*X,0,-.66),(sx*(X+.3),-.12,-.66)],[.05,.04],8,lambda i,j,a,p:(MID,.95))
        slab(M,[(-.68,0),(-.98,0),(-1.1,.32),(-.96,.32)],lambda p:(sx*(X+.06+p[1]*.2),.19+p[1],p[0]),.03,ACC,.95,.014)
    # the command pod: on the centreline, carried on a braced arch from hull to hull, looking out over the ore ramp
    K=[(.42,C(.1,.36)),(.48,C(.165,.36)),(.74,C(.175,.36)),(.92,C(.13,.345)),(1.02,C(.05,.335))];loft(M,K,pod_role);canopy(M,K,.8,.115,(1.05,.8,1.35),3);band(M,K,.52,.575,ACC,.95)
    for k in range(3):ring(M,(0,.36,.43-k*.04),.115,.015,MID if k else ACC,seg=22,sides=5)
    for sx in (1,-1):
        for z in (.54,.7):M.tube([(sx*(X-.06),.14,z),(sx*(X-.2),.3,z),(sx*.42,.37,z),(sx*.12,.365,z)],[(.045,.035)]*4,10,lambda i,j,a,p:(LIGHT,.97));ring(M,(sx*.42,.37,z),.05,.013,ACC,seg=16,sides=4,axis='x')
        for x0,x1,za,zb in ((.62,.44,.54,.7),(.44,.26,.7,.54)):M.tube([(sx*x0,.33 if x0>.5 else .37,za),(sx*x1,.37,zb)],[.014]*2,6,lambda i,j,a,p:(DARK,1.3))
        lamp(M,(sx*.07,.27,.965),.02)
    M.tube([(0,.5,.5),(0,.76,.46)],[.01,.006],5,lambda i,j,a,p:(LIGHT,.9));lamp(M,(0,.77,.46),.014)
    # the deck
    cbox(M,(0,-.06,-.26),(1.42,.09,1.52),DARK,sh=1.25)
    for z in (.48,-1.0):cbox(M,(0,-.06,z),(1.5,.13,.05),MID,sh=1.0)
    for sx in (1,-1):cbox(M,(sx*.675,-.01,-.26),(.03,.05,1.46),ACC,sh=.95)
    hopper(M,(0,-.01,.33),.56,.2,.17,11,n=30)
    # the feed ramp ahead of the hopper: rollers between two rails
    for sx in (1,-1):cbox(M,(sx*.36,-.04,.78),(.05,.09,.66),MID,sh=1.0);lamp(M,(sx*.36,.02,1.06),.02)
    for k in range(7):M.tube([(-.34,-.05,.55+k*.08),(.34,-.05,.55+k*.08)],[.028,.028],8,lambda i,j,a,p:(DARK,1.3 if j%2 else 1.05))
    # the refinery: standing drums either side of the hopper, pipes and hot flues
    for k,(x,r,h) in enumerate(((-.5,.1,.32),(.0,.0,.0),(.5,.1,.36))):
        if not r:continue
        z=.12;M.tube([(x,-.02,z),(x,h*.82,z),(x,h,z)],[r,r,r*.6],18,lambda i,j,a,p:(LIGHT,.98),up=(1,0,0))
        for q in (.25,.6):ring(M,(x,h*q,z),r*1.02,.012,ACC if q>.5 else DARK,seg=22,sides=4,axis='y')
        M.tube([(x,h-.01,z),(x,h+.06,z)],[r*.36,r*.42],12,lambda i,j,a,p:(DARK,1.2),up=(1,0,0));M.tube([(x,h+.055,z),(x,h+.063,z)],[r*.33]*2,12,lambda i,j,a,p:(GLOW,.95),up=(1,0,0))
    for sx in (1,-1):M.tube([(sx*.5,.1,.14),(sx*.5,.1,.3),(sx*.36,.1,.32)],[.035]*3,10,lambda i,j,a,p:(MID,1.05))
    cbox(M,(0,.02,-.97),(.2,.12,.12),MID,(.85,.85));pd(M,(0,.09,-.97),1,1.0);pd(M,(0,-.13,.1),-1,1.15)
    cg=[((sx*X,.3,z),(sx*dx,dy,dz)) for sx in (1,-1) for z,dx,dy,dz in ((-.2,.25,.7,-.1),(-.53,-.1,.75,-.5))]
    for (x,y,z),_ in cg:cbox(M,(x,.215,z),(.13,.05,.2),DARK,sh=1.25)
    mn=[((sx*X,.275,z),(sx*dx,dy,dz)) for sx,z,dx,dy,dz in ((1,.32,.35,.15,.9),(-1,.32,.35,.15,.9),(-1,.09,.6,.3,.55),(1,.09,.6,.3,.55))]
    for i,((x,y,z),_) in enumerate(mn):cbox(M,(x,.215,z),(.1,.04,.12),DARK,sh=1.25)
    gd=[((sx*(X+.34),y,z),(sx*.32,dy,dz)) for sx in (1,-1) for y,z,dy,dz in ((.0,.3,.3,.6),(.0,-.12,-.28,.1))]
    for (x,y,z),_ in gd:M.tube([(np.sign(x)*(X+.18),0,z),(x-np.sign(x)*.06,0,z)],[.04,.05],8,lambda i,j,a,p:(DARK,1.2))
    pads(S,.35,-.012,-.53,(.35,.2))
    barge_drones(S,cg,mn,gd,(1.0,1.0,1.0))

# ------------------------------------------------------------------ the viewer's data
def data(S,lift=True):
    parts=[]
    for q in S.parts:
        T,_=(zlift if lift else lambda T,*a:(np.array(T,float),0))(q['M'].T,[r[0] for r in q['M'].R],[r[1] for r in q['M'].R]);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);ok=np.linalg.norm(n,axis=1)>1e-9
        T=T[ok];R=[r for r,k in zip(q['M'].R,ok) if k];o=np.argsort([r[0] for r in R],kind='stable')
        P=np.round(T[o]*10000).astype('<i2').tobytes();C_=np.array([[R[i][0],min(255,round(R[i][1]*150))] for i in o],np.uint8).tobytes()
        parts.append(dict(n=q['n'],p=q['p'],v=q['v'],m=q['m'],k=len(o),pos=base64.b64encode(P).decode(),rs=base64.b64encode(C_).decode(),eng=[[*(round(float(v),4) for v in e[0]),round(float(e[1]),4)] for e in q['M'].eng]))
    B={}
    for nm,t in (('cruise',0),('battle',1)):
        W=pose(S,t);A=np.concatenate([np.array(q['M'].T).reshape(-1,3)@W[q['n']][:3,:3].T+W[q['n']][:3,3] for q in S.parts if t or q['n']!='miner']);B[nm]=[[round(float(v),3) for v in A.min(0)],[round(float(v),3) for v in A.max(0)]]
    return dict(key=S.key,name=S.name,cls=S.cls,fac=S.fac,size=S.size,tris=sum(p['k'] for p in parts),box=B,parts=parts)
def _one(i):return data(SHIPS[i]())
if __name__=='__main__':
    only=sys.argv[2].split(',') if len(sys.argv)>2 else None;from multiprocessing import Pool;D=Pool().map(_one,range(len(SHIPS)));D=[d for d in D if not only or d['key'] in only];json.dump(D,open(sys.argv[1],'w'),separators=(',',':'))
    for d in D:print(d['name'],d['fac'],d['tris'],'tris',len(d['parts']),'parts',d['box']['cruise'])
