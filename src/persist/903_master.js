//@src persist/903_master.js
// Persistent galaxy step 2: the server is the master (PLANETFALL_DESIGN.md, "The server is the master").
// - Only the galaxy server (MP.server, set by server/server.js) hosts. A pilot's browser never claims the galaxy: while the server is
//   down it says so and waits, and when the server goes away mid-flight it waits for it to come back (no takeover).
// - Guests keep no galaxy checkpoints, and the server never adopts one from a guest.
// - A browser on another build is turned away (PERSIST.build).
// - Pilots prove who they are with a token the server issues on first join (kept on the device per galaxy code); the server holds
//   their records (PERSIST.srv.rec); a guest's own Legend is not used. Up to PERSIST.max pilots; banned pilots are turned away.
const PST={wait:20,regone:15};
const pstTokKey=()=>SAVE_KEY.split('.')[0]+'.tok.'+mpSlug(MP.code);
function pstOffline(first){MP.waitSrv=1;mpStatus(`The galaxy server for <b>${esc(MP.code)}</b> is offline. Waiting for it to come back (checking every ${PST.wait} s)…`,true);
  clearTimeout(MP.waitT);MP.waitT=setTimeout(()=>{if(MP.waitSrv)mpElect(first)},PST.wait*1000)}
{const o=mpElect;mpElect=async function(first){if(MP.server)return o.apply(this,arguments);
  if(MP.sig){MP.sig.close();MP.sig=null}
  // see whether the server holds the galaxy's name: a free name is let go again at once, and the pilot waits
  const r=await sigOpen(MP.hostId);
  if(r.ok){r.close();pstOffline(first);return}
  MP.waitSrv=0;return o.apply(this,arguments)}}
{const o=takeOver;takeOver=function(){if(MP.server)return o.apply(this,arguments);
  if(MP.sig){MP.sig.close();MP.sig=null}MP.srvDown=1}}
{const o=hostGone;hostGone=async function(){if(MP.server)return o.apply(this,arguments);
  const r=await o.apply(this,arguments);
  if(MP.srvDown&&NET.on){MP.srvDown=0;const b=$('netBanner');
    const show=()=>{if(b&&NET.on&&!(MP.host&&MP.host.open)){b.hidden=false;b.textContent='The galaxy server is offline. Waiting for it to come back…'}};
    show();setTimeout(show,50);setTimeout(()=>{if(NET.on&&!(MP.host&&MP.host.open))hostGone()},PST.regone*1000)}
  return r}}
// the guest's proof of identity and build, sent just before its hello
{const o=linkUp;linkUp=function(L){if(NET.cl&&L===MP.host){let tok='';try{tok=localStorage.getItem(pstTokKey())||''}catch(e){}send(L,{t:'pauth',tok,b:PERSIST.build})}
  return o.apply(this,arguments)}}
{const o=clientRecv;clientRecv=function(m){
  if(m&&m.t==='ckpt')return;
  if(m&&m.t==='ptok'){try{localStorage.setItem(pstTokKey(),String(m.tok))}catch(e){}return}
  // a reset pilot: this device forgets its pilot id and token, so it joins next time as a new pilot
  if(m&&m.t==='refuse'&&m.reset){try{localStorage.removeItem(pstTokKey());MP.pid=rid(12);localStorage.setItem('dgplanetfall.pid',MP.pid)}catch(e){}}
  // (9 Dec 2026) a stale page: GitHub Pages' cache can hand out the old page for ~10 minutes, and Ctrl+F5 doesn't get past it,
  // while the server loads the new build at once. The page reloads itself once with the server's build in the address (a fresh
  // address the cache has never seen), keeping the invite. Still different after that, the page is the newer one and the server
  // is about to restart on it (server.js follows new builds): the pilot is asked to press Launch again shortly.
  if(m&&m.t==='refuse'&&m.build&&m.build!==PERSIST.build){try{const u=new URL(location.href);if(u.searchParams.get('v')!==String(m.build)){u.searchParams.set('v',String(m.build));if(MP.code&&!u.searchParams.get('galaxy'))u.searchParams.set('galaxy',MP.code);location.replace(u.toString());return}
    m=Object.assign({},m,{why:'The galaxy server is switching to the new build of the game (it checks every minute or two). Press Launch again in a minute or two.'})}catch(e){}}
  if(m&&m.t==='refuse'){mpShutdown();running=false;$('hud').hidden=true;$('start').hidden=false;showStart();mpStatus(esc(String(m.why)),true);return}
  return o.apply(this,arguments)}}
function pstRefuse(L,why,reset,build){send(L,{t:'refuse',why,reset:reset?1:0,build:build||undefined});setTimeout(()=>{linkClose(L,true);delete MP.cl[L.peer]},300)}
function pstOnline(){return new Set(Object.values(MP.cl).filter(c=>c.ready||c.hello).map(c=>c.pid))}
{const o=hostRecv;hostRecv=function(L,m){
  if(!MP.server||!m)return o.apply(this,arguments);
  if(m.t==='pauth'){L.pauth={tok:String(m.tok||'').slice(0,40),b:String(m.b||'')};return}
  if(m.t==='hello'){const pid=String(m.pid||'').slice(0,24),A=L.pauth||{tok:'',b:''},R=PERSIST.srv;
    m=Object.assign({},m,{ck:null});
    if(A.b!==PERSIST.build){pstRefuse(L,'The galaxy server is running a newer build of Driftgate. Reload the page to join.',0,PERSIST.build);return}
    if(R.ban[pid]){pstRefuse(L,'You have been banned from this galaxy.');return}
    if(S&&S.pilots&&S.pilots[pid]&&S.pilots[pid].retired){pstRefuse(L,'The server reset your pilot. Join again to start a new one.',1);return}
    if(R.tok[pid]&&R.tok[pid]!==A.tok){pstRefuse(L,'This pilot is registered to another device. Ask the server admin to release it.');return}
    const on=pstOnline();on.delete(pid);if(on.size>=PERSIST.max){pstRefuse(L,`The galaxy is full (${PERSIST.max} pilots). Try again later.`);return}
    if(!R.tok[pid]){R.tok[pid]=rid(16);}
    R.rec[pid]=Object.assign(R.rec[pid]||{leg:{lvl:0,pts:0},first:Date.now()},{name:String(m.name||'Pilot').slice(0,16),last:Date.now()});
    const r=o.call(this,L,m);if(MP.cl[L.peer])send(L,{t:'ptok',tok:R.tok[pid]});return r}
  if(m.t==='newpilot'){const c=MP.cl[L.peer],rec=c&&PERSIST.srv.rec[c.pid];m=Object.assign({},m,{leg:Object.assign(rec&&rec.leg?JSON.parse(JSON.stringify(rec.leg)):{lvl:0,pts:0},rec&&rec.px?{px:JSON.parse(JSON.stringify(rec.px))}:{})});try{m.leg.pts=legAchPts(m.leg.px);m.leg.lvl=legLevel(m.leg.pts);m.leg.vic=(rec&&rec.vic)||0}catch(e){}}
  if(m.t==='ckup')m=Object.assign({},m,{ck:null});
  return o.call(this,L,m)}}
// admin (server/server.js's console): a message to everyone, kick, ban, release a pilot's device
function pstFind(name){name=String(name||'').toLowerCase();const c=Object.values(MP.cl).find(c=>String(c.name).toLowerCase()===name);
  const pid=c?c.pid:(Object.entries(PERSIST.srv.rec).find(([k,r])=>String(r.name).toLowerCase()===name)||[])[0];return{c,pid}}
// reset a pilot (the user, 9 Dec 2026: "a reset pilot or reset all pilots button"): the old pilot is retired, not deleted, so
// everything it owns stays where it is and the ledger is untouched; it is offline for good. Its device is told to forget its pilot
// id and token, so the next join makes a brand-new pilot (Legend from nothing: the old record is kept, marked reset).
function pstReset(pid,c){const P=S.pilots&&S.pilots[pid],R=PERSIST.srv;if(!P&&!R.rec[pid])return'No such pilot.';const nm=P?P.name:R.rec[pid].name;
  if(c){send(c.L,{t:'refuse',why:'The server reset your pilot. Join again to start a new one.',reset:1});setTimeout(()=>{linkClose(c.L,true);delete MP.cl[c.L.peer];if(c.ready)pilotLeft(c)},300)}
  if(P){P.retired=S.T;P.off=1}delete R.tok[pid];if(R.rec[pid])R.rec[pid].reset=Date.now();return'Reset '+nm+'.'}
function pstAdmin(cmd,arg){const R=PERSIST.srv;
  if(cmd==='say'){netChat('Server',String(arg).slice(0,300),NET.me);return'Sent.'}
  if(cmd==='who')return readyCl().map(c=>c.name).join(', ')||'nobody online';
  if(cmd==='resetpilots'){if(arg!=='confirm')return'This retires every pilot in the galaxy (each starts a new pilot when they next join). Type: resetpilots confirm';
    const me=curPid?curPid():null;let n=0;for(const pid in S.pilots||{}){if(pid===me||pid===NET.me||S.pilots[pid].retired)continue;const c=Object.values(MP.cl).find(x=>x.pid===pid);pstReset(pid,c);n++}return`Reset ${n} pilot${n===1?'':'s'}.`}
  const {c,pid}=pstFind(arg);if(!pid)return'No pilot called '+arg+'.';
  if(cmd==='kick'||cmd==='ban'){if(cmd==='ban')R.ban[pid]=Date.now();
    if(c){send(c.L,{t:'refuse',why:cmd==='ban'?'You have been banned from this galaxy.':'The server removed you from the galaxy.'});
      setTimeout(()=>{linkClose(c.L,true);delete MP.cl[c.L.peer];if(c.ready)pilotLeft(c)},300)}
    return(cmd==='ban'?'Banned ':'Kicked ')+arg+'.'}
  if(cmd==='unban'){delete R.ban[pid];return'Unbanned '+arg+'.'}
  if(cmd==='resetpilot')return pstReset(pid,c);
  if(cmd==='release'){delete R.tok[pid];return arg+"'s pilot can now be claimed from a new device (the next one to join with its pilot id)."}
  return'Unknown command.'}
