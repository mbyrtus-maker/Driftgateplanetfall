//@src 16zzzzzz_cvjobs.js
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
const CVJ={hop:4,pay:{mkt:450,nrec:650,lair:1100,surv:800,capt:3500,troop:300,ord:900,road:2.2},ordT:180,ordR:2500,roadN:300,goldXp:900,goldCr:2500,xp:{mkt:120,nrec:150,lair:260,surv:200,capt:500,troop:200,ord:180,road:160}};
JOB_TY.corv='Corvette';
function cvJ(P){return P&&P.cvj||null}
function cvJobName(k){return{mkt:'Market report',nrec:'Neighbour recon',lair:'Lair hunt',surv:'Extraction survey',capt:'Capture contract',troop:'Troop landing',ord:'Faction orders',road:'Roadside assistance'}[k]}
function cvJobNeeds(k){return{mkt:'intel',nrec:'intel',lair:'intel',surv:'prospector',capt:'troops',troop:'troops',ord:null,road:'tender'}[k]}
function cvJobOffers(c,P){const out=[],f=c.owner,near=Object.keys(HOP[P.sector]||{}).filter(s=>HOP[P.sector][s]>0&&HOP[P.sector][s]<=CVJ.hop&&DEF[s]);const pickS=(L,salt)=>L.length?L[(prHash(P.sector+salt+Math.floor(S.T/600))%L.length)]:null;
  if(FAC_IDS.includes(f)){const mk=pickS(near.filter(s=>S.stations[s]),'mk');if(mk)out.push({k:'mkt',f,sid:mk,pay:CVJ.pay.mkt+150*HOP[P.sector][mk]});
    const nb=pickS(NEIGH[FAC_HOME(f)]||[],'nb');if(nb)out.push({k:'nrec',f,sid:nb,pay:CVJ.pay.nrec});
    if((S.lairs||[]).some(L=>!L.seen||!L.seen[f]))out.push({k:'lair',f,sid:null,pay:CVJ.pay.lair});
    const pl=pickS(Object.keys(PLANETS).filter(s=>HOP[P.sector]&&HOP[P.sector][s]!=null&&HOP[P.sector][s]<=CVJ.hop&&prSites(s).some(x=>!x.kn||!x.kn[f])),'pl');if(pl)out.push({k:'surv',f,sid:pl,pay:CVJ.pay.surv});
    const foe=FAC_IDS.find(g=>g!==f&&hostile(f,g)&&(S.frigates||[]).some(t=>t.side===g))||((S.frigates||[]).some(t=>t.side==='pirate')?'pirate':null);if(foe)out.push({k:'capt',f,sid:null,foe,pay:CVJ.pay.capt});
    const war=Object.keys(S.pw||{}).find(s=>{const w=S.pw[s];return w&&w.war&&w.war.att===f});const wh=pwWh&&pwWh(f);if(war&&wh&&(wh.trp||0)>=2)out.push({k:'troop',f,sid:war,n:Math.min(3,wh.trp|0),pay:CVJ.pay.troop*Math.min(3,wh.trp|0)});
    if((S.frigates||[]).some(t=>t.side===f))out.push({k:'ord',f,sid:null,pay:CVJ.pay.ord})}
  else if(f==='neutral')out.push({k:'road',f:'neutral',sid:null,pay:0});
  return out.filter(j=>{const m=cvJobNeeds(j.k);return!m||cvHas(P,m)})}
function cvJobSub(j){return j.k==='mkt'?`read the markets of ${DEF[j.sid].name} and report back here`:j.k==='nrec'?`a recon drone on station over ${DEF[j.sid].name}`:j.k==='lair'?'find an Unbound Lair, anywhere':j.k==='surv'?`chart ${PLANETS[j.sid].name}'s ${PLANETS[j.sid].type==='gas'?'gas wells':'deposits'} with your Prospector`:
  j.k==='capt'?`capture a ${sideName(j.foe)} capital ship`:j.k==='troop'?`carry ${j.n} companies to the ground war at ${PLANETS[j.sid].name} and land them`:j.k==='ord'?`sail with a ${FACTIONS[j.f].short} capital ship for ${CVJ.ordT/60} minutes`:`repair ${CVJ.roadN} hull on independents' ships with your Tender`}
function cvJobPayTxt(j){return j.k==='road'?`${CVJ.pay.road} cr a point repaired`:`${fmt(j.pay)} cr`}
{const o=jobsList;jobsList=function(c,P,srcs){const out=o.apply(this,arguments);try{if(S.unb||S.training||!c||c.kind!=='station'||!P||P.cls!=='corvette')return out;const cur=cvJ(P);
  const gold=!((pxOf(P).cnt||{}).cvgold);
  for(const j of cvJobOffers(c,P)){const mine=cur&&cur.k===j.k&&cur.f===j.f,id=`cvj:${j.k}:${j.f}`,hops=j.sid&&HOP[P.sector]?HOP[P.sector][j.sid]||0:0;
    out.push({id,by:j.f,sid:j.sid||P.sector,ty:'corv',title:`${gold?'★ ':''}${cvJobName(j.k)}${j.sid?': '+esc(DEF[j.sid].name):''}`,sub:mine?`your job · ${esc(cvJobSub(cur))}${cur.prog?` · ${esc(cur.prog)}`:''}`:esc(cvJobSub(j)),hops,where:hops?`${hops} jump${hops>1?'s':''}`:'here',payN:j.pay||100,pay:cvJobPayTxt(j)+(gold?' · ★ story bonus':''),gold,
      btn:mine?['cvjdrop',j.k,'Drop it']:cur?null:['cvjtake',`${j.k}:${j.f}:${j.sid||''}:${j.foe||''}:${j.n||0}:${j.pay||0}`,'Take the job'],
      detail:()=>`<p class="note" style="margin:0">${esc(cvJobName(j.k))} for the ${esc(j.f==='neutral'?'Freeport Compact':FACTIONS[j.f].name)}: ${esc(cvJobSub(j))}. Paid ${esc(cvJobPayTxt(j))} from its treasury, and Pilot XP.${gold?' ★ The first corvette job you finish also pays the story bonus.':''}</p>`})}}catch(e){console.error(e)}return out}}
{const o=dockAction;dockAction=function(act,arg){if((act==='cvjtake'||act==='cvjdrop')&&S&&S.player){const P=S.player;if(act==='cvjdrop'){if(P.cvj&&P.cvj.k==='troop'&&P.cvj.held){const wh=pwWh(P.cvj.f);if(wh)inv.add(wh,'trp',P.cvj.held)}P.cvj=null;dockErr='Job dropped.';return}
    if(P.cvj){dockErr='Finish or drop your corvette job first.';return}const[k,f,sid,foe,n,pay]=String(arg).split(':');const j={k,f,sid:sid||null,foe:foe||null,n:+n||0,pay:+pay||0,T0:S.T,prog:''};
    if(k==='troop'){const wh=pwWh(f);const m=Math.min(j.n,(wh&&wh.trp)|0);if(m<1){dockErr='The warehouse has no companies to send.';return}inv.take(wh,'trp',m);j.held=m;j.n=m}
    if(k==='ord'||k==='road')j.acc=0;P.cvj=j;dockErr=`✓ ${cvJobName(k)}: ${cvJobSub(j)}.`;return}return o.apply(this,arguments)}}
// the companies a Troop landing job carries (Troops, goods with no ore in them) ride with the job until they land
function cvJobDone(P,why){const j=P.cvj;if(!j)return;const key=pkeyOf(P),pay=Math.round(j.k==='road'?0:j.pay);let got=0;if(pay>0)got=payKey(key,j.f,pay)||0;
  xpAdd(P,CVJ.xp[j.k]||100,cvJobName(j.k),'job');if(FAC_IDS.includes(j.f))try{standWork(P,j.f,2,'a corvette job')}catch(e){}
  const gold=!((pxOf(P).cnt||{}).cvgold);if(gold){pxCnt(P,'cvgold');xpAdd(P,CVJ.goldXp,'★ The Long Watch');const g=payKey(key,'neutral',CVJ.goldCr)||0;if(g)feed(`★ Story: The Long Watch. Ines Varga sends ${fmt(g)} cr from the Compact: "A ship that does all that is worth backing."`,'good')}
  P.cvj=null;feed(`✓ ${cvJobName(j.k)} done${why?': '+why:''}.${got?` ${fmt(got)} cr paid.`:''}`,'good');SFX.coin&&SFX.coin()}
// progress, checked on the strategic tick (host and single player) and when you dock
function cvJobTick(){const P=S&&S.player;const j=cvJ(P);if(!j||NET.cl)return;const atIssuer=P.docked==='station'&&(()=>{try{return dockCtx().owner===j.f}catch(e){return false}})();
  if(j.k==='mkt'){const I=P.pintel&&P.pintel[j.sid];if(I&&I.T>=j.T0&&!j.got){j.got=1;j.prog='read: report it at any of its stations';feed(`Market report: ${DEF[j.sid].name} read. Report it at a ${FACTIONS[j.f].short} station.`,'info')}if(j.got&&atIssuer)cvJobDone(P,`${DEF[j.sid].name}'s prices reported`)}
  else if(j.k==='nrec'){if(!j.got&&(P.cvr||[]).some(D=>D.sid===j.sid&&S.T>=D.at&&S.T<D.until)){j.got=1;j.prog='on station: report it at any of its stations'}if(j.got&&atIssuer)cvJobDone(P,`${DEF[j.sid].name} watched`)}
  else if(j.k==='lair'){const L=(S.lairs||[]).find(L=>P.lairK&&P.lairK[L.id]>=j.T0);if(L&&!j.got){j.got=L.id;j.prog=`found in ${DEF[L.sid].name}: report it`}if(j.got&&atIssuer){const L2=(S.lairs||[]).find(x=>x.id===j.got);if(L2&&FAC_IDS.includes(j.f))L2.seen[j.f]=1;cvJobDone(P,'the Lair is on their charts')}}
  else if(j.k==='surv'){const L=prSites(j.sid);if(!j.got&&L.length&&L.every(s=>s.kn&&s.kn.player)&&(P.cvPro||0)>j.T0){j.got=1;j.prog='charted: report it'}if(j.got&&atIssuer){for(const s of L){s.kn=s.kn||{};s.kn[j.f]=1}cvJobDone(P,`${PLANETS[j.sid].name} charted for them`)}}
  else if(j.k==='troop'){const w=S.pw&&S.pw[j.sid];if(!w||!w.war||w.war.att!==j.f){if(j.held){const wh=pwWh(j.f);if(wh)inv.add(wh,'trp',j.held)}P.cvj=null;feed('Troop landing called off: that war is over. The companies went back to the warehouse.','info');return}
    if(P.sector===j.sid&&!P.docked&&W&&W.sid===j.sid){inv.add(w.war.as,'trp',j.held);const n=j.held;j.held=0;cvJobDone(P,`${n} companies landed at ${PLANETS[j.sid].name}`)}}
  else if(j.k==='ord'){const was=j.lt;j.lt=S.T;if(was==null)return;if(W&&W.player&&!P.docked&&W.ents.some(e=>e.alive&&e.tok&&e.side===j.f&&d3(e,W.player)<CVJ.ordR)){j.acc+=Math.max(0,Math.min(10,S.T-was));j.prog=`${Math.floor(j.acc)} of ${CVJ.ordT} s with the fleet`}if(j.acc>=CVJ.ordT)cvJobDone(P,`${CVJ.ordT/60} minutes with the ${FACTIONS[j.f].short} fleet`)}
  else if(j.k==='road'){j.prog=`${Math.floor(j.acc)} of ${CVJ.roadN} hull`;if(j.acc>=CVJ.roadN)cvJobDone(P,`${CVJ.roadN} hull repaired`)}}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{cvJobTick()}catch(e){console.error(e)}return r}}
// Capture contract: your troops took a capital ship of the named enemy
{const o=cvCapture;cvCapture=function(T){const old=T&&T.tok&&T.tok.side,r=o.apply(this,arguments);try{const P=S.player,j=cvJ(P);if(j&&j.k==='capt'&&old===j.foe)cvJobDone(P,`a ${sideName(old)} capital ship taken`)}catch(e){}return r}}
// Roadside assistance: hull your Tender puts back on independents' ships, a fee a point from the Compact
{const o=cvTender;cvTender=function(e,dt){const j=e&&e.isPlayer&&cvJ(S.player);if(!j||j.k!=='road')return o.apply(this,arguments);const before=new Map();for(const x of W.ents)if(x.alive&&x.type==='ship'&&!x.isPlayer&&!x.rp&&(x.role==='ind'||x.indId||x.side==='neutral'))before.set(x,x.hull);
  const r=o.apply(this,arguments);let n=0;for(const[x,h]of before)if(x.hull>h)n+=x.hull-h;if(n>0){j.acc+=n;const fee=Math.floor(n*CVJ.pay.road);if(fee>0)payKey(pkey(),'neutral',fee)}return r}}
// independents are tendable for a Roadside job (they're not on your side)
{const o=cvTendable;cvTendable=function(e,x){if(e&&e.isPlayer&&cvJ(S.player)&&cvJ(S.player).k==='road'&&x&&x.type==='ship'&&x.alive&&!x.isPlayer&&(x.indId||x.role==='ind'||x.side==='neutral')&&!hostE(e.side,x))return true;return o.apply(this,arguments)}}
// the board shows gold story jobs gold
{const o=renderDock;renderDock=function(){const r=o.apply(this,arguments);try{if(dockTab==='jobs'){for(const el of document.querySelectorAll('#dBody .jcard, #dBody .job, #dBody tr'))if(/^★ /.test((el.textContent||'').trim()))el.style.boxShadow='inset 3px 0 0 #f0c24a'}}catch(e){}return r}}
// ---- the storyline: Act IV (Pilot level 8, when corvettes open) gains a step
try{const A=ACTS.find(a=>a.n===4);if(A&&!A.steps.some(s=>s[0]==='iv_corv'))A.steps.push(['iv_corv','Fly a corvette with a module in every socket',700,P=>P.cls==='corvette'&&(cvKit(null,P.faction)||cvFit(P.cvm)).every(Boolean)])}catch(e){console.error(e)}
