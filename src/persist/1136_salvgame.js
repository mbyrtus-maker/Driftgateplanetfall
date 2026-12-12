//@src persist/1136_salvgame.js
// ============================================================ Cutting a wreck or ruin: trace the seams, then hold the ring through the core (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "the 'game' of salvaging wrecks has to be better than pointing at the wreck and holding a button" (he chose "Both": seams
// for the plates and basic materials, then a moving ring for the core cut). Every dig site with a mining laser (ruins, ancient
// wrecks, gas-giant and capital wrecks, the Vault) now cuts like this; the rate is unchanged (1% a second, 1127_digfast.js):
//  - SEAMS (0 to 80%): SG.n seams on the site's hull, one at a time, each an arc seeded by the site (the same for everyone). The
//    cut's head runs along the seam as you cut; progress only while your crosshair (the beam runs along your nose) is on the
//    head, within SG.tolS of the site's size (within SG.near times that it still cuts at half speed, with no heat). Off the line with the beam on builds heat; at 100 the beam cuts out for SG.lock s.
//  - CORE (80 to 100%): a ring circles on the side facing you (a turn every SG.per s); progress only while the crosshair is in it.
//    Off it (or the beam off) for over SG.gap s cracks the core; losing over SG.hit of the hull cracks it.
// Eased the same day (Matt: "Don't make it too hard"): wider seam and ring, a half-speed band, slower heat and ring, 6 s grace.
// On the server the dig runs for the guest's ship (1088_storyhow.js); the server sends the guest the live cut (dig, heat, on/off)
// a few times a second, so the guest's HUD draws the seam's head and the ring where the server checks them.
const SG={n:4,tolS:.25,tolC:.2,minS:12,minC:10,near:2,nearK:.5,heatUp:20,heatDn:40,lock:1.5,per:14,ringR:.35,gap:6,hit:.15,send:.25};
const RUDG={};
const _sgf={x:0,y:0,z:1};
function sgC(s){const q=ruPos(s),R=RU.sz[s.sz].r,surf=!!(s.sid&&!pfGas(s.sid));return{x:q.x,y:q.y+(surf?R*.25:0),z:q.z,R:R*(surf?.6:.5),surf}}
function sgRot(v,k,a){const c=Math.cos(a),s=Math.sin(a),d=v.x*k.x+v.y*k.y+v.z*k.z;return{x:v.x*c+(k.y*v.z-k.z*v.y)*s+k.x*d*(1-c),y:v.y*c+(k.z*v.x-k.x*v.z)*s+k.y*d*(1-c),z:v.z*c+(k.x*v.y-k.y*v.x)*s+k.z*d*(1-c)}}
function sgNorm(v){const l=Math.hypot(v.x,v.y,v.z)||1;return{x:v.x/l,y:v.y/l,z:v.z/l}}
function sgSeamDef(s,i){const r=prRng(prHash('seam|'+s.id+'|'+i)),C=sgC(s);let d=sgNorm({x:r()*2-1,y:r()*2-1,z:r()*2-1});if(C.surf)d=sgNorm({x:d.x,y:Math.abs(d.y)+.5,z:d.z});
  let k=sgNorm({x:r()*2-1,y:r()*2-1,z:r()*2-1});const dd=k.x*d.x+k.y*d.y+k.z*d.z;k=sgNorm({x:k.x-d.x*dd,y:k.y-d.y*dd,z:k.z-d.z*dd});return{d,k,ang:.45+.3*r(),C}}
function sgSeamPt(def,t){const v=sgRot(def.d,def.k,(t*2-1)*def.ang),C=def.C;return{x:C.x+v.x*C.R,y:C.y+v.y*C.R,z:C.z+v.z*C.R}}
function sgPhase(dig){const seg=RU.core/SG.n;if(dig>=RU.core)return{core:true};const i=Math.min(SG.n-1,Math.floor(dig/seg));return{i,t:clamp((dig-i*seg)/seg,0,1)}}
function sgRing(s,p){const C=sgC(s);let f=sgNorm({x:p.x-C.x,y:p.y-C.y,z:p.z-C.z});let u=Math.abs(f.y)<.9?sgNorm({x:-f.z,y:0,z:f.x}):{x:1,y:0,z:0};const v={x:f.y*u.z-f.z*u.y,y:f.z*u.x-f.x*u.z,z:f.x*u.y-f.y*u.x};
  const a=sgAng(s),rr=C.R*SG.ringR,ca=Math.cos(a),sa=Math.sin(a);return{x:C.x+f.x*C.R*.9+(u.x*ca+v.x*sa)*rr,y:C.y+f.y*C.R*.9+(u.y*ca+v.y*sa)*rr,z:C.z+f.z*C.R*.9+(u.z*ca+v.z*sa)*rr}}
function sgAng(s){if(NET.cl){const R=RUDG[s.id];if(R&&R.a!=null&&performance.now()-R.at<2000)return R.a+(performance.now()-R.at)/1000*TAU/SG.per}return W.t*TAU/SG.per}
function sgAimDist(p,T){qRot(p.q,0,0,1,_sgf);const dx=T.x-p.x,dy=T.y-p.y,dz=T.z-p.z,k=dx*_sgf.x+dy*_sgf.y+dz*_sgf.z;if(k<0)return 1e9;return Math.hypot(dx-_sgf.x*k,dy-_sgf.y*k,dz-_sgf.z*k)}
function sgTarget(s,p,dig){const ph=sgPhase(dig),C=sgC(s);if(ph.core)return{T:sgRing(s,p),tol:Math.max(SG.minC,C.R*SG.tolC),core:true};return{T:sgSeamPt(sgSeamDef(s,ph.i),ph.t),tol:Math.max(SG.minS,C.R*SG.tolS),i:ph.i}}
// the cut (host; for a guest inside runAs with their ship)
ruDig=function(p,P,s,dt){const rate=ruDigRate(P,s);if(!rate){ldSay(p,s.sz==='V'?'The '+RU_V+' takes a Heavy Miner\'s lasers.':'This miner can\'t cut it.',true);return}
  if(p.sgLock&&W.t<p.sgLock){ldSay(p,'Beam overheated: it comes back in a moment.',true);sgTell(p,s,false);return}
  const need=LOAD.ml.e*dt;if(p.energy<need){ldSay(p,'Mining laser: not enough reactor energy.');return}p.energy-=need;
  const G=sgTarget(s,p,s.dig),ad=sgAimDist(p,G.T),on=ad<=G.tol,near=!on&&!G.core&&ad<=G.tol*SG.near;W.beams.push({src:p,x:G.T.x,y:G.T.y,z:G.T.z,ttl:.06,col:on?'#c8a8ff':'#ff9a7a',ml:1});
  const k=pkeyOf(P);s.by=k;p.sgHeat=p.sgHeat||0;
  if(G.core){if(!s.coreAt){s.coreAt=1;s.hull0=p.hull;s.lastOn=W.t;flash('Core cut: keep the crosshair in the ring as it circles, and don\'t get hit.')}
    if(s.core==='ok'&&s.lastOn&&W.t-s.lastOn>SG.gap)ruCrack(s,'the beam came off it');if(on)s.lastOn=W.t}
  if(on){p.sgHeat=Math.max(0,p.sgHeat-SG.heatDn*dt);if(s.dig<.99)s.dig=Math.min(.99,s.dig+rate*dt)}
  else if(near){if(s.dig<.99)s.dig=Math.min(.99,s.dig+rate*SG.nearK*dt)}
  else if(!G.core){p.sgHeat+=SG.heatUp*dt;if(p.sgHeat>=100){p.sgHeat=60;p.sgLock=W.t+SG.lock;ldSay(p,'Off the seam too long: the beam overheated.',true)}}
  if(s.coreAt&&s.core==='ok'&&p.hull<s.hull0-Math.max(.5,((p.st&&p.st.hull)||100)*SG.hit))ruCrack(s,'the miner took a hit');
  sgTell(p,s,on);
  if(s.dig>=.99)ruRecover(p,P,s);
  else if(typeof digNeed==='function'&&digNeed(s)>digRoom(P,p)){ldSay(p,`${ruName(s)}: ${Math.floor(s.dig*100)}% · hold too small: it needs ${digNeed(s)} t free, you have ${digRoom(P,p)} t. Empty your hold or bring a bigger miner.`,true);return}
  else ldSay(p,G.core?`${ruName(s)}: ${Math.floor(s.dig*100)}% · core cut${s.core==='ok'?(on?' · in the ring':' · get back in the ring!'):' (cracked)'}`:`${ruName(s)}: ${Math.floor(s.dig*100)}% · seam ${G.i+1} of ${SG.n}${on?'':' · back on the seam\'s glowing head'}`,!on)}
// the server tells a guest how the cut stands
function sgTell(p,s,on){if(!p||!p.rp||!NET.host)return;if(W.t-(p.sgSent||-9)<(s.dig>=RU.core?.1:SG.send))return;p.sgSent=W.t;try{const c=Object.values(MP.cl).find(c=>c.pid===p.rp&&c.ready);if(c)send(c.L,{t:'rudg',id:s.id,d:s.dig,h:Math.round(p.sgHeat||0),on:on?1:0,c:s.core,lk:p.sgLock&&W.t<p.sgLock?1:0,a:sgAng(s)})}catch(e){}}
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='rudg'){RUDG[m.id]=Object.assign({},m,{at:performance.now()});try{const s=ruById(m.id);if(s){s.dig=Math.max(s.dig||0,+m.d||0);if(m.c)s.core=m.c}}catch(e){}return}return o.apply(this,arguments)}}
// the guest's own beam goes to the cut's head, not the middle
{const o=blPilotUpdate;blPilotUpdate=function(p,P,st,sec,dt){const r=o.apply(this,arguments);try{if(NET.cl&&p&&p.ruDig&&W.beams.length){const s=ruById(p.ruDig),b=W.beams[W.beams.length-1];if(s&&b&&b.src===p&&b.ml){const G=sgTarget(s,p,sgDig(s));b.x=G.T.x;b.y=G.T.y;b.z=G.T.z;b.col=sgAimDist(p,G.T)<=G.tol?'#c8a8ff':'#ff9a7a'}}}catch(e){}return r}}
function sgDig(s){const R=RUDG[s.id];return R&&performance.now()-R.at<2000?Math.max(+R.d||0,s.dig||0):(s.dig||0)}
// the HUD: the seams (done, the one you're on with its head, the rest faint) and the core ring
function sgSeg(c,A,B,col,w,dash){const a=Object.assign({},proj(A.x,A.y,A.z)),b=Object.assign({},proj(B.x,B.y,B.z));if(a.behind||b.behind)return;c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();c.setLineDash([])}
function sgArc(c,def,t0,t1,col,w,dash){const N=14;let prev=null;for(let j=0;j<=N;j++){const t=t0+(t1-t0)*j/N,P=sgSeamPt(def,t);if(prev)sgSeg(c,prev,P,col,w,dash);prev=P}}
function sgCircle(c,T,r,col,w){const a=Object.assign({},proj(T.x,T.y,T.z));if(a.behind)return null;const rr=Math.max(6,projR(a.d,r));c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(a.x,a.y,rr,0,TAU);c.stroke();return a}
{const o=drawOverlay;drawOverlay=function(){const r=o.apply(this,arguments);try{const c=octx,p=W&&W.player,P=S&&S.player;if(!c||!p||!P||P.docked||W.dead||LR||!blHull(P.cls)||mtoolOf(P)!=='mlaser')return r;
  const s=ruTarget(p);if(!s||s.spent)return r;const dig=sgDig(s),ph=sgPhase(dig),G=sgTarget(s,p,dig),on=sgAimDist(p,G.T)<=G.tol;c.save();
  for(let i=0;i<SG.n;i++){const def=sgSeamDef(s,i);if(ph.core||i<ph.i)sgArc(c,def,0,1,'rgba(127,227,160,.55)',2);else if(i===ph.i){sgArc(c,def,0,ph.t,'rgba(127,227,160,.7)',3);sgArc(c,def,ph.t,1,'rgba(255,214,120,.95)',3)}else sgArc(c,def,0,1,'rgba(255,214,120,.22)',1.5,[5,6])}
  const a=sgCircle(c,G.T,G.tol,on?'rgba(127,227,160,.95)':'rgba(255,140,110,.95)',2.5);
  const R=RUDG[s.id],heat=R&&performance.now()-R.at<2000?R.h:(p.sgHeat||0),lk=R&&performance.now()-R.at<2000?R.lk:(p.sgLock&&W.t<p.sgLock);
  c.font='600 12px "JetBrains Mono",monospace';c.textAlign='center';c.fillStyle=on?'rgba(127,227,160,.95)':'rgba(255,200,140,.95)';
  c.fillText(lk?'BEAM OVERHEATED':ph.core?`CORE CUT ${Math.floor(dig*100)}% · keep the crosshair in the ring`:`SEAM ${ph.i+1}/${SG.n} · ${Math.floor(dig*100)}% · follow the glowing head${heat>1?` · heat ${Math.round(heat)}%`:''}`,VW/2,VH/2-86);
  c.restore()}catch(e){console.error(e)}return r}}
