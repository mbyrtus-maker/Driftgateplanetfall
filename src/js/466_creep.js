//@src 466_creep.js
// ============================================================ Planetfall stage 5: the Brood and the Unbound on planets (24 Nov 2026)
// The design: "Brood need to bring down the gate and can then begin growing their creep." "Make it a smuggling mission to
// establish unbound lairs and hidden markets on planets. They do buy stolen goods and contraband and can be a source of
// expensive supplies for a planet." The doc: creep spreads about 3% of the surface per 10 minutes, twice as fast on jungle
// worlds; it destroys rigs it reaches and drives a colony's unrest up as it closes in; Med supplies demand doubles while creep
// is within reach.
//
// The Brood:
//  - When the Brood holds a planet's system it batters the gate; when it goes dark, creep takes root on the surface and spreads
//    from there, and Brood nests grow in it. Creep wrecks rigs it reaches, eats the biomass, doubles a colony's need for Med
//    Supplies when near and drives its unrest up; when it reaches the colony the Brood attacks the drop zones, and a colony the
//    Brood takes is consumed.
//  - Nests can be shot (they're marked on your HUD): each one destroyed burns back the creep. Without the Brood holding the
//    system and with no nests left, creep withers away.
// The Unbound:
//  - Unbound havens post a smuggling job: carry a Hidden Market Kit (contraband: the gate scan finds it unless masked, or the
//    gate is dark) to a planet with a colony, set down at least 2.5 km from the colony and press F.
//  - A hidden market buys contraband and stolen goods and sells supplies; when the colony runs short it buys from the hidden
//    market at two and a half times the price, which keeps a blockaded colony alive but drains its owner and raises unrest.
const CRP={siege:.006,grow:.0005,jungle:2,wither:.0015,nestHp:420,nestK:.05,nests:14,reach:1.15,unrest:.006,meds:2,raze:.85,
  hm:{pay:2200,minD:2500,buy:2.5,dockR:420,stock:{food:30,med:12,fcell:6},refill:.15}};
function crpOf(sid){const w=pwOf(sid);if(!w)return null;return w}
function crpR(w){return Math.sqrt(Math.max(0,w.creep||0))*PF.HALF*1.25}
function crpBroodHolds(sid){try{return sectorOwner(sid)==='brood'}catch(e){return false}}
function crpSeed(sid){const r=prRng(prHash('creep'+sid)),a=r()*TAU,d=2000+r()*5000;return{x:Math.cos(a)*d,z:Math.sin(a)*d}}
function crpIn(w,x,z,m){if(!(w.creep>0))return false;const s=w.cs;return hyp(x-s.x,z-s.z)<crpR(w)+(m||0)}
// nests: fixed spots in the creep, as many as it has grown
function crpNests(sid,w){if(!(w.creep>0))return[];const n=Math.min(CRP.nests,Math.ceil(w.creep*CRP.nests*2)),R=crpR(w),r=prRng(prHash('nest'+sid)),L=[];w.nk=w.nk||{};
  for(let i=0;i<n;i++){const a=r()*TAU,d=Math.sqrt(r())*R*.85,x=w.cs.x+Math.cos(a)*d,z=w.cs.z+Math.sin(a)*d;if(Math.abs(x)>PF.EDGE-300||Math.abs(z)>PF.EDGE-300)continue;if((w.nk[i]||0)>S.T)continue;L.push({i,x,z})}return L}
function crpTick(sid){const w=crpOf(sid);if(!w)return;const holds=crpBroodHolds(sid);
  if(holds&&!(w.creep>0)){if(!(w.dark>S.T)){w.hp=Math.max(0,w.hp-w.max*CRP.siege);if(w.hp<=0){w.dark=S.T+PW.dark;w.holder=null;feed(`⚠ The Brood brought the gate of ${PLANETS[sid].name} down. Creep is taking root on the surface.`,'warn');w.creep=.01;w.cs=crpSeed(sid)}}return}
  if(!(w.creep>0))return;const nests=crpNests(sid,w).length;
  if(holds||w.dark>S.T)w.creep=Math.min(1,w.creep+CRP.grow*(PLANETS[sid].type==='jungle'?CRP.jungle:1));
  else if(nests===0){w.creep=Math.max(0,w.creep-CRP.wither);if(w.creep<=0){w.creep=0;feed(`The creep on ${PLANETS[sid].name} has withered away.`,'good')}}
  // what the creep reaches
  for(const R of(S.rigs||[]).slice()){if(R.sid!==sid)continue;const s=prSiteOf(R);if(s&&crpIn(w,s.x,s.z)){const own=R.owner;prKill(R);if(own==='player'||S.player.sector===sid)feed(`The creep on ${PLANETS[sid].name} swallowed ${own==='player'?'your':sideName(own)+'\'s'} rig.`,own==='player'?'bad':'warn')}}
  const B=S.bio&&S.bio[sid];if(B&&B.amt>0){const n=Math.min(B.amt,Math.floor(w.creep*60));if(n>0){B.amt-=n;const D=S.drift=S.drift||{};D.bm=(D.bm||0)+n}}
  const c=coOf(sid);if(c){if(crpIn(w,c.x,c.z,CO_R[c.stage]*.5)){c.unrest=Math.min(1,c.unrest+CRP.unrest)}
    if(crpIn(w,c.x,c.z,CO_R[c.stage]*.2)&&w.cool<=S.T){const W2=w.war;if(!W2){pwStart(c,'brood','ground')}}}}
// the Brood's landing: troops from the creep; the creep doubles the colony's need for Med Supplies
{const o=pwLand;pwLand=function(c,w){if(w.war&&w.war.att==='brood'){w.war.tg=S.T;const n=Math.max(4,Math.round((w.creep||.1)*40));for(let i=0;i<n;i++)w.war.z[i%w.war.z.length].a+=1;return}return o.apply(this,arguments)}}
{const o=coRate;coRate=function(c,k){const r=o.apply(this,arguments);try{if(k==='med'){const w=S.pw&&S.pw[c.sid];if(w&&w.creep>0&&crpIn(w,c.x,c.z,CO_R[c.stage]*CRP.reach))return r*CRP.meds}}catch(e){}return r}}
// a colony the Brood takes is consumed: its people gone, its store left as wreckage
function crpRaze(c){const s=S.sectors[c.sid];toDebris(s,c.store);toDebris(s,c.kit||{});c.store={};c.kit={};S.cols=S.cols.filter(x=>x!==c);const L=CO_L[c.id];if(L&&L.mesh)try{G.deleteBuffer(L.mesh.buf)}catch(e){}delete CO_L[c.id];
  if(S.player.docked==='col'&&S.player.colId===c.id)undock();feed(`☠ The Brood consumed ${c.name} on ${PLANETS[c.sid].name}.`,c.owner==='player'?'bad':'warn')}
{const o=pwTick;pwTick=function(c){const w=S.pw&&S.pw[c.sid];if(w&&w.war&&w.war.att==='brood'&&w.war.ph==='ground'){const Z=w.war.z,own=Z.filter(z=>z.own==='a').length,need=Z.length<=2?Z.length:Z.length-1;
  // the Brood's ground war runs as any other; at the end a colony it takes is consumed
  o.apply(this,arguments);if(w.war==null&&coOf(c.sid)===c&&c.owner==='brood'){crpRaze(c)}return}return o.apply(this,arguments)}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.colV){S.pw=S.pw||{};for(const sid in PLANETS)crpTick(sid);hmTick()}}catch(e){console.error(e)}return r},'466_creep');}
// ---- on the surface: creep-tinted ground, nests to shoot
const CRP_T={};
{const o=pfCol;pfCol=function(ty,h,sl,w,x,z,s,sid){const r=o.apply(this,arguments);try{const T=CRP_T[sid];if(T&&r&&!(w&&h<0)&&ty!=='gas'){const d=hyp(x-T.x,z-T.z);if(d<T.R){const k=clamp((T.R-d)/400,0,1)*.8,n=pfVN(x/140,z/140,91);const C=[.28+.1*n,.12,.3+.12*n];return[r[0]+(C[0]-r[0])*k,r[1]+(C[1]-r[1])*k,r[2]+(C[2]-r[2])*k]}}}catch(e){}return r}}
function crpSync(sid){const w=S.pw&&S.pw[sid],R=w&&w.creep>0?Math.round(crpR(w)/300)*300:0,have=CRP_T[sid];if((have?have.R:0)===R)return;if(R)CRP_T[sid]={x:w.cs.x,z:w.cs.z,R};else delete CRP_T[sid];const M=PFM[sid];if(M){try{G.deleteBuffer(M.vb);G.deleteBuffer(M.ib)}catch(e){}delete PFM[sid]}}
function crpNestMesh(){if(MESH.crpNest)return MESH.crpNest;const g=new GB(),P=[.36,.12,.4],D=[.2,.06,.22],Gw=[.85,.35,1];g.set(0,0,0);g.sphere(26,6,10,P,.05);for(let i=0;i<5;i++){const a=i/5*TAU;g.set(Math.cos(a)*24,12,Math.sin(a)*24,qAxis(Math.sin(a),0,-Math.cos(a),.5,q0()));g.cyl(5,1,40,6,D,0)}g.T=null;g.set(0,26,0);g.sphere(7,5,8,Gw,1);return MESH.crpNest=g.upload()}
const _crq={x:0,y:0,z:0,w:1};
{const o=pfScene;pfScene=function(){const r=o.apply(this,arguments);try{if(W&&pfSurf(W.sid)&&cam.y<PF.Y/2){crpSync(W.sid);const w=S.pw&&S.pw[W.sid];if(w&&w.creep>0){useMesh();const M=crpNestMesh();for(const n of crpNests(W.sid,w)){const g=pfGas(W.sid)?coDeck(W.sid,n.x,n.z):coGround(W.sid,n.x,n.z);if(!inView(n.x,PF.Y+g,n.z,60))continue;mModel(MM,n.x,PF.Y+g,n.z,_crq,1.4,1.4,1.4);drawMesh(M,MM)}}}}catch(e){console.error(e)}return r}}
// shooting nests (your shots, on the surface)
{const o=shotsUpdate;shotsUpdate=function(dt){try{if(W&&W.shots&&PLANETS[W.sid]&&!NET.cl&&pfIn(W.player)){const w=S.pw&&S.pw[W.sid];if(w&&w.creep>0){const L=crpNests(W.sid,w);w.nh=w.nh||{};
  for(let i=W.shots.length-1;i>=0;i--){const b=W.shots[i];if(!(b.src&&b.src.isPlayer))continue;for(const n of L){const g=pfGas(W.sid)?coDeck(W.sid,n.x,n.z):coGround(W.sid,n.x,n.z);if(pwSeg(b,dt,n.x,PF.Y+g+18,n.z,40)){W.shots.splice(i,1);w.nh[n.i]=(w.nh[n.i]||CRP.nestHp)-b.dmg;fxSpark&&fxSpark({x:n.x,y:PF.Y+g+20,z:n.z},'#d08cff',8);
    if(w.nh[n.i]<=0){w.nh[n.i]=CRP.nestHp;w.nk[n.i]=S.T+1800;w.creep=Math.max(0,w.creep-CRP.nestK);fxBoom&&fxBoom({x:n.x,y:PF.Y+g+20,z:n.z},50,'#c070ff');feed(`Brood nest burned on ${PLANETS[W.sid].name}: the creep falls back.`,'good');try{standWork(S.player,'neutral',3,'burning Brood nests')}catch(e){}}break}}}}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// ---- the Unbound's hidden markets
UTIL;ITEMS.hmkit={name:'Hidden Market Kit',recipe:{plate:4,wire:2,coil:1},col:'#c08cff'};ITEM_ORDER.push('hmkit');
{const o=contraFor;contraFor=function(P,f){const out=o.apply(this,arguments);try{const n=(P.cargo&&P.cargo.hmkit)||0;if(n>0&&!out.some(x=>x.k==='hmkit'))out.push({k:'hmkit',n,why:'contraband'})}catch(e){}return out}}
function hmOf(sid){return(S.hmk||{})[sid]||null}
function hmJobPlanet(P){const L=(S.cols||[]).filter(c=>!hmOf(c.sid)&&c.owner!=='neutral'&&c.owner!=='brood'&&!brSys(c.sid));if(!L.length)return null;return L.sort((a,b)=>(HOP[P.sector]&&HOP[P.sector][a.sid]||9)-(HOP[P.sector]&&HOP[P.sector][b.sid]||9))[0]}
function hmKitSource(){const L=[S.econ.stock.pirate,...(()=>{try{return fpStores()}catch(e){return[]}})()].filter(Boolean);return L.find(st=>(st.plate||0)>=4&&(st.wire||0)>=2&&(st.coil||0)>=1)||null}
{JOBS_H.on(null,o=>function(c,P,srcs,hasOrders,hasMis){const out=o.apply(this,arguments);try{if(c&&(c.haven||c.owner==='pirate')&&c.kind==='station'&&!P.hmj){const pc=hmJobPlanet(P),src=hmKitSource();if(pc&&src){const hop=HOP[P.sector]&&HOP[P.sector][pc.sid]!=null?HOP[P.sector][pc.sid]:0;
  out.push({id:'hm:'+pc.sid,by:'pirate',sid:pc.sid,ty:'haul',title:`Smuggling: a hidden market on ${esc(PLANETS[pc.sid].name)}`,sub:`for the Unbound · ${esc(pc.name)} · contraband`,hops:hop,where:hop?`${hop} jump${hop>1?'s':''}`:'here',payN:CRP.hm.pay,pay:`${fmt(CRP.hm.pay)} cr`,btn:['hmjob',pc.sid,'Take the kit'],
    detail:()=>`<p class="note" style="margin:0">The Unbound want a hidden market on ${esc(PLANETS[pc.sid].name)}, near ${esc(pc.name)} (${esc(pwSideName(pc.owner))}). Carry the Hidden Market Kit (${mass('hmkit')} t, contraband: the planetary gate's scan finds it unless your hold is masked or the gate is dark), set down at least ${CRP.hm.minD/1000} km from the colony and press ${kb('mine')}. The market then buys contraband and stolen goods and sells the colony supplies at a steep price.</p>`})}}
  else if(c&&(c.haven||c.owner==='pirate')&&c.kind==='station'&&P.hmj)out.push({id:'hm:on',by:'pirate',sid:P.hmj.sid,ty:'haul',title:`Smuggling: the hidden market on ${esc(PLANETS[P.hmj.sid].name)}`,sub:'under way · the kit is in your hold',hops:0,where:'',payN:CRP.hm.pay,pay:`${fmt(CRP.hm.pay)} cr`,btn:['croute',P.hmj.sid,'Set course'],detail:()=>'<p class="note" style="margin:0">Set the kit down on the planet, away from the colony.</p>'})}catch(e){console.error(e)}return out},'466_creep');}
{DOCK_ACT.on(["hmjob"],o=>function(act,arg){if(act==='hmjob'){try{const P=S.player,src=hmKitSource(),p=W.player;if(!src){dockErr='The Unbound have nothing to build a kit with right now.'}else if(p.st.cargo-invMass(P.cargo)<mass('hmkit')){dockErr=`The kit needs ${mass('hmkit')} t of hold.`}
  else{for(const k in ITEMS.hmkit.recipe)inv.take(src,k,ITEMS.hmkit.recipe[k]);inv.add(P.cargo,'hmkit',1);P.hmj={sid:arg,t:S.T};P.route=arg;dockErr=`✓ The Hidden Market Kit is in your hold. Get it onto ${PLANETS[arg].name}.`}}catch(e){console.error(e)}try{renderDock()}catch(e){}return}return o.apply(this,arguments)},'466_creep');}
// set the kit down: F on the planet with the kit aboard, landed, far enough from the colony
{const o=prKey;prKey=function(){const P=S.player,p=W&&W.player;if(p&&(P.cargo.hmkit||0)>0&&pfIn(p)&&pfSurf(W.sid)&&!P.docked&&!NET.cl){const sid=W.sid,c=coOf(sid);
  if(hmOf(sid)){flash(`${PLANETS[sid].name} already has a hidden market.`,true);return true}if(brSys(sid)){flash('The Unbound won\'t open a market in Brood space.',true);return true}if(!c){flash('A hidden market needs a colony to trade with: this planet has none.',true);return true}
  if(hyp(p.x-c.x,p.z-c.z)<CRP.hm.minD){flash(`Too close to ${c.name}: set down at least ${CRP.hm.minD/1000} km away.`,true);return true}if(pfSolid(sid)&&!p.landed){flash('Land to set the kit down.',true);return true}
  inv.take(P.cargo,'hmkit',1);S.hmk=S.hmk||{};S.hmk[sid]={x:Math.round(p.x),z:Math.round(p.z),stock:{},kit:{hmkit:1},t:S.T};const pay=Math.min(CRP.hm.pay,S.econ.treasury.pirate||0);S.econ.treasury.pirate-=pay;P.credits+=pay;
  const job=P.hmj&&P.hmj.sid===sid;P.hmj=null;feed(`✓ A hidden market is open on ${PLANETS[sid].name}, out of sight of ${c.name}. The Unbound paid ${fmt(pay)} cr.${job?'':' (Not where they asked, but they\'ll take it.)'}`,'good');save();return true}
  return o.apply(this,arguments)}}
// the market at work: stocked from the Unbound's warehouse; a colony short of something buys it at a steep price
function hmTick(){for(const sid in S.hmk||{}){const H=S.hmk[sid],ps=S.econ.stock.pirate;if(ps&&Math.random()<CRP.hm.refill&&!haulBusy('hm:'+sid)){const load={};for(const k in CRP.hm.stock){const n=Math.min((ps[k]||0),CRP.hm.stock[k]-(H.stock[k]||0));if(n>0)load[k]=inv.take(ps,k,n)}
    if(Object.keys(load).length){const t=sid!=='wr'&&phPath('wr',sid)&&haulSend('pirate','wr',sid,load,'hm:'+sid,'contraband');if(t)t.hmSid=sid;else if(sid==='wr')inv.addAll(H.stock,load);else inv.addAll(ps,load)}}
  const c=coOf(sid);if(!c||c.owner==='brood')continue;for(const k of coNeeds(c)){if(coHours(c,k)>=1||!(H.stock[k]>0))continue;const n=Math.min(H.stock[k],Math.ceil(coRate(c,k)*2)),price=Math.ceil(baseValue(k)*CRP.hm.buy)*n,T=S.econ.treasury;
    const payer=c.owner==='player'?null:c.owner;if(payer&&(T[payer]||0)<price)continue;if(!payer&&S.player.credits<price)continue;if(payer)T[payer]-=price;else S.player.credits-=price;T.pirate=(T.pirate||0)+price;
    inv.add(c.store,k,inv.take(H.stock,k,n));c.unrest=Math.min(1,c.unrest+.01);if(c.owner==='player')feed(`${c.name} bought ${n} ${ITEMS[k].name} from the hidden market for ${fmt(price)} cr.`,'info')}}}
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Hidden markets']=rawZ();for(const sid in S.hmk||{}){invVec(S.hmk[sid].stock,L);invVec(S.hmk[sid].kit,L)}for(const e of RAWS)r.tot[e]+=L[e]}catch(e){console.error(e)}return r},'466_creep');}
// docking at a hidden market: its market (the Unbound's prices), contraband welcome
function hmNear(){const p=W&&W.player;if(!p||!pfIn(p)||!pfSurf(W.sid))return null;const H=hmOf(W.sid);if(!H)return null;const g=pfGas(W.sid)?coDeck(W.sid,H.x,H.z):coGround(W.sid,H.x,H.z),d=hyp(H.x-p.x,PF.Y+g-p.y,H.z-p.z);return d<=CRP.hm.dockR?{H,d,g}:null}
{const o=dockChoice;dockChoice=function(){const r=o.apply(this,arguments);try{const n=hmNear();if(n&&!S.player.docked&&(!r||r.k==='land'||n.d<(r.d||1e9)))return{k:'hmk',e:n.H,d:n.d}}catch(e){}return r}}
{const o=tryDock;tryDock=function(){try{if(!(W&&W.docking)&&!(W&&W.coAnim)){const ch=dockChoice();if(ch&&ch.k==='hmk'){const p=W.player,n=hmNear();if(hyp(p.vx,p.vy,p.vz)>200){flash('Too fast to set down at the market.',true);return false}if(p.landed)p.landed=null;p.x=n.H.x;p.y=PF.Y+n.g+30;p.z=n.H.z;p.vx=p.vy=p.vz=0;S.player.docked='hmk';S.player.hmSid=W.sid;openDock('home');return true}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
{const o=dockCtx;dockCtx=function(){const P=S.player;if(P.docked!=='hmk')return o.apply(this,arguments);const H=hmOf(P.hmSid)||{stock:{}};return{kind:'hmk',name:`Hidden market · ${PLANETS[P.hmSid].name}`,sub:'The Unbound · contraband and stolen goods welcome',owner:'pirate',market:H.stock,wallet:'pirate',fee:false,forge:false,fab:false,storage:P.vault,storageName:'Vault',hulls:false,contracts:false,fortify:false,works:false,hidden:true}}}
{const o=undock;undock=function(){const P=S.player;if(P.docked!=='hmk')return o.apply(this,arguments);P.docked=null;$('dock').hidden=true;const p=W.player;p.alive=true;p.y+=200;p.pfSpd=(pfAero(p.cls,p.st).stall||80)*1.5;cam.snap=true;save()}}
{const o=mpDockedNow;mpDockedNow=function(P){return P&&P.docked==='hmk'?true:o.apply(this,arguments)}}
// resuming at a hidden market (a load): the ship sits by it and the dock opens
{const o=dockResume;dockResume=function(mp){const P=S.player;if(P.docked!=='hmk')return o.apply(this,arguments);const H=hmOf(P.hmSid),p=W.player;
  if(!H||P.hmSid!==W.sid||!p)return false;const g=pfGas(W.sid)?coDeck(W.sid,H.x,H.z):coGround(W.sid,H.x,H.z);p.x=H.x;p.y=PF.Y+g+30;p.z=H.z;p.vx=p.vy=p.vz=0;P.x=p.x;P.y=p.y;P.z=p.z;return true}}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){if(c&&c.kind==='hmk')return`<div class="rcard"><div class="rt"><span>${esc(c.name)}</span><span class="rv">The Unbound</span></div><div class="note" style="margin:6px 0">A market the planet's owner doesn't know about. Trade has its stock and takes contraband and stolen goods; when the colony runs short it buys supplies here at ${CRP.hm.buy}x the price.</div></div>`;return o.apply(this,arguments)}}
{const o=updateCamera;updateCamera=function(dt){const P=S&&S.player;if(P&&W&&P.docked==='hmk'){const H=hmOf(P.hmSid);if(H){const g=coGround(W.sid,H.x,H.z),a=W.t*.12;cam.x=H.x+Math.cos(a)*220;cam.y=PF.Y+g+110;cam.z=H.z+Math.sin(a)*220;qLook(H.x-cam.x,PF.Y+g-cam.y,H.z-cam.z,0,1,0,cam.q);return}}return o.apply(this,arguments)}}
function hmMesh(){if(MESH.hmk)return MESH.hmk;const g=new GB(),C=[.3,.3,.26],D=[.2,.2,.18],Pu=[.75,.45,1],Am=[1,.7,.35];
  for(const[x,z,r]of[[0,0,22],[40,-14,14],[-34,20,16],[18,38,11]]){g.set(x,0,z);g.sphere(r,6,10,C,0);g.set(x,r*.75,z);g.box(r*.6,2,r*.6,D)}g.set(0,0,-40);g.box(60,3,26,D,.02);for(let i=0;i<6;i++){g.set(-25+i*10,2,-40);g.box(2,2,2,i%2?Pu:Am,1)}g.set(40,30,-14);g.cyl(1,1,30,6,D,0);g.set(40,46,-14);g.box(3,3,3,Pu,1);return MESH.hmk=g.upload()}
{const o=pfScene;pfScene=function(){const r=o.apply(this,arguments);try{if(W&&pfSurf(W.sid)&&cam.y<PF.Y/2){const H=hmOf(W.sid);if(H){const g=pfGas(W.sid)?coDeck(W.sid,H.x,H.z):coGround(W.sid,H.x,H.z);if(inView(H.x,PF.Y+g,H.z,80)){useMesh();mModel(MM,H.x,PF.Y+g,H.z,_crq,1,1,1);drawMesh(hmMesh(),MM)}}}}catch(e){console.error(e)}return r}}
// HUD: nests, the creep's reach, and a hidden market you're near
{const o=pfHud;pfHud=function(){const r=o.apply(this,arguments);try{const c0=octx,p=W&&W.player;if(!p||S.player.docked||W.dead||!pfIn(p)||!pfSurf(W.sid))return r;c0.save();const w=S.pw&&S.pw[W.sid];
  if(w&&w.creep>0){for(const n of crpNests(W.sid,w)){const g=pfGas(W.sid)?coDeck(W.sid,n.x,n.z):coGround(W.sid,n.x,n.z);prMark(c0,n.x,PF.Y+g+50,n.z,'rgba(200,120,255,.95)','Brood nest',8)}c0.font='600 13px "JetBrains Mono",monospace';c0.textAlign='center';c0.fillStyle='rgba(200,120,255,.95)';c0.fillText(`BROOD CREEP · ${Math.round(w.creep*100)}% of the surface${crpIn(w,p.x,p.z)?' · YOU ARE OVER IT':''}`,VW/2,50)}
  const H=hmOf(W.sid);if(H&&hyp(H.x-p.x,H.z-p.z)<3000){const g=pfGas(W.sid)?coDeck(W.sid,H.x,H.z):coGround(W.sid,H.x,H.z);prMark(c0,H.x,PF.Y+g+60,H.z,'rgba(192,140,255,.9)','Hidden market',8);if(hmNear()){c0.font='600 12px "JetBrains Mono",monospace';c0.textAlign='left';c0.fillStyle='rgba(236,228,207,.95)';c0.fillText(`${kb('act')}: set down at the hidden market`,VW/2+150,VH/2+142)}}
  if((S.player.cargo.hmkit||0)>0){const c=coOf(W.sid);c0.font='600 12px "JetBrains Mono",monospace';c0.textAlign='left';c0.fillStyle='rgba(192,140,255,.95)';c0.fillText(c?(hyp(p.x-c.x,p.z-c.z)<CRP.hm.minD?`Hidden Market Kit: get ${CRP.hm.minD/1000} km from ${c.name}`:`${kb('mine')}: set the Hidden Market Kit down here (landed)`):'Hidden Market Kit: this planet has no colony',VW/2+150,VH/2+158)}
  c0.restore()}catch(e){console.error(e)}return r}}
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{const w=S.pw&&S.pw[mapSel],el=$('mapSide');if(w&&w.creep>0&&el){const nt=[...el.querySelectorAll('.note')].find(n=>/^Planet:/.test(n.textContent));if(nt)nt.insertAdjacentHTML('afterend',`<div class="note" style="margin:0 0 8px;color:#c890ff">☣ Brood creep covers ${Math.round(w.creep*100)}% of the surface</div>`)}}catch(e){}return r}}
