//@src persist/915_grades.js
// Persistent galaxy step 6: grades in a persistent galaxy (PLANETFALL_DESIGN.md, "Proposal: grades in a persistent galaxy"). The
// user: "What about having a slot count, so a grade I and grade V laser have different slot counts on a ship and you can only slot
// certain things? I don't like maintenance fees. I'm fine with a range of goods. I think if the faction's main station falls the
// corporations tied to it start over as well." Every number is a starting value (GRD), untuned.
// 1. Slot points and grade caps: SHELVED (Matt, 11 Dec 2026: "Remove the slot cost points and system for now. We'll revisit this as
//    a later design."). Fitting goes by the slots alone again; the code is in git history (PR 'Shelve slot points').
// 2. A range of grades: launching a grade no longer retires the old ones (their stock stays on sale). The works keep building each
//    lower grade a line still sells: a grade is retired (no longer built, what's left stays on sale) when its shelf hasn't moved for
//    GRD.retire. Freeport makers always keep grades I and II.
// 3. A fallen main station resets its makers: when a power's capital goes dark (stormed or its reactor sabotaged) or the Brood knock
//    a freeport out, the makers tied to it (CORP_HOME) fail and a new company takes their works over later, every line back to grade I,
//    tweaks gone, new traits (the game's own failure and rebirth). Parts already made keep their grade.
const GRD={retire:12*3600,keepFP:2};
const grdOn=()=>!!S&&S.glen==='persist'&&!S.training&&!S.unb;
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
