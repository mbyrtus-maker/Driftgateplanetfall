# Driftgate Planetfall: packs the twelve economy ships (tools/previews/econships.py) into src/persist/1994_ecmodels.js, for the
# persistent galaxy only (23 Dec 2026). Rerun after changing one of the models:
#   python3 tools/econ_pack.py && python3 tools/build.py --persist
# Each ship is scaled so its longest side is 2 and centred along its length (the game's own model packs' unit), and is stored as
#   b: the hull without its moving parts; w: nothing (the whole ship at rest is put together at run time);
#   p: parts {n name, p parent, v pivot, m moves [r: axis, from, to degrees, start, end], o, k, d: the drone model it uses, s: its scale}
#   r: the drones' own models, each filling -1..1, nose +z.  Parts' triangles are kept about their own pivot, so nothing passes 1.
# A block of k triangles is k*9 Int16 (little endian, x32767), k role bytes, k shade bytes (x100): the model pack's layout.
# e engines [x,y,z,r]; g gun muzzles; pd point-defence heads [x,y,z,up]; lz the salvage laser's lens; tb tractor dishes; pa landing pads.
import base64,gzip,json,os,sys
import numpy as np
R=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(R,'previews'));os.chdir(os.path.join(R,'previews'))
import econships as E
REC=[]
def wrap(nm,f):
    o=getattr(E,nm)
    def g(*a,**k):REC.append(f(*a,**k));return o(*a,**k)
    setattr(E,nm,g)
wrap('pd',lambda M,p,s,k=1.0,z=1:('pd',[p[0],p[1]+s*.06*k,p[2],s]));wrap('salv_laser',lambda M,b,L,r:('lz',[b[0],b[1],b[2]+L]))
wrap('tractor',lambda M,p,d,r:('tb',list(p)));wrap('pads',lambda S,cx,y,cz,belt:('pa',[[s*cx,y+.022,cz] for s in (1,-1)]))
CLS={'bulk':'bulkfr','salvage':'salvor','barge':'mbarge'}
blob=bytearray();idx={};DR={}
def put(T,ro,sh):
    if len(blob)%2:blob.extend(b'\0')
    o=len(blob);assert np.abs(T).max()<=1.0001,np.abs(T).max()
    blob.extend(np.clip(np.round(T*32767),-32767,32767).astype('<i2').tobytes()+np.asarray(ro,np.uint8).tobytes()+np.clip(np.round(np.asarray(sh)*100),0,255).astype(np.uint8).tobytes());return o
rd=lambda v,n=5:[round(float(x),n) for x in v]
class I:
    def __init__(s,**k):s.__dict__.update(k)
def one(i):
    REC.clear();S=E.SHIPS[i]();return dict(name=S.name,fac=S.fac,cls=S.cls,key=S.key),E.data(S),list(REC)
from multiprocessing import Pool
for S,d,REC in Pool().map(one,range(len(E.SHIPS))):
    S=I(**S);P={}
    for p in d['parts']:
        if p['n']=='miner':continue
        T=np.frombuffer(base64.b64decode(p['pos']),'<i2').reshape(-1,3,3)/1e4;rs=np.frombuffer(base64.b64decode(p['rs']),np.uint8).reshape(-1,2);P[p['n']]=(p,T,rs[:,0],rs[:,1]/150)
    b=np.array(d['box']['cruise']);u=1.998/(b[1]-b[0]).max();cz=np.array([0,0,(b[0][2]+b[1][2])/2]);N=lambda T:(np.asarray(T,float)-cz)*u
    X=dict(name=S.name,fac=S.fac,cls=CLS[{'Bulk Freighter':'bulk','Salvage ship':'salvage','Mining barge':'barge'}[S.cls]],u=round(u,5),e=[],p=[])
    hp,T,ro,sh=P['hull'];X['o']=put(N(T),ro,sh);X['k']=len(T);X['e']=[rd([*N(e[:3]),e[3]*u],4) for e in hp['eng']]
    for n,(p,T,ro,sh) in P.items():
        if n=='hull':continue
        q=dict(n=n,v=rd(N(p['v'])))
        if n[0] in 'cmg' and n[1:].isdigit():
            c=(T.reshape(-1,3).min(0)+T.reshape(-1,3).max(0))/2;r=np.abs(T-c).max();t=(T-c)/r;key=None
            for k,(t0,_) in DR.items():
                if k.startswith(S.key+'_'+n[0]) and len(t0)==len(t) and np.abs(np.sort(t0.reshape(-1,3),0)-np.sort(t.reshape(-1,3),0)).max()<.02:key=k
            if not key:key=f"{S.key}_{n[0]}{sum(k.startswith(S.key+'_'+n[0]) for k in DR)}";DR[key]=(t,dict(o=put(t,ro,sh),k=len(t)))
            q.update(v=rd(N(c)),d=key,s=round(float(r*u),5))
            mv=[m for m in p['m'] if m[0]=='s']
            if mv:q['to']=rd(np.array(mv[0][1])*u,4)
        else:
            q['p']=p['p'];q['m']=[[m[0],rd(m[1]),*m[2:]] for m in p['m']];q['o']=put((T-np.array(p['v']))*u,ro,sh);q['k']=len(T)
        X['p'].append(q)
    for k,v in REC:
        if k=='pd':X.setdefault('pd',[]).append(rd([*N(v[:3]),v[3]],4))
        elif k=='lz':X['lz']=rd(N(v),4)
        elif k=='tb':X.setdefault('tb',[]).append(rd(N(v),4))
        elif k=='pa':X['pa']=[rd(N(q),4) for q in v]
    X['top']=round(float(N(P['hull'][1])[:,:,1].max()),3);idx[S.key]=X;print(S.key,X['cls'],X['k'],'+',[(q['n'],q.get('d')) for q in X['p']][:12],'u',X['u'],'eng',len(X['e']),{k:X.get(k) for k in ('pd','lz','tb','pa')})
# the corvette's Salvage Bay pod (tools/previews/salvage_pod.py), kept in its own frame as the other pods are (c its centre, h its half-extent)
import salvage_pod as SPOD
PP,_,PR=SPOD.mesh().out();T=np.array(PP,float).reshape(-1,3,3);lo,hi=T.reshape(-1,3).min(0),T.reshape(-1,3).max(0);pc=(lo+hi)/2;ph=max(hi-lo)/2;T=(T-pc)/ph;ts=[];ro=[];sh=[]
for t,(r,s) in zip(T,PR):
    if np.linalg.norm(np.cross(t[1]-t[0],t[2]-t[0]))<1e-9:continue
    ts.append(t);ro.append(r);sh.append(s)
POD=dict(c=rd(pc,4),h=round(float(ph),4),n=len(ts),top=round(float(np.array(ts)[:,:,1].max()),3),o=put(np.array(ts),ro,sh))
gz=base64.b64encode(gzip.compress(bytes(blob),9,mtime=0)).decode()
out='''//@src persist/1994_ecmodels.js
// The twelve economy ships' models (23 Dec 2026), from tools/previews/econships.py. GENERATED by tools/econ_pack.py: do not edit by hand,
// rerun it. ECM_IDX is the index (see the packer for the layout), ECM_GZ the triangles (gzip, base64). 1997_ecships.js puts them in the game's model pack.
const ECM_IDX=%s;
const ECM_DR=%s;
const ECM_POD=%s;
const ECM_GZ='%s';
'''%(json.dumps(idx,separators=(',',':')),json.dumps({k:v[1] for k,v in DR.items()},separators=(',',':')),json.dumps(POD,separators=(',',':')),gz)
open(os.path.join(R,'..','src','persist','1994_ecmodels.js'),'w').write(out);print(len(out),'bytes',list(DR))
