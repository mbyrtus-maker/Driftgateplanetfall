//@src 460_planetwar.js
// ============================================================ Planetfall stage 4: taking planets (24 Nov 2026)
// The design: "First you have to assault the gate, either shut it down with enough damage or send assault troops to it to take
// it over. ... ground combat is an abstract system run by supplies and numbers. Bombardment once the gate is down can commence."
// The user's stage 4 answers: air support as a job — "if you're hired by the defending power, the attacking power, or the
// rebellion you get a mission on the job board to take out a number of targets on the surface. And the rest of ground combat
// is abstracted." "Colonies supply troops as well as crew now."
//
//  - Every planet's gate has hit points (more for a bigger colony). A power whose forces hold the planet's system (its station)
//    besieges a hostile power's colony: the gate wears down. Your shots on the gate count too (you're attacking its holder).
//  - At 40% a side with troops can storm the gate and take it (it then scans for that side). At zero it goes dark for 20 minutes:
//    no scans, no defence fighters, anyone passes, and the attacker may bombard.
//  - Ground war: the colony has one drop zone per stage (Outpost 1 ... Metropolis 4). Each zone's strength is troops x supply x
//    fortification; both sides lose troops to the other's strength every ten seconds. Holding all zones (all but one from City
//    up) takes the colony. Troops eat Food and Med Supplies (attacker: from what it landed; defender: from the colony store);
//    short of them they fight at half strength.
//  - Troops: Town and bigger colonies raise companies for their owner (about 1.5, 3 and 5 an hour), at a little population.
//    Your own colonies keep theirs for you to load at the spaceport; a power's colony sells its to pilots sworn to it.
//  - Rebellion: a colony with unrest over 75% for ten minutes rises; the rebels fight its owner for the zones, and a win makes
//    it an independent colony under the Freeport Compact.
//  - Bombardment (gate dark, attacker in orbit): forts fall, defenders and population die, rigs are wrecked, unrest climbs;
//    every other power thinks less of whoever does it. You bombard with F near a dark gate when you fight for the attacker.
//  - Air support: a war's sides post jobs (the attacker and defender at their stations, rebels at freeports and havens): destroy
//    a number of ground targets. On the surface the enemy's AA batteries, armour and bunkers stand at the zones; each one
//    destroyed costs that side a company there. AA batteries shoot back.
//  - A planet system whose station and colony one side holds counts as one and a half systems toward that side's total.
const PW={hp:[900,1600,2500,3600],dark:1200,storm:.4,siege:.002,regen:.004,zoneR:[.0,.35,.4,.45],gar:[3,4,6,8],tr:[0,1.5,3,5],trPop:.05,trCap:40,
  rebU:.75,rebT:600,loss:.005,eat:{food:.6,med:.12},bombK:.3,cool:1800,maxT:6,spawnR:420,aaR:1700,aaDmg:16,buy:260,jobPay:450,jobBase:1000,stormN:2,deployR:700};
// troops are goods (user, 24 Nov 2026: "Troops should be goods now, brought up by colonies"): companies (ITEMS.trp, no ore in them)
// sit in a colony's store where they were raised, ride freighters to their power's home warehouse and out to its wars, and wait in
// orbit (the war's staging store) until they land. Nothing reaches a war or a colony but by freighter, unless it's in the system.
ITEMS.trp={name:'Troops',recipe:{},col:'#e0b28a',troop:1};
const PW_T={keep:[0,2,4,6],ship:4,send:12,low:6,def:8,every:240};
function pwWh(f){return(FAC_IDS.includes(f)&&S.econ.stock[f])||null}
function pwStage(c,w){const W2=w.war;return W2.as.trp||0}
// send troops from a power's home to a war's staging store (attacker) or a colony's store (defender)
function pwSendTr(f,c,n,att){const wh=pwWh(f),home=FAC_HOME(f);if(!wh||!home||(wh.trp||0)<1)return 0;const key=(att?'pwta:':'pwtd:')+c.sid+':'+f;if(haulBusy(key))return 0;n=Math.min(n,wh.trp);if(n<1)return 0;
  const w=pwOf(c.sid);if(home===c.sid){inv.take(wh,'trp',n);if(att&&w.war)inv.add(w.war.as,'trp',n);else inv.add(c.store,'trp',n);return n}if(!phPath(home,c.sid))return 0;
  inv.take(wh,'trp',n);const t=haulSend(f,home,c.sid,{trp:n},key,'troops');if(!t){inv.add(wh,'trp',n);return 0}if(att)t.pwSup=c.sid;else t.colId=c.id;return n}
function pwOf(sid){if(!PLANETS[sid])return null;S.pw=S.pw||{};let w=S.pw[sid];if(!w){const c=coOf(sid),mx=PW.hp[c?c.stage:0];w=S.pw[sid]={hp:mx,max:mx,dark:0,holder:null,war:null,cool:0}}return w}
function pwDark(sid){const w=S.pw&&S.pw[sid];return!!(w&&w.dark>S.T)}
function pwSideName(s){return s==='rebels'?'the rebels':s==='player'?'you':sideName(s)}
// the gate's holder: a dark gate belongs to nobody; a stormed gate to whoever took it
{const o=pfGateOwner;pfGateOwner=function(sid){const w=S&&S.pw&&S.pw[sid];if(w){if(w.dark>S.T)return null;if(w.holder)return FAC_IDS.includes(w.holder)?w.holder:null}return o.apply(this,arguments)}}
// ---- troops from colonies
function pwTroopTick(c){if(c.stage<1)return;c.tAcc=(c.tAcc||0)+PW.tr[c.stage]*coH()*(1-c.unrest*.5);if(c.tAcc<1)return;c.tAcc-=1;c.pop=Math.max(.5,c.pop-PW.trPop);
  if((c.store.trp||0)<PW.trCap)inv.add(c.store,'trp',1)}
function pwTroopShip(c){const f=c.owner;if(!FAC_IDS.includes(f))return;const w=S.pw&&S.pw[c.sid];if(w&&w.war)return;const n=(c.store.trp||0)-PW_T.keep[c.stage];if(n<PW_T.ship||FAC_HOME(f)===c.sid&&!pwWh(f))return;
  const key='trh:'+c.id;if(haulBusy(key))return;if(FAC_HOME(f)===c.sid){inv.add(pwWh(f),'trp',inv.take(c.store,'trp',n));return}if(!phPath(c.sid,FAC_HOME(f)))return;inv.take(c.store,'trp',n);if(!haulSend(f,c.sid,FAC_HOME(f),{trp:n},key,'troops'))inv.add(c.store,'trp',n)}
function pwCap(){const p=W&&W.player;return p?Math.max(1,Math.floor((p.st.cargo||10)/15)):1}
// ---- wars
function pwZones(c){const n=c.stage+1,R=CO_R[c.stage]*PW.zoneR[c.stage],Z=[];for(let i=0;i<n;i++){const a=i/n*TAU+(c.id*.7)%TAU,x=n===1?c.x+300:c.x+Math.cos(a)*R,z=n===1?c.z:c.z+Math.sin(a)*R;Z.push({x,z,a:0,d:PW.gar[c.stage],own:'d'})}return Z}
function pwStart(c,att,ph){const w=pwOf(c.sid);if(w.war)return w.war;const def=c.owner;w.war={att,def,ph,t0:S.T,z:pwZones(c),as:{},fort:0,lastHit:S.T,bombN:0};
  if(FAC_IDS.includes(def)||def==='player'){const n=inv.take(c.store,'trp',def==='player'?c.stage*3+2:c.stage*2+1);for(let i=0;i<n;i++)w.war.z[i%w.war.z.length].d+=1}
  if(FAC_IDS.includes(att))pwSendTr(att,c,PW_T.send,true);
  feed(att==='rebels'?`⚑ Rebellion on ${PLANETS[c.sid].name}: ${c.name} has risen against ${pwSideName(def)}.`:ph==='siege'?`⚔ ${pwSideName(att)} ${att==='player'?'are':'is'} besieging the gate of ${PLANETS[c.sid].name} (${c.name}, held by ${pwSideName(def)}).`:`⚔ ${pwSideName(att)} landed on ${PLANETS[c.sid].name}.`,def==='player'||att==='player'?'bad':'warn');
  if(ph==='ground')pwLand(c,w);return w.war}
function pwEnd(c,w,why,kind){feed(why,kind||'info');try{if(w.war&&w.war.as&&Object.keys(w.war.as).some(k=>w.war.as[k]>0))pwWithdraw(c,w.war)}catch(e){console.error(e)}w.war=null;   /* (4 Dec 2026) a lifted siege's staged supplies go home (they were dropped: the ledger drift in medicine and food) */
  w.cool=S.T+PW.cool;const P=S.player;if(P.pwm&&P.pwm.sid===c.sid){feed(`Air support on ${PLANETS[c.sid].name} is over: the fighting has stopped.`,'info');P.pwm=null}}
// the attacker lands its troops and supplies (a power from its pool and its warehouse)
function pwLand(c,w){const W2=w.war,A=W2.att;W2.tg=S.T;if(FAC_IDS.includes(A)){const n=inv.take(W2.as,'trp',W2.z.length*5);if(n>0){for(let i=0;i<n;i++)W2.z[i%W2.z.length].a+=1}
    const st=S.econ.stock[A]||{},load={};for(const k of['food','med']){const q=Math.min(st[k]||0,Math.ceil(n*(k==='food'?3:1)));if(q>0)load[k]=inv.take(st,k,q)}
    if(Object.keys(load).length){if(FAC_HOME(A)===c.sid)inv.addAll(W2.as,load);else{const t=phPath(FAC_HOME(A),c.sid)&&haulSend(A,FAC_HOME(A),c.sid,load,'pws:'+c.sid+':'+S.nextId,'war supplies');if(t)t.pwSup=c.sid;else inv.addAll(st,load)}}}
  else if(A==='rebels'){const n=Math.max(2,Math.round(c.pop*.05));for(let i=0;i<n;i++)W2.z[i%W2.z.length].a+=1;const q=Math.min(c.store.food||0,Math.ceil(n*2));if(q>0)W2.as.food=(W2.as.food||0)+inv.take(c.store,'food',q)}}
function pwSup(st,need){let k=1;if((st.food||0)<1)k*=.5;if(need&&(st.med||0)<1)k*=.8;return k}
function pwEat(st,acc,troops,key){for(const k of['food','med']){acc[k]=(acc[k]||0)+troops*PW.eat[k]*coH();const n=Math.floor(acc[k]);if(n>0){const g=Math.min(n,st[k]||0);if(g>0)coBurn(st,k,g);acc[k]-=n}}}
function pwTick(c){const w=pwOf(c.sid);if(w.max!==PW.hp[c.stage]){const f=w.hp/w.max;w.max=PW.hp[c.stage];w.hp=w.max*f}const R=S.stations[c.sid];
  if(!w.war){if(w.hp<w.max&&w.dark<=S.T&&!(typeof crpBroodHolds==='function'&&crpBroodHolds(c.sid)))w.hp=Math.min(w.max,w.hp+w.max*PW.regen);if(w.dark&&w.dark<=S.T&&w.dark>0){w.dark=0;w.hp=Math.max(w.hp,w.max*.3);feed(`The gate of ${PLANETS[c.sid].name} is back online.`,'info')}
    if(w.cool>S.T)return;
    // rebellion
    if(c.unrest>=PW.rebU&&c.owner!=='neutral'){c.rebT=(c.rebT||0)+10;if(c.rebT>=PW.rebT){c.rebT=0;pwStart(c,'rebels','ground')}}else c.rebT=0;
    // a power holding the system besieges a hostile power's colony
    if(R&&FAC_IDS.includes(R.owner)&&R.owner!==coSide(c.owner)&&hostile(R.owner,coSide(c.owner))&&c.owner!=='neutral'&&Math.random()<.08)pwStart(c,R.owner,'siege');
    return}
  const W2=w.war,A=W2.att,D=W2.def;
  if(W2.ph==='siege'){
    const holds=FAC_IDS.includes(A)&&R&&R.owner===A;
    if(holds)w.hp-=w.max*PW.siege*(1+Math.min(1,pwStage(c,w)/20))*(typeof ccGuardK==='function'?ccGuardK(c):1);
    else if(A==='player'||!FAC_IDS.includes(A)){if(S.T-W2.lastHit>600){pwEnd(c,w,`The assault on the gate of ${PLANETS[c.sid].name} has petered out.`);return}}
    else{pwEnd(c,w,`${sideName(A)} lifted the siege of ${PLANETS[c.sid].name}.`);return}
    if(holds&&pwStage(c,w)<PW_T.low&&S.T>=(W2.trT||0)){W2.trT=S.T+PW_T.every;pwSendTr(A,c,PW_T.send,true)}
    // storm the gate with troops, or wait for it to go dark
    if(holds&&w.hp<w.max*PW.storm&&pwStage(c,w)>=PW.stormN+4&&Math.random()<.25){inv.take(W2.as,'trp',PW.stormN);w.holder=A;W2.ph='ground';feed(`⚔ ${sideName(A)} troops stormed the gate of ${PLANETS[c.sid].name}: it scans for ${sideName(A)} now.`,'warn');pwLand(c,w)}
    else if(w.hp<=0){w.hp=0;w.dark=S.T+PW.dark;w.holder=null;W2.ph='ground';feed(`⚠ The gate of ${PLANETS[c.sid].name} has gone dark: the planet is open.`,'warn');pwLand(c,w)}
    return}
  // ---- the ground war
  const Z=W2.z,aT=Z.reduce((s,z)=>s+z.a,0),dT=Z.reduce((s,z)=>s+z.d,0);
  const sa=pwSup(W2.as,true),sd=pwSup(c.store,c.stage>=1),fk=1+.15*c.stage*(1-W2.fort);
  pwEat(W2.as,W2.aAcc=W2.aAcc||{},aT);pwEat(c.store,W2.dAcc=W2.dAcc||{},dT);
  for(const z of Z){if(z.a<=0||z.d<=0)continue;const A0=z.a*sa,D0=z.d*sd*fk;z.a=Math.max(0,z.a-D0*PW.loss*(.7+Math.random()*.6));z.d=Math.max(0,z.d-A0*PW.loss*(.7+Math.random()*.6));
    if(z.d<.05){z.d=0;z.own='a';if(S.player.sector===c.sid||c.owner==='player'||A==='player')feed(`${pwSideName(A)} took a drop zone on ${PLANETS[c.sid].name}.`,c.owner==='player'?'bad':'info')}}
  for(const z of Z)if(z.own==='a'&&z.d>0&&z.a<=0)z.own='d';
  // reinforcements, every minute: through a dark gate both sides may land; a stormed gate lets only its holder through
  if(((S.T/10)|0)%6===0){const open=w.dark>S.T;
    if(FAC_IDS.includes(A)&&(open||w.holder===A)&&pwStage(c,w)>0){const z=Z.filter(z=>z.own!=='a'||z.d>0).sort((u,v)=>u.a-v.a)[0]||Z[0];z.a+=inv.take(W2.as,'trp',2)}
    if((FAC_IDS.includes(D)||D==='player')&&(open||w.holder===D||!w.holder||D==='player')&&(c.store.trp||0)>0){const z=Z.filter(z=>z.own==='d').sort((u,v)=>u.d-v.d)[0];if(z)z.d+=inv.take(c.store,'trp',2)}
    if(FAC_IDS.includes(A)&&pwStage(c,w)<PW_T.low&&S.T>=(W2.trT||0)){W2.trT=S.T+PW_T.every;pwSendTr(A,c,PW_T.send,true)}
    if(FAC_IDS.includes(D)&&(c.store.trp||0)<PW_T.low&&S.T>=(W2.tdT||0)){W2.tdT=S.T+PW_T.every;pwSendTr(D,c,PW_T.def,false)}}
  // bombardment by a power through a dark gate
  if(FAC_IDS.includes(A)&&w.dark>S.T&&Math.random()<PW.bombK)pwBomb(c,w,A,.05);
  // the outcome
  const own=Z.filter(z=>z.own==='a').length,need=Z.length<=2?Z.length:Z.length-1;
  if(own>=need){const was=c.owner,nw=A==='rebels'?'neutral':A;c.owner=nw;c.unrest=.3;c.route=null;w.holder=FAC_IDS.includes(nw)?nw:null;w.hp=Math.max(w.hp,w.max*.4);
    pwEnd(c,w,`⚑ ${c.name} on ${PLANETS[c.sid].name} has fallen to ${pwSideName(A)} (from ${pwSideName(was)}).`,was==='player'?'bad':A==='player'?'good':'warn');
    const rest=Z.reduce((s,z)=>s+z.a,0)|0;if(rest>0)inv.add(c.store,'trp',rest);
    for(const k in W2.as)if(W2.as[k]>0)inv.add(c.store,k,W2.as[k]);W2.as={};return}
  // an attack with nobody on the ground fails, after ten minutes' grace to land (you may still be on your way down)
  if(aT<.05&&S.T-(W2.tg||0)>600&&!((FAC_IDS.includes(A)&&(w.dark>S.T||w.holder===A)&&(pwStage(c,w)>0||haulBusy('pwta:'+c.sid+':'+A))))){pwWithdraw(c,W2);if(w.holder===A)w.holder=null;
    pwEnd(c,w,`${c.name} on ${PLANETS[c.sid].name} held: the ${A==='rebels'?'rebellion was put down':pwSideName(A)+' assault failed'}.`,c.owner==='player'?'good':'info');if(A==='rebels')c.unrest=Math.max(.3,c.unrest-.3)}}
// a failed attacker's staged troops and supplies go home by freighter (a power), or stay in the system (rebels, you)
function pwWithdraw(c,W2){const A=W2.att,L={};for(const k in W2.as)if(W2.as[k]>0)L[k]=W2.as[k];W2.as={};if(!Object.keys(L).length)return;
  if(FAC_IDS.includes(A)&&FAC_HOME(A)!==c.sid&&phPath(c.sid,FAC_HOME(A))&&haulSend(A,c.sid,FAC_HOME(A),L,'pwback:'+c.sid+':'+S.nextId,'withdrawal'))return;
  if(FAC_IDS.includes(A)&&FAC_HOME(A)===c.sid){inv.addAll(pwWh(A),L);return}inv.addAll(c.store,L)}
function pwBomb(c,w,by,k){const W2=w.war;if(!W2)return;W2.fort=Math.min(.8,W2.fort+k);for(const z of W2.z)z.d*=1-k*.6;c.pop=Math.max(.5,c.pop*(1-k*.1));c.unrest=Math.min(1,c.unrest+k*.3);W2.bombN++;
  for(const R of(S.rigs||[]).slice())if(R.sid===c.sid&&Math.random()<k*.4){prKill(R);feed(`A rig on ${PLANETS[c.sid].name} was wrecked in the bombardment.`,'warn')}
  if(W2.bombN===1)feed(`☄ ${pwSideName(by)} ${by==='player'?'are':'is'} bombarding ${PLANETS[c.sid].name} from orbit.`,'warn')}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.colV){S.pw=S.pw||{};for(const c of(S.cols||[]).slice()){pwTroopTick(c);pwTroopShip(c);pwTick(c)}
  const P=S.player;if(P.pwm&&P.pwm.until<S.T){feed(`The air support job on ${PLANETS[P.pwm.sid].name} has run out of time.`,'info');P.pwm=null}}}catch(e){console.error(e)}return r},'460_planetwar');}
// supplies landed for a war are matter too
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Ground wars']=rawZ();for(const sid in S.pw||{}){const w=S.pw[sid];if(w.war)invVec(w.war.as,L)}for(const e of RAWS)r.tot[e]+=L[e]}catch(e){console.error(e)}return r},'460_planetwar');}
// a planet system held whole (station and colony) counts one and a half
{const o=controlCounts;controlCounts=function(){const n=o.apply(this,arguments);try{for(const c of S.cols||[]){let so=sectorOwner(c.sid),co=c.owner;if(so==='player')so=S.player.sworn||(S.player.decl?'player':null);if(co==='player')co=S.player.sworn||(S.player.decl?'player':null);if(so&&so===co&&n[so]!=null)n[so]+=.5}}catch(e){}return n}}
// ---- you in the war: which side, troops, the gate
function pwMine(sid){const w=S.pw&&S.pw[sid],W2=w&&w.war,P=S.player;if(!W2)return null;if(P.pwm&&P.pwm.sid===sid)return P.pwm.side===W2.att?'a':'d';
  if(W2.def==='player'||(P.sworn&&P.sworn===W2.def))return'd';if(W2.att==='player'||(P.sworn&&P.sworn===W2.att))return'a';return null}
// player shots: the gate (space) and ground targets (surface)
function pwSeg(b,dt,x,y,z,r){const ex=b.x+b.vx*dt,ey=b.y+b.vy*dt,ez=b.z+b.vz*dt,dx=ex-b.x,dy=ey-b.y,dz=ez-b.z,L2=dx*dx+dy*dy+dz*dz||1;const t=clamp(((x-b.x)*dx+(y-b.y)*dy+(z-b.z)*dz)/L2,0,1);return hyp(b.x+dx*t-x,b.y+dy*t-y,b.z+dz*t-z)<r}
{const o=shotsUpdate;shotsUpdate=function(dt){try{if(W&&W.shots&&PLANETS[W.sid]&&!NET.cl)for(let i=W.shots.length-1;i>=0;i--){const b=W.shots[i];if(!(b.src&&b.src.isPlayer))continue;
  if(pfIn(W.player)){const T=W.pwT;if(T)for(const t of T){if(t.hp<=0)continue;if(pwSeg(b,dt,t.x,t.y+t.r*.5,t.z,t.r)){t.hp-=b.dmg;fxSpark&&fxSpark({x:t.x,y:t.y+t.r*.5,z:t.z},'#ffd9a0',8);if(t.hp<=0)pwKill(t);W.shots.splice(i,1);break}}}
  else{const g=pfGeo(W.sid);if(!g||!g.ring)continue;const ex=b.x+b.vx*dt,ey=b.y+b.vy*dt,ez=b.z+b.vz*dt,rx=ex-g.ring.x,ry=ey-g.ring.y,rz=ez-g.ring.z,ax=rx*g.n.x+ry*g.n.y+rz*g.n.z,rr=hyp(rx-ax*g.n.x,ry-ax*g.n.y,rz-ax*g.n.z);
    if(Math.abs(ax)<70&&rr>430&&rr<800){W.shots.splice(i,1);pwGateHit(b.dmg,{x:ex,y:ey,z:ez})}}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
function pwGateHit(dmg,at){const sid=W.sid,c=coOf(sid),w=pwOf(sid);if(!w||w.dark>S.T)return;const P=S.player,hold=pfGateOwner(sid)||(c&&c.owner);fxSpark&&fxSpark(at,'#ffd9a0',10);
  if(c&&c.owner==='player'&&!w.war){flash('That\'s your own colony\'s gate.',true);return}
  w.hp=Math.max(0,w.hp-dmg*.5);if(FAC_IDS.includes(hold))standHit(P,hold,dmg*.02,'planetary gate');
  if(c&&!w.war){const side=P.sworn&&hostile(P.sworn,coSide(c.owner))?P.sworn:'player';pwStart(c,side,'siege')}if(w.war)w.war.lastHit=S.T;
  if(w.hp<=0&&w.war){w.dark=S.T+PW.dark;w.holder=null;w.war.ph='ground';feed(`⚠ You knocked the gate of ${PLANETS[sid].name} dark: the planet is open for 20 minutes.`,'good');pwLand(c,w)}}
// F: storm the gate, bombard, or deploy troops at a drop zone
function pwKey(){const p=W&&W.player,P=S.player,sid=W&&W.sid;if(!p||!PLANETS[sid]||P.docked||W.dead||NET.cl)return false;const c=coOf(sid),w=pwOf(sid);if(!c||!w)return false;
  if(!pfIn(p)){const g=pfGeo(sid),d=hyp(p.x-g.ring.x,p.y-g.ring.y,p.z-g.ring.z);if(d>2500)return false;const W2=w.war,side=pwMine(sid);
    if(W2&&side==='a'&&w.dark>S.T){if(W.pwBombT&&W.t-W.pwBombT<20){flash(`Bombardment run in ${Math.ceil(20-(W.t-W.pwBombT))} s.`);return true}W.pwBombT=W.t;pwBomb(c,w,'player',.1);for(const f of FAC_IDS)standHit(P,f,f===coSide(c.owner)?12:4,'planet (bombardment)');flash(`Bombardment run on ${PLANETS[sid].name}: forts and defenders hit. Every power will remember it.`);fxBoom&&fxBoom({x:g.ring.x+g.n.x*900,y:g.ring.y+g.n.y*900,z:g.ring.z+g.n.z*900},60,'#ffb070');return true}
    if((P.troops||0)>0&&d<1300){if(w.dark>S.T){flash('The gate is dark: fly through and land your troops at a drop zone instead.',true);return true}if(w.hp>w.max*PW.storm){flash(`The gate's defences are too strong to storm (${Math.round(w.hp/w.max*100)}%). Wear it under ${PW.storm*100}% first.`,true);return true}
      if(P.troops<PW.stormN){flash(`Storming the gate takes ${PW.stormN} companies.`,true);return true}const side2=P.sworn&&hostile(P.sworn,coSide(c.owner))?P.sworn:'player';P.troops-=PW.stormN;w.holder=FAC_IDS.includes(side2)?side2:null;
      if(!w.war)pwStart(c,side2,'ground');else{w.war.ph='ground'}feed(`⚔ Your troops stormed the gate of ${PLANETS[sid].name}.${w.holder?' It scans for '+sideName(w.holder)+' now.':' It lets anyone through now.'}`,'good');return true}
    return false}
  const W2=w.war;if(!W2||W2.ph!=='ground')return false;const side=pwMine(sid);let best=null,bd=1e9;for(const z of W2.z){const d=hyp(z.x-p.x,z.z-p.z);if(d<bd){bd=d;best=z}}if(!best||bd>PW.deployR)return false;
  if(!side){flash('You fight for neither side here: take a job from one of them first.',true);return true}if(!(P.troops>0)&&!(P.cargo.food>0)&&!(P.cargo.med>0)){flash('No troops or supplies aboard to land here.',true);return true}
  if(!p.landed&&pfAgl(p)>80){flash('Set down at the drop zone to land troops and supplies.',true);return true}
  const n=P.troops||0;if(side==='a')best.a+=n;else best.d+=n;P.troops=0;const st=side==='a'?W2.as:c.store;let sup=0;for(const k of['food','med']){const q=P.cargo[k]||0;if(q>0){inv.add(st,k,inv.take(P.cargo,k,q));sup+=q}}
  if(side==='a'&&best.d<=0)best.own='a';feed(`You landed ${n} compan${n===1?'y':'ies'}${sup?` and ${sup} t of supplies`:''} at a drop zone on ${PLANETS[sid].name} for ${pwSideName(side==='a'?W2.att:W2.def)}.`,'good');save();return true}
{const o=prKey;prKey=function(){try{if(pwKey())return true}catch(e){console.error(e)}return o.apply(this,arguments)}}
addEventListener('keydown',e=>{try{if(e.repeat||!S||!W||!W.player)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;if(!$('dock').hidden)return;
  if(e.code!==keyPh('act'))return;if(pfIn(W.player)||!PLANETS[W.sid])return;if(pwKey()){e.preventDefault();e.stopImmediatePropagation()}}catch(err){console.error(err)}},true);
// ---- troops at the spaceport
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{const mine=c.owner==='player',pool=c.store.trp||0,cap=pwCap(),ally=FAC_IDS.includes(c.owner)&&P.sworn===c.owner;
  const w=S.pw&&S.pw[c.sid],W2=w&&w.war;let x=`<div class="rt" style="margin-top:12px"><span>Troops</span><span class="rv">${P.troops||0} aboard · room for ${cap}</span></div>`;
  if(c.stage<1)x+=`<div class="note" style="margin:4px 0">An Outpost is too small to raise troops: from Town up a colony raises companies for its owner.</div>`;
  else if(mine)x+=`<div class="note" style="margin:4px 0">${c.name} has ${pool} compan${pool===1?'y':'ies'} ready (it raises about ${PW.tr[c.stage]} an hour). Troops storm gates (F near a weakened gate, ${PW.stormN} companies) and fight at drop zones (F, landed at the zone).</div><div class="act"><button class="btn sm pri" data-act="pwt" data-arg="load" ${pool>0&&(P.troops||0)<cap?'':'disabled'}>Load troops</button>${(P.troops||0)>0?'<button class="btn sm" data-act="pwt" data-arg="drop">Put troops ashore</button>':''}</div>`;
  else if(ally)x+=`<div class="note" style="margin:4px 0">${esc(sideName(c.owner))} has ${pool} compan${pool===1?'y':'ies'} to spare for its sworn pilots, at ${PW.buy} cr each.</div><div class="act"><button class="btn sm" data-act="pwt" data-arg="buy" ${pool>0&&(P.troops||0)<cap&&P.credits>=PW.buy?'':'disabled'}>Hire a company · ${PW.buy} cr</button></div>`;
  else if(c.stage>=1)x+=`<div class="note" style="margin:4px 0">Its troops serve ${esc(pwSideName(c.owner))}; only pilots sworn to it can hire them.</div>`;
  if(W2)x+=pwWarHtml(c,w);return h.replace(/<\/div>$/,x+'</div>')}catch(e){console.error(e)}return h}}
function pwWarHtml(c,w){const W2=w.war;let h=`<div class="rt" style="margin-top:12px"><span>War: ${esc(pwSideName(W2.att))} against ${esc(pwSideName(W2.def))}</span><span class="rv">${W2.ph==='siege'?'siege of the gate':'ground war'}</span></div><div class="note" style="margin:4px 0">Gate ${w.dark>S.T?'DARK ('+Math.ceil((w.dark-S.T)/60)+' min)':Math.round(w.hp/w.max*100)+'%'}${w.holder?' · held by '+esc(pwSideName(w.holder)):''}${W2.fort?` · forts ${Math.round((1-W2.fort)*100)}%`:''}</div>`;
  if(W2.ph==='ground'){h+=`<div class="tblw"><table class="t"><thead><tr><th>Drop zone</th><th class="r">Attackers</th><th class="r">Defenders</th><th>Held by</th></tr></thead><tbody>`;W2.z.forEach((z,i)=>{h+=`<tr><td>Zone ${i+1}</td><td class="r num">${z.a.toFixed(1)}</td><td class="r num">${z.d.toFixed(1)}</td><td>${z.own==='a'?esc(pwSideName(W2.att)):esc(pwSideName(W2.def))}</td></tr>`});h+=`</tbody></table></div>`}return h}
{DOCK_ACT.on(["pwjob","pwt"],o=>function(act,arg){if(act==='pwt'){try{pwTroopAct(arg)}catch(e){console.error(e)}try{renderDock()}catch(e){}return}if(act==='pwjob'){try{pwTake(arg)}catch(e){console.error(e)}try{renderDock()}catch(e){}return}return o.apply(this,arguments)},'460_planetwar');}
function pwTroopAct(a){const P=S.player,c=coById(P.colId);if(!c)return;const cap=pwCap();
  if(a==='load'&&c.owner==='player'){const n=Math.min(c.store.trp||0,cap-(P.troops||0));if(n<=0)return;inv.take(c.store,'trp',n);P.troops=(P.troops||0)+n;dockErr=`✓ ${n} compan${n===1?'y':'ies'} aboard.`}
  else if(a==='drop'&&c.owner==='player'){inv.add(c.store,'trp',P.troops||0);P.troops=0;dockErr='Troops put ashore.'}
  else if(a==='buy'&&P.sworn===c.owner&&(c.store.trp||0)>0&&(P.troops||0)<cap&&P.credits>=PW.buy){inv.take(c.store,'trp',1);P.troops=(P.troops||0)+1;P.credits-=PW.buy;S.econ.treasury[c.owner]=(S.econ.treasury[c.owner]||0)+PW.buy;dockErr=`✓ A ${sideName(c.owner)} company is aboard.`}}
// ---- air support jobs
function pwJobsFor(c){const out=[];if(!c)return out;for(const sid in S.pw||{}){const w=S.pw[sid],W2=w.war;if(!W2||W2.ph!=='ground')continue;const col=coOf(sid);if(!col)continue;
  const sides=[];if(c.owner===W2.att&&c.contracts)sides.push(W2.att);if(c.owner===W2.def&&c.contracts)sides.push(W2.def);if(W2.att==='rebels'&&(c.owner==='neutral'||c.owner==='pirate'||c.haven))sides.push('rebels');
  for(const side of sides){if(side==='player'||W2.att==='player'||W2.def==='player')continue;const foe=side===W2.att?W2.def:W2.att,need=4+col.stage*2;out.push({sid,side,foe,need,pay:PW.jobBase+PW.jobPay*need,col})}}return out}
{JOBS_H.on(null,o=>function(c,P,srcs,hasOrders,hasMis){const out=o.apply(this,arguments);try{for(const j of pwJobsFor(c)){const hop=HOP[P.sector]&&HOP[P.sector][j.sid]!=null?HOP[P.sector][j.sid]:0,on=P.pwm&&P.pwm.sid===j.sid&&P.pwm.side===j.side;
  out.push({id:'pw:'+j.sid+':'+j.side,by:j.side==='rebels'?'neutral':j.side,sid:j.sid,ty:'fight',title:`Air support over ${esc(PLANETS[j.sid].name)}: destroy ${j.need} ${esc(pwSideName(j.foe))} ground targets`,sub:`for ${esc(pwSideName(j.side))} · ${esc(j.col.name)} · ground war`,hops:hop,where:hop?`${hop} jump${hop>1?'s':''}`:'here',payN:j.pay,pay:`${fmt(j.pay)} cr`,
    btn:on?['croute',j.sid,'Set course']:['pwjob',j.sid+':'+j.side,'Take the job'],detail:()=>`<p class="note" style="margin:0 0 8px">${esc(pwSideName(j.side))} wants the ${esc(pwSideName(j.foe))} ground forces at ${esc(j.col.name)} hit from the air: AA batteries, armour and bunkers at the drop zones. Each one you destroy costs them a company there. AA batteries fire back.${FAC_IDS.includes(j.foe)?` ${esc(sideName(j.foe))} will treat you as hostile while the job runs.`:''} Paid on the last kill. One hour.</p>${pwWarHtml(j.col,S.pw[j.sid])}`})}}catch(e){console.error(e)}return out},'460_planetwar');}
function pwTake(arg){const[sid,side]=String(arg).split(':'),P=S.player,c=dockCtx(),j=pwJobsFor(c).find(x=>x.sid===sid&&x.side===side);if(!j)return;P.pwm={sid,side,foe:j.foe,need:j.need,got:0,pay:j.pay,until:S.T+3600};
  if(FAC_IDS.includes(j.foe))(P.aggro||(P.aggro={}))[j.foe]=P.pwm.until;dockErr=`✓ Air support over ${PLANETS[sid].name} for ${pwSideName(side)}: destroy ${j.need} ground targets.`;P.route=sid}
// ---- ground targets on the surface (your job's enemy at the drop zones)
const PW_TY={aa:{n:'AA battery',hp:220,r:20},arm:{n:'Armour',hp:160,r:16},bun:{n:'Bunker',hp:320,r:24}};
function pwTargets(){const P=S.player,m=P.pwm,p=W&&W.player;if(!m||!p||W.sid!==m.sid||!pfIn(p)){W.pwT=null;return}const w=S.pw[m.sid],W2=w&&w.war;if(!W2||W2.ph!=='ground'){W.pwT=null;return}
  const T=W.pwT=(W.pwT||[]).filter(t=>t.hp>0||W.t-t.dead<6),foeA=m.foe===W2.att,alive=T.filter(t=>t.hp>0).length;if(alive>=PW.maxT||W.t-(W.pwSp||0)<2)return;W.pwSp=W.t;
  const zs=W2.z.filter(z=>(foeA?z.a:z.d)>.5);if(!zs.length)return;const z=pick(zs),a=Math.random()*TAU,d=80+Math.random()*PW.spawnR,x=z.x+Math.cos(a)*d,zz=z.z+Math.sin(a)*d,ty=pick(['aa','arm','arm','bun']);
  const g=pfGas(m.sid)?coDeck(m.sid,x,zz):coGround(m.sid,x,zz);T.push({ty,x,y:PF.Y+g,z:zz,hp:PW_TY[ty].hp,r:PW_TY[ty].r,zone:W2.z.indexOf(z),cool:2+Math.random()*2,yaw:Math.random()*TAU})}
function pwKill(t){t.dead=W.t;fxBoom&&fxBoom({x:t.x,y:t.y+t.r*.5,z:t.z},40,'#ffb070');const P=S.player,m=P.pwm;if(!m)return;const w=S.pw[m.sid],W2=w&&w.war;if(W2){const z=W2.z[t.zone];if(z){if(m.foe===W2.att)z.a=Math.max(0,z.a-1);else z.d=Math.max(0,z.d-1)}}
  m.got++;if(m.got>=m.need){const tr=S.econ.treasury,payer=m.side==='rebels'?'neutral':m.side==='player'?null:m.side;let pay=m.pay;if(payer){pay=Math.min(pay,tr[payer]||0);tr[payer]-=pay}P.credits+=pay;if(FAC_IDS.includes(m.side))standWork(P,m.side,8,'air support');
    feed(`✓ Air support over ${PLANETS[m.sid].name} done: ${fmt(pay)} cr from ${pwSideName(m.side)}.`,'good');P.pwm=null}else flash(`${PW_TY[t.ty].n} destroyed · ${m.got}/${m.need}`)}
function pwTargetTick(dt){const T=W.pwT,p=W.player;if(!T||!p)return;const m=S.player.pwm;const side=m&&(m.foe==='rebels'?'pirate':m.foe);
  for(const t of T){if(t.hp<=0||t.ty!=='aa')continue;t.cool-=dt;if(t.cool>0)continue;t.cool=1.2+Math.random()*.8;if(hyp(p.x-t.x,p.y-t.y,p.z-t.z)>PW.aaR||S.player.docked||W.dead)continue;
    try{turretShot({x:t.x,y:t.y+t.r*1.4,z:t.z},p,950,PW.aaDmg,side||'pirate',6)}catch(e){}}
  // the war on the ground: flashes at the contested zones
  const w=S.pw&&S.pw[W.sid],W2=w&&w.war;if(W2&&W2.ph==='ground'&&W.t-(W.pwFx||0)>1.6){W.pwFx=W.t;const zs=W2.z.filter(z=>z.a>0&&z.d>0);if(zs.length){const z=pick(zs),x=z.x+(Math.random()-.5)*600,zz=z.z+(Math.random()-.5)*600,g=pfGas(W.sid)?coDeck(W.sid,x,zz):coGround(W.sid,x,zz);if(hyp(p.x-x,p.z-zz)<9000)fxBoom&&fxBoom({x,y:PF.Y+g+10,z:zz},18+Math.random()*20,Math.random()<.5?'#ffb070':'#ffe2a0')}}}
{const o=playerUpdate;playerUpdate=function(dt){const r=o.apply(this,arguments);try{if(W&&PLANETS[W.sid]&&!NET.cl){pwTargets();pwTargetTick(dt)}}catch(e){console.error(e)}return r}}
function pwMesh(ty){const key='pwt'+ty;if(MESH[key])return MESH[key];const g=new GB(),D=[.3,.32,.3],M=[.42,.44,.4],R=[1,.25,.15];
  if(ty==='aa'){g.set(0,4,0);g.box(22,8,22,D,.03);g.set(0,11,0);g.cyl(7,8,6,10,M,0);for(const s of[-1,1]){g.set(s*3,16,4,qAxis(1,0,0,-.7,q0()));g.box(1.6,1.6,18,D)}g.T=null;g.set(0,15,0);g.box(2,2,2,R,1)}
  else if(ty==='arm'){g.set(0,2.5,0);g.box(9,4,15,M,.03);g.set(0,6,-1);g.box(6,3,7,D);g.set(0,6.5,6);g.box(1,1,9,D);for(const s of[-1,1]){g.set(s*5,1.6,0);g.box(2.4,3.2,16,[.2,.2,.2])}}
  else{g.set(0,0,0);g.sphere(18,6,10,M,0);g.set(0,4,17);g.box(14,3,4,[.1,.1,.1]);g.set(0,18,0);g.box(2,2,2,R,1)}
  return MESH[key]=g.upload()}
const _pwq={x:0,y:0,z:0,w:1};
{const o=pfScene;pfScene=function(){const r=o.apply(this,arguments);try{if(W&&W.pwT&&pfSurf(W.sid)&&cam.y<PF.Y/2){useMesh();for(const t of W.pwT){if(t.hp<=0||!inView(t.x,t.y,t.z,40))continue;mModel(MM,t.x,t.y,t.z,qAxis(0,1,0,t.yaw,_pwq),1.4,1.4,1.4);drawMesh(pwMesh(t.ty),MM)}}}catch(e){console.error(e)}return r}}
// the gate goes grey when dark
const PF_GATE_TINT0=[...PF_GATE_TINT];
{const o=pfScene;pfScene=function(){try{const d=W&&pwDark(W.sid);for(let i=0;i<3;i++)PF_GATE_TINT[i]=d?PF_GATE_TINT0[i]*.38:PF_GATE_TINT0[i]}catch(e){}return o.apply(this,arguments)}}
// ---- HUD: the drop zones and targets on the surface, the gate's state in space
{const o=pfHud;pfHud=function(){const r=o.apply(this,arguments);try{const c0=octx,p=W&&W.player;if(!p||S.player.docked||W.dead||!pfIn(p)||!pfSurf(W.sid))return r;const w=S.pw&&S.pw[W.sid],W2=w&&w.war;c0.save();
  if(W2&&W2.ph==='ground'){const mine=pwMine(W.sid);W2.z.forEach((z,i)=>{const g=pfGas(W.sid)?coDeck(W.sid,z.x,z.z):coGround(W.sid,z.x,z.z);prMark(c0,z.x,PF.Y+g+40,z.z,z.own==='a'?'rgba(255,120,90,.95)':'rgba(143,216,255,.95)',`Zone ${i+1} · ${z.a.toFixed(0)} vs ${z.d.toFixed(0)}`,10)});
    let near=null,nd=1e9;for(const z of W2.z){const d=hyp(z.x-p.x,z.z-p.z);if(d<nd){nd=d;near=z}}if(near&&nd<PW.deployR&&mine&&((S.player.troops||0)>0||(S.player.cargo.food||0)>0)){c0.font='600 12px "JetBrains Mono",monospace';c0.textAlign='left';c0.fillStyle='rgba(127,227,160,.95)';c0.fillText(`${kb('mine')}: land troops and supplies at this zone`,VW/2+150,VH/2+126)}}
  for(const t of W.pwT||[])if(t.hp>0)prMark(c0,t.x,t.y+t.r*2,t.z,'rgba(255,90,70,.95)',`${PW_TY[t.ty].n}`,7);
  const m=S.player.pwm;if(m&&m.sid===W.sid){c0.font='600 13px "JetBrains Mono",monospace';c0.textAlign='center';c0.fillStyle='rgba(255,180,120,.95)';c0.fillText(`AIR SUPPORT · ${m.got}/${m.need} targets`,VW/2,70)}c0.restore()}catch(e){console.error(e)}return r}}
{const o=drawOverlay;drawOverlay=function(){const r=o.apply(this,arguments);try{if(!S)return r;const p=W&&W.player;if(!p||!PLANETS[W.sid]||S.player.docked||W.dead||pfIn(p))return r;const w=S.pw&&S.pw[W.sid];if(!w)return r;const c0=octx,g=pfGeo(W.sid),d=hyp(p.x-g.ring.x,p.y-g.ring.y,p.z-g.ring.z);
  if(!w.war&&w.hp>=w.max&&!(w.dark>S.T))return r;c0.save();c0.font='600 13px "JetBrains Mono",monospace';c0.textAlign='center';c0.fillStyle=w.dark>S.T?'rgba(255,150,90,.95)':'rgba(236,228,207,.92)';
  const txt=w.dark>S.T?`PLANETARY GATE DARK · ${Math.ceil((w.dark-S.T)/60)} MIN`:`PLANETARY GATE ${Math.round(w.hp/w.max*100)}%${w.holder?' · held by '+pwSideName(w.holder):''}`;c0.fillText(txt,VW/2,70);
  const P=S.player,side=pwMine(W.sid);let hint='';if(d<2500){if(w.dark>S.T&&side==='a')hint=`${kb('act')}: bombardment run`;else if((P.troops||0)>=PW.stormN&&w.hp<=w.max*PW.storm&&!(w.dark>S.T)&&d<1300)hint=`${kb('act')}: storm the gate with ${PW.stormN} companies`}
  if(hint){c0.fillStyle='rgba(127,227,160,.95)';c0.fillText(hint,VW/2,90)}c0.restore()}catch(e){console.error(e)}return r}}
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{const w=S.pw&&S.pw[mapSel],el=$('mapSide');if(w&&w.war&&el){const W2=w.war,t=`⚔ ${pwSideName(W2.att)} against ${pwSideName(W2.def)}: ${W2.ph==='siege'?'siege, gate '+Math.round(w.hp/w.max*100)+'%':'ground war, '+W2.z.filter(z=>z.own==='a').length+' of '+W2.z.length+' zones taken'}${w.dark>S.T?' · gate dark':''}`;
  const nt=[...el.querySelectorAll('.note')].find(n=>/^Planet:/.test(n.textContent));if(nt)nt.insertAdjacentHTML('afterend',`<div class="note" style="margin:0 0 8px;color:#ffb070">${esc(t)}</div>`)}}catch(e){}return r}}
// independent colonies (rebels' wins) are supplied by the Compact from the nearest freeport
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.colV)for(const c of S.cols||[])if(c.owner==='neutral'&&Math.random()<.1){const fps=Object.keys(S.stations).filter(k=>S.stations[k].owner==='neutral'&&S.stations[k].stock);if(!fps.length)continue;
  const sid=fps.sort((a,b)=>(HOP[a]&&HOP[a][c.sid]||99)-(HOP[b]&&HOP[b][c.sid]||99))[0],st=S.stations[sid].stock;if(haulBusy('col:'+c.id)||!trPath(sid,c.sid))continue;if(!coNeeds(c).some(k=>coHours(c,k)<2))continue;
  const load=coWant(c,6,st);if(Object.keys(load).length){for(const k in load)inv.take(st,k,load[k]);const t=haulSend('neutral',sid,c.sid,load,'col:'+c.id,'colony supplies');if(t)t.colId=c.id;else inv.addAll(st,load)}}}catch(e){console.error(e)}return r},'460_planetwar');}
// old saves: the troop pools become companies in the home warehouses, a colony's own in its store
{const o=migrate;migrate=function(){const r=o.apply(this,arguments);try{if(S&&S.trp&&!S.trpV){for(const f in S.trp){const wh=pwWh(f);if(wh&&S.trp[f]>0)inv.add(wh,'trp',Math.floor(S.trp[f]))}for(const c of S.cols||[])if(c.troops>0){inv.add(c.store,'trp',c.troops);c.troops=0}S.trpV=1}}catch(e){console.error(e)}return r}}
