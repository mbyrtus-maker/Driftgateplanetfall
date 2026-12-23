// ==== A corvette's crew walk its bridge, and the pilot sees them (Matt, 23 Dec 2026; the persistent test copy only)
// Matt, after crews came in (1880_cvjoincrew.js): "Joined pilot is in my gunner seat", "he can change seats but he can't walk
// around.", "And I can't see him as a crew member". A crew member could only sit at a seat's gun or ride along, and the pilot's
// bridge walk (583_cvbridge.js) labelled every seat "AI gunner", whoever sat there.
//  - Crew stand up: aboard a pilot's corvette as crew, the leave-seat key (the same one the pilot stands up from the helm
//    with) puts you on the bridge's deck, beside your seat. W A S D walk, the mouse looks, F at a free gunner's seat sits you
//    there (its AI gunner stands aside again), the leave-seat key sits you in the first free seat. The helm and the module
//    console stay the pilot's. While you walk, your seat's AI gunner works it.
//  - Each screen draws the others: the crew walking (their names over them) on the pilot's bridge, and the pilot walking on
//    the crew's. A seat a crew member holds says their name, not "AI gunner"; the pilot's own seat says theirs on the crew's.
//  - The deck is drawn on the crew's screen from the pilot's own corvette: the server sends its fit, and while the crew's
//    screen draws, the corvette stands in for the crew's own ship (their ship is put away aboard, as it was).
//  - Walking positions go through the server about 8 times a second; nothing is saved.
const CVCW={hz:8,stale:1500,lerp:10,moveV:.35,stand:1.15,liv:{}};
// (while this screen draws as the corvette's pilot, cvcwAs, S.player is the pilot's fit, so the crew's state is kept aside)
function cvcwC(){return CVCW.as||(typeof cvjcMine==='function'?cvjcMine():null)}
// the crew's screen: walking, with the corvette and its fit in hand
function cvcwOn(){const C=cvcwC();return C&&C.wk&&(MP.cvcfit||{})[C.id]&&cvjcEnt()?C:null}
function cvcwProxy(C){const F=MP.cvcfit[C.id],R=S.player,X=Object.create(R);for(const k in R)if(/^cv/.test(k))X[k]=undefined;Object.assign(X,F,{cls:'corvette',docked:null,name:C.name||F.name||''});return X}
function cvcwFac(C){const F=(MP.cvcfit||{})[C.id]||{};return F.unb?'pirate':F.faction}
// draw (or move the camera) as the pilot of the corvette: S.player is its fit, W.player its ship, W.cvBr this crew member's walk
function cvcwAs(C,fn){const sp=S.player,wp=W.player,wb=W.cvBr,wg=W.gunseat,su=S.unb,e=cvjcEnt(),ip=e.isPlayer,al=wp&&wp.alive,F=MP.cvcfit[C.id];
  const was=CVCW.as;CVCW.as=C;S.player=C.px||(C.px=cvcwProxy(C));W.player=e;W.cvBr=C.wk;W.gunseat=null;S.unb=!!F.unb;e.isPlayer=true;if(wp)wp.alive=false;
  try{return fn()}finally{CVCW.as=was;S.player=sp;W.player=wp;W.cvBr=wb;W.gunseat=wg;S.unb=su;e.isPlayer=ip;if(wp)wp.alive=al}}
function cvcwStart(){const C=cvcwC();if(!C||C.wk)return false;if(!(MP.cvcfit||{})[C.id]||!cvjcEnt()){flash('The deck is not ready yet: try again in a moment.',true);return true}
  let x=0,z=3.2,yaw=Math.PI;const s=C.i>=0&&CVSC.seats.find(q=>q.i===C.i);if(s){x=s.x-Math.sin(s.yaw)*CVCW.stand;z=s.z-Math.cos(s.yaw)*CVCW.stand;yaw=s.yaw+Math.PI}
  if(C.i>=0)netSend({t:'cvcrew',i:-1});C.i=-1;C.px=null;C.wk={x,z,yaw,pitch:0,keys:{},bob:0,crew:1};C.wkT=0;cam.snap=true;SFX.clunk&&SFX.clunk();
  try{const g=$('gl');if(g&&g.requestPointerLock&&!document.pointerLockElement)g.requestPointerLock()}catch(e){}
  flash(`You stand up on ${C.name?C.name+"'s":'the'} bridge. W A S D walk, the mouse looks, ${kb('act')} at a free gunner's seat sits you there, ${kb('cvleave')} takes the first free seat. Esc frees the cursor.`);return true}
function cvcwStop(C,quiet){C=C||MP.cvcs;if(!C||!C.wk)return;C.wk=null;C.px=null;try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}cam.snap=true;try{const h=$('hud');if(h)h.classList.remove('cvdeck')}catch(e){}
  try{if(MP.host&&MP.host.open)netSend({t:'cvcw',off:1})}catch(e){}if(!quiet&&SFX.clunk)SFX.clunk()}
// the stations the crew can use: the helm, the console, and the socket stations
function cvcwStations(C){return cvcwAs(C,()=>cvBrStations(S.player)).filter(s=>s.id==='helm'||s.id==='con'||(typeof s.id==='string'&&s.id[0]==='s'&&typeof s.i==='number')||(typeof s.id==='string'&&s.id.startsWith('up_')))}
function cvcwNear(C,L){const B=C.wk;let best=null,bd=CVBR.use;for(const s of L){const d=Math.hypot(s.x-B.x,s.z-B.z);if(d<bd){bd=d;best=s}}return best}
function cvcwHolder(C,i){const s=(C.seats||[]).find(q=>q[0]===i);return s&&s[3]?s[3]:''}
function cvcwUse(C){if(C.wk&&C.wk.climb)return;const s=cvcwNear(C,cvcwStations(C));if(!s)return;const who=C.name||'the pilot';
  if(s.id==='up_lad'){cvcwClimb(C.wk,1);return}if(s.id==='up_dn'){cvcwClimb(C.wk,0);return}
  if(s.id==='up_desk'){flash(`The captain's desk is ${who}'s.`);return}if(s.id==='up_bed'){flash(`${who}'s own berth, made up and quiet.`);return}
  if(s.id==='up_win'){flash('You sit on the window seat. The bow runs out below you, and the stars wheel slowly past.');return}
  if(s.id==='up_bunk'){flash('The crew\'s bunks: ten berths, two to a frame, with lockers by the hatch and the door.');return}
  if(s.id==='helm'){flash(`The helm is ${who}'s: only the corvette's pilot flies it.`);return}
  if(s.id==='con'){flash(`The module console is ${who}'s to run.`);return}
  if(!s.seat){flash(`${s.name}: ${who} runs it from the module console.`);return}
  const h=cvcwHolder(C,s.i);if(h){flash(`${h} is in that seat.`,true);return}netSend({t:'cvcrew',i:s.i})}
// keys, mouse and look while the crew walk (before the seat's and the game's own)
addEventListener('keydown',ev=>{const C=cvcwC();if(!C||!running)return;const t=ev.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'))return;
  try{if(!C.wk){if(!ev.repeat&&keyOf(ev.code)==='Minus'&&performance.now()-(C.t||0)>300&&cvcwStart()){ev.stopImmediatePropagation();ev.preventDefault()}return}
    C.wk.keys[ev.code]=true;
    if(!ev.repeat){if(keyOf(ev.code)==='Minus'){netSend({t:'cvcrew',next:1});flash('You sit back down.');cvcwStop(C,true)}else if(ev.code===keyPh('act'))cvcwUse(C)}}catch(err){console.error(err)}
  if(!['F11','Tab'].includes(ev.code)){ev.stopImmediatePropagation();ev.preventDefault()}},true);
addEventListener('keyup',ev=>{const C=cvcwC();if(C&&C.wk){C.wk.keys[ev.code]=false;ev.stopImmediatePropagation()}},true);
addEventListener('mousemove',ev=>{const C=cvcwC(),B=C&&C.wk;if(!B)return;const k=.0024,m=document.pointerLockElement?1:1.4;B.yaw-=(ev.movementX||0)*k*m;B.pitch=clamp(B.pitch-(ev.movementY||0)*k*m,-1.2,1.2);ev.stopImmediatePropagation()},true);
addEventListener('mousedown',ev=>{const C=cvcwC();if(!C||!C.wk)return;const g=$('gl');if(ev.target===g){try{if(!document.pointerLockElement&&g.requestPointerLock)g.requestPointerLock()}catch(e){}ev.stopImmediatePropagation();ev.preventDefault()}},true);
// each frame on this screen: walk the deck; say where you stand (the crew walking, or the pilot walking with crew aboard), by the
// clock rather than the game's frame time, so a slow frame rate never lets the others' copy go stale
function cvcwSend(B,dt,hold){const now=performance.now();if(now-(B.sAt||0)<1000/CVCW.hz)return;B.sAt=now;if(!MP.host||!MP.host.open)return;const r2=v=>Math.round(v*100)/100;netSend({t:'cvcw',x:r2(B.x),z:r2(B.z),yaw:r2(B.yaw),lv:B.lv?1:0,mv:hold?0:1})}
// the ladder, as 1450_cvupdeck.js climbs the pilot: to its foot, up (or down) the rungs, a turn and a step off
function cvcwClimb(B,up){if(!B||B.climb||(typeof CVUP!=='undefined'&&CVUP.off))return;B.climb={up,t:0,x:B.x,z:B.z,yaw:B.yaw};try{SFX.clunk()}catch(e){}}
function cvcwClimbStep(B,dt){const C=B.climb,U=CVUP,sm=t=>t*t*(3-2*t),ld=[U.hx,U.hz+.15],top=[U.hx,-2.15],bot=[U.hx,-2.55];
  C.t=Math.min(1,C.t+dt/U.climb);const t=C.t,a=sm(clamp(t/.18,0,1)),b=sm(clamp((t-.18)/.64,0,1)),c=sm(clamp((t-.82)/.18,0,1)),turn=(y0,y1,k)=>{let d=((y1-y0)%TAU+TAU*1.5)%TAU-Math.PI;return y0+d*k};
  const end=C.up?top:bot;B.x=t<.82?C.x+(ld[0]-C.x)*a:ld[0]+(end[0]-ld[0])*c;B.z=t<.82?C.z+(ld[1]-C.z)*a:ld[1]+(end[1]-ld[1])*c;B.cy=U.y*(C.up?b:1-b);
  B.yaw=t<.82?turn(C.yaw,Math.PI,a):C.up?turn(Math.PI,0,c):Math.PI;B.pitch=(B.pitch||0)*(1-Math.min(1,dt*4));
  if(t>=1){B.lv=C.up?1:0;B.cy=C.up?U.y:0;B.climb=null;flash(C.up?'The crew deck. The bunks run aft, the captain\'s quarters are through the door forward. F at the ladder climbs down.':'Back on the bridge.')}}
function cvcwWalk(C,dt){const B=C.wk;if(B.climb){cvcwClimbStep(B,dt);cvcwSend(B,dt,false);return}const K=B.keys,f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0),s=(K.KeyD?1:0)-(K.KeyA?1:0);
  if(K.ArrowLeft)B.yaw+=1.8*dt;if(K.ArrowRight)B.yaw-=1.8*dt;const sy=Math.sin(B.yaw),cy=Math.cos(B.yaw),v=CVBR.walk*dt*((f&&s)?.71:1);
  let nx=B.x+(sy*f-cy*s)*v,nz=B.z+(cy*f+sy*s)*v;{const q=cvBrWalkOK(B,nx,nz);nx=q[0];nz=q[1]}
  const fac=cvcwFac(C);let L=CVBR.solid;try{L=cvcwAs(C,()=>cvBrSolids(fac))}catch(e){}
  for(const[x0,z0,hw,hd]of L){const hw2=hw+CVBR.body,hd2=hd+CVBR.body;if(Math.abs(nx-x0)<hw2&&Math.abs(nz-z0)<hd2){if(Math.abs(B.x-x0)>=hw2)nx=B.x;else nz=B.z}}
  const mv=Math.hypot(nx-B.x,nz-B.z)>0;if(mv)B.bob=(B.bob||0)+dt*8;B.x=nx;B.z=nz;cvcwSend(B,dt,!mv)}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(W!==LW||!NET.cl)return r;const C=cvcwC();
    if(C&&C.wk){if(cvcwOn())cvcwWalk(C,dt);return r}
    if(MP.cvcs&&MP.cvcs.wk&&!C)cvcwStop(MP.cvcs,true);
    const B=W.cvBr,K=MP.cvcls;if(B&&!C&&S.player.cls==='corvette'&&K&&K.L&&K.L.length){const was=B._cwx!=null&&(Math.abs(B._cwx-B.x)+Math.abs(B._cwz-B.z)>.002);B._cwx=B.x;B._cwz=B.z;cvcwSend(B,dt,!was)}}catch(err){if(!CVCW.err){CVCW.err=String(err&&err.stack||err).slice(0,400);console.error(err)}}return r},'2042_cvcrewwalk');}
// the camera and the deck as the pilot's own walk draws them
{const o=updateCamera;updateCamera=function(dt){const C=cvcwOn();if(!C)return o.apply(this,arguments);return cvcwAs(C,()=>o.apply(this,arguments))}}
{const o=draw3D;draw3D=function(){const C=cvcwOn();if(!C)return o.apply(this,arguments);return cvcwAs(C,()=>o.apply(this,arguments))}}
// the overlay while the crew walk: station names, who sits where, the prompt
{const o=drawOverlay;drawOverlay=function(){const C=cvcwOn();if(!C){const r=o.apply(this,arguments);try{if(W&&W.cvBr&&!cvcwC())cvcwNames(W.player,W.cvBr)}catch(e){}return r}
  try{const h=$('hud');if(h)h.classList.add('cvdeck');const p=cvjcEnt(),B=C.wk,c=octx;c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,VW,VH);const L=cvcwStations(C),near=cvcwNear(C,L),oo=cvcwAs(C,()=>cvBrOff());
    c.textAlign='center';for(const s of L){qRot(p.q,s.x+oo[0],1.55+oo[1]+(B.cy||0),s.z+oo[2],_u);const P2=proj(p.x+_u.x,p.y+_u.y,p.z+_u.z);if(P2.behind)continue;const on=near===s;
      c.font=`700 ${on?14:12}px "Saira Semi Condensed",sans-serif`;c.fillStyle=on?'#f0b24a':'rgba(220,228,240,.8)';c.fillText(s.name.toUpperCase(),P2.x,P2.y);c.font='500 11px "Saira Semi Condensed",sans-serif';c.fillStyle='rgba(200,210,225,.7)';c.fillText(String(s.sub||''),P2.x,P2.y+14)}
    cvcwNames(p,B,oo);const who=C.name||'the pilot';let tip;
    if(!near)tip=`W A S D walk · the mouse looks (Esc frees the cursor) · ${kb('act')} at a free gunner's seat sits you there · ${kb('cvleave')} takes the first free seat`;
    else if(near.id==='helm')tip=`The helm is ${who}'s`;else if(near.id==='con')tip=`The module console is ${who}'s`;else if(!near.seat)tip=`${near.name}: run from the module console`;
    else{const h=cvcwHolder(C,near.i);tip=h?`${h} is at the ${near.name}`:`${kb('act')} — sit at the ${near.name}`}
    c.fillStyle='rgba(240,240,240,.8)';c.fillRect(VW/2-1.5,VH/2-1.5,3,3);c.font='600 13px "Saira Semi Condensed",sans-serif';c.fillStyle='#f0b24a';c.fillText(tip,VW/2,VH*.82);
    c.font='500 12px "Saira Semi Condensed",sans-serif';c.fillStyle='rgba(207,214,228,.85)';c.fillText(`Crew aboard ${C.name?C.name+"'s":'the'} corvette · hull ${Math.round(p.hull/p.st.hull*100)}% · shield ${Math.round(p.shield/(p.st.sCap||1)*100)}%`,VW/2,VH*.82+18)}catch(err){if(!CVCW.oerr)CVCW.oerr=console.error(err)||1}}}
// ---- the others walking the deck: the server's list, eased between updates
function cvcwApply(m){MP.cvwk=MP.cvwk||{id:null,at:0,P:{}};const K=MP.cvwk;if(K.id!==m.id){K.id=m.id;K.P={}}K.at=performance.now();const seen={};
  for(const r of m.P||[]){const[pid,name,x,z,yaw,lv,mv]=r;if(![x,z,yaw].every(v=>typeof v==='number'&&isFinite(v)))continue;seen[pid]=1;let n=K.P[pid];
    if(!n)n=K.P[pid]={pid,x,z,yaw,ph:(prHash('cvcw'+pid)%100)/16};n.tx=x;n.tz=z;n.tyaw=yaw;n.lv=lv?1:0;n.mv=!!mv;n.name=String(name||'pilot');n.at=K.at}
  for(const pid in K.P)if(!seen[pid])delete K.P[pid]}
function cvcwPeers(lv){const K=MP.cvwk;if(!K||performance.now()-K.at>CVCW.stale)return[];const C=cvcwC();if(C&&K.id!==C.id)return[];return Object.values(K.P).filter(n=>(n.lv||0)===(lv||0))}
function cvcwEase(dt){const K=MP.cvwk;if(!K)return;const k=Math.min(1,dt*CVCW.lerp);for(const n of Object.values(K.P)){const ox=n.x,oz=n.z;n.x+=(n.tx-n.x)*k;n.z+=(n.tz-n.z)*k;n.yaw+=Math.atan2(Math.sin(n.tyaw-n.yaw),Math.cos(n.tyaw-n.yaw))*k;
    const v=dt>0?Math.hypot(n.x-ox,n.z-oz)/dt:0;n.walk=v>CVCW.moveV||Math.hypot(n.tx-n.x,n.tz-n.z)>.2}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(W===LW&&NET.cl)cvcwEase(dt)}catch(e){}return r},'2042_cvcrewwalk');}
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='cvcw'){try{cvcwApply(m)}catch(e){}return}if(m&&m.t==='cvcfit'){try{MP.cvcfit=MP.cvcfit||{};MP.cvcfit[m.id]=m.fit||{};if(MP.cvcs)MP.cvcs.px=null}catch(e){}return}
  const r=o.apply(this,arguments);try{if(m&&m.t==='cvcst'){const C=MP.cvcs;if(C&&C.wk&&C.i>=0)cvcwStop(C,true)}}catch(e){}return r}}
// each pilot in their own Character look (1853_charlook.js), or a pilot's flight suit when they never picked one
function cvcwFig(pid){const k=typeof lkOf==='function'?lkOf(pid):null,key=pid+'|'+(k?lkSig(k):'');const C=CVCW.liv;
  if(!C[key]){const vi=(prHash('cvcwl'+pid)&6)|1,F={L:iwLivery('company','pilot',vi),ph:(prHash('cvcwp'+pid)%60)/10};if(k)try{lkDress(F,k)}catch(e){}
    C[key]={F,b:k?(k.g==='f'?1:0):prHash('cvcwb'+pid)&1}}return C[key]}
// who sits at a station on this screen: a crew member in their seat; on a crew member's screen the pilot too, at a gunner's
// seat or at the helm (while not up and walking)
function cvcwPid(name){const r=(MP.roster||[]).find(q=>String(q[1]||'')===String(name));return r?String(r[0]):null}
function cvcwHeld(){const out={},C=cvcwC();
  if(C&&C.wk){let own=false;for(const s of C.seats||[]){if(!s[3])continue;const pid=s[3]===C.name?C.own:cvcwPid(s[3]);if(pid){out['s'+s[0]]=pid;if(pid===C.own)own=true}}
    if(!own&&!cvcwPeers(0).concat(cvcwPeers(1)).some(n=>n.pid===C.own))out.helm=C.own}
  else if(MP.cvcls&&S.player.cls==='corvette')for(const[pid,,i]of MP.cvcls.L||[])if(i>=0)out['s'+i]=pid;
  return out}
// the seated crew of 1790_cvseatcrew.js leave those seats to us
{const o=cvscSeats;cvscSeats=function(){const L=o.apply(this,arguments);CVCW.sat=[];try{if(!NET.cl)return L;const H=cvcwHeld();
    return L.filter(c=>{const k=c.s.id==='helm'?'helm':'s'+c.s.i,pid=H[k];if(!pid)return true;CVCW.sat.push({s:c.s,kind:c.kind,pid});return false})}catch(e){return L}}}
// standing, walking and seated pilots on the deck, drawn as 1790_cvseatcrew.js draws the seated crew
function cvcwDraw(){const B=W.cvBr,p=W.player;if(!B||!p||typeof WKLOOK==='undefined'||!WKLOOK.on||!WKP.ready||WKP.err)return;
  const L=cvcwPeers(B.lv),St=!B.lv&&typeof cvscOn==='function'&&cvscOn()?CVCW.sat||[]:[];if(!L.length&&!St.length)return;
  const m=cvBrMesh(S.player),oo=cvBrOff();qRot(p.q,oo[0],oo[1],oo[2],_u);const BM=new Float32Array(16);mModel(BM,p.x+_u.x,p.y+_u.y,p.z+_u.z,p.q,1,1,1);
  qRot(p.q,.2,1,-.28,_u);const l=hyp(_u.x,_u.y,_u.z);G.uniform3f(PM.u.uL,_u.x/l,_u.y/l,_u.z/l);G.uniform3fv(PM.u.uSun,m.sun||BR_SUN);G.uniform3fv(PM.u.uAmb,m.amb||BR_AMB);
  const g=wpInit(),P=g.P,t=W.t||0,vals={};G.useProgram(PM.p);for(const k of g.sync)vals[k]=G.getUniform(PM.p,PM.u[k]);
  G.useProgram(P.p);for(const k of g.sync){const v=vals[k];if(v==null)continue;if(k==='uVP')G.uniformMatrix4fv(P.u.uVP,false,v);else if(typeof v==='number')G.uniform1f(P.u[k],v);else if(v.length===4)G.uniform4fv(P.u[k],v);else G.uniform3fv(P.u[k],v)}
  if(P.u.uTx)G.uniform4f(P.u.uTx,0,0,0,0);G.uniform3fv(P.u.uEm,ZERO3);G.uniform1f(P.u.uA,1);G.uniform3fv(P.u.uTint,ONE3);
  for(let i=0;i<5;i++)G.enableVertexAttribArray(i);
  const hi=WKP.H.bones.indexOf('Head'),hl=[],one=(bd,F,Sk,x,y,z,yaw)=>{mModel(_cscT,x,y,z,qAxis(0,1,0,yaw,_cscQ),WKP.slim,1,WKP.slim);wpM(_cscM,BM,_cscT);
      if(hi>=0&&wpHelm(F.L))hl.push({F,bd,M:new Float32Array(_cscM),Sh:new Float32Array(Sk.subarray(hi*16,hi*16+16))});
      G.uniformMatrix4fv(P.u.uM,false,_cscM);G.uniformMatrix4fv(P.u['uBn[0]']||P.u.uBn,false,Sk);G.uniform3fv(P.u['uPal[0]']||P.u.uPal,wpPal(F,g.pal));
      G.bindBuffer(G.ARRAY_BUFFER,bd.p);G.vertexAttribPointer(0,3,G.FLOAT,false,0,0);G.bindBuffer(G.ARRAY_BUFFER,bd.nn);G.vertexAttribPointer(1,3,G.FLOAT,false,0,0);G.bindBuffer(G.ARRAY_BUFFER,bd.j);G.vertexAttribPointer(2,4,G.UNSIGNED_BYTE,false,0,0);
      G.bindBuffer(G.ARRAY_BUFFER,bd.w);G.vertexAttribPointer(3,4,G.UNSIGNED_BYTE,true,0,0);G.bindBuffer(G.ARRAY_BUFFER,bd.r);G.vertexAttribPointer(4,1,G.UNSIGNED_BYTE,false,0,0);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,bd.ib);
      for(const pt of wpParts(F.L)){const r=bd.b.parts[pt];if(r&&r[1])G.drawElements(G.TRIANGLES,r[1],G.UNSIGNED_SHORT,r[0]*2)}};
  try{const up=typeof CVUP!=='undefined'?CVUP.y:3.4;
    for(const n of L){const X=cvcwFig(n.pid),F=X.F,bd=g.B[X.b],clip={c:n.walk?'Walk_Loop':'Idle_Loop',t:t+F.ph,loop:true};one(bd,F,wpPose(bd,clip,null,1,null),n.x,n.lv?up:0,n.z,n.yaw)}
    for(const{s,kind,pid}of St){const X=cvcwFig(pid),F=X.F,bd=g.B[X.b],ph=F.ph,clip={c:'Sitting_Idle_Loop',t:t+ph*3,loop:true},R=[0,CVSC.y,CVSC.fwd],
        Sk=wpPose(bd,clip,null,1,cvscIK(bd,clip,R,kind,ph,t));wpFingers(bd,Sk,kind==='keys'?.3:.85,kind==='keys'?.3:.85);
      one(bd,F,Sk,s.x+Math.sin(s.yaw)*CVSC.fwd,CVSC.y,s.z+Math.cos(s.yaw)*CVSC.fwd,s.yaw)}}
  catch(e){WKP.err++;console.error('corvette crew walking',e)}
  finally{G.disableVertexAttribArray(4);G.disableVertexAttribArray(3);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,null);curMesh=null;G.useProgram(PM.p)}
  // their helmets, on the head bone, as 895_walkpeople.js puts them on
  if(hl.length)try{useMesh();if(PM.u.uTx)G.uniform4f(PM.u.uTx,0,0,0,0);for(const e of hl){const Wh=e.bd.W.Head,Mh=iwSuit(e.F.L);if(!Wh||!Mh||!Mh.head)continue;
      wpM(_wpL,e.M,e.Sh);mModel(_wpM2,Wh[0],Wh[1]-WKP.headY-.02,Wh[2],q0(),WKP.helm,WKP.helm,WKP.helm);wpM(MM,_wpL,_wpM2);drawMesh(Mh.head,MM,e.F.tint||ONE3)}}
    catch(e){if(!CVCW.herr)CVCW.herr=console.error(e)||1}}
{const o=drawWorks;drawWorks=function(t){const r=o.apply(this,arguments);try{if(NET.cl&&W&&W.cvBr&&!W.cvSeat&&!(typeof RGX!=='undefined'&&RGX.srv)){cvcwDraw();useMesh()}}catch(err){if(!CVCW.derr)CVCW.derr=console.error(err)||1}return r}}
// their names over their heads
function cvcwNames(p,B,oo){const L=cvcwPeers(B&&B.lv);if(!L.length||!p)return;oo=oo||cvBrOff();const c=octx;c.textAlign='center';
  for(const n of L){qRot(p.q,n.x+oo[0],2.05+oo[1]+(B.cy||0),n.z+oo[2],_u);const P2=proj(p.x+_u.x,p.y+_u.y,p.z+_u.z);if(P2.behind)continue;c.font='700 12px "Saira Semi Condensed",sans-serif';c.fillStyle='#9fe0ff';c.fillText(n.name,P2.x,P2.y)}}
// ---- who sits where: a seat a crew member (or, on the crew's screen, the pilot) holds says their name
{const o=cvBrStations;cvBrStations=function(P){const L=o.apply(this,arguments);try{if(!NET.cl)return L;const C=cvcwC(),held={};
    if(C&&C.wk){for(const s of C.seats||[])if(s[3])held[s[0]]=s[3]}else if(MP.cvcls&&S.player.cls==='corvette')for(const[pid,name,i]of MP.cvcls.L||[])if(i>=0)held[i]=name;
    for(const s of L){if(typeof s.id!=='string'||s.id[0]!=='s'||typeof s.i!=='number'||!held[s.i]||typeof s.sub!=='string')continue;s.sub=`${held[s.i]} · `+s.sub.replace(/^AI (gunner|crew) · /,'')}
    if(C&&C.wk){const h=L.find(s=>s.id==='helm'),pw=cvcwPeers(0).some(n=>n.pid===C.own)||Object.values(held).includes(C.name);if(h)h.sub=pw?'AI pilot holding course':`${C.name||'the pilot'} at the helm`}}catch(e){}return L}}

// ---- the server: the pilot's fit for the crew's deck, seats taken from the deck, and where everyone walks
function cvcwFit(O){const F={};for(const k of['faction','sworn','cvm','cvo','cvo2','cvb','cva','cvs','cvr','cvHold','cvTenOff','unb','name'])if(O[k]!==undefined)F[k]=O[k];return F}
{const o=cvjcTell;cvjcTell=function(own){const r=o.apply(this,arguments);try{const O=S.pilots[own];if(!O)return r;CVCW.fs=CVCW.fs||{};const fit=cvcwFit(O),s=JSON.stringify(fit);
    for(const[pid]of cvjcCrewOf(own)){const k=pid+'|'+own;if(CVCW.fs[k]===s)continue;CVCW.fs[k]=s;cvjcSend(pid,{t:'cvcfit',id:'p_'+own,fit})}}catch(err){console.error(err)}return r}}
// a crew member boarding afresh gets the fit again (their screen may have been reloaded)
{const o=cvjcBoard;cvjcBoard=function(pid,own){if(CVCW.fs)delete CVCW.fs[pid+'|'+own];return o.apply(this,arguments)}}
function cvcwGroup(own){return[own].concat(cvjcCrewOf(own).map(x=>x[0]))}
function cvcwRelay(own){const now=performance.now(),Wk=MP.cvwalk||{};for(const q of cvcwGroup(own)){const P=[];for(const pid in Wk){const w=Wk[pid];if(pid===q||w.own!==own)continue;
      if(now-w.at>CVCW.stale){delete Wk[pid];continue}const R=MP.cvcrew&&MP.cvcrew[pid];if(pid!==own&&!(R&&R.own===own&&R.i<0)){delete Wk[pid];continue}P.push([pid,(S.pilots[pid]||{}).name||'pilot',w.x,w.z,w.yaw,w.lv,w.mv])}
    cvjcSend(q,{t:'cvcw',id:'p_'+own,P})}}
function cvcwHost(pid,m){const P=S.pilots[pid];if(!P)return;const R=MP.cvcrew&&MP.cvcrew[pid];const own=R?R.own:(P.cls==='corvette'&&!P.docked?pid:null);if(!own)return;MP.cvwalk=MP.cvwalk||{};
  const n=v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<50;
  if(m.off||!n(m.x)||!n(m.z)||(R&&R.i>=0)){delete MP.cvwalk[pid]}else MP.cvwalk[pid]={own,x:clamp(m.x,-8,8),z:clamp(m.z,-10,10),yaw:n(m.yaw)?m.yaw:0,lv:m.lv?1:0,mv:m.mv?1:0,at:performance.now()};
  cvcwRelay(own)}
{const o=hostRecv;hostRecv=function(L,m){if(m&&(m.t==='cvcw'||(m.t==='cvcrew'&&'i' in m))){try{const c=MP.cl[L.peer],pid=c&&c.ready&&c.pid;if(!pid)return;
      if(m.t==='cvcw'){cvcwHost(pid,m);return}
      const R=MP.cvcrew&&MP.cvcrew[pid],O=R&&S.pilots[R.own];if(!R||!O)return;const i=Math.round(+m.i);
      if(!(i>=0)){R.i=-1}else if(cvSeatable(O,i)){const t=cvjcTaken(R.own,i,pid);if(t)netMsg(pid,'flash',`${t==='owner'?(O.name||'The pilot'):((S.pilots[t]||{}).name||'Crew')} is in that seat.`,true);else{R.i=i;if(MP.cvwalk){delete MP.cvwalk[pid];cvcwRelay(R.own)}}}
      cvjcTell(R.own)}catch(err){console.error(err)}return}
  return o.apply(this,arguments)}}
// the act key reaching the game while the crew walk (a key sent to the window itself) uses a station, never launches you
{const o=actPress;actPress=function(){const C=cvcwC();if(C&&C.wk){try{cvcwUse(C)}catch(e){}return}return o.apply(this,arguments)}}
