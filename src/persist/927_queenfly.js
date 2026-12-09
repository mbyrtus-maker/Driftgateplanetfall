//@src persist/927_queenfly.js
// Persistent galaxy step 5b: the chrysalis and the Brood Queen in view (PLANETFALL_DESIGN.md, "Proposal: the persistent galaxy" 4, and
// "The Queen in flight"). Out of view 918_devouring.js resolves her (S.dev is the truth); when a pilot is in her system she is a live
// capital ship there, made from the same numbers, and what happens to her in view is written back to S.dev.
// - Both are capital-ship tokens in S.frigates while their system is open (t.queen / t.chrys): bombers, torpedoes, capital guns and
//   pilots fight them as any capital. They never take orders or jump on their own (S.dev moves her); when their system closes the
//   token is taken out again and anything aboard goes back to her store.
// - The chrysalis: rooted on the hive's crown, unmoving, unarmed, hull DEVQ.chrysHp x QV.chrysK. Destroyed: the Devouring's
//   chrysalis death (its biomass falls at the hive). It hatches in place: the Queen breaks out where it stood.
// - The Queen (models b_queen, b_queen_t1..t4 by torn bladders): hull D.hull x QV.hullK, slow, QV.radius. Four armoured bladders on
//   her crown take every hit while any holds, the hit's bladder the one nearest it: torpedoes, bombers and capital guns at full weight,
//   lighter guns at QV.light. Her hull takes nothing until the last bladder tears; torn bladders show on the model. Then she grows
//   desperate: a faster Maw and broodlings twice as fast.
// - Her guns: QV.pd spitters on her girdle (point defence, as a capital's), and the Great Maw: the Gullet's beam, larger, with a long
//   visible charge (QV.maw). She turns her body onto her target; with no capital or station near she turns on the nearest ships.
// - Broodlings: every QV.brood.every s (half when desperate) she grows a fighter from her own store (QV.brood.kit t of her biomass,
//   the ore it was) at one of her wombs, up to QV.brood.max at once. They fight as a carrier's wing and go home to her store.
// - Killed: the Devouring's death (dvqDie): her biomass falls as wreckage, far Bloom Nodes wither.
const QV={name:'The Brood Queen',cname:'The Brood chrysalis',hullK:8,bladK:6.67,chrysK:4.8,radius:260,chrysR:96,speed:.22,turn:.12,light:.3,
  maw:{charge:8,dmg:9000,cd:20,len:3600,w:110},mawD:{charge:5,dmg:9000,cd:13,len:3600,w:110},range:2600,
  brood:{every:24,max:10,kit:6,cls:['mite','interceptor','striker']}};
function qvTok(k){return(S.frigates||[]).find(x=>x[k])||null}
function qvIs(e,k){if(!e||e.role!=='frigate'||!e.tok)return false;const t=e.tok;if(t.queen||t.chrys)return k?!!t[k]:true;
  // a guest's copy before the token arrives: the name
  return e.side==='brood'&&(k!=='chrys'&&t.name===QV.name||k!=='queen'&&t.name===QV.cname)}
function qvTorn(){const D=S.dev;return D&&D.blad?D.blad.filter(v=>v<=0).length:0}
function qvMdl(e){return qvIs(e,'chrys')?'b_chrysalis':(n=>n?'b_queen_t'+n:'b_queen')(Math.min(4,qvTorn()))}
function qvDesperate(){const D=S.dev;return!!(D&&D.blad&&D.blad.every(v=>v<=0))}
// she hurts herself out of view only by starving; in view that is the live ship's hull
function qvHurt(n){const t=qvTok('queen'),e=t&&frigEnt(t);if(e)e.hull-=n*QV.hullK}
function qvRemove(t){S.frigates=S.frigates.filter(x=>x!==t);const D=S.dev,st=D&&D.store?D.store:S.econ.stock.brood;if(t.load&&Object.keys(t.load).length){inv.addAll(st,t.load);t.load={}}t.live=false}
// a system closed (or a save loaded) with her token in it: take it out, and its goods back to her store
function qvClean(){for(const t of(S.frigates||[]).slice())if((t.queen||t.chrys)&&(!t.live||!WORLDS[t.sector]))qvRemove(t)}
function qvMake(k,sid,hull){const t={id:S.nextId++,side:'brood',sector:sid,dest:null,cls:'frigate',hull,shield:0,load:{},name:k==='queen'?QV.name:QV.cname,hold:0,aload:0};t[k]=1;S.frigates.push(t);return t}
function qvSetup(e){const q=qvIs(e,'queen');e.st={...e.st,radius:q?QV.radius:QV.chrysR,speed:q?QV.speed:0,turn:q?QV.turn:0,hull:capHullMax(e.tok)};e._mt=1;e._subL=null;
  if(q){const M=MDL.ready&&MDL.i.b_queen,pd=M&&M.sub&&M.sub.pd||[],k=1.25/1.1;e.turrets=pd.map(p=>({p:[p[0]*k,p[1]*k,p[2]*k],cool:rnd(.5)}));e.qb={t:QV.brood.every*.5}}else e.turrets=[];return e}
// the hive's crown, where the chrysalis is rooted
function qvCrown(){const SE=W.stationEnt;return SE?{x:SE.x,y:SE.y+230,z:SE.z}:{x:0,y:230,z:0}}
// once a frame in each open system (host): the chrysalis or the Queen in it, as S.dev says
function qvSync(){const D=S.dev,q=qvTok('queen'),c=qvTok('chrys');
  // gone from here: hatched, dead, jumped away, or the Devouring over
  if(c&&(!D||D.st!=='chrysalis'||c.sector!==D.sid)){const e=frigEnt(c);if(e&&WORLDS[c.sector])inW(WORLDS[c.sector],()=>{if(D&&D.st==='queen'){fxBoom(e,420,'#c8ff7a');W.qvHatch={x:e.x,y:e.y,z:e.z}}despawnFrigate(e)});qvRemove(c)}
  if(q&&(!D||D.st!=='queen'||q.sector!==D.sid)){const e=frigEnt(q);if(e&&WORLDS[q.sector])inW(WORLDS[q.sector],()=>{fxWarp(e,'#c8ff7a');fxBoom(e,300,'#c8ff7a');despawnFrigate(e)});qvRemove(q)}
  if(!D||W.sid!==D.sid)return;
  if(D.st==='chrysalis'&&!qvTok('chrys')){const t=qvMake('chrys',D.sid,D.hp*QV.chrysK),e=spawnFrigate(t,false);if(e){qvSetup(e);const p=qvCrown();e.x=p.x;e.y=p.y;e.z=p.z;e.vx=e.vy=e.vz=0;faceInstant(e,0,0,1);e.hull=Math.max(1,D.hp*QV.chrysK)}}
  if(D.st==='queen'&&!qvTok('queen')){const t=qvMake('queen',D.sid,D.hull*QV.hullK),arr=D.arr&&S.T-D.arr<10,e=spawnFrigate(t,arr);if(e){qvSetup(e);e.hull=Math.max(1,D.hull*QV.hullK);
      const h=W.qvHatch;if(h){e.x=h.x;e.y=h.y;e.z=h.z;W.qvHatch=null}if(W===LW&&W.player)flash('☠ The Brood Queen is here.',true)}}
  // the live ship is the truth while it is in view
  const qt=qvTok('queen'),qe=qt&&qt.live&&frigEnt(qt);if(qe&&D.st==='queen')D.hull=Math.max(0,qe.hull/QV.hullK);
  const ct=qvTok('chrys'),ce=ct&&ct.live&&frigEnt(ct);if(ce&&D.st==='chrysalis'){D.hp=Math.max(0,ce.hull/QV.chrysK);ce.vx=ce.vy=ce.vz=0;const p=qvCrown();ce.x=p.x;ce.y=p.y;ce.z=p.z}}
// her broodlings, from her own store
function qvTake(n){const D=S.dev,got={};let left=n;if(!D||!D.store)return null;let have=0;for(const e of RAWS)have+=D.store[e]||0;if(have<n)return null;
  for(const e of RAWS){if(left<=0)break;const q=Math.min(D.store[e]||0,left);if(q>0){inv.add(got,e,inv.take(D.store,e,q));left-=q}}return got}
function qvBrood(e,dt){const B=QV.brood,t=e.tok;e.flights=(e.flights||[]).filter(p=>p.alive&&W.ents.includes(p));const bay=typeof subF==='function'?subF(t,'bay'):1;if(bay<=0)return;
  e.qb=e.qb||{t:B.every};e.qb.t-=dt*bay*(qvDesperate()?2:1);if(e.qb.t>0)return;e.qb.t=B.every;if(e.flights.length>=B.max)return;
  const got=qvTake(B.kit);if(!got)return;const M=MDL.ready&&MDL.i.b_queen,bays=M&&M.sub&&M.sub.bay||[[0,0,0]],m=bays[(e.qb.n=(e.qb.n||0)+1)%bays.length],R=e.st.radius*1.25;
  const p=makeNPC('flight','brood',pick(B.cls),factionTier('brood'),got,e.home);p.fac='brood';p.mom=e;p.wg=e.qb.n%2?'B':'A';p.ai.orb=Math.random()*TAU;
  qRot(e.q,m[0]*R,m[1]*R,m[2]*R,_u);p.x=e.x+_u.x;p.y=e.y+_u.y;p.z=e.z+_u.z;qCopy(p.q,e.q);e.flights.push(p);W.ents.push(p);if(!MUTE)fxSpark(p,'#c8ff7a',8)}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(W&&S&&S.glen==='persist'&&!S.training&&!NET.cl){qvSync();
  for(const e of W.ents)if(e.alive&&qvIs(e,'queen')){qvBrood(e,dt);
    // the Great Maw's long charge: a growing glow at her breast, and a warning to pilots in front of her
    if(e.mg&&e.mg.ch>0&&!MUTE){const n=mgNose(e);if(Math.random()<dt*14)fxSpark(n,'#c8ff7a',4);if(!e.qwarn&&W===LW&&W.player&&d3(W.player,e)<QV.maw.len){e.qwarn=1;flash('The Queen\'s Great Maw is charging!',true)}}else e.qwarn=0}}}catch(x){frameErr('queen',x)}return r},'927_queenfly');}
TICK_H.on(null,o=>function(){try{if(S&&S.glen==='persist'&&!NET.cl)qvClean()}catch(e){console.error(e)}return o.apply(this,arguments)},'927_queenfly');
// they never take orders or jump on their own
{const o=frigOrders;frigOrders=function(t){if(t&&(t.queen||t.chrys))return t.sector;return o.apply(this,arguments)}}
{const o=frigHop;frigHop=function(t){if(t&&(t.queen||t.chrys))return null;return o.apply(this,arguments)}}
{const o=capHullMax;capHullMax=function(t){if(t&&t.queen){const D=S.dev;return Math.round((D&&D.hullMax||DEVQ.hull)*QV.hullK)}if(t&&t.chrys)return Math.round(DEVQ.chrysHp*QV.chrysK);return o.apply(this,arguments)}}
{const o=broodCap;broodCap=function(t){if(t&&t.queen)return'Queen';if(t&&t.chrys)return'chrysalis';return o.apply(this,arguments)}}
{const o=capName;capName=function(t){if(t&&t.queen)return'Brood Queen';if(t&&t.chrys)return'chrysalis';return o.apply(this,arguments)}}
// the chrysalis: still, silent, no systems to hit
{const o=frigateThink;frigateThink=function(e,dt){if(qvIs(e,'chrys')&&!NET.cl){const t=e.tok;if(!t||!S.frigates.includes(t)){e.role='leave';return}e.vx=e.vy=e.vz=0;e.thrusting=false;e.lanceT=null;t.hull=e.hull;return}return o.apply(this,arguments)}}
{const o=subRecOf;subRecOf=function(E){if(qvIs(E,'chrys'))return null;return o.apply(this,arguments)}}
// the Queen's systems: twelve spitters, her drives and her wombs, at her own model's points
{const o=capPdN;capPdN=function(rec){if(rec&&rec.queen){const M=MDL.ready&&MDL.i.b_queen;return M&&M.sub&&M.sub.pd?M.sub.pd.length:12}return o.apply(this,arguments)}}
{const o=subLocal;subLocal=function(E){if(qvIs(E,'queen')){const k=BROOD_MDL.frigate;BROOD_MDL.frigate='b_queen';try{return o.apply(this,arguments)}finally{BROOD_MDL.frigate=k}}return o.apply(this,arguments)}}
// the Great Maw
{const o=mgSpec;mgSpec=function(e){if(qvIs(e,'queen'))return qvDesperate()?QV.mawD:QV.maw;return o.apply(this,arguments)}}
{const o=mgNose;mgNose=function(e){if(qvIs(e,'queen')&&MDL.ready&&MDL.i.b_queen){const g=MDL.i.b_queen.g[0],k=e.st.radius*1.25;qRot(e.q,g[0]*k,g[1]*k,g[2]*k,_f);return{x:e.x+_f.x,y:e.y+_f.y,z:e.z+_f.z}}return o.apply(this,arguments)}}
{const o=mgTick;mgTick=function(e,G,dt,manual,C){if(qvIs(e,'queen')&&!e.lanceT&&!(e.mg&&e.mg.ch>0)){let bd=QV.range,T=null;for(const x of W.ents){if(x.type!=='ship'||!x.alive||x===e||!hostE(e.side,x)||x.role==='drone')continue;if(x.isPlayer&&(S.player.docked||W.dead))continue;const d=d3(x,e);if(d<bd){bd=d;T=x}}
    if(T){e.lanceT=T;faceTo(e,T,dt)}}return o.apply(this,arguments)}}
// her bladders: every hit lands on the nearest one that holds; her hull is untouched until the last tears
function qvBladPts(e){const M=MDL.ready&&MDL.i.b_queen,b=M&&M.sub&&M.sub.bladder||[],R=e.st.radius*1.25;return b.map(m=>{qRot(e.q,m[0]*R,m[1]*R,m[2]*R,_u);return{x:e.x+_u.x,y:e.y+_u.y,z:e.z+_u.z}})}
{const o=damageShip;damageShip=function(e,dmg,srcSide,at,kind){const D=S.dev;if(NET.cl||!qvIs(e,'queen')||!D||!D.blad||!e.alive||D.blad.every(v=>v<=0))return o.apply(this,arguments);
  const h0=e.hull,r=o.apply(this,arguments),dh=h0-e.hull;if(!(dh>0))return r;e.hull=h0;if(!e.alive){e.alive=true;e.killed=false}
  const k=kind||(at&&at.kind),heavy=k==='torpedo'||k==='capital'||(at&&at.src&&(isBmb(at.src.cls)||at.src.role==='frigate')),pts=qvBladPts(e),p=at&&at.x!==undefined?at:e;
  let bi=-1,bd=1e18;D.blad.forEach((v,i)=>{if(v<=0)return;const q=pts[i]||e,d=d3(q,p);if(d<bd){bd=d;bi=i}});if(bi<0)return r;
  const was=D.blad[bi];D.blad[bi]=Math.max(0,was-dh*(heavy?1:QV.light)/QV.bladK);
  if(was>0&&D.blad[bi]<=0){const q=pts[bi]||e;fxBoom(q,160,'#c8ff7a');fxBoom(q,90,'#ffb070');W.shake=Math.max(W.shake||0,.5);const n=qvTorn();
    if(!STRAT_SIM())allFeed(n>=D.blad.length?'👑 The Brood Queen\'s last bladder is torn open: her core is exposed, and she is desperate.':`👑 One of the Brood Queen's bladders is torn open (${n} of ${D.blad.length}).`,n>=D.blad.length?'good':'news')}
  return r}}
// killed in view: the Devouring's death; no wreck to board here (boarding her is its own step)
function qvKill(e){e.alive=false;e.killed=true;const t=e.tok;{const i=W.ents.indexOf(e);if(i>=0)W.ents.splice(i,1)}if(W.tgt&&W.tgt.ref===e)W.tgt=null;
  for(const p of e.flights||[])if(p.alive){p.mom=null;p.role='leave'}if(e.load&&Object.keys(e.load).length){inv.addAll(t.load,e.load);e.load={}}
  fxBoom(e,e.st.radius*2.4,'#c8ff7a');fxBoom(e,e.st.radius*1.6,'#ffe2b0');W.shake=Math.max(W.shake||0,1);qvRemove(t);if(t.queen)dvqDie();else dvqChrysDie()}
{const o=killShip;killShip=function(e,src,at){if(!NET.cl&&qvIs(e)&&e.tok&&(e.tok.queen||e.tok.chrys)){qvKill(e);return}return o.apply(this,arguments)}}
// how she looks: her own models, the torn ones as her bladders tear (a guest reads the bladders from its copy of S.dev)
{const o=meshFac;meshFac=function(e){if(qvIs(e)){const r=qvIs(e,'chrys')?QV.chrysR:QV.radius;if(e.st&&e.st.radius!==r)e.st={...e.st,radius:r};return'qv:'+qvMdl(e)}return o.apply(this,arguments)}}
{const o=shipMesh;shipMesh=function(fac,cls){if(typeof fac==='string'&&fac.startsWith('qv:')){const m=fac.slice(3);if(mdlHas(m)){const key='qv'+m;if(MESH[key])return MESH[key];const L=new GB();L.seg([0,0,0],[0,0,0],[0,0,0]);
    return MESH[key]={hull:mdlMesh(m,'brood',1),rim:L.upload(true),eng:MDL.i[m].k==='ship'?engFix(m).map(x=>x.slice()):[],mdl:m}}return o.call(this,'brood',cls)}return o.apply(this,arguments)}}
