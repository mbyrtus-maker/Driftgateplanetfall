// ============================================================ STEP 6 STAGE 3: heists (Walk around design, 7 Dec 2026; Opus)
// The same stealth runs as sabotage (the same service door, the place's own back rooms, the garrison at ease), to steal instead of
// break. The user's decisions (PLANETFALL_DESIGN.md, step 6 decisions): loot moves real goods and credits between real owners; you carry
// out only what you and your drone can carry, delivered to your stash; each co-op pilot their own loot.
//   VAULT     anywhere a treasury stands behind the place (a power's, the Compact's at a freeport, the Unbound's at a haven): crack it
//             (the hacking puzzle a tier up) and HST.vault[kind] cr (or HST.vaultK of the treasury, if less) move from that treasury
//             to you at once (credits weigh nothing).
//   ARCHIVE   a power's station: its schemes (the hidden jobs its leader has out, and the leader's secret). A data copy you carry; sell it to a duty officer of a power at
//             war with it, paid from that power's treasury (HST.intel, capped as assignments are). The buyer's sight of the seller's
//             systems is recorded (S.hsIntel) for HST.intelT s. FLAG: the AI powers see the whole galaxy already, so this has no
//             effect on them yet; a fog of war for the AI is a separate design.
//   R&D LAB   a maker's home station while it runs an R&D project: copy the design. The victim's project goes back a stage (trials to
//             materials, materials to design, design starts over). Sell the copy to another maker's fixer: paid from that maker's
//             purse; if that maker is in its own design stage, it skips it.
//   PROTOTYPE LAB  the same lab: its prototype parts (the project's own goods, S.corp[m].rd.proto) and the works' components (the
//             maker's own parts in its store): real goods with weight, taken up to what you and your drone carry (WKW.carry), into
//             your bag (counted in the ledger), and out by a Compact freighter to your stash, as a wreck walk's finds go.
//   CAUGHT    everything you took goes back where it came from (credits to the treasury, goods to their store, the copy torn up);
//             then the sabotage rules for being caught (identified, heat, standing, ransom until stage 4's cell).
// Heat and standing on the way out follow the sabotage rules (identified only). UNTUNED: HST. Co-op: each pilot's bag is their own
// (P.wkBag), but co-op on a stealth run is not in yet (flag).
const HST={on:true,vault:{core:12000,station:6000,depot:3500,freeport:3500},vaultK:.08,intel:4500,intelT:2700,rd:5000,dupK:.25,
  t:{vault:{name:'Vault',room:'Vault',use:'Crack the vault'},intel:{name:'Archive',room:'Archive',use:'Copy the schemes'},rd:{name:'R&D lab',room:'R&D lab',use:'Copy the design'},proto:{name:'Prototype lab',room:'Prototype lab',use:'Open the lab'}},
  order:['vault','intel','rd','proto']};
// the maker whose home this is, with a project running
function hsMaker(R){for(const m in MAKERS){let h=null;try{h=mkAtHome(m)}catch(e){}const c=ceOf(m);if(h&&h.sid===R.sid&&c&&!c.dead&&c.rd)return m}return null}
function hsPurse(R){return R.owner==='player'?null:S.econ.treasury[R.owner]!==undefined?R.owner:null}
function hsTargets(R){if(!R||R.kind==='hive'||R.owner==='brood'||R.owner==='player')return[];const L=[];if(hsPurse(R))L.push('vault');if(FAC_IDS.includes(R.owner))L.push('intel');const m=hsMaker(R);if(m){L.push('rd');if(hsProtoInv(m,R).length)L.push('proto')}return L}
function hsProtoInv(m,R){const c=ceOf(m),out=[];if(c&&c.rd&&c.rd.proto)for(const k of Object.keys(c.rd.proto).sort())if(c.rd.proto[k]>0)out.push({src:'proto',k,n:c.rd.proto[k]});
  const st=mkStock(R);for(const k of Object.keys(st).sort())if(st[k]>0&&ITEMS[k]&&ITEMS[k].maker===m)out.push({src:'store',k,n:st[k]});return out}
function hsVaultCut(R){const k=R.kind==='core'?'core':R.owner==='neutral'?'freeport':R.pst?'station':'depot',o=hsPurse(R);return o?Math.max(0,Math.floor(Math.min(HST.vault[k],(S.econ.treasury[o]||0)*HST.vaultK))):0}
// ---- the door's list: the heists below the sabotage targets
{const o=sabDoorHtml;sabDoorHtml=function(H){let h=o.apply(this,arguments);try{const R=H.R,P=S.player;if(!HST.on||sabMay(R,P))return h;const L=hsTargets(R);if(!L.length)return h;const m=hsMaker(R);
    const row=k=>{const T=HST.t[k],sub=k==='vault'?`${fmt(hsVaultCut(R))} cr from ${sideName(R.owner)}'s treasury`:k==='intel'?`${sideName(R.owner)}'s schemes: sell them to a power they name, or one at war with them`:k==='rd'?`${MAKERS[m].name}'s design: their project goes back a stage; sell the copy to another maker`:`${MAKERS[m].name}'s prototype parts and components: as much as you can carry (${wkCap(P)} t)`;
      return`<div style="display:flex;gap:10px;align-items:center;margin:0 0 8px"><div style="flex:1"><b>${esc(T.name)}</b><div class="note" style="margin:2px 0 0">${esc(sub)}</div></div><button class="btn" type="button" data-lr="hsgo" data-arg="${k}">Go in</button></div>`};
    const add=`<div class="lab" style="margin:10px 0 6px;text-align:left">Heists</div><div style="text-align:left">${L.map(row).join('')}</div>`,i=h.lastIndexOf('<div class="note" style="margin:8px 0 0">');return i>0?h.slice(0,i)+add+h.slice(i):h+add}catch(e){lrErr(e)}return h}}
{const d=DR_SITE.def,o=d.panelAct;d.panelAct=function(H,a,arg){if(a==='hsgo'){const m=hsEnter(H.R,arg);if(m){dockErr=m;try{lrPanelDraw()}catch(e){}}return}return o.apply(this,arguments)}}
function hsEnter(R,what){const P=S.player,why=sabMay(R,P);if(why)return why;if(!hsTargets(R).includes(what))return'Nothing like that here.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The walk is for the pilot at the dock.';
  const T=HST.t[what],core=R.kind==='core',kind=core||R.pst?'station':'depot',lvl=core?5:R.pst?asbStaLvl(R):0,m=what==='rd'||what==='proto'?hsMaker(R):null;
  const mis={real:1,stealth:1,noBay:1,hs:{what,sid:R.sid,owner:R.owner,m,took:{cr:0,goods:[],data:null}},kind,lvl,owner:R.owner,name:R.name,tier:sabTier(R),A:0,G:sabGar(R),seed:prHash('sab'+galSeed()+R.sid)||1,
    alive:H=>S.player.docked==='station'&&S.player.sector===R.sid,done:o=>hsDone(o,mis)};
  mis.lay=bdLayout(mis);{const L=mis.lay,O=L.obj,rm=O&&L.rooms.find(r=>r.id===O.room);if(rm)rm.name=T.room;if(O){O.name=T.name;O.sub=what==='proto'?'F: hack the lock · T: cut it with the torch':'F: '+T.use.toLowerCase();O.useTxt=T.use}}
  const fr=drFrame(R);if(LR)lrLeave(true);let mm='x';
  try{mm=iwEnter(BD_SHIP,{dk:'station',O:fr.O,q:fr.q,sid:R.sid,x:{mis},hello:`Through the service door of ${R.name}. ${T.name}: ${T.use.toLowerCase()}, then out the way you came with what you can carry (${wkCap(P)} t).`})}catch(e){lrErr(e);LR=null}
  if(mm!==''||!LR)return mm||'The door would not open.';return''}
// ---- at the target: the hacking puzzle a tier up, then the take
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){const M=H&&H.mis;if(s&&s.helm&&M&&M.hs&&!H.mirror){const B=H.bd,X=B.hs=B.hs||{};
    if(X.open&&M.hs.what==='proto'){lrPanel('hsloot');return true}if(X.open){bdSay(B,'Done here: get out the way you came');return true}
    if(!H.hack||H.hack.what!=='hs')bdHackStart(H,'hs',Math.min(2,(M.tier|0)+1));else lrPanel('hack');return true}return o.apply(this,arguments)}}
{const o=bdGateOpen;bdGateOpen=function(H,id,why){if(id==='hs'&&H&&H.mis&&H.mis.hs){hsCrack(H);return}return o.apply(this,arguments)}}
{const o=bdHackHtml;bdHackHtml=function(H){const h=o.apply(this,arguments);return H&&H.hack&&H.hack.what==='hs'?h.replace('Door lock',esc(HST.t[H.mis.hs.what].name)):h}}
function hsCrack(H){const B=H.bd,X=B.hs=B.hs||{},M=H.mis,Y=M.hs,R=S.stations[Y.sid],P=S.player;X.open=1;bdSnd('hackOk');
  if(Y.what==='vault'){const o=hsPurse(R),n=hsVaultCut(R),got=n>0?transfer(o,'player',n):0;Y.took.cr=got;B.stl.obj=1;bdSay(B,`The vault: ${fmt(got)} cr are yours. Now get out unseen`)}
  else if(Y.what==='intel'){Y.took.data={k:'intel',f:R.owner,T:S.T};B.stl.obj=1;bdSay(B,`${sideName(R.owner)}'s schemes, copied. Sell them to a power they name, or one at war with them`)}
  else if(Y.what==='rd'){const c=ceOf(Y.m),p=c&&c.rd;if(p){Y.took.data={k:'rd',m:Y.m,id:p.id,g:p.g,T:S.T};Y.back=hsSetBack(p)}B.stl.obj=1;bdSay(B,`${MAKERS[Y.m].name}'s design, copied: their project is set back. Sell the copy to another maker`)}
  else{B.stl.obj=1;lrPanel('hsloot');bdSay(B,'The lab is open: take what you can carry')}}
// the victim's project goes back a stage
function hsSetBack(p){const was=p.stage;if(p.stage==='trials'){p.stage='materials';p.until=S.T+rnd(...RD.mat)}else if(p.stage==='materials'){p.stage='design';p.until=S.T+RD.design[p.g]}else p.until=S.T+RD.design[p.g];return was}
// ---- the prototype lab: take what you can carry (into your bag, counted in the ledger)
function hsLootHtml(H){const M=H.mis,Y=M.hs,R=S.stations[Y.sid],P=S.player,L=hsProtoInv(Y.m,R),bag=wkBag(P),cap=wkCap(P,H.bd),used=invMass(bag),left=Math.max(0,cap-used);
  return`<div class="c-title" style="font-size:19px">${esc(MAKERS[Y.m].name)} · prototype lab</div><div class="c-sub" style="margin:4px 0 10px">You carry ${fmt(Math.round(used*10)/10)} of ${cap} t. What you carry out goes by a Compact freighter to your stash.</div>
<div style="text-align:left">${L.length?L.map((x,i)=>{const w=Math.max(.01,invMass({[x.k]:1})),can=Math.floor(Math.min(x.n,left/w)*100)/100;return`<div style="display:flex;gap:8px;align-items:center;margin:0 0 6px"><div style="flex:1">${esc(ITEMS[x.k]?ITEMS[x.k].name:x.k)} <span class="note">· ${fmt(Math.round(x.n*100)/100)} ${x.src==='proto'?'(prototype parts)':'(the works\' stock)'}</span></div><button class="btn" type="button" data-lr="hstake" data-arg="${i}"${can>0?'':' disabled'}>Take ${fmt(can)}</button></div>`}).join(''):'<div class="note">Nothing left here.</div>'}</div>
<div class="note" style="margin:8px 0 0"><kbd>Esc</kbd> steps back · F at the lab opens this again</div>`}
function hsTake(H,i){const M=H.mis,Y=M.hs,R=S.stations[Y.sid],P=S.player,L=hsProtoInv(Y.m,R),x=L[+i];if(!x)return;const bag=wkBag(P),cap=wkCap(P,H.bd),left=Math.max(0,cap-invMass(bag)),w=Math.max(.01,invMass({[x.k]:1})),n=Math.floor(Math.min(x.n,left/w)*100)/100;if(n<=0){bdSay(H.bd,'You can carry no more');return}
  const from=x.src==='proto'?ceOf(Y.m).rd.proto:mkStock(R);inv.take(from,x.k,n);inv.add(bag,x.k,n);Y.took.goods.push({src:x.src,k:x.k,n});bdSnd('pickup');lrPanelDraw()}
{const d=BD_SHIP.def,o=d.panelHtml;d.panelHtml=function(H,k){if(k==='hsloot')return hsLootHtml(H);return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.panelAct;d.panelAct=function(H,a,arg){if(a==='hstake'){hsTake(H,arg);return}return o.apply(this,arguments)}}
// ---- out (or caught): settle what you took
function hsDone(o,M){const P=S.player,Y=M.hs,R=S.stations[Y.sid],caught=o.res==='down';
  if(caught){if(Y.took.cr>0){const o2=hsPurse(R)||'neutral';transfer('player',o2,Math.min(Y.took.cr,Math.max(0,Math.floor(P.credits))))}const bag=wkBag(P);for(const g of Y.took.goods){const n=Math.min(g.n,bag[g.k]||0);if(n<=0)continue;inv.take(bag,g.k,n);const c=ceOf(Y.m);inv.add(g.src==='proto'&&c&&c.rd?c.rd.proto:mkStock(R),g.k,n)}Y.took={cr:0,goods:[],data:null}}
  else{if(Y.took.data){P.hsData=P.hsData||[];P.hsData.push(Y.took.data)}let del='';if(Y.took.goods.length)try{del=wkDeliver(P,{tgt:{sid:Y.sid}})||''}catch(e){lrErr(e)}
    const got=Y.took.cr||Y.took.goods.length||Y.took.data;if(got){try{stEv(P,'heistdone')}catch(e){}feed(`✓ Heist at ${R?R.name:'the station'}: ${Y.took.cr?fmt(Y.took.cr)+' cr':''}${Y.took.data?(Y.took.data.k==='intel'?`${sideName(Y.took.data.f)}'s schemes`:`${MAKERS[Y.took.data.m].name}'s design`)+' (to sell)':''}${Y.took.goods.length?'goods':''}. ${del}`,'good')}}
  // the rest is the sabotage's coming out: heat and standing if identified, the ransom if caught, back on the public deck
  return sabDone(o,Object.assign({},M,{sab:{what:'reactor',sid:Y.sid,owner:Y.owner},sabSet:false,sabBlown:true,sabDoneNow:false,hsQuiet:1}))}
// ---- selling what you copied: a duty officer at war with the archive's power; another maker's fixer for a design
function hsBuyerFor(g,P){const L=P.hsData||[];if(g.kind==='official'&&FAC_IDS.includes(g.payer))return L.findIndex(x=>x.k==='intel'&&x.f!==g.payer&&warWith(g.payer,x.f));if(g.kind==='fixer')return L.findIndex(x=>x.k==='rd'&&'corp_'+x.m!==g.payer);return-1}
function hsSell(P,g,i){const x=(P.hsData||[])[i];if(!x)return'';const cap=Math.floor(wkPurse(g.payer)*WKA.cap),dupKey=x.k==='intel'?x.f:'rd:'+x.m,dup=((S.hsIntel||{})[g.payer]||{})[dupKey]>S.T,pay=Math.round(Math.min(cap,x.k==='intel'?HST.intel:HST.rd)*(dup?HST.dupK:1)),got=pay>0?transfer(g.payer,'player',pay):0;P.hsData.splice(i,1);
  if(x.k==='intel'){S.hsIntel=S.hsIntel||{};(S.hsIntel[g.payer]=S.hsIntel[g.payer]||{})[x.f]=S.T+HST.intelT;if(!dup)try{standWork(P,g.payer,4,'war intel')}catch(e){}}
  else{S.hsIntel=S.hsIntel||{};(S.hsIntel[g.payer]=S.hsIntel[g.payer]||{})[dupKey]=S.T+HST.intelT;const b=g.payer.slice(5),c=ceOf(b);if(c&&c.rd&&c.rd.stage==='design')c.rd.until=S.T}
  try{stEv(P,'heistsold')}catch(e){}return`✓ Sold: ${x.k==='intel'?`${sideName(x.f)}'s schemes`:`${MAKERS[x.m].name}'s design`} for ${fmt(got)} cr${dup?' (they bought one of these lately: a quarter of the price)':''}.`}
{const o=wkGiverTalk;wkGiverTalk=function(H,gid,i0){const r=o.apply(this,arguments);try{const P=S.player,pl=wkPlaceH(H),g=pl&&wkGiversAt(pl,P).find(x=>x.id===gid),D=H.wkD;if(!g||!D)return r;const i=hsBuyerFor(g,P);if(i<0)return r;const x=P.hsData[i];
    D.opts.splice(Math.max(0,D.opts.length-1),0,{t:`"I have something you'll want." (${x.k==='intel'?sideName(x.f)+'\'s schemes':MAKERS[x.m].name+'\'s design'})`,fn:H2=>{dockClick('hssell',[pl.k,g.id,i].join('|~|'));const m=dockErr;wkGiverTalk(H2,gid,0);H2.wkD.lines.unshift(m);dockErr=''}});try{lrPanelDraw()}catch(e){}}catch(e){lrErr(e)}return r}}
{DOCK_ACT.on(["hssell"],o=>function(act,arg){if(act==='hssell'){const[pk,gid,i]=String(arg).split('|~|'),P=S.player,{g}=wkGiverOf(pk,gid,P);dockErr=g?hsSell(P,g,+i):'They are not here.';return}return o.apply(this,arguments)},'778_planart');}
// ---- the storyline: Act V beside sabotage
(function(){if(typeof ACTS==='undefined')return;const a=ACTS.find(a=>a.n===5);if(a&&!a.steps.some(s=>s[0]==='v_heist'))a.steps.push(['v_heist','Pull a heist: through a service door, take a vault, a design or a prototype, and get it out',900,P=>stCt(P,'heistdone')>=1])})();
// ---- the playtest menu
function ptHsIn(what,place){let R=null;if(what==='rd'||what==='proto'){for(const m in MAKERS){const h=mkAtHome(m),c=ceOf(m);if(!h||!c||c.dead)continue;if(!c.rd){const id=Object.keys(ITEMS).find(k=>ITEMS[k].maker===m);if(id)c.rd={id,g:2,stage:'materials',until:S.T+600,proto:{},t0:S.T}}if(c.rd&&what==='proto'&&!hsProtoInv(m,h).length)devLedger(()=>{inv.add(c.rd.proto,'fe',4)});R=h;break}}else R=ptSabPlace();
  if(!R)return'No such place.';S.player.sworn=null;const m=ptWalk(R.sid);if(m)return m;const e=hsEnter(R,what);if(e)return e;try{if(!LR.bd)LR.site.def.tick(LR);if(place)place(LR)}catch(err){lrErr(err)}return''}
if(typeof PT_J!=='undefined'){PT_J.push(
  ['hs_vault','Heists','At a vault, inside (the way cleared)','F: crack it (the puzzle); the credits move from the treasury to you',()=>ptHsIn('vault',ptSabAtObj)],
  ['hs_proto','Heists','At a maker\'s prototype lab, inside (the way cleared)','F: hack the lock (notes in the rooms around give some of the code), or T: cut it with the torch (slow, loud); take what you can carry; out by the door and it goes to your stash',()=>ptHsIn('proto',ptSabAtObj)],
  ['hs_rd','Heists','At a maker\'s R&D lab, inside (the way cleared)','F: copy the design (their project goes back a stage); sell it to another maker\'s fixer',()=>ptHsIn('rd',ptSabAtObj)]);
  if(typeof PT_STORY!=='undefined')PT_STORY.push(['v_heist','hs_vault'])}
