// ============================================================ STEP 7: mysteries (8 Dec 2026; Opus)
// The user's answers, 8 Dec 2026: cases made up by the givers ("Givers make them up"); murder, missing pilot, sabotaged ship;
// two or three places; talk-down, arrest, fight and chase, the chase in flight too (the getaway ship: an exception in CLAUDE.md);
// a missing pilot held captive, found dead, hiding or ran off; givers: officials, contacts, strangers, fixers (and aides).
// Design: PLANETFALL_DESIGN.md "Walk around step 7: mysteries". UNTUNED: MYS.
//   a.tgt.cs  the case, built once from the offer's seed (victim, suspects, culprit, motive, places, clues): the same for a guest
//   a.ms      what you have done: clues found, suspects asked, your marks, wrong accusations, the stage, a getaway in flight
const MYS={on:true,p:.45,reach:3,pay:4000,perPlace:1500,talk:3,arrest:2,wrongK:.6,ranK:.5,failStand:4,agentP:.35,rel:12,
  fight:{n:2},chase:{spd:4.8,catch:1.5,ahead:7},flee:{t:300,give:.25},free:{g:1.2},
  w:{murder:4,missing:3,sabotage:3},end:{captive:1,dead:1,hiding:1,ran:1},
  trades:[['mechanic','dock hand'],['freighter pilot','courier pilot'],['medic','security officer'],['trader','ore buyer']],
  how:{murder:['burned with a hull torch: the marks no gun leaves','put out of an airlock cycled by hand, from the pilot side','given something from a medical kit','struck with a cargo weight, the kind traders carry'],
       sabotage:['a fuel line cut with a torch','the nav core reflashed from the pilot side','a medical solvent poured into the coolant','a counterfeit part swapped into the drive'],
       captive:['a torch dropped by the berth','the berth\'s airlock cycled by hand from the pilot side','a sedative ampoule on the deck','a cargo strap, the kind traders use, cut and left']},
  motive:['owed the victim money and could not pay','was being squeezed by the victim over an old secret','lost a contract to the victim and swore to get it back','wanted the victim\'s berth and their buyers','was paid to do it'],
  ships:['Kestrel Run','Low Tide','Margin Call','Second Wind','Grey Heron','Tallow','Quiet Ledger','Brass Lantern','Wren','Long Odds','Cinder','Patience']};
WK_KN.case='Case';
function mysPkName(pk){const pl=wkPlaceAny(pk);return pl?pl.name:'?'}
function mysPkSid(pk){const pl=wkPlaceAny(pk);return pl?pl.sid:null}
function mysPkSys(pk){const s=mysPkSid(pk);return s&&DEF[s]?DEF[s].name:'?'}
function mysPkWhere(pk){return`${mysPkName(pk)} (${mysPkSys(pk)})`}
// places a case can use: stations and colonies you can walk (not the Brood's, not a pilot's own)
function mysPlacesNear(sid,reach){const out=[];for(const R of Object.values(S.stations)){if(!R||R.hull<=0||R.owner==='brood'||R.owner==='player'||R.kind==='hive')continue;const j=HOP[sid]&&HOP[sid][R.sid];if(j===undefined||j>reach)continue;out.push({pk:'st:'+R.sid,j})}
  for(const c of S.cols||[]){if(!c||c.owner==='brood'||c.owner==='player')continue;const j=HOP[sid]&&HOP[sid][c.sid];if(j===undefined||j>reach)continue;out.push({pk:'col:'+c.id,j})}
  return out.filter(x=>wkPlaceAny(x.pk)).sort((a,b)=>a.j-b.j||(a.pk<b.pk?-1:1))}
function mysPickW(r,W){let t=0;for(const k in W)t+=W[k];let x=r()*t;for(const k in W){x-=W[k];if(x<=0)return k}return Object.keys(W)[0]}
// ---- the case, from a seed
function mysGen(key,g,pl,force){force=force||{};const r=wkRng('mys|'+key),type=force.type||mysPickW(r,MYS.w),end=type==='missing'?force.end||mysPickW(r,MYS.end):null;
  const near=mysPlacesNear(pl.sid,MYS.reach),here=wkPlaceAny(pl.k)?pl.k:null;let scene=force.scene||(here&&r()<.5?here:null);if(!scene){const L=near.filter(x=>x.j<=1);scene=(L.length?L:near).length?(L.length?L:near)[Math.floor(r()*(L.length||near.length))].pk:here}if(!scene)return null;
  const ss=mysPkSid(scene),ln=mysPlacesNear(ss,MYS.reach).filter(x=>x.pk!==scene&&x.j>=0),leads=[];for(let i=0;i<2&&ln.length;i++){const k=Math.floor(r()*Math.min(ln.length,6));leads.push(ln.splice(k,1)[0].pk);if(r()<.35)break}if(!leads.length)leads.push(scene);
  const used={},nm=()=>{for(let i=0;i<20;i++){const n=wkPick(r,WK_GNM.a)+' '+wkPick(r,WK_GNM.b);if(!used[n]){used[n]=1;return n}}return'Nobody'},sh=()=>{for(let i=0;i<20;i++){const n=wkPick(r,MYS.ships);if(!used['s'+n]){used['s'+n]=1;return n}}return'Unnamed'};
  const gi=Math.floor(r()*MYS.trades.length),go=(gi+1+Math.floor(r()*(MYS.trades.length-1)))%MYS.trades.length,victim=nm(),vtrade=wkPick(r,['freighter pilot','trader','mechanic','dock hand','medic']);
  const last=leads[leads.length-1],claim=leads[0];
  // A the culprit, B the red herring (same trade group, at the scene, a quarrel), C elsewhere (the last place)
  const A={name:nm(),trade:MYS.trades[gi][0],ship:sh(),pk:r()<.5?scene:claim,temper:wkPick(r,['calm','violent','runner','violent','runner'])},
    B={name:nm(),trade:MYS.trades[gi][1],ship:sh(),pk:scene,temper:'calm'},C={name:nm(),trade:wkPick(r,MYS.trades[go]),ship:sh(),pk:last,temper:'calm'};
  const ord=[A,B,C].map(x=>[x,r()]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]),ia=ord.indexOf(A),ib=ord.indexOf(B),ic=ord.indexOf(C),noCul=type==='missing'&&(end==='hiding'||end==='ran');
  const pow=FAC_IDS.includes(g.payer)?g.payer:null,agent=type==='murder'&&pow&&(g.kind==='official'||g.kind==='sworn'||g.kind==='gov')&&r()<MYS.agentP?wkPick(r,FAC_IDS.filter(f=>f!==pow)):null;
  const how=wkPick(r,MYS.how[type==='missing'?'captive':type]),motive=wkPick(r,MYS.motive),clues=[];
  const tr=(i)=>ord[i].trade,nmS=i=>ord[i].name;
  if(!noCul){
    clues.push({id:'scene',pk:scene,kind:'scene',name:type==='murder'?'Where the body was found':type==='sabotage'?'The sabotaged ship\'s berth':'Their berth, empty',
      txt:type==='murder'?`${victim} was ${how}. Whoever did it knew the work of a ${tr(ia)} or a ${tr(ib)}.`:type==='sabotage'?`The ship was crippled: ${how}. It is a ${tr(ia)}'s or a ${tr(ib)}'s kind of job.`:`Signs of a struggle: ${how}. It points at a ${tr(ia)} or a ${tr(ib)}.`,imp:[ia,ib]});
    clues.push({id:'log0',pk:scene,kind:'log',name:'Dock log',txt:`Docked here that shift: the ${ord[ia].ship} (${nmS(ia)}), the ${ord[ib].ship} (${nmS(ib)}). No record of ${nmS(ic)}'s ${ord[ic].ship}.`,imp:[ia,ib],clr:[ic]});
    clues.push({id:'log1',pk:claim,kind:'log',name:'Dock log',txt:`${claim===scene?'Further back in the same log: ':''}${nmS(ia)}'s ${ord[ia].ship} did not dock at ${mysPkName(claim)} until hours after that shift${ord[ic].pk===claim?`; ${nmS(ic)}'s ${ord[ic].ship} was here all shift`:''}.`,imp:[ia],clr:ord[ic].pk===claim?[ic]:[]});
    clues.push({id:'rec',pk:last,kind:'rec',name:'A rented locker',txt:`${nmS(ia)}'s locker. A note to ${victim}: ${nmS(ia)} ${motive}.${agent?` And a credit chit drawn on a ${sideName(agent)} account.`:''}`,imp:[ia]});
    if(type==='missing'&&end==='dead')clues.push({id:'body',pk:last,kind:'body',name:'A sealed cargo crate',txt:`${victim} is inside. Dead some days. It is a murder now.`,imp:[ia]})}
  else{clues.push({id:'log0',pk:scene,kind:'log',name:'Dock log',txt:`${victim}'s ship cast off for ${mysPkWhere(claim)} that shift, in a hurry, with no cargo.`,imp:[]});
    clues.push({id:'trail',pk:claim,kind:'bar',name:'Talk at the bar',txt:`Someone saw ${victim} here: ${end==='hiding'?'jumpy, looking over their shoulder':'buying rounds, flush with cash'}. They said they were going on to ${mysPkWhere(last)}.`,imp:[]})}
  clues.push({id:'bar',pk:scene,kind:'bar',name:'Talk at the bar',txt:`${nmS(ib)} had words with ${victim} the day before. ${nmS(ib)} said they would regret it.`,imp:[ib]});
  clues.push({id:'wit',pk:scene,kind:'wit',name:'The barkeep',txt:`"${nmS(ib)}? At my bar the whole shift, drinking. Never left."`,imp:[],clr:[ib]});
  // where each says they were
  const alibi=[];alibi[ia]=noCul?{pk:ord[ia].pk,txt:`"I was at ${mysPkName(ord[ia].pk)}. I don't know anything about ${victim}."`}:{pk:claim,txt:`"I was at ${mysPkWhere(claim)} the whole shift. Ask anyone there."`};
  alibi[ib]={pk:scene,txt:'"I was at the bar here. Ask the barkeep."'};alibi[ic]={pk:ord[ic].pk,txt:`"I was at ${mysPkWhere(ord[ic].pk)}. My ship's in their log."`};
  return{type,end,scene,leads,victim,vtrade,sus:ord.map(x=>({name:x.name,trade:x.trade,ship:x.ship,pk:x.pk,temper:x.temper})),cul:noCul?-1:ia,motive,agent,pow,clues,alibi,vic:noCul?{pk:last}:null,ver:1}}
function mysMs(a){return a.ms||(a.ms={found:{},asked:{},marks:{},gone:{},wrong:0,stage:'open'})}
function mysCases(P){return(P.asg||[]).filter(a=>a.kind==='case'&&a.state==='open'&&a.tgt&&a.tgt.cs)}
function mysType(a){const cs=a.tgt.cs,ms=mysMs(a);return cs.type==='missing'&&ms.dead?'murder':cs.type}
// how many clues you hold against suspect i
function mysEv(a,i){const cs=a.tgt.cs,ms=mysMs(a);let n=0;for(const c of cs.clues)if(ms.found[c.id]&&(c.imp||[]).includes(i))n++;return n}
// ---- offers: one case a shift from some givers
{const o=wkOffers;wkOffers=function(g,pl,P){const out=o.apply(this,arguments);try{if(!MYS.on||!['official','contact','stranger','fixer','gov'].includes(g.kind))return out;
    const per=Math.floor(S.T/WK.per),key=`${g.id}|case|${per}|c`;if((P.wkDecl||{})[key]||(P.asg||[]).some(a=>a.key===key))return out;if(!(typeof PLT!=='undefined'&&PLT.mysAll)&&wkRng('mysp|'+key)()>=MYS.p)return out;
    const cs=mysGen(key+'|'+pkeyOf(P),g,pl);if(!cs)return out;const tier=g.kind==='contact'?wkTier(P,g.id):1,cap=Math.floor(wkPurse(g.payer)*(g.kind==='stranger'?WKA.capInd:WKA.cap)),np=new Set([cs.scene,...cs.leads]).size;
    const pay=Math.min(cap,Math.round((MYS.pay+MYS.perPlace*(np-1))*(1+WKA.pay.tier*(tier-1))/10)*10);if(pay<WKA.min)return out;
    out.push({key,kind:'case',tgt:{cs},sid:mysPkSid(cs.scene),pay,txt:mysOfferTxt(cs,g)})}catch(e){lrErr(e)}return out}}
function mysOfferTxt(cs,g){const at=mysPkWhere(cs.scene),who=cs.sus.map(s=>`${s.name} (a ${s.trade})`).join(', ');
  if(cs.type==='murder')return`${cs.victim}, a ${cs.vtrade}, was found dead at ${at}. ${g.kind==='stranger'?'They were my friend. ':''}Find out who did it and deal with them. People are talking about ${who}.`;
  if(cs.type==='sabotage')return`Someone crippled a ship at ${at}: ${cs.victim}'s. It could have killed them. Find who did it and deal with them. The names going round: ${who}.`;
  return`${cs.victim}, a ${cs.vtrade}, has gone missing from ${at}. ${g.kind==='stranger'?'Nobody else is looking. ':''}Find them. ${who} were around them before they went.`}
// ---- in the walk-arounds: the clues, the suspects, the missing pilot, the storeroom
function mysHere(pk){const out=[];for(const a of mysCases(S.player))out.push(a);return out}
function mysFolk(H,P){const pl=wkPlaceH(H);if(!pl)return;const k=pl.k,bar=WK_BAR.filter(r=>P.rooms[r]),pub=WK_PUB.filter(r=>P.rooms[r]),all=Object.keys(P.rooms).filter(id=>P.rooms[id].sky!==1),dock=all.filter(id=>/hang|dock|berth|pad|yard|bay|slip/.test(id)),back=all.filter(id=>!bar.includes(id)&&!pub.includes(id));
  for(const a of mysCases(S.player)){const cs=a.tgt.cs,ms=mysMs(a);
    for(const c of cs.clues){if(c.pk!==k)continue;const rooms=c.kind==='bar'||c.kind==='wit'?(bar.length?bar:pub):c.kind==='scene'||c.kind==='body'?(dock.length?dock:back.length?back:pub):c.kind==='rec'?(back.length?back:pub):(pub.length?pub:all);
      const q=wkSpot(P,rooms.length?rooms:all,'mys'+a.id+c.id,1.2);if(!q)continue;if(c.kind==='bar'||c.kind==='wit')P.person({x:q.x,z:q.z,y:q.y,yaw:q.yaw,role:c.kind==='wit'?'bar':'pilot',act:'idle',room:q.room});
      P.stn('mys_'+a.id+'_'+c.id,q.fx,q.fz,q.y,q.x,q.z,c.name,ms.found[c.id]?'looked at · F: again':'F: look closer (your case)',{mysClue:a.id+'|'+c.id,perm:'all'})}
    cs.sus.forEach((s,i)=>{if(s.pk!==k||ms.gone[i])return;const q=wkSpot(P,pub.length?pub:bar.length?bar:all,'mysS'+a.id+i,1.2);if(!q)return;P.person({x:q.x,z:q.z,y:q.y,yaw:q.yaw,role:'pilot',act:'idle',room:q.room});P.stn('mysS_'+a.id+'_'+i,q.fx,q.fz,q.y,q.x,q.z,s.name,`a ${s.trade} · a suspect in your case`,{mysSus:a.id+'|'+i,perm:'all'})});
    if(cs.vic&&cs.vic.pk===k&&ms.stage==='open'){const q=wkSpot(P,bar.length?bar:pub,'mysV'+a.id,1.2);if(q){P.person({x:q.x,z:q.z,y:q.y,yaw:q.yaw,role:'pilot',act:'idle',room:q.room});P.stn('mysV_'+a.id,q.fx,q.fz,q.y,q.x,q.z,cs.victim,'the pilot you are looking for',{mysVic:a.id,perm:'all'})}}
    if(ms.stage==='free'&&cs.sus[cs.cul]&&cs.sus[cs.cul].pk===k){const q=wkSpot(P,back.length?back:pub,'mysF'+a.id,1.2);if(q)P.stn('mysF_'+a.id,q.fx,q.fz,q.y,q.x,q.z,'A locked storeroom',`${cs.victim} is held beyond it · F: go in`,{mysFree:a.id,perm:'all'})}}}
{const o=DR_SITE.def.plan;DR_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{mysFolk(H,P)}catch(e){lrErr(e)}return P}}
{const o=CW_SITE.def.plan;CW_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{mysFolk(H,P)}catch(e){lrErr(e)}return P}}
function mysKey(){try{return'|mys:'+mysCases(S.player).map(a=>{const m=mysMs(a);return a.id+m.stage+Object.keys(m.gone).join('')+(m.dead?'d':'')}).join(',')}catch(e){return''}}
{const o=DR_SITE.def.key;DR_SITE.def.key=function(H){return o.apply(this,arguments)+mysKey()}}
{const o=CW_SITE.def.key;CW_SITE.def.key=function(H){return o.apply(this,arguments)+mysKey()}}
// ---- the actions (dock actions, so a guest's run on the host)
function mysA(P,id){return(P.asg||[]).find(x=>String(x.id)===String(id)&&x.kind==='case')}
function mysClue(P,arg){const[id,cid]=String(arg).split('|'),a=mysA(P,id);if(!a||a.state!=='open')return'';const c=a.tgt.cs.clues.find(c=>c.id===cid);if(!c)return'';const ms=mysMs(a),fresh=!ms.found[c.id];ms.found[c.id]=S.T;
  if(c.kind==='body'&&!ms.dead){ms.dead=1;keyFeed(pkeyOf(P),`✕ ${a.tgt.cs.victim} is dead. Your case is a murder now.`,'bad')}if(fresh)try{stEv(P,'mysclue')}catch(e){}return c.txt}
function mysAsk(P,arg){const[id,si]=String(arg).split('|'),a=mysA(P,id);if(!a)return'';const i=+si,al=a.tgt.cs.alibi[i];if(!al)return'';mysMs(a).asked[i]=S.T;return al.txt}
function mysMark(P,arg){const[id,si]=String(arg).split('|'),a=mysA(P,id);if(!a)return'';const m=mysMs(a).marks,v=m[si]||'';m[si]=v===''?'suspect':v==='suspect'?'cleared':'';return''}
function mysFail(P,a,why){const ms=mysMs(a);ms.stage='failed';try{if(a.stand)standAdd(a.stand,-MYS.failStand,'a case gone wrong',P)}catch(e){}wkAsgFail(P,a,why)}
function mysDone(P,a,how){const cs=a.tgt.cs,ms=mysMs(a);if(a.state!=='open')return;ms.stage='solved';ms.how=how;if(cs.cul>=0)ms.gone[cs.cul]=how;a.state='done';a.doneT=S.T;
  let x='';if(cs.agent&&cs.pow&&cs.cul>=0){try{relAdd(cs.pow,cs.agent,-MYS.rel,'a murder exposed')}catch(e){}x=` ${sideName(cs.agent)} was behind it: ${sideName(cs.pow)} will not forget.`;try{allFeed(`⚠ Exposed: a ${sideName(cs.agent)} agent killed ${cs.victim}. Relations between ${sideName(cs.pow)} and ${sideName(cs.agent)} fall.`,'warn')}catch(e){}}
  keyFeed(pkeyOf(P),`✓ Case closed (${how}).${x} Report to ${a.gname} at ${a.at} to be paid.`,'good');try{stEv(P,'mysdone')}catch(e){}}
function mysWrong(P,a,i){const cs=a.tgt.cs,ms=mysMs(a);ms.wrong++;ms.gone[i]=ms.gone[i]||'wrong';
  if(ms.wrong>=2){mysFail(P,a,`You accused the wrong ${ms.wrong>2?'people':'person'} twice; the real one is long gone.`);return`They were not the one. While you were busy with ${cs.sus[i].name}, the real one got away.`}
  a.pay=Math.round(a.pay*MYS.wrongK/10)*10;const t=mysType(a),what=t==='murder'?`There has been another killing at ${mysPkName(cs.scene)}.`:t==='sabotage'?`Another ship has been crippled at ${mysPkName(cs.scene)}.`:'Another pilot has gone missing.';
  keyFeed(pkeyOf(P),`✕ ${cs.sus[i].name} was not the one. ${what} The real one is still out there (your fee is cut to ${fmt(a.pay)} cr).`,'bad');return`${cs.sus[i].name} was not the one. ${what}`}
function mysPlaceOwner(pk){const pl=wkPlaceAny(pk);return pl&&pl.owner&&pl.owner!=='brood'?pl.owner:null}
// accuse: how = talk (lay out the evidence) | sec (call security) | draw
function mysAcc(P,arg){const[id,si,how]=String(arg).split('|'),a=mysA(P,id);if(!a||a.state!=='open')return'';const cs=a.tgt.cs,ms=mysMs(a),i=+si,s=cs.sus[i];if(!s||ms.gone[i])return'';
  const right=cs.cul===i&&!(cs.type==='missing'&&(cs.end==='hiding'||cs.end==='ran')),ev=mysEv(a,i),local=!(CTX&&CTX!==NET.me);ms.pend=null;
  if(how==='talk'){if(!right)return mysWrong(P,a,i);if(ev>=MYS.talk){mysSolved(P,a,'confessed');return`${s.name} looks at what you have, and gives up. "All right. It was me." ${cs.agent?`"${sideName(cs.agent)} paid for it."`:''}`}
    if(s.temper==='calm')return`"You've got nothing." ${s.name} walks off. Come back with more.`;if(!local)return`${s.name} pushes past you and is gone into the crowd. (Fights and chases are the host's for now.)`;ms.pend={how:s.temper==='runner'?'chase':'fight',si:i};return s.temper==='runner'?`${s.name} bolts for the back rooms!`:`${s.name} draws on you!`}
  if(how==='sec'){const own=mysPlaceOwner(s.pk);if(!own)return'There is no security here to call.';if(ev<MYS.arrest)return'"On that? We can\'t hold anyone on that." Security walks away.';if(!right){const r=mysWrong(P,a,i);return`Security takes ${s.name} away. ${r}`}mysSolved(P,a,'arrested');return`Security takes ${s.name} away in cuffs. ${cs.agent?`On the way out they say ${sideName(cs.agent)} will get them out.`:''}`}
  if(how==='draw'){if(!right){try{heatAdd(mysPlaceOwner(s.pk)||'neutral',8,'drew on an innocent')}catch(e){}return mysWrong(P,a,i)}if(!local)return`${s.name} runs. (Fights and chases are the host's for now.)`;ms.pend={how:'fight',si:i};return`You draw. So does ${s.name}.`}
  return''}
function mysSolved(P,a,how){const cs=a.tgt.cs,ms=mysMs(a);if(cs.type==='missing'&&cs.end==='captive'&&!ms.dead&&ms.stage!=='free'){ms.stage='free';ms.gone[cs.cul]=how;keyFeed(pkeyOf(P),`${cs.sus[cs.cul].name} tells you where ${cs.victim} is: a locked storeroom at ${mysPkWhere(cs.sus[cs.cul].pk)}. Get them out.`,'info');return}mysDone(P,a,how)}
function mysVic(P,arg){const a=mysA(P,arg);if(!a||a.state!=='open')return'';const cs=a.tgt.cs;if(!cs.vic)return'';if(cs.end==='hiding'){mysDone(P,a,'found, and brought back');return`"${a.gname} sent you? ... All right. I'll come back. But if anyone follows me, it's on you."`}
  a.pay=Math.round(a.pay*MYS.ranK/10)*10;mysDone(P,a,'found: they will not come back');return`"Tell ${a.gname} I'm not coming back. And tell them not to send anyone else." (${a.gname} will pay ${fmt(a.pay)} cr for the answer.)`}
{DOCK_ACT.on(["mysacc","mysask","mysclue","mysmark","mysvic"],o=>function(act,arg){const P=S.player;if(act==='mysclue'){dockErr=mysClue(P,arg);return}if(act==='mysask'){dockErr=mysAsk(P,arg);return}if(act==='mysacc'){dockErr=mysAcc(P,arg);return}if(act==='mysvic'){dockErr=mysVic(P,arg);return}if(act==='mysmark'){dockErr=mysMark(P,arg);return}return o.apply(this,arguments)},'799_travart');}
{DOCKCLICK_H.on(null,o=>function(act,arg){const r=o.apply(this,arguments);if(act==='mysmark')try{if(LR&&LR.panel&&LR.panel!=='dock')lrPanelDraw();else if(!$('dock').hidden)renderDock()}catch(e){}return r},'799_travart');}
// ---- talking
function mysSusTalk(H,id,i){const P=S.player,a=mysA(P,id);if(!a)return;const cs=a.tgt.cs,s=cs.sus[i],ms=mysMs(a),lines=[`(${s.trade} · a suspect in the ${mysType(a)} of ${cs.victim}${ms.marks[i]?` · marked ${ms.marks[i]}`:''})`,ms.asked[i]?cs.alibi[i].txt:'"What do you want?"'];
  wkTalk(H,{who:s.name,sub:`${s.ship}`,lines,opts:[{t:'"Where were you that shift?"',fn:H2=>{dockClick('mysask',id+'|'+i);mysSusTalk(H2,id,i)}},{t:'"I know it was you."',fn:H2=>mysAccTalk(H2,id,i)},{t:'"Goodbye."',a:'bye'}]})}
function mysAccTalk(H,id,i){const P=S.player,a=mysA(P,id);if(!a)return;const cs=a.tgt.cs,s=cs.sus[i],ev=mysEv(a,i),own=mysPlaceOwner(s.pk),go=how=>H2=>{dockClick('mysacc',[id,i,how].join('|'));const m=dockErr;dockErr='';const ms=mysMs(a);
    if(ms.pend&&ms.pend.si===i){const p=ms.pend;ms.pend=null;lrPanel(null);const e=mysConfront(a,i,p.how);if(e)flash(e,true);else flash(m,true);return}wkTalk(H2,{who:s.name,sub:s.trade,lines:[m],opts:[{t:'"…"',a:'bye'}]})};
  wkTalk(H,{who:s.name,sub:`You hold ${ev} clue${ev===1?'':'s'} against ${s.name}`,lines:['Say it, then. What do you do?'],opts:[{t:'Lay out the evidence',fn:go('talk')},{t:own?`Call ${sideName(own)} security`:'Call security',fn:go('sec'),off:!own},{t:'Draw on them',fn:go('draw')},{t:'"Not yet."',a:'bye'}]})}
function mysClueTalk(H,arg){const[id]=String(arg).split('|'),P=S.player,a=mysA(P,id);dockClick('mysclue',arg);const m=dockErr;dockErr='';const c=a&&a.tgt.cs.clues.find(c=>c.id===String(arg).split('|')[1]);wkTalk(H,{who:c?c.name:'',sub:'a clue · pinned to your case board',lines:[m],opts:[{t:'Done',a:'bye'}]})}
function mysVicTalk(H,id){const P=S.player,a=mysA(P,id);if(!a)return;const cs=a.tgt.cs;wkTalk(H,{who:cs.victim,sub:'the pilot you were sent to find',lines:[cs.end==='hiding'?'"Who sent you? Keep your voice down."':'"If you\'re here to drag me back, don\'t bother."'],opts:[{t:`"${a.gname} sent me."`,fn:H2=>{dockClick('mysvic',String(id));const m=dockErr;dockErr='';wkTalk(H2,{who:cs.victim,sub:'',lines:[m],opts:[{t:'Done',a:'bye'}]})}},{t:'"Never mind."',a:'bye'}]})}
{const o=lrUseS;lrUseS=function(s){const H=LR;if(H&&s){if(s.mysClue){mysClueTalk(H,s.mysClue);return}if(s.mysSus){const[id,i]=s.mysSus.split('|');mysSusTalk(H,id,+i);return}if(s.mysVic){mysVicTalk(H,s.mysVic);return}if(s.mysFree){const e=mysConfront(mysA(S.player,s.mysFree),-1,'free');if(e)flash(e,true);return}}return o.apply(this,arguments)}}
// ---- the confrontation on foot: the place's back rooms (the boarding engine)
function mysFrameOf(pk){const pl=wkPlaceAny(pk),P=S.player;if(!pl)return null;if(pk.startsWith('col:')){const c=coById(+pk.slice(4));if(!c)return null;const f=cwFrame(c,'port',P);return{dk:'col',O:f.O,q:f.q,sid:c.sid,alive:()=>{const c2=cwCol(S.player);return!!(c2&&c2.id===c.id)}}}
  const R=S.stations[pl.sid];if(!R)return null;const f=drFrame(R);return{dk:'station',O:f.O,q:f.q,sid:R.sid,alive:()=>S.player.docked==='station'&&S.player.sector===R.sid}}
function mysConfront(a,i,how){if(!a)return'';const P=S.player,cs=a.tgt.cs,pk=how==='free'?cs.sus[cs.cul].pk:cs.sus[i].pk,F=mysFrameOf(pk);if(!F)return'Not here.';if(CTX&&CTX!==NET.me)return'The host runs these for now.';
  const pl=wkPlaceAny(pk),own=pl.owner==='player'?S.player.faction:pl.owner||'neutral',s=how==='free'?null:cs.sus[i];
  const mis={real:0,noBay:1,mys:{aid:a.id,si:i,how,pk},kind:'depot',lvl:0,owner:FAC_IDS.includes(own)||own==='pirate'?own:'pirate',name:`${pl.name} · the back rooms`,tier:how==='free'?0:1,A:0,G:how==='free'?MYS.free.g:1,seed:prHash('mys'+a.id+how)||1,alive:F.alive,done:o=>mysBdDone(o,mis)};
  if(how==='free'){mis.stealth=1;mis.militia=1}mis.lay=bdLayout(mis);{const L=mis.lay,O=L.obj,rm=O&&L.rooms.find(r=>r.id===O.room);if(rm)rm.name=how==='chase'?'Hangar access':how==='free'?'Storeroom':'Back room';if(O){O.name=how==='chase'?'The hangar door':how==='free'?cs.victim:'A way through';O.sub=how==='free'?'F: cut them loose':'';O.useTxt=how==='free'?'Cut them loose':''}}
  if(LR)lrLeave(true);let m='x';try{m=iwEnter(BD_SHIP,{dk:F.dk,O:F.O,q:F.q,sid:F.sid,x:{mis},hello:how==='chase'?`${s.name} is running for the hangar. Catch them before they get there: close in, or drop them.`:how==='fight'?`${s.name} and their friends, in the back rooms. Take them down.`:`The storeroom where ${cs.victim} is held. Get to them quietly, cut them loose, and get out.`})}catch(e){lrErr(e);LR=null}
  if(m!==''||!LR)return m||'The way is shut.';return''}
// set the scene once the engine has built it: no garrison but the culprit (and friends); every door open
function mysSetup(H){const M=H.mis,Y=M.mys,B=H.bd;if(Y.how==='free')return;B.foes.length=0;H.Pl.npc=H.Pl.npc.filter(n=>n.role!=='guard');for(const k in H.gates)H.gates[k].open=true;H.Pl._nav=null;
  const O=H.st.find(s=>s.helm),ex=O?O.x:H.x,ez=O?O.z:H.z,path=bdPath(H,H.x,H.z,ex,ez)||[[ex,ez]];let pt=path[path.length-1],k0=path.length-1;{const want=Y.how==='chase'?MYS.chase.ahead:10;let px=H.x,pz=H.z,acc=0;for(let k=0;k<path.length;k++){const q=path[k],d=Math.hypot(q[0]-px,q[1]-pz);if(acc+d>=want){const t=(want-acc)/(d||1),x=px+(q[0]-px)*t,z=pz+(q[1]-pz)*t;pt=bdNavFree(H,x,z)?[x,z]:q;k0=k-1;break}acc+=d;px=q[0];pz=q[1]}}
  const room=bdRoomAt(H,pt[0],pt[1])||H.room,yaw=Math.atan2(H.x-pt[0],H.z-pt[1]),c=bdGuard(H,pt[0],pt[1],yaw,{room});c.mysCul=1;c.y=H.Pl.rooms[room]?H.Pl.rooms[room].y||0:0;
  if(Y.how==='chase'){c.flee=1;c.path=path.slice(k0+1).concat([[ex,ez]]);c.pi=0;Y.ex=[ex,ez]}
  else{c.seen=true;c.alertT=W.t;for(let n=0;n<MYS.fight.n;n++){const q=path[Math.min(path.length-1,k0+1+n)]||pt,x=q[0]+(n?.9:-.9),z=q[1]+(n?.6:-.6);if(!bdNavFree(H,x,z))continue;const f=bdGuard(H,x,z,yaw,{room:bdRoomAt(H,x,z)||room});f.mysFoe=1;f.seen=true;f.alertT=W.t}}}
// (set on the first frame, once you stand at the start)
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{const M=H&&H.mis,Y=M&&M.mys,B=H&&H.bd;if(!Y||!B||H.mirror||M.mysEnd)return r;if(!Y.set){Y.set=1;mysSetup(H);return r}
    if(Y.how==='chase'){const f=B.foes.find(f=>f.mysCul);if(!f)return r;if(f.dead){M.mysEnd=1;M.mysWon=f.ko?'caught':'shot down';setTimeout(()=>{if(LR===H)bdEnd(H,'win')},700);return r}
      if(Math.hypot(f.x-H.x,f.z-H.z)<MYS.chase.catch&&!B.down){f.dead=true;f.ko=1;f.deadT=W.t;M.mysEnd=1;M.mysWon='caught';bdSay(B,'Got them!');setTimeout(()=>{if(LR===H)bdEnd(H,'win')},700);return r}
      let mv=MYS.chase.spd*dt;while(mv>0&&f.pi<f.path.length){const q=f.path[f.pi],dx=q[0]-f.x,dz=q[1]-f.z,d=Math.hypot(dx,dz);if(d<=mv){f.x=q[0];f.z=q[1];f.pi++;mv-=d}else{f.x+=dx/d*mv;f.z+=dz/d*mv;f.yaw=Math.atan2(dx,dz);mv=0}}
      f.room=bdRoomAt(H,f.x,f.z)||f.room;if(f.n){f.n.x=f.x;f.n.z=f.z;f.n.yaw=f.yaw;f.n.act='walk';f.n.sp=1.6;const R0=H.Pl.rooms[f.room];if(R0){f.y=R0.y||0;f.n.y=f.y}}
      if(f.pi>=f.path.length){M.mysEnd=1;M.mysFled=1;bdSay(B,'They made the hangar!');setTimeout(()=>{if(LR===H)bdEnd(H,'retreat')},500)}}
    else if(Y.how==='fight'){const L=B.foes.filter(f=>f.mysCul||f.mysFoe);if(L.length&&L.every(f=>f.dead)){const c=L.find(f=>f.mysCul);M.mysEnd=1;M.mysWon=c&&c.ko?'taken alive':'killed in the fight';setTimeout(()=>{if(LR===H)bdEnd(H,'win')},1200)}}}catch(e){lrErr(e)}return r}}
// the storeroom's objective: cut the captive loose (then out the way you came)
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){const M=H&&H.mis;if(s&&s.helm&&M&&M.mys&&!H.mirror){if(M.mys.how==='free'&&!M.mysFreed){M.mysFreed=1;bdSnd('hackOk');bdSay(H.bd,'They are free. Now get out the way you came');if(H.bd.stl)H.bd.stl.obj=1}return true}return o.apply(this,arguments)}}
function mysBdDone(o,M){const P=S.player,Y=M.mys,a=mysA(P,Y.aid);try{if(a&&a.state==='open'){const cs=a.tgt.cs,s=cs.sus[Y.si];
      if(Y.how==='free'){if(M.mysFreed&&o.res!=='down')mysDone(P,a,'rescued');else feed(`${cs.victim} is still held in that storeroom.`,'warn')}
      else if(o.res==='win')mysSolved(P,a,M.mysWon||'caught');
      else if(Y.how==='chase'&&M.mysFled){const ms=mysMs(a);ms.flee={sid:mysPkSid(s.pk),si:Y.si,until:S.T+MYS.flee.t};feed(`⚠ ${s.name} made it to the ${s.ship}! Undock within ${Math.round(MYS.flee.t/60)} minutes and catch them before they reach a gate.`,'warn')}
      else mysFail(P,a,o.res==='down'?`${s.name} beat you and got away.`:`${s.name} got away.`)}}catch(e){lrErr(e)}
  try{const F=mysFrameOf(Y.pk);if(!LR&&F&&F.alive()){if(F.dk==='col')cwEnter();else drEnter()}}catch(e){lrErr(e)}}
// ---- the getaway in flight (the exception: a ship made from nothing, no cargo, no components, no salvage)
function mysLaunch(a){if(!W||!W.player||NET.cl)return;const ms=mysMs(a),F=ms.flee,cs=a.tgt.cs,s=cs.sus[F.si];if(!F||F.on||W.sid!==F.sid)return;const e=makeNPC('leave','pirate','courier',2,{},'case');e.cargo={};e.load={};e.mysAid=a.id;e.mysName=`${s.name}'s ${s.ship}`;
  const E=W.stationEnt||W.player,o=rdir(1);e.x=E.x+o.x*260;e.y=E.y+o.y*120;e.z=E.z+o.z*260;const g=nearestGate(e);if(g)faceInstant(e,g.x-e.x,g.y-e.y,g.z-e.z);W.ents.push(e);F.on=1;F.eid=e.id;
  try{W.tgt={ref:e}}catch(err){}feed(`⚠ The ${s.ship} is breaking for the gate. Destroy it, or knock its hull down and ${s.name} gives up.`,'warn')}
{const o=undock;undock=function(){const r=o.apply(this,arguments);try{for(const a of mysCases(S.player)){const F=mysMs(a).flee;if(F&&!F.on&&F.sid===S.player.sector)setTimeout(()=>{try{mysLaunch(a)}catch(e){lrErr(e)}},1200)}}catch(e){lrErr(e)}return r}}
function mysShip(F){for(const w of Object.values(WORLDS||{}))for(const e of w.ents||[])if(e.id===F.eid&&e.alive)return e;return null}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S)for(const a of mysCases(S.player)){const ms=mysMs(a),F=ms.flee,cs=a.tgt.cs;if(!F)continue;const s=cs.sus[F.si];
      if(!F.on){if(S.T>F.until)mysFail(S.player,a,`${s.name} got clear while you sat at the dock.`);continue}const e=mysShip(F);if(!e){if(!F.done)mysFail(S.player,a,`${s.name} got away.`);continue}
      if(e.hull<e.st.hull*MYS.flee.give){e.mysCaught=1;F.done=1;feed(`✓ The ${s.ship} cuts its drive. ${s.name} gives up.`,'good');try{inW(worldOf(e),()=>despawn(e))}catch(err){try{despawn(e)}catch(e2){}}mysSolved(S.player,a,'caught in flight')}}}catch(e){console.error(e)}return r},'799_travart');}
{const o=killShip;killShip=function(e,src,at){const id=e&&e.mysAid;const r=o.apply(this,arguments);try{if(id){const a=mysA(S.player,id);if(a&&a.state==='open'){const F=mysMs(a).flee;if(F)F.done=1;mysSolved(S.player,a,'destroyed in flight')}}}catch(err){lrErr(err)}return r}}
{const o=despawn;despawn=function(e){const r=o.apply(this,arguments);try{if(e&&e.mysAid&&!e.mysCaught&&!e.killed){const a=mysA(S.player,e.mysAid);if(a&&a.state==='open'){const F=mysMs(a).flee;if(F)F.done=1;mysFail(S.player,a,`${e.mysName} made the gate. Gone.`)}}}catch(err){lrErr(err)}return r}}
{const o=payKill;payKill=function(e){if(e&&e.mysAid)return;return o.apply(this,arguments)}}
// ---- the case board (in the journal)
function mysBoardHtml(P,inDock){const L=mysCases(P);if(!L.length)return'';const btn=(arg,t)=>`<button class="btn sm" type="button" ${inDock?'data-act':'data-lr'}="mysmark" data-arg="${arg}">${t}</button>`;
  return`<div class="lab" style="margin:4px 0 6px;text-align:left">Case board</div><div style="text-align:left">${L.map(a=>{const cs=a.tgt.cs,ms=mysMs(a),places=[...new Set([cs.scene,...cs.leads])].map(mysPkWhere).join(' · ');
    const sus=cs.sus.map((s,i)=>{const mk=ms.marks[i]||'',ev=mysEv(a,i);return`<div style="display:flex;gap:8px;align-items:center;margin:2px 0"><span style="min-width:1.2em">${mk==='suspect'?'☒':mk==='cleared'?'☑':'☐'}</span><div style="flex:1">${esc(s.name)} <span class="note">· ${esc(s.trade)} · at ${esc(mysPkName(s.pk))}${ms.asked[i]?' · asked':''} · ${ev} against${ms.gone[i]?' · '+esc(ms.gone[i]):''}</span></div>${btn(a.id+'|'+i,mk===''?'Suspect':mk==='suspect'?'Clear':'Unmark')}</div>`}).join('');
    const cl=cs.clues.filter(c=>ms.found[c.id]).map(c=>`<div class="note" style="margin:2px 0">· <b>${esc(c.name)}</b> (${esc(mysPkName(c.pk))}): ${esc(c.txt)}</div>`).join('')||'<div class="note">No clues yet. Start at the scene.</div>';
    const al=cs.sus.map((s,i)=>ms.asked[i]?`<div class="note" style="margin:2px 0">· ${esc(s.name)}: ${esc(cs.alibi[i].txt)}</div>`:'').join('');
    return`<div style="margin:0 0 10px;padding:6px 8px;border-left:3px solid #c9a0ff"><div><b>The ${esc(mysType(a))} of ${esc(cs.victim)}</b> · for ${esc(a.gname)}${ms.stage==='free'?' · <b>get them out</b>':''}${ms.flee&&!ms.flee.done?' · <b>the getaway</b>':''}${ms.wrong?` · ${ms.wrong} wrong accusation`:''}</div><div class="note" style="margin:2px 0 6px">${esc(places)}</div>${sus}<div style="margin-top:6px">${cl}${al}</div></div>`}).join('')}</div>`}
{const o=wkJournalHtml;wkJournalHtml=function(P,inDock){const h=o.apply(this,arguments),b=mysBoardHtml(P,inDock);if(!b)return h;const i=h.indexOf('<div style="max-height:52vh');return i>0?h.slice(0,i)+b+h.slice(i):b+h}}
{const o=lrPanelAct;lrPanelAct=function(a,arg){if(LR&&a==='mysmark'){dockClick('mysmark',arg);return}return o.apply(this,arguments)}}
// ---- the storyline: Act V
(function(){if(typeof ACTS==='undefined')return;const a=ACTS.find(a=>a.n===5);if(a&&!a.steps.some(s=>s[0]==='v_case'))a.steps.push(['v_case','Solve a case: follow the clues, name who did it and face them',800,P=>stCt(P,'mysdone')>=1])})();
// ---- the playtest menu
function ptCase(type,end,setup){const R=ptSabPlace();if(!R)return'No Varkesh station.';S.player.sworn=null;const m=ptWalk(R.sid);if(m)return m;const P=S.player,pl=vdPlace(LR),g={id:'of:'+R.sid,kind:'official',name:'Duty officer',payer:R.owner,stand:R.owner};
  const key='pt|'+type+'|'+(end||'')+'|'+S.T,cs=mysGen(key,g,pl,{type,end,scene:pl.k});if(!cs)return'No case could be built here.';
  const a={id:S.nextId++,key,gid:g.id,gname:g.name,gkind:'official',payer:g.payer,stand:g.stand,kind:'case',tgt:{cs},sid:R.sid,pay:1600,txt:mysOfferTxt(cs,g),at:pl.name,atK:pl.k,atSid:pl.sid,T:S.T,state:'open'};P.asg=(P.asg||[]).filter(x=>x.kind!=='case');P.asg.push(a);
  try{LR.Pl=null;LR.site.refresh(LR)}catch(e){}if(setup)return setup(a,cs)||'';return''}
function ptCaseAt(a,pk){if(mysPkSid(pk)!==S.player.sector||!LR){const t=pk.startsWith('col:')?null:mysPkSid(pk);if(t){const m=ptWalk(t);if(m)return m}}try{LR.site.refresh(LR)}catch(e){}return''}
if(typeof PT_J!=='undefined'){PT_J.push(
  ['case_offer','Mysteries','A duty officer with a case (cases always offered here)','his offer: a murder, a missing pilot or a sabotaged ship; take it and it is on your case board',()=>{PLT.mysAll=1;S.player.sworn=null;const R=ptSabPlace();if(!R)return'No Varkesh station.';const m=ptWalk(R.sid);if(m)return m;const g=wkGiversAt(vdPlace(LR),S.player).find(g=>g.kind==='official');const s=g&&LR.st.find(s=>s.wkGiver===g.id);if(!ptStand(s))return'No officer.';const i=wkOffers(g,vdPlace(LR),S.player).findIndex(o=>o.kind==='case');wkGiverTalk(LR,g.id,Math.max(0,i));return''}],
  ['case_scene','Mysteries','A murder case at its scene (the clues are here)','F at the clues; ask the suspects; the case board is in the journal',()=>ptCase('murder',null,(a,cs)=>{const s=LR.st.find(s=>s.mysClue===a.id+'|scene');if(s)ptStand(s)})],
  ['case_accuse','Mysteries','Every clue found: the culprit in front of you','"I know it was you": lay out the evidence, call security, or draw',()=>ptCase('murder',null,(a,cs)=>{const ms=mysMs(a);for(const c of cs.clues)ms.found[c.id]=S.T;const sv=cs.sus[cs.cul];sv.pk=cs.scene;try{LR.Pl=null;LR.site.refresh(LR)}catch(e){}const s=LR.st.find(s=>s.mysSus===a.id+'|'+cs.cul);if(!ptStand(s))return'No suspect placed.';lrUseS(s)})],
  ['case_fight','Mysteries','The culprit draws on you (the back rooms)','take them and their friends down',()=>ptCase('murder',null,(a,cs)=>{cs.sus[cs.cul].pk=cs.scene;return mysConfront(a,cs.cul,'fight')})],
  ['case_chase','Mysteries','The culprit runs for the hangar','catch them (get close, or drop them) before they reach the hangar door',()=>ptCase('murder',null,(a,cs)=>{cs.sus[cs.cul].pk=cs.scene;return mysConfront(a,cs.cul,'chase')})],
  ['case_flight','Mysteries','The getaway: their ship breaks for the gate','undock: destroy it, or knock its hull down and they give up',()=>ptCase('murder',null,(a,cs)=>{const ms=mysMs(a);ms.flee={sid:S.player.sector,si:cs.cul,until:S.T+MYS.flee.t};lrLeave(true);try{undock()}catch(e){lrErr(e)}})],
  ['case_free','Mysteries','A missing pilot held captive: the storeroom','get to them quietly, cut them loose, and get out',()=>ptCase('missing','captive',(a,cs)=>{const ms=mysMs(a);ms.stage='free';ms.gone[cs.cul]='arrested';cs.sus[cs.cul].pk=cs.scene;return mysConfront(a,-1,'free')})]);
  if(typeof PT_STORY!=='undefined')PT_STORY.push(['v_case','case_scene'])}
