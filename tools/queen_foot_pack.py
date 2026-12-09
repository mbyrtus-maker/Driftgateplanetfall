# Driftgate Planetfall: the on-foot Brood Queen's model pack, for the PERSISTENT TEST COPY only (9 Dec 2026).
# The approved on-foot art (tools/queen_foot.py: mite, spitter, warrior, royal guard, the Queen on foot, the membrane door,
# the guard pod) and the dressing of her insides as the boarding lays them out (src/persist/930_queenboard.js, BDL.queen),
# packed for src/persist/933_queenart.js, which draws them. The live game's pack is not touched.
#   python3 tools/queen_foot_pack.py        (about half a minute; then python3 tools/build.py --persist)
#   QPACK=tools/queen_foot python3 tools/mdlcheck.py qf_mite qf_spitter qf_warrior qf_guard qf_queen
# Writes tools/queen_foot_idx.json + tools/queen_foot_gz.b64 (the main pack's binary layout, so mdlcheck reads it) and
# src/js/905_broodfootmdl.js (QFM_IDX, QFM_GZ and a loader into QFM, the pack's own buffer: nothing is joined to MDL).
# Every model is in METRES: index 'c' (its box centre) and 'h' (its longest half-extent) undo the pack's normalising.
# A creature keeps its named rigid parts: 'parts' {name:{p:pivot, par:parent part or '', r:[[first triangle, count],...]}}
# (r: the part's own triangles, its child parts' left out) and 'r' (the triangles in no part). A room's dressing carries
# 'lamps' [[x,y,z,strength,radius],...], the glowing sacs that light it.
#   qf_mite qf_spitter qf_warrior qf_guard qf_queen        the approved creatures, feet on y=0, facing +z
#   qf_door qf_door_cut qf_door_blown                      the membrane in its rib frame: shut, cut by the torch, blown
#   qf_pod qf_pod_open                                     a Royal Guard's cell: shut and glowing, open and dark
#   qf_room_<id>                                           a compartment's dressing: creep floor, rib arches, the skin between
#        them, a roof spine, wall veins, hanging sacs. Local frame: x across (0 the middle), y up from the floor, z from the
#        compartment's low-z wall. Sizes from ROOMS, which must match BDL.queen (the art file checks and stretches if not).
#   qf_mound      her root: the block across the far end of the throne chamber (18 x 6 x 3.4 m, the boarding's cover)
#   qf_ridge      one of her two ribs standing clear of the flood (3 x 16 m, 1.6 m high, 4 m ramps: QB.boss.ribs)
#   qf_cyst       cover, in a unit box (x,z -0.5..0.5, y 0..1): stretched over each crate of the layout
#   qf_pool qf_flood qf_stalk qf_tear                      an acid pool (radius 1), the flood's surface (unit square), a
#        stalk of flesh (z 0..1), the torn way in (a ring of torn flesh, radius 1.5, in the x-y plane)
import sys,os,json,base64,gzip,math
R_=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,R_)
import numpy as np
import queen_foot as F
from queen_foot import Cr,A3,od,UP,FW
from brood import LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,styled
from mdlcheck import zlift
# id: half-width, length, height (BDL.queen)
ROOMS={'breach':(6,12,5),'gut':(7,18,5.5),'nursery':(10,22,6.5),'spine':(4.5,20,4.5),'cells':(8,18,5),'throne':(16,42,14)}
MOUND=(18,6,3.4);RIDGE=(3,16,1.6,4)
SE=.55
def sarc(a,w,h):
    # a point of the room's cross-section: a squared arch from floor (a=0) over the roof to floor (a=pi)
    c,s=math.cos(a),math.sin(a);return math.copysign(abs(c)**SE,c)*w,max(0,s)**SE*h
def creep(M,x0,x1,z0,z1,n,seed,lift=.03,amp=.05,pust=.05):
    rng=np.random.default_rng(seed);nx=max(2,int(round((x1-x0)/n)));nz=max(2,int(round((z1-z0)/n)))
    X=np.linspace(x0,x1,nx+1);Z=np.linspace(z0,z1,nz+1);Hh=lift+rng.random((nx+1,nz+1))*amp
    P=lambda i,j:np.array([X[i],Hh[i,j],Z[j]])
    for i in range(nx):
        for j in range(nz):
            q=rng.random();ro=DARK if q<.1 else ACC;sh=.5+.32*rng.random() if ro==ACC else 1.5
            M.tri(P(i,j),P(i,j+1),P(i+1,j+1),ro,sh);M.tri(P(i,j),P(i+1,j+1),P(i+1,j),ro,sh*.93)
            if q>1-pust:M.blob([(X[i]+X[i+1])/2,.07,(Z[j]+Z[j+1])/2],.09+.05*rng.random(),WIN,sub=0,noise=0)
@styled('brood')
def room(rid):
    hw,L,h=ROOMS[rid];big=h>8;M=Cr(50+len(rid)+int(hw*7));M.lamps=[]
    r=.42 if big else .17;sp=4.2 if big else (2.5 if hw>8 else 2.0);n=int(round(L/sp));zs=[.25+(L-.5)*k/n for k in range(n+1)]
    w1,h1=hw-r*1.15,h-r*1.15;NA=20;AA=np.linspace(0,math.pi,NA+1)
    creep(M,-hw,hw,0,L,1.6 if big else 1.0,7+int(hw))
    for k,z in enumerate(zs):
        # a rib: thick at its feet, a knuckle on the floor each side
        P=[np.array([*sarc(a,w1,h1),z]) for a in AA]
        M.tube(P,[r*(1.3-.4*math.sin(a)) for a in AA],5,lambda i,j,nn,p:(LIGHT,.84+.16*((i+j)%2)),cap0=False,cap1=False)
        for s in (-1,1):M.blob([s*w1,r*.7,z],r*1.9,LIGHT,sub=0,squash=(1,.8,1),noise=.15)
        if k==len(zs)-1:break
        z1=zs[k+1];w2,h2=hw-r*.35,h-r*.35
        for i in range(NA):
            # the skin between two ribs: banded chitin low, thin flesh over it and across the roof
            lo=min(i,NA-1-i);ro,sh=((DARK,1.8) if lo%2==0 else (MID,1.15)) if lo<3 else (ACC,.5+.13*((i+k)%2)+.04*(lo%3))
            a,b=AA[i],AA[i+1];A=np.array([*sarc(a,w2,h2),z]);B=np.array([*sarc(b,w2,h2),z]);C=np.array([*sarc(b,w2,h2),z1]);D=np.array([*sarc(a,w2,h2),z1])
            ax=[0,h*.4,(z+z1)/2];M.tri(A,B,C,ro,sh,ref=ax,inward=True);M.tri(A,C,D,ro,sh*.92,ref=ax,inward=True)
        zm=(z+z1)/2
        for s in (-1,1):
            # a vein along each wall, a branch climbing from it at every rib
            ya,yb,yc=(1.5+.3*math.sin(k*1.7+s),1.75+.3*math.cos(k*2.3+s),1.5+.3*math.sin((k+1)*1.7+s));vx=lambda y:s*(sarc(math.asin(min(1,(y/h2))**(1/SE)),w2,h2)[0]-.07)
            if big:ya,yb,yc=ya*2.2,yb*2.2,yc*2.2
            vr=.1 if big else .045
            M.tube([A3(vx(ya),ya,z),A3(vx(yb),yb,zm),A3(vx(yc),yc,z1)],[vr]*3,4,lambda i,j,nn,p:(GLOW,1.0),cap0=False,cap1=False)
            if k%2==0:M.tube([A3(vx(yb),yb,zm),A3(vx(yb+h*.14),yb+h*.14,zm+sp*.2),A3(vx(yb+h*.25),yb+h*.25,zm+sp*.1)],[vr*.8,vr*.7,vr*.4],4,lambda i,j,nn,p:(GLOW,1.0),cap0=False,cap1=False)
        # a glowing sac hung between the ribs: the light
        for s in ((-1,1) if big else ((1,) if k%2 else (-1,))):
            if not big and hw<5 and k%2:continue
            a=math.radians(58 if big else 50);x,y=sarc(a,w2,h2);rs=.6 if big else .22;c=A3(s*(x-rs*1.5),y-rs*2.2,zm)
            M.blob(c,rs,WIN,sub=1,noise=.06);M.tube([c+[0,rs*.8,0],A3(s*(x-.05),y-.05,zm)],[rs*.2,rs*.14],4,lambda i,j,nn,p:(ACC,.8),cap0=False,cap1=False)
            M.lamps.append([round(float(c[0]-s*rs),2),round(float(c[1]-rs),2),round(float(zm),2),1.0 if big else .95,8 if big else max(4.5,hw*.8)])
    rs=.45 if big else .2
    M.tube([[0,h-rs*.9,z] for z in np.linspace(.2,L-.2,max(3,n+1))],[rs]*max(3,n+1),5,lambda i,j,nn,p:(LIGHT,.8+.15*(i%2)))
    for z in zs[::2]:M.spine([0,h-rs*1.6,z],[0,-1,.3],[0,-1,.9],rs*5,rs*.55,LIGHT,sides=4,segs=3)
    return M
@styled('brood')
def mound():
    # her root: a boxy mass of flesh under plates of chitin, bone holdfasts down its faces to the floor
    Wd,Dp,Hh=MOUND;M=Cr(61);N=44;rng=np.random.default_rng(5)
    def ring(y,k):
        P=[]
        for j in range(N):
            a=j/N*2*math.pi;c,s=math.cos(a),math.sin(a);e=.38;P.append(np.array([math.copysign(abs(c)**e,c)*Wd/2*k,y,math.copysign(abs(s)**e,s)*Dp/2*k]))
        return P
    Rg=[ring(0,1.0),ring(.9,1.0),ring(2.1,.995),ring(2.9,.97),ring(Hh-.12,.9),ring(Hh,.72)]
    for i in range(len(Rg)-1):
        for j in range(N):
            A,B,C,D=Rg[i][j],Rg[i][(j+1)%N],Rg[i+1][(j+1)%N],Rg[i+1][j];q=rng.random()
            ro,sh=((ACC,.62+.2*q) if i<2 else (DARK,.95) if i==2 else (MID,.9+.14*((j//2)%2))) if (i>=2 or j%7) else (DARK,1.3)
            M.tri(A,B,C,ro,sh,ref=[0,1,0]);M.tri(A,C,D,ro,sh*.94,ref=[0,1,0])
    top=np.array([0,Hh+.04,0])
    for j in range(N):M.tri(top,Rg[-1][j],Rg[-1][(j+1)%N],MID,.86+.12*(j%2),ref=[0,0,0])
    for x in np.linspace(-Wd/2+1.1,Wd/2-1.1,9):
        for s in (-1,1):
            if s<0 and abs(x)>1:continue
            M.spine([x,2.5,s*(Dp/2-.12)],[0,-.2,s],[0,-1,s*.16],2.7,.2,LIGHT,sides=5,segs=6,r1=.07)
            M.blob([x,2.5,s*(Dp/2-.1)],.3,LIGHT,sub=0,noise=.15)
    for s in (-1,1):
        for z in (-1.5,0,1.5):M.spine([s*(Wd/2-.12),2.4,z],[s,-.2,0],[s*.16,-1,0],2.6,.2,LIGHT,sides=5,segs=6,r1=.07)
    for k in range(14):
        x=rng.uniform(-Wd/2+1,Wd/2-1);M.blob([x,rng.uniform(.5,1.7),Dp/2-.02],.13+.08*rng.random(),WIN,sub=0,noise=0)
    return M
@styled('brood')
def ridge():
    # one of her ribs: a long spine of bone, a ramp at each end, flat on top (the top is exactly the walkable surface)
    Wd,L,Hh,Rp=RIDGE;M=Cr(62);n=int(L);Y=lambda z:min(1,min(z,L-z)/Rp)*Hh
    for k in range(n):
        z0,z1=k*L/n,(k+1)*L/n;y0,y1=Y(z0),Y(z1);sh=.9+.12*(k%2)
        for s in (-1,1):
            a,b=np.array([s*Wd/2,y0,z0]),np.array([s*Wd/2,y1,z1]);c,d=np.array([0,y1+.0,z1]),np.array([0,y0+.0,z0])
            M.tri(a,b,c,LIGHT,sh*(1 if s>0 else .95),ref=[0,-5,L/2]);M.tri(a,c,d,LIGHT,sh*(1 if s>0 else .95),ref=[0,-5,L/2])
            e,f=np.array([s*(Wd/2+.28),0,z0]),np.array([s*(Wd/2+.28),0,z1])
            if y0+y1>0:M.tri(a,b,f,MID if k%2 else LIGHT,.72,ref=[0,0,L/2]);M.tri(a,f,e,MID if k%2 else LIGHT,.68,ref=[0,0,L/2])
        # a dark seam between two vertebrae
        if 0<k and y0>.2:
            for s in (-1,1):M.tri([s*Wd/2,y0+.012,z0-.06],[s*Wd/2,y0+.012,z0+.06],[0,y0+.012,z0],DARK,1.2,ref=[0,-5,z0])
    for z in np.arange(1.5,L-1,1.9):
        y=Y(z)
        for s in (-1,1):
            M.spine([s*(Wd/2+.05),y*.72,z],[s,.15,0],[s*.75,-1,0],.9+y*.8,.13,LIGHT,sides=4,segs=5,r1=.03)
            M.blob([s*(Wd/2+.06),max(.05,y-.2),z],.2,LIGHT,sub=0,squash=(1,.8,1.2),noise=.15)
    return M
@styled('brood')
def cyst():
    M=Cr(63);n0=len(M.T);M.blob([0,0,0],1,MID,sub=2,noise=.05)
    e=.55
    for t in M.T[n0:]:
        for v in t:
            l=np.linalg.norm(v);u=v/l;b=np.copysign(np.abs(u)**e,u);b=b/np.max(np.abs(b));v[:]=b*(.5*(1+(l-1)*.6));v[1]=v[1]*.98+.5
    M.R[n0:]=[((MID if (k//6)%3 else DARK),.85+.18*((k*7)%5)/4) for k in range(len(M.T)-n0)]
    for sx,sz in ((1,1),(1,-1),(-1,1),(-1,-1)):M.spine([sx*.44,.02,sz*.44],[sx*.12,1,sz*.12],[-sx*.1,1,-sz*.1],1.08,.07,LIGHT,sides=4,segs=3,r1=.02)
    M.blob([0,1.0,0],.11,WIN,sub=0,noise=0);M.blob([.2,.96,.14],.06,WIN,sub=0,noise=0)
    return M
@styled('brood')
def pool():
    M=Cr(64);N=28;rr=lambda a:.86+.1*math.sin(a*3+.5)+.05*math.sin(a*5)
    rim=[A3(math.cos(a)*rr(a),0,math.sin(a)*rr(a)) for a in np.linspace(0,2*math.pi,N+1)[:-1]]
    for k in range(N):
        A,B=rim[k],rim[(k+1)%N];M.tri([0,.02,0],B,A,WIN,.8+.14*(k%2),ref=[0,-1,0])
        M.tri(A*1.12-[0,.012,0],B*1.12-[0,.012,0],B,DARK,1.1,ref=[0,-1,0]);M.tri(A*1.12-[0,.012,0],B,A,DARK,1.0,ref=[0,-1,0])
    for a,r,q in ((.6,.35,.07),(2.2,.55,.09),(4.0,.3,.06),(5.1,.6,.08),(3.1,.1,.05)):M.blob([math.cos(a)*r,.02,math.sin(a)*r],q,GLOW,sub=0,noise=0)
    return M
@styled('brood')
def flood():
    M=Cr(65);nx,nz=20,26
    for i in range(nx):
        for j in range(nz):
            x0,x1,z0,z1=i/nx-.5,(i+1)/nx-.5,j/nz-.5,(j+1)/nz-.5;sh=.7+.1*((i+j)%2)+.04*((i*3+j*5)%3)
            M.tri([x0,0,z0],[x0,0,z1],[x1,0,z1],WIN,sh,ref=[0,-1,0]);M.tri([x0,0,z0],[x1,0,z1],[x1,0,z0],WIN,sh*.96,ref=[0,-1,0])
    return M
@styled('brood')
def stalk():
    M=Cr(66);M.tube([[0,0,t] for t in np.linspace(0,1,6)],[.5,.42,.36,.34,.36,.44],6,lambda i,j,n,p:(ACC if i%2 else MID,.8+.12*(j%2)),cap0=False,cap1=False);return M
@styled('brood')
def tear():
    # the torn bladder wall you came in by: a ragged ring of flesh, flaps hanging in, bone splinters
    M=Cr(67);rng=np.random.default_rng(9);N=14
    P=[A3(math.cos(a)*1.55,1.5+math.sin(a)*1.55,0) for a in np.linspace(0,2*math.pi,N+1)]
    M.tube(P,[.2+.06*math.sin(k*2.1) for k in range(N+1)],5,lambda i,j,n,p:(ACC,.7+.14*((i+j)%2)),cap0=False,cap1=False)
    for k in range(N):
        a=(k+.5)/N*2*math.pi;d=A3(math.cos(a),math.sin(a),0);t=A3(-d[1],d[0],0);b=A3(0,1.5,0)+d*1.5
        M.membrane([b-t*.34,b+t*.34,b-d*(.5+.4*rng.random())+[0,-.25,-.4-.4*rng.random()]],ACC,.6+.2*rng.random())
        if k%3==0:M.spine(b+d*.1,d+[0,0,-.4],d*.3+[0,0,-1],.7,.07,LIGHT,sides=4,segs=3)
    return M
def creature(fn):return lambda:fn()
MODELS=[('qf_mite',F.mite),('qf_spitter',F.spitter),('qf_warrior',F.warrior),('qf_guard',F.royal_guard),('qf_queen',F.queen_heart),
        ('qf_door',lambda:F.door('closed')),('qf_door_cut',lambda:F.door('cut')),('qf_door_blown',lambda:F.door('blown')),
        ('qf_pod',lambda:F.guard_pod(False)),('qf_pod_open',lambda:F.guard_pod(True)),
        *[('qf_room_'+k,(lambda k:lambda:room(k))(k)) for k in ROOMS],
        ('qf_mound',mound),('qf_ridge',ridge),('qf_cyst',cyst),('qf_pool',pool),('qf_flood',flood),('qf_stalk',stalk),('qf_tear',tear)]
r3=lambda v:[round(float(x),3) for x in v]
def part_tree(parts,keep):
    # keep[i]: the new index of triangle i, or -1 if it was dropped. Each part's own triangles (its children's left out).
    cum=np.cumsum(np.concatenate([[0],(np.array(keep)>=0).astype(int)]));rg=lambda a,b:(int(cum[a]),int(cum[b]))
    P=[dict(name=p['name'],a=rg(p['a'],p['b'])[0],b=rg(p['a'],p['b'])[1],pivot=p['pivot']) for p in parts];out={}
    for p in P:
        inside=[q for q in P if q is not p and p['a']<=q['a'] and q['b']<=p['b']]
        par=[q for q in P if q is not p and q['a']<=p['a'] and p['b']<=q['b']];par=min(par,key=lambda q:q['b']-q['a'])['name'] if par else ''
        top=sorted([q for q in inside if not any(o is not q and o is not p and o['a']<=q['a'] and q['b']<=o['b'] for o in inside)],key=lambda q:q['a'])
        r=[];c=p['a']
        for q in top:
            if q['a']>c:r.append([c,q['a']-c])
            c=q['b']
        if p['b']>c:r.append([c,p['b']-c])
        out[p['name']]={'p':r3(p['pivot']),'par':par,'r':r}
    tops=sorted([p for p in P if not any(q is not p and q['a']<=p['a'] and p['b']<=q['b'] for q in P)],key=lambda q:q['a'])
    root=[];c=0;n=int(cum[-1])
    for q in tops:
        if q['a']>c:root.append([c,q['a']-c])
        c=q['b']
    if n>c:root.append([c,n-c])
    return out,root
def pack():
    idx={};blob=bytearray()
    for name,fn in MODELS:
        M=fn();P=np.array(M.T,dtype=float).reshape(-1,3,3);R=list(M.R)
        allp=P.reshape(-1,3);lo,hi=allp.min(0),allp.max(0);c=(lo+hi)/2;half=float(max(hi-lo)/2);Pn=(P-c)/half
        tris=[];roles=[];shades=[];keep=[]
        for k,t in enumerate(Pn):
            n=np.cross(t[1]-t[0],t[2]-t[0])
            if np.linalg.norm(n)<1e-11:keep.append(-1);continue
            keep.append(len(tris));r,sh=R[k];tris.append(t);roles.append(r);shades.append(sh)
        T=np.array(tris);zl=0
        if name.startswith('qf_room_') or name in ('qf_flood',):pass
        else:T,zl=zlift(T,roles,shades)
        q=np.clip(np.round(T*32767),-32767,32767).astype('<i2')
        while len(blob)%4:blob+=b'\0'
        off=len(blob);blob+=q.tobytes();blob+=bytes(roles);blob+=bytes(int(np.clip(s*100,0,255)) for s in shades)
        e={'o':off,'n':len(T),'k':'ship','s':1,'c':[round(float(x),4) for x in c],'h':round(half,4)}
        parts=getattr(M,'parts',None)
        if parts:e['parts'],e['r']=part_tree(parts,keep)
        if getattr(M,'lamps',None):e['lamps']=M.lamps
        idx[name]=e;print(name.ljust(16),len(T),'tris',('%d parts'%len(parts)) if parts else '',('lifted %d'%zl) if zl else '',('dropped %d'%keep.count(-1)) if keep.count(-1) else '')
    return idx,bytes(blob)
LOADER=r'''// The loader: unpack at once into QFM (its own buffer: these models are drawn only by 933_queenart.js, in metres, so nothing
// is joined onto the game's pack). QFM.ready tells the art, and a test, when it is done.
const QFM={ready:false,err:null,i:null,b:null};
(async()=>{try{if(typeof DecompressionStream==='undefined'||typeof atob==='undefined'||typeof document==='undefined')return;
  const idx=JSON.parse(QFM_IDX),bin=atob(QFM_GZ),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  QFM.b=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();QFM.i=idx;QFM.ready=true
  }catch(e){QFM.err=String(e);console.warn('queen on-foot model pack unavailable',e)}})();
'''
if __name__=='__main__':
    if os.environ.get('QPACK_JS'):
        ij=open(R_+'/queen_foot_idx.json').read();b64=open(R_+'/queen_foot_gz.b64').read();gz=base64.b64decode(b64);blob=gzip.decompress(gz)
    else:
        idx,blob=pack();gz=gzip.compress(blob,9,mtime=0);b64=base64.b64encode(gz).decode();ij=json.dumps(idx,separators=(',',':'))
        open(R_+'/queen_foot_idx.json','w').write(ij);open(R_+'/queen_foot_gz.b64','w').write(b64)
    assert "'" not in ij and '\\' not in ij
    js=('//@src 905_broodfootmdl.js\n'
        '// The on-foot Brood models (9 Dec 2026; in the live game since a Brood wreck\'s insides use the flesh dressing and membranes,\n'
        '// 913_broodwreck.js): her defenders, the Queen on foot, the\n'
        '// membrane door, the guard cells and the dressing of her insides, from tools/queen_foot.py (the approved art).\n'
        '// GENERATED by tools/queen_foot_pack.py: do not edit by hand, rerun it. 933_queenart.js draws them; nothing here draws,\n'
        '// spawns or changes anything. QFM_IDX is the index (metres: c, h; parts; lamps), QFM_GZ the triangles (gzip, base64).\n'
        "const QFM_IDX='"+ij+"';\n"
        "const QFM_GZ='"+b64+"';\n"+LOADER)
    open(os.path.join(R_,'..','src','js','905_broodfootmdl.js'),'w',newline='').write(js)
    print('total',len(blob)//1024,'KB raw',len(gz)//1024,'KB gz',len(b64)//1024,'KB b64; wrote tools/queen_foot_idx.json, tools/queen_foot_gz.b64, src/js/905_broodfootmdl.js (%d KB)'%(len(js)//1024))
