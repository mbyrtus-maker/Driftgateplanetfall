// ============================================================ your course wins over a capital's standing orders (Matt, 21 Dec 2026)
// Matt: "My capital ship helm is fighting me they are trying to jump to a location that is not the set course, is not the manual
// course I've set and they keep resetting what I've set."
// Cause (his save, 21 Dec 2026: Indomitable in Ironhold with him on its bridge): the ship carried a patrol order round Cinder
// Reach (ci, dl, fh, rh) that his company overseer gives every capital when one of his bases is hit (1040_overseer.js ovDefend,
// through 196_zoom.js zmOrder). A patrol re-sets the ship's course every strategic tick (zmTick) and moves on to the next system
// every two minutes, so a Jump or Set course from the bridge (fconApply 'jump' / 'course') or a Send from the galaxy map lasted
// one tick. Fleet groups (1490_fleetcmd.js fgTick) did the same to a member, although that file meant to leave alone a capital
// whose bridge a pilot is on.
// Now:
//  - A course you give (bridge Jump or Set course, Abort jump, the map's Send) ends the ship's patrol or escort order; the feed
//    says so. While that course is being flown, no patrol, escort, fleet group or overseer order changes it.
//  - While a pilot stands on a capital's bridge, its patrol, escort and fleet group orders wait, and the overseer and stand-in
//    give it no orders: whoever is on the bridge flies her.
//  - The Helm tab says when a standing order is on the ship and that a course of yours ends it.
// Host / galaxy server (the orders run there); a guest's bridge presses reach fconApply on the host inside runAs, map sends as
// {t:'fdest'}. Persistent test copy only. See "Your course wins over a capital's standing orders" in PLANETFALL_DESIGN.md.
const CCRS={ov:0,err:0};
// a pilot is standing on this capital's bridge
function ccrsBridge(t){try{if(!t)return false;for(const pid in S.pilots||{}){const P=S.pilots[pid];if(P&&P.docked==='bridge'&&String(P.bridgeId)===String(t.id))return true}
  if(S.player&&S.player.docked==='bridge'&&W&&W.bridge&&W.bridge.f&&W.bridge.f.tok===t)return true}catch(e){}return false}
// a course a pilot gave is still being flown
function ccrsHeld(t){if(!t||!t.mcrs)return false;if(t.jumpTo||t.spin||(t.dest&&t.dest!==t.sector))return true;delete t.mcrs;return false}
function ccrsMine(t){return ccrsBridge(t)||ccrsHeld(t)}
function ccrsWhat(t){try{if(t.patrol)return`patrol round ${DEF[t.patrol.base]?DEF[t.patrol.base].name:'its base'}`;if(t.escort)return'escort'}catch(e){}return''}
// a pilot's own course: standing patrol / escort orders end, and the course is kept until it is flown
function ccrsMark(t,keep){if(!t)return;const w=ccrsWhat(t);t.patrol=null;t.escort=null;if(keep)t.mcrs=S.T;else delete t.mcrs;
  if(w&&t.owner)try{feedTo(t.owner,`${t.name} ends its ${w} to fly your course.`,'info')}catch(e){}}
{const o=fconApply;fconApply=function(t,a,ent){const r=o.apply(this,arguments);try{const[k,v]=String(a).split(':');
    if(t&&(k==='jump'||k==='course')&&DEF[v]&&(t.jumpTo===v||t.dest===v))ccrsMark(t,true);
    else if(t&&k==='abort')ccrsMark(t,false)}catch(e){if(!CCRS.err++)console.error('capital course',e)}return r}}
// the galaxy map's Send (a guest's arrives as {t:'fdest'})
{const o=hostRecv;hostRecv=function(L,m){const r=o.apply(this,arguments);try{if(m&&m.t==='fdest'&&NET.host){const c=MP.cl[L.peer],pid=c&&c.pid,t=(S.frigates||[]).find(x=>x.id===m.id);
    if(t&&pid&&t.owner===pid&&t.dest===String(m.dest))ccrsMark(t,true)}}catch(e){if(!CCRS.err++)console.error('capital course',e)}return r}}
// patrols and escorts wait for a pilot's course and for whoever is on the bridge
{const o=zmTick;zmTick=function(){const L=[];try{for(const t of S.frigates||[])if((t.patrol||t.escort)&&ccrsMine(t)){L.push([t,t.patrol,t.escort]);t.patrol=null;t.escort=null}}catch(e){}
  try{return o.apply(this,arguments)}finally{for(const[t,p,e]of L){t.patrol=p;t.escort=e}}}}
// fleet groups too: a member keeps the course it is on
{const o=fgTick;fgTick=function(){const L=[];try{for(const t of S.frigates||[])if(ccrsMine(t))L.push([t,t.dest,t.jumpTo])}catch(e){}
  try{return o.apply(this,arguments)}finally{for(const[t,d,j]of L){t.dest=d;t.jumpTo=j}}}}
// the overseer (awake) and the stand-in (asleep) give no orders to a capital a pilot is flying
{const o=zmOrder;zmOrder=function(P,act,arg){if(CCRS.ov){try{const id=String(arg).split(':')[0],t=(S.frigates||[]).find(x=>String(x.id)===id);if(t&&ccrsMine(t))return''}catch(e){}}return o.apply(this,arguments)}}
{const o=rgCaps;rgCaps=function(){const L=o.apply(this,arguments);if(!CCRS.ov)return L;try{return L.filter(t=>!ccrsMine(t))}catch(e){return L}}}
{const o=ovDefend;ovDefend=function(){CCRS.ov++;try{return o.apply(this,arguments)}finally{CCRS.ov--}}}
{const o=rgStrike;rgStrike=function(){CCRS.ov++;try{return o.apply(this,arguments)}finally{CCRS.ov--}}}
// the Helm tab: a standing order on the ship, and that your course ends it
{const o=caphHtml;caphHtml=function(F,t,C){const h=o.apply(this,arguments);try{const w=ccrsWhat(t);if(w)return h+`<p class="note">Standing order: ${esc(w)}. It waits while you are on the bridge; a jump or course you set ends it.</p>`}catch(e){}return h}}
