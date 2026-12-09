//@src persist/945_comeback.js
// Persistent galaxy: a beaten power can climb back (Matt, 9 Dec 2026, "Both actually", on the two fixes proposed for the powers
// stuck on 1.5 systems; PLANETFALL_DESIGN.md, "First-ascendancy test on the test copy"). The losers had millions in their
// treasuries but few goods (the leader holds the ore fields), and every depot they took was taken straight back. Numbers in CMB,
// untuned. Same in view and out of view; nothing is made: goods are bought and hauled, credits move.
// - Rebuilding imports: a power holding CMB.n systems or fewer while another side holds CMB.lead or more is "beaten". Every
//   CMB.every seconds it buys ore and processed goods from the freeports with its idle treasury (above CMB.floor), up to CMB.want of
//   each, CMB.lot at a time, through the game's own fpImport: the freeport's stock goes down, its price moves, the credits go to the
//   Compact, and the goods fly home on a supply convoy that can be raided.
// - More from its makers: a beaten power's hourly parts buying from the makers (ceRefitRate) runs at CMB.refit times the rate.
// - A captured depot holds: a depot that changes hands by capture can't be captured or razed by anyone else for CMB.grace seconds
//   (its R.grace keeps it off every side's strike list, and a siege or strike already on its way finds it held).
const CMB={n:4,lead:16,every:60,floor:150000,lot:80,want:{fe:1500,cu:1500,plate:600,wire:500,coil:150},refit:2,grace:7200};
function cmbBeaten(f,n){n=n||controlCounts();if((n[f]||0)>CMB.n)return false;return Object.keys(n).some(k=>k!==f&&(n[k]||0)>=CMB.lead)}
function cmbTick(){const n=controlCounts();for(const f of FAC_IDS){if(!cmbBeaten(f,n))continue;const st=S.econ.stock[f]||{},home=FAC_HOME(f);if(!home||!S.stations[home])continue;
    for(const k in CMB.want){const have=(st[k]||0)+impEnroute(f,k);if(have>=CMB.want[k])continue;
      fpImport(f,k,Math.min(CMB.lot,CMB.want[k]-have),home,k==='fe'||k==='cu'?27:7,1,CMB.floor)}}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&!S.training&&S.glen==='persist'&&!NET.cl&&S.T>=(S.cmbT||0)){S.cmbT=S.T+CMB.every;cmbTick()}}catch(e){console.error(e)}return r},'945_comeback');
{const o=ceRefitRate;ceRefitRate=function(f){const r=o.apply(this,arguments);try{if(S&&S.glen==='persist'&&cmbBeaten(f))return r*CMB.refit}catch(e){}return r}}
{const o=captureDepot;captureDepot=function(sid,side){const R=S.stations[sid];try{if(R&&S.glen==='persist'&&R.cmbG>S.T){R.hull=Math.max(R.hull||0,1);return}}catch(e){}
  const prev=R&&R.owner,r=o.apply(this,arguments);try{if(R&&S.glen==='persist'&&S.stations[sid]===R&&R.owner!==prev){R.cmbG=S.T+CMB.grace;R.grace=Math.max(R.grace||0,R.cmbG)}}catch(e){}return r}}
{const o=razeStation;razeStation=function(sid,by){const R=S.stations[sid];try{if(R&&S.glen==='persist'&&R.cmbG>S.T&&by!==R.owner&&by!=='starve'){R.hull=Math.max(R.hull||0,1);return}}catch(e){}return o.apply(this,arguments)}}
// - Tech isn't lost with the forges (Matt, 9 Dec 2026: "Yes since the other two can't even get to 4", on tracing the leader's
//   edge at the front): a power's ship tier is 1 + the forges it holds, so the power that took all three fielded tier 3 ships
//   against tier 1 and the beaten powers couldn't size a strike they could win. In a persistent galaxy a power keeps the highest
//   tier it has reached (S.tierPk); losing a forge no longer takes its shipwrights' know-how with it.
{const o=factionTier;factionTier=function(f){const t=o.apply(this,arguments);try{if(S&&S.glen==='persist'&&FAC_IDS.includes(f)){const P=S.tierPk=S.tierPk||{};if(t>(P[f]||0))P[f]=t;return Math.max(t,P[f])}}catch(e){}return t}}
// - Capitals get built (Matt, 9 Dec 2026: "Fix that", on every power being short of Wire and Coil for a carrier): a project
//   (628_reserve.js) that has stalled took what was on hand once a minute, but Coil and Wire are spent as fast as the workshop makes
//   them (campaign and planned offensives, threat responses), so at the minute mark there was none and carriers sat at 70 to 99%
//   for hours. In a persistent galaxy a stalled project (or one 90% funded) also draws its missing goods straight after each
//   industry pass, before the strikes take them.
//   A capital project (shipyard, carrier, destroyer, escort) counts as stalled from the start: operations kept a running quarter
//   hour of Wire and Coil back from it, and at the rate offensives spend them it never got any.
//   It also holds back new offensives (planned and campaign) while such a project still lacks goods the strikes use, so the next
//   few minutes' Wire, Coil, Plate and missiles go to it; defence (threat responses, distress calls) is never held back.
let CMB_IN=0;
function cmbLate(f){const P=RES.on&&S.res&&S.res[f]&&S.res[f].proj;if(!P)return null;if(['car','dst','esc','yard'].includes(P.k))return P;const pr=resProg(P);return pr>=RES.near||(P.lastP!=null&&pr<=P.lastP+1e-9&&S.T-(P.lastT||P.since||S.T)>=RES.stuck)?P:null}
// what the stalled project lacks, taken from the warehouse and fleet stores whatever operations would keep back (resFundF keeps the
// operations share back unless its own 'late' test holds)
function cmbFund(f,P){P.fund=P.fund||{};for(const k in P.cost){let m=P.cost[k]-(P.fund[k]||0);for(const src of resStores(f)){if(m<=0)break;const got=inv.take(src,k,Math.min(m,src[k]||0));if(got>0){inv.add(P.fund,k,got);m-=got}}}
  const p2=resProg(P);if(P.lastP==null||p2>P.lastP+1e-9){P.lastP=p2;P.lastT=S.T}}
function cmbHold(f){if(!S||S.glen!=='persist'||!FAC_IDS.includes(f))return false;const P=cmbLate(f);if(!P||!['car','dst','esc','yard'].includes(P.k))return false;const L=resLeft(P);return['wire','coil','plate','missile','torpedo'].some(k=>L[k]>0)}
{const o=planOffensive;planOffensive=function(f){try{if(cmbHold(f)){S.ai[f].next=S.T+rnd(25,45);return}}catch(e){}return o.apply(this,arguments)}}
{const o=campOffensive;campOffensive=function(f){try{if(cmbHold(f))return null}catch(e){}return o.apply(this,arguments)}}
{const o=factionIndustry;factionIndustry=function(f){const r=o.apply(this,arguments);try{if(S&&S.glen==='persist'&&FAC_IDS.includes(f)&&RES.on){const P=cmbLate(f);if(P){RES_IN++;try{cmbFund(f,P)}finally{RES_IN--}}}}catch(e){console.error(e)}return r}}
// The workshop turns new Wire into Coil and Coil into missiles in the same pass that makes them, so the stalled project takes its
// share before and after each conversion too.
{const o=craftAbstract;craftAbstract=function(st){try{if(S&&S.glen==='persist'&&RES.on&&!CMB_IN){for(const f of FAC_IDS)if(st===S.econ.stock[f]){const P=cmbLate(f);if(P){CMB_IN=1;RES_IN++;try{cmbFund(f,P)}finally{RES_IN--;CMB_IN=0}}break}}}catch(e){}const r=o.apply(this,arguments);try{if(S&&S.glen==='persist'&&RES.on&&!CMB_IN){for(const f of FAC_IDS)if(st===S.econ.stock[f]){const P=cmbLate(f);if(P){CMB_IN=1;RES_IN++;try{cmbFund(f,P)}finally{RES_IN--;CMB_IN=0}}break}}}catch(e){}return r}}
