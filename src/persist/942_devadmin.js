// ---------------------------------------------------------------- developer tools on the galaxy server (the user, 9 Dec 2026)
// "My ctrl-alt-d cheats aren't working on the persistent galaxy". A guest's developer panel sends its requests to the host, and the
// host carries them out only while its own panel is open; the server's headless page never opens it, so every request was refused.
// Now the server keeps a list of developer pilots (PERSIST.srv.dev, saved in pilots.json, set with the server commands
// `dev <callsign>` and `undev <callsign>`): their requests run as if the host's panel were open; everyone else's are refused.
PERSIST.srv.dev=PERSIST.srv.dev||{};
const PST_DEVT={dev:1,devbx:1,devgd:1};
{const o=hostRecv;hostRecv=function(L,m){if(!(m&&PST_DEVT[m.t]&&NET.host))return o.apply(this,arguments);
  const c=MP.cl[L&&L.peer],pid=c&&c.pid;if(!pid)return;
  if(!PERSIST.srv.dev[pid]){netMsg(pid,'flash','Developer tools are off on this galaxy server. The server admin can turn them on for you (the dev command).');return}
  const d=$('dev'),h=d.hidden;d.hidden=false;try{return o.apply(this,arguments)}finally{d.hidden=h}}}
{const o=pstAdmin;pstAdmin=function(cmd,arg){if(cmd==='dev'||cmd==='undev'){if(cmd==='dev'&&!arg)return'Developer pilots: '+(Object.keys(PERSIST.srv.dev).map(p=>(PERSIST.srv.rec[p]&&PERSIST.srv.rec[p].name)||p).join(', ')||'none');
    const {c,pid}=pstFind(arg);if(!pid)return'No pilot called '+arg+'.';
    if(cmd==='dev'){PERSIST.srv.dev[pid]=Date.now();if(c)netMsg(pid,'flash','The server admin turned developer tools on for you (Ctrl+Alt+D).');return arg+' can now use the developer tools (Ctrl+Alt+D).'}
    delete PERSIST.srv.dev[pid];return arg+' can no longer use the developer tools.'}
  return o.apply(this,arguments)}}
// "where are the reset galaxy and reset pilot functions? ... Yes please add them to the cheat menu" (the user, 9 Dec 2026): the
// server commands resetpilot, resetpilots and resetgalaxy, in a "Galaxy server" section of the developer panel. Only developer
// pilots can run them (the host checks); each asks for a second click. Pilot level +1 / +5 (by callsign) needs no second click. Reset all pilots leaves out the one who asks; Reset
// galaxy is handed to server.js (PERSIST.req), which archives the galaxy and starts a new one on the same code, as the command does.
PERSIST.req=null;
(function(){const D=document.getElementById('dev');if(!D)return;const sec=document.createElement('div');
  sec.innerHTML=`<div class="dv-sec">Galaxy server</div>
    <div class="dv-s"><input id="pstCs" class="mpin" placeholder="Callsign" maxlength="16" autocomplete="off" spellcheck="false" aria-label="Callsign" style="flex:1 1 120px;min-width:0"><button type="button" class="btn" data-dev="pst:resetpilot">Reset pilot</button></div>
    <div class="dv-s wr"><button type="button" class="btn" data-dev="pst:plv1">Pilot level +1</button><button type="button" class="btn" data-dev="pst:plv5">Pilot level +5</button></div>
    <div class="dv-s wr"><button type="button" class="btn" data-dev="pst:resetpilots">Reset all pilots</button><button type="button" class="btn" data-dev="pst:resetgalaxy">Reset galaxy</button></div>`;
  const msg=D.querySelector('#devMsg');while(sec.firstChild)D.insertBefore(sec.firstChild,msg)})();
const PST_ASK={resetpilot:a=>`Reset ${a}'s pilot? They are removed and start a new pilot when they next join. Click again to confirm.`,
  resetpilots:()=>'Reset every pilot but you? Each starts a new pilot when they next join. Click again to confirm.',
  resetgalaxy:()=>'Reset the galaxy? It is archived and a brand-new galaxy starts on the same code; everyone is disconnected. Click again to confirm.'};
let pstArm=null;
{const o=devDo;devDo=function(k){if(!/^pst:/.test(String(k)))return o.apply(this,arguments);const cmd=k.slice(4),arg=($('pstCs')&&$('pstCs').value.trim())||'',m=$('devMsg');
  if((cmd==='resetpilot'||/^plv/.test(cmd))&&!arg){m.textContent='Type the pilot\'s callsign first.';return}
  if(/^plv/.test(cmd)){if(NET.cl){netSend({t:'pstadm',cmd,arg});m.textContent='Asked the galaxy server…'}else m.textContent=pstDevRun(curPid(),cmd,arg);try{SFX.clunk()}catch(e){}return}
  const key=cmd+'|'+arg;if(!pstArm||pstArm.key!==key||Date.now()-pstArm.t>8000){pstArm={key,t:Date.now()};m.textContent=PST_ASK[cmd](arg);return}
  pstArm=null;if(NET.cl){netSend({t:'pstadm',cmd,arg});m.textContent='Asked the galaxy server…'}else m.textContent=pstDevRun(curPid(),cmd,arg);try{SFX.clunk()}catch(e){}}}
// "Name Pilot and increase their level" (the user, 9 Dec 2026): the named pilot's Pilot level goes up by 1 or 5, each level's XP
// added through xpAdd, as if earned (a token each, the usual "Pilot level" notice to them)
function pstLevelUp(arg,k){const nm=String(arg).toLowerCase(),P=Object.values(S.pilots||{}).find(p=>p&&!p.retired&&String(p.name).toLowerCase()===nm)||(S.player&&String(S.player.name).toLowerCase()===nm?S.player:null);
  if(!P)return'No pilot called '+arg+' in this galaxy.';const X=pxOf(P),l0=X.plv;
  for(let i=0;i<k;i++){const n=pxNeed(X.plv)-X.into;if(!(xpAdd(P,Math.max(1,n),'developer')>0))break}
  return`${P.name}: Pilot level ${l0} → ${X.plv} (${X.tok} token${X.tok===1?'':'s'} banked).`}
function pstDevRun(pid,cmd,arg){if(cmd==='plv1'||cmd==='plv5')return pstLevelUp(arg,cmd==='plv5'?5:1);if(!PST_ASK[cmd])return'';
  if(cmd==='resetgalaxy'){PERSIST.req='resetgalaxy';allFeed('The galaxy server is resetting the galaxy: a brand-new galaxy starts in a moment.','warn');return'Resetting the galaxy…'}
  if(cmd==='resetpilots'){const R=PERSIST.srv;let n=0;for(const p in S.pilots||{}){if(p===pid||p===NET.me||S.pilots[p].retired)continue;pstReset(p,Object.values(MP.cl).find(x=>x.pid===p));n++}return`Reset ${n} pilot${n===1?'':'s'}.`}
  return pstAdmin('resetpilot',arg)}
{const o=hostRecv;hostRecv=function(L,m){if(!(m&&m.t==='pstadm'&&NET.host))return o.apply(this,arguments);const c=MP.cl[L&&L.peer],pid=c&&c.pid;if(!pid)return;
  if(!PERSIST.srv.dev[pid]){netMsg(pid,'flash','Only the galaxy server\'s developer pilots can do that.');return}
  let r='';try{r=pstDevRun(pid,String(m.cmd||''),String(m.arg||'').slice(0,16))}catch(e){console.error(e);r='That failed on the server.'}
  try{console.log('[feed:warn] '+(c.name||pid)+' (developer panel): '+m.cmd+(m.arg?' '+m.arg:'')+' · '+r)}catch(e){}
  if(r&&MP.cl[L.peer])netMsg(pid,'flash',r)}}
