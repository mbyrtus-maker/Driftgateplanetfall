// ============================================================ helping bounty hunters find their mark (Matt, 11 Dec 2026)
// Matt, on the galaxy server: "I took a bounty jumped to the system but all I saw was a wreckage I couldn't interact with and no sign
// of the bounty. What can we do to help bounty hunters?" A warrant sends you to where the outlaw was LAST SEEN, which may be stale
// (it has moved on) or its home (an outlaw at home in its lair has no ship out: the "wreckage" is the lair hulk, and the way in is
// on foot). So, for each warrant you hold, a chip on the HUD says what is here and what to do, refreshed every second:
//   - its ship is in this system: the range, and it is targeted for you (once, when you have no target);
//   - its lair hulk is in this system: "come alongside under 30 m/s and press F" (at home: the outlaw is inside);
//   - it isn't here but you're where it was last seen: the trail. Within OLH.trail jumps (a Ghost's: 1) you're told which way it
//     went and the course is set one jump that way; further off, the trail is cold: buy a tip or wait for a sighting.
// Plus an empty wreck now says it is picked clean when you try to go in, instead of nothing.
const OLH={trail:2,ghostTrail:1};
function olhNext(from,to){const h=olwHops(from,to);if(h>=9||!h)return null;return(NEIGH[from]||[]).find(n=>olwHops(n,to)===h-1)||null}
function olhShip(C){if(!W)return null;return W.ents.find(e=>e.alive&&e.type==='ship'&&(e.outId===C.id||(!e.outW&&e.pname&&e.pname.includes(C.nick))))||null}
function olhState(P,C){const sid=W&&W.sid;if(!sid||P.docked)return null;const e=olhShip(C);if(e)return{k:'ship',e};
  let to=null,seenHere=C.seen&&C.seen.sid===sid;if(seenHere){const reach=olwTr(C).ghost?OLH.ghostTrail:OLH.trail,h=olwHops(sid,C.sector);if(C.sector!==sid&&h<=reach)to=olhNext(sid,C.sector)}
  if(C.lair&&C.lair.sid===sid)return{k:'lair',home:C.st==='home',to:C.st==='home'?null:to};
  if(C.marq&&C.home&&C.home.sid===sid&&C.st==='home')return{k:'quarters'};
  if(to)return{k:'trail',to};if(seenHere)return{k:'cold'};
  return null}
function olhChip(){const P=S&&S.player;if(!P||P.docked||!W||!W.player||!S.outl)return null;
  for(const C of olwMine(P)){const s=olhState(P,C);if(!s)continue;const nm=olwShort(C);
    if(s.k==='ship'){const d=d3(s.e,W.player);return[`☠ ${nm} is here: ${fmt(Math.round(d))} m${W.tgt&&W.tgt.ref===s.e?' · targeted':''}`,'warn']}
    if(s.k==='lair'){const L=C.lair,d=Math.max(0,hyp(W.player.x-L.x,W.player.y-L.y,W.player.z-L.z)-L.R);return[`☠ The gutted hulk here is ${nm}'s lair${s.home?' (they are inside)':s.to?` (they are out: the trail leads to ${DEF[s.to].name})`:' (they are out)'}: ${fmt(Math.round(d))} m · come alongside under ${WKW.relV} m/s, then ${kb('act')} to go in on foot`,'warn']}
    if(s.k==='quarters')return[`☠ ${nm} is in their quarters at ${(S.stations[W.sid]||{}).name||'the station'}: dock and use the service door`,'warn'];
    if(s.k==='trail')return[`☠ ${nm}'s trail leads to ${DEF[s.to].name}: course set`,'warn'];
    if(s.k==='cold')return[`☠ ${nm} was last seen here; the trail is cold. A tip at a station, or a scout's tracker, will find them`,'warn']}
  return null}
// once a second: target the mark's ship when you have none, and set the trail's course (each once per arrival)
{const o=playerUpdate;playerUpdate=function(dt){const r=o.apply(this,arguments);try{if(S&&S.outl&&W&&W.player&&!S.player.docked&&!LR&&W.t>=(W.olhT||0)){W.olhT=W.t+1;const P=S.player;W.olhDone=W.olhDone||{};
    for(const C of olwMine(P)){const s=olhState(P,C);if(!s)continue;const k=C.id+':'+W.sid+':'+s.k;if(W.olhDone[k])continue;W.olhDone[k]=1;const nm=olwLabel(C);
      if(s.k==='ship'){if(!W.tgt||W.tgt.kind==='gate'||W.tgt.kind==='ast')W.tgt={kind:'ship',ref:s.e};feed(`☠ Your mark ${nm} is in this system${W.tgt&&W.tgt.ref===s.e?': targeted':''}.`,'warn')}
      else if(s.k==='lair'){if(s.to){P.route=s.to;feed(`☠ ${nm} is out of their lair: the trail leads to ${DEF[s.to].name}. Course set.`,'warn')}else feed(`☠ This system holds ${nm}'s lair, a gutted hulk${s.home?' with them inside':''}. Come alongside under ${WKW.relV} m/s and press ${kb('act')} to go in on foot.`,'warn')}
      else if(s.k==='trail'){P.route=s.to;feed(`☠ ${nm} has moved on: the trail leads to ${DEF[s.to].name}. Course set.`,'warn')}
      else if(s.k==='cold')feed(`☠ ${nm} was last seen here, but the trail has gone cold. Buy a tip at a station, or have a scout tag them.`,'info')}}}catch(e){}return r}}
{const o=spotChip;spotChip=function(){const r=o.apply(this,arguments);if(r)return r;try{return olhChip()}catch(e){return null}}}
// an empty wreck: say so, rather than nothing
{const o=asbKey;asbKey=function(){const r=o.apply(this,arguments);try{const P=S&&S.player,p=W&&W.player;if(p&&!P.docked&&!LR&&!W.bdOn&&!W.wkOn&&!pfIn(p)&&!wkNearWreck()&&W.t-(W.olhEmpty||-9)>3){
    for(const w of(S.sectors[W.sid]&&S.sectors[W.sid].wrecks)||[]){if(hyp(p.x-w.x,p.y-w.y,p.z-w.z)>=w.R+WKW.reach.space)continue;W.olhEmpty=W.t;
      if(hyp(p.vx,p.vy,p.vz)>WKW.relV)flash(`Too fast to go aboard: slow to under ${WKW.relV} m/s.`,true);else if(!(w.pts||[]).some(q=>oreTotal(q)>0))flash('That wreck has been picked clean: nothing left aboard to go in for.',true);break}}}catch(e){}return r}}
// ---- dropping a bounty or a warrant anywhere (Matt, 11 Dec 2026: "Doesn't look I can drop bounties or Wanted missions, both of which I
// should be able to drop from my list / journal"). The drop buttons were only on the issuer's Jobs board. Each bounty and warrant row in
// the journal's Jobs section (in flight, docked, and from the dock's Overview) carries a Drop button at its right, beside the pay (Matt,
// 11 Dec 2026: "Move the drop button up into the jobs area on the right push the credits and time to the left"; it was a separate
// "Bounties and warrants" list below). btyRows / olwRows leave a <!--jrdrop:ACT:ID--> marker (nothing on the HUD); the journal turns it
// into the button, which runs btydrop / olwdrop (a guest's go to the host, in flight too: both are in CO_REMOTE). On foot the walk's
// panel has no handler for them, so the marker is just dropped.
function olhDropBtns(h,ctx){return String(h).replace(/<!--jrdrop:(btydrop|olwdrop):([^>]*?)-->/g,(m,a,id)=>ctx==='foot'?'':`<button class="jr-b jr-drop" type="button" ${jrAttr(ctx)}="${a}" data-arg="${id}" title="Drop this job">Drop</button>`)}
{const o=jrNowHtml;jrNowHtml=function(P,ctx){const h=o.apply(this,arguments);try{return olhDropBtns(h,ctx)}catch(e){return h}}}
try{const st=document.createElement('style');st.textContent=`.jr-jobs .os{align-items:center}.jr-jobs .os .ok{margin-left:auto;white-space:nowrap}.jr-jobs .os .jr-drop{margin:-2px 0 -2px 2px}`;document.head.appendChild(st)}catch(e){}
