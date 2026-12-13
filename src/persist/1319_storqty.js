// ============================================================ Storage: choose how many to store or load (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "storage needs the number change as well right now its store 1 or store all". As on the Fabricate screen
// (1178_fabqty.js), each row of the Storage tab (your vault, an outpost's store, your own base's Depot store) gets an amount box
// before Store and before Load (1 up to what you hold, or what is stored), with Store all and Load all kept. The box shares the
// Fabricate box's class, so the screen waits while you type and Enter moves that amount. The server moves the amount through
// the same 'mv' action once, as "all" of exactly that many (the rest is set aside for that one call), so every rule on a move
// (a Lair's stash room, your hold's room, heavy kits, a rig raid, a colony's store) applies once, as for Store all.
const sQty={};
function sqPatch(){if(dockTab!=='storage')return;const B=$('dBody'),c=dockCtx(),P=S.player;if(!B||!c||!c.storage)return;
  for(const b of B.querySelectorAll('button[data-act="mv"]')){if(b.dataset.sq)continue;const a=String(b.dataset.arg||''),m=/^(.+):(in|out):1$/.exec(a);if(!m||!ITEMS[m[1]])continue;
    const k=m[1],dir=m[2],mx=dir==='in'?(P.cargo[k]||0):(c.storage[k]||0),key=k+':'+dir,v=clamp(sQty[key]||1,1,Math.max(1,mx)),lbl=dir==='in'?'Store':'Load';
    const inp=document.createElement('input');inp.type='number';inp.className='fabq';inp.min='1';inp.max=String(Math.max(1,mx));inp.value=String(v);inp.dataset.sk=key;inp.disabled=b.disabled;
    inp.title=mx?`Up to ${mx}`:'None to move';inp.setAttribute('aria-label',`How many ${ITEMS[k].name} to ${lbl.toLowerCase()}`);
    inp.style.cssText='width:58px;padding:3px 4px;margin-right:4px;background:rgba(0,0,0,.35);color:inherit;border:1px solid rgba(255,255,255,.25);border-radius:4px;font:inherit';
    b.dataset.sq='1';b.dataset.arg=`${k}:${dir}:${v}`;b.textContent=`${lbl} ${v}`;b.parentNode.insertBefore(inp,b)}}
RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!$('dock').hidden)sqPatch()}catch(e){console.error(e)}return r},'1319_storqty');
{const d=$('dock');const set=t=>{const key=t.dataset.sk,mx=+t.max||1,n=parseInt(t.value,10);if(!(n>=1))return null;const v=clamp(n,1,mx);sQty[key]=v;const b=t.nextElementSibling;
    if(b&&b.dataset.act==='mv'){const[k,dir]=key.split(':');b.dataset.arg=`${k}:${dir}:${v}`;b.textContent=`${dir==='in'?'Store':'Load'} ${v}`}return v};
  d.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.sk)set(t)});
  d.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.sk)return;if(!(parseInt(t.value,10)>=1))t.value='1';const v=set(t);if(v)t.value=String(v)})}
// a numbered move: exactly n, as one "all" move with the rest set aside for that call
DOCK_ACT.on(['mv'],o=>function(act,arg){const m=/^(.+):(in|out):(\d+)$/.exec(String(arg||''));const n=m?parseInt(m[3],10):0;if(act!=='mv'||!m||!(n>1)||!ITEMS[m[1]])return o.apply(this,arguments);
  const k=m[1],dir=m[2],c=dockCtx(),P=S.player,src=dir==='in'?P.cargo:c&&c.storage;if(!src)return o.apply(this,arguments);const have=src[k]||0;if(have<=n)return o.call(this,act,`${k}:${dir}:all`);
  const aside=have-n;src[k]=n;try{return o.call(this,act,`${k}:${dir}:all`)}finally{src[k]=(src[k]||0)+aside}},'1319_storqty');
