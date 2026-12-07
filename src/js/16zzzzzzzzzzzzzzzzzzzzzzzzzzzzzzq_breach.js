// ============================================================ the breach: every boarding opens in your troop bay (the user, 7 Dec 2026)
// "For capture should start on a troop bay screen about to blow a hole in the hull then set off breaching charges and you all charge in."
// Every boarding on foot (the Assault Bay's and the corvette troop module's, ships, Depots and Stations; the exercise too) now opens
// in your own bay, docked against the target's hull, your first squad stacked at the breach point:
//   1. "Charges set": F or G blows them (or they go by themselves after BRH.auto seconds).
//   2. A countdown (BRH.count), the charges blow, the hull doorway opens (the boarding ring is the hole's edge).
//   3. Smoke and stun: defenders within BRH.stagR of the hole stagger, those within BRH.blindR are blinded for BRH.blindT.
//   4. Your squads are ordered to clear the target's first compartment (the old entry point) and you all go in.
// After the first time you can hold Space to skip straight to the blast. Co-op guests share it (the host's stage goes out with the
// snapshot; the hull door opens for them with the host's). A save made mid-boarding resumes past it. Wreck walks have no breach.
// Built as a room in front of every boarding's layout (added to its own copy when the plan is built; bdLayout itself is unchanged): 'bay' (Assault bay or Troop bay, by how you came), a door 'hull'
// between it and the first compartment (kind 'hull': only the charges open it), the spawn and the way back moved into the bay.
// HOOKS for Fable (graphics): the bay is the layout room with id 'bay' (P.lay.bay.via is 'asb' or 'cv'; Fable's own iwBuild hook
// dresses it, 16…l_breachart.js); IW_ART.breachFx(H,stage,info) is
// called at 'set' (the charges on the hull: info {x,z}), 'blow' (the blast, flash, smoke and debris: info {x,z,t}) and each frame
// after it (info.age) for the smoke and the hole's glowing edge; the camera shake uses the boarding's own shove (B.shoveT/K) and
// the white flash H.flash. UNTUNED (BRH).
// skip: no bay at all (for the older boarding tests, which start inside the target as before)
const BRH={skip:false,auto:6,count:3,stagR:9,blindR:13,blindT:2.4,skipHold:.5,bayLen:10};
// ---- the layout: the bay in front of the first compartment
// (the layouts themselves are unchanged: the bay is added to a boarding's own copy when its plan is built, and it is not one of the
// target's compartments: not in the route order, no garrison, never cleared)
{const o=bdShipPlan;bdShipPlan=function(H){const M=H.mis;try{if(M&&!M.wreck&&!M.noBay&&!BRH.skip){const L=M.lay||(M.lay=bdLayout(M));if(L&&L.rooms&&L.rooms.length&&!L.rooms.some(r=>r.id==='bay'))brcAddBay(L,M)}}catch(e){lrErr(e)}
  const P=o.apply(this,arguments);try{if(P.rooms.bay){P.ord=P.ord.filter(id=>id!=='bay');P.main=P.main.filter(id=>id!=='bay')}}catch(e){}return P}}
// (the boarding site's plan is bdShipPlan itself, captured when the site was made: point it at the wrapped one)
BD_SHIP.def.plan=function(H){return bdShipPlan(H)};
function brcAddBay(L,M){const first=L.rooms[0],via=M.via||(typeof W!=='undefined'&&W&&W.bdVia)||'asb';M.via=via;const z0=first.z1+.4,z1=z0+BRH.bayLen,hw=Math.min(5,Math.max(3.5,(first.x1-first.x0)/2-1));
  const R={id:'bay',name:via==='cv'?'Your troop bay':'Your assault bay',use:'store',x0:-hw,x1:hw,z0,z1,h:3.4,gw:0};L.rooms.unshift(R);
  const ring=L.ring||[0,first.z1];L.doors.unshift({a:'bay',b:first.id,c:ring[0],w:2.4,gate:'hull',kind:'hull',la:first.name,lb:R.name,stn:[ring[0]+1.7,z0+1.4,ring[0],z0],sname:'Breaching charges',ssub:'F or G: blow them',ly:3.05});
  L.bay={id:'bay',via,x:ring[0],z:first.z1};L.spawn=[ring[0],z0+4.2,Math.PI,0];L.retreat=[ring[0],z1-1.2,ring[0],z1,via==='cv'?'Troop bay hatch':'Assault bay hatch'];
  return L}
// (the charges' label hangs over the hole, above the doorway, so nothing of it stands in the way through)
// how you came: a corvette's troop bay or an Assault Bay (read when the layout is made)
{const o=bdAskPick;bdAskPick=function(k){try{const A=W&&W.bdAsk;if(A)W.bdVia=A.cv?'cv':'asb'}catch(e){}return o.apply(this,arguments)}}
// the hull door is no lock: only the charges open it
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){if(s&&s.gate==='hull'&&!H.mirror&&H.brc&&H.brc.s!=='done'){if(H.brc.s==='set')brcFire(H);return true}return o.apply(this,arguments)}}
{const o=bdObjective;bdObjective=function(H){if(H&&H.brc&&H.brc.s!=='done'&&!H.mirror)return H.brc.s==='set'?'Blow the breaching charges: F or G':'Stand by…';return o.apply(this,arguments)}}
// ---- the sequence (the host's, or single player)
function brcInit(H){const B=H.bd,Pl=H.Pl;if(!Pl.rooms.bay||!H.gates||!H.gates.hull)return;B.clear.bay=1;
  if(H.mis&&H.mis.snap){H.gates.hull.open=true;H.brc={s:'done'};return}
    H.brc={s:'set',t0:W.t,skip:0};const R=Pl.rooms.bay,hz=R.z0;
  // your first squad stacked at the breach point, two either side of the hole
  B.allies.filter(a=>!a.pid).forEach((a,i)=>{a.x=(i%2?1:-1)*(1.1+.7*Math.floor(i/2));a.z=hz+1.2+.8*Math.floor(i/2);a.yaw=Math.PI;a.crouch=1;if(a.n){a.n.x=a.x;a.n.z=a.z;a.n.yaw=a.yaw;if(a.n.fig)a.n.fig.act='crouch'}});
  H.x=Pl.spawn[0];H.z=Pl.spawn[1];H.yaw=Math.PI;H.room='bay';brcFx(H,'set',{x:Pl.lay.bay.x,z:Pl.lay.bay.z});bdSay(B,'Charges set on the hull: F or G to blow them')}
function brcFx(H,stage,info){try{if(typeof IW_ART==='object'&&IW_ART&&IW_ART.breachFx)IW_ART.breachFx(H,stage,info)}catch(e){lrErr(e)}}
function brcFire(H){const C=H.brc;if(!C||C.s!=='set')return;C.s='count';C.t0=W.t;bdSnd('order');bdSay(H.bd,'Fire in the hole!')}
function brcBlow(H){const C=H.brc,B=H.bd,Pl=H.Pl,bay=Pl.lay.bay,t=W.t;C.s='blow';C.t0=t;bdGateOpen(H,'hull','The charges blow: the hull is open');bdSnd('frag',1);
  B.shoveT=t;B.shoveK=.9;B.shoveDir=0;H.flash=.35;brcFx(H,'blow',{x:bay.x,z:bay.z,t});
  // smoke and stun: those near the hole stagger, a little further are blinded; all of them know you are coming
  for(const f of B.foes){if(f.dead||f.k==='robot')continue;const d=Math.hypot(f.x-bay.x,f.z-bay.z),dir=Math.atan2(f.x-bay.x,f.z-bay.z);if(d<BRH.stagR)bdReact(H,f,'stagger',dir,2.2);else if(d<BRH.blindR)bdReact(H,f,'blinded',dir,BRH.blindT);if(d<BRH.blindR+6){f.seen=true;f.alertT=Math.min(f.alertT,t+.8)}}
  // and you all go in: every team ordered to clear the first compartment
  const first=Pl.ord.find(id=>id!=='bay'),R=Pl.rooms[first];if(R)for(const T of B.teams){T.order={k:'clear',n:++B.ordN,t,x:(R.x0+R.x1)/2,z:(R.z0+R.z1)/2,room:first}}for(const a of B.allies)a.crouch=0;
  try{bdFoot().brcSeen=1}catch(e){}}
function brcTick(H,dt){const C=H.brc;if(!C||C.s==='done')return;const t=W.t,seen=!!bdFoot().brcSeen;
  if(C.s==='set'||C.s==='count'){if(seen&&H.keys&&H.keys.Space){C.skip+=dt;if(C.skip>=BRH.skipHold){brcBlow(H);return}}else C.skip=0}
  if(C.s==='set'&&t-C.t0>=BRH.auto)brcFire(H);else if(C.s==='count'&&t-C.t0>=BRH.count)brcBlow(H);else if(C.s==='blow'){brcFx(H,'after',{x:H.Pl.lay.bay.x,z:H.Pl.lay.bay.z,age:t-C.t0});if(t-C.t0>1.5)C.s='done'}}
{const d=BD_SHIP.def,o=d.tick;d.tick=function(H){const fresh=!H.bd;const r=o.apply(this,arguments);try{if(fresh&&H.bd&&!H.mirror)brcInit(H)}catch(e){lrErr(e)}return r}}
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{if(!H.mirror)brcTick(H,dt);else if(H.cg&&H.cg.brc&&H.cg.brc.s==='blow'&&!H.cg.brcBlown){H.cg.brcBlown=1;H.flash=.35;const B=H.bd;B.shoveT=W.t;B.shoveK=.9;B.shoveDir=0;bdSnd('frag',1);brcFx(H,'blow',{x:H.Pl.lay.bay.x,z:H.Pl.lay.bay.z,t:W.t})}}catch(e){lrErr(e)}return r}}
// F or G at the charges (the host), Space held to skip (read from the held keys in the tick)
{const d=BD_SHIP.def,o=d.onKey;d.onKey=function(H,c){if(!H.mirror&&H.brc&&(H.brc.s==='set'||H.brc.s==='count')){if(c==='KeyF'||c==='KeyG'||c==='Enter'){brcFire(H);return}if(/^(Digit|Numpad)[1-7]$/.test(c)||c==='KeyT'||c==='KeyN'){bdSay(H.bd,'Blow the charges first');return}}return o.apply(this,arguments)}}
// the words on screen
{const d=BD_SHIP.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o.apply(this,arguments);try{const C=H.mirror?(H.cg&&H.cg.brc):H.brc;if(C&&(C.s==='set'||C.s==='count')){const t=W.t,seen=!!bdFoot().brcSeen;c.textAlign='center';
    if(C.s==='set'){const left=Math.max(0,Math.ceil((C.left!=null?C.left:BRH.auto-(t-C.t0))));c.font=`700 22px ${SF}`;c.fillStyle='#ffd27a';c.fillText('CHARGES SET',VW/2,VH*.26);c.font=`600 14px ${SF}`;c.fillStyle='rgba(236,228,207,.95)';
      c.fillText(H.mirror?`${(H.mis&&H.mis.host)||'The host'} blows them · ${left} s`:`F or G to blow them · they fire by themselves in ${left} s${seen?' · hold Space to skip':''}`,VW/2,VH*.26+24)}
    else{const n=Math.max(1,Math.ceil(C.left!=null?C.left:BRH.count-(t-C.t0)));c.font=`800 64px ${SF}`;c.fillStyle='#ff9a5a';c.fillText(String(n),VW/2,VH*.4)}}}catch(e){}return r}}
// co-op: the host's stage goes to the guests with the snapshot
{const o=bdcSnap;bdcSnap=function(H,M){const out=o.apply(this,arguments);try{const C=H.brc;if(C&&C.s!=='done'){const t=W.t;out.brc={s:C.s,left:C.s==='set'?Math.max(0,BRH.auto-(t-C.t0)):C.s==='count'?Math.max(0,BRH.count-(t-C.t0)):0}}else out.brc={s:'done'}}catch(e){}return out}}
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{if(m.brc&&H.cg)H.cg.brc=m.brc}catch(e){}return r}}
// the exercise comes in by the Assault Bay (a playtest jump may ask for the corvette's troop bay: W.bdViaNext)
{const o=bdExercise;bdExercise=function(){try{if(W){W.bdVia=W.bdViaNext||'asb';W.bdViaNext=null}}catch(e){}return o.apply(this,arguments)}}
// the playtest menu's jumps to the breach
if(typeof PT_J!=='undefined'){PT_J.splice(0,0,['breach','Boarding','The breach: your assault bay against an escort\'s hull','charges set; F or G, or wait; the blast, the stagger, the charge in (hold Space to skip after the first time)',()=>{try{bdFoot().brcSeen=0}catch(e){}return ptEx('escort',H=>{},true)}],
  ['breachcv','Boarding','The breach from a corvette\'s troop bay (a destroyer)','the same breach, from the troop module\'s bay',()=>{W.bdViaNext='cv';return ptEx('destroyer',H=>{},true)}])}
// the hull door is opened by the charges only: no hack (a hacker drone's aim included) and no torch
{const o=bdHackStart;bdHackStart=function(H,what,tier){if(what==='hull'){bdSay(H.bd,'Blow the charges: F or G');return}return o.apply(this,arguments)}}
