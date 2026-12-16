// ============================================================ The AI pilot flies your corvette and your capitals (Matt, 16 Dec 2026)
// Matt: "when I'm walking around my corvette, unless I have autopilot on, the AI doesn't actually fly the corvette", then "Build
// all three please" (hand-off, orders, combat) and "This will apply to all Capital ships btw".
// Before: out of the corvette's helm (walking the bridge, 583_cvbridge.js, or in a gunner's seat, 571_cvcrew.js) the ship's turn
// and velocity were frozen each frame, so the "AI pilot" at the helm (1790_cvseatcrew.js) only coasted in a straight line; a
// capital whose commander stood up from the chair went to helm 'auto', which brakes to a stop.
// Now:
//  1. Hand-off. When you leave the corvette's helm the AI pilot carries on with what you were doing: the autopilot or a plotted
//     course is flown (through gates), a friendly ship you had targeted is followed, a ship in motion holds its course and speed
//     (stopping short of the system's edge), a ship at rest holds position. A capital's commander standing up from the chair
//     with the throttle open hands the helm to an AI helmsman who holds the heading at that throttle.
//  2. Orders. The corvette's bridge table (1796_cvtablemap.js) has an AI pilot section: Hold position, Hold course, Go to target,
//     Orbit target, Follow target, Dock (at the target or the nearest dock that takes you); click empty space on the table's map
//     to send the ship there. A capital's Helm tab gets the same (Hold position, Cruise ahead, Orbit the battery target, Follow a
//     friendly ship); Move by map click is the capital's Go to, as before.
//  3. Combat. A ship that goes for you (its AI has you as its target, or you take a hit with a hostile in reach) is fought: the
//     corvette circles it at about 750 m with it on the beam so the side and spine gunners bear, jinking; below 30% hull it breaks
//     away instead. It takes the attacker as your target if you have no hostile one, so the gunners take it first. When the
//     contacts are clear for 6 s the pilot goes back to its order. A capital closes to its battery or torpedo range and faces
//     the attacker (a carrier stands off at 3 km and lets its wings fight). You get an alert, repeated every 20 s while it
//     lasts (25 s for a capital), to come back to the helm.
// The corvette runs on the pilot's own screen (the guest flies their own ship and sends it, as at the helm); the capitals run on
// the host (the galaxy server), with orders sent as console actions ('aip:…', the Helm station). Persistent test copy only.
// See "The AI pilot flies your corvette and capitals" in PLANETFALL_DESIGN.md.
const AIPL={in:0,err:0,warnT:-99,R:750,clear:6,warnEvery:20};
function aiplOn(){return!!(W&&W.player&&(W.cvBr||W.cvSeat)&&S.player.cls==='corvette'&&!S.player.docked&&!W.dead&&W.player.alive)}
function aiplFoe(e){try{if(!e||e.type!=='ship'||!e.alive||e.isPlayer||e.rp)return false;if(hostile('player',e.side))return true;if(typeof hfMineFoe==='function'&&hfMineFoe(e))return true;return typeof akOutlaw==='function'&&akOutlaw(e)}catch(err){return false}}
function aiplName(r,kind){try{if(!r)return'target';if(kind==='gate'||r.type==='gate')return(DEF[r.to]?DEF[r.to].name:'the')+' gate';if(r.type==='ship')return shipLabel(r);if(r.type==='outpost')return r.o&&r.o.name||'the outpost';return r.name||(r.o&&r.o.name)||(kind==='ast'?'the rock':'target')}catch(e){return'target'}}
function aiplRad(r,kind){try{if(kind==='ast')return astR(r);if(r.st&&r.st.radius)return r.st.radius;if(r.type==='station')return r.r||260;return r.r||120}catch(e){return 150}}
function aiplAlive(A){const r=A.ref;if(!r)return false;if(A.kind==='ast'){const s=S.sectors[W.sid];return!!(s&&s.ast&&s.ast.includes(r))}if(r.type==='ship')return!!(r.alive&&W.ents.includes(r));if(r.type==='station')return W.stationEnt===r;if(r.type==='outpost')return W.outpostEnt===r;return true}
// what you were doing when you left the helm
function aiplHand(p){const P=S.player,T=W.tgt&&validTgt(W.tgt)?W.tgt:null;
  if(apOn)return{m:'auto'};
  if(P.route&&P.route!==W.sid){const g=routeNext();if(g){W.tgt={kind:'gate',ref:g};W.apSet=W.tgt;apOn=true;return{m:'auto'}}}
  if(T&&T.kind==='ship'&&!aiplFoe(T.ref))return{m:'follow',ref:T.ref,kind:'ship'};
  const v=hyp(p.vx,p.vy,p.vz);if(v>25)return{m:'cruise',d:[p.vx/v,p.vy/v,p.vz/v],s:v};return{m:'hold'}}
function aiplTxt(A){if(!A)return'holding course';const P=S.player;try{
  if(A.fight)return`evading ${aiplName(A.fight.ref)} · gunners engaging`;
  if(A.m==='auto'){const T=W.tgt;if(T&&T.kind==='gate'&&P.route&&P.route!==W.sid)return`flying the course to ${DEF[P.route].name}`;return`flying to ${aiplName(T&&T.ref,T&&T.kind)}`}
  if(A.m==='dock')return`docking at ${aiplName(A.ref,A.kind)}`;
  if(A.m==='cruise')return`holding course at ${Math.round(A.s)} m/s`;
  if(A.m==='goto')return`flying to the marked point · ${fmt(Math.round(d3(A.pt,W.player)))} m`;
  if(A.m==='follow')return`following ${aiplName(A.ref)}`;
  if(A.m==='orbit')return`orbiting ${aiplName(A.ref,A.kind)}`}catch(e){}
  return'holding position'}
// the nearest ship going for you: its AI has you as its target, or you were hit in the last 6 s and it is a hostile in reach
function aiplAttacker(p,A){const hit=A.hitT!=null&&W.t-A.hitT<6;let best=null,bs=2600;
  for(const e of W.ents){if(e.type!=='ship'||!e.alive||e===p||e.isPlayer||e.rp||e.role==='limpet')continue;const on=!!(e.ai&&e.ai.tgt===p);if(!on&&!hit)continue;if(!aiplFoe(e))continue;
    const s=d3(e,p)-(on?800:0);if(s<bs){bs=s;best=e}}
  if(!best&&A.fight&&A.fight.ref&&A.fight.ref.alive&&W.ents.includes(A.fight.ref)&&d3(A.fight.ref,p)<2600&&W.t-A.fight.last<AIPL.clear)return null;
  return best}
function aiplWarn(foe){AIPL.warnT=W.t;try{SFX.warn&&SFX.warn()}catch(e){}flash(`Under attack by ${aiplName(foe)}: your AI pilot is evading and the gunners are on it. ${kb('cvleave')} takes the helm.`,true)}
function aiplFight(p,foe,dt){const low=p.hull/(p.st.hull||1)<.3;let rx=p.x-foe.x,ry=p.y-foe.y,rz=p.z-foe.z;const d=hyp(rx,ry,rz)||1;rx/=d;ry/=d;rz/=d;
  const j=Math.sin(W.t*1.7)*.28;
  if(low){steer(p,p.x+rx*3000,p.y+ry*3000+j*600,p.z+rz*3000,dt,false,1);faceDir(p,rx,ry+j,rz,dt);p.thrusting=true;return}
  // the tangent round the attacker in the sector plane (+ a jink): the attacker sits on the beam, about 70 degrees off the nose
  let tx=-rz,tz=rx;const tl=hyp(tx,tz)||1;tx/=tl;tz/=tl;const R=AIPL.R;
  steer(p,foe.x+rx*R+tx*420,foe.y+ry*R*.4+j*120,foe.z+rz*R+tz*420,dt,false,.9);
  const a=.35;faceDir(p,tx*Math.cos(a)-rx*Math.sin(a),j-ry*Math.sin(a),tz*Math.cos(a)-rz*Math.sin(a),dt);p.thrusting=true}
function aiplAhead(p,dx,dy,dz){const SE=W.stationEnt,OE=W.outpostEnt;for(const E of[SE,OE])if(E){const r=(E.r||300)+220;for(const k of[300,700]){if(hyp(p.x+dx*k-E.x,p.y+dy*k-E.y,p.z+dz*k-E.z)<r)return E}}return null}
// one frame of the AI pilot's flying, by its order; returns 'left' when it handed you the helm (docking)
function aiplFly(p,A,dt){const v=hyp(p.vx,p.vy,p.vz);
  if((A.m==='follow'||A.m==='orbit'||A.m==='dock')&&!aiplAlive(A)){flash(`AI pilot: ${aiplName(A.ref,A.kind)} is gone. Holding position.`);A.m='hold';A.ref=null}
  if(A.m==='auto'){if(!apOn){A.m='hold';flash('AI pilot: arrived. Holding position.')}else{AIPL.in++;try{autopilot(p,dt)}finally{AIPL.in--}return}}
  if(A.m==='dock'){if(apOn&&W.tgt&&W.tgt.ref===A.ref){AIPL.in++;try{autopilot(p,dt)}finally{AIPL.in--}return}
    const ch=dockChoice();if(ch&&ch.e===A.ref&&v<180){if(W.cvSeat)cvSeatLeave(true);if(W.cvBr)cvBrLeave(true);W.aip=null;flash('AI pilot: docking. You are back at the helm.');try{tryDock()}catch(e){console.error(e)}return'left'}
    if((A.tries=(A.tries||0)+1)>4){A.m='hold';flash(`AI pilot: could not reach ${aiplName(A.ref,A.kind)}'s dock. Holding position.`,true)}else{W.tgt={kind:A.kind,ref:A.ref};W.apSet=W.tgt;apOn=true}return}
  if(A.m==='cruise'){const d=A.d,E=3300*SPACE;if(hyp(p.x+d[0]*1800,p.y+d[1]*1800,p.z+d[2]*1800)>E-300){A.m='hold';flash('AI pilot: the system edge is ahead. Holding position.')}
    else{let dx=d[0],dy=d[1],dz=d[2];if(aiplAhead(p,dx,dy,dz)){dy+=.8;const l=hyp(dx,dy,dz);dx/=l;dy/=l;dz/=l}
      const H=handling(p),mul=Math.min(1,A.s/Math.max(1,p.st.maxSpd*H.spd));faceDir(p,dx,dy,dz,dt);steer(p,p.x+dx*4000,p.y+dy*4000,p.z+dz*4000,dt,false,mul);p.thrusting=true;return}}
  if(A.m==='goto'){const P=A.pt,dd=steer(p,P.x,P.y,P.z,dt,true,1);if(dd>80)faceDir(p,P.x-p.x,P.y-p.y,P.z-p.z,dt);p.thrusting=dd>80;if(dd<60&&v<30){A.m='hold';flash('AI pilot: at the marked point. Holding position.')}return}
  if(A.m==='follow'){const R=A.ref,f={x:0,y:0,z:1};if(R.q)qRot(R.q,0,0,1,f);else{const rv=hyp(R.vx||0,R.vy||0,R.vz||0)||1;f.x=(R.vx||0)/rv;f.y=(R.vy||0)/rv;f.z=(R.vz||1)/rv}
    const back=aiplRad(R)*1.5+260,tx=R.x-f.x*back,ty=R.y-f.y*back+40,tz=R.z-f.z*back,dd=steer(p,tx,ty,tz,dt,true,1.15);
    if(dd<350)faceDir(p,f.x,f.y,f.z,dt);else faceDir(p,tx-p.x,ty-p.y,tz-p.z,dt);p.thrusting=dd>60;return}
  if(A.m==='orbit'){const R=A.ref,rad=Math.max(600,aiplRad(R,A.kind)+450);let rx=p.x-R.x,rz=p.z-R.z;const l=hyp(rx,rz)||1;rx/=l;rz/=l;const tx=-rz,tz=rx;
    steer(p,R.x+rx*rad+tx*380,R.y,R.z+rz*rad+tz*380,dt,false,.6);faceDir(p,tx,(R.y-p.y)*.002,tz,dt);p.thrusting=true;return}
  brake(p,dt);p.thrusting=false}
// the flying, after the walk's own layers have set the ship (583 / 571 hold it from their copy, which we keep up to date)
function aiplTick(dt){if(!aiplOn()){if(W&&W.aip)W.aip=null;return}if(W.jump||W.docking||W.lairIn)return;const p=W.player,H=W.cvBr||W.cvSeat;
  if(!W.aip){W.aip=aiplHand(p);flash(`AI pilot has the helm: ${aiplTxt(W.aip)}.`)}const A=W.aip;
  const hp=p.hull+p.shield;if(A.hp!=null&&hp<A.hp-.5)A.hitT=W.t;A.hp=hp;
  const foe=aiplAttacker(p,A);let lv=true;
  if(foe){if(!A.fight){A.fight={ref:foe,ptgt:W.tgt,pap:apOn};apOn=false;aiplWarn(foe)}A.fight.ref=foe;A.fight.last=W.t;
    if(!(W.tgt&&validTgt(W.tgt)&&W.tgt.kind==='ship'&&aiplFoe(W.tgt.ref)))W.tgt={kind:'ship',ref:foe};
    if(W.t-AIPL.warnT>AIPL.warnEvery)aiplWarn(foe);aiplFight(p,foe,dt);lv=false}
  else if(A.fight){const F=A.fight;if(F.ref&&F.ref.alive&&W.ents.includes(F.ref)&&W.t-F.last<AIPL.clear){aiplFight(p,F.ref,dt);lv=false}
    else{A.fight=null;if(A.m==='auto'||A.m==='dock'){if(F.ptgt&&validTgt(F.ptgt))W.tgt=F.ptgt;if(A.m==='auto'&&F.pap&&W.tgt){W.apSet=W.tgt;apOn=true}else if(A.m==='auto')A.m='hold'}flash(`Contacts clear. AI pilot: ${aiplTxt(A)}.`)}}
  else if(aiplFly(p,A,dt)==='left')return;
  if(lv)levelRoll(p,dt);qNorm(p.q);qCopy(H.q,p.q);H.vx=p.vx;H.vy=p.vy;H.vz=p.vz}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{aiplTick(dt)}catch(err){if(!AIPL.err++)console.error('AI pilot',err)}return r},'1805_aihelm');}
// the helm's own autopilot step (playerUpdate) is undone by the walk's hold each frame: the AI pilot runs it instead
{const o=autopilot;autopilot=function(p,dt){if(!AIPL.in&&aiplOn())return true;return o.apply(this,arguments)}}
// the helm's own flight step must not read stale keys, the mouse or touch as a hand on the stick while you are away from the helm
// (it turned the autopilot off: the mouse is left off-centre when you stand up, a key held as you got up stays down)
const AIPL_K=['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','ShiftLeft','ShiftRight','KeyZ'];
{const o=playerUpdate;playerUpdate=function(dt){if(!aiplOn())return o.apply(this,arguments);const kv=AIPL_K.map(k=>keys[k]),mi=mouse.in,ml=mouse.l,to=touch.on,tf=touch.fire;
  for(const k of AIPL_K)keys[k]=false;mouse.in=false;mouse.l=false;touch.on=false;touch.fire=false;
  try{return o.apply(this,arguments)}finally{AIPL_K.forEach((k,i)=>{if(kv[i]!==undefined)keys[k]=kv[i];else delete keys[k]});mouse.in=mi;mouse.l=ml;touch.on=to;touch.fire=tf}}}
// ---- orders
function aiplOrder(k){if(!aiplOn())return'Walk the bridge to give the AI pilot orders.';const p=W.player,T=W.tgt&&validTgt(W.tgt)?W.tgt:null,A0=W.aip||{};let A=null;
  if(k==='hold'){A={m:'hold'};apOn=false}
  else if(k==='cruise'){let v=hyp(p.vx,p.vy,p.vz),d;if(v>20)d=[p.vx/v,p.vy/v,p.vz/v];else{const f={x:0,y:0,z:1};qRot(p.q,0,0,1,f);d=[f.x,f.y,f.z];v=p.st.maxSpd*.6}A={m:'cruise',d,s:v};apOn=false}
  else if(k==='goto'){if(!T)return'Target something first (click a ship on the map, or Tab at the helm).';if(T.kind==='ship'&&aiplFoe(T.ref))return'The AI pilot won\'t fly at a hostile: it fights ships that come for you.';W.apSet=T;apOn=true;A={m:'auto'}}
  else if(k==='orbit'){if(!T)return'Target something to orbit first.';A={m:'orbit',ref:T.ref,kind:T.kind};apOn=false}
  else if(k==='follow'){if(!T||T.kind!=='ship')return'Target a ship to follow first.';if(aiplFoe(T.ref))return'The AI pilot won\'t follow a hostile.';A={m:'follow',ref:T.ref,kind:'ship'};apOn=false}
  else if(k==='dock'){let E=T&&(T.kind==='station'||T.kind==='outpost')?T.ref:null;if(!E){for(const X of[W.stationEnt,W.outpostEnt])if(X&&canDock(X)){E=X;break}}
    if(!E)return'Nowhere here takes you: no friendly station or outpost.';if(!canDock(E))return`${aiplName(E)} won't take you.`;W.tgt={kind:E.type,ref:E};W.apSet=W.tgt;apOn=true;A={m:'dock',ref:E,kind:E.type}}
  else if(k==='pt'){return''}
  if(!A)return'';A.hp=A0.hp;A.hitT=A0.hitT;W.aip=A;return`AI pilot: ${aiplTxt(A)}.`}
function aiplPt(x,z){if(!aiplOn())return;const p=W.player,E=3300*SPACE,r=hyp(x,z),k=r>E-300?(E-300)/r:1;W.aip={m:'goto',pt:{x:x*k,y:p.y,z:z*k},hp:(W.aip||{}).hp};apOn=false;flash(`AI pilot: ${aiplTxt(W.aip)}.`)}
// the bridge table: an AI pilot section above the consoles
{const o=cvtbEl;cvtbEl=function(){const el=o.apply(this,arguments);try{if(!el.querySelector('#cvtbO')){const h=[...el.querySelectorAll('.cvtb-r .h3')].find(x=>x.textContent==='Consoles');const d=document.createElement('div');d.innerHTML='<div class="h3">AI pilot</div><div id="cvtbO"></div>';
    if(h)h.parentNode.insertBefore(d,h);else{const r=el.querySelector('.cvtb-r');if(r)r.appendChild(d)}}}catch(e){console.error(e)}return el}}
function aiplTbl(){const T=W.tgt&&validTgt(W.tgt)?W.tgt:null,A=W.aip,foe=T&&T.kind==='ship'&&aiplFoe(T.ref),tn=T?aiplName(T.ref,T.kind):'',m=A&&!A.fight?A.m:'';
  const b=(k,l,dis,on)=>`<button class="btn sm" data-tb="aip:${k}"${dis?' disabled':''} aria-pressed="${!!on}">${l}</button>`;
  return`<div class="kv"><span>Doing</span><b style="color:${A&&A.fight?'#ff7a6a':'inherit'}">${esc(aiplTxt(A))}</b></div>
<div class="fbtns" style="margin:6px 0">${b('hold','Hold position',0,m==='hold')}${b('cruise','Hold course',0,m==='cruise')}${b('dock','Dock',0,m==='dock')}</div>
<div class="fbtns" style="margin:6px 0">${b('goto','Go to target',!T||foe,m==='auto'&&!(W.tgt&&W.tgt.kind==='gate'))}${b('orbit','Orbit target',!T,m==='orbit')}${b('follow','Follow target',!T||T.kind!=='ship'||foe,m==='follow')}</div>
<p class="note" style="margin:2px 0">${T?`Target: ${esc(tn)}${foe?' (hostile)':''}. `:'No target. '}Click empty space on the map to send the ship there. If anything comes for you the pilot fights it and calls you back.</p>`}
{const o=cvtbSide;cvtbSide=function(force){const r=o.apply(this,arguments);try{const el=$('cvtbO');if(el){const h=aiplTbl();if(force||el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}}}catch(e){console.error(e)}return r}}
{const o=cvtbGo;cvtbGo=function(a){if(typeof a==='string'&&a.startsWith('aip:')){const m=aiplOrder(a.slice(4));if(m)flash(m,/first|won't|Nowhere/.test(m));try{cvtbSide(true)}catch(e){}return}return o.apply(this,arguments)}}
{const o=cvtbClick;cvtbClick=function(ev){try{const b=ev.target.closest&&ev.target.closest('[data-tb]');if(!b&&ev.target&&ev.target.id==='cvtbC'&&CVTB.map){const r=ev.target.getBoundingClientRect(),mx=ev.clientX-r.left,my=ev.clientY-r.top;
    if(!CVTB.map.pts.some(([x,y])=>hyp(x-mx,y-my)<14)){const M=CVTB.map;aiplPt((M.w/2-mx)/M.sc,(M.h/2-my)/M.sc);cvtbSide(true);return}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the marked point and the orbit on the table's map
{const o=cvtbDraw;cvtbDraw=function(){const r=o.apply(this,arguments);try{const A=W&&W.aip,c=$('cvtbC'),M=CVTB.map;if(A&&c&&M&&cvtbOpen()&&(A.m==='goto'||A.m==='orbit')){const g=c.getContext('2d'),X=x=>M.w/2-x*M.sc,Y=z=>M.h/2-z*M.sc;g.strokeStyle='#8fe0b0';g.lineWidth=1.5;
    if(A.m==='goto'){const x=X(A.pt.x),y=Y(A.pt.z);g.beginPath();g.moveTo(x-6,y-6);g.lineTo(x+6,y+6);g.moveTo(x+6,y-6);g.lineTo(x-6,y+6);g.stroke();g.setLineDash([3,4]);g.beginPath();g.moveTo(X(W.player.x),Y(W.player.z));g.lineTo(x,y);g.stroke();g.setLineDash([])}
    else if(A.ref){const rad=Math.max(600,aiplRad(A.ref,A.kind)+450);g.setLineDash([3,4]);g.beginPath();g.arc(X(A.ref.x),Y(A.ref.z),rad*M.sc,0,TAU);g.stroke();g.setLineDash([])}}}catch(e){}return r}}
// what the pilot is doing: the helm's label and the line under the deck's prompt (it said "Autopilot holding course")
{const o=cvBrStations;cvBrStations=function(){const L=o.apply(this,arguments);try{if(W&&W.aip)for(const s of L)if(s&&s.id==='helm'&&/^AI pilot/.test(s.sub||''))s.sub=`AI pilot ${aiplTxt(W.aip)} · take the helm`}catch(e){}return L}}
{const o=drawOverlay;drawOverlay=function(){const r=o.apply(this,arguments);try{if(aiplOn()&&W.aip){const c=octx,p=W.player,A=W.aip;if(!c||!p)return r;c.setTransform(DPR,0,0,DPR,0,0);const y=W.cvBr?VH*.82+18:VH*.82;
    if(W.cvBr)c.clearRect(0,y-13,VW,18);c.textAlign='center';c.font='600 12px "Saira Semi Condensed",sans-serif';c.fillStyle=A.fight?'#ff7a6a':'rgba(207,214,228,.9)';
    c.fillText(`AI pilot ${aiplTxt(A)} · hull ${Math.round(p.hull/p.st.hull*100)}% · shield ${Math.round(p.shield/(p.st.sCap||1)*100)}%${S.player.cvHold?' · HOLD FIRE':''}${A.fight?` · ${kb('cvleave')} takes the helm`:''}`,VW/2,y)}}catch(e){}return r}}

// ============================================================ capitals: the AI helmsman (host / galaxy server)
const CAPH={err:0,warnEvery:25};
CREW_STN.aip='nav';
function caphEnt(t){try{const w=WORLDS[t.sector]||W;return w?w.ents.find(e=>e.alive&&e.tok===t):null}catch(e){return null}}
// standing up from the chair with the helm in hand: the AI holds the heading at the throttle; orders from the Helm tab
{const o=fconApply;fconApply=function(t,a,ent){try{const C=fctl(t),[k,v,w]=String(a).split(':');
    if(k==='helm'){const was=C.helm==='manual';if(v==='manual')C.aip=null;else if(was){const E=caphEnt(t);if(E&&C.throttle>.05){const f={x:0,y:0,z:1};qRot(E.q,0,0,1,f);C.aip={m:'cruise',d:[+f.x.toFixed(4),+f.y.toFixed(4),+f.z.toFixed(4)]}}else C.aip={m:'hold'}}}
    else if(k==='move'||k==='stop')C.aip=k==='stop'?{m:'hold'}:null;
    else if(k==='aip'){C.helm=null;C.movePt=null;const E=caphEnt(t);
      if(v==='hold')C.aip={m:'hold'};
      else if(v==='cruise'&&E){const f={x:0,y:0,z:1};qRot(E.q,0,0,1,f);C.aip={m:'cruise',d:[+f.x.toFixed(4),+f.y.toFixed(4),+f.z.toFixed(4)]};if(C.throttle<.25)C.throttle=.5}
      else if((v==='orbit'||v==='follow')&&w){C.aip={m:v,id:String(a).split(':').slice(2).join(':')};if(C.throttle<.25)C.throttle=.5}
      return}}catch(e){if(!CAPH.err++)console.error('AI helm',e)}return o.apply(this,arguments)}}
function caphTxt(t,C){const A=C&&C.aip;if(!C)return'';if(C.helm==='manual')return'you have the helm';if(t.spin||t.dest)return'jump drive on the plotted course';if(C.movePt)return'moving to the map point';if(!A)return'holding position';
  const w=WORLDS[t.sector]||W,r=A.id&&w?entInWorld(w,String(A.id)):null,n=r?(r.type==='ship'?shipLabel(r):fTgtName(r)):'target';
  return A.m==='cruise'?`cruising ahead at ${Math.round(C.throttle*100)}% throttle`:A.m==='orbit'?`orbiting ${n}`:A.m==='follow'?`following ${n}`:'holding position'}
function caphAboard(t){const L=[];try{for(const pid in S.pilots||{}){const P=S.pilots[pid];if(P&&P.docked==='bridge'&&P.bridgeId===t.id)L.push(pid)}if(!NET.on&&S.player.docked==='bridge'&&W&&W.bridge&&W.bridge.f&&W.bridge.f.tok===t)L.push(null)}catch(e){}return L}
function caphSay(t,m,k){for(const pid of caphAboard(t))feedTo(pid,m,k)}
function caphTick(e,dt){const t=e.tok;if(!t||t.dummy||!fOwn(t)||!S.frigates.includes(t))return;const C=fctl(t),A=C.aip;if(!A||C.helm==='manual'||C.movePt||t.spin||jamDark(e))return;
  const m=Math.max(.2,C.throttle)*Math.min(1.6,pmul(t,'eng')),hp=e.hull+e.shield;if(e.caphHp!=null&&hp<e.caphHp-1)e.caphHit=W.t;e.caphHp=hp;
  // combat: a hostile ship in reach that has us as its target, or that is the battery's pick while we are being hit
  let foe=null;{let bd=3500;for(const o of W.ents){if(o.type!=='ship'||!o.alive||o.role==='limpet'||!hostE(e.side,o))continue;const on=o.ai&&o.ai.tgt===e;if(!on&&!(W.t-(e.caphHit||-99)<8&&o===e.lanceT))continue;const d=d3(o,e);if(d<bd){bd=d;foe=o}}}
  if(foe){if(W.t-(e.caphWarn||-99)>CAPH.warnEvery){e.caphWarn=W.t;caphSay(t,`${t.name} is under attack by ${shipLabel(foe)}: the AI helm is fighting it. Take the command chair to fly her yourself.`,'warn')}
    let rx=e.x-foe.x,ry=e.y-foe.y,rz=e.z-foe.z;const d=hyp(rx,ry,rz)||1;rx/=d;ry/=d;rz/=d;let tx=-rz,tz=rx;const tl=hyp(tx,tz)||1;tx/=tl;tz/=tl;
    if(isCar(t)){const R=3200;steer(e,foe.x+rx*R+tx*500,foe.y+ry*R*.3,foe.z+rz*R+tz*500,dt,true,Math.max(.6,m));faceTo(e,foe,dt*.5)}
    else{const R=isEsc(t)?TORP_RANGE*.7:2000;steer(e,foe.x+rx*R+tx*400,foe.y+ry*R*.3,foe.z+rz*R+tz*400,dt,true,Math.max(.5,m));faceTo(e,foe,dt)}e.thrusting=true;return}
  if(A.m==='cruise'){const d=A.d,E=3300*SPACE;if(hyp(e.x+d[0]*2500,e.y+d[1]*2500,e.z+d[2]*2500)>E-400){C.aip={m:'hold'};caphSay(t,`${t.name}: the system edge is ahead. The AI helm is holding position.`,'info');return}
    faceDir(e,d[0],d[1],d[2],dt);steer(e,e.x+d[0]*4000,e.y+d[1]*4000,e.z+d[2]*4000,dt,false,m*.9);e.thrusting=true;return}
  if(A.m==='orbit'||A.m==='follow'){const r=A.id?entInWorld(W,String(A.id)):null;if(!r||(r.type==='ship'&&!r.alive)){C.aip={m:'hold'};caphSay(t,`${t.name}: the ${A.m==='orbit'?'orbit':'escort'} target is gone. The AI helm is holding position.`,'info');return}
    const rr=r.st&&r.st.radius||r.r||200;
    if(A.m==='follow'){const f={x:0,y:0,z:1};if(r.q)qRot(r.q,0,0,1,f);const back=rr*1.5+e.st.radius*2+300,tx=r.x-f.x*back,ty=r.y-f.y*back+e.st.radius,tz=r.z-f.z*back,dd=steer(e,tx,ty,tz,dt,true,Math.max(.6,m));if(dd<500)faceDir(e,f.x,f.y,f.z,dt);else faceDir(e,tx-e.x,ty-e.y,tz-e.z,dt);e.thrusting=dd>80;return}
    const rad=Math.max(1400,rr+e.st.radius*2+600);let rx=e.x-r.x,rz=e.z-r.z;const l=hyp(rx,rz)||1;rx/=l;rz/=l;const tx=-rz,tz=rx;
    steer(e,r.x+rx*rad+tx*600,r.y,r.z+rz*rad+tz*600,dt,false,m*.7);if(e.lanceT===r)faceTo(e,r,dt);else faceDir(e,tx,0,tz,dt);e.thrusting=true;return}}
{const o=frigateThink;frigateThink=function(e,dt){const r=o.apply(this,arguments);try{if(!NET.cl&&e&&e.alive&&e.tok&&W.ents.includes(e))caphTick(e,dt)}catch(err){if(!CAPH.err++)console.error('AI helm',err)}return r}}
// the Helm tab: what the AI helmsman is doing, and its orders
function caphHtml(F,t,C){const fr=W.ents.filter(e=>e.type==='ship'&&e.alive&&e!==F&&!hostile('player',e.side)&&(e.isPlayer||e.rp||e.role==='frigate'||e.side==='player')&&d3(e,F)<8000).sort((a,b)=>d3(a,F)-d3(b,F)).slice(0,4),T=C.tgt,A=C.aip||{};
  const b=(a,l,on)=>`<button class="btn sm" data-fc="${a}" aria-pressed="${!!on}">${l}</button>`;
  return`<div class="h3" style="margin-top:12px">AI helm</div><div class="kv"><span>Doing</span><b>${esc(caphTxt(t,C))}</b></div>
<div class="fbtns" style="margin-top:6px">${b('aip:hold','Hold position',!C.helm&&!C.movePt&&A.m==='hold')}${b('aip:cruise','Cruise ahead',!C.helm&&A.m==='cruise')}${T?b('aip:orbit:'+netTid(T),'Orbit '+esc(fTgtName(T)),A.m==='orbit'&&String(A.id)===String(netTid(T))):''}</div>
${fr.length?`<div class="fbtns" style="margin-top:6px">${fr.map(e=>b('aip:follow:'+netTid(e),'Follow '+esc(e.role==='frigate'&&e.tok?e.tok.name:shipLabel(e)),A.m==='follow'&&String(A.id)===String(netTid(e)))).join('')}</div>`:''}
<p class="note">When you stand up from the command chair the AI helm takes over: it holds your heading at your throttle, or holds position if you had stopped. Orders here hand it the helm. If anything comes for her it fights and calls you back. Clicking the map still moves her there.</p>`}
{const o=renderConsole;renderConsole=function(full){const r=o.apply(this,arguments);try{const B=W&&W.bridge;if(B&&B.panel==='nav'&&B.f&&B.f.tok){const body=$('fcBody'),F=B.f,t=F.tok,C=fctl(t);if(body){let el=$('caphBox');if(!el){el=document.createElement('div');el.id='caphBox';body.appendChild(el)}
    const h=caphHtml(F,t,C);if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}}}}catch(e){if(!CAPH.err++)console.error('AI helm',e)}return r}}
