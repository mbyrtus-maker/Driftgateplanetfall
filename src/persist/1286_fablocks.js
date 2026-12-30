//@src persist/1286_fablocks.js
// ============================================================ The Fabricate screen says what a locked recipe needs (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "I can't seem to build compact seals or seeker missiles in fabrication, am I missing a module or something?"
// Nothing was missing from his Station (no module, level or building gates Fabricate at a dock). Two things:
//  - A bug: Seeker Missiles had vanished from the Fabricator at your own Depot or Station. 1097_hgmissile.js lists them only when
//    the dock's store is the base's own stock (c.storage===R.stock), but 1184_ownyard.js (merged the same day) draws the owner's
//    dock screen with the stock moved behind P.vault and a scratch object in R.stock, so that test always failed while drawing.
//    The Make action itself still worked; only the row was gone. hgmOwnBase now also accepts the store standing in as the vault.
//  - Compact Seals and Calibration Matrices are made only by the Freeport Compact's works (05_freeports_campaigns.js FP_MAKE)
//    and sold only at Freeports (01_core.js FP_ONLY). They were never in the Fabricator's list, so they simply weren't there.
//    (Superseded for Seals, 30 Dec 2026: pilots make them at a Freeport's Fabricator, 2147_sealfab.js.)
//  - Seeker Missiles are made only at your own Depot or Station (1097_hgmissile.js), from 1 Conduit and 1 Iridium; Matt's Station
//    store had Iridium but no Conduit, which the row never pointed out.
// Now, under Components:
//  1. Compact Seal and Calibration Matrix rows show, greyed, with where to get them (buy at a Freeport).
//  2. Away from your own base, a greyed Seeker Missile row says to make it at your own Depot or Station.
//  3. A recipe you can't make because a component is short says which, and that you can make that component here first,
//     from what (Conduit from 3 Cuprite, and so on), with how many of those you have; a short Seal or Matrix says buy it at a
//     Freeport. (A short ore needs no line: its red chip already says it.)
// Display only: nothing here makes, moves or prices anything, so the ledger is untouched.
{const o=hgmOwnBase;hgmOwnBase=function(c){if(o.apply(this,arguments))return true;
  try{const P=S.player,R=c&&c.kind==='station'&&S.stations[P.sector];return!!(OY.depth&&R&&oyBase(P)===R&&c.owner==='player'&&!c.visitor&&c.storage&&c.storage===P.vault)}catch(e){return false}}}
const FBL={sealTxt:'Made only by the Freeport Compact’s works, never by pilots.'};
function fblRow(k,c,srcs,why){return`<tr class="fblk"><td class="iname">${sw(k)}${esc(ITEMS[k].name)}<span class="mass">${mass(k)} t</span></td><td><span class="req no">${why}</span></td><td class="r num">${countIn(k,srcs)}</td><td><div class="act"><button class="btn sm" type="button" disabled>Locked</button></div></td></tr>`}
function fblWhy(k,c){const fp=c&&c.owner==='neutral'&&!c.ownBase;
  if(FP_ONLY.has(k))return FBL.sealTxt+(fp?' Buy it in this Freeport’s Market.':' Buy it at a Freeport.');
  if(k==='missile')return'Made only at your own Depot or Station’s Fabricator (1 Conduit, 1 Iridium), into its store for the fighter hangar.';return''}
// what a greyed recipe is short of, and how to make that here
function fblShort(k,srcs){const r=ITEMS[k]&&ITEMS[k].recipe;if(!r)return'';const out=[];
  for(const i in r){const lack=r[i]-countIn(i,srcs);if(lack<=0)continue;const I=ITEMS[i];if(!I)continue;
    if(CRAFTABLE.includes(i)&&!MUNITIONS.has(i)&&I.recipe){const sub=Object.keys(I.recipe).map(j=>`${I.recipe[j]} ${esc(ITEMS[j].name)} (you have ${countIn(j,srcs)})`).join(' + ');
      out.push(`Short ${lack} ${esc(I.name)}: make it first under Components, each from ${sub}.`)}
    else if(FP_ONLY.has(i))out.push(`Short ${lack} ${esc(I.name)}: ${i==='seal'?'make or buy':'buy'} it at a Freeport.`)}
  return out.length?`<div class="mass fblh" style="margin:4px 0 0;white-space:normal">${out.join(' ')}</div>`:''}
function fblPatch(){if(dockTab!=='fab'||S.unb||S.training)return;const B=$('dBody'),c=dockCtx(),P=S.player;if(!B||!c||!P)return;
  const srcs=[P.cargo,c.storage].filter(Boolean),tb=B.querySelector('table.t tbody');if(!tb)return;
  // 3: a short component, on every kind's list
  for(const b of tb.querySelectorAll('button[data-act="make"]')){if(!b.disabled)continue;const k=String(b.dataset.arg||'').split(':')[0];if(!ITEMS[k])continue;
    const td=b.closest('tr')&&b.closest('tr').children[1];if(!td||td.querySelector('.fblh'))continue;if(ITEMS[k].forge&&!c.forge&&!c.fab)continue;td.insertAdjacentHTML('beforeend',fblShort(k,srcs))}
  // 1 and 2: the locked components
  if(fabKind!=='comp'||tb.querySelector('tr.fblk'))return;
  const shown=new Set([...tb.querySelectorAll('button[data-act="make"]')].map(b=>String(b.dataset.arg||'').split(':')[0]));
  const add=[...FP_ONLY].filter(k=>ITEMS[k]&&!shown.has(k));if(!shown.has('missile'))add.push('missile');
  tb.insertAdjacentHTML('beforeend',add.sort(byName).map(k=>fblRow(k,c,srcs,fblWhy(k,c))).join(''))}
RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{fblPatch()}catch(e){console.error(e)}return r},'1286_fablocks');
