//@src persist/2099_raidbulk.js
// ==== Convoy raids say whether a Bulk Freighter is in them (Matt, 26 Dec 2026: "Convoy raids need to express whether a bulk
// freighter is involved or not"; persistent test copy only)
// A convoy is one ship: a Medium Hauler, a Heavy Hauler or, for a power's big ore runs from a far depot, a Bulk Freighter (t.cls), a
// very different fight. Every convoy raid now says "Bulk Freighter" or "no Bulk Freighter" in its title, so the Jobs board, the job on
// the HUD, Comms (jobs here) and the Rusty Tankard's rumours all carry it; its row names the hull class, and its details the ship.
// The Missions list of a sworn pilot and the map's "Your jobs here" say it too. Display only.
function rbkIs(t){return!!t&&t.cls==='bulkfr'}
function rbkTag(t){return rbkIs(t)?'<span style="color:var(--amber)">Bulk Freighter</span>':'<span style="opacity:.7">no Bulk Freighter</span>'}
function rbkCls(t){return CLASSES[t.cls]?CLASSES[t.cls].name:'Freighter'}
function rbkNote(t){const h=esc(hullName(t.side,t.cls)||rbkCls(t));
  return`<p class="note" style="margin:0 0 8px">${rbkIs(t)?`<b style="color:var(--amber)">Bulk Freighter: yes.</b> The cargo flies in a ${h}: ${fmt(ecSpec('bulkfr').hull)} hull, two point-defense turrets and up to four super-heavy guard drones. With its shields down and its hull under half it can be boarded.`
    :`<b>Bulk Freighter: no.</b> The cargo flies in a ${h} (${esc(rbkCls(t))}).`}</p>`}
JOBS_H.on(null,o=>function(){const out=o.apply(this,arguments);try{if(!Array.isArray(out))return out;
  for(const j of out){if(jobPre(j.id)!=='cv'||j._rbk)continue;const id=String(j.id).split(':')[1],t=(S.traders||[]).find(x=>String(x.id)===id);if(!t)continue;
    j._rbk=1;j.title+=` · ${rbkTag(t)}`;j.sub=`${esc(rbkCls(t))} · ${j.sub}`;const d=j.detail;j.detail=()=>rbkNote(t)+(d?d():'')}}catch(e){console.error(e)}return out},'2099_raidbulk');
// the Missions list: the same convoys in the same order as its "Convoy raids" table
{const o=missionsHtml;missionsHtml=function(c,P){const h=o.apply(this,arguments);try{const f=P&&P.sworn,a=typeof h==='string'?h.indexOf('>Convoy raids</div>'):-1,b=a<0?-1:h.indexOf('>Convoy escort</div>',a);if(b<0)return h;
  const near=t=>(HOP[P.sector][t.sector]||0),L=(S.traders||[]).filter(t=>t.kind==='haul'&&hostile(f,t.side)&&t.side!=='pirate'&&near(t)<=3&&(covered(t.sector)||near(t)<=1));let i=0;
  return h.slice(0,a)+h.slice(a,b).replace(/<tr><td>[\s\S]*?<\/td>/g,m=>{const t=L[i++];return t?m.replace(/<\/td>$/,`<br>${rbkTag(t)}</td>`):m})+h.slice(b)}catch(e){console.error(e)}return h}}
// the map's "Your jobs here"
{const o=mapSectorNow;mapSectorNow=function(sid){const h=o.apply(this,arguments);try{if(typeof h!=='string'||!h.includes('convoy raid'))return h;const f=S.player.sworn,L=(S.traders||[]).filter(t=>t.kind==='haul'&&t.sector===sid&&hostile(f,t.side)&&t.side!=='pirate'&&covered(sid));let i=0;
  return h.replace(/convoy raid/g,m=>{const t=L[i++];return t?`${m} (${rbkIs(t)?'Bulk Freighter':'no Bulk Freighter'})`:m})}catch(e){console.error(e)}return h}}
