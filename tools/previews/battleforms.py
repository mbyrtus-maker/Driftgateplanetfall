# Driftgate Planetfall: four hulls with a cruise look and a battle formation (preview, not in the model pack yet), 22 Dec 2026.
# Matt: "Design two ships that have a normal look and then parts open up and they have a battle formation look", then "Give me two more, these are good".
# In the Freehold line's language (freehold.py): worn grey pods, ribbed drive collars, panels in the company colour.
#   CALTROP, a strike fighter: closed, a flat swept dart. The wing splits into four, and a gun blade folded aft at each
#     tip swings forward like a switchblade; the nose opens round a cannon, the drive's cooling petals flare.
#   WINDLASS, a heavy gunboat: closed, a broad flat hull. The hull rolls a quarter turn about its level cockpit pod, the
#     torpedo bay doors swing out and become four wings, and two gun pods run out on masts above and below.
#   THISTLE, a Brood interceptor (Matt: "a good brood idea"): closed, a thorned seed pod of chitin. Three toothed petals fold
#     back and curl, baring flesh, a maw and hooked jaws; a spitter on each petal turns to face ahead.
#   LARIAT, an escort fighter: closed, a round saucer in a heavy horseshoe. The horseshoe tips upright round the ship as a
#     hoop of guns, the cockpit runs out through it. (It replaces a crossbow hull and a fan-winged one Matt turned down.)
# A ship is a list of rigid parts: {n name, p parent, v pivot, m moves, M mesh}. A move is ('r',axis,deg0,deg1,t0,t1) about the
# pivot, ('s',(x,y,z),t0,t1) or ('g',t0,t1), which grows the part from nothing at its pivot; t runs 0 (cruise) to 1 (battle). Meshes are authored in place, in the pose where every move
# is at zero. Nose +z, up +y. Usage: python3 battleforms.py OUT.json (the viewer's data).
import base64,json,math,os,sys
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from freehold import (Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,barrel,ring,on_hull,tube,torpedo,PI,C,PR,pod_role,
    band,worn,seams,collar,canopy,cut,inset,slab,fin,nacelle,prong,scoop,lamp)

class Ship:
    def __init__(s,key,name,cls,brood=False):s.key,s.name,s.cls,s.parts,s.brood=key,name,cls,[],brood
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

# ------------------------------------------------------------------ Caltrop: strike fighter
def caltrop():
    S=Ship('caltrop','Caltrop','Strike fighter')
    M=S.part('hull',seed=301)
    HX=.235;PX,PZ=.80,-.2
    H=[(-.72,C(.18,rx=.2)),(-.4,C(.2,rx=.235)),(.0,C(.2,rx=.235)),(.45,C(.168,-.005,rx=.19)),(.72,C(.125,-.012,rx=.145)),(.86,C(.098,-.018,rx=.115))]
    loft(M,H,pod_role);collar(M,-.94,-.5,.205,5)
    canopy(M,H,.44,.13,(.82,.85,2.1))
    band(M,H,.75,.81,ACC);seams(M,H,(.14,-.42));worn(M,H,(.2,.42,0,2,.9),(-.3,-.08,6,8,.92))
    on_hull(M,H,-.45,-.02,.125,.012,MID,.9)                                                     # the launcher's deck, a frame round its hatch
    for sx in (1,-1):
        M.tube([(sx*HX,0,-.5),(sx*HX,0,.4)],[.05,.05],10,lambda i,j,n,p:(DARK,1.2))               # the wing hinge and its knuckles
        for z in (-.44,-.28,.12,.3):ring(M,(sx*HX,0,z),.05,.013,MID,seg=14,sides=4)
        prong(M,sx*.085,-.135,.2,.98,.026,.032)
        scoop(M,sx*.12,-.165,-.46,-.12,.045)
        lamp(M,(sx*.05,.15,.16),.012)
    fin(M,1,(0,.15),[(-.46,0),(-.8,.36),(-1.0,.36),(-.86,.05),(-.72,0)],th=.026,split=.24)
    fin(M,1,(0,-.15),[(-.44,0),(-.7,-.16),(-.86,-.16),(-.74,0)],th=.022,split=-.1)
    # the nose: two halves that part round the cannon
    for sx,n in ((1,'noseR'),(-1,'noseL')):
        N=S.part(n,'hull',(sx*.1,0,.9),[('r',(0,1,0),0,sx*24,.62,.86),('s',(sx*.035,0,-.03),.62,.86)],302)
        def half(r,rx,dy):
            P=[(math.cos(a)*rx*sx+sx*.002,math.sin(a)*r*(1 if math.sin(a)>0 else .82)+dy) for a in np.linspace(-PI/2,PI/2,9)];return P
        secs=[(.862,half(.097,.113,-.018)),(1.0,half(.066,.078,-.024)),(1.13,half(.034,.04,-.03)),(1.2,half(.01,.012,-.034))]
        loft(N,secs,lambda i,j:(DARK,.8) if j==8 or i<0 else ((LIGHT,1.0) if j>3 else (MID,.9)))
        loft(N,[(.93,[(x*1.05,y*1.05) for x,y in half(.081,.095,-.021)]),(.965,[(x*1.05,y*1.05) for x,y in half(.073,.087,-.0225)])],(ACC,.95))
    G=S.part('cannon','hull',(0,0,0),[('s',(0,0,.3),.72,1.0)],303)
    M.tube([(0,-.02,.85),(0,-.02,.875)],[.075,.075],12,lambda i,j,n,p:(DARK,.7))
    tube(G,[(0,-.02,.5),(0,-.02,.8)],[.05,.05],MID,.85,10)
    for k in range(3):ring(G,(0,-.02,.64+.055*k),.05,.011,DARK,seg=12,sides=4)
    for sx in (1,-1):barrel(G,(sx*.022,-.02,.74),.38,.014)
    # the launcher, under a flush hatch on the spine
    B=S.part('launcher','hull',(0,0,0),[('s',(0,.115,0),.55,.8)],304)
    yt=.2125;box(B,(0,yt-.075,-.235),(.2,.15,.38),MID,sh=.95);lay(B,[(-.085,-.4),(.085,-.4),(.085,-.07),(-.085,-.07)],yt,1,t=.01)
    lay(B,[(-.02,-.38),(.02,-.38),(.02,-.09),(-.02,-.09)],yt+.006,1,t=.008,role=DARK,sh=1.1)
    for x in (-.055,.055):
        tube(B,[(x,yt-.05,-.06),(x,yt-.05,-.035)],[.036,.036],DARK,.8,10);B.blob((x,yt-.05,-.045),.026,ACC,sub=1,noise=0)
    # cooling petals round the drive
    R=.245
    for k,a in enumerate((56,124,236,304)):
        a=math.radians(a);ax=(-math.sin(a),math.cos(a),0);pv=(math.cos(a)*R,math.sin(a)*R,-.47)
        Q=S.part(f'petal{k}','hull',pv,[('r',ax,0,-34,.6,.9)],305);da=math.radians(24);n=4
        P=lambda r,u,z:np.array([math.cos(a+u)*r,math.sin(a+u)*r,z]);us=np.linspace(-da,da,n+1);zs=[-.88,-.74,-.6,-.47]
        for i in range(3):
            for j in range(n):
                u0,u1,z0,z1=us[j],us[j+1],zs[i],zs[i+1];taper=lambda u,z:u*(.72 if z<-.8 else 1)
                f=lambda r,uu,z:P(r,taper(uu,z),z);c=f(R,(u0+u1)/2,(z0+z1)/2)
                ro=(ACC,.95) if i==0 else (LIGHT,.96)
                for (r,ref,rl) in ((R+.014,c,ro),(R-.006,c,(GLOW,.75) if i and j in (0,1,2,3) else (DARK,.9))):
                    A,Bb,Cc,D=f(r,u0,z0),f(r,u1,z0),f(r,u1,z1),f(r,u0,z1);rf=P(R+.004,(u0+u1)/2,(z0+z1)/2)
                    Q.tri(A,Bb,Cc,*rl,ref=rf);Q.tri(A,Cc,D,*rl,ref=rf)
        for u in (-da,0,da):tube(Q,[P(R-.008,u*.98,-.76),P(R-.008,u*.98,-.48)],[.008,.008],DARK,1.0,5)       # ribs over the hot face
        for zz in (-.67,):tube(Q,[P(R-.008,u,zz) for u in np.linspace(-da,da,5)],[.007]*5,DARK,1.0,5)
        tube(Q,[P(R,-da*.8,-.47),P(R,da*.8,-.47)],[.016,.016],MID,.8,6)
        # edges
        for u in (-da,da):
            z=[-.88,-.74,-.47];g=[u*.72,u,u]
            for i in range(2):
                A,Bb,Cc,D=P(R+.014,g[i],z[i]),P(R+.014,g[i+1],z[i+1]),P(R-.006,g[i+1],z[i+1]),P(R-.006,g[i],z[i]);rf=P(R,0,-.65)
                Q.tri(A,Bb,Cc,MID,.9,ref=rf);Q.tri(A,Cc,D,MID,.9,ref=rf)
        A,Bb,Cc,D=P(R+.014,-da*.72,-.88),P(R+.014,da*.72,-.88),P(R-.006,da*.72,-.88),P(R-.006,-da*.72,-.88);Q.tri(A,Bb,Cc,ACC,.8,ref=P(R,0,-.6));Q.tri(A,Cc,D,ACC,.8,ref=P(R,0,-.6))
    # the split wing, and the gun blade at each tip
    WI=[(HX,.46),(.72,-.02),(.72,-.38),(HX,-.46)]
    BL=[(.72,-.31),(.90,-.33),(1.03,-.02),(1.0,.3),(.81,.8),(.74,.3),(.715,-.12)]
    for sx,sn in ((1,'R'),(-1,'L')):
        for s,un in ((1,'U'),(-1,'D')):
            y=s*.031;th=.052
            W=S.part('wing'+sn+un,'hull',(sx*HX,0,0),[('r',(0,0,1),0,sx*s*31,.0,.42)],306)
            slabxz(W,WI,y,th,sx=sx,flat=lambda a,b:(a[0]<=HX+1e-6 and b[0]<=HX+1e-6) or (a[0]>=.72-1e-6 and b[0]>=.72-1e-6),bev=.035)
            yf=y+s*th/2;I=inset(WI,.055)
            lay(W,cut(cut(I,0,.36,.52),1,-.3,.4),yf,s,sx=sx);lay(W,cut(cut(I,0,.545,.68),1,-.3,.4),yf,s,sx=sx)
            lay(W,cut(cut(I,0,.31,.68),1,-.36,-.325),yf,s,role=DARK,sh=1.2,sx=sx)
            lay(W,cut(I,0,.285,.335),yf,s,role=MID,sh=.9,sx=sx)
            yi=y-s*th/2;lay(W,cut(cut(I,0,.38,.66),1,-.26,.3),yi,-s,t=.005,role=DARK,sh=1.1,sx=sx)       # inner faces, seen only in battle: dark, with hot coolant runs
            for x0 in (.43,.52,.61):lay(W,cut(cut(I,0,x0-.011,x0+.011),1,-.24,.26),yi-s*.003,-s,t=.004,role=GLOW,sh=.8,sx=sx)
            box(W,(sx*.75,y,PZ),(.1,.036,.17),MID,sh=.85)                                                 # the arm into the pivot
            J=S.part('blade'+sn+un,'wing'+sn+un,(sx*PX,0,PZ),[('r',(0,1,0),sx*146,0,.3,.78)],307)
            disc(J,(sx*PX,y,PZ),.088,.058)
            ti=.36
            f2=lambda a,b:abs(a[1]-ti)<1e-6 and abs(b[1]-ti)<1e-6
            slabxz(J,cut(BL,1,-9,ti),y,.042,sx=sx,bev=.024,flat=f2);slabxz(J,cut(BL,1,ti,9),y,.042,role=ACC,sh=.95,sx=sx,bev=.024,flat=f2)
            I=inset(BL,.045);lay(J,cut(cut(I,0,.86,1.2),1,-.12,.3),y+s*.021,s,sx=sx);lay(J,cut(cut(I,0,.86,1.2),1,-.2,-.15),y+s*.021,s,role=DARK,sh=1.2,sx=sx)
            lay(J,cut(cut(I,0,.86,1.2),1,-.2,.3),y-s*.021,-s,t=.005,role=DARK,sh=1.1,sx=sx)
            # the gun rides in a faired housing along the blade and runs out of it when the blade is forward
            gx,gy=sx*.815,y+s*.028
            loft(J,[(z,[(gx+math.cos(q)*w,gy+math.sin(q)*w*.9) for q in np.linspace(0,2*PI,10,endpoint=False)]) for z,w in ((-.12,.014),(-.04,.034),(.34,.036),(.44,.026))],lambda i,j:(MID,.95))
            tube(J,[(gx,gy,.438),(gx,gy,.443)],[.021,.021],DARK,.6,8)
            U=S.part('gun'+sn+un,'blade'+sn+un,(0,0,0),[('s',(0,0,.5),.72,.95)],308)
            barrel(U,(gx,gy,-.03),.46,.0125);
            for k in range(2):ring(U,(gx,gy,.12+.06*k),.016,.006,ACC,seg=10,sides=4)
    return S

# ------------------------------------------------------------------ Windlass: heavy gunboat
def oct_(w,h,k=.3,dx=0,dy=0):
    c=k*min(w,h);return [(dx+x,dy+y) for x,y in ((w,-h+c),(w,h-c),(w-c,h),(-w+c,h),(-w,h-c),(-w,-h+c),(-w+c,-h),(w-c,-h))]
octr=lambda i,j:(LIGHT,(.93,1,1.03,1,.93,.86,.8,.86)[j]) if i>=0 else (MID,.85)
def windlass():
    S=Ship('windlass','Windlass','Heavy gunboat')
    # the cockpit pod: it stays level while everything else turns about it
    M=S.part('pod',seed=401)
    H=[(-.02,C(.2)),(.3,C(.215)),(.6,C(.195,-.004)),(.86,C(.145,-.014)),(1.05,C(.085,-.024)),(1.16,C(.035,-.032)),(1.2,C(.01,-.035))]
    loft(M,H,pod_role);canopy(M,H,.68,.135,(.86,.9,2.0))
    band(M,H,.95,1.0,ACC);seams(M,H,(.4,));worn(M,H,(1.02,1.12,1,4,.9),(.42,.6,6,8,.92))
    band(M,H,.31,.375,DARK,1.2,lift=.012)
    for sx in (1,-1):prong(M,sx*.09,-.15,.42,1.26,.034,.042);barrel(M,(sx*.17,-.09,.62),.5,.018);lamp(M,(sx*.205,.05,.46),.014)
    # the carriage: rolls about the pod
    K=S.part('carriage',None,(0,0,0),[('r',(0,0,1),0,90,.0,.38)],402)
    W=.46;Hh=.2
    loft(K,[(-.86,oct_(W,.1)),(.0,oct_(W,.1))],lambda i,j:(DARK,1.15))                                             # the core: the bay floors
    loft(K,[(-.04,oct_(W,Hh)),(.06,oct_(W*.97,Hh)),(.24,oct_(.29,.27,.55))],octr)                                  # fore bulkhead, drawn in to the turning ring
    loft(K,[(-.98,oct_(W*.86,Hh*.9)),(-.9,oct_(W,Hh)),(-.79,oct_(W,Hh))],octr)                                     # aft bulkhead
    for z,r,w,ro in ((.24,.285,.034,MID),(.285,.262,.026,ACC),(.2,.3,.022,DARK)):ring(K,(0,0,z),r,w,ro,seg=32,sides=6)
    for k in range(12):a=k/12*2*PI;box(K,(math.cos(a)*.3,math.sin(a)*.3,.235),(.04,.04,.06),DARK,sh=1.2)             # the ring's teeth
    for sx in (1,-1):
        loft(K,[(-.82,oct_(.036,Hh,.5,sx*.427)),(-.02,oct_(.036,Hh,.5,sx*.427))],octr)                              # side rails, where the doors hinge
        collar(K,-1.2,-.94,.165,4,sx*.215)
        on=[(sx*.427+a,b) for a,b in ((.0,0),)]
        for z in (-.7,-.42,-.14):
            for s in (1,-1):tube(K,[(sx*.427,s*Hh,z-.05),(sx*.427,s*Hh,z+.05)],[.026,.026],MID,.8,8)                 # hinge knuckles
        fin(K,sx,(.36,.15),[(-.8,0),(-1.1,.3),(-1.26,.3),(-1.0,0)],cant=24,th=.028,split=.2)
        fin(K,sx,(.36,-.15),[(-.84,0),(-1.06,-.15),(-1.18,-.15),(-.98,0)],cant=24,th=.024,split=-.09)
        lay(K,[(sx*.1,-.0),(sx*.34,-.0),(sx*.3,.05),(sx*.1,.05)],Hh,1,t=.01,role=ACC)
        lay(K,[(sx*.1,-.0),(sx*.34,-.0),(sx*.3,.05),(sx*.1,.05)],-Hh,-1,t=.01,role=ACC)
    for s in (1,-1):
        for x in (-.29,-.1,.1,.29):
            torpedo(K,(x,s*.145,-.74),.64,.042)
            for z in (-.6,-.34):box(K,(x,s*.11,z),(.07,.05,.03),MID,sh=.8)
        for x in (-.195,0,.195):box(K,(x,s*.102,-.42),(.022,.012,.68),GLOW,sh=.8)
        lay(K,[(-.3,-.95),(.3,-.95),(.3,-.82),(-.3,-.82)],s*Hh*1.0,s,t=.008,role=MID,sh=.85)
    # the bay doors, which open into four wings; an outer panel runs out of each
    n=0
    for e in (1,-1):
        for s in (1,-1):
            hx=.427;y=s*(Hh+.028);nm=f'door{n}'
            D=S.part(nm,'carriage',(e*hx,s*Hh,0),[('r',(0,0,1),0,-e*s*106,.3,.64)],403)
            DP=[(.012,-.7),(.012,-.1),(.05,-.05),(hx+.02,-.03),(hx+.02,-.785),(.05,-.785)]
            slabxz(D,DP,y,.05,sx=e,bev=.016)
            I=inset(DP,.05);yo=y+s*.025;yi=y-s*.025
            lay(D,cut(I,0,.07,.2),yo,s,sx=e);lay(D,cut(I,0,.23,.36),yo,s,sx=e,role=MID,sh=.88)
            lay(D,cut(cut(I,0,.25,.34),1,-.5,-.3),yo+s*.004,s,sx=e,role=DARK,sh=1.2)
            for x0 in (.1,.19,.28):lay(D,cut(cut(I,0,x0-.013,x0+.013),1,-.68,-.16),yi,-s,t=.005,role=GLOW,sh=.75,sx=e)   # the doors' inner faces are the radiators
            lay(D,cut(cut(I,0,.05,.36),1,-.15,-.12),yi,-s,t=.005,role=DARK,sh=1.1,sx=e)
            X=S.part(f'tip{n}',nm,(0,0,0),[('s',(-e*.38,0,0),.55,.86)],404)
            TP=[(.02,-.66),(.02,-.4),(.4,-.12),(.4,-.72)]
            tx=.12;ff=lambda a,b:abs(a[0]-tx)<1e-6 and abs(b[0]-tx)<1e-6
            slabxz(X,cut(TP,0,tx,9),y,.03,sx=e,bev=.012,flat=ff);slabxz(X,cut(TP,0,-9,tx),y,.03,sx=e,bev=.012,role=ACC,sh=.95,flat=ff)
            barrel(X,(e*.045,y,-.46),.36,.0115)
            n+=1
    # the gun pods on their masts: the long gun rides high, the twin guns low
    for nm,sx,a1,a2 in (('long',1,.24,.36),('twin',-1,.16,.24)):
        A=S.part(nm+'1','carriage',(0,0,0),[('s',(sx*a1,0,0),.42,.8)],405)
        zz=(-.62,-.2)
        slabxz(A,[(.12,zz[0]),(.12,zz[1]),(.485,zz[1]-.02),(.485,zz[0]+.02)],0,.1,role=MID,sh=.95,sx=sx,bev=.02)
        lay(A,[(.42,zz[0]+.06),(.42,zz[1]-.06),(.46,zz[1]-.06),(.46,zz[0]+.06)],.05,1,sx=sx);lay(A,[(.42,zz[0]+.06),(.42,zz[1]-.06),(.46,zz[1]-.06),(.46,zz[0]+.06)],-.05,-1,sx=sx)
        B=S.part(nm+'2',nm+'1',(0,0,0),[('s',(sx*a2,0,0),.5,.95)],406)
        slabxz(B,[(.1,zz[0]+.05),(.1,zz[1]-.05),(.6,zz[1]-.05),(.6,zz[0]+.05)],0,.07,role=LIGHT,sh=.9,sx=sx,bev=.016)
        for z in (-.5,-.41,-.32):
            for s in (1,-1):lay(B,[(.12,z-.012),(.12,z+.012),(.54,z+.012),(.54,z-.012)],s*.035,s,t=.006,role=DARK,sh=1.2,sx=sx)
        px=.6
        T=[(z,C(r,0,sx*px,n=12,flat=1)) for z,r in ((-.7,.095),(-.3,.108),(.2,.1),(.42,.075))]
        loft(B,T,PR(12));collar(B,-.88,-.64,.115,3,sx*px);band(B,T,.22,.28,ACC);seams(B,T,(-.12,));worn(B,T,(-.1,.16,1,3,.9))
        if nm=='long':
            tube(B,[(sx*px,0,.4),(sx*px,0,.56)],[.066,.05],DARK,1.2,10);barrel(B,(sx*px,0,.46),.86,.032)
            for k in range(3):ring(B,(sx*px,0,.72+.07*k),.036,.011,ACC if k==1 else MID,seg=14,sides=4)
        else:
            for dy in (.036,-.036):barrel(B,(sx*px,dy,.36),.62,.021)
        slabxz(B,cut([(.66,.12),(1.0,-.5),(1.0,-.74),(.66,-.5)],0,.66,.86),0,.044,sx=sx,bev=.024,flat=lambda a,b:(a[0]<.661 and b[0]<.661) or (a[0]>.859 and b[0]>.859))
        slabxz(B,cut([(.66,.12),(1.0,-.5),(1.0,-.74),(.66,-.5)],0,.86,9),0,.044,role=ACC,sh=.95,sx=sx,bev=.024,flat=lambda a,b:a[0]<.861 and b[0]<.861)
    return S
# ------------------------------------------------------------------ Thistle: a Brood interceptor, grown and not built
def thistle():
    old=Mesh.style;Mesh.style='brood'
    try:return _thistle()
    finally:Mesh.style=old
def _thistle():
    S=Ship('thistle','Thistle','Brood interceptor',brood=True)
    M=S.part('body',seed=501);rng=np.random.default_rng(5)
    zs=np.linspace(-1.12,.02,9);r=np.array([.05,.12,.17,.2,.235,.255,.265,.262,.24])
    BR.body(M,zs,r,r*.94,sides=14,segs=2);BR.plates(M,zs[1:],r[1:],r[1:]*.94,n=5,lift=1.09)
    # the head on its neck: flesh, eyes, a round maw with a glowing throat
    zh=np.linspace(-.06,.86,9);h=np.array([.2,.165,.14,.135,.15,.165,.155,.12,.075])
    BR.body(M,zh,h,h*.92,sides=14,segs=2,role=lambda i,j,n,p:(ACC,.9+.12*((i+j)%2)) if n[1]>-.35 else (DARK,1.3))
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
                u0,u1=us[j],us[j+1];m=abs(j-n/2+.5);ro=(LIGHT,.86+.12*((i+j)%2)) if m<1 or m>5 else ((MID,.62) if i%2 and m<4 else (MID,.95+.22*((i*5+j*3)%4)/3))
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
    return S

# ------------------------------------------------------------------ Lariat: escort fighter
def lariat():
    # closed, a flat round saucer with a heavy horseshoe lying round its rim. Open, the horseshoe tips upright on its
    # trunnions and stands round the ship as a hoop of guns, the cockpit runs out through it and the drives slide aft
    S=Ship('lariat','Lariat','Escort fighter')
    M=S.part('hull',seed=701);N=32;R=.95
    PF=[(.0,.2),(.24,.192),(.44,.155),(.6,.098),(.7,.045),(.735,.0),(.7,-.04),(.56,-.09),(.36,-.13),(.0,-.145)]
    rv=lambda r,y,k:np.array([math.sin(k/N*2*PI)*r,y,math.cos(k/N*2*PI)*r])
    for i in range(len(PF)-1):
        (r0,y0),(r1,y1)=PF[i],PF[i+1]
        for k in range(N):
            ro=(LIGHT,.95+.05*((k*3+i*5)%3)/2) if i<3 else ((DARK,1.2) if i==3 else ((ACC,.95) if i in (4,5) and k%8 in (3,4) else (MID,.95-.03*i)))
            if i==1 and k%4==0:ro=(LIGHT,.86)
            c=np.array([0,0,0.]);A,B,C_,D=rv(r0,y0,k),rv(r0,y0,k+1),rv(r1,y1,k+1),rv(r1,y1,k);M.tri(A,B,C_,*ro,ref=c);M.tri(A,C_,D,*ro,ref=c)
    for k in range(0,N,2):A=rv(.66,.082,k+.5);box(M,A,(.035,.03,.035),MID,sh=.9)                                       # lugs round the trench
    box(M,(0,.05,-.42),(.62,.2,.5),MID,(.8,.7),.92);box(M,(0,.05,-.665),(.56,.14,.02),DARK,sh=.7)                     # the drive block, let into the stern
    lay(M,[(-.2,-.62),(.2,-.62),(.17,-.4),(-.17,-.4)],.146,1,t=.012,role=LIGHT,sh=.95)
    box(M,(0,.015,.5),(.42,.17,.36),MID,(.9,.8),.92);box(M,(0,.02,.685),(.34,.12,.012),DARK,sh=.6)                    # the cockpit's collar at the bow
    for sx in (1,-1):
        box(M,(sx*.79,0,0),(.24,.09,.2),DARK,sh=1.15);box(M,(sx*.735,0,0),(.09,.13,.3),MID,sh=.95)                      # the trunnions
        M.tube([(sx*1.03,0,0),(sx*1.13,0,0)],[.115,.1],16,lambda i,j,n,p:(MID,.95));M.tube([(sx*1.125,0,0),(sx*1.145,0,0)],[.05,.05],6,lambda i,j,n,p:(DARK,1.2))
        fin(M,sx,(.24,.12),[(-.36,0),(-.56,.24),(-.7,.24),(-.66,0)],cant=30,th=.026,split=.16)
        lamp(M,(sx*.72,.03,.18),.014)
    ring(M,(0,-.128,0),.35,.02,DARK,seg=32,sides=5,axis='y');ring(M,(0,-.15,0),.15,.02,ACC,seg=24,sides=5,axis='y')        # the belly: a trench, a sensor dome and hatches
    M.blob((0,-.13,0),.13,GLASS,sub=2,squash=(1,.45,1),noise=0)
    for a in range(6):
        q=math.radians(30+60*a);c,z=math.sin(q),math.cos(q);P=[(r_*math.sin(q+u),-(np.interp(r_,(.36,.56),(.13,.09))+.004),r_*math.cos(q+u)) for r_,u in ((.4,-.2),(.4,.2),(.53,.2),(.53,-.2))];plate(M,P,.012,ACC if a%3==1 else DARK,.95 if a%3==1 else 1.2)
    # winglets, which run out past the hoop
    for sx,sn in ((1,'R'),(-1,'L')):
        W=S.part('winglet'+sn,'hull',(0,0,0),[('s',(sx*.2,0,0),.55,.85)],702)
        P=[(.95,.1),(1.2,.04),(1.42,-.2),(1.42,-.32),(1.2,-.2),(.95,-.13)]
        fl=lambda q:(lambda a,b:abs(a[0]-q)<1e-6 and abs(b[0]-q)<1e-6)
        slabxz(W,cut([(.9,.1),(1.2,.05),(1.2,-.2),(.9,-.13)],0,.9,1.2),0,.05,sx=sx,bev=.022,flat=fl(1.2));slabxz(W,[(1.2,.05),(1.43,-.2),(1.43,-.33),(1.2,-.2)],0,.05,role=ACC,sh=.95,sx=sx,bev=.022,flat=fl(1.2))
        lay(W,[(1.0,.05),(1.15,.02),(1.15,-.14),(1.0,-.09)],.025,1,role=MID,sh=.88,sx=sx)
    # the cockpit pod
    Q=S.part('pod','hull',(0,0,0),[('s',(0,0,.44),.5,.85)],703)
    H=[(-.1,C(.11,.035)),(.12,C(.14,.035)),(.24,C(.165,.035)),(.48,C(.15,.03)),(.66,C(.105,.02)),(.77,C(.05,.01)),(.8,C(.012,.005))]
    loft(Q,H,pod_role);canopy(Q,H,.36,.12,(.85,.92,1.9));band(Q,H,.6,.655,ACC);seams(Q,H,(.12,));band(Q,H,.27,.285,DARK,1.2)
    for sx in (1,-1):barrel(Q,(sx*.09,-.085,.28),.44,.017);box(Q,(sx*.155,.03,.05),(.03,.05,.34),DARK,sh=1.1)
    # the drives
    D=S.part('drives','hull',(0,0,0),[('s',(0,0,-.2),.55,.85)],704)
    for sx in (1,-1):
        collar(D,-.73,-.5,.118,4,sx*.16,.05);tube(D,[(sx*.16,.05,-.56),(sx*.16,.05,-.3)],[.1,.1],MID,.85,12);ring(D,(sx*.16,.05,-.475),.103,.014,GLOW,seg=18,sides=4)
    # four louvres on the back, which open over the heat sinks
    for k,q in enumerate((52,128,232,308)):
        q=math.radians(q);da=math.radians(24);pt=lambda r,u,l:np.array([math.sin(q+u)*r,float(np.interp(r,[x[0] for x in PF[:6]],[x[1] for x in PF[:6]]))+l,math.cos(q+u)*r])
        L=S.part(f'louvre{k}','hull',tuple(pt(.55,0,.012)),[('r',(math.cos(q),0,-math.sin(q)),0,38,.6,.88)],705)
        rs=(.27,.41,.55);us=np.linspace(-da,da,5)
        for i in range(2):
            for j in range(4):
                for (l,ref,ro) in ((.024,-1,(ACC,.95) if j in (1,2) else (LIGHT,.97)),(.008,1,(DARK,1.1))):
                    A,B,C_,E=pt(rs[i],us[j],l),pt(rs[i],us[j+1],l),pt(rs[i+1],us[j+1],l),pt(rs[i+1],us[j],l);c=(A+C_)/2+np.array([0,.2*ref,0]);L.tri(A,B,C_,*ro,ref=c);L.tri(A,C_,E,*ro,ref=c)
        for a_,b_ in [((rs[0],u),(rs[0],v)) for u,v in zip(us,us[1:])]+[((rs[2],u),(rs[2],v)) for u,v in zip(us,us[1:])]+[((rs[i],u),(rs[i+1],u)) for u in (-da,da) for i in (0,1)]:
            A,B,C_,E=pt(*a_,.024),pt(*b_,.024),pt(*b_,.008),pt(*a_,.008);c=pt(.41,0,.016);L.tri(A,B,C_,MID,.85,ref=c);L.tri(A,C_,E,MID,.85,ref=c)
        for u in (-.24,-.08,.08,.24):M.tube([pt(r,u,.004) for r in (.29,.41,.53)],[.011]*3,5,lambda i,j,n,p:(GLOW,.85),cap0=False,cap1=False)
    # the horseshoe: a dark core, armour blocks over it, a hot line round its inner face; open at the stern for the drives
    B=S.part('shoe','hull',(0,0,0),[('r',(1,0,0),0,-90,.0,.55)],706)
    def arc(M_,f0,f1,n,w,h,ro,sh,r=R,y=0,ch=.45,tw=1):
        S_=[]
        for i in range(n+1):
            f=math.radians(f0+(f1-f0)*i/n);k=1 if 0<i<n else tw;S_.append([np.array([math.sin(f)*(r+x*k),y+z*k,math.cos(f)*(r+x*k)]) for x,z in oct_(w,h,ch)])
        for i in range(n):
            a_,b_=S_[i],S_[i+1];c=(sum(a_)+sum(b_))/16
            for j in range(8):
                kk=(j+1)%8;q=sh*(.93,1,1.03,1,.93,.86,.82,.86)[j];M_.tri(a_[j],a_[kk],b_[kk],ro,q,ref=c);M_.tri(a_[j],b_[kk],b_[j],ro,q,ref=c)
        c=(sum(S_[0])+sum(S_[-1]))/16
        for e in (S_[0],S_[-1]):
            m=sum(e)/8
            for j in range(8):M_.tri(m,e[j],e[(j+1)%8],ro,sh*.85,ref=c)
    arc(B,-149,149,50,.062,.05,DARK,1.2);arc(B,-147,147,50,.008,.018,GLOW,.9,r=R-.064)
    for sx in (1,-1):
        for f0,f1,ro in ((2,23,LIGHT),(26,46,LIGHT),(50,70,ACC),(74,106,LIGHT),(110,122,LIGHT),(134,143,LIGHT)):arc(B,sx*f0,sx*f1,max(2,int((f1-f0)/6)),.09,.075,ro,.97,tw=.88)
        arc(B,sx*143.5,sx*153,3,.105,.09,ACC,.95,tw=.8)                                                                # the shoe's heels
        f=math.radians(sx*151);B.blob((math.sin(f)*R,-.075,math.cos(f)*R),.045,WIN,sub=1,noise=0)
    arc(B,-7,7,3,.12,.1,MID,.95,tw=.8);arc(B,-3,3,2,.13,.105,ACC,.95,tw=.9)                                            # the toe block
    # four guns lie along the shoe and stand out from it once it is upright
    for k,(f,ln) in enumerate(((36,.5),(-36,.5),(128,.42),(-128,.42))):
        q=math.radians(f);sg=1 if f>0 else -1;rr=R+.115;pv=np.array([math.sin(q)*rr,0,math.cos(q)*rr])
        G=S.part(f'gun{k}','shoe',tuple(pv),[('r',(math.sin(q),0,math.cos(q)),0,-90*sg,.55,.85),('r',(0,1,0),f+90*sg,f+90*sg,0,1)],707)
        tube(G,[pv+[0,0,-.1],pv+[0,0,.02],pv+[0,0,.15]],[.03,.045,.036],LIGHT,.93,10);ring(G,pv+[0,0,.09],.042,.009,ACC,seg=12,sides=4);barrel(G,tuple(pv+[0,0,.12]),ln,.02)
        u=np.array([math.sin(q),0,math.cos(q)]);B.tube([pv-u*.05,pv-u*.012],[.05,.042],10,lambda i,j,n,p:(MID,.9))
    return S
import brood as BR
SHIPS=[caltrop,windlass,thistle,lariat]
def data(S):
    parts=[]
    for q in S.parts:
        T=np.array(q['M'].T,float);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);ok=np.linalg.norm(n,axis=1)>1e-9
        T=T[ok];R=[r for r,k in zip(q['M'].R,ok) if k];o=np.argsort([r[0] for r in R],kind='stable')
        P=np.round(T[o]*10000).astype('<i2').tobytes();C_=np.array([[R[i][0],min(255,round(R[i][1]*150))] for i in o],np.uint8).tobytes()
        parts.append(dict(n=q['n'],p=q['p'],v=q['v'],m=q['m'],k=len(o),pos=base64.b64encode(P).decode(),rs=base64.b64encode(C_).decode()))
    B={}
    for nm,t in (('cruise',0),('battle',1)):
        W=pose(S,t);A=np.concatenate([np.array(q['M'].T).reshape(-1,3)@W[q['n']][:3,:3].T+W[q['n']][:3,3] for q in S.parts]);B[nm]=[[round(float(v),3) for v in A.min(0)],[round(float(v),3) for v in A.max(0)]]
    return dict(key=S.key,name=S.name,cls=S.cls,brood=S.brood,tris=sum(p['k'] for p in parts),box=B,parts=parts)
if __name__=='__main__':
    D=[data(f()) for f in SHIPS];json.dump(D,open(sys.argv[1],'w'),separators=(',',':'))
    for d in D:print(d['name'],d['tris'],'tris',len(d['parts']),'parts',d['box'])
