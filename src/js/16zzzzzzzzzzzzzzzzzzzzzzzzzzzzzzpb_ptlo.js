//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzpb_ptlo.js
// ============================================================ the playtest menu, reachable, and its loadout (the user, 8 Dec 2026:
// "I need the F8 test menu restored, and I need to be able to choose a loadout for that test menu.")
// Reaching it: F8 as before, and Backslash (\) too, which no laptop turns into a media key (the backquote is the touch-buttons key);
// the PLAYTEST button is kept on screen above every overlay, in flight, on foot and docked (a timer puts it back if anything
// removed it; a click frees the mouse); on the title screen a "Playtest" button reloads the page with ?playtest=1, or says the
// mode is on.
// The loadout: the main weapon, the armour, the two utility slots, the grenade type and how many, the medkits, breaching charges
// and turrets carried, the drone and its upgrade level, the weapon's upgrade level and the armour's condition. Presets: starter,
// everything maxed, stealth kit, breacher. It is set on your on-foot kit before every jump (the jump's own drone pick yields to it)
// and in every boarding's start; "Apply now" runs the last jump again with it. Sandbox only (the playtest tab saves nothing).
// There are no upgrade levels for armour or utilities in the game: armour has its condition (repairs), utilities none.
const PTLO={on:false,wpn:'carbine',armor:'light',util:['medkit','grenade'],gren:'frag',gn:3,med:2,breach:2,turret:1,drone:'combat',dlvl:0,wlvl:0,ac:100};
const PTLO_PRE={
  starter:{wpn:'carbine',armor:'light',util:['medkit','grenade'],gren:'frag',gn:3,med:2,breach:2,turret:1,drone:'combat',dlvl:0,wlvl:0,ac:100},
  maxed:{wpn:'rifle',armor:'heavy',util:['grenade','medkit'],gren:'frag',gn:9,med:6,breach:4,turret:2,drone:'combat',dlvl:3,wlvl:3,ac:100},
  stealth:{wpn:'pistols',armor:'light',util:['silencer','disguise'],gren:'stun',gn:3,med:2,breach:2,turret:1,drone:'hacker',dlvl:2,wlvl:2,ac:100},
  breacher:{wpn:'shotgun',armor:'heavy',util:['breach','grenade'],gren:'stun',gn:6,med:2,breach:4,turret:1,drone:'shield',dlvl:2,wlvl:2,ac:100}};
function ptLoPreset(k){const p=PTLO_PRE[k];if(!p)return;Object.assign(PTLO,JSON.parse(JSON.stringify(p)));PTLO.on=true;PTLO.pre=k}
// on the kit: owned, worn, slotted, upgraded (no ledger goods: the kit is not in the ledger; devLedger keeps the check honest)
function ptLoKit(){if(!PLT.on||!PTLO.on||!S||!S.player)return;const L=PTLO;try{devLedger(()=>{const F=bdFoot();if(BRD.wpn[L.wpn]){F.own.w[L.wpn]=1;F.wpn=L.wpn}if(BRD.armorT[L.armor]){F.own.a[L.armor]=1;F.armor=L.armor;F.ac[L.armor]=clamp(L.ac/100,0,1)}
      F.util=L.util.filter((k,i,a)=>k&&BRD.util[k]&&a.indexOf(k)===i).slice(0,BRD.util.slots);for(const k of F.util)if(!BD_CONS[k]&&k!=='grenade')F.own.u[k]=1;
      if(L.drone==='none')F.drone='none';else if(BRD.drones[L.drone]){F.own.d[L.drone]=1;F.drone=L.drone;const u=F.dup[L.drone]=F.dup[L.drone]||{};for(const n of['plate',...Object.keys(BRD.drones[L.drone].up)])u[n]=clamp(L.dlvl|0,0,BRD.upg.max)}
      const w=F.upg[L.wpn]=F.upg[L.wpn]||{};for(const n of['dmg','rof','heat','cell','cool'])w[n]=clamp(L.wlvl|0,0,BRD.upg.max);
      for(const k of['medkit','frag','emp','stun','gas','breach','turret'])F.stock[k]=Math.max(F.stock[k]|0,20)})}catch(e){lrErr(e)}}
// a boarding's start: the counts carried (an exercise takes fixed counts; here they are the chooser's)
{const o=bdKit;bdKit=function(B,util,armor){const r=o.apply(this,arguments);try{if(PLT.on&&PTLO.on){const L=PTLO;if(bdHas(B,'grenade')){B.gren={[L.gren]:L.gn|0};B.gsel=L.gren}if(bdHas(B,'medkit'))B.med=L.med|0;if(bdHas(B,'breach'))B.charges=L.breach|0;if(bdHas(B,'turret'))B.turrets=L.turret|0}}catch(e){lrErr(e)}return r}}
// every jump: the kit first; the jump's own drone pick (ptDrones) yields to a chosen loadout
{const o=ptDrones;ptDrones=function(){const r=o.apply(this,arguments);try{ptLoKit()}catch(e){}return r}}
{const o=ptJump;ptJump=function(id){try{ptLoKit()}catch(e){}const r=o.apply(this,arguments);
  // (8 Dec 2026) the lock asked for inside the click that chose the jump (a browser only grants it in a gesture), once it has landed on foot
  try{const H=LR||HT;if(!PLT.open&&((H&&!plkOverlay(H))||(W&&W.cvBr))&&!document.pointerLockElement)htLock()}catch(e){}return r}}
function ptLoText(){const L=PTLO;if(!L.on)return'the jumps\' own kit (no loadout chosen)';const n=k=>(BRD.util[k]&&BRD.util[k].name)||k;
  return`${(BRD.wpn[L.wpn]||{}).name||L.wpn} +${L.wlvl} · ${(BRD.armorT[L.armor]||{}).name||L.armor} ${L.ac}% · ${L.util.map(n).join(' + ')} · ${BRD.gren.names[L.gren]||L.gren} ×${L.gn}, medkits ×${L.med}, charges ×${L.breach}, turrets ×${L.turret} · drone ${L.drone==='none'?'none':(BRD.drones[L.drone]||{}).name||L.drone} +${L.dlvl}`}
function ptLoHtml(){const L=PTLO,sel=(k,opts,cur)=>`<select data-lo="${k}" style="background:#1a2030;color:#e8ecf4;border:1px solid #3a4660;border-radius:3px;font-size:12px;max-width:150px">${opts.map(([v,t])=>`<option value="${v}"${String(v)===String(cur)?' selected':''}>${esc(t)}</option>`).join('')}</select>`,num=(k,mx)=>sel(k,Array.from({length:mx+1},(_,i)=>[i,String(i)]),L[k]),row=(t,h)=>`<div style="display:flex;justify-content:space-between;align-items:center;margin:2px 0;font-size:12px"><span>${t}</span><span>${h}</span></div>`,
    U=BRD.util.order.map(k=>[k,(BRD.util[k]&&BRD.util[k].name)||k]),btn=(a,t)=>`<button type="button" data-lo="${a}" style="background:#1a2030;color:#e8ecf4;border:1px solid #3a4660;border-radius:4px;cursor:pointer;margin:2px;font-size:12px">${t}</button>`;
  return`<div style="margin:8px 0 3px;color:#f0d28c;font-weight:700;font-size:12px">LOADOUT (every jump; sandbox only)</div>
<div style="font-size:12px;opacity:.85;margin:0 0 4px" id="ptLoNow">${esc(ptLoText())}</div>
<div>${btn('p:starter','Starter')}${btn('p:maxed','Everything maxed')}${btn('p:stealth','Stealth kit')}${btn('p:breacher','Breacher')}${btn('off','Jumps\' own kit')}</div>
${row('Main weapon',sel('wpn',BRD.wpnOrder.map(k=>[k,BRD.wpn[k].name]),L.wpn)+' upgrades '+num('wlvl',BRD.upg.max))}
${row('Armour',sel('armor',Object.keys(BRD.armorT).map(k=>[k,BRD.armorT[k].name]),L.armor)+' condition '+sel('ac',[[100,'100%'],[75,'75%'],[50,'50%'],[25,'25%']],L.ac))}
${row('Utility slot 1',sel('u0',U,L.util[0]))}${row('Utility slot 2',sel('u1',[['','(empty)'],...U],L.util[1]||''))}
${row('Grenades',sel('gren',BRD.gren.order.map(k=>[k,BRD.gren.names[k]]),L.gren)+' ×'+num('gn',12))}
${row('Medkits · charges · turrets',num('med',9)+' '+num('breach',6)+' '+num('turret',4))}
${row('Drone',sel('drone',[['none','none'],...BRD.drones.order.map(k=>[k,BRD.drones[k].name+' · '+BRD.drones[k].kind])],L.drone)+' upgrades '+num('dlvl',BRD.upg.max))}
<div>${btn('apply','Apply now (runs the last jump again)')}</div>`}
function ptLoSet(k,v){const L=PTLO;L.on=true;L.pre=null;if(k==='u0')L.util[0]=v;else if(k==='u1')L.util[1]=v;else if(['wlvl','gn','med','breach','turret','dlvl','ac'].includes(k))L[k]=+v||0;else L[k]=v;if(!L.util[1])L.util=L.util.slice(0,1)}
// the menu: the loadout section under the message, its controls
{const o=ptMenuHtml;ptMenuHtml=function(msg){const h=o.apply(this,arguments);try{const i=h.indexOf('<label style="display:block;margin:0 0 8px;font-size:12px">');const lo=ptLoHtml();return i>0?h.slice(0,i)+lo+h.slice(i):h+lo}catch(e){lrErr(e);return h}}}
document.addEventListener('change',ev=>{const t=ev.target;if(!t||!t.dataset||!t.dataset.lo||!t.closest||!t.closest('#ptMenu'))return;ptLoSet(t.dataset.lo,t.value);ptLoKit();ptMenuDraw()},true);
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('#ptMenu button[data-lo]');if(!b)return;ev.stopPropagation();ev.preventDefault();const a=b.dataset.lo;
  if(a.startsWith('p:')){ptLoPreset(a.slice(2));ptLoKit()}else if(a==='off'){PTLO.on=false}else if(a==='apply'){ptLoKit();if(PLT.last){ptJump(PLT.last);return}}ptMenuDraw()},true);
// ---- reaching the menu: Backslash as well as F8; the button kept on top; a title-screen way in
addEventListener('keydown',e=>{try{if(!PLT.on||e.code!=='Backslash'||e.repeat)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;e.preventDefault();e.stopImmediatePropagation();ptToggle()}catch(err){}},true);
function ptBtnKeep(){try{if(!PLT.on||!S||!S.player||!running)return;let b=document.getElementById('ptBtn');if(!b){b=document.createElement('button');b.id='ptBtn';b.type='button';b.addEventListener('click',ev=>{ev.stopPropagation();ptToggle()});document.body.appendChild(b)}
  b.textContent='PLAYTEST · F8 or \\';b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:6px;z-index:2147483600;background:#f0b24a;color:#111;border:0;border-radius:4px;padding:3px 10px;font:700 11px sans-serif;cursor:pointer;opacity:.9;pointer-events:auto';
  if(b.hidden)b.hidden=false;if(b.parentNode!==document.body||b!==document.body.lastElementChild)document.body.appendChild(b);const m=document.getElementById('ptMenu');if(m){m.style.zIndex='2147483601'}}catch(e){}}
setInterval(ptBtnKeep,500);
// a click on the button: the mouse is freed first (a locked pointer cannot click it; the menu opening frees it too)
addEventListener('mousedown',ev=>{try{if(ev.target&&ev.target.id==='ptBtn'){ev.stopImmediatePropagation();if(document.pointerLockElement)document.exitPointerLock()}}catch(e){}},true);
// the title screen: a Playtest button beside Launch (reloads with ?playtest=1), or a note that the mode is on
(function ptTitle(){try{const L=document.getElementById('bLaunch');if(!L||document.getElementById('bPlaytest'))return;const b=document.createElement('button');b.id='bPlaytest';b.type='button';b.className='btn';
    if(PLT.on){b.textContent='Playtest mode on · F8 or \\ in game';b.disabled=true;b.title='This tab is the playtest sandbox: nothing is saved'}
    else{b.textContent='Playtest';b.title='Reload as the playtest sandbox (nothing is saved): a menu of jumps to test each feature, F8 or \\ in game';b.addEventListener('click',()=>{try{const u=new URL(location.href);u.searchParams.set('playtest','1');location.href=u.toString()}catch(e){location.search='?playtest=1'}})}
    L.parentNode.insertBefore(b,L)}catch(e){}})();
