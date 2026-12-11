# usage: python3 tools/people.py   (writes src/data/pplbin.html)
# The walk-around people (9 Dec 2026, prototype; 892_walklook.js): Quaternius's Universal Base Characters (two bodies) and the
# Universal Animation Library (clips), both CC0, from tools/kits/quaternius-people. Packed as gzip + base64 in one script tag:
#   a JSON header (bones, bodies, clips, byte offsets) then the binary. Bones: the 65-bone humanoid cut to 23 for the clips, plus 20 finger
#   bones the game poses itself (leaf bones go to their parent). Each vertex keeps 4 bone weights and a region (skin, torso, legs, boots, gloves,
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
# finger bones (11 Dec 2026, Matt: "I think you need to add finger bones"): two to a finger and to the thumb (the tip joint rides
# on the middle one, with its curl baked into the mesh). No clip moves them: the game curls them itself (relaxed, or closed
# round a grip), so the clips stay as they were. 23 + 20 = 43 bones.
FING=[f+k+sd for sd in('_l','_r') for f in('index','middle','ring','pinky','thumb') for k in('_01','_02')]
ALL=KEEP+FING
TIP={'index':35,'middle':35,'ring':35,'pinky':35,'thumb':20}
FPS=30
# finger curl in degrees at each knuckle (base, middle, tip)
CURL={'index':[30,40,30],'middle':[34,42,30],'ring':[38,44,30],'pinky':[42,46,30],'thumb':[8,16,12]}
def kept(name):
  if name in ALL:return name
  for s in('_l','_r'):
    if name.endswith(s)and any(name.startswith(f) for f in('index','middle','pinky','ring','thumb')):return name.split('_')[0]+('_01' if '_01_' in name else '_02')+s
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
  ki={k:i for i,k in enumerate(ALL)};bones=[]
  for k in ALL:
    i=nm.index(k);n=d['nodes'][i];p=par.get(i);pk=nm[p] if p is not None else None
    bones.append({'n':k,'p':ki.get(pk,-1),'t':n.get('translation',[0,0,0]),'r':n.get('rotation',[0,0,0,1]),'s':n.get('scale',[1,1,1]),'ibm':IBM[J.index(i)].T.reshape(-1).tolist()})
    # a hand's bind frame (the game builds the fingers on the hand as posed: skin matrix x this)
    if k.startswith('hand_'):bones[-1]['bw']=np.linalg.inv(IBM[J.index(i)]).T.reshape(-1).tolist()
    if k in FING:
      # the axis a knuckle curls about (toward the palm), in the bone's own frame
      nx=nm.index(k.replace('_01_','_02_') if '_01_' in k else k.replace('_02_','_03_'));Wb=world(d,i,par);dv=world(d,nx,par)[:3,3]-Wb[:3,3];dv/=max(np.linalg.norm(dv),1e-9)
      ax=np.cross(dv,np.array([0,-1,0.]));ax/=max(np.linalg.norm(ax),1e-9);Rw=Wb[:3,:3]/np.linalg.norm(Wb[:3,:3],axis=0);cx=Rw.T@ax;bones[-1]['cx']=(cx/np.linalg.norm(cx)).tolist()
  base=world(d,par[nm.index('root')],par)
  # the rest pose's joint positions (to place region borders)
  W={k:(world(d,nm.index(k),par)@np.array([0,0,0,1]))[:3] for k in KEEP}
  P=[];N=[];JJ=[];WW=[];R=[];I=[];vb=0;DJ=[];MC=[]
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
      dj=[ALL[kj[v,0]] for v in range(len(p))];oj=[nm[J[j[v,np.argmax(acc(A['WEIGHTS_0'])[v])]]] for v in range(len(p))]
      # the fingertips: the tip joint has no bone of its own (it rides on the middle one), so its curl is set in the bind pose
      # (was: the whole relaxed curl, when the fingers were part of the hand bone; the user, 9 Dec 2026: "robot hands")
      # Each knuckle's turn is a matrix in the rest frame (a child's turn first, then its parent's), and every vertex moves by the
      # blend of its own joints' matrices by its original skin weights, as skinning does: moved by its strongest joint alone,
      # a vertex on a knuckle tore away from its neighbours and the fingers hung off the palm in pieces (the user, 9 Dec 2026:
      # "Fingers need to be fixed")
      ow=acc(A['WEIGHTS_0']).astype(np.float64);ow/=np.maximum(ow.sum(1,keepdims=True),1e-9);MJ={}
      for side in('_l','_r'):
        for f,angs in CURL.items():
          names=[f+'_0%d'%k+side for k in(1,2,3)]
          if not all(n_ in nm for n_ in names):continue
          piv=[world(d,nm.index(n_),par)[:3,3].copy() for n_ in names];tip=world(d,nm.index(f+'_04_leaf'+side),par)[:3,3].copy();M=np.eye(4)
          for k in range(3):
            if k<2:MJ[names[k]]=M.copy();continue
            angs=[0,0,TIP[f]]
            dv=(piv[k+1] if k<2 else tip)-piv[k];dv/=max(np.linalg.norm(dv),1e-9);ax=np.cross(dv,np.array([0,-1,0.]));la=np.linalg.norm(ax)
            if la>1e-6:
              ax/=la;th=np.radians(angs[k]);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);Rm=np.eye(3)+np.sin(th)*K+(1-np.cos(th))*K@K
              T=np.eye(4);T[:3,:3]=Rm;T[:3,3]=piv[k]-Rm@piv[k];M=M@T
            MJ[names[k]]=M.copy()
          MJ[f+'_04_leaf'+side]=M.copy()
      if MJ:
        jn=[nm[J[x]] for x in range(len(J))];I4=np.eye(4)
        for v in range(len(p)):
          ms=[(ow[v,c],MJ.get(jn[j[v,c]],I4)) for c in range(4) if ow[v,c]>0]
          if all(m is I4 for _,m in ms):continue
          B=sum(wt*m for wt,m in ms);q=B@np.array([p[v][0],p[v][1],p[v][2],1.]);p[v]=q[:3];n_=B[:3,:3]@nn[v];nn[v]=n_/max(np.linalg.norm(n_),1e-9)
      mc=1 if mat=='MI_Eyes' else 2 if mat.startswith('MI_Hair') else 0
      reg=np.array([prule(W,p[v][0],p[v][1],dj[v],mc) for v in range(len(p))],np.uint8)
      P.append(p);N.append(nn);JJ.append(kj);WW.append(w);R.append(reg);I.append(ix+vb);vb+=len(p);DJ+=list(dj);MC+=[mc]*len(p)
  P,N,JJ,WW,R,I=np.concatenate(P),np.concatenate(N),np.concatenate(JJ),np.concatenate(WW),np.concatenate(R),np.concatenate(I)
  P,N=dress_smooth(P,N,R,I)
  # cut the faces that cross a border, so every border is a straight line (the shoulder pads' borders too, 11 Dec 2026) (new points blend their two ends' position, normal
  # and bone weights); done after the suit is smoothed, which would bend a cut line back into teeth
  hx=abs(W['hand_l'][0]);py=W['pelvis'][1];fy=W['foot_l'][1];ny=W['neck_01'][1];cy=W['spine_03'][1];ky=W['calf_l'][1]
  P,N,JJ,WW,I,DJ,MC=pcut(P,N,JJ,WW,I,DJ,[(0,v,1,1.15) for v in(.235,hx-.065,hx-.012)]+[(1,v,0,None) for v in(ny+.05,ny+.01,ny-.035,py+.075,py+.02,fy+.2,py+.12,cy+.2,cy+.08,py+.005,py+.07,ky-.06,ky+.07)]+[(0,.21,1,py+.1),(0,hx*.42,1,1.15),(0,.1,1,ny-.08)]+[(0,abs(W['upperarm_l'][0])*.7,1,W['upperarm_l'][1]-.1),(1,W['upperarm_l'][1]-.025,0,None),(0,abs(W['upperarm_l'][0])+.02,1,W['upperarm_l'][1]-.1)],MC)
  # one region per face, from its centre (and the bone that holds most of its corners, for the head); a corner shared by faces
  # of two regions is split
  F=I.reshape(-1,3);P2=list(P);N2=list(N);K2=list(JJ);W2=list(WW);vr={};F2=F.copy()
  for fi,f in enumerate(F):
    c=P[f].mean(0);bs=[DJ[v] for v in f];bh=max(set(bs),key=bs.count);r=prule(W,c[0],c[1],bh,max(MC[v] for v in f))
    for k,v in enumerate(f):
      if v not in vr:vr[v]=r;continue
      if vr[v]==r:continue
      key=(v,r)
      if key not in vr:vr[key]=len(P2);P2.append(P[v]);N2.append(N[v]);K2.append(JJ[v]);W2.append(WW[v])
      F2[fi,k]=vr[key]
  R=np.zeros(len(P2),np.uint8)
  for k_,r in vr.items():
    if isinstance(k_,tuple):R[r]=k_[1]
    else:R[k_]=r
  P=np.array(P2,np.float32);N=np.array(N2,np.float32);JJ=np.array(K2).astype(np.uint8);WW=np.round(np.array(W2,np.float32)*255).astype(np.uint8);I=F2.reshape(-1)
  P,N,JJ,WW,R,I,parts=shells(P,N,JJ,WW,R,I,W)
  return {'bones':bones,'base':base.T.reshape(-1).tolist(),'W':{k:W[k].tolist() for k in('pelvis','Head','neck_01','hand_r','hand_l','spine_03','calf_l','thigh_l')},'parts':parts},(P,N,JJ,WW,R,I)
# the regions by straight cuts on the rest pose (a T-pose: the arms out along x), not by which bone moves a vertex most: that
# border wanders vertex by vertex, and the hems, cuffs and sleeve seams came out as saw teeth (the user, 9 Dec 2026: "missing
# their midsections", "missing wrists"). Sleeves outside a seam over the shoulder, a cuff before the glove, a collar round the
# neck, the belt between the torso and the trousers, the boots below a line over the ankle. mc: 1 eyes, 2 hair.
def prule(W,x,y,bh,mc):
  ax=abs(x);hx=abs(W['hand_l'][0]);py=W['pelvis'][1];fy=W['foot_l'][1];ny=W['neck_01'][1]
  if mc==1:return 7
  if mc==2:return 8
  # the skin above the collar by a straight line, not by which bone holds a face: by bone, the collar's top edge ran in saw
  # teeth up the neck (Matt, 11 Dec 2026: "texture tearing"); the head's own faces (the jaw, the chin) stay skin a little lower
  if y>ny+.05 and ax<.235:return 0
  if bh=='Head' and y>ny+.01:return 0
  if ax>.235 and y>1.15:return 4 if ax>=hx-.012 else 5 if ax>=hx-.065 else 9
  if y>ny-.035 and ax<.1:return 6
  if y>py+.075:return 1
  if y>py+.02:return 5
  if y<fy+.2:return 3
  return 2
# split the faces a plane crosses: axis 0 (|x|, above y0 only) or 1 (y); the new points blend their two ends
def pcut(p,nn,kj,w,ix,dj,cuts,mc=None):
  MCv=list(mc) if mc is not None else [0]*len(p);P=list(p);N=list(nn);K=[dict(zip(kj[v],w[v])) for v in range(len(p))];D=list(dj);F=[list(f) for f in ix.reshape(-1,3)]
  for axis,val,ab,y0 in cuts:
    memo={};G=[]
    def side(v):
      q=P[v];t=abs(q[0]) if ab else q[axis]
      if y0 is not None and q[1]<=y0:return 0
      return 1 if t>val+1e-6 else -1 if t<val-1e-6 else 0
    def mid(a,b):
      k=(min(a,b),max(a,b))
      if k in memo:return memo[k]
      qa,qb=P[a],P[b];ta=abs(qa[0]) if ab else qa[axis];tb=abs(qb[0]) if ab else qb[axis];u=(val-ta)/(tb-ta)
      P.append(qa+(qb-qa)*u);n_=N[a]+(N[b]-N[a])*u;N.append(n_/max(np.linalg.norm(n_),1e-9))
      d={};[d.__setitem__(j,d.get(j,0)+x*(1-u)) for j,x in K[a].items()];[d.__setitem__(j,d.get(j,0)+x*u) for j,x in K[b].items()]
      K.append(d);D.append(D[a] if u<.5 else D[b]);MCv.append(0);memo[k]=len(P)-1;return memo[k]
    for f in F:
      if any(MCv[v] for v in f):G.append(f);continue
      s_=[side(v) for v in f]
      if not(1 in s_ and -1 in s_):G.append(f);continue
      # walk the polygon, cutting each edge whose ends lie on opposite sides
      pos=[];neg=[]
      for i in range(3):
        a,b=f[i],f[(i+1)%3];sa,sb=s_[i],s_[(i+1)%3]
        if sa>=0:pos.append(a)
        if sa<=0:neg.append(a)
        if sa*sb<0:m=mid(a,b);pos.append(m);neg.append(m)
      for poly in(pos,neg):
        for i in range(1,len(poly)-1):G.append([poly[0],poly[i],poly[i+1]])
    F=G
  kj2=np.zeros((len(P),4),int);w2=np.zeros((len(P),4),np.float32)
  for v,d in enumerate(K):
    it=sorted(d.items(),key=lambda x:-x[1])[:4];t=sum(x for _,x in it) or 1
    for c,(j,x) in enumerate(it):kj2[v,c]=j;w2[v,c]=x/t
  return np.array(P,np.float32),np.array(N,np.float32),kj2,w2,np.array(F,int).reshape(-1),D,MCv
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
  # one region per face (the most of its three corners; a tie goes to the clothing): a vertex shared by faces of two regions is
  # split, so every edge between regions runs along the mesh's own edges. Before this the colours blended across such faces
  # and the hems, cuffs and collar showed saw teeth.
  F=I.reshape(-1,3).copy();P=list(P);N=list(N);J=list(J);W=list(W);R=list(R);dup={}
  for fi,f in enumerate(F):
    rs=[R[v] for v in f];cnt={r:rs.count(r) for r in rs};m=max(cnt.values());fr=sorted([r for r in cnt if cnt[r]==m],key=lambda r:(r==0,r))[0]
    for k,v in enumerate(f):
      if R[v]==fr:continue
      key=(v,fr)
      if key not in dup:dup[key]=len(P);P.append(P[v]);N.append(N[v]);J.append(J[v]);W.append(W[v]);R.append(fr)
      F[fi,k]=dup[key]
  P=np.array(P,np.float32);N=np.array(N,np.float32);J=np.array(J,np.uint8);W=np.array(W,np.uint8);R=np.array(R,np.uint8);I=F.reshape(-1)
  # the whole body stays under the clothes: the jacket and trousers are shells stood off it, so where a shell's edge lifts (a
  # hem, a cuff) the body shows beneath in the same colour, never a hole (the user, 9 Dec 2026: "still missing wrists and waists")
  cl=np.isin(R,[1,2,5,9]);P=P-N*np.where(cl,.008,0)[:,None].astype(np.float32)
  keep=np.ones(len(F),bool);out=list(F[keep].reshape(-1));parts={'body':[0,len(out)]};P=list(P);N=list(N);J=list(J);W=list(W);R=list(R);P0=list(P)
  hy=Wj['Head'][1];ny=Wj['neck_01'][1];py=Wj['pelvis'][1];cy=Wj['spine_03'][1];ky=Wj['calf_l'][1];ty=Wj['thigh_l'][1];fy=Wj['hand_l'][0]
  Pa=np.array(P);Ra=np.array(R)
  Na=np.array(N)
  CUR=[None]
  def band(name,reg,off,test,loose=0,src=None,shape=None):
    nonlocal Pa,Ra,Na
    if src:Pa=np.array(P);Ra=np.array(R);Na=np.array(N);a,c=parts[src];FF=np.array(out[a:a+c]).reshape(-1,3)
    else:FF=F
    s=len(out);idx={};faces=[]
    for f in FF:
      pts=np.array([P0[v] for v in f]);rs=Ra[f];CUR[0]=f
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
      Fl=np.array([[idx[v] for v in f] for f in faces])
      # the garment's edge (a hem, a cuff, a collar) keeps to the body and the smoothing comes in over three rings of points;
      # smoothed right to the edge, the edge pulled in and frayed into saw teeth (the user, 9 Dec 2026)
      ec={}
      for f in wid[Fl]:
        for i in range(3):
          e=(min(f[i],f[(i+1)%3]),max(f[i],f[(i+1)%3]))
          if e[0]!=e[1]:ec[e]=ec.get(e,0)+1
      hop=np.full(nw,9);nb_=[set() for _ in range(nw)]
      for (a,b) in ec:nb_[a].add(b);nb_[b].add(a)
      fr=[v for e,c in ec.items() if c==1 for v in e];
      for v in fr:hop[v]=0
      q=list(set(fr))
      for h in range(1,4):
        nq=[]
        for v in q:
          for u in nb_[v]:
            if hop[u]>h:hop[u]=h;nq.append(u)
        q=nq
      al=np.clip(hop/3.,0,1)[:,None];S=O*(1-al)+S*al
      Nw=np.zeros((nw,3));fn=np.cross(S[wid[Fl[:,1]]]-S[wid[Fl[:,0]]],S[wid[Fl[:,2]]]-S[wid[Fl[:,0]]])
      for k in range(3):np.add.at(Nw,wid[Fl[:,k]],fn)
      Nw/=np.maximum(np.linalg.norm(Nw,axis=1,keepdims=True),1e-9)
      d=np.einsum('ij,ij->i',O-S,Nw);push=np.zeros(nw)
      for b in np.unique(bj):m=bj==b;push[m]=np.percentile(d[m],97)
      # the push blended over the same kernel: bone by bone it stepped along the border between two bones' points, a ragged
      # ledge across the shoulders and the hips that every shell laid over the jacket copied
      push=(Wg@push)/Wg.sum(1)
      Qw=S+Nw*np.maximum(push,0)[:,None]
      Q=Qw[wid]+Nw[wid]*off;Nq=Nw[wid]
    elif shape:Q,Nq=shape(Q,Nq)
    else:Q=Q+Nq*off
    base=len(P)
    for k,v in enumerate(src):P0.append(P0[v]);P.append(Q[k].astype(np.float32));N.append(Nq[k].astype(np.float32));J.append(J[v]);W.append(W[v]);R.append(reg if reg>=0 else Ra[v])
    for f in faces:
      for v in f:out.append(base+idx[v])
    parts[name]=[s,len(out)-s];print(' ',name,(len(out)-s)//3,'faces')
  H0=lambda pts,rs:all(r==0 for r in rs)
  # how much of a face's skin weight is on the upper arms (the face being tested: CUR[0])
  UA=[ALL.index('upperarm_l'),ALL.index('upperarm_r')]
  def arm(f=None):
    f=CUR[0] if f is None else f;return max(sum(int(W[v][c]) for c in range(4) if int(J[v][c]) in UA) for v in f)/255.
  band('jacket',-1,.012,lambda p,r:all(x in(1,9) for x in r),loose=.04)
  band('pants',-1,.01,lambda p,r:all(x in(2,5) for x in r),loose=.035)
  # hair (the user, 9 Dec 2026: "this hairstyle blocks the eyes", "looks like a helmet"): the hairline sits 5.5 cm over the
  # eyes at the brow and falls toward the nape, clears the ears, and the hair has volume (thicker toward the crown, in soft
  # lumps) and strands (the normals combed in streaks from the crown, so the light catches it in lines)
  et=Pa[Ra==7][:,1].max();zf=Pa[:,2][Ra==0].max();hc=Pa[Ra==0].mean(0)
  def hairline(c,low):
    fr=zf-c[2];t=et+.055-.5*max(0,fr-.05)
    if abs(c[0])>.05 and c[1]<et+.04 and .05<fr<.17:return False
    return c[1]>max(t,low)
  def hairfx(Q,Nq):
    Q=Q.copy();Nq=Nq.copy()
    for k in range(len(Q)):
      x,y,z=Q[k];h=np.clip((y-et)/.13,0,1);a=math.atan2(x-hc[0],z-hc[2]);lump=.006*math.sin(a*5+y*31)*math.sin(y*23+x*17)
      Q[k]=Q[k]+Nq[k]*(.009+.02*h+lump)
      t=np.array([math.cos(a),0,-math.sin(a)]);n=Nq[k]+.38*math.sin(a*26+y*9)*t;Nq[k]=n/max(np.linalg.norm(n),1e-9)
    return Q,Nq
  band('hair',8,.012,lambda p,r:H0(p,r) and hairline(p.mean(0),ny+.04),shape=hairfx)
  band('hairlong',8,.016,lambda p,r:H0(p,r) and (hairline(p.mean(0),ny-.02) or (p[:,2].max()<hc[2]-.02 and p[:,1].min()>ny-.02)),shape=hairfx)
  # (no faces the upper arm moves: on a broad back they swung out as a wing behind the shoulder when the arm came down;
  # Matt, 11 Dec 2026: "texture tearing")
  band('vest',10,.03,src='jacket',test=lambda p,r:all(x==1 for x in r) and py+.12<p[:,1].mean()<cy+.2 and abs(p[:,0].mean())<.21 and arm()<.12)
  # shoulder pads: a cap over the top of the shoulder, from the vest's edge over the joint to a third of the upper arm (Matt,
  # 11 Dec 2026: "Spaces between back and shoulder plates"). They used to be a ring round the top of the upper arm only, which
  # began 2 cm out from the vest's edge, so the bare shoulder showed between the back plate and the pad
  ux,uy,uz=Wj['upperarm_l']
  def cap(p,r):
    c=p.mean(0);ax=abs(c[0])
    if not all(x in(1,9) for x in r) or ax<ux*.7 or ax>abs(fy)*.42:return False
    if ax<ux+.02:return c[1]>uy-.025
    return c[1]-uy>-.025 and c[1]>cy+.08
  band('pads',11,.035,src='jacket',test=lambda p,r:cap(p,r))
  band('belt',5,.02,src='pants',test=lambda p,r:all(x in(1,2,5) for x in r) and py+.005<p[:,1].mean()<py+.07)
  band('boots',3,.016,lambda p,r:all(x==3 for x in r))
  band('knees',11,.02,src='pants',test=lambda p,r:all(x==2 for x in r) and ky-.06<p[:,1].mean()<ky+.07 and p[:,2].mean()>0)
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
  hdr={'fps':FPS,'bones':KEEP,'fing':FING,'bodies':[],'clips':[]};blob=bytearray()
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
