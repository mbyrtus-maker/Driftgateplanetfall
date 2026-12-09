// ============================================================ STEP 6: colony service doors (8 Dec 2026; Opus)
// The user's answers (8 Dec 2026): at a colony you can hit "its storehouse, its power plant, its treasury vault, its ground
// defences"; who stands watch: "Colonists' militia" (weaker guards, more of them, easier to fool). UNTUNED: CSAB.
//   THE WAY IN  every colony you walk as a visitor (not your own, nor your sworn side's) has a SERVICE DOOR in its Spaceport
//             district (the spaceport hall, else the market hall or the pad yard). F lists the four targets; Go in and you are on
//             a stealth run through the colony's back rooms (seeded by the colony), its militia at ease.
//   MILITIA   guard tier basic, more of them than a station's garrison (CSAB.mil.g by stage), and slower to make you out: what
//             they see fills their suspicion at CSAB.mil.sus of a guard's rate.
//   TARGETS   storehouse   charges. Blown: CSAB.store of every good in the colony's store goes to the Outer drift (troops and colony
//                          kits stay: they are people and a crate, not stock). Nothing made or destroyed: the ledger stays exact.
//             power plant  charges. Blown: the colony's works stop for the time (c.sabDark): no farming, no specialty, no workshop
//                          plate and wire, no tax, no troops raised. Its people still eat.
//             vault        the hacking puzzle. Cracked: a cut of the owner's treasury (by stage, at most CSAB.vaultK of it), yours
//                          at once; caught inside and it goes back. Only where the owner has a treasury (a power's, the Compact's).
//             defences     a virus. Uploaded: the planet's gate goes dark for the time (pwOf(sid).dark, the planet war's own state):
//                          no scans, no defence fighters, and a power at war there may land and bombard.
//   OUT       back through the service door: identified costs heat and standing with the owner as at a station. Caught, you
//             wake in the colony's cell (the user, 8 Dec 2026: "Colonies have cells. Just work it in."): pay, escape or wait, as
//             at a station; friends get a Jailbreak through this same service door.
//   JOBS      (the user: "Jobs do send you to colonies quite frequently") a sabotage job from an officer or a contact picks its
//             target among the colonies and stations in reach together (the same reach, the same enemies), so colonies come
//             up in proportion to how many there are.
//   No door way is needed (no pass, bribe or disguise): the militia does not watch its doors as a garrison does (flag).
//   Host only: co-op pilots don't follow you in at a colony yet.
// Graphics hook for Fable: CW plan's P.sabDoor {x,z,yaw,room} (the door on the wall); the militia are boarding guards with
// H.mis.militia set (a look of their own is Fable's).
const CSAB={on:true,store:.35,vault:[2000,3000,4500,6000],vaultK:.06,mil:{g:[2.2,3,3.8,4.6],sus:.65},
  rooms:['hall','markt','yard','street'],
  t:{cstore:{name:'Storehouse',room:'Storehouse',how:'charges',dur:0,pay:600,txt:'blow the storehouse: a share of its goods lost to the drift'},
     cpower:{name:'Power plant',room:'Power plant',how:'charges',dur:1800,pay:900,txt:'blow the power plant: the colony\'s works stop'},
     cvault:{name:'Treasury vault',room:'Treasury vault',how:'virus',dur:0,pay:500,txt:'crack the vault: a cut of the owner\'s treasury'},
     cdef:{name:'Ground defences',room:'Defence control',how:'virus',dur:1200,pay:700,txt:'upload a virus to defence control: the planet\'s gate goes dark'}},
  order:['cstore','cpower','cvault','cdef']};
Object.assign(SAB.t,CSAB.t);
function csPurse(c){return c&&c.owner!=='player'&&S.econ.treasury[c.owner]!==undefined?c.owner:null}
function csVaultCut(c){const o=csPurse(c);return o?Math.max(0,Math.floor(Math.min(CSAB.vault[c.stage|0]||CSAB.vault[0],(S.econ.treasury[o]||0)*CSAB.vaultK))):0}
function csStore(c){let n=0;for(const k in c.store||{})if(k!=='trp'&&k!=='colkit')n+=invMass({[k]:c.store[k]||0});return n}
function csTargets(c){if(!c||c.owner==='brood')return[];const L=[];if(csStore(c)>0)L.push('cstore');L.push('cpower');if(csVaultCut(c)>0)L.push('cvault');L.push('cdef');return L}
function csMay(c,P){P=P||S.player;if(!c)return'Nothing here to hit.';if(cwRole(c,P)!=='guest')return'Not your own colony.';if(c.owner==='player'&&drKey(c.pid||'')===drKey(pkeyOf(P)))return'Not your own colony.';if(P.sworn&&c.owner===P.sworn)return`Not your own side's colony: you are sworn to ${sideName(P.sworn)}.`;return''}
function csDown(k,c){if(k==='cpower')return c.sabDark>S.T;if(k==='cdef')return pwDark(c.sid);return false}
// ---- the door, in the Spaceport district
{const o=CW_SITE.def.plan;CW_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{if(CSAB.on&&H.dist==='port'&&H.c&&!csMay(H.c,S.player)&&sabDoorPlace(P,CSAB.rooms)){const s=P.st.find(s=>s.id==='sabdoor');if(s){s.sabDoor=0;s.colDoor=1;s.sub='staff only · the colony\'s back rooms beyond (F)'}}}catch(e){lrErr(e)}return P}}
{const d=CW_SITE.def,o=d.use;d.use=function(H,s){if(s&&s.colDoor){dockErr='';lrPanel('csab');return true}return o.apply(this,arguments)}}
{const d=CW_SITE.def,o=d.panelHtml;d.panelHtml=function(H,k){if(k==='csab')return csDoorHtml(H);return o.apply(this,arguments)}}
{const d=CW_SITE.def,o=d.panelAct;d.panelAct=function(H,a,arg){if(a==='jbgo'){const m=cellJail(H.c,arg);if(m){dockErr=m;try{lrPanelDraw()}catch(e){}}return}if(a==='csgo'){const m=csEnter(H.c,arg);if(m){dockErr=m;try{lrPanelDraw()}catch(e){}}return}if(o)return o.apply(this,arguments)}}
function csDoorHtml(H){const c=H.c,P=S.player,why=csMay(c,P),L=csTargets(c),ow=c.owner==='player'?'its owner':sideName(c.owner);
  let h=`<div class="c-title" style="font-size:19px">Service door · ${esc(c.name)}</div><div class="c-sub" style="margin:4px 0 12px">Staff only. Beyond it: the colony's back rooms, the colonists' militia at ease (more of them than a garrison, slower to make you out). You go alone with your drone. ${esc(ow)} will remember a face the militia sees.</div>`;
  if(why)return h+`<div class="note">${esc(why)}</div>`;if(dockErr)h+=`<div class="note" style="color:#ffb07a">${esc(dockErr)}</div>`;
  h+=`<div style="text-align:left">${L.map(k=>{const T=CSAB.t[k],off=csDown(k,c),sub=k==='cstore'?` (${Math.round(CSAB.store*100)}% of ${fmt(Math.round(csStore(c)))} t)`:k==='cvault'?` (${fmt(csVaultCut(c))} cr from ${sideName(csPurse(c))}'s treasury)`:T.dur?` (${Math.round(T.dur/60)} min)`:'';
    const a=(P.asg||[]).find(a=>a.kind==='sabotage'&&a.state==='open'&&a.tgt.col===c.id&&a.tgt.what===k);return`<div style="display:flex;gap:10px;align-items:center;margin:0 0 8px"><div style="flex:1"><b>${esc(T.name)}</b>${a?` <span style="color:#7fe3a0">· your job for ${esc(a.gname)}</span>`:''}<div class="note" style="margin:2px 0 0">${esc(T.txt)}${sub} · ${T.how==='charges'?'charges: loud when they blow':k==='cvault'?'the lock: quiet':'a virus: quiet'}</div></div>
<button class="btn" type="button" data-lr="csgo" data-arg="${k}"${off?' disabled title="Already down"':''}>Go in</button></div>`}).join('')}</div>`;
  const held=typeof cellHeldAt==='function'?cellHeldAt(c,P):[];if(held.length)h+=`<div class="lab" style="margin:10px 0 6px;text-align:left">The cell block</div><div style="text-align:left">${held.map(Q=>`<div style="display:flex;gap:10px;align-items:center;margin:0 0 8px"><div style="flex:1"><b>${esc(Q.name||'A pilot')}</b><div class="note" style="margin:2px 0 0">held here: open the cells and they walk free</div></div><button class="btn pri" type="button" data-lr="jbgo" data-arg="${esc(pkeyOf(Q))}">Go in</button></div>`).join('')}</div>`;
  return h+`<div class="note" style="margin:8px 0 0">Unseen, nobody knows it was you. Seen and left a witness, or caught on camera and not wiped: heat and standing with ${esc(ow)}. Go down inside and you wake in the colony's cell.</div>`}
// ---- going in
function csEnter(c,what){const P=S.player,why=csMay(c,P);if(why)return why;if(!csTargets(c).includes(what))return'There is no such target here.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The walk is for the pilot at the dock.';if(csDown(what,c))return'Already down.';
  const T=CSAB.t[what],st=c.stage|0,cid=c.id;
  const mis={real:1,stealth:1,noBay:1,militia:1,sab:{what,sid:c.sid,owner:c.owner,col:cid},kind:st>=2?'station':'depot',lvl:st>=2?st-1:0,owner:c.owner==='player'?S.player.faction:c.owner,name:c.name,tier:0,A:0,G:CSAB.mil.g[st]||CSAB.mil.g[0],seed:prHash('csab'+galSeed()+cid)||1,
    alive:H=>{const c2=cwCol(S.player);return!!(c2&&c2.id===cid)},done:o=>csDone(o,mis)};
  mis.lay=bdLayout(mis);{const L=mis.lay,O=L.obj,rm=O&&L.rooms.find(r=>r.id===O.room);if(rm)rm.name=T.room;if(O){O.name=T.name;O.sub=what==='cvault'?'F: crack the lock':T.how==='charges'?'F: plant the charges':'F: upload the virus';O.useTxt=what==='cvault'?'Crack the lock':T.how==='charges'?'Plant the charges':'Upload the virus'}}
  const fr=cwFrame(c,'port',P);if(LR)lrLeave(true);let m='x';
  try{m=iwEnter(BD_SHIP,{dk:'col',O:fr.O,q:fr.q,sid:c.sid,x:{mis},hello:`Through the service door of ${c.name}. ${T.name}: ${what==='cvault'?'crack the lock':T.how==='charges'?'plant the charges':'upload the virus'}, then out the way you came. Unseen, nobody knows it was you.`})}catch(e){lrErr(e);LR=null}
  if(m!==''||!LR)return m||'The door would not open.';try{stEv(P,'csgo')}catch(e){}return''}
// the militia: slower to make you out
{const o=stlFill;stlFill=function(H,f,K,s,dtp,rb){const v=o.apply(this,arguments);return H&&H.mis&&H.mis.militia&&!rb&&v<1?v*CSAB.mil.sus:v}}
// ---- what it does (sabApply hands a colony here)
{const o=sabApply;sabApply=function(what,R,P){if(!CSAB.t[what])return o.apply(this,arguments);if(R)csApply(what,R,P)}}
function csApply(what,c,P){const nm=`${c.name} (${PLANETS[c.sid].name})`,T=CSAB.t[what];
  if(what==='cstore'){let n=0;S.drift=S.drift||{};for(const k of Object.keys(c.store||{})){if(k==='trp'||k==='colkit')continue;const q=Math.floor((c.store[k]||0)*CSAB.store*100)/100;if(q>0){inv.take(c.store,k,q);inv.add(S.drift,k,q);n+=q}}allFeed(`⚡ Sabotage: the storehouse at ${nm} is blown. ${fmt(Math.round(n))} units of its goods are lost to the drift.`,'warn')}
  else if(what==='cpower'){c.sabDark=S.T+T.dur;allFeed(`⚡ Sabotage: the power plant at ${nm} is down. Its works stop for ${Math.round(T.dur/60)} minutes.`,'warn')}
  else if(what==='cdef'){const w=pwOf(c.sid);if(w){w.dark=Math.max(w.dark||0,S.T+T.dur);w.holder=null}allFeed(`⚡ Sabotage: ${nm}'s defence control is down. The gate of ${PLANETS[c.sid].name} is dark for ${Math.round(T.dur/60)} minutes.`,'warn')}
  else if(what==='cvault'){const H=LR,o=csPurse(c),n=csVaultCut(c),got=n>0&&o?transfer(o,'player',n):0;if(H&&H.mis&&H.mis.sab&&H.mis.sab.col===c.id){H.mis.csTook=(H.mis.csTook||0)+got;if(H.bd)bdSay(H.bd,`The vault: ${fmt(got)} cr are yours. Now get out unseen`)}}
  if(P)for(const a of P.asg||[])if(a.state==='open'&&a.kind==='sabotage'&&a.tgt.col===c.id&&a.tgt.what===what){a.state='done';a.doneT=S.T;keyFeed(pkeyOf(P),`✓ Assignment done: ${T.name.toLowerCase()} at ${c.name}. Report to ${a.gname} at ${a.at} to be paid.`,'good');break}
  try{if(P)stEv(P,'csdone')}catch(e){}}
// ---- out (or caught)
function csDone(o,M){const P=S.player,c=coById(M.sab.col),X=M.stlOut||{},T=CSAB.t[M.sab.what],f=M.sab.owner,fac=f!=='player'&&S.econ.treasury[f]!==undefined;
  if(M.sabSet&&!M.sabBlown){M.sabBlown=1;if(c)csApply(M.sab.what,c,P)}
  const caught=o.res==='down',ident=caught||!!X.ident,kill=X.kill|0,ko=X.ko|0,done=!M.jail&&!!(M.sabDoneNow||M.sabSet||M.sabBlown);let line='';
  if(caught&&M.csTook>0){transfer('player',csPurse(c)||'neutral',Math.min(M.csTook,Math.max(0,Math.floor(P.credits))));M.csTook=0}
  if(ident){const H0=SAB.heat,S0=SAB.stand,heat=(caught?H0.caught:0)+H0.ident+kill*H0.kill+ko*H0.ko,st=(caught?S0.caught:0)+S0.ident+kill*S0.kill+ko*S0.ko;
    if(fac){try{smHeat(P,f,heat,caught?'caught on a sabotage run':'seen on a sabotage run')}catch(e){}try{standAdd(f,-st,caught?'caught sabotaging':'sabotage, identified',P)}catch(e){}}(P.known=P.known||{})[f]=S.T;
    line=` ${caught?'Caught':'Identified'}: ${f==='player'?'the owner':sideName(f)} knows your face${FAC_IDS.includes(f)?` (heat +${Math.round(heat)})`:''}${fac?`, standing −${Math.round(st)}`:''}.`}
  else line=' Nobody knows it was you.';
  if(caught){feed(`✕ Caught inside ${c?c.name:'the colony'} by its militia.${line}`,'bad');if(c&&typeof cellStart==='function'){try{cellStart(P,c,M)}catch(e){lrErr(e)}}return}
  else feed(`${done&&!M.jail?'✓ '+T.name+' hit':'You came back out'} at ${c?c.name:'the colony'}.${M.csTook?` ${fmt(M.csTook)} cr from the vault.`:''}${line}${ko||kill?` ${ko} knocked out, ${kill} killed.`:''}`,done?'good':'info');
  // back out through the service door, onto the street
  try{if(!LR&&c&&cwCol(P)&&cwCol(P).id===c.id){cwEnter();const H=LR,s=H&&H.st.find(s=>s.colDoor);if(s){H.x=s.x;H.z=s.z;H.y=s.y||0;H.room=s.room||H.room;H.yaw=Math.atan2(H.x-s.a[0],H.z-s.a[1])}}}catch(e){lrErr(e)}}
// troops are not raised while the power is out
{const o=pwTroopTick;pwTroopTick=function(c){if(c&&c.sabDark>S.T)return;return o.apply(this,arguments)}}
// the colony's own screen says so
{const o=coHtml;coHtml=function(c0){let h=o.apply(this,arguments);try{const c=c0;if(c&&c.sabDark>S.T&&typeof h==='string')h=`<div class="note" style="color:#ffb07a;margin:0 0 8px"><b>Power plant down: the works are stopped for ${Math.ceil((c.sabDark-S.T)/60)} min</b> · sabotage</div>`+h}catch(e){}return h}}
// ---- the storyline: Act V beside station sabotage
(function(){if(typeof ACTS==='undefined')return;const a=ACTS.find(a=>a.n===5);if(a&&!a.steps.some(s=>s[0]==='v_colsab'))a.steps.push(['v_colsab','Hit a colony through its service door: its storehouse, power plant, vault or ground defences',700,P=>stCt(P,'csdone')>=1])})();
// ---- the playtest menu
function ptColWalk(){const c=ptColony();if(!c)return null;S.player.sworn=null;let m='';try{m=cwEnter()}catch(e){lrErr(e)}return LR?c:null}
function ptCsIn(what,place){const c=ptColWalk();if(!c)return'No colony to walk.';const k=csTargets(c).includes(what)?what:'cpower';const e=csEnter(c,k);if(e)return e;try{if(!LR.bd)LR.site.def.tick(LR);if(place)place(LR)}catch(err){lrErr(err)}return''}
if(typeof PT_J!=='undefined'){PT_J.push(
  ['cs_door','Sabotage','A colony\'s service door (Halcyon\'s, in the Spaceport district)','F: storehouse, power plant, vault, ground defences; Go in',()=>{const c=ptColWalk();if(!c)return'No colony to walk.';const s=LR.st.find(s=>s.colDoor);if(!ptStand(s))return'No service door placed.';lrUseS(s);return''}],
  ['cs_power','Sabotage','At a colony\'s power plant, inside (the way cleared)','F plants the charges; out, or they blow: the colony\'s works stop',()=>ptCsIn('cpower',ptSabAtObj)],
  ['cs_def','Sabotage','At a colony\'s defence control, inside (the way cleared)','F: the virus; the planet\'s gate goes dark',()=>ptCsIn('cdef',ptSabAtObj)],
  ['cs_run','Sabotage','A colony run from the start (the storehouse), the militia at ease','more guards than a station, slower to make you out',()=>ptCsIn('cstore')]);
  if(typeof PT_STORY!=='undefined')PT_STORY.push(['v_colsab','cs_power'])}
// ---- held: no walking the colony's streets while you are in its cell (the escape is the cell block's own walk)
{const o=cwEnter;cwEnter=function(){if(typeof cellOf==='function'&&cellOf(S.player))return'You are held in a cell.';return o.apply(this,arguments)}}
// ---- jobs: a sabotage job names a colony as often as a station (one pick among both: the same reach, the same enemies)
{const o=wkOffers;wkOffers=function(g,pl,P){const out=o.apply(this,arguments);try{const i=out.findIndex(x=>x.kind==='sabotage'&&/\|s$/.test(x.key));if(i<0||!CSAB.on)return out;const x=out[i],tier=g.kind==='contact'?wkTier(P,g.id):1;
    const foes=g.kind==='official'?FAC_IDS.filter(f=>f!==g.payer&&warWith(g.payer,f)):null,ok=c=>c&&c.owner!=='brood'&&c.owner!==g.payer&&(foes?foes.includes(c.owner):c.owner!=='player')&&HOP[pl.sid]&&HOP[pl.sid][c.sid]!==undefined;
    const cs=(S.cols||[]).filter(ok).sort((a,b)=>HOP[pl.sid][a.sid]-HOP[pl.sid][b.sid]||a.id-b.id),nr=cs.filter(c=>HOP[pl.sid][c.sid]<=SAB.reach+tier),L=nr.length?nr:cs.slice(0,3);if(!L.length)return out;
    const ns=Object.values(S.stations).filter(R=>R&&R.hull>0&&R.kind!=='hive'&&R.owner!=='brood'&&R.owner!==g.payer&&(foes?foes.includes(R.owner):R.owner!=='player')&&HOP[pl.sid]&&HOP[pl.sid][R.sid]!==undefined&&HOP[pl.sid][R.sid]<=SAB.reach+tier).length||1;
    const r=wkRng('csj|'+x.key+'|'+pkeyOf(P));if(r()>=L.length/(L.length+ns))return out;const c=L[Math.floor(r()*L.length)],tg=csTargets(c);if(!tg.length)return out;const what=tg[Math.floor(r()*tg.length)],T=CSAB.t[what];
    const cap=Math.floor(wkPurse(g.payer)*WKA.cap),pay=Math.min(cap,Math.round((SAB.pay+(T.pay||0))*(1+WKA.pay.tier*(tier-1))/10)*10);if(pay<WKA.min)return out;
    out[i]=Object.assign({},x,{pay,tgt:{sid:c.sid,col:c.id,what,owner:c.owner},sid:c.sid,txt:`${c.name}, the ${(CO.st[c.stage]||'colony').toLowerCase()} on ${PLANETS[c.sid].name} (${sideName(c.owner)}). Get in through its service door in the Spaceport district and ${T.txt.replace(/:.*$/,'')}. Don't be seen: if the militia know your face, we never met.`})}catch(e){lrErr(e)}return out}}
// ---- the playtest menu: held at a colony, and a friend to break out of one
function ptColCell(){const c=ptColony();if(!c)return null;S.player.sworn=null;try{const F=bdFoot();F.own.w.carbine=1;F.wpn='carbine'}catch(e){}cellStart(S.player,c,{});return c}
if(typeof PT_J!=='undefined')PT_J.push(
  ['cs_cell','Capture','Held in a colony\'s cell (Halcyon\'s)','pay, try to escape, or wait, as at a station',()=>ptColCell()?'':'No colony.'],
  ['cs_jail','Capture','A jailbreak at a colony (a friend held there)','the colony\'s service door offers the cell block',()=>{const c=ptColWalk();if(!c)return'No colony to walk.';S.pilots=S.pilots||{};const k='ptfriend';S.pilots[k]=S.pilots[k]||{name:'Ada Playtest',stand:{},credits:0,asg:[],cargo:{},vault:{},heat:{},ships:[],tiers:{},sector:c.sid,docked:'col'};
    S.pilots[k].cell={sid:c.sid,col:c.id,owner:c.owner,name:c.name,T:S.T,until:S.T+CELL.wait,ransom:BRD.ransom,seized:[]};const s=LR.st.find(s=>s.colDoor);if(!ptStand(s))return'No service door.';lrUseS(s);return''}]);
