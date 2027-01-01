//@src persist/2180_nestjob.js
// ==== Post a job: Burn Brood nests, and the overseer posts it (Matt, 1 Jan 2027: "Ai should make a mission to clear the brood nest";
// persistent test copy only). PLANETFALL_DESIGN.md, "The overseer posts a mission to burn Brood nests".
// Creep that reaches a colony costs it 216 loyalty an hour. A base's hangar fighters clear its owner's worlds (2129_creepsweep.js),
// but only with three in the bays, and nearly all of Matt's bays were empty.
//  - Post a job -> Combat -> Burn nests: pick a world with Brood creep within PAX.near jumps. The taker is an independent in a real
//    fighter: in view it goes down through the planet's gate and shoots the nests, whose acid and calls for help work on it as on a
//    sweep's ships; out of sight it burns one every NSJ.t seconds and may be shot down. Each nest burned is a share of the fee.
//  - Any other pilot who burns a nest there while the job is up is paid that share from the same fee.
//  - The company overseer posts it by itself for a world its pilot holds or has a colony on, the least loyal colony first, at the Fast
//    fee when that colony is restless or worse. At most NSJ.max at once, one a world, none while a wing of fighters is on its way.
// The fee moves credits only, so the ledger stays exact.
const NSJ={t:180,toll:.03,per:350,hop:120,base:300,max:2,again:900,calm:40};
function nsjCreep(sid){const w=S.pw&&S.pw[sid];return !!(w&&w.creep>CSW.min&&w.cs&&PLANETS[sid])}
// how many burnings clear it: each takes CRP.nestK off the creep
function nsjN(sid){if(!nsjCreep(sid))return 0;const w=S.pw[sid],n=crpNests(sid,w).length;return n?Math.max(1,Math.min(n,Math.ceil(w.creep/CRP.nestK))):0}
PAK.nests={name:'Burn nests',role:'fighter',say:'A fighter goes down to a world and burns the Brood nests there, so the creep dies back. Any other pilot who burns one is paid its share.',none:'No Brood creep within 6 jumps.',
  opts:R=>Object.keys(PLANETS).filter(s=>paH(R.sid,s)<=PAX.near&&nsjN(s)>0&&!broodHeld(s)).map(s=>{const c=coOf(s);return{t:s,lab:PLANETS[s].name,sub:`${paS(nsjN(s),'nest')}${c?' · '+c.name:''} · ${paJ(R,s)}`,sid:s,max:nsjN(s),h:paH(R.sid,s)}}).sort((a,b)=>a.h-b.h),
  n:[1,1],unit:'Nests',cap:(R,o)=>o.max,mean:(R,o,n)=>NSJ.base+NSJ.per*n+NSJ.hop*paH(R.sid,o.sid),title:j=>`Burn ${paS(j.n,'Brood nest')} on ${j.lab}`,trip:j=>[{s:j.at,a:'nest'}]};
PJB.kinds.nests=PAK.nests.name;PJF_SAY.nests=PAK.nests.say;PJR.cls.nests=IND.line.fighter[0];PAX.t.nest=NSJ.t;PA_DO.nest='burning nests';
PA_GRP.find(g=>g[0]==='Combat')[1].push('nests');
function nsjEnd(r,j){const n=r.got||0,clear=!nsjN(r.sector);if(!n)return{end:0,why:clear?'the nests were gone already':'could not reach the nests'};return{end:1,why:`${paS(n,'nest')} burned`,k:Math.min(1,n/j.n)}}
// out of sight (and, in view, once no nest is left)
PAA.nest=({r,j,e})=>{const sid=r.sector;if(!nsjN(sid)||(r.got||0)>=j.n)return nsjEnd(r,j);if(e)return{wait:10};
  r.t9=r.t9||S.T+PAX.hunt;if(S.T>r.t9)return nsjEnd(r,j);
  // the Brood's ships there come first
  const V=paVict(sid,['brood']);if(V.length){const v=pick(V),B=lfBattle(paUnits(r),[v.u]);if(B.aWon)paDown(v);else if(Math.random()<B.lossA*.6)return{lost:1};return{wait:60}}
  if(cswBurn(sid))nsjGot(r,j);if(Math.random()<NSJ.toll)return{lost:1};return(r.got||0)>=j.n||!nsjN(sid)?nsjEnd(r,j):{wait:NSJ.t}};
function nsjGot(r,j){r.got=(r.got||0)+1;j.fnd=r.got}
// in view: a sweep's own flying (cswThink finds its wing mates by raidR, so a lone fighter gets one of its own for the call)
{const o=paThink;paThink=function(e,r,j,dt){const s=r.px.s[r.px.i];if(!s||s.a!=='nest')return o.apply(this,arguments);e.ai.paA='nest';
  r.t9=r.t9||S.T+PAX.hunt;if(!nsjN(W.sid)||(r.got||0)>=j.n||S.T>r.t9){e.swpN=0;const x=nsjEnd(r,j);paEnd(r,j,!!x.end,x.why,x.k);return}
  // paThink's caller has already counted this step on both clocks
  e.life-=dt;e.ai.t+=dt;e.raidR='nj'+r.id;try{cswThink(e,r,dt)}finally{delete e.raidR}}}
// ---- who burned it: the taker's ship, or another pilot, who is paid a share
function nsjPay(sid,pid){const Q=xPilotOfKey(pid);if(!Q)return;const qk=pkeyOf(Q);
  for(const j of pjList()){if(j.kind!=='nests'||j.item!==sid||j.state==='done'||j.pid===qk)continue;const O=paP(j);if(!O||O===Q)continue;const left=j.n-(j.fnd||0);if(left<=0)continue;
    const per=Math.round(j.bid/j.n);let got=0;coRun(()=>{got=payFrom(O,'neutral',Math.min(per,O.credits))});got=payTo(Q,'neutral',got);j.n--;j.bid-=per;j.paid0=(j.paid0||0)+got;
    keyFeed(pid,`◎ ${O.name||'A company'}'s job: a nest on ${PLANETS[sid].name}, +${fmt(got)} cr.`,'good');keyFeed(j.pid,`📋 ${Q.name||'A pilot'} burned a nest on ${PLANETS[sid].name} for your job: −${fmt(got)} cr.`,'info');
    if(j.n<=0){const r=pjRunOf(j.run);if(r){r.feeK=0;paIn(r.sector,()=>{const e=paEnt(r);pjRunEnd(r,true,'other pilots finished it');if(e&&e.pjRun===r.id){e.pjRun=null;if(!e.indId)e.role='leave'}})}j.state='done';j.msg=`done by other pilots, paid ${fmt(j.paid0)} cr`}
    return}}
function nsjBurnt(sid,src){if(NET.cl||!src)return;if(src.pjRun){const r=pjRunOf(src.pjRun),j=r&&r.kind==='nests'?pjJob(r):null;if(j)nsjGot(r,j)}else if(src.rp&&!src.isPlayer)nsjPay(sid,src.rp)}
{const o=ntBurn;ntBurn=function(n,dmg,src){const b=o.apply(this,arguments);if(b)try{nsjBurnt(n.sid,src)}catch(e){console.error(e)}return b}}
{const o=nsGuestHit;nsGuestHit=function(w,sid,L,b){const k0=w.creep,hit=o.apply(this,arguments);if(hit&&w.creep<k0)try{nsjBurnt(sid,b.src)}catch(e){console.error(e)}return hit}}
// an open job whose nests are gone comes off the board
{const o=pjTick;pjTick=function(){try{if(!NET.cl&&S&&!S.unb)for(const j of pjList())if(j.kind==='nests'&&j.state==='open'&&!nsjN(j.item)){j.state='done';j.msg='withdrawn: the nests are gone';keyFeed(j.pid,`📋 ${pjTitle(j)}: the nests are gone. No fee.`,'good')}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// ---- the overseer
function nsjWorst(k,sid){const L=(S.cols||[]).filter(c=>c.sid===sid&&c.owner==='player'&&(c.pid||'me')===k);return L.length?Math.min(...L.map(loyOf)):101}
function ovNests(P){const A=P.ov;if(!A||!cswOn())return;const k=pkeyOf(P),mine=()=>pjList().filter(j=>j.pid===k&&j.kind==='nests'),cd=A.nestT=A.nestT||{};
  const L=Object.keys(PLANETS).filter(s=>nsjN(s)>0&&cswMine(k,s)&&!broodHeld(s)).map(s=>({s,l:nsjWorst(k,s)})).sort((a,b)=>a.l-b.l);
  for(const{s,l}of L){if(mine().filter(j=>j.state!=='done').length>=NSJ.max)return;if(mine().some(j=>j.item===s&&j.state!=='done')||S.T<(cd[s]||0)||(S.raids||[]).some(r=>r.sweep===s))continue;
    const H=ovHub(P,s);if(!H||paH(H.sid,s)>PAX.near)continue;const n=nsjN(s),bid=l<NSJ.calm?'fast':ovBid(P,false),cost=Math.round(PAK.nests.mean(H,{sid:s},n)*PJB.bids[bid]);if(!ovSpend(P,cost))continue;
    // its own place on the board: six supply jobs must not hold it up
    const m0=PJB.max_open;PJB.max_open=m0+NSJ.max;let m;try{m=pjPost(P,`${H.sid}:nests:${s}:${n}:${bid}`)}finally{PJB.max_open=m0}cd[s]=S.T+NSJ.again;
    if(String(m).startsWith('✓')){const c=coOf(s);ovLog(P,`${c&&l<=100?`${c.name}: Brood creep on its world${l<NSJ.calm?`, loyalty ${Math.round(l)}`:''}`:`Brood creep on ${PLANETS[s].name}`}. ${m.replace(/^✓\s*/,'')}`,'info')}}}
{const o=ovColTick;ovColTick=function(P){try{ovNests(P)}catch(e){console.error(e)}return o.apply(this,arguments)}}
