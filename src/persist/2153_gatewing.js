//@src persist/2153_gatewing.js
// ==== A planetary gate holds six fighters of its own (Matt, 30 Dec 2026: "A planetary gate should be able to hold 6 fighters as well
// which should be responsible for gate skippers, scanning/smuggling, and protection"; persistent test copy only)
// Before: a power's gate made three fighters from nothing for a pilot it refused, and on the galaxy server never even that: the gate's
// scan ran only on the pilot's own screen, whose fighters never launch (pfGateLaunch stops on a guest). A pilot's own gate had nothing.
// Now:
//  - The wing: a held gate over a world with a colony has GWG.cap fighters (S.pw[sid].gf.n in the bays). They are free: they come with the
//    colony and are replaced for nothing (Matt, the same day: "These fighters are free they come with the colony and are freely
//    replenished", an exception to the economy rule). They carry no goods, so a destroyed one leaves no salvage and the ledger never
//    counts them. A lost one is replaced after GWG.refill s, one at a time (Matt: "Give them a slight delay so you aren't spammed with
//    them constantly"). A gate that goes dark, changes hands or falls to the Brood loses its wing and fills up again the same way.
//  - Pickets: with a pilot in the system, GWG.picket of them fly before the ring. A power's pickets are patrols like any other, so they
//    also do its customs scans.
//  - Scanning: gate control now scans each pilot on the server. Contraband (or a pilot who is wanted) at a power's gate brings the usual
//    customs stop there (bribe, surrender or run; hidden containers and Smuggling Bays count). At a pilot's gate, outsiders carrying
//    contraband are told to turn back; the owner's company and faction pass. The Compact's gates scan nobody.
//  - Gate skippers: whoever goes through the ring refused, or in the middle of a stop, or runs from one, has the whole wing after them,
//    through the ring and over the surface, for GWG.chase s or until they lose it behind the terrain, leave or dock.
//  - Protection: the wing goes for anything hostile near the ring or the colony: Brood, Unbound, outlaws, enemies of the holder. Out of
//    sight a wing slows a siege of its gate and loses fighters to it, counts as guards against the Brood's raids (three or more), and may
//    catch an Unbound contraband freighter bound for a hidden market: its goods go to the colony's store.
const GWG={cap:6,picket:2,refill:180,near:3600,col:3500,chase:150,far:12000,calm:15,gap:1.1,lost:12,siege:.05,siegeLoss:.004,raidMin:3,seize:.06,stop:SM.scanT};
let GWG_RAW=0;
function gwgOn(){return !!S&&S.glen==='persist'&&!NET.cl&&!S.training}
function gwgErr(e){if(!GWG.err)GWG.err=console.error(e)||1}
// whose wing it is: {side, pid, k}, or null for a gate with no colony below, a dark gate, the Brood's or nobody's
function gwgHolder(sid){if(!PLANETS[sid]||!coOf(sid)||pfBroodGate(sid)||pwDark(sid))return null;const f=pfGateOwner(sid);if(f)return{side:f,k:f};
  const R=S.stations[sid],c=coOf(sid);for(const o of[R,c])if(o&&o.owner==='player')return{side:'player',pid:o.pid||'me',k:'p:'+(o.pid||'me')};
  if((R&&R.owner==='neutral')||(c&&c.owner==='neutral'))return{side:'neutral',k:'neutral'};return null}
function gwgOf(sid){const w=pwOf(sid);return w&&(w.gf||(w.gf={n:GWG.cap,out:0}))}
function gwgOut(sid){const w=WORLDS[sid];return w?w.ents.filter(e=>e.gwg===sid&&e.alive):[]}
function gwgHas(sid){const G=S.pw&&S.pw[sid]&&S.pw[sid].gf;return G?G.n+(G.out||0):0}
function gwgSame(o,H){return !!o&&(H.side==='player'?o.owner==='player'&&(o.pid||'me')===H.pid:o.owner===H.side)}
// ---- replacing lost fighters: one every GWG.refill s, the clock starting when the wing is first short
function gwgFill(G){if(G.n+G.out>=GWG.cap){G.nx=null;return}if(G.nx==null){G.nx=S.T+GWG.refill;return}if(S.T<G.nx)return;G.n++;G.nx=G.n+G.out<GWG.cap?S.T+GWG.refill:null}
function gwgTick(){if(!gwgOn())return;for(const sid in PLANETS){if(!DEF[sid]||!S.sectors[sid])continue;const H=gwgHolder(sid),w=S.pw&&S.pw[sid];
    if(!H){if(w&&w.gf){if(coOf(sid)){w.gf.n=0;w.gf.nx=null;w.gf.k=null}else delete w.gf}continue}
    const G=gwgOf(sid);G.out=gwgOut(sid).length;if(G.k&&G.k!==H.k){G.n=0;G.nx=null}G.k=H.k;
    if(w&&w.war&&w.war.ph==='siege'&&!WORLDS[sid]&&G.n&&Math.random()<GWG.siegeLoss*10)G.n--;
    gwgFill(G)}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{gwgTick()}catch(e){gwgErr(e)}return r},'2153_gatewing');}
// ---- out of sight
{const o=ccGuardK;ccGuardK=function(c){const k=o.apply(this,arguments);try{if(c&&gwgOn())return k*(1-GWG.siege*Math.min(GWG.cap,gwgHas(c.sid)))}catch(e){gwgErr(e)}return k}}
{const o=loyGuards;loyGuards=function(c){return o.apply(this,arguments)||!!(c&&gwgOn()&&gwgHas(c.sid)>=GWG.raidMin&&gwgSame(c,gwgHolder(c.sid)||{}))}}
{const o=haulArrive;haulArrive=function(t){try{if(t&&t.hmSid&&gwgOn()){const sid=t.hmSid,H=gwgHolder(sid),c=coOf(sid);
  if(H&&H.side!=='neutral'&&gwgSame(c,H)&&Math.random()<GWG.seize*gwgHas(sid)){cvEnd(t,true);inv.addAll(c.store,t.load);t.load={};
    if(H.pid)keyFeed(H.pid,`Your gate fighters over ${PLANETS[sid].name} caught an Unbound contraband freighter. Its goods are in ${c.name}'s store.`,'good');return}}}catch(e){gwgErr(e)}return o.apply(this,arguments)}}
// ---- in an open system
function gwgName(H){return H.side==='player'?((lairOwner({pid:H.pid})||{}).co||{}).name||'The colony':H.side==='neutral'?'Compact':FACTIONS[H.side].short}
function gwgSkips(){return W.gwSk||(W.gwSk=new Map())}
function gwgMates(H,k){return H.side==='player'&&(H.pid===k||(k==='me'||isMe(k))&&isMe(H.pid)||pvpMates(H.pid,pvpK(k)))}
function pvpK(k){return k==='me'?NET.me||'me':k}
function gwgKey(e){return e.isPlayer?'me':e.rp}
function gwgPilotOut(e){return e.alive&&(e.isPlayer?W===LW&&!S.player.docked&&!W.dead:!!(S.pilots[e.rp]&&!S.pilots[e.rp].docked))}
// a pilot has run the gate: the whole wing goes after them
function gwgSkip(e,P,key,H,why){const M=gwgSkips(),was=M.get(key);M.set(key,{until:S.T+GWG.chase,seen:0});if(H.side!=='player'&&FACTIONS[H.side])(P.aggro||(P.aggro={}))[H.side]=S.T+120;
  if(was&&was.until>S.T)return;const n=gwgHas(W.sid);
  scanSay(key,n?`⚠ ${gwgName(H)} gate control: ${why}. ${n===1?'Its fighter is':`Its ${n} fighters are`} coming after you.`:`⚠ ${gwgName(H)} gate control: ${why}. It has no fighters to send.`,true);
  if(H.pid&&H.pid!==key)keyFeed(H.pid,`⚠ ${P.name||'A pilot'} ran your planetary gate at ${PLANETS[W.sid].name}.${n?' Your gate fighters are after them.':''}`,'warn')}
// what gate control finds on a pilot coming in: {kind, L}
function gwgScan(e,P,H){if(H.side==='neutral')return{kind:'free'};
  if(H.side==='player'){const k=pvpKey(e);if(gwgMates(H,k))return{kind:'own'};if(pvpFeud(H.pid,k))return{kind:'hostile'};
    const L=[];for(const k in P.cargo)if(P.cargo[k]>0&&((ITEMS[k]||{}).cash||k==='hmkit'))L.push({k,n:P.cargo[k]});if(!L.length)return{kind:'clear'};
    return gwgMask(P,2)?{kind:'masked'}:{kind:'turn',L}}
  const f=H.side;if(P.sworn===f)return{kind:'clear'};GWG_RAW++;try{if(e.isPlayer?hostile('player',f):hostE(f,e))return{kind:'hostile'}}finally{GWG_RAW--}
  const L=contraFor(P,f),hot=wntOn(P,f)&&!(P.wntT&&P.wntT[f]>S.T);if(!L.length&&!hot)return{kind:'clear'};if(!hot&&gwgMask(P,factionTier(f)))return{kind:'masked'};return{kind:'stop',L,hot}}
function gwgMask(P,t){return fitHas(P,'smask')&&Math.random()>clamp(.5-.12*(fitUG(P,'smask')-1)+.05*(t-1),.05,.85)}
function gwgControl(H){const g=pfGeo(W.sid),n=g.n,pl=PLANETS[W.sid],M=W.gwS||(W.gwS={}),way=pl.type==='gas'?'the upper atmosphere':'descent';
  for(const e of W.ents.slice()){if(e.type!=='ship'||!(e.isPlayer||e.rp)||!gwgPilotOut(e))continue;const key=gwgKey(e),P=e.isPlayer?S.player:S.pilots[e.rp],inn=pfIn(e),was=e._gwIn;e._gwIn=inn;
    let C=M[key];
    if(was===false&&inn){ // through the ring: cleared, or a skipper?
      if(H&&C&&C.deny&&!C.done){C.done=1;if(P.scan&&P.scan.pg)P.scan=null;if(P.caught&&!P.caught.done&&C.kind==='stop')scanChoice('run',P);gwgSkip(e,P,key,H,'you went through without clearance')}continue}
    if(inn)continue;const al=(e.x-g.ring.x)*n.x+(e.y-g.ring.y)*n.y+(e.z-g.ring.z)*n.z,d=d3(e,g.ring),near=al<0&&al>-PF_SCN.ahead&&d<PF_SCN.r;
    if(!near){if(C&&(C.away=C.away||W.t)&&W.t-C.t>30&&W.t-C.away>4)delete M[key];continue}
    if(C)C.away=0;if(pfBroodGate(W.sid))continue;
    if(!C){if(e.stealth)continue;const R=H?gwgScan(e,P,H):{kind:'dark'},say=(t,b)=>scanSay(key,t,b),N=H?gwgName(H):'',have=gwgHas(W.sid);C=M[key]={t:W.t,kind:R.kind,deny:R.kind==='stop'||R.kind==='turn'};
      if(R.kind==='dark'||R.kind==='free')say(`📡 ${pl.name} gate: nobody checks your hold here. Cleared for ${way}.`);
      else if(R.kind==='own')say(`📡 ${pl.name} gate control: welcome home. Cleared for ${way}.`);
      else if(R.kind==='clear'||R.kind==='masked')say(`📡 ${N} gate control at ${pl.name}: your hold is clean. Cleared for ${way}.${R.kind==='masked'?' (Your scan masker held.)':''}`);
      else if(R.kind==='hostile')say(`⛔ ${N} gate control at ${pl.name}: you are hostile here.${have?' Fighters launching.':''}`,true);
      else if(R.kind==='turn')say(`⛔ ${N} gate control at ${pl.name}: contraband aboard (${R.L.map(x=>`${x.n} ${ITEMS[x.k].name}`).join(', ')}). Turn back${have?', or the gate\'s fighters come after you':''}.`,true);
      else if(!have){C.deny=false;smHeat(P,H.side,8,'contraband at a planetary gate');say(`⛔ ${N} gate control at ${pl.name}: ${R.L.length?'contraband aboard':'you are wanted'}. It has no fighters to stop you, but it has reported you.`,true)}
      else if(!P.scan&&!P.caught){P.scan={f:H.side,t:GWG.stop,by:null,key,pg:1};say(`⛔ ${N} gate control at ${pl.name}: hold there. Its fighters are coming to look at your cargo (${GWG.stop} s).`,true)}}
    // told to turn back, and still coming
    if(C.kind==='turn'&&H&&!C.done&&(W.t-C.t>14||d<1100)){C.done=1;gwgSkip(e,P,key,H,'you did not turn back')}
    if(C.kind==='stop'&&!P.scan&&!P.caught)C.deny=false}}
// the answer to a stop at a gate: running sets the wing on you, settling it calls the wing off
{const o=scanChoice;scanChoice=function(ch,P){P=P||S.player;const C=P&&P.caught,f=C&&C.f,r=o.apply(this,arguments);try{if(gwgOn()&&f&&!P.caught)for(const w of Object.values(WORLDS)){if(!w.gwS)continue;
  const e=w.ents.find(x=>x.alive&&(x.isPlayer?P===S.player&&w===LW:x.rp&&S.pilots[x.rp]===P));if(!e)continue;inW(w,()=>{const key=gwgKey(e),H=gwgHolder(w.sid),R=w.gwS[key];if(!H||H.side!==f)return;
    if(ch==='run'){if(R)R.done=1;if(R&&R.kind==='stop'||d3(e,pfGeo(w.sid).ring)<GWG.near)gwgSkip(e,P,key,H,'you ran from its customs')}else{if(R)R.deny=false;gwgSkips().delete(key)}})}}catch(e){gwgErr(e)}return r}}
// what the wing goes for, as W.gwFoe: ship -> the gate's side
function gwgFoes(H){const F=new Map(),g=pfGeo(W.sid),c=coOf(W.sid),q=c?coPos(c):null,Sk=gwgSkips(),out=gwgOut(W.sid);
  for(const[k,x]of Sk){const e=W.ents.find(e=>e.type==='ship'&&(e.isPlayer||e.rp)&&gwgKey(e)===k);if(!e||!gwgPilotOut(e)||x.until<S.T||d3(e,pfIn(e)?g.sring:g.ring)>GWG.far){Sk.delete(k);continue}
    const same=out.filter(o=>pfIn(o)===pfIn(e));if(same.length){if(!x.seen||same.some(o=>!mHid(e,o)))x.seen=W.t;else if(W.t-x.seen>GWG.lost){Sk.delete(k);scanSay(k,'You lost the gate\'s fighters. They are going home.');continue}}
    F.set(e,H.side)}
  GWG_RAW++;try{for(const e of W.ents){if(e.type!=='ship'||!e.alive||e.gwg||F.has(e)||e.side===H.side&&!e.rp&&!e.isPlayer||e.role==='limpet'||e.role==='drone'||e.yielded||e.stealth)continue;
    const a=pfIn(e)?Math.min(q?d3(e,q)-(GWG.col-GWG.near):1e9,d3(e,g.sring)+1600):d3(e,g.ring);if(a>GWG.near)continue;
    if(e.isPlayer||e.rp){if(!gwgPilotOut(e))continue;if(H.side==='player'?!gwgMates(H,pvpKey(e))&&pvpFeud(H.pid,pvpKey(e)):H.side!=='neutral'&&(e.isPlayer?hostile('player',H.side):hostE(H.side,e)))F.set(e,H.side);continue}
    if(e.crewId||e.side==='player'&&H.side!=='player')continue;
    if(H.side==='player'?e.side==='brood'||dfCrim(e)||!!(W.dfFoes&&W.dfFoes.has(e)):e.side==='pirate'||akOutlaw(e)||hostE(H.side,e))F.set(e,H.side)}}finally{GWG_RAW--}
  W.gwFoe=F.size?F:null;return F}
{const o=hostE;hostE=function(a,e){if(!GWG_RAW&&e&&W&&W.gwFoe&&W.gwFoe.get(e)===a)return true;return o.apply(this,arguments)}}
function gwgLaunch(H,G,t){G.n--;const f=H.side==='player'?sideNorm('player'):H.side,e=makeNPC('patrol',H.side,(G.n%3)===2?'striker':'interceptor',Math.min(3,factionTier(f)||1),{},'pgt:'+W.sid),g=pfGeo(W.sid),n=g.n,a=rnd(TAU),l=hyp(n.x,n.z)||1;
  e.gwg=W.sid;e.pfGate=1;e._pfZ=0;e.gwT=W.t;if(H.side==='player'){const P=lairOwner({pid:H.pid});e.fac=P&&FACTIONS[P.faction]?P.faction:'halcyon';e.owner=H.pid}else if(H.side==='neutral'&&!FAC(e.fac))e.fac='halcyon';
  e.x=g.ring.x-n.z/l*Math.cos(a)*600-n.x*120;e.y=g.ring.y+Math.sin(a)*600-n.y*120;e.z=g.ring.z+n.x/l*Math.cos(a)*600-n.z*120;e.vx=-n.x*120;e.vy=-n.y*120;e.vz=-n.z*120;qLook(-n.x,-n.y,-n.z,0,1,0,e.q);
  const used=new Set(gwgOut(W.sid).map(x=>x.gwSlot));for(e.gwSlot=0;used.has(e.gwSlot);)e.gwSlot++;
  if(bay2GateOk())try{const E=bay2Gate(),L=bay2GateBays(E,t&&!pfIn(t)?t:{x:g.ring.x-n.x*4000,y:g.ring.y-n.y*4000,z:g.ring.z-n.z*4000});if(L&&bayLaunch(E,e,120,L[e.gwSlot%L.length]))e._byS=1}catch(x){gwgErr(x)}
  W.ents.push(e);G.out++;return e}
function gwgHomeIn(e){e._byWarp=W.t;despawn(e)}
// landed, or its system closed: back in its bay; a save counts those flying as in their bays
{const o=returnHome;returnHome=function(e){try{if(e&&e.gwg&&!e.gwGo&&!e.killed&&!NET.cl){const G=S.pw&&S.pw[e.gwg]&&S.pw[e.gwg].gf;if(G&&G.n<GWG.cap){G.n++;G.out=Math.max(0,(G.out||0)-1)}}}catch(x){gwgErr(x)}return o.apply(this,arguments)}}
{const o=serialize;serialize=function(){const c=o.apply(this,arguments);try{for(const sid in c.pw||{}){const G=c.pw[sid].gf;if(G){G.n=Math.min(GWG.cap,G.n+gwgOut(sid).length);G.out=0}}}catch(x){gwgErr(x)}return c}}
function gwgLive(){const H=gwgHolder(W.sid),out=gwgOut(W.sid),G=gwgOf(W.sid);if(!G)return;
  gwgControl(H);if(!H){W.gwFoe=null;for(const e of out)e.gwGo=1;return}
  for(const e of out)if(e.side!==H.side||H.pid&&e.owner!==H.pid)e.gwGo=1;
  const F=gwgFoes(H),L=[...F.keys()],mine=out.filter(e=>!e.gwGo),skip=L.some(e=>(e.isPlayer||e.rp)&&gwgSkips().has(gwgKey(e)));G.out=out.length;
  const want=skip?GWG.cap:L.length?Math.min(GWG.cap,Math.max(3,L.length*2+1)):GWG.picket;
  if(L.length)W.gwCalm=W.t;const calm=W.t-(W.gwCalm||-99)>GWG.calm;
  if(G.n&&mine.length<want&&W.t>(W.gwNx||0)){W.gwNx=W.t+GWG.gap;mine.push(gwgLaunch(H,G,L[0]))}
  // each takes the foe nearest it, spread over them; a skipper counts first
  const n=new Map();for(const e of mine){if(e.gwF&&F.has(e.gwF)&&e.gwF.alive)n.set(e.gwF,(n.get(e.gwF)||0)+1);else e.gwF=null}
  for(const e of mine){if(e.gwF||!L.length)continue;let b=null,bv=1e12;for(const f of L){const v=d3(f,e)*(1+(n.get(f)||0))*(gwgSkips().has(gwgKey(f)||'')?.3:1)+(pfIn(f)!==pfIn(e)?3000:0);if(v<bv){bv=v;b=f}}e.gwF=b;n.set(b,(n.get(b)||0)+1)}
  if(L.length)for(const e of mine)e.gwRet=0;else if(calm&&mine.length>GWG.picket)mine.slice().sort((a,b)=>a.hull/a.st.hull-b.hull/b.st.hull).slice(0,mine.length-GWG.picket).forEach(e=>e.gwRet=1);
  // a hurt picket goes in for another
  if(!L.length&&calm)for(const e of mine)if(!pfIn(e)&&e.hull<e.st.hull*.6&&G.n)e.gwRet=1;
  const S1=L.find(e=>!(e.isPlayer||e.rp));if(H.pid&&S1&&W.t-(W.gwSay||-99)>60&&mine.length){W.gwSay=W.t;keyFeed(H.pid,`Your gate fighters over ${PLANETS[W.sid].name} are going for ${S1.side==='brood'?'the Brood':S1.side==='pirate'?'the Unbound':'a hostile ship'}.`,'info')}}
function gwgThink(e,dt){const ai=e.ai,g=pfGeo(W.sid),n=g.n;ai.t-=dt;e.life+=dt;e.mining=null;e.thrusting=false;e.boosting=false;e.role='patrol';if(jamDark(e))return;
  const t=!e.gwGo&&e.gwF&&e.gwF.alive&&W.ents.includes(e.gwF)&&W.gwFoe&&W.gwFoe.has(e.gwF)?e.gwF:null;
  if(t){ai.tgt=t;ai.hunt=t;ai.huntUntil=W.t+30;if(pfIn(t)!==pfIn(e)){steer(e,t.x,t.y,t.z,dt,false,1.25);faceDir(e,e.vx,e.vy,e.vz,dt);e.thrusting=true}else fight(e,t,dt);if(pfIn(e))ndfPull(e,dt);return}
  ai.tgt=null;ai.hunt=null;e.gwF=null;const l=hyp(n.x,n.z)||1,ux=-n.z/l,uz=n.x/l;
  if(e.gwRet||e.gwGo){const x=g.ring.x-n.x*140+ux*560,y=g.ring.y-n.y*140,z=g.ring.z-n.z*140+uz*560,d=steer(e,x,y,z,dt,true,.9);faceDir(e,x-e.x,y-e.y,z-e.z,dt);e.thrusting=d>60;if(d<130&&!pfIn(e))gwgHomeIn(e);return}
  // coming alongside a pilot being stopped
  for(const p of W.ents)if((p.isPlayer||p.rp)&&p.type==='ship'&&!pfIn(p)&&gwgPilotOut(p)){const P=p.isPlayer?S.player:S.pilots[p.rp],C=P.scan||P.caught;if(C&&W.gwS&&W.gwS[gwgKey(p)]&&W.gwS[gwgKey(p)].kind==='stop'){const a=e.gwSlot*2.4+W.t*.1,x=p.x+Math.cos(a)*170,z=p.z+Math.sin(a)*170;const d=steer(e,x,p.y+50,z,dt,true,1.2);faceDir(e,p.x-e.x,p.y-e.y,p.z-e.z,dt);e.thrusting=d>60;return}}
  // the picket: two wide circles in front of the ring
  const a=W.t*.07+e.gwSlot*Math.PI,R=e.gwSlot<2?620:900,x=g.ring.x-n.x*900+ux*Math.cos(a)*R,y=g.ring.y-n.y*900+Math.sin(a)*R*.45,z=g.ring.z-n.z*900+uz*Math.cos(a)*R;steer(e,x,y,z,dt,true,.55);const v=hyp(e.vx,e.vy,e.vz);if(v>5)faceDir(e,e.vx,e.vy,e.vz,dt);if(pfIn(e))ndfPull(e,dt)}
{const o=npcThink;npcThink=function(e,dt){try{if(e&&e.gwg&&!NET.cl&&W&&e.gwg===W.sid){gwgThink(e,dt);return}}catch(x){gwgErr(x)}return o.apply(this,arguments)}}
{WORLD_H.on(null,o=>function(dt){try{if(W&&PLANETS[W.sid]&&gwgOn()){W.gwT=(W.gwT||0)-dt;if(W.gwT<=0){W.gwT=.25;gwgLive()}}}catch(e){gwgErr(e)}return o.apply(this,arguments)},'2153_gatewing');}
// ---- the old scan and its three fighters give way: on a pilot's screen only the ring's speed warning is left of it
function gwgSpeed(){const p=W&&W.player,g=pfGeo(W.sid),n=g.n;if(!p||S.player.docked||W.dead)return;const al=(p.x-g.ring.x)*n.x+(p.y-g.ring.y)*n.y+(p.z-g.ring.z)*n.z;if(!(al<0&&al>-PF_SCN.ahead&&d3(p,g.ring)<PF_SCN.r)){W.gwOk=null;return}
  const ok=pfBandOk(hyp(p.vx,p.vy,p.vz),p);if(W.gwOk!==ok){W.gwOk=ok;if(!ok)flash(`${PLANETS[W.sid].name} gate control: slow down. Cut the afterburner: the ring only passes ships below top speed.`,true)}}
{const o=pfScanTick;pfScanTick=function(){const p=W&&W.player;if(S&&S.glen==='persist'&&!S.training&&p&&W===LW&&PLANETS[W.sid]&&!pfIn(p)&&!pfBroodGate(W.sid)){W.pfScan=null;gwgSpeed();return}return o.apply(this,arguments)}}
{const o=pfGateLaunch;pfGateLaunch=function(f){if(S&&S.glen==='persist'&&!S.training&&f!=='brood'){if(W.pfScan)W.pfScan.launched=1;return}return o.apply(this,arguments)}}
// ---- on screen: the colony's card, and the map
function gwgLine(sid){const w=S.pw&&S.pw[sid],G=w&&w.gf;if(!G||pwDark(sid)||pfBroodGate(sid))return'';const n=G.n+(G.out||0);let t=`Gate fighters: ${n} of ${GWG.cap}${G.out?` (${G.out} flying)`:''}.`;
  if(n<GWG.cap)t+=G.nx>S.T?` The next replacement comes in ${Math.max(1,Math.ceil((G.nx-S.T)/60))} min.`:'';return t}
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{if(S.glen==='persist'&&c&&typeof h==='string'){const own=c.owner==='player',t=gwgLine(c.sid);if(t){const b=`<div class="note" style="margin:6px 0"><b>${esc(t)}</b>${own?' They stop gate skippers, scan outsiders for contraband, and protect the gate and the colony. They cost nothing: lost ones are replaced one at a time.':''}</div>`,i=h.lastIndexOf('</div>');h=i>=0?h.slice(0,i)+b+h.slice(i):h+b}}}catch(e){gwgErr(e)}return h}}
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{const el=$('mapSide'),t=S.glen==='persist'&&PLANETS[mapSel]?gwgLine(mapSel):'';if(t&&el){const nt=[...el.querySelectorAll('.note')].filter(n=>/^(Planet|Colony):/.test(n.textContent)).pop();if(nt)nt.insertAdjacentHTML('afterend',`<div class="note" style="margin:0 0 8px">${esc(t)}</div>`)}}catch(e){}return r}}
