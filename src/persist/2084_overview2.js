//@src persist/2084_overview2.js
// ============================================================ the dock's Overview, tidied (Matt, 24 Dec 2026)
// "Reorganize this, don't do story act 2 and journal. I don't need to see the company AI screen in the overview. Your standing
// should be a graph like those on the right. Upgrades can go. Add a Walk Around button down near Launch, remove copy invite link,
// remove Save & Quit since it's a persistent world." Persistent galaxy only; screens only, so the ledger is untouched.
//  - Off the Overview, each still in its own place: the story (Pilot tab, HUD box in flight), the journal (Pilot -> Journal, J), the
//    company and faction AI (Company -> AI), and the makers' Upgrades card (Overview -> News carries every new grade).
//  - Left column, yours: what's ready now, jobs, your hold, your goods. Right column, the galaxy: your standing, Ascendancy,
//    Between the powers.
//  - "Your hold" (1160_hgcargo.js) is on the Overview and at the top of Storage, not on the Hangar page (Matt, the same day: "This
//    should be on the overview screen and the storage screen", "Not the Hangar").
//  - Your standing is a bar per power, from 0 in the middle: left of it is bad, right of it is good.
//  - "Special upgrades here", only where the dock sells one (Matt, the same day: "If a station has a special upgrade you can purchase
//    that should be in the overview screen"): the refits this freeport alone sells and your ship hasn't got, and up to three
//    makers' systems on its shelf that beat what you fly and your Rating can fit. The orders are the ones there were: Refit's
//    'refit' and the layout's 'ldbuy' (2081_layoutbuy.js), which the server runs.
//  - The dock's foot has Walk around beside Launch, on every tab, in place of the "on foot" cards at the bottom of the Overview.
//    A colony's hotel room keeps its own card (it has a price).
//  - Copy invite link and Save & quit are gone from the dock. The server keeps every pilot: closing the page loses nothing.
const OV2={on:0};
for(const[get,set]of[[()=>trsCardHtml,f=>trsCardHtml=f],[()=>aiBarHtml,f=>aiBarHtml=f]]){const o=get();set(function(){return OV2.on?'':o.apply(this,arguments)})}
{const o=jrAny;jrAny=function(){return OV2.on?false:o.apply(this,arguments)}}
upnHtml=function(){return''};drCardHtml=function(){return''};cwCardHtml=function(){return''};lrCardHtml=function(){return''};
// ---- your standing with each power: the same bars as Ascendancy, but from the middle (standing runs from -100 to +100)
function ov2Stand(P){const row=f=>{const v=Math.max(-100,Math.min(100,standOf(f,P))),n=Math.round(v),c=sideCol(f);
    return`<div class="ov2st" title="${esc(sideName(f))}: ${standName(v)}, ${n} of 100" style="display:flex;align-items:center;gap:8px;font-size:12.5px"><span style="width:64px;color:${c}">${esc(sideName(f))}</span><span style="flex:1;height:6px;background:rgba(255,255,255,.08);position:relative"><i style="position:absolute;top:0;height:6px;left:${v<0?50+v/2:50}%;width:${Math.abs(v)/2}%;background:${c}"></i><i style="position:absolute;left:50%;top:-3px;width:1px;height:12px;background:rgba(236,228,207,.55)"></i></span><span style="width:104px;display:flex;justify-content:space-between;gap:6px"><span style="color:${standCol(v)}">${standName(v)}</span><span class="num">${n>0?'+':n<0?'−':''}${Math.abs(n)}</span></span></div>`};
  return`<div class="rcard ov2stand" style="margin:0 0 12px"><div class="h3" style="margin:0">Your standing</div>${STAND_POW.map(row).join('')}</div>`}
// ---- what this dock sells that would better your ship
function ov2Special(c,P){if(!c||!P||S.unb||S.training)return'';let h='';
  const row=(name,desc,cr,act,arg,b)=>`<div class="ov2sp" style="display:flex;gap:12px;align-items:center;padding:6px 0"><span style="flex:1;min-width:0"><b>${esc(name)}</b><br><span class="note" style="margin:0">${desc}</span></span><button class="btn sm pri" type="button" style="flex:none" data-act="${act}" data-arg="${esc(arg)}" ${P.credits>=cr?'':'disabled title="Not enough credits"'}>${b} · ${fmt(cr)} cr</button></div>`;
  const F=P.docked==='station'&&c.refit?fpOf(P.sector):null,rf=refitsOf(P);
  if(F)for(const k of F.refits)if(REFITS[k]&&!rf[k])h+=row(REFITS[k].name,`${esc(REFITS[k].desc)}. Sold only here.`,REFITS[k].cr,'refit',k,'Fit');
  if(rdOn()){const L=[];for(const sl in SYS_LINES){if(!SLOT[sl])continue;const t=(P.tiers||{})[sl]||1,o=ldbOffers(c,P,'sys:'+sl).find(o=>ITEMS[o.id].maker&&(ITEMS[o.id].grade||1)>t&&!rlLocked(P,o.id));if(o)L.push({o,sl,up:ITEMS[o.id].grade-t})}
    for(const{o,sl}of L.sort((a,b)=>b.up-a.up||a.o.cr-b.o.cr).slice(0,3))h+=row(ITEMS[o.id].name,shxDeltaHtml(shxDelta(P,sl,o.id)),o.cr,'ldbuy',`sys:${sl}:${o.id}`,'Buy and fit')}
  return h?`<div class="rcard ov2spec" style="margin-top:12px"><div class="h3" style="margin:0">Special upgrades here</div>${h}</div>`:''}
function ov2Lay(h,P,c){const d=document.createElement('div');d.innerHTML=h;const G=d.querySelector('.dhome'),hold=hcOK()?hcHtml(P).replace('margin:0 0 12px','margin:12px 0 0'):'';
  if(!G||G.children.length<2)return h+hold;const[L,R]=G.children;
  for(const n of d.querySelectorAll(':scope>.note'))if(/^Your standing · /.test(n.textContent)){n.remove();R.insertAdjacentHTML('afterbegin',ov2Stand(P))}
  L.insertAdjacentHTML('beforeend',ov2Special(c,P)+hold);
  for(const c of [...R.children]){const t=c.querySelector('.h3');if(t&&t.textContent==='Your goods')L.appendChild(c)}
  return d.innerHTML}
{const o=homeHtml;homeHtml=function(c,P){let h;OV2.on++;try{h=o.apply(this,arguments)}finally{OV2.on--}
  try{if(typeof h==='string')h=ov2Lay(h,P||S.player,c)}catch(e){console.error(e)}return h}}
// ---- the dock's foot
for(const b of document.querySelectorAll('#dock .c-foot [data-act="invite"],#dock .c-foot [data-act="quit"]'))b.remove();
{const l=document.querySelector('#dock .c-foot [data-act="launch"]');if(l)l.insertAdjacentHTML('beforebegin','<button class="btn" id="dWalk" type="button" hidden>Walk around</button>')}
// the walk this dock has: a Station or Depot, a colony, a Lair; none while you are already on foot or in a hotel room
function ov2Walk(){if(!S||S.unb||!S.player||!S.player.docked||LR||HT||(CTX&&CTX!==NET.me))return'';const c=dockCtx();if(!c)return'';
  if(c.lairRec||c.lairVisit)return lrOpenOK()?'lairwalk':'';if(c.kind==='station')return drOpenOK()?'depotwalk':'';return c.kind==='col'&&c.col&&cwOpenOK()?'colwalk':''}
RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);
  try{const B=$('dBody');if(dockTab==='storage'&&B&&hcOK()&&!$('hcHold'))B.insertAdjacentHTML('afterbegin',hcHtml(S.player))}catch(e){console.error(e)}
  try{const b=$('dWalk'),a=ov2Walk();if(b){b.hidden=!a;if(a)b.dataset.act=a;else delete b.dataset.act}}catch(e){console.error(e)}return r},'2084_overview2');
// the help's words for it
try{for(const p of document.querySelectorAll('#help p')){if(/^Every new grade a maker launches is a headline/.test(p.textContent))p.textContent='Every new grade a maker launches is a headline in the news (Overview → News) and on the ticker. A dock that sells one better than what you fly shows it on its Overview, under Special upgrades here.';
  else if(/^Overview shows what you can do here now/.test(p.textContent))p.innerHTML='<b>Overview</b> shows what you can do here now, any special upgrades sold here, your hold and goods, your standing with each power, and how near each side is to Ascendancy. Walk around, beside Launch, puts you on foot.'}}catch(e){console.error(e)}
