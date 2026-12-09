//@src persist/930_queenboard.js
// Persistent galaxy step 5c (test copy only): boarding the Brood Queen on foot (the user approved the art and the boss phases,
// 9 Dec 2026; PLANETFALL_DESIGN.md, "Boarding the Brood Queen"). Built on the boarding (691_boarding.js) as the other on-foot
// missions are: a mission flag (mis.queen) on BD_SHIP and wrappers that act only for it.
// - The way in: only through a torn bladder (qvTorn() >= 1), with your companies, on foot (no abstract assault: she is no ship
//   to take). A guest asks the host (qbask), which checks her and takes the companies, then fights her locally and reports the end
//   (qbend); the host settles it. Nothing is taken as a prize: she is killed, not captured.
// - Inside (BDL.queen): a long route of her organs to the throne chamber, each shut by a living membrane that only the torch or a
//   breaching charge opens (no lock to hack, no key, no uniform: the hack kit, key ring, disguise and cloner are no use in her).
// - Her defenders (QB.k): mites rush and bite, spitters spit acid that eats armour, warriors are heavy and shrug off blasts, the
//   Royal Guard fall back when hurt. Her garrison is QB.gar companies plus one per QB.perBio t of the Brood's biomass, x (0.4 +
//   her hull left), as a boarding's always is; the dead regrow from her (a pool of half as many again) in rooms you have left.
// - The throne chamber, three phases: (1) her Maw sprays acid where you stand and her spitters guard her; burst her four crown
//   sacs. (2) The Royal Guard step out of their wall cells and mites drop from her hips. (3) Her cisterns tear and the chamber
//   floods with acid; stand on her ribs, out of it, and kill her heart.
// - Her death on foot (qbWin): she dies as in flight (dvqDie: her store falls as wreckage), the Devouring ends at once, and the
//   Brood wither galaxy-wide: every Brood ship, garrison, miner and Bloom Node dies, their kits and ore falling as wreckage, and
//   the Brood's stores fall as wreckage at the hive. The hive goes dormant for QB.dorm (3 to 7 days): it cannot be razed and
//   nothing collects in its stores; when it wakes it grows FM.brood grazers (the free starter miners' exception). Every pilot
//   aboard earns Queenslayer (a Legendary trophy) and QB.legend Legend points, the most any one deed gives.
// The creatures, the chamber and her insides are drawn here as stand-ins; Fable's models (tools/queen_foot.py) replace them
// through QB_ART when they are wired in.
const QB={gar:5,garMax:9,perBio:1500,pool:.5,regrowT:30,legend:3,dorm:[259200,604800],
  k:{mite:{name:'Mite',hp:30,armor:0,r:.45,h:.7,spd:5.6,dmg:8,reach:1.2,cd:.8,see:26,melee:1},
    spitter:{name:'Spitter',hp:70,armor:10,r:.6,h:1.5,spd:2.4,dmg:10,acid:10,range:20,cd:2.2,acc:.55,see:30},
    warrior:{name:'Warrior',hp:220,armor:120,r:.8,h:2.2,spd:3.6,dmg:24,reach:1.9,cd:1.3,see:26,melee:1,blastK:.3},
    guard:{name:'Royal Guard',hp:340,armor:160,r:.9,h:2.6,spd:4.4,dmg:32,reach:2.1,cd:1.1,see:44,melee:1,blastK:.5,back:.35},
    sac:{name:'Crown sac',hp:300,armor:0,r:1.1,h:1.6,fixed:1},
    heart:{name:'Her heart',hp:1500,armor:0,r:1.8,h:3,fixed:1}},
  // the defenders of each compartment, in turn (the throne's spitters are the boss's)
  mix:{breach:['mite','mite'],gut:['spitter','mite','mite','spitter'],nursery:['mite','mite','mite','spitter'],spine:['warrior','mite','mite'],cells:['warrior','spitter','warrior','mite']},
  boss:{spit:4,acid:{every:6,warn:1.2,r:2.6,dps:14,last:6},guards:6,mites:{every:9,n:3,max:12},flood:{dps:5,rise:4,y:.45},ribs:{w:3,len:16,h:1.6,ramp:4}}};
let QB_ART=null;
PX_ACH.push(['queenslayer','Queenslayer','Kill the Brood Queen on foot',3]);
function qbIs(H){return!!(H&&H.mis&&H.mis.queen)}
function qbOn(){return!!(S&&S.glen==='persist'&&!S.training)}
// ---- the way in: she can be boarded once a bladder is torn
function qbQueenEnt(){return W&&W.ents?W.ents.find(e=>e.alive&&qvIs(e,'queen'))||null:null}
function qbGar(){let bio=0;try{for(const s of bioStores())bio+=invMass(s)}catch(e){}const D=S.dev;if(D&&D.store)bio+=invMass(D.store);return Math.min(QB.garMax,QB.gar+Math.floor(bio/QB.perBio))}
// why a pilot cannot board her now ('' if they can); P the pilot, on the host
function qbWhyNot(P){const D=S.dev,t=qvTok('queen');if(!qbOn())return'Not in this galaxy';if(!D||D.st!=='queen'||!t||!t.live)return'The Queen is not here';if(P.sector!==t.sector)return'The Queen is not in your system';
  if(qvTorn()<1)return'No way in yet: tear one of her bladders open first';if(!(P.troops>0))return'You carry no companies to board her with';if(P.qbOn)return'Your companies are already aboard her';return''}
{const o=asbTargets;asbTargets=function(){const L=o.apply(this,arguments).filter(t=>!(t.k==='frigate'&&qvIs(t.e)));try{if(qbOn()){const e=qbQueenEnt();if(e&&(NET.cl||qvTorn()>=1))L.push({k:'frigate',e,name:QV.name,r:e.st.radius,queen:1})}}catch(x){console.error(x)}return L}}
{const o=bdCanWalk;bdCanWalk=function(t){if(t&&t.k==='frigate'&&t.e&&qvIs(t.e))return!!(qvIs(t.e,'queen')&&qbOn()&&(NET.cl||qvTorn()>=1));return o.apply(this,arguments)}}
{const o=cvBoardable;cvBoardable=function(e,x){if(x&&qvIs(x))return false;return o.apply(this,arguments)}}
{const o=asbCapKind;asbCapKind=function(tok){if(tok&&tok.queen)return'queen';return o.apply(this,arguments)}}
{const o=asbGarOf;asbGarOf=function(t){if(t&&t.k==='frigate'&&t.e&&qvIs(t.e,'queen'))return qbGar();return o.apply(this,arguments)}}
// the boarding prompt at her hull: for a guest too (the host checks), and only on foot
{const o=asbKey;asbKey=function(){try{const p=W&&W.player,P=S.player;if(qbOn()&&p&&!P.docked&&!W.dead&&!LR&&!W.bdAsk&&!W.bdOn&&!W.asb){const n=asbNear();
  if(n&&n.t.queen&&n.d<=Math.max(120,n.t.r*.6)){if(!(P.troops>0)){flash('You carry no companies to board her with.',true);return true}W.bdAsk={e:n.t.e,t0:W.t,queen:1};SFX.ping&&SFX.ping();return true}}}catch(x){console.error(x)}return o.apply(this,arguments)}}
{const o=bdAskPick;bdAskPick=function(k){const A=W&&W.bdAsk;if(A&&A.e&&qvIs(A.e)){if(k==='send'){flash('Her insides are no place for companies alone: go aboard with them (2).',true);A.t0=W.t;return true}
  if(k==='go'){W.bdAsk=null;qbGo(A.e);return true}}return o.apply(this,arguments)}}
function qbGo(e){const P=S.player;if(NET.cl){if(qbGo.wait&&W.t-qbGo.wait<5)return;qbGo.wait=W.t;netSend({t:'qbask'});flash('Your companies make for the torn bladder…');return}
  const why=qbWhyNot(P);if(why){flash(why+'.',true);return}const st=qbTake(P);if(!qbEnter(e,st)){P.troops=st.n;delete P.qbOn;flash('The boarding tube would not seal: try again.',true)}}
// the host takes the pilot's companies aboard: the boarding's st
function qbTake(P){const n=P.troops,e=(()=>{const t=qvTok('queen'),w=t&&WORLDS[t.sector];return w?inW(w,()=>frigEnt(t)):null})(),hk=e?.4+clamp(e.hull/e.st.hull,0,1):1;
  P.troops=0;P.qbOn={n,T:S.T};return{queen:1,n,A:n,G:qbGar()*hk,kind:'queen',seed:1+Math.floor(Math.random()*2e9)}}
function qbEnter(e,st){const p=W.player;if(!e||!p||LR)return false;W.bdOn={e,st,off:{x:p.x-e.x,y:p.y-e.y,z:p.z-e.z}};W.tgt=null;
  const mis={real:1,queen:1,noBay:1,st,kind:'queen',lvl:0,owner:'brood',name:QV.name,tier:0,A:st.A,G:st.G,alive:()=>{const X=W&&W.bdOn;if(!X||S.player.docked)return false;if(!X.e.alive){const q=qbQueenEnt();if(q)X.e=q}return!!X.e.alive},done:o=>bdBoardDone(o)};let m='x';
  try{m=iwEnter(BD_SHIP,{dk:'board',O:{x:e.x,y:e.y+BD_UP,z:e.z},q:{x:e.q.x,y:e.q.y,z:e.q.z,w:e.q.w},sid:W.sid,x:{mis},hello:`Into the Brood Queen through a torn bladder, with ${st.n} compan${st.n===1?'y':'ies'}. Her membranes open only to the torch or a breaching charge. Find her throne and kill her heart.`})}catch(err){lrErr(err);LR=null}
  if(m!==''||!LR){W.bdOn=null;return false}return true}
// (a guest's copy of her can be replaced by the host's sync: the boarding follows whichever copy is alive)
// ---- how it ends: nothing is captured; the host settles the companies and her death
{const o=bdBoardDone;bdBoardDone=function(r){const X=W&&W.bdOn;if(!X||!X.st||!X.st.queen)return o.apply(this,arguments);if(X.fin)return;X.fin=1;const e=X.e;W.bdOn=null;bdPush(e);
  if(NET.cl){netSend({t:'qbend',res:r.res,A:r.A});if(r.res==='win')flash('Her heart is dead.');return}qbSettle(S.player,pkeyOf(S.player),r.res,r.A)}}
function qbSettle(P,pid,res,A){const o=P&&P.qbOn;if(!o)return;delete P.qbOn;const left=Math.max(0,Math.min(o.n,Math.floor(A||0))),co=n=>`${n} compan${n===1?'y':'ies'}`;let cap=left;try{runAs(pid,()=>{cap=pwCap()})}catch(e){}
  if(res==='down'){feedTo(pid,`✕ You fell inside the Brood Queen, and your ${co(o.n)} with you. Her own wash carried you out through the bladder.`,'bad');return}
  P.troops=Math.min(cap,left);
  if(res==='win'&&S.dev&&S.dev.st==='queen'){qbWin([pid]);feedTo(pid,`Your companies come back out of her: ${left} of ${o.n}.`,'good');return}
  feedTo(pid,`Your companies fell back out of the Brood Queen: ${left} of ${o.n} came home.`,'warn')}
{const o=hostRecv;hostRecv=function(L,m){try{if(m&&(m.t==='qbask'||m.t==='qbend')){const c=MP.cl[L.peer];if(!c||!c.ready)return;const P=S.pilots[c.pid];if(!P)return;
  if(m.t==='qbask'){const why=qbWhyNot(P);if(why){send(c.L,{t:'qbno',why});return}send(c.L,{t:'qbok',st:qbTake(P)});return}
  qbSettle(P,c.pid,String(m.res),+m.A||0);return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='qbno'){flash(String(m.why||'No way in')+'.',true);return}
  if(m&&m.t==='qbok'){const e=qbQueenEnt();if(!e||!qbEnter(e,m.st)){netSend({t:'qbend',res:'retreat',A:m.st&&m.st.n||0});flash('The boarding tube would not seal.',true)}return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// a guest aboard her: their ship rides her hull on the host and takes no damage meanwhile (as the host's own does); a guest who
// (re)joins cannot be aboard, so companies left marked aboard come home
{const o=damageShip;damageShip=function(e){try{if(e&&e.rp&&!NET.cl&&S.pilots&&S.pilots[e.rp]&&S.pilots[e.rp].qbOn)return}catch(x){}return o.apply(this,arguments)}}
{const o=hJoin;hJoin=function(c){try{const P=c&&S.pilots&&S.pilots[c.pid];if(P&&P.qbOn)qbSettle(P,c.pid,'retreat',P.qbOn.n)}catch(e){console.error(e)}return o.apply(this,arguments)}}
// no co-op joins aboard her (her creatures are drawn here, not as the walk-around's figures a mirror shows)
if(typeof bdcAnnounce==='function'){const o=bdcAnnounce;bdcAnnounce=function(H){if(qbIs(H))return;return o.apply(this,arguments)}}
// ---- her insides: a long route of organs, every way shut by a membrane, to the throne chamber at the far end
BDL.queen=()=>({kind:'queen',keyRoom:'cells',tube:'The torn bladder',seq:[
  {id:'breach',name:'Torn bladder',use:'store',hw:6,len:12,h:5,gw:.5},
  {id:'gut',name:'Acid gut',use:'store',hw:7,len:18,h:5.5,gw:1,door:'membrane'},
  {id:'nursery',name:'Brood nursery',use:'store',hw:10,len:22,h:6.5,gw:1.3,door:'membrane'},
  {id:'spine',name:'Spinal passage',use:'store',hw:4.5,len:20,h:4.5,gw:.8,door:null},
  {id:'cells',name:'Guard cells',use:'store',hw:8,len:18,h:5,gw:1.2,door:'membrane'},
  {id:'throne',name:'Throne chamber',use:'store',hw:16,len:42,h:14,gw:0,door:'membrane',obj:1,objName:'Her heart',objSub:'kill it'}]});
{const o=bdLayout;bdLayout=function(M){const L=o.apply(this,arguments);if(M&&M.kind==='queen'&&L&&L.rooms){
  for(const d of L.doors)if(d.kind==='membrane'){d.sname='Membrane';d.ssub='living tissue · T: torch it, or a breaching charge';d.ob=d.obOpen=`Cut the membrane into the ${(d.la||'').toLowerCase()} (T: torch or charge)`}
  const R=L.rooms.find(r=>r.id==='throne');if(R){L.props=L.props.filter(p=>!(p[0]==='console'||p[0]==='bigscreen')||!(p[1]>R.x0&&p[1]<R.x1&&p[2]>R.z0&&p[2]<R.z1));
    // the chamber: her body across the far end (cover, and in the way), a few lumps of her for cover; no crates
    const cx=(R.x0+R.x1)/2;L.crates=L.crates.filter(c=>!(c[0]>R.x0&&c[0]<R.x1&&c[1]>R.z0&&c[1]<R.z1));L.crates.push([cx,R.z0+5,18,6,3.4]);
    for(const[u,v,h]of[[-.5,.62,1.1],[.5,.55,1.1],[-.2,.78,2.3],[.25,.82,1.1],[0,.45,1.1]])L.crates.push([+(cx+u*(R.x1-R.x0)/2).toFixed(2),+(R.z0+v*(R.z1-R.z0)).toFixed(2),2.2,1.6,h]);
    L.obj={room:'throne',x:cx,z:R.z0+10,p:[cx,R.z0+8.6,0],name:'Her heart',sub:'kill it'}}}return L}}
// the ribs: two long ridges in the chamber that stand clear of the flood (walk up their ends)
function qbRibs(R){const K=QB.boss.ribs,cx=(R.x0+R.x1)/2,hw=(R.x1-R.x0)/2,z0=R.z0+12;return[-1,1].map(s=>({x:+(cx+s*hw*.58).toFixed(2),z0,z1:z0+K.len,w:K.w,h:K.h}))}
function qbRibY(b,z){const K=QB.boss.ribs,u=Math.min(z-b.z0,b.z1-z);return u<=0?0:Math.min(1,u/K.ramp)*b.h}
{const o=bdShipPlan;bdShipPlan=function(H){const P=o.apply(this,arguments);try{if(qbIs(H)){const R=P.lay&&P.lay.rooms.find(r=>r.id==='throne');P.alarmPanels=[];if(R){P.qbRibs=qbRibs(R);for(const b of P.qbRibs)P.zone('throne',b.x-b.w/2,b.x+b.w/2,b.z0,b.z1,0,0,z=>qbRibY(b,z))}}}catch(e){lrErr(e)}return P}}
// membranes: no lock to hack; the hack kit, key ring, disguise and cloner are no use in her
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){if(qbIs(H)&&s&&!H.mirror){const B=H.bd;
  if(s.gate&&bdGK(H,s.gate)==='membrane'&&H.gates[s.gate]&&!H.gates[s.gate].open){bdSnd('doorNo');bdSay(B,'A living membrane: T cuts it with the torch, or sets a breaching charge');return true}
  if(s.helm){const X=B.qb;bdSay(B,!X||X.ph<3?'Her heart is sealed inside her: break her first':'Shoot her heart');return true}}return o.apply(this,arguments)}}
{const o=bdHas;bdHas=function(B,k){if((k==='hackkit'||k==='keyring'||k==='disguise'||k==='cloner')&&LR&&LR.bd===B&&qbIs(LR))return false;return o.apply(this,arguments)}}
{const o=bdObjective;bdObjective=function(H){if(!qbIs(H))return o.apply(this,arguments);const B=H.bd,Pl=H.Pl,X=B.qb;
  for(const D of Pl.doors){if(!D.gate||bdGK(H,D.gate)!=='membrane'||!H.gates[D.gate]||H.gates[D.gate].open||D.B.par)continue;return`Cut the membrane into the ${(D.B.name||'').toLowerCase()} (T: torch or charge)`}
  if(!X||!X.ph)return'Into the throne chamber';const n=k=>B.foes.filter(f=>f.bk===k&&!f.dead).length;
  return X.ph===1?`Burst her crown sacs: ${n('sac')} left · keep moving, her Maw sprays acid`:X.ph===2?`The Royal Guard: ${n('guard')} left`:'Her heart is bare: kill it · keep to her ribs, out of the flood'}}
{const d=BD_SHIP.def,o=d.title;d.title=function(H){if(qbIs(H))return`${QV.name} · on foot`;return o.apply(this,arguments)}}
// ---- her defenders
function qbFoe(H,bk,x,z,room,o){const K=QB.k[bk],R=H.Pl.rooms[room],f=Object.assign({x,z,y:R&&R.y||0,yaw:0,hp:K.hp,armor:K.armor,hp0:K.hp,r:K.r,h:K.h,dead:false,seen:false,alertT:1e9,nextShot:0,burst:0,k:'brood',bk,room,home:[x,z],ph:Math.random()*9},o||{});if(K.fixed)f.y0=f.y;H.bd.foes.push(f);return f}
// a free spot in a compartment (clear of cover), toward its far end
function qbSpot(H,room,rn){const R=H.Pl.rooms[room];if(!R)return null;for(let i=0;i<14;i++){const x=R.x0+1.6+rn()*(R.x1-R.x0-3.2),z=R.z0+1.6+rn()*(R.z1-R.z0-3.2)*.8;if(!bdBlocked(H,x,(R.y||0)+.6,z)&&!bdBlocked(H,x,(R.y||0)+1.4,z))return[x,z]}return[(R.x0+R.x1)/2,(R.z0+R.z1)/2]}
function qbGarrison(H,G){const Pl=H.Pl,rn=cvBrRng(prHash('qb'+(H.mis.st&&H.mis.st.seed||1))),ids=Pl.ord.filter(id=>QB.mix[id]),N=Math.max(4,Math.round(G*BRD.co.size)),w=ids.map(id=>Pl.gw[id]||1),ws=w.reduce((a,b)=>a+b,0);let n=0;
  // a slot each, a mite half of one
  ids.forEach((id,i)=>{const c=Math.max(1,Math.round(N*w[i]/ws)),mix=QB.mix[id];let u=0;for(let j=0;u<c;j++){const k=mix[j%mix.length],p=qbSpot(H,id,rn);qbFoe(H,k,p[0],p[1],id);u+=k==='mite'?.5:1;n++}});
  H.bd.qbPool=Math.round(n*QB.pool);return n}
{const o=bdGarrison;bdGarrison=function(H,G){if(qbIs(H))return qbGarrison(H,G);return o.apply(this,arguments)}}
// the targets a creature can go for: you, your soldiers
function qbTargets(H){const B=H.bd,L=[];if(!B.down)L.push({me:1,x:H.x,z:H.z,y:H.y||0});for(const a of B.allies||[])if(!a.dead)L.push({a,x:a.x,z:a.z,y:a.y||0});return L}
function qbHit(H,c,dmg,acid){const B=H.bd;if(c.me){bdHurtMe(H,dmg);if(acid)B.armor=Math.max(0,B.armor-acid)}else if(c.a)bdHurtAlly(H,c.a,dmg)}
function qbFoeTick(H,f,dt){const K=QB.k[f.bk],B=H.bd,t=W.t;if(f.dead||f.off||K.fixed)return;
  if(t>(f.pickT||0)){f.pickT=t+.5;const up=[f.x,f.y+Math.min(1.2,K.h*.8),f.z];let b=null,bd=1e9;
    for(const c of qbTargets(H)){const d=Math.hypot(c.x-f.x,c.z-f.z);if(d>(f.seen?K.see*1.6:K.see)||d>=bd)continue;if(!f.seen&&!bdLOS(H,up,[c.x,c.y+1.2,c.z]))continue;bd=d;b=c}
    f.tg=b;if(b&&!f.seen){f.seen=true;f.alertT=t+.3}}
  const c=f.tg;f.mv=false;if(!c||t<f.alertT){f.sp=0;return}const tx=c.me?H.x:c.a.x,tz=c.me?H.z:c.a.z,d=Math.hypot(tx-f.x,tz-f.z),face=Math.atan2(tx-f.x,tz-f.z);
  if(c.a&&c.a.dead){f.tg=null;return}
  // the Royal Guard fall back to their cells when badly hurt, then come again
  if(K.back&&!f.backed&&f.hp<f.hp0*K.back){f.backed=1;f.backT=t+4}
  if(f.backT>t){bdGoTo(H,f,f.home[0],f.home[1],dt,K.spd);f.mv=true;return}
  if(K.melee){if(d>K.reach+.4){bdGoTo(H,f,tx,tz,dt,K.spd);f.mv=true;f.yaw=face}else{f.yaw=face;if(t>f.nextShot){f.nextShot=t+K.cd;f.bite=t;qbHit(H,c,K.dmg,0)}}return}
  // a spitter: keeps its distance and spits acid where it can see
  f.yaw=face;const up=[f.x,f.y+1.2,f.z],see=d<K.range&&bdLOS(H,up,[tx,(c.y||0)+1.2,tz]);
  if(!see){bdGoTo(H,f,tx,tz,dt,K.spd);f.mv=true;return}
  if(d<6){const ax=f.x-(tx-f.x)/d*2,az=f.z-(tz-f.z)/d*2;if(lrFloorAt(H.Pl,ax,az,f.y||0))bdGoTo(H,f,ax,az,dt,K.spd*.8),f.mv=true}
  if(t>f.nextShot){f.nextShot=t+K.cd*(.8+Math.random()*.4);const hit=Math.random()<K.acc;B.fx.push({src:f,sh:1.2,a:up,b:[tx+(hit?0:(Math.random()-.5)*2),(c.y||0)+1.1,tz+(hit?0:(Math.random()-.5)*2)],t,c:[.6,1,.25]});bdSnd('robotFire',bdVol(f.x,f.z)*.6);if(hit)qbHit(H,c,K.dmg,K.acid)}}
{const o=bdFoeTick;bdFoeTick=function(H,f,dt){if(f&&f.bk)return qbFoeTick(H,f,dt);return o.apply(this,arguments)}}
// blasts do less to her heavier creatures; her heart and sacs cannot be hurt while sealed (f.off keeps shots off them)
{const o=bdHurtFoe;bdHurtFoe=function(H,f,dmg){if(f&&f.bk){const K=QB.k[f.bk];if(K.blastK&&typeof BD_HIT!=='undefined'&&BD_HIT&&BD_HIT.cause==='blast')dmg*=K.blastK;if(f.hp-dmg<=0&&!f.dead){f.deadAt=W.t}}return o.call(this,H,f,dmg)}}
// ---- the throne chamber: the boss (her sacs and heart hang high in her: f.y0, kept each tick, since the decks put every unit on the floor)
function qbBossInit(H){const B=H.bd,R=H.Pl.rooms.throne;if(!R)return;const cx=(R.x0+R.x1)/2,X=B.qb={ph:0,pools:[],acidT:0,mitesT:0,flood:0,floodT:0,cx,R};
  for(const[u,z,y]of[[-5,9,7],[5,9,7],[-2.5,6,9.2],[2.5,6,9.2]])qbFoe(H,'sac',cx+u,R.z0+z,'throne',{y,off:true,seen:true});
  X.heart=qbFoe(H,'heart',cx,R.z0+7.4,'throne',{y:4.2,off:true,seen:true});
  for(let i=0;i<QB.boss.spit;i++){const s=i%2?1:-1;qbFoe(H,'spitter',cx+s*(5+i*2),R.z0+14+i*2.5,'throne')}B.G0=Math.max(B.G0||0,bdGarG(B))}
function qbBossTick(H,dt){const B=H.bd,X=B.qb,t=W.t;if(!X||B.down)return;const R=X.R,inT=bdRoomAt(H,H.x,H.z)==='throne',K=QB.boss;
  if(!X.ph){if(!inT)return;X.ph=1;X.t1=t;for(const f of B.foes)if(f.bk==='sac')f.off=false;for(const f of B.foes)if(f.room==='throne'){f.seen=true;f.alertT=t+.8}bdSay(B,'The throne chamber. She knows you are here: burst her crown sacs');X.acidT=t+3}
  // her Maw: acid where one of you stands, after a warning
  if(X.ph<3&&t>X.acidT){X.acidT=t+K.acid.every*(X.ph===2?1.3:1);const L=qbTargets(H).filter(c=>bdRoomAt(H,c.x,c.z)==='throne'),c=L.length?L[Math.floor(Math.random()*L.length)]:null;if(c)X.pools.push({x:c.x,z:c.z,r:K.acid.r,at:t+K.acid.warn,until:t+K.acid.warn+K.acid.last})}
  X.pools=X.pools.filter(p=>p.until>t);
  if(t>(X.tickT||0)){const dd=t-(X.tickT||t);X.tickT=t+.5;if(dd>0){
    for(const c of qbTargets(H)){let hurt=0;for(const p of X.pools)if(t>=p.at&&Math.hypot(c.x-p.x,c.z-p.z)<p.r)hurt+=K.acid.dps*dd;
      if(X.flood>.5&&bdRoomAt(H,c.x,c.z)==='throne'&&(c.y||0)<K.flood.y)hurt+=K.flood.dps*dd*(c.me?1:.6);if(hurt>0)qbHit(H,c,hurt,c.me?hurt*.3:0)}}}
  if(X.ph===1&&!B.foes.some(f=>f.bk==='sac'&&!f.dead)){X.ph=2;X.t2=t;X.mitesT=t+4;const n=K.guards;for(let i=0;i<n;i++){const s=i%2?1:-1,z=R.z0+12+Math.floor(i/2)*9;qbFoe(H,'guard',s>0?R.x1-1.6:R.x0+1.6,z,'throne',{seen:true,alertT:t+1+i*.4})}
    bdSnd('alarm');bdSay(B,'Her crown is burst: the Royal Guard step out of the walls')}
  if(X.ph>=2&&t>X.mitesT){X.mitesT=t+K.mites.every;const live=B.foes.filter(f=>f.bk==='mite'&&f.room==='throne'&&!f.dead).length;for(let i=0;i<K.mites.n&&live+i<K.mites.max;i++){const s=i%2?1:-1;qbFoe(H,'mite',X.cx+s*(9+Math.random()*2),R.z0+9+Math.random()*3,'throne',{seen:true,alertT:t+.4})}}
  if(X.ph===2&&!B.foes.some(f=>f.bk==='guard'&&!f.dead)){X.ph=3;X.t3=t;X.heart.off=false;X.pools=[];bdSnd('alarm');bdSay(B,'Her cisterns tear: the chamber floods with acid. Get on her ribs and kill her heart')}
  if(X.ph===3)X.flood=Math.min(1,X.flood+dt/K.flood.rise);
  if(X.heart.dead&&!X.won){X.won=t+2.2;bdSay(B,'Her heart bursts. The Brood Queen is dead')}
  if(X.won&&t>X.won&&!X.end){X.end=1;bdEnd(H,'win')}}
// the dead regrow from her, out of sight, while her pool lasts
function qbRegrow(H){const B=H.bd,t=W.t;if(!(B.qbPool>0)||t<(B.qbRgT||0))return;B.qbRgT=t+QB.regrowT;const here=bdRoomAt(H,H.x,H.z);
  const f=B.foes.find(o=>o.dead&&!QB.k[o.bk].fixed&&o.room!=='throne'&&o.room!==here&&B.clear[o.room]&&Math.hypot(o.x-H.x,o.z-H.z)>24&&t-(o.deadAt||0)>QB.regrowT);if(!f)return;
  Object.assign(f,{dead:false,hp:f.hp0,armor:QB.k[f.bk].armor,x:f.home[0],z:f.home[1],seen:false,tg:null,alertT:1e9,path:null});delete B.clear[f.room];B.qbPool--;bdSay(B,`Something regrows in the ${(H.Pl.names[f.room]||'dark').toLowerCase()} behind you`)}
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{if(qbIs(H)&&H.bd&&!H.mirror){if(!H.bd.qb)qbBossInit(H);for(const f of H.bd.foes)if(f.y0!=null)f.y=f.y0;qbBossTick(H,dt);qbRegrow(H)}}catch(e){lrErr(e)}return r}}
// ---- the stand-ins (Fable's models replace them through QB_ART)
const QB_COL={mite:[.42,.5,.22],spitter:[.5,.62,.2],warrior:[.32,.36,.2],guard:[.5,.36,.5],sac:[.85,.75,.3],heart:[.8,.15,.22]};
function qbDrawFoe(H,rel,f,t,cube){const K=QB.k[f.bk],c=QB_COL[f.bk]||[.5,.5,.3],q=qAxis(0,1,0,f.yaw||0,{x:0,y:0,z:0,w:1}),q2={x:0,y:0,z:0,w:1};qMul(H.q,q,q2);
  if(f.dead){const k=clamp((t-(f.deadAt||t))/.6,0,1);rel(f.x,(f.y||0)+K.h*.12*(1-k*.5),f.z,q2,K.r*2.2,K.h*.2,K.r*2.4);drawMesh(cube,MM,[c[0]*.4,c[1]*.4,c[2]*.4]);return}
  const sealed=f.off&&K.fixed,pulse=1+.06*Math.sin(t*(f.bk==='heart'?3.2:2)+f.ph),bob=f.mv?.05*Math.abs(Math.sin(t*9+f.ph)):0,lean=f.bite&&t-f.bite<.25?.2:0;
  if(K.fixed){rel(f.x,(f.y||0)+K.h/2,f.z,q2,K.r*2*pulse,K.h*pulse,K.r*2*pulse);drawMesh(cube,MM,sealed?[c[0]*.55,c[1]*.5,c[2]*.5]:c,sealed?null:[c[0]*.4,c[1]*.25,c[2]*.2]);return}
  const sn=Math.sin(f.yaw||0),cs=Math.cos(f.yaw||0);rel(f.x,(f.y||0)+K.h*.45+bob,f.z,q2,K.r*1.6,K.h*.7,K.r*2.2);drawMesh(cube,MM,c);
  rel(f.x+sn*(K.r*1.1+lean),(f.y||0)+K.h*.72+bob,f.z+cs*(K.r*1.1+lean),q2,K.r*.9,K.h*.3,K.r*.8);drawMesh(cube,MM,[c[0]*.7,c[1]*.75,c[2]*.6],f.bk==='spitter'?[.3,.6,.1]:null);
  for(const s of[-1,1]){rel(f.x+cs*s*K.r*.9,(f.y||0)+K.h*.2,f.z-sn*s*K.r*.9,q2,K.r*.25,K.h*.4,K.r*.25);drawMesh(cube,MM,[c[0]*.6,c[1]*.6,c[2]*.5])}}
function qbDraw(H,rel,t){const B=H.bd;if(!B)return;const cube=htUnit('cube'),X=B.qb;
  if(QB_ART&&QB_ART.draw)try{if(QB_ART.draw(H,rel,t))return}catch(e){lrErr(e)}
  for(const f of B.foes)if(f.bk&&!f.zz)qbDrawFoe(H,rel,f,t,cube);
  if(!X||!X.R)return;const R=X.R;
  // her body across the far end, and her ribs
  rel(X.cx,1.7,R.z0+5,H.q,18,3.4,6);drawMesh(cube,MM,[.28,.2,.26]);rel(X.cx,5.5,R.z0+4,H.q,12,4.5,5);drawMesh(cube,MM,[.36,.24,.3]);
  for(const b of H.Pl.qbRibs||[]){const K=QB.boss.ribs,n=8;for(let i=0;i<n;i++){const z=b.z0+(i+.5)*(b.z1-b.z0)/n,y=qbRibY(b,z);if(y<=.02)continue;rel(b.x,y/2,z,H.q,b.w,y,(b.z1-b.z0)/n+.02);drawMesh(cube,MM,[.45,.36,.3])}}
  G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  for(const p of X.pools){const on=t>=p.at,k=on?1:.4+.4*Math.sin(t*14);rel(p.x,.03,p.z,H.q,p.r*2,.04,p.r*2);drawMesh(cube,MM,[.1,.25,.04],[.15*k,.4*k,.05*k],k)}
  if(X.flood>0){rel(X.cx,X.flood*QB.boss.flood.y*.9,(R.z0+R.z1)/2,H.q,R.x1-R.x0,.04,R.z1-R.z0);drawMesh(cube,MM,[.06,.16,.03],[.1,.25,.04],.7)}
  G.disable(G.BLEND);G.depthMask(true)}
{const d=BD_SHIP.def,o=d.live;d.live=function(H,rel,t){const r=o.apply(this,arguments);try{if(qbIs(H))qbDraw(H,rel,t)}catch(e){lrErr(e)}return r}}
{const d=BD_SHIP.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o.apply(this,arguments);try{const X=qbIs(H)&&H.bd&&H.bd.qb;if(X&&X.ph&&!H.panel){const f=X.heart,K=QB.k.heart,w=320;c.textAlign='center';c.font=`700 13px ${SF}`;c.fillStyle='#c8ff7a';
  c.fillText(`THE BROOD QUEEN · phase ${X.ph} of 3`,VW/2,148);c.fillStyle='rgba(8,10,16,.7)';c.fillRect(VW/2-w/2-2,154,w+4,12);c.fillStyle=X.ph<3?'#6a5a40':'#e0405a';c.fillRect(VW/2-w/2,156,w*clamp(f.hp/K.hp,0,1),8);
  if(X.flood>.5&&(H.y||0)<QB.boss.flood.y&&bdRoomAt(H,H.x,H.z)==='throne'){c.fillStyle=(W.t*3%1)<.5?'#c8ff7a':'#8fd04a';c.fillText('IN THE ACID: get up on a rib',VW/2,184)}}}catch(e){lrErr(e)}return r}}
// ---- her death on foot: the Brood wither galaxy-wide and the hive sleeps
function qbWither(){const hive=dvqHive(),hs=S.sectors[hive];let ships=0,nodes=0;
  // in an open system every Brood ship dies where it is, as if shot down (its kit falls as a crate and wreckage)
  for(const sid in WORLDS)inW(WORLDS[sid],()=>{for(const e of W.ents.slice())if(e.alive&&e.side==='brood'&&e.role!=='limpet'&&e.st&&!e.isPlayer){try{killShip(e,'brood');ships++}catch(x){console.error(x)}}});
  for(const t of(S.frigates||[]).slice())if(t.side==='brood'&&!t.queen&&!t.chrys){killFrigateToken(t,'as the Brood withered');ships++}
  for(const M of[S.gar||{},S.mrs||{}])for(const key in M){const ro=M[key];if(!ro||ro.f!=='brood')continue;const s=S.sectors[ro.sid]||hs;for(const m of ro.m){if(s)toDebris(s,m.load||{});m.load={};ships++}ro.m=[]}
  for(const R of bloomNodes()){try{razeStation(R.sid,'starve');nodes++}catch(x){console.error(x)}}
  qbSweep();return{ships,nodes}}
// the Brood's stores fall as wreckage at the hive
function qbSweep(){const hs=S.sectors[dvqHive()];if(!hs)return;const L=[S.econ.stock.brood,S.econ.fleet.brood];if(S.surge&&S.surge.store)L.push(S.surge.store);
  {const R=S.stations[dvqHive()];if(R){if(R.store)L.push(R.store);if(R.fort)L.push(R.fort)}}for(const s of L)if(s&&Object.keys(s).length){toDebris(hs,s);for(const k in s)delete s[k]}}
function qbWin(pids){const D=S.dev;if(!D||D.st!=='queen')return false;const t=qvTok('queen');let done=false;
  if(t&&t.live&&WORLDS[t.sector])inW(WORLDS[t.sector],()=>{const e=frigEnt(t);if(e){qvKill(e);done=true}});
  if(!done){if(t)qvRemove(t);dvqDie()}
  const w=qbWither(),hive=dvqHive(),dur=QB.dorm[0]+Math.random()*(QB.dorm[1]-QB.dorm[0]);S.brDorm={T0:Math.round(S.T),until:Math.round(S.T+dur),by:pids.slice()};
  const names=[];for(const pid of pids){const P=S.pilots&&S.pilots[pid]||(pid===pkeyOf(S.player)?S.player:null);if(!P)continue;names.push(P.name||'a pilot');try{pxEarn(P,'queenslayer')}catch(e){}
    if(typeof PERSIST==='object'&&PERSIST.srv&&!(MP.server&&pid===NET.me)){const R=PERSIST.srv.rec,r=R[pid]=R[pid]||{leg:{lvl:0,pts:0},name:P.name};r.leg=r.leg||{lvl:0,pts:0};r.leg.pts=(r.leg.pts||0)+QB.legend;try{r.leg.lvl=legLevel(r.leg.pts)}catch(e){}(r.slay=r.slay||[]).push(Math.round(S.T));feedTo(pid,`You earned ${QB.legend} Legend points for the Queen (${r.leg.pts} in all).`,'good')}}
  if(S.dev)dvqEnd(`the Brood Queen was killed on foot in her own throne chamber by ${names.join(', ')||'a boarding party'}`);
  if(!STRAT_SIM())allFeed(`👑 The Brood wither: ${w.ships} Brood ships and ${w.nodes} Bloom Node${w.nodes===1?'':'s'} die with their Queen. ${DEF[hive].name} lies dormant for ${Math.round(dur/86400)} days.`,'good');
  try{chron&&chron(`${names.join(', ')||'A boarding party'} killed the Brood Queen on foot. The Brood withered.`,'',['brood'])}catch(e){}return true}
// dormant: the hive cannot be razed and nothing collects in the Brood's stores; it wakes with FM.brood grazers
{const o=razeStation;razeStation=function(sid,by){if(S&&S.brDorm&&sid===dvqHive())return;return o.apply(this,arguments)}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const Z=S&&S.brDorm;if(Z&&!NET.cl&&!S.training){if(S.T>=Z.until){delete S.brDorm;const R=S.stations[dvqHive()];if(R){const n0=FM.n;FM.n=FM.brood;try{fmSeed(R)}finally{FM.n=n0}}
  if(!STRAT_SIM())allFeed(`The Brood stir again at ${DEF[dvqHive()].name}: the hive wakes and its first grazers go out.`,'bad')}else if(!(Z.sw>S.T-5)){Z.sw=S.T;qbSweep()}}}catch(e){console.error(e)}return r},'930_queenboard');
