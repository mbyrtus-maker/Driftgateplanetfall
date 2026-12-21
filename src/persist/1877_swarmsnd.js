// ============================================================ swarm pods are heard on the galaxy server (21 Dec 2026)
// Matt: "Swarm missiles have no sound effect". On the server every pilot is a guest. A guest's own swarm (fireSwarm, 10_combat.js)
// only sends {t:'msl',k:'s'} to the server, and unlike a missile (fireMissile plays SFX.missile beside its netSend) it played
// nothing; the launch sound in launchSwarm then ran on the server alone. Nor did the server pass on anyone else's launch: no
// missile launch reaches a guest's ears (15_multiplayer_dev.js reads an 'm' event that nothing sends).
//  - A swarm has its own sound: a quick ripple of eight micro-missile hisses over a low kick (the game's own clips and synth),
//    in place of launchSwarm's two borrowed missile whooshes.
//  - A guest hears their own swarm at once, as the launcher fires (only when a pod was really spent).
//  - The server tags each swarm launch ('sws', source id, position, time); every guest in that system hears it at its distance,
//    except the pilot's own key launch (already heard; their own Payload Bay gunner's swarms are still heard). Payload Bay gunners' and AI swarms are heard the same way.
const SWS={last:{},err:0};
function swsErr(e){if(!SWS.err++)console.error(e)}
function swsSnd(v){try{if(MUTE||!AU||!AU.ctx||v<.03)return;v=Math.min(1.1,v);const n=AU.ctx.currentTime;if(n-(SWS.last.t||-9)<.12)return;SWS.last.t=n;
  thump(90,40,.32,.16*v,'triangle');rumble(700,.35,.12*v,1.2,240);
  for(let i=0;i<8;i++){const dl=i*.032+Math.random()*.012;if(!smp(['msl1','msl2'],.17*v,1.7+Math.random()*.35,dl,.05))setTimeout(()=>thump(1400,520,.12,.04*v,'sawtooth'),dl*1000)}
  hiss(.45,.022*v)}catch(e){swsErr(e)}}
function swsId(e){return!e?0:e.isPlayer?'p_'+NET.me:e.id||0}
// launchSwarm: its own sound in place of the two missile whooshes, and a tag for the guests
{const o=launchSwarm;launchSwarm=function(e,tgt,tier){const m=SFX.missile;SFX.missile=()=>{};let r;try{r=o.apply(this,arguments)}finally{SFX.missile=m}
  swsLaunched(e);return r}}
function swsLaunched(e){try{if(W&&e){swsSnd(e.isPlayer?1:vAt(e));if(NET.host){const q=W.netEv||(W.netEv=[]);if(q.length<500)q.push(['sws',swsId(e),Math.round(e.x),Math.round(e.y),Math.round(e.z),Math.round(S.T*10)/10])}}}catch(err){swsErr(err)}}
// a Payload Bay's swarm volley (cvPayShoot, 565_cvmods.js: four 'swarm' missiles, each with a missile whoosh): the swarm's sound once
{const o=cvPayShoot;cvPayShoot=function(e,t,tier,k){if(k!=='swarm')return o.apply(this,arguments);const m=SFX.missile;SFX.missile=()=>{};let r;try{r=o.apply(this,arguments)}finally{SFX.missile=m}swsLaunched(e);return r}}
// a guest's own launch: heard at once when a pod was spent
{const o=fireSwarm;fireSwarm=function(){const P=S&&S.player,n0=P?P.swarm||0:0,r=o.apply(this,arguments);try{if(NET.cl&&P&&(P.swarm||0)<n0){swsSnd(1);SWS.own=performance.now()}}catch(err){swsErr(err)}return r}}
// a guest's screen: the server's swarm tags
function swsApply(w,m){const me='p_'+NET.me,T0=m.T||0;
  for(const v of m.ev||[]){if(v[0]!=='sws')continue;if(v[1]===me&&SWS.own&&performance.now()-SWS.own<2500){SWS.own=0;continue}if(T0-(v[5]||0)>2)continue;const src=(w.pup&&w.pup[v[1]])||null;swsSnd(vAt(src||{x:v[2],y:v[3],z:v[4]}))}}
{const o=applySnap;applySnap=function(m){const r=o.apply(this,arguments);try{const w=LW;if(w&&m&&m.sid===w.sid&&m.ev&&m.ev.length&&NET.cl)inW(w,()=>swsApply(w,m))}catch(err){swsErr(err)}return r}}
