// ============================================================ alarm panels and the runners (the user, 7 Dec 2026)
// "One of the guards in the first room will run to the alarm trigger near the door; if you can shoot him before he gets there the
// alarm won't go off, if you fail the alarm starts in the first room." "Make sure he's stunned by the first breach so the player has
// time." "Each compartment should have a certain time limit before someone runs for the alarm and pulls it if it hasn't already been
// activated, based on activity. So as soon as shooting starts in their compartment." "You can also hack an alarm panel to shut it off."
// Every compartment of a boarding (not a wreck walk) has an ALARM PANEL on the wall by its way on (or its way in, for the last).
//  - A compartment's timer starts the moment fighting starts in it: a beam fired from or landing in it (either side), or a blast
//    there. Noise elsewhere does not start it. It runs BRD.alarm.delay seconds, scaled by the boarding's guard tier (basic slower,
//    elite faster) and the compartment (a bridge, command centre or the room with the security console faster).
//  - When it runs out (and the ship-wide alarm is not already on), the guard of that compartment nearest the panel breaks for it: he
//    runs, ignoring cover and not firing, at a pace that takes about BRD.alarm.run seconds. Down him first (killed, stunned or
//    blinded, knocked down) and no alarm goes off; the timer starts again if guards remain, so another may try. If he reaches the
//    panel and it is live, the alarm goes off then (the boarding's own alarm: reinforcements, sealed doors, the siren).
//  - The breach: when the hull blows, the first compartment's runner is caught in the blast's stun (BRD.alarm.stun) and breaks for the
//    panel only when it wears off: the stun window plus his run.
//  - A panel can be hacked (the boarding's hacking puzzle, by the place's tier; a hacker drone from range too). Before an alarm, a
//    hacked panel is dead: a runner who reaches it pulls nothing. After an alarm, hacking the panel that raised it (or any panel when
//    the alarm is ship-wide: a failed hack, a robot, a tripwire) shuts the alarm off: the siren stops, no new waves come (those
//    already aboard stay), sealed doors unseal. A failed hack raises the alarm, as any. An EMP blast by a panel kills it too.
//  - Your drone marks a runner it can see: a small cue on the HUD and a mark over him.
// HOOKS for Fable (graphics): the panels are listed in P.alarmPanels ({room,x,z,yaw}) for the wall panel model; a runner has
// f.alrRun (f.n.alrRun mirrors it for the run animation); IW_ART.alarmFx(H,ev,info) is called on 'run' (a guard breaks for a panel),
// 'pull' (an alarm pulled), 'dead' (a panel hacked or EMP'd) and 'off' (the alarm shut off). UNTUNED (BRD.alarm).
BRD.alarm={on:true,delay:9,tierK:[1.25,1,.8,.65],fastK:.6,run:3.5,spdMin:2.2,spdMax:9,stun:1.8,reach:1.1,see:30};
function alrFx(H,ev,info){try{if(typeof IW_ART==='object'&&IW_ART&&IW_ART.alarmFx)IW_ART.alarmFx(H,ev,info)}catch(e){lrErr(e)}}
// ---- the panels, placed when the plan is built
{const o=bdShipPlan;bdShipPlan=function(H){const P=o.apply(this,arguments);try{if(H.mis&&!H.mis.wreck&&BRD.alarm.on)alrPlace(P)}catch(e){lrErr(e)}return P}}
function alrPlace(P){P.alarmPanels=[];for(const id of P.ord){const R=P.rooms[id];if(!R)continue;
    // beside its way on (else its way in); on whichever wall that door is in; the first clear spot either side of it
    const D1=P.doors.find(d=>d.A&&d.A.id===id&&d.B&&!d.B.par&&d.B.id!=='bay'),D2=P.doors.find(d=>d.B&&d.B.id===id&&d.A),Ds=[D1,D2].concat(P.doors.filter(d=>d!==D1&&d!==D2&&(d.A&&d.A.id===id||d.B&&d.B.id===id)&&d.B.id!=='bay'&&d.A.id!=='bay')).filter(Boolean);let got=null;
    for(const D of Ds){const ns=D.ax==='n'||D.ax==='s';let w0,wv,inv;if(ns){w0=Math.abs(D.z-R.z0)<Math.abs(D.z-R.z1);wv=w0?R.z0+.3:R.z1-.3;inv=w0?1:-1}else{w0=Math.abs(D.x-R.x0)<Math.abs(D.x-R.x1);wv=w0?R.x0+.3:R.x1-.3;inv=w0?1:-1}
      const a0=ns?R.x0:R.z0,a1=ns?R.x1:R.z1,c=ns?D.x:D.z;
      const offs=[2.4,-2.4,3.4,-3.4,4.6,-4.6,5.8,-5.8];for(let u=7;u<40;u+=1.2)offs.push(u,-u);for(const off of offs){const a=c+off;if(a<a0+.7||a>a1-.7)continue;const px=ns?a:wv+inv*1.2,pz=ns?wv+inv*1.2:a;if(P.sol.some(q=>Math.abs(q[0]-px)<q[2]+.5&&Math.abs(q[1]-pz)<q[3]+.6&&Math.abs((q[4]||0)-(R.y||0))<1))continue;
        const sx=ns?a:wv+inv*1.25,sz=ns?wv+inv*1.25:a;if(!lrFloorAt(P,sx,sz,R.y||0))continue;got={x:ns?a:wv,z:ns?wv:a,sx,sz,yaw:ns?(w0?0:Math.PI):(w0?Math.PI/2:-Math.PI/2)};break}if(got)break}
    // else on a side wall, as near the doors as it fits
    if(!got)for(const D of Ds.slice(0,1)){const ns=D.ax==='n'||D.ax==='s';for(let u=1.6;u<40&&!got;u+=1.2)for(const sgn of[1,-1]){if(got)break;for(const w0 of[true,false]){const wv=ns?(w0?R.x0+.3:R.x1-.3):(w0?R.z0+.3:R.z1-.3),inv=w0?1:-1,near=ns?(Math.abs(D.z-R.z0)<Math.abs(D.z-R.z1)?R.z0:R.z1):(Math.abs(D.x-R.x0)<Math.abs(D.x-R.x1)?R.x0:R.x1),a=near+(near===(ns?R.z0:R.x0)?1:-1)*u;
        const px=ns?wv+inv*1.2:a,pz=ns?a:wv+inv*1.2;if(P.sol.some(q=>Math.abs(q[0]-px)<q[2]+.5&&Math.abs(q[1]-pz)<q[3]+.6&&Math.abs((q[4]||0)-(R.y||0))<1))continue;const sx=ns?wv+inv*1.25:a,sz=ns?a:wv+inv*1.25;if(!lrFloorAt(P,sx,sz,R.y||0))continue;
        got={x:ns?wv:a,z:ns?a:wv,sx,sz,yaw:ns?(w0?Math.PI/2:-Math.PI/2):(w0?0:Math.PI)};break}}}
    if(!got)continue;P.alarmPanels.push({room:id,x:got.x,z:got.z,yaw:got.yaw});
    P.stn('ap_'+id,got.sx,got.sz,R.y||0,got.x,got.z,'Alarm panel','F: hack it (a dead panel; after an alarm, shuts it off)',{alrPanel:id,ly:2})}}
// the fight's state for it
function alrOf(H){if(!H.alr){H.alr={rooms:{},by:null,pulling:null};for(const q of H.Pl.alarmPanels||[])H.alr.rooms[q.room]={q,dead:false,t0:null,runner:null}}return H.alr}
function alrDelay(H,room){const K=BRD.alarm,R=H.Pl.rooms[room],tier=clamp((H.mis&&H.mis.tier)|0,0,K.tierK.length-1),L=H.Pl.lay||{};const fast=R&&(R.use==='cc'||(L.sec&&L.sec.x>R.x0&&L.sec.x<R.x1&&L.sec.z>R.z0&&L.sec.z<R.z1));return K.delay*K.tierK[tier]*(fast?K.fastK:1)}
// fighting in a compartment starts its clock (and only its own)
function alrActivity(H,x,z){if(!H||!H.bd||!H.Pl||!H.Pl.alarmPanels||H.mirror)return;const A=alrOf(H),room=bdRoomAt(H,x,z),C=room&&A.rooms[room];if(!C||C.t0!=null||C.runner)return;C.t0=W.t}
{const o=bdBlast;bdBlast=function(H,x,z,R,dmg){try{alrActivity(H,x,z)}catch(e){}return o.apply(this,arguments)}}
function alrDowned(H,f){const t=W.t,rx=f.rx;return f.dead||f.off||(f.stunT>t)||!!(rx&&t<rx.until&&(rx.k==='knockdown'||rx.k==='getup'||rx.k==='blinded'))}
// a runner breaks for the panel: the nearest of that compartment's guards still on his feet
function alrSend(H,room,breach){const B=H.bd,A=alrOf(H),C=A.rooms[room];if(!C||C.runner||B.alarm)return null;let best=null,bd=1e9;for(const f of B.foes){if(f.dead||f.off||f.k==='robot'||f.room!==room||f.key)continue;if(!breach&&alrDowned(H,f))continue;const d=Math.hypot(f.x-C.q.x,f.z-C.q.z);if(d<bd){bd=d;best=f}}
  if(!best){const f=B.foes.find(f=>!f.dead&&!f.off&&f.k!=='robot'&&f.room===room);if(!f)return null;best=f;bd=Math.hypot(f.x-C.q.x,f.z-C.q.z)}
  const K=BRD.alarm,spd=clamp(bd/K.run,K.spdMin,K.spdMax);best.alrRun={room,spd,start:breach?W.t+K.stun:W.t,breach:!!breach};if(best.n)best.n.alrRun=1;best.cv=null;best.crouch=0;best.path=null;best.fall=null;C.runner=best;
  if(breach)bdReact(H,best,'blinded',Math.atan2(best.x-H.Pl.lay.bay.x,best.z-H.Pl.lay.bay.z),K.stun);alrFx(H,'run',{f:best,room,panel:C.q});return best}
function alrStop(H,f,reset){const A=alrOf(H),C=f.alrRun&&A.rooms[f.alrRun.room];if(f.n)f.n.alrRun=0;f.alrRun=null;f.alrSeen=0;if(C){C.runner=null;C.t0=reset?W.t:null}}
// his run: straight for the panel, no cover, no shooting (unless something has him down)
{const o=bdFoeTick;bdFoeTick=function(H,f,dt){const R=f.alrRun;if(!R||f.dead)return o.apply(this,arguments);const t=W.t;if(t<R.start||alrDowned(H,f))return o.apply(this,arguments);
  const C=alrOf(H).rooms[R.room];if(!C){alrStop(H,f,false);return o.apply(this,arguments)}const q=C.q,sx=q.x,sz=q.z+(q.yaw===0?1:-1)*.9;f.pose='walk';f.cv=null;f.crouch=0;
  const there=bdAllyGo(H,f,sx,sz,dt,R.spd)||Math.hypot(f.x-sx,f.z-sz)<BRD.alarm.reach;try{bdGait(f,f.n,dt,null);if(f.n&&f.n.fig)f.n.fig.act='walk'}catch(e){}
  if(there)alrPull(H,f,R.room);return}}
function alrPull(H,f,room){const B=H.bd,A=alrOf(H),C=A.rooms[room];alrStop(H,f,false);if(!C)return;C.t0=null;f.seen=true;f.alertT=Math.min(f.alertT,W.t+.3);
  if(C.dead){bdSay(B,`He slams a dead panel in the ${(H.Pl.names[room]||'').toLowerCase()}`);return}if(B.alarm)return;A.pulling=room;try{bdAlarm(H)}finally{A.pulling=null}alrFx(H,'pull',{room,panel:C.q});bdSay(B,`He pulled the alarm in the ${(H.Pl.names[room]||'').toLowerCase()}`)}
// who raised the alarm (a panel, or ship-wide: a failed hack, a robot, a tripwire)
{const o=bdAlarm;bdAlarm=function(H){const was=H&&H.bd&&H.bd.alarm;const r=o.apply(this,arguments);try{if(H&&H.bd&&!was&&H.bd.alarm){const A=alrOf(H);A.by=A.pulling||null}}catch(e){}return r}}
// the clocks, the runners, the drone's mark, an EMP on a panel
function alrTick(H,dt){const B=H.bd,t=W.t;if(!B||!H.Pl.alarmPanels||!H.Pl.alarmPanels.length)return;const A=alrOf(H);
  for(const q of B.fx)if(!q.alrS){q.alrS=1;try{const a=q.a||(typeof bdBeamFrom==='function'?bdBeamFrom(H,q):null);if(a)alrActivity(H,a[0],a[2]);if(q.b)alrActivity(H,q.b[0],q.b[2])}catch(e){}}
  for(const N of B.nades)if(N.done&&!N.alrS){N.alrS=1;if(N.k==='emp')for(const id in A.rooms){const C=A.rooms[id];if(!C.dead&&Math.hypot(C.q.x-N.x,C.q.z-N.z)<BRD.gren.empR){C.dead=true;bdSay(B,'The EMP has killed an alarm panel');alrFx(H,'dead',{room:id,panel:C.q})}}}
  for(const id in A.rooms){const C=A.rooms[id];if(C.runner){const f=C.runner;if(!f.alrRun||f.dead||(t>=f.alrRun.start&&alrDowned(H,f))){const left=B.foes.some(g=>g!==f&&!g.dead&&!g.off&&g.k!=='robot'&&g.room===id);if(f.alrRun){alrStop(H,f,left);bdSay(B,'The runner is down: no alarm from him')}else{C.runner=null;C.t0=left?t:null}}continue}
    if(B.alarm||C.t0==null)continue;if(!B.foes.some(f=>!f.dead&&!f.off&&f.k!=='robot'&&f.room===id)){C.t0=null;continue}if(t-C.t0>=alrDelay(H,id))alrSend(H,id,false)}
  // your drone sees a runner: he is marked
  const D=B.drone;for(const f of B.foes){if(!f.alrRun||f.alrSeen||f.dead)continue;if(D&&!D.offT&&!(D.hp<=0)&&Math.hypot(D.x-f.x,D.z-f.z)<BRD.alarm.see&&bdLOS(H,[D.x,D.y||1.8,D.z],[f.x,(f.y||0)+1.4,f.z])){f.alrSeen=1;bdSay(B,'Your drone marks a guard running for the alarm')}}}
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{if(!H.mirror&&H.mis&&!H.mis.wreck)alrTick(H,dt)}catch(e){lrErr(e)}return r}}
// the breach: the first compartment's runner is stunned by the blast, then runs
{const o=brcBlow;brcBlow=function(H){const r=o.apply(this,arguments);try{const first=H.Pl.ord[0];alrOf(H);const C=H.alr.rooms[first];if(C){C.t0=W.t;alrSend(H,first,true)}}catch(e){lrErr(e)}return r}}
// ---- hacking a panel (walk up and F; a hacker drone from range)
// (the boarding site's use is the one captured when it was made, wrapped by co-op: wrap the site's own)
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){if(s&&s.alrPanel&&!H.mirror){const A=alrOf(H),C=A.rooms[s.alrPanel];if(!C)return true;if(C.dead&&!(H.bd.alarm&&(A.by===s.alrPanel||A.by==null))){bdSay(H.bd,'The panel is dead');return true}
    const what='ap:'+s.alrPanel;if(!H.hack||H.hack.what!==what)bdHackStart(H,what,Math.min(2,(H.mis&&H.mis.tier)|0));else lrPanel('hack');return true}return o.apply(this,arguments)}}
{const o=bdDroneKey;bdDroneKey=function(H,c){try{const B=H.bd,D=B&&B.drone;if(c==='KeyZ'&&D&&D.k==='hacker'&&!D.offT&&!B.down&&H.Pl&&H.Pl.alarmPanels){const K=bdDKof(B),p=bdAimPoint(H),rb=B.foes.some(f=>f.k==='robot'&&!f.dead&&!f.off&&Math.hypot(f.x-p.x,f.z-p.z)<3.5&&Math.hypot(f.x-H.x,f.z-H.z)<K.reach),st=rb?null:bdAimStation(H,K.reach,s=>!!s.alrPanel),other=bdAimStation(H,K.reach,s=>s.sec&&!H.secDone||s.gate&&H.gates&&H.gates[s.gate]&&!H.gates[s.gate].open&&!H.gates[s.gate].sealed&&bdGK(H,s.gate)!=='bulk'&&bdGK(H,s.gate)!=='hull');
    // (a lock or the console you aim at closer than the panel comes first)
    if(st&&!(other&&Math.hypot(other.x-p.x,other.z-p.z)<=Math.hypot(st.x-p.x,st.z-p.z))){const what='ap:'+st.alrPanel;if(!H.hack||H.hack.what!==what)bdHackStart(H,what,Math.min(2,(H.mis&&H.mis.tier)|0));else lrPanel('hack');bdSay(B,`${K.name}: hacking the alarm panel from here`);return}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// a hack's success lands here (the puzzle opens "gates"; a panel is not one)
{const o=bdGateOpen;bdGateOpen=function(H,id,why){if(typeof id==='string'&&id.startsWith('ap:')){alrHacked(H,id.slice(3));return}return o.apply(this,arguments)}}
function alrHacked(H,room){const B=H.bd,A=alrOf(H),C=A.rooms[room];if(!C)return;C.dead=true;alrFx(H,'dead',{room,panel:C.q});
  if(B.alarm&&(A.by===room||A.by==null)){B.alarm=false;B.alarmOff=true;B.waveT=1e12;for(const k in H.gates)if(H.gates[k].sealed)H.gates[k].sealed=false;A.by=null;bdSnd('hackOk');alrFx(H,'off',{room});bdSay(B,'Alarm off: the siren stops, no more reinforcements, the doors unsealed');return}
  bdSay(B,B.alarm?'Panel dead, but the alarm was raised elsewhere':'Alarm panel dead: nobody can raise the alarm from it')}
{const o=bdHackHtml;bdHackHtml=function(H){const h=o.apply(this,arguments);return H&&H.hack&&String(H.hack.what).startsWith('ap:')?h.replace('Door lock','Alarm panel'):h}}
// the HUD: a subtle cue for a runner your drone has marked, and a mark over him
{const d=BD_SHIP.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o.apply(this,arguments);try{const B=H.bd;if(B&&!H.mirror){const L=B.foes.filter(f=>f.alrRun&&f.alrSeen&&!f.dead&&W.t>=f.alrRun.start);if(L.length){c.textAlign='center';c.font=`600 12px ${SF}`;c.fillStyle='rgba(255,170,110,.85)';c.fillText('⚑ A guard is running for the alarm',VW/2,164);
      for(const f of L){const q={};lrProj(H,f.x,(f.h||1.8)+.35,f.z,q);if(!q.behind&&q.d<40){c.fillStyle='rgba(255,140,90,.9)';c.font=`700 13px ${SF}`;c.fillText('⚑',q.x,q.y)}}}}}catch(e){}return r}}
// the playtest menu: a compartment with its panel and its guards, the breach already behind you
if(typeof PT_J!=='undefined')PT_J.splice(2,0,['alarm','Boarding','Alarm runners: the crew mess and its panel (an escort, the breach behind you)','open fire and its clock starts; a guard runs for the panel; drop him or hack the panel first (a hacker drone set)',()=>{const F=bdFoot();F.own.d.hacker=1;F.drone='hacker';return ptEx('escort',H=>{const D=bdDoorIn(H.Pl,'mess');if(D&&D.gate&&H.gates[D.gate])H.gates[D.gate].open=true;if(D){const A=D.A,sd=D.z>(A.z0+A.z1)/2?-1:1;H.x=D.x;H.z=D.z+sd*1.6;H.y=A.y||0;H.room=A.id;const R=H.Pl.rooms.mess;ptFace(H,(R.x0+R.x1)/2,(R.z0+R.z1)/2)}})}]);
// the playtest menu: the breach-room runner, and a raised alarm to shut off by hacking its panel
if(typeof PT_J!=='undefined'){PT_J.splice(3,0,['alarmrun','Boarding','The breach-room alarm runner (the hull just blown)','he is stunned by the blast, then runs for the panel by the door: drop him',()=>ptEx('escort',H=>{brcFire(H);H.brc.t0-=BRH.count;brcTick(H,.05)},true)],
  ['alarmoff','Boarding','A raised alarm: shut it off at its panel','the alarm is on (pulled in the crew mess); hack the mess\'s panel (F) to stop it',()=>ptEx('escort',H=>{const A=alrOf(H);A.pulling='mess';try{bdAlarm(H)}finally{A.pulling=null}const s=H.st.find(s=>s.alrPanel==='mess');for(const D of H.Pl.doors)if(D.B&&D.B.id==='mess'&&D.gate&&H.gates[D.gate])H.gates[D.gate].open=true;if(s)ptStand(s)})])}
// ---- (the user's playtest, 8 Dec 2026: "If you hack the alarm, right now they just pull it in another room. There needs to be a
// delay on that; alarms need to be down long enough for us to have a chance in the new room.")
// Whenever a raised alarm is shut off (its panel hacked, or the security console), the whole ship's alarm net is down for a while
// (BRD.alarm.net: about 60 to 90 s, longer on a bigger ship, shorter the better its security): no runner breaks for a panel, a
// runner already running finds a dead panel, every panel shows dead (IW_ART.alarmFx 'netdown' / 'netup'), and fighting starts no
// compartment's clock. When it comes back, every compartment's clock starts again only when fighting starts there again. A failed
// hack still raises the alarm at once, as before; a panel hacked before any alarm stays dead for good. HUD: ALARM NET DOWN m:ss.
BRD.alarm.net={base:75,min:60,max:90,tierK:[1.15,1,.9,.8],perRoom:.03};
function alrNetDur(H){const K=BRD.alarm.net,tier=clamp((H.mis&&H.mis.tier)|0,0,K.tierK.length-1),n=(H.Pl.ord||[]).length||6;return clamp(K.base*K.tierK[tier]*(1+K.perRoom*(n-8)),K.min,K.max)}
function alrNetDown(H){const A=H&&H.alr;return!!(A&&A.netUntil&&W.t<A.netUntil)}
{const o=alrActivity;alrActivity=function(H){if(alrNetDown(H))return;return o.apply(this,arguments)}}
{const o=alrSend;alrSend=function(H){if(alrNetDown(H))return null;return o.apply(this,arguments)}}
{const o=alrPull;alrPull=function(H,f,room){if(alrNetDown(H)){alrStop(H,f,false);const C=alrOf(H).rooms[room];if(C)C.t0=null;f.seen=true;bdSay(H.bd,`He slams a dead panel in the ${(H.Pl.names[room]||'').toLowerCase()}: the alarm net is down`);return}return o.apply(this,arguments)}}
{const o=alrTick;alrTick=function(H,dt){const B=H.bd;try{if(B&&H.Pl.alarmPanels&&H.Pl.alarmPanels.length){const A=alrOf(H);
      // the alarm just shut off: the net goes down; any runner on his way stops
      if(A.wasAlarm&&!B.alarm&&B.alarmOff){A.netUntil=W.t+alrNetDur(H);for(const id in A.rooms){const C=A.rooms[id];if(C.runner&&C.runner.alrRun)alrStop(H,C.runner,false);C.runner=null;C.t0=null;alrFx(H,'netdown',{room:id,panel:C.q})}bdSay(B,`Alarm net down for ${Math.round(A.netUntil-W.t)} s`)}
      A.wasAlarm=!!B.alarm;
      if(A.netUntil&&W.t>=A.netUntil){A.netUntil=0;for(const id in A.rooms){const C=A.rooms[id];C.t0=null;if(!C.dead)alrFx(H,'netup',{room:id,panel:C.q})}bdSay(B,'The alarm net is back up')}}}catch(e){lrErr(e)}
  return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o.apply(this,arguments);try{if(alrNetDown(H)&&!H.panel){const s=Math.ceil(H.alr.netUntil-W.t);c.textAlign='center';c.font=`700 13px ${SF}`;c.fillStyle='rgba(127,227,160,.95)';c.fillText(`ALARM NET DOWN ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`,VW/2,182)}}catch(e){}return r}}
// co-op: the guests see the same timer (the host's net, with the snapshot)
{const o=bdcSnap;bdcSnap=function(H,M){const m=o.apply(this,arguments);try{if(alrNetDown(H))m.anet=bdcR(H.alr.netUntil-W.t,10)}catch(e){}return m}}
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{H.alr=H.alr||{rooms:{}};H.alr.netUntil=m.anet?W.t+m.anet:0}catch(e){}return r}}
