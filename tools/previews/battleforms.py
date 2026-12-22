# Driftgate Planetfall: four hulls with a cruise look and a battle formation (preview, not in the model pack yet), 22 Dec 2026.
# Matt: "Design two ships that have a normal look and then parts open up and they have a battle formation look", then "Give me two more, these are good".
# In the Freehold line's language (freehold.py): worn grey pods, ribbed drive collars, panels in the company colour.
#   CALTROP, a strike fighter: closed, a flat swept dart. The wing splits into four, and a gun blade folded aft at each
#     tip swings forward like a switchblade; the nose opens round a cannon, the drive's cooling petals flare.
#   WINDLASS, a heavy gunboat: closed, a broad flat hull. The hull rolls a quarter turn about its level cockpit pod, the
#     torpedo bay doors swing out and become four wings, and two gun pods run out on masts above and below.
#   THISTLE, an interceptor: closed, a smooth seed pod with its cockpit under armour. Three shell petals fold back from the
#     nose and become wings, each with a gun that turns to face ahead.
#   ARBALEST, a siege gunship: closed, a long narrow hull. Two limbs swing out like a crossbow's, the rail gun runs forward
#     through its coils, and energy lines light from the limb tips to the breech.
# A ship is a list of rigid parts: {n name, p parent, v pivot, m moves, M mesh}. A move is ('r',axis,deg0,deg1,t0,t1) about the
# pivot, ('s',(x,y,z),t0,t1) or ('g',t0,t1), which grows the part from nothing at its pivot; t runs 0 (cruise) to 1 (battle). Meshes are authored in place, in the pose where every move
# is at zero. Nose +z, up +y. Usage: python3 battleforms.py OUT.json (the viewer's data).
import base64,json,math,os,sys
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from freehold import (Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,barrel,ring,on_hull,tube,torpedo,PI,C,PR,pod_role,
    band,worn,seams,collar,canopy,cut,inset,slab,fin,nacelle,prong,scoop,lamp)

class Ship:
    def __init__(s,key,name,cls):s.key,s.name,s.cls,s.parts=key,name,cls,[]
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
# ------------------------------------------------------------------ Thistle: interceptor
def thistle():
    S=Ship('thistle','Thistle','Interceptor')
    M=S.part('hull',seed=501)
    H=[(-.8,C(.19,flat=1)),(-.45,C(.245,flat=1)),(-.03,C(.262,flat=1))]
    loft(M,H,pod_role);collar(M,-1.02,-.68,.205,5)
    seams(M,H,(-.4,-.12));band(M,H,-.1,-.04,ACC);worn(M,H,(-.36,-.16,1,3,.9),(-.36,-.16,6,8,.92))
    I=[(-.05,C(.17,flat=1)),(.3,C(.162,flat=1)),(.62,C(.125,flat=1)),(.88,C(.07,flat=1)),(1.02,C(.03,flat=1)),(1.07,C(.008,flat=1))]
    loft(M,I,pod_role);canopy(M,I,.36,.105,(.8,.8,1.9));band(M,I,.64,.69,ACC);seams(M,I,(.12,))
    ring(M,(0,0,-.025),.215,.022,GLOW,seg=30,sides=6);ring(M,(0,0,-.02),.255,.014,MID,seg=30,sides=5)              # the hot ring the petals uncover
    for sx in (1,-1):barrel(M,(sx*.1,-.09,.42),.5,.013)
    for a in (90,210,330):
        q=math.radians(a);ur=np.array([math.cos(q),math.sin(q)])
        slab(M,[(-.42,.22),(-.86,.5),(-1.04,.5),(-.84,.17)],lambda p:(ur[0]*p[1],ur[1]*p[1],p[0]),.028,LIGHT,.96,.014)
        slab(M,[(-.80,.462),(-.86,.5),(-1.04,.5),(-1.013,.462)],lambda p:(ur[0]*p[1],ur[1]*p[1],p[0]),.036,ACC,.95,.012)
    SH=[(.0,.278),(.18,.296),(.4,.292),(.62,.258),(.84,.198),(1.04,.122),(1.18,.056),(1.25,.012)]
    for k,a in enumerate((270,30,150)):
        a=math.radians(a);ax=(-math.sin(a),math.cos(a),0);R0=SH[0][1];pv=(math.cos(a)*R0,math.sin(a)*R0,0)
        P=S.part(f'petal{k}','hull',pv,[('r',ax,0,116,.0+.05*k,.62+.05*k)],502)
        n=12;da=math.radians(59.4);th=.016;us=np.linspace(-da,da,n+1);pt=lambda r,u,z:np.array([math.cos(a+u)*r,math.sin(a+u)*r,z])
        for i in range(len(SH)-1):
            (z0,r0),(z1,r1)=SH[i],SH[i+1]
            for j in range(n):
                u0,u1=us[j],us[j+1];mid=abs(j-n/2+.5);sh=.92+.09*((i*7+j*3)%4)/3
                ro=(ACC,.95) if i==5 or i==6 or (i in (1,2,3) and 1.6<mid<3.6) else ((DARK,1.25) if mid<1 and i in (1,2,3) else (LIGHT,sh))
                c=pt((r0+r1)/2-th/2,(u0+u1)/2,(z0+z1)/2)
                A,B,D,E=pt(r0,u0,z0),pt(r0,u1,z0),pt(r1,u1,z1),pt(r1,u0,z1);P.tri(A,B,D,*ro,ref=c);P.tri(A,D,E,*ro,ref=c)
                q0,q1=max(r0-th,.002),max(r1-th,.002);ri=(MID,.8) if mid>4 else ((GLOW,.7) if j in (3,8) and 0<i<5 else (DARK,1.15+.12*(j%2)))
                A,B,D,E=pt(q0,u0,z0),pt(q0,u1,z0),pt(q1,u1,z1),pt(q1,u0,z1);P.tri(A,B,D,*ri,ref=c);P.tri(A,D,E,*ri,ref=c)
            for u in (-da,da):
                A,B,D,E=pt(r0,u,z0),pt(r1,u,z1),pt(max(r1-th,.002),u,z1),pt(max(r0-th,.002),u,z0);c=pt((r0+r1)/2,0,(z0+z1)/2);P.tri(A,B,D,MID,.8,ref=c);P.tri(A,D,E,MID,.8,ref=c)
        for j in range(n):
            A,B,D,E=pt(R0,us[j],0),pt(R0,us[j+1],0),pt(R0-th,us[j+1],0),pt(R0-th,us[j],0);P.tri(A,B,D,MID,.8,ref=pt(R0,us[j],.3));P.tri(A,D,E,MID,.8,ref=pt(R0,us[j],.3))
        for z in (.12,.34,.56):tube(P,[pt(np.interp(z,*zip(*SH))-th-.002,u,z) for u in np.linspace(-da*.95,da*.95,9)],[.009]*9,MID,.9,5)    # ribs
        hv=np.array(pv);tv=np.array(ax);tube(P,[hv-tv*.13,hv+tv*.13],[.02,.02],MID,.95,8)                               # the hinge pin, across the petal's root
        for u in (-.085,0,.085):                                                                                        # its lugs on the hull, and the arms that carry the petal
            tube(M,[pt(.235,0,-.1)+tv*u,pt(.262,0,-.05)+tv*u,hv+tv*u],[.024,.026,.028],MID,.8,8)
        for u in (-.045,.045):tube(P,[hv+tv*u,pt(.27,0,.1)+tv*u,pt(.268,0,.3)+tv*u],[.024,.022,.012],MID,.9,8)
        rg,zg=.226,.6;gp=pt(rg,0,zg);t0=np.array(ax)
        tube(P,[pt(.236,0,zg),pt(rg-.02,0,zg)],[.036,.036],MID,.85,10)                                                      # the gun's mount on the petal
        G=S.part(f'gun{k}',f'petal{k}',tuple(gp),[('r',ax,180,244,.5,.85)],503)
        G.tube([gp-t0*.042,gp+t0*.042],[.05,.05],12,lambda i,j,n,p:(MID,.95));G.tube([gp-t0*.05,gp+t0*.05],[.018,.018],6,lambda i,j,n,p:(DARK,1.2))
        tube(G,[gp+[0,0,-.06],gp+[0,0,.15]],[.032,.037],LIGHT,.9,10);ring(G,gp+[0,0,.11],.038,.008,ACC,seg=12,sides=4);barrel(G,tuple(gp+[0,0,.13]),.4,.019)
    return S

# ------------------------------------------------------------------ Arbalest: siege gunship
def arbalest():
    S=Ship('arbalest','Arbalest','Siege gunship')
    M=S.part('hull',seed=601)
    H=[(-1.08,oct_(.155,.15,.5)),(-.85,oct_(.195,.185,.5)),(-.3,oct_(.205,.195,.5)),(.2,oct_(.2,.175,.5)),(.5,oct_(.185,.15,.5)),(.68,oct_(.15,.13,.5))]
    loft(M,H,octr);collar(M,-1.34,-1.02,.175,5)
    canopy(M,H,.2,.13,(.8,.85,2.1),dy=.004)
    for z0,z1,ro,sh,l in ((.5,.555,ACC,.95,.008),(-.8,-.785,DARK,1.2,.003),(-.12,-.108,DARK,1.2,.003)):band(M,H,z0,z1,ro,sh,l)
    box(M,(0,0,.68),(.21,.2,.012),DARK,sh=.6)
    on_hull(M,H,-.72,-.2,.075,.014,MID,.9);on_hull(M,H,-.98,-.84,.1,.012,ACC,.95)
    for sx in (1,-1):
        box(M,(sx*.185,0,-.05),(.05,.075,.9),DARK,sh=1.1)                                                              # the slot the limb folds into
        scoop(M,sx*.12,.15,-.95,-.55,.045);lamp(M,(sx*.19,.06,.42),.012)
        box(M,(sx*.2,0,-.52),(.07,.09,.12),MID,sh=.85);ring(M,(sx*.24,0,-.52),.03,.01,ACC,seg=12,sides=4)                # the breech, where the lines meet
        box(M,(sx*.19,0,.3),(.1,.17,.2),MID,sh=.9)                                                                      # the limb's hinge block
    # the rail gun: two rails that run forward and part round a glowing core, through three coils
    for s,nm in ((1,'railU'),(-1,'railD')):
        A=S.part(nm,'hull',(0,0,0),[('s',(0,0,.5),.4,.8),('s',(0,s*.042,0),.66,.86)],602)
        q=lambda w,h:oct_(w,h,.5,0,s*(h+.004))
        loft(A,[(.12,q(.078,.036)),(1.1,q(.074,.034)),(1.34,q(.05,.024))],lambda i,j:(LIGHT,(.93,1,1.03,1,.93,.86,.8,.86)[j]) if i>=0 else (DARK,.8))
        lay(A,[(-.05,.72),(.05,.72),(.05,.8),(-.05,.8)],s*.076,s,t=.008);lay(A,[(-.02,.84),(.02,.84),(.02,1.1),(-.02,1.1)],s*.0745,s,t=.006,role=DARK,sh=1.2)
        for z in (.9,1.02,1.14):box(A,(0,s*.009,z),(.1,.014,.03),DARK,sh=1.1)
    A=S.part('core','hull',(0,0,0),[('s',(0,0,.44),.4,.8)],603);tube(A,[(0,0,.1),(0,0,1.24)],[.018,.018],GLOW,.95,8)
    for z in (.2,.5,.8,1.1):ring(A,(0,0,z),.018,.007,DARK,seg=10,sides=4)
    for k,(z,d) in enumerate(((.73,.22),(.8,.45),(.87,.68))):
        A=S.part(f'coil{k}','hull',(0,0,0),[('s',(0,0,d),.45+.05*k,.82+.05*k)],604);R=.152
        for r,w,dz,ro in ((R,.024,0,MID),(R+.012,.016,.004,ACC if k==1 else LIGHT),(R-.024,.008,0,GLOW)):ring(A,(0,0,z+dz),r,w,ro,seg=8 if ro!=GLOW else 16,sides=6)
        for sx in (1,-1):box(A,(sx*.108,0,z),(.08,.03,.032),DARK,sh=1.1)
    # the limbs, folded aft along the flanks, swung out like a crossbow's
    for sx,sn in ((1,'R'),(-1,'L')):
        L1=S.part('limb'+sn,'hull',(sx*.215,0,.27),[('r',(0,1,0),sx*88,0,.0,.5)],605)
        P1=[(.165,.27),(.165,.45),(.42,.53),(.80,.46),(.80,.27)]
        slabxz(L1,P1,0,.075,sx=sx,bev=.03,flat=lambda a,b:a[0]>.799 and b[0]>.799);I=inset(P1,.05)
        disc(L1,(sx*.235,0,.3),.062,.12)
        for s in (1,-1):
            lay(L1,cut(I,0,.36,.52),s*.0375,s,sx=sx);lay(L1,cut(I,0,.55,.71),s*.0375,s,sx=sx);lay(L1,cut(cut(I,0,.31,.34),1,.3,.5),s*.0375,s,role=DARK,sh=1.2,sx=sx)
        L2=S.part('tip'+sn,'limb'+sn,(sx*.80,0,.33),[('r',(0,1,0),-sx*24,0,.3,.65)],606)
        P2=[(.76,.28),(.76,.45),(1.05,.36),(1.43,.1),(1.43,.02),(1.05,.17)]
        slabxz(L2,P2,0,.056,sx=sx,bev=.024) if _cx(P2) else [slabxz(L2,q,0,.056,sx=sx,bev=.02,flat=lambda a,b:abs(a[0]-1.05)<1e-6 and abs(b[0]-1.05)<1e-6) for q in (P2[:3]+P2[5:],P2[2:6])]
        disc(L2,(sx*.80,0,.36),.075,.1)
        for s in (1,-1):lay(L2,inset([(1.07,.345),(1.36,.15),(1.36,.06),(1.07,.165)],.028),s*.028,s,sx=sx);lay(L2,[(.9,.27),(.9,.37),(1.02,.335),(1.02,.225)],s*.028,s,role=MID,sh=.85,sx=sx)
        tp=(sx*1.43,0,.06);tube(L2,[(tp[0],0,-.06),(tp[0],0,.2)],[.028,.036],MID,.9,10);ring(L2,(tp[0],0,.15),.038,.01,ACC,seg=12,sides=4);L2.blob((tp[0],0,.2),.03,WIN,sub=1,noise=0)
        Q=S.part('gun'+sn,'tip'+sn,(sx*1.2,-.045,.23),[('r',(0,1,0),-sx*92,0,.62,.86)],611)                              # its light gun, folded along the limb
        barrel(Q,(sx*1.2,-.048,.23),.4,.015);disc(Q,(sx*1.2,-.045,.23),.034,.05)
        B=S.part('line'+sn,'tip'+sn,(tp[0],0,-.05),[('g',.84,1.0)],607);tube(B,[(tp[0],0,-.05),(sx*.245,0,-.52)],[.008,.008],GLOW,1.0,6)
        for s,un in ((1,'U'),(-1,'D')):
            F=S.part('fin'+sn+un,'hull',(sx*.15,s*.12,0),[('r',(0,0,1),-sx*s*43,0,.25,.6)],608)
            poly=[(-.6,0),(-.98,.42),(-1.2,.42),(-1.04,0)];fin(F,sx,(.15,s*.12),[(z,s*h) for z,h in poly],cant=s*46,th=.028,split=s*.3)
            tube(F,[(sx*.15,s*.12,-1.03),(sx*.15,s*.12,-.6)],[.02,.02],MID,.85,8)
    # the belly magazine and the gunner's scope
    G=S.part('magazine','hull',(0,0,0),[('s',(0,-.18,0),.5,.78)],609)
    tube(G,[(0,-.075,-.5),(0,-.075,-.02)],[.105,.105],MID,.9,14);box(G,(0,.02,-.26),(.09,.2,.36),DARK,sh=1.1)
    for z in (-.44,-.26,-.08):ring(G,(0,-.075,z),.106,.012,ACC if z==-.26 else DARK,seg=18,sides=4)
    for k in range(6):a=k/6*2*PI;tube(G,[(math.cos(a)*.066,-.075+math.sin(a)*.066,-.02),(math.cos(a)*.066,-.075+math.sin(a)*.066,.05)],[.026,.004],ACC,.95,8,cap0=False)
    G=S.part('scope','hull',(0,0,0),[('s',(0,.17,0),.55,.8)],610)
    box(G,(0,.08,-.44),(.05,.2,.12),MID,sh=.85);tube(G,[(0,.135,-.62),(0,.135,-.5),(0,.135,-.28)],[.034,.044,.05],LIGHT,.92,12);ring(G,(0,.135,-.28),.049,.009,ACC,seg=16,sides=4);G.blob((0,.135,-.282),.04,WIN,sub=1,squash=(1,1,.4),noise=0)
    return S
from freehold import _convex as _cx
SHIPS=[caltrop,windlass,thistle,arbalest]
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
    return dict(key=S.key,name=S.name,cls=S.cls,tris=sum(p['k'] for p in parts),box=B,parts=parts)
if __name__=='__main__':
    D=[data(f()) for f in SHIPS];json.dump(D,open(sys.argv[1],'w'),separators=(',',':'))
    for d in D:print(d['name'],d['tris'],'tris',len(d['parts']),'parts',d['box'])
