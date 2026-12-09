//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzu_decks.js
// ============================================================ boardings over more than one deck (the user, 7 Dec 2026)
// "For the larger builds go up and down floors, side compartments not always forward. Etc." A carrier's, a Depot's and a Station's
// boarding (a destroyer's a little) is no longer one line of compartments: the route climbs or drops a deck by a stairwell (with a
// lift beside it on the big ones, its door a lock of its own), turns through a cross passage and doubles back alongside the way you
// came, and has dead ends off it (an armoury, a security office, a strongroom). The bridge or command centre ends up a deck or two
// above or below the breach, or on the breach's own deck, by the layout's seed (every co-op pilot gets the same ship).
// The engine stays a plan engine: no two compartments stand over one another (each deck's compartments are beside the others in
// plan, which keeps paths, walls and the map exact). Heights are real: every compartment has its deck height, a stairwell is a ramp
// between two, and everything that stands, walks, shoots or falls goes by the floor under it (bdFY): guards, soldiers, the drone,
// grenades, the co-op pilots. No shot passes between decks except where the decks open onto each other (a stairwell, a lift shaft).
// Pacing holds: each deck change is a checkpoint like the door it replaces (the stair door takes that door's kind; the lift's door is
// the same kind again, a second way through, like a second doorway). Guards and soldiers take the stairs (the lift is the pilots':
// AI paths never use it). UNTUNED: BDECK. Hooks for Fable are listed by the playtest notes in PLANETFALL_DESIGN.md ("Decks").
// on: false for the older layout tests that count compartments and doors exactly
const BDECK={on:true,rise:4.5,stairLen:14,stairHw:3.2,lift:{spd:1.6,ride:.4},loot:{destroyer:900,carrier:1600,depot:1200,station:2200},kinds:['destroyer','carrier','depot','station']};
// ---- the floor under a point: a stair's ramp first, else the floor nearest the hint (no hint: the highest there)
function bdFY(H,x,z,hint){const Pl=H&&H.Pl||H;if(!Pl||!Pl.zones)return hint==null?0:hint;let best=null,bd=1e9;
  for(const Z of Pl.zones){if(x<Z[0]||x>Z[1]||z<Z[2]||z>Z[3])continue;const zy=Z.ramp?Z.ramp(z):Z.y;if(Z.ramp&&(hint==null||Math.abs(zy-hint)<.9))return zy;const d=hint==null?-zy:Math.abs(zy-hint);if(d<bd){bd=d;best=zy}}
  return best==null?(hint==null?0:hint):best}
function bdFY0(H,x,z){return bdFY(H,x,z,null)}
// the deck a height is on (1 the lowest), and how many there are
function bdDeckOf(H,y){const L=H&&H.Pl&&H.Pl.decks||[0];let i=0,bd=1e9;L.forEach((d,k)=>{const e=Math.abs(d-y);if(e<bd){bd=e;i=k}});return i+1}
// ---- the layouts: each kind's route with its stairs, its turn and its dead ends (from the flat route, by the layout's seed)
function bdDeckSeq(L,seed){const rn=cvBrRng((seed||1)*7+13),k=L.kind,S0=L.seq.map(q=>Object.assign({},q)),at=id=>S0.findIndex(q=>q.id===id),R=BDECK.rise,up=rn()<.6?R:-R,second=rn()<.5?up:-up,
    stair=(id,rise,o)=>Object.assign({id,name:rise>0?'Stairs up':'Stairs down',use:'store',hw:BDECK.stairHw,len:BDECK.stairLen,h:3.6,gw:.35,stair:rise},o||{}),
    // the stair takes the next compartment's door (its checkpoint), and that one becomes an open doorway
    before=(id,q)=>{const i=at(id);if(i<0)return;const n=S0[i];q.door=n.door;if(n.door==='key')q.sname=(q.name)+' · officer\'s door';n.door=null;S0.splice(i,0,q)},
    side=(par,q)=>{const i=S0.findIndex((o,j)=>j>at(par)&&!o.par&&!o.turn&&o.id!==par);S0.splice(i<0?S0.length:i,0,Object.assign({par,at:.5,ww:12,len:10,h:3.6},q))};
  if(k==='destroyer'){before('eng',stair('stairs',up));side('guns',{id:'strong',name:'Captain\'s strongroom',use:'office',dir:-1,gw:.4,door:'key',dead:'strong',wall:['cabinet']})}
  else if(k==='carrier'){const m=S0[at('mess')];m.hw=8;side('mess',{id:'arms',name:'Armoury',use:'store',dir:-1,gw:.5,door:'lock',dead:'armoury',wall:['lockers','cabinet']});
    before('hangar',stair('stairs',up,{lift:{side:1}}));S0.splice(at('flight')+1,0,{id:'xpass',name:'Cross passage',use:'store',turn:1,len:10,h:3.4,gw:.4,door:null});
    // the security console in a dead end off engineering (on the outer side: the way back is beside you)
    const e=S0[at('eng')];e.sec=0;side('eng',{id:'secoff',name:'Security office',use:'office',dir:1,gw:.5,door:null,dead:'secoff',sec:1,wall:['servers','console']});
    before('cic',stair('stairs2',second))}
  else if(k==='depot'){before('pass',stair('stairs',up));S0.splice(at('pass')+1,0,{id:'xpass',name:'Cross passage',use:'store',turn:1,len:8,h:3.4,gw:.3,door:null});
    side('office',{id:'strong',name:'Strongroom',use:'office',dir:1,gw:.4,door:'lock',dead:'strong',wall:['cabinet']});side('spine',{id:'arms',name:'Armoury',use:'store',dir:1,gw:.4,door:'lock',dead:'armoury',wall:['lockers']})}
  else if(k==='station'){const c=S0[at('conc')];c.sec=0;const ci=S0.findIndex((q,j)=>j>at('conc')&&!q.par);
    S0.splice(ci<0?S0.length:ci,0,stair('stairs',up,{door:'lock',lift:{side:1}}),{id:'lobby',name:'Lift lobby',use:'conc',hw:9,len:10,h:4.2,gw:.6,door:null,wall:['planter','bench']});
    side('lobby',{id:'secoff',name:'Security office',use:'office',dir:-1,gw:.5,door:null,dead:'secoff',sec:1,wall:['servers','console']});side('lobby',{id:'arms',name:'Armoury',use:'store',dir:1,gw:.5,door:'lock',dead:'armoury',wall:['lockers','cabinet']});
    S0.splice(at('pass')+1,0,{id:'xpass',name:'Cross passage',use:'store',turn:1,len:8,h:3.4,gw:.3,door:null});
    side('office',{id:'strong',name:'Strongroom',use:'office',dir:1,gw:.4,door:'key',dead:'strong',wall:['cabinet']});before('cc',stair('stairs2',second))}
  return S0}
{const o=bdLayStrip;bdLayStrip=function(L,seed){if(BDECK.on&&L&&L.seq&&!L.flat&&!L.decked&&BDECK.kinds.includes(L.kind)){L=Object.assign({},L,{seq:bdDeckSeq(L,seed),decked:1})}return o.call(this,L,seed)}}
// ---- the plan: the stair ramps, the lift shafts (their car's floor rides with it) and what the dead ends hold
{const o=bdShipPlan;bdShipPlan=function(H){const P=o.apply(this,arguments);try{bdDeckPlan(P,P.lay)}catch(e){lrErr(e)}return P}}
function bdDeckPlan(P,L){if(!L)return;const b=LRM.body,ys={0:1};
  for(const r of L.rooms){ys[r.y||0]=1;if(r.stair){const s=r.stair,toward=bdDeckFar(L,r);P.stair(r.id,r.x0,r.x1,toward?r.z0:r.z1,toward?r.z1:r.z0,s.y0,s.y1);ys[s.y1]=1}}
  P.decks=Object.keys(ys).map(Number).sort((a,b)=>a-b);P.lifts={};
  for(const f of L.lifts||[]){const r=L.rooms.find(o=>o.id===f.id);if(!r)continue;const Lf={id:f.id,room:r.id,x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,y0:r.lift.y0,y1:r.lift.y1,y:r.lift.y0,to:r.lift.y0,cx:(r.x0+r.x1)/2,cz:(r.z0+r.z1)/2,from:f.from,nxt:f.nxt};P.lifts[f.id]=Lf;
    P.zone(r.id,r.x0+b,r.x1-b,r.z0+b,r.z1-b,0,false,()=>Lf.y);
    const s=P.stn('lift_'+f.id,Lf.cx,Lf.cz,Lf.y,Lf.cx,Lf.z0,'Lift','F: up or down a deck (your squad rides with you if they are in it)',{liftCar:f.id,ly:2});s.room=r.id;
    // a call panel at each landing, beside its doorway
    for(const[rid,y]of[[f.from,Lf.y0],[f.nxt,Lf.y1]]){const D=P.doors.find(d=>(d.A.id===rid&&d.B.id===r.id)||(d.B.id===rid&&d.A.id===r.id));if(!D)continue;const R=P.rooms[rid],inz=D.z>(R.z0+R.z1)/2?-1:1,x=D.x-2.2;P.stn('liftcall_'+f.id+'_'+rid,x,D.z+inz*1.1,y,x,D.z,'Lift call','F: bring the lift to this deck',{liftCall:f.id,lv:y,ly:2})}}
  // the dead ends: an arms locker (the armoury), a safe (the strongroom)
  for(const q of L.deads||[]){const y=(P.rooms[q.room]&&P.rooms[q.room].y)||0;if(q.k==='armoury'){P.prop('lockers',q.p[0],q.p[1],y,q.p[2]);P.stn('dk_'+q.room,q.x,q.z,y,q.p[0],q.p[1],'Arms locker','F: the garrison\'s spare cells and shield packs (once)',{dkArms:q.room,ly:2.3})}
    else if(q.k==='strong'){P.prop('cabinet',q.p[0],q.p[1],y,q.p[2]);P.stn('dk_'+q.room,q.x,q.z,y,q.p[0],q.p[1],'Safe','F: crack it (the owner\'s pay chest)',{dkSafe:q.room,ly:2.3})}}}
// which way a stair climbs along z: from the end you enter by to the far end (its entry door is the one from the compartment before it)
function bdDeckFar(L,r){const d=L.doors.find(x=>x.b===r.id&&!x.lift);if(!d)return false;const A=L.rooms.find(o=>o.id===d.a);return A&&A.z1<=r.z0+1.2}
// the AI never paths through a lift (the pilots ride it; guards and soldiers take the stairs)
{const o=bdNav;bdNav=function(H){const N=o.apply(this,arguments);try{const Ls=H.Pl.lifts;if(Ls&&!N.dkLift){N.dkLift=1;N.ok=N.ok.slice?N.ok.slice():N.ok;for(const id in Ls){const f=Ls[id];for(let j=0;j<N.nz;j++)for(let i=0;i<N.nx;i++){const x=N.x0+i*N.c,z=N.z0+j*N.c;if(x>f.x0-.3&&x<f.x1+.3&&z>f.z0-.3&&z<f.z1+.3)N.ok[j*N.nx+i]=0}}}}catch(e){lrErr(e)}return N}}
// ---- using them
function bdLiftGo(H,id,to){const f=H.Pl.lifts&&H.Pl.lifts[id];if(!f)return false;if(Math.abs(f.y-f.to)>.02){bdSay(H.bd,'The lift is moving');return true}
  if(to==null)to=Math.abs(f.y-f.y0)<.1?f.y1:f.y0;if(Math.abs(f.y-to)<.05){bdSay(H.bd,'The lift is here');return true}f.to=to;bdSnd('door');bdSay(H.bd,to>f.y?'Lift going up':'Lift going down');bdDeckFx(H,'lift',{id,to});return true}
function bdDeckFx(H,ev,info){try{if(typeof IW_ART==='object'&&IW_ART&&IW_ART.deckFx)IW_ART.deckFx(H,ev,info)}catch(e){lrErr(e)}}
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){if(s&&!H.mirror&&H.bd){const B=H.bd;
      if(s.liftCar)return bdLiftGo(H,s.liftCar,null);
      if(s.liftCall){const f=H.Pl.lifts[s.liftCall];return bdLiftGo(H,s.liftCall,f?s.lv:null)}
      if(s.dkArms){const U=bdDeckOf0(H);if(U.used[s.dkArms]){bdSay(B,'The arms locker is empty');return true}U.used[s.dkArms]=1;B.cells=Math.max(B.cells|0,U.cells0);if(B.shieldMax)B.shield=B.shieldMax;bdSnd('pickup');bdSay(B,'Spare cells and a fresh shield pack from the garrison\'s locker');bdDeckFx(H,'arms',{room:s.dkArms});return true}
      if(s.dkSafe){const U=bdDeckOf0(H);if(U.used[s.dkSafe]){bdSay(B,'The safe is empty');return true}if(!H.hack||H.hack.what!=='dk:'+s.dkSafe)bdHackStart(H,'dk:'+s.dkSafe,Math.min(2,((H.mis&&H.mis.tier)|0)+1));else lrPanel('hack');return true}}
    return o.apply(this,arguments)}}
function bdDeckOf0(H){if(!H.deckS){const B=H.bd;H.deckS={used:{},cells0:B?B.cells|0:BRD.cells,taken:0}}return H.deckS}
// the safe cracked: the owner's pay chest, from its owner's treasury (a real move between owners; nothing on an exercise)
{const o=bdGateOpen;bdGateOpen=function(H,id,why){if(typeof id==='string'&&id.startsWith('dk:')){bdDeckSafe(H,id.slice(3));return}return o.apply(this,arguments)}}
function bdDeckSafe(H,room){const U=bdDeckOf0(H),B=H.bd,M=H.mis||{};U.used[room]=1;bdSnd('hackOk');let got=0;
  if(M.real&&!M.ex){const own=M.owner,from=S.econ.treasury[own]!==undefined?own:null;if(from)got=transfer(from,'player',Math.min(BDECK.loot[M.kind]||1000,Math.floor(S.econ.treasury[from]||0)))}
  U.taken+=got;bdSay(B,got>0?`The safe: ${fmt(got)} cr of ${sideName?sideName(M.owner):M.owner}'s pay chest`:M.ex?'The safe is empty: a training hulk':'The safe is empty');bdDeckFx(H,'safe',{room,got})}
{const o=bdHackHtml;bdHackHtml=function(H){const h=o.apply(this,arguments);return H&&H.hack&&String(H.hack.what).startsWith('dk:')?h.replace('Door lock','Safe'):h}}
// ---- every frame: the lifts move, and everyone stands on the floor under them
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{bdDeckTick(H,dt)}catch(e){lrErr(e)}return r}}
{const o=bdTick;bdTick=function(H){const r=o.apply(this,arguments);try{if(H&&H.mirror&&H.bd)bdDeckTick(H,1/60,true)}catch(e){lrErr(e)}return r}}
function bdDeckTick(H,dt,mirror){const B=H.bd,Pl=H.Pl;if(!B||!Pl)return;bdDeckOf0(H);
  // put down somewhere with no floor at your height (a jump, a test, a restored fight): onto the floor there
  if(!lrFloorAt(Pl,H.x,H.z,H.y)){const fy=bdFY0(H,H.x,H.z);if(lrFloorAt(Pl,H.x,H.z,fy))H.y=fy}
  for(const id in Pl.lifts||{}){const f=Pl.lifts[id];if(!mirror&&Math.abs(f.y-f.to)>1e-3){const was=f.y,st=BDECK.lift.spd*clamp(dt,0,.1);f.y=Math.abs(f.to-f.y)<=st?f.to:f.y+Math.sign(f.to-f.y)*st;
      const inCar=(x,z)=>x>f.x0&&x<f.x1&&z>f.z0&&z<f.z1;if(inCar(H.x,H.z)&&Math.abs(H.y-was)<.6)H.y=f.y;if(Math.abs(f.y-f.to)<1e-3)bdDeckFx(H,'liftStop',{id,y:f.y})}
    for(const s of H.st||[])if(s.liftCar===id)s.y=f.y}
  if(mirror){for(const id in Pl.lifts||{}){const f=Pl.lifts[id];if(H.x>f.x0&&H.x<f.x1&&H.z>f.z0&&H.z<f.z1&&Math.abs(H.y-f.y)<.8)H.y=f.y}}
  const put=u=>{if(!u)return;u.y=bdFY(H,u.x,u.z,u.y||0);if(u.n){u.n.y=u.y}};
  for(const f of B.foes)if(f)put(f);for(const a of B.allies)put(a);for(const n of H.guests||[])put(n);for(const M of bdMates(B)){put(M);if(M.nn)M.nn.y=M.y}}
// the line at the top says when the objective is on another deck, and which way
{const o=bdObjective;bdObjective=function(H){const s=o.apply(this,arguments);try{const Pl=H&&H.Pl;if(!Pl||!Pl.decks||Pl.decks.length<2||(H.brc&&H.brc.s!=='done'))return s;const O=Pl.obj,R=O&&Pl.rooms[O.room];if(!R)return s;const me=bdDeckOf(H,H.y),to=bdDeckOf(H,R.y||0);if(me===to)return s;const n=Math.abs(to-me);return`${s} · the ${(Pl.names[O.room]||'objective').toLowerCase()} is ${n>1?n+' decks':'a deck'} ${to>me?'up':'down'}`}catch(e){return s}}}
// the deck you are on, under the objective line (only where there is more than one)
{const d=BD_SHIP.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o.apply(this,arguments);try{const Pl=H.Pl;if(Pl&&Pl.decks&&Pl.decks.length>1){c.textAlign='right';c.font=`600 12px ${SF}`;c.fillStyle='rgba(207,214,228,.85)';c.fillText(`DECK ${bdDeckOf(H,H.y)} OF ${Pl.decks.length}`,VW-28,92)}}catch(e){}return r}}
// the lift car (a stand-in platform where the art has none)
{const d=BD_SHIP.def,o=d.live;d.live=function(H,rel,t){const r=o.apply(this,arguments);try{const Ls=H.Pl&&H.Pl.lifts;if(Ls){const cube=htUnit('cube');for(const id in Ls){const f=Ls[id];if(typeof IW_ART==='object'&&IW_ART.on&&IW_ART.liftDraw){try{IW_ART.liftDraw(H,rel,f,t)}catch(e){lrErr(e)}continue}
          rel(f.cx,f.y-.08,f.cz,H.q,f.x1-f.x0-.1,.16,f.z1-f.z0-.1);drawMesh(cube,MM,[.3,.32,.36]);for(const s of[-1,1]){rel(f.cx+s*(f.x1-f.x0)/2*.9,f.y+.55,f.cz,H.q,.06,1.1,f.z1-f.z0-.3);drawMesh(cube,MM,[.95,.72,.1],[.25,.18,.02])}}}}catch(e){lrErr(e)}return r}}
// ---- co-op: the guests see the lifts where the host's are (their own feet ride them; the host works them)
{const o=bdcSnap;bdcSnap=function(H,M){const m=o.apply(this,arguments);try{const Ls=H.Pl.lifts;if(Ls&&Object.keys(Ls).length)m.lf=Object.keys(Ls).map(id=>[id,bdcR(Ls[id].y,100),bdcR(Ls[id].to,100)])}catch(e){}return m}}
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{if(m.lf&&H.Pl.lifts)for(const[id,y,to]of m.lf){const f=H.Pl.lifts[id];if(f){const was=f.y;f.y=y;f.to=to;if(H.x>f.x0&&H.x<f.x1&&H.z>f.z0&&H.z<f.z1&&Math.abs(H.y-was)<.8)H.y=y}}}catch(e){lrErr(e)}return r}}
// a guest's height reaches the host with their place (the host keeps the floor under it)
{const o=bdcInput;bdcInput=function(H,M,m){const r=o.apply(this,arguments);try{M.y=bdFY(H,M.x,M.z,typeof m.y==='number'?m.y:(M.y||0))}catch(e){}return r}}
// alarm panels: none in a lift or on a stair
{const o=alrPlace;alrPlace=function(P){const ord=P.ord;P.ord=ord.filter(id=>{const R=P.lay&&P.lay.rooms.find(r=>r.id===id);return!(R&&(R.lift||R.stair))});try{return o.apply(this,arguments)}finally{P.ord=ord}}}
// ---- the playtest menu: a big layout at the stairs and the lift; a side branch; a dead-end armoury
if(typeof PT_J!=='undefined'){const at=(H,rid,f)=>{const R=H.Pl.rooms[rid];if(!R)return null;for(const g in H.gates)H.gates[g].open=true;f(R);H.room=rid;return R};
  PT_J.push(['stairs','Boarding','A big layout at the stairs and the lift (a carrier)','the stairwell to the next deck, and a lift beside it (F in the car or at a call panel)',()=>ptEx('carrier',H=>{const Pl=H.Pl,L=Pl.lay,s=L.rooms.find(r=>r.stair),f=Pl.lifts&&Object.values(Pl.lifts)[0];if(!s)return;const D=Pl.doors.find(d=>d.B.id===s.id&&!d.L.lift)||Pl.doors.find(d=>d.B.id===s.id);const A=D.A;for(const g in H.gates)if(Pl.doors.some(d=>d.gate===g&&(d.B.id===s.id||d.B.id===(f&&f.room))))H.gates[g].open=true;
      const sd=D.z>A.z0+(A.z1-A.z0)/2?-1:1;H.x=D.x+(f?1.8:0);H.z=D.z+sd*3.2;H.y=A.y||0;H.room=A.id;ptFace(H,D.x,D.z-sd*4)})]);
  PT_J.push(['branch','Boarding','A side branch off the route (a Station: the lift lobby, the security office and the armoury)','the dead ends off the lobby, a deck up or down from the breach',()=>ptEx('station3',H=>{at(H,'lobby',R=>{H.x=(R.x0+R.x1)/2;H.z=(R.z0+R.z1)/2;H.y=R.y||0;const Sd=H.Pl.rooms.secoff;if(Sd)ptFace(H,(Sd.x0+Sd.x1)/2,(Sd.z0+Sd.z1)/2)})})]);
  PT_J.push(['armoury','Boarding','A dead-end armoury (a carrier, off the crew mess)','its arms locker: F for spare cells and a shield pack, once',()=>ptEx('carrier',H=>{const q=(H.Pl.lay.deads||[]).find(d=>d.k==='armoury');if(!q)return;const R=H.Pl.rooms[q.room],Pa=H.Pl.rooms[R.par];for(const D of H.Pl.doors)if(D.gate&&(D.B.id===q.room||D.A.id===q.room))H.gates[D.gate].open=true;H.x=q.x+(q.p[0]>q.x?-1.5:1.5);H.z=q.z;H.y=R.y||0;H.room=R.id;ptFace(H,q.p[0],q.p[1])})])}
