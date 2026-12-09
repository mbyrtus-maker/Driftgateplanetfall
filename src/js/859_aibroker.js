// ============================================================ AI pilots take broker jobs out of view (the user, 9 Dec 2026)
// "Walk-around missions that move the galaxy", the last part of stage 2. The user: AI pilots do take broker jobs ("Yes they do.
// Commit"), and they succeed or fail at the rates real pilots get on live quiet runs (the user's card: "From pilots' own live
// runs"; the 30 Nov rule: nothing off-screen is resolved by a number that was not measured live).
//   THE RECORD  every real quiet run a pilot finishes (a station's service door, a heist, a colony's service door) is counted by its
//             kind and guard tier (a colony by its stage): how often the target was done, the pilot identified, the pilot caught,
//             and how long it took. Kept in the galaxy (S.stlRec) and pooled in this browser (dgplanetfall.stlrec.v1), so a new
//             galaxy starts from every run played here before. Playtest jumps, training and jail breaks don't count.
//   THE TAKE   every WKG.aiPer seconds an open scheme (sabotage at a station or colony, or a vault heist) that no pilot holds is
//             taken, at WKG.aiTake a check, by an independent docked within WKG.aiReach jumps, but only once that kind and tier has
//             WKG.aiMin live runs on record. The independent flies there along the lanes as on any run (it can be shot down; the
//             scheme opens again).
//   THE RUN    there, it is inside for the record's mean time, then the outcome is drawn from the record's own outcomes (done or
//             not, identified or not, caught or not, together, in the shares real pilots got). Done: the same effect a pilot's run
//             has (sabApply, csApply with its loyalty, a vault's cut into the independent's purse) and the boss pays it the broker's
//             fee (scPay). Identified or caught: the victim learns who sent it (scExpose), unless the boss is a Wrecker. Caught: the
//             ransom from its purse to the place's owner (a Clean Hands boss pays it). Not done: the scheme is open again.
//             Every credit moves between wallets (transfer), so the ledger stays exact.
// Not here: the archive and R&D heists and colony vaults for AI pilots (what a copy does in AI hands is not designed), courier,
// capture and salvage schemes. UNTUNED: WKG.ai*.
Object.assign(WKG,{aiPer:300,aiTake:.25,aiMin:5,aiReach:6});
const STLREC_KEY='dgplanetfall.stlrec.v1';
function srPool(){try{return JSON.parse(localStorage.getItem(STLREC_KEY)||'{}')||{}}catch(e){return{}}}
function srOf(){if(!S.stlRec)S.stlRec=JSON.parse(JSON.stringify(srPool()));return S.stlRec}
function srCell(R,k){const c=R[k]=R[k]||{n:0,dur:0,o:{}};c.o=c.o||{};return c}
// one live run: k 'sab:<tier>', 'hs:<tier>' or 'cs:<stage>'; o '<done><ident><caught>' as 0s and 1s
function srAdd(k,done,ident,caught,dur){const o=(done?'1':'0')+(ident||caught?'1':'0')+(caught?'1':'0');
  for(const R of[srOf(),null]){const T=R||srPool();const c=srCell(T,k);c.n++;c.dur+=Math.max(0,dur||0);c.o[o]=(c.o[o]||0)+1;if(!R)try{localStorage.setItem(STLREC_KEY,JSON.stringify(T))}catch(e){}}}
function srLive(M){return!!(M&&M.real&&!M.jail&&!M.cellEsc&&!S.training&&!NET.cl&&!(typeof PLT!=='undefined'&&PLT.on))}
function srDur(){try{const B=LR&&LR.bd;return B&&B.stl?W.t-B.stl.t0:0}catch(e){return 0}}
{const o=sabDone;sabDone=function(o2,M){try{if(srLive(M)&&M.sab&&M.sab.col==null){const X=M.stlOut||{},caught=o2&&o2.res==='down',R=S.stations[M.sab.sid];
    if(R)srAdd('sab:'+sabTier(R),!!(M.sabSet||M.sabBlown||M.sabDoneNow),!!X.ident,caught,srDur())}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const o=csDone;csDone=function(o2,M){try{if(srLive(M)&&M.sab){const X=M.stlOut||{},caught=o2&&o2.res==='down',c=coById(M.sab.col);
    if(c)srAdd('cs:'+(c.stage|0),!!(M.sabSet||M.sabBlown||M.sabDoneNow||M.csTook),!!X.ident,caught,srDur())}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const o=hsDone;hsDone=function(o2,M){try{if(srLive(M)&&M.hs){const X=M.stlOut||{},caught=o2&&o2.res==='down',Y=M.hs,R=S.stations[Y.sid],t=Y.took||{};
    if(R)srAdd('hs:'+sabTier(R),!!(t.cr||t.data||(t.goods&&t.goods.length)),!!X.ident,caught,srDur())}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// ---- which record a scheme draws on (null: not one AI pilots take)
function srKeyOf(e){const t=e&&e.tgt;if(!t)return null;
  if(e.kind==='sabotage'){if(t.col!=null){const c=coById(t.col);return c&&t.what!=='cvault'?'cs:'+(c.stage|0):null}const R=S.stations[t.sid];return R&&R.hull>0?'sab:'+sabTier(R):null}
  if(e.kind==='heist'&&t.what==='vault'){const R=S.stations[t.sid];return R&&R.hull>0?'hs:'+sabTier(R):null}return null}
function srReady(k){const c=k&&srOf()[k];return!!(c&&c.n>=WKG.aiMin)}
function srDraw(k){const c=srOf()[k];let x=Math.random()*c.n;for(const o in c.o){x-=c.o[o];if(x<=0)return{done:o[0]==='1',ident:o[1]==='1',caught:o[2]==='1'}}return{done:false,ident:false,caught:false}}
function srMean(k){const c=srOf()[k];return c&&c.n?c.dur/c.n:300}
// ---- the take
function aiSchTick(){if(!WKG.on||NET.cl||!S||S.training||S.unb||!S.econ||!indOn())return;if(S.T<(S.aiSchT||0))return;S.aiSchT=S.T+WKG.aiPer;
  for(const b in S.sch||{}){for(const e of S.sch[b].L||[]){if(e.state!=='open'||(e.res&&e.res.until>S.T))continue;const k=srKeyOf(e);if(!srReady(k)||Math.random()>=WKG.aiTake)continue;
      const sid=e.tgt.sid;let I=null,bh=1e9;for(const J of indAll()){if(!indAlive(J)||J.st!=='dock')continue;const h=indHops(J.sector,sid);if(h<=WKG.aiReach&&h<bh){bh=h;I=J}}
      if(!I)continue;e.state='taken';e.by='ind:'+I.id;e.ai=I.id;e.aiK=k;indGo(I,'sch',sid,{sch:e.id})}}}
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{aiSchTick()}catch(e){console.error(e)}return r}}
function aiSchFree(e){if(!e||e.state!=='taken'||!e.ai)return;e.state=S.T<e.until?'open':'off';if(e.state==='off'){e.why='lapsed';e.endT=S.T}e.by=null;e.ai=null}
{const o=indDown;indDown=function(I){try{const r=I&&I.run;if(r&&(r.k==='sch'||r.k==='schw'))aiSchFree(scFind(r.sch))}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const o=indRetire;indRetire=function(I){try{const r=I&&I.run;if(r&&(r.k==='sch'||r.k==='schw'))aiSchFree(scFind(r.sch))}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// ---- there: inside for the record's mean time, then the outcome
{const o=indArrive;indArrive=function(I){const r=I&&I.run;
  if(r&&r.k==='sch'){const e=scFind(r.sch);if(!e||e.state!=='taken'||e.ai!==I.id){I.run=null;I.st='dock';I.idleT=S.T;return}
    const k=e.aiK||srKeyOf(e);if(!srReady(k)){aiSchFree(e);I.run=null;I.st='dock';I.idleT=S.T;return}
    I.run={k:'schw',to:I.sector,path:[I.sector],leg:0,next:S.T+srMean(k),T0:S.T,sch:e.id,out:srDraw(k)};I.st='go';return}
  if(r&&r.k==='schw'){I.run=null;I.st='dock';I.idleT=S.T;try{aiSchEnd(I,scFind(r.sch),r.out||{})}catch(err){lrErr(err)}if(I.st==='dock'&&I.sector!==I.port)indGo(I,'home',I.port,{});return}
  return o.apply(this,arguments)}}
function aiSchEnd(I,e,out){if(!e||e.state!=='taken'||e.ai!==I.id)return;const t=e.tgt,w=indW(I),boss=e.boss;
  const col=t.col!=null?coById(t.col):null,R=col?null:S.stations[t.sid],place=col||R;if(!place){aiSchFree(e);return}
  let line='';
  if(out.done){
    if(e.kind==='sabotage'){if(col)csApply(t.what,col,null);else sabApply(t.what,R,null)}
    else if(e.kind==='heist'&&t.what==='vault'){const o=hsPurse(R),n=hsVaultCut(R);if(o&&n>0){const got=transfer(o,w,n);I.earned=(I.earned||0)+got}}
    const pay=scPay(e,{kind:'broker',payer:boss},null),got=pay>0?transfer(boss,w,pay):0;I.earned=(I.earned||0)+got;I.jobs=(I.jobs||0)+1;
    e.state='done';e.endT=S.T;e.aiDone=1;line=`${I.name}, an independent, did it`}
  else aiSchFree(e);
  if((out.ident||out.caught)&&e.sec!=='Wrecker'){try{scExpose(boss,e.v,null,`the attack on ${place.name}`)}catch(err){lrErr(err)}}
  if(out.caught){const own=col?col.owner:R.owner,to=S.econ.treasury[own]!==undefined?own:'neutral',ran=BRD.ransom;
    if(e.sec==='Clean Hands')transfer(boss,to,Math.min(ran,Math.max(0,Math.floor(wkPurse(boss)))));else transfer(w,to,Math.min(ran,Math.max(0,Math.floor(indPurse(I)))));
    line=`${I.name}, an independent, was caught ${out.done?'after the job':'in the act'} at ${place.name}`}
  if(line)try{chron(line+'.','',FAC_IDS.filter(f=>f===(col?col.owner:R.owner)))}catch(err){}
  if(out.done||out.caught)aiSchLog(I,e,out)}
function aiSchLog(I,e,out){S.aiSchLog=S.aiSchLog||[];S.aiSchLog.push({T:S.T,ind:I.id,name:I.name,boss:e.boss,line:scLine(e),done:!!out.done,ident:!!out.ident,caught:!!out.caught});if(S.aiSchLog.length>40)S.aiSchLog.shift()}
// what the independent is doing, on its label
{const o=indDoing;indDoing=function(I){const r=I&&I.run;if(r&&r.k==='sch')return'On hidden work';if(r&&r.k==='schw')return'Inside on hidden work';return o.apply(this,arguments)}}
