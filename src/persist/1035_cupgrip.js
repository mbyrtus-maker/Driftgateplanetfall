// ==== A drinker's cup held in the fist (Matt, 11 Dec 2026; the persistent test copy only)
// Matt, after the first fix (wpCupAt, 895_walkpeople.js): "Still not holding the cup correctly". Since the bar chat (984_barchat.js)
// the cup hand rests in front of the belly and rises to the mouth by the arm's reach, so the hand is turned every way, but the
// cup was still an upright box in the body's frame: it sat flat against the fingers and cut through the hand.
// Now the cup turns with the hand: a round cup (PCUP.r across, PCUP.h tall, a darker drink inside) whose axis runs along the
// fist, from the little finger's knuckle to the index finger's (so it stands up when the hand is upright and tips to the mouth
// in a sip), its centre inside the curled fingers: back from the knuckles toward the wrist (PCUP.back), out on the palm's side
// (PCUP.palm) and a little up through the fist (PCUP.up), so its rim shows above the index finger. PCUP.on=false puts back the
// live game's box.
// The hand turns too: the arm's reach leaves the fist palm down, which laid the cup on its side, so a drinker's right hand is
// rolled about its own line (wrist to knuckles) until the index knuckle is above the little finger's, thumb up, as a mug is
// held (PCUP.roll: how much of that turn, 0 to 1).
const PCUP={on:true,r:.032,h:.1,back:.034,palm:.034,up:.012,roll:1};
// In a sip (984_barchat.js's bxSipK, 0 to 1) the hand is turned further, as a person drinks from a mug (Matt's references,
// 11 Dec 2026: "Sip is wrong, your hold is close"): the knuckles face forward with the fingers curled in toward the face, the
// thumb on top, and the cup in front of the mouth, its top tipped back to the lips (PCUP.sip: d the hand's line, u the line up
// the fist, little finger to index, both in the body's frame: +x the person's left, +z ahead). The arm's reach then takes the
// wrist to PCUP.sip.wrist (from the chest), which puts the cup's rim at the lips.
PCUP.sip={d:[.3,.5,.87],u:[-.25,.87,-.5],wrist:[-.06,.25,.19]};
// The lips are found on the face itself (Matt: "still hitting your eyes with the cup and not your lips"): PCUP.lips, a point on
// the bind-pose body (the head bone sits at mouth height, the nose tip 6 cm above), carried by the head's skin matrix, and the
// cup's rim set just in front of it (PCUP.rim, from the lips in the body's frame). Each drinker learns, at the top of a sip,
// where the wrist must go for that (F._pcW, from the chest), and the next sips reach there.
PCUP.lips=[0,1.597,.1];PCUP.rim=[0,-.008,.03];
let _pcF=null,_pcE=0,_pcCur=null;
{const o=wpChoose;wpChoose=function(n,F,t){if(_pcMouth0)BXC.sip.mouth=PCUP.on?(F&&F._pcW)||PCUP.sip.wrist:_pcMouth0;const s=o.apply(this,arguments);_pcF=PCUP.on&&F&&F.act==='drink'&&!n.fall&&s&&s.c.indexOf('Sitting')===0?F:null;
  _pcE=_pcF&&s.c==='Sitting_Idle_Loop'&&typeof bxSipK==='function'&&!BXC.off?bxSipK(F,IW_PPL.tfix!=null?IW_PPL.tfix:t):0;return s}}
const _pcMouth0=typeof BXC==='object'?BXC.sip.mouth:null;
const _pcR=new Float32Array(9);
function pcRollHand(bd,S,e){const N=WKP.H.bones,ih=N.indexOf('hand_r'),b=bd.b.bones,fg=bd.fg,W=_wpW[ih];if(ih<0||!W)return;
  const k=[0,0,0],P=i=>[_wpW[i][12],_wpW[i][13],_wpW[i][14]],F=[];let n=0,ix=null,pk=null;
  for(let i=WKP.nb;i<b.length;i++){const f=fg[i];if(!f||!f.r)continue;F.push(i);if(f.k)continue;const w=_wpW[i];k[0]+=w[12];k[1]+=w[13];k[2]+=w[14];n++;
    if(/^index/.test(b[i].n))ix=P(i);else if(/^pinky/.test(b[i].n))pk=P(i)}
  if(!n||!ix||!pk)return;const o=[W[12],W[13],W[14]],L=a=>Math.hypot(a[0],a[1],a[2]),Nn=a=>{const l=L(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},
    X=(a,c)=>[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]],Dt=(a,c)=>a[0]*c[0]+a[1]*c[1]+a[2]*c[2],
    pj=(a,d)=>{const t=Dt(a,d);return[a[0]-d[0]*t,a[1]-d[1]*t,a[2]-d[2]*t]};
  const d=Nn([k[0]/n-o[0],k[1]/n-o[1],k[2]/n-o[2]]),a0=pj([ix[0]-pk[0],ix[1]-pk[1],ix[2]-pk[2]],d);if(L(a0)<1e-4)return;const a=Nn(a0);
  // the target: at rest the same line, the fist rolled thumb up (PCUP.roll of the way); in a sip, PCUP.sip's turn
  const g=pj([0,1,0],d),ur=L(g)<.15?a:Nn([a[0]+(Nn(g)[0]-a[0])*PCUP.roll,a[1]+(Nn(g)[1]-a[1])*PCUP.roll,a[2]+(Nn(g)[2]-a[2])*PCUP.roll]),
    Q=PCUP.sip,ds=Nn(Q.d),us=Nn(pj(Q.u,ds)),dt=Nn([d[0]+(ds[0]-d[0])*e,d[1]+(ds[1]-d[1])*e,d[2]+(ds[2]-d[2])*e]),
    ut=Nn(pj([ur[0]+(us[0]-ur[0])*e,ur[1]+(us[1]-ur[1])*e,ur[2]+(us[2]-ur[2])*e],dt));
  const u=Nn(pj(a,d)),c1=X(d,u),c2=X(dt,ut),R=_pcR;
  // R = [dt ut c2] [d u c1]^T (column-major)
  for(let c=0;c<3;c++)for(let r=0;r<3;r++)R[c*3+r]=dt[r]*d[c]+ut[r]*u[c]+c2[r]*c1[c];
  const rot=(A,off)=>{for(let col=0;col<4;col++){const i=off+col*4,v0=A[i]-(col===3?o[0]:0),v1=A[i+1]-(col===3?o[1]:0),v2=A[i+2]-(col===3?o[2]:0);
    A[i]=R[0]*v0+R[3]*v1+R[6]*v2+(col===3?o[0]:0);A[i+1]=R[1]*v0+R[4]*v1+R[7]*v2+(col===3?o[1]:0);A[i+2]=R[2]*v0+R[5]*v1+R[8]*v2+(col===3?o[2]:0)}};
  // the skin matrices and the joints of the hand and its fingers, turned about the wrist
  rot(S,ih*16);rot(W,0);for(const i of F){rot(S,i*16);rot(_wpW[i],0)}}
{const o=wpFingers;wpFingers=function(bd,S){const F=_pcF,e=_pcE;_pcF=null;_pcE=0;_pcCur=F?{F,e,bd}:null;const r=o.apply(this,arguments);if(F&&PCUP.on)try{pcRollHand(bd,S,e)}catch(er){}return r}}
let _pcQ=[],_pcI=0;
function pcCupMesh(){if(MESH.pc_cup)return MESH.pc_cup;const g=new GB(),C=[.86,.74,.36],D=[.32,.18,.08],r=PCUP.r,h=PCUP.h;
  g.set(0,0,0).cyl(r*.86,r,h,12,C,0,false);g.set(0,-h/2,0).cyl(r*.86,r*.86,.004,12,C,0);g.set(0,h/2-.012,0).cyl(r*.95,r*.95,.003,12,D,0);
  return MESH.pc_cup=g.upload()}
// the centre and the turn of the cup (the body's frame); the frame is queued for the draw below
{const o=wpCupAt;wpCupAt=function(bd,wh){if(!PCUP.on)return o.apply(this,arguments);
  const b=bd.b.bones,fg=bd.fg,k=[0,0,0],m=[0,0,0],P=i=>[_wpW[i][12],_wpW[i][13],_wpW[i][14]];let n=0,ix=null,pk=null;
  for(let i=WKP.nb;i<b.length;i++){const f=fg[i];if(!f||!f.r||f.k>=2)continue;const w=_wpW[i],q=f.k?m:k;q[0]+=w[12];q[1]+=w[13];q[2]+=w[14];
    if(!f.k){n++;if(/^index/.test(b[i].n))ix=P(i);else if(/^pinky/.test(b[i].n))pk=P(i)}}
  if(!n||!ix||!pk)return o.apply(this,arguments);for(let c=0;c<3;c++){k[c]/=n;m[c]/=n}
  const N=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},X=(a,c)=>[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]],
    d=N([k[0]-wh[12],k[1]-wh[13],k[2]-wh[14]]),c=[m[0]-k[0],m[1]-k[1],m[2]-k[2]],t=c[0]*d[0]+c[1]*d[1]+c[2]*d[2],p=N([c[0]-d[0]*t,c[1]-d[1]*t,c[2]-d[2]*t]);
  // the cup's axis along the fist (little finger to index), square to the palm's side; then the third axis
  let u=[ix[0]-pk[0],ix[1]-pk[1],ix[2]-pk[2]];const up=u[0]*p[0]+u[1]*p[1]+u[2]*p[2];u=N([u[0]-p[0]*up,u[1]-p[1]*up,u[2]-p[2]*up]);const x=N(X(u,p)),z=X(x,u);
  const ctr=[0,1,2].map(i=>k[i]-d[i]*PCUP.back+p[i]*PCUP.palm+u[i]*PCUP.up);
  _pcQ.push({M:new Float32Array(_wpMM),L:new Float32Array([x[0],x[1],x[2],0,u[0],u[1],u[2],0,z[0],z[1],z[2],0,ctr[0],ctr[1],ctr[2],1])});
  const C=_pcCur;_pcCur=null;
  if(C&&C.e>.97&&C.bd===bd)try{const N=WKP.H.bones,ih=N.indexOf('Head'),ic=N.indexOf('spine_03'),Wh=_wpW[ih],Sh=wpM(_pcMM,Wh,bd.ibm[ih]),q=PCUP.lips,
      lip=[0,1,2].map(i=>Sh[i]*q[0]+Sh[4+i]*q[1]+Sh[8+i]*q[2]+Sh[12+i]),ch=_wpW[ic],h=PCUP.h/2,
      want=[0,1,2].map(i=>lip[i]+PCUP.rim[i]-(ctr[i]+u[i]*h-wh[12+i])-ch[12+i]),w0=C.F._pcW;
    C.F._pcW=w0?w0.map((v,i)=>v+(want[i]-v)*.5):want}catch(er){}
  return ctr}}
{const o=wpDraw;wpDraw=function(){_pcQ=[];_pcI=0;try{return o.apply(this,arguments)}finally{PCUP._last=_pcQ;_pcQ=[];_pcI=0}}}
// the live game draws the cup as a unit box tinted _wpC: in its place, the next queued cup, turned with its hand
{const o=drawMesh;drawMesh=function(m,M,c){if(PCUP.on&&c===_wpC&&_pcI<_pcQ.length&&m===htUnit('cube')){const f=_pcQ[_pcI++];wpM(_pcMM,f.M,f.L);return o.call(this,pcCupMesh(),_pcMM,ONE3)}return o.apply(this,arguments)}}
const _pcMM=new Float32Array(16);
