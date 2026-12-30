// ==== Post a job: Prospect (Matt, 30 Dec 2026: "I can't contract jobs for prospecting in posting a job"; persistent test copy only)
// The powers post prospecting work and pilots fly it, but a company could post only Supply, Haul, Mine and Guard. Every Post a job
// panel (Company → Jobs, a base's and a colony's Holdings) now has Prospect too: pick a world within PRS.near jumps that still has
// unfound deposits (or gas wells), and how many to find.
//  - The taker is an independent in a real Scout, as the other kinds are flown by a real hull that fits: a free scout, else a new
//    independent whose Scout a freeport's yard builds from its own materials (604_shipsparts.js; none in stock, the job waits).
//    One with an hour of nothing to do hands its hull back to the yard and retires, so scouts never crowd out the other trades.
//  - It flies the lanes, goes down through the planet's gate and passes low over each deposit (over a well it launches a probe).
//    Out of sight that takes PRS.t0, then PRS.t1 a deposit; in an open system the ship really flies it, and can be shot down.
//  - What it finds is found for good, exactly as if you had scouted it: marked on that world, and ready for a Rig Kit.
//    It is not your own survey data: that would let you sell it on, and count for the story's survey step without flying it.
//  - The fee follows what the powers pay for the same work and scales with what was found. No goods move.
const PRS={near:6,show:8,max:6,dep:550,well:900,more:.65,hop:120,t0:240,t1:90,agl:600,over:900,low:260,probe:3,stuck:420,extra:2,idle:3600};
PJB.kinds.prospect='Prospect';PJR.cls.prospect='scout';IND.line.scout=['scout','scout2'];IND.sys.scout=['engine','shield','armor'];
PJF_SAY.prospect='A Scout flies to the world you pick and finds deposits or gas wells there, ready for a Rig Kit.';
// what is still to find on a world, less what other posted jobs are already after
function prsLeft(sid){return prSites(sid).filter(s=>!s.rev&&!s.smp)}
function prsFree(sid,g){let n=prsLeft(sid).length,m=g?prsLeft(sid).filter(s=>prsHas(s,g)).length:n;for(const j of pjList())if(j.kind==='prospect'&&j.item===sid&&j.state!=='done'){const d=Math.max(0,j.n-(j.fnd||0));n-=d;if(g&&j.g===g)m-=d}return Math.max(0,Math.min(n,m))}
// the gas (or ore) to look for (Matt, 30 Dec 2026: "at some point we should be able to select which gas correct?"): a well holds two or
// three gases, a deposit one ore; j.g is the one asked for, none for whatever is there
function prsHas(s,g){return!g||(s.m?s.m[g]>0:s.k===g)}
function prsGoods(sid){const o=new Set();for(const s of prsLeft(sid))for(const g of s.m?Object.keys(s.m):[s.k])if(prsHas(s,g)&&ITEMS[g])o.add(g);return[...o].filter(g=>prsFree(sid,g)>0).sort((a,b)=>RAWS.indexOf(a)-RAWS.indexOf(b))}
function prsHops(R,sid){return R&&R.sid===sid?0:R&&HOP[R.sid]&&HOP[R.sid][sid]!=null?HOP[R.sid][sid]:99}
function prsWorlds(R){return Object.keys(PLANETS).map(sid=>({sid,h:prsHops(R,sid),n:prsFree(sid)})).filter(o=>o.n>0&&o.h<=PRS.near&&!broodHeld(o.sid)).sort((a,b)=>a.h-b.h||b.n-a.n).slice(0,PRS.show)}
function prsWord(sid,n){return(pfGas(sid)?'gas well':'deposit')+(n===1?'':'s')}
// the base a panel posts for: a Depot, a Station, or a colony under its key
function prsBase(sid){return ccWith(()=>S.stations[sid])}
// ---- the job
function prsMean(R,sid,n){const one=pfGas(sid)?PRS.well:PRS.dep;return Math.round(one*(1+PRS.more*(Math.max(1,n)-1))+PRS.hop*Math.min(12,prsHops(R,sid)))}
{const o=pjMean;pjMean=function(kind,R,item,n){return kind==='prospect'?(PLANETS[item]?prsMean(R,item,n):PRS.dep):o.apply(this,arguments)}}
{const o=pjTitle;pjTitle=function(j){if(!j||j.kind!=='prospect')return o.apply(this,arguments);const R=prsBase(j.sid);return PLANETS[j.item]?`Find ${j.n} ${j.g&&ITEMS[j.g]?ITEMS[j.g].name+(pfGas(j.item)?' well':' deposit')+(j.n===1?'':'s'):prsWord(j.item,j.n)} on ${PLANETS[j.item].name} for ${R?R.name:DEF[j.sid]?DEF[j.sid].name:'your base'}`:'Prospect a world'}}
{const o=pjHops;pjHops=function(R,item,kind){return kind==='prospect'?prsHops(R,item):o.apply(this,arguments)}}
{const o=indRoleOfJob;indRoleOfJob=function(kind){return kind==='prospect'?'scout':o.apply(this,arguments)}}
function prsPost(P,arg){const[sid,,w,nS,bidS,g0]=String(arg).split(':'),R=S.stations[sid],k=pkeyOf(P);if(!R||R.owner!=='player'||(R.pid||'me')!==k)return'Not your depot.';
  if(!PLANETS[w])return'Pick a world to prospect.';if(prsHops(R,w)>PRS.near)return`${PLANETS[w].name} is too far: ${PRS.near} jumps at most.`;if(broodHeld(w))return`The Brood hold ${PLANETS[w].name}: no scout will go there.`;
  if(pjList().filter(j=>j.pid===k&&j.state!=='done').length>=PJB.max_open)return`You have ${PJB.max_open} jobs posted already.`;
  const g=g0&&ITEMS[g0]?g0:'',free=prsFree(w,g);if(!free)return`${g?'No '+ITEMS[g].name:'Nothing'} is left to find on ${PLANETS[w].name}.`;const n=Math.max(1,Math.min(free,PRS.max,Math.floor(+nS)||1));
  const mean=pjMean('prospect',R,w,n),bid=Math.round(mean*(PJB.bids[bidS]||1));if(P.credits<bid)return`The fee is ${fmt(bid)} cr: you have ${fmt(P.credits)} cr.`;
  const fee=feeOf(R),wait=PJB.wait*Math.pow(mean/bid,2)*(fee&&fee.dock>0?1+fee.dock/100:1),j={id:S.nextId++,pid:k,sid,kind:'prospect',item:w,n,mean,bid,posted:S.T,claimAt:S.T+wait,state:'open',fnd:0};if(g)j.g=g;pjList().push(j);
  return`✓ Posted: ${pjTitle(j)} for ${fmt(bid)} cr. A taker should sign on in about ${fmtT(wait)}.`}
{const o=pjPost;pjPost=function(P,arg){return String(arg).split(':')[1]==='prospect'?coRun(()=>prsPost(P,arg)):o.apply(this,arguments)}}
// ---- who takes it: a scout of its own trade, over the usual number of independents if need be
{const o=indNew;indNew=function(sid,role){if(role!=='scout')return o.apply(this,arguments);const m=IND.max;IND.max=m+PRS.extra;try{return o.apply(this,arguments)}finally{IND.max=m}}}
{const o=indPlan;indPlan=function(I){if(I.role==='scout'&&I.st==='dock'&&I.sector===I.port&&S.T-(I.idleT||0)>PRS.idle){indRetire(I);return}return o.apply(this,arguments)}}
// (a colony's job as well: 604_shipsparts.js looks only at Depots and Stations when it brings a newcomer in)
function prsHire(){if(!indOn()||S.unb)return;for(const j of pjList()){if(j.kind!=='prospect'||j.state!=='open'||S.T<j.claimAt)continue;const R=S.stations[j.sid];if(!R||R.owner!=='player'||indTake(j))continue;
  let I=null;for(const sid of spPortsNear(R.sid)){if(indHops(sid,R.sid)>8)break;I=indNew(sid,'scout');if(I)break}if(!I){j.claimAt=S.T+120;paNone(j)}}}
{const o=pjTick;pjTick=function(){try{ccWith(prsHire)}catch(e){console.error(e)}const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.unb)prsTick()}catch(e){console.error(e)}return r}}
// ---- the flight: 301_contract.js flies its runs to the base that posted the job; this one goes to the world
{const o=pjRunStart;pjRunStart=function(j){const x=o.apply(this,arguments);if(j&&j.kind==='prospect'){const r=pjRuns().find(r=>r.job===j.id);
  if(r){const I=r.ind!=null?indById(r.ind):null;r.to=r.dst=j.item;r.path=(I?indPath(I,r.sector,j.item):trPath(r.sector,j.item))||[r.sector];r.leg=0;r.got=[];r.skip=[]}}return x}}
// a run is only ever in the system it is in (the shared code puts a run at work back at the base that posted the job)
{const o=pjSpawn;pjSpawn=function(r){if(r&&r.kind==='prospect'&&(!W||W.sid!==r.sector))return null;return o.apply(this,arguments)}}
function prsNext(r,j,e){const busy=new Set(pjRuns().filter(q=>q!==r&&q.kind==='prospect'&&q.sector===r.sector&&q.cur!=null).map(q=>q.cur)),L=prsLeft(j.item).filter(s=>prsHas(s,j.g)&&!busy.has(s.i)&&!r.skip.includes(s.i));
  if(!L.length)return null;return e&&pfIn(e)?L.sort((a,b)=>hyp(a.x-e.x,a.z-e.z)-hyp(b.x-e.x,b.z-e.z))[0]:pick(L)}
function prsFound(r,j,s){s.rev=1;s.kn=s.kn||{};s.kn.player=1;if(s.m)s.smp=1;r.got.push(s.i);j.fnd=r.got.length;r.cur=null}
function prsEnd(r,j){const w=PLANETS[j.item].name,n=r.got.length;r.cur=null;
  if(!n){pjRunEnd(r,false,`nothing left to find on ${w}`);return}
  r.feeK=Math.min(1,n/j.n);pjRunEnd(r,true,`${r.got.map(i=>prWhat(prSites(j.item)[i])).join(', ')} found on ${w}${n<j.n?` (${n} of ${j.n})`:''}`)}
// out of sight: the way down, then a deposit at a time
function prsTick(){for(const r of pjRuns().slice()){if(r.kind!=='prospect'||r.state!=='work')continue;const j=pjJob(r);if(!j||j.state==='done')continue;
  if(!r.live&&WORLDS[r.sector])inW(WORLDS[r.sector],()=>pjSpawn(r,false));
  if(r.live){r.nx=S.T+PRS.t1;continue}
  if(r.nx==null)r.nx=S.T+PRS.t0+PRS.t1;if(S.T<r.nx)continue;r.nx=S.T+PRS.t1;
  const s=prsNext(r,j);if(s)prsFound(r,j,s);if(!s||r.got.length>=j.n)prsEnd(r,j)}}
// in an open system: down through the gate and low over each one
{const o=npcThink;npcThink=function(e,dt){const r=e&&e.pjRun&&!NET.cl?pjRunOf(e.pjRun):null;if(!r||r.kind!=='prospect'||r.state!=='work'&&r.leg<r.path.length-1)return o.apply(this,arguments);
  const j=pjJob(r);if(!j||j.state==='done'){e.role='leave';e.pjRun=null;return o.apply(this,arguments)}
  if(r.state!=='work'){pjArrive(r);if(r.state!=='work')return o.apply(this,arguments)}
  e.life+=dt;e.ai.t-=dt;e.mining=null;const L=prSites(j.item);let s=r.cur!=null?L[r.cur]:null;
  if(!s||s.rev){s=r.got.length<j.n?prsNext(r,j,e):null;if(!s){prsEnd(r,j);if(e.pjRun===r.id){e.pjRun=null;e.role='leave'}return}r.cur=s.i;r.curT=S.T;e._prb=0}
  if(S.T-r.curT>PRS.stuck){r.skip.push(s.i);r.cur=null;return}
  const y=PF.Y+Math.max(0,pfH(W.sid,s.x,s.z))+PRS.low,d=steer(e,s.x,y,s.z,dt,false,.9),v=hyp(e.vx,e.vy,e.vz);if(v>5)faceDir(e,e.vx,e.vy,e.vz,dt);e.thrusting=true;
  if(!pfIn(e)||hyp(e.x-s.x,e.z-s.z)>PRS.over||pfAgl(e)>PRS.agl)return;
  if(s.m){e._prb=(e._prb||0)+dt;if(e._prb<PRS.probe)return}
  prsFound(r,j,s)}}
{const o=pjRunLine;pjRunLine=function(j){const r=j&&j.kind==='prospect'?pjRunOf(j.run):null;return r&&r.state==='work'?`prospecting ${PLANETS[j.item].name}: ${r.got.length} of ${j.n} found`:o.apply(this,arguments)}}
// ---- the panels (attr: 'act' at a dock, 'co' on the Company screen)
// the world and number picked, made good for this base
function prsPick(R){const F=pjForm,L=prsWorlds(R);let o=L.find(x=>x.sid===F.w);if(!o){o=L[0]||null;F.w=o?o.sid:''}if(!o||!prsGoods(o.sid).includes(F.wg))F.wg='';const n=o?prsFree(o.sid,F.wg):0;F.wn=o?Math.max(1,Math.min(n,PRS.max,Math.floor(+F.wn)||1)):1;return{L,o,n}}
function prsPickHtml(R,attr){const{L,o,n}=prsPick(R),F=pjForm;if(!L.length)return`<div class="note" style="margin:0 0 6px;color:var(--amber)">Nothing left to find within ${PRS.near} jumps.</div>`;
  const b=(on,arg,h)=>`<button class="${attr==='act'?'btn sm':''}${on?(attr==='act'?' pri':'on'):''}" type="button" data-${attr}="pjf" data-arg="${arg}">${h}</button>`,row=h=>`<div class="${attr==='co'?'coopts':''}" style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;margin-bottom:6px">${h}</div>`;
  return row(`<span class="note" style="margin:0 6px 0 0">World</span>`+L.map(x=>b(x===o,'w:'+x.sid,`${esc(PLANETS[x.sid].name)} <span class="mono" style="opacity:.7">${esc(PF_TYPE[PLANETS[x.sid].type])} · ${x.h?`${x.h} jump${x.h>1?'s':''}`:'here'}</span>`)).join(''))
    +row(`<span class="note" style="margin:0 6px 0 0">${pfGas(o.sid)?'Gas':'Ore'}</span>`+['',...prsGoods(o.sid)].map(g=>b(F.wg===g,'wg:'+g,g?gIcon(g,14)+esc(ITEMS[g].name):'Any')).join(''))
    +row(`<span class="note" style="margin:0 6px 0 0">Find</span>`+Array.from({length:Math.min(n,PRS.max)},(_,i)=>b(F.wn===i+1,'wn:'+(i+1),i+1)).join('')+`<span class="note" style="margin:0 0 0 6px">of ${n} ${prsWord(o.sid,n)} not found yet</span>`)}
// a panel drawn by the shared code: the picker goes where its amount was, and its Post button posts this job
function prsDraw(R,attr,draw){const F=pjForm,keep=[F.item,F.n],{o}=prsPick(R),m0=pjMean,t0=pjTitle;
  pjMean=function(k,Q,it,n){return k==='prospect'?m0.call(this,k,R,F.w,F.wn):m0.apply(this,arguments)};pjTitle=function(j){return j&&j.kind==='prospect'&&!j.id?t0.call(this,{kind:'prospect',sid:R.sid,item:F.w,n:F.wn,g:F.wg}):t0.apply(this,arguments)};
  let h;try{h=draw()}finally{pjMean=m0;pjTitle=t0;F.item=keep[0];F.n=keep[1]}
  if(typeof h!=='string')return h;const pickH=prsPickHtml(R,attr);
  h=h.replace(/<div[^>]*><span class="note"[^>]*>Amount:?<\/span>[\s\S]*?<\/div>/,()=>pickH);
  return h.replace(/(<button[^>]*data-(?:act|co)="pjpost" data-arg=")[^"]*("[^>]*>)/,(x,a,b)=>`${a}${R.sid}:prospect:${F.w}:${F.wn}:${F.bid}${F.wg?':'+F.wg:''}${o?b:b.replace(/( disabled)?>$/,' disabled>')}`)}
{const o=djHtml;djHtml=function(c,P,R){const a=arguments,t=this;if(!R||pjForm.kind!=='prospect'||(uxCols(P).some(x=>ccKey(x)===pjForm.at)))return o.apply(t,a);return prsDraw(R,'act',()=>o.apply(t,a))}}
{const o=jbDetail;jbDetail=function(P,D){const a=arguments,t=this,F=pjForm;if(coPk.crews!=='post'||F.kind!=='prospect'||!D||!D.length||uxCols(P).some(c=>ccKey(c)===F.sid))return o.apply(t,a);
  if(!D.some(R=>R.sid===F.sid))F.sid=D[0].sid;return prsDraw(S.stations[F.sid],'co',()=>o.apply(t,a))}}
// a colony's panel knows only its own three kinds: Prospect gets a button there, and a panel in the same shape
{const o=ccPostHtml;ccPostHtml=function(P,c){const F=pjForm,on=F.kind==='prospect',btn=k=>`<button class="${k?'on':''}" type="button" data-co="pjf" data-arg="kind:prospect">Prospect</button>`,add=(h,k)=>h.replace(/(<button[^>]*data-arg="kind:guard"[^>]*>[^<]*<\/button>)/,(m)=>m+btn(k));
  if(!on)return add(o.apply(this,arguments),false);
  const R=prsBase(ccKey(c));let h;F.kind='guard';try{h=o.apply(this,arguments)}finally{F.kind='prospect'}
  const{o:w}=prsPick(R),mean=pjMean('prospect',R,F.w,F.wn),bid=Math.round(mean*(PJB.bids[F.bid]||1));
  h=add(h.replace(/class="on"( type="button" data-co="pjf" data-arg="kind:guard")/,'class=""$1'),true).replace(esc(PJF_SAY.guard),()=>esc(PJF_SAY.prospect));
  h=h.replace(/<div class="lab">2 · Pay · mean [^<]*<\/div><div class="cobids">[\s\S]*?<\/div>/,()=>`${prsPickHtml(R,'co')}<div class="lab">2 · Pay · mean ${fmt(mean)} cr</div><div class="cobids">${Object.keys(PJB.bids).map(b=>{const v=Math.round(mean*PJB.bids[b]);return`<button class="${F.bid===b?'on':''}" type="button" data-co="pjf" data-arg="bid:${b}"><b>${b[0].toUpperCase()+b.slice(1)}</b><span class="mono">${fmt(v)} cr</span><span>wait ~${fmtT(PJB.wait*Math.pow(mean/v,2))}</span></button>`}).join('')}</div>`);
  return h.replace(/<button[^>]*data-co="pjpost"[^>]*>[\s\S]*?<\/button>/,()=>`<button class="btn pri" type="button" data-co="pjpost" data-arg="${R.sid===ccKey(c)?R.sid:ccKey(c)}:prospect:${F.w}:${F.wn}:${F.bid}${F.wg?':'+F.wg:''}" ${w&&djTreas(P)>=bid?'':'disabled'}>Post · ${fmt(bid)} cr</button>`)}}
