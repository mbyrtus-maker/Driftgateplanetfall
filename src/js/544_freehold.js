//@src 544_freehold.js
// ============================================================ the Freehold line: a declared player faction's own ships (28 Nov 2026)
// The user's decisions (PLANETFALL_DESIGN, "The Freehold line and player-faction production"):
//  - A declared faction's ships are the Freehold designs (tools/previews/freehold*.py, packed as dz_*): fighters
//    Quill, Spur, Warden; scouts Outrider, Pathfinder; bombers Ram, Breaker; miners Spade, Quarry, Bedrock; haulers Packet,
//    Drover, Caravan; capitals Marshal, Arbiter, Homestead; the signature Lodestar. Painted in the founder's company colour.
//  - Stats: each hull's class standard, plus the faction's brand trait, chosen when it declares (FH.TR: one strength +12%,
//    one weakness -12%, the shape of a power's trait).
//  - Any hull that would start with a gun starts with a laser (its design's slot list).
//  - Founder and members fly the line: their design line (P.faction) becomes 'freehold' while they belong to a declared
//    faction (the old line is kept in P.fac0 and comes back when they leave or the faction falls), and a hull bought anywhere
//    is built to it. The faction's AI ships (crews, garrisons, capitals) take it through the 'player' side (fmFac).
//  - The Lodestar, the line's signature hull (a Bomber converted at a Station shipyard of yours, as the powers' signature
//    hulls are at their home yards): no torpedoes. Its "torpedo" is a composite beam: with a lock (as a torpedo needs), right
//    click (or C) fires the five arm
//    emitters, whose beams meet at a focus ahead of the nose and run on as one beam for LB.dur seconds, near a torpedo's
//    damage in all (torpedo multipliers on capitals and stations), then a long cooldown. While it fires the ship can barely
//    turn (LB.turn), so it is a siege weapon, not an anti-fighter laser.
// 'freehold' is a design line only: never a side, owner or power (FAC_IDS keeps the three powers).
const FH={
  mdl:{interceptor:'dz_quill',striker:'dz_spur',heavy:'dz_warden',scout:'dz_outrider',scout2:'dz_pathfinder',bomber:'dz_ram',gunboat:'dz_breaker',
    skiff:'dz_spade',prospector:'dz_quarry',dredger:'dz_bedrock',courier:'dz_packet',freighter:'dz_drover',bulker:'dz_caravan',
    escort:'dz_marshal',frigate:'dz_arbiter',carrier:'dz_homestead',lodestar:'dz_lodestar'},
  TR:{hull:'Hull',shield:'Shields',energy:'Reactor',speed:'Speed',turn:'Agility',dmg:'Weapons'},k:.12};
const LB={dur:2.4,cd:14,range:2600,k:.9,turn:.12,ag:.3,e:40};
FACTIONS.freehold={name:'Freehold Line',short:'Freehold',get col(){return fhCol()},fill:'#1d2026',trait:{},traitText:'Your faction\'s brand trait',blurb:'A declared faction\'s own ships.',
  hulls:Object.assign({},FACTIONS.halcyon.hulls,{interceptor:'Quill',striker:'Spur',heavy:'Warden',scout:'Outrider',scout2:'Pathfinder',bomber:'Ram',gunboat:'Breaker',skiff:'Spade',prospector:'Quarry',dredger:'Bedrock',
    courier:'Packet',freighter:'Drover',bulker:'Caravan',escort:'Marshal',frigate:'Arbiter',carrier:'Homestead',lodestar:'Lodestar',gannet:'Gannet',bombard:'Bombard',vesper:'Vesper'}),
  station:'Freehold Station',depot:'Freehold Depot',shot:'pulse'};
for(const f of FAC_IDS)FACTIONS[f].hulls.lodestar='Lodestar';
MDL_HULL.freehold=[.6,.61,.62];
FAC_MDL.freehold=Object.assign({},FH.mdl);DST.mdl.freehold='dz_arbiter';
// the founder whose faction the viewer (or the pilot a guest's action runs as) flies for, and its colour
function fhFounder(P){P=P||S&&S.player;const F=P&&facFounder(P);if(F)return F;return allPilots().find(Q=>Q&&Q.decl)||null}
function fhCol(){try{const F=fhFounder();return F?coCol(pkeyOf(F)):CO_DEF}catch(e){return'#f0b24a'}}
function fhTrait(P){const F=fhFounder(P),t=F&&F.decl&&F.decl.trait;return t&&FH.TR[t.up]&&FH.TR[t.down]&&t.up!==t.down?t:null}
function fhTraitText(t){return t?`${FH.TR[t.up]} +${Math.round(FH.k*100)}% · ${FH.TR[t.down]} −${Math.round((FH.kd||FH.k)*100)}%`:'no brand trait yet'}
// a design for every class in the line: its model, the brand trait as its stat multipliers, and its slots with lasers for guns
const FH_D={};
function fhDesign(cls){const m=FH.mdl[cls];if(!m||!CLASSES[cls])return null;const t=fhTrait(),key=cls+'|'+(t?t.up+t.down:'');if(FH_D[key])return FH_D[key];
  const b=HULL_SLOTS[cls==='lodestar'?'bomber':cls]||{w:['gun','laser'],u:['land']};let w=b.w.map(k=>k==='gun'?'laser':k);if(cls==='lodestar')w=w.filter(k=>k!=='torpedo').concat(['laser']);
  const d={m,name:FACTIONS.freehold.hulls[cls],w,u:b.u.slice(),txt:fhTraitText(t)};if(t){d[t.up]=1+FH.k;d[t.down]=1-(FH.kd||FH.k);if(t.up==='energy')d.regen=1+FH.k;if(t.down==='energy')d.regen=1-(FH.kd||FH.k);if(t.up==='speed')d.acc=1+FH.k;if(t.down==='speed')d.acc=1-(FH.kd||FH.k)}
  return FH_D[key]=d}
{const o=designOf;designOf=function(fac,cls){if(fac==='freehold')return fhDesign(cls);return o.apply(this,arguments)}}
// ---- the brand trait, chosen when declaring (older declared factions pick it on the Allegiance tab)
let fhPick={up:null,down:null};
function fhSetTrait(P,arg){const[u,d]=String(arg||'').split(':');if(!FH.TR[u]||!FH.TR[d]||u===d)return'Choose one strength and one weakness for your faction\'s ships.';
  if(!P.decl)return'You lead no faction.';if(fhTrait(P)&&P.decl.trait.set)return'Your faction\'s brand trait is set.';P.decl.trait={up:u,down:d,set:1};for(const k in FH_D)delete FH_D[k];fhRefresh();return`✓ Your faction's ships: ${fhTraitText(P.decl.trait)}.`}
{DOCK_ACT.on(["declare","fhtrait","hull"],o=>function(act,arg){const P=S.player;
  if(act==='declare'){const[u,d]=String(arg||'').split(':');if(!FH.TR[u]||!FH.TR[d]||u===d){dockErr='Choose your faction\'s brand trait first: one strength and one weakness for its ships.';return}
    o.apply(this,arguments);if(P.decl&&!P.decl.trait){P.decl.trait={up:u,down:d,set:1};for(const k in FH_D)delete FH_D[k];fhSync(P);if(String(dockErr).startsWith('✓'))dockErr+=` Its ships are the Freehold line: ${fhTraitText(P.decl.trait)}.`}return}
  if(act==='fhtrait'){dockErr=fhSetTrait(P,arg);return}
  if(act==='hull'){const r=o.apply(this,arguments);fhSync(P);return r}
  return o.apply(this,arguments)},'544_freehold');}
CO_REMOTE.add('fhtrait');
{const o=coClick;coClick=function(act,arg){if(act==='fhpick'){const[s,k]=String(arg).split(':');if(FH.TR[k])fhPick[s==='up'?'up':'down']=k;renderCompany();return}
  if(act==='fhtrait'){if(NET.cl){netSend({t:'act',act,arg});coErr='Working…';renderCompany();return}dockAction(act,arg);coErr=dockErr;renderCompany();return}return o.apply(this,arguments)}}
function fhPicker(btnAct,lbl){const row=(s,cur)=>Object.keys(FH.TR).map(k=>`<button class="btn sm${cur===k?' pri':''}" type="button" data-co="fhpick" data-arg="${s}:${k}">${FH.TR[k]}</button>`).join(' ');
  const ok=fhPick.up&&fhPick.down&&fhPick.up!==fhPick.down;
  return`<div class="note" style="margin:6px 0 4px">Your faction's ships are the Freehold line. Give them a brand trait: one strength (+${Math.round(FH.k*100)}%) and one weakness (−${Math.round((FH.kd||FH.k)*100)}%).</div>
    <div style="margin:2px 0"><span class="note" style="display:inline-block;width:90px;margin:0">Strength</span> ${row('up',fhPick.up)}</div><div style="margin:2px 0 8px"><span class="note" style="display:inline-block;width:90px;margin:0">Weakness</span> ${row('down',fhPick.down)}</div>
    ${btnAct?`<button class="btn${ok?' pri':''}" type="button" data-co="${btnAct}" data-arg="${ok?fhPick.up+':'+fhPick.down:''}" ${ok?'':'disabled'}>${lbl}</button>`:''}`}
{const o=allegianceHtml;allegianceHtml=function(P){P=P||S.player;let h=o.apply(this,arguments);if(!P||S.unb||S.training)return h;
  if(!P.decl&&!P.fmem&&!P.sworn&&h.includes('data-co="declare"')){const ok=fhPick.up&&fhPick.down&&fhPick.up!==fhPick.down;
    h=h.replace(/<button class="btn[^"]*" type="button" data-co="declare"([^>]*)>/,(m,rest)=>fhPicker('','')+`<button class="btn${ok&&declOK(P)?' pri':''}" type="button" data-co="declare" data-arg="${ok?fhPick.up+':'+fhPick.down:''}"${ok&&declOK(P)?'':' disabled'}>`)}
  if(P.decl&&!fhTrait(P))h+=`<div class="h3" style="margin-top:14px">Your faction's brand trait</div>`+fhPicker('fhtrait','Set the brand trait');
  else if(P.decl)h+=`<div class="kv" style="margin-top:10px"><span>Freehold line · brand trait</span><b class="amber">${esc(fhTraitText(fhTrait(P)))}</b></div>`;
  return h}}
// ---- who flies the line: a founder and its members; leaving puts the old design line back
function fhSync(P){if(!P)return;const inF=!!facFounder(P)||!!(P.devFh&&P.faction==='freehold');if(inF&&P.faction!=='freehold'){P.fac0=P.faction;P.faction='freehold'}else if(!inF&&P.faction==='freehold'){P.faction=FAC_IDS.includes(P.fac0)?P.fac0:'halcyon';P.fac0=null}else return;
  try{fitOf(P)}catch(e){}if(S.player===P&&W&&W.player){refreshPlayerStats();W.player.fac=P.faction}const k=pkeyOf(P);if(MP.rp&&MP.rp[k]){MP.rp[k].fac=P.faction;MP.rp[k].st=shipStats(P.faction,P.cls,P.tiers,P.tune);if(P.cls==='corvette'&&typeof cvStats==='function')MP.rp[k].st=cvStats(MP.rp[k].st,P.cvm)}}
function fhRefresh(){for(const P of allPilots())fhSync(P);if(S.player&&W&&W.player&&S.player.faction==='freehold')refreshPlayerStats();for(const k in MESH)if(k.includes('freehold'))delete MESH[k]}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{for(const P of allPilots())fhSync(P)}catch(e){}return r},'544_freehold');}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{const P=S&&S.player,p=W&&W.player;if(P&&p&&p.fac!==P.faction&&(P.faction==='freehold'||p.fac==='freehold')){p.fac=P.faction;refreshPlayerStats()}if(P&&p&&P.cls==='lodestar'&&!P.docked&&!W.dead&&!mouse.free){const r=!!mouse.r;if(r&&!p.lbR)lbFire();p.lbR=r}lbTick(dt)}catch(x){frameErr('freehold',x)}return r},'544_freehold');}
// ---- the Lodestar: a Bomber conversion at your own Station's shipyard, no torpedoes, the composite beam
CLASSES.lodestar=Object.assign({},CLASSES.bomber,{name:'Lodestar',torp:false,swarm:0,rack:0,lbeam:1,desc:'Freehold signature hull, converted from the Bomber. No torpedoes: its siege weapon is a composite beam. Its lasers fire on left click as usual. With a lock on a target, as for a torpedo, right click (or C) fires five emitters on its arms; their beams meet ahead of the nose and run on as one beam for about 2.4 s, near a torpedo\'s damage in all (torpedo strength against capital ships and stations), then a 14 s cooldown. While it fires the Lodestar can barely turn: point it at a station or a capital ship, not a fighter.'});
HULL_SLOTS.lodestar={w:['laser','gun','laser'],u:HULL_SLOTS.bomber.u.slice()};
CK_CLS.lodestar=Object.assign({},CK_CLS.bomber);TUR_CLS.add('lodestar');
SIG.lodestar={base:'bomber',f:'freehold',price:6500};SIG_OF.freehold='lodestar';HULL_PRICE_SET.lodestar=SIG.lodestar.price;
function fhYard(c,P){if(!c||!c.hulls||c.owner!=='player'||!facFounder(P))return null;const R=S.stations[P.sector];return R&&isPSta(R)&&hasB(R,'yard')?R:null}
{const o=sigYardHtml;sigYardHtml=function(c,P){if(!P||P.faction!=='freehold')return o.apply(this,arguments);if(!fhYard(c,P))return'';const k='lodestar',B=SIG[k].base,F=FAC('freehold'),fee=sigFee(k);
  const cur=P.cls===k,why=cur?'<span class="req ok">current</span>':P.cls!==B?`<span class="req no">fly your ${esc(F.hulls[B])} (${esc(CLASSES[B].name)}) in to convert it</span>`:`<span class="req ${P.credits>=fee?'ok':'no'}">convert · ${fmt(fee)} cr</span>`;
  return`<div class="h3" style="margin-top:18px">Signature hull · Freehold only</div><div class="note" style="margin-bottom:8px">Your faction's siege conversion of its ${esc(CLASSES[B].name)}, built at your Station's shipyard. You pay the conversion; your components, tunings and drones carry over.</div><div class="ships" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))"><button class="cls" type="button" data-act="sigconv" aria-pressed="${cur}" ${!cur&&P.cls===B&&P.credits>=fee?'':'disabled'}><b>${esc(F.hulls[k])}</b><em>${esc(CLASSES[k].desc)}</em>${why}</button></div>`}}
{const o=sigConvert;sigConvert=function(c,P){if(!P||P.faction!=='freehold')return o.apply(this,arguments);if(!fhYard(c,P)){dockErr='The Lodestar is converted at a Station shipyard of yours.';return}
  const k='lodestar',B=SIG[k].base,F=FAC('freehold'),fee=sigFee(k);if(P.cls!==B){dockErr=`Fly your ${F.hulls[B]} in to convert it to a ${F.hulls[k]}.`;return}if(P.credits<fee){dockErr=`The conversion costs ${fmt(fee)} cr.`;return}
  const room=shipStats(P.faction,k,P.tiers,P.tune).cargo;if(invMass(P.cargo)>room){dockErr=`Store some cargo first: the ${F.hulls[k]} holds ${room} t.`;return}
  if(fee>0)transfer('player','neutral',fee);P.hullPaid=(P.hullPaid==null?hullPrice(B):P.hullPaid)+fee;P.cls=k;P.rack=rackCapC(k,P.tiers.weapon);P.mslT=0;P.swarm=0;P.swT=0;
  hullsOwned(P);if(W&&W.player&&S.player===P){refreshPlayerStats();W.player.hull=W.player.st.hull}dockErr=`✓ Converted for ${fmt(fee)} cr. You now fly the ${F.hulls[k]}.`;feed(`🛠 Your yard: your ${F.hulls[B]} is now a ${F.hulls[k]}.`,'good')}}
// emitters and focus from the model (packed 'em' and 'fo', in model units: the ship draws at radius x1.25)
const _lbv={x:0,y:0,z:0};
function lbPts(e){const M=MDL.ready&&MDL.i.dz_lodestar;if(!M||!M.em)return null;const s=e.st.radius*1.25,w=p=>{qRot(e.q,p[0]*s,p[1]*s,p[2]*s,_lbv);return{x:e.x+_lbv.x,y:e.y+_lbv.y,z:e.z+_lbv.z}};return{em:M.em.map(w),fo:w(M.fo[0])}}
function lbOn(e){return!!(e&&e.lbT&&W&&W.t-e.lbT<LB.dur)}
function lbStart(e,P){if(!e||!P||P.cls!=='lodestar')return'';if(e.train||jamDark(e)||e.landed||e.stealth||(e.boot&&W.t<e.boot))return'';if((e.lbCd||0)>W.t)return`Beam emitters cycling: ${Math.ceil(e.lbCd-W.t)} s.`;
  if(e.energy<LB.e)return'The beam needs reactor energy: let it recharge.';e.energy-=LB.e;e.lbT=W.t;e.lbCd=W.t+LB.cd;e.lbTier=(P.tiers&&P.tiers.payload)||1;e.lastFire=W.t;if(e.isPlayer){W.shake=Math.max(W.shake||0,.25);SFX.lance(1)}return''}
// (28 Nov 2026, the user) it needs a lock like a torpedo, and fires on right click (C too), so left click stays the hull's lasers
function lbFire(){if(!W||!running||S.player.docked||W.dead||W.docking)return;const P=S.player,p=W.player;if(!p)return;const L=W.lock;
  if(!L||!L.locked||!L.ref){flash(lockable(W.tgt)?'No lock yet. Keep the target inside the lock ring.':'Target a hostile first (T, Q or G), then hold it in the lock ring.',true);return}
  if(NET.cl){if((p.lbCd||0)>W.t){flash(`Beam emitters cycling: ${Math.ceil(p.lbCd-W.t)} s.`,true);return}if(p.energy<LB.e){flash('The beam needs reactor energy: let it recharge.',true);return}netSend({t:'msl',k:'lb'});p.lbT=W.t;p.lbCd=W.t+LB.cd;SFX.lance(1);return}
  const m=lbStart(p,P);if(m)flash(m,true)}
{const o=fireMissile;fireMissile=function(){if(S&&S.player&&S.player.cls==='lodestar')return lbFire();return o.apply(this,arguments)}}
{const o=hMissile;hMissile=function(pid,m){if(m&&m.k==='lb'){const e=MP.rp[pid],P=S.pilots[pid];if(!e||!P)return;inW(worldOf(e),()=>runAs(pid,()=>lbStart(e,P)));return}return o.apply(this,arguments)}}
function lbTick(dt){if(!W)return;const L=W.player&&!W.ents.includes(W.player)?[W.player,...W.ents]:W.ents;for(const e of L){if(!e.lbT||(e.type&&e.type!=='ship'))continue;if(!e.alive||!lbOn(e)){if(e.lbT&&W.t-e.lbT>=LB.dur)e.lbT=0;continue}
    const Pp=lbPts(e),R=laserRay(e,LB.range),col=e.isPlayer?FAC(S.player.faction).col:sideCol(e.side);
    if(Pp){for(const q of Pp.em)W.beams.push({src:{alive:true,q:e.q,st:{radius:0},x:q.x,y:q.y,z:q.z},x:Pp.fo.x,y:Pp.fo.y,z:Pp.fo.z,ttl:.05,col});
      for(let i=0;i<2;i++)W.beams.push({src:{alive:true,q:e.q,st:{radius:0},x:Pp.fo.x,y:Pp.fo.y,z:Pp.fo.z},x:R.x,y:R.y,z:R.z,ttl:.05,col})}
    else W.beams.push({src:e,x:R.x,y:R.y,z:R.z,ttl:.05,col});
    if(NET.cl)continue;const d=torpDmg(e.lbTier||1)*LB.k*dt/LB.dur;
    if(R.hit){const T=R.hit.ref;if(R.hit.kind==='ship')damageShip(T,d,e.side,{x:R.x,y:R.y,z:R.z,src:e,vx:0,vy:0,vz:0},'torpedo');else if(R.hit.kind==='station')damageStation(T,d*TORP_STATION,e.side,'torpedo',e);
      else if(R.hit.kind==='outpost')damageOutpost(T,d*TORP_STATION*.5);else if(R.hit.kind==='torp'){T.hp-=d;if(T.hp<=0)killTorp(T,e.side)}if(!MUTE&&Math.random()<.3)fxSpark(R,col,6)}}}
// while it fires it can barely turn
{const o=handling;handling=function(e){const h=o.apply(this,arguments);if(!lbOn(e))return h;return Object.assign({},h,{turn:h.turn*LB.turn,ag:h.ag*LB.ag,lat:h.lat*LB.ag})}}
// the HUD's weapon readout
{const o=sigCd;sigCd=function(P,p){if(P.cls==='lodestar'){const l=Math.max(0,(p.lbCd||0)-W.t);return cdItem(lbOn(p)?'Beam firing':'Beam',null,l>0?1-l/LB.cd:1,l)}return o.apply(this,arguments)}}
// the HUD's launcher line reads the beam (the Lodestar has no missile rack)
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player,p=W&&W.player,el=$('hMsl');if(P&&p&&el&&P.cls==='lodestar'){const l=Math.max(0,(p.lbCd||0)-W.t);el.textContent=lbOn(p)?'beam firing':l>0?`beam in ${Math.ceil(l)} s`:'beam ready'}}catch(e){}return r},'544_freehold');}
