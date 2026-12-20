//@src persist/1814_nosolo.js
// ==== The test page never starts a solo game (Matt, 20 Dec 2026; the persistent test copy only)
// Matt's friend opened …/Driftgateplanetfall/test/ with no galaxy code and pressed Launch: the button read "Launch in a …" and
// started a solo galaxy on his own computer, so the two of them could not see each other in space or on foot, and his map had
// none of Matt's company. The persistent copy is played only on the galaxy server, so on the start screen:
//  - Launch with no galaxy code (or with the multiplayer box hidden) does not start a game: it says to open the server's invite
//    link or type the galaxy code, and puts the cursor in the code box. Continue (a solo save on this device) is refused the same
//    way. With a code, Launch joins the server as before (the code is remembered on the device after the first join).
//  - The galaxy server's own page (MP.server) and tests that start games from code are not affected.
function nsCode(){const el=$('mpCode');return el?String(el.value||'').trim():''}
function nsBlock(){if(NET.on||MP.server)return false;const box=$('mpBox');return!(mpSlug(nsCode())&&mpOK()&&box&&!box.hidden)}
function nsSay(){const msg='This is the persistent galaxy: it is played only on the galaxy server. Open the server\'s invite link (it ends in <b>/test/?galaxy=</b> and the code), or type the galaxy code in the box, then press <b>Launch</b>.';
  try{mpStatus(msg,true)}catch(e){}try{const s=$('ssum');if(s)s.innerHTML='<b style="color:var(--danger)">Enter the galaxy code first: the test galaxy has no solo game.</b>'}catch(e){}
  try{const box=$('mpBox');if(box){box.hidden=false;box.scrollIntoView&&box.scrollIntoView({block:'center'})}const c=$('mpCode');if(c)c.focus()}catch(e){}}
document.addEventListener('click',e=>{try{const id=e.target&&e.target.closest&&(e.target.closest('#bLaunch,#bContinue')||{}).id;if(!id)return;if(!nsBlock())return;e.preventDefault();e.stopImmediatePropagation();nsSay()}catch(err){}},true);
// the button says what it will do: with no code it asks for one instead of offering a solo launch
{const o=shipCard;shipCard=function(){const r=o.apply(this,arguments);try{const b=$('bLaunch');if(b&&nsBlock()&&!MP.server)b.textContent='Enter the galaxy code to join'}catch(e){}return r}}
{const el=$('mpCode');if(el)el.addEventListener('input',()=>{try{shipCard()}catch(e){}})}
