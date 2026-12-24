//@src persist/2084_startclean.js
// ==== A shorter start screen (Matt, 24 Dec 2026; the persistent test copy only)
//  - The opening paragraph is one line. Each freeport's card shows its design line's strength and weakness (hullLineHtml, the
//    same numbers step 5 showed, for the hull of the role picked) in place of where the freeport lies.
//  - Step 5, Choose your ship, is gone: each role has one hull a new pilot can start in, so it never held a choice. The ship
//    follows from the freeport and the role, and the picture on the right still shows it.
//  - Continue saved pilot (a solo save on this device), Leaderboard and Playtest are gone, with the Leaderboard link under Legend.
//    A returning pilot comes back through Join Galaxy, as before: the server knows this browser's pilot id and gives its pilot
//    back, whatever is picked here. The line by the buttons says so, and "New pilot? Start here" stays off for them.
//  - The button reads Join Galaxy. The invitation text under the ship is gone; what the join is doing, or why it failed, shows
//    above the buttons.
//  - The controls are a short list, naming the keys as this pilot has them set.
const STCL={intro:'Three powers, one alien, a closed economy, live feeds and whatever you wish to do…',join:'Join Galaxy'};
try{const st=document.createElement('style');st.textContent=`#bContinue,#bLegend,#bPlaytest,#start .st2h[data-st="ship"],#start .shippick,#mpStat:empty{display:none!important}
#start .startfoot #mpBox{flex:1 1 100%;margin:0;padding:0;border:0}#start .startfoot #mpStat{padding:0;max-width:none}
.fac .fb .sline{margin:2px 0 0;padding:0;border:0;gap:2px 12px}
#stKeys{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 12px;align-items:center;margin:12px 4px 0;padding-top:12px;border-top:1px solid rgba(236,228,207,.14);font-size:13px;color:var(--dim)}
#stKeys kbd{justify-self:start;margin:0}`;document.head.appendChild(st)}catch(e){console.error(e)}
function stcKeys(){const k=x=>`<kbd>${esc(x)}</kbd>`,fly=['thrust','rollL','brake','rollR'].map(kb),w=fly.every(x=>x.length===1)?fly.join(''):fly.join(' ');
  return[[k(w)+' + '+k('Shift'),'Fly, afterburner'],[k('Left click'),'Guns'],[k('Middle click')+' or '+k(kb('msl')),'Missiles'],[k(kb('map')),'Map'],[k(kb('act')),'Interact'],[k(kb('help')),'Help']].map(([a,b])=>`<span>${a}</span><span>${b}</span>`).join('')}
// this browser already has a pilot on the galaxy it is about to join (the server's token for it, 903_master.js)
function stcBack(){try{const c=mpSlug(nsCode());return!NET.on&&!!c&&!!localStorage.getItem(SAVE_KEY.split('.')[0]+'.tok.'+c)}catch(e){return false}}
(function(){const s=$('start');if(!s)return;const p=s.querySelector('.brand p');if(p)p.textContent=STCL.intro;
  const old=[...s.querySelectorAll('.snote')].find(e=>/^Mouse steers/.test(e.textContent)),R=s.querySelector('.st2r'),el=document.createElement('div');el.id='stKeys';el.setAttribute('aria-label','Controls');
  if(old)old.remove();if(R)R.appendChild(el);
  const f=s.querySelector('.startfoot'),mp=$('mpBox');if(f&&mp)f.insertBefore(mp,f.firstChild)})();
{const o=mpStatus;mpStatus=function(t,bad){return o.call(this,/^(You've been invited to the galaxy|One of you creates a galaxy)/.test(t)?'':String(t).replace(/\bLaunch\b/g,STCL.join),bad)}}
{const o=stLegHtml;stLegHtml=function(){const x=o.apply(this,arguments);if(x&&x.h)x.h=x.h.replace(/<button class="cov"[^>]*data-st2="board"[^>]*>[\s\S]*?<\/button>/,'');return x}}
{const o=shipCard;shipCard=function(){const r=o.apply(this,arguments);try{$('bLaunch').textContent=STCL.join;if(stcBack())$('ssum').innerHTML=`<b>${STCL.join}</b> takes you back to your pilot, where you left off.`}catch(e){console.error(e)}return r}}
{const o=showStart;showStart=function(){const r=o.apply(this,arguments);try{$('stKeys').innerHTML=stcKeys();
  if(stcBack())$('bTrain').classList.remove('fresh');
  for(const b of $('facs').querySelectorAll('.fac[data-port]')){const f=b.querySelector('.fb');if(f)f.innerHTML=hullLineHtml(b.dataset.fac,selCls).replace(/<b [\s\S]*?<\/b>/,'')}}catch(e){console.error(e)}return r}}
