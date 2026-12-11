// ============================================================ capital upgrades: flak and jump drives (user, 4 Dec 2026)
// The user picked "Flak and jump. Players as well." Two upgrades a capital ship (carrier, destroyer, escort) can carry, built
// from gas and parts at a yard (both slots can be filled):
//   Jump drive tuning: the jump drive spins up CUP.jump.k times as fast (the live spin-up, and the hops out of sight).
//   Flak battery: every CUP.flak.cd seconds a burst at the nearest hostile fighter or bomber within CUP.flak.r, its lead point;
//     every hostile small craft within CUP.flak.ar of the burst takes CUP.flak.dmg. Never at capitals or stations.
//   The powers fit them at their yards when the warehouse holds the materials (jump drives first: they need no retuning).
//   You fit them to your own capital ships (docked at a station in their system, Overview) and a corvette's Weapons Bay can
//   mount the flak battery.
//   (11 Dec 2026) Two shield upgrades, gas-charged; a ship carries one or the other (the user chose "One or the other"):
//   Shield capacitor bank (Kryon): +35% shield capacity. Shield recharger (Nitrel): recharge 60% faster, starting 1.5 s after a
//   hit (was 2.5 s). Powers fit them after jump and flak: carriers the capacitor, destroyers and escorts the recharger (live, a
//   destroyer's capacitor did nothing: its shields drop while the main gun charges).
// The materials go aboard (t.upMat, in the ledger) and fall as debris with the ship. Off-screen fights measure flak only once a
// live batch has measured it (until then a flak ship fights out of sight as one without).
const CUP={flakN:{carrier:4,frigate:3,escort:2},jump:{k:1.35,cost:{hy:40,coil:20,plate:20},name:'Jump drive tuning'},flak:{cost:{gas:20,hy:20,plate:30,coil:10},name:'Flak battery',cd:2,r:1500,ar:120,dmg:70,spd:1400},cls:['carrier','escort','frigate'],
  // (user, 11 Dec 2026: "gas upgrades for cap ships to increase shields. Either recharge or capacity"; one or the other per ship)
  shc:{cost:{kr:15,lattice:2,plate:10},name:'Shield capacitor bank',k:1.35},shr:{cost:{nt:20,coil:6,wire:10},name:'Shield recharger',k:1.6,delay:1.5}};
const CUP_SH=['shc','shr'],CUP_KEYS=['jump','flak','shc','shr'];
// (user, 4 Dec 2026: "Carrier 4 but the rest is good") flak batteries by hull: carrier 4, destroyer 3, escort 2 (a corvette's
// Weapons Bay mounts 1); they fire in turn, and the fit's materials are per battery
function cupFlakN(t){return(t&&CUP.flakN[t.cls])||1}
// the shield upgrades scale by hull the same way (carrier 4, destroyer 3, escort 2 units of materials)
function cupScaled(k){return k==='flak'||CUP_SH.includes(k)}
function cupOK(t){return!!t&&CUP.cls.includes(t.cls)}
function cupHas(t,k){return!!(t&&t.up&&t.up[k])}
function capJumpK(t){return cupHas(t,'jump')?CUP.jump.k:1}
// (user, 4 Dec 2026: "color them according to the gas they are exploding with") a flak battery is charged with one gas: the one
// the fitter holds most of (its 'gas' cost is that gas); its bursts take that gas's colour
function cupGas(src){let g='hy',b=-1;for(const k of GASES){const n=src&&src[k]||0;if(n>b){b=n;g=k}}return g}
function cupCost(k,src,t){const c={},g=cupGas(src),m=cupScaled(k)?cupFlakN(t):1;for(const i in CUP[k].cost){const j=i==='gas'?g:i;c[j]=(c[j]||0)+CUP[k].cost[i]*m}return c}
// a capital carries one shield upgrade, and none on a hull without shields (a Brood ship, or one taken from the Brood)
function cupShOK(t){return!!t&&t.side!=='brood'&&!(t.prize&&t.prize.from==='brood')}
function cupWhyNot(t,k){if(!CUP_SH.includes(k))return'';if(!cupShOK(t))return'This hull has no shield generator.';const o=CUP_SH.find(x=>x!==k&&cupHas(t,x));return o?`It carries a ${CUP[o].name}: one shield upgrade per ship.`:''}
function cupFit(t,k,src){if(!cupOK(t)||cupHas(t,k)||!CUP[k]||cupWhyNot(t,k))return false;const c=cupCost(k,src,t);for(const i in c)if((src[i]||0)<c[i])return false;t.upMat=t.upMat||{};for(const i in c)inv.add(t.upMat,i,inv.take(src,i,c[i]));(t.up=t.up||{})[k]=1;if(k==='flak')t.up.gas=cupGas(src);if(CUP_SH.includes(k))cupShLive(t,k);return true}
// the powers fit them at their yards
function cupAiTick(){for(const t of S.frigates||[]){if(!cupOK(t)||!FAC_IDS.includes(t.side)||fOwn(t)||t.live||t.sector!==capBase(t))continue;const st=S.econ.stock[t.side];if(!st)continue;
  for(const k of['jump','flak',isCar(t)?'shc':'shr']){if(cupHas(t,k)||cupWhyNot(t,k))continue;const c=cupCost(k,st,t);let ok=true;for(const i in c)if((st[i]||0)<c[i]+20)ok=false;if(ok){cupFit(t,k,st);break}}}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training)cupAiTick()}catch(e){console.error(e)}return r},'652_landbays');}
// the ledger, and the wreck
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Fleets in muster']||(r.L['Fleets in muster']=rawZ());for(const t of S.frigates||[])if(t.upMat){const v=invVec(t.upMat);for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}}catch(e){console.error(e)}return r},'652_landbays');}
{const o=killFrigateToken;killFrigateToken=function(t,how){try{if(t&&t.upMat){toDebris(S.sectors[t.sector],t.upMat);t.upMat={};t.up={}}}catch(e){}return o.apply(this,arguments)}}
// ---- flak, live
function flakTarget(e,R){let best=null,bd=R;for(const o of W.ents){if(!o.alive||o.type!=='ship'||o.tok||o.role==='frigate'||o.role==='drone'||o.role==='limpet'||!hostE(e.side,o))continue;const d=d3(o,e);if(d<bd){bd=d;best=o}}return best}
function flakGasOf(e){const t=e&&e.tok;if(t&&t.up&&t.up.gas)return t.up.gas;if(e&&e.isPlayer)return cupGas(S.player.cargo);return'hy'}
// the burst's look (fxFlak, if defined, draws a gas-coloured flak burst)
function flakFx(lp,gas){if(typeof fxFlak==='function')return fxFlak(lp,gas);fxBoom(lp,26,ITEMS[gas]&&ITEMS[gas].col||'#ffcf8a')}
function flakBurst(e,T){const F=CUP.flak,lp=leadPoint({x:e.x,y:e.y,z:e.z,vx:0,vy:0,vz:0},T,F.spd);let n=0;
  for(const o of W.ents){if(!o.alive||o.type!=='ship'||o.tok||o.role==='frigate'||!hostE(e.side,o))continue;if(hyp(o.x-lp.x,o.y-lp.y,o.z-lp.z)<F.ar){damageShip(o,F.dmg,e.side,{x:lp.x,y:lp.y,z:lp.z,src:e},'flak');n++}}
  if(!MUTE&&W.player&&d3(e,W.player)<6000){try{flakFx(lp,flakGasOf(e))}catch(err){}}return n}
function flakTick(e,dt){const n=cupFlakN(e.tok);if(!e.flak||e.flak.length!==n)e.flak=Array.from({length:n},(_,i)=>({cd:CUP.flak.cd*i/n+rnd(.2)}));for(const b of e.flak){b.cd-=dt;if(b.cd>0)continue;const T=flakTarget(e,CUP.flak.r);if(!T){b.cd=.5;continue}flakBurst(e,T);b.cd=CUP.flak.cd}}   /* each battery its own burst, in turn */
{const o=frigateThink;frigateThink=function(e,dt){const r=o.apply(this,arguments);try{if(!NET.cl&&e.alive&&e.tok&&cupHas(e.tok,'flak')&&!jamDark(e))flakTick(e,dt)}catch(err){}return r}}
// a corvette's Weapons Bay can mount the flak battery
try{CVM.opt.weapons.push(['flak','Flak battery'])}catch(e){}
{const o=cvGun;cvGun=function(e,i,S0,G,dt){const k=cvOpt(e.isPlayer?S.player:e,i,'weapons');if(k!=='flak')return o.apply(this,arguments);G.cd-=dt;if(G.cd>0)return;const T=flakTarget(e,CUP.flak.r);if(!T){G.cd=.5;return}flakBurst(e,T);G.cd=CUP.flak.cd}}
// ---- your own capital ships: fitted at a station in their system (the Overview)
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(!c||c.kind!=='station'||!P)return h;const mine=(S.frigates||[]).filter(t=>fMine(t)&&cupOK(t)&&t.sector===P.sector);if(!mine.length)return h;
  let d=`<div class="rcard"><div class="rt"><span>Capital upgrades</span><span class="rv">${mine.length} ship${mine.length>1?'s':''} here</span></div><div class="note" style="margin:6px 0">${esc(CUP.jump.name)}: spins up ${Math.round((CUP.jump.k-1)*100)}% faster. ${esc(CUP.flak.name)}: bursts at hostile fighters within ${(CUP.flak.r/1000).toFixed(1)} km. ${esc(CUP.shc.name)}: +${Math.round((CUP.shc.k-1)*100)}% shield capacity. ${esc(CUP.shr.name)}: shields recharge ${Math.round((CUP.shr.k-1)*100)}% faster and start ${CUP.shr.delay} s after a hit. One shield upgrade per ship. Built from your hold.</div>`;
  for(const t of mine){d+=`<div class="act" style="margin:4px 0"><b style="min-width:140px;display:inline-block">${esc(t.name||CLASSES[t.cls].name)}</b>`;for(const k of CUP_KEYS){if(CUP_SH.includes(k)&&!cupShOK(t))continue;const why=cupWhyNot(t,k);const cost=Object.entries(cupCost(k,P.cargo,t)).map(([i,n])=>`${n} ${ITEMS[i].name}`).join(', ');
      d+=cupHas(t,k)?`<span class="note" style="margin-right:10px">✓ ${esc(CUP[k].name)}</span>`:why?'':`<button class="btn sm" data-act="capup" data-arg="${t.id}:${k}" title="${esc(cost)}">Fit ${esc(CUP[k].name)}</button>`}d+=`</div>`}
  h+=d+`</div>`}catch(e){console.error(e)}return h}}
{DOCK_ACT.on(["capup"],o=>function(act,arg){if(act!=='capup')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}const P=S.player,[id,k]=String(arg).split(':'),t=(S.frigates||[]).find(x=>String(x.id)===id);
  if(!t||!fMine(t)||t.sector!==P.sector||!CUP[k]){dockErr='That ship isn\'t here.';return}if(cupHas(t,k)){dockErr='Fitted already.';return}{const why=cupWhyNot(t,k);if(why){dockErr=why;return}}
  if(!cupFit(t,k,P.cargo)){dockErr=`${CUP[k].name} needs ${Object.entries(cupCost(k,P.cargo,t)).map(([i,n])=>`${n} ${ITEMS[i].name}`).join(', ')} in your hold.`;return}dockErr=`✓ ${CUP[k].name} fitted to ${t.name||CLASSES[t.cls].name}.`;try{renderDock()}catch(e){}},'652_landbays');}
try{CO_REMOTE.add('capup')}catch(e){}
// ---- shield upgrades, live: the capacitor scales the ship's shield capacity, the recharger its recharge (through pmul 'shd',
// which only the capital shield recharge reads) and its wait after a hit
function cupShSt(e,t,k){if(!e||!e.st)return;if(k==='shc'){const was=e.st.sCap||0;if(!was)return;const sc=was*CUP.shc.k;e.st={...e.st,sCap:sc};return}if(k==='shr')e.st={...e.st,shDelay:CUP.shr.delay}}
function cupShLive(t,k){try{const w=WORLDS[t.sector],e=w&&w.ents.find(x=>x.tok===t&&x.alive);if(e)cupShSt(e,t,k)}catch(err){}}
{const o=spawnFrigate;spawnFrigate=function(t,arrive){const e=o.apply(this,arguments);try{if(e&&t&&t.up){let sc=false;for(const k of CUP_SH)if(cupHas(t,k)){cupShSt(e,t,k);if(k==='shc')sc=true}
  if(sc)e.shield=Math.min(e.st.sCap,t.shield||e.st.sCap)}}catch(err){console.error(err)}return e}}
{const o=pmul;pmul=function(t,k){const v=o.apply(this,arguments);return k==='shd'&&cupHas(t,'shr')?v*CUP.shr.k:v}}
// ---- out of sight: hunter groups blend toward the live +SC / +SR tables (lfHunt, 04_strategy.js); a fitted capital trading
// fire with capitals, a station's or an outpost's guns takes this share of the hull damage an unfitted one takes, measured
// live (tools/calib_caps.py, the hull a capital lost to two destroyers in 90 s, fitted against unfitted)
// (11 Dec 2026, 30-110 fights each) escort .66 / .78; destroyer 1.0 / .91 (its shields drop while the main gun charges, so the
// capacitor's extra capacity is rarely up; 1.04 measured, held at 1); carrier (no craft aboard) .95 / .90
const CUP_TAKE={escort:{shc:.66,shr:.78},frigate:{shc:1,shr:.91},carrier:{shc:.95,shr:.9}};
function cupShTake(t){const T=t&&t.up&&CUP_TAKE[t.cls];if(!T)return 1;for(const k of CUP_SH)if(t.up[k])return T[k];return 1}
