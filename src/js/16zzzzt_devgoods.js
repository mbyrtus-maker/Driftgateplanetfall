//@src 16zzzzt_devgoods.js
// ============================================================ developer panel: add any good (user, 25 Nov 2026)
// ("add to the ctrl alt d screen the ability to select a good and a quantity to add to your currently docked location or
// your hold if you're flying and error off if its too big") pick a good (a filter box narrows the list), type a quantity,
// Add. Docked, it goes into this dock's storage (your vault, a depot's store, a Lair's stash); flying, into your hold. If
// it won't fit (the hold's free tonnes, or a Lair's stash limit) nothing is added and the panel says how much would fit.
// The ledger baseline moves with it (devLedger), as the other developer tools do. Guests' requests run on the host.
const DVG={max:100000};
function devGoodKeys(){return Object.keys(ITEMS).filter(k=>ITEMS[k]&&ITEMS[k].name&&!ITEMS[k].cash).sort((a,b)=>ITEMS[a].name.localeCompare(ITEMS[b].name))}
function devGoodOpts(){const s=$('devGood');if(!s)return;const q=String(($('devGoodQ')||{}).value||'').trim().toLowerCase(),cur=s.value;
  const L=devGoodKeys().filter(k=>!q||ITEMS[k].name.toLowerCase().includes(q)||k.toLowerCase().includes(q));
  s.innerHTML=L.length?L.map(k=>`<option value="${k}"${k===cur?' selected':''}>${esc(ITEMS[k].name)} · ${mass(k)} t</option>`).join(''):'<option value="">No goods match</option>'}
(function(){const D=document.getElementById('dev');if(!D)return;const sec=document.createElement('div');
  sec.innerHTML=`<div class="dv-sec">Add goods</div>
    <div class="dv-s"><input id="devGoodQ" type="text" placeholder="Filter goods…" aria-label="Filter goods" autocomplete="off" style="flex:1;min-width:0;background:var(--sheet-2);color:var(--ivory);border:1px solid var(--line-hi);font:inherit;font-size:13px;padding:4px 6px"></div>
    <div class="dv-s"><select id="devGood" aria-label="Good"></select><input id="devGoodN" type="number" min="1" max="${DVG.max}" value="10" aria-label="Quantity"><button type="button" class="btn" data-dev="gd:add" id="devGoodBtn">Add</button></div>`;
  const at=(D.querySelector('[data-dev="res"]')||{}).nextSibling||D.querySelector('#devMsg');while(sec.firstChild)D.insertBefore(sec.firstChild,at);
  const q=$('devGoodQ');if(q){q.addEventListener('input',devGoodOpts);q.addEventListener('keydown',e=>e.stopPropagation())}
  const n=$('devGoodN');if(n)n.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')devDo('gd:add')})})();
function devGoodBtnLabel(){const b=$('devGoodBtn');if(b&&S&&S.player)b.textContent=S.player.docked?'Add here':'Add to hold'}
{const o=devToggle;devToggle=function(){const r=o.apply(this,arguments);try{if(!$('dev').hidden){const s=$('devGood');if(s&&!s.children.length)devGoodOpts();devGoodBtnLabel()}}catch(e){console.error(e)}return r}}
// the work: returns the message for the panel; nothing is added unless all of it fits
function devGood(P,k,n){P=P||S.player;n=Math.floor(+n);const I=ITEMS[k];
  if(!I)return'Pick a good first.';if(!(n>=1))return'Quantity must be 1 or more.';if(n>DVG.max)return`At most ${fmt(DVG.max)} at a time.`;
  const m=mass(k),need=m*n;let to,where,free=Infinity;
  if(P.docked){const c=dockCtx();if(!c||!c.storage)return'Nowhere to put it here.';to=c.storage;where=c.storageName||'storage';
    if(c.lairRec)free=Math.max(0,lairStash(c.lairRec)-invMass(c.lairRec.stash))}
  else{const p=W&&W.player;if(!p||!p.alive)return'No ship: fly or dock first.';to=P.cargo;where='hold';free=holdFree(p,P)}
  if(need>free){const fit=m>0?Math.floor(free/m):0;return`Too big: ${n} ${I.name} is ${fmt(need)} t and your ${where.toLowerCase()} has ${fmt(Math.floor(free))} t free${fit>0?` (room for ${fit})`:''}. Nothing added.`}
  devLedger(()=>inv.add(to,k,n));return`Added ${n} ${I.name} (${fmt(need)} t) to your ${where.toLowerCase()}.`}
{const o=devDo;devDo=function(k){if(k==='gd:add'){if(!running||!S)return;const g=($('devGood')||{}).value,n=+(($('devGoodN')||{}).value||0);let msg;
    if(NET.cl){netSend({t:'devgd',k:g,n});msg='Asked the host…'}else msg=devGood(S.player,g,n);
    $('devMsg').textContent=msg||'';SFX.clunk();devGoodBtnLabel();if(S.player.docked&&typeof renderDock==='function')renderDock();if(!NET.cl)save();return}
  return o.apply(this,arguments)}}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='devgd'){const c=MP.cl[L.peer],P=c&&c.ready&&S.pilots[c.pid];if(!P)return;if($('dev').hidden){netMsg(c.pid,'flash','Developer tools are off: the host has to open the developer panel (Ctrl+Alt+D) first.');return}
    const r=runAs(c.pid,()=>devGood(P,String(m.k||''),+m.n||0));sendPR(c,false,true);send(L,syncMsg(c));netMsg(c.pid,'flash',r||'');return}return o.apply(this,arguments)}}
