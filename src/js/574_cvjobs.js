//@src 574_cvjobs.js
// ============================================================ the Corvette, stage 6: corvette jobs (29 Nov 2026)
// The user: "We will add the jobs when corvettes are ready." The job catalogue agreed for corvettes: one job at a time from a
// power's station (Jobs), shown while you fly a corvette with the module it needs. Each pays from its issuer's treasury
// (credits move, nothing is made) and Pilot XP. The intel jobs are the only way what a corvette learns reaches a power.
//  Intel Suite   Market report      read a named system's markets (be there, or send a recon drone) and report back
//                Neighbour recon    put a recon drone on station over a named neighbouring system
//                Lair hunt          find an Unbound Lair anywhere; the power learns where it is
//  Prospector    Extraction survey  survey a named planet's wells or deposits; the power gets the charts
//  Troop Bay     Capture contract   capture a capital ship of the power's enemy (yours to keep, up to your limits)
//                Troop landing      carry the power's companies (from its own warehouse) to its ground war and land them
//  any corvette  Faction orders     sail with one of the power's capital ships for 3 minutes (within 2.5 km)
//  Tender Bay    Roadside assistance (at freeports) repair 300 hull on independents' ships: the Compact pays a fee per point
//  ★ gold        Story: The Long Watch   the first corvette job you finish pays Act IV's bonus (shown gold on the board)
// And Act IV of the storyline gains a step: fly a corvette with a module in every socket.
// ---- (user, 29 Nov 2026) multi-step and lucrative: "Corvette jobs should be multi-step jobs, so you buy the modules you need
// to accomplish a few tasks, and the pay is for partial and total completion of that job." ... "Corvette jobs also need pay
// that reflects the cost of the corvette plus modules and other costs. So they should be lucrative."
// A corvette job is two or three of the tasks above (one per module or the fleet's), usually needing more than one module:
// the board shows every job whatever you have fitted, with the modules it asks for (fit them at a dock). Each task pays its
// share when done (tasks that bring back data or ore pay when you report at any of the issuer's stations), and finishing
// every task pays CVJ.bonus more. Rates against the cost of the ship (about 21,000 cr with three modules) and its running
// costs (user: "Not per job, but after a few the corvette should be net profit"): a typical three-task job pays about 7,500
// to 8,000 cr in all (a fighter's job pays 1,400 to 2,600), so three or four jobs pay the ship off and the rest is profit. Dropping a job
// keeps what its finished tasks paid. New tasks: Claim (Intel Suite: claim a named outpost for the issuer) and Ore delivery
// (Mining Bay: bring the issuer a load of the ore it is short of, mined, to any of its stations).
const CVJ={hop:4,bonus:.5,pay:{mkt:1400,mktHop:220,nrec:1300,lair:4000,surv:1900,capt:8000,troop:1600,ord:3300,road:3,roadDone:1200,claim:2000,claimHeld:3400,ore:1.2,oreBase:600,oreMax:2400,strike:5400,smug:3500},strikeN:5,
  ordT:180,ordR:2500,roadN:300,goldXp:900,goldCr:2500,doneXp:250,xp:{mkt:120,nrec:150,lair:260,surv:200,capt:500,troop:300,ord:260,road:150,claim:220,ore:160,strike:400,smug:450},slot:600};
JOB_TY.corv='Corvette';
function cvJ(P){const j=P&&P.cvj;if(j&&!j.steps&&j.k){P.cvj={id:'old',f:j.f,title:cvJobName(j.k),steps:[j],T0:j.T0||S.T}}return P&&P.cvj||null}   // an old single-task job becomes a one-step job
function cvJobName(k){return{mkt:'Market report',nrec:'Neighbour recon',lair:'Lair hunt',surv:'Extraction survey',capt:'Capture contract',troop:'Troop landing',ord:'Faction orders',road:'Roadside assistance',claim:'Claim',ore:'Ore delivery',strike:'Strike',smug:'Smuggling run'}[k]}
function cvJobNeeds(k){return{mkt:'intel',nrec:'intel',lair:'intel',surv:'prospector',capt:'troops',troop:'troops',ord:null,road:'tender',claim:'intel',ore:'mining',strike:'weapons',smug:'smuggling'}[k]}
function cvJobCombat(s){return['capt','troop','ord','strike'].includes(s.k)||(s.k==='claim'&&s.held)}
function cvJobBlack(s){return s.k==='smug'}   // (user, 29 Nov 2026) the higher the risk, the better the pay
function cvJobLater(k){return['mkt','nrec','lair','surv','ore'].includes(k)}   // paid when reported at the issuer's station
// the tasks a station's power has for corvettes now (any fit: the job lists the modules)
function cvJobPool(c,P){const out=[],f=c.owner,slot=Math.floor(S.T/CVJ.slot),near=Object.keys(HOP[P.sector]||{}).filter(s=>HOP[P.sector][s]>0&&HOP[P.sector][s]<=CVJ.hop&&DEF[s]);const pickS=(L,salt)=>L.length?L[(prHash(P.sector+salt+slot)>>>0)%L.length]:null;
  if(FAC_IDS.includes(f)){const mk=pickS(near.filter(s=>S.stations[s]),'mk');if(mk)out.push({k:'mkt',f,sid:mk,pay:CVJ.pay.mkt+CVJ.pay.mktHop*HOP[P.sector][mk]});
    const nb=pickS(NEIGH[FAC_HOME(f)]||[],'nb');if(nb)out.push({k:'nrec',f,sid:nb,pay:CVJ.pay.nrec});
    if((S.lairs||[]).some(L=>!L.seen||!L.seen[f]))out.push({k:'lair',f,sid:null,pay:CVJ.pay.lair});
    const pl=pickS(Object.keys(PLANETS).filter(s=>HOP[P.sector]&&HOP[P.sector][s]!=null&&HOP[P.sector][s]<=CVJ.hop&&prSites(s).some(x=>!x.kn||!x.kn[f])),'pl');if(pl)out.push({k:'surv',f,sid:pl,pay:CVJ.pay.surv});
    const foe=FAC_IDS.find(g=>g!==f&&hostile(f,g)&&(S.frigates||[]).some(t=>t.side===g))||((S.frigates||[]).some(t=>t.side==='pirate')?'pirate':null);if(foe)out.push({k:'capt',f,sid:null,foe,pay:CVJ.pay.capt});
    const war=Object.keys(S.pw||{}).find(s=>{const w=S.pw[s];return w&&w.war&&w.war.att===f});const wh=typeof pwWh==='function'&&pwWh(f);if(war&&wh&&(wh.trp||0)>=2){const n=Math.min(3,wh.trp|0);out.push({k:'troop',f,sid:war,n,pay:CVJ.pay.troop*n})}
    if((S.frigates||[]).some(t=>t.side===f))out.push({k:'ord',f,sid:null,pay:CVJ.pay.ord});
    const ops=Object.values(S.outposts||{}).filter(o=>{const sid=o.sector||o.sid;return sid&&HOP[P.sector]&&HOP[P.sector][sid]!=null&&HOP[P.sector][sid]<=CVJ.hop&&o.owner!==f&&(!o.owner||hostile(f,o.owner))});
    const op=ops.length?ops[(prHash(P.sector+'op'+slot)>>>0)%ops.length]:null;if(op)out.push({k:'claim',f,sid:op.sector||op.sid,oid:op.id,oname:op.name,held:!!op.owner,pay:op.owner?CVJ.pay.claimHeld:CVJ.pay.claim});
    const hs=Object.keys(DEF).filter(s=>HOP[P.sector]&&HOP[P.sector][s]!=null&&HOP[P.sector][s]<=CVJ.hop&&(()=>{const o=sectorOwner(s);return o&&o!==f&&(o==='pirate'||(FAC_IDS.includes(o)&&hostile(f,o)))})());const ss=hs.length?hs[(prHash(P.sector+'st'+slot)>>>0)%hs.length]:null;if(ss)out.push({k:'strike',f,sid:ss,foe:sectorOwner(ss),pay:CVJ.pay.strike});const bs=cvBroodStrike(P,f,slot);if(bs)out.push(bs)}
  if(FAC_IDS.includes(f)||f==='neutral'){const st=(f==='neutral'?(S.stations[P.sector]||{}).stock:S.econ.stock[f])||{},L=['fe','cu','ir','xc'];const ore=L.slice().sort((a,b)=>(st[a]||0)-(st[b]||0))[(prHash(P.sector+'or'+slot)>>>0)%2];
    const amt=30+10*((prHash(P.sector+'am'+slot)>>>0)%4);out.push({k:'ore',f,sid:null,ore,amt,pay:Math.min(CVJ.pay.oreMax,Math.round(amt*baseValue(ore)*CVJ.pay.ore+CVJ.pay.oreBase))})}
  if(f==='neutral')out.push({k:'road',f:'neutral',sid:null,pay:CVJ.pay.roadDone});
  if(f==='neutral'){const bs=cvBroodStrike(P,f,slot);if(bs)out.push(bs)}
  if(f==='neutral')for(let i=0;i<3;i++){const L=cvSmugLeg(c,P,slot,i);if(L)out.push(L)}
  return out}
// (Matt, 9 Dec 2026: "The brood are at 23/24 systems and there's no corvette jobs") a Strike on Brood space: every power and
// the Compact pay to thin the Bloom in a Brood-held system within CVJ.hop jumps (the Strike above only ever named the powers' foes
// and the Unbound). Paid from the issuer's treasury like any task.
function cvBroodStrike(P,f,slot){const H=HOP[P.sector];if(!H)return null;const L=Object.keys(DEF).filter(s=>H[s]!=null&&H[s]<=CVJ.hop&&broodHeld(s));if(!L.length)return null;
  const sid=L[(prHash(P.sector+'bs'+slot)>>>0)%L.length];return{k:'strike',f,sid,foe:'brood',pay:CVJ.pay.strike}}
// the jobs: the pool shuffled for this station and half hour, cut into two or three tasks each
const CVJ_OFF={};
function cvJobOffers(c,P){const f=c.owner,slot=Math.floor(S.T/CVJ.slot),all=cvJobPool(c,P),smug=all.filter(cvJobBlack),pool=all.filter(t=>!cvJobBlack(t)).map((t,i)=>({t,r:(prHash(c.id+':'+t.k+':'+slot)>>>0)})).sort((a,b)=>a.r-b.r).map(x=>x.t);const out=[];
  for(let i=0;i<pool.length;){let n=pool.length-i;n=n<=3?n:n===4?2:3;const steps=pool.slice(i,i+n);i+=n;if(steps.length<2&&out.length){out[out.length-1].steps.push(...steps);continue}
    const id=`cvj:${f}:${c.id||P.sector}:${slot}:${out.length}`,kinds=steps.map(s=>s.k),th=steps.some(cvJobCombat)?'Combat contract':kinds.every(k=>['mkt','nrec','lair'].includes(k))?'Intel sweep':kinds.some(k=>['surv','claim','ore'].includes(k))?'Frontier contract':f==='neutral'?'Compact contract':'Field contract';
    out.push({id,f,title:th,steps:steps.map(s=>Object.assign({},s))})}
  if(smug.length>=2)out.unshift({id:`cvj:${f}:${c.id||P.sector}:${slot}:bm`,f,title:'Black-market contract',steps:smug.map(s=>Object.assign({},s))});
  for(const J of out)CVJ_OFF[J.id]=J;return out}
function cvJobSub(j){return j.k==='mkt'?`read the markets of ${DEF[j.sid].name} and report back`:j.k==='nrec'?`a recon drone on station over ${DEF[j.sid].name}`:j.k==='lair'?'find an Unbound Lair, anywhere':j.k==='surv'?`chart ${PLANETS[j.sid].name}'s ${PLANETS[j.sid].type==='gas'?'gas wells':'deposits'} with your Prospector`:
  j.k==='capt'?`capture a ${sideName(j.foe)} capital ship`:j.k==='troop'?`carry ${j.n} companies to the ground war at ${PLANETS[j.sid].name} and land them`:j.k==='ord'?`sail with a ${FACTIONS[j.f].short} capital ship for ${CVJ.ordT/60} minutes`:
  j.k==='smug'?`load a fixer's ${ITEMS[j.item].name} at ${S.stations[j.from].name} and smuggle it into ${S.stations[j.to].name} (${j.rating} heat with ${FACTIONS[j.f2].short} if caught)`:j.k==='strike'?`destroy ${CVJ.strikeN} ${sideName(j.foe)} ships in ${DEF[j.sid].name}`:j.k==='claim'?`${j.held?'break and ':''}claim ${j.oname||'the outpost'} (${DEF[j.sid].name}) with your Intel Suite`:j.k==='ore'?`bring ${j.amt} t of ${ITEMS[j.ore].name} to any ${j.f==='neutral'?'freeport':FACTIONS[j.f].short+' station'}`:`repair ${CVJ.roadN} hull on independents' ships with your Tender`}
function cvJobTotal(J){return J.steps.reduce((a,s)=>a+(s.pay||0),0)}
function cvJobBonus(J){return Math.round(cvJobTotal(J)*CVJ.bonus)}
function cvStepPayTxt(s){return s.k==='road'?`${CVJ.pay.road} cr a hull point + ${fmt(s.pay)} cr`:`${fmt(s.pay)} cr`}
function cvModNm(k){const m=k&&cvMod(k);return m?m[1]:'any corvette'}
function cvJobNeedTxt(J,P){const N=[...new Set(J.steps.map(s=>cvJobNeeds(s.k)).filter(Boolean))];return N.map(k=>`${cvMod(k)[1]} ${cvHas(P,k)?'✓':'✗'}`).join(' · ')||'any corvette'}
function cvJobDetail(J,P,mine){const iss=J.f==='neutral'?'Freeport Compact':FACTIONS[J.f].name;let h=`<p class="note" style="margin:0 0 6px">${esc(J.title)} for the ${esc(iss)}: ${J.steps.length} tasks. Each pays its share when done${J.steps.some(s=>cvJobLater(s.k))?' (data and ore when you report at any of their stations)':''}; all of them pays ${fmt(cvJobBonus(J))} cr more. Dropping it keeps what finished tasks paid.</p>`;
  h+=J.steps.map((s,i)=>{const m=cvJobNeeds(s.k),have=!m||cvHas(P,m),st=mine?(s.done?'✓ done':s.got?'ready to report':s.prog||'to do'):(have?'':'needs a '+cvModNm(m));
    return`<div class="cvjs${s.done?' done':''}"><div><b>${i+1}. ${esc(cvJobName(s.k))}${cvJobCombat(s)?' <span style="color:#ff8a6a" title="combat: higher risk, higher pay">⚔</span>':''}</b><small class="${m&&!have?'miss':''}">${esc(cvModNm(m))}${m?(have?' ✓':' ✗'):''}</small></div><div>${esc(cvJobSub(s))}${st?`<small class="st">${esc(st)}</small>`:''}</div><div class="pay">${esc(cvStepPayTxt(s))}${s.done&&s.paid?`<small>paid</small>`:''}</div></div>`}).join('');
  h+=`<div class="cvjs tot"><div><b>All tasks done</b></div><div>completion bonus</div><div class="pay">${fmt(cvJobBonus(J))} cr</div></div>`;
  const miss=[...new Set(J.steps.map(s=>cvJobNeeds(s.k)).filter(k=>k&&!cvHas(P,k)))];if(miss.length)h+=`<p class="note" style="margin:8px 0 0">Fit ${miss.map(k=>esc(cvMod(k)[1])).join(' and ')} (Ship → corvette modules) for the ${miss.length>1?'tasks':'task'} that need${miss.length>1?'':'s'} ${miss.length>1?'them':'it'}: the job can be taken now and the rest done meanwhile.</p>`;return h}
{JOBS_H.on(null,o=>function(c,P,srcs){const out=o.apply(this,arguments);try{if(S.unb||S.training||!c||c.kind!=='station'||!P||P.cls!=='corvette')return out;const cur=cvJ(P);
  const gold=!((pxOf(P).cnt||{}).cvgold);const L=cvJobOffers(c,P).map(J=>cur&&J.id===cur.id?cur:J);if(cur&&cur.f===c.owner&&!L.includes(cur))L.unshift(cur);
  for(const J of L){const mine=!!cur&&cur.id===J.id,sid=(J.steps.find(s=>s.sid&&!s.done)||{}).sid||null,hops=sid&&HOP[P.sector]?HOP[P.sector][sid]||0:0,tot=cvJobTotal(J)+cvJobBonus(J),nd=mine?J.steps.filter(s=>s.done).length:0;
    out.push({id:J.id,by:J.f,sid:sid||P.sector,ty:'corv',title:`${gold?'★ ':''}${esc(J.title)} · ${J.steps.length} tasks`,sub:(mine?`your job · ${nd} of ${J.steps.length} done · `:'')+esc(J.steps.map(s=>cvJobName(s.k)).join(', '))+' · '+esc(cvJobNeedTxt(J,P)),hops,where:hops?`${hops} jump${hops>1?'s':''}`:'here',payN:tot,
      pay:`${fmt(tot)} cr${gold?' · ★ story bonus':''}`,gold,btn:mine?['cvjdrop',J.id,'Drop it']:cur?null:['cvjtake',J.id,'Take the job'],
      detail:()=>cvJobDetail(J,P,mine)+(gold?'<p class="note" style="margin:8px 0 0">★ The first corvette job you finish also pays the story bonus.</p>':'')})}}catch(e){console.error(e)}return out},'574_cvjobs');}
{DOCK_ACT.on(["cvjdrop","cvjtake"],o=>function(act,arg){if((act==='cvjtake'||act==='cvjdrop')&&S&&S.player){const P=S.player;
    if(act==='cvjdrop'){const J=cvJ(P);if(J)for(const s of J.steps)if(s.k==='troop'&&s.held){const wh=pwWh(J.f);if(wh)inv.add(wh,'trp',s.held);s.held=0}const n=J?J.steps.filter(s=>s.done).length:0;P.cvj=null;dockErr=`Job dropped${n?`: ${n>1?`the ${n} finished tasks stay`:'the finished task stays'} paid`:''}.`;return}
    if(cvJ(P)){dockErr='Finish or drop your corvette job first.';return}const J0=CVJ_OFF[arg];if(!J0){dockErr='That job is gone: the board has changed.';return}
    const J={id:J0.id,f:J0.f,title:J0.title,T0:S.T,steps:J0.steps.map(s=>Object.assign({},s,{T0:S.T,prog:'',got:0,done:0,acc:0}))};
    for(const s of J.steps)if(s.k==='troop'){const wh=pwWh(J.f),m=Math.min(s.n,(wh&&wh.trp)|0);if(m<1){dockErr='The warehouse has no companies to send.';return}inv.take(wh,'trp',m);s.held=m;s.n=m}
    P.cvj=J;dockErr=`✓ ${J.title}: ${J.steps.map(s=>cvJobSub(s)).join('; ')}.`;return}return o.apply(this,arguments)},'574_cvjobs');}
// a task done: its share paid (from the issuer's treasury: credits move, nothing is made), its Pilot XP; all done, the bonus
function cvStepDone(P,s,why){const J=cvJ(P);if(!J||s.done)return;s.done=1;s.got=s.got||1;const key=pkeyOf(P);let got=0;if(s.pay>0)got=payKey(key,J.f,Math.round(s.pay))||0;s.paid=got;
  xpAdd(P,CVJ.xp[s.k]||100,cvJobName(s.k),'job');feed(`✓ ${cvJobName(s.k)} done${why?': '+why:''}.${got?` ${fmt(got)} cr paid.`:''} (${J.steps.filter(x=>x.done).length} of ${J.steps.length})`,'good');SFX.coin&&SFX.coin();
  if(J.steps.every(x=>x.done))cvJobDone(P)}
function cvJobDone(P){const J=cvJ(P);if(!J)return;const key=pkeyOf(P),b=cvJobBonus(J),got=b>0?payKey(key,J.f,b)||0:0;
  xpAdd(P,CVJ.doneXp,J.title,'job');if(FAC_IDS.includes(J.f))try{standWork(P,J.f,2+J.steps.length,'a corvette job')}catch(e){}
  const gold=!((pxOf(P).cnt||{}).cvgold);if(gold){pxCnt(P,'cvgold');xpAdd(P,CVJ.goldXp,'★ The Long Watch');const g=payKey(key,'neutral',CVJ.goldCr)||0;if(g)feed(`★ Story: The Long Watch. Ines Varga sends ${fmt(g)} cr from the Compact: "A ship that does all that is worth backing."`,'good')}
  P.cvj=null;feed(`✓ ${J.title} complete: every task done.${got?` Completion bonus ${fmt(got)} cr.`:''}`,'good');SFX.coin&&SFX.coin()}
// progress, checked on the strategic tick (host and single player) and when you dock
function cvJobTick(){const P=S&&S.player;const J=cvJ(P);if(!J||NET.cl)return;const f=J.f,c=P.docked==='station'?(()=>{try{return dockCtx()}catch(e){return null}})():null,atIssuer=!!c&&c.owner===f;
  for(const j of J.steps){if(j.done)continue;
  if(j.k==='mkt'){const I=P.pintel&&P.pintel[j.sid];if(I&&I.T>=j.T0&&!j.got){j.got=1;j.prog='read: report it';feed(`Market report: ${DEF[j.sid].name} read. Report it at a ${FACTIONS[f].short} station.`,'info')}if(j.got&&atIssuer)cvStepDone(P,j,`${DEF[j.sid].name}'s prices reported`)}
  else if(j.k==='nrec'){if(!j.got&&(P.cvr||[]).some(D=>D.sid===j.sid&&S.T>=D.at&&S.T<D.until)){j.got=1;j.prog='on station: report it'}if(j.got&&atIssuer)cvStepDone(P,j,`${DEF[j.sid].name} watched`)}
  else if(j.k==='lair'){const L=(S.lairs||[]).find(L=>P.lairK&&P.lairK[L.id]>=j.T0);if(L&&!j.got){j.got=L.id;j.prog=`found in ${DEF[L.sid].name}: report it`}if(j.got&&atIssuer){const L2=(S.lairs||[]).find(x=>x.id===j.got);if(L2&&FAC_IDS.includes(f))L2.seen[f]=1;cvStepDone(P,j,'the Lair is on their charts')}}
  else if(j.k==='surv'){const L=prSites(j.sid);if(!j.got&&L.length&&L.every(s=>s.kn&&s.kn.player)&&(P.cvPro||0)>j.T0){j.got=1;j.prog='charted: report it'}if(j.got&&atIssuer){for(const s of L){s.kn=s.kn||{};s.kn[f]=1}cvStepDone(P,j,`${PLANETS[j.sid].name} charted for them`)}}
  else if(j.k==='troop'){const w=S.pw&&S.pw[j.sid];if(!w||!w.war||w.war.att!==f){if(j.held){const wh=pwWh(f);if(wh)inv.add(wh,'trp',j.held)}j.held=0;j.done=1;j.prog='called off: the war is over';feed('Troop landing called off: that war is over. The companies went back to the warehouse.','info');if(J.steps.every(x=>x.done))P.cvj=null;continue}
    if(P.sector===j.sid&&!P.docked&&W&&W.sid===j.sid){inv.add(w.war.as,'trp',j.held);const n=j.held;j.held=0;cvStepDone(P,j,`${n} companies landed at ${PLANETS[j.sid].name}`)}}
  else if(j.k==='ord'){const was=j.lt;j.lt=S.T;if(was==null)continue;if(W&&W.player&&!P.docked&&W.ents.some(e=>e.alive&&e.tok&&e.side===f&&d3(e,W.player)<CVJ.ordR)){j.acc+=Math.max(0,Math.min(10,S.T-was));j.prog=`${Math.floor(j.acc)} of ${CVJ.ordT} s with the fleet`}if(j.acc>=CVJ.ordT)cvStepDone(P,j,`${CVJ.ordT/60} minutes with the ${FACTIONS[f].short} fleet`)}
  else if(j.k==='road'){j.prog=`${Math.floor(j.acc)} of ${CVJ.roadN} hull`;if(j.acc>=CVJ.roadN)cvStepDone(P,j,`${CVJ.roadN} hull repaired`)}
  else if(j.k==='claim'){const o=S.outposts&&S.outposts[j.oid];if(o&&o.owner===f&&j.mine)cvStepDone(P,j,`${o.name} claimed for ${sideName(f)}`);else if(o&&o.owner===f&&!j.mine){j.done=1;j.prog=`taken by someone else`;if(J.steps.every(x=>x.done))cvJobDone(P)}}
  else if(j.k==='strike'){j.prog=`${j.acc||0} of ${CVJ.strikeN} destroyed`;if((j.acc||0)>=CVJ.strikeN)cvStepDone(P,j,`${CVJ.strikeN} ${sideName(j.foe)} ships destroyed in ${DEF[j.sid].name}`)}
  else if(j.k==='ore'){if(atIssuer){const R=S.stations[P.sector],st=R&&R.stock;if(st){const n=Math.min((P.cargo[j.ore]|0),j.amt-j.acc);if(n>0){inv.take(P.cargo,j.ore,n);inv.add(st,j.ore,n);j.acc+=n}}}j.prog=`${j.acc} of ${j.amt} t delivered`;if(j.acc>=j.amt)cvStepDone(P,j,`${j.amt} t of ${ITEMS[j.ore].name} delivered`)}}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{cvJobTick()}catch(e){console.error(e)}return r},'574_cvjobs');}
{const o=openDock;openDock=function(){const r=o.apply(this,arguments);try{if(cvJ(S.player))cvJobTick()}catch(e){console.error(e)}return r}}
// Strike: your kills (your guns, gunners, drones) of the named side's ships in the named system
{const o=killShip;killShip=function(e,src,at){try{const P=S.player,J=cvJ(P);if(J&&e&&e.type==='ship'&&e.alive&&W&&src&&(src===W.player||src.isPlayer||src.mom===W.player||src.cvGun||src.src===W.player)){for(const s of J.steps)if(s.k==='strike'&&!s.done&&W.sid===s.sid&&e.side===s.foe&&e.role!=='drone'){s.acc=(s.acc||0)+1;break}}}catch(err){}return o.apply(this,arguments)}}
// Capture contract: your troops took a capital ship of the named enemy
{const o=cvCapture;cvCapture=function(T){const old=T&&T.tok&&T.tok.side,r=o.apply(this,arguments);try{const P=S.player,J=cvJ(P);if(J)for(const s of J.steps)if(s.k==='capt'&&!s.done&&old===s.foe){cvStepDone(P,s,`a ${sideName(old)} capital ship taken`);break}}catch(e){}return r}}
// Claim: the Intel Suite claims the named outpost for the job's power (cvClaimSide), and the task is done
{const o=cvClaimSide;cvClaimSide=function(P,op){const J=cvJ(P),s=J&&J.steps.find(x=>x.k==='claim'&&!x.done&&x.oid===op.id);if(s&&cvHas(P,'intel')&&!((P.cvCl||0)>S.T)&&!S.unb&&op.owner!==J.f)return J.f;return o.apply(this,arguments)}}
{const o=cvClaimDone;cvClaimDone=function(op,f){const P=S.player,J=cvJ(P),s=J&&J.steps.find(x=>x.k==='claim'&&!x.done&&x.oid===op.id);if(s&&f===J.f)s.mine=1;const r=o.apply(this,arguments);try{if(s&&f===J.f)cvJobTick()}catch(e){}return r}}
// Roadside assistance: hull your Tender puts back on independents' ships, a fee a point from the Compact
function cvRoadStep(){const J=cvJ(S.player);return J&&J.steps.find(s=>s.k==='road'&&!s.done)||null}
{const o=cvTender;cvTender=function(e,dt){const j=e&&e.isPlayer&&cvRoadStep();if(!j)return o.apply(this,arguments);const before=new Map();for(const x of W.ents)if(x.alive&&x.type==='ship'&&!x.isPlayer&&!x.rp&&(x.role==='ind'||x.indId||x.side==='neutral'))before.set(x,x.hull);
  const r=o.apply(this,arguments);let n=0;for(const[x,h]of before)if(x.hull>h)n+=x.hull-h;if(n>0){j.acc+=n;const fee=Math.floor(n*CVJ.pay.road);if(fee>0)payKey(pkey(),'neutral',fee)}return r}}
{const o=cvTendable;cvTendable=function(e,x){if(e&&e.isPlayer&&cvRoadStep()&&x&&x.type==='ship'&&x.alive&&!x.isPlayer&&(x.indId||x.role==='ind'||x.side==='neutral')&&!hostE(e.side,x))return true;return o.apply(this,arguments)}}
(()=>{const st=document.createElement('style');st.textContent=`.cvjs{display:grid;grid-template-columns:150px 1fr auto;gap:10px;align-items:start;padding:6px 0;border-top:1px solid rgba(255,255,255,.07);font-size:13px;text-align:left}
.cvjs small{display:block;opacity:.7;font-size:11px;margin-top:2px}.cvjs small.miss{color:#ff9a6a;opacity:1}.cvjs small.st{color:#f0c24a;opacity:.9}.cvjs.done{opacity:.6}.cvjs.done small.st{color:#7ad9a7}.cvjs .pay{white-space:nowrap;font-weight:600}.cvjs.tot{border-top:1px solid rgba(255,255,255,.2)}`;document.head.appendChild(st)})();
// the board shows gold story jobs gold
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(dockTab==='jobs'){for(const el of document.querySelectorAll('#dBody .jcard, #dBody .job, #dBody tr'))if(/^★ /.test((el.textContent||'').trim()))el.style.boxShadow='inset 3px 0 0 #f0c24a'}}catch(e){}return r},'574_cvjobs');}
// ---- the storyline: Act IV (Pilot level 8, when corvettes open) gains a step
try{const A=ACTS.find(a=>a.n===4);if(A&&!A.steps.some(s=>s[0]==='iv_corv'))A.steps.push(['iv_corv','Fly a corvette with a module in every socket',700,P=>P.cls==='corvette'&&(cvKit(null,P.faction)||cvFit(P.cvm)).every(Boolean)])}catch(e){console.error(e)}
// ---- (user, 29 Nov 2026) "Create corvette multi step black market runs. And these are the highest payouts of anything a
// single pilot can earn." A Black-market contract (freeports only): two or three Smuggling runs, each a fixer's goods loaded
// at a freeport (as much as the store holds and your hold takes) and carried into a power's station. A leg rides as a normal
// black-market run (P.run): customs scans can find it (a Smuggling Bay hides it from most), and caught, it's lost and the
// contract's bonus with it. Paid on delivery by the power whose station buys the goods (the fixer's Compact takes a tenth on top): CVJ.pay.smug a jump over the chance of getting through (Light,
// Heavy, Severe heat): with the completion bonus about 170k cr an hour expected, above a Heavy Hauler's black-market runs.
function cvSmugLeg(c,P,slot,i){const fps=Object.keys(S.stations).filter(s=>{const R=S.stations[s];return R&&R.owner==='neutral'&&mkStock(R)&&HOP[P.sector]&&HOP[P.sector][s]!=null&&HOP[P.sector][s]<=3});if(!fps.length)return null;
  const r=prHash(P.sector+':smug:'+slot+':'+i)>>>0,from=i===0&&fps.includes(P.sector)?P.sector:fps[r%fps.length],st=mkStock(S.stations[from]);
  const goods=Object.keys(st).filter(k=>(RAWS.includes(k)||['plate','wire','coil','lattice'].includes(k))&&(st[k]||0)>=8);if(!goods.length)return null;
  const dests=Object.keys(S.stations).filter(s=>{const D=S.stations[s];return D&&FAC_IDS.includes(D.owner)&&HOP[from]&&HOP[from][s]!=null&&HOP[from][s]>=1&&HOP[from][s]<=5});if(!dests.length)return null;
  const to=dests[(r>>>4)%dests.length],f2=S.stations[to].owner,emb=FAC_IDS.some(g=>g!==f2&&(pairOf(f2,g)||{}).emb),core=S.stations[to].kind==='core',rating=emb?(core?'Severe':'Heavy'):core?'Heavy':'Light',h=HOP[from][to];
  return{k:'smug',f:'neutral',sid:from,from,to,f2,item:goods[(r>>>8)%goods.length],rating,pay:Math.round(CVJ.pay.smug*h*bmK(rating)/10)*10}}
// a leg loads when you dock at its freeport with no other run aboard
function cvSmugLoad(){const P=S.player,J=cvJ(P);if(!J||P.run||P.docked!=='station')return;const s=J.steps.find(x=>x.k==='smug'&&!x.done&&!x.loaded&&x.from===P.sector);if(!s)return;
  const st=mkStock(S.stations[s.from]),p=W&&W.player,room=p&&p.st?p.st.cargo-invMass(P.cargo):0,n=Math.min(st[s.item]||0,Math.floor(Math.max(0,room)/mass(s.item)));if(n<1){feed(`Smuggling run: no ${ITEMS[s.item].name} left here, or no room in your hold.`,'warn');return}
  inv.take(st,s.item,n);inv.add(P.cargo,s.item,n);s.loaded=1;s.n=n;P.run={id:'cv'+J.id+':'+J.steps.indexOf(s),cvi:J.steps.indexOf(s),cvjid:J.id,item:s.item,n,f:s.f2,to:s.to,rating:s.rating,pay:0,cvj:1};P.route=s.to;
  feed(`Smuggling run: ${n} ${ITEMS[s.item].name} loaded. Into ${S.stations[s.to].name}: ${s.rating} heat with ${FACTIONS[s.f2].short} if caught.`,'info')}
// delivered: the goods go into the station's market, the leg is paid; a leg whose run was seized is lost
{const o=openDock;openDock=function(){try{const P=S.player,R=P&&P.run,J=cvJ(P);if(R&&R.cvj&&J&&!NET.cl&&P.docked==='station'&&P.sector===R.to){const s=R.cvjid===J.id?J.steps[R.cvi]:null;const st=mkStock(S.stations[R.to]),n=inv.take(P.cargo,R.item,R.n);inv.add(st,R.item,n);P.run=null;
    if(s){s.pay=Math.round(s.pay*n/Math.max(1,s.n));J.f=s.f2;const c0=P.credits;cvStepDone(P,s,`${n} ${ITEMS[R.item].name} into ${S.stations[R.to].name}`);const got=P.credits-c0;if(got>0&&typeof BM_CUT==='number')transfer(s.f2,'neutral',Math.round(got*BM_CUT))}}cvSmugLoad()}catch(e){console.error(e)}return o.apply(this,arguments)}}
{const o=cvJobTick;cvJobTick=function(){const r=o.apply(this,arguments);try{const P=S.player,J=cvJ(P);if(!J)return r;for(const s of J.steps)if(s.k==='smug'&&!s.done){if(s.loaded&&!(P.run&&P.run.cvj&&P.run.cvjid===J.id&&P.run.cvi===J.steps.indexOf(s))){s.done=1;s.lost=1;s.prog='seized: lost';J.lost=1;feed('Smuggling run lost: the contract pays nothing for it, and no bonus.','bad')}else s.prog=s.loaded?`aboard: dock at ${S.stations[s.to].name}`:`load at ${S.stations[s.from].name}`}
  if(J.steps.every(x=>x.done)&&J.lost){P.cvj=null;feed(`${J.title} over: the finished legs stay paid.`,'info')}}catch(e){console.error(e)}return r}}
// no completion bonus when a leg was lost
{const o=cvJobBonus;cvJobBonus=function(J){return J&&J.lost?0:o.apply(this,arguments)}}
{DOCK_ACT.on(["cvjtake"],o=>function(act,arg){const r=o.apply(this,arguments);try{if(act==='cvjtake'&&cvJ(S.player))cvSmugLoad()}catch(e){console.error(e)}return r},'574_cvjobs');}
