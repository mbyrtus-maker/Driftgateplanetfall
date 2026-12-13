//@src persist/1493_gasfields.js
// ==== Gas fields in deep space (Matt, 13 Dec 2026: "Create gas fields that can be 'mined' as well with a gas extractor or gas
// extractor drones in various deep space sectors. That releases gas giants from being a lock on things and the only source for gas
// needs."; persistent test copy only)
//  - Nine empty systems (no planet) hold one gas field each: a cloud about 550 to 750 m across, inside the space edge, holding
//    3,500 to 6,000 t of the common gases (Hydrane and Nitrel everywhere, Kryon in the middle ones). Solvene and Helion stay
//    gas-giant only. Placed fairly: each power has one two jumps from home, one three jumps out, and three are shared.
//  - Fields are finite and counted in the ledger ('Gas fields'), as the gas giants' wells are; they are made once (a running
//    galaxy gets them on its next load, and the ledger's base takes them in, as it did the wells). Gas burned back to the drift
//    settles half into fields below their first size, the rest into the wells as before.
//  - A Gas Extractor (a utility part, any hull; built at Fabricate from 1 Conduit and 2 Coil) draws gas while the ship is inside a
//    field below GF.vmax: GF.rate t/s at grade 1, +20% a grade, into the hold, by the field's mix. Run by the server for every pilot.
//  - A corvette's Mining Bay drones take "Gas field" in the console's Mining tab: they fly into the nearest field in reach and
//    draw GF.drone t/s each into their hoppers, home to the hold as with ore.
//  - The powers' miners and a company's own base miners (its overseer's crews) work a field in their system when their stores
//    want gas: off-screen a quarter of the site's mining goes to the field (and a quarter less ore); in view one miner in four
//    flies into the cloud and draws gas at its drilling rate, home to unload. Goods only move: field → hold → store.
// Rigs stay several times richer (Matt: rigs on planets and in gas giants "more lucrative in yields by several times"): see
// 1494_rigyield.js for the numbers.
const GF={vmax:90,rate:.12,gradeK:.2,drone:.04,share:.25,keepBase:150,every:1000,chipR:9000,
  sys:{gw:'a',sf:'a',rh:'a',rm:'b',gd:'b',tm:'b',mw:'c',cw:'c',ew:'c'},
  mix:{a:{hy:6,nt:4},b:{hy:4,nt:4,kr:2},c:{hy:3,nt:4,kr:3}},amt:[3500,6000],r:[550,750]};
// ---- the fields
function gfIn(sid){return(S&&S.gf&&S.gf[sid])||[]}
function gfLeft(f){let t=0;for(const g in f.m)t+=f.m[g];return t}
function gfById(sid,id){return gfIn(sid).find(f=>f.id===id)||null}
function gfMake(sid,id){const r=prRng(prHash('gf'+sid)),G=GATES[sid]||[],typ=GF.sys[sid];let x=0,y=0,z=0;
  for(let k=0;k<60;k++){const a=r()*Math.PI*2,d=1600+r()*1800;x=Math.cos(a)*d;z=Math.sin(a)*d;y=(r()*2-1)*300;if(G.every(g=>hyp(g.x-x,g.y-y,g.z-z)>1600))break}
  const rad=Math.round(GF.r[0]+r()*(GF.r[1]-GF.r[0])),tot=Math.round(GF.amt[0]+r()*(GF.amt[1]-GF.amt[0])),w=GF.mix[typ],ws=Object.values(w).reduce((a,v)=>a+v,0),m={};
  let left=tot;const ks=Object.keys(w);ks.forEach((g,j)=>{const q=j===ks.length-1?left:Math.round(tot*w[g]/ws*(.8+r()*.4));m[g]=Math.max(0,Math.min(left,q));left-=m[g]});
  return{id,sid,x:Math.round(x),y:Math.round(y),z:Math.round(z),r:rad,m,m0:{...m}}}
function gfInit(){if(!S||S.gf||S.training||NET.cl)return false;const make=()=>{const o={};let id=1;for(const sid of Object.keys(GF.sys))if(DEF[sid]&&!PLANETS[sid])o[sid]=[gfMake(sid,id++)];S.gf=o};
  if(S.ledger0)devLedger(make);else make();return true}
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Gas fields']=rawZ();for(const sid in(S.gf||{}))for(const f of S.gf[sid])for(const g in f.m)L[g]+=f.m[g];for(const e of RAWS)r.tot[e]+=L[e]}catch(e){console.error(e)}return r},'1493_gasfields');}
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);try{gfInit()}catch(e){console.error(e)}return r}}
{const o=migrate;migrate=function(){const r=o.apply(this,arguments);try{gfInit()}catch(e){console.error(e)}return r}}
// take n units from a field, by its mix, into a store; returns the units moved
function gfTake(f,n,to,room){let got=0;while(n-->0){const w={};for(const g in f.m)if(f.m[g]>=1)w[g]=f.m[g];if(!Object.keys(w).length)break;const g=wpick(w);
  if(room!=null&&room<mass(g)-1e-9)break;f.m[g]--;inv.add(to,g,1);got++;if(room!=null)room-=mass(g)}return got}
// the field a point is in (or null)
function gfAt(sid,p,k){for(const f of gfIn(sid))if(d3(p,f)<=f.r*(k||1))return f;return null}
function gfNearest(sid,p){let b=null,bd=1e18;for(const f of gfIn(sid)){const d=d3(p,f)-f.r;if(d<bd){bd=d;b=f}}return b?{f:b,d:Math.max(0,bd)}:null}
function gfMixTxt(f){return Object.keys(f.m).filter(g=>f.m[g]>0).map(g=>ITEMS[g].name).join(', ')||'worked out'}
// drift gas settles half into fields below their first size (then the wells take the rest, 442_planetres.js)
{const o=prSettle;prSettle=function(){try{const D=S.drift=S.drift||{};const F=[];for(const sid in(S.gf||{}))F.push(...S.gf[sid]);
  if(F.length)for(const g of GASES){let n=Math.floor((D[g]||0)/2);const C=F.filter(f=>f.m0[g]&&f.m[g]<f.m0[g]);while(n>0&&C.length){const f=pick(C),q=Math.min(n,ri(10,40),Math.ceil(f.m0[g]-f.m[g]));f.m[g]+=q;D[g]-=q;n-=q;if(f.m[g]>=f.m0[g])C.splice(C.indexOf(f),1)}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// ---- the Gas Extractor part
UTIL.gasx={name:'Gas Extractor',desc:'Draws gas into the hold inside a deep-space gas field, flying slower than '+GF.vmax+' m/s. Each grade draws faster.'};
PART.gasx='pt_gasx';PART_RC.gasx={wire:1,coil:2};PART_COL.gasx='#ffc48a';
ITEMS.pt_gasx={name:UTIL.gasx.name,recipe:PART_RC.gasx,col:PART_COL.gasx,part:'gasx'};if(!ITEM_ORDER.includes('pt_gasx'))ITEM_ORDER.push('pt_gasx');if(!CRAFTABLE.includes('pt_gasx'))CRAFTABLE.push('pt_gasx');
function gfRate(P){return GF.rate*(1+GF.gradeK*(Math.max(1,fitUG(P,'gasx'))-1))}
// why a pilot's ship in or near a field isn't drawing (null when it is)
function gfWhy(P,e,f){if(!loadOn()||!fitHas(P,'gasx'))return'no Gas Extractor fitted (a utility slot; Fabricate one from 1 Conduit and 2 Coil)';
  if(!f)return'fly into the cloud';if(gfLeft(f)<1)return'this field is worked out';const v=hyp(e.vx||0,e.vy||0,e.vz||0);if(v>GF.vmax)return`slow below ${GF.vmax} m/s (you are at ${Math.round(v)})`;
  const room=e.st.cargo-invMass(P.cargo);if(room<1)return'hold full';return null}
// server (and a host's own game): every pilot's ship in a field draws gas
function gfPilots(dt){if(!W||NET.cl||!gfIn(W.sid).length)return;for(const e of W.ents){if(e.type!=='ship'||!e.alive)continue;const P=pilotOfEnt(e);if(!P)continue;
  if(P.docked){e.gfOn=0;continue}const f=gfAt(W.sid,e),why=gfWhy(P,e,f);P.gfWhy=why;e.gfOn=0;if(why)continue;
  e.gfAcc=(e.gfAcc||0)+gfRate(P)*dt;const n=Math.floor(e.gfAcc);e.gfAcc-=n;e.gfOn=1;if(n>0){const got=gfTake(f,n,P.cargo,e.st.cargo-invMass(P.cargo));if(got)P.gfGot=(P.gfGot||0)+got}}}
// ---- corvette Mining Bay drones on gas
function gfDroneThink(d,dt){const M=d.mom,ai=d.ai,P=S.player;if(!M||!M.alive||!W.ents.includes(M)){d.role='leave';d.mom=null;return}
  const load=invMass(d.cargo),home=M.st.radius*1.25+CVMB.home;d.gfOn=0;
  let threat=false;for(const o of W.ents)if(o.type==='ship'&&o.alive&&o.role!=='drone'&&hostE(d.side,o)&&d3(o,d)<CVMB.flee){threat=true;break}
  const fN=gfNearest(W.sid,M),f=fN&&fN.d<=CVMB.range&&gfLeft(fN.f)>=1?fN.f:null;
  if(!P.cvMineGo||threat||load>=CVMB.hold-1e-6||ai.mst==='home'||(!f&&load>0)){ai.mst=!P.cvMineGo||load>0||threat?'home':ai.mst;
    const dm=d3(d,M);if(dm>home){steer(d,M.x,M.y,M.z,dt,true,1.15);faceTo(d,M,dt);d.thrusting=true;ai.mst='home';return}
    if(load>0)cvMineUnload(d);if(!P.cvMineGo){despawn(d);M.drones=(M.drones||[]).filter(x=>x!==d);return}
    if(invMass(d.cargo)>0||threat){ai.mst='full';const a=ai.orb+W.t*.2;steer(d,M.x+Math.cos(a)*home,M.y+40,M.z+Math.sin(a)*home,dt,true);faceTo(d,M,dt);return}
    ai.mst='out'}
  if(!f){ai.mst='idle';const o=ai.orb+W.t*.2;steer(d,M.x+Math.cos(o)*home,M.y+40,M.z+Math.sin(o)*home,dt,true);faceTo(d,M,dt);return}
  const a=ai.orb||0,t={x:f.x+Math.cos(a)*f.r*.4,y:f.y+Math.sin(a*2)*f.r*.15,z:f.z+Math.sin(a)*f.r*.4};
  if(d3(d,f)>f.r*.7){steer(d,t.x,t.y,t.z,dt,true);faceTo(d,t,dt);d.thrusting=true;ai.mst='out';return}
  brake(d,dt);ai.mst='mining';d.gfOn=1;d.mineAcc=(d.mineAcc||0)+GF.drone*dt;const n=Math.floor(d.mineAcc);
  if(n>0){d.mineAcc-=n;const got=gfTake(f,n,d.cargo,CVMB.hold-invMass(d.cargo));if(got)P.gfGot=(P.gfGot||0)+got}}
{const o=cvMinerThink;cvMinerThink=function(d,dt){if(S.player&&S.player.cvGas)return gfDroneThink(d,dt);return o.apply(this,arguments)}}
{const o=cvMineAct;cvMineAct=function(a,arg){const P=S.player;if(a==='mnore'){if(arg==='gas'){P.cvGas=1;P.cvOre=null;for(const d of cvMiners(W.player))d.ai.ast=null;return'Mining drones: gas field.'}P.cvGas=0}return o.apply(this,arguments)}}
{const o=cvMineHtml;cvMineHtml=function(P,p){let h=o.apply(this,arguments);try{const fs=gfIn(W.sid);if(!fs.length&&!P.cvGas)return h;const n=fs.reduce((a,f)=>a+gfLeft(f),0);
  if(P.cvGas)h=h.replace('<b>Any</b>','<b>Gas field</b>').replace('data-arg="" aria-pressed="true">Any','data-arg="" aria-pressed="false">Any');
  h=h.replace(/(data-cv="mnore" data-arg="" aria-pressed="(?:true|false)">Any<\/button>)/,`$1<button class="btn sm" data-cv="mnore" data-arg="gas" aria-pressed="${!!P.cvGas}" style="border-color:#ffb070">Gas field · ${fmt(n)} t</button>`);
  if(P.cvGas)h=h.replace(/no Any in reach|no ore in reach/,'no gas field within '+CVMB.range/1000+' km');}catch(e){console.error(e)}return h}}
// ---- the powers' miners and a company base's miners
// does this site's store want gas from a field here?
function gfWants(owner,store,f){if(!f||gfLeft(f)<1||!store)return false;if(owner==='player'){const g=GASES.reduce((a,k)=>a+(store[k]||0),0);return g<GF.keepBase}
  if(!FAC_IDS.includes(owner))return false;const st=S.econ.stock[owner]||{};return Object.keys(f.m).some(g=>f.m[g]>=1&&(st[g]||0)<PR.aiFull)}
function gfSiteStore(st){if(st.R)return st.R.owner==='player'?(st.R.stock=st.R.stock||{}):storeOf(st.R);return st.o&&st.o.stock}
let GF_CUT=null;
{const o=mrWork;mrWork=function(key){const r=o.apply(this,arguments);return GF_CUT&&GF_CUT[key]!=null?r*GF_CUT[key]:r}}
// off-screen: a quarter of the site's mining goes to the field, exactly where the ore mining would run
function gfOffTick(){const cut={};for(const sid in(S.gf||{})){const f=gfIn(sid)[0];if(!f||gfLeft(f)<1)continue;const here=!!WORLDS[sid],R=S.stations[sid];
  const sites=[];if(R&&(FAC_IDS.includes(R.owner)||R.owner==='player')&&!(here&&(R.owner!=='player'||dmOn(R))))sites.push({key:'S.'+sid,owner:R.owner,R,base:()=>stRate(R,R.owner!=='player'&&!here&&S.T>150&&FACTIONS[R.owner]&&capNeed(R.owner))*(here?2/3:1)});
  const oid=OUT_BY_SECTOR[sid],O=oid&&S.outposts[oid];if(O&&FAC_IDS.includes(O.owner)&&O.type!=='yard'&&!here)sites.push({key:'O.'+oid,owner:O.owner,o:O,base:()=>2+O.level});
  for(const s of sites){const store=gfSiteStore(s);if(!gfWants(s.owner,store,f))continue;if(s.owner==='player'&&invMass(store)>=400+300*devOf(s.R).store)continue;
    const w=mrWork(s.key);if(w<=0)continue;cut[s.key]=1-GF.share;const hold=s.R||s.o;hold.gfAcc=(hold.gfAcc||0)+s.base()*w*GF.share;const n=Math.floor(hold.gfAcc);hold.gfAcc-=n;if(n>0)gfTake(f,n,store)}}
  return cut}
{TICK_H.on(null,o=>function(){let cut=null;try{if(!NET.cl&&S&&S.gf&&!S.training)cut=gfOffTick()}catch(e){console.error(e)}GF_CUT=cut;try{return o.apply(this,arguments)}finally{GF_CUT=null}},'1493_gasfields');}
// in view: one miner in four whose site wants gas flies into the cloud
{const o=mrSpawn;mrSpawn=function(st,ro,m,initial){const e=o.apply(this,arguments);try{const f=gfIn(st.sid)[0];if(e&&f&&m.id%4===1&&gfWants(st.owner,gfSiteStore(st),f)){e.gfId=f.id;
  if(initial){const a=rnd(0,Math.PI*2);e.x=f.x+Math.cos(a)*f.r*.4;e.y=f.y;e.z=f.z+Math.sin(a)*f.r*.4;e.ai.ast=null}}}catch(err){console.error(err)}return e}}
function gfAiSiphon(e,f,dt){const ai=e.ai,a=(e.id%12)/12*Math.PI*2,t={x:f.x+Math.cos(a)*f.r*.45,y:f.y+Math.sin(a*3)*f.r*.12,z:f.z+Math.sin(a)*f.r*.45};
  if(d3(e,t)>f.r*.3){steer(e,t.x,t.y,t.z,dt,true);faceTo(e,t,dt);return}
  brake(e,dt);e.gfOn=1;e.mineAcc=(e.mineAcc||0)+e.st.drill*dt*BAL.aiEff*(e.mrK||1);const n=Math.floor(e.mineAcc);if(n>0){e.mineAcc-=n;gfTake(f,n,e.cargo,e.st.cargo-invMass(e.cargo))}
  if(invMass(e.cargo)>=e.st.cargo-1)ai.state='return'}
{const o=npcThink;npcThink=function(e,dt){try{if(e&&e.role==='miner'&&e.gfId&&!NET.cl&&W){e.gfOn=0;const f=gfById(W.sid,e.gfId);
  if(!f||gfLeft(f)<1)e.gfId=null;else if(e.ai.state!=='return'&&invMass(e.cargo)<e.st.cargo-1&&!(W.t-e.lastHit<4&&e.hull<e.st.hull*.75)){gfAiSiphon(e,f,dt);return}}}catch(err){console.error(err)}return o.apply(this,arguments)}}
// ---- server ↔ guest: the fields' state and what your extractor is doing, to each guest in a field system
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(W&&!NET.cl&&S&&S.gf){gfPilots(dt);
  if(NET.host&&gfIn(W.sid).length){const now=performance.now();if(!W.gfAt||now-W.gfAt>=GF.every){W.gfAt=now;const F=gfIn(W.sid);
    for(const c of readyCl()){const P=S.pilots&&S.pilots[c.pid],e=MP.rp&&MP.rp[c.pid];if(!P||P.sector!==W.sid||P.docked)continue;send(c.L,{t:'gfs',sid:W.sid,f:F,on:e&&e.gfOn?1:0,why:P.gfWhy||null,rate:fitHas(P,'gasx')?gfRate(P):0,got:P.gfGot||0})}}}}}catch(err){console.error(err)}return r},'1493_gasfields');}
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='gfs'){try{if(S){S.gf=S.gf||{};S.gf[m.sid]=m.f;S.gfMe={sid:m.sid,on:m.on,why:m.why,rate:m.rate,got:m.got,at:performance.now()};if(W&&W.player&&W.sid===m.sid)W.player.gfOn=m.on}}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
// ---- HUD: the field nearby and what the extractor is doing
function gfChip(){const p=W&&W.player,P=S.player;if(!p||P.docked||!gfIn(W.sid).length)return null;const N=gfNearest(W.sid,p);if(!N||N.d>GF.chipR)return null;const f=N.f;
  const name=`⛅ Gas field (${gfMixTxt(f)}, ${fmt(Math.round(gfLeft(f)))} t)`;if(N.d>0)return[`${name} · ${N.d>=1000?(N.d/1000).toFixed(1)+' km':Math.round(N.d)+' m'}`,''];
  let on,why,rate;if(NET.cl){const M=S.gfMe;const fresh=M&&M.sid===W.sid&&performance.now()-M.at<3000;on=fresh&&M.on;why=fresh?M.why:null;rate=fresh?M.rate:0}else{on=!!p.gfOn;why=P.gfWhy;rate=fitHas(P,'gasx')?gfRate(P):0}
  if(on)return[`${name} · Gas Extractor drawing ${rate.toFixed(2)} t/s`,'good'];return[`${name} · inside: ${why||'drawing gas'}`,why?'warn':'good']}
HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const el=$('hChips');if(el&&W&&S&&S.player){for(const s of[...el.querySelectorAll('span.gfc')])s.remove();const c=gfChip();
  if(c){const sp=document.createElement('span');sp.className=`chip ${c[1]} gfc`;sp.textContent=c[0];sp.title='A deep-space gas field: a Gas Extractor (utility part) or a corvette\'s Mining Bay drones draw its gas.';el.appendChild(sp)}}}catch(e){}return r},'1493_gasfields');
// the map's side panel names the systems with gas fields
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{const el=$('mapSide');if(el&&S&&S.gf&&!el.querySelector('.gfmap')){const L=Object.keys(S.gf).filter(sid=>gfIn(sid).length).map(sid=>{const f=gfIn(sid)[0],h=HOP[S.player.sector]&&HOP[S.player.sector][sid];return`<span>${esc(DEF[sid].name)}${h!=null?` · ${h} jump${h===1?'':'s'}`:''}</span><b>${esc(gfMixTxt(f))} · ${fmt(Math.round(gfLeft(f)))} t</b>`});
  if(L.length){const d=document.createElement('div');d.className='gfmap';d.innerHTML=`<div class="h3">Gas fields · a Gas Extractor or Mining Bay drones draw them</div><div class="kv">${L.join('')}</div>`;el.appendChild(d)}}}catch(e){console.error(e)}return r}}
// ---- the storyline (Act III, where a pilot first meets gas): draw 20 t from a field, with the Gas Extractor or Mining Bay drones
{const A=ACTS.find(a=>a.n===3);if(A&&!A.steps.some(x=>x[0]==='iii_gasfield'))A.steps.splice(1,0,['iii_gasfield','Fit a Gas Extractor (or send a corvette\'s Mining Bay drones) and draw 20 t from a deep-space gas field',600,P=>[Math.min(20,Math.floor(P.gfGot||0)),20]]);}
A2_HOW.iii_gasfield=P=>[`Fabricate a Gas Extractor at a dock (1 Conduit, 2 Coil) and fit it in a utility slot, then fly into a gas field (the map's side panel lists the nine systems that have one; the HUD names it within 9 km) and hold under ${GF.vmax} m/s inside the cloud. A corvette's Mining Bay drones set to "Gas field" count too.`,`Drawn from gas fields so far: ${Math.min(20,Math.floor(P.gfGot||0))} of 20 t.`];
