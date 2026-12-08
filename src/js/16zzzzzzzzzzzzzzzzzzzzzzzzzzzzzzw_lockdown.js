//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzw_lockdown.js
// ============================================================ the alarm locks every door (the user, 7 Dec 2026)
// "Active alarms shut and lock all doors. So they have to be hacked or cut through unless you shut down the alarm."
// - Every doorway aboard is a door now (an open doorway of the layout is a door standing open: kind 'open'), so the alarm can shut
//   it: compartment doors, extra doors, stair and lift landings. The lift stops (a car on the move finishes at the nearer landing,
//   so nobody is shut in the shaft; then it will not move till the alarm is off).
// - While the alarm is on, each locked door is hacked (the puzzle, at the door: F) or cut with the torch (T, the slow frame cut), or
//   blown with a charge. Nothing else opens it: not the officer's key, not a key ring, not a compartment cleared.
// - The guards are locked in too: their paths, the reinforcement waves and the alarm runners all go by the shut doors.
// - A door your company stands in (you, your soldiers, a co-op pilot), or a body lies in, is held open and jammed (H.gates[id].jam,
//   which the art reads) while they are in it; once it is clear it shuts and locks like the rest.
// - Shutting the alarm off (the panel that raised it, or the security console) unlocks every door at once: each goes back to how it
//   was before the alarm (a doorway that stood open opens again, a checkpoint not yet passed is its own lock again, a bulkhead of a
//   compartment already cleared opens). A door hacked, cut or blown during the alarm stays open.
// - It can never strand you: every locked door has its hack at the door and the torch always cuts it (no door is torch-proof).
// Your own bay's hull (the breach) is never locked. Wreck walks have no alarm and keep their open doorways. UNTUNED: BLD.
// on: false for the older tests that count a layout's doors exactly
const BLD={on:true,jam:.95};
// ---- every doorway a door: the layout's open doorways get a gate of kind 'open' (standing open; no station until the alarm)
// (random layouts) nothing stands in front of a doorway, whatever placed it (cover, wall dressing, a mess's tables): every door has
// its way through on both sides, so no draw is ever cut in two
function bdLayDoorsClear(L){const by={};for(const r of L.rooms)by[r.id]=r;for(const d of L.doors){const A=by[d.a],B=by[d.b];if(!A||!B)continue;const m=bdLayDoorAt(A,B,d.c),ew=!!m[2],hw=(d.w||2.4)/2+.9,dp=2.6;
    const hit=(x,z,hx,hz)=>ew?Math.abs(x-m[0])<dp+hx&&Math.abs(z-m[1])<hw+hz:Math.abs(x-m[0])<hw+hx&&Math.abs(z-m[1])<dp+hz;
    L.crates=(L.crates||[]).filter(c=>!hit(c[0],c[1],c[2]/2,c[3]/2));
    L.props=(L.props||[]).filter(p=>{const s0=IW_SOL[p[0]],ln=p[0]==='longtable'?[((p[5]&&p[5].len)||5)/2,1.02]:s0||[.6,.6],sw=Math.abs(Math.sin(p[4]||0))>.7;if(IW_FLAT[p[0]])return true;return!hit(p[1],p[2],sw?ln[1]:ln[0],sw?ln[0]:ln[1])})}return L}
{const o=bdLayout;bdLayout=function(M){const L=o.apply(this,arguments);try{if(L&&L.random&&L.doors&&!L.dclr){L.dclr=1;bdLayDoorsClear(L)}}catch(e){lrErr(e)}try{if(BLD.on&&L&&L.doors&&!(M&&M.wreck)&&!L.bld){L.bld=1;let n=0;for(const d of L.doors)if(!d.gate){d.gate='o'+(n++);d.kind='open';d.ld=1}}}catch(e){lrErr(e)}return L}}
// bdShipPlan stations every gate: an 'open' door has none of its own (it is put in while the alarm holds it shut)
{const o=bdShipPlan;bdShipPlan=function(H){const L=H&&H.mis&&(H.mis.lay||(H.mis.lay=bdLayout(H.mis))),keep=[];if(L)for(const d of L.doors)if(d.ld&&d.gate){keep.push([d,d.gate]);d.gate=null}
    let P;try{P=o.apply(this,arguments)}finally{for(const[d,g]of keep)d.gate=g}
    // the plan's doors take their gates back (the zone that stops you walking through, the slab when shut)
    for(const[d,g]of keep){const D=P.doors.find(x=>x.L===d);if(!D)continue;D.gate=g;P.gk[g]='open';for(const Z of P.zones)if(Z.room===D.A.id&&!Z.gate&&!Z.ramp&&Math.abs(Z.y-D.y)<.01&&bdLdZoneIs(Z,D))Z.gate=g}
    return P}}
// the zone P.door made for a doorway (it spans the wall between the two rooms)
function bdLdZoneIs(Z,D){const ns=D.ax==='n'||D.ax==='s';return ns?Math.abs((Z[0]+Z[1])/2-D.c)<.05&&Z[2]<D.z&&Z[3]>D.z&&Z[3]-Z[2]<2.5:Math.abs((Z[2]+Z[3])/2-D.c)<.05&&Z[0]<D.x&&Z[1]>D.x&&Z[1]-Z[0]<2.5}
// the 'open' doors stand open from the start (before the garrison takes its posts and anyone plans a path)
{const o=bdGarrison;bdGarrison=function(H){try{if(H.gates)for(const k in H.gates)if(bdGK(H,k)==='open')H.gates[k].open=true;H.Pl._nav=null}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// ---- the lockdown
function bdLdOf(H){return H.ld||(H.ld={on:false,was:{},st:[]})}
function bdLdJam(H,D){const ns=D.ax==='n'||D.ax==='s',B=H.bd,J=BLD.jam,inD=(x,z,y)=>Math.abs((y||0)-D.y)<1.5&&(ns?Math.abs(x-D.c)<D.w/2+.3&&Math.abs(z-D.z)<J:Math.abs(z-D.c)<D.w/2+.3&&Math.abs(x-D.x)<J);
  if(inD(H.x,H.z,H.y))return true;for(const a of B.allies)if(!a.dead&&inD(a.x,a.z,a.y))return true;for(const M of bdMates(B))if(!M.down&&inD(M.x,M.z,M.y))return true;return false}
function bdLdStart(H){const B=H.bd,L=bdLdOf(H),Pl=H.Pl;if(L.on||!BLD.on)return;L.on=true;L.was={};let shut=0,jam=0;
  for(const D of Pl.doors){const id=D.gate;if(!id||id==='hull'||!H.gates[id])continue;const g=H.gates[id];L.was[id]={open:!!g.open,sealed:!!g.sealed};
    if(g.open){if(bdLdHold(H,D)){g.jam=true;jam++;continue}g.open=false;shut++}g.sealed=true;g.ld=true;
    // its lock, at the door, for as long as the alarm holds it
    bdLdStn(H,D)}
  // the lift stops: a car on the move finishes at the nearer landing
  for(const k in Pl.lifts||{}){const f=Pl.lifts[k];if(Math.abs(f.y-f.to)>.01)f.to=Math.abs(f.y-f.y0)<Math.abs(f.y-f.y1)?f.y0:f.y1}
  Pl._nav=null;bdSay(B,`ALARM: every door locked${jam?` (${jam} jammed open by your people)`:''}: hack them, cut them, or shut the alarm off at its panel`);try{if(typeof IW_ART==='object'&&IW_ART&&IW_ART.deckFx)IW_ART.deckFx(H,'lockdown',{shut,jam})}catch(e){lrErr(e)}}
// its lock, at the door, for as long as the alarm holds it (a checkpoint has its own station already)
function bdLdStn(H,D){const L=bdLdOf(H),id=D.gate;if(H.st.some(s=>s.gate===id))return;const ns=D.ax==='n'||D.ax==='s',A=D.A,sa=ns?Math.sign((A.z0+A.z1)/2-D.z)||1:Math.sign((A.x0+A.x1)/2-D.x)||1,x=ns?D.c+D.w/2+.5:D.x+sa*1.1,z=ns?D.z+sa*1.1:D.c+D.w/2+.5;
  const s={id,x,z,y:D.y,a:[ns?D.c+D.w/2+.5:D.x,ns?D.z:D.c+D.w/2+.5],name:'Door (alarm lockdown)',sub:'F: hack it · T: cut it',perm:'all',room:A.id,gate:id,ld:1,ly:2.3};H.st.push(s);L.st.push(s)}
function bdLdEnd(H){const B=H.bd,L=bdLdOf(H),Pl=H.Pl;if(!L.on)return;L.on=false;L.cl=-1;let n=0;
  for(const id in L.was){const g=H.gates[id];if(!g)continue;const w=L.was[id];g.ld=false;g.sealed=false;if(g.jam){g.jam=false;continue}if(g.ldOpen){g.ldOpen=false;continue}
    if(w.open){g.open=true;n++;continue}g.open=false;g.sealed=w.sealed&&false;
    // a bulkhead of a compartment cleared meanwhile opens, as it would have
    const D=Pl.doors.find(d=>d.gate===id);if(bdGK(H,id)==='bulk'&&D&&D.A&&B.clear[D.A.id]){g.open=true;n++}}
  for(const s of L.st){const i=H.st.indexOf(s);if(i>=0)H.st.splice(i,1)}L.st=[];L.was={};Pl._nav=null;bdSnd('door');bdSay(B,'Alarm off: every door unlocked');try{if(typeof IW_ART==='object'&&IW_ART&&IW_ART.deckFx)IW_ART.deckFx(H,'unlock',{n})}catch(e){lrErr(e)}}
// a door held open: while your people (or a body) stand in it during the lockdown it stays open and jammed (g.jam, for the art);
// once it is clear it shuts and locks like the rest (a door hacked, cut or blown open stays open)
function bdLdHold(H,D){const B=H.bd,ns=D.ax==='n'||D.ax==='s',J=BLD.jam,inD=u=>Math.abs((u.y||0)-D.y)<1.5&&(ns?Math.abs(u.x-D.c)<D.w/2+.3&&Math.abs(u.z-D.z)<J:Math.abs(u.z-D.c)<D.w/2+.3&&Math.abs(u.x-D.x)<J);
  if(bdLdJam(H,D))return true;for(const f of B.foes)if(f.dead&&inD(f))return true;for(const a of B.allies)if(a.dead&&inD(a))return true;return false}
function bdLdTick(H){const L=bdLdOf(H);if(!L.on)return;for(const D of H.Pl.doors){const id=D.gate,g=id&&H.gates[id];if(!g||!L.was[id]||g.ldOpen)continue;
    if(g.open||g.jam){const hold=bdLdHold(H,D);if(hold&&!g.jam){g.jam=true}else if(!hold&&g.jam){g.jam=false;g.open=false;g.sealed=true;g.ld=true;H.Pl._nav=null;bdSnd('door');bdLdStn(H,D)}}}}
// the alarm's edge, every frame (whatever raised it: a runner, a failed hack, a blown door; whatever silenced it)
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{const B=H.bd;if(B&&!H.mirror&&H.gates&&H.mis&&!H.mis.wreck){const L=bdLdOf(H);if(B.alarm&&!L.on)bdLdStart(H);else if(!B.alarm&&L.on)bdLdEnd(H);else if(L.on)bdLdTick(H);
        // a bulkhead whose compartment was cleared while it was held shut opens once nothing holds it (the bulkhead's own rule)
        if(!L.on&&L.was0!==false){for(const D of H.Pl.doors){const g=D.gate&&H.gates[D.gate];if(g&&!g.open&&!g.sealed&&bdGK(H,D.gate)==='bulk'&&D.A&&B.clear[D.A.id])bdGateOpen(H,D.gate,D.clearMsg||'Bulkhead open')}}}}catch(e){lrErr(e)}return r}}
// while locked down only a hack, the torch or a charge opens a door (not a key, a key ring or a cleared compartment)
const BLD_WHY=['Lock open','Cut through: the panel drops','The door is blown','Door hacked open'];
{const o=bdGateOpen;bdGateOpen=function(H,id,why){const g=H&&H.gates&&typeof id==='string'&&H.gates[id];if(g&&g.ld&&H.ld&&H.ld.on){if(!BLD_WHY.includes(why))return;g.ldOpen=true;g.ld=false}return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){if(s&&s.gate&&!H.mirror&&H.gates){const g=H.gates[s.gate];if(g&&g.ld&&!g.open&&H.ld&&H.ld.on){const k=bdGK(H,s.gate),M=H.mis||{};if(!H.hack||H.hack.what!==s.gate){bdSay(H.bd,'Locked down by the alarm: hacking it (or T cuts it)');bdHackStart(H,s.gate,Math.min(2,((M.tier)|0)+(k==='key'?1:0)))}else lrPanel('hack');return true}}return o.apply(this,arguments)}}
// the lift will not move while the alarm holds the ship
{const o=bdLiftGo;bdLiftGo=function(H,id,to){if(H&&H.ld&&H.ld.on){bdSnd('doorNo');bdSay(H.bd,'The lift is locked down by the alarm: take the stairs');return true}return o.apply(this,arguments)}}
// the line at the top while locked down
{const o=bdObjective;bdObjective=function(H){const s=o.apply(this,arguments);try{if(H&&H.ld&&H.ld.on&&H.bd&&H.bd.alarm)return'ALARM lockdown: hack or cut the doors, or shut the alarm off at its panel · '+s}catch(e){}return s}}
// ---- the playtest menu: an alarm raised on a carrier, at a door it has locked (an open doorway, shut)
if(typeof PT_J!=='undefined')PT_J.push(['lockdown','Boarding','An alarm lockdown (a carrier): every door shut and locked','hack the door (F) or cut it (T); or shut the alarm off at the panel that raised it',()=>ptEx('carrier',H=>{const Pl=H.Pl,D=Pl.doors.find(d=>d.gate&&bdGK(H,d.gate)==='open'&&d.A.id==='mess')||Pl.doors.find(d=>d.gate&&bdGK(H,d.gate)==='open');if(!D)return;for(const k in H.gates)if(k!=='hull')H.gates[k].open=bdGK(H,k)==='open'||k===(Pl.doors.find(d=>d.B.id===D.A.id&&d.gate)||{}).gate;
    const ns=D.ax==='n'||D.ax==='s',A=D.A,sa=ns?Math.sign((A.z0+A.z1)/2-D.z)||1:Math.sign((A.x0+A.x1)/2-D.x)||1;H.x=ns?D.c+D.w/2+.5:D.x+sa*2.6;H.z=ns?D.z+sa*2.6:D.c+D.w/2+.5;H.y=D.y;H.room=A.id;for(const a of H.bd.allies){a.x=H.x+(Math.random()-.5);a.z=H.z+sa*1.5}ptFace(H,D.x,D.z);bdAlarm(H);try{const Al=alrOf(H);Al.by=Al.rooms[A.id]?A.id:null}catch(e){}bdLdStart(H);
    // (8 Dec 2026) stand at the locked door itself: a random layout can put another station nearer (the jump's flaky check)
    const L=H.st.filter(s=>s.ld).sort((a,b)=>Math.hypot(a.x-H.x,a.z-H.z)-Math.hypot(b.x-H.x,b.z-H.z));if(L[0]){H.x=L[0].x;H.z=L[0].z;H.y=L[0].y||H.y;if(L[0].room)H.room=L[0].room;ptFace(H,L[0].a[0],L[0].a[1])}})]);
// ---- the pilot storyline (CLAUDE.md; as l_wkstory.js does it): three steps in Act V, where the big boardings come (a carrier's, a
// Station's). Counted from story events, on a real boarding or the station's exercise alike. No hull or cash is needed beyond
// what boarding already asks (an exercise is free at any station), so Act V's "Getting ready" list is unchanged.
(function(){const A=ACTS.find(a=>a.n===5);if(!A)return;const add=st=>{if(!A.steps.some(s=>s[0]===st[0]))A.steps.push(st)};
  add(['v_decks','In a boarding, take the stairs or a lift to another deck',500,P=>stCt(P,'bddeck')>=1]);
  add(['v_safe','In a boarding, crack the safe in a strongroom',600,P=>stCt(P,'bdsafe')>=1]);
  add(['v_lock','Get through an alarm lockdown: hack or cut a locked door, or shut the alarm off',700,P=>stCt(P,'bdlock')>=1])})();
{const o=bdDeckTick;bdDeckTick=function(H,dt,mirror){const r=o.apply(this,arguments);try{const U=H.deckS;if(U&&!mirror&&H.Pl&&H.Pl.decks&&H.Pl.decks.length>1){if(U.d0==null)U.d0=bdDeckOf(H,0);if(!U.ev&&bdDeckOf(H,H.y)!==U.d0){U.ev=1;stEv(S.player,'bddeck')}}}catch(e){}return r}}
{const o=bdDeckSafe;bdDeckSafe=function(H,room){const r=o.apply(this,arguments);try{stEv(S.player,'bdsafe')}catch(e){}return r}}
{const o=bdLdEnd;bdLdEnd=function(H){const on=H&&H.ld&&H.ld.on;const r=o.apply(this,arguments);try{if(on&&H.mis&&!H.mis.coop)stEv(S.player,'bdlock')}catch(e){}return r}}
{const o=bdGateOpen;bdGateOpen=function(H,id,why){const g=H&&H.gates&&H.gates[id],was=!!(g&&g.ld&&!g.open&&H.ld&&H.ld.on);const r=o.apply(this,arguments);try{if(was&&g.open)stEv(S.player,'bdlock')}catch(e){}return r}}
// the playtest menu: a strongroom's safe (a level 3 Station); and the storyline list shows the three steps by their jumps
if(typeof PT_J!=='undefined'){PT_J.push(['strongroom','Boarding','A strongroom\'s safe (a level 3 Station, off the office)','F cracks it (the hack): empty on an exercise; on a real boarding, the owner\'s pay chest',()=>ptEx('station3',H=>{const q=(H.Pl.lay.deads||[]).find(d=>d.k==='strong');if(!q)return;const R=H.Pl.rooms[q.room];for(const D of H.Pl.doors)if(D.gate&&(D.B.id===q.room||D.A.id===q.room))H.gates[D.gate].open=true;H.x=q.x;H.z=q.z;H.y=R.y||0;H.room=R.id;ptFace(H,q.p[0],q.p[1])})]);
  if(typeof PT_STORY!=='undefined')PT_STORY.push(['v_decks','stairs'],['v_safe','strongroom'],['v_lock','lockdown'])}
