//@src persist/2153_rigpick.js
// ==== what was found on a world, band by band, and a rig extracts the gas you choose (Matt, 30 Dec 2026: "No prospecting show should all
// the discoveries per band, and then the rigs choose which one to" extract; persistent test copy only). PLANETFALL_DESIGN.md, "Every
// find by band, and a rig extracts the gas you choose".
//  - Post a job → Prospect and a prospecting job's own page list every well found on that world under its band, with its gases and any rig
//    on it. A solid world lists its deposits.
//  - A rig of yours on a gas well has Extract: All (as every rig did), or one gas of its well. It shows in that list and on the rig's own
//    dock, and Post a job → Build a rig asks for it too. The rate is the same: only what comes up changes.
//  - R.xg is the gas chosen. When the well has none of it left, the rig goes back to All and tells its owner. The powers' rigs never choose.
const rgpGases=s=>s&&s.m?GASES.filter(g=>s.m[g]>0):[];
const rgpFound=sid=>prSites(sid).filter(rgdFound);
const rgpMine=(R,P)=>!!R&&R.owner==='player'&&(R.pid||'me')===pkeyOf(P);
function rgpSet(R,g){const L=rgpGases(prSiteOf(R));if(g&&!L.includes(g))return`This well has no ${ITEMS[g]?ITEMS[g].name:'such gas'}.`;R.xg=g||null;return''}
// the shared code pumps every gas of the well in proportion; what came up of the others goes straight back for as much of the chosen one
{const o=prRigWork;prRigWork=function(R){const s=R&&R.xg?prSiteOf(R):null;if(!s||!s.m)return o.apply(this,arguments);const g0={...(R.silo||{})},r=o.apply(this,arguments),g=R.xg,si=R.silo;
  for(const k of GASES){if(k===g)continue;const n=Math.min((si[k]||0)-(g0[k]||0),Math.floor(s.m[g]||0));if(n>0){inv.take(si,k,n);s.m[k]=(s.m[k]||0)+n;s.m[g]-=n;inv.add(si,g,n)}}
  if((s.m[g]||0)<1){R.xg=null;if(prAmt(s)>=1)keyFeed(R.pid||'me',`Your rig on ${PLANETS[R.sid].name} has extracted all the ${ITEMS[g].name} in its well: it is back on every gas there.`,'info')}
  return r}}
// ---- the order: 'rigx' '<rig>:<gas>' from anywhere, for the rig's owner and the company's Officers
{DOCK_ACT.on(['rigx'],o=>function(act,arg){if(act!=='rigx')return o.apply(this,arguments);const[id,g]=String(arg).split(':'),R=(S.rigs||[]).find(x=>String(x.id)===id);
  if(!rgpMine(R,S.player)){dockErr='That rig isn\'t yours.';return}const e=rgpSet(R,g);dockErr=e||`✓ The rig extracts ${g?ITEMS[g].name:'every gas in its well'}.`},'2153_rigpick');}
CO_REMOTE.add('rigx');CMO_ACTS.add('rigx');CMO_WORD.rigx='told a rig what to extract';
{const o=coClick;coClick=function(act,arg){if(act!=='rigx')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});coErr='Working…'}else{dockErr='';dockAction(act,arg);coErr=dockErr}renderCompany()}}
// ---- the screens
function rgpPick(R){const L=rgpGases(prSiteOf(R)),x=R.xg||'';if(L.length<2&&!x)return'';return`<div class="coopts" style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;margin:4px 0 0"><span class="note" style="margin:0 6px 0 0">Extract</span>${['',...L].map(g=>`<button class="btn sm${g===x?' pri on':''}" type="button" data-act="rigx" data-co="rigx" data-arg="${R.id}:${g}">${g?gIcon(g,14)+esc(ITEMS[g].name):'All'}</button>`).join('')}</div>`}
function rgpRow(s){const R=s.rig&&s.rig!=='creep'?prRig(s.rig):null,mine=rgpMine(R,S.player),what=s.m?rgpGases(s).map(g=>`<span style="white-space:nowrap">${gIcon(g,14)}${esc(ITEMS[g].name)} <span class="mono" style="opacity:.7">${fmt(Math.round(s.m[g]))} t</span></span>`).join(' · '):`${gIcon(s.k,14)}${esc(ITEMS[s.k].name)} <span class="mono" style="opacity:.7">${fmt(Math.round(s.amt))} t</span>`;
  return`<div class="rgpw" style="padding:5px 0;border-top:1px solid rgba(140,150,175,.18)"><div style="display:flex;gap:10px;align-items:baseline"><span style="flex:1">${what||'worked out'}</span>${R?`<span class="note" style="margin:0;white-space:nowrap">${mine?'Your rig':esc(prRigName(R)==='Your rig'?'Another pilot\'s rig':prRigName(R))}</span>`:''}</div>${mine&&s.m?rgpPick(R):''}</div>`}
function rgpFoundHtml(sid){const L=rgpFound(sid);if(!L.length)return'';const G=pfGas(sid)?[0,1,2].map(b=>[`${PR.bandN[b]} band`,L.filter(s=>s.b===b)]):[['Deposits',L]];
  return`<div class="rgpf" style="margin:10px 0 4px"><div class="lab">Found on ${esc(PLANETS[sid].name)}</div>${G.filter(g=>g[1].length).map(([n,W2])=>`<div class="note" style="margin:6px 0 2px">${n}</div>${W2.map(rgpRow).join('')}`).join('')}</div>`}
{const o=jbDetail;jbDetail=function(){const h=o.apply(this,arguments);try{const k=String(coPk.crews||'');if(typeof h==='string'&&k.startsWith('p:')){const j=pjList().find(q=>'p:'+q.id===k);if(j&&j.kind==='prospect'&&PLANETS[j.item])return h+rgpFoundHtml(j.item)}}catch(e){console.error(e)}return h}}
{const o=prRigHtml;prRigHtml=function(c,P){const h=o.apply(this,arguments);const R=c&&c.rig,x=rgpMine(R,P)?rgpPick(R):'';return x?h.replace('<div class="act">',()=>x+'<div class="act" style="margin-top:8px">'):h}}
