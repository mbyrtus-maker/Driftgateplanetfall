//@src persist/1820_nosolo.js
// ==== The test page never starts a solo game (Matt, 20 Dec 2026; the persistent test copy only)
// Matt's friend opened …/Driftgateplanetfall/test/ with no galaxy code and pressed Launch: the button read "Launch in a …" and
// started a solo galaxy on his own computer, so the two of them could not see each other in space or on foot, and his map had
// none of Matt's company. The persistent copy is played only on the galaxy server, so on the start screen:
//  - Launch with no galaxy code (or with the multiplayer box hidden) does not start a game: it says to open the server's invite
//    link. Continue (a solo save on this device) is refused the same
//    way. With a code, Launch joins the server as before (the code is remembered on the device after the first join).
//  - The galaxy server's own page (MP.server) and tests that start games from code are not affected.
function nsCode(){const el=$('mpCode');return el?String(el.value||'').trim():''}
function nsBlock(){if(NET.on||MP.server)return false;const box=$('mpBox');return!(mpSlug(nsCode())&&mpOK()&&box&&!box.hidden)}
function nsSay(){const msg='This is the persistent galaxy: it is played only on the galaxy server. Open the server\'s invite link (it ends in <b>/test/?galaxy=</b> and the code), then press <b>Join Galaxy</b>.';
  try{mpStatus(msg,true)}catch(e){}try{const s=$('ssum');if(s)s.innerHTML='<b style="color:var(--danger)">Open the galaxy server\'s invite link first: the test galaxy has no solo game.</b>'}catch(e){}
  try{const box=$('mpBox');if(box){box.hidden=false;box.scrollIntoView&&box.scrollIntoView({block:'center'})}const c=$('mpCode');if(c)c.focus()}catch(e){}}
document.addEventListener('click',e=>{try{const id=e.target&&e.target.closest&&(e.target.closest('#bLaunch,#bContinue')||{}).id;if(!id)return;if(!nsBlock())return;e.preventDefault();e.stopImmediatePropagation();nsSay()}catch(err){}},true);
{const el=$('mpCode');if(el)el.addEventListener('input',()=>{try{shipCard()}catch(e){}})}
