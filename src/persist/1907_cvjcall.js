// ============================================================ Join crew on every corvette, and a Mining Bay seat (Matt, 21 Dec 2026)
// Matt: "The join crew should exist anyway he could take the payload bay or mining duties. Always allow join crew on corvettes."
// Builds on 1880_cvjoincrew.js, which offered "Join <pilot>'s crew" only for a corvette with a Weapons or Payload Bay. Smaggler's
// Yeoman (Mining, Cargo, Mining) had none, so GMan was never offered it. Persistent test copy only.
//  - Every corvette docked with you can be joined. With no free seat you ride along (F still launches your own ship).
//  - Each Mining Bay is a crew seat too: mining duties. Seated there, Space deploys the bay's mining drones or recalls them, and
//    3 picks the ore (any, then each ore in this system's fields). It runs on the server as the corvette's pilot pressing the
//    console's Mining buttons (cvMineAct, 595_cvmining.js / 1409_cvguest.js), so the drones are the pilot's, the ore goes into
//    the pilot's hold and the ledger is as exact as before. The pilot hears what the crew did.
//  - The dock's list and the seat's banner say "crew seat" rather than "gunner's seat".
// No goods move by this file.
const CVJA={ride:0};
function cvjaKind(O,i){try{return cvFit(O.cvm)[i]||null}catch(e){return null}}
// the seats: Weapons and Payload Bays (1880) and every Mining Bay
{const o=cvjcSeats;cvjcSeats=function(O){const r=o.apply(this,arguments);try{if(O&&O.cls==='corvette'){const K=cvFit(O.cvm);for(let i=0;i<3;i++)if(K[i]==='mining'&&!r.some(x=>x[0]===i))r.push([i,'mining']);r.sort((a,b)=>a[0]-b[0])}}catch(e){}
  if(CVJA.ride&&!r.length)r.push([-9,'ride']);return r}}
{const o=cvjcLab;cvjcLab=function(O,i,k,alt){try{if(cvjaKind(O,i)==='mining'){const s=O.cvMs||{n:0},ore=O.cvOre&&ITEMS[O.cvOre]?ITEMS[O.cvOre].name:'any ore';
    return`Mining Bay · ${O.cvMineGo?`${s.n||0} drone${s.n===1?'':'s'} out`:'drones racked'} · ${ore}`}}catch(e){}return o.apply(this,arguments)}}
// the list of corvettes to join: every corvette docked here, seats or not
cvjcJoinList=function(pid){const P=S.pilots[pid],pl=cvjcPlace(P),L=[];if(!pl)return L;for(const q in S.pilots){if(q===pid)continue;const O=S.pilots[q];
  if(!O||O.cls!=='corvette'||cvjcPlace(O)!==pl||!cvjcCl(q))continue;L.push([q,O.name||'',cvjcSeats(O).length])}return L};
// the server: signing on to a corvette with no crew seat is allowed (riding along); a mining seat's controls
{const o=hostRecv;hostRecv=function(L,m){
  if(m&&m.t==='cvjoin'&&NET.host){CVJA.ride=1;try{return o.apply(this,arguments)}finally{CVJA.ride=0}}
  if(m&&m.t==='cvcrew'&&m.ore&&NET.host){try{const c=MP.cl[L.peer],pid=c&&c.ready&&c.pid,R=pid&&MP.cvcrew&&MP.cvcrew[pid];if(R)cvjaMine(pid,R,'ore')}catch(e){console.error(e)}return}
  return o.apply(this,arguments)}}
// the crew member at a Mining Bay seat works its buttons, as the corvette's pilot
function cvjaMine(pid,R,what){const O=S.pilots[R.own],P=S.pilots[pid],e=MP.rp[R.own];if(!O||!P||!e||!e.alive||O.docked||R.i<0||cvjaKind(O,R.i)!=='mining')return;
  let msg='';runAs(R.own,()=>{if(what==='go')msg=O.cvMineGo?cvMineAct('mnrec',''):cvMineAct('mngo','');
    else{const ores=Object.keys(cvOreHere()).filter(k=>ORES.includes(k)).sort(),L=[null,...ores],j=L.indexOf(O.cvOre&&ores.includes(O.cvOre)?O.cvOre:null);msg=cvMineAct('mnore',L[(j+1)%L.length]||'')}
    try{cvguMineMirror(O,W.player)}catch(x){}});
  if(msg){netMsg(pid,'flash',msg,false);netMsg(R.own,'flash',`${P.name||'Your crew'} (Mining Bay): ${msg}`,false)}CVJC.cls[R.own]='';cvjcTell(R.own)}
// the crew's fire: a Mining Bay seat fires nothing; Space (pressed, not held) deploys or recalls the drones. Other seats as before.
{const o=cvjcFire;cvjcFire=function(dt){if(!NET.host||!MP.cvcrew||!W)return o.apply(this,arguments);const aside=[];
  try{for(const pid in MP.cvcrew){const R=MP.cvcrew[pid],O=S.pilots[R.own];if(!O||R.i<0||cvjaKind(O,R.i)!=='mining')continue;
      const t=cvjcTaken(R.own,R.i,pid);if(t==='owner'){R.i=cvjcNext(R.own,pid,-1);cvjcTell(R.own);continue}
      const u=MP.ginp&&MP.ginp[pid],f=!!(u&&u.f&&performance.now()-u.at<600);if(f&&!R.mf)cvjaMine(pid,R,'go');R.mf=f;
      aside.push([pid,R]);delete MP.cvcrew[pid]}}catch(e){console.error(e)}
  try{return o.apply(this,arguments)}finally{for(const[pid,R]of aside)MP.cvcrew[pid]=R}}}
// ---- a pilot's screen
{const o=cvjcDockHtml;cvjcDockHtml=function(){let h=o.apply(this,arguments);try{h=h.replace(/\((\d+) gunner's seats?\)/g,(x,n)=>+n?`(${n} crew seat${+n>1?'s':''})`:'(ride along)')
    .replace("straight into a free gunner's seat (or riding along)","into a free crew seat (a Weapons, Payload or Mining Bay) or riding along").replace('into your free gunner\'s seats','into your free crew seats')}catch(e){}return h}}
{const o=drawGunnerOverlay;drawGunnerOverlay=function(c,t){const C=cvjcMine();if(!C||C.i<0||!/^Mining/.test(C.lab||''))return o.apply(this,arguments);
  try{const cx=VW/2,cy=VH/2,who=C.name?`${C.name}'s corvette`:'the corvette';c.textAlign='center';c.fillStyle='#f0b24a';c.font='700 13px "Saira Semi Condensed",sans-serif';
    c.fillText(`CREW · ${String(C.lab).toUpperCase()} · SOCKET ${C.i+1}`,cx,cy-96);c.font='500 12px "Saira Semi Condensed",sans-serif';c.fillStyle='#cfd6e4';
    c.fillText(`Aboard ${who} · Space deploys or recalls the mining drones · 3 picks the ore · ${kb('cvcon')} next seat · ${kb('act')} launches your own ship`,cx,cy-78)}catch(e){}}}
addEventListener('keydown',ev=>{try{if(ev.repeat||!cvjcMine())return;const C=MP.cvcs;if(C.i<0||!/^Mining/.test(C.lab||''))return;const t=ev.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'))return;
  if(keyOf(ev.code)==='Digit3'){netSend({t:'cvcrew',ore:1});ev.preventDefault();ev.stopImmediatePropagation()}}catch(e){}},true);
// (found testing it) boarding at launch: the server puts the crew aboard as the corvette leaves the bay, often before the corvette
// has reached the crew member's screen, and the berth's update (580_cvberth.js) left the seat at once ("The corvette is gone"),
// sending an undock that put them back in their own ship. Now a crew member who has just boarded waits up to 10 s for it.
{const o=gunseatUpdate;gunseatUpdate=function(dt){try{const C=cvjcMine();if(C&&!gsEnt()&&performance.now()-(C.t||0)<10000)return}catch(e){}return o.apply(this,arguments)}}
