//@src 562_cvfit.js
// ============================================================ the Corvette, stage 2: modules as parts, fitting, mass (29 Nov 2026)
// PLANETFALL_DESIGN.md "Corvette modules": "We will need a new category called Corvette Parts." Each of the eleven modules is a
// real part (cv_<key>), built from components like any other: fabricated at a dock (Trade → Fabricate → Corvette Parts),
// sold in a market's Corvette Parts group where a station has them in store. The powers' home stations and the freeports
// build one of each now and then from their own stores (mass conserved, nothing created). A fitted module belongs to the ship:
// fitted and removed free at any dock under Loadout, into and out of your hangar or vault; it goes into a stored ship's record
// with it; when the corvette is destroyed its modules are blown into the wreck with the other fitted upgrades.
// Stacking: three sockets, any module in any socket, but at most one Intel Suite, Stealth Suite and Mining Bay on a
// ship (Troop Bays stack, 3 companies each: user, 29 Nov 2026) (user, 29 Nov 2026: a corvette does other hulls' roles slightly worse than the dedicated ships, never better).
// Mass: no grades; every module costs speed by its mass, about 3% a point (a Cargo Bay or Hangar Bay is heavy, a suite light).
// The Engine Booster gives +20% speed, +25% afterburner and +15% turn; a Cargo Bay +80 t of hold; an Armour Bay +25% hull and shields.
const CVF={pt:.03,
  rc:{weapons:{plate:4,coil:2,wire:2},payload:{plate:3,coil:2,wire:2},hangar:{plate:6,wire:2,coil:1},tender:{plate:3,wire:3,coil:2},troops:{plate:5,wire:2},
    cargo:{plate:6},smuggling:{plate:5,coil:2},intel:{wire:4,coil:3},stealth:{coil:4,wire:2,plate:1},booster:{plate:2,coil:3,wire:2},prospector:{wire:3,coil:2,plate:1},mining:{plate:4,wire:3,coil:2},armour:{plate:6,lattice:1,coil:1}},
  mass:{weapons:2,payload:2,hangar:3,tender:2,troops:3,cargo:2,smuggling:2,intel:1,stealth:1,booster:1,prospector:1,mining:2,armour:3},
  one:new Set(['intel','stealth','mining']),cargo:80,
  // (9 Dec 2026, the user: "a new module for the Corvette that improves the armor hull and shield") each Armour Bay: +25% hull, +25% shield
  // capacity, 4 points of damage reduction on hull hits; heavy (mass 3); they stack like Cargo Bays
  arm:{hull:.25,sh:.25,dr:.04}};
for(const[k,n]of CV.mods){const id='cv_'+k;ITEMS[id]={name:n,recipe:{...CVF.rc[k]},col:'#c9b48a',cvm:k};ITEM_ORDER.push(id);CRAFTABLE.push(id)}
function cvId(k){return'cv_'+k}
function cvMass(fit){return cvFit(fit).reduce((a,k)=>a+(k?CVF.mass[k]:0),0)}
// can module k go in socket i of fit F? (the rest stays as it is)
function cvCanFit(F,i,k){if(!CV_KEYS.includes(k))return'No such module.';if(CVF.one.has(k)&&cvFit(F).some((x,j)=>j!==i&&x===k))return`One ${cvMod(k)[1]} to a ship.`;return''}
// the stats a fit gives a corvette's own (st from shipStats); kept on the ship as st.cvK so it is applied once
function cvStats(st,fit){if(!st||st.cvK)return st;const f=cvFit(fit),pts=cvMass(f),k=Math.max(.6,1-CVF.pt*pts),bo=f.includes('booster');
  const o=Object.assign({},st);o.cvK=1;o.maxSpd*=k*(bo?1.2:1);o.thrust*=k*(bo?1.2:1);o.turn*=bo?1.15:1;if(o.boost)o.boost*=bo?1.25:1;o.cargo=(o.cargo||0)+CVF.cargo*f.filter(x=>x==='cargo').length;
  const ar=f.filter(x=>x==='armour').length;if(ar){o.hull*=1+CVF.arm.hull*ar;o.sCap*=1+CVF.arm.sh*ar;o.dr=(o.dr||0)+CVF.arm.dr*ar}return o}
{const o=refreshPlayerStats;refreshPlayerStats=function(){const r=o.apply(this,arguments);try{const P=S&&S.player,p=W&&W.player;if(p&&P&&P.cls==='corvette'){const h=p.st.hull;p.st=cvStats(p.st,P.cvm)}}catch(err){console.error(err)}return r}}
// a pilot's ship stats with its corvette fit counted (Matt, 9 Dec 2026: a guest's Armour Bay corvette couldn't be repaired
// past the bare hull: the host's docked stand-in for the guest, runAs's ghost, was built without the fit)
function fitStats(P){const st=shipStats(P.faction,P.cls,P.tiers,P.tune);return P.cls==='corvette'?cvStats(st,P.cvm):st}
// a guest's corvette on the host (MP.rp): its fit sets its stats too, as the guest's own page does (Matt, 9 Dec 2026: an
// Armour Bay corvette flown as a guest flared its shields every few seconds: the guest's page counted the Armour Bay, the host
// didn't, so each sync knocked the shield back to the bare hull's cap)
function cvRpStats(e,P){if(!e||!P||e.cls!=='corvette'||!e.st||e.st.cvK)return;e.st=cvStats(e.st,P.cvm);e.hull=clamp(P.hull||e.st.hull,1,e.st.hull);e.shield=clamp(P.shield||0,0,e.st.sCap)}
{const o=spawnRP;spawnRP=function(pid){const r=o.apply(this,arguments);try{cvRpStats(MP.rp[pid],S.pilots[pid])}catch(err){console.error(err)}return r}}
// AI and dev corvettes: their fit sets their stats once
function cvNpcStats(e){if(e&&e.cls==='corvette'&&e.st&&!e.st.cvK)e.st=cvStats(e.st,e.cvm)}
{const o=devCorvettes;devCorvettes=function(){const r=o.apply(this,arguments);try{for(const e of W.ents)if(e.cls==='corvette'&&!e.isPlayer)cvNpcStats(e)}catch(err){}return r}}

// ---- a fitted module belongs to the ship: stored with it, stripped into storage (or the wreck) with the other upgrades
{const o=shipBare;shipBare=function(R){if(R&&R.cls==='corvette'&&cvFit(R.cvm).some(Boolean))return false;return o.apply(this,arguments)}}
{const o=shipStrip;shipStrip=function(R,into){const r=o.apply(this,arguments);try{if(R&&R.cvm){for(const k of cvFit(R.cvm))if(k)inv.add(into,cvId(k),1);R.cvm=[null,null,null]}}catch(err){console.error(err)}return r}}
{const o=shipRec;shipRec=function(P){const r=o.apply(this,arguments);if(P&&P.cls==='corvette')r.cvm=cvFit(P.cvm);return r}}   // the record carries the fit; shipLoad then sets the new ship's
{const o=shipLoad;shipLoad=function(P,r){const x=o.apply(this,arguments);P.cvm=r&&r.cls==='corvette'?cvFit(r.cvm):[null,null,null];return x}}
function cvItems(fit){const o={};for(const k of cvFit(fit))if(k)inv.add(o,cvId(k),1);return o}
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const Y=r.L['Your ship, hold, vault'];for(const P of allPilots()){if(!P)continue;const L=[P.cls==='corvette'?P.cvm:null,...(P.ships||[]).map(x=>x&&x.cls==='corvette'?x.cvm:null)];
    for(const f of L){if(!f)continue;const v=invVec(cvItems(f));for(const e of RAWS){Y[e]+=v[e];r.tot[e]+=v[e]}}}}catch(err){console.error(err)}return r},'562_cvfit');}
// a corvette bought new comes bare (stage 1 set P.cvm); switching away strips it through shipStrip above

// ---- fitting at a dock: Loadout shows the three sockets for a corvette
// (Matt, 9 Dec 2026: "This screen is very confusing") one card per socket: the socket's name and where it sits, the module, what
// it does and its mass; its gun choice or ammunition; then plain actions (change module, move or swap to another socket, remove)
const CV_SKN=['Spine','Port','Starboard'];
try{const st=document.createElement('style');st.id='cvfitLook';st.textContent=`
.cvfit{margin:0 0 16px;padding:12px 14px;border:1px solid var(--line,#333);border-radius:8px}
.cvfit .cvf-top{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap}.cvfit .cvf-top .h3{flex:1;margin:0}
.cvfit .cvf-mass{font:11px var(--f-mono);letter-spacing:.08em;color:var(--dim);padding-bottom:5px}.cvfit .cvf-mass b{color:var(--ivory);font-weight:600}
.cvfit .cvf-note{margin:6px 0 12px;max-width:760px}
.cvfit .cvf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px}
.cvfit .cvsk{display:flex;flex-direction:column;gap:8px;padding:10px 12px;background:rgba(89,199,255,.04);border:1px solid rgba(89,199,255,.22);border-left:2px solid #59c7ff;min-width:0}
.cvfit .cvsk.empty{border-left-color:rgba(89,199,255,.3);border-style:dashed;border-left-style:solid;background:transparent}
.cvfit .cvsk-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.cvfit .cvsk-n{font:600 10.5px var(--f-mono);letter-spacing:.18em;text-transform:uppercase;color:#7fb4d9}
.cvfit .cvsk-ms{font:10.5px var(--f-mono);color:var(--dim)}
.cvfit .cvsk-m{font:600 17px var(--f-ui);color:#eaf4ff;letter-spacing:.02em;line-height:1.1;margin-top:-4px}.cvfit .cvsk-m.dim{color:var(--faint,#5f7189)}
.cvfit .cvsk-d{font-size:12.5px;line-height:1.35;color:#93a6bd;margin-top:-4px}
.cvfit .cvsk-l{font:600 10px var(--f-mono);letter-spacing:.16em;text-transform:uppercase;color:var(--dim);flex:none;min-width:64px}
.cvfit .cvsk-o{display:flex;flex-direction:column;gap:5px;padding-top:8px;border-top:1px solid rgba(89,199,255,.12)}
.cvfit .cvseg{display:flex;flex-wrap:wrap;gap:4px}
.console .cvfit .cvseg .btn{flex:1 1 auto;padding:4px 8px;color:#9fb6cf;background:rgba(89,199,255,.04);border-color:rgba(89,199,255,.25)}
.console .cvfit .cvseg .btn.on,.console .cvfit .cvseg .btn[aria-pressed="true"]{background:#59c7ff;border-color:#59c7ff;color:#06101c;text-shadow:none;box-shadow:0 0 10px rgba(89,199,255,.35)}
.cvfit .cvsk-ammo{display:flex;gap:6px}
.cvfit .cvam{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 4px;border:1px solid rgba(89,199,255,.2);background:rgba(89,199,255,.05);font:10px var(--f-mono);letter-spacing:.08em;text-transform:uppercase;color:var(--dim);text-align:center}
.cvfit .cvam b{font:600 16px var(--f-mono);color:#eaf4ff;letter-spacing:0}.cvfit .cvam b i{font-style:normal;font-size:11px;color:var(--dim);font-weight:400}
.cvfit .cvam.low{border-color:rgba(240,178,74,.45)}.cvfit .cvam.low b{color:var(--amber)}
.cvfit .cvsk-tip{font-size:11.5px;line-height:1.35;color:var(--dim)}
.cvfit .cvsk-a{display:flex;flex-direction:column;gap:6px;margin-top:auto;padding-top:8px;border-top:1px solid rgba(89,199,255,.12)}
.cvfit .cvsk-row{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.cvfit .cvsel{flex:1 1 60px;min-width:0;font:inherit;font-size:12.5px;padding:3px 6px;background:#0b1222;color:var(--ivory);border:1px solid rgba(89,199,255,.35);border-radius:0}
.console .cvfit .cvsk-rm{margin-left:auto;color:#ff9b91;border-color:rgba(255,93,79,.45);background:transparent}
.console .cvfit .cvsk-rm:hover:not(:disabled){color:#fff;background:rgba(255,93,79,.25);border-color:var(--danger)}
`;document.head.appendChild(st)}catch(e){}
function cvFitHtml(c,P){const F=cvFit(P.cvm),srcs=[P.cargo,c.storage],pts=cvMass(F),line=cvSockets(P.faction),vn=esc(c.storageName.toLowerCase());
  let h=`<div class="cvfit"><div class="cvf-top"><div class="h3">Corvette modules</div>`;
  if(!line)return h+`</div><p class="note" style="margin:0">The ${esc(FAC(P.faction).hulls.corvette)} has its own fixed kit and no sockets.</p></div>`;
  h+=`<span class="cvf-mass" title="Each point of module mass slows the ship">Module mass <b>${pts}</b> · ${pts?`speed <b>−${Math.round(Math.min(.4,pts*CVF.pt)*100)}%</b>`:'no slowdown'}</span></div>`;
  h+=`<p class="note cvf-note">Fitting, moving and removing modules is free at any dock. New modules come from your hold or ${vn}; removed ones go to your ${vn}. One Intel Suite and one Stealth Suite to a ship.</p><div class="cvf-grid">`;
  F.forEach((k,i)=>{const have=CV_KEYS.filter(m=>countIn(cvId(m),srcs)>0&&!cvCanFit(F,i,m)&&m!==k),M=k&&cvMod(k);
    h+=`<div class="cvsk${k?'':' empty'}"><div class="cvsk-h"><span class="cvsk-n">Socket ${i+1} · ${CV_SKN[i]}</span>${k?`<span class="cvsk-ms">mass ${CVF.mass[k]}</span>`:''}</div>`;
    h+=k?`<div class="cvsk-m">${esc(M[1])}</div><div class="cvsk-d">${esc(M[2])}</div>`:`<div class="cvsk-m dim">Empty</div><div class="cvsk-d">${have.length?'Pick a module below to fit it here.':'No module in your hold or '+vn+' to fit.'}</div>`;
    if(k&&typeof cvOptHtml==='function')h+=cvOptHtml(i,k,P);
    h+=`<div class="cvsk-a">`;
    if(have.length)h+=`<div class="cvsk-row"><span class="cvsk-l">${k?'Replace':'Fit'}</span><select class="cvsel" data-i="${i}" aria-label="Module for socket ${i+1}">${have.map(m=>`<option value="${m}">${esc(cvMod(m)[1])} (${countIn(cvId(m),srcs)})</option>`).join('')}</select><button class="btn sm${k?'':' pri'}" data-act="cvfit" data-arg="${i}:" data-cvsel="${i}" title="${k?'Fit the chosen module here; the '+esc(M[1])+' goes to your '+vn:'Fit the chosen module in this socket'}">${k?'Swap':'Fit'}</button></div>`;
    if(k)h+=`<div class="cvsk-row"><span class="cvsk-l">Move to</span>${[0,1,2].filter(j=>j!==i).map(j=>`<button class="btn sm" data-act="cvmove" data-arg="${i}:${j}" title="Move the ${esc(M[1])} to socket ${j+1} (${CV_SKN[j].toLowerCase()})${F[j]?', swapping it with the '+esc(cvMod(F[j])[1]):''}">${CV_SKN[j]}${F[j]?' ⇄':''}</button>`).join('')}<button class="btn sm cvsk-rm" data-act="cvrm" data-arg="${i}" title="Take the ${esc(M[1])} out; it goes to your ${vn}">Remove</button></div>`;
    h+=`</div></div>`});
  h+=`</div>`;
  if(!CV_KEYS.some(m=>countIn(cvId(m),srcs)>0))h+=`<p class="note cvf-note" style="margin:10px 0 0">No spare modules in your hold or ${vn}. Buy them in the Market under Corvette Parts, or fabricate them (Trade → Fabricate → Corvette Parts).</p>`;
  if(typeof cvStoreHtml==='function')h+=cvStoreHtml(c,P);
  return h+'</div>'}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(dockTab!=='upg'||!P||P.cls!=='corvette'||S.unb)return r;const body=$('dBody');if(!body||body.querySelector('.cvfit'))return r;
  const d=document.createElement('div');d.innerHTML=cvFitHtml(dockCtx(),P);body.insertBefore(d.firstChild,body.firstChild);
  for(const b of body.querySelectorAll('[data-cvsel]')){const s=body.querySelector(`.cvsel[data-i="${b.dataset.cvsel}"]`);const set=()=>{b.dataset.arg=b.dataset.cvsel+':'+(s?s.value:'')};set();if(s)s.addEventListener('change',set)}}catch(err){console.error(err)}return r},'562_cvfit');}
function cvFitDo(P,c,act,arg){const F=cvFit(P.cvm),srcs=[P.cargo,c.storage];
  if(act==='cvrm'){const i=+arg;if(!(i>=0&&i<3)||!F[i])return'Nothing fitted there.';inv.add(c.storage,cvId(F[i]),1);const n=cvMod(F[i])[1];F[i]=null;P.cvm=F;refreshPlayerStats();return`✓ ${n} removed to your ${c.storageName.toLowerCase()}.`}
  const[a,k]=String(arg).split(':'),i=+a;if(!(i>=0&&i<3))return'No such socket.';const why=cvCanFit(F,i,k);if(why)return why;if(!takeFrom({[cvId(k)]:1},srcs))return`No ${cvMod(k)[1]} in your hold or ${c.storageName.toLowerCase()}.`;
  const old=F[i];if(old)inv.add(c.storage,cvId(old),1);F[i]=k;P.cvm=F;refreshPlayerStats();return`✓ ${cvMod(k)[1]} fitted in socket ${i+1}${old?`; the ${cvMod(old)[1]} went to your ${c.storageName.toLowerCase()}`:''}.`}
// (3 Dec 2026, user: "choose where each module is slotted in layout") move a fitted module to another socket, swapping with whatever
// is there; its gun or load choice, ammunition and berths go with it. Free at any dock, like fitting.
function cvMove(P,i,j){if(!(i>=0&&i<3&&j>=0&&j<3)||i===j)return'No such socket.';const F=cvFit(P.cvm);if(!F[i])return'Nothing fitted there.';
  const sw=a=>{if(!Array.isArray(a))return a;const b=a.slice();while(b.length<3)b.push(null);[b[i],b[j]]=[b[j],b[i]];return b};
  P.cvm=sw(F);P.cvo=sw(P.cvo||[null,null,null]);P.cva=sw(P.cva||[0,0,0]);if(P.cvo2)P.cvo2=sw(P.cvo2);if(P.cvb)P.cvb=sw(P.cvb);refreshPlayerStats();
  return`✓ ${cvMod(F[i])[1]} moved to socket ${j+1}${F[j]?`; the ${cvMod(F[j])[1]} went to socket ${i+1}`:''}.`}
{DOCK_ACT.on(["cvmove"],o=>function(act,arg){if(act==='cvmove'&&S&&S.player){const P=S.player;if(P.cls!=='corvette'||!P.docked){dockErr='Move modules on a corvette at a dock.';return}if(!cvSockets(P.faction)){dockErr='This corvette has no sockets.';return}
    const[a,b]=String(arg).split(':').map(Number);dockErr=cvMove(P,a,b);return}return o.apply(this,arguments)},'562_cvfit');}
{DOCK_ACT.on(["cvfit","cvrm"],o=>function(act,arg){if((act==='cvfit'||act==='cvrm')&&S&&S.player){const P=S.player;if(P.cls!=='corvette'||!P.docked){dockErr='Fit modules to a corvette at a dock.';return}if(!cvSockets(P.faction)){dockErr='This corvette has no sockets.';return}
    const c=dockCtx();if(!c||!c.storage){dockErr='Nowhere to store modules here.';return}dockErr=cvFitDo(P,c,act,arg);return}return o.apply(this,arguments)},'562_cvfit');}

// ---- the market and the fabricator: a Corvette Parts group
MK_GN.cvp='Corvette Parts';
{const o=mkGroup;mkGroup=function(k){return ITEMS[k]&&ITEMS[k].cvm?'cvp':o.apply(this,arguments)}}
// (13_hud_dock_map.js and 211_market2.js list the group: the market's top row and the fabricator's kinds)

// ---- the powers' home stations and the freeports build a module now and then from their own stores
function cvStockTick(){if(!S||S.unb||S.training||NET.cl||(S.T||0)<300)return;if(Math.random()>.06)return;const k=pick(CV_KEYS),id=cvId(k);
  for(const f of FAC_IDS){const st=S.econ.stock[f];if(st&&!(st[id]>0))craftAbstract(st,id,1,1)}
  for(const sid in S.stations){const R=S.stations[sid];if(R&&isFreeF(R)&&Math.random()<.5){const st=dStore(R);if(st&&!(st[id]>0))craftAbstract(st,id,1,1)}}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{cvStockTick()}catch(err){console.error(err)}return r},'562_cvfit');}
