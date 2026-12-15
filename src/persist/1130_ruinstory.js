//@src persist/1130_ruinstory.js
// ============================================================ Act II's ruin steps: a Scout, a ruin or wreck on foot, the artifact back to a station (Matt, 12 Dec 2026)
// Matt, after digging the ancient wreck: "there's no game here… its just point and shoot for 100secs. Let's change this entire
// storyline. Get a scout. Find a ruin or a wreck and explore it on foot, get the cached artifact in the last chest and bring it
// back to a station for the last part." Persistent galaxy only.
//  - ii_dig becomes "explore a ruin or wreck on foot and take the artifact from the last chest" (tag 'artcache', counted on the
//    server when a pilot takes an artifact from a site's last cache; a pilot who already dug one through the core keeps the step).
//  - A ruin site's artifacts always lie in its last cache (wkCacheSrc), so the last chest holds the find the story asks for.
//  - Coming out the way in, artifacts you carry ride home in your own ship's hold (if it has room), not by the Compact freighter
//    with the rest of your finds: you bring it back to a station yourself.
//  - ii_art is the last part: dock at any station or freeport (not your own) and sell it in the Market (the collector still comes).
//  - The journal shows the ruin step in four parts with live status. Digging with a mining laser still works; it is just no
//    longer the story's way.
(function(){if(typeof ACTS==='undefined')return;const A2=ACTS.find(a=>a.n===2);if(!A2)return;const st=id=>A2.steps.find(s=>s[0]===id);
  const d=st('ii_dig');if(d){d[1]='In a Scout, find a ruin or wreck, explore it on foot and take the artifact from the last chest';d[3]=P=>stCt(P,'artcache')>=1||stCt(P,'core')>=1}
  const a=st('ii_art');if(a)a[1]='Bring the artifact back to a station and sell it in the Market, then see who flies out to collect it'})();
function rsArt(k){return typeof k==='string'&&k.startsWith('a_')}
// the artifacts lie in the last cache
{const o=wkCacheSrc;wkCacheSrc=function(M){const out=o.apply(this,arguments);try{const C=M.lay.caches,li=C.findIndex(c=>c.last);if(M.tgt&&M.tgt.ru&&li>=0&&out[li]&&out[li].keys){
  for(let i=0;i<out.length;i++){if(i===li||!out[i].keys)continue;const mv=out[i].keys.filter(rsArt);if(mv.length){out[i].keys=out[i].keys.filter(k=>!rsArt(k));for(const k of mv)if(!out[li].keys.includes(k))out[li].keys.push(k)}}}}catch(e){console.error(e)}return out}}
// taking it counts for the story
{const o=wkTakeP;wkTakeP=function(P,M,ci,arg,cap){const k=String(arg).split('|')[0],r=o.apply(this,arguments);try{const C=M&&M.lay&&M.lay.caches[ci];if(rsArt(k)&&C&&C.last&&typeof r==='string'&&r.startsWith('✓')){stEv(P,'artcache');
  return r+' · the find the story asks for: carry it out the way you came in and it rides home in your ship\'s hold'}}catch(e){console.error(e)}return r}}
// coming out: artifacts go in your own hold
{const o=wkDeliver;wkDeliver=function(P,M,ship){let msg='';try{const bag=wkBag(P),p=ship||W.player,room=Math.max(0,(p&&p.st?p.st.cargo:0)-invMass(P.cargo)),take={};let used=0,left=0;
  for(const k of Object.keys(bag).filter(rsArt)){const mk=mass(k),n=mk>0?Math.min(bag[k],Math.floor((room-used)/mk)):bag[k];if(n>0){take[k]=n;used+=n*mk;bag[k]-=n;if(!(bag[k]>0))delete bag[k]}if(bag[k]>0)left+=bag[k]}
  const got=Object.keys(take);if(got.length){inv.addAll(P.cargo,take);msg=`${got.map(k=>`${take[k]>1?take[k]+' ':''}${ITEMS[k].name}`).join(', ')} in your hold: sell it in the Market of any station or freeport.${left?' (No room for the rest: it goes with your other finds.)':''} `}}catch(e){console.error(e)}
  return msg+o.apply(this,arguments)}}
// ---- the journal: four parts
function rsFoundSites(P){const k=pkeyOf(P);return ruL().filter(s=>s.found&&s.found[k]&&!s.spent&&!s.pool&&s.sz!=='V'&&s.sz!=='C'&&Object.keys(s.loot||{}).length)}
function rsHtml(P){const k=pkeyOf(P),L=rlOf(P),ls=L&&ruById(L.id),scout=isScoutCls(P.cls),F=rsFoundSites(P),s=F[0],arts=a2Arts(P),took=stCt(P,'artcache')>=1;
  const ok='<span style="color:#7fe3a0">✓</span>',no='<span style="color:#f0c850">○</span>',row=(m,t,sub)=>`<div style="margin:3px 0 0">${m} ${t}${sub?`<div style="color:#8fd0ff;margin:1px 0 0 14px">${sub}</div>`:''}</div>`;let h='';
  const found=!!s||took;
  h+=row(scout||found?ok:no,`<b>1. Get a Scout.</b>`,esc(scout?`You're flying a ${CLASSES[P.cls].name}.`:found?'':`Only a Scout's scanners find a buried ruin. Buy one at any station's shipyard (or switch to one you own).`));
  if(s){const more=F.slice(1,4);h+=row(ok,`<b>2. Find a ruin or wreck.</b> Found: ${esc(ruName(s))} ${esc(rlWhere(s,P))}.`,more.length?esc('Also found: '+more.map(q=>`${ruName(q)} ${rlWhere(q,P)}`).join('; ')+'.'):'')}
  else if(took)h+=row(ok,`<b>2. Find a ruin or wreck.</b>`);
  else if(ls&&!ls.found[k])h+=row(no,`<b>2. Find a ruin or wreck.</b> Oyelaran's lead: a ${esc(ruName(ls))} on ${esc(PLANETS[ls.sid].name)} (${esc(DEF[ls.sid].name)}, ${esc(a2Jumps(a2Hops(ls.sid,P)))}).`,
    esc(`Fly the Scout through ${PLANETS[ls.sid].name}'s planetary gate and stay under 300 m inside the ring on your HUD. The ruin is somewhere inside it; "Ruin found" pops up as you pass over it.`));
  else h+=row(no,`<b>2. Find a ruin or wreck.</b> Ask Oyelaran where to look: he marks a ring on a world where a Scout is sure to find one.`,`<button class="btn sm" type="button" data-act="rulead">Get a lead from Oyelaran</button>`);
  const reach=s?(s.sid&&pfSolid(s.sid)?`come down beside it (within ${WKW.reach.ruin} m, under ${WKW.reach.alt} m up)`:`come within about ${(RU.sz[s.sz].r||120)+WKW.reach.space} m and slow under ${WKW.relV} m/s`):'come down beside it (on a world) or close in slowly (in space)';
  h+=row(took?ok:no,`<b>3. Go in on foot.</b>`,took?'':esc(`Fly to it (marked on your HUD), ${reach}, and press ${kb('act')}. Your ship waits outside, unhurt.`));
  h+=row(took?ok:no,`<b>4. Take the artifact from the last chest.</b>`,took?esc(arts.length?`In your hold: ${arts.join(', ')}. Next: sell it at a station.`:'Done.'):esc(`Work through to the last chamber (locked doors: hack, seam cutter or a charge; watch for old security robots) and take the artifact from its chest. Leave the way you came in: the artifact rides back in your ship's hold, the rest of what you carry goes home by freighter.`));
  return`<div class="note st-how" style="margin:0 0 8px 18px;line-height:1.4">${h}</div>`}
{const o=a2HowHtml;a2HowHtml=function(P,id){if(id==='ii_dig'){try{return rsHtml(P)}catch(e){console.error(e)}}return o.apply(this,arguments)}}
A2_HOW.ii_art=P=>{const L=a2Arts(P);return[`Dock at any station or freeport (not your own) and sell the artifact in the Market. Counts on the sale. The receipt names who will fly out in person to collect it: that power's leader, the nearest maker's CEO, or at Scrapheart Haven the Dread Pirate. Their ship heads for that market; meet it there, or shoot it down and the artifact drops in its wreck.`,
  L.length?`In your hold: ${L.join(', ')}.`:'No artifact in your hold yet: take one from a ruin\'s last chest first.']};
