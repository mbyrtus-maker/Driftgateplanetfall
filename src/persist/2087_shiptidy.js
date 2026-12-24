// ==== The Ship tab, tidied, and the dock's tab order (Matt, 23 Dec 2026; persistent galaxy only)
//  1. Tabs: "Pilot should be number 5 move allegiance to 7": Overview, Ship, Jobs, Trade, Pilot, Company, Allegiance (keys 1 to 7).
//  2. Ship → Hangar: "Ships here" and its berths come first, above the grades strip, a corvette's modules and the layout.
//  3. The Upgrades view is gone ("Remove upgrades"). Only the screen: every system it sold is bought by clicking that system on the
//     ship's layout (2081_layoutbuy.js), which now also says where a better one is sold when there is none here. A station's special
//     upgrades are on the Overview. Installed upgrades stay as they are, and the old buy action ('shxup') still works.
{const p=DOCK_TOP.findIndex(g=>g[0]==='pilot'),a=DOCK_TOP.findIndex(g=>g[0]==='allegiance');if(a>=0&&p>a)[DOCK_TOP[a],DOCK_TOP[p]]=[DOCK_TOP[p],DOCK_TOP[a]]}
{const o=dockTabsX;dockTabsX=function(tabs){const r=o.apply(this,arguments);if(S&&!S.unb)for(let i=tabs.length-1;i>=0;i--)if(tabs[i][0]==='hgup')tabs.splice(i,1);return r}}
// an old link to it opens the layout
RDOCK_H.on(null,o=>function(){if(dockTab==='hgup'&&S&&!S.unb)dockTab='upg';const r=o.apply(this,arguments);
  try{if(dockTab==='upg'&&S&&!S.unb){const B=$('dBody'),g=B&&B.querySelector(':scope > .shxgrid'),s=g&&g.children.length>1&&g.firstElementChild;if(s&&!s.querySelector('.ldwrap')){s.id='shHere';s.style.marginBottom='16px';B.insertBefore(s,B.firstChild)}}}catch(e){console.error(e)}return r},'2087_shiptidy');
{const o=shxBerths;shxBerths=function(){return o.apply(this,arguments).replace('System grades and upgrades for each ship: the Upgrades view.','').replace(/<p class="note" style="margin:6px 0 0">\s*<\/p>/,'')}}
// a system's panel: where a better one is sold, when none is here
{const o=ldbShop;ldbShop=function(c,P,key){let h=o.apply(this,arguments);try{const[g,sl]=key.split(':'),t=(P.tiers||{})[sl]||1;if(g!=='sys'||t>=5||ldbOffers(c,P,key).some(x=>ITEMS[x.id].grade>t))return h;
  let far=null;for(const sid in S.stations){const R=S.stations[sid];if(!R||sid===P.sector||R.owner==='player')continue;const st=mkStock(R);for(const id of ITEM_ORDER)if(ITEMS[id]&&ITEMS[id].sys===sl&&st[id]>0&&ITEMS[id].grade>(far?ITEMS[far.id].grade:t))far={id,at:R.name||(DEF[sid]||{}).name||sid}}
  h+=`<div class="note ldbfar" style="margin:8px 0 0">${far?`Nothing better here. ${esc(ITEMS[far.id].name)} (grade ${ITEMS[far.id].grade}) is sold at ${esc(far.at)}.`:'No better one is on sale anywhere yet: makers raise grades through R&D.'}</div>`}catch(e){console.error(e)}return h}}
// the storyline's words
try{const s=ACTS.find(a=>a.n===2).steps.find(s=>s[0]==='ii_upg');if(s)s[1]='Buy a maker\'s system on your ship\'s layout (Ship → Hangar), weighing its pluses and minuses';
  A2_HOW.ii_upg=()=>['Docked at a station that sells parts: open Ship (key 2), click a system on the ship\'s layout (the reactor, say), and press Buy and fit on one under "For sale here for this slot". Counts on the purchase.','']}catch(e){console.error(e)}
