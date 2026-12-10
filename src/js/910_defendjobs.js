//@src 910_defendjobs.js
// ============================================================ Defend contracts (the user, 9 Dec 2026)
// "Also add Defend missions (Space Depot, Space station, Outpost) from x for y amount of time." When an offensive is launched
// at a power's or the Freeport Compact's station, depot or outpost (an 'offensive' event: a warring power, the Brood or the
// Unbound), the owner posts a Defend contract on the Jobs board: hold that system against the attacker for DEF_J.min to
// DEF_J.max minutes. Time counts while the taker is in the system (in flight or docked there), sampled each strategic tick (10 s).
// Done when the time is served and the target is still the owner's: the owner's treasury pays (credits move, nothing is made),
// and it counts as a job for the owner (standing, war standing, Pilot XP, the story's Act V). The target falls: the contract
// fails, nothing is paid. Taking it makes the owner the job you fly, so its usual kill bounties on the attackers are its too.
// Untaken contracts close when the attack is over or after DEF_J.life. Guests: take/drop run on the host through dockAction,
// presence is the host's record of the guest, S.dfj reaches guests with the state.
const DEF_J={life:900,grace:600,min:3,max:6,perMin:150,max2:1,base:{outpost:900,depot:1400,station:2200},near:5,
  name:{outpost:'Outpost',depot:'Space Depot',station:'Space Station'}};
function dfjAll(){return(S.dfj=S.dfj||{L:[]}).L}
function dfjFind(id){return dfjAll().find(x=>String(x.id)===String(id))}
function dfjMine(P){const me=xPilotOfKey(pkeyOf(P));return dfjAll().filter(j=>j.taker&&xPilotOfKey(j.taker)===me)}
function dfjOwner(j){return j.st?(S.stations[j.st]||{}).owner:j.out?(S.outposts[j.out]||{}).owner:null}
function dfjFoe(j){return j.att==='brood'?'the Brood':j.att==='pirate'?'the Unbound':FACTIONS[j.att]?FACTIONS[j.att].short:sideName(j.att)}
function dfjBy(f){return f==='neutral'?'the Freeport Compact':FACTIONS[f]?FACTIONS[f].name:sideName(f)}
function dfjPay(j){return DEF_J.base[j.kind]+DEF_J.perMin*j.mins}
// ---- the owners post them when an attack is launched; contracts are closed, done or failed every strategic tick
function dfjTick(){if(NET.cl||!S||S.training||!S.events||S.unb)return;const L=dfjAll(),T=S.T;
  for(const ev of S.events){if(ev.type!=='offensive'||ev.stage==='done'||ev.dfj)continue;ev.dfj=1;const ow=evOwner(ev);if(!(FAC_IDS.includes(ow)||ow==='neutral')||ow===ev.att)continue;
    const R=ev.st?S.stations[ev.st]:null,kind=R?(R.kind==='core'||R.kind==='free'||R.pst?'station':'depot'):'outpost',mins=ri(DEF_J.min,DEF_J.max),j={id:S.nextId++,ev:ev.id,att:ev.att,f:ow,st:ev.st||null,out:ev.target||null,sid:ev.sector,name:ev.stName||(R?R.name:'outpost'),kind,mins,served:0,T0:T,until:T+DEF_J.life};
    if((S.econ.treasury[ow]||0)<dfjPay(j))continue;L.push(j)}
  for(let i=L.length-1;i>=0;i--){const j=L[i],ev=S.events.find(e=>e.id===j.ev),over=!ev||ev.stage==='done';
    if(dfjOwner(j)!==j.f){if(j.taker)keyFeed(j.taker,`✗ Defend contract failed: ${j.name} fell to ${dfjFoe(j)}.`,'bad');L.splice(i,1);continue}
    if(!j.taker){if(over||T>j.until)L.splice(i,1);continue}
    const P=xPilotOfKey(j.taker);if(!P){L.splice(i,1);continue}
    if(T>j.until){keyFeed(j.taker,`Your Defend contract at ${j.name} ran out (${Math.floor(j.served/60)}/${j.mins} min held).`,'warn');L.splice(i,1);continue}
    const dt=Math.min(30,Math.max(0,T-(j.lastT||T)));j.lastT=T;if(P.sector===j.sid&&!(P.dead))j.served+=dt;
    if(j.served>=j.mins*60){L.splice(i,1);dfjDone(P,j)}}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{dfjTick()}catch(e){console.error(e)}return r},'910_defendjobs');}
function dfjDone(P,j){const k=j.taker;runAs(isMe(k)?null:k,()=>{const Q=S.player,got=transfer(j.f,'player',dfjPay(j));standWork(Q,j.f,4,`defending its ${DEF_J.name[j.kind].toLowerCase()}`);
  try{stEv(Q,'defend')}catch(x){}if(Q.job&&Q.job.id==='dfj:'+j.id)Q.job=null;
  feed(`✓ Defend contract complete: you held ${j.name} against ${dfjFoe(j)} for ${j.mins} minutes. ${dfjBy(j.f)} pays +${fmt(got)} cr.`,'good')})}
// ---- the pilot's side
function dfjTake(P,id){const j=dfjFind(id);if(!j)return'That contract is over.';if(j.taker&&xPilotOfKey(j.taker)===P)return'You hold this contract already.';if(j.taker)return'Another pilot has taken this contract.';
  if(dfjMine(P).length>=DEF_J.max2)return'You can hold one Defend contract at a time.';if(j.f!=='neutral'&&pilotHostile(P,j.f))return`${fShort(j.f)} won't hire you.`;
  if(P.sworn&&P.sworn===j.att)return'That attack is your own side\'s.';
  j.taker=pkeyOf(P);j.lastT=S.T;j.until=S.T+j.mins*60+DEF_J.grace+60*btyHops(P.sector,j.sid);if(j.f!=='neutral')P.job={by:j.f,kind:'fight',id:'dfj:'+j.id,at:S.T};if(j.sid!==P.sector)P.route=j.sid;
  return`✓ Defend contract taken for ${dfjBy(j.f)}: hold ${DEF[j.sid].name} against ${dfjFoe(j)} for ${j.mins} minutes.${j.sid!==P.sector?` Course set to ${DEF[j.sid].name}.`:''}`}
function dfjDrop(P,id){const j=dfjFind(id);if(!j||!j.taker||xPilotOfKey(j.taker)!==P)return'That contract isn\'t yours.';j.taker=null;j.served=0;if(P.job&&P.job.id==='dfj:'+j.id)P.job=null;return'Contract dropped: it\'s back on the board.'}
{DOCK_ACT.on(['dfjtake','dfjdrop'],o=>function(act,arg){if(act!=='dfjtake'&&act!=='dfjdrop')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}
  dockErr=act==='dfjtake'?dfjTake(S.player,arg):dfjDrop(S.player,arg);try{if(!$('dock').hidden)renderDock()}catch(e){}},'910_defendjobs');}
try{CO_REMOTE.add('dfjdrop')}catch(e){}
// ---- the Jobs board: the owner's stations, and freeports within DEF_J.near jumps
function dfjHow(j){return`${dfjFoe(j)} ${j.att==='brood'?'are':'is'} attacking ${dfjBy(j.f)}'s ${DEF_J.name[j.kind].toLowerCase()} ${j.name} in ${DEF[j.sid].name}. Be in that system (flying or docked there) for ${j.mins} minutes in all while it still stands: ${fmt(dfjPay(j))} cr. If it falls, the contract fails and pays nothing.${j.f!=='neutral'?` While it's your job, ${fShort(j.f)} also pays the usual bounty on each attacker you shoot down.`:''}`}
{JOBS_H.on(null,o=>function(c,P){const out=o.apply(this,arguments);try{if(S.unb||!c||c.kind!=='station'||!Array.isArray(out))return out;
  for(const j of dfjAll()){const mineJ=j.taker&&xPilotOfKey(j.taker)===P,h=btyHops(P.sector,j.sid);
    if(!mineJ&&!(c.owner===j.f||(c.owner==='neutral'&&h<=DEF_J.near)))continue;if(!mineJ&&j.f!=='neutral'&&pilotHostile(P,j.f))continue;
    let title=`Defend ${DEF_J.name[j.kind]}: ${j.name} against ${dfjFoe(j)}`,btn=null,need='';
    const sub=`${DEF[j.sid].name} · hold ${j.mins} min${j.taker?` · ${Math.floor(j.served/60)}/${j.mins} min held`:''} · for ${j.f==='neutral'?'the Compact':fShort(j.f)}`;
    if(!j.taker)btn=['dfjtake',j.id,'Take contract'];else if(mineJ){title='★ '+title+' (yours)';if(j.sid!==P.sector)btn=['croute',j.sid,'Set course']}else{const T=xPilotOfKey(j.taker);need=`Taken by ${esc(T&&T.name||'another pilot')}.`}
    out.push({id:'dfj:'+j.id,by:j.f==='neutral'?null:j.f,sid:j.sid,ty:'fight',title:esc(title),sub:esc(sub),hops:h,where:h?`${h} jump${h>1?'s':''}`:'here',payN:dfjPay(j),pay:`${fmt(dfjPay(j))} cr`,btn,need,
      detail:()=>`<p class="note" style="margin:0">${esc(dfjHow(j))}</p>${mineJ?`<div class="act" style="margin-top:8px"><button class="btn sm" type="button" data-act="dfjdrop" data-arg="${j.id}">Drop this contract</button></div>`:''}`})}}catch(e){console.error(e)}return out},'910_defendjobs');}
// ---- the HUD orders card and the journal's Active tab
function dfjRows(P){return dfjMine(P).map(j=>{const h=btyHops(P.sector,j.sid),where=j.sid===P.sector?'here: holding':`${DEF[j.sid].name} · ${h} jump${h===1?'':'s'}`;
  return`<div class="oi sd"><div class="om"><i class="otg cmb">Defend</i>${esc(j.name)} vs ${esc(dfjFoe(j))}: ${Math.floor(j.served/60)}/${j.mins} min</div><div class="os"><span>${esc(where)}</span><span class="ok">${fmt(dfjPay(j))} cr</span></div></div>`}).join('')}
{const o=jobHudRow;jobHudRow=function(){const r=o.apply(this,arguments);try{if(S&&S.player&&!S.unb)return r+dfjRows(S.player)}catch(e){}return r}}
// ---- the storyline: Act V's bounty step takes a Defend contract too
try{const A=ACTS.find(a=>a.n===5),s=A&&A.steps.find(s=>s[0]==='v_bty');if(s){s[1]='Finish a Bounty or Defend contract from the Jobs board';s[3]=P=>stCt(P,'bounty')+stCt(P,'defend')>=1}}catch(e){console.error(e)}
// the attackers are your enemies while you hold the contract (as for a held bounty, 907_bountyjobs.js; the Wrack stays neutral)
function dfjHolds(P,x){const B=S&&S.dfj;if(!B||!B.L.length||!P)return false;const me=xPilotOfKey(pkeyOf(P));return B.L.some(j=>j.taker&&j.att===x&&xPilotOfKey(j.taker)===me)}
{const o=pilotHostile;pilotHostile=function(P,x){try{const Q=P||S.player;if(x&&x!=='player'&&x!=='neutral'&&!S.unb&&Q&&Q.sworn!==x&&!(x==='pirate'&&Q.sector===WRACK.sid)&&dfjHolds(Q,x))return true}catch(e){}return o.apply(this,arguments)}}
