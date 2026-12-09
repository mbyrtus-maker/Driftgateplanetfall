// ============================================================ What on-foot work does to the galaxy (the user, 9 Dec 2026; built 9 Dec 2026)
// "Walk-around missions that move the galaxy", stage 3: the mission-by-mission effects the user agreed (decision cards, 9 Dec 2026).
// Every effect is a move the galaxy already makes (relations REL, a declared faction's standing, colony loyalty, a timer, a real
// transfer); nothing is made. UNTUNED numbers in WKG.
//   CAUGHT OR IDENTIFIED on a broker's job (sabotage, a heist, colony sabotage): the captor learns who sent you. The client's
//     relations with the victim fall (WKG.relCaught; a declared faction's standing with that power if the victim is a player
//     faction); a maker's CEO exposed is replaced by its board; a Wrecker disowns you instead (the client stays hidden, and you lose
//     WKG.wreckerStand more standing with the victim). A Clean Hands client pays your ransom and you walk out.
//   COLONY LOYALTY ("Yes, at starting sizes"): a blown storehouse or power plant WKG.loySab (−10); a saboteur caught by the militia
//     WKG.loyRally (+3, the colony rallies); a case solved at the scene WKG.loySolved (+5), a wrong accusation WKG.loyWrong (−5), a
//     failed case WKG.loyFail (−8). A case at a station moves the loyalty of the station owner's colonies in that system.
//   CASES FROM SCHEMES ("Every case from a real scheme"): every case with a culprit has a real boss behind it (cs.boss): a power
//     other than the scene's owner, the Dread Pirate, or (a sabotaged ship) a maker's CEO. Solved, the boss is exposed: relations
//     with the scene's owner fall by MYS.rel (the old faction-on-faction murders already did this, and still do), a CEO is replaced.
//   COURIER PACKETS from schemes act on delivery: an Agitator's arms run takes WKG.armsLoy (−6) off the target colony's loyalty; a
//     Spymaster's sealed report gives the client the schemes of the power whose station received it (the AI acts as on a sold copy).
//   FLIGHT RECORDERS: a capital wreck remembers who killed it; its recorder handed in (any salvage assignment) shows it, and the
//     wreck's power's relations with the killer fall by WKG.recRel.
//   A LEADER KILLED at home: its schemes die with it (stage 2) and the colonies of its home system lose WKG.killLoy (−3).
Object.assign(WKG,{relCaught:6,wreckerStand:4,loySab:-10,loyRally:3,loySolved:5,loyWrong:-5,loyFail:-8,armsLoy:-6,recRel:4,killLoy:-3});
function scLoy(c,n,why){if(!c||!n||c.owner==='brood')return;try{loyAdd(c,n);if(why&&c.owner==='player')keyFeed(pkeyOf(baseOwnerP(c)||S.player),`${c.name}: loyalty ${n>0?'+':''}${n} (${why}).`,n>0?'good':'bad')}catch(e){lrErr(e)}}
// the colonies a place's loyalty means: the colony itself, or the station owner's colonies in its system
function scLoyCols(pk){if(!pk)return[];if(String(pk).startsWith('col:')){const c=coById(+String(pk).slice(4));return c?[c]:[]}const pl=wkPlaceAny(pk);if(!pl)return[];const R=S.stations[pl.sid];if(!R)return[];return(S.cols||[]).filter(c=>c&&c.sid===R.sid&&c.owner===R.owner)}
// ---- a CEO exposed: the board replaces them (a new CEO rolls a new secret, and the old one's schemes die)
function scCeoOut(m,why){const c=ceOf(m);if(!c||c.dead)return;const old=c.ceo;c.ceo=pick(CE.ceos.filter(x=>x!==old));c.ceoT=S.T;try{ceNews(m,`'s board has replaced its CEO after ${why}: out goes a ${old}, in comes a ${c.ceo}.`,true)}catch(e){}}
// ---- the client exposed
function scExpose(boss,v,P,why){if(!boss||!v)return'';const pv=String(v).startsWith('pf:'),vF=pv?allPilots().find(Q=>Q&&Q.decl&&drKey(pkeyOf(Q))===v.slice(3)):null;
  if(FAC_IDS.includes(boss)){if(FAC_IDS.includes(v)&&v!==boss)relAdd(v,boss,-WKG.relCaught,why);else if(vF)try{fsAdd(vF,boss,-WKG.relCaught,why)}catch(e){}}
  else if(String(boss).startsWith('corp_'))scCeoOut(boss.slice(5),why);
  try{chron(`${scVictimName(v)} learns that ${scBossName(boss)} was behind ${why}.`,'',FAC_IDS.filter(f=>f===boss||f===v))}catch(e){}
  return` They learn who sent you: ${scBossName(boss)}.`}
function scAsgAt(P,sid,col){return(P.asg||[]).find(a=>(a.state==='open'||a.state==='done')&&a.boss&&a.tgt&&(col!=null?a.tgt.col===col:a.tgt.col==null&&a.tgt.sid===sid))||null}
function scCaughtFx(P,M,caught,ident,place,owner){if(!ident||!place||M.scExp)return;M.scExp=1;const a=scAsgAt(P,M.sab.sid,M.sab.col);if(!a)return;const v=scVictim(owner,place);
  if(a.sec==='Wrecker'){try{if(FAC_IDS.includes(owner))standAdd(owner,-WKG.wreckerStand,'disowned by your client',P)}catch(e){}keyFeed(pkeyOf(P),'Your client disowns you: nobody will say who sent you, and the blame is all yours.','bad');return}
  const m=scExpose(a.boss,v,P,`the attack on ${place.name}`);if(m)keyFeed(pkeyOf(P),'⚠'+m,'bad');
  if(caught&&a.sec==='Clean Hands'){const C=cellOf(P);if(C){const paid=transfer(a.boss,S.econ.treasury[C.owner]!==undefined?C.owner:'neutral',Math.min(C.ransom||0,Math.max(0,Math.floor(wkPurse(a.boss)))));C.paid=paid;cellFree(P,'client')}}}
{const o=sabDone;sabDone=function(o2,M){const P=S.player,X=(M&&M.stlOut)||{},caught=o2&&o2.res==='down',ident=caught||!!X.ident,R=M&&M.sab&&S.stations[M.sab.sid],own=M&&M.sab&&M.sab.owner;const r=o.apply(this,arguments);
  try{if(WKG.on&&M&&M.sab&&!M.jail&&!M.cellEsc)scCaughtFx(P,M,caught,ident,R,own)}catch(e){lrErr(e)}return r}}
{const o=csDone;csDone=function(o2,M){const P=S.player,X=(M&&M.stlOut)||{},caught=o2&&o2.res==='down',ident=caught||!!X.ident,c=M&&M.sab&&coById(M.sab.col),own=M&&M.sab&&M.sab.owner;const r=o.apply(this,arguments);
  try{if(WKG.on&&M&&M.sab&&!M.jail&&!M.cellEsc){if(caught&&c)scLoy(c,WKG.loyRally,'a saboteur caught');scCaughtFx(P,M,caught,ident,c,own)}}catch(e){lrErr(e)}return r}}
// ---- colony sabotage hits loyalty at once
{const o=csApply;csApply=function(what,c,P){const r=o.apply(this,arguments);try{if(WKG.on&&c&&(what==='cstore'||what==='cpower'))scLoy(c,WKG.loySab,what==='cstore'?'its storehouse blown':'its power plant blown')}catch(e){lrErr(e)}return r}}
// ---- cases come from schemes
function scCaseBoss(cs,key){if(cs.agent)return cs.agent;const r=wkRng('mysb|'+key),own=mysPlaceOwner(cs.scene);let L=[];
  if(cs.type==='sabotage'){L=Object.keys(MAKERS).filter(m=>ceOf(m)&&!ceOf(m).dead).map(m=>'corp_'+m);const sb=L.filter(b=>scSecret(b)==='Saboteur');if(sb.length)L=sb}
  if(!L.length||r()<.3)L=L.concat(FAC_IDS.filter(f=>f!==own&&leaderOf(f)),dpOf()&&own!=='pirate'?['pirate']:[]);return L.length?L[Math.floor(r()*L.length)]:null}
{const o=mysGen;mysGen=function(key,g,pl,force){const cs=o.apply(this,arguments);try{if(WKG.on&&cs&&cs.cul>=0&&!cs.boss){cs.boss=scCaseBoss(cs,key);if(cs.boss&&!cs.agent){const c=cs.clues.find(c=>c.id==='rec');if(c&&!/traced to/.test(c.txt))c.txt+=` And a credit chit traced to ${scBossName(cs.boss)}.`}}}catch(e){lrErr(e)}return cs}}
{const o=mysDone;mysDone=function(P,a,how){const was=a&&a.state;const r=o.apply(this,arguments);try{if(WKG.on&&was==='open'&&a.state!=='open'){const cs=a.tgt.cs;for(const c of scLoyCols(cs.scene))scLoy(c,WKG.loySolved,'a case solved');
    if(cs.boss&&!cs.agent&&cs.cul>=0){const own=mysPlaceOwner(cs.scene);let v=FAC_IDS.includes(own)?own:null;if(own==='player'){const pl=wkPlaceAny(cs.scene);v=scVictim('player',cs.scene.startsWith('col:')?coById(+cs.scene.slice(4)):S.stations[pl&&pl.sid])}
      if(v&&v!==cs.boss){const m=scExpose(cs.boss,v,P,`the ${mysType(a)==='murder'?'killing':mysType(a)==='sabotage'?'sabotage':'disappearance'} at ${mysPkName(cs.scene)}`);if(m)keyFeed(pkeyOf(P),'⚠ Case closed.'+m,'good')}}}}catch(e){lrErr(e)}return r}}
{const o=mysWrong;mysWrong=function(P,a,i){const r=o.apply(this,arguments);try{if(WKG.on)for(const c of scLoyCols(a.tgt.cs.scene))scLoy(c,WKG.loyWrong,'the wrong person accused')}catch(e){lrErr(e)}return r}}
{const o=mysFail;mysFail=function(P,a,why){const was=a&&a.state;const r=o.apply(this,arguments);try{if(WKG.on&&was==='open')for(const c of scLoyCols(a.tgt.cs.scene))scLoy(c,WKG.loyFail,'a case gone cold')}catch(e){lrErr(e)}return r}}
// ---- a scheme's courier packet, delivered
{const o=scDone;scDone=function(e,P,a){const r=o.apply(this,arguments);try{if(!WKG.on||!e)return r;
    if(e.kind==='courier'&&e.tgt.fx==='arms'&&e.tgt.col!=null){const c=coById(e.tgt.col);if(c&&c.owner!==scSide(e.boss))scLoy(c,WKG.armsLoy,'arms for the restless')}
    if(e.kind==='courier'&&e.tgt.fx==='intel'&&FAC_IDS.includes(e.boss)){const R=S.stations[e.tgt.st],f=R&&R.owner;if(FAC_IDS.includes(f)&&f!==e.boss)scActOn(e.boss,{f,sch:scCopy(f)})}}catch(x){lrErr(x)}return r}}
// ---- flight recorders name the killer
{const o=killShip;killShip=function(e,src,at){const n0=(S&&S.ruins||[]).length;const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.ruins&&S.ruins.length>n0&&e){const s=S.ruins[S.ruins.length-1],by=src?sideNorm(src):null;if(s&&s.sz==='C'&&!s.lost)s.lost={side:sideNorm(e.side||(e.rec&&e.rec.owner)),by,T:S.T}}}catch(x){}return r}}
{const o=wkSettle;wkSettle=function(P,a,how){const r=o.apply(this,arguments);try{if(WKG.on&&a.kind==='salvage'&&a.what==='flight recorder'){const s=ruById(a.tgt.ru),L=s&&s.lost;if(L&&FAC_IDS.includes(L.side)&&FAC_IDS.includes(L.by)&&L.side!==L.by&&!s.recShown){s.recShown=1;relAdd(L.side,L.by,-WKG.recRel,'a flight recorder');keyFeed(pkeyOf(P),`The flight recorder shows ${sideName(L.by)} killed the ship: ${sideName(L.side)} will remember.`,'')}}}catch(x){lrErr(x)}return r}}
// ---- a leader killed: its home system's colonies shaken
{const o=succession;succession=function(f,cause,by){const r=o.apply(this,arguments);try{if(WKG.on&&cause==='killed'){const h=FAC_HOME(f);for(const c of S.cols||[])if(c&&c.sid===h&&c.owner===f)scLoy(c,WKG.killLoy)}}catch(x){lrErr(x)}return r}}
