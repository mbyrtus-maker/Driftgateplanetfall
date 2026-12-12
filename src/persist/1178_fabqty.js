// ============================================================ The Fabricate screen holds still, and you choose how many to make (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "Fabrication screen seems to update while I'm clicking instead of being reactive. Also would be helpful to be able to
// select how much to build rather than 1 or max."
// Why it jumped: the dock screen is rebuilt whole (renderDockBase writes #dBody's innerHTML) every 2 s while docked (17_main.js)
// and again on every pilot record the server sends a guest ('pr', 15_multiplayer_dev.js), which on the galaxy server comes
// whenever anything about the pilot changes. A rebuild between a button's press and its release swaps the button for a new one,
// so the click never lands; a rebuild while you type wipes what you typed.
//  1. While a mouse button or finger is down on the dock screen, a rebuild waits until it is released (any tab: it only waits).
//  2. On the Fabricate tab a rebuild that would show nothing new is skipped: the screen is redrawn only when something it shows
//     changes (your credits, hold, store, the message line, the dock, the chosen kind) or when you click something.
//  3. While you are typing an amount, a rebuild waits until you leave the box.
//  4. Each recipe row has an amount box (1 up to what your materials allow) and a Make button for that amount; Make max stays.
//     The server makes them one at a time through the same Fabricator action, so every rule (fees, the Forge, brands, the
//     makers' own goods, a depot's missiles) applies to each unit exactly as before, and the ledger stays exact.
const FQ={max:999};let fqSig=null,fqHeld=false,fqPend=false,fqForce=false;const fabQty={};
function fqSigOf(){try{if(dockTab!=='fab'||!S||!S.player)return null;const c=dockCtx(),P=S.player;if(!c)return null;
  return JSON.stringify([fabKind,dockErr,P.credits,P.cargo,c.storage,P.cls,P.sector,P.docked,c.name,!!c.forge,!!c.fab,c.fee||0])}catch(e){return null}}
// how many of k the materials on hand (and the labour fee) allow
function fqCan(k,c,P){const I=ITEMS[k],r=I&&I.recipe;if(!r)return 0;const srcs=[P.cargo,c.storage].filter(Boolean);let n=FQ.max;
  for(const i in r)if(r[i]>0)n=Math.min(n,Math.floor(countIn(i,srcs)/r[i]));if(c.fee){const fee=Math.ceil(baseValue(k)*.06);if(fee>0)n=Math.min(n,Math.floor(P.credits/fee))}return Math.max(0,n)}
function fqPatch(){if(dockTab!=='fab'||fabKind==='brand')return;const B=$('dBody'),c=dockCtx(),P=S.player;if(!B||!c)return;
  for(const b of B.querySelectorAll('button[data-act="make"]')){const a=String(b.dataset.arg||'');if(!a.endsWith(':1'))continue;const k=a.slice(0,-2);if(!ITEMS[k])continue;
    const m=b.disabled?0:fqCan(k,c,P),v=clamp(fabQty[k]||1,1,Math.max(1,m)),inp=document.createElement('input');
    inp.type='number';inp.className='fabq';inp.min='1';inp.max=String(Math.max(1,m));inp.value=String(v);inp.dataset.k=k;inp.disabled=b.disabled;inp.title=m?`Up to ${m} with what you have`:'Missing materials';
    inp.setAttribute('aria-label','How many '+ITEMS[k].name+' to make');inp.style.cssText='width:58px;padding:3px 4px;margin-right:4px;background:rgba(0,0,0,.35);color:inherit;border:1px solid rgba(255,255,255,.25);border-radius:4px;font:inherit';
    b.dataset.arg=k+':'+v;b.textContent='Make '+v;b.parentNode.insertBefore(inp,b)}}
function fqFlush(){if(!fqPend)return;fqPend=false;try{if(!$('dock').hidden&&S&&S.player&&S.player.docked)renderDock()}catch(e){console.error(e)}}
RDOCK_H.on(null,o=>function(){const a=arguments,d=$('dock');if(!d||d.hidden){fqSig=null;return o.apply(this,a)}
  if(fqForce)fqForce=false;else{if(fqHeld){fqPend=true;return}const ae=document.activeElement;if(ae&&ae.classList&&ae.classList.contains('fabq')&&d.contains(ae)){fqPend=true;return}
    const s=fqSigOf();if(s&&s===fqSig)return}
  const r=o.apply(this,a);fqSig=fqSigOf();try{fqPatch()}catch(e){console.error(e)}return r},'1178_fabqty');
// a click always redraws (what it changed may not be in the signature)
DOCKCLICK_H.on(null,o=>function(){fqForce=true;try{return o.apply(this,arguments)}finally{fqForce=false}},'1178_fabqty');
{const o=openDock;openDock=function(){fqSig=null;fqForce=true;try{return o.apply(this,arguments)}finally{fqForce=false}}}
{const d=$('dock');d.addEventListener('pointerdown',()=>{fqHeld=true},true);
  const up=()=>{if(!fqHeld)return;fqHeld=false;setTimeout(fqFlush,0)};addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);addEventListener('blur',up);
  d.addEventListener('focusout',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('fabq'))setTimeout(fqFlush,0)});
  d.addEventListener('input',e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains('fabq'))return;const k=t.dataset.k,mx=+t.max||1,n=parseInt(t.value,10);
    if(!(n>=1))return;const v=clamp(n,1,mx);fabQty[k]=v;const b=t.nextElementSibling;if(b&&b.dataset.act==='make'){b.dataset.arg=k+':'+v;b.textContent='Make '+v}});
  d.addEventListener('change',e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains('fabq'))return;const n=parseInt(t.value,10),mx=+t.max||1,v=clamp(n>=1?n:1,1,mx);t.value=String(v);fabQty[t.dataset.k]=v;
    const b=t.nextElementSibling;if(b&&b.dataset.act==='make'){b.dataset.arg=t.dataset.k+':'+v;b.textContent='Make '+v}});
  // typing in the box never reaches the game's keys; Enter makes that amount
  document.addEventListener('keydown',e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains('fabq'))return;if(e.key==='Escape'){t.blur();return}e.stopPropagation();
    if(e.key==='Enter'){e.preventDefault();t.dispatchEvent(new Event('change',{bubbles:true}));const b=t.nextElementSibling;t.blur();if(b&&!b.disabled)b.click()}},true)}
// the Fabricator makes a chosen amount one unit at a time, through every layer of the make action
DOCK_ACT.on(['make'],o=>function(act,arg){const[k,n0]=String(arg).split(':'),n=parseInt(n0,10);
  if(act!=='make'||n0==='max'||!(n>1)||!ITEMS[k])return o.apply(this,arguments);
  const N=Math.min(n,FQ.max);let made=0,last='';
  for(let i=0;i<N;i++){dockErr='';o.call(this,act,k+':1');last=String(dockErr||'');if(!last.startsWith('✓'))break;made++;
    // a Rift Shard may stand in for one missing part (199_small.js), as with Make max: never more than once
    if(/Rift Shard/.test(last))break}
  dockErr=made?`✓ Fabricated ${made} ${ITEMS[k].name}.`+(made<N?` Stopped short of ${N}: ${last.startsWith('✓')?'nothing left to make it from.':last}`:''):last},'1178_fabqty');
