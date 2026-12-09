//@src persist/915_grades.js
// Persistent galaxy step 6: grades in a persistent galaxy (PLANETFALL_DESIGN.md, "Proposal: grades in a persistent galaxy"). The
// user: "What about having a slot count, so a grade I and grade V laser have different slot counts on a ship and you can only slot
// certain things? I don't like maintenance fees. I'm fine with a range of goods. I think if the faction's main station falls the
// corporations tied to it start over as well." Every number is a starting value (GRD), untuned.
// 1. Slot points (beside the slots, settled here: the slots stay, and the parts in them must also fit a points budget). A part costs
//    GRD.pts[grade] points; a hull has one point per weapon slot for its weapons and one per utility slot for its utilities. A hull
//    class also caps the grade it takes, parts and systems alike: light III, medium IV, heavy V. Pilots' fits only so far (the AI's
//    refits and a hull swap that leaves a fit over budget are not checked yet).
// 2. A range of grades: launching a grade no longer retires the old ones (their stock stays on sale). The works keep building each
//    lower grade a line still sells: a grade is retired (no longer built, what's left stays on sale) when its shelf hasn't moved for
//    GRD.retire. Freeport makers always keep grades I and II.
// 3. A fallen main station resets its makers: when a power's capital goes dark (stormed or its reactor sabotaged) or the Brood knock
//    a freeport out, the makers tied to it (CORP_HOME) fail and a new company takes their works over later, every line back to grade I,
//    tweaks gone, new traits (the game's own failure and rebirth). Parts already made keep their grade.
const GRD={pts:{1:1,2:1,3:2,4:2,5:3},cap:{light:3,medium:4,heavy:5},retire:12*3600,keepFP:2,
  cls:{light:['interceptor','skiff','courier','scout','raider','uskiff'],heavy:['heavy','gunboat','dredger','bulker','plunderer']}};
function grdClass(cls){return GRD.cls.light.includes(cls)?'light':GRD.cls.heavy.includes(cls)?'heavy':'medium'}
function grdCapOf(cls){return GRD.cap[grdClass(cls)]}
function grdPts(g){return GRD.pts[Math.max(1,Math.min(5,g|0||1))]}
function grdUsed(F,side,skip){const ks=side==='w'?F.w:F.u,gs=(side==='w'?F.g:F.ug)||[];let n=0;(ks||[]).forEach((k,i)=>{if(k&&i!==skip)n+=grdPts(gs[i]||1)});return n}
function grdBudget(P,side){const s=slotsOf(P.cls,P.faction);return(side==='w'?s.w:s.u).length}
const grdOn=()=>!!S&&S.glen==='persist'&&!S.training&&!S.unb;
// ---- 1. slot points and the hull's grade cap
{const o=fitDo;fitDo=function(c,P,arg){if(!grdOn())return o.apply(this,arguments);const[side,i0,k]=String(arg).split(':');
  if(k&&ITEMS[k]&&(side==='w'||side==='u')){const g=ITEMS[k].grade||1,cap=grdCapOf(P.cls);
    if(g>cap)return`A ${grdClass(P.cls)} hull takes parts up to grade ${cap}: the ${ITEMS[k].name} is grade ${g}.`;
    let F=null;try{F=fitOf(P)}catch(e){}if(F){const used=grdUsed(F,side,+i0),bud=grdBudget(P,side);
      if(used+grdPts(g)>bud)return`Not enough slot points: the ${ITEMS[k].name} takes ${grdPts(g)}, and this hull has ${bud-used} of ${bud} free. Higher grades take more points (grade I and II 1, III and IV 2, V 3).`}}
  return o.apply(this,arguments)}}
{const o=rdSysFit;rdSysFit=function(arg){if(grdOn()){const[sl,id]=String(arg).split(':'),I=ITEMS[id],P=S.player;if(I&&(I.grade||1)>grdCapOf(P.cls))return`A ${grdClass(P.cls)} hull takes systems up to grade ${grdCapOf(P.cls)}: the ${I.name} is grade ${I.grade}.`}
  return o.apply(this,arguments)}}
// ---- 2. a range of grades
// launching a grade keeps the old grades' stock on sale: set it aside while the launch retires it, then put it back
{const o=rdLaunch;rdLaunch=function(m){if(!grdOn())return o.apply(this,arguments);const c=ceOf(m),P=c&&c.rd;if(!P)return o.apply(this,arguments);
  const id=P.id,g=P.g,aside=[];for(const sid in S.stations){const X=S.stations[sid];if(!X||X.owner==='player')continue;let ms;try{ms=mkStock(X)}catch(e){continue}
    for(let h=1;h<g;h++){const old=rdGid(id,h),n=ms[old]||0;if(n){inv.take(ms,old,n);aside.push([ms,old,n])}}}
  try{return o.apply(this,arguments)}finally{for(const[ms,old,n]of aside)inv.add(ms,old,n);(c.lo=c.lo||{})[id]=c.lo[id]||1}}}
function grdFP(m){return!FAC_IDS.includes(MAKERS[m].home)}
// the grade the works build this pass: the line's top grade, or (every other pass) its lowest kept grade whose shelf is short
let GRD_LOW=false;
{const o=rdLineG;rdLineG=function(m,id){const top=o.apply(this,arguments);if(!GRD_LOW)return top;const c=ceOf(m),lo=(c&&c.lo&&c.lo[id])||1;if(lo>=top)return top;
  const R=mkAtHome(m),st=R?mkStock(R):{};for(let h=lo;h<top;h++){const gid=rdGid(id,h);if(ITEMS[gid]&&Object.keys(ITEMS[gid].recipe).length&&(st[gid]||0)<CE.shelf+1)return h}return top}}
{const o=makersTick;makersTick=function(){if(!grdOn())return o.apply(this,arguments);const due=S.T>=(S.mkT||0);if(due)S.grdPass=(S.grdPass||0)+1;
  GRD_LOW=due&&S.grdPass%2===1;try{return o.apply(this,arguments)}finally{GRD_LOW=false}}}
// a kept lower grade is retired once its shelf hasn't moved (sold) for GRD.retire
function grdRetire(){for(const m in MAKERS){const c=ceOf(m),R=mkAtHome(m);if(!c||c.dead||!R)continue;const st=mkStock(R);c.lo=c.lo||{};c.mv=c.mv||{};
  for(const id of MK_LINE[m]||[]){const top=rdLineG(m,id);const lo=c.lo[id]||1;if(lo>=top)continue;const gid=rdGid(id,lo),n=st[gid]||0,v=c.mv[gid];
    if(!v||n<v.n){c.mv[gid]={n,T:S.T};continue}if(n>v.n)v.n=n;
    if(S.T-v.T>=GRD.retire&&!(grdFP(m)&&lo<GRD.keepFP)){c.lo[id]=lo+1;delete c.mv[gid];if(!STRAT_SIM())ceNews(m,`stops building the ${ITEMS[gid]?ITEMS[gid].name:gid}: it hasn't sold in ${Math.round(GRD.retire/3600)} hours (what's left stays on sale).`)}}}}
// ---- 3. a fallen main station resets its makers
function grdHomeSid(k){return FAC_IDS.includes(k)?FAC_HOME(k):k}
function grdFallen(sid){try{return bdDark(sid)||fpDark(sid)}catch(e){return false}}
function grdFalls(){S.grdFall=S.grdFall||{};for(const k in CORP_HOME){const sid=grdHomeSid(k);if(!sid)continue;const now=grdFallen(sid);
  if(now&&!S.grdFall[sid]){S.grdFall[sid]=S.T;const L=CORP_HOME[k].filter(m=>ceAlive(m));
    if(L.length&&!STRAT_SIM())allFeed(`📉 ${S.stations[sid]?S.stations[sid].name:DEF[sid].name} has gone dark: ${L.map(m=>MAKERS[m].name).join(' and ')} collapse${L.length>1?'':'s'}. New companies will take over their works and start every line again at grade I. What they made keeps its grade, and may never be made again.`,'warn');
    for(const m of L)try{ceFail(m,'fall')}catch(e){console.error(e)}}
  else if(!now&&S.grdFall[sid])delete S.grdFall[sid]}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(grdOn()&&!NET.cl&&S.corp){grdFalls();if(S.T>=(S.grdRetT||0)){S.grdRetT=S.T+600;grdRetire()}}}catch(e){console.error(e)}return r},'915_grades');
