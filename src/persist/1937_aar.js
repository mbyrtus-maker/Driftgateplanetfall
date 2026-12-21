// ============================================================ After action report when your ship is destroyed (Matt, 21 Dec 2026)
// Matt: "My last corvette was destroyed and when I came back to my PC I was at one of the Freeport stations, but had no idea what
// had occurred. Could we get some kind of After Action report if you get destroyed?" Persistent test copy only.
// Before this, a death showed "Hull breached" for 3.2 s, a few feed lines that fade in 16 s, and then the pilot woke docked at
// their home port. A pilot away from the keyboard saw none of it.
// Now, on the server (the host), every hit on a pilot's ship is noted on the ship (who, which side, which weapon, how much), and
// when the ship is destroyed a report is written on the pilot (P.aarLog, the last AAR.keep, saved with the galaxy and sent with the
// pilot's record): when and where, the ship lost, the killing blow, everyone who hit you in the fight and their share of the
// damage, how long the fight lasted, what spilled into the wreck and how long it stays, the hull you relaunched in, any insurance
// voucher, and where you woke up. The pilot's own screen shows the report as soon as they are docked again, and keeps showing it
// until they close it (so it is waiting when they come back to the keyboard, or after a reload). The map's side panel lists the
// last reports ("Ship losses") to open again.
const AAR={keep:6,win:90,show:86400,seenKey:'dgplanetfall.aarSeen'};
const AAR_KIND={laser:'lasers',kinetic:'cannon',missile:'a missile',torpedo:'a torpedo',swarm:'swarm pods',flak:'flak',capital:'capital guns',mine:'a mine',battery:'its main battery',pd:'point defence'};
function aarSide(s){try{if(!s)return'';if(s==='brood')return'Brood';if(s==='player')return'a pilot company';return sideName(s)}catch(e){return String(s||'')}}
// one hit on a pilot's ship: who and with what
function aarWho(srcSide,at){const sh=at&&(at.src||(at.type==='ship'||at.type==='station'?at:null))||null;let nm='';
  try{nm=sh?atkShip(sh):'';const C=sh&&CLASSES[sh.cls];if(C&&nm===C.name&&sh.side!=='player'){const hn=hullName(sh.side,sh.cls);if(hn&&hn!==sh.cls&&hn!==C.name)nm=`${hn} ${C.name}`}}catch(e){}if(!nm&&!srcSide)return{nm:'Unknown',side:'',key:'?'};
  const side=(sh&&sh.side)||srcSide||'';if(!nm)nm=side==='brood'?'Brood fire':`${aarSide(side)} fire`;
  return{nm,side,key:(sh&&(sh.id||sh.rp||sh.name))||nm}}
function aarHull(P,cls){try{const C=CLASSES[cls],h=FAC(P.faction).hulls[cls];return h&&C&&h!==C.name?`${h} ${C.name}`:(h||(C&&C.name)||cls)}catch(e){return cls}}
function aarHome(P){try{const h=pilotHome(P),R=S.stations[h];return R&&R.name||(DEF[h]&&DEF[h].name)||'your home port'}catch(e){return'your home port'}}
function aarItems(o){const ks=Object.keys(o||{}).filter(k=>o[k]>0).sort((a,b)=>o[b]-o[a]);if(!ks.length)return'';
  const t=ks.slice(0,6).map(k=>`${fmt(o[k])} ${ITEMS[k]?ITEMS[k].name:k}`).join(', ');return ks.length>6?`${t} and ${ks.length-6} more`:t}
// note every hit on a pilot's ship (host only); the hit that kills is noted before the kill runs
{const o=damageShip;damageShip=function(e,dmg,srcSide,at,kind){let H=null,pre=0;
  try{if(!NET.cl&&S&&!S.training&&e&&e.alive&&!e.ghost&&(e.isPlayer||e.rp)&&dmg>0){const w=aarWho(srcSide,at),T=S.T;
    e.aarH=(e.aarH||[]).filter(h=>T-h.T<AAR.win);pre=Math.max(0,e.hull)+Math.max(0,e.shield);
    H={T,nm:w.nm,side:w.side,key:String(w.key),k:kind||(at&&at.kind)||'',d:null,pre};e.aarH.push(H);if(e.aarH.length>200)e.aarH.shift()}}catch(err){console.error(err)}
  const r=o.apply(this,arguments);
  try{if(H&&e.alive){H.d=Math.max(0,pre-(Math.max(0,e.hull)+Math.max(0,e.shield)))}}catch(err){}
  return r}}
// the report, written as the ship is lost
function aarCause(p,hits){const last=hits[hits.length-1];if(last&&S.T-last.T<=4)return null;
  try{if(W&&W.wxHere&&W.wxHere.kind==='dust')return'The dust storm wore the hull through (flying fast in dust grinds the hull down).'}catch(e){}
  try{if(typeof pfIn==='function'&&pfIn(p))return'The pressure deep in the gas giant crushed the hull.'}catch(e){}
  return'No weapon hit you in the last seconds: a collision or a hazard broke the hull.'}
{const o=playerDeath;playerDeath=function(p0){if(NET.cl||!S||S.training)return o.apply(this,arguments);let B=null;
  try{const P=S.player,p=p0||(W&&W.player),s=S.sectors[W.sid];B={P,p,s,cls:P.cls,n:s&&s.crates?s.crates.length:0,vch:P.voucher,sig:P.sigVch,cargo:Object.assign({},P.cargo||{}),sid:W.sid}}catch(e){console.error(e)}
  const r=o.apply(this,arguments);
  try{if(B)aarWrite(B)}catch(e){console.error(e)}
  return r}}
function aarWrite(B){const{P,p,s}=B,hits=((p&&p.aarH)||[]).filter(h=>S.T-h.T<AAR.win);
  const by={};let tot=0;for(const h of hits){const d=h.d==null?h.pre:h.d;if(!(d>0))continue;tot+=d;const x=by[h.key]||(by[h.key]={nm:h.nm,side:h.side,d:0,n:0,k:{}});x.d+=d;x.n++;if(h.k)x.k[h.k]=(x.k[h.k]||0)+d}
  const L=Object.values(by).sort((a,b)=>b.d-a.d).slice(0,6).map(x=>{const ks=Object.keys(x.k).sort((a,b)=>x.k[b]-x.k[a]);return{nm:x.nm,side:x.side,d:Math.round(x.d),n:x.n,pc:tot?Math.round(x.d/tot*100):0,w:ks.map(k=>AAR_KIND[k]||k).slice(0,2).join(', ')}});
  const last=hits.filter(h=>(h.d==null?h.pre:h.d)>0).pop(),cause=aarCause(p,hits);
  let crate=null;try{if(s&&s.crates&&s.crates.length>B.n){const c=s.crates[s.crates.length-1];crate={what:aarItems(c.inv),t:Math.round(invValue(c.inv)),until:c.until}}}catch(e){}
  const lost=B.cls!==P.cls,vch=P.voucher&&P.voucher!==B.vch?P.voucher.amt:0,sig=P.sigVch&&P.sigVch!==B.sig?P.sigVch.amt:0;
  let pos='';try{const SE=W.stationEnt;if(SE&&p){const d=Math.round(hyp(p.x-SE.x,p.y-SE.y,p.z-SE.z));pos=`${(d/1000).toFixed(1)} km from ${SE.rec&&SE.rec.name||SE.name||'the station'}`}}catch(e){}
  const R={id:`${Math.round(S.T)}-${Math.floor(Math.random()*1e6)}`,T:S.T,sid:B.sid,sys:DEF[B.sid]?DEF[B.sid].name:B.sid,pos,ship:aarHull(P,B.cls),cls:B.cls,
    now:lost?aarHull(P,P.cls):'',kill:last?{nm:last.nm,side:last.side,w:AAR_KIND[last.k]||last.k||''}:null,cause,
    fight:hits.length?Math.max(1,Math.round(last?last.T-hits[0].T:0)):0,hits:hits.length,dmg:Math.round(tot),by:L,
    cargo:aarItems(B.cargo),crate,vch:vch+sig,home:aarHome(P),insured:!!vch};
  P.aarLog=(P.aarLog||[]).concat([R]).slice(-AAR.keep);
  try{feed(`📋 After action report: your ${R.ship} was destroyed in ${R.sys}${R.kill?` by ${R.kill.nm}`:''}. It opens when you are docked; the map's side panel keeps the last ${AAR.keep}.`,'bad')}catch(e){}}
// ---- the pilot's screen
function aarSeen(){try{return JSON.parse(localStorage.getItem(AAR.seenKey)||'[]')}catch(e){return[]}}
function aarMarkSeen(id){try{const L=aarSeen().filter(x=>x!==id);L.push(id);localStorage.setItem(AAR.seenKey,JSON.stringify(L.slice(-40)))}catch(e){}}
function aarHtml(R){const ago=fmtT(Math.max(0,S.T-R.T)),col=s=>{try{return s&&s!=='player'?sideCol(s):'var(--ivory)'}catch(e){return'var(--ivory)'}};
  const kv=(k,v)=>`<span>${k}</span><b style="font-weight:500">${v}</b>`;
  let h=`<div style="font-family:var(--f-display);font-weight:800;font-size:22px;letter-spacing:.06em;color:var(--danger);text-transform:uppercase">After action report</div>`;
  h+=`<div class="note" style="margin:2px 0 10px">Your ${esc(R.ship)} was destroyed ${ago} ago.</div><div class="kv">`;
  h+=kv('Where',`${esc(R.sys)}${R.pos?` · ${esc(R.pos)}`:''}`);
  h+=kv('Killing blow',R.kill?`<span style="color:${col(R.kill.side)}">${esc(R.kill.nm)}</span>${R.kill.side&&R.kill.side!=='player'?` (${esc(aarSide(R.kill.side))})`:''}${R.kill.w?` with ${esc(R.kill.w)}`:''}`:esc(R.cause||'Unknown'));
  if(R.kill&&R.cause)h+=kv('Note',esc(R.cause));
  h+=kv('The fight',R.hits?`${R.hits} hit${R.hits>1?'s':''} in the last ${R.fight} s, ${fmt(R.dmg)} damage to shields and hull`:'No hits recorded');
  h+=`</div>`;
  if(R.by&&R.by.length)h+=`<div class="h3" style="margin-top:10px">Who hit you</div><div class="tblw"><table class="t"><thead><tr><th>Ship</th><th>Side</th><th>Weapons</th><th class="r">Hits</th><th class="r">Damage</th></tr></thead><tbody>${R.by.map(x=>`<tr><td>${esc(x.nm)}</td><td style="color:${col(x.side)}">${esc(aarSide(x.side))}</td><td>${esc(x.w)}</td><td class="r">${x.n}</td><td class="r">${fmt(x.d)} · ${x.pc}%</td></tr>`).join('')}</tbody></table></div>`;
  h+=`<div class="h3" style="margin-top:10px">What it cost</div><div class="kv">`;
  h+=kv('Hull',R.now?`${esc(R.ship)} lost. You relaunched in a ${esc(R.now)}.`:`Your ${esc(R.ship)} was rebuilt (a starter hull is never lost).`);
  if(R.now)h+=kv('Insurance',R.vch?`<span style="color:var(--ok)">Insured: a ${fmt(R.vch)} cr voucher toward another one waits at any shipyard.</span>`:'Not insured. A policy can be bought at a shipyard.');
  h+=kv('Cargo lost',R.cargo?esc(R.cargo):'Hold was empty');
  if(R.crate){const left=R.crate.until-S.T;h+=kv('Wreck salvage',`${esc(R.crate.what)} (about ${fmt(R.crate.t)} cr) ${left>0?`<span style="color:var(--amber)">drifts in ${esc(R.sys)} for ${fmtT(left)} more: fly back and scoop it.</span>`:'has drifted off.'}`)}
  h+=kv('Woke up',`Docked at ${esc(R.home)}, your home port.`);
  h+=`</div>`;return h}
function aarBox(){let el=document.getElementById('aarBox');if(el)return el;el=document.createElement('div');el.id='aarBox';
  el.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;width:min(640px,94vw);max-height:86vh;overflow:auto;padding:18px 20px;background:rgba(10,14,24,.97);border:1px solid var(--danger);border-radius:8px;box-shadow:0 10px 40px rgba(0,0,0,.6);color:var(--ivory)';
  el.hidden=true;document.body.appendChild(el);
  el.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-aarbtn]');if(!b)return;ev.preventDefault();ev.stopPropagation();const k=b.getAttribute('data-aarbtn');
    if(k==='close'){if(el.dataset.id)aarMarkSeen(el.dataset.id);el.hidden=true}else aarOpen(k)});
  return el}
function aarOpen(id){const L=(S&&S.player&&S.player.aarLog)||[],i=L.findIndex(x=>x.id===id);if(i<0)return;const R=L[i],el=aarBox();el.dataset.id=R.id;
  const nav=(j,t)=>L[j]?`<button class="btn sm" type="button" data-aarbtn="${esc(L[j].id)}">${t}</button>`:'';
  el.innerHTML=aarHtml(R)+`<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px">${nav(i-1,'‹ Earlier loss')}${nav(i+1,'Later loss ›')}<button class="btn" type="button" data-aarbtn="close">Close</button></div>`;
  el.hidden=false;{const dm=document.getElementById('deathMsg');if(dm)dm.hidden=true}}
// show an unread report once the pilot is docked again, or as soon as they join if it came while they were away (it also takes down the "Hull breached" banner, which on the server stays up
// over a guest's dock: the server docks the guest at once, so the guest's own respawn, which hides it, never runs)
function aarTick(){try{if(!S||!S.player||S.training||!running)return;const P=S.player,L=P.aarLog||[];const R=L[L.length-1];if(!R||S.T-R.T>AAR.show)return;
  const el=document.getElementById('aarBox');if(el&&!el.hidden)return;if(!P.docked||S.T-R.T<3.5)return;if(aarSeen().includes(R.id))return;aarOpen(R.id)}catch(e){}}
setInterval(aarTick,1000);
// the map's side panel: the last losses, to read again
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{const L=(S&&S.player&&S.player.aarLog)||[],el=$('mapSide');
  if(L.length&&el&&!el.querySelector('[data-aarlist]')){const d=document.createElement('div');d.setAttribute('data-aarlist','1');
    d.innerHTML=`<div class="h3">Ship losses</div><div class="log">${L.slice().reverse().map(R=>`<div><b>${fmtT(Math.max(0,S.T-R.T))} ago</b>${esc(R.ship)} in ${esc(R.sys)}${R.kill?` · ${esc(R.kill.nm)}`:''} <button class="btn sm" type="button" data-aaropen="${esc(R.id)}">Report</button></div>`).join('')}</div>`;el.appendChild(d)}}catch(e){console.error(e)}return r}}
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-aaropen]');if(!b)return;ev.preventDefault();ev.stopPropagation();aarOpen(b.getAttribute('data-aaropen'))},true);
