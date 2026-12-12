//@src persist/1319_queenhunt.js
// A power held back from Ascendancy by the Devouring hunts the Brood Queen (Matt, 12 Dec 2026: "While an empire's ascendency is on
// hold and the brood queen lives, they should target the brood queen for death asap"). A power that holds ASC.need systems, is
// armed (has not just ascended) and is held back only because the chrysalis or the Queen lives (1298_ascprog.js, ascpWhy 'dev')
// sends every capital ship it commands at her at once: each strategic tick their destination is her system (she jumps every
// DEVQ.jumpT, so they follow). Out of view each capital within a jump of her takes DEVQ.cap off her a minute (918_devouring.js);
// in view they fight her as any capital. Exceptions: a capital a pilot commands (t.owner), one a pilot has called (t.call), one
// retreating to repair (t.crt), and an escort out of ammunition going home to refill. When she is dead (or the power is no longer
// held back) the hunters are released to their normal orders. Every pilot is told once per Devouring when a power turns on her.
const QHUNT={off:0};
function qhOn(){return!!(ascpOn()&&S.dev&&(S.dev.st==='queen'||S.dev.st==='chrysalis'))}
// the powers on hold because of her
function qhHunters(){if(!qhOn())return[];const n=controlCounts();return FAC_IDS.filter(f=>(n[f]||0)>=ASC.need&&!(S.ascArm&&S.ascArm[f]===false))}
function qhFree(t){return!!(t&&!t.owner&&!t.queen&&!t.chrys&&!t.crt&&!(t.call&&t.call.until>S.T)&&!(isEsc(t)&&(t.aload||0)<1&&t.sector!==capBase(t)&&capCanRefill(t)))}
function qhTick(){if(NET.cl||QHUNT.off||!ascpOn())return;const H=qhOn()?qhHunters():[],D=S.dev;
  for(const t of S.frigates||[]){if(!t||t.side==='brood'||t.side==='pirate')continue;
    if(H.includes(t.side)&&qhFree(t)){if(t.dest!==D.sid){t.dest=D.sid;t.soT=0}t.qh=1}
    else if(t.qh){delete t.qh;if(!t.owner&&D&&t.dest===D.sid)t.dest=null}}
  if(!H.length||STRAT_SIM())return;S.qhTold=S.qhTold||{};
  for(const f of H){if(S.qhTold[f]===D.T0)continue;S.qhTold[f]=D.T0;const k=(S.frigates||[]).filter(t=>t.side===f&&t.qh).length,at=DEF[D.sid]?DEF[D.sid].name:'the hive';
    allFeed(`⚔ ${sideName(f)} turns on the Brood ${D.st==='queen'?'Queen':'chrysalis'}: with its Ascendancy on hold until she is dead, it sends ${k?`its ${k} capital ship${k>1?'s':''}`:'every capital ship it builds'} at her (${at} now).`,'warn')}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{qhTick()}catch(e){console.error(e)}return r},'1319_queenhunt');
// a hunter that reaches her keeps her system as its order (she is the target, not the systems around her)
{const o=frigOrders;frigOrders=function(t){try{if(!QHUNT.off&&t&&t.side!=='brood'&&t.side!=='pirate'&&qhFree(t)&&qhHunters().includes(t.side))return S.dev.sid}catch(e){}return o.apply(this,arguments)}}
// the Overview card says so under a held-back power
{const o=ascpRowNote;ascpRowNote=function(r){const s=o.apply(this,arguments);try{if(s&&r&&r.why&&r.why[2]==='dev'&&FAC_IDS.includes(r.side)&&qhOn()){const k=(S.frigates||[]).filter(t=>t.side===r.side&&t.qh).length;
  return s+`. ${k?`Its ${k} capital ship${k>1?'s are':' is'} hunting her`:'It has no capital ships to send at her'}`}}catch(e){}return s}}
