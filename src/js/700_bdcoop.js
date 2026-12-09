//@src 700_bdcoop.js
// ============================================================ STEP 4 STAGE 5: co-op boarding squads (6 Dec 2026)
// In a shared galaxy the HOST boards (an Assault Bay at a crippled capital ship's hull, a station or depot with its shields
// down, or a corvette's troop bay hatch) and the guests in the same system JOIN: at the same hull, F brings up the choice and
// 2 goes aboard. Host-authoritative: the host's game runs the whole fight (the garrison, every soldier, the doors); each
// guest walks their own body in a copy of the same interior (the same layout from the same seed) and sends where they stand,
// where they aim and when they fire, a grenade thrown or a medkit used; the host shoots for them (their own weapon, upgrades
// and armour from their own loadout), hurts them, and sends back what everyone is doing about eight times a second.
//  - Each pilot's companies are their own: a guest brings theirs (their Assault Bay's, P.troops) and their soldiers come
//    aboard four at a time as the host's do (they take the host's squad orders); a soldier of theirs lost is a quarter of one
//    of THEIR companies, and what is left of them goes home to them.
//  - Each pilot keeps their own loot: their kit comes out of their own stock and what they use is gone from it; their armour
//    wears; the prize (keep or scuttle, or a station for the sworn power) is the host's call and the host's, as the one who
//    takes the helm.
//  - The host works the doors, the hacks, the squad orders and the drone; a guest fights, throws grenades, uses medkits and
//    can fall back down the tube (their companies with them). A guest who goes down stays down until it ends: carried out if it
//    is won; if the host goes down and the companies lose, a guest's companies are lost and a downed guest pays the ransom.
const BDC={snap:.12,up:.1,co:3,joinR:1200,lerp:12,drop:12};
const BDC_ACT=['ready','crouch','walk','aimfire','idle','die','blinded','stagger','knockdown','getup','lower','raise','aim'];
function bdcR(v,k){k=k||10;return Math.round(v*k)/k}
// ---- the host: who is aboard with you
function bdcFrom(c){return c&&S.pilots&&S.pilots[c.pid]}
// a stand-in for a guest's body, so the fight's own code (shooting, throwing, being hurt, a medkit) works on it unchanged
function bdcProxy(H,m){const Hm=Object.create(H);Hm.x=m.x;Hm.z=m.z;Hm.y=bdFY(H,m.x,m.z,m.y||0);Hm.yaw=m.yaw;Hm.pitch=m.pitch;Hm.ex=m.ex||0;Hm.ez=m.ez||0;Hm.ey=m.ey||0;Hm.roll=0;Hm.keys={};Hm.panel=null;Hm.room=bdRoomAt(H,m.x,m.z)||H.room;Hm.bd=m.B;
  const B=m.B,HB=H.bd;B.foes=HB.foes;B.fx=HB.fx;B.allies=HB.allies;B.nades=HB.nades;B.clouds=HB.clouds;B.alarm=HB.alarm;B.mates=null;return Hm}
function bdcQuiet(fn){const o=MUTE;MUTE=true;try{return fn()}finally{MUTE=o}}
function bdcJoin(c,m){const H=LR,pid=c.pid,P=bdcFrom(c),no=s=>send(c.L,{t:'bdno',m:s});if(!P)return;
  if(!H||!H.bd||!H.mis||!H.mis.real||!W.bdOn||H.bd.down)return no('The host is not aboard anything just now.');
  const X=W.bdOn,same=X.st.sid?m.sid===X.st.sid:X.st.tok!=null&&m.tok===X.st.tok;if(!same)return no('The host is boarding something else.');
  if(P.sector!==W.sid||P.docked)return no('Come alongside first.');H.bd.mates=H.bd.mates||{};if(H.bd.mates[pid])return;
  const n=Math.max(0,P.troops|0);P.troops=0;
  // the guest's body: their own weapon, armour and utility items, their supplies out of their own stock (their grenade type)
  const gs=BRD.gren.order.includes(m.gsel)?m.gsel:'frag',og=bdGrenPick;let B2=null;bdGrenPick=()=>gs;
  try{const Hm=Object.create(H);runAs(pid,()=>{B2=bdNew(Hm)})}finally{bdGrenPick=og}B2.drone=null;B2.dst=[];
  const sp=H.Pl.spawn,k=Object.keys(H.bd.mates).length+1,x=sp[0]+(k%2?1.4:-1.4),z=sp[1]+.2;let col=[.6,.7,.8];try{col=hexRGB(coCol(pid))}catch(e){}
  const L=iwLivery('ally','pilot',1,col);L.A=mixC(col,[.45,.47,.52],.3);L.B=scaleC(col,.6);
  const nn={x,z,y:0,yaw:Math.PI,name:String(P.name||'pilot'),sub:'with you',sp:1,ph:k*2.1,fig:{L,act:'ready',sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:k,sit:false}};
  const M={pid,mate:1,name:nn.name,x,z,y:0,yaw:Math.PI,pitch:0,crouch:0,ex:0,ez:0,ey:0,B:B2,A:n,n0:n,dead:false,down:false,nn,n:nn,lastU:W.t,lastShot:-9,fxq:[],evq:[],seen:{},coT:0,c};
  H.bd.mates[pid]=M;H.guests=(H.guests||[]).concat([nn]);
  if(n>0)bdcSquad(H,M,Math.min(BRD.co.size,Math.round(n*BRD.co.size+1e-6)));
  const Mi=H.mis;send(c.L,{t:'bdin',M:{kind:Mi.kind,lvl:Mi.lvl||0,name:Mi.name,owner:Mi.owner,tier:Mi.tier||0,seed:Mi.seed!=null?Mi.seed:(Mi.st&&Mi.st.seed)},tgt:{tok:X.st.tok,sid:X.st.sid},n,x,z,host:S.player.name||MP.name});
  bdSay(H.bd,`${nn.name} is aboard with you${n?` with ${n} compan${n===1?'y':'ies'}`:''}`);bdSnd('order')}
// a guest's soldiers: the host's squad code, marked as theirs
function bdcSquad(H,M,n){const B=H.bd,i0=B.allies.length;bdSquad(H,n,true);for(let i=i0;i<B.allies.length;i++){const a=B.allies[i];a.pid=M.pid;a.sq=-1;try{const col=hexRGB(coCol(M.pid));a.n.fig.L=iwLivery('ally','pilot',i%2?2:0,col)}catch(e){}}}
// a guest's companies, settled when they leave or it ends: what is left goes home to them; their kit spent, their armour worn
function bdcSettle(H,M,lost,how){const P=S.pilots[M.pid];if(!P||M.done)return;M.done=1;const left=lost?0:Math.max(0,Math.floor(M.A+1e-9));
  runAs(M.pid,()=>{try{const F=bdFoot();if(M.B.armorMax)F.ac[M.B.arm]=clamp(M.B.armor/M.B.armorMax,0,1);bdSpent(M.B)}catch(e){lrErr(e)}let cap=left;try{cap=Math.min(pwCap(),left)}catch(e){}P.troops=Math.max(P.troops|0,cap)});
  let paid=0;if(lost&&M.down){const to=S.econ.treasury[H.mis.owner]!==undefined?H.mis.owner:'neutral';runAs(M.pid,()=>{paid=transfer('player',to,Math.min(BRD.ransom,Math.floor(S.player.credits)))})}
  const msg=how==='win'?`The boarding of ${H.mis.name} is won: ${left} of your ${M.n0} compan${M.n0===1?'y':'ies'} came home.`:how==='leave'?`You fell back from ${H.mis.name}: ${left} of your ${M.n0} compan${M.n0===1?'y':'ies'} came home.`:lost?`The boarding of ${H.mis.name} failed: your companies were lost.${M.down?` You were put back aboard your ship for ${fmt(paid)} cr.`:''}`:`The boarding of ${H.mis.name} is over: ${left} of your ${M.n0} compan${M.n0===1?'y':'ies'} came home.`;
  try{send(M.c.L,{t:'bdend',res:how,left,msg})}catch(e){}}
function bdcRemove(H,M){const B=H.bd;for(const a of B.allies)if(a.pid===M.pid&&!a.dead){a.dead=true;a.gone=true;const i=H.Pl.npc.indexOf(a.n);if(i>=0)H.Pl.npc.splice(i,1)}B.allies=B.allies.filter(a=>!a.gone);H.guests=(H.guests||[]).filter(n=>n!==M.nn);delete B.mates[M.pid]}
// ---- the host hears a guest
{const o=hostRecv;hostRecv=function(L,m){try{if(m&&(m.t==='bdjoin'||m.t==='bdu'||m.t==='bdleave')){const c=MP.cl[L.peer];if(!c||!c.ready)return;
      if(m.t==='bdjoin'){bdcJoin(c,m);return}const H=LR,M=H&&H.bd&&H.bd.mates&&H.bd.mates[c.pid];if(!M)return;
      if(m.t==='bdleave'){bdcSettle(H,M,false,'leave');bdcRemove(H,M);bdSay(H.bd,`${M.name} fell back down the tube`);return}
      bdcInput(H,M,m);return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
function bdcInput(H,M,m){const t=W.t;M.lastU=t;if(M.down)return;const ok=(x,z)=>typeof x==='number'&&typeof z==='number'&&isFinite(x)&&isFinite(z)&&!!lrFloorAt(H.Pl,x,z,bdFY0(H,x,z));
  if(ok(m.x,m.z)){M.x=m.x;M.z=m.z}if(typeof m.yaw==='number')M.yaw=m.yaw;if(typeof m.pitch==='number')M.pitch=clamp(m.pitch,-1.5,1.5);M.crouch=m.cr?1:0;
  {const ln=clamp(+m.ln||0,-1,1),rx=-Math.cos(M.yaw),rz=Math.sin(M.yaw);M.ex=rx*ln*BRD.leanX;M.ez=rz*ln*BRD.leanX;M.ey=M.crouch*BRD.crouchEye}
  M.B.wpn=BRD.wpn[M.B.wpn]?M.B.wpn:'carbine';M.B.hol=!!m.hol;
  // shots: the host fires them from the guest's eye along the guest's aim (their weapon), no faster than it can fire
  const W0=bdW(M.B);for(const s of(Array.isArray(m.s)?m.s:[]).slice(0,6)){M.rx=(M.rx||0)+1;M.tok=Math.min(3,(M.tok==null?2:M.tok)+(t-(M.tokT||t))*W0.rof*1.4);M.tokT=t;if(M.tok<1)continue;M.tok--;M.lastShot=t;M.fired=(M.fired||0)+1;M.yaw=+s[0]||M.yaw;M.pitch=+s[1]||M.pitch;const Hm=bdcProxy(H,M),n0=H.bd.fx.length;
    bdcQuiet(()=>{M.B.heat=0;M.B.lock=0;bdShoot(Hm)});M.B.heat=0;M.B.lock=0;for(let i=n0;i<H.bd.fx.length;i++){const q=H.bd.fx[i];q.me=0;q.src=M;q.nn=M.nn;q.sh=1.45-M.crouch*.6;q.pid=M.pid}
    bdSnd('allyFire',bdVol(M.x,M.z));if(M.B.drop){H.bd.drop=M.B.drop;M.B.drop=null}}
  if(m.med){const Hm=bdcProxy(H,M);bdcQuiet(()=>bdMed(Hm))}
  if(m.nade&&BRD.gren.order.includes(m.nade.k)&&M.B.gren[m.nade.k]>0){M.yaw=+m.nade.yaw||M.yaw;M.pitch=+m.nade.pitch||M.pitch;M.B.gsel=m.nade.k;M.B.cook=clamp(+m.nade.cook||0,0,BRD.gren.fuse-.05);const Hm=bdcProxy(H,M);bdcQuiet(()=>bdThrow(Hm));bdSnd('nade',bdVol(M.x,M.z))}}
// a guest's body is hurt by the fight's own rules (their shield, their armour, their health)
{const o=bdHurtAlly;bdHurtAlly=function(H,a,dmg){if(a&&a.mate){bdcHurt(H,a,dmg);return}
    if(a&&a.pid&&H.bd&&H.bd.mates){const B=H.bd,A0=B.A,was=a.dead;o.apply(this,arguments);if(!was&&a.dead){B.A=A0;const M=B.mates[a.pid];if(M)M.A=Math.max(0,M.A-1/BRD.co.size)}return}
    return o.apply(this,arguments)}}
function bdcHurt(H,M,dmg){if(M.down)return;const Hm=bdcProxy(H,M);bdcQuiet(()=>bdHurtMe(Hm,dmg));M.hurtT=W.t;if(M.nn.fig)M.nn.fig.flinch=W.t;bdSnd('hit',bdVol(M.x,M.z));
  if(M.B.down){M.down=true;M.dead=true;M.deadT=W.t;bdDie(M,H);bdSay(H.bd,`${M.name} is down`)}}
// the host's tick: guests' bodies, their medkits and shields, their next company, the key, and what goes out to them
function bdcHostTick(H,dt){const B=H.bd,t=W.t;if(!B||!B.mates)return;
  // what happened since last time, queued for every guest: beams fired (not their own), blasts, the host's messages
  for(const q of B.fx)if(!q.cgS){q.cgS=1;const a=bdBeamFrom(H,q),b=q.b;if(!a||!b)continue;const row=[bdcR(a[0]),bdcR(a[1]),bdcR(a[2]),bdcR(b[0]),bdcR(b[1]),bdcR(b[2]),Math.round((q.c||[1,1,1])[0]*9),Math.round((q.c||[1,1,1])[1]*9),Math.round((q.c||[1,1,1])[2]*9),q.src&&q.src.k?(q.src.k==='robot'?2:1):0];for(const M of bdMates(B))if(q.pid!==M.pid)M.fxq.push(row)}
  for(const N of B.nades)if(N.done&&!N.cgS){N.cgS=1;for(const M of bdMates(B))M.evq.push(['b',N.k,bdcR(N.x),bdcR(N.z)])}
  if(B.msg&&B.msgT!==B.cgMsgT){B.cgMsgT=B.msgT;for(const M of bdMates(B))M.evq.push(['m',B.msg])}
  for(const M of bdMates(B)){const MB=M.B;
    if(t-M.lastU>BDC.drop){bdcSettle(H,M,false,'leave');bdcRemove(H,M);bdSay(B,`${M.name} lost the link: their companies fell back`);continue}
    if(!M.down){if(MB.medT>0){MB.medT-=dt;if(MB.medT<=0){MB.medT=0;MB.hp=Math.min(BRD.hp,MB.hp+BRD.medHeal)}}const sm=MB.shieldMax||0;if(t-MB.lastHurt>BRD.shieldWait&&MB.shield<sm)MB.shield=Math.min(sm,MB.shield+BRD.shieldRegen*dt);
      if(B.drop&&Math.hypot(B.drop.x-M.x,B.drop.z-M.z)<1.6){B.drop=null;B.key=true;bdSnd('pickup');bdSay(B,`${M.name} has the officer's key`)}}
    // the figure the host sees
    {const n=M.nn;n.x=M.x;n.z=M.z;n.yaw=M.yaw;if(n.fig&&!M.down){const mv=Math.hypot(M.x-(M.px==null?M.x:M.px),M.z-(M.pz==null?M.z:M.pz))>.02;n.fig.act=M.crouch?'crouch':mv?'walk':'aimfire';n.fig.aimP=M.pitch}M.px=M.x;M.pz=M.z}
    // their next company, when all four of theirs aboard have fallen
    {const live=B.allies.some(a=>!a.dead&&a.pid===M.pid),n=Math.min(BRD.co.size,Math.round(M.A*BRD.co.size+1e-6));if(!live&&n>0){if(!M.coT)M.coT=t+BRD.co.nextT;else if(t>=M.coT){M.coT=0;bdcSquad(H,M,n);bdSay(B,`${M.name}'s next company is aboard`)}}else M.coT=0}
    if(t>=(M.snapT||0)){M.snapT=t+BDC.snap;try{send(M.c.L,bdcSnap(H,M),true)}catch(e){}}}}
// what a guest is sent: everyone's place, the doors, the fight's state, their own body, and what happened since
function bdcSnap(H,M){const B=H.bd,ac=n=>{const a=n&&n.fig&&n.fig.act||n&&n.act||'ready',i=BDC_ACT.indexOf(a);return i<0?0:i};
  const f=B.foes.map(f=>[bdcR(f.x),bdcR(f.z),bdcR(f.yaw,100),f.dead?1:0,f.off?1:0,f.crouch>.5?1:0,ac(f.n),f.k==='robot'?1:0,f.key?1:0,Math.round(clamp(f.hp/(f.k==='robot'?BRD.r.hp:BRD.g.hp),0,1)*20),f.room,bdcR(f.h||1.8)]);
  const a=B.allies.map(a=>[bdcR(a.x),bdcR(a.z),bdcR(a.yaw||0,100),a.dead?1:0,a.crouch?1:0,ac(a.n),a.pid===M.pid?1:0]);
  const pl=[[NET.me,S.player.name||MP.name,bdcR(H.x),bdcR(H.z),bdcR(H.yaw,100),B.crouch>.5?1:0,B.down?1:0]];for(const o of bdMates(B))if(o!==M)pl.push([o.pid,o.name,bdcR(o.x),bdcR(o.z),bdcR(o.yaw,100),o.crouch?1:0,o.down?1:0]);
  const MB=M.B,out={t:'bds',f,a,pl,g:Object.keys(H.gates).map(k=>[k,H.gates[k].open?1:0,H.gates[k].sealed?1:0]),al:B.alarm?1:0,k:B.key?1:0,G:bdcR(B.G,100),G0:bdcR(B.G0,100),HA:bdcR(B.A,100),ob:bdObjective(H),
    me:[bdcR(MB.hp),bdcR(MB.shield),bdcR(MB.armor),M.down?1:0,bdcR(M.A,100),MB.med|0,MB.kills|0,MB.gren[MB.gsel]|0],fx:M.fxq.splice(0,60),ev:M.evq.splice(0,20)};return out}
// ---- the host: a boarding ending settles every guest; the companies' exchange after you go down decides for theirs too
let BDC_END=null;
{const o=bdEnd;bdEnd=function(H,res,keep){try{if(H&&H.bd&&H.bd.mates&&Object.keys(H.bd.mates).length)BDC_END={H,res,mates:bdMates(H.bd)}}catch(e){}return o.apply(this,arguments)}}
{const o=bdBoardDone;bdBoardDone=function(out){const E=BDC_END;BDC_END=null;const r=o.apply(this,arguments);try{if(E){const lost=!!(W&&W.bdCell);for(const M of E.mates)bdcSettle(E.H,M,lost&&out.res==='down',out.res==='win'||out.res==='down'&&!lost?'win':out.res)}}catch(e){lrErr(e)}return r}}
// a guest's ship rides the hull with them, and nothing hurts it meanwhile
{const o=damageShip;damageShip=function(e){if(e&&e.rp&&NET.host&&LR&&LR.bd&&LR.bd.mates&&LR.bd.mates[e.rp])return;return o.apply(this,arguments)}}
// tell the guests in this system what the host is boarding (they join at its hull)
function bdcAnnounce(H,on){if(!NET.host)return;const X=W.bdOn,m=on&&X&&H&&H.mis?{t:'bdco',on:1,tok:X.st.tok,sid:X.st.sid,sec:W.sid,name:H.mis.name,host:S.player.name||MP.name}:{t:'bdco',on:0};for(const c of readyCl()){const P=S.pilots[c.pid];if(!on||P&&P.sector===W.sid)send(c.L,m)}}
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){if(H.mirror)return;const r=o.apply(this,arguments);try{if(NET.host&&H.mis&&H.mis.real&&!H.mirror){if(W.t>(H.cgCo||0)){H.cgCo=W.t+BDC.co;bdcAnnounce(H,true)}bdcHostTick(H,dt)}}catch(e){lrErr(e)}return r}}
{const o=lrLeave;lrLeave=function(){const H=LR;try{if(NET.host&&H&&H.mis&&H.mis.real&&!H.mirror){bdcAnnounce(H,false);
      // left some other way than its own end (the hull lost, a load): the guests fall back with their companies
      if(!BDC_END&&H.bd)for(const M of bdMates(H.bd))bdcSettle(H,M,false,'retreat')}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// the host's line: who is aboard with you
{const d=BD_SHIP.def,o=d.bdHud;d.bdHud=function(H,c,SF){if(H.mirror)return bdcHud(H,c,SF);const r=o.apply(this,arguments);try{const L=bdMates(H.bd);if(L.length){c.textAlign='center';c.font=`600 12px ${SF}`;c.fillStyle='#9fe8ff';c.fillText('WITH YOU: '+L.map(M=>`${M.name}${M.down?' (down)':` ${Math.round(M.B.hp)}`} · ${+M.A.toFixed(2)} co.`).join('   ·   '),VW/2,146)}}catch(e){}return r}}

// ============================================================ the guest
// joining: at the hull of what the host is boarding, F brings up the choice; 2 goes aboard
function bdcTgtLocal(on){if(!on||!W)return null;if(on.sid){const E=W.stationEnt;return E&&E.rec&&E.rec.sid===on.sid?E:null}
  for(const e of W.ents)if(e.alive&&e.role==='frigate'&&(e.tokId===on.tok||e.tok&&e.tok.id===on.tok))return e;const P=W.pup||{};for(const k in P){const e=P[k];if(e.alive&&e.role==='frigate'&&e.tokId===on.tok)return e}return null}
function bdcCanJoin(){const on=MP.bdco,p=W&&W.player,P=S&&S.player;if(!NET.cl||!on||!on.on||!p||!P||P.docked||W.dead||LR||on.sec!==W.sid)return null;const e=bdcTgtLocal(on);if(!e)return null;const r=e.st?e.st.radius:e.r||120;return d3(e,p)-r<BDC.joinR?e:null}
{const o=asbKey;asbKey=function(){try{if(NET.cl&&W){if(W.bdAsk&&W.bdAsk.coop)return bdAskPick('send');const e=bdcCanJoin();if(e){W.bdAsk={e,t0:W.t,coop:1};SFX.ping&&SFX.ping();return true}}}catch(err){lrErr(err)}return o.apply(this,arguments)}}
// the F key in a shared galaxy (the Assault Bay's own key handler is the host's only)
addEventListener('keydown',e=>{try{if(e.repeat||!NET.cl||!S||!W||!W.player||LR)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;if(!$('dock').hidden)return;
  if(e.code!==keyPh('act')||W.bdAsk)return;if(bdcCanJoin()&&asbKey()){e.preventDefault();e.stopImmediatePropagation()}}catch(err){lrErr(err)}},true);
{const o=bdAskTgt;bdAskTgt=function(A){if(A&&A.coop){const e=bdcCanJoin();return e&&e===A.e?{k:'coop',e}:null}return o.apply(this,arguments)}}
{const o=bdAskPick;bdAskPick=function(k){const A=W&&W.bdAsk;if(A&&A.coop){W.bdAsk=null;if(k==='cancel'){flash('Boarding called off.');return true}if(!bdAskTgt(A)){flash('Out of reach: close on her hull again.',true);return true}
    if(k!=='go'){flash(`${(MP.bdco&&MP.bdco.host)||'The host'} leads this boarding: 2 goes aboard with them.`,true);return true}const on=MP.bdco;netSend({t:'bdjoin',tok:on.tok,sid:on.sid,gsel:bdGrenPick()});flash('Going across…');return true}return o.apply(this,arguments)}}
// the choice's words for a guest
{const o=drawOverlay;drawOverlay=function(){const A=W&&W.bdAsk;if(A&&A.coop&&S&&!LR){const r=o.apply(this,arguments);try{const c=octx,w=560,x=VW/2-w/2,y=264;c.save();c.fillStyle='rgba(8,10,16,.9)';c.fillRect(x,y-40,w,80);c.textAlign='center';c.font='700 14px "JetBrains Mono",monospace';c.fillStyle='#ffd9a0';c.fillText(`BOARD ${bdTgtName(A.e).toUpperCase()} WITH ${String((MP.bdco&&MP.bdco.host)||'the host').toUpperCase()}`,VW/2,y-14);c.font='600 13px "JetBrains Mono",monospace';c.fillStyle='#9fe8ff';c.fillText(`[2] joins ${(MP.bdco&&MP.bdco.host)||'the host'} aboard with your ${S.player.troops|0} compan${(S.player.troops|0)===1?'y':'ies'} · Esc calls it off`,VW/2,y+16);c.restore()}catch(e){}return r}return o.apply(this,arguments)}}
// the host's word: aboard (a copy of the same interior), what everyone is doing, and the end
{const o=clientRecv;clientRecv=function(m){try{if(m&&typeof m.t==='string'&&m.t.startsWith('bd')){
      if(m.t==='bdco'){MP.bdco=m.on?m:null;if(m.on&&!(MP.bdcoT>performance.now())&&S&&S.player&&!S.player.docked&&!LR){MP.bdcoT=performance.now()+60000;feed(`⚔ ${m.host} is boarding ${m.name}: close on her hull and press ${kb('mine')} to go aboard with them.`,'warn')}return}
      if(m.t==='bdno'){flash(m.m,true);return}
      if(m.t==='bdin'){bdcEnter(m);return}
      if(m.t==='bds'){const H=LR;if(H&&H.mirror)bdcApply(H,m);return}
      if(m.t==='bdend'){bdcEnd(m);return}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
function bdcEnter(m){const e=bdcTgtLocal({tok:m.tgt.tok,sid:m.tgt.sid}),p=W&&W.player;if(!e||!p||LR){netSend({t:'bdleave'});return}
  const P=S.player;W.bdAsk=null;W.bdOn={e,st:{tok:m.tgt.tok,sid:m.tgt.sid,n:m.n,A:m.n,G:0},off:{x:p.x-e.x,y:p.y-e.y,z:p.z-e.z},coop:1};W.tgt=null;
  const mis={coop:1,kind:m.M.kind,lvl:m.M.lvl,owner:m.M.owner,name:m.M.name,tier:m.M.tier,seed:m.M.seed,A:m.n,G:0,host:m.host,alive:()=>!!(W&&W.bdOn&&W.bdOn.coop&&NET.cl&&MP.host),done:()=>{}};
  const q=e.q||{x:0,y:0,z:0,w:1};let r='x';try{r=iwEnter(BD_SHIP,{dk:'board',O:{x:e.x,y:e.y+BD_UP,z:e.z},q:{x:q.x,y:q.y,z:q.z,w:q.w},sid:W.sid,x:{mis,mirror:true,cg:{t:0,shots:[],fig:{},pl:{},start:[m.x,m.z]}},hello:`Aboard ${m.M.name} with ${m.host}${m.n?` and your ${m.n} compan${m.n===1?'y':'ies'}`:''}. ${m.host} leads: the doors, the hacks and the squad orders are theirs; you fight.`})}catch(err){lrErr(err);LR=null}
  if(r!==''||!LR){W.bdOn=null;netSend({t:'bdleave'});return}LR.x=m.x;LR.z=m.z}
function bdcEnd(m){const X=W&&W.bdOn;if(LR&&LR.mirror){try{lrLeave(true)}catch(e){lrErr(e)}}if(X&&X.coop){W.bdOn=null;try{bdPush(X.e)}catch(e){}}feed(m.msg||'The boarding is over.',m.res==='win'?'good':'warn')}
// the guest's copy: set up like the host's, but nobody in it thinks: the host's word moves them
{const d=BD_SHIP.def,o=d.tick;d.tick=function(H){if(!H.mirror)return o.apply(this,arguments);if(!H.bd){const M=H.mis,B=H.bd=bdNew(H);B.A=M.A;B.G=B.G0=1;B.clear={};B.trail=[];B.allies=[];B.drone=null;B.dst=[];B.sq=0;H.gates={};for(const D of H.Pl.doors)if(D.gate)H.gates[D.gate]={};H.guests=[]}bdTick(H)}}
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){if(H.mirror){if(s.retreat){netSend({t:'bdleave'});bdSay(H.bd,'Falling back…');return true}bdSay(H.bd,`${H.mis.host} works the doors and consoles`);return true}return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.onKey;d.onKey=function(H,c){if(H.mirror){const B=H.bd;if(c==='KeyH'){if(!B.down&&B.hp<BRD.hp&&(B.med>0))H.cg.med=1;return}if(c==='KeyR'||c==='KeyY'||c==='KeyF'||c==='Enter')return o.apply(this,arguments);
    if(c==='KeyJ'&&typeof wkJournalKey==='function'){wkJournalKey(H);return}
    if(/^(Digit|Numpad)[1-7]$/.test(c)||['Tab','KeyG','KeyN','KeyT','KeyZ','KeyB','KeyU'].includes(c)){bdSay(B,`${H.mis.host} leads: orders, doors and drones are theirs`);return}return}return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.onMouse;d.onMouse=function(H,b,dn){if(H.mirror&&b===2)return;return o.apply(this,arguments)}}
// your shots and throws go to the host (what you see of them is yours at once; what they hit is the host's word)
{const o=bdShoot;bdShoot=function(H){if(H&&H.mirror&&H.cg)H.cg.shots.push([bdcR(H.yaw,1000),bdcR(H.pitch,1000)]);return o.apply(this,arguments)}}
{const o=bdHurtFoe;bdHurtFoe=function(H,f,dmg){if(H&&H.mirror){if(f.n&&f.n.fig)f.n.fig.flinch=W.t;bdSnd(f.armor>0?'armor':'hit',bdVol(f.x,f.z));return}return o.apply(this,arguments)}}
{const o=bdThrow;bdThrow=function(H){if(H&&H.mirror){const B=H.bd,k=B.gsel,cook=Math.max(0,B.cook);B.cook=-1;if(B.down||!(B.gren[k]>0))return;B.gren[k]--;H.cg.nade={k,cook:bdcR(cook,100),yaw:bdcR(H.yaw,1000),pitch:bdcR(H.pitch,1000)};bdSnd('nade');return}return o.apply(this,arguments)}}
{const o=bdSword;bdSword=function(H){if(H&&H.mirror)return null;return o.apply(this,arguments)}}
function bdcMirrorFoe(H,i,r){const B=H.bd;let f=B.foes[i];if(f)return f;const room=r[10]||'';if(r[7]){const R0=BRD.r;f={x:r[0],z:r[1],y:0,yaw:r[2],hp:R0.hp,armor:R0.armor,r:R0.r,h:R0.h,dead:false,seen:false,alertT:1e9,nextShot:0,burst:0,k:'robot',room};B.foes[i]=f}
  else{f=bdGuard(H,r[0],r[1],r[2],{room});B.foes.pop();B.foes[i]=f;if(r[8])f.n.role='officer'}return f}
function bdcApply(H,m){const B=H.bd,t=W.t;H.cg.last=t;
  m.f.forEach((r,i)=>{const f=bdcMirrorFoe(H,i,r);f.tx=r[0];f.tz=r[1];f.yaw=r[2];const wasDead=f.dead;f.dead=!!r[3];f.off=!!r[4];f.crouch=r[5];f.key=r[8];if(r[11])f.h=r[11];f.hp=r[9]/20*(f.k==='robot'?BRD.r.hp:BRD.g.hp);if(f.dead&&!wasDead){f.deadT=t;BD_HIT=null;bdDie(f,H)}if(f.n){if(!f.dead&&f.n.fig)f.n.fig.act=BDC_ACT[r[6]]||'ready';f.n.yaw=f.yaw}});
  // the soldiers: yours (marked) and everyone else's
  m.a.forEach((r,i)=>{let a=B.allies[i];if(!a){bdSquad(H,1,false);a=B.allies[i]||B.allies[B.allies.length-1];a.x=r[0];a.z=r[1]}a.tx=r[0];a.tz=r[1];a.yaw=r[2];const was=a.dead;a.dead=!!r[3];a.crouch=r[4];a.mine=r[6];a.team=r[6]?0:1;if(a.dead&&!was){a.deadT=t;bdDie(a,H)}if(a.n&&!a.dead&&a.n.fig)a.n.fig.act=BDC_ACT[r[5]]||'ready'});
  // the other pilots: the host and the other guests, with their names over them
  const seen={};for(const r of m.pl){seen[r[0]]=1;let n=H.cg.pl[r[0]];if(!n){let col=[.6,.7,.8];try{col=hexRGB(coCol(r[0]))}catch(e){}const L=iwLivery('ally','pilot',1,col);n=H.cg.pl[r[0]]={x:r[2],z:r[3],y:0,yaw:r[4],name:r[1],sub:'',sp:1,ph:3,fig:{L,act:'ready',sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:3,sit:false}};H.guests.push(n)}n.tx=r[2];n.tz=r[3];n.yaw=r[4];n.sub=r[6]?'down':'';if(n.fig)n.fig.act=r[6]?'die':r[5]?'crouch':'aimfire'}
  for(const id in H.cg.pl)if(!seen[id]){H.guests=H.guests.filter(n=>n!==H.cg.pl[id]);delete H.cg.pl[id]}
  for(const[k,o,s]of m.g){const g=H.gates[k]||(H.gates[k]={});if(!!g.open!==!!o)bdSnd('door');g.open=!!o;g.sealed=!!s}
  B.alarm=!!m.al;B.key=!!m.k;B.G=m.G;B.G0=m.G0||1;H.cg.HA=m.HA;H.cg.ob=m.ob;
  {const[hp,sh,ar,down,A,med,kills,gn]=m.me;if(hp<B.hp-.5){B.hurt=t;B.lastHurt=t}B.hp=hp;B.shield=sh;B.armor=ar;if(down&&!B.down){B.down=true;B.downT=t;B.trig=false}B.A=A;B.med=med;B.kills=kills;if(B.gren[B.gsel]!==undefined&&!(B.cook>=0))B.gren[B.gsel]=gn}
  for(const r of m.fx){B.fx.push({a:[r[0],r[1],r[2]],b:[r[3],r[4],r[5]],t,c:[r[6]/9,r[7]/9,r[8]/9]});bdSnd(r[9]===2?'robotFire':r[9]===1?'foeFire':'allyFire',bdVol(r[0],r[2]))}
  for(const e of m.ev){if(e[0]==='m')bdSay(B,e[1]);else if(e[0]==='b'){const[,k,x,z]=e,d=Math.hypot(H.x-x,H.z-z);bdSnd(k==='flash'?'flashbang':k==='emp'?'emp':k==='gas'?'gas':'frag',bdVol(x,z));if(k==='flash'&&d<BRD.breach.stunR)B.blind=t+1.5;else if(k==='frag'&&d<BRD.blast.stagR){B.shoveT=t;B.shoveK=1-d/BRD.blast.stagR;B.shoveDir=Math.atan2(H.x-x,H.z-z)}}}}
// every frame: everyone eased toward where the host last put them; your place, aim and shots to the host ten times a second
function bdcMirrorTick(H,dt){const B=H.bd,t=W.t,k=Math.min(1,dt*BDC.lerp),ease=u=>{if(u.tx==null)return;u.x+=(u.tx-u.x)*k;u.z+=(u.tz-u.z)*k;if(u.n){u.n.x=u.x;u.n.z=u.z;u.n.yaw=u.yaw}};
  for(const f of B.foes)if(f)ease(f);for(const a of B.allies)ease(a);for(const id in H.cg.pl){const n=H.cg.pl[id];if(n.tx!=null){n.x+=(n.tx-n.x)*k;n.z+=(n.tz-n.z)*k}}
  B.fx=B.fx.filter(q=>t-q.t<BRD.beamT*2);
  if(t>=(H.cg.t||0)){H.cg.t=t+BDC.up;try{bdNadeTick(H)}catch(e){}const C=H.cg,o={t:'bdu',x:bdcR(H.x,100),z:bdcR(H.z,100),yaw:bdcR(H.yaw,1000),pitch:bdcR(H.pitch,1000),cr:B.crouch>.5?1:0,ln:bdcR(B.lean,10),hol:B.hol?1:0,s:C.shots.splice(0,6)};if(C.med){o.med=1;C.med=0}if(C.nade){o.nade=C.nade;C.nade=null}netSend(o,true)}
  if(H.cg.last&&t-H.cg.last>BDC.drop&&!H.cg.lost){H.cg.lost=1;bdSay(B,'Lost the link to the host')}if(H.cg.last&&t-H.cg.last>BDC.drop*2){H.cg.last=0;bdcEnd({res:'retreat',msg:'Lost the link to the host: you are back aboard your ship.'})}}
function bdcHud(H,c,SF){const B=H.bd,t=W.t,gn=B.foes.filter(f=>f&&f.k!=='robot'&&!f.dead).length,my=B.allies.filter(a=>a.mine&&!a.dead).length;c.textAlign='center';c.font=`600 12px ${SF}`;c.fillStyle='rgba(236,228,207,.9)';
  c.fillText(`WITH ${String(H.mis.host||'the host').toUpperCase()} · YOUR COMPANIES ${+(+B.A).toFixed(2)} · ${my} OF YOURS ABOARD   ·   GARRISON ${gn} defender${gn===1?'':'s'} (${Math.round(B.G/Math.max(.01,B.G0)*100)}%)${B.key?'   ·   KEY':''}`,VW/2,92);
  c.font=`600 13px ${SF}`;c.fillStyle='#f0d28c';c.fillText(H.cg.ob||'',VW/2,110);if(B.alarm){c.fillStyle=(t*2%1)<.5?'#ff5d4f':'#ff9a8a';c.font=`700 13px ${SF}`;c.fillText('ALARM · doors sealed',VW/2,128)}
  c.textAlign='left';c.font=`500 11px ${SF}`;c.fillStyle='rgba(207,214,228,.8)';['You fight: the host leads the squads, the doors and the consoles','H medkit · V grenade · R cell · F at the tube: fall back'].forEach((l,i)=>c.fillText(l,28,150+i*14));
  if(t<(B.blind||0)){c.fillStyle=`rgba(255,255,255,${clamp((B.blind-t)/1.5,0,1)*.85})`;c.fillRect(0,0,VW,VH)}}
// a guest's locker changes reach the host (the pilot record is the host's)
{const o=bdLockerAct;bdLockerAct=function(arg){const r=o.apply(this,arguments);try{if(NET.cl)netSend({t:'act',act:'bdlo',arg:String(arg)})}catch(e){}return r}}
{DOCK_ACT.on(["bdlo"],o=>function(act,arg){if(act==='bdlo'){try{bdLockerAct(arg)}catch(e){lrErr(e)}dockErr='';return}return o.apply(this,arguments)},'700_bdcoop');}
