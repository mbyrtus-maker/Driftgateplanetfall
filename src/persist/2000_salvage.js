//@src persist/2000_salvage.js
// ============================================================ salvage: the Salvage ship and the corvette's Salvage Bay (Matt, 23 Dec 2026; persistent galaxy only)
// Matt: "Change it so the miner no longer interacts with Wrecks, you need a salvage ship or a salvage module on a corvette. It comes
// with a 'salvage laser' and arms to collect salvage nearby and/or mini-tractor beams, it also ensures maximum salvage from a wreck."
// See PLANETFALL_DESIGN.md, "Economy ships in the game: salvage".
//  - Hold the mining key with a wreck's section ahead: the salvage laser cuts it straight into the hold, every unit of it. The
//    reactor core comes out cold, nothing scatters, and the wreck doesn't break up while someone cuts it.
//  - Tractor beams work on their own: loose salvage, chunks and spilled crates near the ship are drawn in and taken aboard. A crate
//    that belongs to a power is left alone (taking it is theft: fly into it, as before).
//  - A miner's charges and lasers do nothing to a wreck, and no AI miner works one (Brood grazers still eat them).
//  - Ancient wrecks in space need one too, cut by the same seams and ring as before.
//  - Wrecks on planets (a capital that came down, a hull in a gas giant's bands) take salvage gear as well as a miner (Matt, 27 Dec
//    2026: "Wrecks on land should be able to use Salvage ships as well"). Ruins and the Vault stay with the miners.
//  - Wrecks last 30 minutes (CONST.txt; was 5). Outlaws' hulks keep 15.
// The cut and the beams run on the server for every pilot; each screen draws the same beams from what it sees.
const SVG={ship:{k:'ship',rate:4,beams:4,pull:8},bay:{k:'bay',rate:2,beams:2,pull:4},rng:380,beamR:600,beamV:55,cone:.35,armR:420,keep:120,hide:0};
CV.mods.push(['salvage','Salvage Bay','A salvage laser and two tractor beams: takes wrecks apart']);CV_KEYS.push('salvage');
CVF.rc.salvage={plate:4,wire:3,coil:2};CVF.mass.salvage=2;CVF.one.add('salvage');
ITEMS.cv_salvage={name:'Salvage Bay',recipe:{...CVF.rc.salvage},col:'#c9b48a',cvm:'salvage'};ITEM_ORDER.push('cv_salvage');CRAFTABLE.push('cv_salvage');
function svPilot(e){return e?(e.isPlayer?S.player:e.rp?(S.pilots&&S.pilots[e.rp])||e:e):null}
// what this pilot (or ship) can do to a wreck; null for a hull with no salvage gear
function svCap(P){return!P?null:P.cls==='salvor'?SVG.ship:cvHas(P,'salvage')?SVG.bay:null}

// ---- where the laser and the beams leave the ship, in the world
function svPod(e,o,up){const m=CV.mdl[fmFac(meshFac(e))],H=m&&MDL.i&&MDL.i[m],X=e.isPlayer?S.player:e,i=cvFit(X.cvm).indexOf('salvage');if(!H||!H.so||!H.sn||i<0||!H.so[i]||!H.sn[i])return false;
  const p=H.so[i],n=H.sn[i],s=e.st.radius*1.25,k=n[3]*(up?.36:.34);qRot(e.q,(p[0]+n[0]*k)*s,(p[1]+n[1]*k)*s,(p[2]+n[2]*k+(up?-.36:.5)*n[3])*s,o);o.x+=e.x;o.y+=e.y;o.z+=e.z;return true}
function svDish(e,i,o){try{if(e.cls==='corvette')return svPod(e,o,1);const X=ecIdx(e),t=X&&X.tb&&X.tb[i%X.tb.length];if(t){ecPt(e,t,o);return true}}catch(x){}return false}
{const o=gfxMineHead;gfxMineHead=function(e,li,nl,out){try{if(e&&e.cls==='corvette'&&e.mining&&e.mining.wpt&&svPod(e,out,0))return out}catch(x){}return o.apply(this,arguments)}}

// ---- the section ahead: the targeted one if it's in reach, else the nearest within the cone of the nose
const _svf={x:0,y:0,z:1};
function svAhead(e,x,r){const dx=x.x-e.x,dy=x.y-e.y,dz=x.z-e.z,d=hyp(dx,dy,dz);if(d-e.st.radius-(r||WPT_R)>SVG.rng)return 1e9;qRot(e.q,0,0,1,_svf);return(dx*_svf.x+dy*_svf.y+dz*_svf.z)/Math.max(1,d)<SVG.cone?1e9:d}
function svAim(e,sec){let b=null,bd=1e9;if(e.isPlayer&&W.tgt&&W.tgt.kind==='wpt'&&validTgt(W.tgt)&&svAhead(e,W.tgt.ref)<1e9)return W.tgt.ref;for(const x of wptsIn(sec)){const d=svAhead(e,x);if(d<bd){bd=d;b=x}}return b}
function svTake(e,P,o,k,src){inv.take(o,k,1);inv.add(P.cargo,k,1);try{if(src)salvAdd(P,k,src,1)}catch(x){}}
function svRoom(e,P){return e.st.cargo-invMass(P.cargo||{})}
function svXp(P,t){try{if(t>0&&pxLive()&&pxHuman(P)){const G=pxG(P);G.fr+=t*2;const n=Math.floor(G.fr);if(n>=1){G.fr-=n;xpAdd(P,n,'salvage','mine')}}}catch(x){}}
// the cut (host): straight into the hold, whole
function svCut(e,P,pt,dt,sec){const C=svCap(P),w=wreckOf(sec,pt);if(!C||!w)return;e.mining=pt;w.until=Math.max(w.until,S.T+SVG.keep);w.svT=S.T;
  let room=svRoom(e,P);if(room<1){ldSay(e,'Hold is full. Dock to unload, then come back: the wreck keeps.');return}
  e.svAcc=Math.min(8,(e.svAcc||0)+C.rate*dt);let n=0;for(let g=0;g<40;g++){const k=mainOre(pt);if(!k)break;const m=mass(k);if(m>e.svAcc||m>room)break;e.svAcc-=m;room-=m;n+=m;svTake(e,P,pt.ore,k,`wk:${w.id}:${w.side}`)}
  if(pt.k==='core'){pt.heat=0;pt.last=oreTotal(pt)}   // cold: what a salvage laser takes builds no heat
  if(n)svXp(P,n);if(oreTotal(pt)<=0){svDone(P,'cut');const left=w.pts.some(p=>oreTotal(p)>0);ldSay(e,left?`${WPT_NAME[pt.k]||'Section'} stripped. ${w.pts.filter(p=>oreTotal(p)>0).length} left on this wreck.`:`${w.name}: stripped clean. Nothing was lost.`);if(!left)svDone(P,'clean')}}
// marks for the storyline and anyone else who counts salvage
function svDone(P,what){if(!P)return;P.svN=P.svN||{};P.svN[what]=(P.svN[what]||0)+1}

// ---- the tractor beams: the nearest loose salvage and crates, drawn in and taken aboard. L is what the beams hold right now
function svLoose(e,sec){const L=[],R=SVG.beamR+e.st.radius;for(const c of sec.clouds||[])if(c.chunk&&c.scrap&&oreTotal(c)>0){const d=d3(c,e);if(d<R)L.push([d,c,0])}
  for(const c of sec.crates||[])if(!c.derelict&&!(c.own&&FAC_IDS.includes(c.own))&&!c.mysNo){const d=d3(c,e);if(d<R)L.push([d,c,1])}L.sort((a,b)=>a[0]-b[0]);return L}
function svPull(e,P,dt,sec){const C=svCap(P);e.svB=null;if(!C||e.stealth||e.inJump)return;const mine=e.isPlayer||!NET.cl;if(mine&&P.cargo&&svRoom(e,P)<1)return;const L=svLoose(e,sec).slice(0,C.beams);if(!L.length)return;e.svB=L.map(x=>x[1]);
  let n=0;const near=e.st.radius+55;for(const[d,c,cr]of L){
    if(d>near-20){const v=Math.min(SVG.beamV,(d-near+30))*dt,k=v/Math.max(1,d);c.x+=(e.x-c.x)*k+e.vx*dt*.9;c.y+=(e.y-c.y)*k+e.vy*dt*.9;c.z+=(e.z-c.z)*k+e.vz*dt*.9;if(c.vx!=null){c.vx*=.9;c.vy*=.9;c.vz*=.9}}
    if(cr)c.until=Math.max(c.until||0,S.T+20);else c.until=Math.max(c.until,S.T+20);
    if(NET.cl||d>near)continue;const o=cr?c.inv:c.ore;e.svPa=Math.min(10,(e.svPa||0)+C.pull*dt/L.length);
    for(let g=0;g<40;g++){let k=null;if(cr){for(const q in o)if(o[q]>0){k=q;break}}else k=mainOre(c);if(!k)break;const m=mass(k);if(m>e.svPa||m>svRoom(e,P))break;e.svPa-=m;n+=m;svTake(e,P,o,k,cr?(c.side&&c.side!=='player'&&c.side!=='neutral'?c.side:null):c.wk)}
    if(cr){if(!Object.keys(o).some(q=>o[q]>0)){const i=sec.crates.indexOf(c);if(i>=0)sec.crates.splice(i,1);if(W.tgt&&W.tgt.ref===c)W.tgt=null}}
    else if(oreTotal(c)<=0)sec.clouds=sec.clouds.filter(x=>x!==c)}
  if(n){svXp(P,n);e.svGot=(e.svGot||0)+n}
  if(e.svGot&&W.t-(e.svGotT||0)>4){e.svGotT=W.t;ldSay(e,`Tractor beams: ${Math.round(e.svGot)} t taken aboard.`);e.svGot=0;svDone(P,'pull')}}
// drawn soft, in the pass that draws every glow (gfxFlash is called there for each ship in view)
const _svo={x:0,y:0,z:0},SV_C=[.44,.88,.78];
{const o=gfxFlash;gfxFlash=function(e){try{const L=e.svB;if(L&&!MUTE)for(let i=0;i<L.length;i++){if(!svDish(e,i,_svo))break;const c=L[i],k=.75+.25*Math.sin(W.t*9+i*2);capsule(_svo.x,_svo.y,_svo.z,c.x,c.y,c.z,9,SV_C,.05*k);capsule(_svo.x,_svo.y,_svo.z,c.x,c.y,c.z,3.2,SV_C,.14*k);sprite(_svo.x,_svo.y,_svo.z,7,SV_C,.5*k);sprite(c.x,c.y,c.z,20,SV_C,.22*k)}}catch(x){}return o.apply(this,arguments)}}

// ---- the pilot's key. Everything a Salvage ship's key does is here; a corvette's does it only with no ship targeted and a wreck ahead
function svNoMiner(P){return!S.training&&blHull(P.cls)&&!svCap(P)}
{const o=blPilotUpdate;blPilotUpdate=function(p,P,st,sec,dt){try{const C=svCap(P),hold=!!(keys.KeyF||mouse.r||touch.mine);p.svPt=0;p.svRu=0;
    if(C&&!P.docked){if(NET.cl&&p.ruDig)p.ruDig=0;const ru=hold&&svRuin(p);
      if(ru){p.blHeld=true;p.mining=null;svRuCut(p,P,ru,dt);return}
      if(hold&&!(P.cls==='corvette'&&W.tgt&&W.tgt.kind==='ship')){const pt=svAim(p,sec);
        if(pt){p.blHeld=true;p.mining=pt;p.svPt=pt.id;if(!(W.tgt&&W.tgt.ref===pt))W.tgt={kind:'wpt',ref:pt};if(!NET.cl)svCut(p,P,pt,dt,sec);return}}
      if(C.k==='ship'){const press=hold&&!p.blHeld;p.blHeld=hold;p.mining=null;if(press)ldSay(p,ruTarget(p)?'Ruins take a miner with a mining laser. A salvage laser cuts wrecks.':wptsIn(sec).length?`Salvage laser: point at a glowing section of the wreck, within ${SVG.rng} m.`:'Salvage laser: no wreck in reach. Wrecks show on the galaxy map as an amber ✕.');return}}
    else if(hold&&svNoMiner(P)&&W.tgt&&W.tgt.kind==='wpt'&&validTgt(W.tgt)&&svAhead(p,W.tgt.ref)<1e9){p.blHeld=true;p.mining=null;ldSay(p,SV_TXT,true);return}
  }catch(e){console.error(e)}return o.apply(this,arguments)}}
const SV_TXT='Mining gear does nothing to a wreck. It takes a Salvage ship, or a corvette with a Salvage Bay.';
// a miner's charge that strikes a wreck goes back in the magazine
{const o=blStick;blStick=function(sh,a,s){if(a&&a.wpt&&!S.training){const P=sh.P;if(P)P.blN=Math.min(blCap(P)||1,(P.blN||0)+1);blSay(P||S.player,SV_TXT,true);return}return o.apply(this,arguments)}}

// ---- ancient wrecks in space (517_ruins.js, sites with s.sec and no s.sid): salvage gear only, cut as 1148_salvgame.js has it
{const o=ruTarget;ruTarget=function(p){const s=o.apply(this,arguments);if(s&&!s.sid&&!SVG.ru&&!svCap(S.player))return null;return s}}
// a wreck, not a ruin: any site in space, a fallen capital, a hull in a gas giant
function svWk(s){return!!s&&s.sz!=='V'&&(s.sid?s.sz==='C'||pfGas(s.sid):!!s.sec)}
function svRuin(p){const s=ruTarget(p);return svWk(s)?s:null}
// the miner that points at one is told why nothing happens
function svRuMiner(p){SVG.ru=1;try{const s=ruTarget(p);return s&&!s.sid?s:null}finally{SVG.ru=0}}
{const o=ruDigRate;ruDigRate=function(P,s){if(svWk(s)&&svCap(P))return 1/RU.sz[s.sz].lt[1];return o.apply(this,arguments)}}
function svRuCut(p,P,s,dt){p.svRu=s.id;if(!NET.cl){ruDig(p,P,s,dt);return}p.ruDig=s.id;const G=sgTarget(s,p,sgDig(s));W.beams.push({src:p,x:G.T.x,y:G.T.y,z:G.T.z,ttl:.06,col:sgAimDist(p,G.T)<=G.tol?'#c8a8ff':'#ff9a7a',ml:1})}
{const o=blPilotUpdate;blPilotUpdate=function(p,P,st,sec,dt){try{if((keys.KeyF||mouse.r||touch.mine)&&svNoMiner(P)&&!P.docked&&svRuMiner(p)&&!ruTarget(p)){p.blHeld=true;p.mining=null;if(NET.cl)p.ruDig=0;ldSay(p,'An ancient hull in space takes a Salvage ship, or a corvette with a Salvage Bay.',true);return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the seams and the ring on the screen (1148's own drawing asks for a miner)
{const o=drawOverlay;drawOverlay=function(){const r=o.apply(this,arguments);try{const c=octx,p=W&&W.player,P=S&&S.player;if(!c||!p||!P||P.docked||W.dead||LR||!svCap(P)||blHull(P.cls))return r;
  const s=svRuin(p);if(!s||s.spent)return r;const dig=sgDig(s),ph=sgPhase(dig),G=sgTarget(s,p,dig),on=sgAimDist(p,G.T)<=G.tol;c.save();
  for(let i=0;i<SG.n;i++){const def=sgSeamDef(s,i);if(ph.core||i<ph.i)sgArc(c,def,0,1,'rgba(127,227,160,.55)',2);else if(i===ph.i){sgArc(c,def,0,ph.t,'rgba(127,227,160,.7)',3);sgArc(c,def,ph.t,1,'rgba(255,214,120,.95)',3)}else sgArc(c,def,0,1,'rgba(255,214,120,.22)',1.5,[5,6])}
  sgCircle(c,G.T,G.tol,on?'rgba(127,227,160,.95)':'rgba(255,140,110,.95)',2.5);const R=RUDG[s.id],live=R&&performance.now()-R.at<2000,heat=live?R.h:(p.sgHeat||0),lk=live?R.lk:(p.sgLock&&W.t<p.sgLock);
  c.font='600 12px "JetBrains Mono",monospace';c.textAlign='center';c.fillStyle=on?'rgba(127,227,160,.95)':'rgba(255,200,140,.95)';
  c.fillText(lk?'BEAM OVERHEATED':ph.core?`CORE CUT ${Math.floor(dig*100)}% · keep the crosshair in the ring`:`SEAM ${ph.i+1}/${SG.n} · ${Math.floor(dig*100)}% · follow the glowing head${heat>1?` · heat ${Math.round(heat)}%`:''}`,VW/2,VH/2-86);c.restore()}catch(e){console.error(e)}return r}}

// ---- the server's side for a guest: the section's id rides in the input's m (what the ship is working), an ancient wreck's in ru
{const o=netWorld;netWorld=function(dt){o.apply(this,arguments);try{const now=performance.now(),sec=S.sectors[W.sid];
  for(const e of W.ents.slice()){if(!e.rp||!e.alive)continue;const P=S.pilots[e.rp],C=svCap(P);if(!C||P.docked)continue;svPull(e,P,dt,sec);
    const u=MP.inp[e.rp];if(!u||now-u.at>600)continue;
    if(u.ru){const s=ruById(u.ru);if(svWk(s)&&!s.spent&&s.found&&s.found[e.rp])runAs(e.rp,()=>{const t=svRuin(e);if(t&&t.id===s.id)ruDig(e,P,s,dt)})}
    else if(u.m&&!(sec.clouds||[]).some(c=>c.id===u.m)){let pt=wptsIn(sec).find(x=>x.id===u.m);   // a section the guest's screen still shows after it's stripped: on to the next one ahead
      if(!pt||svAhead(e,pt)>=1e9)pt=svAim(e,sec);if(pt)svCut(e,P,pt,dt,sec)}}}catch(err){console.error(err)}}}
// a guest's screen: another ship's laser on a wreck (the shared code looked for rocks only)
{const o=applySnap;applySnap=function(m){const r=o.apply(this,arguments);try{const w=LW;if(w&&NET.cl&&m&&m.sid===w.sid){const L=wptsIn(S.sectors[w.sid]);if(L.length)for(const q of m.e){const mi=q[(q.length>16?8:1)+13];if(!mi)continue;const e=w.pup[q[0]];if(e&&!e.mining)e.mining=L.find(x=>x.id===mi)||null}}}catch(e){}return r}}

// ---- every frame: the player's own beams (host), everyone's beams and arms (drawn on each screen)
function svWorld(dt){const sec=S.sectors[W.sid];if(!sec)return;const p=W.player;if(p&&p.alive&&!S.player.docked&&!W.dead)svPull(p,S.player,dt,sec);
  for(const e of W.ents){if(e.type!=='ship'||!e.alive)continue;const bay=e.cls==='corvette';if(e.cls!=='salvor'&&!(bay&&svCap(svPilot(e))))continue;
    if(e.pup)svPull(e,e,dt,sec);if(e===p&&S.player.docked){e.svB=null;continue}if(bay)continue;
    let near=!!e.svB||!!e.mining||!!e.svRu;if(!near)for(const w of sec.wrecks||[])if(d3(w,e)<w.R+SVG.armR){near=true;break}
    const a=e.ecA||0,k=dt/2.2;e.ecA=near?Math.min(1,a+k):Math.max(0,a-k)}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(W&&S&&!S.unb)svWorld(dt)}catch(e){if(!SVG.err++)console.error(e)}return r},'2000_salvage');}SVG.err=0;

// ---- AI miners leave wrecks alone. Any pick they make sees no wreck at all; only the Brood's grazers and scavengers still do
{const o=wptsIn;wptsIn=function(){return SVG.hide?[]:o.apply(this,arguments)}}
function svHide(f){SVG.hide++;try{return f()}finally{SVG.hide--}}
{const o=npcThink;npcThink=function(e,dt){if(e&&e.side!=='brood'&&!e.svRun&&e.ai&&!S.training&&(e.role==='miner'||e.crewId||e.indId||e.pjRun||e.mrKey)){if(e.ai.ast&&e.ai.ast.wpt)e.ai.ast=null;const a=arguments,t=this;return svHide(()=>o.apply(t,a))}return o.apply(this,arguments)}}
{const o=mclRock;mclRock=function(){const a=arguments,t=this;return svHide(()=>o.apply(t,a))}}

// ---- what the screens say
{const o=keysNow;keysNow=function(){const k=o.apply(this,arguments);try{const P=S.player,p=W&&W.player;if(p&&!P.docked&&!W.bridge&&!W.gunseat&&svCap(P)&&(W.tgt&&W.tgt.kind==='wpt'||svRuin(p)||svAim(p,S.sectors[W.sid])))k.unshift([kb('mine'),'hold: cut the wreck'])}catch(e){}
  try{if(svNoMiner(S.player)&&W.tgt&&W.tgt.kind==='wpt')return k.filter(x=>x[1]!=='charge')}catch(e){}return k}}
{const o=pjxDetail;pjxDetail=function(j){return j&&j.kind==='salvage'?`A capital ship's wreck lies on ${esc(PLANETS[j.sid].name)}. Cut it with a Salvage ship, a corvette's Salvage Bay or a miner's mining laser: about ${rlTime(RU.sz.C.lt[1])} of beam. The Freeport Compact takes half of what comes out; the rest is yours.`:o.apply(this,arguments)}}
function svTip(){return svCap(S.player)?`Hold ${kb('mine')} with it ahead of you, within ${SVG.rng} m. All of it comes aboard${S.player.cls==='salvor'?'':' (at half a Salvage ship\'s rate)'}.`:'Needs a Salvage ship, or a corvette with a Salvage Bay.'}
