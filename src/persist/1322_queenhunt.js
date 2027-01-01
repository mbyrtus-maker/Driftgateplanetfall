//@src persist/1322_queenhunt.js
// A power held back from Ascendancy by the Devouring hunts the Brood Queen (Matt, 12 Dec 2026: "While an empire's ascendency is on
// hold and the brood queen lives, they should target the brood queen for death asap"). A power that holds ASC.need systems, is
// armed (has not just ascended) and is held back only because the chrysalis or the Queen lives (1298_ascprog.js, ascpWhy 'dev')
// sends every capital ship it commands at her at once: each strategic tick their destination is her system (she jumps every
// DEVQ.jumpT, so they follow). Out of view each capital within a jump of her takes DEVQ.cap off her a minute (918_devouring.js);
// in view they fight her as any capital. Exceptions: a capital a pilot commands (t.owner), one a pilot has called (t.call), one
// retreating to repair (t.crt), and an escort out of ammunition going home to refill. When she is dead (or the power is no longer
// held back) the hunters are released to their normal orders. Every pilot is told once per Devouring when a power turns on her.
// (Matt, 1 Jan 2027, chose "Hunt the Queen, then guard home") Once she has hatched EVERY power hunts her, not only one held back: in
// his galaxy his own faction was the one she held back, so no power sent a ship and she lived for a day. The chrysalis is still hunted
// only by a power held back. Hunters are now picked as whole groups (a carrier or destroyer with its escorts, 655_capgroup.js) that
// fit in the half, then lone escorts; before, an escort was picked by itself and its group's orders called it back every tick.
const QHUNT={off:0,share:.5};
function qhOn(){return!!(ascpOn()&&S.dev&&(S.dev.st==='queen'||S.dev.st==='chrysalis'))}
// the powers on hold because of her, and the powers that hunt her: those, and every power once she is out
function qhHeld(){if(!qhOn())return[];const n=controlCounts();return FAC_IDS.filter(f=>(n[f]||0)>=ASC.need&&!(S.ascArm&&S.ascArm[f]===false))}
function qhHunters(){if(!qhOn())return[];return S.dev.st==='queen'?FAC_IDS.slice():qhHeld()}
// which of f's capitals go: groups already hunting first, then the nearest her, while they fit in qhWant (an escort back from repairs
// rejoins its hunting lead without being counted, so the group isn't sent home for having grown)
function qhPick(f){const D=S.dev,want=qhWant(f),out=new Set(),L=(S.frigates||[]).filter(t=>t&&t.side===f&&qhFree(t)),at=u=>HOP[D.sid][u[0].sector]||0,on=u=>u.some(t=>t.qh)?0:1,by=(a,b)=>on(a)-on(b)||at(a)-at(b);
  const lead=e=>isEsc(e)&&e.grp!=null&&L.find(x=>x.id===e.grp)||null,G=L.filter(t=>!lead(t)).map(t=>[t,...L.filter(e=>lead(e)===t&&(!t.qh||e.qh))]).sort(by);
  for(const u of G)if(out.size+u.length<=want)u.forEach(t=>out.add(t));
  if(out.size<want)for(const[e]of L.filter(t=>isEsc(t)&&!out.has(t)).map(t=>[t]).sort(by))if(out.size<want)out.add(e);return out}
function qhFree(t){return!!(t&&!t.owner&&!t.queen&&!t.chrys&&!t.crt&&!(t.call&&t.call.until>S.T)&&!(isEsc(t)&&(t.aload||0)<1&&t.sector!==capBase(t)&&capCanRefill(t)))}
// how many it sends: QHUNT.share of the capitals it commands (pilots' own left out), rounded down, at least one; the rest keep
// their own orders and defend its systems (Matt, 12 Dec 2026: "I don't want them to throw their entire navy at it, but they do
// need to prioritize it"). Those already hunting keep at it; the rest are picked nearest her first.
function qhWant(f){const N=(S.frigates||[]).filter(t=>t&&t.side===f&&!t.owner&&!t.queen&&!t.chrys).length;return N?Math.max(1,Math.floor(N*QHUNT.share+1e-9)):0}
function qhTick(){if(NET.cl||QHUNT.off||!ascpOn())return;const H=qhOn()?qhHunters():[],D=S.dev;
  for(const t of S.frigates||[]){if(!t||!t.qh)continue;if(!(H.includes(t.side)&&qhFree(t))){delete t.qh;if(!t.owner&&D&&t.dest===D.sid)t.dest=null}}
  for(const f of H){const go=qhPick(f);for(const t of S.frigates||[]){if(!t||t.side!==f)continue;
      if(go.has(t)){t.qh=1;if(t.dest!==D.sid){t.dest=D.sid;t.soT=0}}else if(t.qh){delete t.qh;if(t.dest===D.sid)t.dest=null}}}
  if(!H.length||STRAT_SIM())return;S.qhTold=S.qhTold||{};
  for(const f of H){if(S.qhTold[f]===D.T0)continue;const k=(S.frigates||[]).filter(t=>t.side===f&&t.qh).length,all=(S.frigates||[]).filter(t=>t.side===f&&!t.owner).length;if(!k)continue;S.qhTold[f]=D.T0;const held=qhHeld().includes(f),at=DEF[D.sid]?DEF[D.sid].name:'the hive';
    allFeed(`⚔ ${sideName(f)} turns on the Brood ${D.st==='queen'?'Queen':'chrysalis'}: ${held?'with its Ascendancy on hold until she is dead, it':'it'} sends ${k} of its ${all} capital ship${all>1?'s':''} at her (${at} now)${k<all?' and keeps the rest at home':''}.`,'warn')}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{qhTick()}catch(e){console.error(e)}return r},'1322_queenhunt');
// a hunter that reaches her keeps her system as its order (she is the target, not the systems around her)
{const o=frigOrders;frigOrders=function(t){try{if(!QHUNT.off&&t&&t.side!=='brood'&&t.side!=='pirate'&&t.qh&&qhFree(t)&&qhHunters().includes(t.side))return S.dev.sid}catch(e){}return o.apply(this,arguments)}}
// the Overview card says so under a held-back power
{const o=ascpRowNote;ascpRowNote=function(r){const s=o.apply(this,arguments);try{if(s&&r&&r.why&&r.why[2]==='dev'&&FAC_IDS.includes(r.side)&&qhOn()){const k=(S.frigates||[]).filter(t=>t.side===r.side&&t.qh).length;
  return s+`. ${k?`Its ${k} capital ship${k>1?'s are':' is'} hunting her`:'It has no capital ships to send at her'}`}}catch(e){}return s}}
