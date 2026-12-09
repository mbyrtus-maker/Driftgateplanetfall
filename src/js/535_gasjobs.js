// ============================================================ Planetfall: gas jobs (user, 28 Nov 2026)
// "Gas jobs should exist. Both prospecting for new gases, building rigs for higher level gases and delivery of gases should all
// be jobs. AI powers should only get starter rigs at the first band, after that either AI or jobs for pilots have to be given to
// do higher level gases. Also gases shouldn't automatically fill powers stations, haulers have to go get the gases from rigs and
// haul it back to stations." And the economy rule: everything works as if pilots were doing it.
//   A power learns gas wells only by a ship going there: its starter knowledge (the Upper band of its nearest gas giant, set at
//   the start), survey data a pilot sells, a Prospect job a pilot finishes, or its own probe run (a real convoy out and back).
//   Below the Upper band it builds a rig only through a Rig Build job, or with its own kit convoy once nobody took the job.
//   Its rigs' output comes home by a pilot on a Gas Delivery job or by its own convoy (the convoy stands aside while a job is open).
// Jobs (Jobs board, at the power's stations and freeports within GJ.near jumps of the gas giant; take one to reserve it):
//   Prospect: probe a band of a gas giant, hand the survey in at any of the power's stations (pays GJ.pros by band).
//   Rig Build: load the power's Rig Kit at its home station (Heavy Hauler, 180 t), deploy it on the well with the mining key:
//     the rig is the power's (pays GJ.rig plus a jump bonus). A kit taken off the job is the power's property: dropping the job
//     away from home, or letting it run out, costs standing.
//   Gas Delivery: dock at the power's rig, load its output (that's not a raid while the job is yours), unload at the power's home
//     station: paid per unit delivered, part loads too.
// Goods move only by ship; credits move treasury to pilot; the ledger stays exact.
const GJ={deepMax:2,near:4,life:1800,hold:3600,aiWait:900,every:60,max:3,pros:[0,900,1500],rig:1600,rigHop:200,delMin:120,delK:.3,delHop:4,pPros:.25,pRig:.3,pDel:.3,standHit:20};
function gjAll(){return(S.gj=S.gj||{L:[],ai:{}}).L}
function gjAiOK(){return(S.gj=S.gj||{L:[],ai:{}}).ai}
function gjMine(P){const k=pkeyOf(P);return gjAll().filter(j=>j.taker===k)}
function gjHome(f){return FAC_HOME(f)}
function gjHops(a,b){return HOP[a]&&HOP[a][b]!=null?HOP[a][b]:9}
function gjDeep(s){return s&&s.m&&s.b>=1}
function gjFind(id){return gjAll().find(x=>String(x.id)===String(id))}
// ---- the powers' choices, each minute
function gjTick(){if(NET.cl||!S||S.training||!S.gasV||!S.econ)return;if(S.T<(S.gjT||0))return;S.gjT=S.T+GJ.every;const L=gjAll(),T=S.T;
  for(let i=L.length-1;i>=0;i--){const j=L[i],gone=()=>{L.splice(i,1)};
    if(j.k==='rig'){const s=prSites(j.sid)[j.i];if(!s||(s.rig&&!j.done)){if(j.kitOut)gjKitLost(j);gone();continue}}
    if(j.k==='del'&&!prRig(j.rig)){gone();continue}
    if(!j.taker&&T-j.T0>GJ.aiWait){gjAiTakeOver(j);gone();continue}
    if(T>j.until){if(j.taker){const P=xPilotOfKey(j.taker);if(P)keyFeed(j.taker,`Your ${gjKindName(j)} job for ${fShort(j.f)} ran out.`,'warn');if(j.kitOut)gjKitLost(j)}gone();continue}}
  for(const f of FAC_IDS){const st=S.econ.stock[f];if(!st||!S.stations[gjHome(f)]||S.stations[gjHome(f)].owner!==f)continue;const home=gjHome(f),Pl=prAiPlanets(f).filter(sid=>pfGas(sid));
    // Prospect: a gas giant it works with a band it doesn't know yet
    if(!L.some(j=>j.f===f&&j.k==='pros')&&Math.random()<GJ.pPros){const C=[];for(const sid of Pl)for(const b of[1,2]){const W2=prSites(sid).filter(s=>s.b===b);if(W2.length&&!W2.some(s=>s.kn[f])&&!haulBusy('gpr:'+f))C.push({sid,b})}
      if(C.length){const c=C.sort((x,y)=>x.b-y.b||gjHops(home,x.sid)-gjHops(home,y.sid))[0];L.push({id:S.nextId++,k:'pros',f,sid:c.sid,b:c.b,pay:GJ.pros[c.b],T0:T,until:T+GJ.life})}}
    // Rig Build: a known deeper well with no rig, a kit in stock, room for another rig
    const mine=(S.rigs||[]).filter(R=>R.owner===f);
    // deeper rigs have their own GJ.deepMax places beside the power's Upper-band rigs
    const deep=mine.filter(R=>gjDeep(prSiteOf(R))).length;
    if(!L.some(j=>j.f===f&&j.k==='rig')&&!haulBusy('rbj:'+f)&&deep<GJ.deepMax&&Math.random()<GJ.pRig){if(!(st.rigkit>0)&&(st.frame||0)>=3&&(st.plate||0)>=120&&(st.coil||0)>=20)craftAbstract(st,'rigkit',1,1);
      if(st.rigkit>0){const C=[];for(const sid of Pl)for(const s of prSites(sid))if(gjDeep(s)&&s.kn[f]&&!s.rig&&prAmt(s)>400)C.push({sid,s});
        if(C.length){const c=C.sort((x,y)=>prAmt(y.s)-prAmt(x.s))[0];L.push({id:S.nextId++,k:'rig',f,sid:c.sid,i:c.s.i,b:c.s.b,pay:GJ.rig+GJ.rigHop*gjHops(home,c.sid),T0:T,until:T+GJ.life})}}}
    // Gas Delivery: a rig whose silo has filled
    for(const R of mine){if(L.some(j=>j.k==='del'&&j.rig===R.id)||haulBusy('rig:'+R.id)||Math.random()>GJ.pDel)continue;const out=gjOut(R),m=Object.keys(out).reduce((a,k)=>a+mass(k)*out[k],0);if(m<GJ.delMin)continue;
      L.push({id:S.nextId++,k:'del',f,sid:R.sid,rig:R.id,unit:gjUnit(R,out),T0:T,until:T+GJ.life,carry:null,got:0})}}}
function gjOut(R){const si=R.silo||{},oR=!(prSiteOf(R)||{}).m,o={};for(const k in si){const n=(si[k]||0)-(k==='plate'||oR&&k==='hy'?(PR.keep[k]||0):0);if(n>0)o[k]=n}return o}
function gjUnit(R,out){const k=Object.keys(out).sort((a,b)=>out[b]-out[a])[0]||'hy',h=gjHops(R.sid,gjHome(R.owner));return Math.max(3,Math.ceil(baseValue(k)*GJ.delK+GJ.delHop*h))}
function gjKindName(j){return j.k==='pros'?'Prospect':j.k==='rig'?'Rig Build':'Gas Delivery'}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{gjTick()}catch(e){console.error(e)}return r},'493_handover');}
// ---- nobody took it: the power does it itself
function gjAiTakeOver(j){const f=j.f,home=gjHome(f);
  if(j.k==='pros'&&!haulBusy('gpr:'+f)&&trPath(home,j.sid)){const st=S.econ.stock[f];if(!(st.plate>0))return;const t=haulSend(f,home,j.sid,{plate:inv.take(st,'plate',1)},'gpr:'+f,'probe run');if(t)t.gprobe={sid:j.sid,b:j.b};else inv.add(st,'plate',1)}
  // nobody built it: the power sends its own kit convoy to that well (the rig is built when it arrives)
  if(j.k==='rig'){const st=S.econ.stock[f],s=prSites(j.sid)[j.i];if(!st||!(st.rigkit>0)||!s||s.rig||!trPath(home,j.sid))return;const load={rigkit:inv.take(st,'rigkit',1),plate:inv.take(st,'plate',Math.min(6,st.plate||0))};const t=haulSend(f,home,j.sid,load,'rbj:'+f,'rig kit');if(t)t.rbuild={sid:j.sid,i:j.i};else inv.addAll(st,load)}}
// a probe run reaches its gas giant: the band's wells become known to the power, and the run heads home
{const o=haulArrive;haulArrive=function(t){try{if(t&&t.gprobe){cvEnd(t,true);for(const s of prSites(t.gprobe.sid))if(s.b===t.gprobe.b)s.kn[t.side]=1;const load=t.load||{};t.load={};
  const back=haulSend(t.side,t.to,gjHome(t.side),load,'gprb:'+t.id,'returning');if(!back)inv.addAll(S.econ.stock[t.side],load);return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the AI's own rig building: no free prospecting, and wells below the Upper band only once a Rig Build job for them went untaken
{const o=prAiTick;prAiTick=function(f){const k0=PR.aiKnow;PR.aiKnow=0;const hid=[];try{for(const sid of prAiPlanets(f))for(const s of prSites(sid))if(gjDeep(s)&&s.kn[f]){s.kn[f]=0;hid.push(s)}
    const mx=PR.aiMax;PR.aiMax=mx+(S.rigs||[]).filter(R=>R.owner===f&&gjDeep(prSiteOf(R))).length;try{return o.apply(this,arguments)}finally{PR.aiMax=mx}}finally{PR.aiKnow=k0;for(const s of hid)s.kn[f]=1}}}
// a rig with an open Gas Delivery job keeps its output for the pilot (the power's convoy stands aside)
{const o=prAiLogistics;prAiLogistics=function(R){const j=gjAll().find(x=>x.k==='del'&&x.rig===R.id);if(!j)return o.apply(this,arguments);const m0=PR.outMin;PR.outMin=1e9;try{return o.apply(this,arguments)}finally{PR.outMin=m0}}}
// ---- the pilot's side
function gjTake(P,id){const j=gjFind(id);if(!j)return'That job is over.';const k=pkeyOf(P);if(j.taker===k)return'You have this job already.';if(j.taker)return'Another pilot has taken this job.';
  if(gjMine(P).length>=GJ.max)return`You can hold ${GJ.max} gas jobs at once.`;if(typeof pilotHostile==='function'&&pilotHostile(P,j.f))return`${fShort(j.f)} won't hire you.`;
  j.taker=k;j.until=Math.max(j.until,S.T+GJ.hold);return`✓ ${gjKindName(j)} job taken for ${FACTIONS[j.f].name}. ${gjHow(j)}`}
function gjHow(j){const pl=PLANETS[j.sid].name,home=S.stations[gjHome(j.f)].name;
  if(j.k==='pros')return`Fly a Scout into ${pl}, dive to the ${PR.bandN[j.b]} band (${PR.bands[j.b][0]}–${PR.bands[j.b][1]} m under the cloud tops) and launch a probe with the mining key; hand the survey in at any ${fShort(j.f)} station.`;
  if(j.k==='rig'){const s=prSites(j.sid)[j.i];return`Load the Rig Kit at ${home} (a Heavy Hauler with 180 t free), fly to ${pl} and deploy it with the mining key on the ${PR.bandN[j.b]} band well${s?` (${prWhat(s)})`:''}, between the cloud tops and 600 m above them.`}
  return`Dock at ${fShort(j.f)}'s rig on ${pl}, load its output, and unload at ${home}: ${fmt(j.unit)} cr a unit.`}
function gjDrop(P,id){const j=gjFind(id);if(!j||j.taker!==pkeyOf(P))return'That job isn\'t yours.';
  if(j.k==='rig'&&j.kitOut){const home=gjHome(j.f);if(P.sector===home&&P.docked==='station'&&(P.cargo.rigkit||0)>0){inv.take(P.cargo,'rigkit',1);inv.add(S.econ.stock[j.f],'rigkit',1);j.kitOut=0}else{gjKitLost(j)}}
  if(j.k==='del'&&j.carry&&Object.keys(j.carry).length){standHit(P,j.f,GJ.standHit,'kept a delivery');j.carry=null}j.taker=null;return'Job dropped: it\'s back on the board.'}
function gjKitLost(j){const P=xPilotOfKey(j.taker);if(P){standHit(P,j.f,GJ.standHit*2,'kept a Rig Kit');keyFeed(j.taker,`${fShort(j.f)} counts its Rig Kit as stolen: standing lost.`,'bad')}j.kitOut=0}
function gjPay(P,j,n,what){const got=transfer(j.f,'player',n);try{standWork(P,j.f,1,what)}catch(e){}return got}
function gjDo(P,id){const j=gjFind(id);if(!j||j.taker!==pkeyOf(P))return'That job isn\'t yours.';const c=dockCtx(),home=gjHome(j.f);
  if(j.k==='pros'){if(!(c&&c.kind==='station'&&c.owner===j.f))return`Hand the survey in at a ${fShort(j.f)} station.`;
    const L=(P.svd||[]).filter(x=>x.sid===j.sid).map(x=>prSites(x.sid)[x.i]).filter(s=>s&&s.b===j.b&&s.smp);if(!L.length)return`No probe data from the ${PR.bandN[j.b]} band of ${PLANETS[j.sid].name} yet.`;
    for(const s of L)s.kn[j.f]=1;const got=gjPay(P,j,j.pay,'a gas survey');gjAll().splice(gjAll().indexOf(j),1);return`✓ Survey handed in: ${L.length} well${L.length>1?'s':''} in the ${PR.bandN[j.b]} band of ${PLANETS[j.sid].name}. +${fmt(got)} cr.`}
  if(j.k==='rig'){if(j.kitOut)return`Deploy the kit on the well at ${PLANETS[j.sid].name}.`;if(!(P.sector===home&&P.docked==='station'))return`Load the kit at ${S.stations[home].name}.`;if(P.cls!=='bulker')return'Only a Heavy Hauler can carry a Rig Kit.';
    const room=W.player.st.cargo-invMass(P.cargo);if(room<mass('rigkit'))return`The Rig Kit needs ${mass('rigkit')} t of hold.`;const st=S.econ.stock[j.f];if(!(st.rigkit>0))return`${fShort(j.f)} has no Rig Kit in store right now.`;
    inv.take(st,'rigkit',1);inv.add(P.cargo,'rigkit',1);j.kitOut=1;return`✓ The Rig Kit is in your hold. ${PLANETS[j.sid].name}: deploy it on the ${PR.bandN[j.b]} band well with the mining key.`}
  if(j.k==='del'){const R=prRig(j.rig);
    if(P.docked==='rig'&&P.rigId===j.rig&&R){const out=gjOut(R);let room=W.player.st.cargo-invMass(P.cargo),n=0;j.carry=j.carry||{};for(const k of Object.keys(out).sort((a,b)=>out[b]-out[a])){const q=Math.min(out[k],Math.floor(room/mass(k)));if(q<=0)continue;inv.take(R.silo,k,q);inv.add(P.cargo,k,q);j.carry[k]=(j.carry[k]||0)+q;room-=q*mass(k);n+=q}
      return n?`✓ Loaded ${n} unit${n>1?'s':''} of the rig's output. Unload at ${S.stations[home].name}.`:'Nothing to load (or no room in your hold).'}
    if(P.sector===home&&P.docked==='station'&&j.carry){let n=0;for(const k in j.carry){const q=Math.min(j.carry[k],P.cargo[k]||0);if(q<=0)continue;inv.take(P.cargo,k,q);inv.add(S.econ.stock[j.f],k,q);j.carry[k]-=q;n+=q;if(j.carry[k]<=0)delete j.carry[k]}
      if(!n)return'None of the rig\'s output is in your hold.';j.got+=n;const got=gjPay(P,j,n*j.unit,'a gas delivery');const left=R?Object.keys(gjOut(R)).length:0;if(!Object.keys(j.carry).length&&!left)gjAll().splice(gjAll().indexOf(j),1);
      return`✓ Delivered ${n} unit${n>1?'s':''} to ${S.stations[home].name}: +${fmt(got)} cr.${left?' More waits at the rig.':''}`}
    return j.carry?`Unload at ${S.stations[home].name}.`:`Dock at the rig on ${PLANETS[j.sid].name} to load its output.`}
  return''}
{DOCK_ACT.on(["gjdo","gjdrop","gjtake"],o=>function(act,arg){if(act!=='gjtake'&&act!=='gjdrop'&&act!=='gjdo')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}
  dockErr=act==='gjtake'?gjTake(S.player,arg):act==='gjdrop'?gjDrop(S.player,arg):gjDo(S.player,arg);try{renderDock()}catch(e){}},'493_handover');}
try{CO_REMOTE.add('gjtake');CO_REMOTE.add('gjdrop')}catch(e){}
// deploying the power's kit makes the rig the power's
{const o=prMakeRig;prMakeRig=function(owner,sid,s){if(owner==='player'){const P=S.player,j=gjMine(P).find(x=>x.k==='rig'&&x.kitOut);if(j){const R=o.call(this,j.f,sid,s);j.kitOut=0;
    const right=j.sid===sid&&j.i===s.i,got=gjPay(P,j,right?j.pay:Math.round(j.pay/2),'a rig build');j.done=1;gjAll().splice(gjAll().indexOf(j),1);
    setTimeout(()=>{try{feed(`✓ Rig built for ${FACTIONS[j.f].name} on ${PLANETS[sid].name}${right?'':' (not the well they asked for: half pay)'}: +${fmt(got)} cr.`,'good')}catch(e){}},0);return R}}return o.apply(this,arguments)}}
// loading a power's rig on your Gas Delivery job isn't a raid
{const o=prRigHtml;prRigHtml=function(c,P){let h=o.apply(this,arguments);try{const R=c.rig,j=R&&gjMine(P).find(x=>x.k==='del'&&x.rig===R.id);if(j)h+=`<div class="rcard"><div class="rt"><span>Your Gas Delivery job</span><span class="rv">${fmt(j.unit)} cr a unit</span></div><div class="note" style="margin:6px 0">Load the output and unload at ${esc(S.stations[gjHome(j.f)].name)}. This is a job, not a raid.</div><div class="act"><button class="btn sm pri" type="button" data-act="gjdo" data-arg="${j.id}">Load the output</button></div></div>`}catch(e){console.error(e)}return h}}
// ---- the Jobs board
{JOBS_H.on(null,o=>function(c,P){const out=o.apply(this,arguments);try{if(S.unb||!c||c.kind!=='station')return out;const k=pkeyOf(P),hop=sid=>gjHops(P.sector,sid),far=n=>n?`${n} jump${n>1?'s':''}`:'here';
  for(const j of gjAll()){const mineJ=j.taker===k;if(!mineJ&&(gjHops(P.sector,j.sid)>GJ.near||!(c.owner===j.f||c.owner==='neutral')))continue;const pl=PLANETS[j.sid].name,home=gjHome(j.f),hereF=c.owner===j.f;
    let title,sub,pay,payN,btn=null,need='',ty='haul';
    if(j.k==='pros'){ty='scout';title=`Prospect: the ${PR.bandN[j.b]} band of ${pl} for ${fShort(j.f)}`;sub=`probe its wells, hand the survey in at a ${fShort(j.f)} station · a Scout's job`;payN=j.pay}
    else if(j.k==='rig'){title=`Rig Build: ${PR.bandN[j.b]} band well on ${pl} for ${fShort(j.f)}`;sub=`load the Rig Kit at ${S.stations[home].name}, deploy it on the well · a Heavy Hauler's job`;payN=j.pay}
    else{const R=prRig(j.rig),out=R?gjOut(R):{},n=Object.values(out).reduce((a,b)=>a+b,0)+(j.carry?Object.values(j.carry).reduce((a,b)=>a+b,0):0);title=`Gas Delivery: ${fShort(j.f)}'s rig on ${pl} to ${S.stations[home].name}`;sub=`${n} units waiting · ${fmt(j.unit)} cr a unit`;payN=n*j.unit}
    pay=`${fmt(payN)} cr`;sub+=` · ${Math.max(0,Math.round((j.until-S.T)/60))} min left`;
    if(!j.taker)btn=['gjtake',j.id,'Take job'];
    else if(mineJ){title='★ '+title+' (yours)';
      if(j.k==='pros'){const have=(P.svd||[]).some(x=>x.sid===j.sid&&prSites(x.sid)[x.i]&&prSites(x.sid)[x.i].b===j.b);btn=have&&hereF?['gjdo',j.id,'Hand in survey']:have?null:['croute',j.sid,'Set course'];need=have?(hereF?'':`Hand it in at a ${fShort(j.f)} station.`):`No probe data from that band yet.`}
      else if(j.k==='rig'){if(j.kitOut){btn=['croute',j.sid,'Set course'];need='The kit is in your hold: deploy it on the well.'}else{btn=P.sector===home?['gjdo',j.id,'Load the Rig Kit']:['croute',home,'Set course'];need=P.cls!=='bulker'?'Needs a Heavy Hauler.':''}}
      else{if(j.carry&&Object.keys(j.carry).length){btn=P.sector===home?['gjdo',j.id,'Deliver']:['croute',home,'Set course'];need=`Carrying ${Object.entries(j.carry).map(([g,n])=>`${n} ${ITEMS[g].name}`).join(', ')}.`}else{btn=['croute',j.sid,'Set course'];need='Dock at the rig to load its output.'}}}
    else{const T=xPilotOfKey(j.taker);need=`Taken by ${esc(T&&T.name||'another pilot')}.`}
    out.push({id:'gj:'+j.id,by:j.f,sid:j.sid,ty,title:esc(title),sub:esc(sub),hops:hop(j.sid),where:far(hop(j.sid)),payN,pay,btn,need,
      detail:()=>`<p class="note" style="margin:0">${esc(gjHow(j))}${j.k==='rig'?' A kit you take off the job is the power\'s: dropping the job away from its home station, or letting it run out, counts as theft.':''}</p>${mineJ?`<div class="act" style="margin-top:8px"><button class="btn sm" type="button" data-act="gjdrop" data-arg="${j.id}">Drop this job</button></div>`:''}`})}}catch(e){console.error(e)}return out},'493_handover');}
