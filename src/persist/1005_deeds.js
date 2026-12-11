//@src persist/1005_deeds.js
// Deeds: how a player power gets a system in a full galaxy (Matt, 11 Dec 2026; PLANETFALL_DESIGN.md, "Agreed: how a player power
// gets a system in a full galaxy"). Persistent galaxy only (S.glen==='persist'). Numbers in DL as agreed ("Numbers work").
// Nothing is made: a deed moves credits (buyer to seller) and a base's ownership; its store either goes with it, paid at market
// price, or is shipped to the seller on a freighter (phMove), so the ledger stays exact and no economy exception is needed.
// - Power deeds: each power sells its Depots and Stations at least DL.hops jumps from its capital (never a home system or the
//   capital): Depot DL.depot, Station + DL.lvl a level; x DL.planet with a planet, x DL.rich in a rich system, x DL.strain while
//   overreach strains it. Never to a pilot at war with it (Hostile standing, pilotHostile; a faction member by its founder's), nor
//   to an Unwelcome one. Sold by the deed broker at that power's capital.
// - Rebel deeds: a system that rebelled to the Freeport Compact (R.rebel), at DL.rebel of the price, paid to the Compact. Its old
//   master thinks a little less of the buyer (DL.rebelHit). Sold at every freeport.
// - Brood deeds: DL.brood for a system the Brood holds, paid to the Compact. Dormant until its Bloom Node is gone (burned by
//   anyone); from then, for DL.hold seconds, nobody but the holder builds there (no power, no other pilot), so the holder can
//   bring a Depot Kit. Unused in that time it lapses, no refund. One live Brood deed per company. Sold at every freeport.
// - A bought base is the company's at once, with its level, buildings, modules and hull, and takes the new-Depot protection
//   (982_newdepot.js) for NDP.t.
// - The deed broker: a new vendor on foot (vendor i:5) at every power's capital (its own deeds) and every freeport (the Compact's
//   deeds, and every power's deed on sale listed with where to buy it). Bought from your company treasury when it is funded, else
//   from your credits.
const DL={depot:60000,lvl:40000,planet:1.25,rich:1.15,richOre:12,strain:.75,rebel:.5,rebelHit:6,brood:5000,hold:7200,hops:3,vi:5};
const dlOn=()=>!!(S&&S.glen==='persist'&&!S.training);
function dlDeeds(){return S.deeds=S.deeds||[]}
function dlFreeports(){return FREEPORTS.map(f=>f.sid).filter(s=>isFreeF(S.stations[s]))}
function dlNearFP(sid){let b=null,bh=1e9;for(const s of dlFreeports()){const h=HOP[sid]&&HOP[sid][s];if(h!=null&&h<bh){bh=h;b=s}}return b}
// what is for sale
function dlPower(R){const f=R&&R.owner;if(!R||!FAC_IDS.includes(f)||R.kind!=='depot'||!(R.hull>0))return false;const cap=FAC_HOME(f);if(DEF[R.sid].home||R.sid===cap)return false;const h=cap&&HOP[cap]?HOP[cap][R.sid]:null;return h!=null&&h>=DL.hops}
function dlRebel(R){return!!(R&&R.owner==='neutral'&&R.rebel&&R.kind!=='free'&&R.hull>0)}
function dlBrood(R){return!!(R&&R.owner==='brood'&&R.kind!=='hive')}
function dlSeller(R){return R.owner==='brood'||R.owner==='neutral'?'neutral':R.owner}
function dlPrice(R){if(dlBrood(R))return DL.brood;let p=DL.depot+(R.pst?DL.lvl*staLvl(R):0);const sid=R.sid,d=DEF[sid];
  try{if(typeof PLANETS!=='undefined'&&PLANETS[sid])p*=DL.planet}catch(e){}if(Object.values(d.ores||{}).reduce((a,b)=>a+b,0)>=DL.richOre)p*=DL.rich;
  p+=dlColVal(R);
  if(dlRebel(R))p*=DL.rebel;else{try{if(typeof ovrStrain==='function'&&ovrStrain(R.owner,sid)>0)p*=DL.strain}catch(e){}}return Math.round(p/100)*100}
// (Matt, 11 Dec 2026: "when you buy the deed to the system you get the colony. So make sure that's included in valuation.")
// The seller's colony in the system goes with the deed, its people, garrison and store with it (the colony eats from its store,
// so it is never shipped away). Its worth: DL.col by stage, DL.colPop a thousand people, and its store at base value; the rebel
// and strain discounts apply to the whole deed. A colony someone else holds stays theirs. No deed while the colony is under assault.
DL.col=[15000,30000,60000,120000];DL.colPop=500;
function dlCol(R){if(!R||typeof coOf!=='function'||dlBrood(R))return null;const c=coOf(R.sid);return c&&c.owner===R.owner?c:null}
function dlColStore(c){let v=0;for(const k in c.store||{}){const n=c.store[k]||0;if(n>0){let b=0;try{b=baseValue(k)}catch(e){}v+=n*Math.max(1,b||0)}}return Math.round(v)}
function dlColVal(R){const c=dlCol(R);if(!c)return 0;return(DL.col[c.stage]||DL.col[0])+DL.colPop*(c.pop||0)+dlColStore(c)}
function dlColWar(R){const c=dlCol(R),w=c&&S.pw&&S.pw[c.sid];return!!(w&&w.war)}
function dlColGive(R,P,prev){if(typeof coOf!=='function')return null;const c=coOf(R.sid);if(!c||c.owner!==prev)return null;
  c.owner='player';c.pid=pkeyOf(P);c.route=null;c.crew=[];c.eco=[];delete c.ccDev;try{const w=S.pw&&S.pw[c.sid];if(w)w.holder=null}catch(e){}return c}
function dlStoreVal(R){const st=dStore(R);let v=0;for(const k in st){const n=st[k]||0;if(n>0)v+=n*Math.max(1,stPrice(R,k)||0)}return Math.round(v)}
function dlList(kind){return Object.values(S.stations||{}).filter(R=>kind==='power'?dlPower(R):kind==='rebel'?dlRebel(R):dlBrood(R)).sort((a,b)=>a.sid<b.sid?-1:1)}
// may this pilot buy it
function dlPayer(P){return coFunded(P)?P.co.w:'player'}
function dlWhy(P,R){if(!R)return'That deed is no longer on sale.';if(!coReady(P))return coNeedTxt();if(P.sworn)return`You fly for ${sideName(P.sworn)}: a sworn pilot holds no bases of their own.`;
  const F=facFounder(P)||P,f=R.owner;
  if(FAC_IDS.includes(f)){if(pilotHostile(F,f))return`${FACTIONS[f].short} won't sell to anyone at war with it.`;if(standOf(f,F)<STAND.dock)return`${FACTIONS[f].short} won't deal with you: your standing is too low.`}
  if(dlColWar(R))return`Its colony is under assault: no deed to ${DEF[R.sid].name} until the fighting ends.`;
  if(dlBrood(R)){const k=pkeyOf(P);if(dlDeeds().some(d=>d.pid===k&&(d.st==='wait'||d.st==='hold')))return'Your company already holds a live Brood deed.';if(dlDeeds().some(d=>d.sid===R.sid&&(d.st==='wait'||d.st==='hold')))return'Someone already holds the deed to that system.'}
  return''}
// the base becomes the company's (a deed, or a flip): store with it, or shipped to the seller
function dlGive(R,P,withStore){const sid=R.sid,prev=R.owner,st=dStore(R);R.stock=R.stock||{};dlColGive(R,P,prev);
  if(withStore)inv.addAll(R.stock,st);else{const load={};for(const k in st)if((st[k]||0)>0)load[k]=st[k];if(Object.keys(load).length){const to=FAC_IDS.includes(prev)?FAC_HOME(prev):dlNearFP(sid);try{phMove(FAC_IDS.includes(prev)?prev:'neutral',sid,to||sid,load,'deed:'+sid+':'+S.nextId++,'a deed handover')}catch(e){console.error(e);inv.addAll(R.stock,load)}}}
  R.store={};R.owner='player';R.pid=pkeyOf(P);R.sell={};R.buy={};R.crew=[];R.eco=R.eco||[];delete R.was;delete R.rebel;devOf(R);R.name=`${DEF[sid].name} ${R.pst?'Station':'Depot'}`;
  if(typeof NDP!=='undefined'){R.ndp=S.T+NDP.t;R.grace=Math.max(R.grace||0,R.ndp)}
  if(S.distress)S.distress=S.distress.filter(d=>d.sid!==sid);try{sectorOwnerReset()}catch(e){}
  try{fallSwap(sid,R,'player');const w=WORLDS[sid];if(w)inW(w,()=>{const E=W.stationEnt;if(E&&E.rec===R){E.shield=R.shield=R.sMax;E.offline=0}})}catch(e){console.error(e)}
  return prev}
// buying (the dock action, on the host for a guest)
function dlBuy(P,key){if(!dlOn())return'No deeds are sold here.';const[t,sid]=String(key).split(':'),R=S.stations[sid];
  const ok=t==='bd'?dlBrood(R):(t==='pw'||t==='pws')?(dlPower(R)||dlRebel(R)):false;if(!ok)return'That deed is no longer on sale.';
  const why=dlWhy(P,R);if(why)return why;const seller=dlSeller(R),base=dlPrice(R),extra=t==='pws'?dlStoreVal(R):0,cost=base+extra,w=dlPayer(P);
  if(wallet(w).get()<cost)return`The deed costs ${fmt(cost)} cr: your ${w==='player'?'credits':'company treasury'} holds ${fmt(Math.floor(wallet(w).get()))}.`;
  const paid=transfer(w,seller,cost);if(paid!==cost){if(paid>0)transfer(seller,w,paid);return'The payment did not go through.'}
  const k=pkeyOf(P),nm=DEF[sid].name,src=w==='player'?' from your credits':` from your company treasury (${fmt(Math.floor(wallet(w).get()))} cr left)`;
  if(t==='bd'){dlDeeds().push({id:S.nextId++,sid,pid:k,T:S.T,st:S.stations[sid]?'wait':'hold',until:S.stations[sid]?0:S.T+DL.hold,paid:cost});
    try{chron(`A company bought the Compact's deed to ${nm}, held by the Brood.`,'',[])}catch(e){}
    return`✓ The deed to ${nm} is yours: ${fmt(cost)} cr${src} to the Freeport Compact. Once its Bloom Node is burned out, nobody but you may build there for ${Math.round(DL.hold/3600)} hours: bring a Depot Kit.`}
  const col=dlCol(R),prev=dlGive(R,P,t==='pws');
  try{chron(`${prev==='neutral'?`The rebels of ${nm} sold their deed`:`${sideName(prev)} sold ${nm}`} to a company.`,'',[prev])}catch(e){}
  const cn=col&&col.owner==='player'?` and ${col.name}`:'';
  return`✓ ${R.name}${cn} ${cn?'are':'is'} your company's: ${fmt(cost)} cr${src} to ${seller==='neutral'?'the Freeport Compact':sideName(seller)}${t==='pws'?', its store included':', its store shipped back to the seller'}. New bases are protected for ${Math.round((typeof NDP!=='undefined'?NDP.t:0)/3600)} hours.`}
// a rebel deed costs the buyer a little standing with the rebels' old master
{const o=dlGive;dlGive=function(R,P,withStore){const from=R&&R.rebel&&R.rebel.from;const r=o.apply(this,arguments);try{if(from&&FAC_IDS.includes(from))standAdd(from,-DL.rebelHit,'bought a rebel deed',P)}catch(e){}return r}}
// ---- Brood deeds: dormant until the node is gone, then the hold
function dlHold(sid){return dlDeeds().find(d=>d.sid===sid&&d.st==='hold'&&S.T<d.until)||null}
function dlTick(){if(!dlOn()||NET.cl)return;for(const d of dlDeeds()){const R=S.stations[d.sid];
    if(d.st==='wait'){if(!R){d.st='hold';d.until=S.T+DL.hold;keyFeed(d.pid,`⚑ The Bloom Node in ${DEF[d.sid].name} is gone: your deed holds the system for ${Math.round(DL.hold/3600)} hours. Bring a Depot Kit.`,'good')}else if(R.owner!=='brood'){d.st='lapsed';keyFeed(d.pid,`Your Brood deed to ${DEF[d.sid].name} lapsed: ${sideName(R.owner)} took the system first.`,'warn')}}
    else if(d.st==='hold'){if(R&&R.owner==='player'&&(R.pid||'me')===d.pid)d.st='used';else if(S.T>=d.until){d.st='lapsed';keyFeed(d.pid,`Your Brood deed to ${DEF[d.sid].name} lapsed: nothing was built in time.`,'warn')}}}
  const L=dlDeeds();if(L.length>80)S.deeds=L.filter(d=>d.st==='wait'||d.st==='hold'||S.T-d.T<86400)}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&S.T>=(S.dlT||0)){S.dlT=S.T+10;dlTick()}}catch(e){console.error(e)}return r},'1005_deeds');
// nobody else builds in a held system: the powers and the Brood (canBuildIn), other pilots (a Depot or a Lair)
{const o=canBuildIn;canBuildIn=function(sid,side){try{if(dlOn()&&side!=='player'&&dlHold(sid))return false}catch(e){}return o.apply(this,arguments)}}
function dlHoldWhy(P,sid){const d=dlOn()&&dlHold(sid);return d&&d.pid!==pkeyOf(P)?`A company holds the deed to ${DEF[sid].name}: nobody else may build here for ${fmtT(d.until-S.T)}.`:''}
{const o=depFresh;depFresh=function(P){try{const w=W&&dlHoldWhy(P,W.sid);if(w)return w}catch(e){}return o.apply(this,arguments)}}
{const o=depFromLair;depFromLair=function(P,L){try{const w=L&&dlHoldWhy(P,L.sid);if(w)return w}catch(e){}return o.apply(this,arguments)}}
{const o=lairSpot;lairSpot=function(P){try{const w=W&&dlHoldWhy(P,W.sid);if(w)return{why:w}}catch(e){}return o.apply(this,arguments)}}
{const o=depMake;depMake=function(P,sid){const R=o.apply(this,arguments);try{const d=dlOn()&&dlHold(sid);if(d&&R&&d.pid===pkeyOf(P))d.st='used'}catch(e){}return R}}
// ---- the deed broker, a vendor on foot
VD_PROP.deed={k:'bmtable',hw:2.2,b:1.1};
function dlBrokerAt(pl){if(!pl||!dlOn())return false;const R=S.stations[pl.sid];if(!R||String(pl.k)!=='st:'+pl.sid)return false;return(R.kind==='core'&&FAC_IDS.includes(R.owner)&&FAC_HOME(R.owner)===R.sid)||isFreeF(R)}
{const o=vdVendors;vdVendors=function(pl){const v=o.apply(this,arguments);try{if(dlBrokerAt(pl)&&!v.some(x=>x.i===DL.vi))return v.concat([{i:DL.vi,kind:'deed',name:'Deed broker',sub:'titles to systems, bought and sold'}])}catch(e){console.error(e)}return v}}
// (Matt, 11 Dec 2026: "Deed broker needs a store in the bazaar") its store is in the market wing (a freeport's Bazaar, a power's
// market floor): dlBazaar below. Where a place has no market wing, a shop of its own off the concourse or another room through a
// door signed "Deed broker" (dlShop, as the other shops); failing that, the booth as before
{const o=vdShopRoom;vdShopRoom=function(P,v,pref){if(v&&v.kind==='deed')return dlBazaar(P,v)||dlShop(P,v,pref||[]);return o.apply(this,arguments)}}
// the market wing is hemmed in by other rooms, so its store is a storefront in the wing itself: it takes over the stall furthest
// from the trading desk (the stall and its keeper go), a broker's desk where the stall stood, records cabinets against the wall
// behind it and a "Deed broker" sign over it
function dlBazaar(P,v){const m=P.rooms.market;if(!m)return false;const y=m.y||0,inM=q=>q.x>m.x0&&q.x<m.x1&&q.z>m.z0&&q.z<m.z1&&Math.abs((q.y||0)-y)<1;
  const L=P.props.filter(q=>q.k==='stall'&&inM(q)).sort((a,b)=>b.x-a.x||a.z-b.z);const q=L[0];if(!q)return false;const yaw=q.yaw||0,s=Math.sin(yaw),c=Math.cos(yaw),x=q.x,z=q.z;
  P.props=P.props.filter(o=>o!==q);P.sol=P.sol.filter(o=>!(Math.abs(o[0]-x)<1.2&&Math.abs(o[1]-z)<1.2&&Math.abs((o[4]||0)-y)<1));P.npc=P.npc.filter(n=>!(n.x!=null&&Math.hypot(n.x-x,n.z-z)<2&&!n.path));
  iwVendorAt(P,VD_PROP.deed.k,x,z,y,yaw,{});try{for(const lx of[-1.7,1.7])P.prop('cabinet',x+lx*c-1.75*s,z-lx*s-1.75*c,y,yaw,{})}catch(e){}
  P.sign(x-.6*s,y+3,z-.6*c,'Deed broker',{far:30,room:'market'});P.stn('vd'+v.i,x+s*1.9,z+c*1.9,y,x,z,v.name,v.sub,{vendor:1,vdi:v.i,perm:'all'});return true}
function dlShop(P,v,pref){const D=VD_PROP.deed,first=['market','markt'],hs=first.concat(pref.filter(r=>!first.includes(r)),Object.keys(P.rooms).filter(r=>!first.includes(r)&&!pref.includes(r)&&!/^(hangar|slip|yard|deck2|stair|backroom|gunshop|kitshop|deedshop)/.test(r)));
  const A=vdAnnex(P,hs,'deedshop','Deed broker',VD_ROOM.shop,'Deed broker')||vdAnnex(P,hs,'deedshop','Deed broker',[6,5.4,3.3],'Deed broker');if(!A)return false;
  const R=A.R,s=Math.sin(A.yaw),c=Math.cos(A.yaw),cx=(R.x0+R.x1)/2,cz=(R.z0+R.z1)/2,half=(A.sd==='n'||A.sd==='s'?R.z1-R.z0:R.x1-R.x0)/2,bk=half-D.b-.45,x=cx-s*bk,z=cz-c*bk;
  iwVendorAt(P,D.k,x,z,A.y,A.yaw,{});try{P.prop('cabinet',x-s*(D.b+.2)+c*1.9,z-c*(D.b+.2)-s*1.9,A.y,A.yaw,{});P.prop('cabinet',x-s*(D.b+.2)-c*1.9,z-c*(D.b+.2)+s*1.9,A.y,A.yaw,{})}catch(e){}
  P.stn('vd'+v.i,x+s*1.9,z+c*1.9,A.y,x,z,v.name,v.sub,{vendor:1,vdi:v.i,perm:'all'});return true}
function dlRow(R,here,P,own){const sid=R.sid,h=HOP[here]&&HOP[here][sid],pr=dlPrice(R),sv=dlBrood(R)?0:dlStoreVal(R),why=own?dlWhy(P,R):'',pl=typeof PLANETS!=='undefined'&&PLANETS[sid];
  const what=dlBrood(R)?'held by the Brood':R.pst?`Station, level ${staLvl(R)}`:'Depot',st=dlBrood(R)?'':` · store ${fmt(Math.round(invMass(dStore(R))))} t`,col=dlCol(R),cs=col?` · with its colony ${col.name}, ${coStage(col)} of ${coPop(col)} people`:'';
  let btn='';if(own){btn=dlBrood(R)?`<button class="btn sm${why?'':' pri'}" type="button" data-lr="vd" data-arg="bd:${sid}"${why?' disabled':''}>Buy · ${fmt(pr)} cr</button>`
      :`<button class="btn sm${why?'':' pri'}" type="button" data-lr="vd" data-arg="pw:${sid}"${why?' disabled':''}>Buy · ${fmt(pr)} cr</button>${sv>0?` <button class="btn sm" type="button" data-lr="vd" data-arg="pws:${sid}"${why?' disabled':''}>With its store · ${fmt(pr+sv)} cr</button>`:''}`}
  else btn=`<span class="note" style="margin:0">at ${esc(FACTIONS[R.owner].short)}'s capital, ${esc(DEF[FAC_HOME(R.owner)].name)}</span>`;
  return`<div style="display:flex;gap:8px;align-items:center;margin:0 0 6px;flex-wrap:wrap"><span style="flex:1;min-width:200px"><b>${esc(DEF[sid].name)}</b> <span class="note" style="margin:0">· ${esc(what)}${st}${pl?' · a planet':''}${esc(cs)} · ${h!=null?h+' jump'+(h===1?'':'s'):'?'}</span>${own&&why?`<div class="note" style="margin:0;color:var(--amber)">${esc(why)}</div>`:''}</span>${btn}</div>`}
function dlHtml(H,pl){const P=S.player,R0=S.stations[pl.sid],fp=isFreeF(R0),here=pl.sid,w=dlPayer(P);
  let h=`<div class="c-title" style="font-size:19px">Deed broker · ${esc(pl.name)}</div><div class="c-sub" style="margin:4px 0 10px">${fp?'The Freeport Compact\'s registry: rebel systems and Brood-held systems':`${esc(FACTIONS[R0.owner].name)} sells its far systems`} · paid from your ${w==='player'?'credits':'company treasury'} (${fmt(Math.floor(wallet(w).get()))} cr)</div><div style="max-height:52vh;overflow:auto;text-align:left">`;
  const sec=(t,L,own,none)=>{h+=`<div class="h3" style="margin:8px 0 6px">${t}</div>`+(L.length?L.map(R=>dlRow(R,here,P,own)).join(''):`<div class="note" style="margin:0 0 6px">${none}</div>`)};
  if(fp){sec('Rebel systems (half price)',dlList('rebel'),true,'No system has rebelled to the Compact.');
    sec(`Brood-held systems (${fmt(DL.brood)} cr: good once the Bloom Node is burned out, then ${Math.round(DL.hold/3600)} hours to build)`,dlList('brood'),true,'The Brood hold nothing outside the Bloom.');
    sec('Sold by the powers, at their capitals',dlList('power'),false,'No power has a system for sale.')}
  else sec(`${esc(FACTIONS[R0.owner].short)} systems for sale (${DL.hops}+ jumps from ${esc(DEF[pl.sid].name)})`,dlList('power').filter(R=>R.owner===R0.owner),true,'Nothing for sale: every system it holds is close to home.');
  const mine=dlDeeds().filter(d=>d.pid===pkeyOf(P)&&(d.st==='wait'||d.st==='hold'));if(mine.length)h+=`<div class="h3" style="margin:10px 0 6px">Your Brood deeds</div>`+mine.map(d=>`<div class="note" style="margin:0 0 4px">${esc(DEF[d.sid].name)}: ${d.st==='wait'?'waiting for the Bloom Node to burn':`yours to build in for ${fmtT(d.until-S.T)}`}</div>`).join('');
  h+=`</div><div class="note" style="margin:8px 0 0">A deed gives you the base with its buildings and modules, and the seller's colony in the system with its people, garrison and store (priced in). Its store goes with it only if you pay for it; otherwise it is shipped to the seller. A power won't sell to anyone at war with it. New bases are protected for ${Math.round((typeof NDP!=='undefined'?NDP.t:0)/3600)} hours.</div>`;
  return h+`${dockErr?`<div class="note" style="margin:10px 0 0;color:${/^✓/.test(dockErr)?'var(--good,#7fe3a0)':'var(--amber)'}">${esc(dockErr)}</div>`:''}<div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div>`}
{const o=vdHtml;vdHtml=function(H){try{const pl=vdPlace(H);if(pl&&H.vdi===DL.vi&&dlBrokerAt(pl))return dlHtml(H,pl)}catch(e){console.error(e)}return o.apply(this,arguments)}}
{const o=vdBuy;vdBuy=function(arg){try{const[pk,vi,key]=String(arg).split('|');if(+vi===DL.vi){const pl=vdPlaceK(pk);if(!pl||!dlBrokerAt(pl))return'The broker is not here.';const R=S.stations[String(key).split(':')[1]];
      if(R&&!isFreeF(S.stations[pl.sid])&&R.owner!==pl.owner)return'This broker sells only its own power\'s deeds.';if(R&&isFreeF(S.stations[pl.sid])&&dlPower(R))return`Sold at ${FACTIONS[R.owner].short}'s capital.`;return dlBuy(S.player,key)}}catch(e){console.error(e);return'The broker can\'t help you right now.'}return o.apply(this,arguments)}}
// ---- black-market contracts on a depot (Jobs -> Black market): blow it up, or flip it at its command console for the client
// Posted by a power at war with the depot's owner (a power, or a declared faction it fights). Paid by the client when done.
// Blow up: done when the depot is destroyed with the taker in the system; Severe heat with its owner. Flip: the new sabotage
// target 'flip' (the command console, a hack): the depot goes to the client, which pays; heat only if identified, as any sabotage.
// A pilot can also flip a depot freelance: it becomes their company's (standing hit with its owner only if identified).
// Depots and Stations up to level DLB.flipLvl, never a home system or a capital.
const DLB={blow:7000,flip:10000,life:7200,every:600,flipLvl:3};
function dlbTarget(R){return!!(R&&R.kind==='depot'&&R.hull>0&&!DEF[R.sid].home&&!(R.pst&&staLvl(R)>DLB.flipLvl)&&(FAC_IDS.includes(R.owner)||R.owner==='player')&&!(typeof ndpProt==='function'&&ndpProt(R))&&!(R.grace>S.T))}
function dlbOwnerFought(f,R){if(FAC_IDS.includes(R.owner))return R.owner!==f&&warWith(f,R.owner);if(R.owner==='player'){const O=xPilotOfKey(R.pid||'me'),F=O&&(facFounder(O)||O);return!!(F&&pilotHostile(F,f))}return false}
function dlbPost(){const L=bmoAll(),T=S.T,terr={};for(const f of FAC_IDS)terr[f]=territory(f);
  for(const f of FAC_IDS){for(const k of['blow','flip']){if(L.some(x=>x.k===k&&x.by===f))continue;const pay=DLB[k];if((S.econ.treasury[f]||0)<pay*2)continue;
      const C=Object.values(S.stations).filter(R=>dlbTarget(R)&&dlbOwnerFought(f,R)&&(NEIGH[R.sid]||[]).some(n=>terr[f].has(n))&&!L.some(x=>(x.k==='blow'||x.k==='flip')&&x.sid===R.sid));if(!C.length)continue;
      const R=C[Math.floor(Math.random()*C.length)];L.push({id:S.nextId++,k,by:f,sid:R.sid,owner:R.owner,opid:R.pid||null,pay,T0:T,until:T+DLB.life,taker:null})}}}
function dlbTick(){if(!dlOn()||NET.cl||S.unb||!S.econ)return;const L=bmoAll();for(let i=L.length-1;i>=0;i--){const x=L[i];if(x.k!=='blow'&&x.k!=='flip')continue;const R=S.stations[x.sid];if(S.T>x.until||!R||R.owner!==x.owner||!dlbOwnerFought(x.by,R))L.splice(i,1)}
  if(S.T>=(S.dlbT||0)){S.dlbT=S.T+DLB.every;dlbPost()}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&S.T>=(S.dlbT2||0)){S.dlbT2=S.T+30;dlbTick()}}catch(e){console.error(e)}return r},'1005_deeds');
function dlbName(x){const R=S.stations[x.sid];return R?R.name:DEF[x.sid].name}
function dlbOwnerName(x){if(x.owner==='player'){const O=xPilotOfKey(x.opid||'me'),F=O&&facFounder(O);return F&&F.decl?F.decl.name:'a company'}return sideName(x.owner)}
{const o=bmoTake;bmoTake=function(P,id){const x=bmoAll().find(y=>String(y.id)===String(id));if(!x||(x.k!=='blow'&&x.k!=='flip'))return o.apply(this,arguments);if(x.taker&&!bmoKeyOk(x.taker,P))return'Someone else has taken it.';x.taker=pkeyOf(P);if(x.sid!==P.sector)P.route=x.sid;
  return x.k==='blow'?`✓ Contract taken: destroy ${dlbName(x)} in ${DEF[x.sid].name}. ${bmoClientName(x.by)} pays ${fmt(x.pay)} cr when it goes down with you in the system.`
    :`✓ Contract taken: flip ${dlbName(x)} in ${DEF[x.sid].name}. Dock there, slip through the service door and hack its command console; it goes to ${bmoClientName(x.by)}, which pays ${fmt(x.pay)} cr.`}}
{JOBS_H.on(null,o=>function(c,P,srcs){const out=o.apply(this,arguments);try{if(!dlOn()||S.unb||!c||c.kind!=='station')return out;
  for(const x of bmoAll()){if(x.k!=='blow'&&x.k!=='flip')continue;const mine=x.taker&&bmoKeyOk(x.taker,P);if(x.taker&&!mine)continue;const sid=x.sid,h=HOP[P.sector]&&HOP[P.sector][sid]!=null?HOP[P.sector][sid]:0,who=dlbOwnerName(x);
    const title=x.k==='blow'?`Blow up ${esc(dlbName(x))}`:`Flip ${esc(dlbName(x))}`,sub=`for ${esc(bmoClientName(x.by))} · ${esc(DEF[sid].name)} (${esc(who)}) · ${x.k==='blow'?'Severe heat with its owner':'heat only if you are seen'}`;
    const det=x.k==='blow'?`${esc(bmoClientName(x.by))} wants the depot gone. Destroy it with you in the system after taking the contract: ${fmt(x.pay)} cr. The system is then open to build in.`
      :`${esc(bmoClientName(x.by))} wants the depot, quietly. Dock there, go through the service door, reach the command console and hack it: the depot flies ${esc(bmoClientName(x.by))}'s flag and ${fmt(x.pay)} cr is yours. Seen, ${esc(who)} knows your face.`;
    out.push({id:'bk:'+x.id,bm:1,by:x.by,sid,ty:x.k==='blow'?'fight':'scout',title,sub:mine?`your contract · ${sub}`:sub,hops:h,where:h?`${h} jump${h>1?'s':''}`:'here',payN:x.pay,pay:`${fmt(x.pay)} cr`,btn:mine?(sid!==P.sector?['croute',sid,'Set course']:null):['bmotake',x.id,'Take the contract'],detail:()=>`<p class="note" style="margin:0">${det}</p>`})}}catch(e){console.error(e)}return out},'1005_deeds');}
// blow up: done when the depot is destroyed (by anyone) with the taker in the system
{const o=razeStation;razeStation=function(sid,by){const R=S.stations[sid];const r=o.apply(this,arguments);try{if(dlOn()&&R&&S.stations[sid]!==R){const L=bmoAll();for(let i=L.length-1;i>=0;i--){const x=L[i];if(x.k!=='blow'||x.sid!==sid)continue;L.splice(i,1);
      const P=x.taker?xPilotOfKey(x.taker):null;if(!P||P.sector!==sid)continue;const got=payKey(x.taker,bmoClientW(x.by),x.pay);if(FAC_IDS.includes(x.owner))bmoHeat(P,x.owner,'Severe','a depot blown up');keyFeed(x.taker,`💥 Contract done: ${DEF[sid].name}'s depot is gone. ${bmoClientName(x.by)} pays +${fmt(got)} cr.`,'good')}}}catch(e){console.error(e)}return r}}
// flip: a new sabotage target, offered only at the service door (never picked for assignments or schemes)
SAB.t.flip={name:'Command console',room:'Command centre',how:'virus',dur:0,pay:1200,txt:'hack the command console: the depot changes hands'};
let DLB_DOOR=0;
{const o=sabTargets;sabTargets=function(R){const L=o.apply(this,arguments);try{if(DLB_DOOR&&dlOn()&&L.length&&dlbTarget(R)&&R.kind!=='core'){const P=S.player,x=bmoAll().find(y=>y.k==='flip'&&y.sid===R.sid&&y.taker&&bmoKeyOk(y.taker,P));if(x||(coReady(P)&&!P.sworn))return L.concat(['flip'])}}catch(e){console.error(e)}return L}}
{const o=sabDoorHtml;sabDoorHtml=function(H){DLB_DOOR=1;try{return o.apply(this,arguments)}finally{DLB_DOOR=0}}}
{const o=sabEnter;sabEnter=function(R,what){DLB_DOOR=1;try{return o.apply(this,arguments)}finally{DLB_DOOR=0}}}
let dlbPend=null;
{const o=sabApply;sabApply=function(what,R,P){if(what==='flip'){dlbPend={sid:R&&R.sid,P:P||S.player};return}return o.apply(this,arguments)}}
function dlbFlip(R,P,ident){if(!R||R.kind!=='depot')return;const prev=R.owner,sid=R.sid,x=bmoAll().find(y=>y.k==='flip'&&y.sid===sid&&y.taker&&bmoKeyOk(y.taker,P));
  if(x){bmoAll().splice(bmoAll().indexOf(x),1);try{captureDepot(sid,x.by)}catch(e){console.error(e)}const got=payKey(x.taker,bmoClientW(x.by),x.pay);
    allFeed(`⚑ ${R.name} in ${DEF[sid].name} now flies ${sideName(x.by)}'s flag: its command console was taken from inside.`,'warn');keyFeed(x.taker,`✓ Contract done: ${DEF[sid].name} is ${bmoClientName(x.by)}'s. +${fmt(got)} cr.`,'good');
    if(ident&&FAC_IDS.includes(prev))bmoHeat(P,prev,'Severe','a depot flipped');return}
  dlGive(R,P,true);if(ident&&FAC_IDS.includes(prev))try{standHit(P,prev,60,'station')}catch(e){}
  try{chron(`${prev==='player'?'A company\'s':sideName(prev)+"'s"} depot in ${DEF[sid].name} was taken from inside by another company.`,'',[prev])}catch(e){}
  feed(`✓ ${R.name} is yours: its command console answers to your company now${ident?'':', and nobody knows how'}.`,'good')}
{const o=sabDone;sabDone=function(oo,M){const pend=dlbPend;dlbPend=null;let flipNow=false;try{if(M&&M.sab&&M.sab.what==='flip'&&(M.sabDoneNow||pend))flipNow=true}catch(e){}
  const r=o.apply(this,arguments);try{if(flipNow&&oo&&oo.res!=='down'){const R=S.stations[M.sab.sid],X=M.stlOut||{};if(R&&R.owner===M.sab.owner)dlbFlip(R,(pend&&pend.P)||S.player,!!X.ident)}}catch(e){console.error(e)}return r}}
