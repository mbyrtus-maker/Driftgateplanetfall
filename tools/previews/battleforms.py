# Driftgate Planetfall: six hulls with a cruise look and a battle formation (preview, not in the model pack yet), 22 Dec 2026.
# Matt: "Design two ships that have a normal look and then parts open up and they have a battle formation look", then "with the
# exception of the thistle, make one of these varkesh, one ostrava one halcyon and the other the freeport faction".
# Matt, the same day: "Lets call these the gunboat classes for each faction." Each power's ship is built in its own hull language (hulls.py):
#   CALTROP, Halcyon gunboat: closed, a needle-nosed bird with thin swept wings. The wing splits into four, and the gun
#     blade folded aft at each tip swings forward like a switchblade; the nose parts round a cannon, cooling feathers flare.
#   WINDLASS, Varkesh gunboat: closed, a broad armoured slab. The hull rolls a quarter turn about its level cockpit, the
#     torpedo bay doors swing out and become four wings, and two gun pods run out on masts above and below.
#   LARIAT, Ostrova gunboat: closed, a faceted gem lying flat in its reactor halo. The halo tips upright round the ship
#     and its folded lances turn to face ahead; the spire runs out through it, crystal shards lift.
#   HUCKSTER, Freeport gunboat: closed, a smooth pod hauler. The front pods slide out and gape on gun batteries, the
#     rear pods ride up over the shoulders and open on missile cells, and the cargo crane is the main gun.
#   THISTLE, the Brood gunboat (Matt: "a good brood idea"): closed, a thorned seed pod of chitin. Three toothed petals fold
#     back and curl, baring flesh, a maw and hooked jaws; a spitter on each petal turns to face ahead.
#   JACKDAW, the Unbound gunboat (Matt: "take pieces of all these gunboats (except the thistle)"): a Huckster's hull and engines, a
#     Windlass's cockpit and heavy cannon, a Caltrop's right wings, half a Lariat's halo, welded together.
# A ship is a list of rigid parts: {n name, p parent, v pivot, m moves, M mesh}. A move is ('r',axis,deg0,deg1,t0,t1) about the
# pivot, ('s',(x,y,z),t0,t1) or ('g',t0,t1), which grows the part from nothing at its pivot; t runs 0 (cruise) to 1 (battle). Meshes are authored in place, in the pose where every move
# is at zero. Nose +z, up +y. Usage: python3 battleforms.py OUT.json (the viewer's data).
import base64,json,math,os,sys
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from hulls import LENS,HEX,DIA,hex_role,cbox,drivebox,loft_top
from freehold import (Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,barrel,ring,on_hull,tube,torpedo,PI,C,PR,pod_role,
    band,worn,seams,collar,canopy,cut,inset,slab,fin,nacelle,prong,scoop,lamp)

class Ship:
    def __init__(s,key,name,cls,fac):s.key,s.name,s.cls,s.parts,s.fac=key,name,cls,[],fac
    def part(s,n,p=None,v=(0,0,0),m=(),seed=1):
        M=Mesh(seed);s.parts.append(dict(n=n,p=p,v=tuple(v),m=list(m),M=M));return M
ease=lambda x:x*x*(3-2*x)
def rotm(ax,deg):
    a=math.radians(deg);x,y,z=np.array(ax,float)/np.linalg.norm(ax);c,s=math.cos(a),math.sin(a);k=1-c
    return np.array([[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]])
def pose(ship,t):
    # each part's 4x4 matrix at t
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

def slabxz(M,poly,y,th,role=LIGHT,sh=.98,bev=.03,sx=1,flat=None):slab(M,poly,lambda p:(sx*p[0],y,p[1]),th,role,sh,bev,flat)
def lay(M,poly,y,s,t=.007,role=ACC,sh=.95,sx=1):
    # a panel laid on a slab's face at height y, standing t proud on the s side
    if len(poly)>=3:plate(M,[(sx*p[0],y+s*(t/2-.002),p[1]) for p in poly],t,role,sh)
def disc(M,c,r,h,role=MID,rim=ACC):
    # a pivot housing: a short drum along y with a rim and a bolt
    x,y,z=c;M.tube([(x,y-h/2,z),(x,y+h/2,z)],[r,r],18,lambda i,j,n,p:(role,.95),up=(1,0,0))
    ring(M,(x,y+h/2,z),r*.82,r*.1,rim,seg=20,sides=4,axis='y');ring(M,(x,y-h/2,z),r*.82,r*.1,rim,seg=20,sides=4,axis='y')
    M.tube([(x,y-h/2-.012,z),(x,y+h/2+.012,z)],[r*.34,r*.34],6,lambda i,j,n,p:(DARK,1.2),up=(1,0,0))

def oct_(w,h,k=.3,dx=0,dy=0):
    c=k*min(w,h);return [(dx+x,dy+y) for x,y in ((w,-h+c),(w,h-c),(w-c,h),(-w+c,h),(-w,h-c),(-w,-h+c),(-w+c,-h),(w-c,-h))]
octr=lambda i,j:(LIGHT,(.93,1,1.03,1,.93,.86,.8,.86)[j]) if i>=0 else (MID,.85)
# ------------------------------------------------------------------ thin curved wings, for the Halcyon and Ostrova hulls
def foil(M,secs,f,role=LIGHT,sh=.98,edge=None,cap=True):
    # a wing skinned through aerofoil sections: secs = [(s, lead, trail, thickness)], f(s,c,h) puts a point in space (c along
    # the chord, h off the plane); edge: the role of a strip along the leading edge
    S_=[]
    for s,a,b,t in secs:
        c=lambda k:a+(b-a)*k
        S_.append([np.array(f(s,c(k),h*t),float) for k,h in ((0,0),(.14,.42),(.5,.5),(1,0),(.5,-.5),(.14,-.42))])
    for i in range(len(S_)-1):
        A,B=S_[i],S_[i+1];ref=(sum(A)+sum(B))/12
        for j in range(6):
            k=(j+1)%6;ro=edge if edge is not None and j in (0,5) else role;q=sh*(1,1,.96,.82,.84,.86)[j]
            M.tri(A[j],A[k],B[k],ro,q,ref=ref);M.tri(A[j],B[k],B[j],ro,q,ref=ref)
    if cap:
        ref=(sum(S_[0])+sum(S_[-1]))/12
        for e in (S_[0],S_[-1]):
            m=sum(e)/6
            for j in range(6):M.tri(m,e[j],e[(j+1)%6],role,sh*.85,ref=ref)
def styled_ship(style):
    def deco(fn):
        def g():
            old=Mesh.style;Mesh.style=style
            try:return fn()
            finally:Mesh.style=old
        return g
    return deco
def node(M,p,r,long=1.6):M.blob(tuple(p),r,WIN,sub=1,squash=(1,1,long),noise=0)

# ------------------------------------------------------------------ the small point-defence gun on each hull's back and belly
def pdgun(S,par,z,y,s,style,el=14,k=1.0,yaw=0):
    # Matt, 22 Dec 2026: "Put a point defense small gun some where on the top and bottom of each hull". One gun on a turning
    # mount at (0,y,z), s=1 the back, -1 the belly; it is on a part that never folds away, so it works closed and open.
    # The head is its own part, so the game can turn it; el: how far the gun is raised off the hull, degrees
    nm='pd'+('T' if s>0 else 'B');V=lambda x,h,q:(x*k,y+s*h*k,z+q*k)
    B=S.part(nm+'base',par,(0,y,z),[],820);G=S.part(nm,nm+'base',(0,y,z),[('r',(0,1,0),yaw,yaw,0,1)] if yaw else [],821)
    e=math.radians(el);A=lambda x,u,v:V(x,.06+math.sin(e)*u+math.cos(e)*v,math.cos(e)*u-math.sin(e)*v)      # along the gun, off the gun
    if style=='brood':
        B.blob(V(0,.0,0),.075*k,ACC,sub=2,squash=(1,.6,1),noise=0)
        for i in range(6):a=i/6*2*PI;c,q=math.cos(a),math.sin(a);B.spine(V(c*.065,.01,q*.065),[c*.5,s,q*.5],[-c*.4,s,-q*.4],.07*k,.013*k,LIGHT,segs=4)
        G.blob(V(0,.055,-.01),.056*k,WIN,sub=2,squash=(1,.9,1.15),noise=0);G.blob(V(0,.082,-.02),.05*k,LIGHT,sub=2,squash=(1,.55,1.2),noise=0)
        G.tube([A(0,.02,0),A(0,.08,0),A(0,.14,0),A(0,.165,0)],[.034*k,.024*k,.022*k,.03*k],9,lambda i,j,n,p:(ACC,.9+.1*(i%2)),cap1=False);G.blob(A(0,.158,0),.02*k,GLOW,sub=1,noise=0)
        return
    n={'varkesh':8,'ostrova':6}.get(style,20)
    B.tube([V(0,-.03,0),V(0,.012,0),V(0,.022,0)],[.074*k,.074*k,.06*k],n,lambda i,j,nn,p:(MID,.95),up=(1,0,0));ring(B,V(0,.013,0),.07*k,.007*k,ACC,seg=n,sides=5,axis='y')
    if style=='varkesh':
        cbox(G,V(0,.056,-.008),(.092*k,.07*k,.115*k),MID,(.85,.85),1.05,.25)
        for sx in (1,-1):cbox(G,V(sx*.05,.056,.0),(.016*k,.05*k,.075*k),DARK,sh=1.2)
    elif style=='ostrova':
        G.blob(V(0,.056,-.005),.056*k,LIGHT,sub=1,squash=(1,.85,1.3),noise=0);G.blob(V(0,.085,-.025),.024*k,GLASS,sub=1,squash=(1,1,1.6),noise=0)
    else:
        G.blob(V(0,.045,-.005),.056*k,LIGHT,sub=2,squash=(1,.85,1.12),noise=0);G.blob(V(0,.082,-.018),.022*k,GLASS,sub=1,squash=(1,.7,1.2),noise=0)
    G.tube([A(0,.02,0),A(0,.075,0)],[.024*k,.02*k],10,lambda i,j,nn,p:(DARK,1.2));G.tube([A(0,.07,0),A(0,.17,0)],[.0105*k]*2,10,lambda i,j,nn,p:(DARK,1.35))
    G.tube([A(0,.155,0),A(0,.185,0)],[.015*k]*2,10,lambda i,j,nn,p:(MID,.9))

# ------------------------------------------------------------------ the gunboats' own weapons
# Matt, 22 Dec 2026: "design some things that will be unique to the gunboat and will not be able to be replaced in the loadout".
# Machine guns are jacketed and vented with a flash hider, lasers are finned housings ending in a lit lens, the heavy cannon is a
# fat stepped barrel in a recoil sleeve; each points along +z from b.
def mgun(M,b,L,r):
    b=np.array(b,float);Z=lambda t:b+[0,0,L*t]
    M.tube([Z(0),Z(.24),Z(.3)],[r*2.1,r*2.1,r*1.4],8,lambda i,j,n,p:(MID,.95));M.tube([Z(.28),Z(.74)],[r*1.35]*2,8,lambda i,j,n,p:(DARK,1.15 if j%2 else .7))
    for t in (.36,.47,.58,.69):ring(M,Z(t),r*1.35,r*.28,MID,seg=10,sides=4)
    M.tube([Z(.72),Z(.92)],[r*.8]*2,8,lambda i,j,n,p:(DARK,1.3));M.tube([Z(.88),Z(1)],[r*1.05,r*1.4],8,lambda i,j,n,p:(MID,.85),cap1=False);M.tube([Z(.97),Z(.975)],[r*1.2]*2,8,lambda i,j,n,p:(DARK,.4))
def lasgun(M,b,L,r):
    b=np.array(b,float);Z=lambda t:b+[0,0,L*t];n=6 if Mesh.style=='varkesh' else 12
    M.tube([Z(0),Z(.08),Z(.46),Z(.54)],[r*1.5,r*2,r*2,r*1.2],n,lambda i,j,nn,p:(MID,1.0))
    for t in (.16,.25,.34,.43):ring(M,Z(t),r*2,r*.26,DARK,seg=n,sides=4)
    M.tube([Z(.52),Z(.86)],[r*1.05,r*.95],n,lambda i,j,nn,p:(LIGHT,.95));ring(M,Z(.7),r*1.0,r*.3,ACC,seg=n,sides=4)
    M.tube([Z(.84),Z(.9),Z(1)],[r*1.0,r*1.65,r*1.65],n,lambda i,j,nn,p:(MID,.9),cap1=False);M.blob(tuple(Z(.97)),r*1.35,WIN,sub=1,squash=(1,1,.6),noise=0)
def heavy(M,b,L,r):
    b=np.array(b,float);Z=lambda t:b+[0,0,L*t];n=8 if Mesh.style=='varkesh' else 16
    M.tube([Z(0),Z(.2),Z(.24)],[r*1.7,r*1.7,r*1.45],n,lambda i,j,nn,p:(MID,1.0));M.tube([Z(.22),Z(.5)],[r*1.35]*2,n,lambda i,j,nn,p:(DARK,1.2))
    for t in (.29,.36,.43):ring(M,Z(t),r*1.36,r*.13,GLOW,seg=n,sides=4)
    M.tube([Z(.48),Z(.53)],[r*1.55]*2,n,lambda i,j,nn,p:(ACC,.95));M.tube([Z(.5),Z(.86)],[r*1.05,r*.95],n,lambda i,j,nn,p:(MID,.9))
    M.tube([Z(.84),Z(.88),Z(1)],[r*1.0,r*1.5,r*1.5],n,lambda i,j,nn,p:(MID,.8),cap1=False);M.tube([Z(.96),Z(.965)],[r*1.2]*2,n,lambda i,j,nn,p:(DARK,.35));ring(M,Z(1),r*1.35,r*.17,DARK,seg=n,sides=4)
def tubeface(M,c,r,kind):
    # a launcher's mouth facing +z at c: a torpedo, a missile, or a swarm pod's eight small cells
    c=np.array(c,float);M.tube([c-[0,0,.05],c+[0,0,.012]],[r*1.14]*2,12,lambda i,j,n,p:(MID,1.0) if i>=0 else (DARK,.5),cap1=False);M.tube([c,c+[0,0,.002]],[r*1.0]*2,12,lambda i,j,n,p:(DARK,.45))
    if kind=='s':
        for k in range(7):a=k/7*2*PI;q=c+[math.cos(a)*r*.68,math.sin(a)*r*.68,0];M.tube([q,q+[0,0,.02]],[r*.24,r*.05],6,lambda i,j,n,p:(WIN,.9))
        M.tube([c,c+[0,0,.02]],[r*.24,r*.05],6,lambda i,j,n,p:(WIN,.9))
    else:M.tube([c,c+[0,0,.012],c+[0,0,.012+r*1.3]],[r*.84,r*.8,r*.08],12,lambda i,j,n,p:(ACC,1.0) if kind=='t' else (LIGHT,1.0))

def sup(w,h,dy=0,dx=0,n=2.7,N=24):
    # a rounded box, N points anticlockwise from +x
    f=lambda v:math.copysign(abs(v)**(2/n),v)
    return [(dx+w*f(math.cos(a)),dy+h*f(math.sin(a))) for a in (np.arange(N)+.5)/N*2*PI]
# ------------------------------------------------------------------ Caltrop: Halcyon gunboat
@styled_ship('halcyon')
def caltrop():
    # the line's needle-nosed bird built up to a gunboat: a deep-chested lens hull, a pair of side drives, thick curved wings
    S=Ship('caltrop','Caltrop','Halcyon gunboat',fac='halcyon')
    M=S.part('hull',seed=301);HX=.265;PX,PZ=.845,-.24
    H=[(-1.0,LENS(.18,.165,0,16)),(-.7,LENS(.265,.225,0,16)),(-.2,LENS(.295,.25,0,16)),(.3,LENS(.25,.222,0,16)),(.68,LENS(.17,.155,-.01,16)),(.9,LENS(.122,.115,-.018,16))]
    lr=lambda i,j:(LIGHT,(1.0,1.03,1.05,1.06,1.06,1.05,1.03,1.0)[j]) if 0<=j<8 and i>=0 else (MID,.95)
    loft(M,H,lr);M.blob((0,.185,.38),.15,GLASS,sub=3,squash=(.9,.86,2.4),noise=0)
    on_hull(M,H,.0,.06,.06,.014,ACC,.95)
    for k in range(3):on_hull(M,H,-.56-k*.11,-.5-k*.11,.11,.01,ACC,.9)                                      # the line's spine stripes
    M.tube([(0,0,-.92),(0,0,-1.05),(0,0,-1.14)],[.18,.2,.18],20,lambda i,j,n,p:(MID,.95),cap0=False,cap1=False);M.vent((0,0,-1.14),.16,.1)
    ring(M,(0,0,-1.02),.2,.013,ACC,seg=28,sides=5)
    for sx in (1,-1):
        M.tube([(sx*HX,-.0,-.52),(sx*HX,0,-.4),(sx*HX,0,.3),(sx*HX,0,.5)],[.03,.075,.075,.02],12,lambda i,j,n,p:(MID,1.0))           # a smooth root fairing, the wings' hinge
        foil(M,[(.08,-.5,-.9,.046),(.26,-.7,-1.0,.038),(.47,-.92,-1.1,.022)],lambda s,c,h:(sx*(.14+s*.5+h),.11+s*.92,c),ACC,.95)   # canted tail
        foil(M,[(.1,.7,.48,.046),(.33,.55,.4,.03),(.43,.45,.38,.014)],lambda s,c,h:(sx*s,-.03+h,c),LIGHT,1.0)                 # canards
        # a side drive under each root: intake, casing, bell
        nx,ny=sx*.185,-.165
        M.tube([(nx,ny,-1.0),(nx,ny,-.9),(nx,ny,-.45),(nx,ny,-.08),(nx,ny,.02)],[.072,.088,.1,.09,.078],16,lambda i,j,n,p:(MID,1.0) if i else (DARK,1.2))
        M.tube([(nx,ny,.015),(nx,ny,.03)],[.066,.06],16,lambda i,j,n,p:(DARK,.7));ring(M,(nx,ny,.02),.075,.01,LIGHT,seg=22,sides=5);ring(M,(nx,ny,-.88),.091,.009,ACC,seg=22,sides=5)
        M.tube([(nx,ny,-.98),(nx,ny,-1.07)],[.07,.08],16,lambda i,j,n,p:(MID,.95),cap0=False,cap1=False);M.vent((nx,ny,-1.07),.066,.1)
    # the nose: two halves that part round the cannon
    M.tube([(0,-.018,.88),(0,-.018,.905)],[.095,.095],12,lambda i,j,n,p:(DARK,.7))
    for sx,n in ((1,'noseR'),(-1,'noseL')):
        N=S.part(n,'hull',(sx*.08,0,.93),[('r',(0,1,0),0,sx*20,.62,.86),('s',(sx*.03,0,-.03),.62,.86)],302)
        half=lambda w,h,dy:[(math.cos(a)*w*sx+sx*.002,math.sin(a)*h*(1 if math.sin(a)>0 else .7)+dy) for a in np.linspace(-PI/2,PI/2,9)]
        loft(N,[(.902,half(.122,.115,-.018)),(1.08,half(.088,.082,-.024)),(1.26,half(.048,.045,-.03)),(1.42,half(.006,.006,-.034))],lambda i,j:(DARK,.8) if j==8 or i<0 else ((LIGHT,1.03) if j>3 else (MID,.95)))
    G=S.part('cannon','hull',(0,0,0),[('s',(0,0,.34),.72,1.0)],303)
    tube(G,[(0,-.02,.5),(0,-.02,.86)],[.064,.056],LIGHT,.9,12);ring(G,(0,-.02,.78),.062,.011,ACC,seg=18,sides=5)
    for sx in (1,-1):mgun(G,(sx*.034,-.02,.78),.42,.0165)                                       # the twin machine gun
    # a shield emitter rises from the back
    B=S.part('emitter','hull',(0,0,0),[('s',(0,.13,0),.55,.8)],304)
    tube(B,[(0,.06,-.24),(0,.19,-.24)],[.04,.04],MID,.9,10);B.blob((0,.2,-.24),.14,LIGHT,sub=2,squash=(1,.32,1.25),noise=0);ring(B,(0,.234,-.24),.09,.016,WIN,seg=24,sides=5,axis='y')
    M.blob((0,.222,-.24),.17,MID,sub=2,squash=(1,.28,1.3),noise=0)
    # cooling feathers round the drive
    for k,a in enumerate((62,118,270)):
        a=math.radians(a);ax=(-math.sin(a),math.cos(a),0);rr=.24;pv=(math.cos(a)*rr,math.sin(a)*rr*.86,-.72)
        Q=S.part(f'petal{k}','hull',pv,[('r',ax,0,-36,.6,.9)],305);u,t=np.array([math.cos(a),math.sin(a),0]),np.array(ax)
        f=lambda s,c,h:np.array(pv)+t*c+u*(h+.008-.05*(s/.36)**2*.4)+np.array([0,0,-s])
        foil(Q,[(0,-.07,.07,.03),(.14,-.095,.095,.032),(.27,-.07,.07,.024),(.36,-.016,.016,.01)],f,LIGHT,1.0,edge=ACC)
        Q.tube([f(s,0,-.5*.036) for s in (.04,.14,.25)],[.012]*3,5,lambda i,j,n,p:(GLOW,.9))
    W0=[(.265,.56,-.52,.075),(.4,.32,-.51,.078),(.57,.11,-.48,.072),(.745,-.04,-.43,.064),(.845,-.11,-.39,.056)]
    B0=[(-.14,-.05,.07,.05),(-.03,-.1,.13,.062),(.2,-.105,.24,.064),(.45,-.08,.225,.058),(.72,-.045,.14,.046),(.95,-.015,.055,.03),(1.06,.0,.01,.012)]
    for sx,sn in ((1,'R'),(-1,'L')):
        for s,un in ((1,'U'),(-1,'D')):
            y=s*.044;W=S.part('wing'+sn+un,'hull',(sx*HX,0,0),[('r',(0,0,1),0,sx*s*31,.0,.42)],306)
            foil(W,W0,lambda q,c,h:(sx*q,y+h,c),LIGHT,1.0)
            lay(W,[(.43,.06),(.67,-.11),(.67,-.35),(.43,-.37)],y+s*.036,s,t=.007,role=ACC,sh=.9,sx=sx)
            for x0 in (.47,.57,.67):lay(W,[(x0-.015,.0-.4*(x0-.47)),(x0+.015,-.01-.4*(x0-.47)),(x0+.015,-.38),(x0-.015,-.38)],y-s*.037,-s,t=.005,role=ACC,sh=.9,sx=sx)
            J=S.part('blade'+sn+un,'wing'+sn+un,(sx*PX,0,PZ),[('r',(0,1,0),sx*146,0,.3,.78)],307)
            foil(J,B0,lambda q,c,h:(sx*(PX+c),y+h,PZ+q),LIGHT,1.02)
            J.tube([(sx*PX,y-.041,PZ),(sx*PX,y+.041,PZ)],[.1,.1],20,lambda i,j,n,p:(MID,1.0),up=(1,0,0));ring(J,(sx*PX,y+s*.043,PZ),.07,.014,WIN,seg=22,sides=5,axis='y')
            node(J,(sx*PX,y,PZ+1.03),.034,2.0)
            lay(J,[(PX+.07,PZ+.3),(PX+.18,PZ+.28),(PX+.13,PZ+.66),(PX+.06,PZ+.68)],y+s*.026,s,t=.007,role=ACC,sh=.9,sx=sx)
            gx,gy=sx*(PX+.0),y+s*.04
            J.blob((gx,gy,PZ+.33),.046,MID,sub=2,squash=(1,.9,5.2),noise=0)
            U=S.part('gun'+sn+un,'blade'+sn+un,(0,0,0),[('s',(0,0,.52),.72,.95)],308);lasgun(U,(gx,gy,PZ+.12),.46,.0185)     # one of the four linked lasers
    # a launcher slides out of each flank into the gap between the wings: a torpedo, two missiles, two swarm pods
    for sx,sn in ((1,'R'),(-1,'L')):
        Q=S.part('rack'+sn,'hull',(0,0,0),[('s',(sx*.38,0,0),.4,.72)],309);x=sx*.135
        Q.tube([(sx*-.12,0,-.12),(x,0,-.12)],[.026,.026],10,lambda i,j,n,p:(MID,1.0))
        loft(Q,[(-.34,sup(.05,.03,0,x)),(-.27,sup(.098,.05,0,x)),(.03,sup(.104,.053,0,x)),(.05,sup(.1,.05,0,x))],lambda i,j:(DARK,1.0) if i<0 else ((LIGHT,1.0) if j<12 else (MID,.95)));loft(Q,[(-.06,sup(.107,.056,0,x)),(-.03,sup(.107,.056,0,x))],lambda i,j:(ACC,.95))
        tubeface(Q,(x,0,.055),.031,'t')
        for s in (1,-1):tubeface(Q,(x+sx*.056,s*.022,.055),.0165,'m');tubeface(Q,(x-sx*.056,s*.022,.055),.0185,'s')
    pdgun(S,'hull',-.6,.222,1,'halcyon',el=34,k=1.3);pdgun(S,'hull',.08,-.226,-1,'halcyon')
    return S

# ------------------------------------------------------------------ Windlass: Varkesh gunboat
@styled_ship('varkesh')
def windlass():
    # armour first: a hex core under bolted slabs, a slit canopy over a chisel prow, square drives, heavy exposed guns
    S=Ship('windlass','Windlass','Varkesh gunboat',fac='varkesh')
    M=S.part('pod',seed=401)
    H=[(-.02,HEX(.2,.19)),(.36,HEX(.235,.215)),(.72,HEX(.21,.185)),(.98,HEX(.17,.12,-.035)),(1.18,HEX(.13,.04,-.075))]
    loft(M,H,hex_role);on_hull(M,H,.5,.86,.095,.035,GLASS);on_hull(M,H,.44,.5,.13,.045,ACC,.9);box(M,(0,loft_top(H,.68)+.03,.68),(.014,.02,.36),DARK,sh=1.2)
    for sx in (1,-1):
        plate(M,[(sx*.04,loft_top(H,.92)+.012,.92),(sx*.1,loft_top(H,.92)-.0,.92),(sx*.075,loft_top(H,1.16)-.0,1.17),(sx*.03,loft_top(H,1.16)+.012,1.17)],.03,ACC)
        cbox(M,(sx*.225,-.03,.6),(.07,.16,.42),MID,(.8,.8),1.0);mgun(M,(sx*.225,-.06,.76),.46,.025)
        for z in (.47,.6,.73):box(M,(sx*.262,-.0,z),(.014,.08,.05),DARK,sh=1.2)
    cbox(M,(0,-.17,.72),(.2,.09,.5),DARK,(.7,.6),1.1)
    K=S.part('carriage',None,(0,0,0),[('r',(0,0,1),0,90,.0,.38)],402);W,Hh=.46,.2
    loft(K,[(-.86,oct_(W,.1)),(.0,oct_(W,.1))],lambda i,j:(DARK,1.15))
    loft(K,[(-.04,oct_(W,Hh,.22)),(.09,oct_(W,Hh,.22)),(.22,oct_(.34,.3,.5))],lambda i,j:(MID,(.95,1.05,1.08,1.05,.95,.8,.75,.8)[j]) if i>=0 else (MID,.8))
    cbox(K,(0,0,-.88),(W*2,Hh*2,.2),MID,(1,1),1.0,.24)
    for z,r,w,ro in ((.235,.3,.045,DARK),(.3,.285,.03,MID)):ring(K,(0,0,z),r,w,ro,seg=12,sides=4)
    for k in range(6):a=(k+.5)/6*2*PI;cbox(K,(math.cos(a)*.31,math.sin(a)*.31,.25),(.085,.085,.11),ACC if k%3==1 else MID,(.8,.8),.95)
    for sx in (1,-1):
        cbox(K,(sx*.43,0,-.4),(.075,Hh*2,.82),MID,(1,1),1.0,.3)
        for z in (-.02,-.76):
            for s in (1,-1):box(K,(sx*.33,s*(Hh+.006),z),(.05,.03,.05),DARK,sh=1.3);box(K,(sx*.15,s*(Hh+.006),z),(.05,.03,.05),DARK,sh=1.3)      # bolts
        drivebox(K,(sx*.215,0,-1.02),(.34,.33,.2),-1.2,.12);cbox(K,(sx*.215,0,-1.0),(.37,.36,.04),ACC,sh=.95)
        for z in (-.7,-.42,-.14):
            for s in (1,-1):box(K,(sx*.427,s*Hh,z),(.07,.06,.11),DARK,sh=1.25)
        for s in (1,-1):
            plate(K,[(sx*.4,s*.16,-.82),(sx*.52,s*.4,-1.04),(sx*.52,s*.4,-1.2),(sx*.4,s*.16,-1.1)],.055,MID);plate(K,[(sx*.49,s*.34,-.985),(sx*.522,s*.404,-1.04),(sx*.522,s*.404,-1.2),(sx*.49,s*.34,-1.17)],.065,ACC,.95)
            cbox(K,(sx*.3,s*(Hh+.004),.035),(.2,.03,.09),ACC,sh=.95)
    for s in (1,-1):
        for x in (-.1,.1):torpedo(K,(x,s*.142,-.76),.68,.046)                                                       # four torpedoes, two a side
        for x in (-.29,.29):
            if s>0:                                                                                                  # four missiles in the bays above
                for dx in (-.034,.034):torpedo(K,(x+dx,s*.142,-.72),.6,.024,role=LIGHT)
            else:cbox(K,(x,s*.142,-.42),(.13,.085,.6),MID,sh=1.0);tubeface(K,(x,s*.142,-.115),.036,'s')               # and a swarm pod in each below
        for x in (-.195,0,.195):box(K,(x,s*.102,-.42),(.03,.014,.68),GLOW,sh=.8)
        for z in (-.62,-.3):box(K,(0,s*.112,z),(.72,.05,.035),MID,sh=.85)
    n=0
    for e in (1,-1):
        for s in (1,-1):
            hx=.427;nm=f'door{n}';y=s*(Hh+.036)
            D=S.part(nm,'carriage',(e*hx,s*Hh,0),[('r',(0,0,1),0,-e*s*106,.3,.64)],403)
            DP=[(.012,-.7),(.012,-.12),(.07,-.05),(hx+.02,-.04),(hx+.02,-.775),(.07,-.775)]
            slabxz(D,DP,y,.066,role=MID,sh=1.02,sx=e,bev=.022);yo=y+s*.033;yi=y-s*.033
            lay(D,[(.08,-.69),(.2,-.69),(.2,-.13),(.08,-.13)],yo,s,t=.022,role=MID,sh=.88,sx=e);lay(D,[(.24,-.69),(.37,-.69),(.37,-.46),(.24,-.46)],yo,s,t=.022,role=MID,sh=.9,sx=e)
            lay(D,[(.24,-.41),(.37,-.41),(.37,-.33),(.24,-.33)],yo,s,t=.026,sx=e);lay(D,[(.24,-.28),(.37,-.28),(.37,-.13),(.24,-.13)],yo,s,t=.022,role=DARK,sh=1.2,sx=e)
            for z in (-.65,-.17):
                for x in (.1,.18):lay(D,[(x-.012,z-.012),(x+.012,z-.012),(x+.012,z+.012),(x-.012,z+.012)],yo+s*.02,s,t=.014,role=DARK,sh=1.3,sx=e)
            lay(D,[(.08,-.67),(.36,-.67),(.36,-.15),(.08,-.15)],yi,-s,t=.004,role=GLOW,sh=.7,sx=e)                       # the inner face: a heat-sink bed behind louvres
            for k in range(6):z=-.63+k*.088;lay(D,[(.07,z-.027),(.37,z-.027),(.37,z+.027),(.07,z+.027)],yi-s*.003,-s,t=.014,role=DARK,sh=1.1,sx=e)
            X=S.part(f'tip{n}',nm,(0,0,0),[('s',(-e*.36,0,0),.55,.86)],404)
            slabxz(X,[(.03,-.62),(.03,-.34),(.4,-.14),(.4,-.7)],y,.05,role=DARK,sh=1.3,sx=e,bev=.012);box(X,(e*.055,y,-.48),(.07,.054,.26),ACC,sh=.95)
            lasgun(X,(e*.05,y,-.4),.44,.0155);n+=1
    for nm,sx,a1,a2 in (('long',1,.24,.36),('twin',-1,.16,.24)):
        A=S.part(nm+'1','carriage',(0,0,0),[('s',(sx*a1,0,0),.42,.8)],405);z0,z1=-.62,-.18
        cbox(A,(sx*.31,0,(z0+z1)/2),(.36,.13,z1-z0),DARK,sh=1.3);cbox(A,(sx*.455,0,(z0+z1)/2),(.06,.16,z1-z0+.04),ACC,sh=.95)
        B=S.part(nm+'2',nm+'1',(0,0,0),[('s',(sx*a2,0,0),.5,.95)],406)
        for z in (-.52,-.28):cbox(B,(sx*.33,0,z),(.5,.085,.12),MID,sh=.95)                                                # a twin-beam mast
        for x in (.2,.32,.44):box(B,(sx*x,0,-.4),(.035,.05,.2),DARK,sh=1.3)
        px=.61;cbox(B,(sx*px,0,-.22),(.23,.24,1.0),MID,(.78,.78),1.02,.28);drivebox(B,(sx*px,0,-.78),(.21,.22,.16),-.9,.075);cbox(B,(sx*px,0,-.71),(.25,.26,.05),ACC,sh=.95,ch=.28)
        for k in range(3):box(B,(sx*(px+.108-.006*k),0,-.5+k*.2),(.03,.17,.13),DARK,sh=1.15)
        for s in (1,-1):cbox(B,(sx*px,s*.115,-.3),(.13,.04,.5),MID,(.9,.8),.88)
        if nm=='long':
            cbox(B,(sx*px,0,.34),(.17,.17,.16),ACC,(.85,.85),.95);heavy(B,(sx*px,0,.34),.98,.05)
        else:
            cbox(B,(sx*px,0,.32),(.18,.2,.14),DARK,(.9,.9),1.2)
            for dy in (.056,-.056):mgun(B,(sx*px,dy,.34),.62,.0265)
        plate(B,[(sx*.7,0,-.2),(sx*.94,0,-.5),(sx*.94,0,-.74),(sx*.7,0,-.66)],.06,MID);plate(B,[(sx*.88,0,-.425),(sx*.945,0,-.505),(sx*.945,0,-.745),(sx*.88,0,-.72)],.07,ACC,.95)
    pdgun(S,'pod',.375,.222,1,'varkesh',el=20,k=1.2);pdgun(S,'pod',.72,-.213,-1,'varkesh',k=1.2)
    return S

# ------------------------------------------------------------------ Lariat: Ostrova gunboat
@styled_ship('ostrova')
def lariat():
    # a heavy faceted gem of a hull on a thick spire, inside a massive reactor halo
    S=Ship('lariat','Lariat','Ostrova gunboat',fac='ostrova')
    M=S.part('hull',seed=701);R=.95;dr=lambda i,j:(LIGHT,1.0) if j in (0,1) else (MID,.92)
    n=16;rad=lambda k:(1.0 if k%4==0 else .84 if k%2==0 else .7)
    P=lambda r,y,k:np.array([math.sin(k/n*2*PI)*r*rad(k%n),y,math.cos(k/n*2*PI)*r*rad(k%n)*(1.0 if r<.5 else 1.0)])
    prof=[(.0,.28),(.26,.235),(.5,.135),(.78,.0),(.46,-.11),(.0,-.22)]
    for i in range(5):
        (r0,y0),(r1,y1)=prof[i],prof[i+1]
        for k in range(n):
            ro=(LIGHT,.96+.07*((k+i)%2)) if i<3 else (MID,.95-.06*((k+i)%2))
            A,B,C_,D=P(r0,y0,k),P(r0,y0,k+1),P(r1,y1,k+1),P(r1,y1,k);M.tri(A,B,C_,*ro,ref=(0,0,0));M.tri(A,C_,D,*ro,ref=(0,0,0))
    for k in (3,4,11,12):                                                                                               # a violet panel let into each broad facet beside the spokes, as on the line's wings
        q=[P(.5,.135,k),P(.5,.135,k+1),P(.78,0,k+1),P(.78,0,k)];c=sum(q)/4;nn=np.cross(q[1]-q[0],q[3]-q[0]);nn=nn/np.linalg.norm(nn)*(1 if np.cross(q[1]-q[0],q[3]-q[0])[1]>0 else -1)
        plate(M,[c+(v-c)*.6+nn*.004 for v in q],.012,ACC,.95)
    for sx in (1,-1):
        M.tube([(sx*.6,0,0),(sx*1.06,0,0)],[.062,.045],6,lambda i,j,nn,p:(LIGHT,.95));M.blob((sx*.77,0,0),.08,GLASS,sub=1,squash=(1.5,1,1),noise=0)      # the spokes the halo turns on
        M.blob((sx*1.085,0,0),.1,GLASS,sub=1,squash=(1.3,1,1),noise=0)
    foil(M,[(.14,-.2,-.76,.05),(.42,-.48,-.86,.036),(.7,-.8,-.94,.016)],lambda s,c,h:(h,s,c*.92),MID,1.0)       # the dorsal spire fin
    plate(M,[(0,.27,-.4),(0,.46,-.58),(0,.46,-.66),(0,.27,-.64)],.056,WIN,.9)
    for sx,sn in ((1,'R'),(-1,'L')):
        W=S.part('winglet'+sn,'hull',(0,0,0),[('s',(sx*.24,0,0),.55,.85)],702)
        W.tube([(sx*.8,0,0),(sx*1.06,0,0)],[.034,.034],6,lambda i,j,nn,p:(WIN,.95))
        foil(W,[(1.02,.17,-.19,.075),(1.2,.07,-.24,.058),(1.44,-.17,-.37,.03),(1.58,-.36,-.44,.012)],lambda s,c,h:(sx*s,h,c),LIGHT,.98)
    # the spire: cockpit, sensor mast and its rings
    Q=S.part('pod','hull',(0,0,0),[('s',(0,0,.4),.5,.85)],703)
    SP=[(-.2,DIA(.11,.11,0,.06)),(.12,DIA(.23,.225,0,.055)),(.42,DIA(.21,.195,0,.035)),(.68,DIA(.125,.115,0,.015)),(.86,DIA(.035,.035,0,.0))]
    loft(Q,SP,dr);Q.blob((0,.205,.3),.105,GLASS,sub=2,squash=(.95,.8,2.2),noise=0)
    for sx in (1,-1):mgun(Q,(sx*.175,-.0,.36),.5,.022);Q.blob((sx*.17,.0,.32),.05,GLASS,sub=1,squash=(1,1,1.8),noise=0)
    mgun(Q,(0,-.175,.36),.46,.022);Q.blob((0,-.165,.32),.05,GLASS,sub=1,squash=(1,1,1.8),noise=0)                            # three linked machine guns round the spire
    Y=S.part('mast','pod',(0,0,0),[('s',(0,0,.34),.62,.95)],704)
    Y.tube([(0,.004,.4),(0,.002,.88)],[.026,.015],6,lambda i,j,nn,p:(LIGHT,.95))
    for z,r in ((.73,.07),(.83,.05)):ring(Q if False else Y,(0,.002,z),r,.014,ACC,seg=16,sides=5);plate(Y,[(-r,.002,z),(r,.002,z),(0,.008,z+.004)],.006,ACC)
    # two slender drives, ring nozzles round crystal cores
    D=S.part('drives','hull',(0,0,0),[('s',(0,0,-.2),.55,.85)],705)
    for sx in (1,-1):
        loft(D,[(-.74,DIA(.125,.125,sx*.22,.03)),(-.52,DIA(.16,.16,sx*.22,.03)),(-.05,DIA(.08,.08,sx*.17,.03))],dr);D.vent((sx*.22,.03,-.82),.11,.1)
        ring(D,(sx*.22,.03,-.6),.165,.018,ACC,seg=20,sides=5)
    # crystal shards on the back lift to vent the reactor
    for k,q in enumerate((1,3,5,7,9,11,13,15)):
        t=q/n*2*PI;u=np.array([math.sin(t),0,math.cos(t)]);v=np.array([math.cos(t),0,-math.sin(t)]);b=u*.46*.7+np.array([0,.158,0])
        L=S.part(f'shard{k}','hull',tuple(b),[('r',tuple(v),0,44,.6,.88)],706);tip=u*.2*.7+np.array([0,.25,0]);m=(b+tip)/2+np.array([0,.022,0])
        for a_,b_ in ((b-v*.048,b+v*.048),(b+v*.048,tip+v*.016),(tip+v*.016,tip-v*.016),(tip-v*.016,b-v*.048)):L.tri(a_,b_,m,WIN,.95,ref=m-np.array([0,.1,0]));L.tri(a_,b_,(b+tip)/2-np.array([0,.004,0]),ACC,.8,ref=m)
        M.tube([b*.98+np.array([0,.002,0]),tip+np.array([0,.0,0])],[.02,.014],5,lambda i,j,nn,p:(GLOW,.95))
    # the halo: slim, violet, open at the stern, crystals at its nodes and ends
    B=S.part('halo','hull',(0,0,0),[('r',(1,0,0),0,-90,.0,.55)],707)
    pt=lambda f,r=R,y=0:np.array([math.sin(math.radians(f))*r,y,math.cos(math.radians(f))*r])
    fs=np.linspace(-150,150,61);B.tube([pt(f) for f in fs],[.082*(.6+.4*math.cos(math.radians(f)*.55)) for f in fs],8,lambda i,j,nn,p:(ACC,1.0-.12*(i%2)))
    fs=np.linspace(-143,143,57);B.tube([pt(f,R-.115) for f in fs],[.017]*57,5,lambda i,j,nn,p:(WIN,1.0))
    for f in (-120,-60,-30,30,60,120):B.tube([pt(f,R-.125),pt(f,R+.0)],[.02,.03],5,lambda i,j,nn,p:(LIGHT,.95))
    for sx in (1,-1):
        fs=np.linspace(sx*12,sx*70,13);B.tube([pt(f,R+.085+.04*math.sin(PI*i/12)) for i,f in enumerate(fs)],[(.045*math.sin(PI*(i+.4)/12.8)+.005,.08*math.sin(PI*(i+.4)/12.8)+.006) for i in range(13)],6,lambda i,j,nn,p:(LIGHT,1.0 if j%2 else .9))     # pale blades along the halo's shoulders
        e=pt(sx*152);loft_=[(0,.005),(.07,.05),(.2,.004)];d=np.array([math.cos(math.radians(sx*152)),0,-math.sin(math.radians(sx*152))])*sx
        B.tube([e-d*.07,e+d*.03,e+d*.22],[.045,.085,.004],6,lambda i,j,nn,p:(GLASS if j%2 else WIN,1.0))
    B.tube([pt(0,R-.16),pt(0,R+.02),pt(0,R+.25)],[.005,.108,.004],6,lambda i,j,nn,p:(GLASS if j%2 else WIN,1.0))          # the crown crystal
    for k,(f,ln) in enumerate(((42,.56),(-42,.56),(126,.48),(-126,.48))):
        q=math.radians(f);sg=1 if f>0 else -1;pv=pt(f,R+.15);u=pt(f,1.0)
        G=S.part(f'gun{k}','halo',tuple(pv),[('r',tuple(u),0,-90*sg,.55,.85),('r',(0,1,0),f+90*sg,f+90*sg,0,1)],708)
        G.tube([pv+[0,0,-.17],pv,pv+[0,0,.17]],[.006,.07,.036],6,lambda i,j,nn,p:(LIGHT,1.0 if j%2 else .9));lasgun(G,tuple(pv+[0,0,.05]),ln,.028);B.tube([pt(f,R),pv],[.042,.034],6,lambda i,j,nn,p:(MID,.95))
    for sx,sn in ((1,'R'),(-1,'L')):                                                                                        # launchers drop out of the belly
        L=S.part('rack'+sn,'hull',(0,0,0),[('s',(0,-.13,0),.45,.75)],709);x=sx*.27
        loft(L,[(-.2,DIA(.05,.03,x,-.06)),(-.12,DIA(.13,.075,x,-.06)),(.12,DIA(.13,.075,x,-.06)),(.15,DIA(.12,.068,x,-.06))],dr);ring(L,(x,-.06,.0),.105,.01,ACC,seg=6,sides=4)
        L.tube([(x,.06,-.02),(x,-.04,-.02)],[.03,.03],6,lambda i,j,nn,p:(MID,.9),up=(1,0,0))
        tubeface(L,(x,-.06,.155),.031,'t')
        for s in (1,-1):tubeface(L,(x+sx*.06,-.06+s*.018,.155),.0155,'m')
        tubeface(L,(x-sx*.062,-.06,.155),.022,'s')
    pdgun(S,'hull',.0,.27,1,'ostrova');pdgun(S,'hull',.0,-.21,-1,'ostrova')
    return S

# ------------------------------------------------------------------ Huckster: Freeport gunboat
@styled_ship('halcyon')
def huckster():
    # closed, a smooth-sided little pod hauler. Open, every pod was a lie: the front two gape on gun batteries, the rear two ride
    # up over the shoulders and open on missile cells, and the cargo crane on its back is the main gun
    S=Ship('huckster','Huckster','Freeport gunboat',fac='freeport')
    M=S.part('hull',seed=801)
    H=[(-1.1,sup(.18,.165)),(-1.0,sup(.2,.178)),(-.8,sup(.208,.184)),(-.2,sup(.215,.19)),(.36,sup(.215,.19)),(.5,sup(.232,.205)),(.64,sup(.236,.21)),(.68,sup(.234,.207,-.002)),(.86,sup(.205,.165,-.022)),(.9,sup(.194,.152,-.028)),(1.0,sup(.155,.112,-.048)),(1.08,sup(.105,.072,-.065)),(1.12,sup(.045,.03,-.075))]
    def hr(i,j):
        if i<0:return MID,.8
        a=(j+1)*15
        if i==7 and 25<=a<=155:return GLASS,1.0
        if i in (6,8) and 10<=a<=170:return DARK,1.1
        if i==4:return ACC,.95
        return (LIGHT,1.0) if 0<a<180 else (MID,.95)
    loft(M,H,hr)
    for a in (-1,1):on_hull(M,H,.675,.865,.006,.008,DARK,1.2,dx=a*.075)
    on_hull(M,H,.9,1.0,.055,.006,ACC,.95)
    for sx in (1,-1):lamp(M,(sx*.105,-.075,1.045),.02)
    tube(M,[(.17,.12,.56),(.19,.36,.5)],[.006,.004],LIGHT,.9,5);lamp(M,(.19,.365,.5),.01)
    for sx in (1,-1):                                                                                             # two twin linked lasers, barely showing in the nose
        M.tube([(sx*.052,-.066,1.0),(sx*.052,-.066,1.108)],[(.017,.03),(.0155,.028)],12,lambda i,j,n,p:(MID,.9))
        for dy in (.0135,-.0135):M.tube([(sx*.052,-.066+dy,1.09),(sx*.052,-.066+dy,1.135)],[.009,.009],10,lambda i,j,n,p:(DARK,1.3));M.blob((sx*.052,-.066+dy,1.135),.0085,WIN,sub=1,noise=0)
    D=S.part('drives','hull',(0,0,0),[],802)
    # a broad engine block, four bells in a square (Matt: "a four engine design")
    loft(D,[(-1.24,sup(.215,.2)),(-1.2,sup(.248,.232)),(-1.06,sup(.256,.24)),(-1.0,sup(.236,.22)),(-.93,sup(.2,.178))],lambda i,j:(DARK,1.0) if i<0 else (DARK,1.25) if i in (0,3) else ((LIGHT,1.0) if j<12 else (MID,.95)))
    loft(D,[(-1.15,sup(.262,.246)),(-1.11,sup(.262,.246))],lambda i,j:(ACC,.95))
    for x,y in ((.108,.101),(-.108,.101),(.108,-.101),(-.108,-.101)):
        r=.086;D.tube([(x,y,-1.22),(x,y,-1.27),(x,y,-1.33),(x,y,-1.37)],[r*.8,r,r*1.13,r*1.08],20,lambda i,j,n,p:(MID,1.05),cap0=False,cap1=False);D.vent((x,y,-1.37),r)
        ring(D,(x,y,-1.285),r*1.06,.008,ACC,seg=20,sides=5)
    # a pod is a thin rounded skin round (cx,0); arc() draws the part of it between two angles
    cx,wd,ht=.385,.168,.172
    fore=[(-.27,.93),(-.24,1),(.22,1),(.33,.93),(.42,.76),(.49,.48),(.53,.24),(.545,.06)]
    aft=[(-1.01,.06),(-.995,.26),(-.955,.52),(-.88,.78),(-.77,.95),(-.68,1),(-.34,1),(-.305,.95)]
    f=lambda v:math.copysign(abs(v)**(2/2.7),v)
    pt=lambda sx,a,k,g=1.0:np.array([sx*(cx+wd*g*(.35+.65*k)*f(math.cos(a))),ht*k*g*f(math.sin(a)),0])
    def arc(Q,sx,a0,a1,st,ro,g=1.0,caps=True,inner=True,n=None):
        # skin outside, liner inside, a rim along the cuts and a bulkhead at the blunt end
        n=n or max(4,int((a1-a0)/(PI/12)));A=np.linspace(a0,a1,n+1);at=lambda a,k,z,q=1.0:pt(sx,a,k,g*q)+np.array([0,0,z])
        for (z0,k0),(z1,k1) in zip(st,st[1:]):
            m=np.array([sx*cx,0,(z0+z1)/2])
            for a,b in zip(A,A[1:]):
                up=math.sin((a+b)/2);r_=ro if ro in (DARK,ACC) else (ro if up>.42 else MID);sh=1.3 if ro==DARK else (.95 if up>0 else .85) if ro==ACC else (1.0 if up>0 else .92)
                P=[at(a,k0,z0),at(b,k0,z0),at(b,k1,z1),at(a,k1,z1)];Q.tri(P[0],P[1],P[2],r_,sh,ref=m);Q.tri(P[0],P[2],P[3],r_,sh,ref=m)
                if inner:
                    P=[at(a,k0,z0,.93),at(b,k0,z0,.93),at(b,k1,z1,.93),at(a,k1,z1,.93)];o=2*sum(P)/4-m
                    Q.tri(P[0],P[1],P[2],DARK,1.25,ref=o);Q.tri(P[0],P[2],P[3],DARK,1.25,ref=o)
            if inner and a1-a0<6:
                for a,q in ((a0,1),(a1,-1)):
                    P=[at(a,k0,z0),at(a,k0,z0,.93),at(a,k1,z1,.93),at(a,k1,z1)];mid=(a0+a1)/2;o=pt(sx,mid,1)+np.array([0,0,(z0+z1)/2]);Q.tri(P[0],P[1],P[2],MID,.9,ref=o);Q.tri(P[0],P[2],P[3],MID,.9,ref=o)
        if caps:
            z,k=max(st[:1]+st[-1:],key=lambda q:q[1]);c=np.array([sx*cx,0,z])
            for d in (-.012,.012):
                for a,b in zip(A,A[1:]):Q.tri(c+[0,0,d],at(a,k,z+d,.98),at(b,k,z+d,.98),MID,.95,ref=c)
    def straps(Q,sx,a0,a1,zs):
        for z in zs:arc(Q,sx,a0,a1,[(z-.014,1),(z+.014,1)],ACC,1.03,False,False)
    a1=.69*PI
    for sx,sn in ((1,'R'),(-1,'L')):
        # the front pods slide out on booms and gape: each lid carries half of the skin
        A=S.part('fore'+sn,'hull',(0,0,0),[('s',(sx*.24,-.09,0),.0,.35)],802)          # out and a little down, clear of the upper pods (Matt)
        arc(A,sx,a1,2*PI-a1,fore,LIGHT);straps(A,sx,a1,2*PI-a1,(-.1,.14))
        for z in (-.14,.18):tube(A,[(sx*-.09,0,z),(sx*.25,0,z)],[.032,.032],LIGHT,.9,12);ring(A,(sx*.225,0,z),.04,.012,DARK,seg=16,sides=5,axis='x')
        hp=pt(sx,a1,1)
        for s,un in ((1,'U'),(-1,'D')):
            L=S.part('lid'+sn+un,'fore'+sn,(hp[0],s*hp[1],0),[('r',(0,0,1),0,sx*s*68,.32,.62)],803)
            q=(.01,a1) if s>0 else (2*PI-a1,2*PI-.01)
            arc(L,sx,*q,fore,LIGHT);straps(L,sx,*q,(-.1,.14))
            lay(L,[(cx-.05,-.02),(cx+.05,-.02),(cx+.05,.07),(cx-.05,.07)],s*ht*.99,s,t=.006,role=ACC,sh=.9,sx=sx)
            lay(L,[(cx-.075,-.2),(cx+.075,-.2),(cx+.075,.3),(cx-.075,.3)],s*ht*.78,-s,t=.006,role=ACC,sh=.95,sx=sx)          # sand liner with a lit seam
            for a in (-.095,.095):lay(L,[(cx+a-.006,-.2),(cx+a+.006,-.2),(cx+a+.006,.3),(cx+a-.006,.3)],s*ht*.78,-s,t=.006,role=GLOW,sh=.75,sx=sx)
        G=S.part('battery'+sn,'fore'+sn,(0,0,0),[('s',(sx*.03,0,.26),.6,.88)],804)
        loft(G,[(-.24,sup(.03,.03,0,sx*cx)),(-.2,sup(.075,.08,0,sx*cx)),(-.08,sup(.104,.112,0,sx*cx)),(.06,sup(.1,.108,0,sx*cx)),(.14,sup(.082,.09,0,sx*cx))],lambda i,j:(DARK,1.0) if i<0 else (ACC,.95) if i==2 else ((LIGHT,1.0) if 0<=j<12 else (MID,.95)))
        cbox(G,(sx*(cx-.1),0,-.06),(.11,.07,.14),MID,(.9,.9),1.0);box(A,(sx*(cx-wd*.9),0,.06),(.02,.05,.5),MID,sh=1.1)                    # it rides forward on a rail
        for dy in (.042,-.042):
            for dx in (.038,-.038):mgun(G,(sx*cx+dx,dy,.08),.35,.0155)
        for z in (-.12,-.05,.02):G.tube([(sx*(cx+.1),-.05,z),(sx*(cx+.108),0,z),(sx*(cx+.1),.05,z)],[.008]*3,6,lambda i,j,n,p:(GLOW,.85))
        # the rear pods roll up over the shoulders; their fore ends open on missile cells
        E_=S.part('aft'+sn,'hull',(0,0,0),[('r',(0,0,1),0,sx*40,.2,.6),('s',(sx*.17,0,0),.1,.5)],805)
        arc(E_,sx,0,2*PI,aft,LIGHT,caps=False,n=24);straps(E_,sx,0,2*PI,(-.42,-.66))
        for z in (-.76,-.46):tube(E_,[(sx*.02,0,z),(sx*.24,0,z)],[.03,.03],LIGHT,.9,12);ring(E_,(sx*.22,0,z),.038,.012,DARK,seg=16,sides=5,axis='x')
        E_.tube([(sx*cx,0,-.42),(sx*cx,0,-.375)],[.1,.165],24,lambda i,j,n,p:(DARK,1.1))
        for j in (-1,0,1):tubeface(E_,(sx*cx,j*.088,-.365),.034,'t');tubeface(E_,(sx*(cx-.088),j*.066,-.365),.026,'s')       # three torpedoes, three swarm pods
        for y in (-.09,-.03,.03,.09):tubeface(E_,(sx*(cx+.086),y,-.365),.021,'m')                                        # and four missiles in each
        for a in (1,-1):
            F=S.part(f'door{sn}{a}','aft'+sn,(sx*cx+a*wd*.95,0,-.29),[('r',(0,1,0),0,a*112,.55,.82)],806)
            As=np.linspace(-PI/2,PI/2,13);R=[np.array([sx*cx+a*max(.004,wd*.95*f(max(0,math.cos(t)))),ht*.93*f(math.sin(t)),0]) for t in As]
            for z,ref in ((-.279,-.29),(-.301,-.29)):
                c=np.array([sx*cx+a*wd*.4,0,z])
                for u,v in zip(R,R[1:]+R[:1]):F.tri(c,u+[0,0,z],v+[0,0,z],ACC if z>-.29 else DARK,.95 if z>-.29 else 1.2,ref=c+[0,0,-1 if z>-.29 else 1])
            for u,v in zip(R,R[1:]+R[:1]):
                for T in ((u+[0,0,-.279],v+[0,0,-.279],v+[0,0,-.301]),(u+[0,0,-.279],v+[0,0,-.301],u+[0,0,-.301])):F.tri(*T,LIGHT,.9,ref=np.array([sx*cx+a*wd*.4,0,-.29]))
    # the crane on its back: a smooth boom housing on a pedestal, the main gun inside it
    P_=S.part('crane','hull',(0,0,0),[('s',(0,.17,0),.3,.6)],811);cy=.24
    loft(P_,[(-.86,sup(.03,.02,cy-.03)),(-.78,sup(.07,.06,cy-.02)),(-.6,sup(.088,.08,cy-.01)),(-.3,sup(.08,.072,cy-.008)),(.18,sup(.058,.056,cy)),(.3,sup(.05,.05,cy))],lambda i,j:(DARK,.9) if i<0 else (ACC,.95) if i in (1,2) else (LIGHT if j<12 else MID,.98))
    P_.tube([(0,-.06,-.5),(0,.1,-.48),(0,.2,-.46)],[.085,.07,.085],16,lambda i,j,n,p:(MID,.95));P_.tube([(0,-.06,-.12),(0,.2,-.2)],[.028,.028],10,lambda i,j,n,p:(LIGHT,.9))
    ring(P_,(0,cy,.3),.05,.012,DARK,seg=20,sides=5);ring(P_,(0,cy,.06),.066,.008,DARK,seg=20,sides=5)
    for z in (-.24,-.1):box(P_,(0,cy+.066,z),(.03,.02,.09),DARK,sh=1.2)
    T=S.part('boomgun','crane',(0,0,0),[('s',(0,0,.56),.55,.92)],812)
    tube(T,[(0,cy,-.34),(0,cy,.02)],[.034,.034],MID,.95,14);heavy(T,(0,cy,-.04),.33,.033)
    for z in (-.24,-.14,-.04):ring(T,(0,cy,z),.036,.007,GLOW,seg=18,sides=4)
    pdgun(S,'hull',.44,.192,1,'freeport');pdgun(S,'hull',-.12,-.186,-1,'freeport')
    return S

# ------------------------------------------------------------------ Thistle: a Brood interceptor, grown and not built
def thistle():
    old=Mesh.style;Mesh.style='brood'
    try:return _thistle()
    finally:Mesh.style=old
def _thistle():
    S=Ship('thistle','Thistle','Brood gunboat',fac='brood')
    M=S.part('body',seed=501);rng=np.random.default_rng(5)
    zs=np.linspace(-1.12,.02,9);r=np.array([.05,.12,.17,.2,.235,.255,.265,.262,.24])
    BR.body(M,zs,r,r*.94,sides=14,segs=2);BR.plates(M,zs[1:],r[1:],r[1:]*.94,n=5,lift=1.09)
    # the head on its neck: flesh, eyes, a round maw with a glowing throat
    zh=np.linspace(-.06,.86,9);h=np.array([.2,.165,.14,.135,.15,.165,.155,.12,.075])
    BR.body(M,zh,h,h*.92,sides=14,segs=2,role=lambda i,j,n,p:(ACC,.9+.12*((i+j)%2)) if n[1]<.35 else (DARK,1.3))
    M.eyes([0,.105,.72],6,.055,.03)
    for sx in (1,-1):M.blob((sx*.125,.05,.6),.026,GLASS,sub=1,noise=0);M.vent([sx*.1,-.02,-1.06],.045)
    M.blob((0,-.005,.85),.062,WIN,sub=1,squash=(1,1,.5))
    for k in range(9):a=k/9*2*PI;c,q=math.cos(a),math.sin(a);M.spine([c*.075,q*.07,.84],[c*.4,q*.4,1],[-c*.6,-q*.6,1],.12,.014,LIGHT)
    M.vent([0,0,-1.12],.07)
    for k in range(7):a=k/7*2*PI;c,q=math.cos(a),math.sin(a);M.spine([c*.2,q*.2,.0],[c,q,.2],[c*.3,q*.3,1],.12,.018,LIGHT)      # a collar of thorns the petals close over
    for x,y,l in ((0,1,.62),(.8,-.5,.55),(-.8,-.5,.55)):M.spine([x*.1,y*.1,-.95],[x,y,-1.2],[x*.45,y*.45,-1],l,.03,ACC,segs=9,joint=.5)   # tail whips
    for k,a in enumerate((90,210,330)):
        c,q=math.cos(math.radians(a)),math.sin(math.radians(a))
        for z,l in ((-.24,.2),(-.46,.18),(-.68,.14)):
            rr=np.interp(z,zs,r);M.spine([c*rr*.95,q*rr*.95,z],[c,q,-.5],[c*.4,q*.4,-1],l,.026,LIGHT)
    # the heavy acid cannon: a ribbed gullet that pushes out through the maw, fed by a sac under the head
    A=S.part('acid','body',(0,0,0),[('s',(0,0,.3),.62,.92)],512)
    A.tube([(0,-.005,z) for z in (.42,.5,.58,.66,.74,.8,.84)],[.05,.062,.05,.06,.048,.056,.068],10,lambda i,j,n,p:(ACC,.85+.12*(i%2)),cap1=False);A.tube([(0,-.005,.83),(0,-.005,.834)],[.052,.052],10,lambda i,j,n,p:(GLOW,1.0))
    for k in range(6):a=(k+.5)/6*2*PI;c,q=math.cos(a),math.sin(a);A.spine([c*.066,q*.066-.005,.81],[c*.5,q*.5,1],[-c*.3,-q*.3,1],.09,.012,LIGHT,segs=4)
    M.blob((0,-.15,.5),.085,WIN,sub=2,squash=(1,.75,1.6),noise=0)
    for k in range(4):                                                                                                      # four grown missiles lie along the neck, under the petals
        a=(k+.5)/4*2*PI;c,q=math.cos(a)*.185,math.sin(a)*.175;M.tube([(c,q,z) for z in (.04,.12,.3,.42,.5)],[.014,.032,.034,.024,.003],7,lambda i,j,n,p:(LIGHT,.95) if i>1 else (ACC,.9));ring(M,(c,q,.28),.034,.008,GLOW,seg=8,sides=4)
    # hooked jaws, laid along the head under the petals, spread to strike
    for sx,sn in ((1,'R'),(-1,'L')):
        J=S.part('jaw'+sn,'body',(sx*.13,-.05,.62),[('r',(0,1,0),-sx*12,sx*30,.6,.9)],511)
        J.spine([sx*.12,-.05,.6],[sx*.9,-.1,1],[-sx*.35,-.05,1],.5,.036,LIGHT,sides=6,segs=9,joint=.3)
    # three petals, each a shell and a tip that curls: chitin and bone outside, flesh, veins and teeth inside
    SH=[(.0,.285),(.14,.305),(.32,.312),(.5,.297),(.68,.258),(.82,.21),(.96,.15),(1.1,.088),(1.22,.036),(1.29,.008)];K=4
    for k,a in enumerate((270,30,150)):
        a=math.radians(a);ax=(-math.sin(a),math.cos(a),0);tv=np.array(ax);hv=np.array([math.cos(a)*.285,math.sin(a)*.285,0]);tz=SH[K][0]
        P=S.part(f'petal{k}','body',tuple(hv),[('r',ax,0,102,.04*k,.6+.05*k)],502+k)
        T=S.part(f'curl{k}',f'petal{k}',(math.cos(a)*.258,math.sin(a)*.258,tz),[('r',ax,0,34,.35+.04*k,.85+.03*k)],505+k)
        n=12;da=math.radians(59);us=np.linspace(-da,da,n+1);pt=lambda r,u,z:np.array([math.cos(a+u)*r,math.sin(a+u)*r,z])
        jit=1+.022*(rng.random((len(SH),n+1))-.5);jit[:,0]=jit[:,-1]=1
        for i in range(len(SH)-1):
            Q=P if i<K else T;(z0,r0),(z1,r1)=SH[i],SH[i+1];th=min(.03,r1*.45)
            for j in range(n):
                u0,u1=us[j],us[j+1];m=abs(j-n/2+.5);ro=(LIGHT,.86+.12*((i+j)%2)) if m<1 or m>5 else ((MID,.62) if i%2 and m<4 else (MID,1.0+.1*(i%2)))
                c=pt((r0+r1)/2-th/2,(u0+u1)/2,(z0+z1)/2);o=[pt(r0*jit[i,j],u0,z0),pt(r0*jit[i,j+1],u1,z0),pt(r1*jit[i+1,j+1],u1,z1),pt(r1*jit[i+1,j],u0,z1)]
                f=lambda rr,u,z:pt(max(rr-th,.002),u,z);I=[f(r0,u0,z0),f(r0,u1,z0),f(r1,u1,z1),f(r1,u0,z1)]
                Q.tri(o[0],o[1],o[2],*ro,ref=c);Q.tri(o[0],o[2],o[3],*ro,ref=c)
                ri=(ACC,(.8,.98,.88)[(i+j)%3]);Q.tri(I[0],I[1],I[2],*ri,ref=c);Q.tri(I[0],I[2],I[3],*ri,ref=c)
            for u in (-da,da):
                A,B,D,E=pt(r0,u,z0),pt(r1,u,z1),pt(max(r1-th,.002),u,z1),pt(max(r0-th,.002),u,z0);c=pt((r0+r1)/2,0,(z0+z1)/2);Q.tri(A,B,D,LIGHT,.8,ref=c);Q.tri(A,D,E,LIGHT,.8,ref=c)
        for Q,z in ((P,0),(P,tz),(T,tz)):                                                                                # the shells' open ends
            r0=float(np.interp(z,*zip(*SH)))
            for j in range(n):
                A,B,D,E=pt(r0,us[j],z),pt(r0,us[j+1],z),pt(r0-.03,us[j+1],z),pt(r0-.03,us[j],z);c=pt(r0,us[j],z+(.2 if Q is P and z==0 or Q is T else -.2));Q.tri(A,B,D,DARK,1.2,ref=c);Q.tri(A,D,E,DARK,1.2,ref=c)
        ri=lambda z:float(np.interp(z,*zip(*SH)))-.032
        for Q,rr in ((P,.232),(T,.236)):Q.tube([pt(rr,u,tz) for u in np.linspace(-da*.97,da*.97,11)],[.034]*11,7,lambda i,j,nn,p:(ACC,.8+.12*(i%2)))       # the knuckle of flesh between shell and tip
        for Q,z0,z1 in ((P,.06,tz-.01),(T,tz+.01,1.12)):                                                                 # veins over the flesh, a midrib and two branches
            for u in (-.55,0,.55):zz=np.linspace(z0,z1,6);Q.tube([pt(ri(z),u*(1-.25*z),z) for z in zz],[.012 if u else .017]*6,5,lambda i,j,nn,p:(GLOW,.85),cap0=False,cap1=False)
        for i in range(13):                                                                                              # teeth along both edges, laid inward so that they mesh shut
            z=.1+i*.085;Q=P if z<tz else T
            for u in (-1,1):e=pt(ri(z)+.016,u*da*.97,z);d=pt(0,0,0)-pt(1,u*da*.5,0);Q.spine(e,d,d*.7+np.array([0,0,.7]),.085*(1-.45*z),.012,LIGHT,segs=3)
        for z,l in ((.12,.13),(.3,.17),(.48,.17),(.66,.15),(.84,.12),(1.0,.09)):                                         # thorns down the ridge, raked aft
            Q=P if z<tz else T;rr=float(np.interp(z,*zip(*SH)));e=pt(rr*.98,0,z);d=pt(1,0,0);Q.spine(e,d+np.array([0,0,-.6]),d*.35+np.array([0,0,-1]),l,.024,LIGHT,segs=5)
        for u in (-.1,.1):P.tube([pt(.23,0,-.05)+tv*u,hv+tv*u,pt(.292,0,.12)+tv*u],[.03,.045,.03],7,lambda i,j,nn,p:(ACC,.75))      # the muscle at the root
        zg=.42;gp=pt(ri(zg)-.03,0,zg);P.blob(gp+pt(.012,0,0),.052,ACC,sub=1,noise=.1)                                      # a spitter: a sac and a bone snout, folded aft, turned to face ahead
        G=S.part(f'gun{k}',f'petal{k}',tuple(gp),[('r',ax,180,258,.5,.85)],508)
        G.blob(gp,.05,WIN,sub=1);G.tube([gp+[0,0,z] for z in (.02,.1,.2,.31)],[.04,.034,.022,.026],7,lambda i,j,nn,p:(LIGHT,.9-.1*(i%2)),cap1=False)
        G.tube([gp+[0,0,.27],gp+[0,0,.305]],[.016,.016],6,lambda i,j,nn,p:(GLOW,1.0))
    pdgun(S,'body',-.35,.235,1,'brood');pdgun(S,'body',-.5,-.222,-1,'brood')
    return S

# ------------------------------------------------------------------ Jackdaw: the Unbound's gunboat, welded from the other four
_donor={}
def graft(S,fn,src,name,par,at=(0,0,0),k=1.0,rot=None,moves=None,keep=None,sh=1.0):
    # copy part src of another gunboat into S as name: turned by rot (axis, degrees), scaled by k, moved by at. It keeps its own
    # moves unless others are given, and its first owner's paint (f). keep(c,lo): which triangles come along, by their middle and lowest corner
    if fn not in _donor:_donor[fn]=fn()
    D=_donor[fn];q=next(q for q in D.parts if q['n']==src)
    A=(rotm(*rot) if rot else np.eye(3))*k;at=np.array(at,float);go=lambda v:tuple(float(x) for x in A@np.array(v,float)+at)
    mv=[('r',tuple(float(x) for x in A@np.array(m[1],float)/k),*m[2:]) if m[0]=='r' else ('s',tuple(float(x) for x in A@np.array(m[1],float)),*m[2:]) if m[0]=='s' else m for m in q['m']] if moves is None else moves
    M=S.part(name,par,go(q['v']),mv,900);S.parts[-1]['f']=D.fac
    for T,r in zip(q['M'].T,q['M'].R):
        T=np.array(T,float)
        if keep is None or keep(T.mean(0),T.min(0)):M.T.append(T@A.T+at);M.R.append((r[0],r[1]*sh))
    return M
def jackdaw():
    # Matt, 22 Dec 2026: "take pieces of all these gunboats (except the thistle) and create me an unbound gunboat". The Unbound design
    # nothing of their own (unbound.py), so every large piece is grafted from another gunboat and welded on, lopsided:
    # a Huckster's hull and engines, a Windlass's cockpit and cannon, a Caltrop's right wings, half a Lariat's halo on the left
    S=Ship('jackdaw','Jackdaw','Unbound gunboat',fac='pirate')
    M=graft(S,huckster,'hull','hull',None,keep=lambda c,lo:c[2]<.36);graft(S,huckster,'drives','drives','hull')
    PZ_=.14;graft(S,windlass,'pod','pod','hull',(0,0,PZ_))
    W=S.part('welds','hull',seed=901);rng=np.random.default_rng(9)
    # the collar where the two hulls meet: a crooked plate band, a weld bead each side, and bolts
    loft(W,[(.3,sup(.236,.211)),(.4,sup(.247,.224))],lambda i,j:(DARK,(1.15,1.4,1.0)[j%3]) if i>=0 else (DARK,.8))
    def bead(pts,r=.011):
        pts=[np.array(p,float)+rng.normal(0,.0035,3) for p in pts];W.tube(pts,[r*(.8+.5*rng.random()) for _ in pts],6,lambda i,j,n,p:(GLOW,.55) if i%5==0 else (ACC,.62+.2*(i%2)))
    for z,w,h in ((.3,.238,.213),(.4,.25,.227),(-.9,.212,.19)):P_=sup(w,h,N=32);bead([(x,y,z) for x,y in P_+P_[:1]])
    def patch(c,n,w,l,tw=0,role=MID,sh=.8):
        # a scrap plate with a cut corner, bolted on at c, facing n
        c=np.array(c,float);n=np.array(n,float)/np.linalg.norm(n);v=np.array([0,0,1.])-n*n[2];v/=np.linalg.norm(v);v=rotm(n,tw)@v;u=np.cross(v,n)
        P=[c+u*w*a+v*l*b for a,b in ((-.5,-.5),(.5,-.5),(.5,.3),(.28,.5),(-.5,.42))];plate(W,P,.014,role,sh)
        for q in P:e=c+(q-c)*.8;W.tube([e,e+n*.013],[.009,.007],6,lambda i,j,nn,p:(DARK,1.4))
    patch((.04,.195,.12),(0,1,0),.17,.26,8,ACC,.8);patch((.1,.182,-.62),(.25,1,0),.15,.2,-14);patch((-.09,.19,-.14),(-.1,1,0),.13,.2,-6,DARK,1.35)
    patch((.219,-.03,-.86),(1,-.1,0),.14,.13,10,ACC,.75);patch((-.219,.03,-.72),(-1,.1,0),.17,.2,-9,MID,.85);patch((-.217,-.06,.08),(-1,-.15,0),.12,.22,6,ACC,.8)
    patch((.06,-.192,.14),(0,-1,0),.16,.22,-9,ACC,.75)
    for x,y in ((.09,-.1),(-.09,-.1),(0,-.135)):W.tube([(x,y,PZ_+1.1),(x*1.05,y,PZ_+1.2),(x*1.1,y*1.02,PZ_+1.36)],[.022,.017,.002],6,lambda i,j,n,p:(DARK,1.35))          # a ram under the chin
    foil(W,[(.0,-.66,-1.02,.044),(.2,-.86,-1.12,.034),(.4,-1.06,-1.22,.02)],lambda q,c,h:(.13+q*.42+h,.15+q*.93,c),LIGHT,.9)                         # one stolen tail fin, the right
    # right: the Caltrop's split wings, its switchblades and two of its lasers, on a welded hinge
    dz=-.22;dx=-.03
    W.tube([(.235,0,-.72),(.235,0,-.64),(.235,0,.08),(.235,0,.2)],[.03,.078,.078,.03],10,lambda i,j,n,p:(DARK,1.2 if j%2 else 1.0))
    for z in (-.6,-.3,0.0):ring(W,(.235,0,z),.08,.012,ACC,seg=14,sides=4)
    for un in 'UD':
        graft(S,caltrop,'wingR'+un,'wing'+un,'hull',(dx,0,dz));graft(S,caltrop,'bladeR'+un,'blade'+un,'wing'+un,(dx,0,dz));graft(S,caltrop,'gunR'+un,'gun'+un,'blade'+un,(dx,0,dz))
    # left: half a Lariat's halo, broken off short at both ends, on a spoke along its own axis, with two of its lasers
    k=.72;c0=np.array([-.05,0,-.2]);ang=lambda c:math.degrees(math.atan2(c[0],c[2]))
    B=graft(S,lariat,'halo','halo','hull',c0,k,keep=lambda c,lo:-146<ang(c)<-19)
    for f,d in ((-19,1),(-146,-1)):                                                                                       # torn ends: splinters and bare wires
        e=c0+k*.95*np.array([math.sin(math.radians(f)),0,math.cos(math.radians(f))]);t=d*np.array([math.cos(math.radians(f)),0,-math.sin(math.radians(f))])
        B.tube([e-t*.05,e+t*.012],[.063,.06],8,lambda i,j,n,p:(DARK,1.2))
        for a in range(6):o=np.array([0,math.sin(a*1.05),0])*.036+np.cross(t,[0,1,0])*math.cos(a*1.05)*.036;B.tube([e+o,e+o*1.25+t*(.05+.07*rng.random())],[.017,.002],5,lambda i,j,n,p:(DARK,1.4) if a%2 else (ACC,.8))
    for g,n in ((1,'gunF'),(3,'gunA')):graft(S,lariat,f'gun{g}',n,'halo',c0,k*1.0)
    for z in (-.05,.05):W.tube([(-.19,0,c0[2]+z*1.6),(-.62,0,c0[2]+z*.5)],[.034,.024],8,lambda i,j,n,p:(DARK,1.25))
    disc(W,(-.235,0,c0[2]),.1,.12,MID,ACC);ring(W,(-.68,0,c0[2]),.066,.018,DARK,seg=12,sides=5,axis='x')
    # back: the Windlass's heavy cannon on a mast
    q=.8;ax=-.15
    graft(S,windlass,'long2','cannon','hull',(ax,-.17,-.34),q,rot=((0,0,1),90),moves=[('s',(0,.13,0),.3,.62),('s',(0,0,.16),.62,.9)],keep=lambda c,lo:lo[0]>.47)
    for z in (-.72,-.42):M_=S.part('mast'+('A' if z<-.6 else 'F'),'hull',(0,0,0),[('s',(0,.13,0),.3,.62)],902);M_.tube([(ax*.7,.0,z),(ax,.3,z)],[.036,.03],8,lambda i,j,n,p:(MID,1.0));ring(M_,(ax*.95,.24,z),.036,.01,ACC,seg=12,sides=4,axis='y')
    # belly: one of the Huckster's missile pods, its doors and all
    at=(-.385,-.325,.3)
    graft(S,huckster,'aftR','rack','hull',at,moves=[('s',(0,-.075,.06),.25,.55)],keep=lambda c,lo:c[0]>.21)
    for a in (1,-1):graft(S,huckster,f'doorR{a}',f'door{a}','rack',at)
    for z in (-.44,-.16):R_=S.part('strut'+('A' if z<-.3 else 'F'),'hull',(0,0,0),[('s',(0,-.075,.06),.25,.55)],903);R_.tube([(0,.0,z),(0,-.22,z)],[.04,.04],10,lambda i,j,n,p:(DARK,1.25))
    # point defence: the Huckster's on the back, set off to the right of the cannon, and the Windlass's under the chin
    graft(S,huckster,'pdTbase','pdTbase','hull',(.1,-.008,-.3));graft(S,huckster,'pdT','pdT','pdTbase',(.1,-.008,-.3))
    graft(S,windlass,'pdBbase','pdBbase','pod',(0,0,PZ_));graft(S,windlass,'pdB','pdB','pdBbase',(0,0,PZ_))
    return S

import brood as BR
SHIPS=[caltrop,windlass,lariat,huckster,thistle,jackdaw]
def data(S):
    parts=[]
    for q in S.parts:
        T=np.array(q['M'].T,float);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);ok=np.linalg.norm(n,axis=1)>1e-9
        T=T[ok];R=[r for r,k in zip(q['M'].R,ok) if k];o=np.argsort([r[0] for r in R],kind='stable')
        P=np.round(T[o]*10000).astype('<i2').tobytes();C_=np.array([[R[i][0],min(255,round(R[i][1]*150))] for i in o],np.uint8).tobytes()
        parts.append(dict(n=q['n'],p=q['p'],v=q['v'],m=q['m'],k=len(o),pos=base64.b64encode(P).decode(),rs=base64.b64encode(C_).decode(),**({'f':q['f']} if q.get('f') else {})))
    B={}
    for nm,t in (('cruise',0),('battle',1)):
        W=pose(S,t);A=np.concatenate([np.array(q['M'].T).reshape(-1,3)@W[q['n']][:3,:3].T+W[q['n']][:3,3] for q in S.parts]);B[nm]=[[round(float(v),3) for v in A.min(0)],[round(float(v),3) for v in A.max(0)]]
    return dict(key=S.key,name=S.name,cls=S.cls,fac=S.fac,tris=sum(p['k'] for p in parts),box=B,parts=parts)
if __name__=='__main__':
    D=[data(f()) for f in SHIPS];json.dump(D,open(sys.argv[1],'w'),separators=(',',':'))
    for d in D:print(d['name'],d['tris'],'tris',len(d['parts']),'parts',d['box'])
