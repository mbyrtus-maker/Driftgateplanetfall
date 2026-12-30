//@src persist/2162_farmrule.js
// ==== A farm world feeds itself and two others, at any size (Matt, 30 Dec 2026; persistent test copy only). Matt: "a farm world
// should supply enough food for itself regardless of size and enough for at least 2 other worlds" / "do the math to make sure if
// all the possible farm worlds were converted to farm they would produce enough food for the entire galaxy".
//  - The math: 5 of the 15 worlds can farm, so each must feed itself and two others. Output stopped growing at 40k people, so with
//    every world full the five made 936 Food an hour against 1,560 eaten (2,496 with every biodome built).
//  - Now a farm world makes at least what it eats plus what two hungry worlds (rock or ice, not terraformed) of its own size eat.
//    That follows its whole population, and neither unrest nor a strike cuts it. Where the old output was higher, it keeps it.
//  - A farm world here is a colony with the Farm role, also when it has shrunk below City, or a jungle or ocean colony still too
//    small to pick a role. A sabotaged power plant or retooling still stops it.
//  - Still made from Biomass (3 t a crate), and Biomass still comes only from the drift (what is eaten). But the first world on
//    the list took all of it, so others had none to farm: it now goes to the land with the fewest hours of farming left, farm
//    worlds first, and a farm world's land regrows as fast as it is farmed.
//  - The extra stops while the owner is well stocked (FRM.full in a power's warehouse, FRM.hrs in the colony's store), so a big
//    farm does not turn everyone's Biomass into crates nobody eats.
const FRM={others:2,full:1500,hrs:24,min:100,land:12};
function frmIs(c){if(!c||!(c.pop>0)||(c.roleOff||0)>S.T)return false;if(c.role==='farm'||c.role2==='farm')return true;const p=PLANETS[c.sid];return!c.role&&c.stage<2&&!!p&&ROLE.farm.w.includes(p.type)}
// Food an hour: what two worlds of this size eat at the hungriest (rock and ice before terraforming), and its own
function frmGoal(c){return coRate(c,'food')+FRM.others*CO.need.food*Math.max(...Object.values(TF.need))*c.pop}
// what its farms make without the rule: 448's farming, 505's role, 1541's ocean
function frmBase(c){const p=PLANETS[c.sid],k=roleK(c,'farm');return CO.farm*Math.min(c.pop,40)*Math.max(0,1-(c.unrest||0)*.5)*((k||1)+(p&&p.type==='ocean'?CXE.oceanFarm:0))}
function frmRate(c){return frmIs(c)?Math.max(frmGoal(c),frmBase(c)):frmBase(c)}
function frmFull(c){if(FAC_IDS.includes(c.owner)){const w=S.econ.stock[c.owner];if(w&&(w.food||0)>=FRM.full)return(c.store.food||0)>=coRate(c,'food')*CO.aiFill}return(c.store.food||0)>=Math.max(FRM.min,frmGoal(c)*FRM.hrs)}
// made: the Food its farms already made this tick; the rule adds only what is missing
function frmTick(c,made){if(c.sabDark>S.T||!frmIs(c)||frmFull(c))return;const B=S.bio&&S.bio[c.sid];if(!B)return;const a=c.acc;
  a.frm=Math.max(-3,(a.frm||0)+frmGoal(c)*coH()-made);while(a.frm>=1&&B.amt>=3){B.amt-=3;inv.add(c.store,'food',1);a.frm-=1}if(a.frm>1)a.frm=1}
{const o=coTick;coTick=function(c){const B=c&&S.bio&&S.bio[c.sid],b0=B?B.amt:0;const r=o.apply(this,arguments);try{if(c&&B&&!NET.cl&&S.glen==='persist')frmTick(c,Math.max(0,b0-B.amt)/3)}catch(e){console.error(e)}return r}}
// ---- the drift's Biomass: shared out before 448's list order gets to it
function frmLand(){const D=S.drift=S.drift||{};if(!(D.bm>=1))return;const L=[];
  for(const sid in S.bio||{}){const B=S.bio[sid];if(B.amt>=B.cap)continue;const c=coOf(sid),oc=PLANETS[sid]&&PLANETS[sid].type==='ocean'?CXE.oceanRe:1,re=CO.bioRe*CO.reK[c?c.stage+1:0]*oc,f=!!c&&frmIs(c),use=c?frmRate(c)*3:0;
    const hr=use>0?B.amt/use:1e6;L.push({B,hr,f:f&&hr<FRM.land?0:1,re:Math.max(1,Math.floor(f?Math.max(re,use*coH()*1.5):re))})}
  L.sort((a,b)=>a.f-b.f||a.hr-b.hr);for(const w of L){const n=Math.min(Math.floor(D.bm),w.re,w.B.cap-w.B.amt);if(n>0){w.B.amt+=n;D.bm-=n}if(D.bm<1)break}}
{const o=coBioTick;coBioTick=function(){if(S.glen!=='persist'||NET.cl)return o.apply(this,arguments);
  try{coBioInit();const D=S.drift=S.drift||{};for(const id in S.sectors){const d=S.sectors[id].debris;if(d&&d.bm>0){D.bm=(D.bm||0)+d.bm;d.bm=0}}frmLand()}catch(e){console.error(e);return o.apply(this,arguments)}}}
// ---- said on the role and the colony's card
ROLE_D.farm='feeds itself and two other worlds its size, at any size; your colonies here and next door eat 25% (50%) less';
{const o=coHtml;coHtml=function(c){let h=o.apply(this,arguments);try{const B=c&&S.bio&&S.bio[c.sid];if(c&&S.glen==='persist'&&frmIs(c)&&B){const t=`<div class="note" style="margin:4px 0">Farms: up to <b class="amber">${fmt(Math.round(frmRate(c)*10)/10)} Food/h</b>, and its people eat ${fmt(Math.round(coRate(c,'food')*10)/10)}. The rest feeds two other worlds its size. ${B.amt<3?'No Biomass left to farm: it regrows as food is eaten.':`Biomass: ${fmt(Math.floor(B.amt))} of ${fmt(B.cap)} t.`}</div>`;h=h.replace(/(<\/div>\s*)$/,t+'$1')}}catch(e){console.error(e)}return h}}
