//@src 922_outlaws.js
// ============================================================ outlaws: criminal aces and bounty hunting (Matt, 11 Dec 2026)
// Matt: "lets add some independent pilots who do bad things, give them nefarious traits spread them around space (they may even
// have marquees from faction powers) and make them huntable via bounties on ships and on foot ... they house themselves in
// friendly (marquee) stations or in their lairs. You could even get a tip on where a lair is, have it show up on your map and
// go invade the lair to capture one of these guys." Design: PLANETFALL_DESIGN.md "Outlaws: criminal aces and bounty hunting".
//   S.outl   {L:[outlaw], arr (the next newcomer)}. An outlaw: {id, name, nick, tr (its nefarious trait), pt (the pilot trait it
//            flies with), cls, marq (a power's letter of marque, or null), home {sid}, lair (a hulk: the wreck record it lives in,
//            or null), st 'home'|'out'|'dead'|'caught', sector, run, next, pl {issuer: pledge}, crimes, kills, seen {sid,T},
//            trail [sid], hunt {pilot key: T}}
//   Flight   a real ship with a wing in a live system, built from its patron's stores (as an ace's wing): kit back to the store
//            when it leaves, debris when it dies. Out of sight, its trait's crime (an independent shot down, a convoy robbed,
//            a smuggling run). Every crime raises the pledges on it: the bounty.
//   Warrants the Jobs board (Fight): take one to be told where it was last seen and to have the work count as a job.
//   Pay      destroyed in flight: the bounty, shared by damage; killed on foot: the bounty; taken alive: OUT.alive times it.
//            Each pledger pays its share from its treasury (credits move; nothing is made).
//   On foot  a lair is a wreck walk (718_wrecks.js) with its crew and, if it is home, the outlaw in the last compartment; a marque
//            holder at home is in its quarters behind the harbouring station's service door (a stealth run). Brought low it
//            surrenders: walk up to cuff it, or finish it.
// UNTUNED: OUT, OUT_TR.
const OUT={on:true,n:8,first:300,arrive:[1800,3000],marqP:.4,base:2000,cap:14000,
  crime:{ship:300,conv:450,ind:350,pilot:700,smug:250},crimeP:.15,rest:[600,1200],prowl:[300,600],hop:60,reach:4,
  alive:1.5,max:2,tip:400,tipRel:.75,crew:4,surr:.35,cuffR:1.9,carry:30,
  boost:{hull:2,sh:1.5,dmg:1.25},vip:{hp:2.5,armor:2},keep:24,stand:2,sightGap:120};
const OUT_TR={
  Butcher:{pt:'Greedy',prey:'mine',wing:1,crew:0,crime:'ind',d:'preys on miners'},
  Hijacker:{pt:'Greedy',prey:'lane',wing:1,crew:0,crime:'conv',d:'robs freighters and keeps the cargo'},
  Cutthroat:{pt:'Opportunist',prey:'pilot',wing:1,crew:0,crime:'ind',hunt:1,d:'goes after pilots'},
  Duelist:{pt:'Duelist',prey:'pilot',wing:0,crew:0,crime:'ind',surr:0,hunt:1,d:'fights alone and never gives up'},
  Smuggler:{pt:'Hit and Run',prey:'port',wing:1,crew:0,crime:'smug',d:'runs contraband and breaks off when hurt'},
  Ghost:{pt:'Shadow',prey:'any',wing:1,crew:0,crime:'ind',rel:.45,ghost:1,d:'hard to track'},
  Turncoat:{pt:'Skittish',prey:'any',wing:1,crew:0,crime:'conv',surr:.6,d:'sells anyone out and gives up early'},
  Warlord:{pt:'Hotshot',prey:'any',wing:3,crew:3,crime:'conv',d:'flies with a bigger wing and keeps a bigger crew'}};
const OUT_NM=[['Vesna Kroll','Red Vesna'],['Ottar Vane','Gallows'],['Mirko Sallow','Sallow'],['Juno Fairweather','Jackknife'],['Brig Tallis','Tollkeeper'],
  ['Anselm Croy','the Deacon'],['Rhoda Quell','Quicksilver'],['Tamas Vort','Ninefingers'],['Esk Lanyard','Lanyard'],['Mother Iskra','Mother Iskra'],
  ['Corwen Dray','the Drayman'],['Sabine Oduya','Saint Sabine'],['Fenn Holloway','Hollow'],['Lida Merch','Cinder'],['Arvo Penk','the Auditor'],['Kesh Varro','Snakebite']];
const OUT_CLS={interceptor:1,striker:2,heavy:1.5,corvette:.8};
function olwOn(){return!!(OUT.on&&S&&!S.training&&!S.unb)}
function olwAll(){return(S.outl=S.outl||{L:[],arr:0}).L}
function olwLive(){return olwAll().filter(C=>C.st!=='dead'&&C.st!=='caught')}
function olwById(id){return olwAll().find(C=>String(C.id)===String(id))||null}
function olwByLair(id){return olwAll().find(C=>C.lair&&String(C.lair.id)===String(id))||null}
function olwLabel(C){return C.name.includes(C.nick)?C.name:`${C.name.split(' ')[0]} “${C.nick}” ${C.name.split(' ').slice(1).join(' ')}`}
function olwShort(C){return C.nick.replace(/^the /,'The ')}
function olwBounty(C){let n=0;for(const k in C.pl||{})n+=C.pl[k];return Math.round(n)}
function olwHome(C){return C.lair?C.lair.sid:C.home&&C.home.sid}
function olwSide(C){return C.marq||'pirate'}
function olwHops(a,b){return a&&b&&HOP[a]&&HOP[a][b]!=null?HOP[a][b]:9}
function olwTr(C){return OUT_TR[C.tr]||OUT_TR.Butcher}
function olwTop(C){let b=null,v=0;for(const k in C.pl||{})if(C.pl[k]>v){v=C.pl[k];b=k}return b}
function olwIss(k){return k==='neutral'?'the Freeport Compact':FACTIONS[k]?FACTIONS[k].name:sideName(k)}
function olwWhere(C){const h=olwHome(C);return C.lair?`a gutted hulk in ${DEF[h].name}`:S.stations[h]?`${S.stations[h].name} (${DEF[h].name}), under ${fShort(C.marq)}'s letter of marque`:DEF[h]?DEF[h].name:'?'}
// ---- a newcomer
function olwLairSpot(){const used=new Set(olwAll().filter(C=>C.lair).map(C=>C.lair.sid)),L=[];
  for(const d of SECTOR_DEFS){const id=d.id;if(d.home||!LAIR.kinds.includes(d.kind)||S.stations[id]||id===WRACK.sid||used.has(id)||broodHeld(id))continue;L.push(id)}return L.length?pick(L):null}
// the hulk: an old destroyer wreck, stripped long ago, that the gang has moved into. It holds no goods of its own (nothing is
// made: it is a place, not salvage); what the gang steals is kept in it (its stash, the den's cache on foot), and it never breaks up
function olwLairMake(C){const sid=olwLairSpot();if(!sid)return false;
  const o=rdir(),d=rnd(2200,4200),x=Math.round(o.x*d),y=Math.round(o.y*400),z=Math.round(o.z*d),R=170,q=qCopy(q0(),qAxis(0,1,0,rnd(TAU),q0()));
  C.lair={id:S.nextId++,cls:'destroyer',mf:pick(FAC_IDS),side:'pirate',name:`${olwShort(C)}'s hulk`,sid,x,y,z,q,R,born:S.T,until:1e12,pts:[],outl:C.id};C.home={sid};return true}
// the stash: the hulk's core point (made when there is first something to keep in it)
function olwStash(C){const L=C.lair;if(!L)return null;let p=L.pts.find(q=>q.k==='core');if(!p){const off=[0,.06,-.42];qRot(L.q,off[0]*L.R,off[1]*L.R,off[2]*L.R,_bv1);p={k:'core',ore:{},id:S.nextId++,wpt:1,x:Math.round(L.x+_bv1.x),y:Math.round(L.y+_bv1.y),z:Math.round(L.z+_bv1.z),heat:0,last:0,h0:0};L.pts.push(p)}return p.ore}
function olwMarqHome(f){const L=Object.values(S.stations).filter(R=>R&&R.owner===f&&R.hull>0&&R.kind!=='hive');return L.length?pick(L).sid:null}
function olwNew(){const used=new Set(olwAll().map(C=>C.name)),pool=OUT_NM.filter(x=>!used.has(x[0])),nm=pool.length?pick(pool):pick(OUT_NM);
  const tr=pick(Object.keys(OUT_TR)),cls=wpick(OUT_CLS),C={id:'O'+(S.nextId++),name:nm[0],nick:nm[1],tr,pt:OUT_TR[tr].pt,cls,marq:null,home:null,lair:null,st:'home',sector:null,run:null,next:S.T+rnd(OUT.rest[0],OUT.rest[1]),
    pl:{neutral:OUT.base},crimes:0,kills:0,seen:null,trail:[],hunt:{},born:S.T};
  if(Math.random()<OUT.marqP){const f=pick(FAC_IDS),h=olwMarqHome(f);if(h){C.marq=f;C.home={sid:h}}}
  if(!C.marq&&!olwLairMake(C))return null;
  C.sector=olwHome(C);C.seen={sid:C.sector,T:S.T};olwAll().push(C);
  allFeed(`☠ A new outlaw is loose: ${olwLabel(C)}, a ${C.tr} (${olwTr(C).d})${C.marq?`, flying under ${fShort(C.marq)}'s letter of marque`:''}. The Freeport Compact posts ${fmt(olwBounty(C))} cr on them, dead or alive.`,'news');return C}
// ---- out of sight: home, a spree, home again
function olwPrey(C){const from=C.sector,tr=olwTr(C),near=[];for(const d of SECTOR_DEFS){const id=d.id,h=olwHops(from,id);if(h<1||h>OUT.reach||broodHeld(id)||(d.home&&d.kind==='core'))continue;near.push(id)}if(!near.length)return null;
  let L=[];if(tr.prey==='mine')L=near.filter(id=>indOreIn(id)>150);
  else if(tr.prey==='lane')L=[...new Set((S.traders||[]).filter(t=>t&&!t.own&&FAC_IDS.includes(t.side)&&near.includes(t.sector)).map(t=>t.sector))];
  else if(tr.prey==='port')L=near.filter(id=>S.stations[id]&&S.stations[id].owner==='neutral');
  else if(tr.prey==='pilot'&&Math.random()<.6)L=[...new Set(allPilots().filter(P=>P&&!P.docked&&near.includes(P.sector)).map(P=>P.sector))];
  const ok=id=>!C.marq||sectorOwner(id)!==C.marq;L=L.filter(ok);if(!L.length)L=near.filter(ok);if(!L.length)L=near;return pick(L)}
function olwGo(C,k,to){const p=trPath(C.sector,to)||[C.sector];C.run={k,to,path:p,leg:0,next:S.T+OUT.hop*.5};C.st='out'}
// sightings (Matt, 11 Dec 2026: "Wanted with last seen 22 mins ago, seems silly"): an outlaw passing a station that doesn't harbour it is
// reported, as it jumps in and every OUT.sightGap s while it prowls there (a Ghost slips past most of them: olwSeen)
function olwSight(C,sid){const R=S.stations&&S.stations[sid];if(R&&R.hull>0&&R.owner!==C.marq)olwSeen(C,sid)}
function olwSeen(C,sid,live){if(!sid)return;if(olwTr(C).ghost&&!live&&Math.random()<.6)return;C.seen={sid,T:S.T};if(C.trail[C.trail.length-1]!==sid){C.trail.push(sid);if(C.trail.length>8)C.trail.shift()}}
function olwEnt(C){for(const sid in WORLDS)for(const e of WORLDS[sid].ents)if(e.alive&&e.outId===C.id)return{e,w:WORLDS[sid]};return null}
function olwLeave(C){const x=olwEnt(C);if(!x)return;const L=[x.e].concat(x.e.grp?x.e.grp.members:[]);for(const m of L)if(m&&m.alive){m.role='leave';if(m.ai){m.ai.hunt=null;m.ai.tgt=null}}}
function olwTick(){if(!olwOn()||NET.cl||!S.econ)return;const A=S.outl=S.outl||{L:[],arr:0};if(!A.arr)A.arr=S.T+OUT.first;
  // the first outlaws all turn up together a few minutes in; after that a newcomer now and then while there are fewer than OUT.n
  if(S.T>=A.arr){if(!A.full){for(let i=0;i<OUT.n*2&&olwLive().length<OUT.n;i++)olwNew();A.full=1}else if(olwLive().length<OUT.n)olwNew();A.arr=S.T+rnd(OUT.arrive[0],OUT.arrive[1])}
  for(const C of olwLive()){
    // a marque holder whose harbour is lost moves to another of its sponsor's stations, or loses the marque and keeps a lair
    if(C.marq){const R=S.stations[C.home.sid];if(!R||R.owner!==C.marq||R.hull<=0){const h=olwMarqHome(C.marq);if(h)C.home={sid:h};else{const f=C.marq;C.marq=null;if(!olwLairMake(C)){C.marq=f;continue}allFeed(`☠ ${olwLabel(C)} has lost ${fShort(f)}'s protection and gone to ground.`,'news')}}}
    const x=olwEnt(C);if(x)olwSeen(C,x.w.sid,true);
    if(C.st==='home'){if(S.T>=C.next){const to=olwPrey(C);if(to)olwGo(C,'out',to);else C.next=S.T+300}continue}
    const r=C.run;if(!r){C.st='home';C.next=S.T+rnd(OUT.rest[0],OUT.rest[1]);continue}
    if(r.k==='prowl'){if(!WORLDS[C.sector])olwCrimeOff(C);if(S.T>=(C.sightT||0)){C.sightT=S.T+OUT.sightGap;olwSight(C,C.sector)}if(S.T>=r.until){olwLeave(C);olwGo(C,'home',olwHome(C))}else olwLiveSpawn(C,false);continue}
    if(S.T<r.next){olwLiveSpawn(C,r.leg>0);continue}
    if(r.leg>=r.path.length-1){if(r.k==='home'){olwLeave(C);C.st='home';C.run=null;C.sector=olwHome(C);C.next=S.T+rnd(OUT.rest[0],OUT.rest[1])}else{r.k='prowl';r.until=S.T+rnd(OUT.prowl[0],OUT.prowl[1])}continue}
    olwLeave(C);r.leg++;C.sector=r.path[r.leg];r.next=S.T+OUT.hop;olwSight(C,C.sector);olwLiveSpawn(C,true)}
  if(olwAll().length>OUT.keep){const L=olwAll();for(let i=0;i<L.length&&L.length>OUT.keep;i++)if(L[i].st==='dead'||L[i].st==='caught'){L.splice(i,1);i--}}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{olwTick()}catch(e){console.error(e)}return r},'922_outlaws');}
// ---- crimes: pledges rise on the outlaw's head
function olwPledge(C,iss,n,why,sid){if(!iss||iss===C.marq||!(n>0))return;const tot=olwBounty(C),add=Math.max(0,Math.min(n,OUT.cap-tot));if(add<=0)return;C.pl[iss]=(C.pl[iss]||0)+add;C.crimes++;
  for(const k in C.hunt||{})keyFeed(k,`☠ ${olwLabel(C)} ${why}${sid&&DEF[sid]?' in '+DEF[sid].name:''}. Their bounty rises to ${fmt(olwBounty(C))} cr.`,'warn')}
function olwCrimeOff(C){if(Math.random()>OUT.crimeP*10/60)return;const sid=C.sector,tr=olwTr(C);
  if(tr.crime==='smug'){if(S.stations[sid]&&S.stations[sid].owner!=='player'){const f=S.stations[sid].owner;olwPledge(C,FAC_IDS.includes(f)?f:'neutral',OUT.crime.smug,'ran contraband',sid);olwSeen(C,sid)}return}
  if(tr.crime==='conv'||C.tr==='Hijacker'){const t=(S.traders||[]).find(t=>t&&t.sector===sid&&!t.own&&!t.esc&&FAC_IDS.includes(t.side)&&t.side!==C.marq&&t.load&&Object.keys(t.load).length);
    if(t){const got=raidGrab(t.load,OUT.carry,1);const to=C.lair?olwStash(C):C.marq&&S.stations[C.home.sid]?storeOf(S.stations[C.home.sid]):S.econ.stock.pirate;inv.addAll(to||S.econ.stock.pirate,got);t.robbed=(t.robbed||0)+1;
      if(friendSide(t.side))feed(`☠ The outlaw ${olwLabel(C)} robbed a ${fShort(t.side)} supply convoy in ${DEF[sid].name} of ${fmt(invMass(got))} t.`,'warn');olwPledge(C,t.side,OUT.crime.conv,'robbed a convoy',sid);olwSeen(C,sid);return}}
  const I=indAll().find(I=>I.sector===sid&&!I.live&&(I.st==='go'||I.st==='work')&&(tr.prey!=='mine'||I.role==='miner'));
  if(I){I.killer='pirate';indDown(I,'pirate',sid);olwPledge(C,'neutral',OUT.crime.ind,`shot down ${I.name}, an independent`,sid);olwSeen(C,sid);C.kills++}}
// a kill in view: by the outlaw or its wing
function olwCrimeLive(C,e){if(!e||e.type!=='ship'||e.outId||e.outW)return;let iss=null,n=0,why='';
  if(e.isPlayer||e.rp){iss='neutral';n=OUT.crime.pilot;const P=e.isPlayer?S.player:S.pilots&&S.pilots[e.rp];why=`shot down ${P&&P.name||'a pilot'}`;const k=e.isPlayer?'me':e.rp;keyFeed(k,`☠ ${olwLabel(C)}: “${pick(['Nothing personal. The bounty is.','Tell them who did it.','Next time bring friends.','You fly like a mark.'])}”`,'bad')}
  else if(e.indId!=null||e.side==='neutral'){iss='neutral';n=OUT.crime.ind;why='shot down an independent'}
  else if(FAC_IDS.includes(e.side)){iss=e.side;n=['hauler','trader','miner'].includes(e.role)?OUT.crime.conv:OUT.crime.ship;why=`destroyed a ${fShort(e.side)} ${killNoun(e)}`}
  if(!iss)return;C.kills++;olwPledge(C,iss,n,why,W&&W.sid)}
// ---- in view: its own ship and wing, from its patron's stores
function olwLiveSpawn(C,arrive){const w=WORLDS[C.sector];if(!w||olwEnt(C))return null;if(Object.values(WORLDS).some(w2=>w2.ents.some(e=>e.alive&&e.outId===C.id)))return null;let g=null;inW(w,()=>{g=olwWing(C,arrive)});return g}
function olwBoost(e,C){const B=OUT.boost,st=Object.assign({},e.st);st.hull*=B.hull;st.sCap*=B.sh;st.dmg*=B.dmg;st.turn*=1.1;st.maxSpd*=1.05;e.st=st;e.hull=st.hull;e.shield=st.sCap;e.tier=4;e.tuned=1;e.outId=C.id;e.pt=C.pt;e.pname=`☠ ${olwLabel(C)}`}
function olwWing(C,arrive){const side=olwSide(C),role=side==='pirate'?'pirate':'raider',srcs=[S.econ.fleet[side],S.econ.stock[side]].filter(Boolean),tier=side==='pirate'?pirateTier():factionTier(side);
  const gs=(GATES[W.sid]||[]).filter(x=>!S.gateDown[gateKey(W.sid,x.to)]),prev=C.run&&C.run.path[C.run.leg-1],gate=gs.find(g=>g.to===prev)||(gs.length?pick(gs):null),g={id:'g'+(RID++),side,role,members:[],n0:0,fleeing:false};
  const n=1+(olwTr(C).wing|0);
  for(let i=0;i<n;i++){const cls=i?pickFighter(role):C.cls;let kit=cls==='corvette'?loadout('patrol',tier,'corvette'):carKit(cls);if(!takeFrom(kit,srcs)){const v=invVec(kit),raw={};for(const k of RAWS)if(v[k]>0)raw[k]=Math.ceil(v[k]);kit=raw;if(!takeFrom(kit,srcs)){if(!i)return null;break}}
    if(haveIn({missile:2},srcs)){takeFrom({missile:2},srcs);kit.missile=(kit.missile||0)+2}
    const e=makeNPC(role,side,cls,tier,kit,'stock:'+side);if(cls==='corvette'&&e.cls!=='corvette'){const st=shipStats(side==='pirate'?null:side,'corvette',tier);e.cls='corvette';e.st=st;e.hull=st.hull;e.shield=st.sCap;e.energy=st.eCap;e.cvm=e.cvm||[null,null,null]}
    const o=rdir();if(arrive&&gate){e.x=gate.x*.93+o.x*70;e.y=gate.y*.93+o.y*70;e.z=gate.z*.93+o.z*70;fxWarp(e,sideCol(side))}else{const d=rnd(1500,3500);e.x=o.x*d;e.y=o.y*300;e.z=o.z*d}
    faceInstant(e,-e.x||1,-e.y,-e.z);e.grp=g;e.slot=i;g.members.push(e);if(i)e.outW=C.id;else olwBoost(e,C);W.ents.push(e)}
  g.n0=g.members.length;W.groups[g.id]=g;olwSeen(C,W.sid,true);
  for(const P of allPilots()){if(!P||P.docked||P.sector!==W.sid)continue;const k=pkeyOf(P),held=!!(C.hunt||{})[k];keyFeed(k,`☠ Wanted outlaw ${olwLabel(C)} (${C.tr}) is flying in ${DEF[W.sid].name}${n>1?` with ${n-1} wingm${n>2?'en':'an'}`:''}. Bounty ${fmt(olwBounty(C))} cr${held?' · your warrant':''}.`,held?'bad':'warn')}
  olwHuntSet(C,g);return g}
// the outlaw goes for a warrant holder in the system (a Cutthroat or a Duelist for any pilot)
function olwHuntSet(C,g){const w=W,tr=olwTr(C);let T=null;for(const k in C.hunt||{}){const e=pilotEntIn(w,k);if(e){T=e;break}}
  if(!T&&tr.hunt)for(const P of allPilots()){if(!P||P.docked||P.sector!==w.sid)continue;const e=pilotEntIn(w,pkeyOf(P));if(e&&(!C.marq||hostile(C.marq,e.side)||P.sworn!==C.marq)){T=e;break}}
  if(!T)return;for(const m of g.members){m.ai.hunt=T;m.ai.huntUntil=W.t+300;m.ai.tgt=T}}
// ---- its end in flight: the bounty to everyone who hurt it, by their share
function olwShotDown(C,e,src,at){const D=e.dmg||{},kp=at&&at.src&&at.src.rp,killer=kp||(src==='player'?'me':null);let tot=0;for(const k in D)if(k!=='_ai')tot+=D[k];
  const sh={};for(const k in D)if(k!=='_ai'&&tot>0&&D[k]/tot>=.05&&xPilotOfKey(k))sh[k]=D[k]/tot;if(killer&&!Object.keys(sh).length)sh[killer]=1;let top=null,tv=0;for(const k in sh)if(sh[k]>tv){tv=sh[k];top=k}
  const s=Object.values(sh).reduce((a,b)=>a+b,0)||1;for(const k in sh)runAs(isMe(k)?null:k,()=>olwPay(S.player,C,sh[k]/s,1,'shot down'));
  const P=top?xPilotOfKey(top):null;olwGone(C,'dead',P&&P.name,'in flight')}
{const o=killShip;killShip=function(e,src,at){try{if(!NET.cl&&S&&S.outl&&e){if(e.outId&&!e.outW){const C=olwById(e.outId);if(C&&C.st!=='dead'&&C.st!=='caught')olwShotDown(C,e,src,at)}
    else{const k=at&&at.src,cid=k&&(k.outId||k.outW);if(cid){const C=olwById(cid);if(C&&C.st!=='dead'&&C.st!=='caught')olwCrimeLive(C,e)}}}}catch(x){console.error(x)}return o.apply(this,arguments)}}
// pay: each pledger its share of what it pledged, from its treasury (what it can)
function olwPay(P,C,frac,mult,how){let got=0;const parts=[];for(const k in C.pl||{}){const n=Math.round(C.pl[k]*frac*mult);if(n<=0)continue;const g=transfer(k,'player',n);got+=g;if(g)parts.push(`${olwIss(k)} ${fmt(g)}`)}
  const k=pkeyOf(P),held=!!(C.hunt||{})[k];if(held){try{pxJob(P,'a bounty')}catch(e){}}
  // standing (Matt, 11 Dec 2026): bringing one in gains standing with every power but the one whose marque it flies, and never costs any
  // (standAdd, not standWork: no war penalty with the powers' enemies)
  if(got>0)try{const n=Math.max(1,Math.round(OUT.stand*frac*(held?1.5:1)*(mult>1?1.25:1)));for(const f of FAC_IDS)if(f!==C.marq&&STAND_POW.includes(f))standAdd(f,n,`bringing in ${olwLabel(C)}`,P)}catch(e){}
  try{stEv(P,'outlaw')}catch(e){}feed(`☠ ${olwLabel(C)} ${how}. Bounty +${fmt(got)} cr${frac<.995?` for ${Math.round(frac*100)}% of the damage`:''}${parts.length>1?` (${parts.join(', ')})`:''}.`,'good');return got}
function olwGone(C,how,by,where){C.st=how;C.run=null;C.goneT=S.T;const sid=C.sector;
  for(const k in C.hunt||{})keyFeed(k,`☠ The warrant on ${olwLabel(C)} is closed: ${how==='caught'?'taken alive':'dead'}${by?' ('+by+')':''}.`,'info');C.hunt={};
  if(C.lair){const s=S.sectors[C.lair.sid];if(s){const L=C.lair;L.until=S.T+WRECK_LIFE*3;L.name=`the abandoned hulk of ${olwShort(C)}'s gang`;delete L.outl;s.wrecks=s.wrecks||[];if(L.pts.some(p=>oreTotal(p)>0))s.wrecks.push(L)}C.lair=null}
  histNote(`The outlaw ${olwLabel(C)} was ${how==='caught'?'taken alive':'killed'}${by?' by '+by:''}${where?' '+where:''}.`,by?3:1.5,sid,null);
  allFeed(`☠ The outlaw ${olwLabel(C)} has been ${how==='caught'?'taken alive':'killed'}${by?' by '+by:''}. ${olwIss('neutral')} closes the warrant.`,'news')}
// ---- shooting one costs no standing, and anyone's shots hit it
{const o=dmgRec;dmgRec=function(e){if(e&&(e.outId||e.outW)){const s=e.side;e.side='_ind';try{return o.apply(this,arguments)}finally{e.side=s}}return o.apply(this,arguments)}}
{const o=hostAt;hostAt=function(side,src,e){if(e&&(e.outId||e.outW)&&src&&(src.isPlayer||src.rp))return true;return o.apply(this,arguments)}}
// ---- the ledger: a lair's hulk (its plate, frame and stash) counts as a capital wreck
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Capital wrecks'];for(const C of(S.outl&&S.outl.L)||[])if(C.lair)for(const p of C.lair.pts){const v=invVec(p.ore);for(const k of RAWS){L[k]+=v[k];r.tot[k]+=v[k]}}}catch(e){console.error(e)}return r},'922_outlaws');}
// ---- the hulk in space: drawn as a wreck, found as one, walked as one (718_wrecks.js), never salvaged with a laser
{const o=draw3D;draw3D=function(){const s=S&&W&&S.sectors[W.sid],add=[];try{if(s&&S.outl)for(const C of S.outl.L)if(C.lair&&C.lair.sid===W.sid)add.push(Object.assign({},C.lair,{pts:[]}))}catch(e){}
  if(!add.length)return o.apply(this,arguments);const old=s.wrecks;s.wrecks=(old||[]).concat(add);try{return o.apply(this,arguments)}finally{s.wrecks=old}}}
{const o=wkWreckOf;wkWreckOf=function(sid,id){const r=o.apply(this,arguments);if(r)return r;const C=olwByLair(id);return C&&C.lair&&C.lair.sid===sid?C.lair:null}}
{const o=wkTgtOK;wkTgtOK=function(t){if(t&&t.wr!=null&&olwByLair(t.wr))return true;return o.apply(this,arguments)}}
{const o=wkTgtName;wkTgtName=function(t){const C=t&&t.wr!=null?olwByLair(t.wr):null;if(C)return`the hulk where ${olwLabel(C)} holes up`;return o.apply(this,arguments)}}
{const o=wkNearWreck;wkNearWreck=function(){const r=o.apply(this,arguments);if(r)return r;try{const p=W&&W.player,P=S.player;if(!p||!p.alive||P.docked||W.dead||LR||W.bdOn||W.wkOn||W.bdCell||pfIn(p)||!S.outl)return null;if(hyp(p.vx,p.vy,p.vz)>WKW.relV)return null;
    for(const C of S.outl.L)if(C.lair&&C.lair.sid===W.sid){const L=C.lair;if(hyp(p.x-L.x,p.y-L.y,p.z-L.z)<L.R+WKW.reach.space)return{wr:L.id,sid:W.sid}}}catch(e){console.error(e)}return null}}
{const o=wkLay;wkLay=function(t){const L=o.apply(this,arguments);try{const C=t&&t.wr!=null?olwByLair(t.wr):null;if(C&&L&&L.rooms){const NM=['The airlock','The bunkroom','The workshop','The armoury','The cargo hold','The still room','The den'];const R=L.rooms.filter(q=>!q.stair&&!q.drop&&!q.crawl&&!q.par&&q.id!=='bay');R.forEach((q,i)=>{q.name=i===R.length-1?`${olwShort(C)}'s den`:NM[i%6]})}}catch(e){console.error(e)}return L}}
// the laser leaves the hulk alone while its outlaw lives (its plates are the gang's walls)
// (wptsIn is the list the mining laser and the targeting cycle see: the hulk's points are never in it, as it is not in s.wrecks)
// ---- inside the hulk: the crew (the wreck walk's scavengers), and the outlaw in the den when it is home
function olwCrew(C){return OUT.crew+(olwTr(C).crew|0)}
{const o=wkWreckInit;wkWreckInit=function(H){const M=H&&H.mis,C=M&&!H.mirror&&M.tgt&&M.tgt.wr!=null?olwByLair(M.tgt.wr):null;
  if(C&&!M.outl){M.outl={id:C.id,home:C.st==='home',co:olwCoTake()};M.scav=olwCrew(C);M.rival=false;M.G=M.scav/4}const r=o.apply(this,arguments);
  try{if(C&&M.outl&&!M.outl.set){M.outl.set=1;olwVipPlace(H,C,M.outl.home);olwCoIn(H);if(!M.outl.home)bdSay(H.bd,`Only ${olwShort(C)}'s crew is aboard: the outlaw is out on a spree`)}}catch(e){lrErr(e)}return r}}
// troops: a pilot whose ship carries companies (a corvette's Troop Bay, a hauler's Assault Bay) brings them into the lair,
// the way a capital-ship boarding does: one squad of four goes in with you, the next follows when it falls (bdShipTick);
// what is left of them goes back aboard on the way out (Matt, 11 Dec 2026: "can they bring a troop company with them?")
function olwCoTake(){const P=S.player,n=Math.floor(P&&P.troops||0);if(!(n>0))return 0;P.troops-=n;return n}
function olwCoIn(H){const M=H.mis,B=H.bd,n=M.outl.co|0;if(!(n>0)||!B)return;B.A=n;bdSquad(H,Math.min(BRD.co.size,n*BRD.co.size),false);bdSay(B,`${n} compan${n===1?'y':'ies'} came aboard with you: one squad at your side, the next follows when it falls`)}
function olwCoOut(H){const M=H&&H.mis,B=H&&H.bd;if(!M||!M.outl||!(M.outl.co>0)||M.outl.coBack)return;M.outl.coBack=1;const P=S.player,n=Math.max(0,Math.floor((B?B.A:0)+1e-6)),lost=M.outl.co-n;
  P.troops=(P.troops||0)+n;if(lost>0)feed(`Your troops lost ${lost} compan${lost===1?'y':'ies'} in the lair.`,'warn')}
{const o=bdEnd;bdEnd=function(H){try{if(!H.mirror)olwCoOut(H)}catch(e){lrErr(e)}return o.apply(this,arguments)}}
function olwSpot(H,O,rm,r0,r1,k){for(let i=0;i<24;i++){const a=i*2.4+k,r=r0+(r1-r0)*((i%4)/3),x=O.a[0]+Math.sin(a)*r,z=O.a[1]+Math.cos(a)*r;if(bdNavFree(H,x,z)&&bdRoomAt(H,x,z)===rm)return[x,z]}return null}
function olwVipPlace(H,C,home){const O=H.st.find(s=>s.helm);if(!O)return null;const rm=bdRoomAt(H,O.a[0],O.a[1])||O.room||H.room,B=H.bd,K=OUT.vip;const mk=(p,vip)=>{const f=bdGuard(H,p[0],p[1],Math.atan2(H.x-p[0],H.z-p[1]),{room:rm});f.elite=1;f.post={x:p[0],z:p[1],yaw:f.yaw};if(vip){f.outVip=C.id;f.hp*=K.hp;f.hp0=f.hp;f.armor*=K.armor;if(f.n){f.n.name=olwLabel(C);f.n.sub='wanted: dead or alive'}}return f};
  const out={vip:null};if(home){const p=olwSpot(H,O,rm,.8,3,0)||[O.a[0],O.a[1]];out.vip=mk(p,1)}
  const n=H.mis&&H.mis.outlQ?2:1;for(let i=0;i<n;i++){const p=olwSpot(H,O,rm,2,5,i*1.7+.5);if(p)mk(p,0)}
  if(out.vip)bdSay(B,`${olwShort(C)} is home, in ${H.mis.outlQ?'the last room':'the den at the end'}. Bring them down: they give up when beaten`);return out.vip}
// surrender, the cuffs, or the end
function olwVipTick(H){const B=H&&H.bd,M=H&&H.mis;if(!M||!M.outl||!B||H.mirror||M.outEnd)return;const v=B.foes.find(f=>f.outVip);if(!v)return;const C=olwById(v.outVip);if(!C)return;
  if(v.dead){if(v.ko||v.cuffed){v.wakeT=1e12;v.cuffed=1;M.outEnd='alive';bdSay(B,`${olwShort(C)} is down and cuffed. Get out the way you came: the warrant pays when you are out`)}else{M.outEnd='dead';bdSay(B,`${olwShort(C)} is dead. Get out the way you came: the warrant pays when you are out`)}return}
  const sr=olwTr(C).surr!=null?olwTr(C).surr:OUT.surr;if(!v.surr&&sr>0&&v.hp<=(v.hp0||v.hp)*sr){v.surr=1;v.vipStill=1;v.seen=false;v.tg=null;if(v.n){v.n.act='idle';v.n.sub='surrendered: walk up to cuff them'}bdSnd('pickup',.6);bdSay(B,`${olwShort(C)} throws down the gun. Walk up to cuff them (or finish it)`)}
  if(v.surr){let near=Math.hypot(v.x-H.x,v.z-H.z)<OUT.cuffR;for(const m of bdMates(B))if(m&&typeof m.x==='number'&&Math.hypot(v.x-m.x,v.z-m.z)<OUT.cuffR)near=true;
    if(near&&!B.down){v.dead=true;v.ko=true;v.cuffed=1;v.deadT=W.t;v.wakeT=1e12;v.hp=0;if(v.n){v.n.ko=1;v.n.sub='in cuffs'}bdSnd('hackOk');M.outEnd='alive';bdSay(B,`Cuffed: ${olwShort(C)} is yours. Get out the way you came: the warrant pays when you are out`)}}}
{const o=wkWreckTick;wkWreckTick=function(H,dt){const r=o.apply(this,arguments);try{olwVipTick(H)}catch(e){lrErr(e)}return r}}
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{const M=H&&H.mis;if(M&&M.outlQ&&!H.mirror&&H.bd){if(!M.outl.set){M.outl.set=1;const C=olwById(M.outl.id);if(C)olwVipPlace(H,C,true)}olwVipTick(H)}}catch(e){lrErr(e)}return r}}
// the way out: the warrant pays (in the pilot's own name: on the galaxy server the run is the guest's)
function olwFootEnd(H,res){const M=H&&H.mis;if(!M||!M.outl||H.mirror||M.outPaid)return;M.outPaid=1;const C=olwById(M.outl.id);if(!C||C.st==='dead'||C.st==='caught')return;const P=S.player;
  if(M.outEnd==='dead'){olwPay(P,C,1,1,'is dead');olwGone(C,'dead',P.name,'on foot');return}
  if(M.outEnd==='alive'){if(res==='down'){feed(`☠ ${olwLabel(C)} slipped the cuffs while you were down.`,'warn');return}olwPay(P,C,1,OUT.alive,'is taken alive');olwGone(C,'caught',P.name,'on foot');try{stEv(P,'outlawAlive')}catch(e){}}}
{const o=bdEnd;bdEnd=function(H,res){try{olwFootEnd(H,res)}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// ---- its quarters at the station that harbours it (a marque holder at home): the service door, a stealth run
function olwQTargets(R){if(!R||!S.outl)return[];return S.outl.L.filter(C=>C.marq&&C.st==='home'&&C.home&&C.home.sid===R.sid&&R.owner===C.marq)}
function olwQMay(C,P){if(P.sworn&&P.sworn===C.marq)return`Not under your own side's roof: you are sworn to ${sideName(P.sworn)}.`;return''}
{const o=sabDoorHtml;sabDoorHtml=function(H){let h=o.apply(this,arguments);try{if(NET.cl)return h;const P=S.player,L=olwQTargets(H.R).filter(C=>!olwQMay(C,P));if(!L.length)return h;
    const add=`<div class="lab" style="margin:10px 0 6px;text-align:left">Wanted, and in</div><div style="text-align:left">${L.map(C=>`<div style="display:flex;gap:10px;align-items:center;margin:0 0 8px"><div style="flex:1"><b>☠ ${esc(olwLabel(C))}</b>'s quarters <span style="color:#7fe3a0">· bounty ${fmt(olwBounty(C))} cr${(C.hunt||{})[pkeyOf(P)]?' · your warrant':''}</span><div class="note" style="margin:2px 0 0">a ${esc(C.tr)} harboured under ${esc(fShort(C.marq))}'s letter of marque · the station's watch on the way, two of their crew in the last room · they give up when beaten: cuffs pay ${OUT.alive}×, a body 1× · Heavy heat with ${esc(fShort(C.marq))} if you are seen</div></div><button class="btn pri" type="button" data-lr="olwgo" data-arg="${esc(C.id)}">Go in</button></div>`).join('')}</div>`;
    const i=h.lastIndexOf('<div class="note" style="margin:8px 0 0">');return i>0?h.slice(0,i)+add+h.slice(i):h+add}catch(e){lrErr(e)}return h}}
{const d=DR_SITE.def,o=d.panelAct;d.panelAct=function(H,a,arg){if(a==='olwgo'){const m=olwQEnter(H.R,arg);if(m){dockErr=m;try{lrPanelDraw()}catch(e){}}return}return o.apply(this,arguments)}}
function olwQEnter(R,arg){const P=S.player,C=olwById(arg);if(!C||!olwQTargets(R).includes(C))return'They are not in.';const why=olwQMay(C,P)||sabMay(R,P);if(why)return why;
  if(!accIn(R,P))return'Pick a way through the door first.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The walk is for the pilot at the dock.';
  const core=R.kind==='core',kind=core||R.pst?'station':'depot',lvl=core?5:R.pst?asbStaLvl(R):0;
  const mis={real:1,stealth:1,noBay:1,outlQ:1,outl:{id:C.id,home:true,sid:R.sid},kind,lvl,owner:R.owner,name:R.name,tier:Math.min(3,sabTier(R)),A:0,G:sabGar(R),seed:prHash('olw'+galSeed()+R.sid+C.id)||1,
    alive:()=>S.player.docked==='station'&&S.player.sector===R.sid,done:o=>olwQDone(o,mis)};
  mis.lay=bdLayout(mis);{const L=mis.lay,O=L.obj,rm=O&&L.rooms.find(r=>r.id===O.room);if(rm)rm.name=`${olwShort(C)}'s quarters`;if(O){O.name='';O.sub='';O.useTxt=''}}
  const fr=drFrame(R);if(LR)lrLeave(true);let m='x';try{m=iwEnter(BD_SHIP,{dk:'station',O:fr.O,q:fr.q,sid:R.sid,x:{mis},hello:`Through the service door of ${R.name}. ${olwLabel(C)} is in their quarters at the end, with two of their crew. Beat them and they give up: walk up to cuff them. Then out the way you came.`})}catch(e){lrErr(e);LR=null}
  if(m!==''||!LR)return m||'The door would not open.';try{accRun(LR,P)}catch(e){lrErr(e)}return''}
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){const M=H&&H.mis;if(M&&M.outlQ&&s&&s.helm&&!H.mirror){bdSay(H.bd,M.outEnd?'Nothing more here: out the way you came':'Their quarters: they are here somewhere');return true}return o.apply(this,arguments)}}
function olwQDone(o,M){const P=S.player,R=S.stations[M.outl.sid],X=M.stlOut||{},caught=o.res==='down',ident=caught||!!X.ident,f=M.owner;
  if(ident&&FAC_IDS.includes(f)){try{smHeat(P,f,SM.heat.Heavy,caught?'caught in a harboured outlaw\'s quarters':'a raid on a harboured outlaw')}catch(e){}(P.known=P.known||{})[f]=S.T;feed(`${caught?'Caught':'Seen'}: ${sideName(f)} knows your face (Heavy heat).`,'bad')}
  if(caught&&R)try{cellStart(P,R,M)}catch(e){lrErr(e)}
  else try{if(!LR&&R&&P.docked==='station'&&P.sector===R.sid){drEnter();const H=LR,s=H&&H.st.find(s=>s.sabDoor);if(s){H.x=s.x;H.z=s.z;H.y=s.y||0;H.room=s.room||H.room}}}catch(e){lrErr(e)}}
// ---- warrants on the Jobs board: a pledger's stations, and the freeports
function olwMine(P){const k=pkeyOf(P),me=xPilotOfKey(k);return olwLive().filter(C=>Object.keys(C.hunt||{}).some(h=>xPilotOfKey(h)===me))}
function olwHeld(C,P){const me=xPilotOfKey(pkeyOf(P));return Object.keys(C.hunt||{}).some(h=>xPilotOfKey(h)===me)}
function olwTake(P,id){const C=olwById(id);if(!C||C.st==='dead'||C.st==='caught')return'That warrant is closed.';if(olwHeld(C,P))return'You hold this warrant already.';
  if(olwMine(P).length>=OUT.max)return`You can hold ${OUT.max} warrants at once.`;if(P.sworn&&P.sworn===C.marq)return`${olwLabel(C)} flies ${sideName(P.sworn)}'s letter of marque: not a warrant you can take.`;
  (C.hunt=C.hunt||{})[pkeyOf(P)]=S.T;const s=C.seen&&C.seen.sid;if(s&&DEF[s]&&s!==P.sector)P.route=s;
  return`✓ Warrant taken: ${olwLabel(C)}, dead or alive, ${fmt(olwBounty(C))} cr (${OUT.alive}× alive).${s&&DEF[s]?` Last seen in ${DEF[s].name}${s!==P.sector?': course set':''}.`:''}`}
function olwDrop(P,id){const C=olwById(id);if(!C||!olwHeld(C,P))return'That warrant isn\'t yours.';const me=xPilotOfKey(pkeyOf(P));for(const h of Object.keys(C.hunt))if(xPilotOfKey(h)===me)delete C.hunt[h];return'Warrant dropped.'}
// a tip on where it holes up: paid to the station's owner, into the journal as a marked lead (the galaxy map's panel shows it)
function olwTip(P,id){const C=olwById(id);if(!C||C.st==='dead'||C.st==='caught')return'That warrant is closed.';const R=P.docked==='station'?S.stations[P.sector]:null;if(!R||R.owner==='player'||R.owner==='brood')return'Nobody here sells tips.';
  P.olwTips=P.olwTips||{};const tk=C.id+'|'+R.sid+'|'+Math.floor(S.T/1800);if(P.olwTips[tk])return'"That\'s all I know about that one, for now."';if(P.credits<OUT.tip)return`A tip costs ${fmt(OUT.tip)} cr.`;
  const to=R.owner==='neutral'?'neutral':R.owner,paid=transfer('player',to,OUT.tip);if(paid!==OUT.tip){if(paid>0)transfer(to,'player',paid);return'The payment did not go through.'}P.olwTips[tk]=1;
  const rel=olwTr(C).rel!=null?olwTr(C).rel:OUT.tipRel,tru=Math.random()<rel,home=olwHome(C);let sid=home;if(!tru){const L=(C.trail||[]).filter(s=>s!==home);sid=L.length?pick(L):pick(NEIGH[home]||[home])}
  const c={key:'olw'+C.id+'@'+S.T,k:'outlaw',sid,ref:{out:C.id},relI:tru?3:2,tru,claim:tru?'now':'stale',txt:C.lair||!tru?`${olwLabel(C)}'s gang holes up in a gutted hulk in ${DEF[sid].name}. Come alongside slowly and go in on foot.`:`${olwLabel(C)} keeps rooms at ${S.stations[sid]?S.stations[sid].name:DEF[sid].name}, under ${fShort(C.marq)}'s letter of marque: the service door, when they are home.`};
  const L=wkLeadAdd(P,c,'contact',{name:R.name,sid:R.sid},false);if(L)L.mark=1;try{stEv(P,'rumour')}catch(e){}return`✓ The tip: "${c.txt}" · marked in your journal and on the galaxy map (${fmt(OUT.tip)} cr to ${sideName(to)})`}
{DOCK_ACT.on(['olwtake','olwdrop','olwtip'],o=>function(act,arg){if(act!=='olwtake'&&act!=='olwdrop'&&act!=='olwtip')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}
  dockErr=act==='olwtake'?olwTake(S.player,arg):act==='olwdrop'?olwDrop(S.player,arg):olwTip(S.player,arg);try{if(!$('dock').hidden)renderDock()}catch(e){}},'922_outlaws');}
try{CO_REMOTE.add('olwdrop')}catch(e){}
function olwSeenTxt(C,P){const s=C.seen;if(!s||!DEF[s.sid])return'not seen yet';const m=Math.max(0,Math.round((S.T-s.T)/60)),h=olwHops(P.sector,s.sid);return`last seen in ${DEF[s.sid].name}${h<9?` (${h?h+' jump'+(h>1?'s':''):'here'})`:''}, ${m<1?'just now':m+' min ago'}${m>=10?' (likely moved on: buy a tip, or ask a scout to tag them)':''}`}
function olwHow(C,P){return`${olwLabel(C)} is a ${C.tr}: ${olwTr(C).d}. ${C.kills?`${C.kills} kill${C.kills>1?'s':''}, `:''}${C.crimes} crime${C.crimes===1?'':'s'} on record. Flies a ${hullName(olwSide(C),C.cls)}${olwTr(C).wing?` with ${olwTr(C).wing} wingm${olwTr(C).wing>1?'en':'an'}`:', alone'}. ${C.marq?`Holds ${fShort(C.marq)}'s letter of marque: harboured at one of its stations.`:'Holes up in a lair somewhere in quiet space.'} Pledged: ${Object.keys(C.pl).map(k=>`${olwIss(k)} ${fmt(C.pl[k])} cr`).join(', ')}. Destroyed in flight or killed on foot pays the bounty (shared by damage in flight); taken alive on foot pays ${OUT.alive}×. Anyone may bring them in; the warrant tells you where they were last seen and counts as a job. A tip on where they hole up costs ${fmt(OUT.tip)} cr here.`}
{JOBS_H.on(null,o=>function(c,P){const out=o.apply(this,arguments);try{if(!olwOn()||!c||c.kind!=='station'||!Array.isArray(out))return out;
  for(const C of olwLive()){const mineJ=olwHeld(C,P),pl=Object.keys(C.pl||{});if(!mineJ&&!(c.owner==='neutral'||pl.includes(c.owner)))continue;if(c.owner===C.marq&&!mineJ)continue;
    const s=C.seen&&C.seen.sid,h=s?olwHops(P.sector,s):0;let title=`Wanted: ${olwLabel(C)}, dead or alive`,btn=null;const sub=`${C.tr} · ${olwSeenTxt(C,P)} · ${OUT.alive}× alive`;
    if(mineJ){title='★ '+title+' (your warrant)';if(s&&s!==P.sector)btn=['croute',s,'Set course']}else btn=['olwtake',C.id,'Take warrant'];
    out.push({id:'olw:'+C.id,by:olwTop(C)==='neutral'?null:olwTop(C),sid:s||null,ty:'fight',title:esc(title),sub:esc(sub),hops:h,where:s?(h?`${h} jump${h>1?'s':''}`:'here'):'anywhere',payN:olwBounty(C),pay:`${fmt(olwBounty(C))} cr`,btn,need:'',
      detail:()=>`<p class="note" style="margin:0">${esc(olwHow(C,P))}</p><div class="act" style="margin-top:8px;gap:6px"><button class="btn sm" type="button" data-act="olwtip" data-arg="${esc(C.id)}"${P.credits<OUT.tip?' disabled':''}>Buy a tip on where they hole up (${fmt(OUT.tip)} cr)</button>${mineJ?`<button class="btn sm" type="button" data-act="olwdrop" data-arg="${esc(C.id)}">Drop this warrant</button>`:''}</div>`})}}catch(e){console.error(e)}return out},'922_outlaws');}
// the HUD orders card and the journal's Active tab: one line per warrant held
function olwRows(P){return olwMine(P).map(C=>{const s=C.seen&&C.seen.sid;return`<div class="oi sd"><div class="om"><i class="otg cmb">Wanted</i>${esc(olwLabel(C))}</div><div class="os"><span>${esc(olwSeenTxt(C,P))}</span><span class="ok">${fmt(olwBounty(C))} cr</span><!--jrdrop:olwdrop:${esc(String(C.id))}--></div></div>`}).join('')}
{const o=jobHudRow;jobHudRow=function(){const r=o.apply(this,arguments);try{if(S&&S.player&&olwOn())return r+olwRows(S.player)}catch(e){}return r}}
// the galaxy map's system panel: a warrant holder sees where its outlaw was last seen, and anyone sees a hulk they know of
{const o=mpHtml;mpHtml=function(sid){let h=o.apply(this,arguments);try{if(S&&S.outl&&S.player){const P=S.player,L=olwLive().filter(C=>(olwHeld(C,P)&&C.seen&&C.seen.sid===sid));
    if(L.length)h+=`<div class="note" style="margin:6px 0 0;color:#ff8a7a">☠ ${L.map(C=>`${esc(olwLabel(C))}: ${esc(olwSeenTxt(C,P))}`).join(' · ')}</div>`}}catch(e){}return h}}
// the target panel: the price on its head
{const o=aceTgtLine;aceTgtLine=function(T){const h=o.apply(this,arguments);try{if(!T||!S.outl)return h;const C=T.outId?olwById(T.outId):T.pname&&String(T.pname).startsWith('☠ ')?S.outl.L.find(c=>T.pname==='☠ '+olwLabel(c)):null;
  if(C&&!T.outW)return h+`<div class="ts" style="color:#ff8a7a">☠ Wanted outlaw · ${esc(C.tr)} · bounty ${fmt(olwBounty(C))} cr${olwHeld(C,S.player)?' · your warrant':''}</div>`}catch(e){}return h}}
// ---- rumours: the barkeep or a dealer may know where an outlaw holes up (712_rumours.js)
{const o=wkCands;wkCands=function(sid,reach){const out=o.apply(this,arguments);try{if(S.outl)for(const C of olwLive()){const h=olwHome(C);if(h&&olwHops(sid,h)<=reach)out.push({key:'ou'+C.id+(C.lair?'L'+C.lair.id:'S'+h),k:'outlaw',sid:h,ref:{out:C.id}})}}catch(e){}return out}}
{const o=wkSay;wkSay=function(c,tru,r){if(c&&c.k==='outlaw'){const C=olwById(c.ref.out);if(!C)return'Nothing worth repeating.';let sid=c.sid;if(!tru){const L=(NEIGH[sid]||[]).filter(Boolean);if(L.length)sid=wkPick(r,L)}c.sid=sid;c.claim=tru?'now':'stale';
    return C.lair?`${olwLabel(C)}, the ${C.tr.toLowerCase()} with the price on their head, holes up with their gang in a gutted hulk in ${DEF[sid].name}.`:`${olwLabel(C)}, the ${C.tr.toLowerCase()} with the price on their head, keeps rooms at ${S.stations[sid]?S.stations[sid].name:DEF[sid].name} under ${fShort(C.marq)}'s protection.`}return o.apply(this,arguments)}}
try{if(typeof JR_KIND!=='undefined')JR_KIND.outlaw=['Wanted','#ff8a7a']}catch(e){}
// ---- the storyline: Act V (Offers)
try{const A=ACTS.find(a=>a.n===5);if(A&&!A.steps.some(s=>s[0]==='v_outlaw'))A.steps.push(['v_outlaw','Bring in a wanted outlaw, dead or alive (a warrant from the Jobs board)',900,P=>stCt(P,'outlaw')>=1])}catch(e){console.error(e)}
// ---- a saved galaxy: nothing is live on load
{const o=migrate;migrate=function(st){const r=o.apply(this,arguments);try{for(const C of(st&&st.outl&&st.outl.L)||[])C.live=false}catch(e){}return r}}
// ---- the playtest menu
function ptOlw(want){try{if(!S.outl||!olwLive().length){S.outl=S.outl||{L:[],arr:0};for(let i=0;i<6&&!olwLive().some(want);i++)olwNew()}}catch(e){console.error(e)}let C=olwLive().find(want);
  if(!C){for(let i=0;i<20&&!C;i++){const N=olwNew();if(N&&want(N))C=N}}return C}
function ptOlwLair(home){const C=ptOlw(C=>!!C.lair);if(!C)return'No outlaw with a lair could be made.';if(home){C.st='home';C.run=null;C.sector=olwHome(C);C.next=S.T+3600}else{C.st='out';C.run={k:'prowl',to:C.sector,path:[C.sector],leg:0,next:S.T,until:S.T+3600};C.sector=pick(NEIGH[olwHome(C)])}
  ptFly(C.lair.sid);const p=W.player,L=C.lair,o=rdir();p.x=L.x+o.x*(L.R+90);p.y=L.y+o.y*40;p.z=L.z+o.z*(L.R+90);p.vx=p.vy=p.vz=0;faceInstant(p,L.x-p.x,L.y-p.y,L.z-p.z);return''}
if(typeof PT_J!=='undefined'){PT_J.push(
  ['olw_lair','Outlaws','Alongside an outlaw\'s hulk, the outlaw at home','press the mining key to go in on foot: the crew, then the outlaw in the den; beat them and walk up to cuff them',()=>ptOlwLair(true)],
  ['olw_out','Outlaws','Alongside an outlaw\'s hulk, the outlaw away','only the crew and the stash',()=>ptOlwLair(false)],
  ['olw_fly','Outlaws','An outlaw jumps into your system','their ship and wing, tuned like an ace; destroy them for the bounty',()=>{const C=ptOlw(()=>true);if(!C)return'No outlaw could be made.';if(!W||S.player.docked)return'Launch first.';C.st='out';C.sector=W.sid;C.run={k:'prowl',to:W.sid,path:[W.sid],leg:0,next:S.T,until:S.T+900};const g=olwLiveSpawn(C,true);return g?'':'Their patron\'s stores could not fit a ship.'}],
  ['olw_quarters','Outlaws','A marque holder\'s quarters: the service door of their station','the door lists their quarters; Go in',()=>{const C=ptOlw(C=>!!C.marq);if(!C)return'No marque holder could be made.';C.st='home';C.run=null;C.sector=C.home.sid;C.next=S.T+3600;S.player.sworn=null;const m=ptWalk(C.home.sid);if(m)return m;S.player.accIn={sid:C.home.sid,until:S.T+1800,how:'stand'};const s=LR.st.find(s=>s.sabDoor);if(!ptStand(s))return'No service door.';lrUseS(s);return''}]);
  if(typeof PT_STORY!=='undefined')PT_STORY.push(['v_outlaw','olw_lair'])}
