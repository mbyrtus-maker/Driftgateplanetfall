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
const SC={range:12,scanT:.9,swapT:.36,hintT:1.6,mz:.42,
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
  const p=[e[0]+d[0]*u,e[1]+d[1]*u,e[2]+d[2]*u];if(u>1.2){if(W.t>(c.losT||0)){c.losT=W.t+.2;c.los=bdLOS(H,e,p)}if(c.los===false)return null}
  return[(c.ns?p[0]-D.x:p[2]-D.z),p[1]-(D.y||0)]};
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
function sctMesh(){const key='sc_cutter';if(MESH[key])return MESH[key];const g=new GB(),D=[.1,.11,.13],M=[.62,.64,.68],M2=[.32,.34,.38],A=[.95,.48,.12],C=[.45,.8,1],rx=cvRx(Math.PI/2);
  // the barrel body and its rear housing, banded in orange; a dark shroud and the emitter at the front
  g.set(0,0,.1,rx).cyl(.042,.042,.3,14,M);g.set(0,.005,-.1).box(.07,.08,.14,M2);g.set(0,-.004,-.19).box(.06,.062,.04,D);
  for(const z of[-.01,.17])g.set(0,0,z,rx).cyl(.0445,.0445,.014,14,A,.35);
  g.set(0,0,.28,rx).cyl(.048,.04,.07,14,D);g.set(0,0,.34,rx).cyl(.02,.014,.06,10,M2);g.set(0,0,.372,rx).cyl(.011,.011,.006,10,C,1);
  // a rail on top, cell windows on the sides, the grip and the trigger guard under the housing, a fore-grip under the barrel
  g.set(0,.052,.06).box(.018,.016,.26,D);for(const sx of[-1,1])g.set(sx*.043,.004,.08).box(.004,.018,.1,C,.8);
  g.set(0,-.085,-.1,qAxis(1,0,0,-.32,q0())).box(.034,.12,.05,D);g.set(0,-.05,-.05).box(.012,.03,.05,D);g.set(0,-.06,.14).box(.03,.05,.035,D);
  g.T=null;return MESH[key]=g.upload()}
const _scv={x:0,y:0,z:0},_scu={x:0,y:0,z:0},_scq={x:0,y:0,z:0,w:1};
// a door's local point (u across it, v up it, on your side) relative to the camera
function sctCamPt(H,c,u,v,o){const D=c.D,off=c.sd*.125;if(c.ns)qRot(H.q,D.x+u,(D.y||0)+v,D.z+off,o);else qRot(H.q,D.x+off,(D.y||0)+v,D.z+u,o);o.x+=H.O.x-cam.x;o.y+=H.O.y-cam.y;o.z+=H.O.z-cam.z;return o}
function sctBeam(ax,ay,az,bx,by,bz,w,col,a){const dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.hypot(dx,dy,dz)||1;qLook(dx,dy,dz,0,1,0,_scq);mModel(MM,(ax+bx)/2,(ay+by)/2,(az+bz)/2,_scq,w,w,L);_bgc[0]=col[0];_bgc[1]=col[1];_bgc[2]=col[2];drawMesh(htUnit('cube'),MM,_bgc,ZERO3,a)}
function sctViewCutter(H,B,t,at,gx,gy,gz,VS){const c=B.cut,on=!!(c&&c.on&&c.D),jit=on?.002*Math.sin(t*95):0;gy+=jit;
  at(gx,gy,gz,_bgq2,VS);drawMesh(sctMesh(),MM);at(gx-.015,gy-.07,gz-.09,_bgq2,VS);drawMesh(bdGunMesh('arm'),MM,BD_ARM);
  qMul(_bgq2,qAxis(0,1,0,-.55,_bgq),_bgq);at(gx+.09,gy-.075,gz+.12,_bgq,VS);drawMesh(bdGunMesh('arm'),MM,BD_ARM);
  // light: the emitter's glow, then the beam to the seam while it cuts, or the scan's fan while it scans
  G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  qRot(cam.q,gx,gy,gz,_scv);qRot(_bgq2,0,0,SC.mz*VS,_scu);const mx=_scv.x+_scu.x,my=_scv.y+_scu.y,mz=_scv.z+_scu.z;
  {const k=on?1+.3*Math.sin(t*50):B.scn?.6+.3*Math.sin(t*20):.25;mModel(MM,mx,my,mz,_bgq2,.035*k);_bgc[0]=.45*k;_bgc[1]=.8*k;_bgc[2]=k;drawMesh(htUnit('cube'),MM,_bgc,ZERO3,.8)}
  if(on){const p=bdCutAt(c,c.d);sctCamPt(H,c,p[0],p[1],_scv);const fl=.75+.25*Math.sin(t*70);
    sctBeam(mx,my,mz,_scv.x,_scv.y,_scv.z,.05*fl,[.15,.35,.9],.5);sctBeam(mx,my,mz,_scv.x,_scv.y,_scv.z,.014,[.8,.95,1],.95)}
  else if(B.scn&&H.Pl){const S=B.scn,D=H.Pl.doors.find(d=>d.gate===S.id);if(D){const k=clamp((t-S.t0)/SC.scanT,0,1),cc={D,sd:S.sd||1,ns:D.ax==='n'||D.ax==='s'},hw=(D.w||2)/2,v=.1+k*2.4;
      for(const u of[-hw,0,hw]){sctCamPt(H,cc,u,v,_scv);sctBeam(mx,my,mz,_scv.x,_scv.y,_scv.z,.006,[.2,.6,1],.5)}}}
  G.disable(G.BLEND);G.depthMask(true)}
{const o=bdViewGun;bdViewGun=function(H,B,t,at,gx,gy,gz,VS,sw){if(!B||(!B.sc&&!(t-(B.scT==null?-99:B.scT)<SC.swapT)))return o.apply(this,arguments);
  const k=clamp((t-(B.scT==null?-99:B.scT))/SC.swapT,0,1),first=k<.5,dip=first?k*2:(1-k)*2,cut=first?!B.sc:B.sc,dy=-dip*.34;if(dip>=.98)return;
  if(!cut)return o.call(this,H,B,t,at,gx,gy+dy,gz,VS,sw);try{sctViewCutter(H,B,t,at,gx,gy+dy,gz,VS)}catch(e){lrErr(e)}}}
// the scan's band of light sweeping up the door, and its outline, in the room
function sctLive(H,rel,t){const B=H&&H.bd,S=B&&B.scn;if(!S||!H.Pl)return;const D=H.Pl.doors.find(d=>d.gate===S.id),g=D&&H.gates&&H.gates[S.id];if(!D||!g||g.open)return;
  const cube=htUnit('cube'),k=clamp((t-S.t0)/SC.scanT,0,1),ns=D.ax==='n'||D.ax==='s',off=(S.sd||1)*.14,w=(D.w||2),top=Math.max(2.2,(D.top||2.7)-(D.y||0)),y0=D.y||0,
    at=(u,v,su,sv,col,em)=>{if(ns)rel(D.x+u,y0+v,D.z+off,H.q,su,sv,.015);else rel(D.x+off,y0+v,D.z+u,H.q,.015,sv,su);drawMesh(cube,MM,col,em)};
  at(0,.05+k*(top-.1),w,.05,[.3,.75,1],[.25,.65,1]);
  const a=.25+.25*Math.sin(t*30);for(const sx of[-1,1])at(sx*w/2,top*k/2,.025,top*k,[.3,.7,1],[.2*a,.5*a,a]);at(0,.02,w,.025,[.3,.7,1],[.2*a,.5*a,a])}
for(const D of[BD_SHIP.def,BD_WRK.def]){const o=D.live;if(typeof o!=='function')continue;D.live=function(H,rel,t){const r=o.apply(this,arguments);try{sctLive(H,rel,t)}catch(e){lrErr(e)}return r}}
