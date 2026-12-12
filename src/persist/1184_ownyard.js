//@src persist/1184_ownyard.js
// ============================================================ your own base's shipyard and Hangar (Matt, 12 Dec 2026; persistent galaxy only)
// Matt, at his new Station: "I should be able to buy any hull at my new station" and "I get no hangar in my own station?!?!"
//  1. The Hangar at your own Depot or Station. Your own base's dock keeps its goods in the Depot store (R.stock), not in a vault of
//     yours, and every Hangar check (the Hangar tab, berthing, flying, selling or upgrading a berthed ship, selling your ship, and
//     PR 1064's berth when you buy a hull) asked for the vault. So buying a hull there said "this station keeps no hangar for you",
//     although hgBerths has always given your own base its berths (2, +1 a hangar module, +2 with a Station's hangar building).
//     Now, for the owner, those screens and actions take the Depot store as the Hangar's store: a berthed ship's hold goes there,
//     and the ships are berthed at this base (keyed by its system, as every Hangar is). Ledger: while one of them runs, the store is
//     reached through P.vault and the station's own stock field holds a scratch object (merged back after), so it is counted once.
//  2. Every hull at your own base's yard: the Contractor Rating and Pilot level gates are lifted there (the Legend Wraith keeps
//     its own Legend gate). Hulls are still bought for credits, paid as everywhere.
//  3. The signature hull, said plainly: the Lodestar is never sold; it is a Ram (the Freehold Bomber) rebuilt at your Station's
//     yard. The section now says so, and "Buy a Ram and convert" does both in one step from any ship.
const OY={depth:0};
// the base you own and are docked at (owner only: a visitor keeps its own vault, an officer the owner's screens)
function oyBase(P){try{if(!P||S.unb||S.training||P.docked!=='station')return null;const R=S.stations[P.sector];if(!R||R.owner!=='player'||(R.pid||'me')!==pkeyOf(P))return null;return R}catch(e){return null}}
// run fn with the Depot store standing in as your vault here, so the Hangar's checks (c.storage===P.vault) pass
function oyRun(P,fn){const R=oyBase(P);if(OY.depth||!R||!R.stock)return fn();const c0=dockCtx();if(!c0||c0.storage!==R.stock)return fn();
  const real=R.stock,tmp={},v=P.vault,dc=dockCtx;OY.depth++;P.vault=real;R.stock=tmp;
  dockCtx=function(){const c=dc.apply(this,arguments);if(c&&c.storage===tmp)c.storage=real;return c};
  try{return fn()}finally{dockCtx=dc;if(R.stock===tmp)R.stock=real;inv.addAll(real,tmp);if(P.vault===real)P.vault=v;OY.depth--}}
{DOCK_ACT.on(['bstore','bfly','bsell','bupg','csell','hull','hullsw'],o=>function(act,arg){const P=S.player;if(!oyBase(P))return o.apply(this,arguments);const r=oyRun(P,()=>o.apply(this,arguments));
  try{if(act==='bstore'&&typeof dockErr==='string'&&dockErr.startsWith('✓'))dockErr=dockErr.replace(/ \(\d+\/\d+\)\./,` (${hgHere(P).length}/${hgBerths(P)}).`).replace(/your hold went to the (vault|hangar)/,'your hold went to the Depot store')}catch(e){}return r},'1184_ownyard');}
{RDOCK_H.on(null,o=>function(){const P=S&&S.player;if(!oyBase(P))return o.apply(this,arguments);return oyRun(P,()=>o.apply(this,arguments))},'1184_ownyard');}
// the words: at your own base the Hangar is this base's
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player,E=$('dErr');if(oyBase(P)&&E&&/keeps no hangar for you/.test(E.textContent))E.textContent=''}catch(e){}return r},'1184_ownyard');}
// ---- every hull at your own base's yard
function oyYard(P){const R=oyBase(P);if(!R)return false;try{const c=dockCtx();return!!(c&&c.hulls)}catch(e){return false}}
{const o=hullRatingOK;hullRatingOK=function(P,k){if(k!=='wraith'&&P&&oyYard(P))return true;return o.apply(this,arguments)}}
{const o=cvPlvOK;cvPlvOK=function(P){if(P&&oyYard(P))return true;return o.apply(this,arguments)}}
// ---- the signature hull, said plainly, and bought in one step
{const o=sigYardHtml;sigYardHtml=function(c,P){if(!P||P.faction!=='freehold'||!fhYard(c,P))return o.apply(this,arguments);
  const k='lodestar',B=SIG[k].base,F=FAC('freehold'),fee=sigFee(k),bp=hullOwned(P,B)?0:hullPrice(B)-vchOf(P,B),cur=P.cls===k,inB=P.cls===B,can=inB?P.credits>=fee:P.credits>=bp+fee;
  const cost=inB?(fee?`${fmt(fee)} cr`:'free'):`${fmt(bp+fee)} cr`,lbl=cur?'Your current hull':inB?`Convert your ${esc(F.hulls[B])} · ${cost}`:`Buy a ${esc(F.hulls[B])} and convert it · ${cost}`;
  const ldD='No torpedoes: a five-emitter siege beam. With a lock (as for a torpedo), right click or C fires it for about 2.4 s at near a torpedo\'s damage, strongest against capital ships and stations, then a 14 s cooldown. It barely turns while firing, so it is for stations and capitals, not fighters. Its lasers fire on left click as usual.';
  return`<div class="h3" style="margin-top:18px">Signature hull · the ${esc(F.hulls[k])}</div><div class="note" style="margin-bottom:8px">Each faction has one signature hull that no yard sells. Your faction's is the ${esc(F.hulls[k])}: a ${esc(F.hulls[B])} (your ${esc(CLASSES[B].name)}) rebuilt here at your Station's yard into a siege ship. Buy a ${esc(F.hulls[B])} above, or use the button below to buy one and convert it in one step. Your components, tunings and drones carry over.</div>`+
    `<div class="ships" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))"><div class="cls" aria-pressed="${cur}"><b>${esc(F.hulls[k])}</b><em>${esc(CLASSES[B].name)} conversion · signature hull</em><span>${ldD}</span><span style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px"><span class="req ${cur?'ok':can?'ok':'no'}">${cur?'current':can?cost:`${cost}: not enough credits`}</span></span></div></div>`+
    `<div class="act" style="margin-top:8px;justify-content:flex-start"><button class="btn${!cur&&can?' pri':''}" type="button" data-act="${inB?'sigconv':'oylode'}" ${!cur&&can?'':'disabled'}>${lbl}</button></div>`}}
{DOCK_ACT.on(['oylode'],o=>function(act,arg){if(act!=='oylode')return o.apply(this,arguments);const P=S.player,c=dockCtx(),B=SIG.lodestar.base;
  if(!P||P.faction!=='freehold'||!fhYard(c,P)){dockErr='The Lodestar is converted at a Station shipyard of yours.';return}
  if(P.cls==='lodestar'){dockErr='You already fly the Lodestar.';return}
  if(P.cls!==B){if(P.credits<(hullOwned(P,B)?0:hullPrice(B)-vchOf(P,B))+sigFee('lodestar')){dockErr='Not enough credits for the Ram and its conversion.';return}
    dockAction('hull',B);if(P.cls!==B)return;const m=String(dockErr||'');dockAction('sigconv');if(P.cls==='lodestar')dockErr=`✓ Bought a ${FAC('freehold').hulls[B]} and converted it: you now fly the ${FAC('freehold').hulls.lodestar}.`+(m.match(/ Your .* is berthed in the Hangar here[^.]*\./)||[''])[0];else dockErr=m+' '+dockErr;return}
  dockAction('sigconv')},'1184_ownyard');}
// ---- a goods leak in berthing a miner or hauler (found here, 12 Dec 2026; at every yard): the fresh hull's blank fit lacked the
// drone-controller mark (dcg), so 259_drones.js's one-time gift of a controller ran inside the next ledger() count, through a
// devLedger nested in it, and each berth of a Caravan lost 12 Cuprite and 2 Iridium from the ledger. A blank fit is a new fit:
// it carries the mark, and the yard's standard gear (bftStdFill) fits the controller as its standard part.
{const o=fitBlank;fitBlank=function(){const F=o.apply(this,arguments);if(F)F.dcg=1;return F}}
// ---- "Berth this ship here" stayed greyed out for want of grade 1 parts, though since PR 1064 the fresh starter comes from the
// yard with no parts (BFT.free): the button follows the action now, at every Hangar
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&!S.unb&&dockTab==='bay'){const P=S.player,B=$('dBody'),b=B&&B.querySelector('button[data-act="bstore"][disabled]'),n=b&&b.parentElement&&b.parentElement.querySelector('.note');
  if(b&&n&&/No grade 1 parts here for a fresh starter/.test(n.textContent)&&hgHere(P).length<hgBerths(P)){b.disabled=false;n.textContent=`You take a fresh ${(FAC(P.faction)||{hulls:{}}).hulls[starterFor(P.cls)]||CLASSES[starterFor(P.cls)].name} from the yard, with standard gear.`}}}catch(e){}return r},'1184_ownyard');}
