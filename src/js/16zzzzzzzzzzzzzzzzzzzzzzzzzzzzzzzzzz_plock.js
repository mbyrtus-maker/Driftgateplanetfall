//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_plock.js
// ============================================================ the mouse on foot (the user's playtest, 8 Dec 2026: "My cursor isn't
// aligned in the screen, I can leave the window and it's difficult to control.")
// On foot (a walk-around, the hotel, a boarding, a wreck or a ruin) the view turns only while the pointer is locked to the game:
// - A click on the view always asks for the lock (that click does nothing else: no shot, no order), wherever on the view it lands.
// - With the lock the cursor is hidden and the mouse turns the view by its movement; the crosshair is the middle of the screen.
// - Without it (Esc, alt-tab, a refused request) the free cursor turns nothing, and a "click to look" line shows mid-screen.
// - When a screen over the view closes (a panel, the dock, the company screen, the map, the manual, the playtest menu), the lock
//   is asked for again at once (the key or click that closed it still counts as the player's gesture); if the browser refuses,
//   the "click to look" line shows.
// The two mousemove handlers (lairroom.js, hotel.js) ignore a free cursor themselves; this file keeps the line and the re-lock.
// UNTUNED: PLK.
const PLK={every:120,jump:300,n:0};
function plkLocked(){return document.pointerLockElement===$('gl')}
function plkFoot(){return LR||HT||null}
// is something over the view that wants a free cursor?
function plkOverlay(H){try{if(H.panel)return true;if(typeof PLT!=='undefined'&&PLT.open)return true;for(const id of['dock','company','map','help']){const el=$(id);if(el&&!el.hidden)return true}}catch(e){}return false}
function plkLine(show){let el=document.getElementById('plkLine');if(!show){if(el)el.hidden=true;return}
  if(!el){el=document.createElement('div');el.id='plkLine';el.style.cssText='position:fixed;left:50%;top:58%;transform:translate(-50%,-50%);padding:8px 16px;border-radius:6px;background:rgba(8,12,20,.78);color:#e8eef8;font:600 15px system-ui,sans-serif;letter-spacing:.02em;pointer-events:none;z-index:40;text-align:center';el.textContent='Click to look around · the mouse is free';document.body.appendChild(el)}el.hidden=false}
function plkAsk(){PLK.n++;try{htLock()}catch(e){}}
// the watch: the line, and the lock asked for again when a screen over the view closes
setInterval(()=>{try{const H=plkFoot();if(!H){plkLine(false);PLK.was=null;return}const ov=plkOverlay(H),lk=plkLocked();
    if(PLK.was===true&&!ov&&!lk)plkAsk();PLK.was=ov;plkLine(!ov&&!plkLocked())}catch(e){}},PLK.every);
// a lock gained: the first movement can be a jump (the browser's), so it is dropped; a lock lost: no key stays held, no trigger
document.addEventListener('pointerlockchange',()=>{try{const H=plkFoot();if(!H)return;if(plkLocked()){H.plkSkip=1;return}H.keys={};if(H.bd){H.bd.trig=false}}catch(e){}});
// a click anywhere on the view (not on a button or a screen) while the cursor is free: ask for the lock, and nothing else
function plkUi(t){for(let el=t;el&&el!==document.body;el=el.parentElement){const tag=el.tagName;if(tag==='BUTTON'||tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA'||tag==='A'||tag==='LABEL')return true;
    if(el.id&&['lrMenu','htMenu','dock','company','map','help','ptMenu','plkLine','mpBox','menu'].includes(el.id))return true}return false}
addEventListener('mousedown',ev=>{try{const H=plkFoot();if(!H||plkOverlay(H)||plkLocked())return;if(ev.button!==0&&ev.button!==2)return;if(plkUi(ev.target))return;
    plkAsk();ev.preventDefault();ev.stopImmediatePropagation()}catch(e){}},true);
// (the browser's jump on locking: lairroom.js and hotel.js drop the first movement after a lock if it is a jump, H.plkSkip)
// the playtest menu closing (F8 or its own button): ask at once, inside the key or click that closed it
if(typeof ptToggle==='function'){const o=ptToggle;ptToggle=function(){const r=o.apply(this,arguments);try{const H=plkFoot();if(H&&typeof PLT!=='undefined'&&!PLT.open&&!plkOverlay(H)&&!plkLocked())plkAsk()}catch(e){}return r}}
// (8 Dec 2026, found tracing "All the ruins still have mouse look free") the flight loop frees a locked pointer every frame
// (17_main: ejectReset when the look is locked outside a bridge or a gunner seat). The walk-arounds were spared only while docked,
// so in a wreck, a ruin, a boarding from flight or on the corvette's deck the lock was taken and dropped the next frame. On foot
// (or on the corvette's deck or in its seats) the pointer is the walk's: never freed by the flight loop.
{const o=ejectReset;ejectReset=function(){try{if(LR||HT||(W&&(W.cvBr||W.cvSeat)))return}catch(e){}return o.apply(this,arguments)}}
// the "click to look" line is itself a target: a click on it asks for the lock
{const o=plkLine;plkLine=function(show){o.apply(this,arguments);try{const el=document.getElementById('plkLine');if(el&&!el.plk){el.plk=1;el.style.pointerEvents='auto';el.style.cursor='pointer';el.addEventListener('mousedown',ev=>{ev.preventDefault();ev.stopImmediatePropagation();plkAsk()},true)}}catch(e){}}}
