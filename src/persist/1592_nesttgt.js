//@src persist/1592_nesttgt.js
// Brood nests can be targeted and locked (Matt, 14 Dec 2026: "Brood nests, need to be able to target and lock them"). Persistent
// galaxy copy only.
// 466_creep.js draws nests on a creep-covered surface and lets shots burn them (1017_nestshots.js for a guest's shots), but a nest
// was never a target: T, the hostile keys and the missile lock knew nothing of it, so the only way to burn one was to aim the guns
// by eye. Here, while you fly low over a planet with creep:
//  - every live nest is a target (kind 'nest'): T cycles it, the hostile keys (cycle hostiles, nearest hostile) take it, it is
//    always hostile and lockable for missiles and torpedoes (a corvette's tube too);
//  - the HUD's target panel names it ("Brood nest", the planet) with its health bar, range and the lock row;
//  - a guest's missile names the nest ('nest:<sid>:<i>'), and the server resolves it in the guest's world and launches at it;
//  - a missile or torpedo that bursts by a nest burns it for its damage, with the same burn-back, regrowth, feed and standing as a
//    shot (credited to the pilot who fired). Nests regrow and are lost from the list when burned, so the target clears itself.
// A nest is not an entity: the target is a small stable object per nest (NT_O), its position refreshed from crpNests each time.
// Nothing is made or moved: the ledger is untouched.
const NT_O={};
function ntObj(sid,n){const k=sid+':'+n.i;let o=NT_O[k];if(!o)o=NT_O[k]={type:'nest',id:'nest:'+k,sid,i:n.i,vx:0,vy:0,vz:0,alive:true,st:{radius:34}};
  const g=pfGas(sid)?coDeck(sid,n.x,n.z):coGround(sid,n.x,n.z);o.x=n.x;o.y=PF.Y+g+20;o.z=n.z;return o}
function ntList(sid){const w=S&&S.pw&&S.pw[sid];if(!w||!(w.creep>0)||!w.cs||!PLANETS[sid])return[];return crpNests(sid,w).map(n=>ntObj(sid,n))}
// the nests you can see: you are low over a planet with creep
function ntHere(){if(!W||!W.player||!PLANETS[W.sid]||!pfIn(W.player))return[];return ntList(W.sid)}
function ntLive(o){return!!(o&&o.type==='nest'&&W&&W.sid===o.sid&&ntList(o.sid).includes(o))}
function ntHp(o){const w=S.pw&&S.pw[o.sid],h=w&&w.nh&&w.nh[o.i];return clamp((h==null?CRP.nestHp:h)/CRP.nestHp,0,1)}
// a nest takes damage (on the host): burned at 0, as a shot burns it in 466_creep.js / 1017_nestshots.js
function ntBurn(o,dmg,src){const sid=o.sid,w=S.pw&&S.pw[sid];if(!w||!(w.creep>0)||!(dmg>0))return false;w.nh=w.nh||{};w.nk=w.nk||{};
  w.nh[o.i]=(w.nh[o.i]==null?CRP.nestHp:w.nh[o.i])-dmg;try{fxSpark&&fxSpark(o,'#d08cff',10)}catch(e){}
  if(w.nh[o.i]>0)return false;
  w.nh[o.i]=CRP.nestHp;w.nk[o.i]=S.T+1800;w.creep=Math.max(0,w.creep-CRP.nestK);try{fxBoom&&fxBoom(o,50,'#c070ff')}catch(e){}
  const msg=`Brood nest burned on ${PLANETS[sid].name}: the creep falls back.`,pid=src&&!src.isPlayer&&src.rp;
  if(pid){try{keyFeed(pid,msg,'good')}catch(e){}try{if((S.pilots||{})[pid])runAs(pid,()=>standWork(S.player,'neutral',3,'burning Brood nests'))}catch(e){console.error(e)}}
  else if(src&&src.isPlayer){try{feed(msg,'good')}catch(e){}try{standWork(S.player,'neutral',3,'burning Brood nests')}catch(e){}}
  return true}
// ---- targeting
{const o=targetables;targetables=function(){const out=o.apply(this,arguments);try{for(const n of ntHere())out.push({kind:'nest',ref:n})}catch(e){console.error(e)}return out}}
{const o=validTgt;validTgt=function(t){if(t&&t.kind==='nest')return ntLive(t.ref)&&!!W.player&&pfIn(W.player);return o.apply(this,arguments)}}
{const o=tRad;tRad=function(t){if(t&&t.kind==='nest')return 46;return o.apply(this,arguments)}}
{const o=lockable;lockable=function(t){if(t&&t.kind==='nest')return validTgt(t)?t.ref:null;return o.apply(this,arguments)}}
{const o=hostileTargets;hostileTargets=function(){const l=o.apply(this,arguments);try{const p=W.player;for(const n of ntHere().sort((a,b)=>d3(a,p)-d3(b,p)))l.push({kind:'nest',ref:n})}catch(e){console.error(e)}return l}}
{const o=targetNearest;targetNearest=function(mode){if(mode!=='hostile')return o.apply(this,arguments);let N=null,nd=1e9;try{const p=W.player;for(const n of ntHere()){const d=d3(n,p);if(d<nd){nd=d;N=n}}}catch(e){}
  if(!N)return o.apply(this,arguments);const keep=flash;flash=function(){};let r;try{W.tgt=null;r=o.apply(this,arguments)}finally{flash=keep}
  const t=W.tgt;if(!t||d3(t.ref,W.player)>nd)W.tgt={kind:'nest',ref:N};return r}}
// ---- missiles: the server resolves a guest's nest target, missiles home on it, a burst by a nest burns it
{const o=resolveTgt;resolveTgt=function(id){if(typeof id==='string'&&id.startsWith('nest:')){const[,sid,i]=id.split(':');if(!W||W.sid!==sid)return null;return ntList(sid).find(n=>n.i===+i)||null}return o.apply(this,arguments)}}
{const o=missileTgtValid;missileTgtValid=function(T){if(T&&T.type==='nest')return ntLive(T);return o.apply(this,arguments)}}
{const o=detonate;detonate=function(m,i){const T=m&&m.tgt,sid=W&&W.sid,src=m&&m.src,tp=m&&m.kind==='torpedo',BR=tp?110:m&&m.kind==='swarm'?26:70,x=m&&m.x,y=m&&m.y,z=m&&m.z,dmg=m&&m.dmg,live=!(m&&(m.harp||m.jt));
  const r=o.apply(this,arguments);
  try{if(live&&!NET.cl&&W&&W.sid===sid&&PLANETS[sid]&&dmg>0&&src&&(src.isPlayer||src.rp)){const at={x,y,z};
    for(const n of ntList(sid))if(n===T||d3(n,at)<BR+40)ntBurn(n,dmg,src)}}catch(e){console.error(e)}
  return r}}
// ---- HUD: the target panel for a nest
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(W&&W.tgt&&W.tgt.kind==='nest'&&validTgt(W.tgt)&&W.player){const n=W.tgt.ref,d=Math.round(d3(n,W.player)),hp=ntHp(n),L=W.lock,P=S.player;
  let h=`<div class="tp"><div class="tn" style="color:#c878ff">Brood nest</div><div class="ts">${esc(PLANETS[n.sid].name)} · in the Brood creep</div>`
    +`<div class="row">Health<b>${Math.round(hp*100)}%</b></div><div class="mini"><i style="width:${hp*100}%;background:#c878ff"></i></div><div class="row">Range<b>${fmt(d)} m</b></div>`
    +`<div class="ts">Burn it with lasers, guns, missiles or torpedoes: the creep falls back.</div>`;
  if(L&&L.ref===n)h+=`<div class="row">Missile lock<b style="color:${L.locked?'var(--danger)':'var(--amber)'}">${L.locked?'LOCKED · press '+kb('msl'):Math.round(L.p*100)+'%'}</b></div><div class="mini"><i style="width:${L.p*100}%;background:${L.locked?'var(--danger)':'var(--amber)'}"></i></div>`;
  else if(P.rack>0)h+=`<div class="ts">Keep it inside the dashed lock ring to lock missiles.</div>`;
  $('hTgt').innerHTML=h+'</div>'}}catch(e){}return r},'1592_nesttgt');}
