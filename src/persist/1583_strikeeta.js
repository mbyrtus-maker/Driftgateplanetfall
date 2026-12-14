//@src persist/1583_strikeeta.js
// ============================================================ a strike's countdown while it flies the lanes (Matt, 14 Dec 2026; persistent galaxy only)
// Matt's map showed "The Unbound strike on your Station · about 16666662901:17" and "Not sure that strike is ever coming". The
// strike was real and on its way (in his save: 4 of 5 jumps flown, 35 s a jump), but while a strike group travels the lanes as a
// tracked party (298_raiders.js `prwStrikeStart`) its offensive's `eta` is parked at 1e12 until the group reaches the target, and
// the map's side panel (226_mapside.js `mpHtml`), the campaign HUD (`campHud`) and the counter-strike order line (`sideStat`)
// printed `eta - T` raw. `evEtaS` (01_core.js) already knows the route (the group's next jump plus 35 s for each jump left); the
// announcement and the dock's threat line use it, these three did not.
//  - While these three draw, a travelling strike's `eta` reads as now plus `evEtaS` (put back at once after), so they show the
//    real time to arrival; a strike whose fleet this screen can't see says "en route", and one on its last jump says "arriving".
// Display only: nothing about the strike itself changes.
function seMasked(){const L=[];try{for(const ev of S&&S.events||[]){if(ev.type!=='offensive'||ev.stage==='done'||!(ev.eta-S.T>=1e8))continue;const s=evEtaS(ev);L.push([ev,ev.eta,s]);if(s!=null&&s<1e8)ev.eta=S.T+s}}catch(e){}return L}
function seUnmask(L){for(const[ev,eta]of L)ev.eta=eta}
// what the screen printed for a strike with no route known (the parked eta) or on its last jump (0), in the right words
function seFix(h,L,pre,fmt){if(typeof h!=='string')return h;for(const[,eta,s]of L){if(s!=null&&s>0)continue;const bad=pre+fmt(s==null?Math.max(0,eta-S.T):0);if(h.includes(bad))h=h.split(bad).join(s==null?'en route':'arriving now')}return h}
{const o=mpHtml;mpHtml=function(){const L=seMasked();let h;try{h=o.apply(this,arguments)}finally{seUnmask(L)}return seFix(h,L,'about ',fmtT)}}
{const o=sideStat;sideStat=function(){const L=seMasked();let h;try{h=o.apply(this,arguments)}finally{seUnmask(L)}return seFix(h,L,'lands in ',d=>Math.round(d)+' s')}}
{const o=campHud;campHud=function(){const L=seMasked();try{return o.apply(this,arguments)}finally{seUnmask(L)}}}
