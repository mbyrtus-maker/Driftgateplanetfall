//@src 16zzzzzzzzzzz_intel.js
// ============================================================ scout before you strike (1 Dec 2026)
// The user: "Powers should do scout intel runs to size the enemy before attacking. Brood should do the same. Then size the
// attacking force appropriately; if they can't, choose another target until they find one they can win. Strike groups should
// always have fighter escorts. Those scout intel runs can be jobs (not for the Brood)."
// S.intel[side][sid] = {T, D}: when the side last saw that system and the defence it saw there (a station's guns, its docked
// garrison and hangar, the owner's capital ships). A side sees what its sensors cover (covOf: its stations and their
// neighbours, scouts, capital ships, beacons); the Brood sees its own space and its neighbours, its swarms out on the lanes and
// its scouts. A completed recon order counts too. planOffensive (04_strategy.js) attacks only on fresh intel and sizes the
// strike by the live-fitted model (strikeSize).
const INTEL={fresh:900,req:300,win:.65,maxN:10,orders:2};
function intelOf(f){S.intel=S.intel||{};return S.intel[f]||(S.intel[f]={})}
function intelDefence(sid,att){const D=[],R=S.stations[sid],oid=OUT_BY_SECTOR[sid],o=oid&&S.outposts[oid];let owner=null;
  if(R&&R.owner&&R.owner!==att){owner=R.owner;const u=lfStUnit(R);if(u)D.push(u);for(const h of R.hg||[])D.push({side:R.owner,cls:h.cls||'striker',tier:h.tier||factionTier(R.owner)})}
  else if(o&&o.owner&&o.owner!==att){owner=o.owner;const u=lfOutUnit(o);if(u)D.push(u)}
  if(!owner)return D;const key=R?'S.'+sid:'O.'+oid,ro=S.gar&&S.gar[key];
  if(ro)for(const m of ro.m)if(!m.live)D.push({side:ro.f,cls:m.c||'striker',tier:m.t||factionTier(ro.f)});
  for(const t of S.frigates||[])if(t.sector===sid&&!t.live&&t.hull>0&&sideNorm(t.side)===sideNorm(owner))D.push(lfCapUnit(t));
  return D}
// a report is fresh for INTEL.fresh seconds and only while the site still has the owner that was seen (1 Dec 2026: a report from
// before the Brood built a depot there read as an empty system, and a 4-ship strike went in at about 30% odds)
function intelOwner(sid){const R=S.stations[sid],oid=OUT_BY_SECTOR[sid],o=oid&&S.outposts[oid];return(R&&R.owner)||(o&&o.owner)||null}
function intelRecord(f,sid){intelOf(f)[sid]={T:S.T,D:intelDefence(sid,f),own:intelOwner(sid)}}
function intelFresh(f,sid){const x=intelOf(f)[sid];return!!x&&S.T-x.T<=INTEL.fresh&&x.own===intelOwner(sid)}
function broodSees(){const C=new Set();for(const t of territory('brood')){C.add(t);for(const n of NEIGH[t])C.add(n)}
  for(const r of S.raids||[])if(r.side==='brood')C.add(r.sector);for(const t of S.scouts||[])if(t.side==='brood')C.add(t.sector);return C}
function scoutIntelTick(){if(S.T%30)return;for(const f of FAC_IDS)for(const sid of covOf(f,true))intelRecord(f,sid);for(const sid of broodSees())intelRecord('brood',sid)}
// no fresh intel on a target: post a recon order on the jobs board (the powers) and send a scout (everyone)
function intelWant(f,sid,cand){S.intelReq=S.intelReq||{};const q=S.intelReq[f]=S.intelReq[f]||{};if(q[sid]>S.T)return;q[sid]=S.T+INTEL.req;
  if(FACTIONS[f]&&f!=='brood'){const P=campOf(f),L=sideOf(P);if(L.filter(o=>o.stage==='active'&&o.intel).length<INTEL.orders&&!L.some(o=>o.stage==='active'&&o.kind==='recon'&&o.sector===sid)){
      const T=cand.st?S.stations[cand.st]:S.outposts[cand.out];sideNew(f,P,'recon',{sector:sid,st:cand.st||null,out:cand.out||null,tgtName:T?T.name:null,until:S.T+600,intel:1},1)}}
  let best=null,bd=99;for(const t of S.scouts||[])if(t.side===f&&!t.goal&&!t.ord){const d=HOP[t.sector][sid];if(d<bd){bd=d;best=t}}if(best)best.goal=sid}
// a scout with a goal steps toward it each tick; on arrival its sensors record the system
{const o=scoutsTick;scoutsTick=function(){
  // the Brood keeps one scout of its own (a single drone grown from a plate)
  if(S.econ&&S.econ.stock.brood&&!(S.scouts||[]).some(t=>t.side==='brood')&&haveIn({plate:1},[S.econ.stock.brood])){const hv=Object.keys(S.stations).find(k=>S.stations[k].kind==='hive'&&S.stations[k].owner==='brood');
    if(hv){takeFrom({plate:1},[S.econ.stock.brood]);(S.scouts=S.scouts||[]).push({id:S.nextId++,side:'brood',sector:hv,load:{plate:1}})}}
  const r=o.apply(this,arguments);
  for(const t of S.scouts||[]){if(!t.goal||t.live||t.ord)continue;if(t.sector===t.goal){intelRecord(t.side,t.goal);t.goal=null;continue}
    const nx=NEIGH[t.sector].slice().sort((a,b)=>HOP[a][t.goal]-HOP[b][t.goal])[0];if(nx&&HOP[nx][t.goal]<HOP[t.sector][t.goal]){t.sector=nx;if(WORLDS[nx])inW(WORLDS[nx],()=>spawnScout(t,true))}}
  return r}}
// a recon order completed: the faction has its look
{const o=sideEnd;sideEnd=function(f,P,ob,ok){if(ok&&ob&&ob.kind==='recon')try{intelRecord(f,ob.sector)}catch(e){}return o.apply(this,arguments)}}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{scoutIntelTick()}catch(e){console.error(e)}return r}}
// the smallest strike the model expects to win: fighters always at least half (and at least two), bombers only against a station
// the smallest strike (4..maxN ships, fighters at least half) the fitted model gives INTEL.win against what was last seen
// there; null if none does. strikeSize also needs the stores to field it
function strikePlan(f,cand,tier,role,srcs,maxN,minN){const sid=cand.st||S.outposts[cand.out].sector,D=(intelOf(f)[sid]||{}).D||[],isSt=!!cand.st;
  for(let n=minN||4;n<=maxN;n++){const nb=isSt?Math.floor(n/2):0,plan=[];for(let i=0;i<n;i++)plan.push(i<nb?bmbPick(f,i,role,tier,srcs):pickFighter(role));
    const A=plan.map(c=>({side:f,cls:c,tier}));const p=D.length?lfOdds(A,D).p:1;if(p>=INTEL.win)return plan}
  return null}
function strikeSize(f,cand,tier,role,srcs,maxN){const plan=strikePlan(f,cand,tier,role,srcs,maxN);if(!plan)return null;
  const need={};for(const c of plan)inv.addAll(need,loadout(role,tier,c));return haveIn(need,srcs)?plan:null}
// campaign strikes (the powers' doctrine moves) and the Brood's surge go by the same rule (user, 1 Dec 2026): a fresh
// look first, then the smallest group that wins; a target they can't win is dropped for another
const INTEL_CAMP={wait:600};
