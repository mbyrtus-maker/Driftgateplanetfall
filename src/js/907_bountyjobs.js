//@src 907_bountyjobs.js
// ============================================================ Bounty contracts (the user, 9 Dec 2026)
// "New mission type called Bounty: destroy x number of targets. When powers are at war or to hunt the Brood, or thin out
// the Unbound." A Bounty is a contract on the Jobs board: destroy N ships of one side, anywhere, before the clock runs out.
//   War:     a power at war with another power posts a bounty on its enemy's ships (warWith).
//   Brood:   every power posts Brood hunts while the Brood holds ground.
//   Unbound: every power, and the Freeport Compact at its freeports, posts bounties to thin out the Unbound.
// Each issuer keeps at most one open bounty of each kind; a new one may appear every BTY.every seconds. Untaken bounties lapse
// after BTY.life; taking one starts its own clock (BTY.hold). A pilot holds at most BTY.max bounties at once.
// A kill counts for a taker who did BTY.share of its damage or fired the kill shot (the same damage shares that split the
// ordinary kill bounty). Drones, limpets, Mites and Overgrowth don't count; a capital ship counts BTY.cap.
// Pay: on completion the issuer's treasury pays N x the per-target rate plus BTY.bonus (credits move treasury -> pilot, nothing
// is made: the ledger stays exact), and the work counts as a job for the issuer (standing, war standing, Pilot XP). Taking a
// bounty also makes the issuer the job you fly, so the ordinary kill bounties on its targets are paid by the issuer too.
// Dropping or running out costs nothing but the reward. Guests: take/drop run on the host through dockAction (drop also in
// flight, CO_REMOTE); kills are counted on the host; S.bty reaches guests with the rest of the state.
const BTY={every:120,life:2400,hold:3600,max:2,share:.25,cap:3,bonus:300,p:.35,
  kinds:{war:{n:[4,7],per:220,name:'War bounty'},brood:{n:[6,10],per:160,name:'Brood hunt'},pirate:{n:[4,7],per:240,name:'Unbound cull'}}};
function btyAll(){return(S.bty=S.bty||{L:[]}).L}
function btyFind(id){return btyAll().find(x=>String(x.id)===String(id))}
function btyMine(P){const me=xPilotOfKey(pkeyOf(P));return btyAll().filter(j=>j.taker&&xPilotOfKey(j.taker)===me)}
function btyHops(a,b){return a&&b&&HOP[a]&&HOP[a][b]!=null?HOP[a][b]:9}
function btyFoeName(j){return j.vs==='brood'?'Brood':j.vs==='pirate'?'Unbound':fShort(j.vs)}
function btyIssuer(f){return f==='neutral'?'the Freeport Compact':FACTIONS[f]?FACTIONS[f].name:sideName(f)}
function btyPay(j){return j.n*BTY.kinds[j.k].per+BTY.bonus}
// the hunting ground: the target side's ground nearest the issuer's home (a course to set; kills count anywhere)
// (9 Dec 2026, the user's playtest: an Unbound cull sent him to the Wrack, where Scrapheart's peace keeps the Unbound off an
// independent pilot.) The Unbound's ground is their forward lairs, outposts and stations, never the Wrack itself.
function btyGround(f,vs){const home=f==='neutral'?null:FAC_HOME(f),T=[...territory(vs)].filter(sid=>DEF[sid]&&!(vs==='pirate'&&sid===WRACK.sid));
  if(vs==='pirate'){for(const id in S.outposts||{}){const o=S.outposts[id];if(o&&o.owner==='pirate'&&DEF[o.sector]&&o.sector!==WRACK.sid)T.push(o.sector)}try{for(const L of unbLairs())if(L&&DEF[L.sid])T.push(L.sid)}catch(e){}}
  if(!T.length)return null;if(!home)return T[ri(0,T.length-1)];return T.sort((a,b)=>btyHops(home,a)-btyHops(home,b))[0]}
// ---- the issuers' choices
function btyTick(){if(NET.cl||!S||S.training||!S.econ||S.unb)return;if(S.T<(S.btyT||0))return;S.btyT=S.T+BTY.every;const L=btyAll(),T=S.T;
  for(let i=L.length-1;i>=0;i--){const j=L[i];if(T<=j.until)continue;if(j.taker)keyFeed(j.taker,`Your ${BTY.kinds[j.k].name} for ${btyIssuer(j.f)} ran out (${j.got}/${j.n} destroyed).`,'warn');L.splice(i,1)}
  const open=(f,k)=>L.some(j=>j.f===f&&j.k===k),rich=(f,k,n)=>(S.econ.treasury[f]||0)>=1.5*(n*BTY.kinds[k].per+BTY.bonus);
  const post=(f,k,vs)=>{const K=BTY.kinds[k],n=ri(K.n[0],K.n[1]);if(open(f,k)||!rich(f,k,n)||Math.random()>BTY.p)return;L.push({id:S.nextId++,k,f,vs,n,got:0,sid:btyGround(f,vs),T0:T,until:T+BTY.life})};
  for(const f of FAC_IDS){if(!S.stations[FAC_HOME(f)]||S.stations[FAC_HOME(f)].owner!==f)continue;
    const foes=FAC_IDS.filter(g=>g!==f&&warWith(f,g));if(foes.length&&!open(f,'war'))post(f,'war',foes[ri(0,foes.length-1)]);
    if(territory('brood').size)post(f,'brood','brood');post(f,'pirate','pirate')}
  if(Object.values(S.stations).some(R=>R&&R.owner==='neutral'))post('neutral','pirate','pirate')}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{btyTick()}catch(e){console.error(e)}return r},'907_bountyjobs');}
// ---- kills that count (on the host): after the kill is paid as usual
function btyWorth(e){if(!e||e.type!=='ship'||e.isPlayer||e.rp||e.side==='player')return 0;if(['drone','limpet','og'].includes(e.role)||e.cls==='mite')return 0;return e.role==='frigate'?BTY.cap:1}
function btyKill(e,src,at){if(NET.cl||!S||S.training)return;const w=btyWorth(e);if(!w)return;const vs=e.side==='pirate'?'pirate':e.side==='brood'?'brood':sideNorm(e.side);
  const L=btyAll().filter(j=>j.taker&&j.vs===vs&&S.T<=j.until);if(!L.length)return;
  const D=e.dmg||{},killer=at&&at.gk?at.gk:at&&at.src&&at.src.rp?at.src.rp:src==='player'?'me':null;let tot=0;for(const k in D)tot+=D[k];
  const who=new Set();for(const k in D)if(k!=='_ai'&&tot>0&&D[k]/tot>=BTY.share)who.add(xPilotOfKey(k));if(killer)who.add(xPilotOfKey(killer));
  for(const j of L){const P=xPilotOfKey(j.taker);if(!P||!who.has(P))continue;j.got=Math.min(j.n,j.got+w);
    if(j.got>=j.n)btyDone(P,j);else keyFeed(j.taker,`◎ Bounty: ${btyFoeName(j)} ${killNoun(e)} destroyed, ${j.got}/${j.n}.`,'good')}}
{const o=payKill;payKill=function(e,src,at){const r=o.apply(this,arguments);try{btyKill(e,src,at)}catch(x){console.error(x)}return r}}
function btyDone(P,j){const L=btyAll(),i=L.indexOf(j);if(i>=0)L.splice(i,1);const k=j.taker;
  runAs(isMe(k)?null:k,()=>{const Q=S.player,got=transfer(j.f,'player',btyPay(j));
    if(STAND_POW.includes(j.f))standWork(Q,j.f,j.k==='war'?4:3,`a ${BTY.kinds[j.k].name.toLowerCase()}`);else try{pxJob(Q,'a bounty')}catch(x){}
    try{stEv(Q,'bounty')}catch(x){}if(Q.job&&Q.job.id==='bty:'+j.id)Q.job=null;
    feed(`✓ ${BTY.kinds[j.k].name} complete for ${btyIssuer(j.f)}: ${j.n} ${btyFoeName(j)} targets destroyed. +${fmt(got)} cr.`,'good')})}
// ---- the pilot's side
function btyTake(P,id){const j=btyFind(id);if(!j)return'That bounty is over.';if(j.taker&&xPilotOfKey(j.taker)===P)return'You hold this bounty already.';if(j.taker)return'Another pilot has taken this bounty.';
  if(btyMine(P).length>=BTY.max)return`You can hold ${BTY.max} bounties at once.`;if(j.f!=='neutral'&&pilotHostile(P,j.f))return`${fShort(j.f)} won't hire you.`;
  if(P.sworn&&!hostile(P.sworn,j.vs))return`${sideName(P.sworn)} is not at war with the ${btyFoeName(j)}.`;
  try{if(marqOf(P)===j.vs)return`You fly ${fShort(j.vs)}'s letter of marque.`}catch(e){}
  j.taker=pkeyOf(P);j.until=S.T+BTY.hold;if(j.f!=='neutral')P.job={by:j.f,kind:'fight',id:'bty:'+j.id,at:S.T};if(j.sid&&DEF[j.sid]&&j.sid!==P.sector)P.route=j.sid;
  return`✓ ${BTY.kinds[j.k].name} taken for ${btyIssuer(j.f)}: destroy ${j.n} ${btyFoeName(j)} ships within ${Math.round(BTY.hold/60)} minutes, anywhere.${j.sid&&j.sid!==P.sector?` Course set to ${DEF[j.sid].name}, their nearest ground.`:''}`}
function btyDrop(P,id){const j=btyFind(id);if(!j||!j.taker||xPilotOfKey(j.taker)!==P)return'That bounty isn\'t yours.';j.taker=null;j.got=0;j.until=Math.max(S.T+600,j.T0+BTY.life);if(P.job&&P.job.id==='bty:'+j.id)P.job=null;return'Bounty dropped: it\'s back on the board.'}
{DOCK_ACT.on(['btytake','btydrop'],o=>function(act,arg){if(act!=='btytake'&&act!=='btydrop')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}
  dockErr=act==='btytake'?btyTake(S.player,arg):btyDrop(S.player,arg);try{if(!$('dock').hidden)renderDock()}catch(e){}},'907_bountyjobs');}
try{CO_REMOTE.add('btydrop')}catch(e){}
// ---- the Jobs board: the issuer's own stations, and freeports (which post the Compact's and show every power's)
function btyHow(j){return`${btyIssuer(j.f)} pays ${fmt(btyPay(j))} cr when ${j.n} ${btyFoeName(j)} ships are destroyed (capital ships count ${BTY.cap}). Kills count anywhere: yours, or a shared kill where you did at least ${Math.round(BTY.share*100)}% of the damage. Drones, limpets and Mites don't count.${j.sid?` Nearest ${btyFoeName(j)} ground: ${DEF[j.sid].name}.`:''}${j.f!=='neutral'?` While it's your job, ${fShort(j.f)} also pays the usual bounty on each kill.`:''}`}
{JOBS_H.on(null,o=>function(c,P){const out=o.apply(this,arguments);try{if(S.unb||!c||c.kind!=='station'||!Array.isArray(out))return out;
  for(const j of btyAll()){const mineJ=j.taker&&xPilotOfKey(j.taker)===P;if(!mineJ&&!(c.owner===j.f||c.owner==='neutral'))continue;if(!mineJ&&j.f!=='neutral'&&pilotHostile(P,j.f))continue;
    const K=BTY.kinds[j.k],h=j.sid?btyHops(P.sector,j.sid):0;let title=`${K.name}: destroy ${j.n} ${btyFoeName(j)} ships for ${j.f==='neutral'?'the Compact':fShort(j.f)}`,btn=null,need='';
    const sub=`${j.taker?`${j.got}/${j.n} destroyed · `:''}${j.sid?`nearest ground ${DEF[j.sid].name} · `:''}${Math.max(0,Math.round((j.until-S.T)/60))} min left`;
    if(!j.taker)btn=['btytake',j.id,'Take bounty'];else if(mineJ){title='★ '+title+' (yours)';if(j.sid&&j.sid!==P.sector)btn=['croute',j.sid,'Set course']}else{const T=xPilotOfKey(j.taker);need=`Taken by ${esc(T&&T.name||'another pilot')}.`}
    out.push({id:'bty:'+j.id,by:j.f==='neutral'?null:j.f,sid:j.sid,ty:'fight',title:esc(title),sub:esc(sub),hops:h,where:j.sid?(h?`${h} jump${h>1?'s':''}`:'here'):'anywhere',payN:btyPay(j),pay:`${fmt(btyPay(j))} cr`,btn,need,
      detail:()=>`<p class="note" style="margin:0">${esc(btyHow(j))}</p>${mineJ?`<div class="act" style="margin-top:8px"><button class="btn sm" type="button" data-act="btydrop" data-arg="${j.id}">Drop this bounty</button></div>`:''}`})}}catch(e){console.error(e)}return out},'907_bountyjobs');}
// ---- the HUD orders card and the journal's Active tab: one line per bounty you hold, with its count
function btyRows(P){return btyMine(P).map(j=>{const h=j.sid?btyHops(P.sector,j.sid):null,where=!j.sid?'anywhere':j.sid===P.sector?'here':`${DEF[j.sid].name} · ${h} jump${h===1?'':'s'}`;
  return`<div class="oi sd"><div class="om"><i class="otg cmb">Bounty</i>${esc(BTY.kinds[j.k].name)}: ${esc(btyFoeName(j))} ships ${j.got}/${j.n}</div><div class="os"><span>${esc(where)}</span><span class="ok">${fmt(btyPay(j))} cr · ${Math.max(0,Math.round((j.until-S.T)/60))} min</span><!--jrdrop:btydrop:${esc(String(j.id))}--></div></div>`}).join('')}
{const o=jobHudRow;jobHudRow=function(){const r=o.apply(this,arguments);try{if(S&&S.player&&!S.unb)return r+btyRows(S.player)}catch(e){}return r}}
// ---- the storyline: Act V (Offers, a combat hull) asks for one finished bounty
try{const A=ACTS.find(a=>a.n===5);if(A&&!A.steps.some(s=>s[0]==='v_bty'))A.steps.splice(3,0,['v_bty','Finish a Bounty contract from the Jobs board (war, Brood hunt or Unbound cull)',700,P=>stCt(P,'bounty')>=1])}catch(e){console.error(e)}
// ---- the targets are your enemies while you hold the bounty (the user's playtest, 9 Dec 2026: "I took a bounty on unbound
// pirates but they were not marked as hostile and if I fired on them they would fire back but then left me alone.")
// A held War bounty or Unbound cull makes its side hostile to the holder, both ways, for as long as it's held: marked as hostile
// on the HUD, and they keep fighting (no 60-second grudge that lapses, no letter-of-marque truce with the Unbound). The Wrack
// stays neutral ground: in Scrapheart's system the Unbound still leave an independent pilot be (and its haven still docks them).
// The Brood is always hostile. Holding a War bounty on a power also means its stations won't take you in while you hold it.
function btyHolds(P,x){const B=S&&S.bty;if(!B||!B.L.length||!P)return false;const me=xPilotOfKey(pkeyOf(P));return B.L.some(j=>j.taker&&j.vs===x&&j.k!=='brood'&&S.T<=j.until&&xPilotOfKey(j.taker)===me)}
{const o=pilotHostile;pilotHostile=function(P,x){try{const Q=P||S.player;if(x&&x!=='player'&&x!=='neutral'&&!S.unb&&Q&&Q.sworn!==x&&!(x==='pirate'&&Q.sector===WRACK.sid)&&btyHolds(Q,x))return true}catch(e){}return o.apply(this,arguments)}}
