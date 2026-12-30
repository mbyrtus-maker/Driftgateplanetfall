// ==== Post a job: every other kind of work (Matt, 30 Dec 2026: "What other jobs can I not post, should probably go over all of
// them" / "Nope just add them all as options"; persistent test copy only). PLANETFALL_DESIGN.md, "Every kind of job can be posted".
// The board has some twenty kinds of work, but a company could post only Supply, Haul, Mine, Guard and (2133) Prospect. PAK below has
// the rest. Each is one table entry: what can be picked, what it pays, and the stops its taker flies.
//  - The taker is a real independent in a real hull (340_indep.js, 604_shipsparts.js): a hauler, fighter or Scout already at work, or
//    a specialist (Heavy Hauler, Salvage ship, Corvette) a freeport's yard builds from its own materials. No materials, the job waits.
//    A raid or a strike is flown by an Unbound crew instead, fitted out from the Unbound's own stores (100_expansion.js).
//  - It flies the lanes system by system and does the work at each stop, with the same effect in view (the ship flies there and holds)
//    and out of view (the stop takes the time in PAX). Goods are loaded, carried and unloaded; nothing is made and nothing jumps.
//  - Shot down, the job fails unpaid and what it carried is salvage. Half done, it is paid for the half.
//  - Work against a power costs standing with it, since you paid for it (PAX.st).
const PAX={near:6,max:40,t:{load:40,drop:40,rig:120,cut:10,hunt:200,sweep:150,picket:10,escort:10,beacon:40,limpet:60,recon:60,claim:120,people:60,settle:60,air:150,sell:60,back:30},
  hunt:5400,picket:1200,escort:1800,eye:900,extra:6,idle:3600,ppl:20,airLoss:.06,smug:.15,smugE:.25,smugK:1.25,heat:15,raidWait:2400,mass:500,
  st:{kill:-2,raid:-4,strike:-6,air:-3}};
Object.assign(IND.line,{heavy:['bulker'],salvor:['salvor'],corvette:['corvette']});
Object.assign(IND.sys,{heavy:['cargo','engine','armor','shield'],salvor:['cargo','engine','armor','shield'],corvette:['weapon','shield','armor','engine']});
const PA_SPEC=['heavy','salvor','corvette'];
// ---- small helpers
const paH=(a,b)=>a===b?0:HOP[a]&&HOP[a][b]!=null?HOP[a][b]:99,paS=(n,w)=>`${n} ${w}${n===1?'':'s'}`,paSys=sid=>DEF[sid]?DEF[sid].name:sid;
function paI(r){return r&&r.ind!=null?indById(r.ind):null}
function paEnt(r){if(!r||!r.live)return null;for(const k in WORLDS)for(const e of WORLDS[k].ents)if(e.pjRun===r.id&&e.alive)return e;return null}
function paHold(r,e){e=e||paEnt(r);return e?e.cargo:(r.load=r.load||{})}
function paCap(r){const I=paI(r);try{return I?indCargo(I):CLASSES[r.cls].cargo}catch(e){return CLASSES[r.cls].cargo}}
function paP(j){return j?xPilotOfKey(j.pid):null}
function paMates(P){const k=pkeyOf(P);return Object.values(S.stations).filter(R=>R&&R.owner==='player'&&!R.ccKey&&(R.pid||'me')===k)}
// a base or colony by key: {sid, name, st (its store), col}
function paBase(key){const c=ccCol(key);if(c)return c.owner==='player'?{key,sid:c.sid,name:c.name,st:c.store,col:c}:null;const R=S.stations[key];return R&&R.owner==='player'&&!R.ccKey?{key,sid:key,name:R.name,st:R.stock,R}:null}
function paSide(s){return s==='brood'?'the Brood':s==='pirate'?'the Unbound':FACTIONS[s]?FACTIONS[s].short:sideName(s)}
function paDock(P,f){return FAC_IDS.includes(f)&&standOf(f,P)>=STAND.dock&&!pilotHostile(P,f)}
// the power scouting work is done for: yours if sworn, the one you do intel for, else the one you stand best with
function paIntel(P){if(P.sworn&&FAC_IDS.includes(P.sworn))return P.sworn;const f=intelFor(P);if(FAC_IDS.includes(f))return f;return FAC_IDS.filter(f=>paDock(P,f)).sort((a,b)=>standOf(b,P)-standOf(a,P))[0]||null}
function paFoes(P){return['brood','pirate',...FAC_IDS.filter(f=>f!==P.sworn&&pilotHostile(P,f))]}
function paLater(r,s){r.nx=S.T+s}
// ---- targets out of view: real ships only (a site's garrison, a raiding party on the lanes)
function paVict(sid,vs){const L=[];for(const k in S.gar||{}){const ro=S.gar[k];if(ro.sid!==sid||!vs.includes(ro.f))continue;for(const m of ro.m)if(!m.live)L.push({f:ro.f,u:{side:ro.f,cls:m.c||'striker',tier:m.t||factionTier(ro.f)},ro,m})}
  for(const q of S.raids||[])if(q.sector===sid&&!q.live&&vs.includes(q.side))for(const x of q.ships||[])L.push({f:q.side,u:{side:q.side,cls:x.cls,tier:x.tier},q,x});return L}
function paCount(sid,vs){let n=0;for(const k in S.gar||{}){const ro=S.gar[k];if(ro.sid===sid&&vs.includes(ro.f))n+=ro.m.length}for(const q of S.raids||[])if(q.sector===sid&&vs.includes(q.side))n+=(q.ships||[]).length;return n}
function paDown(v){const s=S.sectors[v.ro?v.ro.sid:v.q.sector];if(v.ro){const i=v.ro.m.indexOf(v.m);if(i<0)return;v.ro.m.splice(i,1);toDebris(s,v.m.load||{});v.m.load={};v.ro.t=Math.max(v.ro.t||0,S.T+GR.build);return}
  const q=v.q,i=q.ships.indexOf(v.x);if(i<0)return;q.ships.splice(i,1);const ld={};for(const k in v.x.ld||{}){const m=Math.min(v.x.ld[k],(q.kit||{})[k]||0);if(m>0)ld[k]=inv.take(q.kit,k,m)}toDebris(s,ld);if(!q.ships.length&&S.raids.includes(q))raidWipe(q,q.sector,null)}
function paGround(from,vs,max){let b=null,bh=99;for(const sid in S.sectors){const h=paH(from,sid);if(h>max||h>=bh)continue;if(paCount(sid,vs)){b=sid;bh=h}}return b}
function paUnits(r){const I=paI(r),t=clamp(Math.round((I?ratingOf(I):2)/2),2,4),one={side:'neutral',cls:r.cls==='corvette'?'heavy':r.cls,tier:t};return r.cls==='corvette'?[one,{...one},{...one}]:[one]}
// a hunter meets one enemy ship: 'kill', 'lost', 'miss' (they broke off) or 'none' (nobody there)
function paMeet(r,j,sid,vs){const V=paVict(sid,vs);if(!V.length)return'none';const v=pick(V),B=lfBattle(paUnits(r),[v.u]);
  if(B.aWon){paDown(v);paScore(r,j,v.f);return'kill'}return Math.random()<B.lossA*(r.cls==='corvette'?.4:.6)?'lost':'miss'}
function paScore(r,j,f){r.got=(r.got||0)+1;j.fnd=r.got;const P=paP(j);if(P&&FAC_IDS.includes(f))standAdd(f,PAX.st.kill,'you paid to have its ships hunted',P)}
// ---- ending a run
function paEnd(r,j,ok,why,k){const e=paEnt(r),h=paHold(r,e);if(Object.keys(h).some(x=>h[x]>0)){toDebris(S.sectors[r.sector],h);for(const x in h)delete h[x]}
  if(k!=null)r.feeK=clamp(k,0,1);pjRunEnd(r,ok,why);if(e&&e.pjRun===r.id){e.pjRun=null;if(!e.indId)e.role='leave'}}
function paLost(r,j){const sid=r.sector,I=paI(r);toDebris(S.sectors[sid],r.load||{});r.load={};if(I)indDown(I,'outnumbered',sid);pjRunEnd(r,false,`${j.who.replace(/, an independent$/,'')} was shot down in ${paSys(sid)}`)}
// out of goods to deliver: what's aboard goes home to the base's store, then the job ends as told
function paHome(r,j,ok,why,k){r.px.fin={ok,why,k};return{to:[{s:paBase(j.sid)?paBase(j.sid).sid:r.sector,a:'back'}]}}
// ---- what is done at each kind of stop. x: {r, j, P, R, e (its ship when in view)}; returns next / wait / to / end / lost
const PAA={
  load({r,j,e}){const B=paBase(j.sid);if(!B)return{end:0,why:'the base is gone'};const h=paHold(r,e),k=j.g,left=j.n-(r.mv||0),room=paCap(r)-invMass(h);
    const n=Math.min(left,Math.floor(room/mass(k)),Math.floor(B.st[k]||0));if(n<=0){const dn=r.mv||0,why=Math.floor(B.st[k]||0)>0?`${ITEMS[k].name} is too big for its hold`:`no ${ITEMS[k].name} left in the store`;return dn?{end:1,why:`${dn} of ${j.n} delivered, ${why}`,k:dn/j.n}:{end:0,why}}
    inv.take(B.st,k,n);inv.add(h,k,n);r.ab=n;if(j.kind==='rig')for(const[q,m]of[['hy',20],['plate',6]]){const z=Math.min(m,Math.floor(B.st[q]||0),Math.floor((paCap(r)-invMass(h))/mass(q)));if(z>0){inv.take(B.st,q,z);inv.add(h,q,z)}}return{next:1}},
  drop({r,j,e,P}){const h=paHold(r,e),k=j.g;let st=null,c=null;if(j.kind==='relief'){c=coById(+j.item);if(c&&c.owner!=='player')st=c.store}else{const B=paBase(j.item);st=B&&B.st}if(!st)return paHome(r,j,false,'there was nobody left to deliver to');
    const n=inv.take(h,k,h[k]||0);inv.add(st,k,n);r.mv=(r.mv||0)+n;j.fnd=r.mv;
    if(c){const v=baseValue(k)*n;if(c.owner==='neutral')loyFav(c,loyCourtSide(P),v);else if(STAND_POW.includes(c.owner))standAdd(c.owner,Math.min(3,v/400),`relief for ${c.name}`,P);if(typeof loyAdd==='function')loyAdd(c,1)}
    return r.mv<j.n?{to:paTrip(j)}:{end:1,why:`${r.mv} ${ITEMS[k].name} delivered`}},
  gload({r,j,e}){const R=(S.rigs||[]).find(x=>String(x.id)===String(j.item));if(!R||R.owner!=='player')return r.mv?{end:1,why:`${r.mv} t brought in, the rig is gone`,k:r.mv/j.n}:{end:0,why:'the rig is gone'};
    const h=paHold(r,e),out=gjOut(R);let left=j.n-(r.mv||0),got=0;for(const k of Object.keys(out).sort((a,b)=>out[b]-out[a])){const n=Math.min(Math.floor(out[k]),Math.floor(Math.min(left,paCap(r)-invMass(h))/mass(k)));if(n>0){inv.take(R.silo,k,n);inv.add(h,k,n);left-=n*mass(k);got+=n}}
    if(got)return{next:1};if(r.mv)return{end:1,why:`${r.mv} t brought in, the silo is empty`,k:r.mv/j.n};r.w8=(r.w8||0)+1;return r.w8>20?{end:0,why:'the silo stayed empty'}:{wait:120}},
  gdrop({r,j,e}){const B=paBase(j.sid);if(!B)return{end:0,why:'the base is gone'};const h=paHold(r,e),m=Math.round(invMass(h));inv.addAll(B.st,h);for(const k in h)delete h[k];r.mv=(r.mv||0)+m;j.fnd=r.mv;return r.mv<j.n-2?{to:paTrip(j)}:{end:1,why:`${r.mv} t brought in`}},
  rig({r,j,e,P}){const[sid,i]=j.item.split('~'),s=prSites(sid)[+i],h=paHold(r,e);if(!s||s.rig||!rgdFound(s))return paHome(r,j,false,'that deposit has a rig already');if(!inv.take(h,'rigkit',1))return{end:0,why:'the Rig Kit was lost'};
    const R=prMakeRig('player',sid,s);R.pid=j.pid;if(j.xg)rgpSet(R,j.xg);inv.addAll(R.silo,h);for(const k in h)delete h[k];return{end:1,why:`the rig stands on ${PLANETS[sid].name}`}},
  cut({r,j,e}){const w=paWreck(j);const s=S.sectors[r.sector],h=paHold(r,e),cap=paCap(r);if(!w)return Object.keys(h).some(k=>h[k]>0)?{next:1}:r.mv?{end:1,why:`${r.mv} t of salvage brought in`}:{end:0,why:'the wreck is gone'};
    w.until=Math.max(w.until,S.T+SVG.keep);w.svA=S.T;r.acc=(r.acc||0)+SVG.ship.rate*10;for(let g=0;g<200;g++){const p=w.pts.find(q=>oreTotal(q)>0);if(!p)break;const k=mainOre(p),m=mass(k);if(invMass(h)+m>cap)return{next:1};if(m>r.acc)break;r.acc-=m;inv.take(p.ore,k,1);inv.add(h,k,1);p.last=oreTotal(p)}
    w.pts=w.pts.filter(q=>oreTotal(q)>0);if(!w.pts.length){wreckGone(s,w,'empty');return{next:1}}return{wait:10}},
  sdrop({r,j,e}){const B=paBase(j.sid);if(!B)return{end:0,why:'the base is gone'};const h=paHold(r,e),m=Math.round(invMass(h));inv.addAll(B.st,h);for(const k in h)delete h[k];r.mv=(r.mv||0)+m;j.fnd=r.mv;return paWreck(j)?{to:paTrip(j)}:{end:1,why:`${r.mv} t of salvage brought in`}},
  sell({r,j,e,P}){const D=S.stations[j.item],h=paHold(r,e),k=j.g;if(!D||!FAC_IDS.includes(D.owner))return paHome(r,j,false,'the buyer is gone');const f=D.owner,emb=pilotHostile(P,f)||FAC_IDS.some(g=>g!==f&&(pairOf(f,g)||{}).emb),n=h[k]||0;
    if(Math.random()<(emb?PAX.smugE:PAX.smug)){inv.addAll(mkStock(D),h);for(const q in h)delete h[q];smHeat(P,f,PAX.heat,'your smuggler was caught');return{end:0,why:`${paSide(f)}'s customs took the goods`}}
    const pr=Math.max(1,Math.floor(stPrice(D,k)*PAX.smugK)),q=Math.min(n,Math.floor((S.econ.treasury[f]||0)/pr));inv.take(h,k,q);inv.add(mkStock(D),k,q);const got=q?coRun(()=>payTo(P,f,q*pr)):0;if(got>0)transfer(f,'neutral',Math.round(got*BM_CUT));
    const B=paBase(j.sid);if(B&&got)eco(S.stations[j.sid],'jobs',got,`${q} ${ITEMS[k].name} sold on the quiet at ${D.name}`);r.mv=(r.mv||0)+q;j.fnd=r.mv;r.cr=(r.cr||0)+got;if((h[k]||0)>0||!q)return paHome(r,j,r.mv>0,`${r.mv} sold for ${fmt(r.cr)} cr, the buyer could pay for no more`,r.mv/j.n);return r.mv<j.n?{to:paTrip(j)}:{end:1,why:`${r.mv} sold for ${fmt(r.cr)} cr`}},
  back({r,j,e}){const B=paBase(j.sid),h=paHold(r,e),F=r.px.fin||{};if(B&&B.sid===r.sector){inv.addAll(B.st,h);for(const k in h)delete h[k]}return{end:F.ok?1:0,why:F.why,k:F.k}},
  people({r,j}){const c=ccCol(j.sid);if(!c)return{end:0,why:'the colony is gone'};const n=Math.min(PAX.ppl,j.n-(r.mv||0),Math.floor(c.pop*1000-600));if(n<=0)return r.mv?{end:1,why:`${r.mv} people moved`,k:r.mv/j.n}:{end:0,why:'nobody left who can be moved'};c.pop-=n/1000;r.ppl=n;return{next:1}},
  settle({r,j}){const c=ccCol(j.item)||ccCol(j.sid);if(c)c.pop+=r.ppl/1000;const ok=!!ccCol(j.item);r.ppl=0;if(!ok)return{end:0,why:'the other colony is gone'};r.mv=(r.mv||0)+Math.min(PAX.ppl,j.n-(r.mv||0));j.fnd=r.mv;return r.mv<j.n?{to:paTrip(j)}:{end:1,why:`${r.mv} people settled at ${c.name}`}},
  hunt({r,j}){const vs=[j.item];r.t9=r.t9||S.T+PAX.hunt;if((r.got||0)>=j.n)return paTally(r,j);if(S.T>r.t9)return paTally(r,j);const m=paMeet(r,j,r.sector,vs);if(m==='lost')return{lost:1};if((r.got||0)>=j.n)return paTally(r,j);
    if(m==='none'){const g=paGround(r.sector,vs,8);return g&&g!==r.sector?{to:[{s:g,a:'hunt'}]}:{wait:300}}return{wait:PAX.t.hunt}},
  warrant({r,j}){const C=olwById(j.item.slice(2));if(!C||C.st==='dead'||C.st==='caught')return{end:0,why:'someone else closed the warrant'};r.t9=r.t9||S.T+PAX.hunt;if(S.T>r.t9)return{end:0,why:'the trail went cold'};
    if(C.sector!==r.sector)return{to:[{s:C.sector,a:'warrant'}]};if(olwEnt(C))return{wait:60};const B=lfBattle(paUnits(r),[{side:olwSide(C),cls:C.cls&&LF.q[C.cls]?C.cls:'heavy',tier:4}]);
    if(B.aWon){olwGone(C,'dead',(paI(r)||{}).name,'in flight');r.got=1;return{end:1,why:`${olwLabel(C)} is dead`}}return Math.random()<B.lossA*.6?{lost:1}:{wait:PAX.t.hunt}},
  sweep({r,j}){const[sid,f]=j.item.split('~');if((r.got||0)>=j.n)return paTally(r,j);const m=paMeet(r,j,sid,[f]);if(m==='lost')return{lost:1};if((r.got||0)>=j.n)return paTally(r,j);if(m==='none'){r.w8=(r.w8||0)+1;if(r.w8>2)return r.got?{end:1,why:`${paSys(sid)} is clear, ${r.got} destroyed`}:{end:0,why:`nobody was left in ${paSys(sid)}`}}return{wait:PAX.t.sweep}},
  picket({r,j,e}){r.t1=r.t1||S.T+PAX.picket;paEye(j.pid,r.sector,60);for(const q of S.raids||[])if(q.sector===r.sector&&hostile('neutral',q.side)&&!(r.seen=r.seen||[]).includes(q.id)){r.seen.push(q.id);keyFeed(j.pid,`⚠ Your picket in ${paSys(r.sector)} reports ${paSide(q.side)}: ${paS((q.ships||[]).length,'ship')}.`,'warn');if(!e&&paMeet(r,j,r.sector,[q.side])==='lost')return{lost:1}}
    return S.T>=r.t1?{end:1,why:`${PAX.picket/60} minutes on picket`}:{wait:10}},
  escort({r,j}){r.t1=r.t1||S.T+PAX.escort;if(S.T>=r.t1)return{end:1,why:`${PAX.escort/60} minutes of escort`};const w=paWard(r,j);return w&&w.sid!==r.sector?{to:[{s:w.sid,a:'escort'}]}:{wait:10}},
  beacon({r,j}){const[sid,f]=j.item.split('~'),B=S.beacons[sid];if(!B)return{end:0,why:'there is no beacon'};if(B.owner===f&&!bcnCan(B,f))return{end:0,why:`${paSide(f)} holds it already`};if(!bcnCan(B,f)){r.w8=(r.w8||0)+1;return r.w8>8?{end:0,why:'the beacon stayed locked'}:{wait:60}}
    paIn(sid,()=>{if(B.owner===f)beaconSecure(sid,f,j.pid);else beaconFlip(sid,f,j.pid)});return{end:1,why:`the beacon in ${paSys(sid)} is ${paSide(f)}'s`}},
  limpet({r,j,e}){const T=paLimp(j.item),f=j.item.split('~')[2];if(!T||!hostile(f,sideNorm(T.side)))return{end:0,why:'the target is gone'};if(T.sid!==r.sector){r.w8=(r.w8||0)+1;return r.w8>4?{end:0,why:'the target kept moving'}:{to:[{s:T.sid,a:'limpet'}]}}
    const E=W&&W.sid===T.sid&&e?paLimpE(T):null;if(e&&!E)return{wait:20};if(E){if(!limpetPlant(E,f,j.pid,e))return{end:0,why:'the limpet would not hold'}}else{T.rec.pings=T.rec.pings||{};T.rec.pings[f]={by:j.pid,until:S.T+LIMPET_LIFE};keyFeed(j.pid,`🧲 Limpet on ${T.name}: ${paSide(f)} hits it harder for ${LIMPET_LIFE/60} minutes.`,'good')}return{end:1,why:`limpet on ${T.name}`}},
  recon({r,j}){const sid=j.item,D=intelDefence(sid,'player'),c={st:0,cap:0,f:0};for(const u of D)c[u.st?'st':u.cap?'cap':'f']++;const own=intelOwner(sid),P=paP(j),n=paCount(sid,['brood','pirate']);if(P&&FAC_IDS.includes(P.sworn))intelRecord(P.sworn,sid);paEye(j.pid,sid,PAX.eye);
    const rd=(S.raids||[]).filter(q=>q.sector===sid).reduce((a,q)=>a+(q.ships||[]).length,0);return{end:1,why:`${paSys(sid)}: ${own?`held by ${paSide(own)}`:'held by nobody'}, ${c.st?'armed station or outpost':'no guns'}, ${paS(c.f,'fighter')}, ${paS(c.cap,'capital ship')}${rd?`, ${paS(rd,'raider')} passing`:''}. You see it for ${PAX.eye/60} minutes`}},
  claim({r,j,e,P}){const sid=j.at,h=paHold(r,e),w=paClaimWhy(P,sid);if(w)return paHome(r,j,false,w.replace(/\.$/,'').replace(/^./,c=>c.toLowerCase()));if(!kitUnpack('kit_depot',[h])||!haveIn(DEP.cost,[h]))return{end:0,why:'the Depot Kit was lost'};
    let R=null;paAs(j.pid,()=>{const was=new Set(Object.keys(S.stations)),fort={};takeFrom(DEP.cost,[h]);inv.addAll(fort,DEP.cost);R=depMake(P,sid,r.site||stationSite(sid),fort,{});depEnt(R);dmBuilt(P,was,[h])});return R?{end:1,why:`${R.name} stands in ${paSys(sid)}`}:{end:0,why:'nothing could be built'}},
  air({r,j,P}){const[sid,sd]=j.item.split('~'),w=S.pw&&S.pw[sid],W2=w&&w.war;if(!W2)return r.got?{end:1,why:'the fighting has stopped',k:r.got/j.n}:{end:0,why:'the fighting has stopped'};const m=sd==='att'?'d':'a',z=W2.z.filter(z=>z[m]>0).sort((a,b)=>b[m]-a[m])[0],foe=sd==='att'?W2.def:W2.att;
    if(!z){r.w8=(r.w8||0)+1;return r.w8>6?(r.got?{end:1,why:'no targets left',k:r.got/j.n}:{end:0,why:'no targets on the ground'}):{wait:120}}z[m]=Math.max(0,z[m]-1);r.got=(r.got||0)+1;j.fnd=r.got;if(FAC_IDS.includes(foe)&&r.got===1)standAdd(foe,PAX.st.air,'you paid for air support against it',P);
    if(r.got>=j.n)return{end:1,why:`${r.got} ground targets destroyed`};return Math.random()<PAX.airLoss?{lost:1}:{wait:PAX.t.air}}};
function paTally(r,j){const n=r.got||0;return n?{end:1,why:`${n} of ${j.n} destroyed`,k:n/j.n}:{end:0,why:'found nobody to fight'}}
function paIn(sid,fn){return WORLDS[sid]?inW(WORLDS[sid],fn):fn()}
function paWreck(j){const[sid,id]=j.item.split('~'),s=S.sectors[sid];return s&&(s.wrecks||[]).find(w=>String(w.id)===id&&w.pts.some(p=>oreTotal(p)>0))||null}
// why P can't have a Depot built in sid ('' when they can): the same rules as a kit unpacked by hand
function paAs(k,fn){return k==='me'||isMe(k)?fn():runAs(k,fn)}
function paClaimWhy(P,sid){if(!depCan(sid)||broodHeld(sid))return`${paSys(sid)} isn't open to build in.`;if(!coReady(P))return coNeedTxt();return ccapWhy(P)||dlHoldWhy(P,sid)||''}
// what a limpet goes on: a station, an outpost or a capital ship, kept as 'S~<id>~<for>'
function paLimp(t){const[k,id]=t.split('~');if(k==='F'){const q=(S.frigates||[]).find(x=>String(x.id)===id);return q?{k,rec:q,sid:q.sector,side:q.side,name:q.name}:null}const R=k==='S'?S.stations[id]:S.outposts[id];return R&&R.owner?{k,rec:R,sid:k==='S'?id:R.sector,side:R.owner,name:R.name}:null}
function paLimpE(T){return T.k==='S'?W.stationEnt:T.k==='O'?W.outpostEnt:W.ents.find(x=>x.role==='frigate'&&x.tok===T.rec)||null}
// ---- who an escort stays with: you, or the convoy or hauling crew of yours that is out
function paWard(r,j){if(j.item==='me'){const P=paP(j);return P&&DEF[P.sector]?{sid:P.sector,is:x=>isMe(j.pid)&&x.isPlayer||x.rp===j.pid}:null}
  const L=[];for(const t of S.traders||[])if(t.side==='player'&&t.ovk===j.pid&&invMass(t.load||{})>0)L.push({id:'t'+t.id,sid:t.sector,is:x=>x.tradeT===t});for(const q of S.crRuns||[])if((q.pid||'me')===j.pid)L.push({id:'c'+q.id,sid:q.sector,is:x=>x.crRun===q.id});
  for(const q of pjRuns())if(q!==r&&(pjJob(q)||{}).pid===j.pid&&q.px&&['freight','relief','rig','gas','evac','claim'].includes(q.kind))L.push({id:'p'+q.id,sid:q.sector,is:x=>x.pjRun===q.id});
  let w=L.find(x=>x.id===r.wd);if(!w){w=L.sort((a,b)=>paH(r.sector,a.sid)-paH(r.sector,b.sid))[0]||null;r.wd=w&&w.id}return w}
// ---- eyes: what a picket or a scout sees, you see
function paEye(k,sid,s){const E=S.pjEye=S.pjEye||{},M=E[k]=E[k]||{};M[sid]=Math.max(M[sid]||0,S.T+s)}
{const o=playerCov;playerCov=function(){const C=o.apply(this,arguments);try{const M=S.pjEye&&S.pjEye[pkeyOf(S.player)];if(M)for(const sid in M)if(M[sid]>S.T&&!C.has(sid)){const N=new Set(C);for(const q in M)if(M[q]>S.T)N.add(q);return N}}catch(e){}return C}}
// ============================================================ the kinds. opts: what can be picked ([{t, lab, sub, max}]); goods: a second
// pick; n: [least, step] of the amount; mean: the galactic mean; title; stops: the trip
const paOther=(R,P)=>[...paMates(P).map(Q=>({key:Q.sid,sid:Q.sid,name:Q.name})),...uxCols(P).map(c=>({key:ccKey(c),sid:c.sid,name:c.name}))].filter(q=>q.key!==(R.ccKey||R.sid)&&paH(R.sid,q.sid)<99).sort((a,b)=>paH(R.sid,a.sid)-paH(R.sid,b.sid));
const paJ=(R,sid)=>{const h=paH(R.sid,sid);return h?paS(h,'jump'):'here'};
const paStock=(R,ks)=>(ks||PJF_GOODS).filter(k=>ITEMS[k]&&(R.stock[k]||0)>=1);
const paHaul=(m,h)=>{const t=Math.max(1,Math.ceil(m/120));return Math.round(200+t*(80+120*h)+m)};
const paKeyOf=R=>R.ccKey||R.sid;
const PAK={
  freight:{name:'Freight',role:'hauler',say:'A hauler moves goods from this store to another of your bases or colonies.',none:'You have no other base or colony to send goods to.',opts:(R,P)=>paOther(R,P).map(q=>({t:q.key,lab:q.name,sub:paJ(R,q.sid),sid:q.sid})),goods:R=>paStock(R),n:[1,10],cap:(R,o,g)=>Math.min(PAX.mass,Math.floor(R.stock[g]||0)),
    mean:(R,o,n,g)=>paHaul(mass(g)*n,paH(R.sid,o.sid)),title:(j,B)=>`Move ${j.n} ${ITEMS[j.g].name} from ${B} to ${j.lab}`,trip:(j,b)=>[{s:b,a:'load'},{s:j.at,a:'drop'}]},
  gas:{name:'Gas run',role:'hauler',say:'A hauler empties one of your rigs into this store.',none:'You have no rigs with anything in the silo.',opts:(R,P)=>(S.rigs||[]).filter(x=>x.owner==='player'&&(x.pid||'me')===pkeyOf(P)&&paH(R.sid,x.sid)<=8).map(x=>({t:String(x.id),lab:`the rig on ${PLANETS[x.sid].name}`,sub:`${Math.floor(invMass(gjOut(x)))} t · ${paJ(R,x.sid)}`,sid:x.sid,max:Math.floor(invMass(gjOut(x)))})).filter(o=>o.max>=1),n:[1,10],unit:'Tonnes',cap:(R,o)=>o.max,
    mean:(R,o,n)=>paHaul(n,paH(R.sid,o.sid)),title:(j,B)=>`Bring ${j.n} t from ${j.lab} to ${B}`,trip:(j,b)=>[{s:j.at,a:'gload'},{s:b,a:'gdrop'}]},
  bmrun:{name:'Smuggle',role:'hauler',say:'A hauler sells goods from this store on the quiet at a power\'s station, 25% over the market, even one that won\'t deal with you. Customs may take them, and you get the heat.',none:'No power\'s station is within reach.',opts:(R,P)=>FAC_IDS.map(f=>Object.values(S.stations).filter(D=>D&&D.owner===f&&!D.ccKey&&paH(R.sid,D.sid)<=8).sort((a,b)=>paH(R.sid,a.sid)-paH(R.sid,b.sid))[0]).filter(Boolean).map(D=>({t:D.sid,lab:D.name,sub:`${paSide(D.owner)} · ${paJ(R,D.sid)}`,sid:D.sid})),goods:R=>paStock(R).filter(k=>!['colkit','rigkit','kit_depot','kit_station'].includes(k)),n:[1,10],cap:(R,o,g)=>Math.min(PAX.mass,Math.floor(R.stock[g]||0)),
    mean:(R,o,n,g)=>Math.round(paHaul(mass(g)*n,paH(R.sid,o.sid))*1.5+baseValue(g)*n*.1),title:j=>`Smuggle ${j.n} ${ITEMS[j.g].name} into ${j.lab}`,trip:(j,b)=>[{s:b,a:'load'},{s:j.at,a:'sell'}]},
  rig:{name:'Build a rig',role:'heavy',say:'A Heavy Hauler takes a Rig Kit from this store and sets it up on a deposit already found.',none:'No found deposit without a rig within 6 jumps: post a Prospect job first.',opts:(R,P)=>{const L=[];for(const sid in PLANETS){const h=paH(R.sid,sid);if(h>PAX.near||broodHeld(sid))continue;for(const s of prSites(sid).filter(s=>rgdFound(s)&&!s.rig))L.push({t:`${sid}~${s.i}`,lab:`${prWhat(s)} on ${PLANETS[sid].name}`,sub:paJ(R,sid),sid,h})}return L.sort((a,b)=>a.h-b.h)},need:R=>(R.stock.rigkit||0)>=1?'':'This store has no Rig Kit.',good:()=>'rigkit',xg:o=>{const[sid,i]=o.t.split('~');return rgpGases(prSites(sid)[+i])},
    mean:(R,o)=>800+150*paH(R.sid,o.sid),title:j=>`Build a rig on the ${j.lab}`,trip:(j,b)=>[{s:b,a:'load'},{s:j.at,a:'rig'}]},
  salvage:{name:'Salvage',role:'salvor',say:'A Salvage ship strips a wreck and brings it all to this store.',none:'No wreck within 5 jumps.',opts:R=>{const L=[];for(const sid in S.sectors){const h=paH(R.sid,sid);if(h>5)continue;for(const w of S.sectors[sid].wrecks||[]){if(w.train||w.outl)continue;let m=0;for(const p of w.pts)m+=invMass(p.ore);if(m>=SVR.min&&w.until-S.T>300)L.push({t:`${sid}~${w.id}`,lab:w.name,sub:`${Math.round(m)} t · ${paSys(sid)}, ${paJ(R,sid)}`,sid,m,h})}}return L.sort((a,b)=>a.h-b.h||b.m-a.m)},
    mean:(R,o)=>Math.round(300+150*paH(R.sid,o.sid)+Math.min(1500,o.m)*1.2),title:(j,B)=>`Salvage ${j.lab} for ${B}`,trip:(j,b)=>[{s:j.at,a:'cut'},{s:b,a:'sdrop'}]},
  escort:{name:'Escort',role:'fighter',say:'A fighter flies with you, or with your convoys and hauling crews, for 30 minutes.',opts:R=>[{t:'me',lab:'you',sub:'wherever you fly',sid:R.sid},{t:'convoys',lab:'your convoys and haulers',sub:'whichever is out',sid:R.sid}],
    mean:()=>1100,title:j=>`Escort ${j.item==='me'?'the pilot who posted this':j.lab} for ${PAX.escort/60} minutes`,trip:(j,b)=>[{s:b,a:'escort'}]},
  picket:{name:'Picket',role:'fighter',say:'A fighter holds a system for 20 minutes. You see what it sees, and it takes on raiders who come through.',opts:R=>Object.keys(DEF).filter(s=>S.sectors[s]&&paH(R.sid,s)<=3&&!broodHeld(s)).map(s=>({t:s,lab:paSys(s),sub:paJ(R,s),sid:s,h:paH(R.sid,s)})).sort((a,b)=>a.h-b.h),
    mean:(R,o)=>900+100*paH(R.sid,o.sid),title:j=>`Picket ${j.lab} for ${PAX.picket/60} minutes`,trip:j=>[{s:j.at,a:'picket'}]},
  sweep:{name:'Clear a system',role:'fighter',say:'A fighter goes to a system and destroys enemy ships there.',none:'No enemy ships within 5 jumps.',opts:(R,P)=>paEnemy(R,P,5),n:[1,1],unit:'Ships',cap:(R,o)=>Math.min(6,o.max),
    mean:(R,o,n)=>260*n+120*paH(R.sid,o.sid)+200,title:j=>`Destroy ${paS(j.n,'ship')} of ${j.lab}`,trip:j=>[{s:j.at,a:'sweep'}]},
  corvette:{name:'Corvette strike',role:'corvette',say:'A Corvette clears a system: dearer than a fighter, and far harder to stop.',none:'No enemy ships within 6 jumps.',opts:(R,P)=>paEnemy(R,P,6),n:[1,1],unit:'Ships',cap:(R,o)=>Math.min(12,o.max),
    mean:(R,o,n)=>420*n+150*paH(R.sid,o.sid)+900,title:j=>`Corvette strike: destroy ${paS(j.n,'ship')} of ${j.lab}`,trip:j=>[{s:j.at,a:'sweep'}]},
  bounty:{name:'Bounty',role:'fighter',say:'A price on ships of one side, or on an outlaw. A hunter goes after them, and any other pilot who shoots one down is paid their share.',opts:(R,P)=>[...['brood','pirate'],...FAC_IDS.filter(f=>f!==P.sworn)].map(f=>({t:f,lab:paSide(f),sub:FAC_IDS.includes(f)?'costs standing':'',sid:R.sid,max:10})).concat(olwOn()?olwLive().map(C=>({t:'o_'+C.id,lab:olwLabel(C),sub:'outlaw',sid:R.sid,max:1})):[]),n:[1,1],unit:'Ships',cap:(R,o)=>o.max,
    mean:(R,o,n)=>o.t.startsWith('o_')?2500:(FAC_IDS.includes(o.t)?300:240)*n+300,title:j=>j.item.startsWith('o_')?`Warrant: bring down ${j.lab}`:`Bounty: destroy ${paS(j.n,'ship')} of ${j.lab}`,trip:(j,b,from)=>{if(j.item.startsWith('o_')){const C=olwById(j.item.slice(2));return[{s:C?C.sector:b,a:'warrant'}]}return[{s:paGround(from,[j.item],8)||b,a:'hunt'}]}},
  raid:{name:'Raid a convoy',crew:1,say:'An Unbound crew hits a power\'s next convoy within its reach and keeps the loot. It costs you standing with that power.',opts:(R,P)=>FAC_IDS.filter(f=>f!==P.sworn).map(f=>({t:f,lab:paSide(f),sub:`${PAX.st.raid} standing`,sid:R.sid})),
    mean:()=>2200,title:j=>`Raid a convoy of ${j.lab}`},
  strike:{name:'Strike a Depot',crew:1,say:'An Unbound crew hits a power\'s Depot and makes off with part of its stores. It costs you standing with that power.',none:'No Depot is within an Unbound crew\'s reach right now.',opts:(R,P)=>{const L=raidSources('pirate');return Object.values(S.stations).filter(D=>isDepotF(D)&&D.owner!==P.sworn&&L.some(s=>paReach(s,D.sid))).map(D=>({t:D.sid,lab:D.name,sub:`${paSide(D.owner)} · ${PAX.st.strike} standing`,sid:D.sid}))},
    mean:()=>4500,title:j=>`Strike ${j.lab}`},
  recon:{name:'Recon',role:'scout',say:'A Scout reports what holds a system, and you see it for 15 minutes.',opts:R=>Object.keys(DEF).filter(s=>S.sectors[s]&&paH(R.sid,s)>0&&paH(R.sid,s)<=PAX.near).map(s=>({t:s,lab:paSys(s),sub:`${intelOwner(s)&&intelOwner(s)!=='player'?paSide(intelOwner(s))+' · ':''}${paJ(R,s)}`,sid:s,h:paH(R.sid,s)})).sort((a,b)=>a.h-b.h),
    mean:(R,o)=>500+130*paH(R.sid,o.sid),title:j=>`Scout ${j.lab}`,trip:j=>[{s:j.at,a:'recon'}]},
  beacon:{name:'Flip a beacon',role:'scout',say:'A Scout flips a system\'s beacon for the power you work with. Its bonus and residuals are yours.',none:'No beacon to flip within 5 jumps for a power that deals with you.',opts:(R,P)=>{const f=paIntel(P);return f?Object.keys(S.beacons||{}).filter(s=>paH(R.sid,s)<=5&&S.beacons[s].owner!==f&&!broodHeld(s)).map(s=>({t:`${s}~${f}`,lab:paSys(s),sub:`for ${paSide(f)} · ${paJ(R,s)}`,sid:s,h:paH(R.sid,s)})).sort((a,b)=>a.h-b.h):[]},
    mean:(R,o)=>350+120*paH(R.sid,o.sid),title:j=>`Flip the beacon in ${j.lab} for ${paSide(j.item.split('~')[1])}`,trip:j=>[{s:j.at,a:'beacon'}]},
  limpet:{name:'Plant a limpet',role:'scout',say:'A Scout puts a limpet on an enemy of the power you work with, so its ships hit it harder.',none:'No target within 5 jumps for a power that deals with you.',opts:(R,P)=>{const f=paIntel(P),L=[];if(!f)return L;const add=(k,id,rec,sid,side)=>{const h=paH(R.sid,sid);if(h<=5&&side&&side!=='neutral'&&side!=='player'&&side!==f&&hostile(f,sideNorm(side))&&!capPinged(rec,f))L.push({t:`${k}~${id}~${f}`,lab:rec.name,sub:`${paSide(sideNorm(side))} · ${paJ(R,sid)}`,sid,h})};
      for(const t of S.frigates||[])add('F',t.id,t,t.sector,t.side);for(const id in S.stations)if(!S.stations[id].ccKey)add('S',id,S.stations[id],id,S.stations[id].owner);for(const id in S.outposts)add('O',id,S.outposts[id],S.outposts[id].sector,S.outposts[id].owner);return L.sort((a,b)=>a.h-b.h)},
    mean:(R,o)=>700+130*paH(R.sid,o.sid),title:j=>`Plant a limpet on ${j.lab} for ${paSide(j.item.split('~')[2])}`,trip:j=>[{s:j.at,a:'limpet'}]},
  claim:{name:'Claim a system',role:'heavy',say:'A Heavy Hauler takes a Depot Kit from this store and builds you a Depot in an open system.',none:'No open system within 6 jumps.',opts:(R,P)=>Object.keys(DEF).filter(s=>S.sectors[s]&&paH(R.sid,s)<=PAX.near&&depCan(s)&&!broodHeld(s)&&!dlHoldWhy(P,s)).map(s=>({t:s,lab:paSys(s),sub:paJ(R,s),sid:s,h:paH(R.sid,s)})).sort((a,b)=>a.h-b.h),need:(R,o,P)=>P&&(!coReady(P)?coNeedTxt():ccapWhy(P))||((R.stock.kit_depot||0)>=1?'':'This store has no Depot Kit.'),good:()=>'kit_depot',
    mean:(R,o)=>1100+150*paH(R.sid,o.sid),title:j=>`Build a Depot in ${j.lab}`,trip:(j,b)=>[{s:b,a:'load'},{s:j.at,a:'claim'}]},
  relief:{name:'Relief',role:'hauler',say:'A hauler takes goods from this store to someone else\'s colony that is running short. They think better of you for it.',none:'No colony within 6 jumps is short of anything this store holds.',opts:(R,P)=>(S.cols||[]).filter(c=>c.owner!=='player'&&c.owner!=='brood'&&paH(R.sid,c.sid)<=PAX.near&&paShort(c).some(k=>(R.stock[k]||0)>=1)).map(c=>({t:String(c.id),lab:c.name,sub:`${c.owner==='neutral'?'independent':paSide(c.owner)} · ${paJ(R,c.sid)}`,sid:c.sid,c,h:paH(R.sid,c.sid)})).sort((a,b)=>a.h-b.h),goods:(R,P,o)=>paShort(o.c).filter(k=>(R.stock[k]||0)>=1),n:[1,10],cap:(R,o,g)=>Math.min(PAX.mass,Math.floor(R.stock[g]||0)),
    mean:(R,o,n,g)=>paHaul(mass(g)*n,paH(R.sid,o.sid)),title:j=>`Relief: ${j.n} ${ITEMS[j.g].name} to ${j.lab}`,trip:(j,b)=>[{s:b,a:'load'},{s:j.at,a:'drop'}]},
  evac:{name:'Move people',role:'hauler',colOnly:1,say:'A hauler carries people from this colony to another of yours, 20 a trip.',none:'You have no other colony with room.',opts:(R,P)=>uxCols(P).filter(c=>ccKey(c)!==R.ccKey&&c.pop<CO.cap[c.stage]&&paH(R.sid,c.sid)<99).map(c=>({t:ccKey(c),lab:c.name,sub:paJ(R,c.sid),sid:c.sid})),n:[20,20],unit:'People',cap:(R)=>Math.max(0,Math.min(200,Math.floor((R.col.pop*1000-600)/20)*20)),
    mean:(R,o,n)=>Math.round(200+n*10+Math.ceil(n/20)*120*paH(R.sid,o.sid)),title:(j,B)=>`Carry ${j.n} people from ${B} to ${j.lab}`,trip:(j,b)=>[{s:b,a:'people'},{s:j.at,a:'settle'}]},
  air:{name:'Air support',role:'fighter',say:'A fighter hits one side\'s ground forces in a war for a world.',none:'No war on the ground within 8 jumps.',opts:(R,P)=>{const L=[];for(const sid in S.pw||{}){const w=S.pw[sid].war,c=coOf(sid);if(!w||!c||paH(R.sid,sid)>8)continue;for(const[k,s,f]of[['def',w.def,w.att],['att',w.att,w.def]])if(f!=='player'||c.pid!==pkeyOf(P))L.push({t:`${sid}~${k}`,lab:`${s==='player'?'the defenders':s==='rebels'?'the rebels':paSide(s)} at ${c.name}`,sub:paJ(R,sid),sid})}return L},n:[1,1],unit:'Targets',cap:()=>8,
    mean:(R,o,n)=>450*n+150*paH(R.sid,o.sid)+300,title:j=>`Air support for ${j.lab}: ${paS(j.n,'target')}`,trip:j=>[{s:j.at,a:'air'}]}};
function paShort(c){return coNeeds(c).filter(k=>ITEMS[k]&&coHours(c,k)<12)}
function paEnemy(R,P,max){const L=[];for(const s in S.sectors){const h=paH(R.sid,s);if(h>max)continue;for(const f of paFoes(P)){const n=paCount(s,[f]);if(n)L.push({t:`${s}~${f}`,lab:`${paSide(f)} in ${paSys(s)}`,sub:`${paS(n,'ship')} · ${paJ(R,s)}`,sid:s,max:n,h})}}return L.sort((a,b)=>a.h-b.h)}
function paReach(src,sid){return(src.deep||PIR_OK0.has(sid))&&(!src.cap||PIR_OK.has(sid))&&paH(src.sid,sid)<=src.reach}
const PA_GRP=[['Trade',['supply','haul','freight','gas','bmrun']],['Industry',['mine','rig','salvage']],['Combat',['guard','escort','picket','sweep','corvette','bounty','raid','strike']],['Scouting',['prospect','recon','beacon','limpet','claim']],['Colonies',['relief','evac','air']]];
for(const k in PAK){PJB.kinds[k]=PAK[k].name;PJF_SAY[k]=PAK[k].say;PJR.cls[k]=IND.line[PAK[k].role]?IND.line[PAK[k].role][0]:'striker'}
const paIs=k=>Object.prototype.hasOwnProperty.call(PAK,k);
// ============================================================ the job
{const o=pjTitle;pjTitle=function(j){if(!j||!paIs(j.kind))return o.apply(this,arguments);try{if(!j.lab)return PAK[j.kind].name;const B=paBase(j.sid);return PAK[j.kind].title(j,B?B.name:'your base')}catch(e){return PAK[j.kind].name}}}
{const o=pjHops;pjHops=function(R,item,kind){return paIs(kind)?1:o.apply(this,arguments)}}
{const o=pjMean;pjMean=function(kind,R,item,n){return paIs(kind)?500:o.apply(this,arguments)}}
{const o=indRoleOfJob;indRoleOfJob=function(kind){return paIs(kind)&&PAK[kind].role?PAK[kind].role:o.apply(this,arguments)}}
function paPost(P,arg){const[sid,kind,t,nS,bidS,g0,x0]=String(arg).split(':'),K=PAK[kind],R=S.stations[sid],k=pkeyOf(P);if(!R||R.owner!=='player'||(R.pid||'me')!==k)return'Not your base.';if(K.colOnly&&!R.ccKey)return'Only a colony can post that.';
  if(pjList().filter(j=>j.pid===k&&j.state!=='done').length>=PJB.max_open)return`You have ${PJB.max_open} jobs posted already.`;const L=K.opts(R,P),o=L.find(x=>x.t===t);if(!o)return L.length?'That can\'t be done any more: pick again.':K.none||'Nothing to pick.';
  const why=K.need?K.need(R,o,P):'';if(why)return why;let g=K.good?K.good(o):null;if(K.goods){g=g0;if(!K.goods(R,P,o).includes(g))return`This store has no ${ITEMS[g]?ITEMS[g].name:'such goods'} for it.`}
  let n=1;if(K.n){const cap=K.cap(R,o,g);if(cap<K.n[0])return'There is nothing to do there.';n=clamp(Math.floor(+nS)||K.n[0],K.n[0],cap)}
  if(K.crew&&pjList().some(j=>j.pid===k&&j.kind===kind&&j.state!=='done'))return`One ${K.name.toLowerCase()} at a time.`;
  const mean=Math.round(K.mean(R,o,n,g)),bid=Math.round(mean*(PJB.bids[bidS]||1));if(P.credits<bid)return`The fee is ${fmt(bid)} cr: you have ${fmt(P.credits)} cr.`;const fee=feeOf(R),wait=PJB.wait*Math.pow(mean/bid,2)*(fee&&fee.dock>0?1+fee.dock/100:1);
  const j={id:S.nextId++,pid:k,sid,kind,item:t,n,mean,bid,posted:S.T,claimAt:S.T+wait,state:'open',fnd:0,lab:o.lab,at:o.sid};if(g)j.g=g;if(K.xg&&K.xg(o).includes(x0))j.xg=x0;pjList().push(j);return`✓ Posted: ${pjTitle(j)} for ${fmt(bid)} cr. ${K.crew?'A crew':'A taker'} should sign on in about ${fmtT(wait)}.`}
{const o=pjPost;pjPost=function(P,arg){return paIs(String(arg).split(':')[1])?ccWith(()=>coRun(()=>paPost(P,arg))):o.apply(this,arguments)}}
// ---- takers: specialists come over the usual number of independents, and hand their hull back after an hour with nothing to do
{const o=indNew;indNew=function(sid,role){if(!PA_SPEC.includes(role))return o.apply(this,arguments);const m=IND.max;IND.max=m+PAX.extra;try{return o.apply(this,arguments)}finally{IND.max=m}}}
{const o=indPlan;indPlan=function(I){if(PA_SPEC.includes(I.role)&&I.st==='dock'&&I.sector===I.port&&S.T-(I.idleT||0)>PAX.idle){indRetire(I);return}return o.apply(this,arguments)}}
function paHire(){for(const j of pjList()){if(!paIs(j.kind)||PAK[j.kind].crew||j.state!=='open'||S.T<j.claimAt)continue;const R=S.stations[j.sid];if(!R||R.owner!=='player'||indTake(j))continue;let I=null;for(const sid of spPortsNear(R.sid)){if(indHops(sid,R.sid)>8)break;I=indNew(sid,PAK[j.kind].role);if(I)break}if(!I){j.claimAt=S.T+120;paNone(j)}}}
// said once when nobody can take a job: every ship of that kind is out, and no yard has the parts for another
function paNone(j){if(j.nof)return;j.nof=1;keyFeed(j.pid,`📋 ${pjTitle(j)}: no ${CLASSES[PJR.cls[j.kind]]?CLASSES[PJR.cls[j.kind]].name:'ship'} is free, and the freeports' yards lack the parts for another. The job stays posted.`,'warn')}
// ---- raids and strikes: an Unbound crew, from the Unbound's own stores
function paCrew(j){const P=paP(j);if(!P)return;const L=raidSources('pirate');let b=null;
  if(j.kind==='strike'){const D=S.stations[j.item];if(!D||!isDepotF(D)){j.state='done';j.msg='failed: that Depot is gone';return}for(const src of L){const h=paH(src.sid,j.item);if(paReach(src,j.item)&&(!b||h<b.h))b={src,h,tgt:null,c:j.item,dep:j.item}}}
  else for(const t of S.traders||[]){if(t.kind!=='haul'||t.side!==j.item||raidTaken(t))continue;const v=invValue(t.load||{});if(v<40)continue;for(const src of L){const I=raidIntercept(src,t);if(I&&(!b||v/(1+I.h)>b.sc))b={src,sc:v/(1+I.h),tgt:t.id,c:I.c,dep:null}}}
  const kit=b&&raidShips('pirate',b.src.srcs);if(!kit){if(S.T-j.posted>PAX.raidWait){j.state='done';j.msg='withdrawn: no Unbound crew could do it';keyFeed(j.pid,`📋 ${pjTitle(j)}: no Unbound crew could do it. No fee.`,'warn')}else j.claimAt=S.T+60;return}
  const f=j.kind==='strike'?S.stations[j.item].owner:j.item;j.state='taken';j.by='pirate';j.who='an Unbound crew';j.due=1e12;const r=raidSend('pirate',b,kit);r.pjob=j.id;j.run='raid'+r.id;j.raid=r.id;standAdd(f,PAX.st[j.kind],`you paid for ${j.kind==='strike'?'a strike on its Depot':'a raid on its convoy'}`,P);
  keyFeed(j.pid,`📋 An Unbound crew took your job: ${pjTitle(j)}.`,'info')}
function paCrewDone(j){const r=(S.raids||[]).find(x=>x.id===j.raid);if(r){if(r.paWon||invMass(r.loot||{})>0)j.loot=1;if(r.live||r.state!=='home')return}const P=paP(j),R=S.stations[j.sid];j.state='done';
  if(j.loot&&P){const fee=coRun(()=>payFrom(P,'pirate',Math.min(j.bid,P.credits)));if(R)eco(R,'jobs',-fee,'an Unbound crew\'s fee');j.paid=fee;j.msg=`done by an Unbound crew, paid ${fmt(fee)} cr`;keyFeed(j.pid,`📋 ${pjTitle(j)}: ${j.msg}.`,'good')}else{j.msg='failed: the crew was beaten off';keyFeed(j.pid,`📋 ${pjTitle(j)}: ${j.msg}. No fee.`,'bad')}}
{const o=pjTick;pjTick=function(){const on=!NET.cl&&S&&!S.unb;try{if(on)ccWith(()=>{if(indOn())paHire();for(const j of pjList())if(paIs(j.kind)&&PAK[j.kind].crew){if(j.state==='open'&&S.T>=j.claimAt)paCrew(j);else if(j.state==='taken')paCrewDone(j)}})}catch(e){console.error(e)}
  const r=o.apply(this,arguments);try{if(on)ccWith(paTick)}catch(e){console.error(e)}return r}}
// "the Cato Okafor, an independent's ship was shot down" (301_contract.js) reads as it should
{const o=pjRunEnd;pjRunEnd=function(r,ok,why){return o.call(this,r,ok,typeof why==='string'?why.replace(/^the (.+), an independent's ship was shot down/,'$1 was shot down'):why)}}
// ============================================================ the flight
function paTrip(j){const B=paBase(j.sid);return PAK[j.kind].trip(j,B?B.sid:j.at,B?B.sid:j.at)}
{const o=pjRunStart;pjRunStart=function(j){const x=o.apply(this,arguments);if(j&&paIs(j.kind)&&!PAK[j.kind].crew){const r=pjRuns().find(r=>r.job===j.id);if(r&&!r.px)ccWith(()=>{r.px={s:paTrip(j),i:0};r.got=0;paGo(r,j)})}return x}}
// off to the run's next stop
function paGo(r,j){const s=r.px.s[r.px.i];r.hold=0;r.to=r.dst=s.s;if(s.s===r.sector){r.path=[r.sector];r.leg=0;r.state='work';r.until=1e12;paLater(r,PAX.t[s.a]||60);return}
  const I=paI(r),p=(I?indPath(I,r.sector,s.s):trPath(r.sector,s.s))||[r.sector];if(p[p.length-1]!==s.s){paEnd(r,j,false,`there is no way to ${paSys(s.s)}`);return}r.path=p;r.leg=0;r.state='go';r.next=S.T+PJR.hop*.5}
{const o=pjArrive;pjArrive=function(r){const x=o.apply(this,arguments);if(r&&r.px&&r.state==='work'){r.hold=0;paLater(r,PAX.t[(r.px.s[r.px.i]||{}).a]||60)}return x}}
{const o=pjSpawn;pjSpawn=function(r){if(r&&r.px&&(!W||W.sid!==r.sector))return null;return o.apply(this,arguments)}}
// (opening the posting base's system would forget that a run at work elsewhere is in view there: 301_contract.js)
{const o=openWorld;openWorld=function(sid){const L=S&&!NET.cl?pjRuns().filter(r=>(r.px||r.kind==='prospect')&&r.state==='work'&&r.sector!==sid):[];for(const r of L)r.state='away';try{return o.apply(this,arguments)}finally{for(const r of L)if(r.state==='away')r.state='work'}}}
function paStep(r,j,e){const s=r.px.s[r.px.i],P=paP(j);if(!s||!P)return;const x=PAA[s.a]({r,j,e,P});if(!x)return;
  if(x.end!=null)paEnd(r,j,!!x.end,x.why,x.k);else if(x.lost){if(e)killShip(e,'brood');else paLost(r,j)}else if(x.wait!=null){r.hold=0;paLater(r,x.wait)}else{if(x.to){r.px.s=x.to;r.px.i=0}else r.px.i++;paGo(r,j)}}
function paTick(){for(const r of pjRuns().slice()){if(!r.px||r.state!=='work'||!pjRuns().includes(r))continue;const j=pjJob(r);if(!j||j.state==='done')continue;if(!r.live&&WORLDS[r.sector])inW(WORLDS[r.sector],()=>pjSpawn(r,false));if(r.live||S.T<(r.nx||0))continue;try{paStep(r,j,null)}catch(e){console.error(e);paEnd(r,j,false,'the contractor gave up')}}}
// ---- in view: where the ship goes for each stop {x,y,z, r: how near, h: seconds held}
function paAtBase(j,key){const c=ccCol(key);return c?paGnd(c.sid,coPos(c),180,420):W.stationEnt?{x:W.stationEnt.x,y:W.stationEnt.y,z:W.stationEnt.z,r:(W.stationEnt.r||150)+170,h:3}:null}
function paGnd(sid,q,up,r){return{x:q.x,y:Math.max(q.y||0,PF.Y+Math.max(0,pfSurf(sid)?pfH(sid,q.x,q.z):0))+up,z:q.z,r,h:3,low:1}}
function paPoint(r,j,a){if(['load','sdrop','gdrop','back','people'].includes(a))return paAtBase(j,j.sid);if(a==='sell')return paAtBase(j,r.sector);if(a==='settle')return paAtBase(j,j.item);if(a==='drop'){if(j.kind!=='relief')return paAtBase(j,j.item);const c=coById(+j.item);return c?paGnd(c.sid,coPos(c),180,420):null}
  if(a==='gload'||a==='rig'){let i;if(a==='rig')i=+j.item.split('~')[1];else{const R=(S.rigs||[]).find(x=>String(x.id)===String(j.item));if(!R)return null;i=R.i}const s=prSites(r.sector)[i];return s?paGnd(r.sector,{x:s.x,y:PF.Y,z:s.z},140,300):null}
  if(a==='beacon'){const B=S.beacons[r.sector];return B?{x:B.x,y:B.y,z:B.z,r:BCN_R*.8,h:BCN_T}:null}if(a==='claim'){const q=r.site=r.site||stationSite(r.sector);return{x:q.x,y:q.y,z:q.z,r:300,h:12}}
  if(a==='limpet'){const T=paLimp(j.item),E=T&&T.sid===W.sid?paLimpE(T):null;return E?{x:E.x,y:E.y,z:E.z,r:lpRad(E)+LIMPET_R*.6,h:5}:null}if(a==='recon'){const E=W.stationEnt||W.outpostEnt;return E?{x:E.x+2600,y:E.y+500,z:E.z,r:500,h:30}:{x:1500,y:400,z:1500,r:600,h:30}}
  if(a==='air'){const c=coOf(r.sector);return c?{...paGnd(c.sid,coPos(c),380,900),h:60}:null}return null}
function paNotDrone(x){return x.type==='ship'&&x.alive&&!x.inJump&&!x.isPlayer&&!x.rp&&!['drone','limpet','og'].includes(x.role)}
function paPrey(e,r,j,a){const mine=x=>paNotDrone(x)&&x!==e;if(a==='hunt')return x=>mine(x)&&!x.outId&&!x.outW&&sideNorm(x.side)===j.item&&x.side!=='player';if(a==='warrant'){const id=j.item.slice(2);return x=>mine(x)&&String(x.outId)===id&&!x.outW}
  if(a==='sweep'){const f=j.item.split('~')[1];return x=>mine(x)&&!x.outId&&!x.outW&&sideNorm(x.side)===f&&x.side!=='player'}return x=>mine(x)&&hostE(e.side,x)}
// fight the nearest of them; true while it has someone to fight. A kill it was in on counts
function paFight(e,r,j,dt,want,range,at){const ai=e.ai;let t=ai.paT;if(t&&!t.alive){if(t.killed&&S.T-(ai.paTt||0)<30&&['hunt','sweep'].includes(ai.paA))paScore(r,j,sideNorm(t.side));t=ai.paT=null}
  if(t&&(!W.ents.includes(t)||!want(t)||d3(t,at||e)>range*1.4))t=ai.paT=null;if(!t){let bd=range;for(const x of W.ents)if(want(x)){const d=d3(x,at||e);if(d<bd){bd=d;t=x}}ai.paT=t||null}
  if(!t)return false;ai.paTt=S.T;ai.tgt=t;e.wpn='kinetic';if(!hostE(e.side,t)){e.pjFoe=t.id;t.pjBy=e.id;t.wpn='kinetic'}fight(e,t,dt);return true}
function paThink(e,r,j,dt){const s=r.px.s[r.px.i],a=s.a;e.ai.paA=a;
  if(a==='cut'){const w=paWreck(j);if(!w||paCap(r)-invMass(e.cargo)<4){paStep(r,j,e);return}w.svA=S.T;let p=e.ai.svp;if(!p||!w.pts.includes(p)||oreTotal(p)<=0)p=e.ai.svp=w.pts.filter(q=>oreTotal(q)>0).sort((x,y)=>d3(x,e)-d3(y,e))[0];if(!p)return;const d=d3(p,e);if(d>w.R*.5+230){steer(e,p.x,p.y,p.z,dt,true,1);faceTo(e,p,dt);return}brake(e,dt);if(faceTo(e,p,dt)<.4)svCut(e,e,p,dt,S.sectors[W.sid]);return}
  if(['hunt','sweep','warrant','picket','escort'].includes(a)){let at=null;
    if(a==='escort'){const w=paWard(r,j),x=w&&w.sid===W.sid?W.ents.find(q=>q.type==='ship'&&q.alive&&w.is(q)):null;if(S.T>=(r.nx||0)){paLater(r,10);paStep(r,j,e);if(!pjRuns().includes(r)||r.state!=='work')return}const base=paPrey(e,r,j,a),want=q=>base(q)||paNotDrone(q)&&q!==e&&!!x&&q.ai&&q.ai.tgt===x;
      if(paFight(e,r,j,dt,want,2600,x||e))return;const q=x||W.stationEnt||{x:0,y:0,z:0},off=x?180:900,d=steer(e,q.x+off,q.y+60,q.z+off*.4,dt,true,1);if(d>60)faceDir(e,e.vx,e.vy,e.vz,dt);else if(x)qTowards(e.q,x.q,e.st.turn*dt);return}
    if(paFight(e,r,j,dt,paPrey(e,r,j,a),a==='picket'?4500:12000,null)){if((a==='hunt'||a==='sweep')&&(r.got||0)>=j.n)paEnd(r,j,true,`${r.got} of ${j.n} destroyed`);return}
    if((a==='hunt'||a==='sweep')&&(r.got||0)>=j.n){paEnd(r,j,true,`${r.got} of ${j.n} destroyed`);return}
    if(a==='warrant'&&!olwLive().some(C=>'o_'+C.id===j.item)){const got=S.T-(e.ai.paTt||-99)<30;paEnd(r,j,got,got?`${j.lab} is dead`:'someone else closed the warrant');return}
    if(S.T>=(r.nx||0)){paLater(r,a==='picket'?10:45);if(a==='picket')paStep(r,j,e);else if(a==='warrant')paStep(r,j,e);else paIdle(r,j,e,a);if(!pjRuns().includes(r)||r.state!=='work')return}
    const gs=GATES[W.sid]||[],g=gs[Math.floor((S.T/90+r.id)%Math.max(1,gs.length))],q=g?{x:g.x*.8,y:g.y*.8,z:g.z*.8}:{x:1500,y:0,z:1500};if(steer(e,q.x,q.y,q.z,dt,true,.7)>80)faceDir(e,e.vx,e.vy,e.vz,dt);return}
  const q=paPoint(r,j,a);if(!q){if(S.T>=(r.nx||0)){paLater(r,30);paStep(r,j,e)}return}
  const d=steer(e,q.x,q.y,q.z,dt,true,.9),v=hyp(e.vx,e.vy,e.vz);if(v>5)faceDir(e,e.vx,e.vy,e.vz,dt);if(d>q.r)return;r.hold=(r.hold||0)+dt;if(r.hold>=q.h){r.hold=0;paStep(r,j,e)}}
// a hunter in an open system with nobody left to fight looks elsewhere
function paIdle(r,j,e,a){r.t9=r.t9||S.T+PAX.hunt;if(S.T>r.t9){const x=paTally(r,j);paEnd(r,j,!!x.end,x.why,x.k);return}if(a==='hunt'){const g=paGround(r.sector,[j.item],8);if(g&&g!==r.sector){r.px.s=[{s:g,a:'hunt'}];r.px.i=0;paGo(r,j)}return}
  if(!paCount(r.sector,[j.item.split('~')[1]])){r.w8=(r.w8||0)+1;if(r.w8>3)paEnd(r,j,!!r.got,r.got?`${paSys(r.sector)} is clear, ${r.got} destroyed`:`nobody was left in ${paSys(r.sector)}`)}}
{const o=npcThink;npcThink=function(e,dt){const a=arguments;if(NET.cl||!e)return o.apply(this,a);
  // a power's ship under fire from a hunter fights back
  if(e.pjBy!=null&&e.role!=='frigate'&&!e.pjRun){const h=W.ents.find(x=>x.id===e.pjBy&&x.alive);if(h&&d3(h,e)<3500&&!jamDark(e)){e.ai.t-=dt;e.life+=dt;e.ai.tgt=h;fight(e,h,dt);return}e.pjBy=null}
  const r=e.pjRun?pjRunOf(e.pjRun):null;if(!r||!r.px||r.state!=='work'&&r.leg<r.path.length-1)return o.apply(this,a);const j=pjJob(r);if(!j||j.state==='done'){e.pjRun=null;e.role='leave';return o.apply(this,a)}
  if(jamDark(e))return;ccWith(()=>{if(r.state!=='work')pjArrive(r);if(r.state!=='work'||!pjRuns().includes(r))return;e.life+=dt;e.ai.t-=dt;e.mining=null;e.thrusting=true;paThink(e,r,j,dt)})}}
// shots between a hunter and a power's ship: an AI ship's rounds are otherwise tested by side alone (as 1289_hitflip.js does for pilots)
{const o=shotsUpdate;shotsUpdate=function(dt){try{if(!NET.cl&&W&&W.shots)for(const b of W.shots){const s=b.src;if(!s||b.ttl<=0||s.pjFoe==null&&s.pjBy==null)continue;const id=s.pjFoe!=null?s.pjFoe:s.pjBy,t=W.ents.find(x=>x.id===id&&x.alive);if(!t||hostE(b.side,t))continue;
  if(segHit(b.x,b.y,b.z,b.x+b.vx*dt,b.y+b.vy*dt,b.z+b.vz*dt,t,t.st.radius*1.15+5)){damageShip(t,b.dmg,b.side,b,b.cap?'capital':'kinetic');b.ttl=0}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// ---- an escort or a picket out of view is part of the defence when raiders strike there
function paGuards(r,sid,owner){return owner==='player'||S.raids?pjRuns().filter(q=>q.px&&!q.live&&q.state==='work'&&q.sector===sid&&(q.kind==='picket'||q.kind==='escort')&&(owner==='player'||q.kind==='picket'&&!!owner&&!pilotHostile(paP(pjJob(q))||S.player,owner))&&hostile('neutral',r.side)):[]}
{const o=raidDefense;raidDefense=function(r,sid,owner){const X=o.apply(this,arguments);try{const tr=r.tgt&&(S.traders||[]).find(t=>t.id===r.tgt),G=paGuards(r,sid,tr&&tr.side==='player'?'player':owner);if(G.length){X.paG=G;for(const q of G)X.D.push(...paUnits(q))}}catch(e){console.error(e)}return X}}
{const o=raidVsDefense;raidVsDefense=function(r,sid,X){const won=o.apply(this,arguments);try{if(won&&r.pjob!=null)r.paWon=1;if(X&&X.paG)for(const q of X.paG)if(pjRuns().includes(q)&&Math.random()<(won?.5:.12)){const j=pjJob(q);if(j)paLost(q,j)}}catch(e){console.error(e)}return won}}
// ---- a posted bounty pays any other pilot too: a quarter of the damage or the kill shot, a share of the fee for each ship
{const o=payKill;payKill=function(e,src,at){const x=o.apply(this,arguments);try{if(!NET.cl&&S&&e&&!S.training)paBounty(e,src,at)}catch(err){console.error(err)}return x}}
function paBounty(e,src,at){const L=pjList().filter(j=>j.kind==='bounty'&&j.state!=='done'&&(e.outId&&!e.outW?j.item==='o_'+e.outId:btyWorth(e)&&!e.outW&&sideNorm(e.side)===j.item));if(!L.length)return;const D=e.dmg||{},kk=at&&at.gk?at.gk:at&&at.src&&at.src.rp?at.src.rp:src==='player'?'me':null;let tot=0,best=null,bv=0;for(const k in D)tot+=D[k];
  for(const k in D)if(k!=='_ai'&&tot>0&&D[k]/tot>=BTY.share&&D[k]>bv){bv=D[k];best=k}best=best||kk;const Q=best?xPilotOfKey(best):null;if(!Q)return;const qk=pkeyOf(Q);
  for(const j of L){const O=paP(j);if(!O||O===Q||j.pid===qk)continue;const per=Math.round(j.bid/j.n);let got=0;coRun(()=>{got=payFrom(O,'neutral',Math.min(per,O.credits))});got=payTo(Q,'neutral',got);j.n--;j.bid-=per;j.paid=(j.paid||0)+got;if(FAC_IDS.includes(sideNorm(e.side))&&!e.outId)standAdd(sideNorm(e.side),PAX.st.kill,'you paid to have its ships hunted',O);
    keyFeed(best,`◎ ${O.name||'A company'}'s bounty: ${j.lab}, +${fmt(got)} cr.`,'good');keyFeed(j.pid,`📋 ${Q.name||'A pilot'} shot down a target of your bounty on ${j.lab}: −${fmt(got)} cr.`,'info');
    if(j.n<=0){const r=pjRunOf(j.run);if(r){r.feeK=0;paIn(r.sector,()=>pjRunEnd(r,true,'other pilots finished it'))}j.state='done';j.msg=`done by other pilots, paid ${fmt(j.paid)} cr`}}}
// ---- the job's line
const PA_DO={load:'loading',drop:'unloading',gload:'emptying the silo',gdrop:'unloading',rig:'setting up the rig',cut:'cutting the wreck',sdrop:'unloading',sell:'finding the buyer',back:'bringing the goods back',people:'taking people aboard',settle:'landing people',hunt:'hunting',warrant:'hunting',sweep:'fighting',picket:'on picket',escort:'on escort',beacon:'at the beacon',limpet:'closing on the target',recon:'watching',claim:'building the Depot',air:'over the front'};
{const o=pjRunLine;pjRunLine=function(j){if(!j||!paIs(j.kind))return o.apply(this,arguments);if(PAK[j.kind].crew){const r=(S.raids||[]).find(x=>x.id===j.raid);return r?`the crew is in ${paSys(r.sector)}`:''}const r=pjRunOf(j.run);if(!r)return'';const s=r.px&&r.px.s[r.px.i],n=j.fnd&&PAK[j.kind].n?`, ${Math.round(j.fnd)} of ${j.n} done`:'';
  return r.state==='work'&&s?`${PA_DO[s.a]||'at work'} in ${paSys(r.sector)}${r.t1?`, ${fmtT(Math.max(0,r.t1-S.T))} left`:''}${n}`:o.apply(this,arguments)+n}}
// ============================================================ the panels
// the kinds in groups: one group shows at a time (the group of the picked kind)
function paKinds(h,col){if(typeof h!=='string')return h;const F=pjForm,G=PA_GRP.map(([g,L])=>[g,L.filter(k=>PJB.kinds[k]&&(col?k!=='mine':!(PAK[k]||{}).colOnly))]),cur=(G.find(g=>g[1].includes(F.kind))||G[0])[0];
  return h.replace(/(?:<button[^>]*data-(?:act|co)="pjf" data-arg="kind:\w+"[^>]*>[^<]*<\/button>\s*)+/,m=>{const a=/data-act=/.test(m)?'act':'co',b=(on,k,t,tab)=>`<button class="${a==='act'?'btn sm':''}${on?(a==='act'?' pri':'on'):''}" type="button" data-${a}="pjf" data-arg="${tab?'kgrp:'+k+':'+tab:'kind:'+k}">${t}</button>`;
    return`${G.map(g=>b(g[0]===cur,g[0],g[0],g[1][0])).join('')}</div><div class="${a==='co'?'coopts':''}" style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0">${G.find(g=>g[0]===cur)[1].map(k=>b(F.kind===k,k,PJB.kinds[k])).join('')}`})}
// a tab names the job it opens on: the first of its group this panel offers (a colony has no Mine, and picking it there threw
// the panel back to Trade, so Industry "can't be clicked": Matt, 30 Dec 2026)
function paKgrp(a){const[g,k]=a.split(':'),G=PA_GRP.find(x=>x[0]===g);if(G&&!G[1].includes(pjForm.kind))pjForm.kind=k||G[1][0]}
{const o=coClick;coClick=function(act,arg){if(act==='pjf'&&/^kgrp:/.test(String(arg))){paKgrp(String(arg).slice(5));renderCompany();return}return o.apply(this,arguments)}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='pjf'&&/^kgrp:/.test(String(arg))){paKgrp(String(arg).slice(5));renderDock();return}return o.apply(this,arguments)},'2135_postall');}
// what is picked, made good for this base
function paPick(R,P){const F=pjForm,K=PAK[F.kind],L=(K.opts(R,P)||[]).slice(0,PAX.max),o=L.find(x=>x.t===F.pt)||L[0]||null;let g=null,G=null,n=1,cap=1,why='';F.pt=o?o.t:'';
  if(!o)why=K.none||'Nothing to pick.';else{if(K.need)why=K.need(R,o,P);if(K.good)g=K.good(o);if(K.goods){G=K.goods(R,P,o);g=G.includes(F.pg)?F.pg:G[0]||null;F.pg=g||'';if(!g)why='This store holds nothing for it.'}
    if(K.n&&(g||!K.goods)){cap=K.cap(R,o,g);if(cap<K.n[0]){why=why||'There is nothing to do there.';n=K.n[0]}else n=clamp(Math.floor(+F.pn)||Math.max(K.n[0],Math.min(cap,K.n[1])),K.n[0],cap);F.pn=n}}
  let xg='',XG=null;if(o&&K.xg){XG=K.xg(o);if(!XG.includes(F.px))F.px='';xg=F.px}
  const ok=!!o&&!why;return{xg,XG,K,L,o,g,G,n,cap,why,ok,mean:ok?Math.round(K.mean(R,o,n,g)):500}}
function paHtml(R,X,attr){const b=(on,arg,h,off)=>`<button class="${attr==='act'?'btn sm':''}${on?(attr==='act'?' pri':'on'):''}" type="button" data-${attr}="pjf" data-arg="${esc(arg)}"${off?' disabled':''}>${h}</button>`,row=(h,s)=>`<div class="${attr==='co'?'coopts':''}" style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;margin-bottom:6px${s||''}">${h}</div>`,sm=t=>t?` <span class="mono" style="opacity:.7">${esc(t)}</span>`:'';
  let h=X.L.length?row(X.L.map(o=>b(o===X.o,'pt:'+o.t,esc(o.lab[0].toUpperCase()+o.lab.slice(1))+sm(o.sub))).join(''),X.L.length>14?';max-height:168px;overflow-y:auto':''):'';
  if(X.G&&X.G.length)h+=row(X.G.map(k=>b(k===X.g,'pg:'+k,esc(ITEMS[k].name)+sm(String(Math.floor(R.stock[k]||0))))).join(''));
  if(X.XG&&X.XG.length)h+=row(`<span class="note" style="margin:0 6px 0 0">Extract</span>`+['',...X.XG].map(k=>b(k===X.xg,'px:'+k,k?gIcon(k,14)+esc(ITEMS[k].name):'All')).join(''));
  if(X.K.n&&X.o&&X.cap>=X.K.n[0]){const[lo,st]=X.K.n,d=st===1?[-1,1]:lo>1?[-lo,lo]:[-10,-1,1,10],B=x=>b(false,'pn:'+clamp(X.n+x,lo,X.cap),(x>0?'+':'')+x,x>0?X.n>=X.cap:X.n<=lo);h+=row(`<span class="note" style="margin:0 6px 0 0">${X.K.unit||'Amount'}</span>${d.filter(x=>x<0).map(B).join('')}<b class="mono" style="min-width:32px;text-align:center">${X.n}</b>${d.filter(x=>x>0).map(B).join('')}<span class="note" style="margin:0 0 0 6px">of ${X.cap}</span>`)}
  return h+(X.why?`<div class="note" style="margin:0 0 6px;color:var(--amber)">${esc(X.why)}</div>`:'')}
const paArg=(sid,X)=>`${sid}:${pjForm.kind}:${X.o?X.o.t:''}:${X.n}:${pjForm.bid}${X.g?':'+X.g:''}${X.xg?':'+X.xg:''}`;
function paDraft(R,X){return{sid:paKeyOf(R),kind:pjForm.kind,item:X.o?X.o.t:'',lab:X.o?X.o.lab:null,n:X.n,g:X.g}}
// a base's panel, drawn by the shared code with this job's pay, title and picker in place of its own
function paDraw(R,P,attr,draw){const F=pjForm,keep=[F.item,F.n],X=ccWith(()=>paPick(S.stations[R.sid]||R,P)),m0=pjMean,t0=pjTitle;pjMean=function(k){return paIs(k)?X.mean:m0.apply(this,arguments)};pjTitle=function(j){return j&&paIs(j.kind)&&!j.id?t0.call(this,paDraft(R,X)):t0.apply(this,arguments)};
  let h;try{h=draw()}finally{pjMean=m0;pjTitle=t0;F.item=keep[0];F.n=keep[1]}if(typeof h!=='string')return h;const p=paHtml(R,X,attr);h=h.replace(/<div[^>]*><span class="note"[^>]*>Amount:?<\/span>[\s\S]*?<\/div>/,()=>p);
  return h.replace(/(<button[^>]*data-(?:act|co)="pjpost" data-arg=")[^"]*("[^>]*>)/,(x,a,b)=>`${a}${esc(paArg(R.sid,X))}${X.ok?b:b.replace(/( disabled)?>$/,' disabled>')}`)}
{const o=djHtml;djHtml=function(c,P,R){const a=arguments,t=this,O=(R&&baseOwnerP(R))||P;if(!R)return o.apply(t,a);if(uxCols(P).some(x=>ccKey(x)===pjForm.at))return o.apply(t,a);if((PAK[pjForm.kind]||{}).colOnly)pjForm.kind='relief';return paKinds(paIs(pjForm.kind)?paDraw(R,O,'act',()=>o.apply(t,a)):o.apply(t,a),false)}}
{const o=jbDetail;jbDetail=function(P,D){const a=arguments,t=this,F=pjForm;if(coPk.crews!=='post'||!D||!D.length||uxCols(P).some(c=>ccKey(c)===F.sid))return o.apply(t,a);if(!D.some(R=>R.sid===F.sid))F.sid=D[0].sid;if((PAK[F.kind]||{}).colOnly)F.kind='relief';
  return paKinds(paIs(F.kind)?paDraw(S.stations[F.sid],P,'co',()=>o.apply(t,a)):o.apply(t,a),false)}}
// a colony's panel: drawn as its Guard job, with this job in its place
{const o=ccPostHtml;ccPostHtml=function(P,c){const F=pjForm,kind=F.kind;if(!paIs(kind))return paKinds(o.apply(this,arguments),true);const key=ccKey(c),R=ccRec(c),X=ccWith(()=>paPick(S.stations[key]||R,P));let h;F.kind='guard';try{h=o.apply(this,arguments)}finally{F.kind=kind}
  const bid=Math.round(X.mean*(PJB.bids[F.bid]||1));h=paKinds(h,true).replace(esc(PJF_SAY.guard),()=>esc(PJF_SAY[kind]));
  h=h.replace(/<div class="lab">2 · Pay · mean [^<]*<\/div><div class="cobids">[\s\S]*?<\/div>/,()=>`${paHtml(R,X,'co')}<div class="lab">2 · Pay · mean ${fmt(X.mean)} cr</div><div class="cobids">${Object.keys(PJB.bids).map(b=>{const v=Math.round(X.mean*PJB.bids[b]);return`<button class="${F.bid===b?'on':''}" type="button" data-co="pjf" data-arg="bid:${b}"><b>${b[0].toUpperCase()+b.slice(1)}</b><span class="mono">${fmt(v)} cr</span><span>wait ~${fmtT(PJB.wait*Math.pow(X.mean/v,2))}</span></button>`}).join('')}</div>`);
  return h.replace(/<button[^>]*data-co="pjpost"[^>]*>[\s\S]*?<\/button>/,()=>`<button class="btn pri" type="button" data-co="pjpost" data-arg="${esc(paArg(key,X))}" ${X.ok&&djTreas(P)>=bid?'':'disabled'}>Post · ${fmt(bid)} cr</button>`)}}
