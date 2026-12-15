// ============================================================ The seam cutter replaces the torch (Matt, 15 Dec 2026)
// The persistent test copy only. Matt: "In replacement of the torch make a weapon that can be cycled to with T and you can cut
// seams from a distance [...] First you right click to scan the door then the seams show and you can cut along them."
// PLANETFALL_DESIGN.md, "The seam cutter replaces the torch".
// - T draws the seam cutter in place of your gun (the gun goes down, the cutter comes up), and T again puts it away. While it is
//   out your gun does not fire. At a heist lab's lock T still works that lock (789_hslock.js), as before.
// - Right mouse, with the cutter out, scans the shut door under your sight, up to SC.range m away with a clear line to it: a
//   band of light sweeps the door for SC.scanT s and its seams light up. A plain lock's seams are the square round the lock; a
//   door the alarm has sealed, a bulkhead's or an officer's door's are its whole frame (the torch's own lines, BRD.torch).
// - Hold fire with the sight on the bright seam: the cutter's beam cuts along it from where you stand, at the torch's speed (the
//   Plasma torch utility, now the Cutter emitter, still makes it BRD.util.torch.k times faster). Walk out of range and the
//   seams fade; the cut so far stays on that door, and a rescan picks it up again.
// - Breaching charges, set with T at a door lock until now, are set with U there (a utility, beside the turret and cloner).
// - On the galaxy server (936_srvruns.js, 1433_coopwalk.js) T and the scan go to the server as keys, the cut is worked there as
//   the torch's was, and the snapshot carries whether the cutter is out and the scan's progress, so the guest's screen draws the
//   cutter, the scan and the beam. Every pilot in a co-op walk has their own cutter.
const SC={range:12,scanT:.9,swapT:.36,hintT:1.6,
  // looks: the emitter's tip in the cutter's own frame (my up, mz along the barrel), where each hand holds it, how many sparks fly
  my:.02,mz:.425,grip:[0,-.1,-.088],fore:[0,-.07,.17],sparks:12,
  // what the words said about the torch now say about the cutter (messages, door labels, the HUD), most specific first
  words:[['TORCH LIT · hold fire and trace the marked line','SEAMS MARKED · hold fire with your sight on the bright seam'],
    [' · T torch',' · T seam cutter (right mouse: scan)'],['T: torch, then trace the line','T: seam cutter, right mouse to scan'],
    ['T: cut it with the torch','T: scan and cut it with the seam cutter'],['T cuts it with the torch','the seam cutter (T) cuts it'],
    ['T: torch it, or a breaching charge','T: seam cutter, or U: a breaching charge'],['(T: torch or charge)','(seam cutter, or U: a charge)'],
    ['T torches a membrane, or set a charge','the seam cutter (T) cuts a membrane, or U sets a charge'],
    ['A living membrane: T cuts it with the torch, or sets a breaching charge','A living membrane: the seam cutter (T) cuts it, or U sets a breaching charge'],
    ['A living membrane: T cuts it with the torch, or set a breaching charge','A living membrane: the seam cutter (T) cuts it, or U sets a breaching charge'],
    ['Too far from the door: the torch is out','Out of the cutter\'s range: the seams fade (the cut so far stays)'],
    ['Off the line: bring the torch back to the bright mark','Off the seam: bring your sight back to the bright mark'],
    ['Torch off (the cut so far stays)','Seam cutter off (the cut so far stays)'],['Torch lit on the lab\'s lock','Seam cutter on the lab\'s lock'],
    ['Too far from the lock: the torch is out','Too far from the lock: the seam cutter is off'],
    ['(key, hack or torch)','(key, hack or seam cutter)'],['Cut them with the torch','Cut them with the seam cutter'],
    ['only the torch','only the seam cutter'],['with the torch','with the seam cutter'],['the torch','the seam cutter'],['Plasma torch','Cutter emitter']]};
BRD.torchR=SC.range;
// a little more give on the seam than the torch had (it is traced from metres off, and on the server a few frames late)
BRD.torch.tol=.42;
// on the pilot's own screen of a server-run walk: the beam shows while fire is held and the sight is on the seam, without waiting
// for the server's word each frame (the server still decides what is cut)
function sctOnLocal(H,B,c){if(!H.mirror||!B.trig||B.down)return false;const a=bdCutAim(H,c);if(!a)return false;for(const dd of[-.12,0,.12,.24]){const p=bdCutAt(c,c.d+dd);if(Math.hypot(a[0]-p[0],a[1]-p[1])<BRD.torch.tol)return true}return false}
Object.assign(BRD.util.torch,{name:'Cutter emitter',sub:'the seam cutter cuts much faster'});
SRV_KEYS.push('ScScan');
SRM_B.push('sc','scn','scT','scHint');
function sctTxt(s){if(typeof s!=='string'||(s.indexOf('orch')<0&&s.indexOf('ORCH')<0&&s.indexOf('(T)')<0))return s;for(const[a,b]of SC.words)if(s.indexOf(a)>=0)s=s.split(a).join(b);
  if(s.indexOf('BREACHING CHARGE')>=0)s=s.split(' (T)').join(' (U)');return s}
{const o=bdSay;bdSay=function(B,m){return o.call(this,B,sctTxt(m))}}
// the line a door's seams follow: the lock's square, or the whole frame for a sealed, bulkhead or key door (never a membrane's
// frame: an alarm seals no tissue, 913_broodwreck.js)
function sctLine(H,id){const g=H.gates[id],K=BRD.torch,k=bdGK(H,id);return(g&&g.sealed&&k!=='membrane')||K.heavy[k]?K.frame:K.lock}
function sctMake(H,D,sd){const P=sctLine(H,D.gate),L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const len=L[L.length-1],g=H.gates[D.gate],ns=D.ax==='n'||D.ax==='s';
  return{id:D.gate,t:0,d:Math.min((g&&g.scP===P&&g.scD)||0,len*.999),P,L,len,D,x:D.x,z:D.z,ns,sd,sc:1}}
// the shut door under your sight: the nearest whose face your aim crosses within range, with a clear line to that spot
function sctAimDoor(H){const e=bdEye(H),d=bdAim(H);let best=null,far=null;
  for(const D of H.Pl.doors){const g=D.gate&&H.gates[D.gate];if(!g||g.open)continue;const ns=D.ax==='n'||D.ax==='s',sd=ns?(Math.sign(e[2]-D.z)||1):(Math.sign(e[0]-D.x)||1),f=ns?D.z+sd*.12:D.x+sd*.12,den=ns?d[2]:d[0];
    if(Math.abs(den)<1e-4)continue;const u=(f-(ns?e[2]:e[0]))/den;if(u<=0)continue;const a=ns?e[0]+d[0]*u-D.x:e[2]+d[2]*u-D.z,v=e[1]+d[1]*u-(D.y||0),hw=(D.w||2)/2;
    if(Math.abs(a)>hw+.25||v<-.2||v>2.9)continue;if(best&&u>=best.u)continue;
    const ac=clamp(a,-hw+.15,hw-.15),p=ns?[D.x+ac,(D.y||0)+clamp(v,.3,2.4),f]:[f,(D.y||0)+clamp(v,.3,2.4),D.z+ac];if(!bdLOS(H,e,p))continue;
    if(u>SC.range+1){if(!far||u<far.u)far={D,u};continue}best={D,u,sd}}
  return best||(far?{far:1,u:far.u}:null)}
// where your aim meets the door's face (as the torch's, but out to the cutter's range and only with a clear line to it)
bdCutAim=function(H,c){const e=bdEye(H),d=bdAim(H),D=c.D,f=c.ns?D.z+c.sd*.12:D.x+c.sd*.12,den=c.ns?d[2]:d[0];if(Math.abs(den)<1e-4)return null;const u=(f-(c.ns?e[2]:e[0]))/den;if(u<=0||u>SC.range+1)return null;
  const p=[e[0]+d[0]*u,e[1]+d[1]*u,e[2]+d[2]*u];if(u>1.2){if(W.t>(c.losT||0)){c.losT=W.t+.2;c.los=bdLOS(H,e,[p[0]-d[0]*.45,p[1]-d[1]*.45,p[2]-d[2]*.45])}if(c.los===false)return null}
  const a=[(c.ns?p[0]-D.x:p[2]-D.z),p[1]-(D.y||0)];
  // a sight a little behind the head of the cut still counts as on it (on the server your aim arrives a few frames late)
  if(c.d>0)for(const dd of[-.12,-.24,-.36]){const q=bdCutAt(c,c.d+dd);if(Math.hypot(a[0]-q[0],a[1]-q[1])<BRD.torch.tol)return bdCutAt(c,c.d)}
  return a};
// T: the cutter out, or away
function sctToggle(H){const B=H.bd;if(!B||B.down)return;B.sc=!B.sc;B.scT=W.t;B.trig=false;B.scn=null;if(B.sc)B.hol=false;else B.cut=null;
  bdSnd(B.sc?'swapIn':'swapOut',.6);bdSay(B,B.sc?'Seam cutter out: right mouse scans a door, then hold fire on its seams':'Seam cutter away: your gun is up')}
// the right mouse: scan the door under your sight
function sctScan(H){const B=H.bd;if(!B||B.down||!B.sc||H.panel||B.scn)return;if(!H.gates){bdSay(B,'Nothing here to cut');return}
  const r=sctAimDoor(H);if(!r){bdSay(B,'Put your sight on a shut door to scan it');return}if(r.far){bdSay(B,`Too far to scan: get within ${SC.range} m`);return}
  if(B.cut&&B.cut.id===r.D.gate&&B.cut.sd===r.sd){bdSay(B,'Its seams are marked: hold fire with your sight on the bright seam');return}
  B.cut=null;B.scn={id:r.D.gate,t0:W.t,t1:W.t+SC.scanT,sd:r.sd};bdSnd('droneScan');bdSay(B,'Scanning the door…')}
// each step, where the walk is worked: the scan finishes, and the cut so far is kept on its door
function sctTick(H){const B=H&&H.bd;if(!B||!H.gates||H.mirror)return;
  if(!B.sc){B.scn=null;if(B.cut&&B.cut.sc)B.cut=null;return}
  if(B.cut&&B.cut.sc){const g=H.gates[B.cut.id];if(g){g.scD=B.cut.d;g.scP=B.cut.P}}
  const S=B.scn;if(!S)return;const g=H.gates[S.id];if(!g||g.open||B.down){B.scn=null;return}
  if(W.t>=S.t1){B.scn=null;const D=H.Pl.doors.find(d=>d.gate===S.id);if(!D)return;B.cut=sctMake(H,D,S.sd);bdSnd('hackOk',.5);
    bdSay(B,B.cut.d>0?'Seams marked, your cut so far with them: hold fire on the bright seam':B.cut.P===BRD.torch.frame?'Seams marked round the whole frame: hold fire on the bright seam':'Seams marked round the lock: hold fire on the bright seam')}}
for(const D of[BD_SHIP.def,BD_WRK.def]){
  {const o=D.bdTick;D.bdTick=function(H,dt){const r=o.apply(this,arguments);try{sctTick(H)}catch(e){lrErr(e)}return r}}
  {const o=D.onMouse;D.onMouse=function(H,b,dn){const B=H&&H.bd;if(B&&B.sc&&b===2){if(H.mirror){if(srvLead(H))netSend({t:'srkey',c:'ScScan'})}else sctScan(H);return}return o.apply(this,arguments)}}
  {const o=D.onKey;D.onKey=function(H,c){if(c==='ScScan'){if(H&&!H.mirror)sctScan(H);return}return o.apply(this,arguments)}}
  // the words on the HUD (door labels, the key line, the cut's bar, the breaching charge's key)
  for(const k of['hud','bdHud']){const o=D[k];if(typeof o!=='function')continue;D[k]=function(H,c){if(!c||typeof c.fillText!=='function')return o.apply(this,arguments);const own=Object.prototype.hasOwnProperty.call(c,'fillText'),f=c.fillText;
    const B=H&&H.bd;let wn=null;try{if(B&&B.sc)wn=String(bdW(B).name||'').toUpperCase()}catch(e){}
    c.fillText=function(s,x,y,w){s=sctTxt(s);if(wn&&typeof s==='string'&&s.indexOf(wn)===0&&s.length<wn.length+14)s='SEAM CUTTER';return w===undefined?f.call(this,s,x,y):f.call(this,s,x,y,w)};try{return o.apply(this,arguments)}finally{if(own)c.fillText=f;else delete c.fillText}}}}
// a follower's body on the server ticks its own scan
{const o=srmBodyTick;srmBodyTick=function(H,dt){const r=o.apply(this,arguments);try{sctTick(H)}catch(e){lrErr(e)}return r}}
// T: the cutter, except at a lock that has its own way with T (a heist lab's lock)
{const o=bdTorch;bdTorch=function(H){const B=H&&H.bd;if(!B||B.down)return o.apply(this,arguments);const s=lrNear();
  if(s&&!s.gate&&(s.helm||s.mash)){const c=B.cut,m0=B.msgT;B.cut=null;let r;try{r=o.apply(this,arguments)}finally{if(!B.cut)B.cut=c}if(B.msgT!==m0&&!/cuts doors: stand at a door lock/.test(B.msg||''))return r}
  sctToggle(H)}}
// U at a door lock sets a breaching charge (it was T)
{const o=bdUtilKey;bdUtilKey=function(H){const B=H&&H.bd;try{if(B&&!B.down&&B.charges>0&&!B.charge&&H.gates){const s=lrNear();if(s&&s.gate&&H.gates[s.gate]&&!H.gates[s.gate].open){
      B.charges--;B.charge={id:s.gate,t:W.t+BRD.util.breach.fuse,x:s.a[0],z:s.a[1]};bdSnd('nade');bdSay(B,'Breaching charge set: stand clear');return}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// with the cutter out the gun does not fire; holding fire with nothing scanned says how
{const o=bdShoot;bdShoot=function(H){const B=H&&H.bd;if(B&&B.sc){if(!B.cut&&!B.scn&&W.t>(B.scHint||0)){B.scHint=W.t+SC.hintT;bdSay(B,'Right mouse scans the door under your sight; then hold fire on its seams')}return}return o.apply(this,arguments)}}
// ---- the galaxy server: whether the cutter is out and how far a scan has gone, to the pilot's own screen
function sctOut(B){return B.sc?[1,B.scn?B.scn.id:0,B.scn?bdcR(clamp((W.t-B.scn.t0)/SC.scanT,0,1),100):0,B.scn?B.scn.sd:0]:0}
{const o=bdcSnap;bdcSnap=function(H,M){const out=o.apply(this,arguments);try{if(out&&M&&M.B&&srvOn())out.sc=sctOut(M.B)}catch(e){lrErr(e)}return out}}
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{if(H&&H.mirror&&H.bd&&m&&m.srv&&'sc' in m){const B=H.bd,a=m.sc,on=!!a;
      if(on!==!!B.sc){B.sc=on;B.scT=W.t;bdSnd(on?'swapIn':'swapOut',.6)}
      if(on&&a[1]){if(!B.scn||B.scn.id!==a[1])B.scn={id:a[1],t0:W.t-(+a[2]||0)*SC.scanT,sd:a[3]}}else B.scn=null}}catch(e){lrErr(e)}return r}}
// ---- graphics: the cutter in your hands, its beam, and the scan's sweep over the door
// The cutter (Matt's picture, 15 Dec 2026): a chunky hand tool the carbine's size. A squared gunmetal rear housing with silver
// cheek plates, a cell window each side and cooling fins on top; a long silver barrel housing with two thin orange bands, held
// in dark collars; a short emitter nozzle; a raked pistol grip with a skeleton frame behind it; a fore-grip under the barrel.
// Its own frame is the guns': x to the left, y up, z along the barrel, the grip under the origin.
function sctMesh(){const key='sc_cutter2';if(MESH[key])return MESH[key];const g=new GB(),D=[.1,.11,.135],K=[.2,.21,.245],M=[.62,.64,.68],M2=[.3,.32,.37],A=[.95,.48,.12],C=[.45,.8,1],rx=cvRx(Math.PI/2),Y=SC.my;
  bdExt(g,[[-.2,-.032],[.035,-.036],[.055,-.012],[.055,.056],[.025,.074],[-.17,.074],[-.2,.05]],.072,.012,M2);
  for(const sd of[-1,1]){g.set(sd*.0365,.024,-.07).box(.003,.058,.15,M);g.set(sd*.0385,.032,-.09).box(.002,.014,.07,C,.8);g.set(sd*.0385,.006,-.02).box(.002,.005,.06,A,.5)}
  for(let i=0;i<5;i++)g.set(0,.079,-.155+i*.034).box(.046,.012,.012,D);
  g.set(0,.02,-.203).box(.05,.05,.008,D);
  // the barrel housing, its collars and bands, a knurled sleeve at the middle
  g.set(0,Y,.2,rx).cyl(.031,.031,.29,16,M);for(const z of[.072,.33])g.set(0,Y,z,rx).cyl(.036,.036,.036,16,K);
  g.set(0,Y,.2,rx).cyl(.0325,.0325,.07,16,M2);for(const z of[.118,.282])g.set(0,Y,z,rx).cyl(.0325,.0325,.007,16,A,.4);
  // the nozzle: a dark cone, the short emitter tube, its lip and the lit lens
  g.set(0,Y,.362,rx).cyl(.036,.022,.03,16,D);g.set(0,Y,.396,rx).cyl(.017,.013,.042,12,M2);g.set(0,Y,.414,rx).cyl(.018,.018,.008,12,K);g.set(0,Y,.42,rx).cyl(.0085,.0085,.004,10,C,1);
  // a low rail and sight on top, a power conduit and the fore-grip under the barrel
  g.set(0,Y+.034,.2).box(.014,.008,.2,D);g.set(0,Y+.045,.285).box(.006,.014,.012,D);
  fpaSeg(g,[0,-.024,.04],[0,-.022,.335],.009,.009,8,K);bdExt(g,[[.1,-.014],[.25,-.014],[.24,-.066],[.11,-.066]],.046,.012,D);
  // the grip, raked back, with its trigger guard; the skeleton frame from the grip's heel up to the back of the housing
  bdExt(g,[[-.105,-.03],[-.04,-.03],[-.075,-.17],[-.135,-.16]],.04,.012,D);bdExt(g,[[-.04,-.036],[.045,-.036],[.04,-.05],[-.03,-.08]],.014,.003,M2);
  fpaSeg(g,[0,-.158,-.11],[0,-.135,-.225],.008,.008,8,K);fpaSeg(g,[0,-.135,-.225],[0,-.02,-.2],.008,.008,8,K);fpaBall(g,[0,-.135,-.225],.0095,K);
  g.T=null;return MESH[key]=g.upload()}
// the hands on it (932_fparms.js's hands and forearms): the trigger hand round the grip, the other cupped under the fore-grip
// the skinned first-person arms (1718_fparms.js, another thread's work), when they are in the build: a grip on the handle and a hand
// under the fore-grip, registered once; otherwise the hands below
function sctFprHold(){if(SC.fpr)return SC.fpr>0;try{FPR.hold('cutter',{R:{p:SC.grip,f:[0,-.22,.97],n:[1,0,0],curl:'trig'},L:{p:[SC.fore[0]-.002,SC.fore[1]+.01,SC.fore[2]],f:[-.85,-.17,.5],n:[-.2,.98,0],e:[.6,-.45,-.66],curl:'wrap'}});SC.fpr=1;return true}catch(e){lrErr(e);SC.fpr=-1;return false}}
function sctHand(side,look){const key='sc_hand|'+side+'|'+look;if(MESH[key])return MESH[key];const g=new GB(),P=fpaPal(look);
  if(side==='R'){const f=fpaN([0,-.22,.97]),n=[1,0,0],t=fpaX(f,n),Wr=fpaA(fpaA(SC.grip,f,-.062),n,-.034);
    fpaHand(g,Wr,f,n,t,FPA.cR,{at:[.03,.012,.046],d:[[.55,.8,.1],[.85,.5,-.1]]},P);fpaFore(g,fpaA(Wr,[-.1,-.3,-.2],1),Wr,P,[-.4,1,0],look)}
  else{const f=fpaN([-.82,-.3,.42]),n=fpaN([-.45,.9,0]),t=fpaX(n,f),Wr=fpaA(fpaA(SC.fore,f,-.05),n,-.018);
    fpaHand(g,Wr,f,n,t,FPA.cL,{at:[.012,.004,.05],d:[[.1,.85,.5],[.25,.9,.3]]},P);fpaFore(g,fpaA(Wr,[.22,-.26,-.14],1),Wr,P,[.3,1,0],look)}
  g.T=null;return MESH[key]=g.upload()}
const _scv={x:0,y:0,z:0},_scu={x:0,y:0,z:0},_scw={x:0,y:0,z:0},_scq={x:0,y:0,z:0,w:1},_scq2={x:0,y:0,z:0,w:1},_scc=new Float32Array(3);
// a door's local point (u across it, v up it, on your side) relative to the camera
function sctCamPt(H,c,u,v,o){const D=c.D,off=c.sd*.125;if(c.ns)qRot(H.q,D.x+u,(D.y||0)+v,D.z+off,o);else qRot(H.q,D.x+off,(D.y||0)+v,D.z+u,o);o.x+=H.O.x-cam.x;o.y+=H.O.y-cam.y;o.z+=H.O.z-cam.z;return o}
// light, added to the picture: a bar from a to b, and a flare (a square that faces the eye, turned by ang; sy flattens it to a streak)
function sctBeam(ax,ay,az,bx,by,bz,w,r,gr,b){const dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.hypot(dx,dy,dz)||1;qLook(dx,dy,dz,0,1,0,_scq);mModel(MM,(ax+bx)/2,(ay+by)/2,(az+bz)/2,_scq,w,w,L);_scc[0]=r;_scc[1]=gr;_scc[2]=b;drawMesh(htUnit('cube'),MM,_scc,_scc,1)}
function sctFlare(x,y,z,s,r,gr,b,ang,sy){qMul(cam.q,qAxis(0,0,1,ang||0,_scq2),_scq);mModel(MM,x,y,z,_scq,s,sy||s,.002);_scc[0]=r;_scc[1]=gr;_scc[2]=b;drawMesh(htUnit('cube'),MM,_scc,_scc,1)}
function sctH(x){const v=Math.sin(x*127.1+311.7)*43758.5453;return v-Math.floor(v)}
// the contact: a white-hot point in an orange bloom, and sparks thrown off the door that arc and fall (on top of the seam's own)
function sctContact(H,c,u,v,t){sctCamPt(H,c,u,v,_scv);const px=_scv.x,py=_scv.y,pz=_scv.z;sctCamPt(H,c,u+1,v,_scu);const ux=_scu.x-px,uy=_scu.y-py,uz=_scu.z-pz;sctCamPt(H,c,u,v+1,_scu);const vx=_scu.x-px,vy=_scu.y-py,vz=_scu.z-pz;
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nx*px+ny*py+nz*pz>0){nx=-nx;ny=-ny;nz=-nz}
  const fl=.8+.2*Math.sin(t*71)+.12*Math.sin(t*173),L=Math.hypot(px,py,pz)||1,k=1-Math.min(.5,.12/L),hx=px*k,hy=py*k,hz=pz*k;
  sctFlare(hx,hy,hz,.3*fl,.3,.11,.02,t*.7);sctFlare(hx,hy,hz,.15*fl,.75,.36,.08,-t*1.3+.6);sctFlare(hx,hy,hz,.06*fl,1,.95,.8,t*2);sctFlare(hx,hy,hz,.5*fl,.5,.3,.12,0,.012);sctFlare(hx,hy,hz,.26*fl,.4,.24,.1,1.5708,.01);
  for(let j=0;j<SC.sparks;j++){const T=.34+.34*sctH(j*7.3),ph=t/T+sctH(j*3.1),n=Math.floor(ph),a=ph-n,an=sctH(j*12.9+n*.37)*6.2832,sp=.5+1.3*sctH(j*5.7+n*1.3),cu=Math.cos(an)*sp,cv=Math.sin(an)*sp*.7+.6,cn=.3+1.2*sctH(j*2.3+n*.71),
      t1=a*T,t0=Math.max(0,t1-.035),f=Math.pow(1-a,.7),w=.013*(1-.5*a),g0=cv*t0-2.6*t0*t0,g1=cv*t1-2.6*t1*t1;
    sctBeam(px+ux*cu*t0+vx*g0+nx*cn*t0,py+uy*cu*t0+vy*g0+ny*cn*t0,pz+uz*cu*t0+vz*g0+nz*cn*t0,px+ux*cu*t1+vx*g1+nx*cn*t1,py+uy*cu*t1+vy*g1+ny*cn*t1,pz+uz*cu*t1+vz*g1+nz*cn*t1,w,f,f*(.75-.45*a),f*(.35-.3*a))}}
function sctViewCutter(H,B,t,at,gx,gy,gz,VS){const c=B.cut,on=!!(c&&c.D&&(c.on||sctOnLocal(H,B,c))),jit=on?.0015*Math.sin(t*95):0;gy+=jit;
  at(gx,gy,gz,_bgq2,VS);drawMesh(sctMesh(),MM);
  // light: the emitter's glow, then the beam to the seam while it cuts (a white core in a blue sheath, pulses running down it, a
  // flare at the nozzle, the contact and its sparks), or the scan's fan while it scans
  G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  qRot(cam.q,gx,gy,gz,_scv);qRot(_bgq2,0,SC.my*VS,SC.mz*VS,_scu);const mx=_scv.x+_scu.x,my=_scv.y+_scu.y,mz=_scv.z+_scu.z;
  if(on){const p=bdCutAt(c,c.d),fl=.8+.2*Math.sin(t*63)+.1*Math.sin(t*151);sctCamPt(H,c,p[0],p[1],_scw);const bx=_scw.x,by=_scw.y,bz=_scw.z;
    {const L=Math.hypot(bx-mx,by-my,bz-mz)||1,q=Math.min(.5,1.1/L),cx=mx+(bx-mx)*q,cy=my+(by-my)*q,cz=mz+(bz-mz)*q,cw=.006+.0015*Math.sin(t*140);
      // (thinner over the first metre, where it passes close under the eye)
      sctBeam(mx,my,mz,cx,cy,cz,.017*fl,.05,.1,.26);sctBeam(mx,my,mz,cx,cy,cz,.008*fl,.4,.6,.9);sctBeam(mx,my,mz,cx,cy,cz,cw*.55,1,1,1);
      sctBeam(cx,cy,cz,bx,by,bz,.036*fl,.05,.1,.26);sctBeam(cx,cy,cz,bx,by,bz,.016*fl,.4,.6,.9);sctBeam(cx,cy,cz,bx,by,bz,cw,1,1,1)}
    for(let j=0;j<3;j++){const u=(t*2.6+j/3)%1,u2=Math.min(1,u+.07);sctBeam(mx+(bx-mx)*u,my+(by-my)*u,mz+(bz-mz)*u,mx+(bx-mx)*u2,my+(by-my)*u2,mz+(bz-mz)*u2,.006+.01*u,.5,.75,1)}
    sctFlare(mx,my,mz,.04*fl,.12,.3,.8,t*1.1);sctFlare(mx,my,mz,.02*fl,.8,.9,1,-t*2+.5);sctFlare(mx,my,mz,.085*fl,.15,.35,.8,0,.004);
    sctContact(H,c,p[0],p[1],t)}
  else if(B.scn&&H.Pl){const S=B.scn,D=H.Pl.doors.find(d=>d.gate===S.id),pu=.75+.25*Math.sin(t*22);sctFlare(mx,my,mz,.024*pu,.25,.6,1,t);sctFlare(mx,my,mz,.06*pu,.1,.3,.6,0,.004);
    if(D){const k=clamp((t-S.t0)/SC.scanT,0,1),cc={D,sd:S.sd||1,ns:D.ax==='n'||D.ax==='s'},hw=(D.w||2)/2,v=.05+k*(Math.max(2.2,(D.top||2.7)-(D.y||0))-.1),N=10;
      for(let i=0;i<=N;i++){const e=i===0||i===N,f=e?.9:.22+.14*Math.sin(t*17+i*2.1);sctCamPt(H,cc,-hw+2*hw*i/N,v,_scw);sctBeam(mx,my,mz,_scw.x,_scw.y,_scw.z,e?.007:.012,.1*f,.38*f,.8*f)}}}
  else{const k=.5+.08*Math.sin(t*5);sctFlare(mx,my,mz,.016,.2*k,.45*k,.8*k,.4)}
  G.disable(G.BLEND);G.depthMask(true)
  // the hands last (the skinned arms switch programs, so the light above is drawn first), in the cutter's frame again
  at(gx,gy,gz,_bgq2,VS);
  if(typeof FPR==='object'&&FPR.draw&&sctFprHold()&&FPR.draw(MM,'cutter',{B})){}
  else if(typeof fpaHand==='function'&&typeof FPA==='object'){const look=B.arm==='ghost'&&typeof SGA==='object'&&SGA.on?'ghost':B.arm==='gateweave'?'gw':'std',tint=look==='std'?BD_ARM:ONE3;drawMesh(sctHand('R',look),MM,tint);drawMesh(sctHand('L',look),MM,tint)}
  else{at(gx-.015,gy-.07,gz-.09,_bgq2,VS);drawMesh(bdGunMesh('arm'),MM,BD_ARM);qMul(_bgq2,qAxis(0,1,0,-.55,_bgq),_bgq);at(gx+.09,gy-.075,gz+.12,_bgq,VS);drawMesh(bdGunMesh('arm'),MM,BD_ARM)}
}
{const o=bdViewGun;bdViewGun=function(H,B,t,at,gx,gy,gz,VS,sw){if(!B||(!B.sc&&!(t-(B.scT==null?-99:B.scT)<SC.swapT)))return o.apply(this,arguments);
  const k=clamp((t-(B.scT==null?-99:B.scT))/SC.swapT,0,1),first=k<.5,dip=first?k*2:(1-k)*2,cut=first?!B.sc:B.sc,dy=-dip*.34;if(dip>=.98)return;
  if(!cut)return o.call(this,H,B,t,at,gx,gy+dy,gz,VS,sw);try{sctViewCutter(H,B,t,at,gx,gy+dy,gz,VS)}catch(e){lrErr(e)}}}
// the scan's band of light sweeping up the door in the room: a bright leading line with a spot running along it, fainter lines
// trailing below, and the door's edges lighting up, ticked off, as the band passes
function sctLive(H,rel,t){const B=H&&H.bd,S=B&&B.scn;if(!S||!H.Pl)return;const D=H.Pl.doors.find(d=>d.gate===S.id),g=D&&H.gates&&H.gates[S.id];if(!D||!g||g.open)return;
  const cube=htUnit('cube'),k=clamp((t-S.t0)/SC.scanT,0,1),ns=D.ax==='n'||D.ax==='s',sg=S.sd||1,w=(D.w||2),top=Math.max(2.2,(D.top||2.7)-(D.y||0)),y0=D.y||0,v=.05+k*(top-.1),
    at=(u,vv,su,sv,col,em,d)=>{const off=sg*(.14+(d||0));if(ns)rel(D.x+u,y0+vv,D.z+off,H.q,su,sv,.012);else rel(D.x+off,y0+vv,D.z+u,H.q,.012,sv,su);drawMesh(cube,MM,col,em)};
  at(0,v,w,.035,[.5,.85,1],[.45,.8,1]);at(0,v,w*.6,.012,[1,1,1],[.85,.95,1],.012);
  for(let i=1;i<=5;i++){const vv=v-i*.1;if(vv<.04)break;const f=(1-i/6)*.6;at(0,vv,w,.01,[.3,.7,1],[.2*f,.55*f,f])}
  {const ph=(t*1.7)%1,u=(ph<.5?ph*4-1:3-ph*4)*(w/2-.08);at(u,v,.12,.06,[1,1,1],[.9,1,1],.024)}
  const a=.45+.25*Math.sin(t*30);for(const sx of[-1,1]){at(sx*w/2,v/2,.022,v,[.3,.7,1],[.2*a,.5*a,a]);for(let y=.25;y<v;y+=.25)at(sx*(w/2-.07),y,.1,.012,[.3,.7,1],[.15,.4,.75])}
  at(0,.02,w,.022,[.3,.7,1],[.2*a,.5*a,a])}
for(const D of[BD_SHIP.def,BD_WRK.def]){const o=D.live;if(typeof o!=='function')continue;D.live=function(H,rel,t){const r=o.apply(this,arguments);try{sctLive(H,rel,t)}catch(e){lrErr(e)}return r}}
