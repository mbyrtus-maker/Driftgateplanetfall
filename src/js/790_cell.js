// ============================================================ STEP 6 STAGE 4: capture, the cell, escape and jailbreak (7 Dec 2026; Opus)
// The user's decisions (PLANETFALL_DESIGN.md, step 6 decisions; the design doc's Decided list): "go down or get caught and you wake in a
// cell. Pay a ransom, escape, or wait to be traded. You lose the loadout you carried." The ransom goes to the captor; the gear you
// carried turns up in a black-market dealer's stock to buy back; waiting it out, everyone is released after a set time with a
// standing loss with the captor; your ship stays impounded where it docked until you are out; co-op partners get a jailbreak.
//   CAUGHT    on a sabotage or heist run (down inside): you wake in a cell at that station (P.cell). The weapon, armour, drone and
//             tools you carried are taken (gone from what you own) and turn up in black-market dealers' stock (the back room and
//             the roaming dealers) as "your seized gear", to buy back (CELL.buyK of their price). The supplies you carried in are
//             gone. Heat and standing as stage 2 says for being caught.
//   THE CELL  a page over everything: pay the ransom (BRD.ransom, or all you have, to the captor's treasury) and walk out;
//             try to ESCAPE; or WAIT: released when CELL.wait game seconds have passed, with CELL.stand standing lost with the
//             captor. Your ship is impounded meanwhile (no undocking, no walking the station).
//   ESCAPE    a short stealth run of the cell block (CELL.escN compartments, a light garrison), with a sidearm you lifted, light
//             armour, no drone and no kit; reach the way out at the end. Out: free, more heat (CELL.escHeat). Down again: back in the
//             cell, the wait longer (CELL.again).
//   JAILBREAK  while a pilot is in a cell, every other pilot in the galaxy has a Jailbreak assignment for them: the same service
//             door at that station offers "the cell block"; reach its console and the prisoner walks free (no ransom, no wait).
//             FLAG: guests cannot run stealth runs yet (co-op on a stealth run is not built), so a guest in a cell can be freed by
//             the host, and the host by nobody but themselves for now.
// UNTUNED: CELL.
const CELL={wait:1200,stand:5,buyK:.6,escN:3,escG:1.5,escHeat:15,again:600};
// (8 Dec 2026, the user: "Colonies have cells. Just work it in.") a cell is at a station or at a colony (C.col)
function cellIsCol(R){return!!(R&&R.pop!==undefined&&R.stage!==undefined&&typeof coById==='function'&&coById(R.id)===R)}
function cellPlace(C){return C?(C.col!=null?coById(C.col):S.stations[C.sid]):null}
function cellWord(C){return C&&C.col!=null?'the colony':'the station'}
function cellOf(P){P=P||S.player;return P&&P.cell&&cellPlace(P.cell)?P.cell:null}
// ---- caught: the cell, the gear taken (and put on the black market), the jailbreak offered to the others
function cellStart(P,R,M){const F=bdFoot(),seized=[],take=(t,k,label,price)=>{if(!k||k==='none')return;if(t==='w'&&!F.own.w[k])return;if(t==='a'&&!F.own.a[k])return;if(t==='d'&&!F.own.d[k])return;if(t==='u'&&!F.own.u[k])return;
    delete F.own[t][k];seized.push({key:t+':'+k,label,price:Math.max(1,Math.round((price||500)*CELL.buyK)),T:S.T,from:R.sid})};
  take('w',F.wpn,BRD.wpn[F.wpn]&&BRD.wpn[F.wpn].name,VND.wpn[F.wpn]);take('a',F.armor,BRD.armorT[F.armor]&&BRD.armorT[F.armor].name,VND.armor[F.armor]);take('d',F.drone,BRD.drones[F.drone]&&BRD.drones[F.drone].name+' · '+BRD.drones[F.drone].kind,VND.drone[F.drone]);
  for(const u of F.util||[])if(VND.util[u])take('u',u,BRD.util[u].name,VND.util[u]);
  // what is left to carry next time: the first of what you still own (else nothing: the locker shows it)
  F.wpn=BRD.wpnOrder.find(k=>F.own.w[k])||F.wpn;F.armor=Object.keys(BRD.armorT).find(k=>F.own.a[k])||F.armor;F.drone=BRD.drones.order.find(k=>F.own.d[k])||'none';F.util=(F.util||[]).filter(u=>F.own.u[u]||!VND.util[u]);
  P.seized=(P.seized||[]).concat(seized).slice(-12);
  const isC=cellIsCol(R);P.cell={sid:R.sid,col:isC?R.id:undefined,owner:R.owner,name:R.name,T:S.T,until:S.T+CELL.wait,ransom:BRD.ransom,seized:seized.map(x=>x.label)};
  for(const Q of allPilots()){if(!Q||Q===P)continue;Q.asg=Q.asg||[];if(Q.asg.some(a=>a.kind==='jailbreak'&&a.state==='open'&&a.tgt.pid===pkeyOf(P)))continue;Q.asg.push({id:S.nextId++,key:'jb|'+pkeyOf(P)+'|'+S.T,gid:'jb',gname:P.name||'a pilot',gkind:'friend',payer:null,kind:'jailbreak',tgt:{sid:R.sid,col:isC?R.id:undefined,pid:pkeyOf(P),who:P.name||'a pilot'},sid:R.sid,pay:0,txt:`${P.name||'A pilot'} is in a cell at ${R.name} (${isC?'a colony in ':''}${DEF[R.sid].name}). Get in through ${isC?'the colony\'s service door (its Spaceport district)':'a service door'} and open the cell block.`,at:R.name,atK:isC?'col:'+R.id:'st:'+R.sid,atSid:R.sid,T:S.T,state:'open'});try{keyFeed(pkeyOf(Q),`⛓ ${P.name||'A pilot'} is held at ${R.name}: a Jailbreak is in your journal.`,'warn')}catch(e){}}
  try{if($('dock').hidden)openDock('home')}catch(e){}cellShow()}
function cellFree(P,how){const C=cellOf(P);if(!C)return;const R=cellPlace(C),wd=cellWord(C);P.cell=null;
  for(const Q of allPilots())for(const a of(Q&&Q.asg)||[])if(a.kind==='jailbreak'&&a.state==='open'&&a.tgt.pid===pkeyOf(P)){a.state=how==='jailbreak'&&Q.jbDoing?'paid':'failed';a.why=how==='jailbreak'?'':'They are out.';a.paidT=S.T}
  cellShow();const txt=how==='ransom'?`You paid ${fmt(C.paid||0)} cr and walked out of the cells at ${R?R.name:wd}.`:how==='wait'?`Released from the cells at ${R?R.name:wd} (standing −${CELL.stand} with ${sideName(C.owner)}).`:how==='client'?`Your client paid ${fmt(C.paid||0)} cr for you, quietly, and you walked out of the cells at ${R?R.name:wd}.`:how==='escape'?`You broke out of the cells at ${R?R.name:wd}. They will be looking for you.`:`Your friends broke you out of the cells at ${R?R.name:wd}.`;
  keyFeed(pkeyOf(P),'🔓 '+txt,'good');try{if(P===S.player&&$('dock').hidden)openDock('home')}catch(e){}try{save()}catch(e){}}
function cellRansom(P){const C=cellOf(P);if(!C)return'';const to=S.econ.treasury[C.owner]!==undefined?C.owner:'neutral',paid=transfer('player',to,Math.min(C.ransom,Math.max(0,Math.floor(P.credits))));C.paid=paid;cellFree(P,'ransom');return''}
// waited out: released when the time is up (the galaxy's own tick), standing lost with the captor
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S)for(const P of allPilots()){const C=cellOf(P);if(C&&S.T>=C.until){try{standAdd(C.owner,-CELL.stand,'held in their cells',P)}catch(e){}cellFree(P,'wait')}}}catch(e){console.error(e)}return r}}
// the ship impounded: no undocking, no walking the station while you are held
{const o=undock;undock=function(){if(cellOf(S.player)){flash('Your ship is impounded while you are held.',true);return}return o.apply(this,arguments)}}
{const o=drEnter;drEnter=function(){if(cellOf(S.player)&&!(LR&&LR.mis&&LR.mis.cellEsc))return'You are held in a cell.';return o.apply(this,arguments)}}
// ---- the cell page (over everything, as the boarding's cell is)
function cellShow(){let el=document.getElementById('stlCell');const C=S&&cellOf(S.player);if(!C||LR){if(el)el.style.display='none';return}
  if(!el){el=document.createElement('div');el.id='stlCell';el.style.cssText='position:fixed;inset:0;z-index:9000;background:rgba(4,5,8,.97);display:flex;align-items:center;justify-content:center;text-align:center;color:#ece4cf;font:500 15px/1.7 "JetBrains Mono",monospace';document.body.appendChild(el);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-cell]');if(!b)return;const k=b.dataset.cell;if(k==='pay')cellRansom(S.player);else if(k==='esc'){const m=cellEscape();if(m)flash(m,true)}})}
  const P=S.player,pay=Math.min(C.ransom,Math.floor(P.credits)),left=Math.max(0,Math.ceil(C.until-S.T)),key=[C.name,pay,Math.ceil(left/5)].join('|');if(el.style.display==='flex'&&el.dataset.k===key)return;el.dataset.k=key;el.style.display='flex';
  el.innerHTML=`<div style="max-width:720px;padding:24px"><div style="color:#ff9a8a;font-weight:700;font-size:26px;letter-spacing:.12em;margin-bottom:18px">HELD</div><div>You wake in a cell at ${esc(C.name)}, held by ${esc(sideName(C.owner))}.</div>
<div>${C.seized&&C.seized.length?`They took ${esc(C.seized.join(', '))}. It will turn up on the black market.`:'They took what you carried.'} Your ship is impounded.</div>
<div style="margin-top:12px">Released in <b>${fmtT(left)}</b> if you wait (and ${esc(sideName(C.owner))} will think less of you).</div>${pay<C.ransom?`<div style="opacity:.8">The ransom is ${fmt(C.ransom)} cr: you have ${fmt(pay)}, and they will take it.</div>`:''}
<div style="display:flex;gap:12px;justify-content:center;margin-top:24px;flex-wrap:wrap"><button class="btn pri" type="button" data-cell="pay">Pay ${fmt(pay)} cr and walk out</button><button class="btn" type="button" data-cell="esc">Try to escape</button></div>
<div style="opacity:.6;margin-top:14px;font-size:12px">Or wait: the galaxy goes on. Friends in the galaxy have a Jailbreak in their journals.</div></div>`}
{const o=drawOverlay;drawOverlay=function(){const r=o.apply(this,arguments);try{if(S&&S.player)cellShow()}catch(e){}return r}}
// ---- escape: a short stealth run of the cell block, a lifted sidearm, nothing else
function cellBlockMis(R,esc,done){const isC=cellIsCol(R),lay={real:0,stealth:1,noBay:1,kind:'escort',lvl:0,owner:R.owner==='player'?S.player.faction:R.owner,name:`${R.name} · the cell block`,tier:isC?0:sabTier(R),A:0,G:CELL.escG,seed:prHash('cell'+galSeed()+(isC?'c'+R.id:R.sid))||1,
    alive:isC?H=>{const c=cwCol(S.player);return!!(c&&c.id===R.id)}:H=>S.player.docked==='station'&&S.player.sector===R.sid,done};if(isC)lay.militia=1;
  if(esc)lay.cellEsc=1;else lay.jail=1;lay.lay=bdLayout(lay);const L=lay.lay,O=L.obj,rm=O&&L.rooms.find(r=>r.id===O.room),first=L.rooms[0];if(first&&esc)first.name='Your cell';if(rm)rm.name=esc?'Gatehouse':'Cell block';if(O){O.name=esc?'The way out':'Cell controls';O.sub=esc?'F: slip out':'F: open the cells';O.useTxt=esc?'Slip out':'Open the cells'}return lay}
function cellEscape(){const P=S.player,C=cellOf(P),R=C&&cellPlace(C);if(!R)return'';if(LR)return'';const mis=cellBlockMis(R,true,o=>{const X=mis.stlOut||{};if(o.res==='win'){try{smHeat(P,C.owner,CELL.escHeat,'broke out of the cells')}catch(e){}(P.known=P.known||{})[C.owner]=S.T;cellFree(P,'escape')}else{C.until=Math.max(C.until,S.T)+CELL.again;flash(o.res==='down'?'Caught again: back in the cell, and longer.':'Back in your cell.',true);cellShow()}});
  const fr=cellFrame(R);let m='x';try{m=iwEnter(BD_SHIP,{dk:fr.dk,O:fr.O,q:fr.q,sid:R.sid,x:{mis},hello:'The lock gives. A sidearm off the rack, nothing else: get through the cell block and out, unseen.'})}catch(e){lrErr(e);LR=null}
  if(m!==''||!LR)return m||'The door holds.';try{const el=document.getElementById('stlCell');if(el)el.style.display='none'}catch(e){}return''}
// on the escape you have a lifted sidearm, light armour, no drone, no kit
{const d=BD_SHIP.def,o=d.tick;d.tick=function(H){const fresh=!H.bd;const r=o.apply(this,arguments);try{if(fresh&&H.bd&&H.mis&&H.mis.cellEsc){const B=H.bd;B.wpn='pistols';B.upg={};if(B.drone)B.drone=null;bdKit(B,[],'light');B.armor=B.armorMax}}catch(e){lrErr(e)}return r}}
// the objective of either: the way out (escape) or the cell controls (jailbreak)
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){const M=H&&H.mis;if(s&&s.helm&&M&&(M.cellEsc||M.jail)&&!H.mirror){if(M.cellEsc){bdEnd(H,'win');return true}const B=H.bd;if(!B.stl.obj){B.stl.obj=1;M.jailDone=1;bdSnd('hackOk');bdSay(B,'The cells are open. Now get out the way you came')}return true}return o.apply(this,arguments)}}
// ---- jailbreak: the service door offers the cell block where a pilot you know is held
function cellFrame(R){if(cellIsCol(R)){const f=cwFrame(R,'port',S.player);return{dk:'col',O:f.O,q:f.q}}const f=drFrame(R);return{dk:'station',O:f.O,q:f.q}}
function cellAt(C,R){return cellIsCol(R)?C.col===R.id:C.col==null&&C.sid===R.sid}
function cellHeldAt(R,P){return allPilots().filter(Q=>Q&&Q!==P&&cellOf(Q)&&cellAt(Q.cell,R))}
{const o=sabDoorHtml;sabDoorHtml=function(H){let h=o.apply(this,arguments);try{const L=cellHeldAt(H.R,S.player);if(!L.length)return h;const add=`<div class="lab" style="margin:10px 0 6px;text-align:left">The cell block</div><div style="text-align:left">${L.map(Q=>`<div style="display:flex;gap:10px;align-items:center;margin:0 0 8px"><div style="flex:1"><b>${esc(Q.name||'A pilot')}</b><div class="note" style="margin:2px 0 0">held here: open the cells and they walk free</div></div><button class="btn pri" type="button" data-lr="jbgo" data-arg="${esc(pkeyOf(Q))}">Go in</button></div>`).join('')}</div>`,i=h.lastIndexOf('<div class="note" style="margin:8px 0 0">');return i>0?h.slice(0,i)+add+h.slice(i):h+add}catch(e){lrErr(e)}return h}}
{const d=DR_SITE.def,o=d.panelAct;d.panelAct=function(H,a,arg){if(a==='jbgo'){const m=cellJail(H.R,arg);if(m){dockErr=m;try{lrPanelDraw()}catch(e){}}return}return o.apply(this,arguments)}}
function cellJail(R,pid){const P=S.player,Q=allPilots().find(x=>x&&pkeyOf(x)===pid);if(!Q||!cellOf(Q)||!cellAt(Q.cell,R))return'Nobody of yours is held here.';const isC=cellIsCol(R),why=isC?csMay(R,P):sabMay(R,P);if(why)return why;
  const mis=cellBlockMis(R,false,o=>{if(mis.jailDone&&o.res!=='down'){P.jbDoing=1;try{cellFree(Q,'jailbreak')}finally{P.jbDoing=0}try{stEv(P,'jailbreak')}catch(e){}}return isC?csDone(o,Object.assign({},mis,{sab:{what:'cstore',sid:R.sid,owner:R.owner,col:R.id},sabSet:false,sabBlown:true,jail:1})):sabDone(o,Object.assign({},mis,{sab:{what:'reactor',sid:R.sid,owner:R.owner},sabSet:false,sabBlown:true,hsQuiet:1}))});
  const fr=cellFrame(R);if(LR)lrLeave(true);let m='x';try{m=iwEnter(BD_SHIP,{dk:fr.dk,O:fr.O,q:fr.q,sid:R.sid,x:{mis},hello:`Into the cell block of ${R.name}: open the cells for ${Q.name||'your friend'}, then out the way you came.`})}catch(e){lrErr(e);LR=null}
  if(m!==''||!LR)return m||'The door would not open.';return''}
// ---- caught on a sabotage or heist run: the cell instead of a ransom at the door (the supplies you carried are gone too)
{const o=bdEnd;bdEnd=function(H,res,keep){const M=H&&H.mis;let left=null;try{if(res==='down'&&M&&M.stealth&&M.real&&H.bd&&H.bd.kit0)left=bdKitNow(H.bd)}catch(e){}const r=o.apply(this,arguments);
  try{if(left){const F=bdFoot();for(const k in left)F.stock[k]=Math.max(0,(F.stock[k]|0)-(left[k]|0))}}catch(e){lrErr(e)}return r}}
// ---- your seized gear, on the black market (back rooms and roaming dealers), to buy back
{const o=vdStock;vdStock=function(pl,v){const out=o.apply(this,arguments);try{if(v&&v.kind==='black'){const P=S.player;for(const x of (P.seized||[]).slice().reverse())out.unshift({key:x.key,label:`${x.label} (your seized gear)`,grp:'Your seized gear',price:x.price,qty:1,seized:1})}}catch(e){lrErr(e)}return out}}
{const o=vdBuy;vdBuy=function(arg){const r=o.apply(this,arguments);try{if(/^✓/.test(r||'')){const key=String(arg).split('|')[2],P=S.player,i=(P.seized||[]).findIndex(x=>x.key===key);if(i>=0)P.seized.splice(i,1)}}catch(e){lrErr(e)}return r}}
// ---- in the journal
WK_KN.jailbreak='Jailbreak';
// ---- the storyline: Act V (a pilot who has run quiet work has met the cells, or freed a friend)
(function(){if(typeof ACTS==='undefined')return;const a=ACTS.find(a=>a.n===5);if(a&&!a.steps.some(s=>s[0]==='v_cell'))a.steps.push(['v_cell','Get out of a cell without paying: escape, or break a friend out',700,P=>stCt(P,'cellout')+stCt(P,'jailbreak')>=1])})();
{const o=cellFree;cellFree=function(P,how){const r=o.apply(this,arguments);try{if(how==='escape')stEv(P,'cellout')}catch(e){}return r}}
// ---- the playtest menu (every jump starts out of the cell)
{const o=ptClear;ptClear=function(){try{if(S&&S.player&&S.player.cell){S.player.cell=null;cellShow()}}catch(e){}return o.apply(this,arguments)}}
function ptCell(){const R=ptSabPlace();if(!R)return'No Varkesh station.';S.player.sworn=null;ptDock(R.sid);ptCash(5000);try{const F=bdFoot();F.own.w.carbine=1;F.wpn='carbine';F.own.d.combat=1;F.drone='combat'}catch(e){}cellStart(S.player,R,{});return''}
if(typeof PT_J!=='undefined'){PT_J.push(
  ['cell','Capture','Held in a cell (a Varkesh station)','pay, try to escape, or wait; your seized gear turns up at a black-market dealer',()=>ptCell()],
  ['cell_esc','Capture','The escape: the cell block from your cell','a lifted sidearm, nothing else; reach the way out unseen',()=>{const m=ptCell();if(m)return m;return cellEscape()}],
  ['jail','Capture','A jailbreak (a friend held at a Varkesh station)','the service door offers the cell block; open the cells and they walk free',()=>{const R=ptSabPlace();if(!R)return'No Varkesh station.';S.pilots=S.pilots||{};const k='ptfriend';S.pilots[k]=S.pilots[k]||{name:'Ada Playtest',stand:{},credits:0,asg:[],cargo:{},vault:{},heat:{},ships:[],tiers:{},sector:R.sid,docked:'station'};S.pilots[k].cell={sid:R.sid,owner:R.owner,name:R.name,T:S.T,until:S.T+CELL.wait,ransom:BRD.ransom,seized:[]};
    S.player.sworn=null;const m=ptWalk(R.sid);if(m)return m;S.player.accIn={sid:R.sid,until:S.T+1800,how:'stand'};const s=LR.st.find(s=>s.sabDoor);if(!ptStand(s))return'No service door.';lrUseS(s);return''}]);
  if(typeof PT_STORY!=='undefined')PT_STORY.push(['v_cell','cell_esc'])}
