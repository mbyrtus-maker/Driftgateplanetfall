//@src 958_legendach.js
// ============================================================ Legend points from achievements; Victories on their own (Matt, 11 Dec 2026)
// "Lets also separate legend points from victories." Agreed plan (PLANETFALL_DESIGN.md, "Legend points from achievements, Victories
// on their own"): a pilot's Legend points are the sum of their achievements by tier (Bronze 1, Silver 2, Gold 3, Legendary 5), worked
// out from the achievements on their record (P.px.ach), so nothing is counted twice and old records convert themselves. Victor,
// Triple Crown and Legendary Ace give none. Winning a galaxy (or an Ascendancy, persistent copy) is a Victory: counted, no points.
// One Legend scale for both builds (LEGB.lv, raised for the bounty achievements); the Wraith at Legend level 10, the Unbound at 1.
const LEGA={tier:[1,2,3,5],none:new Set(['victor','triple','legend']),wraith:10};
// (11 Dec 2026) the levels follow the achievements' total: set for 67 points (the bounty set included), where level 10 takes 56,
// nearly all of them; with more or fewer achievements in the game each step scales with the total (LEGA.ref), so the Wraith stays
// the same share of them
LEGA.base=[3,6,10,14,20,25,32,39,48,56];LEGA.ref=67;LEGA.n=-1;
function legLvSync(){if(LEGA.n===PX_ACH.length)return;LEGA.n=PX_ACH.length;const k=legAchMax()/LEGA.ref;let last=0;LEGB.lv=LEGA.base.map(v=>last=Math.max(last+1,Math.round(v*k)))}
{const o=legbLevel;legbLevel=function(){legLvSync();return o.apply(this,arguments)}}
function legAchOf(A){return!A||LEGA.none.has(A[0])?0:(LEGA.tier[A[3]]||0)}
function legAchPts(X){if(!X||!X.ach)return 0;let n=0;for(const A of PX_ACH)if(X.ach[A[0]])n+=legAchOf(A);return n}
function legLvOf(P){return legbLevel(legAchPts(P&&P.px))}
function legAchMax(){return PX_ACH.reduce((a,A)=>a+legAchOf(A),0)}
// one scale: Driftgate 1's LEG_LV retires
legLevel=function(pts){return legbLevel(pts)};
// every record's points are its achievements' (bp for the start package, pts for the older readers)
{const o=legLoad;legLoad=function(){const d=o.apply(this,arguments);for(const k in d.recs){const r=d.recs[k];if(!r)continue;const n=legAchPts(r.px);r.bp=n;r.pts=n}return d}}
// the old point sources go: deeds (Rating, bases, declaring, aces), the win and the allied win
legbAward=function(){};
// a galaxy's end: a Victory on the callsign's record (no points); the half point for a lost galaxy is gone
legGrant=function(name,side,ok,cls,lost){const d=legLoad(),r=legRec(name,d);if(!r)return;if(cls&&!LEG_CAPITAL.has(cls))r.lastCls=cls;let line='';
  if(ok){r.wins=r.wins||{};r.wins[side]=(r.wins[side]||0)+1;r.vic=(r.vic||0)+1;r.last={side,at:Date.now()};
    line=`★ Victory ${side==='pirate'?'as the Unbound':side==='player'?'for your own faction':'for '+sideName(side)}: ${r.vic} in all. (Legend points come from achievements.)`}
  else if(lost){r.losses=r.losses||{};r.losses[lost]=(r.losses[lost]||0)+1}
  legSave(d);if(line){const el=$('winL');if(el){el.textContent=line;el.hidden=false}}};
function legVicAward(side){for(const P of allPilots()){if(!P||!P.name||P.sworn==='pirate')continue;const k=P.pid||'me',ok=(FAC_IDS.includes(side)&&legEarned(k,side))||(side==='player'&&!!P.decl),sv=legServed(k),lost=!ok&&!!side&&side!=='brood'&&!!sv&&sv!==side?sv:null;
  if(!NET.on||isMe(k))legGrant(P.name,side,ok,P.cls,lost);else{const c=readyCl().find(x=>x.pid===k);if(c)send(c.L,{t:'legend',side,ok,cls:P.cls,lost})}}}
{const o=legAward;legAward=function(side){const r=o.apply(this,arguments);try{if(S&&!S.training&&!NET.cl&&!S.unb){legVicAward(side);const P=S.player;if(P&&P.name){const d=legLoad(),R=legRec(P.name,d);if(R&&R.spoils&&R.spoils.wraith){delete R.spoils.wraith;legSave(d)}}}}catch(e){console.error(e)}return r}}
// an Unbound crew galaxy: seeing it out with a rank and a Deed is the crew's Victory
unbLegend=function(side){if(!S.unb||S.training)return;if(NET.host)for(const pid in S.pilots||{}){if(pid===NET.me)continue;const R=S.pilots[pid],ok=side!=='brood'&&unbRank(R.inf||0)>0&&(R.deeds||[]).length>0;const c=readyCl().find(x=>x.pid===pid);if(c)send(c.L,{t:'legend',side:'pirate',ok,cls:R.cls})}
  const P=unbP(),ok=side!=='brood'&&unbRank(P.inf)>0&&P.deeds.length>0;if(ok&&P.name)legGrant(P.name,'pirate',true,P.cls,null)};
// the Unbound unlock at Legend level 1
unbLegendOK=function(name){const r=legPeek(name);return!!r&&legbLevel(r.bp||0)>=1};
unbLockWhy=function(){const me=cleanCall($('mpName').value),r=me&&legPeek(me),others=Object.values(legLoad().recs).filter(x=>legbLevel(x.bp||0)>=1&&legKey(x.name)!==legKey(me)).map(x=>x.name);
  const alt=others.length?` Callsign${others.length>1?'s':''} at Legend level 1 on this device: ${others.slice(0,3).map(esc).join(', ')}.`:'';
  if(!me)return'Type your callsign first (step 1): the Unbound unlock per callsign.'+alt;
  return`The Unbound unlock at Legend level 1 (${LEGB.lv[0]} Legend points, earned from achievements). “${esc(me)}” has ${(r&&r.bp)||0}.${alt}`};
// the Wraith at Legend level 10, at any shipyard (no longer in Conqueror's spoils)
wraithOK=function(P){return!!P&&legLvOf(P)>=LEGA.wraith};
{const o=hullRatingOK;hullRatingOK=function(P,k){if(k==='wraith')return wraithOK(P);return o.apply(this,arguments)}}
{const o=hullNeed;hullNeed=function(P,k){if(k==='wraith')return`Legend level ${LEGA.wraith} (you're level ${legLvOf(P)})`;return o.apply(this,arguments)}}
// Legendary Ace (Legend level 10) reads the pilot's own achievements, live
{const o=pxProg;pxProg=function(P,key){if(key==='leglv')return legLvOf(P);return o.apply(this,arguments)}}
// Victories carried to the pilot (the Pilot page shows them)
{const o=legPack;legPack=function(name){const pk=o.apply(this,arguments);try{const r=legPeek(name);pk.vic=(r&&r.vic)||0}catch(e){}return pk}}
{const o=legendStart;legendStart=function(P,pk){const r=o.apply(this,arguments);try{if(P&&pk&&pk.vic>0)P.vicN=pk.vic|0}catch(e){}return r}}
function legVicOf(P){let n=(P&&P.vicN)||0;try{if(P&&P.name&&(P===S.player))n=Math.max(n,((legPeek(P.name)||{}).vic)||0)}catch(e){}return n}
{const o=pxHtml;pxHtml=function(P){const h=o.apply(this,arguments);try{const n=legAchPts(P.px),l=legbLevel(n),v=legVicOf(P);
    const blk=`<div><div class="note" style="margin:0">Legend level</div><div style="font-size:30px;font-weight:600">${l}</div><div class="note" style="margin:0">${n} point${n===1?'':'s'} from achievements${l<10?` · ${LEGB.lv[l]-n} to level ${l+1}`:''}${l<LEGA.wraith?` · the Wraith at ${LEGA.wraith}`:' · the Wraith is yours'}</div></div><div><div class="note" style="margin:0">Victories</div><div style="font-size:30px;font-weight:600">${v}</div></div>`;
    return h.replace('<div><div class="note" style="margin:0">Tokens banked</div>',blk+'<div><div class="note" style="margin:0">Tokens banked</div>')}catch(e){return h}}}
// ---- the leaderboard: by Legend points, with Victories beside them
{const o=legHtml;legHtml=function(){const h=o.apply(this,arguments);try{const rows=legRows();
    let t=`<p class="note" style="margin:0 0 8px">Ranked by Legend level. Legend points come from achievements: Bronze 1, Silver 2, Gold 3, Legendary 5 (${legAchMax()} in all). Victories (galaxies won for your faction) are counted on their own and earn no points. The Wraith unlocks at Legend level ${LEGA.wraith}. Kept on this device.</p>`;
    t+=rows.length?`<table class="lgt"><tr><th>#</th><th>Pilot</th><th>Level</th><th>Points</th><th>Victories</th><th>Title</th></tr>${rows.map((x,i)=>{const l=legbLevel(x.bp||0);return`<tr${legKey(x.name)===legKey(cleanCall($('mpName').value))?' class="me"':''}><td>${i+1}</td><td>${esc(x.name)}</td><td>${l}</td><td>${x.bp||0}</td><td>${x.vic||0}</td><td>${esc(legbTitle(l)||'—')}</td></tr>`}).join('')}</table>`:'<p class="note">No pilots yet.</p>';
    const a=h.indexOf('<p class="note"'),b=h.search(/<\/table>|<p class="note">No pilots yet\.<\/p>/);if(a<0||b<0)return h;const e=h.startsWith('</table>',b)?b+8:b+'<p class="note">No pilots yet.</p>'.length;
    return h.slice(0,a)+t+h.slice(e)}catch(err){console.error(err);return h}}}
// ---- the developer panel (Matt: "I'll need a cheat that allows award of achievements or straight legend points"): award one
// achievement, enough for the next Legend level, or all of them; each is earned as in play (its XP and notice). A guest asks the host.
function legDevAch(P,cmd,id){if(!P)return'No pilot.';const X=pxOf(P),p0=legAchPts(X),l0=legLvOf(P);
  if(cmd==='one'){const A=pxAchDef(id);if(!A)return'Pick an achievement.';if(X.ach[id])return`${A[1]} is already earned.`;pxEarn(P,id)}
  else if(cmd==='next'){if(l0>=10)return'Already Legend level 10.';for(const A of PX_ACH){if(legLvOf(P)>l0)break;if(!X.ach[A[0]]&&legAchOf(A))pxEarn(P,A[0])}}
  else if(cmd==='all'){for(const A of PX_ACH)if(!X.ach[A[0]])pxEarn(P,A[0])}else return'';
  try{if(P===S.player)pxPersist(true)}catch(e){}const n=legAchPts(X),l=legLvOf(P);
  return`${P.name||'Pilot'}: ${n} Legend points (was ${p0}), Legend level ${l}${l>=LEGA.wraith?' · the Wraith is unlocked':''}.`}
function legDevFill(){const s=$('dvAch');if(!s)return;const v=s.value,X=(S&&S.player&&S.player.px)||{ach:{}};
  s.innerHTML=PX_ACH.map(A=>`<option value="${A[0]}"${X.ach&&X.ach[A[0]]?' disabled':''}>${esc(A[1])} · ${PX_TIER[A[3]][0]} · +${legAchOf(A)}</option>`).join('');if(v)s.value=v}
(function(){const D=document.getElementById('dev');if(!D)return;const sec=document.createElement('div');
  sec.innerHTML=`<div class="dv-sec">Legend</div>
    <div class="dv-s"><select id="dvAch" aria-label="Achievement"></select><button type="button" class="btn" data-dev="lach:one">Award</button></div>
    <div class="dv-s wr"><button type="button" class="btn" data-dev="lach:next">Next Legend level</button><button type="button" class="btn" data-dev="lach:all">All achievements</button></div>`;
  const msg=D.querySelector('#devMsg');while(sec.firstChild)D.insertBefore(sec.firstChild,msg);const s=$('dvAch');if(s)s.addEventListener('focus',legDevFill);legDevFill()})();
{const o=devDo;devDo=function(k){if(!/^lach:/.test(String(k)))return o.apply(this,arguments);if(!running||!S)return;const cmd=String(k).slice(5),id=($('dvAch')&&$('dvAch').value)||'',m=$('devMsg');let r='';
  if(NET.cl){netSend({t:'dev',k:'lach',cmd,id});r='Asked the host…'}else r=legDevAch(S.player,cmd,id);if(m)m.textContent=r;legDevFill();try{SFX.clunk()}catch(e){}}}
{const o=hostRecv;hostRecv=function(L,m){if(!(m&&m.t==='dev'&&m.k==='lach'&&NET.host))return o.apply(this,arguments);const c=MP.cl[L&&L.peer],pid=c&&c.pid,P=pid&&S.pilots&&S.pilots[pid];if(!P)return;
  if($('dev').hidden){netMsg(pid,'flash','Developer tools are off: the host has to open the developer panel (Ctrl+Alt+D) first.');return}
  let r='';try{r=legDevAch(P,String(m.cmd||''),String(m.id||'').slice(0,24))}catch(e){console.error(e);r='That failed on the host.'}if(r)netMsg(pid,'flash',r)}}
