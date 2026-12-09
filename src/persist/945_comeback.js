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
