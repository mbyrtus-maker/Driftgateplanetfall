// ============================================================ STEP 5: assignments, face to face (Walk around design, 7 Dec 2026)
// Decided (the Walk around doc): assignments are separate from the jobs board; they are "always accepted in person, face to face",
// from all four kinds of giver: named recurring contacts per region ("their jobs grow with the relationship"), faction officials
// (officers, makers' fixers, colony governors), random strangers with one-off problems, and your own sworn faction. "Accept or
// decline only." Dialogue: "walk up and press F (E before 8 Dec 2026) for a few lines and 2 to 4 replies". Missions touch the real galaxy.
// Built here:
//   GIVERS  contacts: one per patron (each power still holding a station, the Freeport Compact, the Unbound), a name and a home
//             cantina from the galaxy seed; the relationship grows with work done (tier 1 to 3: better pay, bigger targets).
//           officials: a power's duty officer on its stations; a maker's fixer at its home station; a colony governor's aide in
//             a colony's public rooms. Strangers: an independent pilot who is really in the system (S.ind), with a problem.
//           your sworn power's liaison officer on its stations (sworn work: its wars first).
//   KINDS   salvage: go aboard a real ruin or wreck (S.ruins: ruins, capital wrecks from real battles, gas-giant and ancient
//             wrecks) on foot and bring out its flight recorder or survey record (the walk-in is step 5's ruins and wrecks,
//             16…i_wrecks.js); some with a rival crew racing you. capture: board and take a capital ship or base of a power the
//             giver's power is at war with (the existing boarding on foot; a win against that side completes it). courier: carry
//             a sealed packet in person to a named receiver in another station's tavern or concourse, before the time runs out.
//   PAY     always from the giver's real purse, through transfer(): a power's treasury, the Compact's (neutral), the Unbound's,
//             a maker's (corp_*), a colony's owner, or the stranger's own purse (ind_<id>). The offer is capped by what that purse
//             holds (WKA.cap of it, a stranger half); at payout it pays what it then can. No money is made. Ledger exact.
//   Galaxy ties: officials' and liaisons' work raises standing with the power (standWork); a capture is a real capture; salvage
//   targets are the galaxy's real sites; strangers are the galaxy's independent pilots and pay from their own earnings.
// ALL NUMBERS UNTUNED (WKA).
const WKA={max:3,cap:.12,capInd:.5,min:120,
  pay:{salvage:900,capture:3500,courier:300,perJump:150,rival:500,tier:.25},
  courierT:3600,reach:4,
  stand:{official:6,sworn:10,gov:4}};
// ---- the givers of a place (computed, the same on the host and every guest; nothing stored but the relationship)
const WK_GNM={a:['Asha','Bram','Celeste','Dov','Eamon','Fenna','Gideon','Hale','Inga','Jory','Kasimir','Liesl','Mago','Nell','Oskar','Petra'],b:['Arkwright','Bellweather','Castellane','Dunmore','Everly','Farrow','Grieve','Hollis','Ingram','Jessup','Kestrel','Lowe','Merriman','Novak','Orme','Pask']};
function wkContacts(){const g=galSeed();if(wkContacts.g===g&&wkContacts.L)return wkContacts.L;const L=[];for(const pat of[...FAC_IDS,'neutral','pirate']){const r=wkRng('contact'+pat);L.push({id:'ct:'+pat,pat,name:wkPick(r,WK_GNM.a)+' '+wkPick(r,WK_GNM.b),seed:Math.floor(r()*1e9)})}wkContacts.g=g;wkContacts.L=L;return L}
// a contact's home: a station of their patron's, picked from the galaxy seed (they follow the patron if it loses that one)
function wkContactHome(c){const L=Object.values(S.stations).filter(R=>R&&R.owner===c.pat&&R.hull>0&&R.kind!=='hive').map(R=>R.sid).sort();if(!L.length)return null;return L[c.seed%L.length]}
function wkTier(P,gid){const R=(P.wkRel||{})[gid];return Math.min(3,1+Math.floor(((R&&R.done)||0)/2))}
function wkPurse(k){return(S.econ.treasury||{})[k]||0}
// who stands at a place (pl from vdPlace / vdPlaceK) for pilot P
function wkGiversAt(pl,P){if(!pl)return[];const out=[],R=pl.k.startsWith('st:')?S.stations[pl.sid]:null,c=pl.k.startsWith('col:')?coById(+pl.k.slice(4)):null;
  for(const ct of wkContacts())if(R&&wkContactHome(ct)===R.sid)out.push({id:ct.id,kind:'contact',name:ct.name,role:`a fixer for ${sideName(ct.pat)}`,payer:ct.pat,stand:null,bar:1});
  if(R&&FAC_IDS.includes(R.owner)){out.push({id:'of:'+R.sid,kind:'official',name:'Duty officer',role:`${sideName(R.owner)} · ${R.name}`,payer:R.owner,stand:R.owner});
    out.push({id:'sw:'+R.sid,kind:'sworn',name:'Liaison officer',role:`${sideName(R.owner)} · briefs its sworn pilots`,payer:R.owner,stand:R.owner})}
  if(R)for(const m in MAKERS){let h=null;try{h=mkAtHome(m)}catch(e){}if(h&&h.sid===R.sid&&S.econ.treasury['corp_'+m]!==undefined)out.push({id:'fx:'+m,kind:'fixer',name:`${MAKERS[m].name} fixer`,role:'a maker\'s fixer',payer:'corp_'+m,stand:null})}
  if(c&&c.owner&&c.owner!=='brood'&&c.owner!=='player')out.push({id:'gv:'+c.id,kind:'gov',name:'Governor\'s aide',role:`${c.name} · ${sideName(c.owner)}`,payer:c.owner,stand:FAC_IDS.includes(c.owner)?c.owner:null});
  // a stranger: an independent pilot really here (docked or idling in this system), one at a time, changing every so often
  {const L=((S.ind&&S.ind.list)||[]).filter(I=>I&&I.sector===pl.sid&&!I.dead&&wkPurse('ind_'+I.id)>=WKA.min*2).sort((a,b)=>a.id-b.id);if(L.length){const I=L[Math.floor(wkRng('str'+pl.k+Math.floor(S.T/WK.per))()*L.length)];out.push({id:'st:'+I.id,kind:'stranger',name:I.name,role:`an independent ${I.role||'pilot'}`,payer:'ind_'+I.id,stand:null,bar:1,ind:I.id})}}
  return out}
// ---- what a giver has to offer this shift: concrete targets in the real galaxy
const WK_KN={salvage:'Salvage',capture:'Capture',courier:'Courier'};
function wkSiteReach(sid,reach){return ruL().filter(s=>wkSiteOK(s)&&HOP[sid]&&HOP[sid][wkSiteSid(s)]!==undefined&&HOP[sid][wkSiteSid(s)]<=reach).sort((a,b)=>a.id-b.id)}
function wkOffers(g,pl,P){const per=Math.floor(S.T/WK.per),r=wkRng(`off|${g.id}|${pl.k}|${per}|${pkeyOf(P)}|${((P.wkRel||{})[g.id]||{}).done||0}`),tier=g.kind==='contact'?wkTier(P,g.id):1,out=[],kinds=[];
  const purse=wkPurse(g.payer),cap=Math.floor(purse*(g.kind==='stranger'?WKA.capInd:WKA.cap)),price=n=>Math.min(cap,Math.round(n*(1+WKA.pay.tier*(tier-1))/10)*10);
  if(g.kind==='sworn'&&P.sworn!==g.payer)return[];
  const foes=FAC_IDS.includes(g.payer)?FAC_IDS.filter(f=>f!==g.payer&&warWith(g.payer,f)):[];
  if((g.kind==='official'||g.kind==='sworn')&&foes.length)kinds.push('capture');
  if(g.kind!=='official'||!foes.length)kinds.push('salvage');if(g.kind!=='fixer'&&g.kind!=='sworn')kinds.push('courier');if(g.kind==='contact'&&tier>=2)kinds.push('salvage');
  for(const k of kinds){const key=`${g.id}|${k}|${per}|${out.length}`;if((P.wkDecl||{})[key]||(P.asg||[]).some(a=>a.key===key))continue;
    if(k==='salvage'){const L=wkSiteReach(pl.sid,WKA.reach+tier-1).filter(s=>!(P.asg||[]).some(a=>a.state==='open'&&a.tgt&&a.tgt.ru===s.id));if(!L.length)continue;const s=L[Math.floor(r()*L.length)],rival=(g.kind==='sworn'||tier>=2)&&r()<.5,pay=price(WKA.pay.salvage+(rival?WKA.pay.rival:0)+(s.sz==='L'||s.sz==='A'||s.sz==='C'?400:0));
      if(pay<WKA.min)continue;const what=s.sz==='C'||s.sz==='A'||(s.sid&&pfGas(s.sid))?'flight recorder':'survey record';
      out.push({key,kind:k,tgt:{ru:s.id},sid:wkSiteSid(s),rival,pay,what,txt:`${wkSiteName(s)}. ${g.kind==='stranger'?'A friend of mine went in there and never came out. ':''}Go in on foot and bring me its ${what}. Whatever else you can carry out is yours.${rival?' Word is another crew is after it too: they won\'t talk first.':''}`})}
    else if(k==='capture'){const f=foes[Math.floor(r()*foes.length)],pay=price(WKA.pay.capture);if(pay<WKA.min)continue;out.push({key,kind:k,tgt:{side:f},sid:null,pay,txt:`${sideName(f)} is at war with us. Board one of their capital ships or bases and take it, on foot or with your companies. Any of theirs will do.`})}
    else if(k==='courier'){const D=Object.values(S.stations).filter(R=>R&&R.sid!==pl.sid&&R.hull>0&&R.owner!=='brood'&&R.owner!=='player'&&R.kind!=='hive'&&HOP[pl.sid][R.sid]>=1&&HOP[pl.sid][R.sid]<=3+tier).sort((a,b)=>a.sid<b.sid?-1:1);if(!D.length)continue;const R=D[Math.floor(r()*D.length)],j=HOP[pl.sid][R.sid],pay=price(WKA.pay.courier+WKA.pay.perJump*j);if(pay<WKA.min)continue;
      const rn=wkRng('rcv'+key);out.push({key,kind:k,tgt:{st:R.sid,who:wkPick(rn,WK_GNM.a)+' '+wkPick(rn,WK_GNM.b)},sid:R.sid,pay,txt:`A sealed packet for ${R.name} in ${DEF[R.sid].name} (${j} jump${j===1?'':'s'}). Hand it over in person; don't open it. You have ${Math.round(WKA.courierT/60)} minutes.`})}}
  return out}
function wkAsgOpen(P){return(P.asg||[]).filter(a=>a.state==='open'||a.state==='done')}
// ---- the actions (dock actions: a guest's run on the host)
// wkacc: placeKey|giverId|offerKey  ·  wkdec: same  ·  wkpay: asgId  ·  wkgive: asgId|placeKey (courier)  ·  wkcrum: placeKey|giverId
function wkGiverOf(pk,gid,P){const pl=wkPlaceAny(pk);if(!pl)return{};const g=wkGiversAt(pl,P).find(x=>x.id===gid);return{pl,g}}
function wkAccept(arg){const[pk,gid,key]=String(arg).split('|~|'),P=S.player,{pl,g}=wkGiverOf(pk,gid,P);if(!g)return'They are not here.';const o=wkOffers(g,pl,P).find(x=>x.key===key);if(!o)return'That job has gone.';
  if(wkAsgOpen(P).length>=WKA.max)return`You have ${WKA.max} assignments already: finish one first.`;
  const a={id:S.nextId++,key,gid:g.id,gname:g.name,gkind:g.kind,payer:g.payer,stand:g.stand,kind:o.kind,tgt:o.tgt,sid:o.sid,pay:o.pay,txt:o.txt,what:o.what,rival:o.rival?1:0,at:pl.name,atK:pl.k,atSid:pl.sid,T:S.T,state:'open'};
  if(o.kind==='courier')a.until=S.T+WKA.courierT;P.asg=P.asg||[];P.asg.push(a);try{stEv(P,'asg')}catch(e){}return`✓ Taken: ${WK_KN[a.kind]} for ${g.name}. It is in your journal.`}
function wkDecline(arg){const[pk,gid,key]=String(arg).split('|~|'),P=S.player;(P.wkDecl=P.wkDecl||{})[key]=1;for(const k in P.wkDecl)if(+k.split('|')[2]<Math.floor(S.T/WK.per)-1)delete P.wkDecl[k];return'"Suit yourself."'}
function wkSettle(P,a,how){const got=transfer(a.payer,'player',a.pay);a.state='paid';a.paid=got;a.paidT=S.T;
  if(a.stand){try{standWork(P,a.stand,a.gkind==='sworn'?WKA.stand.sworn:a.gkind==='gov'?WKA.stand.gov:WKA.stand.official,'an assignment')}catch(e){}}
  const R=(P.wkRel=P.wkRel||{})[a.gid]=(P.wkRel||{})[a.gid]||{done:0};R.done++;R.T=S.T;try{stEv(P,'asgdone')}catch(e){}
  return`✓ ${how||'Paid'}: ${fmt(got)} cr from ${a.payer.startsWith('ind_')?a.gname:a.payer.startsWith('corp_')?MAKERS[a.payer.slice(5)].name:sideName(a.payer)}${got<a.pay?` (all they had of the ${fmt(a.pay)} agreed)`:''}.`}
function wkCollect(arg){const P=S.player,a=(P.asg||[]).find(x=>String(x.id)===String(arg).split('|')[0]);if(!a)return'';if(a.state!=='done')return'"It isn\'t done yet."';return wkSettle(P,a)}
function wkGive(arg){const[id,pk]=String(arg).split('|'),P=S.player,a=(P.asg||[]).find(x=>String(x.id)===id),pl=wkPlaceAny(pk);if(!a||a.kind!=='courier'||a.state!=='open')return'';if(!pl||pl.sid!==a.tgt.st)return'Wrong place.';
  a.state='done';return wkSettle(P,a,`Delivered to ${a.tgt.who}. Paid on ${a.gname}'s account`)}
function wkAsgFail(P,a,why){if(a.state!=='open')return;a.state='failed';a.why=why;const R=(P.wkRel=P.wkRel||{})[a.gid];if(R&&R.done>0)R.done--;keyFeed(pkeyOf(P),`✕ Assignment failed: ${WK_KN[a.kind]} for ${a.gname}. ${why}`,'bad')}
function wkContactRum(arg){const[pk,gid]=String(arg).split('|~|'),P=S.player,{pl,g}=wkGiverOf(pk,gid,P);if(!g)return'They are not here.';P.wkHeard=P.wkHeard||{};const hk=pk+'|'+gid+'|'+Math.floor(S.T/WK.per);if(P.wkHeard[hk])return'"That\'s all for now."';
  const t=wkTier(P,gid),cost=t>=2?0:150,relI=t>=3?4:3,c=wkRumour(P,pl,'contact',relI);if(!c)return'"Nothing you\'d want."';if(cost){if(P.credits<cost)return`It costs ${cost} cr.`;if(transfer('player',g.payer,cost)!==cost)return'The payment did not go through.'}
  P.wkHeard[hk]=1;wkLeadAdd(P,c,'contact',pl,true);try{stEv(P,'rumour')}catch(e){}return`✓ "${c.txt}"${cost?` (${cost} cr)`:''} · in your journal`}
{DOCK_ACT.on(["wkacc","wkcrum","wkdec","wkgive","wkpay"],o=>function(act,arg){if(act==='wkacc'){dockErr=wkAccept(arg);return}if(act==='wkdec'){dockErr=wkDecline(arg);return}if(act==='wkpay'){dockErr=wkCollect(arg);return}if(act==='wkgive'){dockErr=wkGive(arg);return}if(act==='wkcrum'){dockErr=wkContactRum(arg);return}return o.apply(this,arguments)},'706_propart');}
// ---- how assignments finish in the galaxy
// a capture: any boarding won against the side named
{const o=bdBoardDone;bdBoardDone=function(o2){const X=W&&W.bdOn,side=X&&X.e?bdTgtSide(X.e):null,res=o2&&o2.res;const r=o.apply(this,arguments);try{if(res==='win'&&side){const P=S.player;for(const a of P.asg||[])if(a.state==='open'&&a.kind==='capture'&&a.tgt.side===side){a.state='done';a.doneT=S.T;keyFeed(pkeyOf(P),`✓ Assignment done: you took a ${sideName(side)} prize. Report to ${a.gname} at ${a.at} to be paid.`,'good');break}}}catch(e){console.error(e)}return r}}
// time running out, targets gone
function wkAsgTick(){if(NET.cl||!S)return;for(const P of[S.player,...Object.values(S.pilots||{})]){if(!P||!P.asg)continue;for(const a of P.asg){if(a.state!=='open')continue;
    if(a.until&&S.T>a.until)wkAsgFail(P,a,'Too late: the packet is worthless now.');else if(a.kind==='salvage'){const s=ruById(a.tgt.ru);if(!s||s.spent)wkAsgFail(P,a,'Someone else stripped the site first.')}}
  P.asg=P.asg.filter(a=>!(a.state==='paid'||a.state==='failed')||S.T-(a.paidT||a.T)<3600).slice(-12)}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{wkAsgTick()}catch(e){console.error(e)}return r},'706_propart');}
// ---- in the journal: the assignments above the leads
function wkAsgHtml(P){const L=(P.asg||[]).filter(a=>a.state!=='paid'||S.T-a.paidT<600);if(!L.length)return'';const st={open:'under way',done:'done: report back to be paid',paid:'paid',failed:'failed'};
  return`<div class="lab" style="margin:4px 0 6px;text-align:left">Assignments</div><div style="text-align:left">${L.map(a=>`<div style="margin:0 0 8px;padding:6px 8px;border-left:3px solid ${a.state==='done'?'#7fe3a0':a.state==='failed'?'#ff8f6b':'#9ec8ff'}"><div><b>${WK_KN[a.kind]}</b> for ${esc(a.gname)} (${esc(a.at)}) · ${fmt(a.pay)} cr</div><div class="note" style="margin:2px 0 0">${esc(a.kind==='courier'?`Packet for ${a.tgt.who} at ${S.stations[a.tgt.st]?S.stations[a.tgt.st].name:'?'}, ${DEF[a.tgt.st].name}${a.state==='open'?` · ${Math.max(0,Math.ceil((a.until-S.T)/60))} min left`:''}`:a.txt)} · <b>${st[a.state]}</b>${a.why?' · '+esc(a.why):''}</div></div>`).join('')}</div>`}
{const o=wkJournalHtml;wkJournalHtml=function(P,inDock){const h=o.apply(this,arguments),a=wkAsgHtml(P);if(!a)return h;const i=h.indexOf('<div style="max-height:52vh');return i>0?h.slice(0,i)+a+h.slice(i):a+h}}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(P===S.player&&!LR&&!(P.leads||[]).length&&wkAsgHtml(P))h+=`<div class="rcard" style="margin-top:12px">${wkAsgHtml(P)}</div>`}catch(e){lrErr(e)}return h}}
// ---- the people: placed in the plan of the place (the bar for contacts and strangers, the public rooms for officials)
function wkGiverFolk(H,P){const pl=wkPlaceH(H);if(!pl)return;const Pp=S.player,bar=WK_BAR.filter(r=>P.rooms[r]),pub=WK_PUB.filter(r=>P.rooms[r]),G=wkGiversAt(pl,Pp);
  for(const g of G){const rooms=g.bar?(bar.length?bar:pub):(pub.length?pub:bar);const q=wkSpot(P,rooms,'gv'+g.id+pl.k,1.2);if(!q)continue;P.person({x:q.x,z:q.z,y:q.y,yaw:q.yaw,role:g.kind==='official'||g.kind==='sworn'?'officer':g.kind==='stranger'?'pilot':'bar',act:'idle',room:q.room,giver:g.id});
    P.stn('wkg_'+g.id,q.fx,q.fz,q.y,q.x,q.z,g.name,g.role,{wkGiver:g.id,perm:'all'})}
  // a receiver waiting for a packet you carry
  for(const a of Pp.asg||[]){if(a.kind!=='courier'||a.state!=='open'||a.tgt.st!==pl.sid)continue;const q=wkSpot(P,bar.length?bar:pub,'rcv'+a.id,1.2);if(!q)continue;P.person({x:q.x,z:q.z,y:q.y,yaw:q.yaw,role:'pilot',act:'idle',room:q.room});P.stn('wkr_'+a.id,q.fx,q.fz,q.y,q.x,q.z,a.tgt.who,'waiting for a packet',{wkRcv:a.id,perm:'all'})}}
{const o=DR_SITE.def.plan;DR_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{wkGiverFolk(H,P)}catch(e){lrErr(e)}return P}}
{const o=CW_SITE.def.plan;CW_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{wkGiverFolk(H,P)}catch(e){lrErr(e)}return P}}
function wkGiverKey(sidOrPl){try{const P=S.player;return'|g:'+(P.asg||[]).filter(a=>a.kind==='courier'&&a.state==='open').map(a=>a.id).join(',')+'|'+(P.sworn||'')}catch(e){return''}}
{const o=DR_SITE.def.key;DR_SITE.def.key=function(H){let k=o.apply(this,arguments);try{const pl=wkPlaceH(H);k+=wkGiverKey()+'|'+wkGiversAt(pl,S.player).map(g=>g.id).join(',')}catch(e){}return k}}
{const o=CW_SITE.def.key;CW_SITE.def.key=function(H){let k=o.apply(this,arguments);try{const pl=wkPlaceH(H);k+=wkGiverKey()+'|'+wkGiversAt(pl,S.player).map(g=>g.id).join(',')}catch(e){}return k}}
// ---- the talk: a few lines and 2 to 4 replies
const WK_HELLO={contact:['"You again. Good. I have work, if you want it."','"Sit down. I don\'t do business standing up."','"Back so soon? The galaxy keeps me busy."'],official:['"State your business, pilot."','"We have work for contractors. Don\'t make me regret it."'],
  sworn:['"One of ours. Good. Listen carefully."','"The war needs pilots who can walk as well as fly."'],fixer:['"The company has a problem it would rather not post on a board."'],gov:['"The governor is busy. I handle what she can\'t."'],stranger:['"You fly? Then maybe you can help me."','"Please. I can pay. Not much, but I can pay."']};
function wkGiverTalk(H,gid,i0){const pl=wkPlaceH(H),P=S.player;if(!pl)return;const g=wkGiversAt(pl,P).find(x=>x.id===gid);if(!g)return;const t=wkTier(P,g.id),rel=(P.wkRel||{})[g.id],hello=WK_HELLO[g.kind]||['"Yes?"'],lines=[hello[(rel&&rel.done||0)%hello.length]];
  if(g.kind==='sworn'&&P.sworn!==g.payer){wkTalk(H,{who:g.name,sub:g.role,lines:[`"I brief ${sideName(g.payer)}'s sworn pilots. Swear to us and come back."`],opts:[{t:'"Understood."',a:'bye'}]});return}
  const due=(P.asg||[]).filter(a=>a.gid===g.id&&a.state==='done'),offers=wkOffers(g,pl,P),i=Math.min(i0|0,Math.max(0,offers.length-1)),o=offers[i],opts=[];
  if(g.kind==='contact')lines.push(`(${g.role} · ${['','new to you','knows your work','trusts you'][t]})`);
  if(due.length){lines.push(`"You've done what we agreed. Here's your money."`);opts.push({t:`"I'll take my pay." (${fmt(due[0].pay)} cr)`,fn:H2=>{dockClick('wkpay',String(due[0].id));wkGiverTalk(H2,gid,0);H2.wkD.lines.unshift(dockErr)}})}
  else if(o){lines.push(`"${o.txt}"`,`${WK_KN[o.kind]} · ${fmt(o.pay)} cr${o.rival?' · a rival crew':''}`);
    opts.push({t:'"I\'ll take it."',fn:H2=>{dockClick('wkacc',[pl.k,g.id,o.key].join('|~|'));const m=dockErr;wkGiverTalk(H2,gid,0);H2.wkD.lines.unshift(m);dockErr=''}},{t:'"Not for me."',fn:H2=>{dockClick('wkdec',[pl.k,g.id,o.key].join('|~|'));const m=dockErr;wkGiverTalk(H2,gid,0);H2.wkD.lines.unshift(m);dockErr=''}});
    if(offers.length>1)opts.push({t:'"Anything else?"',fn:H2=>wkGiverTalk(H2,gid,(i+1)%offers.length)})}
  else lines.push(wkAsgOpen(P).filter(a=>a.gid===g.id).length?'"Finish what you have for me first."':'"Nothing for you this shift. Come back later."');
  if(g.kind==='contact'&&opts.length<3)opts.push({t:t>=2?'"Heard anything?"':'"Heard anything?" (150 cr)',fn:H2=>{dockClick('wkcrum',[pl.k,g.id].join('|~|'));const m=dockErr;wkGiverTalk(H2,gid,i);H2.wkD.lines.unshift(m);dockErr=''}});
  opts.push({t:'"Goodbye."',a:'bye'});wkTalk(H,{who:g.name,sub:g.role,lines,opts})}
function wkRcvTalk(H,id){const P=S.player,a=(P.asg||[]).find(x=>x.id===id),pl=wkPlaceH(H);if(!a||!pl)return;wkTalk(H,{who:a.tgt.who,sub:'waiting for a packet',lines:[`"You're from ${a.gname}? Hand it over."`],opts:[{t:'Hand over the packet',fn:H2=>{dockClick('wkgive',a.id+'|'+pl.k);const m=dockErr;wkTalk(H2,{who:a.tgt.who,sub:'',lines:[m||'"Thanks."'],opts:[{t:'"Goodbye."',a:'bye'}]})}},{t:'"Not yet."',a:'bye'}]})}
{const o=lrUseS;lrUseS=function(s){const H=LR;if(H&&s&&s.wkGiver){wkGiverTalk(H,s.wkGiver,0);return}if(H&&s&&s.wkRcv){wkRcvTalk(H,s.wkRcv);return}return o.apply(this,arguments)}}
// ---- one job at a time from each giver (the user's playtest, 8 Dec 2026: "A fixer should only have one assignment until that one is
// completed. He doesn't have a conversation for another one.")
// While you hold a giver's assignment (open, or done and not yet reported back), he offers nothing new: his talk is about that
// job ("Done with that job yet?"), with "Still on it.", "I'm dropping it." (it fails, as a failed job does: no pay, a step back in
// his trust) and, once done, "Report back" (your pay). Only after you report back, or the job fails or runs out, does he offer the
// next. A stranger gives one job and is gone once it is over. The three-at-once limit across givers is unchanged. Every system that
// offers through wkOffers (fixers, contacts, officers, liaisons, aides, strangers, and step 6's heist and sabotage offers) follows it.
function wkHeld(P,gid){return(P.asg||[]).find(a=>a.gid===gid&&(a.state==='open'||a.state==='done'))||null}
function wkStrangerDone(P,gid){return(P.asg||[]).some(a=>a.gid===gid&&a.gkind==='stranger'&&a.state!=='open'&&a.state!=='done')}
// (the wkOffers guard itself is in 16…zzz_wkone.js, ordered after every system that adds offers, step 7's cases included)
{const o=wkGiversAt;wkGiversAt=function(pl,P){const L=o.apply(this,arguments);try{if(P)return L.filter(g=>!(g.kind==='stranger'&&wkStrangerDone(P,g.id)))}catch(e){}return L}}
function wkDropAsg(arg){const P=S.player,a=(P.asg||[]).find(x=>String(x.id)===String(arg));if(!a||a.state!=='open')return'';wkAsgFail(P,a,'you dropped it');return`"Pity. Come back if you change your mind about working for me."`}
{DOCK_ACT.on(["wkdrop"],o=>function(act,arg){if(act==='wkdrop'){dockErr=wkDropAsg(arg);return}return o.apply(this,arguments)},'706_propart');}
{const o=wkGiverTalk;wkGiverTalk=function(H,gid,i0){const P=S.player,a=wkHeld(P,gid);if(!a||a.state==='done')return o.apply(this,arguments);const pl=wkPlaceH(H);if(!pl)return;const g=wkGiversAt(pl,P).find(x=>x.id===gid);if(!g)return;
  const left=a.until?Math.max(0,Math.ceil((a.until-S.T)/60)):null,lines=['"Done with that job yet?"',`${WK_KN[a.kind]} · ${fmt(a.pay)} cr${left!=null?` · ${left} min left`:''}`,a.txt?`"${a.txt}"`:''].filter(Boolean),opts=[{t:'"Still on it."',a:'bye'},
    {t:'"I\'m dropping it."',fn:H2=>{dockClick('wkdrop',String(a.id));const m=dockErr;wkTalk(H2,{who:g.name,sub:g.role,lines:[m||'"Fine."'],opts:[{t:'"Goodbye."',a:'bye'}]});dockErr=''}}];
  if(g.kind==='contact')opts.push({t:wkTier(P,g.id)>=2?'"Heard anything?"':'"Heard anything?" (150 cr)',fn:H2=>{dockClick('wkcrum',[pl.k,g.id].join('|~|'));const m=dockErr;wkGiverTalk(H2,gid,0);H2.wkD.lines.unshift(m);dockErr=''}});
  wkTalk(H,{who:g.name,sub:g.role,lines,opts})}}
