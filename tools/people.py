# usage: python3 tools/people.py   (writes src/data/pplbin.html)
# The walk-around people (9 Dec 2026, prototype; 892_walklook.js): Quaternius's Universal Base Characters (two bodies) and the
# Universal Animation Library (clips), both CC0, from tools/kits/quaternius-people. Packed as gzip + base64 in one script tag:
#   a JSON header (bones, bodies, clips, byte offsets) then the binary. Bones: the 65-bone humanoid cut to 23 (fingers go to
#   the hand, leaf bones to their parent). Each vertex keeps 4 bone weights and a region (skin, torso, legs, boots, gloves,
#   belt, collar, eyes, brows, sleeves) that the game colours with a figure's livery. Clips are resampled at 30 frames a
#   second: each kept bone's rotation (int16 x4) and the pelvis's position (float32 x3, in the animation library's units;
#   the game scales it by the body's own hip height).
import os,sys,json,gzip,base64,math
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from gltf_read import load
KIT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'kits','quaternius-people')
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','data','pplbin.html')
KEEP=['root','pelvis','spine_01','spine_02','spine_03','neck_01','Head','clavicle_l','upperarm_l','lowerarm_l','hand_l','clavicle_r','upperarm_r','lowerarm_r','hand_r','thigh_l','calf_l','foot_l','ball_l','thigh_r','calf_r','foot_r','ball_r']
CLIPS=['Idle_Loop','Idle_Talking_Loop','Walk_Loop','Walk_Formal_Loop','Jog_Fwd_Loop','Sprint_Loop','Sitting_Idle_Loop','Sitting_Talking_Loop','Sitting_Enter','Sitting_Exit','Pistol_Idle_Loop','Pistol_Aim_Neutral','Pistol_Aim_Up','Pistol_Aim_Down','Pistol_Shoot','Death01','Hit_Chest','Hit_Head','Interact','Crouch_Idle_Loop','Crouch_Fwd_Loop','PickUp_Table','Fixing_Kneeling','Push_Loop','Spell_Simple_Idle_Loop','Idle_Torch_Loop','Dance_Loop']
FPS=30
# finger curl in degrees at each knuckle (base, middle, tip)
CURL={'index':[30,40,30],'middle':[34,42,30],'ring':[38,44,30],'pinky':[42,46,30],'thumb':[8,16,12]}
def kept(name):
  if name in KEEP:return name
  for s in('_l','_r'):
    if name.endswith(s)and any(name.startswith(f) for f in('index','middle','pinky','ring','thumb')):return 'hand'+s
  if name.startswith('ball_leaf'):return 'ball'+name[-2:]
  raise KeyError(name)
def qmat(q):
  x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def trs(n):
  M=np.eye(4);t=n.get('translation',[0,0,0]);r=n.get('rotation',[0,0,0,1]);s=n.get('scale',[1,1,1]);M[:3,:3]=qmat(r)*np.array(s);M[:3,3]=t;return M
def parents(d):
  p={}
  for i,n in enumerate(d['nodes']):
    for c in n.get('children',[]):p[c]=i
  return p
def world(d,i,par):
  M=trs(d['nodes'][i])
  while i in par:i=par[i];M=trs(d['nodes'][i])@M
  return M
def body(fn):
  d,acc=load(os.path.join(KIT,fn));par=parents(d);nm=[n['name'] for n in d['nodes']];sk=d['skins'][0];J=sk['joints'];IBM=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
  ki={k:i for i,k in enumerate(KEEP)};bones=[]
  for k in KEEP:
    i=nm.index(k);n=d['nodes'][i];p=par.get(i);pk=nm[p] if p is not None else None
    bones.append({'n':k,'p':ki.get(pk,-1),'t':n.get('translation',[0,0,0]),'r':n.get('rotation',[0,0,0,1]),'s':n.get('scale',[1,1,1]),'ibm':IBM[J.index(i)].T.reshape(-1).tolist()})
  base=world(d,par[nm.index('root')],par)
  # the rest pose's joint positions (to place region borders)
  W={k:(world(d,nm.index(k),par)@np.array([0,0,0,1]))[:3] for k in KEEP}
  P=[];N=[];JJ=[];WW=[];R=[];I=[];vb=0
  for ni,n in enumerate(d['nodes']):
    if 'mesh' not in n:continue
    for pr in d['meshes'][n['mesh']]['primitives']:
      A=pr['attributes'];p=acc(A['POSITION']).astype(np.float32);nn=acc(A['NORMAL']).astype(np.float32);j=acc(A['JOINTS_0']).astype(int);w=acc(A['WEIGHTS_0']).astype(np.float32);ix=acc(pr['indices']).astype(int)
      mat=d['materials'][pr['material']]['name'];jm=np.array([ki[kept(nm[J[x]])] for x in range(len(J))])
      kj=jm[j];w=w/np.maximum(w.sum(1,keepdims=True),1e-6)
      # merge duplicate bones after the cut
      for v in range(len(p)):
        acc_={}
        for c in range(4):acc_[kj[v,c]]=acc_.get(kj[v,c],0)+w[v,c]
        it=sorted(acc_.items(),key=lambda x:-x[1])[:4]+[(0,0)]*4;kj[v]=[a for a,b in it[:4]];w[v]=[b for a,b in it[:4]]
      dj=[KEEP[kj[v,0]] for v in range(len(p))];oj=[nm[J[j[v,np.argmax(acc(A['WEIGHTS_0'])[v])]]] for v in range(len(p))]
      # relaxed hands: the fingers (merged into the hand bone) curl toward the palm in the bind pose, so no pose shows them flat
      # and spread (the user, 9 Dec 2026: "robot hands")
      for side in('_l','_r'):
        for f,angs in CURL.items():
          names=[f+'_0%d'%k+side for k in(1,2,3)]
          if not all(n_ in nm for n_ in names):continue
          piv=[world(d,nm.index(n_),par)[:3,3].copy() for n_ in names];tip=world(d,nm.index(f+'_04_leaf'+side),par)[:3,3].copy()
          for k in range(3):
            mask=np.array([o in names[k:] for o in oj])
            dv=(piv[k+1] if k<2 else tip)-piv[k];dv/=max(np.linalg.norm(dv),1e-9);ax=np.cross(dv,np.array([0,-1,0.]));la=np.linalg.norm(ax)
            if la<1e-6:continue
            ax/=la;th=np.radians(angs[k]);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);Rm=np.eye(3)+np.sin(th)*K+(1-np.cos(th))*K@K
            if mask.any():p[mask]=(p[mask]-piv[k])@Rm.T+piv[k];nn[mask]=nn[mask]@Rm.T
            for m in range(k+1,3):piv[m]=(piv[m]-piv[k])@Rm.T+piv[k]
            tip=(tip-piv[k])@Rm.T+piv[k]
      reg=np.zeros(len(p),np.uint8)
      for v in range(len(p)):
        x,y,z=p[v];b=dj[v]
        if mat=='MI_Eyes':r=7
        elif mat.startswith('MI_Hair'):r=8
        elif b=='Head':r=0
        elif b=='neck_01':r=0 if y>W['neck_01'][1]+.05 else 6
        elif b in('spine_01','spine_02','spine_03','clavicle_l','clavicle_r'):r=1
        elif b=='pelvis':r=5 if y>W['pelvis'][1]+.03 else 2
        elif b in('thigh_l','thigh_r'):r=2
        elif b in('calf_l','calf_r'):r=3 if y<W['foot_l'][1]+.2 else 2
        elif b in('foot_l','foot_r','ball_l','ball_r'):r=3
        elif b in('upperarm_l','upperarm_r'):r=9
        elif b in('lowerarm_l','lowerarm_r'):r=5 if abs(x)>abs(W['hand_l'][0])-.06 else 9
        elif b in('hand_l','hand_r'):r=4
        else:r=1
        reg[v]=r
      P.append(p);N.append(nn);JJ.append(kj.astype(np.uint8));WW.append(np.round(w*255).astype(np.uint8));R.append(reg);I.append(ix+vb);vb+=len(p)
  P,N,JJ,WW,R,I=np.concatenate(P),np.concatenate(N),np.concatenate(JJ),np.concatenate(WW),np.concatenate(R),np.concatenate(I)
  P,N=dress_smooth(P,N,R,I)
  P,N,JJ,WW,R,I,parts=shells(P,N,JJ,WW,R,I,W)
  return {'bones':bones,'base':base.T.reshape(-1).tolist(),'W':{k:W[k].tolist() for k in('pelvis','Head','neck_01','hand_r','hand_l','spine_03','calf_l','thigh_l')},'parts':parts},(P,N,JJ,WW,R,I)
# a jumpsuit, not a body: the suit's regions are smoothed (Taubin, welded across seams) and stood off a few millimetres
SUIT={1,2,5,6,9}
def weld(P):
  k=np.round(P*2000).astype(np.int64);_,inv=np.unique(k,axis=0,return_inverse=True);return inv.reshape(-1)
def nbrs(I,nw,wid):
  S=[set() for _ in range(nw)];F=I.reshape(-1,3)
  for a,b,c in wid[F]:S[a].update((b,c));S[b].update((a,c));S[c].update((a,b))
  return [np.array(sorted(x),int) for x in S]
def dress_smooth(P,N,R,I,it=14):
  wid=weld(P);nw=wid.max()+1;Pw=np.zeros((nw,3));np.add.at(Pw,wid,P);cnt=np.bincount(wid,minlength=nw)[:,None];Pw/=cnt
  suit=np.zeros(nw,bool);suit[wid[np.isin(R,list(SUIT))]]=True;nb=nbrs(I,nw,wid)
  for i in range(it):
    for lam in(.5,-.53):
      L=np.array([Pw[n].mean(0)-Pw[v] if len(n) else np.zeros(3) for v,n in enumerate(nb)]);Pw[suit]+=lam*L[suit]
  # normals again from the smoothed faces
  F=I.reshape(-1,3);Nw=np.zeros((nw,3));fn=np.cross(Pw[wid[F[:,1]]]-Pw[wid[F[:,0]]],Pw[wid[F[:,2]]]-Pw[wid[F[:,0]]])
  for k in range(3):np.add.at(Nw,wid[F[:,k]],fn)
  Nw/=np.maximum(np.linalg.norm(Nw,axis=1,keepdims=True),1e-9)
  P2=Pw[wid].astype(np.float32);N2=np.where(np.isin(R,list(SUIT))[:,None],Nw[wid],N).astype(np.float32);P2=P2+np.where(np.isin(R,list(SUIT))[:,None],N2*.006,0)
  return P2.astype(np.float32),N2.astype(np.float32)
# gear: copies of the body's own faces in a band, stood off along their normals, so they fit and bend with it. Each is an index
# range the game draws or not by role: [name, region given, stand-off (m), test on a face's three rest points]
def shells(P,N,J,W,R,I,Wj):
  # the body without what the jacket and trousers replace (their faces are drawn smoothed instead); the waist band and the
  # cuffs (region 5) stay, or the waist and the wrists show gaps (the user, 9 Dec 2026: "missing their midsections", "missing wrists")
  F=I.reshape(-1,3);keep=np.array([not all(R[v] in(1,2,9) for v in f) for f in F]);out=list(F[keep].reshape(-1));parts={'body':[0,len(out)]};P=list(P);N=list(N);J=list(J);W=list(W);R=list(R)
  hy=Wj['Head'][1];ny=Wj['neck_01'][1];py=Wj['pelvis'][1];cy=Wj['spine_03'][1];ky=Wj['calf_l'][1];ty=Wj['thigh_l'][1];fy=Wj['hand_l'][0]
  Pa=np.array(P);Ra=np.array(R)
  Na=np.array(N)
  def band(name,reg,off,test,loose=0,src=None):
    nonlocal Pa,Ra,Na
    if src:Pa=np.array(P);Ra=np.array(R);Na=np.array(N);a,c=parts[src];FF=np.array(out[a:a+c]).reshape(-1,3)
    else:FF=F
    s=len(out);idx={};faces=[]
    for f in FF:
      pts=Pa[f];rs=Ra[f]
      if not test(pts,rs):continue
      faces.append(f)
      for v in f:
        if v not in idx:idx[v]=len(idx)
    src=np.array(sorted(idx,key=idx.get),int);Q=Pa[src].astype(np.float64);Nq=Na[src].astype(np.float64)
    if loose:
      # a loose garment: each point becomes the average of the band round it (a gaussian of about 4 cm, over points that
      # face the same way, so an arm never melts into the torso), which takes out the body's muscles; the shrink this
      # leaves is made good bone by bone (the band is pushed out by how far it sank under the body there), then a little more
      wid=weld(Q.astype(np.float32));nw=wid.max()+1;O=np.zeros((nw,3));np.add.at(O,wid,Q);O/=np.bincount(wid,minlength=nw)[:,None]
      On=np.zeros((nw,3));np.add.at(On,wid,Nq);On/=np.maximum(np.linalg.norm(On,axis=1,keepdims=True),1e-9)
      bj=np.zeros(nw,int);bj[wid]=np.array(J)[src][:,0]
      D2=((O[:,None,:]-O[None,:,:])**2).sum(-1);Wg=np.exp(-D2/(2*loose**2))*np.clip(On@On.T,0,1)**2;Wg[D2>(3*loose)**2]=0
      S=(Wg@O)/Wg.sum(1,keepdims=True)
      Fl=np.array([[idx[v] for v in f] for f in faces]);Nw=np.zeros((nw,3));fn=np.cross(S[wid[Fl[:,1]]]-S[wid[Fl[:,0]]],S[wid[Fl[:,2]]]-S[wid[Fl[:,0]]])
      for k in range(3):np.add.at(Nw,wid[Fl[:,k]],fn)
      Nw/=np.maximum(np.linalg.norm(Nw,axis=1,keepdims=True),1e-9)
      d=np.einsum('ij,ij->i',O-S,Nw);push=np.zeros(nw)
      for b in np.unique(bj):m=bj==b;push[m]=np.percentile(d[m],80)
      Qw=S+Nw*np.maximum(push,0)[:,None]
      Q=Qw[wid]+Nw[wid]*off;Nq=Nw[wid]
    else:Q=Q+Nq*off
    base=len(P)
    for k,v in enumerate(src):P.append(Q[k].astype(np.float32));N.append(Nq[k].astype(np.float32));J.append(J[v]);W.append(W[v]);R.append(reg if reg>=0 else Ra[v])
    for f in faces:
      for v in f:out.append(base+idx[v])
    parts[name]=[s,len(out)-s];print(' ',name,(len(out)-s)//3,'faces')
  H0=lambda pts,rs:all(r==0 for r in rs)
  band('jacket',-1,.012,lambda p,r:all(x in(1,9) for x in r),loose=.04)
  band('pants',-1,.01,lambda p,r:all(x in(2,5) for x in r),loose=.035)
  band('hair',8,.012,lambda p,r:H0(p,r) and p[:,1].min()>hy+.075 and p[:,2].max()<Pa[:,2][Ra==0].max()-.035)
  band('hairlong',8,.016,lambda p,r:H0(p,r) and ((p[:,1].min()>hy+.06 and p[:,2].max()<Pa[:,2][Ra==0].max()-.04) or (p[:,2].max()<-.02 and p[:,1].min()>ny-.02)))
  band('vest',10,.03,src='jacket',test=lambda p,r:all(x==1 for x in r) and p[:,1].min()>py+.12 and p[:,1].max()<cy+.2 and abs(p[:,0]).max()<.21)
  band('pads',11,.035,src='jacket',test=lambda p,r:all(x==9 for x in r) and p[:,1].min()>cy+.08 and abs(p[:,0]).min()<abs(fy)*.42)
  band('belt',5,.02,src='pants',test=lambda p,r:all(x in(1,2,5) for x in r) and p[:,1].min()>py+.005 and p[:,1].max()<py+.07)
  band('boots',3,.016,lambda p,r:all(x==3 for x in r))
  band('knees',11,.02,src='pants',test=lambda p,r:all(x==2 for x in r) and p[:,1].min()>ky-.06 and p[:,1].max()<ky+.07 and p[:,2].min()>0)
  return np.array(P,np.float32),np.array(N,np.float32),np.array(J,np.uint8),np.array(W,np.uint8),np.array(R,np.uint8),np.array(out),parts
def slerp(a,b,t):
  d=np.dot(a,b)
  if d<0:b=-b;d=-d
  if d>.9995:r=a+(b-a)*t;return r/np.linalg.norm(r)
  th=math.acos(d);return (math.sin((1-t)*th)*a+math.sin(t*th)*b)/math.sin(th)
def clips():
  d,acc=load(os.path.join(KIT,'UAL1_Standard.glb'));nm=[n['name'] for n in d['nodes']];out=[];par=parents(d)
  hip=float(d['nodes'][nm.index('pelvis')]['translation'][2]) if 'translation' in d['nodes'][nm.index('pelvis')] else None
  for cn in CLIPS:
    a=[x for x in d['animations'] if x['name']==cn][0];ch={}
    for c in a['channels']:
      t=c['target'];s=a['samplers'][c['sampler']];ch[(nm[t['node']],t['path'])]=(acc(s['input']),acc(s['output']))
    dur=max(float(v[0].max()) for v in ch.values());nf=max(2,int(round(dur*FPS))+1)
    Q=np.zeros((nf,len(KEEP),4),np.float32);T=np.zeros((nf,3),np.float32)
    for f in range(nf):
      tt=min(dur,f/FPS)
      for bi,b in enumerate(KEEP):
        k=(b,'rotation')
        if k in ch:
          tm,v=ch[k];i=int(np.searchsorted(tm,tt,side='right'))-1;i=max(0,min(i,len(tm)-1))
          if i>=len(tm)-1:q=v[-1]
          else:u=(tt-tm[i])/max(1e-6,tm[i+1]-tm[i]);q=slerp(v[i].astype(np.float64),v[i+1].astype(np.float64),u)
        else:q=np.array(d['nodes'][nm.index(b)].get('rotation',[0,0,0,1]))
        Q[f,bi]=q
      k=('pelvis','translation')
      if k in ch:
        tm,v=ch[k];i=int(np.searchsorted(tm,tt,side='right'))-1;i=max(0,min(i,len(tm)-1));T[f]=v[i] if i>=len(tm)-1 else v[i]+(v[i+1]-v[i])*((tt-tm[i])/max(1e-6,tm[i+1]-tm[i]))
      else:T[f]=d['nodes'][nm.index('pelvis')].get('translation',[0,0,0])
    out.append((cn,dur,nf,Q,T))
  rest=d['nodes'][nm.index('pelvis')].get('translation',[0,0,0])
  return out,rest
def main():
  hdr={'fps':FPS,'bones':KEEP,'bodies':[],'clips':[]};blob=bytearray()
  def put(a):
    while len(blob)%4:blob.append(0)
    o=len(blob);blob.extend(np.ascontiguousarray(a).tobytes());return o
  for fn in('Superhero_Male_FullBody.gltf','Superhero_Female_FullBody.gltf'):
    B,(P,N,J,W,R,I)=body(fn);nv=len(P);B.update({'file':fn,'nv':nv,'ni':len(I),'parts':B['parts'],'P':put(P),'N':put(N),'J':put(J),'Wt':put(W),'R':put(R),'I':put(I.astype(np.uint16))});hdr['bodies'].append(B)
    print(fn,nv,'verts',len(I)//3,'tris',np.bincount(R,minlength=12));assert nv<65536
  C,rest=clips();hdr['ualPelvis']=list(map(float,rest))
  for cn,dur,nf,Q,T in C:
    hdr['clips'].append({'n':cn,'dur':dur,'nf':nf,'Q':put(np.round(Q*32767).astype(np.int16)),'T':put(T)})
  js=json.dumps(hdr,separators=(',',':')).encode();pay=len(js).to_bytes(4,'little')+js
  while len(pay)%4:pay+=b' '
  raw=bytes(pay)+bytes(blob);gz=gzip.compress(raw,9);b64=base64.b64encode(gz).decode()
  open(OUT,'w').write('<script type="text/plain" id="pplbin">'+b64+'</script>\n');print('raw',len(raw),'gz',len(gz),'html',len(b64))
main()
