//@src persist/1412_lopick.js
// ==== Your loadout before a fight on foot (Matt, 13 Dec 2026: "Before each walk around assignment, such as boarding, wreck
// hunts, etc where guns will be used and not just walk around a station or colony. Have the load out screen pop up prior so that
// people that forgot can quickly choose their loadout and then hop in."; persistent test copy only)
// On the galaxy server every way into a fight on foot is one message from the guest to the server (936_srvruns.js, 930_queenboard.js):
//   srun wk        a wreck, ruin or vault-hunt ship
//   srbd bd        going aboard a hull yourself (Assault Bay or Troop Bay: "2"); sending companies alone is not on foot
//   srun door      a service door's run: sabotage, heist, assassination, jailbreak, a colony's back rooms
//   srun mys       a mystery's storeroom rescue
//   srun pw        a ground war's drop zone, only when it puts you on foot (landed, nothing aboard)
//   qbask          boarding the Brood Queen
// That message is held, and the Loadout (the same screen as the dock's Pilot → Loadout and the quarters locker, with what you
// own) opens over the game: change anything (each change goes to the server as the locker's own does), then Go in (Enter) sends
// the held message, with your grenade pick as it now stands; Cancel (Esc) drops it. Walking a station, colony or hotel, joining a
// friend's run and the drill never ask. A tick on the screen (and a button on the dock's Loadout tab) turns it off and on again.
// Automated browsers (the tests) skip it unless they set window.__dgLoPickOn.
const LPK={m:null,fast:false,pass:0,el:null,key:'dgplanetfall.lopick',
  door:{sabgo:'Sabotage',hsgo:'Heist',asgo:'Assassination',jbgo:'Jailbreak',csgo:'Into the back rooms'}};
function lpkPref(set){try{if(set!==undefined){localStorage.setItem(LPK.key,set?'1':'0');return!!set}return localStorage.getItem(LPK.key)!=='0'}catch(e){return true}}
function lpkOn(){if(typeof navigator==='object'&&navigator.webdriver&&!(typeof window==='object'&&window.__dgLoPickOn))return false;return!!(S&&S.player&&!S.training&&NET.cl&&lpkPref())}
// what a held message is: a name for the screen, or null when it does not put you on foot in a fight
function lpkWhat(m){if(!m||typeof m!=='object')return null;
  if(m.t==='qbask')return'Boarding the Brood Queen';
  if(m.t==='srbd')return m.k==='bd'?'Going aboard':null;
  if(m.t!=='srun')return null;
  if(m.k==='wk')return'Into the wreck';
  if(m.k==='door')return LPK.door[m.a]?'Service door: '+LPK.door[m.a]:null;
  if(m.k==='mys')return m.how==='free'?'The storeroom rescue':null;
  if(m.k==='pw'){try{const P=S.player,p=W.player,A=MCW.on&&cwarAt(),loaded=(P.troops||0)>0||(P.cargo.food||0)>0||(P.cargo.med||0)>0;
      if(A&&A.side&&!loaded&&(p.landed||pfAgl(p)<=80))return'The drop zone, on foot'}catch(e){}return null}
  return null}
function lpkWreckName(m){try{const t=m.tgt||{};if(t.ru)return'Into the ruin';if(t.wr)return'Into the wreck'}catch(e){}return'Into the wreck'}
// things worth a second look before going in
function lpkWarn(){const F=bdFoot(),st=F.stock||{},W0=[];try{
    if(!F.util.includes('medkit')&&!(F.dst||[]).includes('medkit'))W0.push('no medkits carried');else if(!(st.medkit|0))W0.push('no medkits in stock');
    if(!F.util.includes('shield'))W0.push('no personal shield');
    const c=F.ac&&F.ac[F.armor];if(c!=null&&c<.6)W0.push(`armour at ${Math.round(c*100)}%`);
    if(F.util.length<BRD.util.slots)W0.push('a utility slot is empty');
    if(F.util.includes('grenade')&&!BRD.gren.order.some(g=>st[g]|0))W0.push('grenades slotted, none in stock');
    if(F.drone==='none'&&BRD.drones.order.some(k=>F.own.d[k]))W0.push('no drone (you own one)')}catch(e){}return W0}
function lpkHtml(){let body='';try{body=bdLoadoutHtml().replace(/data-act="bdlo"/g,'data-lpk="lo"');const i=body.indexOf('<div class="h3" style="margin-top:14px">What you own');if(i>0)body=body.slice(0,i)}catch(e){lrErr(e);body='<p class="note">Your loadout could not be shown.</p>'}
  const w=lpkWarn(),what=LPK.m?(LPK.m.t==='srun'&&LPK.m.k==='wk'?lpkWreckName(LPK.m):lpkWhat(LPK.m)):'';
  return`<div class="c-title" style="font-size:20px">Gear up: ${esc(what||'going in')}</div><div class="c-sub" style="margin:4px 0 10px">Your pack is small: pick what you carry before you go in. Changes are saved for next time.</div>`+
    (w.length?`<p class="note" style="margin:0 0 10px;color:#ffc46b">Check: ${esc(w.join(' · '))}</p>`:'')+
    `<div data-lpkbody style="text-align:left;overflow:auto;flex:1 1 auto;min-height:0;padding-right:6px">${body}</div>`+
    `<div style="flex:0 0 auto;border-top:1px solid rgba(240,178,74,.3);margin-top:10px;padding-top:10px"><div class="act" style="justify-content:center;gap:10px"><button class="btn pri" type="button" data-lpk="go">Go in <kbd>Enter</kbd></button><button class="btn" type="button" data-lpk="x">Cancel <kbd>Esc</kbd></button></div>`+
    `<label class="note" style="display:block;margin:8px 0 0;cursor:pointer"><input type="checkbox" data-lpk="pref" checked> Show this before every fight on foot (turn it back on in Pilot → Loadout)</label></div>`}
function lpkDraw(){if(!LPK.m)return;let el=LPK.el;if(!el||!el.isConnected){el=document.createElement('div');el.id='lpkPick';document.body.appendChild(el);LPK.el=el;
    el.addEventListener('click',lpkClick);el.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.lpk==='pref')lpkPref(t.checked)})}
  el.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;background:rgba(8,10,16,.96);border:1px solid rgba(240,178,74,.6);border-radius:10px;padding:16px 20px;min-width:380px;max-width:min(720px,94vw);max-height:92vh;display:flex;flex-direction:column;text-align:center;box-shadow:0 8px 40px rgba(0,0,0,.6)';
  const b0=el.querySelector('[data-lpkbody]'),sc=b0?b0.scrollTop:0;el.innerHTML=lpkHtml();el.hidden=false;const b1=el.querySelector('[data-lpkbody]');if(b1)b1.scrollTop=sc}
function lpkClose(){LPK.m=null;LPK.pin=null;if(LPK.el){LPK.el.hidden=true;LPK.el.style.display='none';LPK.el.innerHTML=''}}
function lpkOpen(m,fast){LPK.m=m;LPK.fast=fast;LPK.pin=null;try{lpkHold();if(typeof keys==='object')for(const k in keys)keys[k]=false}catch(e){}try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}lpkDraw();try{SFX.ping&&SFX.ping()}catch(e){}}
function lpkGo(){const m=LPK.m,f=LPK.fast;if(!m)return;lpkClose();try{if(m.gsel!==undefined)m.gsel=bdGrenPick()}catch(e){}
  LPK.pass++;try{netSend(m,f)}finally{LPK.pass--}if(m.t==='srbd')flash('Going across…');else if(m.t!=='qbask')flash('Going in…')}
function lpkCancel(){if(!LPK.m)return;lpkClose();flash('Called off: you stay where you are.')}
function lpkClick(e){const b=e.target&&e.target.closest&&e.target.closest('[data-lpk]');if(!b)return;const k=b.dataset.lpk;
  if(k==='go'){e.preventDefault();lpkGo()}else if(k==='x'){e.preventDefault();lpkCancel()}
  else if(k==='lo'){e.preventDefault();try{if(bdLoBusy())return;bdLockerAct(b.dataset.arg)}catch(err){lrErr(err)}lpkDraw()}}
addEventListener('keydown',e=>{try{if(!LPK.m||e.repeat)return;const tg=e.target;if(tg&&(tg.tagName==='INPUT'&&tg.type!=='checkbox'||tg.tagName==='TEXTAREA'))return;
    if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();e.stopImmediatePropagation();lpkGo()}
    else if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();lpkCancel()}}catch(err){lrErr(err)}},true);
// the guest's way in: held for the screen
{const o=netSend;netSend=function(m,fast){try{if(!LPK.pass&&m&&(m.t==='srun'||m.t==='srbd'||m.t==='qbask')&&lpkOn()&&lpkWhat(m)){
      if(LPK.m)return;lpkOpen(m,fast);return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// the screen goes if the game does (leaving the galaxy, dying, docking)
// (Matt, 13 Dec 2026: "when the loadout screen comes on, stop moving my ship. It nearly crashed") while it is open your ship
// holds still: no drift, no turn, whatever keys are held
function lpkHold(){const p=W&&W.player;if(!p||LR||(S.player&&S.player.docked))return;const k=LPK.pin;if(!k||k.p!==p)LPK.pin={p,x:p.x,y:p.y,z:p.z,q:p.q?Object.assign({},p.q):null};else{p.x=k.x;p.y=k.y;p.z=k.z;if(k.q&&p.q)Object.assign(p.q,k.q)}p.vx=p.vy=p.vz=0;p.wx=p.wy=p.wz=0;p.thrusting=false}
{const o=step;step=function(dt){if(LPK.m)try{lpkHold()}catch(e){}const r=o.apply(this,arguments);try{if(LPK.m)lpkHold()}catch(e){}try{if(LPK.m&&(!S||!S.player||!NET.cl||S.player.docked&&LPK.m.t!=='srun'||W&&W.dead))lpkClose()}catch(e){}return r}}
// the dock's Pilot → Loadout: turn the screen back on (or off)
{const o=bdLoadoutHtml;bdLoadoutHtml=function(){let h=o.apply(this,arguments);try{if(!LPK.m&&NET.cl){const on=lpkPref();
      h+=`<div class="act" style="justify-content:flex-start;margin-top:12px"><button class="btn sm${on?' pri':''}" type="button" data-act="lopick" title="Before boarding, wreck and ruin dives, service-door runs and drop zones">Show my loadout before fights on foot: ${on?'on':'off'}</button></div>`}}catch(e){}return h}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='lopick'){lpkPref(!lpkPref());try{renderDock()}catch(e){}return}return o.apply(this,arguments)},'1412_lopick');}
// the server: a guest's locker change in flight (the screen opens beside a wreck or a hull, undocked) is worked for that pilot,
// as the dock's is; never while the server runs a fight on foot for them
{const o=hostRecv;hostRecv=function(L,m){try{if(srvOn()&&m&&m.t==='act'&&m.act==='bdlo'){const c=MP.cl[L.peer],P=c&&c.ready&&S.pilots&&S.pilots[c.pid];
      if(P&&!P.docked){const pid=c.pid,R=SRUN[pid];let err='';if(R&&!R.fin)err='Not during a fight on foot.';else try{runAs(pid,()=>bdLockerAct(String(m.arg||'')))}catch(x){err='That did not work.';frameErr('guest locker',x)}
        send(L,{t:'actr',err});sendPR(c,false,true);return}}}catch(x){frameErr('guest locker',x)}
  return o.apply(this,arguments)}}
