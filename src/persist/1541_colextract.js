//@src persist/1541_colextract.js
// ==== Colony extraction by world type (Matt, 13 Dec 2026; persistent test copy only). Matt picked: "2 - Vantium on jungle. Ocean
// should produce more biomass. And 3" from: gas giant colonies pump their own wells (2), a Vantium seam on jungle worlds, more
// Biomass on ocean worlds, and some deposits run dry while others refill (3).
//  - Gas giant colonies pump their wells: from Town up a gas colony runs well pumps (Town 1, City 2, Metropolis 3; a Refinery adds
//    one, two at Metropolis), each drawing CXE.pump t a tick (a little over a quarter of a rig) from the richest unclaimed well into
//    the colony's store. Like a gas rig, the pumps burn some of the gas they pump (to the drift, from where it settles back into the
//    wells) and take Alloy Plate from the store for upkeep (without, half rate), in proportion to what they pump. A power's pumps
//    idle while its warehouse is stocked with gas, as its rigs do. Before, a gas colony only had its specialty output (about its
//    population in t an hour) from the wells, so a Refinery mostly ran on gas shipped in.
//  - Jungle worlds gain a Vantium seam (CXE.seam times a deposit's size): a site like any other (survey, sample, Rig Kit, colony).
//  - Ocean worlds grow more Biomass: room for CXE.oceanCap (was 7,000; jungle 9,000), regrowth from the drift twice as fast, and an
//    ocean colony farms 50% more Food from it. Biomass still comes only from the drift (what's eaten), so nothing is made.
//  - Rich sites run dry: rich lodes, the Vantium seam and Aurorite shafts never come back once worked out (marked
//    "run dry"). Ordinary deposits and the ice worlds' gas vents refill slowly from the drift, up to their first size: a deposit
//    only from drift ore above CXE.oreKeep t of its kind (the drift's fresh asteroids come first), a vent from its gas before the
//    gas giants' wells take it. Gas giants' wells already refill (442). The ledger stays exact: every unit moves drift to site.
//  - A running galaxy gets the seams once on load (booked through devLedger as natural rock) and its first sizes are taken from
//    the seed; guests build the same seams from the seed, so indices, markers and names match.
const CXE={pump:1,pumpN:[0,1,2,3],refN:[1,2],seam:3,oceanCap:14000,oceanRe:2,oceanFarm:.5,rich:['lode','seam','shaft','mine'],oreRe:2,oreKeep:60,ventRe:4};
// ---- the Vantium seam (jungle)
function ceSeam(sid,L){if(!PLANETS[sid]||PLANETS[sid].type!=='jungle')return[];const r=prRng(prHash('ce'+sid));let x=0,z=0,n=0;
  do{x=(r()*2-1)*PF.EDGE*.8;z=(r()*2-1)*PF.EDGE*.8;n++}while(n<60&&(hyp(x,z)<1600||L.some(s=>hyp(s.x-x,s.z-z)<1800)));
  return[{i:L.length,x:Math.round(x),z:Math.round(z),k:'nu',amt:Math.round((PR.depAmt[0]+r()*(PR.depAmt[1]-PR.depAmt[0]))*CXE.seam),rev:0,smp:0,kn:{},rig:null,xk:'seam'}]}
function ceHasSeam(L){return L.some(s=>s.xk==='seam')}
{const o=prMake;prMake=function(sid){const L=o.apply(this,arguments);try{if(!ceHasSeam(L))L.push(...ceSeam(sid,L))}catch(e){console.error(e)}return L}}
{const o=prSites;prSites=function(sid){const L=o.apply(this,arguments);try{if(NET.cl&&L.length&&!ceHasSeam(L)&&PLANETS[sid]&&PLANETS[sid].type==='jungle')L.push(...ceSeam(sid,L))}catch(e){}return L}}
// first sizes (what a deposit or vent refills to): from the seed for a running galaxy, the amount itself for a new one
function ceA0(){if(!S||!S.pres)return;for(const sid in S.pres){const L=S.pres[sid];if(L.every(s=>s.m||s.a0!=null))continue;let F=null;try{F=prMake(sid)}catch(e){}
  L.forEach((s,i)=>{if(s.m||s.a0!=null)return;const f=F&&F[i];s.a0=f&&!f.m&&f.k===s.k&&f.x===s.x&&f.z===s.z?Math.max(f.amt,s.amt||0):(s.amt||0)})}}
function cxInit(){if(!S||NET.cl||S.training||!S.pres)return;
  if(!S.ceV){const go=()=>{for(const sid in S.pres){const L=S.pres[sid];if(!ceHasSeam(L))L.push(...ceSeam(sid,L))}};if(S.ledger0)devLedger(go);else go();S.ceV=1}
  if(!S.ceBio){try{coBioInit();for(const sid in S.bio||{})if(PLANETS[sid]&&PLANETS[sid].type==='ocean')S.bio[sid].cap+=CXE.oceanCap-7000}catch(e){console.error(e)}S.ceBio=1}
  ceA0()}
CO.bioCap.ocean=CXE.oceanCap;
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);try{if(S){S.ceBio=1;cxInit()}}catch(e){console.error(e)}return r}}
{const o=migrate;migrate=function(){const r=o.apply(this,arguments);try{cxInit()}catch(e){console.error(e)}return r}}
// ---- names: the seam, and a rich site that has run dry
function ceDry(s){return!!(s&&!s.m&&CXE.rich.includes(s.xk)&&(s.amt||0)<=0)}
{const o=prWhat;prWhat=function(s){try{if(s&&!s.m&&s.xk==='seam')return`${ITEMS[s.k].name} seam${ceDry(s)?' (run dry)':''}`;if(ceDry(s))return o.apply(this,arguments)+' (run dry)'}catch(e){}return o.apply(this,arguments)}}
// ---- gas giant colonies' well pumps
function cePumps(c){if(!c||!PLANETS[c.sid]||!pfGas(c.sid))return 0;let n=CXE.pumpN[c.stage]||0;if(n&&roleHas(c,'refinery'))n+=CXE.refN[roleLv(c)];return n}
function cePump(c){const n=cePumps(c);c.cePn=n;if(!n){c.ceSt='';return}const st=c.store,D=S.drift=S.drift||{},u=Math.max(0,1-(c.unrest||0)*.5);
  if(c.sabDark>S.T||!u){c.ceSt='stopped';return}
  if(FAC_IDS.includes(c.owner)){const ws=S.econ.stock[c.owner]||{};if(GASES.reduce((t,g)=>t+(ws[g]||0),0)>=PR.aiFull*GASES.length){c.ceSt='idle: stores full';return}}
  const wells=()=>prSites(c.sid).filter(s=>s.m&&!s.rig&&prAmt(s)>0).sort((a,b)=>prAmt(b)-prAmt(a));let L=wells();if(!L.length){c.ceSt='wells dry';return}
  const k=CXE.pump/PR.gas,a=c.acc;
  // fuel: the gas it pumps (Hydrane first), burned to the drift; upkeep: Alloy Plate from the store
  a.ceF=(a.ceF||0)+PR.fuel*k*n;while(a.ceF>=1){const s=L[0];if(!s||prAmt(s)<=0)break;const g=(s.m.hy||0)>=1?'hy':GASES.filter(x=>(s.m[x]||0)>=1).sort((p,q)=>s.m[q]-s.m[p])[0];if(!g)break;s.m[g]--;D[g]=(D[g]||0)+1;a.ceF-=1}
  a.ceP=(a.ceP||0)+k*n/PR.plateEvery;let worn=0;if(a.ceP>=1){if((st.plate||0)>=1){coBurn(st,'plate',1);a.ceP-=1}else{worn=1;a.ceP=1}}
  a.ceO=(a.ceO||0)+CXE.pump*n*u*(worn?.5:1);let got=0;L=wells();
  while(a.ceO>=1){const s=L[0];if(!s)break;const w={};for(const g in s.m)if(s.m[g]>0)w[g]=s.m[g];if(!Object.keys(w).length){L.shift();continue}const g=wpick(w);s.m[g]--;inv.add(st,g,1);a.ceO-=1;got++}
  if(a.ceO>=1)a.ceO=0;c.ceGot=got;c.ceSt=worn?'needs Alloy Plate (half rate)':'running'}
// ---- ocean colonies farm more from their Biomass
function ceFarm(c){if(!PLANETS[c.sid]||PLANETS[c.sid].type!=='ocean'||c.sabDark>S.T)return;const B=S.bio&&S.bio[c.sid];if(!B)return;const st=c.store;
  c.acc.ceFm=(c.acc.ceFm||0)+CO.farm*Math.min(c.pop,40)*coH()*CXE.oceanFarm*Math.max(0,1-(c.unrest||0)*.5);while(c.acc.ceFm>=1&&B.amt>=3){B.amt-=3;inv.add(st,'food',1);c.acc.ceFm-=1}if(c.acc.ceFm>=1)c.acc.ceFm=1}
{const o=coTick;coTick=function(c){const r=o.apply(this,arguments);try{if(c&&!NET.cl&&S.glen==='persist'){cePump(c);ceFarm(c)}}catch(e){console.error(e)}return r}}
// ocean Biomass regrows twice as fast (a second pass of 448's regrowth, from the drift)
{const o=coBioTick;coBioTick=function(){const r=o.apply(this,arguments);try{if(S.glen!=='persist')return r;const D=S.drift=S.drift||{};for(const sid in S.bio||{}){if(!PLANETS[sid]||PLANETS[sid].type!=='ocean')continue;const B=S.bio[sid],c=coOf(sid),k=CO.reK[c?c.stage+1:0];
  const n=Math.min(Math.floor(D.bm||0),Math.floor(CO.bioRe*k*(CXE.oceanRe-1)),B.cap-B.amt);if(n>0){B.amt+=n;D.bm-=n}}}catch(e){console.error(e)}return r}}
// ---- refilling from the drift: vents before the wells take the gas, ordinary deposits from drift ore above the reserve
{const o=prSettle;prSettle=function(){try{if(S.glen==='persist'){const D=S.drift=S.drift||{};for(const sid in S.pres||{})for(const s of S.pres[sid]){if(s.xk!=='vent'||s.m||!(s.a0>0))continue;
  const n=Math.min(Math.floor(D[s.k]||0),CXE.ventRe,s.a0-(s.amt||0));if(n>0){s.amt=(s.amt||0)+n;D[s.k]-=n}}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
function ceRefill(){const D=S.drift=S.drift||{},by={};for(const sid in S.pres||{})for(const s of S.pres[sid])if(!s.m&&!s.xk&&s.a0>0&&(s.amt||0)<s.a0)(by[s.k]=by[s.k]||[]).push(s);
  for(const k in by){const n0=Math.floor((D[k]||0)-CXE.oreKeep);if(n0<=0)continue;const s=pick(by[k]),n=Math.min(CXE.oreRe,n0,s.a0-(s.amt||0));if(n>0){s.amt=(s.amt||0)+n;D[k]-=n}}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.pres&&S.glen==='persist'&&!S.training){if(!S.ceV||!S.ceBio)cxInit();ceRefill()}}catch(e){console.error(e)}return r},'1541_colextract');}
// ---- the colony card: the pumps, the ocean's farms and the world's sites that refill or have run dry
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{if(!c||!PLANETS[c.sid])return h;const ty=PLANETS[c.sid].type;let t='';
  if(pfGas(c.sid)){const n=cePumps(c);t+=n?`Well pumps: <b>${n}</b> (${esc(c.ceSt||'starting')}), up to ${fmt(Math.round(n*CXE.pump*360))} t of gas an hour into the colony store; they burn a little of it as fuel and take Alloy Plate for upkeep.`
    :`Well pumps come at Town (1), City (2) and Metropolis (3); a Refinery adds one (two at Metropolis).`}
  if(ty==='ocean'){const B=S.bio&&S.bio[c.sid];t+=`${t?'<br>':''}Ocean farms: Food +${Math.round(CXE.oceanFarm*100)}%; the sea's Biomass regrows twice as fast${B?` (${fmt(Math.floor(B.amt))} of ${fmt(B.cap)} t)`:''}.`}
  const X=prSites(c.sid).filter(s=>!s.m&&(ceDry(s)||s.xk==='vent'||!s.xk));const dry=X.filter(ceDry).length,re=X.filter(s=>!ceDry(s)).length;
  if(dry||re)t+=`${t?'<br>':''}Deposits: ${re} refill slowly from the drift${dry?`; ${dry} rich site${dry>1?'s have':' has'} run dry for good`:''}.`;
  if(t)h=h.replace(/(<\/div>\s*)$/,`<div class="note" style="margin:4px 0">${t}</div>$1`)}catch(e){console.error(e)}return h}}
