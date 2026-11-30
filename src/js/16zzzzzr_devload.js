//@src 16zzzzzr_devload.js
// ============================================================ dev menu: the Freehold line, and every ship fully loaded (user, 28 Nov 2026)
// "In the ctrl alt d menu be sure to add the new ships and make sure all ships are fully loaded."
// The faction picker gains the Freehold line (your declared faction's designs): every yard hull in its design plus the
// Lodestar. Flying a Freehold hull from the menu keeps the line even without a declared faction (P.devFh), until you pick
// another faction there. Every hull flown from the menu, and the carrier or escort it spawns, arrives fully loaded:
//   ship systems at the top grade; every weapon and utility slot filled with the design's part at the top grade (landing
//   kits have one grade); rounds, missiles or torpedoes, charges, drones and swarm pods full; hull, shields and reactor full.
// A hull flown from the menu comes with its design's own parts (the parts you had fitted are not carried over).
// A dev tool: what it adds is booked through devLedger, so the ledger stays exact. "Load it" fully loads the ship you fly now.
DEV_SIG.freehold='lodestar';
{const o=devHullsOf;devHullsOf=function(f){if(f!=='freehold')return o.apply(this,arguments);const L=Object.keys(HULL_COST).filter(k=>CLASSES[k]&&FH.mdl[k]);if(CLASSES.lodestar)L.push('lodestar');return L}}
const DL_ONE=new Set(['land','claim','bdev','lrack']);
function devLoad(P){P=P||S.player;if(!P)return'';
  devLedger(()=>{for(const k in P.tiers)P.tiers[k]=MK_TOP;
    if(loadOn()){const F=fitOf(P),D=slotsOf(P.cls,P.faction);
      F.w.forEach((k,i)=>{if(!k&&D.w[i]&&wpnOK(P.cls,D.w[i],i)){F.w[i]=D.w[i];F.wi&&(F.wi[i]=null)}if(F.w[i])F.g[i]=MK_TOP});
      F.u.forEach((k,i)=>{if(!k&&D.u[i]&&utilOK(P.cls,D.u[i])){F.u[i]=D.u[i];F.ui&&(F.ui[i]=null)}if(F.u[i])F.ug[i]=DL_ONE.has(F.u[i])?1:MK_TOP});
      if(P.tune&&typeof P.tune==='object')FIT_T.set(P.tune,F)}
    if(W&&W.player&&P===S.player)refreshPlayerStats();
    P.ammo=ammoCap(P);P.rack=pRack(P);P.mslT=0;P.blN=blCap(P);P.swarm=CLASSES[P.cls].swarm||0;P.swT=0;
    P.bay=P.bay||{};P.bay.drone=CLASSES[P.cls].drones||0});
  if(W&&W.player&&P===S.player){const p=W.player;p.hull=p.st.hull;p.shield=p.st.sCap;if(p.st.eCap!==undefined)p.energy=p.st.eCap;else if(p.st.energy!==undefined)p.energy=p.st.energy;p.lbCd=0}
  return'Fully loaded.'}
{const o=devHullAs;devHullAs=function(f,cls){const P=S.player;if(f==='freehold'){P.devFh=1;if(P.faction!=='freehold'&&!P.fac0)P.fac0=P.faction}else if(FACTIONS[f]||f==='pirate'){if(P.devFh&&!facFounder(P))P.fac0=null;P.devFh=0}
  const r=o.apply(this,arguments);if(/^You now fly/.test(r)||/already fly/.test(r)){if(/^You now fly/.test(r)&&loadOn())devLedger(()=>{P.fit=fitNew(P.cls,designOf(P.faction,P.cls)?P.faction:null)});devLoad(P);return r.replace(/already fly that ship\./,'already fly that ship.')+' Fully loaded.'}return r}}
// capitals spawned from the menu: hull and shields full, every hangar berth crewed, magazines full
{const o=devFrig;devFrig=function(asHost,esc){const n0=W&&W.ents?W.ents.length:0,r=o.apply(this,arguments);try{if(W&&W.ents)for(const e of W.ents.slice(n0)){if(!e.alive||e.type!=='ship')continue;e.hull=e.st.hull;e.shield=e.st.sCap;if(e.st.eCap!==undefined)e.energy=e.st.eCap;if(e.tok&&typeof capHullMax==='function'){e.tok.hull=capHullMax(e.tok)}}}catch(x){}return r}}
{const o=devDo;devDo=function(k){if(k==='load'){let m;if(NET.cl){netSend({t:'dev',k:'load'});m='Asked the host to load your ship…'}else m=devLoad(S.player);try{$('devMsg').textContent=m;flash(m)}catch(e){}return}return o.apply(this,arguments)}}
{const o=hostRecv;hostRecv=function(L,m){try{if(m&&m.t==='dev'&&m.k==='load'){const c=MP.cl[L.peer],pid=c&&c.pid,P=pid&&S.pilots[pid];if(P){runAs(pid,()=>devLoad(P));if(MP.rp[pid]){const e=MP.rp[pid];e.st=shipStats(P.faction,P.cls,P.tiers,P.tune);e.hull=e.st.hull;e.shield=e.st.sCap}sendPR(c,true,true);netMsg(pid,'flash','Fully loaded.')}return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// a guest flying a menu hull gets it loaded on the host too
{const o=hostRecv;hostRecv=function(L,m){const r=o.apply(this,arguments);try{if(m&&m.t==='dev'&&m.k==='hull'){const c=MP.cl[L.peer],pid=c&&c.pid,P=pid&&S.pilots[pid];if(P&&P.cls===String(m.cls||'')){runAs(pid,()=>devLoad(P));sendPR(c,true,true)}}}catch(e){console.error(e)}return r}}
// the faction picker: the three powers, the Freehold line, the Unbound
function devFacName(f){return f==='pirate'?'The Unbound':f==='freehold'?'Freehold (your faction)':FACTIONS[f].short}
devShips=function(){const fs=$('devFac'),sel=$('devShip');if(!sel||!S)return;const P=S.player,cur=P.cls,ids=[...FAC_IDS,'freehold','pirate'];
  if(fs){const v=ids.includes(fs.value)?fs.value:(ids.includes(P.faction)?P.faction:'halcyon');fs.innerHTML=ids.map(f=>`<option value="${f}"${f===v?' selected':''}>${esc(devFacName(f))}</option>`).join('');if(!fs._wired){fs._wired=1;fs.addEventListener('change',()=>devShips())}}
  const f=fs?fs.value:'halcyon';sel.innerHTML=devHullsOf(f).sort((a,b)=>CLASSES[a].name.localeCompare(CLASSES[b].name)).map(k=>`<option value="${k}"${k===cur&&f===P.faction?' selected':''}>${esc(devHullName(f,k))} · ${esc(CLASSES[k].name)}${k===cur&&f===P.faction?' (current)':''}</option>`).join('');
  try{devSysList()}catch(e){}}
// ---- (user, 28 Nov 2026) "remove fly a heavy bomber, fly a scout, fly a wraith, make sure they are all in the drop down
// menu. Expand spawn enemies to side - capital ships + number, and squadron # plus types of fighter craft."
// The three fly buttons are gone: the Heavy Bomber, the Scout and the Wraith are in every power's hull list (the Wraith
// joins any list that lacks it). Enemies: a side; capital ships of a type (carrier, escort, Brood Hive Ship) and a number,
// spread side by side 2.6 km ahead; squadrons, how many and how many ships in each, of the ticked fighter craft.
{const o=devHullsOf;devHullsOf=function(f){const L=o.apply(this,arguments);if(CLASSES.wraith&&!L.includes('wraith'))L.push('wraith');return L}}
const DEV_TYPES2=[['interceptor','Light Fighter'],['striker','Medium Fighter'],['heavy','Heavy Fighter'],['bomber','Bomber'],['gunboat','Heavy Bomber'],['scout','Scout'],['scout2','Advanced Scout'],['wraith','Wraith']];
{const o=devEnemyUI;devEnemyUI=function(){const T=$('devTypes');if(T&&T.children.length!==DEV_TYPES2.length)T.innerHTML=DEV_TYPES2.map(([k,n],i)=>`<label><input type="checkbox" value="${k}"${i<2?' checked':''}>${esc(n)}</label>`).join('');return o.apply(this,arguments)}}
function devSide(e,i,n){if(!e||!W||!W.player)return;const p=W.player;qRot(p.q,1,0,0,_r);const off=(i-(n-1)/2)*900;e.x+=_r.x*off;e.y+=_r.y*off;e.z+=_r.z*off;for(const k of e.flights||[]){k.x+=_r.x*off;k.y+=_r.y*off;k.z+=_r.z*off}}
function devSquads(side,ns,n,types){ns=clamp(Math.round(+ns||1),1,6);let last='';if(side==='brood'){const H=(FAC('brood')||{}).hulls||{};types=(types||[]).filter(k=>k==='gunboat'||H[k]);if(!types.length)types=['interceptor']}
  for(let s=0;s<ns;s++){const g0=new Set(Object.keys(W&&W.groups||{}));last=devSquad(side,n,types);const gid=Object.keys(W.groups||{}).find(k=>!g0.has(k));if(gid&&ns>1){const p=W.player;qRot(p.q,1,0,0,_r);qRot(p.q,0,1,0,_u);const off=(s-(ns-1)/2)*800,up=(s%2?140:0);for(const e of W.groups[gid].members){e.x+=_r.x*off+_u.x*up;e.y+=_r.y*off+_u.y*up;e.z+=_r.z*off+_u.z*up}}}
  return ns>1?`Spawned ${ns} squadrons of ${clamp(Math.round(+n||4),1,20)}.`:last}
{const o=devDo;devDo=function(k){if(k==='ecaps'||k==='squads'){if(!running||!S)return;const sd=$('devSide').value;let msg;
    if(k==='ecaps'){const kind=$('devCapK').value,n=+$('devCapN').value;if(NET.cl){netSend({t:'dev',k,side:sd,kind,n});msg='Asked the host…'}else msg=devEnemyCaps(sd,kind,n)}
    else{const ns=+$('devSq').value,n=+$('devN').value,ty=[...document.querySelectorAll('#devTypes input:checked')].map(x=>x.value);if(!ty.length){$('devMsg').textContent='Tick at least one ship type.';return}if(NET.cl){netSend({t:'dev',k,side:sd,ns,n,types:ty});msg='Asked the host…'}else msg=devSquads(sd,ns,n,ty)}
    $('devMsg').textContent=msg;SFX.clunk();try{save()}catch(e){}return}return o.apply(this,arguments)}}
{const o=hostRecv;hostRecv=function(L,m){try{if(m&&m.t==='dev'&&(m.k==='ecaps'||m.k==='squads')){const c=MP.cl[L.peer],pid=c&&c.pid;if(!pid)return;if($('dev').hidden){netMsg(pid,'flash','Developer tools are off: the host has to open the developer panel (Ctrl+Alt+D) first.');return}
    const sd=String(m.side||'');if(!(FACTIONS[sd]||sd==='pirate'||sd==='brood'))return;
    netMsg(pid,'flash',runAs(pid,()=>m.k==='ecaps'?devEnemyCaps(sd,String(m.kind||'carrier'),+m.n):devSquads(sd,+m.ns,+m.n,Array.isArray(m.types)?m.types.map(String).slice(0,8):[])));return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// ---- (user, 28 Nov 2026) "Opening the menu should not add credits. Why don't the unbound have their special carrier?"
// Ctrl+Alt+D only toggles the panel now (09_input). The old dev rule "The Unbound have no carriers" predates the Ravager,
// which the Unbound build with makeCarrier: the capital type list now follows the side. Powers: Carrier, Escort, Destroyer;
// the Unbound: the Ravager (they build no sloops); the Brood: Hive Ship, Gullet (their destroyer), Prowler (their escort).
function devCapKinds(side){if(side==='pirate')return[['carrier','Ravager']];if(side==='brood')return[['carrier','Hive Ship'],['destroyer','Gullet'],['escort','Prowler']];return[['carrier','Carrier'],['escort','Escort'],['destroyer','Destroyer']]}
function devCapUI(){const s=$('devSide'),k=$('devCapK');if(!s||!k)return;const cur=k.value,L=devCapKinds(s.value);k.innerHTML=L.map(([v,n])=>`<option value="${v}"${v===cur?' selected':''}>${esc(n)}</option>`).join('');if(!s._capw){s._capw=1;s.addEventListener('change',devCapUI)}}
{const o=devEnemyUI;devEnemyUI=function(){const r=o.apply(this,arguments);try{devCapUI()}catch(e){}return r}}
function devEnemyCap(side,kind){if(!W||!W.player)return'Not in a system.';if(!FACTIONS[side]&&side!=='brood'&&side!=='pirate')return'Pick an enemy side.';if(kind==='levi'){side='brood';kind='carrier'}
  if(!devCapKinds(side).some(([v])=>v===kind))return side==='pirate'?'The Unbound sail only the Ravager.':'That side has no such capital.';
  const p=W.player,mk=kind==='escort'?makeEscort:kind==='destroyer'?makeDestroyer:makeCarrier;let t;devLedger(()=>{t=mk(side,W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);
  if(e){qRot(p.q,0,0,1,_f);const d=2600;e.x=p.x+_f.x*d;e.y=p.y+_f.y*d+120;e.z=p.z+_f.z*d;e.vx=e.vy=e.vz=0;faceInstant(e,p.x-e.x,p.y-e.y,p.z-e.z);for(const k of e.flights||[]){const o=rdir();k.x=e.x+o.x*170;k.y=e.y+o.y*170;k.z=e.z+o.z*170}fxWarp(e,sideCol(side));frigArriveFx(e)}
  const nm=side==='brood'?'Brood':side==='pirate'?'Unbound':FACTIONS[side].short;return`${nm} ${side==='brood'?broodCap(t):capName(t)} ${t.name} jumped in 2.6 km ahead.`}
function devEnemyCaps(side,kind,n){n=clamp(Math.round(+n||1),1,6);let last='',made=0;
  for(let i=0;i<n;i++){const n0=W&&W.ents?W.ents.length:0;last=devEnemyCap(side,kind);const e=W&&W.ents&&W.ents.slice(n0).find(x=>x.alive&&x.tok);if(!e)break;made++;devSide(e,i,n)}
  return made>1?`${made} capital ships jumped in 2.6 km ahead.`:last}
// ---- (user, 29 Nov 2026) "Spawn friendly heavy bomber to crew should be removed, we can just select heavy bomber in the drop
// down. Missing Friendly Destroyer spawn. Might as well make a capital ship drop down." One picker for a friendly capital ship
// (Carrier, Escort, Destroyer) and one button; the separate buttons are gone.
function devFCap(kind,asHost){if(kind==='car')return devFrig(asHost,false);if(kind==='esc')return devFrig(asHost,true);
  if(NET.cl&&!asHost){netSend({t:'dev',k:'fdst'});return'Asked the host for a destroyer…'}if(!W||!W.player)return'Not in a system.';
  const t=devLedger(()=>NET.on?makeDestroyer(S.player.faction,W.sid,{},curPid()):makeDestroyer('player',W.sid,{},undefined)),e=W.ents.find(x=>x.alive&&x.tok===t);
  if(e){const p=W.player;qRot(p.q,0,0,1,_f);qRot(p.q,1,0,0,_r);const d=420+e.st.radius;e.x=p.x+_f.x*d+_r.x*160;e.y=p.y+_f.y*d+_r.y*160+60;e.z=p.z+_f.z*d+_r.z*160;e.vx=e.vy=e.vz=0;qCopy(e.q,p.q);fxWarp(e,sideCol('player'));devLedger(()=>{e.hull=e.st.hull;e.shield=e.st.sCap})}
  feed(`${capName(t)} ${t.name} has joined you in ${DEF[W.sid].name}. Order it from the galaxy map (M).`,'good');return`Spawned ${capName(t)} ${t.name}.`}
{const o=devDo;devDo=function(k){if(k==='fcap'){if(!running||!S)return;const sel=$('devFCapK'),kind=sel?sel.value:'car';const m=devFCap(kind);const el=$('devMsg');if(el)el.textContent=m;SFX.clunk();try{save()}catch(e){}return}return o.apply(this,arguments)}}
{const o=hostRecv;hostRecv=function(L,m){try{if(m&&m.t==='dev'&&m.k==='fdst'){const c=MP.cl[L.peer],pid=c&&c.pid;if(!pid)return;if($('dev').hidden){netMsg(pid,'flash','Developer tools are off: the host has to open the developer panel (Ctrl+Alt+D) first.');return}netMsg(pid,'flash',runAs(pid,()=>devFCap('dst',true)));try{sendFtok(c)}catch(e){}return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
