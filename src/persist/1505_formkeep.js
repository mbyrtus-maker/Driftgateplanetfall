//@src persist/1505_formkeep.js
// ============================================================ Menus keep what you type and pick until you press a button (Matt, 13 Dec 2026; persistent galaxy only)
// Matt: "go through all the menus and make sure they aren't doing that 2 second refresh thing anymore that prevents changes or
// updates. Update them so they function where the user can input things and change things and hit a button rather than a 2
// second refresh. Also is there any way to update the map so you get that 'live' feed without feeling like you're clicking on
// everything twice to get a response?"
// Why: every menu is HTML rebuilt whole. The dock is rebuilt every 2 s (17_main.js) and at every pilot record the server sends a
// guest ('pr'); the Company screen every second; the map's side panel every half second; the on-foot panels and the Command
// screen on their own timers. A rebuild makes new <input>/<select> elements from the game's state, so a name you were typing, or a
// trait you picked but had not yet saved (the overseer's), snapped back to the saved value; a rebuild between a button's press and
// its release swapped the button out from under the pointer, so the click was lost and you clicked again.
// What this does, for every menu at once (no menu's own code changes):
//  1. Any input, dropdown, tick box or text box you change keeps your value through every rebuild, until you press a button
//     beside it (the button that belongs to that form: the nearest block holding both) or Enter in it. On a guest a dropdown or
//     tick box you saved keeps your pick until the server's answer shows it (at most 5 s), so it never flicks back meanwhile.
//     Live numbers and lists around the form still update at every rebuild.
//  2. A text box you are typing in keeps the focus and the caret through a rebuild; scrolled lists keep their scroll.
//  3. A click is never lost: when the button you pressed was rebuilt before you let go, the click goes to the same button in the
//     new screen (same label, same action). While a mouse button is down on a menu its timed rebuilds wait until you let go,
//     and while a dropdown is open in one they wait until you have picked.
//  4. The map's side panel stays live while the pointer is over it (it used to freeze while hovered), and the map redraws
//     5 times a second (was 2), so ships and markers move smoothly.
const FK={e:new Map(),scEls:new Set(),down:null,pd:null,pend:new Map(),subMs:5000,hov:0,over:false,
  panels:[['renderDock','dock'],['renderMapSide','mapSide'],['renderCompany','company'],['lrPanelDraw',null],['fgRefresh','fcmPanel']]};
const FK_CTL='input,select,textarea',FK_BTN='button,a[href],[role="button"],[data-act]';
// a user's own event (a click, a key, an edit) is running: what it redraws is the user's doing
function fkUser(){const e=window.event;return!!(e&&/^(pointer|mouse|click|dblclick|key|change|input|submit|wheel|touch|focus|blur)/.test(e.type))}
function fkText(el){return el.tagName==='TEXTAREA'||(el.tagName==='INPUT'&&!/^(checkbox|radio|range|color|button|submit|reset|file|hidden|image)$/i.test(el.type||''))}
function fkAnchor(el){let a=el.parentElement;while(a&&a!==document.body&&!a.id)a=a.parentElement;return a&&a.id?a:null}
// which screen a control is on: the dock's tab (and sub-tab), so a box on one tab never takes another tab's value
function fkCtx(el){try{const d=$('dock');if(d&&d.contains(el))return'dock:'+dockTab+(typeof coHSub!=='undefined'?'/'+coHSub:'')}catch(e){}return''}
// a control's name across rebuilds: its id, its name, its data attributes, or its place among its anchor's unnamed controls
function fkKey(el){if(!el||!el.tagName)return null;const c=fkCtx(el);if(el.id)return c+'#'+el.id;const a=fkAnchor(el);if(!a)return null;
  if(el.name)return c+a.id+'>n:'+el.tagName+':'+el.name+(el.type==='radio'?'='+el.value:'');
  const ds=Object.keys(el.dataset||{}).filter(k=>!/^fk/.test(k)).map(k=>k+'='+el.dataset[k]).join(',');if(ds)return c+a.id+'>d:'+el.tagName+':'+ds;
  const L=[...a.querySelectorAll(el.tagName)].filter(x=>!x.id&&!x.name);return c+a.id+'>i:'+el.tagName+':'+(el.type||'')+':'+L.indexOf(el)}
function fkVal(el){if(el.type==='checkbox'||el.type==='radio')return el.checked;if(el.tagName==='SELECT'&&el.multiple)return[...el.selectedOptions].map(o=>o.value).join('\n');return el.value}
function fkDef(el){if(el.type==='checkbox'||el.type==='radio')return el.defaultChecked;if(el.tagName==='SELECT'){const O=[...el.options];if(el.multiple)return O.filter(o=>o.defaultSelected).map(o=>o.value).join('\n');const o=O.find(o=>o.defaultSelected)||O[0];return o?o.value:''}return el.defaultValue}
function fkPut(el,v){if(fkVal(el)===v)return;if(el.type==='checkbox'||el.type==='radio'){el.checked=!!v;return}
  if(el.tagName==='SELECT'){if(el.multiple){const S2=new Set(String(v).split('\n'));for(const o of el.options)o.selected=S2.has(o.value);return}if(![...el.options].some(o=>o.value===v))return}el.value=v}
// ---- remembering edits
function fkNote(el){if(!el||!el.matches||!el.matches(FK_CTL)||el.dataset.fknone!=null||el.type==='file'||el.type==='password')return;const k=fkKey(el);if(!k)return;FK.e.set(k,{v:fkVal(el),text:fkText(el),sub:0,p:fkPanelOf(el)})}
// the menu a control is on (its edits go when that menu is redrawn without it: another tab, closed)
function fkPanelOf(el){for(const[,id]of FK.panels){if(id){const q=$(id);if(q&&q.contains(el))return id}}const l=el.closest&&el.closest('[data-lrp]');return l?'lrp:'+l.id:''}
function fkPrune(pid,q){if(!FK.e.size||!q)return;const have=new Set();if(!q.hidden)for(const el of q.querySelectorAll(FK_CTL)){const k=fkKey(el);if(k)have.add(k)}for(const[k,E]of FK.e)if(E.p===pid&&!have.has(k))FK.e.delete(k)}
addEventListener('input',e=>{try{fkNote(e.target)}catch(x){}},true);
addEventListener('change',e=>{try{fkNote(e.target)}catch(x){}},true);
addEventListener('scroll',e=>{const t=e.target;if(t&&t.nodeType===1&&t!==document.documentElement)FK.scEls.add(t)},true);
// a button's form: the nearest block above it that holds a control
function fkScope(b){let a=b.parentElement;while(a&&a!==document.body){if(a.querySelector(FK_CTL))return a;a=a.parentElement}return null}
function fkSubmit(b,tab){const sc=fkScope(b);if(!sc)return;const now=performance.now();
  for(const el of sc.querySelectorAll(FK_CTL)){const k=fkKey(el),E=k&&FK.e.get(k);if(!E)continue;if(tab||!NET.cl)FK.e.delete(k);else E.sub=now}}
// ---- putting edits back after a rebuild
function fkRestore(X){if(!X||!FK.e.size)return;const ev=window.event,own=ev&&/^(input|change)$/.test(ev.type)&&ev.target&&ev.target.matches&&ev.target.matches(FK_CTL)?fkKey(ev.target):null,now=performance.now();
  const L=X.matches&&X.matches(FK_CTL)?[X]:[...X.querySelectorAll(FK_CTL)];
  for(const el of L){const k=fkKey(el);if(!k)continue;const E=FK.e.get(k);if(!E)continue;
    // the event's own control was just read by its handler, which drew the screen from it
    if(k===own){FK.e.delete(k);continue}
    if(E.sub){const d=fkDef(el);if(d===E.v||now-E.sub>FK.subMs||(E.text&&d==='')){FK.e.delete(k);continue}}
    fkPut(el,E.v)}}
function fkScKey(el){const a=fkAnchor(el);if(!a)return null;const sel=el.tagName+(el.classList.length?'.'+[...el.classList].map(c=>CSS.escape(c)).join('.'):'');return[a.id,sel,[...a.querySelectorAll(sel)].indexOf(el)]}
function fkPre(X){const a=document.activeElement;let f=null,sc=null;
  if(a&&a!==X&&a.matches&&a.matches(FK_CTL)&&X.contains(a)){f={k:fkKey(a)};if(fkText(a))try{f.s=a.selectionStart;f.e=a.selectionEnd}catch(e){}}
  if(FK.scEls.size)for(const el of[...FK.scEls]){if(!el.isConnected){FK.scEls.delete(el);continue}if(el!==X&&X.contains(el)&&(el.scrollTop||el.scrollLeft)){const k=fkScKey(el);if(k)(sc=sc||[]).push([k,el.scrollTop,el.scrollLeft])}}
  return f||sc||FK.e.size?{f,sc}:null}
function fkPost(X,pre){try{fkRestore(X)}catch(e){console.error(e)}
  if(pre.f&&pre.f.k){const el=[...X.querySelectorAll(FK_CTL)].find(x=>fkKey(x)===pre.f.k);if(el&&document.activeElement!==el){try{el.focus({preventScroll:true});if(pre.f.s!=null&&fkText(el))el.setSelectionRange(pre.f.s,pre.f.e)}catch(e){}}}
  if(pre.sc)for(const[[id,sel,i],t,l]of pre.sc){const a=$(id),el=a&&a.querySelectorAll(sel)[i];if(el){el.scrollTop=t;el.scrollLeft=l;FK.scEls.add(el)}}}
// every menu writes its HTML through innerHTML: the edits go back in as it is written
{const D=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
  Object.defineProperty(Element.prototype,'innerHTML',{configurable:true,enumerable:D.enumerable,get(){return D.get.call(this)},set(v){
    let pre=null;if(this.isConnected&&this.firstChild)try{pre=fkPre(this)}catch(e){}D.set.call(this,v);if(pre)fkPost(this,pre)}})}
// ---- clicks: a button rebuilt under the pointer still gets its click
function fkSig(b){let s=b.tagName;for(const a of b.attributes)if(a.name!=='style'&&a.name!=='class'&&a.name!=='title')s+='|'+a.name+'='+a.value;return s+'|'+(b.textContent||'').trim().slice(0,80)}
function fkAt(R,x,y){const el=document.elementFromPoint(x,y),nb=el&&el.closest&&el.closest(FK_BTN);return nb&&nb!==R.b&&!nb.disabled&&fkSig(nb)===R.sig?nb:null}
function fkFlush(){if(FK.down)return;const P=[...FK.pend.values()];FK.pend.clear();for(const f of P)try{f()}catch(e){console.error(e)}}
addEventListener('pointerdown',e=>{FK.down=e.target;FK.pd=null;if(e.button!==0||!e.target||!e.target.closest)return;const b=e.target.closest(FK_BTN);if(b&&!b.matches(FK_CTL))FK.pd={b,sig:fkSig(b),seen:false}},true);
addEventListener('click',e=>{const t=e.target;try{if(t&&t.closest&&!t.closest(FK_CTL)){const b=t.closest(FK_BTN);if(b)fkSubmit(b,!!b.closest('#dTabs,.mtabs,[data-act="tab"]'))}}catch(x){}
  const R=FK.pd;if(!R||!e.isTrusted)return;R.seen=true;if(R.b.isConnected)return;const nb=fkAt(R,e.clientX,e.clientY);if(!nb||nb.contains(t))return;
  e.stopImmediatePropagation();e.preventDefault();FK.pd=null;nb.click()},true);
{const up=e=>{const R=FK.pd,x=e.clientX,y=e.clientY;setTimeout(()=>{FK.down=null;FK.pd=null;try{if(R&&!R.seen&&!R.b.isConnected&&e.type==='pointerup'){const nb=fkAt(R,x,y);if(nb)nb.click()}}catch(er){console.error(er)}fkFlush()},0)};
  addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);addEventListener('blur',()=>{FK.down=null;FK.pd=null;fkFlush()})}
addEventListener('keydown',e=>{const t=e.target;if(e.key==='Enter'&&t&&t.matches&&t.matches('input')&&fkText(t))try{FK.e.delete(fkKey(t))}catch(x){}},true);
// a dropdown that has been picked from lets go of the focus, so the waiting rebuild shows the pick at once
addEventListener('change',e=>{const t=e.target;if(t&&t.tagName==='SELECT'&&!t.multiple&&FK.panels.some(([,id])=>{const p=id?$(id):t.closest('[data-lrp]');return p&&p.contains(t)}))setTimeout(()=>{try{t.blur()}catch(x){}fkFlush()},0)});
addEventListener('focusout',()=>setTimeout(fkFlush,0));
// a refusal from the server: what was sent goes back to the saved values
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='actr'&&m.err&&!/^✓/.test(String(m.err))&&m.err!=='Working…')for(const[k,E]of FK.e)if(E.sub)FK.e.delete(k)}catch(e){}return o.apply(this,arguments)}}
// ---- the menus' timed rebuilds wait while a button is held on them or a dropdown in them is open
function fkBusy(p){if(!p)return false;if(FK.down&&p.contains(FK.down))return true;const a=document.activeElement;return!!(a&&a.tagName==='SELECT'&&p.contains(a))}
function fkPanel(id){if(id)return $(id);const near=el=>el&&el.closest?el.closest('[data-lrp]'):null;return near(FK.down)||near(document.activeElement)}
function fkWrap(name,id){return function(o,self,args){const p=fkPanel(id);
    if(!fkUser()&&p&&!p.hidden&&fkBusy(p)){FK.pend.set(name,()=>{const q=fkPanel(id)||p;if(q&&!q.hidden)fkCall(name)});return}
    const r=o.apply(self,args);try{const q=fkPanel(id)||p;if(q){fkRestore(q);fkPrune(id||'lrp:'+q.id,q)}}catch(e){}return r}}
function fkCall(n){try{if(n==='renderDock')renderDock();else if(n==='renderMapSide')renderMapSide();else if(n==='renderCompany')renderCompany();else if(n==='lrPanelDraw')lrPanelDraw();else if(n==='fgRefresh')fgRefresh(false)}catch(e){console.error(e)}}
{const run=fkWrap('renderDock','dock');RDOCK_H.on(null,o=>function(){return run(o,this,arguments)},'1505_formkeep');}
{const run=fkWrap('renderMapSide','mapSide'),o=renderMapSide;renderMapSide=function(){return run(o,this,arguments)}}
{const run=fkWrap('renderCompany','company'),o=renderCompany;renderCompany=function(){return run(o,this,arguments)}}
{const run=fkWrap('lrPanelDraw',null),o=lrPanelDraw;lrPanelDraw=function(){return run(o,this,arguments)}}
{const run=fkWrap('fgRefresh','fcmPanel'),o=fgRefresh;fgRefresh=function(){return run(o,this,arguments)}}
// ---- the map: its side panel stays live under the pointer, and the map redraws five times a second
// (the pointer over the panel is tracked by its own enter and leave: ':hover' goes stale once the element under it is rebuilt)
{const s=$('mapSide');if(s){s.addEventListener('mouseenter',()=>{FK.over=true});s.addEventListener('mouseleave',()=>{FK.over=false})}}
// (its own timer: the frame loop's map timer runs on game time, which a busy browser slows)
setInterval(()=>{try{const m=$('map');if(!running||!S||!S.player||!m||m.hidden)return;const now=performance.now();drawMap();
  const s=$('mapSide'),a=document.activeElement;if(s&&FK.over&&!fkBusy(s)&&!(a&&s.contains(a)&&a.matches(FK_CTL))&&now>=FK.hov){FK.hov=now+500;renderMapSide()}}catch(e){}},200);
