//@src 475_upgnews.js
// ============================================================ Planetfall: maker upgrades are news (user, 24 Nov 2026)
// "In the overview tab where major events are posted the upgrades need to be posted as well. Players need to know that it has
// happened." A maker's new grade was already a line in Overview → News, but it ran among dozens of minor maker stories (trials,
// revisions, money trouble) and scrolled out of the 60-story log within the hour. Now every grade a maker launches:
//   - is a headline in the news box and Overview → News ("⬆ Grade 3: ..."), marked as a major story;
//   - goes on the ticker for every pilot, wherever they are, with where it's on sale;
//   - is kept in its own upgrade log (the last 40), shown as an "Upgrades" card on every dock's Overview with the newest five
//     and how long ago, so it can't scroll away.
// the Overview card shows the newest three, one line each (shortened 9 Dec 2026 to make room for Between the powers)
const UPN={keep:40,show:3};
function upnWhere(m){try{const R=mkAtHome(m);return R?R.name:''}catch(e){return''}}
{const o=rdLaunch;rdLaunch=function(m){const c=ceOf(m),P=c&&c.rd,id=P&&P.id,g=P&&P.g;const n0=(S.newsLog||[]).length?S.newsLog[S.newsLog.length-1]:null;const r=o.apply(this,arguments);
  try{if(id&&g>=2&&!S.training){const gid=rdGid(id,g),I=ITEMS[gid],where=upnWhere(m),nm=I?I.name:id;
    const L=S.upgLog=S.upgLog||[];L.push({T:S.T,m,gid,g,f:ceHomeWallet(m)});while(L.length>UPN.keep)L.shift();
    // the launch story becomes a headline
    const last=(S.newsLog||[])[(S.newsLog||[]).length-1];if(last&&last!==n0&&last.who===MAKERS[m].name){last.big=1;if(!/^⬆/.test(last.msg))last.msg=`⬆ Grade ${g}: ${last.msg}`}
    allFeed(`⬆ ${MAKERS[m].name} upgraded to Grade ${g}: the ${nm} is on sale${where?' at '+where:''}.`,'good')}}catch(e){console.error(e)}return r}}
function upnHtml(){const L=(S.upgLog||[]).slice(-UPN.show).reverse();
  let h=`<div class="rcard"><div class="rt"><span>Upgrades</span><span class="rv">${(S.upgLog||[]).length?`${(S.upgLog||[]).length} so far`:''}</span></div>`;
  if(!L.length)return`<div class="rcard"><div class="rt"><span>Upgrades</span><span class="rv mass" style="margin:0">no new grade yet</span></div></div>`;
  h+=L.map(x=>{const I=ITEMS[x.gid],ago=Math.max(0,S.T-x.T),col=sideCol(x.f);return`<div class="note" style="margin:0;border-left:3px solid ${col};padding-left:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>Grade ${x.g}</b> · ${esc(I?I.name:x.gid)} <span class="mass" style="margin:0">(${esc(MAKERS[x.m]?MAKERS[x.m].name:x.m)}${upnWhere(x.m)?', '+esc(upnWhere(x.m)):''}) · ${ago<60?'just now':fmtT(ago)+' ago'}</span></div>`}).join('');
  return h+`</div>`}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(c&&c.kind!=='col'&&c.kind!=='rig'&&c.kind!=='hmk'&&!S.training&&!S.unb)h+=upnHtml()}catch(e){console.error(e)}return h}}
