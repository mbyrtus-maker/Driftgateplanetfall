// ============================================================ Planetfall: planet jobs (More planet features doc, 26 Nov 2026)
// Jobs that come from what is happening on the planets. Each appears only while its trigger holds, sits on the board at the
// poster's docks (and at the colony it concerns), and pays from the poster's treasury. One planet job at a time per pilot.
//   relief   a colony need short for 10 min: land 20/35/55/80 t of it at the colony (by stage) · market value x1.5 + 300 cr
//   airdrop  Med Supplies short while a storm covers the colony: land 10 t of Med during the storm · 1,200 cr, +6 loyalty
//   evac     a colony Rioting or under siege: carry 20 people a trip (40 in an assault hauler) to the owner's nearest
//            station, up to 5 trips · 40 cr a person; the people join another of the owner's colonies
//   pod      a ship destroyed over a surface leaves an escape pod for 10 min: come down within 100 m slowly to pick the pilot
//            up, then dock anywhere · 400 cr (800 if a ground war is on), from the Freeport Compact
//   survey   a power wants a world surveyed: fly under 300 m over three marked areas (Scout) · 500 cr + 150 per site you
//            sample on that world during the job
//   recon    a power besieging a planet's gate: get down to the surface, hold within 1 km of three defence points for 5 s
//            each and get back out within 2 min on the ground · 900 cr (Scout or fighter)
//   rig      a power's rig at half rate for lack of plate or fuel: dock at it with 6 Alloy Plate and 20 t of Hydrane · 600 cr
//            + the goods at market value
//   envoy    a Compact world courted by two sides: carry its envoy to the side you choose · 1,200 cr, +15 favour to that side
// Wreck salvage and dig guard come with the ruins (517_ruins.js), which brings the digging.
const PJX={life:1800,run:3600,shortT:600,rel:[20,35,55,80],relK:1.5,relB:300,air:1200,airN:10,evN:[20,40],evPer:40,evTrips:5,
  pod:[400,800],podT:600,podR:100,surv:500,survPer:150,survN:3,survAlt:300,survR:700,rec:900,recR:1000,recHold:5,recMax:120,
  rig:600,rigPl:6,rigHy:20,env:1200,envFav:15,envMin:15,survEvery:1500,maxPer:2};
const PJX_FIGHT=['interceptor','striker','heavy','wraith','raider','corsair','plunderer','bomber','gunship','lancer'];
function pjxA(w){return(/^[AEIOU]/i.test(w)?'an ':'a ')+w}
function pjxL(){S.pjx=S.pjx||{n:1,L:[]};return S.pjx.L}
function pjxById(id){return pjxL().find(j=>String(j.id)===String(id))||null}
function pjxMine(P){P=P||S.player;return P&&P.pjx?pjxById(P.pjx):null}
function pjxAdd(j){const L=pjxL();if(L.some(x=>x.kind===j.kind&&x.key===j.key))return null;j.id=S.pjx.n++;j.until=S.T+PJX.life;j.t0=S.T;L.push(j);return j}
function pjxDrop(j,why,kind){S.pjx.L=pjxL().filter(x=>x!==j);const P=S.player;if(P.pjx===j.id){P.pjx=null;if(why)feed(why,kind||'warn')}}
function pjxPayer(by){return by==='player'?null:by}
function pjxPay(j,amt,P){P=P||S.player;const T=S.econ.treasury,by=pjxPayer(j.by);let pay=Math.round(amt);if(by){pay=Math.min(pay,Math.max(0,T[by]||0));T[by]-=pay}else pay=0;P.credits+=pay;
  if(STAND_POW.includes(j.by))standWork(P,j.by,PJX.stand||4,'planet job');return pay}
function pjxDone(j,amt,what){const P=S.player,pay=pjxPay(j,amt,P);pjxDrop(j);P.pjx=null;feed(`✓ ${what}: ${fmt(pay)} cr from ${sideName(j.by)}.`,'good');return pay}
function pjxStage(c){return Math.max(0,Math.min(3,c.stage|0))}
function pjxStorm(sid,x,z){try{return typeof wxStormAt==='function'&&!!wxStormAt(sid,x,z)}catch(e){return false}}
function pjxOwnerStation(side,from){let b=null,bd=1e9;for(const id in S.stations){const R=S.stations[id];if(!R||R.owner!==side||R.kind==='outpost')continue;const d=(HOP[from]||{})[id];if(d!=null&&d<bd){bd=d;b=id}}return b}
// ---- triggers (host, every strategic tick)
function pjxTriggers(){const L=pjxL();for(const j of L.slice()){if(!j.taken&&j.until<=S.T)pjxDrop(j);else if(j.taken&&j.until<=S.T)pjxDrop(j,`✕ ${j.title}: out of time.`)}
  for(const c of S.cols||[]){if(c.owner==='player')continue;c.shS=c.shS||{};const by=c.owner;
    for(const k of coNeeds(c)){if((c.store[k]||0)<1){c.shS[k]=c.shS[k]||S.T}else delete c.shS[k];
      if(c.shS[k]&&S.T-c.shS[k]>=PJX.shortT){const n=PJX.rel[pjxStage(c)];pjxAdd({kind:'relief',key:c.id+':'+k,by,colId:c.id,sid:c.sid,k,n,pay:baseValue(k)*n*PJX.relK+PJX.relB,title:`Relief run: ${n} t of ${ITEMS[k].name} to ${c.name}`})}}
    if((c.store.med||0)<1&&coNeeds(c).includes('med')){const q=coPos(c);if(pjxStorm(c.sid,q.x,q.z))pjxAdd({kind:'airdrop',key:c.id,by,colId:c.id,sid:c.sid,k:'med',n:PJX.airN,pay:PJX.air,title:`Medical airdrop: ${PJX.airN} t of Med Supplies to ${c.name}, through the storm`})}
    const w=S.pw&&S.pw[c.sid],war=w&&w.war,riot=typeof loyState==='function'&&loyState(c)>=3;
    if(FAC_IDS.includes(by)&&(riot||war)&&c.pop>1)pjxAdd({kind:'evac',key:c.id,by,colId:c.id,sid:c.sid,trips:PJX.evTrips,title:`Evacuation: carry people out of ${c.name}`});
    if(c.owner==='neutral'){const F=c.fav||{},S2=Object.keys(F).filter(s=>F[s]>=PJX.envMin);if(S2.length>=2)for(const side of S2)pjxAdd({kind:'envoy',key:c.id+':'+side,by:'neutral',colId:c.id,sid:c.sid,side,pay:PJX.env,title:`Envoy: carry ${c.name}'s envoy to ${side==='player'?'your faction':sideName(side)}`})}}
  // recon: a power's gate siege
  for(const sid in S.pw||{}){const W2=S.pw[sid].war;if(W2&&W2.ph==='siege'&&FAC_IDS.includes(W2.att))pjxAdd({kind:'recon',key:sid+':'+W2.att,by:W2.att,sid,pay:PJX.rec,title:`Gate recon: scout the defences of ${PLANETS[sid].name}`})}
  // rigs at half rate
  for(const R of S.rigs||[])if(FAC_IDS.includes(R.owner)&&(R.worn||/^out of fuel/.test(R.st||'')))pjxAdd({kind:'rig',key:R.id,by:R.owner,rigId:R.id,sid:R.sid,pay:PJX.rig,title:`Rig repair: plate and fuel for the ${sideName(R.owner)} rig on ${PLANETS[R.sid].name}`});
  // surveys: now and then a power wants a world it hasn't charted
  S.pjx.svT=S.pjx.svT||{};for(const f of FAC_IDS){if((S.pjx.svT[f]||0)>S.T)continue;S.pjx.svT[f]=S.T+PJX.survEvery*rnd(.7,1.3);
    const L2=Object.keys(PLANETS).filter(sid=>pfSolid(sid)&&prSites(sid).some(s=>!s.kn[f]));if(!L2.length)continue;const sid=pick(L2),r=prRng(prHash('sv'+sid+Math.floor(S.T))),pts=[];
    for(let i=0;i<PJX.survN;i++){const a=r()*TAU,d=1500+r()*4500;pts.push({x:Math.round(Math.cos(a)*d),z:Math.round(Math.sin(a)*d)})}
    pjxAdd({kind:'survey',key:f+':'+sid,by:f,sid,pts,pay:PJX.surv,title:`Survey contract: chart three areas of ${PLANETS[sid].name}`})}}
// ---- escape pods: a ship lost over a surface
{const o=killShip;killShip=function(e,src,at){const r=o.apply(this,arguments);try{if(e&&!NET.cl&&W&&pfSurf(W.sid)&&pfIn(e)&&e.role!=='drone'&&e.role!=='limpet'&&e.cls!=='mite'&&(FAC_IDS.includes(e.side)||e.side==='player'||e.side==='pirate')&&!e.alive){
  const g=pfGas(W.sid)?40:pfH(W.sid,e.x,e.z),w=S.pw&&S.pw[W.sid],hot=!!(w&&w.war),j=pjxAdd({kind:'pod',key:W.sid+':'+(e.id||Math.random()),by:'neutral',sid:W.sid,x:e.x,y:PF.Y+g+4,z:e.z,pay:PJX.pod[hot?1:0],title:`Downed pilot: pick up an escape pod on ${PLANETS[W.sid].name}${hot?' (combat zone)':''}`});
  if(j){j.until=S.T+PJX.podT;feed(`An escape pod is down on ${PLANETS[W.sid].name}: the Freeport Compact pays ${fmt(j.pay)} cr to bring the pilot in.`,'info')}}}catch(er){console.error(er)}return r}}
// ---- the board
function pjxVisible(j,c,P){if(!c)return false;if(j.taken&&j.taken!==pkey())return false;if(P.pjx===j.id)return true;if(j.taken)return false;
  const atCol=P.docked==='col'&&j.colId&&P.colId===j.colId;if(atCol)return true;if(c.owner===j.by&&tradeOK(P,c.owner))return true;
  if(j.by==='neutral'&&c.owner==='neutral')return true;return false}
function pjxNow(j,P){const c=dockCtx(),p=W&&W.player;if(!c)return null;
  if((j.kind==='relief'||j.kind==='airdrop')&&P.docked==='col'&&P.colId===j.colId)return['pjxdo',j.id,`Deliver ${j.n} t of ${ITEMS[j.k].name}`];
  if(j.kind==='evac'&&P.docked==='col'&&P.colId===j.colId&&!(j.aboard>0))return['pjxdo',j.id,'Take people aboard'];
  if(j.kind==='rig'&&P.docked==='rig'&&P.rigId===j.rigId)return['pjxdo',j.id,'Hand over plate and fuel'];
  if(j.kind==='envoy'&&P.docked==='col'&&P.colId===j.colId&&!j.aboard)return['pjxdo',j.id,'Take the envoy aboard'];return null}
function pjxDetail(j){const P=S.player;switch(j.kind){
  case'relief':return`${esc(coById(j.colId)?coById(j.colId).name:'The colony')} is out of ${esc(ITEMS[j.k].name)}. Land ${j.n} t of it at the colony's spaceport. Pays the market value and half again, plus ${PJX.relB} cr.`;
  case'airdrop':return`A storm has closed in over the colony and it has no Med Supplies. Land ${j.n} t at its spaceport while the storm lasts. Pays ${fmt(j.pay)} cr; the colony remembers who came (+6 loyalty).`;
  case'evac':return`Dock at the colony and take ${PJX.evN[0]} people aboard (${PJX.evN[1]} in a hauler that can take an assault bay), then dock at any ${esc(sideName(j.by))} station. ${PJX.evPer} cr a person; up to ${j.trips} more trip${j.trips>1?'s':''}.`;
  case'pod':return`The pod is marked on the surface. Come down to it slowly (within ${PJX.podR} m, under 25 m/s) to take the pilot aboard, then dock anywhere. ${fmt(j.pay)} cr from the Freeport Compact.`;
  case'survey':return`Fly a Scout under ${PJX.survAlt} m over the three marked areas of ${esc(PLANETS[j.sid].name)}. Pays ${fmt(PJX.surv)} cr plus ${PJX.survPer} cr for every deposit you sample there during the job.`;
  case'recon':return`Pass ${esc(PLANETS[j.sid].name)}'s gate, hold within 1 km of each of the three marked defence points for ${PJX.recHold} s, and get back out. Stay on the ground more than 2 minutes and the job is void. Scout or fighter.`;
  case'rig':return`Dock at the rig with ${PJX.rigPl} Alloy Plate and ${PJX.rigHy} t of Hydrane in your hold. Pays ${fmt(PJX.rig)} cr plus the goods at market value.`;
  case'envoy':return`Take the envoy aboard at ${esc(coById(j.colId)?coById(j.colId).name:'the colony')} and dock at ${j.side==='player'?'one of your Stations':'any '+esc(sideName(j.side))+' station'}. ${fmt(PJX.env)} cr, and the world's favour with that side rises by ${PJX.envFav}.`}return''}
{JOBS_H.on(null,o=>function(c,P,srcs,hasOrders,hasMis){const out=o.apply(this,arguments);try{if(S.training)return out;const mine=pjxMine(P);
  for(const j of pjxL()){if(!pjxVisible(j,c,P))continue;const hop=HOP[P.sector]&&HOP[P.sector][j.sid]!=null?HOP[P.sector][j.sid]:0,on=P.pjx===j.id,now=on?pjxNow(j,P):null;
    const ty=j.kind==='salvage'?'mine':j.kind==='survey'||j.kind==='recon'?'scout':j.kind==='rig'||j.kind==='relief'||j.kind==='airdrop'||j.kind==='evac'||j.kind==='envoy'?'haul':'fight';
    out.push({id:'pjx:'+j.id,by:j.by,sid:j.sid,ty,title:esc(j.title),sub:`for ${esc(sideName(j.by))} · ${esc(PLANETS[j.sid]?PLANETS[j.sid].name:'')} · ${on?'yours: '+fmtT(Math.max(0,j.until-S.T))+' left':fmtT(Math.max(0,j.until-S.T))+' on the board'}`,hops:hop,where:hop?`${hop} jump${hop>1?'s':''}`:'here',
      payN:j.pay||0,pay:j.kind==='evac'?`${PJX.evPer} cr each`:`${fmt(j.pay)} cr`,btn:now||(on?['croute',j.sid,'Set course']:['pjxtake',j.id,mine?'Finish your planet job first':'Take the job']),btn2:on?['pjxdrop',j.id,'Drop job']:null,detail:()=>`<p class="note" style="margin:0 0 8px">${pjxDetail(j)}</p>`})}}catch(e){console.error(e)}return out},'493_handover');}
// ---- taking, doing and dropping
function pjxTake(id){const P=S.player,j=pjxById(id);if(!j||j.taken)return'That job has gone.';if(pjxMine(P))return'Finish or drop your planet job first.';
  if(j.kind==='survey'&&!isScoutCls(P.cls))return'Survey contracts need a Scout.';if(j.kind==='recon'&&!isScoutCls(P.cls)&&!PJX_FIGHT.includes(P.cls))return'Gate recon needs a Scout or a fighter.';
  j.taken=pkey();P.pjx=j.id;j.until=S.T+(j.kind==='pod'?Math.max(120,j.until-S.T):PJX.run);if(j.kind==='survey'){j.got=[];j.svd0=(P.svd||[]).filter(x=>x.sid===j.sid).length}if(j.kind==='recon'){j.got=[];j.surfT=0;j.pts=pjxRecPts(j.sid)}
  P.route=j.sid;return`✓ ${j.title}. ${j.kind==='pod'||j.kind==='survey'||j.kind==='recon'?'Marked on the surface.':''}`}
function pjxRecPts(sid){const c=coOf(sid),q=c?coPos(c):{x:0,z:0},r=prRng(prHash('rc'+sid)),L=[];for(let i=0;i<3;i++){const a=r()*TAU,d=700+r()*900;L.push({x:Math.round(q.x+Math.cos(a)*d),z:Math.round(q.z+Math.sin(a)*d),h:0})}return L}
function pjxDo(id){const P=S.player,j=pjxById(id),p=W.player;if(!j||P.pjx!==j.id)return'';const c=coById(j.colId);
  if(j.kind==='relief'||j.kind==='airdrop'){if((P.cargo[j.k]||0)<j.n)return`You need ${j.n} t of ${ITEMS[j.k].name} in your hold.`;if(j.kind==='airdrop'){const q=coPos(c);if(!pjxStorm(c.sid,q.x,q.z))return'The storm has passed: the airdrop is off. (Sell them the goods instead.)'}
    inv.take(P.cargo,j.k,j.n);inv.add(c.store,j.k,j.n);if(c.owner==='neutral'&&typeof loyFav==='function')loyFav(c,loyCourtSide(P),baseValue(j.k)*j.n);if(j.kind==='airdrop'&&typeof loyAdd==='function')loyAdd(c,6);
    pjxDone(j,j.pay,j.kind==='airdrop'?'Medical airdrop delivered':'Relief run delivered');return''}
  if(j.kind==='evac'){const n=Math.min(PJX.evN[asbHauler&&asbHauler(P)?1:0],Math.floor(c.pop*1000-500));if(n<=0)return'No one left who can be moved.';j.aboard=n;c.pop-=n/1000;return`✓ ${n} people aboard. Dock at any ${sideName(j.by)} station.`}
  if(j.kind==='rig'){const R=prRig(j.rigId);if(!R)return'That rig is gone.';if((P.cargo.plate||0)<PJX.rigPl||(P.cargo.hy||0)<PJX.rigHy)return`You need ${PJX.rigPl} Alloy Plate and ${PJX.rigHy} t of Hydrane.`;
    inv.take(P.cargo,'plate',PJX.rigPl);inv.take(P.cargo,'hy',PJX.rigHy);inv.add(R.silo,'plate',PJX.rigPl);inv.add(R.silo,'hy',PJX.rigHy);R.worn=0;pjxDone(j,PJX.rig+PJX.rigPl*baseValue('plate')+PJX.rigHy*baseValue('hy'),'Rig repaired');return''}
  if(j.kind==='envoy'){j.aboard=1;return`✓ The envoy is aboard. Dock at ${j.side==='player'?'one of your Stations':pjxA(sideName(j.side))+' station'}.`}return''}
{DOCK_ACT.on(["pjxdo","pjxdrop","pjxtake"],o=>function(act,arg){if(act==='pjxtake'){dockErr=pjxTake(arg);return}if(act==='pjxdo'){dockErr=pjxDo(arg);return}
  if(act==='pjxdrop'){const j=pjxById(arg),P=S.player;if(j&&P.pjx===j.id){if(j.kind==='evac'&&j.aboard){const c=coById(j.colId);if(c)c.pop+=j.aboard/1000;j.aboard=0}j.taken=null;P.pjx=null;j.until=Math.max(j.until,S.T+300);if(STAND_POW.includes(j.by))standAdd(j.by,-2,'you dropped a job',P);dockErr='Job dropped.'}return}
  return o.apply(this,arguments)},'493_handover');}
// ---- docking finishes some jobs: evacuees, pods and envoys are handed over at a station
function pjxOnDock(){const P=S.player,j=pjxMine(P);if(!j||!P.docked)return;const R=S.stations[P.sector],st=P.docked==='station'&&R?R.owner:null;
  if(j.kind==='evac'&&j.aboard&&st===j.by){const n=j.aboard,c=coById(j.colId),to=(S.cols||[]).find(x=>x!==c&&x.owner===j.by);if(to)to.pop+=n/1000;j.aboard=0;j.trips--;const pay=pjxPay(j,n*PJX.evPer,P);
    feed(`✓ ${n} evacuees landed safe: ${fmt(pay)} cr from ${sideName(j.by)}.${to?` They settle at ${to.name}.`:''}`,'good');if(j.trips<=0||!c||c.pop<1)pjxDrop(j);return}
  if(j.kind==='pod'&&j.aboard&&P.docked){pjxDone(j,j.pay,'The downed pilot is safe');return}
  if(j.kind==='envoy'&&j.aboard&&st&&(st===j.side||(j.side==='player'&&R.owner==='player'))){const c=coById(j.colId);if(c&&c.owner==='neutral'){c.fav=c.fav||{};c.fav[j.side]=Math.min(100,(c.fav[j.side]||0)+PJX.envFav);if(c.fav[j.side]>=LOY.joinFav)loyJoin(c,j.side)}pjxDone(j,j.pay,'Envoy delivered')}}
{const o=openDock;openDock=function(tab){const r=o.apply(this,arguments);try{if(!NET.cl)pjxOnDock()}catch(e){console.error(e)}return r}}
// ---- in flight: pods, survey areas, recon points
function pjxFly(dt){const P=S.player,j=pjxMine(P),p=W&&W.player;if(!j||!p||!p.alive||P.docked||W.sid!==j.sid)return;const on=pfIn(p);
  if(j.kind==='pod'&&on&&!j.aboard){const d=hyp(p.x-j.x,p.y-j.y,p.z-j.z),v=hyp(p.vx,p.vy,p.vz);if(d<PJX.podR&&v<25){j.aboard=1;flash('Pilot aboard: dock anywhere to bring them in.');feed('You picked up the downed pilot. Dock anywhere to bring them in.','good')}}
  if(j.kind==='survey'&&on){const alt=p.y-PF.Y-(pfGas(W.sid)?0:pfH(W.sid,p.x,p.z));for(let i=0;i<j.pts.length;i++){if(j.got.includes(i))continue;const q=j.pts[i];if(alt<PJX.survAlt&&hyp(p.x-q.x,p.z-q.z)<PJX.survR){j.got.push(i);flash(`Survey area ${j.got.length} of ${j.pts.length} charted.`)}}
    if(j.got.length>=j.pts.length){const n=Math.max(0,(P.svd||[]).filter(x=>x.sid===j.sid).length-j.svd0);pjxDone(j,PJX.surv+PJX.survPer*n,`Survey of ${PLANETS[j.sid].name} done${n?` (${n} new site${n>1?'s':''})`:''}`)}}
  if(j.kind==='recon'){if(on){j.surfT+=dt;if(j.surfT>PJX.recMax){pjxDrop(j,`✕ Gate recon over ${PLANETS[j.sid].name} is void: you stayed on the ground too long.`,'bad');return}
      for(let i=0;i<j.pts.length;i++){const q=j.pts[i];if(j.got.includes(i))continue;if(hyp(p.x-q.x,p.z-q.z)<PJX.recR){q.h+=dt;if(q.h>=PJX.recHold){j.got.push(i);flash(`Defence point ${j.got.length} of 3 scouted.`)}}else q.h=0}}
    else if(j.got.length>=3)pjxDone(j,PJX.rec,`Gate recon of ${PLANETS[j.sid].name} done`)}}
{const o=playerUpdate;playerUpdate=function(dt){const r=o.apply(this,arguments);try{if(!NET.cl)pjxFly(dt)}catch(e){console.error(e)}return r}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.colV&&!S.training)pjxTriggers()}catch(e){console.error(e)}return r},'493_handover');}
// ---- markers on the surface
{const o=pfHud;pfHud=function(){const r=o.apply(this,arguments);if(!S||!S.player||!W)return r;try{const P=S.player,j=pjxMine(P),p=W&&W.player,c0=octx;if(!j||!p||P.docked||W.sid!==j.sid||!pfIn(p))return r;c0.save();
  const g=(x,z)=>PF.Y+(pfGas(W.sid)?40:pfH(W.sid,x,z));
  if(j.kind==='pod'&&!j.aboard)prMark(c0,j.x,j.y+20,j.z,'rgba(255,190,90,.95)','Escape pod',10);
  if(j.kind==='survey')j.pts.forEach((q,i)=>{if(!j.got.includes(i))prMark(c0,q.x,g(q.x,q.z)+120,q.z,'rgba(130,220,255,.9)',`Survey area ${i+1} (under ${PJX.survAlt} m)`,10)});
  if(j.kind==='recon')j.pts.forEach((q,i)=>{if(!j.got.includes(i))prMark(c0,q.x,g(q.x,q.z)+60,q.z,'rgba(255,120,100,.9)',`Defence point ${i+1}${q.h>0?' '+Math.floor(q.h/PJX.recHold*100)+'%':''}`,10)});
  c0.restore()}catch(e){console.error(e)}return r}}
