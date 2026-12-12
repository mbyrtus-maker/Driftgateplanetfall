// ==== The company overseer: an AI CEO for a pilot's company (Matt, 11 Dec 2026; persistent test copy only)
// Matt: "I think we only put the AI overseer on a faction. We will need it for a company as well. It essentially functions as a
// CEO of a maker." and "When declaring a faction both roles will need to be filled as well." Until now only a declared faction
// had a stand-in (274_regent.js), and only if its founder appointed one; an undeclared company's crews kept working on their
// own while its pilot was offline (130_depots.js crewTick), but nobody hired, ordered, priced, posted jobs or answered an attack.
// See "The company overseer: an AI CEO for every company" in PLANETFALL_DESIGN.md.
//   - Every company with a base has an overseer (P.ovs): a name, one of the makers' CEO traits (325_corp.js CE.ceos), a reserve
//     (a share of the treasury it never spends below) and its hours (while you're offline, or always). One is appointed for you
//     the first time it is needed; change it on the Allegiance tab.
//   - It is on duty while its pilot is offline on the server (or has left a hosted game), while a declared faction's stand-in
//     holds the faction (Sleep), and at all times if set to "always". It hands back when the pilot returns, with a report.
//   - Duties (each through the game's own actions, so the ledger stays exact and the money comes from the company treasury):
//     crews: hires back crews lost (wages, wrecks) and orders Alloy Plate for laid-up crews, posting a supply job if no trader
//     brings it; store: lists surplus ore for sale; production: keeps the brand parts a base sells restocked from its own store;
//     prices: Premium and Discounter set the base markets' margin (+15%, -10%) while on duty; jobs: posts supply and guard jobs;
//     defence: calls crews home to guard a base under attack, sends the company's capitals, posts a guard job; treasury: never
//     below the reserve (a Cautious CEO keeps at least 6 hours of wages, a Penny-pincher hires back only what was lost).
//     Expansionist fills hangars and adds Station buildings; Innovator funds the brand's next R&D grade; Restless acts every minute.
//   - A declared faction fills both roles: declaring appoints the stand-in leader (if none) and the overseer (if none). While both
//     are in charge the stand-in keeps diplomacy and defence, and the overseer runs the company (the stand-in's own economy step,
//     rgEcon, stands down; its Industrious and Mercantile leanings are honoured by the overseer).
const OV={econ:120,restless:60,calm:120,logMax:80,surplus:300,keep:150,shelf:2,shelfX:4,plate:20,plateWait:600,cautiousH:6,
  names:['Vera Antell','Dorian Pask','Hollis Crane','Nadia Ferro','Teodor Lusk','Wynne Harrow','Calla Brisk','Emeric Sand','Ines Oaro','Bram Ketter']};
const OV_TXT={'Penny-pincher':'hires back only what was lost; bids low on jobs; keeps a deeper reserve',Premium:'prices your markets 15% higher',
  Innovator:'funds your brand\'s next R&D grade when the treasury allows',Expansionist:'fills your hangars and adds Station buildings',
  Cautious:'keeps 6 hours of wages back; calls crews home at any attack and keeps them there; bids fast on guard jobs',
  Generous:'bids fast on every job it posts',Discounter:'prices your markets 10% lower to move goods',Restless:'acts every minute, not every two'};
function ovBases(P){return myDepots(P)}
function ovCan(P){return!!(P&&coReady(P)&&!S.unb&&!S.training&&ovBases(P).length)}
function ovOf(P){if(!ovCan(P))return null;if(!P.ovs)P.ovs={name:pick(OV.names),trait:pick(CE.ceos),reserve:.25,mode:'off',auto:1};return P.ovs}
function ovHas(P,t){return!!(P&&P.ovs&&P.ovs.trait===t)}
function ovName(P){return(P&&P.ovs&&P.ovs.name)||'Your overseer'}
function ovTreas(P){return coFunded(P)?(S.econ.treasury[P.co.w]||0):P.credits}
function ovSpend(P,n){const A=P.ov;return!!A&&ovTreas(P)-n>=A.floor}
function ovLog(P,msg,kind){const A=P.ov;if(!A)return;A.log.push({T:S.T,msg,kind:kind||'info'});if(A.log.length>OV.logMax)A.log.shift()}
function ovWageH(P){let n=0;for(const R of ovBases(P))n+=(R.crew||[]).length;return n*DEP.wage}
// why the overseer is in charge now ('' if it isn't)
let OV_OFF=null;
function ovDuty(P){if(!ovCan(P))return'';const k=pkeyOf(P);
  if(MP.server&&isMe(k))return'';
  if(OV_OFF&&OV_OFF.has(k))return'away';
  if(NET.host&&!MP.server&&P!==S.player&&P.off)return'away';
  if(P.asleep)return'sleep';
  if(P.ovs&&P.ovs.fly)return'fly';
  if(P.ovs&&P.ovs.mode==='always')return'always';return''}
function ovStart(P,by){const s=ovOf(P);if(!s||P.ov)return;const t0=ovTreas(P);
  let floor=Math.round(t0*clamp(+s.reserve||0,0,.9));if(s.trait==='Cautious')floor=Math.max(floor,Math.min(t0,OV.cautiousH*ovWageH(P)));if(s.trait==='Penny-pincher')floor=Math.max(floor,Math.round(t0*.4));
  P.ov={by,T0:S.T,cr0:t0,floor,sys0:ovBases(P).length,log:[],hp:{},hit:{},crew0:{},mg0:{},plateT:{},next:S.T+20};
  for(const R of ovBases(P)){P.ov.crew0[R.sid]=(R.crew||[]).map(c=>c.cls);const mk=s.trait==='Premium'?1.15:s.trait==='Discounter'?.9:0;if(mk){P.ov.mg0[R.sid]=R.mg==null?null:R.mg;R.mg=mk}}
  ovLog(P,`${ovName(P)} (${s.trait}) takes charge of ${coName(P)}${by==='away'?' while you are offline':by==='sleep'?' while your stand-in holds the faction':by==='fly'?' while you fly':''}.`,'good')}
function ovEnd(P){const A=P.ov;if(!A)return;
  for(const R of ovBases(P)){for(const c of R.crew||[])if(c.ovJob){if(c.job==='guard')c.job=c.ovJob;delete c.ovJob}if(R.sid in A.mg0){if(A.mg0[R.sid]==null)delete R.mg;else R.mg=A.mg0[R.sid]}}
  if(A.by!=='always')P.ovRep={name:ovName(P),trait:P.ovs?P.ovs.trait:'',by:A.by,T0:A.T0,T1:S.T,dur:S.T-A.T0,cr0:A.cr0,cr1:ovTreas(P),sys0:A.sys0,sys1:ovBases(P).length,log:A.log.slice()};
  P.ov=null}
// ---- the overseer's turn (host, inside runAs for a guest)
function ovTick(P){const A=P.ov;if(!A)return;
  {const now=ovBases(P).map(R=>R.sid);for(const sid of A.have||now)if(!now.includes(sid))ovLog(P,`✕ ${DEF[sid].name}: your ${A.haveN&&A.haveN[sid]||'base'} was lost.`,'bad');A.have=now;A.haveN=Object.fromEntries(ovBases(P).map(R=>[R.sid,R.pst?'Station':'Depot']))}
  if(!P.asleep)ovDefend(P);
  if(S.T>=A.next){A.next=S.T+(ovHas(P,'Restless')?OV.restless:OV.econ);ovEcon(P)}}
function ovBid(P,guard){return ovHas(P,'Penny-pincher')||ovHas(P,'Discounter')?(guard&&ovHas(P,'Cautious')?'fast':'low'):ovHas(P,'Generous')||(guard&&ovHas(P,'Cautious'))?'fast':'medium'}
function ovOpenJob(P,sid,kind,item){const k=pkeyOf(P);return pjList().some(j=>j.pid===k&&j.sid===sid&&j.kind===kind&&j.state!=='done'&&(item==null||j.item===item))}
function ovPost(P,R,kind,item,n){const bid=ovBid(P,kind==='guard'),mean=pjMean(kind,R,item,n),cost=Math.round(mean*PJB.bids[bid]);if(!ovSpend(P,cost))return'';
  const m=pjPost(P,`${R.sid}:${kind}:${item||''}:${n||0}:${bid}`);if(String(m).startsWith('✓'))ovLog(P,`${R.name}: ${m.replace(/^✓\s*/,'')}`,'info');return m}
function ovDefend(P){const A=P.ov;
  for(const R of ovBases(P)){const h0=A.hp[R.sid];A.hp[R.sid]=R.hull;const by=rgHitBy(R);if(!(by||(h0!=null&&R.hull<h0-Math.max(1,(R.hMax||1000)*.005))))continue;
    const who=by&&by!=='unknown'?by:A.hit[R.sid]&&A.hit[R.sid].by||null,first=!A.hit[R.sid]||S.T-A.hit[R.sid].last>OV.calm;A.hit[R.sid]={by:who,last:S.T};if(!first)continue;
    const out=[],cr=(R.crew||[]).filter(c=>c.job!=='guard'&&c.job!=='run'&&!c.laid);for(const c of cr){c.ovJob=c.job;c.job='guard'}if(cr.length)out.push(`${cr.length} crew${cr.length>1?'s':''} called home to guard it`);
    const caps=rgCaps(P);for(const t of caps)zmOrder(P,'patrol',`${t.id}:${R.sid}`);if(caps.length)out.push(`${caps.map(t=>t.name).join(', ')} sent to defend it`);
    ovLog(P,`⚠ ${R.name} is under attack${who?` by ${who==='brood'?'the Brood':who==='pirate'?'the Unbound':FACTIONS[who]?FACTIONS[who].short:who}`:''}. ${out.length?out.join('; ')+'.':'Nothing of yours is near enough to help.'}`,'bad');
    if(!(R.crew||[]).some(c=>c.job==='guard'&&!c.laid)&&!caps.length&&!ovOpenJob(P,R.sid,'guard'))ovPost(P,R,'guard',null,0)}
  for(const sid in A.hit){const H=A.hit[sid];if(S.T-H.last<OV.calm||H.done)continue;H.done=1;const R=S.stations[sid];if(!R)continue;
    if(!ovHas(P,'Cautious'))for(const c of R.crew||[])if(c.ovJob){if(c.job==='guard')c.job=c.ovJob;delete c.ovJob}
    ovLog(P,`${R.name} holds: the attack is over${ovHas(P,'Cautious')?' (its crews stay on guard)':''}.`,'good');delete A.hit[sid]}}
// a hire that can't be made (no recruits, the hangar full) is reported once a base until it next succeeds
function ovWhy(P,R,m){const A=P.ov,w=(A.why=A.why||{});if(w[R.sid]===m)return;w[R.sid]=m;ovLog(P,`${R.name}: couldn't hire. ${String(m)}`,'warn')}
function ovHireCls(P,R){const rock=S.sectors[R.sid]&&S.sectors[R.sid].ast.some(a=>!a.rift&&!a.comet&&oreTotal(a)>0);
  const L=rock?['dredger','prospector','skiff']:['bulker','freighter','courier'];return L.find(c=>CLASSES[c]&&hullRatingOK(P,c))||null}
function ovEcon(P){if(S.T>=(P.ov.growT||0)){P.ov.growT=S.T+(ovHas(P,'Restless')?OV_G.every/2:OV_G.every);try{ovGrow(P)}catch(e){console.error(e)}}const A=P.ov,N=brSlot(P),order=['hangar','defence','storage','forge','market','yard'].filter(k=>STA.B[k]),grow=ovHas(P,'Expansionist')||rgHas(P,'Industrious');
  for(const R of ovBases(P)){R.buy=R.buy||{};R.sell=R.sell||{};R.stock=R.stock||{};
    // laid-up crews: a standing order for Alloy Plate, and a supply job if no trader has brought it in 10 minutes
    if((R.crew||[]).some(c=>c.laid)){if(!(R.buy.plate>0)){R.buy.plate=OV.plate;A.plateT[R.sid]=S.T;ovLog(P,`${R.name}: crews laid up for want of Alloy Plate; a buy order for ${OV.plate} is posted.`,'info')}
      else if(S.T-(A.plateT[R.sid]||S.T)>=OV.plateWait&&!ovOpenJob(P,R.sid,'supply','plate')){A.plateT[R.sid]=S.T;ovPost(P,R,'supply','plate',OV.plate)}}
    // crews lost (wages unpaid or ships destroyed) are hired again when the money is there
    const was=(A.crew0[R.sid]||[]).slice();for(const c of(R.crew||[]).map(c=>c.cls)){const i=was.indexOf(c);if(i>=0)was.splice(i,1)}
    for(const cls of was){const pr=Math.max(800,hullPrice(cls));if(!ovSpend(P,pr))break;const m=crewHire(R,P,cls);if(String(m).startsWith('✓')){ovLog(P,`${R.name}: hired a new ${CLASSES[cls].name} crew (${fmt(pr)} cr).`,'info')}else{ovWhy(P,R,m);break}}
    // the store: surplus ore listed for sale
    for(const k of RAWS.filter(e=>ITEMS[e]))if((R.stock[k]||0)>OV.surplus&&R.sell[k]==null&&R.buy[k]==null){R.sell[k]=OV.keep;ovLog(P,`${R.name}: listing surplus ${ITEMS[k].name} for sale (keeping ${OV.keep}).`,'info')}
    // production: brand parts this base sells are restocked from its own store, leaving two hours of the crews' Alloy Plate
    if(N!=null)for(const k in R.sell){const I=ITEMS[k];if(!I||I.brand!==N||(I.grade||1)>brGradeCap(R)||!I.recipe||!Object.keys(I.recipe).length)continue;
      const want=(R.sell[k]||0)+(ovHas(P,'Expansionist')?OV.shelfX:OV.shelf);const runP=2*(R.crew||[]).length*((DEP.run&&DEP.run.plate)||0);let made=0;while((R.stock[k]||0)<want&&haveIn(I.recipe,[R.stock])&&(!I.recipe.plate||(R.stock.plate||0)-I.recipe.plate>=runP)){takeFrom(I.recipe,[R.stock]);inv.add(R.stock,k,1);made++}
      if(made)ovLog(P,`${R.name}: built ${made} ${I.name} for the shelf.`,'info')}
    // Expansionist (or an Industrious stand-in): Station buildings when the store has the materials
    if(grow&&R.pst&&(R.bld||[]).length<5){const k=order.find(b=>!hasB(R,b));if(k&&haveIn(STA.bcost,[R.stock])){const m=ovNoHold(P,()=>staBuild(P,R,k));if(String(m).startsWith('✓')){ovLog(P,`${R.name}: ${m.replace(/^✓\s*/,'')}`,'good');if(P.asleep)rgLog(P,`${R.name}: ${m.replace(/^✓\s*/,'')}`,'good')}}}}
  // Innovator: the brand's next grade, for a line one of the bases sells
  if(ovHas(P,'Innovator')&&N!=null&&coFunded(P)){const B=brOf(N);if(B&&!B.rd){const lines=new Set();for(const R of ovBases(P))for(const k in R.sell||{}){const I=ITEMS[k];if(I&&I.brand===N)lines.add(I.sys?'sys_'+I.sys:I.part)}
      for(const k of lines){if(!BR.step[k])continue;const g=brResG(N,k)+1;if(g>brMaxG(k)||!ovSpend(P,2*(RD.cost[g]||1e12)))continue;const m=brRdStart(P,k);if(String(m).startsWith('✓')){ovLog(P,m.replace(/^✓\s*/,''),'good');break}}}}}
// the declared faction's stand-in leaves the company's economy to the overseer while both are in charge
{const o=rgEcon;rgEcon=function(P){if(P&&P.ov)return;return o.apply(this,arguments)}}
// ---- declaring fills both roles
function ovFill(P){let n=0;if(P&&P.decl&&!P.regent){P.regent={name:pick(RG.names),traits:['Cautious','Industrious'],reserve:.5,idle:false,auto:1};n++}if(ovCan(P)&&!P.ovs){ovOf(P);n++}return n}
{const o=declare;declare=function(P){const r=o.apply(this,arguments);try{if(String(r).startsWith('✓')&&ovFill(P))return r+` ${rgName(P)} (${P.regent.traits.join(', ')}) will hold the faction while you're away and ${ovName(P)} (${P.ovs?P.ovs.trait:''}) will run the company: change either on the Allegiance tab.`}catch(e){console.error(e)}return r}}
// ---- the tick: hand over and back, then each overseer's turn
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training&&!S.unb){OV_OFF=MP.server&&NET.host&&typeof pclkOffline==='function'?new Set(pclkOffline()):null;
    for(const P of allPilots()){if(!P||!coReady(P))continue;const pid=P===S.player?null:pkeyOf(P);
      if(P.decl&&!P.regent&&!P.sworn)ovFill(P);if(!P.ovs)ovOf(P);
      const d=ovDuty(P);if(!d){if(P.ov)runAs(pid,()=>ovEnd(P));continue}
      if(P.ov&&P.ov.by!==d){runAs(pid,()=>ovEnd(P))}
      if(!P.ov)runAs(pid,()=>ovStart(P,d));runAs(pid,()=>ovTick(P))}}}catch(e){console.error(e)}return r},'1040_overseer');}
// ---- the Allegiance panel: appointing the overseer, and its last report
function ovHtml(P){if(!ovCan(P))return'';const G=P.ovs||{name:'',trait:'Cautious',reserve:.25,mode:'off'},opt=CE.ceos.map(t=>`<option value="${t}"${t===G.trait?' selected':''}>${t}</option>`).join('');
  let h=`<div class="ldbox" id="ovBox" style="margin:14px 0;border-left:3px solid var(--amber)"><div class="lab">Company overseer (your CEO)</div>
    <p class="note" style="margin:4px 0 8px">${P.ov?`<b>${esc(ovName(P))} is running ${esc(coName(P))} now.</b> `:''}Your overseer runs ${esc(coName(P))} like a maker's CEO while you're offline${P.decl?' (beside your stand-in leader, who keeps the faction)':''}: it hires back lost crews, orders Alloy Plate, lists surplus ore, restocks the brand parts your bases sell, prices your markets as its trait leans, posts supply and guard jobs, and defends your bases, all from the company treasury and never below your reserve. When you return it hands back and reports.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end"><label class="mass" style="margin:0">Name<br><input id="ovName" class="ydsel" style="width:170px" maxlength="28" value="${esc(G.name||'')}" placeholder="${esc(OV.names[0])}"></label>
    <label class="mass" style="margin:0">CEO trait<br><select id="ovT" class="ydsel">${opt}</select></label>
    <label class="mass" style="margin:0">Reserve<br><select id="ovRes" class="ydsel">${[0,.25,.5,.75,.9].map(v=>`<option value="${v}"${Math.abs(v-(+G.reserve||0))<.01?' selected':''}>${Math.round(v*100)}% of the treasury</option>`).join('')}</select></label>
    <label class="mass" style="margin:0">On duty<br><select id="ovMode" class="ydsel"><option value="off"${G.mode!=='always'?' selected':''}>while I'm offline</option><option value="always"${G.mode==='always'?' selected':''}>always, while I fly too</option></select></label></div>
    <p class="note" id="ovTx" style="margin:6px 0 8px">${esc(G.trait)}: ${esc(OV_TXT[G.trait]||'')}.</p>
    <div class="act" style="justify-content:flex-start;gap:8px"><button class="btn pri" type="button" data-ov="set">${P.ovs&&!P.ovs.auto?'Update the appointment':'Appoint'}</button></div></div>`;
  if(P.ovRep)h+=ovRepHtml(P.ovRep,true);return h}
function ovRepHtml(R,box){const d=R.cr1-R.cr0,ls=(R.log||[]).map(x=>`<li style="margin:2px 0;color:${x.kind==='bad'?'var(--danger)':x.kind==='warn'?'#ff9a4a':x.kind==='good'?'#9fd8a8':'var(--text)'}">${esc(x.msg)}</li>`).join('');
  return`<div class="ldbox"${box?' style="margin:0 0 14px"':''}><div class="lab">${esc(R.name)}'s report</div><div class="note" style="margin:2px 0 6px">${esc(R.name)} (${esc(R.trait||'')}) ran your company for ${rgDur(R.dur)}${R.by==='away'?' while you were offline':R.by==='sleep'?' while your stand-in held the faction':R.by==='fly'?' while you flew':''}. Treasury ${d>=0?'+':'−'}${fmt(Math.abs(Math.round(d)))} cr · Bases ${R.sys0} → ${R.sys1}.</div><ul style="margin:0;padding-left:18px;max-height:260px;overflow:auto">${ls||'<li>A quiet watch: nothing needed deciding.</li>'}</ul>${box?`<div class="act" style="justify-content:flex-start;margin-top:6px"><button class="btn sm" type="button" data-ov="dis">Dismiss the report</button></div>`:''}</div>`}
function ovSet(P,arg){if(!ovCan(P))return'An overseer runs a company with a base: set up your company and its first Depot.';const[n0,t,res,mode]=String(arg).split('|');
  if(!CE.ceos.includes(t))return'Pick a CEO trait.';const name=String(n0||'').replace(/[<>]/g,'').trim().slice(0,28)||(P.ovs&&P.ovs.name)||pick(OV.names);
  if(P.ov)ovEnd(P);const fly=!!(P.ovs&&P.ovs.fly);P.ovs={name,trait:t,reserve:clamp(+res||0,0,.9),mode:mode==='always'?'always':'off'};if(fly)P.ovs.fly=1;
  return`✓ ${name} (${t}) will run ${coName(P)} ${P.ovs.mode==='always'?'at all times':'while you\'re offline'}.`}
// an auto-appointed stand-in takes no idle hand-over; the panel still offers it ticked, as for any first appointment
{const o=allegianceHtml;allegianceHtml=function(P){P=P||S.player;let h=o.apply(this,arguments);try{if(P.regent&&P.regent.auto)h=h.replace('id="rgIdle">','id="rgIdle" checked>');if(ovCan(P))return h+ovHtml(P)}catch(e){console.error(e)}return h}}
for(const k of['ovset','ovdis'])CO_REMOTE.add(k);
{DOCK_ACT.on(['ovset','ovdis'],o=>function(act,arg){const P=S.player;if(act==='ovset'){dockErr=ovSet(P,arg);return}if(act==='ovdis'){if(P.ovRep)P.ovRep=null;dockErr='';return}return o.apply(this,arguments)},'1040_overseer');}
function ovAct(act,arg){if(NET.cl){netSend({t:'act',act:'ov'+act,arg:String(arg||'')});return'Working…'}dockErr='';dockAction('ov'+act,arg);return dockErr}
document.addEventListener('change',e=>{const t=e.target;if(!t||t.id!=='ovT')return;const tx=$('ovTx');if(tx)tx.textContent=`${t.value}: ${OV_TXT[t.value]||''}.`});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ov="set"],[data-ov="dis"]');if(!b||b.disabled)return;e.stopPropagation();const k=b.dataset.ov;let m='';
  if(k==='set')m=ovAct('set',[($('ovName')||{}).value||'',$('ovT').value,$('ovRes').value,$('ovMode').value].map(v=>String(v).replace(/\|/g,'/')).join('|'));
  else if(k==='dis')m=ovAct('dis','');rgRerender(m)},true);
// the reports at login, in one screen (Matt, 12 Dec 2026: "When I rejoin the ai screen pops up twice": the stand-in's report and
// the overseer's each opened their own screen). Every fresh report (the stand-in's, the overseer's) goes into one screen; one that
// lands while it is open joins it there. The stand-in's own popup (rgShowReport) feeds this screen instead of opening another.
const OVP={seen:{},list:[],fresh:600};
function ovRepKey(k,R){return k+':'+R.T1}
function ovPopAdd(k,R){if(!R||R.T1==null)return;const key=ovRepKey(k,R);if(OVP.seen[key])return;OVP.seen[key]=1;
  let el=$('ovRepPop');const open=el&&!el.hidden;if(!open)OVP.list=[];OVP.list.push([k,R]);
  if(!el){el=document.createElement('div');el.id='ovRepPop';el.setAttribute('role','dialog');el.style.cssText='position:fixed;inset:0;z-index:61;background:rgba(4,7,11,.7);display:flex;align-items:center;justify-content:center;padding:16px';document.body.appendChild(el)}
  const L=OVP.list.slice().sort((a,b)=>(a[0]==='rg'?0:1)-(b[0]==='rg'?0:1));
  el.innerHTML=`<div style="max-width:600px;width:100%;max-height:88vh;overflow:auto;background:var(--panel,#12161c);border:1px solid rgba(240,178,74,.4);border-radius:10px;padding:16px 18px;color:var(--text,#ece4cf)">${L.map(([kk,RR])=>kk==='rg'?rgRepHtml(RR,false):ovRepHtml(RR,false)).join('<div style="height:10px"></div>')}<div class="act" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" type="button" id="ovRepOk">Back to it</button></div></div>`;el.hidden=false;
  $('ovRepOk').onclick=()=>{el.hidden=true;OVP.list=[]};const old=$('rgRepPop');if(old)old.hidden=true}
rgShowReport=function(R){ovPopAdd('rg',R)};
setInterval(()=>{try{const P=S&&S.player;if(!running||!P)return;
  for(const[k,R]of[['rg',P.rgRep],['ov',P.ovRep]]){if(!R||R.T1==null||OVP.seen[ovRepKey(k,R)])continue;
    if(S.T-R.T1>OVP.fresh){OVP.seen[ovRepKey(k,R)]=1;continue}
    // a report the stand-in's own loop will also offer: shown here once, and the stand-in's loop then finds it seen
    if(k==='rg')rgLastRep=R.T1;ovPopAdd(k,R)}}catch(e){}},1000);
// ---- "Let the AI run it" (Matt, 11 Dec 2026: "Need a button to let the AI take over the company. And a button to let the AI take
// over the faction. I may just want to fly for awhile."): one click each, on the Company screen, the Allegiance tab and the dock's
// Home tab; the same button takes control back. The company's overseer runs while you fly (duty 'fly', with a report at the end).
// The faction's stand-in holds it while you fly: the regent's sleep, marked fly, without its overlay and without waking at a key
// (on this screen rgCU is set, which the sleep overlay, the key-to-wake and the idle hand-over all stand aside for).
function ovFly(P,on){if(!ovCan(P))return'The AI runs a company with a base: set up your company and its first Depot.';ovOf(P);
  if(+on){if(P.ovs.fly)return'';P.ovs.fly=1;return`✓ ${ovName(P)} (${P.ovs.trait}) runs ${coName(P)} while you fly. Take back control any time on the Company screen.`}
  if(!P.ovs.fly)return'';delete P.ovs.fly;if(P.ov&&P.ov.by==='fly')ovEnd(P);return`✓ You run ${coName(P)} again. ${ovName(P)}'s report is on the Allegiance tab.`}
function rgFly(P,on){if(!rgOn(P))return'The AI holds a declared faction: declare yours first.';
  if(+on){if(P.asleep)return'';if(!P.regent)ovFill(P);const m=rgSleep(P,'button');if(!P.asleep)return m;P.asleep.fly=1;P.asleep.by='fly';P.asleep.log[0]&&(P.asleep.log[0].msg=`${rgName(P)} takes charge of ${P.decl.name} while you fly.`);
    return`✓ ${rgName(P)} (${P.regent.traits.join(', ')}) holds ${P.decl.name} while you fly. Take back control any time on the Company screen.`}
  if(!P.asleep||!P.asleep.fly)return'';return rgWake(P)}
for(const k of['ovfly','rgfly'])CO_REMOTE.add(k);
{DOCK_ACT.on(['ovfly','rgfly'],o=>function(act,arg){const P=S.player;if(act==='ovfly'){dockErr=ovFly(P,arg);return}if(act==='rgfly'){dockErr=rgFly(P,arg);return}return o.apply(this,arguments)},'1040_overseer_fly');}
function aiBarHtml(P){if(!P||S.unb||S.training)return'';const co=ovCan(P),fa=rgOn(P);if(!co&&!fa)return'';const b=[];
  if(co){const on=!!(P.ovs&&P.ovs.fly);b.push(`<span style="flex:1;min-width:220px">${on?`<b>${esc(ovName(P))}</b> is running ${esc(coName(P))}.`:`Your company: ${esc(coName(P))}.`}</span><button class="btn sm${on?'':' pri'}" type="button" data-ov="fly" data-arg="${on?0:1}">${on?'Take back the company':'Let the AI run my company'}</button>`)}
  if(fa){const on=!!(P.asleep&&P.asleep.fly);b.push(`<span style="flex:1;min-width:220px">${on?`<b>${esc(rgName(P))}</b> is holding ${esc(P.decl.name)}.`:`Your faction: ${esc(P.decl.name)}.`}</span><button class="btn sm${on?'':' pri'}" type="button" data-ov="rgfly" data-arg="${on?0:1}" ${P.asleep&&!P.asleep.fly?'disabled':''}>${on?'Take back the faction':'Let the AI run my faction'}</button>`)}
  return`<div class="uxgoal" id="aiBar" style="margin:0 0 12px;flex-direction:column;align-items:stretch;gap:6px">${b.map(x=>`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${x}</div>`).join('')}</div>`}
{const o=renderCompany;renderCompany=function(){const r=o.apply(this,arguments);try{const el=$('coBody');if(el&&S&&S.player&&!$('aiBar'))el.insertAdjacentHTML('afterbegin',aiBarHtml(S.player))}catch(e){console.error(e)}return r}}
{const o=homeHtml;homeHtml=function(c,P){const h=o.apply(this,arguments);try{return aiBarHtml(P||S.player)+h}catch(e){console.error(e)}return h}}
// the client: the fly sleep shows no overlay and no key wakes it (rgCU set while it lasts; held 3 s for the host's answer)
function rgFlyHold(){if(!rgCU)rgCU={fly:1,stop:false,T:performance.now()};else if(rgCU.fly)rgCU.T=performance.now();if($('rgOv'))$('rgOv').hidden=true}
setInterval(()=>{try{const A=S&&S.player&&S.player.asleep;if(A&&A.fly)rgFlyHold();else if(rgCU&&rgCU.fly&&performance.now()-rgCU.T>3000)rgCU=null}catch(e){}},250);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ov="fly"],[data-ov="rgfly"]');if(!b||b.disabled)return;e.stopPropagation();e.preventDefault();const k=b.dataset.ov,on=b.dataset.arg;
  if(k==='rgfly'&&on==='1')rgFlyHold();if(k==='rgfly'&&on==='0'&&rgCU&&rgCU.fly)rgCU.T=0;
  const m=k==='rgfly'?rgAct('fly',on):ovAct(k,on);if(k==='rgfly'&&on==='0'&&!NET.cl&&rgCU&&rgCU.fly)rgCU=null;rgRerender(m)},true);
// ---- growing the company (Matt, 12 Dec 2026: "Is the AI of the company actually running it? Making it powerful upgrading it,
// supporting the colony posting jobs upgrading gear etc?" It wasn't: it kept things running but never grew them.) Every 10 minutes
// on duty (Restless 5) the overseer, as a CEO would:
//   - supports each colony of yours: a supply route from your nearest base if it has none (6 hours' stock), and a supply job for
//     any need under 2 hours with no job open for it;
//   - grows each base through the project queue (628_reserve.js / 1052_pqueue.js: funded from the base's store, supply orders for
//     what's missing), one project per base at a time and never beside one you queued: life support when the modules are full,
//     then defence, storage, hangar, armour, production; on a Station its next building; capitals (an Escort) where the capital
//     right and a level 3 shipyard allow;
//   - turns a full Depot (level 3) into a Station: a supply job for a Station Kit, then the upgrade when the kit is in the store;
//   - fills the hangar (every CEO but a Penny-pincher) and upgrades crews' gear: with the hangar full, the weakest miner or hauler
//     is replaced by the next hull up;
//   - only while the treasury holds the reserve plus 12 hours of wages plus the project's worth (Penny-pincher x2, Cautious x1.5,
//     Expansionist x0.6). Every credit and good moves through the game's own actions, so the ledger stays exact.
const OV_G={every:600,wageH:12,colHrs:6,colLow:2,colJobH:4,mine:['skiff','prospector','dredger'],haul:['courier','freighter','bulker'],
  devOrder:['life','def','store','hangar','armor','prod'],kit:'kit_station'};
// the overseer builds from the base's store only, never from the (offline) pilot's own hold
function ovNoHold(P,fn){const c=P.cargo;P.cargo={};try{return fn()}finally{P.cargo=c}}
function ovGrowK(P){return ovHas(P,'Penny-pincher')?2:ovHas(P,'Cautious')?1.5:ovHas(P,'Expansionist')||rgHas(P,'Industrious')?.6:1}
function ovCanGrow(P,worth){return ovSpend(P,OV_G.wageH*ovWageH(P)+Math.round((worth||0)*ovGrowK(P)))}
function ovHub(P,sid){let best=null,bh=99;for(const R of ovBases(P)){const h=R.sid===sid?0:HOP[R.sid]&&HOP[R.sid][sid];if(h!=null&&h<bh){bh=h;best=R}}return best}
function ovCols(P){const k=pkeyOf(P);return(S.cols||[]).filter(c=>c.owner==='player'&&(c.pid||'me')===k||(c.owner==='player'&&!c.pid&&P===S.player))}
function ovColTick(P){const A=P.ov,k=pkeyOf(P);
  for(const c of ovCols(P)){const H=ovHub(P,c.sid);
    if(!c.route&&H){c.route={src:'s:'+H.sid,hrs:OV_G.colHrs,st:'set'};ovLog(P,`${c.name}: a supply route from ${H.name} (${OV_G.colHrs} hours' stock).`,'good')}
    const key=ccKey(c);for(const need of coNeeds(c)){if(coHours(c,need)>=OV_G.colLow||!ITEMS[need])continue;if(pjList().some(j=>j.pid===k&&j.sid===key&&j.kind==='supply'&&j.item===need&&j.state!=='done'))continue;
      const n=Math.max(10,Math.ceil(coRate(c,need)*OV_G.colJobH)),bid=ovBid(P,false);let m='';
      try{m=ccWith(()=>{const R=S.stations[key];if(!R)return'';const cost=Math.round(pjMean('supply',R,need,n)*PJB.bids[bid]);if(!ovSpend(P,cost))return'';return pjPost(P,`${key}:supply:${need}:${n}:${bid}`)})}catch(e){console.error(e)}
      if(String(m).startsWith('✓'))ovLog(P,`${c.name}: ${ITEMS[need].name} running short. ${m.replace(/^✓\s*/,'')}`,'info')}}}
function ovDevNext(P,R){const d=devOf(R),full=devUsed(R)>=devCap(R);if(full)return devNext(R,'life')?'life':null;
  const hitRecently=P.ov&&P.ov.hit&&P.ov.hit[R.sid];const order=hitRecently?['def','armor',...OV_G.devOrder]:OV_G.devOrder;
  for(const k of order){if(k==='life')continue;if(devNext(R,k))return k}return null}
function ovQueued(P,R){return(P.pq||[]).some(x=>x.sid===R.sid)}
function ovGrowBase(P,R){if(ovQueued(P,R))return;
  // a full Depot becomes a Station: a Station Kit, then the upgrade
  if(!R.pst&&depLvl(R)>=3&&ITEMS[OV_G.kit]){if((R.stock[OV_G.kit]||0)>=1){const m=ovNoHold(P,()=>staUp(P,R));if(String(m).startsWith('✓')){ovLog(P,m.replace(/^✓\s*/,''),'good');return}}
    else if(!ovOpenJob(P,R.sid,'supply',OV_G.kit)&&ovCanGrow(P,baseValue(OV_G.kit))){if(ovPost(P,R,'supply',OV_G.kit,1))return}}
  // capitals where the capital right and a level 3 shipyard allow
  if(R.pst&&hasB(R,'yard')&&staLvl(R)>=3&&typeof capRight==='function'&&capRight(P)){const k=pkeyOf(P),mine=S.frigates.filter(t=>t.owner===k||(P===S.player&&fMine(t))),
      kind=mine.filter(isEsc).length<(ESC_CAP.player||1)?'esc':staLvl(R)>=5&&!mine.some(t=>t.cls==='destroyer')?'dst':staLvl(R)>=5&&!mine.some(isCar)?'car':null,c=kind&&pqCost(P,R,kind);
    if(c&&ovCanGrow(P,resVal(c))){const m=pqAdd(P,R,kind);if(String(m).startsWith('✓')){ovLog(P,m.replace(/^✓\s*/,''),'good');return}}}
  // a Station's next building
  if(R.pst&&(R.bld||[]).length<5){const k=(typeof capRight==='function'&&capRight(P)?['yard','hangar','defence','storage','forge','market']:['hangar','defence','storage','forge','market','yard']).filter(b=>STA.B[b]).find(b=>!hasB(R,b));
    if(k&&ovCanGrow(P,resVal(STA.bcost))){const m=pqAdd(P,R,'bld',k);if(String(m).startsWith('✓')){ovLog(P,m.replace(/^✓\s*/,''),'good');return}}}
  // the next development module
  const k=ovDevNext(P,R),c=k&&devNext(R,k);if(c&&ovCanGrow(P,resVal(c))){const m=pqAdd(P,R,'dev',k);if(String(m).startsWith('✓'))ovLog(P,m.replace(/^✓\s*/,''),'good')}}
function ovCrewGrow(P,R){const A=P.ov,C=R.crew||[];if(ovHas(P,'Penny-pincher'))return;
  // fill the hangar
  if(C.length<crewCap(R)){const cls=ovHireCls(P,R),pr=cls?Math.max(800,hullPrice(cls)):0;if(cls&&ovCanGrow(P,pr+OV_G.wageH*DEP.wage)){const m=crewHire(R,P,cls);
      if(String(m).startsWith('✓')){ovLog(P,`${R.name}: ${m.replace(/^✓\s*/,'')} (${fmt(pr)} cr)`,'info');(A.crew0[R.sid]=A.crew0[R.sid]||[]).push(cls)}else ovWhy(P,R,m)}return}
  // better gear: the weakest miner or hauler gives way to the next hull up
  for(const line of[OV_G.mine,OV_G.haul]){const L=C.filter(c=>line.includes(c.cls)&&!c.run&&!c.laid).sort((a,b)=>line.indexOf(a.cls)-line.indexOf(b.cls));const w=L[0];if(!w)continue;
    const up=line.slice(line.indexOf(w.cls)+1).find(c=>CLASSES[c]&&hullRatingOK(P,c));if(!up)continue;const pr=Math.max(800,hullPrice(up));if(!ovCanGrow(P,pr*1.5))continue;
    const i=R.crew.indexOf(w);R.crew.splice(i,1);const m=crewHire(R,P,up);
    if(String(m).startsWith('✓')){const nw=R.crew[R.crew.length-1];if(nw){nw.job=w.job;nw.name=w.name}ovLog(P,`${R.name}: ${w.name} moves up from a ${CLASSES[w.cls].name} to a ${CLASSES[up].name} (${fmt(pr)} cr).`,'good');const L0=A.crew0[R.sid]=A.crew0[R.sid]||[],j=L0.indexOf(w.cls);if(j>=0)L0[j]=up;else L0.push(up);return}
    R.crew.splice(i,0,w);ovWhy(P,R,m)}}
function ovGrow(P){if(!P.ov)return;try{ovColTick(P)}catch(e){console.error(e)}
  for(const R of ovBases(P)){R.stock=R.stock||{};try{ovGrowBase(P,R)}catch(e){console.error(e)}try{ovCrewGrow(P,R)}catch(e){console.error(e)}}}
// ---- the faction's stand-in grows the faction too (Matt, 12 Dec 2026: "check the AI for faction power as well", then: "Ai for
// faction power pushes towards capital ship construction, deeds of nearby systems (when peaceful) or starts pushing for hostile
// relations if it can't buy them to start taking nearby systems."). It answered the powers, made diplomacy and defended, but never
// expanded. Every 10 minutes while it holds the faction (asleep, or while you fly) it now:
//   - capital ships: the company overseer beside it builds the Station's shipyard first, then queues an Escort (to the cap), then a
//     Destroyer and a Carrier at a level 5 Station, ahead of other works;
//   - peaceful expansion: buys the deed (1005_deeds.js) to a system next to the faction's own, rebel deeds (half price) first, while
//     the treasury holds the reserve, 12 hours of wages and the price (x1.25 for an Ambitious, Opportunist, Industrious or Ruthless
//     stand-in, x1.6 otherwise);
//   - when it can't buy (no deed next door it may buy and afford) for 30 minutes: picks the weakest power holding a system
//     next to the faction's (never an ally) and presses claims on it, standing -8 a step (-4 if Cautious or Patient) until the two
//     are hostile; an Isolationist stand-in never does;
//   - taking systems by force once hostile: its capitals (all but one, kept home) patrol that power's nearest base next door, and it
//     posts a black-market flip contract on a Depot there (Jobs -> Black market, DLB.flip, paid from the faction's treasury to the
//     pilot who hacks its command console; the Depot becomes the faction's). One contract at a time.
// Deeds and flips move credits and ownership only, so the ledger stays exact.
const RGG={every:600,wageH:12,strikeEvery:900,noDeed:1800,press:8,pressSoft:4};
function rgTreas(P){return typeof dlPayer==='function'?wallet(dlPayer(P)).get():ovTreas(P)}
function rgFloor(P){return P.ov?P.ov.floor:(P.asleep&&P.asleep.floor)||0}
function rgMine(P){return new Set(myDepots(P).map(R=>R.sid))}
function rgNext(P,R){const mine=rgMine(P);return[...mine].some(s=>(NEIGH[s]||[]).includes(R.sid))}
function rgSpare(P){return rgTreas(P)-rgFloor(P)-RGG.wageH*ovWageH(P)}
function rgExpand(P){const A=P.asleep;if(typeof dlBuy!=='function'||!dlOn())return false;if(!rgMine(P).size)return false;
  const k=['Ambitious','Opportunist','Industrious','Ruthless'].some(t=>rgHas(P,t))?1.25:1.6,spare=rgSpare(P);
  const L=[...dlList('rebel'),...dlList('power')].filter(R=>rgNext(P,R)&&!dlWhy(P,R)).sort((a,b)=>dlPrice(a)-dlPrice(b));
  const R=L.find(R=>dlPrice(R)*k<=spare);if(!R)return false;
  const m=dlBuy(P,'pw:'+R.sid);const ok=String(m).startsWith('✓');if(ok)A.deedT=S.T;rgLog(P,ok?`Expands peacefully: ${m.replace(/^✓\s*/,'')}`:`Tried to buy the deed to ${DEF[R.sid].name}: ${m}`,ok?'good':'warn');return ok}
// the weakest power holding a system next to ours (not an ally)
function rgRival(P){const cnt=controlCounts(),nb=FAC_IDS.filter(f=>!(P.allied&&P.allied[f])&&Object.values(S.stations).some(R=>R&&R.owner===f&&!DEF[R.sid].home&&rgNext(P,R)));return nb.sort((a,b)=>(cnt[a]||0)-(cnt[b]||0))[0]||null}
function rgPress(P){const A=P.asleep;if(rgHas(P,'Isolationist'))return null;if(S.T-(A.deedT||A.T0)<RGG.noDeed)return null;
  const f=A.rival&&FAC_IDS.includes(A.rival)&&!(P.allied&&P.allied[A.rival])?A.rival:rgRival(P);if(!f)return null;A.rival=f;
  if(pilotHostile(P,f))return f;const n=rgHas(P,'Cautious')||rgHas(P,'Patient')?RGG.pressSoft:RGG.press;standAdd(f,-n,'your stand-in presses claims on its systems',P);
  rgLog(P,`No deed to buy next door: presses claims on ${FACTIONS[f].short}'s systems (standing −${n}${pilotHostile(P,f)?'; the two are now hostile':''}).`,'warn');return pilotHostile(P,f)?f:null}
// a flip contract posted by a declared faction: the Depot goes to the faction, paid from its treasury
function rgFlipBy(P){return coFunded(P)?P.co.w:null}
function rgFlipOwner(by){return allPilots().find(Q=>Q&&Q.co&&Q.co.w===by)||null}
{const o=bmoClientName;bmoClientName=function(by){if(typeof by==='string'&&by.startsWith('co_')){const Q=rgFlipOwner(by);return Q?coName(Q):'a company'}return o.apply(this,arguments)}}
{const o=dlbOwnerFought;dlbOwnerFought=function(f,R){if(typeof f==='string'&&f.startsWith('co_')){const Q=rgFlipOwner(f);return!!(Q&&R&&FAC_IDS.includes(R.owner)&&pilotHostile(Q,R.owner))}return o.apply(this,arguments)}}
{const o=dlbFlip;dlbFlip=function(R,P,ident){const x=R&&bmoAll().find(y=>y.k==='flip'&&y.sid===R.sid&&y.taker&&bmoKeyOk(y.taker,P)&&typeof y.by==='string'&&y.by.startsWith('co_'));
  if(!x)return o.apply(this,arguments);const Q=rgFlipOwner(x.by);if(!Q)return o.apply(this,arguments);const prev=R.owner,sid=R.sid;bmoAll().splice(bmoAll().indexOf(x),1);
  dlGive(R,Q,true);const got=payKey(x.taker,x.by,x.pay);if(ident&&FAC_IDS.includes(prev))try{bmoHeat(P,prev,'Severe','a depot flipped')}catch(e){}
  allFeed(`⚑ ${R.name} in ${DEF[sid].name} now answers to ${coName(Q)}: its command console was taken from inside.`,'warn');keyFeed(x.taker,`✓ Contract done: ${DEF[sid].name} is ${coName(Q)}'s. +${fmt(got)} cr.`,'good');
  try{if(Q.asleep)rgLog(Q,`Takes ${DEF[sid].name} from ${sideName(prev)}: a hired pilot flipped its Depot (${fmt(got)} cr).`,'good')}catch(e){}}}
function rgFlipPost(P,f){const by=rgFlipBy(P);if(!by||!DLB||rgSpare(P)<DLB.flip*1.5)return;const L=bmoAll();if(L.some(x=>x.k==='flip'&&x.by===by))return;
  const C=Object.values(S.stations).filter(R=>R&&R.owner===f&&dlbTarget(R)&&rgNext(P,R)&&!L.some(x=>(x.k==='blow'||x.k==='flip')&&x.sid===R.sid));if(!C.length)return;
  const R=C.sort((a,b)=>(a.hull/a.hMax)-(b.hull/b.hMax))[0];L.push({id:S.nextId++,k:'flip',by,sid:R.sid,owner:R.owner,opid:R.pid||null,pay:DLB.flip,T0:S.T,until:S.T+DLB.life,taker:null});
  rgLog(P,`Posts a black-market contract: flip ${R.name} in ${DEF[R.sid].name} for ${fmt(DLB.flip)} cr, paid from the treasury when it is done.`,'warn')}
function rgStrike(P,f){const A=P.asleep;if(S.T<(A.strikeT||0))return;A.strikeT=S.T+RGG.strikeEvery;const caps=rgCaps(P).filter(t=>!t.dead&&t.hp!==0);
  const mine=rgMine(P),home=myStations(P)[0]||myDepots(P)[0];if(!home)return;
  const tg=f?Object.values(S.stations).filter(R=>R&&R.owner===f&&!DEF[R.sid].home&&rgNext(P,R)).sort((a,b)=>(a.hull/a.hMax)-(b.hull/b.hMax))[0]:null;
  if(tg&&caps.length>1){const go=caps.slice(1);for(const t of go)zmOrder(P,'patrol',`${t.id}:${tg.sid}`);zmOrder(P,'patrol',`${caps[0].id}:${home.sid}`);rgLog(P,`Strikes: ${go.map(t=>t.name).join(', ')} sent against ${FACTIONS[f].short} at ${tg.name}; ${caps[0].name} holds ${home.name}.`,'warn');return}
  for(const t of caps)if(!t.patrol||!mine.has(t.patrol.base))zmOrder(P,'patrol',`${t.id}:${home.sid}`)}
function rgGrow(P){if(!P.asleep||!rgOn(P))return;let bought=false,f=null;try{bought=rgExpand(P)}catch(e){console.error(e)}
  if(!bought){try{f=rgPress(P)}catch(e){console.error(e)}}
  try{rgStrike(P,f)}catch(e){console.error(e)}if(f)try{rgFlipPost(P,f)}catch(e){console.error(e)}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training&&!S.unb)for(const P of allPilots()){if(!P||!P.asleep||!P.regent||!rgOn(P))continue;
    if(S.T<(P.asleep.growT||P.asleep.T0+60))continue;P.asleep.growT=S.T+RGG.every;const pid=P===S.player?null:pkeyOf(P);runAs(pid,()=>rgGrow(P))}}catch(e){console.error(e)}return r},'1040_overseer_rg');}
