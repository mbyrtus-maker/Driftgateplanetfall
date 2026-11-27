# Driftgate: Planetfall: the precursor sites, left by whoever built the gates (design notes in PRECURSOR_DESIGN.md).
# One language for all five models, unlike any power's:
#   - five-fold: every section, ring and plan is a pentagon (the powers build in pairs, fours, sixes and eights);
#   - monoliths: battered, tapering prisms with one oblique cut across the top, standing in rings of five; nothing is bolted on;
#   - one seam down the middle of a face, faintly lit, in dashes that have gone dark here and there with age;
#   - the socket: a stepped pentagonal recess closing on a round-ish bore where the core sits (the same part is the ruins'
#     well, the Vault's door and the wreck's core chamber), so a site's centre always reads as "the core goes here".
# Unlike the ships and stations these are authored in METRES, y up, each with the origin the game wants (see MODELS below).
# Roles: 7/8 weathered stone, 1/2 sound and shadowed alloy, 0 pale facing, 3 inlay, 5 seams (glow), 6 the core (bright glow).
import math,os,sys
import numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from brood import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN
ROCK,ROCKD=7,8
PI=math.pi;TAU=2*PI;cos=math.cos;sin=math.sin
FSH=[1.0,.93,.85,.89,.97]   # a shade per facet of a five-sided body, so its planes read apart
C36=cos(PI/5)

def _n(v):v=np.array(v,float);return v/(np.linalg.norm(v)+1e-12)
def rotx(a):c,s=cos(a),sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def roty(a):c,s=cos(a),sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rotz(a):c,s=cos(a),sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def put(M,B,pos=(0,0,0),R=None,s=1.0):
    R=np.eye(3) if R is None else R;p=np.array(pos,float)
    for t,r in zip(B.T,B.R):M.T.append((np.array(t)*s)@R.T+p);M.R.append(r)
def laid(M,B,pos,R):
    # put B (centred on its own box first) at pos, turned by R: fallen pieces
    P=np.array(B.T,float).reshape(-1,3);c=(P.min(0)+P.max(0))/2;C=Mesh();C.T=[np.array(t)-c for t in B.T];C.R=B.R;put(M,C,pos,R)
def clean(M):
    # drop triangles with no area (a lathe's ring of radius 0, a strip of no length)
    T=[];R=[]
    for t,r in zip(M.T,M.R):
        t=np.array(t,float)
        if np.linalg.norm(np.cross(t[1]-t[0],t[2]-t[0]))>1e-7:T.append(t);R.append(r)
    M.T=T;M.R=R;M.noseat=True;return M

def sweep(M,secs,role,cap0=True,cap1=True):
    # a skin through polygons with the same point count; role (role,shade) or role(i,j); a cap is True or its own (role,shade)
    S=[[np.array(p,float) for p in s] for s in secs];n=len(S[0])
    for i in range(len(S)-1):
        a,b=S[i],S[i+1];ref=(sum(a)+sum(b))/(2*n)
        for j in range(n):
            k=(j+1)%n;r,sh=role(i,j) if callable(role) else role
            M.tri(a[j],a[k],b[k],r,sh,ref=ref);M.tri(a[j],b[k],b[j],r,sh,ref=ref)
    for i,cap,o in ((0,cap0,1),(-1,cap1,-2)):
        if not cap:continue
        P=S[i];c=sum(P)/n;ref=sum(S[o])/n;r,sh=cap if isinstance(cap,tuple) else (role(-1,0) if callable(role) else role)
        for j in range(n):M.tri(c,P[j],P[(j+1)%n],r,sh,ref=ref)
    return S
def fracture(M,P,ref,g,amp,role=ROCKD,sh=.8):
    # a broken end across polygon P: a ragged inner ring and a centre, pushed in and out along the break
    P=[np.array(p,float) for p in P];n=len(P);c=sum(P)/n;ax=_n(c-np.array(ref,float))
    I=[c+(p-c)*g.uniform(.35,.6)+ax*g.uniform(-1,1)*amp for p in P];m=c+ax*g.uniform(-.6,1)*amp
    for j in range(n):
        k=(j+1)%n;M.tri(P[j],P[k],I[k],role,sh*g.uniform(.85,1.1),ref=ref);M.tri(P[j],I[k],I[j],role,sh*g.uniform(.85,1.1),ref=ref);M.tri(m,I[j],I[k],role,sh*.8,ref=ref)
PROUD=[.2]   # the least a seam or plate may stand off its surface, in metres: under about .0025 of a model's half-size the pack
              # takes two faces for one plane and lifts one (mdlcheck.zlift); each builder sets it for its own size
def strip(M,a,b,n,w,d,role,sh=1.0):
    # a seam: a thin bar from a to b lying on a surface whose normal is n, w wide, standing d proud of it (its root sunk in)
    a=np.array(a,float);b=np.array(b,float);n=_n(n);d=max(d,PROUD[0]);s=_n(np.cross(b-a,n))*w/2;o=n*d;k=-n*d*.5
    sweep(M,[[a-s+k,a+s+k,a+s+o,a-s+o],[b-s+k,b+s+k,b+s+o,b-s+o]],(role,sh))
def dashes(M,a,b,n,w,d,g,lit=.7,nd=5,gap=.12,dead=(DARK,.55)):
    # a seam from a to b in nd dashes; each is alight (GLOW) with chance lit, otherwise dead inlay
    a=np.array(a,float);b=np.array(b,float)
    for k in range(nd):
        t0=(k+gap/2)/nd;t1=(k+1-gap/2)/nd
        if g.random()<lit:strip(M,a+(b-a)*t0,a+(b-a)*t1,n,w,d,GLOW)
        else:strip(M,a+(b-a)*t0,a+(b-a)*t1,n,w,d*.6,*dead)
def lring(r,y,sides=5,ph=0.0,o=(0,0,0),R=None):
    R=np.eye(3) if R is None else R;o=np.array(o,float)
    return [o+R@np.array([r*cos(ph+k*TAU/sides),y,r*sin(ph+k*TAU/sides)]) for k in range(sides)]
def lface(prof,i,j,sides=5,ph=0.0,o=(0,0,0),R=None):
    # facet j of a lathe's profile segment i: its corners (A_j, A_k on the first ring, B_j, B_k on the second) and its normal
    (r0,y0),(r1,y1)=prof[i],prof[i+1];A=lring(r0,y0,sides,ph,o,R);B=lring(r1,y1,sides,ph,o,R);k=(j+1)%sides
    R_=np.eye(3) if R is None else R;am=ph+(j+.5)*TAU/sides;h=_n((y1-y0,-(r1-r0)))
    n=np.cross(A[k]-A[j],B[j]-A[j]) if abs(r0)>1e-6 else np.cross(B[k]-B[j],B[j]-A[j])
    n=_n(n);hint=R_@np.array([h[0]*cos(am),h[1],h[0]*sin(am)])
    if n@hint<0:n=-n
    return A[j],A[k],B[j],B[k],n
def lathe(M,prof,role,sides=5,ph=0.0,o=(0,0,0),R=None):
    # a profile [(r,y)] turned into a five-sided body about its local y axis; the solid lies on the LEFT of the profile's
    # direction of travel (r to the right, y up). role (role,shade) or role(i,j) -> (role,shade) or None (leave the facet out)
    for i in range(len(prof)-1):
        for j in range(sides):
            rs=role(i,j) if callable(role) else role
            if rs is None:continue
            a,ak,b,bk,n=lface(prof,i,j,sides,ph,o,R);ce=(a+ak+b+bk)/4
            M.tri(a,ak,bk,rs[0],rs[1],ref=ce-n);M.tri(a,bk,b,rs[0],rs[1],ref=ce-n)
def slab(M,P,n,th,role,sh=1.0,inset=0.0,side=None,sink=.3):
    # a plate standing th proud of a planar polygon P (normal n), drawn in from its edges by inset (a fraction)
    P=[np.array(p,float) for p in P];c=sum(P)/len(P);n=_n(n);Q=[c+(p-c)*(1-inset) for p in P]
    S=side or (role,sh*.8);sweep(M,[[q-n*sink for q in Q],[q+n*th for q in Q]],lambda i,j:S if i>=0 else (role,sh),cap0=False,cap1=(role,sh))
def beam(M,pts,ups,sec,role,scale=None,cap0=True,cap1=True):
    # a beam through pts; ups: the section's u direction (one vector, or one per point); sec [(u,v)], v = tangent x u
    pts=np.array(pts,float);m=len(pts);T=np.gradient(pts,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-12
    ups=np.array(ups,float);ups=np.tile(ups,(m,1)) if ups.ndim==1 else ups;S=[]
    for i in range(m):
        u=_n(ups[i]-T[i]*(ups[i]@T[i]));v=np.cross(T[i],u);k=1 if scale is None else scale[i];S.append([pts[i]+(u*a+v*b)*k for a,b in sec])
    return sweep(M,S,role,cap0,cap1)
KEEL=lambda w,t:[(-t/2,-w/2),(-t/2,w/2),(t*.1,w/2),(t/2,0),(t*.1,-w/2)]   # a rib's section: a flat inner face, a ridge outward
BOX=lambda w,t:[(-t/2,-w/2),(-t/2,w/2),(t/2,w/2),(t/2,-w/2)]

def monolith(M,pos,r,h,ph=0.0,taper=.64,lean=(0,0),cut=(0,0),sink=8.0,role=ROCK,broken=False,seams=(),lit=.6,g=None,cap=None,nd=5,sides=5,base=False):
    # a standing stone: a five-sided prism from sink below the ground to h, narrowing to taper, its top moved over by lean and
    # cut across by one sloping plane (cut: rise per metre in x and z); broken: a ragged break. seams: the faces that carry one
    g=g or M.rng;x0,z0=pos;A=[ph+k*TAU/sides for k in range(sides)]
    B=[np.array([x0+r*cos(a),-sink,z0+r*sin(a)]) for a in A];T=[]
    for a in A:
        dx,dz=r*taper*cos(a),r*taper*sin(a);y=h+cut[0]*dx+cut[1]*dz+(g.uniform(-1,.7)*r*.9 if broken else 0)
        T.append(np.array([x0+lean[0]+dx,y,z0+lean[1]+dz]))
    sweep(M,[B,T],lambda i,j:(role,FSH[j%5]),cap0=(ROCKD,.7) if base else False,cap1=False)
    ref=sum(B)/sides
    if broken:fracture(M,T,ref,g,r*.45)
    else:
        c=sum(T)/sides;rs=cap or (role,1.08)
        for j in range(sides):M.tri(c,T[j],T[(j+1)%sides],rs[0],rs[1],ref=ref)
    for j in seams:
        k=(j+1)%sides;a=(B[j]+B[k])/2;b=(T[j]+T[k])/2;n=np.cross(B[k]-B[j],b-a);n=_n(n)
        if n@(a-ref)<0:n=-n
        f0=(sink+r*.25)/(sink+h);dashes(M,a+(b-a)*f0,a+(b-a)*.93,n,r*.2,r*.035,g,lit,nd)
    return T
def stone(r,h,g,**k):
    # a monolith as a loose piece (closed at its foot too), for fallen and drifting ones
    B=Mesh();monolith(B,(0,0),r,h,g=g,sink=0,base=True,**k);return B
def shards(M,g,spots,r0=2.0,r1=5.0):
    # small broken pieces lying about: three- and four-sided chips, tipped over, half in the ground
    for x,z in spots:
        r=g.uniform(r0,r1);B=Mesh();monolith(B,(0,0),r,r*g.uniform(1.2,2.6),ph=g.uniform(0,TAU),taper=g.uniform(.3,.7),sink=0,base=True,broken=g.random()<.5,sides=int(g.choice([3,4,5])),role=ROCK if g.random()<.6 else ROCKD,g=g)
        laid(M,B,(x,g.uniform(-.3,.5)*r,z),roty(g.uniform(0,TAU))@rotx(g.uniform(.9,1.7)))
def socket(M,prof,ph=0.0,o=(0,0,0),R=None,g=None,lit=1.0,leaf=1,body=ROCK,floor=True,sw=1.4,sd=.3):
    # the stepped recess that closes on the core's bore. prof runs from the outer rim in and down to the bore's foot; the tread
    # numbered leaf is the five door leaves, a lit seam between each pair; floor: the bore ends in a dark floor (a well)
    g=g or M.rng
    def role(i,j):
        (r0,y0),(r1,y1)=prof[i],prof[i+1]
        if i==len(prof)-2:return (DARK,.5+.08*j)                      # the bore's wall
        if abs(y1-y0)<abs(r1-r0)*.3:return (MID if i==leaf else body,(1.0 if i==leaf else 1.06)*(.94+.03*(j%3)))   # treads
        return (ROCKD if body==ROCK else DARK,.9*FSH[j])              # risers
    lathe(M,prof,role,ph=ph,o=o,R=R)
    if floor:
        P=lring(prof[-1][0],prof[-1][1],5,ph,o,R);c=sum(P)/5;up=_n(sum(lring(1,1,5,ph,o,R))/5-sum(lring(1,0,5,ph,o,R))/5)
        for j in range(5):M.tri(c,P[j],P[(j+1)%5],DARK,.35,ref=c-up)
    # the leaves' seams run along the pentagon's corners, where two leaves meet
    (r0,y0),(r1,y1)=prof[leaf],prof[leaf+1];A=lring(r0,y0,5,ph,o,R);B=lring(r1,y1,5,ph,o,R)
    for j in range(5):
        a,ak,b,bk,n=lface(prof,leaf,j,5,ph,o,R);_,_,_,_,n2=lface(prof,leaf,(j-1)%5,5,ph,o,R);nn=_n(n+n2);p=A[j]+(B[j]-A[j])*.06;q=A[j]+(B[j]-A[j])*.94
        if g.random()<lit:strip(M,p,q,nn,sw,sd,GLOW)
        else:strip(M,p,q,nn,sw,sd*.5,DARK,.55)
def outline(M,r,y,g,ph=0.0,o=(0,0,0),R=None,w=1.2,d=.3,lit=.7,nd=3,up=(0,1,0)):
    # a pentagon of seam inlaid on a flat tread at radius r
    P=lring(r,y,5,ph,o,R);R_=np.eye(3) if R is None else R;n=R_@np.array(up,float)
    for j in range(5):dashes(M,P[j],P[(j+1)%5],n,w,d,g,lit,nd,gap=.1)

# ------------------------------------------------------------------ pcore: the core itself, about 20 m
def pcore():
    # a ten-faced seed (a pentagonal trapezohedron) of light, held in a shell of ten separate plates: the light shows in the
    # gaps between them, and at the two points. Origin at its centre, long axis y. Fits a sphere of radius 10.
    M=Mesh(9105);PROUD[0]=.05;H=10.0;r=9.4;h0=H*(1-C36)/(1+C36)
    def body(k):
        T=np.array([0,H*k,0.]);Bm=np.array([0,-H*k,0.]);U=[np.array([r*k*cos(j*TAU/5),h0*k,r*k*sin(j*TAU/5)]) for j in range(5)];L=[np.array([r*k*cos((j+.5)*TAU/5),-h0*k,r*k*sin((j+.5)*TAU/5)]) for j in range(5)];F=[]
        for j in range(5):q=(j+1)%5;F.append([T,U[j],L[j],U[q]]);F.append([Bm,L[q],U[q],L[j]])
        return F
    for f in body(.88):
        for a,b,c in ((0,1,2),(0,2,3)):M.tri(f[a],f[b],f[c],WIN,1.0,ref=(0,0,0))
    for i,f in enumerate(body(1.0)):
        n=_n(np.cross(f[1]-f[0],f[2]-f[0]));c=sum(f)/4
        if n@c<0:n=-n
        P=[c+(p-c)*.8 for p in f];Q=[p-n*.6 for p in P]
        sweep(M,[Q,P],lambda i_,j:(DARK,.8),cap0=False,cap1=(LIGHT if i%2 else MID,1.0 if i%2 else 1.1))
        strip(M,c+(f[0]-c)*.62,c+(f[2]-c)*.5,n,.5,.12,GLOW)                         # the one seam down each plate
    return clean(M)

# ------------------------------------------------------------------ ruinS: a small surface ruin, about 120 m across
def ruin_s():
    # a ring of five stones about a sunken socket: one stands whole, one leans, one is a stump with its top lying beside it,
    # one lies flat and one is gone but for a nub. The socket's dais has settled to one side, half under the ground.
    M=Mesh(9101);PROUD[0]=.2;g=np.random.default_rng(9101)
    Rd=rotz(math.radians(4.5))@rotx(math.radians(-3));od=(0,-.6,0)
    socket(M,[(31,-9),(31,2.2),(21,2.2),(21,.9),(13.5,.9),(13.5,-9.5)],ph=.3,o=od,R=Rd,g=g,lit=.6,leaf=3)
    outline(M,26,2.2,g,ph=.3,o=od,R=Rd,lit=.55)
    RR=46;A=[.3+PI/5+k*TAU/5 for k in range(5)];P=[(RR*cos(a),RR*sin(a)) for a in A]
    monolith(M,P[0],8.2,54,ph=A[0],lean=(-2.5*cos(A[0]),-2.5*sin(A[0])),cut=(.5*cos(A[0]),.5*sin(A[0])),seams=(0,2,4),lit=.75,g=g,nd=6)      # the one that stands
    monolith(M,P[2],7.0,33,ph=A[2]+.4,lean=(7*cos(A[2]+.9),7*sin(A[2]+.9)),cut=(-.4,.3),seams=(0,3),lit=.35,g=g)                       # the one that leans
    monolith(M,P[1],7.6,15,ph=A[1],taper=.9,broken=True,seams=(4,),lit=.5,g=g,nd=2)                                                   # the stump
    B=stone(6.6,31,g,ph=0,taper=.6,cut=(.5,0),broken=False,seams=(0,2),lit=.25)                                                        # its top, fallen outward
    laid(M,B,(P[1][0]+19*cos(A[1]+.5),1.2,P[1][1]+19*sin(A[1]+.5)),roty(-A[1]-.5)@rotz(-PI/2+.07)@roty(.5))
    monolith(M,P[3],6.5,4.5,ph=A[3]+.2,taper=.95,broken=True,g=g,lean=(1.5,0))                                                         # the nub
    B=stone(6.8,40,g,ph=.2,taper=.62,cut=(.45,.2),seams=(1,3),lit=.2)                                                                  # the one that lies flat, across the ring
    laid(M,B,(P[4][0]*.93-6,.2,P[4][1]*.93+5),roty(-A[4]+1.35)@rotz(-PI/2-.05)@roty(1.1))
    shards(M,g,[(P[1][0]+8,P[1][1]-9),(P[3][0]-9,P[3][1]+7),(P[3][0]+10,P[3][1]+3),(-20,33),(36,-8),(4,-38),(-52,-14),(15,52)],1.8,4.2)
    return clean(M)

# ------------------------------------------------------------------ ruinL: a large surface ruin, about 300 m across
RA,HA=128.0,118.0   # the dome's ribs: quarter ellipses from the ground at radius RA to the crown HA above the socket
def _rib(M,az,t0,t1,g,w0=15.0,t_0=19.0,seg=None,lit=.6,cap0=False,end=None,seam=True,role=ROCK):
    d=np.array([cos(az),0,sin(az)]);up=np.array([0,1.,0]);seg=seg or max(3,int(round((t1-t0)/.13)));th=np.linspace(t0,t1,seg+1)
    pts=[d*RA*cos(t)+up*HA*sin(t) for t in th];U=[_n(d*cos(t)*HA+up*sin(t)*RA) for t in th];sc=[1-.55*max(0,t)/1.4 for t in th]
    S=beam(M,pts,U,KEEL(w0,t_0),lambda i,j:(role,[.8,1.0,1.06,.95,.88][j]),sc,cap0=cap0,cap1=False)
    if end=='break':fracture(M,S[-1],sum(S[-2])/5,g,5*sc[-1])
    elif end:
        c=sum(S[-1])/5
        for j in range(5):M.tri(c,S[-1][j],S[-1][(j+1)%5],ROCKD,.8,ref=sum(S[-2])/5)
    if seam:
        for i in range(seg):
            if th[i+1]<.04:continue
            a=pts[i]-U[i]*t_0/2*sc[i];b=pts[i+1]-U[i+1]*t_0/2*sc[i+1];n=-(U[i]+U[i+1])
            if g.random()<lit:strip(M,a+(b-a)*.06,b-(b-a)*.06,n,2.6*sc[i],.45,GLOW)
            else:strip(M,a+(b-a)*.06,b-(b-a)*.06,n,2.6*sc[i],.2,DARK,.55)
    return pts,U,sc
def ruin_l():
    # a great five-ribbed dome over a socket, fallen in: two ribs still meet a piece of the crown and carry a few shell
    # panels between them, one is snapped with its top lying on the dais, two are stumps. A broken spire stands off to one
    # side with its top beside it, and a half-buried arch on the other.
    M=Mesh(9102);PROUD[0]=.45;g=np.random.default_rng(9102);ph=PI/2
    socket(M,[(80,-12),(80,3),(63,3),(63,7.5),(41,7.5),(41,5.8),(28,5.8),(28,4.2),(13.5,4.2),(13.5,-9)],ph=ph,g=g,lit=.8,leaf=7,sw=1.8,sd=.4)
    outline(M,71.5,3,g,ph=ph,w=2.0,d=.4,lit=.5,nd=5);outline(M,52,7.5,g,ph=ph,w=1.6,d=.4,lit=.7,nd=4)
    AZ=[ph+k*TAU/5 for k in range(5)];TC=1.40
    R0=_rib(M,AZ[0],-.12,TC,g,lit=.75);R1=_rib(M,AZ[1],-.12,TC,g,lit=.6)
    _rib(M,AZ[2],-.12,.84,g,lit=.35,end='break');_rib(M,AZ[3],-.12,.36,g,lit=.25,end='break');_rib(M,AZ[4],-.12,1.08,g,lit=.5,end='break')
    # the crown: the piece of its ring between the two whole ribs, and a stub reaching on from each
    CP=[np.array([RA*cos(TC)*cos(a),HA*sin(TC),RA*cos(TC)*sin(a)]) for a in AZ];up=(0,1,0)
    beam(M,[CP[0],CP[1]],up,BOX(7,6),lambda i,j:(ROCK,[1.05,.8,.9,1.0][j]))
    for a,b in ((0,4),(1,2)):
        e=CP[a]+(CP[b]-CP[a])*.42;S=beam(M,[CP[a],e],up,BOX(7,6),lambda i,j:(ROCK,[1.05,.8,.9,1.0][j]),cap1=False);fracture(M,S[-1],CP[a],g,2.5)
    for k in (0,1):M.blob(tuple(CP[k]+[0,1.5,0]),6.0,ROCK,sub=1,squash=(1,.8,1),noise=.1)
    # shell panels left between the two whole ribs (and two low ones beyond): thin slabs, the dome's skin
    def panels(Ra,Rb,keep):
        pa,pb=Ra[0],Rb[0];cen=np.array([0,30.,0])
        for (i,m) in keep:
            q=lambda P,i_:P[min(i_,len(P)-1)];L=lambda i_,f:q(pa,i_)+(q(pb,i_)-q(pa,i_))*f
            Q=[L(i,m/3+.03),L(i,(m+1)/3-.03),L(i+1,(m+1)/3-.03),L(i+1,m/3+.03)];n=np.cross(Q[1]-Q[0],Q[3]-Q[0]);n=_n(n);c=sum(Q)/4
            if n@(c-cen)<0:n=-n
            Q=[p+n*2.0 for p in Q];sweep(M,[[p-n*3.2 for p in Q],Q],lambda i_,j:(ROCKD,.85),cap0=(ROCKD,.6),cap1=(ROCK,.92+.1*g.random()))
    n0=len(R0[0])-1
    panels(R0,R1,[(i,m) for i in range(n0-6,n0) for m in range(3) if not (i,m) in ((n0-6,1),(n0-5,2),(n0-6,2),(n0-3,0))])
    panels(R0,R1,[(n0-7,0)])
    # the snapped rib's top, lying across the dais, and a length of another out on the ground
    B=Mesh();_rib(B,0,.86,1.36,g,lit=.2,cap0=True,end='cap');laid(M,B,(-56,5.5,-70),roty(2.5)@rotx(PI/2-.1))
    B=Mesh();_rib(B,0,.4,.78,g,lit=.15,cap0=True,end='cap');laid(M,B,(98,2.0,-84),roty(.5)@rotx(PI/2+.1))
    # the spire: a broken monolith far taller than the small ruin's, its top fallen outward
    az=(AZ[3]+AZ[4])/2;sp=(104*cos(az),104*sin(az))
    monolith(M,sp,15,74,ph=az,taper=.7,lean=(4*cos(az+1),4*sin(az+1)),broken=True,seams=(0,1,2,3,4),lit=.6,g=g,nd=7,sink=12)
    B=stone(10.5,46,g,ph=.1,taper=.42,cut=(.6,.2),seams=(0,2,3),lit=.3,nd=5);laid(M,B,(sp[0]+25*cos(az+.9),2.0,sp[1]+25*sin(az+.9)),roty(-az-.9)@rotz(-PI/2+.1)@roty(.4))
    # the arch: half a ring standing out of the ground
    az=(AZ[1]+AZ[2])/2+.08;c=np.array([118*cos(az),-5,118*sin(az)]);tn=np.array([-sin(az),0,cos(az)]);th=np.linspace(-.25,PI+.25,13)
    pts=[c+tn*30*cos(t)+np.array([0,30*sin(t),0]) for t in th];U=[tn*cos(t)+np.array([0,sin(t),0]) for t in th]
    beam(M,pts,U,KEEL(7,8),lambda i,j:(ROCK,[.8,1.0,1.06,.95,.88][j]),cap0=False,cap1=False)
    for i in range(1,len(th)-2):
        a=pts[i]-U[i]*4;b=pts[i+1]-U[i+1]*4
        if g.random()<.6:strip(M,a+(b-a)*.08,b-(b-a)*.08,-(U[i]+U[i+1]),1.5,.35,GLOW)
    # a ring of five low marker stones on the dais' corners, and rubble
    for k,a in enumerate(AZ):
        a+=PI/5;monolith(M,(71*cos(a),71*sin(a)),4.2,[15,9,17,6,13][k],ph=a,broken=k in (1,3),seams=(0,),lit=.6,g=g,nd=2,sink=4)
    shards(M,g,[(-60,-95),(-30,-70),(20,-108),(88,-40),(120,30),(60,104),(-20,120),(-118,60),(-96,-30),(-134,-10),(35,-55),(-52,20),(50,40),(134,-76)],2.5,6.5)
    return clean(M)

# ------------------------------------------------------------------ vault: the one intact site, about 350 m
def vault():
    # the Seal: a great five-sided boss, thick at the middle and thin at the rim, with the same stepped door let into both
    # faces, closing on the core's bore right through its centre. Five keepers, long monoliths, stand round the rim and lean
    # in over both doors. Every seam is alight. Door axis z (a door faces +z and one faces -z), a corner of the pentagon up.
    M=Mesh(9103);PROUD[0]=.55;g=np.random.default_rng(9103);ph=0.0
    half=[(13.5,-4),(30,-6),(30,-17),(47,-17),(47,-29),(65,-29),(65,-45),(74,-49),(152,-24),(160,-10)]
    prof=half+[(r,-y) for r,y in half[::-1]]+[half[0]]
    def role(i,j):
        (r0,y0),(r1,y1)=prof[i],prof[i+1];m=min(i,len(prof)-3-i) if i<len(prof)-2 else -1
        if m==-1:return (DARK,.45+.06*j)                               # the bore
        if m==0:return (MID,.95+.03*(j%2))                            # the leaves
        if m in (1,3,5):return (DARK,1.2*FSH[j])                      # risers of the door's steps
        if m in (2,4):return (MID,1.05)                               # its treads
        if m==6:return (LIGHT,.9)                                     # the door's raised frame
        if m==7:return (MID,.8*FSH[j])                                # the face under its plates
        return (DARK,1.3)                                             # the rim
    lathe(M,prof,role,ph=ph)
    for s in (0,1):
        # s: the leaves' tread on this face. Seams between the leaves, a lit pentagon on each tread, lock studs on the frame
        f=-1 if s==0 else 1;idx=lambda m:m if s==0 else len(prof)-3-m
        A=lring(13.5,f*4,5,ph);B=lring(30,f*6,5,ph);n=np.array([0,f,0.])
        for j in range(5):strip(M,A[j]+(B[j]-A[j])*.05,A[j]+(B[j]-A[j])*.95,n,1.6,.35,GLOW)
        for r,y in ((38.5,17),(56,29)):
            P=lring(r,f*y,5,ph)
            for j in range(5):strip(M,P[j],P[(j+1)%5],n,1.5,.4,GLOW)
        for j in range(5):
            for t in (.25,.5,.75):
                P=lring(69.5,f*47,5,ph);p=P[j]+(P[(j+1)%5]-P[j])*t;a=math.atan2(p[2],p[0])
                S=[[p+np.array([2.6*cos(a+q*TAU/5),-f*1.5,2.6*sin(a+q*TAU/5)]) for q in range(5)],[p+np.array([2.0*cos(a+q*TAU/5),f*3.2,2.0*sin(a+q*TAU/5)]) for q in range(5)]]
                sweep(M,S,(ACC,.9),cap0=False,cap1=(GLOW,1.0))
        # the face: two pale plates to a side with a channel between them, and the side's seam alight in the channel
        i7=idx(7)
        for j in range(5):
            a,ak,b,bk,nf=lface(prof,i7,j,5,ph)
            if s:a,b=b,a;ak,bk=bk,ak                                    # a, ak: the inner (door) edge; b, bk: the rim edge
            L=lambda u,v:(a+(ak-a)*u)*(1-v)+(b+(bk-b)*u)*v
            for u0,u1,sh in ((.035,.47,1.0),(.53,.965,.94)):
                slab(M,[L(u0,.05),L(u1,.05),L(u1,.6),L(u0,.6)],nf,3.2,LIGHT,sh);slab(M,[L(u0,.66),L(u1,.66),L(u1,.95),L(u0,.95)],nf,2.2,MID,1.12*sh)
            strip(M,L(.5,.04),L(.5,.96),nf,2.4,.6,GLOW)
            for v in (.63,):strip(M,L(.06,v),L(.44,v),nf,1.3,.4,GLOW);strip(M,L(.56,v),L(.94,v),nf,1.3,.4,GLOW)
    # the rim's seam, between the keepers
    P=lring(160,0,5,ph)
    for j in range(5):
        a,b=P[j],P[(j+1)%5];n=_n((a+b)/2);strip(M,a+(b-a)*.1,b-(b-a)*.1,n,2.2,.5,GLOW)
    # the keepers: five long monoliths on the pentagon's corners, parallel to the door axis, their ends leaning in
    for j in range(5):
        a=ph+j*TAU/5;d=np.array([cos(a),0,sin(a)]);t=np.array([-sin(a),0,cos(a)]);Y=[-112,-76,-30,30,76,112];RP=[146,163,170,170,163,146];RS=[7.5,14,18,18,14,7.5]
        S=[[d*rp+np.array([0,y,0])+(d*cos(q*TAU/5)+t*sin(q*TAU/5))*rs for q in range(5)] for y,rp,rs in zip(Y,RP,RS)]
        sweep(M,S,lambda i,q:(MID if i in (1,3) else DARK if i==2 else MID,([1.0,.9,.78,.78,.9][q])*(1.5 if i==2 else 1.0)),cap0=(LIGHT,1.0),cap1=(LIGHT,1.0))
        for i in range(5):
            for q in (0,2,3):                                           # seams on the outward face and the two that look in at the doors
                k=(q+1)%5;p0=(S[i][q]+S[i][k])/2;p1=(S[i+1][q]+S[i+1][k])/2;n=_n(np.cross(S[i][k]-S[i][q],p1-p0));c=(sum(S[i])+sum(S[i+1]))/10
                if n@(p0-c)<0:n=-n
                if q==0 and i==2:continue
                strip(M,p0+(p1-p0)*.07,p1-(p1-p0)*.07,n,1.7 if i in (1,2,3) else 1.0,1.1,GLOW)
        # a pale collar where each keeper passes the rim
        S2=[[d*170+np.array([0,y,0])+(d*cos(q*TAU/5)+t*sin(q*TAU/5))*21.2 for q in range(5)] for y in (-11,11)]
        sweep(M,S2,lambda i,q:(LIGHT,[1.0,.9,.8,.8,.9][q]),cap0=(LIGHT,.8),cap1=(LIGHT,.8))
    M.xf(lambda Q:Q@(rotz(PI/2)@rotx(PI/2)).T)   # the door axis to z, a corner up
    return clean(M)

# ------------------------------------------------------------------ pwreck: a precursor ship's wreck, about 250 m long
def pwreck():
    # the fore part of a long five-sided hull, torn off aft: five longerons, a rib (a pentagon frame) every 22 m, plates
    # between them, most of them gone amidships so the ribs and the core chamber show. The chamber is the socket again, a
    # ring across the hull at the origin held by five struts, still alight. Nose +z, a longeron along the top.
    M=Mesh(9104);PROUD[0]=.42;g=np.random.default_rng(9104)
    ZS=[-110,-88,-66,-44,-22,0,22,44,66,88,108];Rz=lambda z:float(np.interp(z,[-126,-66,0,44,88,108,128],[30,35,37,33.5,23,13.5,1.5]))
    A=[PI/2+k*TAU/5 for k in range(5)];V=lambda z,k,dr=0.0:np.array([(Rz(z)+dr)*cos(A[k%5]),(Rz(z)+dr)*sin(A[k%5]),z])
    # longerons, each torn off at its own length aft and bent there
    for k,(z0,bend) in enumerate(((-126,(3,-6)),(-101,(-7,-2)),(-119,(0,9)),(-93,(8,4)),(-113,(-5,-5)))):
        zs=[z for z in np.linspace(z0,108,14)];pts=[V(z,k,-1.2) for z in zs];pts[0]=pts[0]+[bend[0],bend[1],0];pts[1]=pts[1]+[bend[0]*.35,bend[1]*.35,0]
        U=[np.array([cos(A[k]),sin(A[k]),0]) for _ in zs];S=beam(M,pts,U,[(-2.4,-1.6),(-2.4,1.6),(1.6,2.3),(2.6,0),(1.6,-2.3)],lambda i,j:(MID,[.7,.95,1.05,.9,.8][j]),cap0=False,cap1=True)
        fracture(M,S[0],sum(S[1])/5,g,2.0,DARK,.9)
        for i in range(len(zs)-1):                                       # the longeron's seam, on its ridge, mostly dark now
            if zs[i]<-80 or g.random()>.45:continue
            a=pts[i]+U[i]*2.6;b=pts[i+1]+U[i]*2.6;strip(M,a+(b-a)*.1,b-(b-a)*.1,U[i],.9,.25,GLOW)
    # ribs: a pentagon frame at each station, deep and thin; aft some of their sides are gone
    gone={0:(1,2,4),1:(2,),2:(),3:(3,)}
    for fi,z in enumerate(ZS):
        if z==0:continue
        for k in range(5):
            if k in gone.get(fi,()):continue
            a=V(z,k,-1.0);b=V(z,k+1,-1.0);m=(a+b)/2;u=_n([m[0],m[1],0]);dep=5.5 if abs(z)>30 else 7.5
            beam(M,[a-u*dep*.15,b-u*dep*.15],u,BOX(2.6,dep),lambda i,j:(DARK,[1.5,1.9,1.35,1.9][j]),cap0=False,cap1=False)
    # plates: 1 where a bay still has its plate (rows: bays from aft; columns: sides)
    PL=["10010","11010","11011","01001","00000","00000","10100","11101","11111","11111"]
    for bi,row in enumerate(PL):
        z0,z1=ZS[bi],ZS[bi+1]
        for k in range(5):
            if row[k]!='1':continue
            Q=[V(z0,k),V(z0,k+1),V(z1,k+1),V(z1,k)];c=sum(Q)/4;n=_n(np.cross(Q[1]-Q[0],Q[3]-Q[0]))
            if n@np.array([c[0],c[1],0])<0:n=-n
            Q=[c+(p-c)*.93 for p in Q]
            if bi==0:Q[0]=Q[0]+(Q[3]-Q[0])*g.uniform(.2,.6);Q[1]=Q[1]+(Q[2]-Q[1])*g.uniform(0,.35)                  # torn aft edge
            if bi in (3,4,5) and g.random()<.7:Q[0]=Q[0]+(Q[1]-Q[0])*g.uniform(.1,.3)
            sh=.9+.14*g.random();sweep(M,[[p-n*1.6 for p in Q],[p+n*.8 for p in Q]],lambda i,j:(DARK,1.2),cap0=(DARK,.9),cap1=(LIGHT if (bi+k)%3==0 else MID,sh))
            a=(Q[0]+Q[1])/2+n*.8;b=(Q[2]+Q[3])/2+n*.8                                                               # the plate's seam
            dashes(M,a+(b-a)*.1,a+(b-a)*.9,n,1.3,.3,g,lit=.22 if bi<8 else .5,nd=2)
    # the nose: closed plates to a point, the seams gathering there still lit
    sweep(M,[[V(108,k) for k in range(5)],[V(121,k) for k in range(5)],[V(128,k) for k in range(5)]],lambda i,j:(MID if i==0 else LIGHT,FSH[j]),cap0=False,cap1=(LIGHT,1.0))
    for k in range(5):
        a=(V(108,k)+V(108,k+1))/2;b=(V(121,k)+V(121,k+1))/2;n=_n(np.cross(V(108,k+1)-V(108,k),b-a))
        if n@a<0:n=-n
        strip(M,a+(b-a)*.1,b,n,1.0,.3,GLOW)
    # the crown: five blades standing off the fore hull and closing round the prow, as the Vault's keepers close over its
    # doors; three are whole, one is snapped and one is a stub
    for k,(zend,brk) in enumerate(((120,False),(74,True),(120,False),(54,True),(120,False))):
        d=np.array([cos(A[k]),sin(A[k]),0]);t=np.array([-sin(A[k]),cos(A[k]),0]);ST=[(26,4.5,2.2),(48,10.5,6.0),(84,13.5,5.0),(120,13.0,1.6)];S=[]
        for z,off,rs in ST:
            if z>zend:
                z0_,o0,r0_=S_prev;f=(zend-z0_)/(z-z0_);z,off,rs=zend,o0+(off-o0)*f,r0_+(rs-r0_)*f
            S.append([d*(Rz(z)+off)+np.array([0,0,z])+(d*cos(q*TAU/5)+t*sin(q*TAU/5))*rs for q in range(5)]);S_prev=(z,off,rs)
            if z>=zend:break
        sweep(M,S,lambda i,q:(MID,[1.0,.92,.78,.78,.92][q]),cap0=(DARK,1.0),cap1=False if brk else (LIGHT,1.0))
        if brk:fracture(M,S[-1],sum(S[-2])/5,g,2.5,DARK,1.0)
        for i in range(len(S)-1):
            for q in (0,2,3):
                kq=(q+1)%5;p0=(S[i][q]+S[i][kq])/2;p1=(S[i+1][q]+S[i+1][kq])/2;n=_n(np.cross(S[i][kq]-S[i][q],p1-p0));c=(sum(S[i])+sum(S[i+1]))/10
                if n@(p0-c)<0:n=-n
                if g.random()<(.75 if not brk else .3):strip(M,p0+(p1-p0)*.08,p1-(p1-p0)*.08,n,.9,.25,GLOW)
    # the spine: a five-sided conduit down the axis, parted at the chamber and broken off aft
    for z0,z1,brk in ((27,106,False),(-27,-84,True)):
        S=sweep(M,[[np.array([3.4*cos(a),3.4*sin(a),z0]) for a in A],[np.array([(3.4 if not brk else 2.6)*cos(a)+(4 if brk else 0),(3.4 if not brk else 2.6)*sin(a)-(6 if brk else 0),z1]) for a in A]],lambda i,j:(MID,FSH[j]*.9),cap0=(DARK,.8),cap1=False if brk else (DARK,.8))
        if brk:fracture(M,S[-1],sum(S[0])/5,g,2.0,DARK,.9)
        for k in (0,2,3):
            a=(S[0][k]+S[0][(k+1)%5])/2;b=(S[1][k]+S[1][(k+1)%5])/2;n=_n([a[0],a[1],0]);dashes(M,a+(b-a)*.05,a+(b-a)*.95,n,.8,.22,g,lit=.5,nd=4)
        for z in ZS:                                                     # hangers from the spine to each rib it passes
            if min(z0,z1)<z<max(z0,z1) and (not brk or z>-70):
                for k in (0,2,3):
                    t=(z-z0)/(z1-z0);o=np.array([4*t if brk else 0,-6*t if brk else 0,0]);m=(V(z,k,-4)+V(z,k+1,-4))/2;beam(M,[o+_n([m[0],m[1],0])*3+[0,0,z],m],(0,0,1),BOX(1.1,1.1),(DARK,1.6),cap0=False,cap1=False)
    # the core chamber: the socket ring across the hull, its five leaves' seams lit on both faces, struts to the longerons,
    # and a claw from each strut's root reaching fore and aft round where the core sits
    Rc=rotz(PI/2)@rotx(PI/2);prof=[(13.5,-3),(24,-4.6),(27.5,-2),(27.5,2),(24,4.6),(13.5,3),(13.5,-3)]
    lathe(M,prof,lambda i,j:((MID,1.0+.04*(j%2)) if i in (0,4) else (DARK,.5) if i==5 else (LIGHT,.9*FSH[j]) if i==2 else (DARK,1.5)),o=(0,0,0),R=Rc)
    for i,f in ((0,-1),(4,1)):
        A0=lring(prof[i][0],prof[i][1],5,0,(0,0,0),Rc);B0=lring(prof[i+1][0],prof[i+1][1],5,0,(0,0,0),Rc)
        if f>0:A0,B0=B0,A0
        for j in range(5):
            _,_,_,_,n=lface(prof,i,j,5,0,(0,0,0),Rc);_,_,_,_,n2=lface(prof,i,(j-1)%5,5,0,(0,0,0),Rc);strip(M,A0[j]+(B0[j]-A0[j])*.08,A0[j]+(B0[j]-A0[j])*.95,n+n2,1.3,.3,GLOW)
    P0=lring(27.5,0,5,0,(0,0,0),Rc)
    for k in range(5):
        p=P0[k];u=_n(p);kk=min(range(5),key=lambda q:np.linalg.norm(V(0,q)-u*37));beam(M,[p-u*1.0,V(0,kk,-2.5)],(0,0,1),BOX(3.2,3.0),lambda i,j:(MID,[.8,1.0,.8,1.0][j]),cap0=False,cap1=False)
        for f in (1,-1):
            pts=[u*25.5+[0,0,f*3.5],u*24+[0,0,f*10],u*19+[0,0,f*15.5],u*13.5+[0,0,f*18]];S=beam(M,pts,[u*.6+[0,0,f*.8]]*4,BOX(4.2,2.6),lambda i,j:(LIGHT,[.75,.95,1.0,.9][j]),[1,.9,.75,.5],cap0=False,cap1=True)
            strip(M,pts[1]+(u*.6+np.array([0,0,f*.8]))*1.2,pts[2]+(u*.6+np.array([0,0,f*.8]))*1.1,u*.6+np.array([0,0,f*.8]),1.1,.25,GLOW)
    # loose pieces drifting just off the torn end: two plates and a length of rib
    for (x,y,z),r,w,l in (((26,-34,-108),(.7,.4,1.1),15,18),((-38,14,-116),(2.1,1.0,.3),12,13)):
        B=Mesh();sweep(B,[[(-w/2,-1.2,-l/2),(w/2,-1.2,-l/2),(w/2*.8,-1.2,l/2),(-w/2,-1.2,l/2*.7)],[(-w/2,1.2,-l/2),(w/2,1.2,-l/2),(w/2*.8,1.2,l/2),(-w/2,1.2,l/2*.7)]],(DARK,1.2),cap0=(DARK,.9),cap1=(MID,1.0))
        put(M,B,(x,y,z),rotx(r[0])@roty(r[1])@rotz(r[2]))
    B=Mesh();beam(B,[(-11,0,0),(11,0,0)],(0,1,0),BOX(2.6,5.5),(DARK,1.6));put(M,B,(8,31,-119),rotz(.5)@roty(.6))
    return clean(M)

# name -> (builder, where the core sits in the model's own metres, ground level or None for a site in space, notes)
MODELS={'ruinS':(ruin_s,(0,3.0,0),0.0),'ruinL':(ruin_l,(0,6.0,0),0.0),'vault':(vault,(0,0,0),None),'pwreck':(pwreck,(0,0,0),None),'pcore':(pcore,(0,0,0),None)}
SHEET=[('ruinS','Small surface ruin','A ring of five stones about a sunken socket; one stands, one leans, the rest are down.'),
       ('ruinL','Large surface ruin','A five-ribbed dome fallen in over its socket, a broken spire and a half-buried arch.'),
       ('vault','The Vault','The Seal: intact, every seam alight; the stepped door on both faces closes on the core\'s bore.'),
       ('pwreck','Precursor wreck','The fore part of a five-sided hull, ribs bare amidships round the core chamber.'),
       ('pcore','The core','A ten-faced seed of light in a shell of ten plates.')]
