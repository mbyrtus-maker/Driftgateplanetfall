// ==== One place to build and upgrade a base (Matt, 12 Dec 2026: "When I upgraded to a station, its very confusing the modules
// of a depot can still be built but also station buildings can be built and what screens they are built on, can we consolidate
// all of that to make more sense for the end user?"; persistent test copy only)
// Before: a Station's buildings had build buttons on two views (Status & buildings, and Modules, which drew them again above the
// modules), its modules had build buttons on two views too (a row on Status from 628, the table on Modules), a Depot's Upgrade to a
// Station sat on Status, and two buildings shared names with modules (Defence platform; Hangar beside Fighter hangar).
// Now, in Company → Holdings and in the dock's Manage tab alike:
//   Status          reports only: level, buildings, the modules, slips and queue, with one button to Build & upgrade.
//   Build & upgrade everything you build at that base, in the order you meet it. A Depot: its modules, then the upgrade to a
//                   Station. A Station: its five building berths (they set its level), its capital slips once it has a
//                   shipyard, then the modules it kept from the Depot.
// What happens to a Depot's modules when it becomes a Station: they carry over unchanged (the choice made here). Every module
// still does its job (turrets, hull and shields, ore room, fighter bays, crew berths), still levels up, and stacks with the
// Station's buildings; each building row says which module it stacks with. Nothing is refunded, folded or lost, so the ledger
// is untouched. The three buildings that clashed with module names are renamed (display only; saves keep the same keys):
// Defence platform → Defence bastion, Hangar → Crew hangar, External storage → Cargo terminal.
const BB={stack:{defence:'def',hangar:'hangar',storage:'store'}};
if(STA&&STA.B){if(STA.B.defence)STA.B.defence=['Defence bastion','+50% to the station\'s guns and +50% hull'];
  if(STA.B.hangar)STA.B.hangar=['Crew hangar','room for two more crews, and two more berths for your own ships'];
  if(STA.B.storage)STA.B.storage=['Cargo terminal','traders take and bring twice the lot each call']}
function bbMods(R){const d=devOf(R),L=DEV_KEYS.filter(k=>d[k]).map(k=>`${DEV_TXT[k][0]} ${d[k]}`);return L.length?L.join(' · '):'none yet'}
function bbSlips(R){return(S.events||[]).filter(e=>['escbuild','frigbuild','dstbuild'].includes(e.type)&&e.att===yardKeyOf(R)&&e.stage==='building')}
function bbSlipName(e){return e.type==='escbuild'?'Escort':e.type==='dstbuild'?'Destroyer':'Carrier'}
function bbQueued(P,R,kind,arg){return(P.pq||[]).some(x=>x.sid===R.sid&&x.kind===kind&&(arg==null||x.arg===arg))}
function bbGo(){return`<div class="act" style="margin-top:14px"><button class="btn sm pri" type="button" data-co="hsub" data-arg="modules">Build &amp; upgrade ›</button></div>`}
// ---- Status: a report, no build buttons
function bbStatus(P,R){const t=coThreat(R),B=R.bld||[],Q=(P.pq||[]).filter(x=>x.sid===R.sid);
  let h=`<div class="note" style="margin:0 0 12px">${esc(R.name)} · store ${invMass(R.stock)} t · crews ${(R.crew||[]).length} / ${crewCap(R)} · hull ${Math.round(R.hull/R.hMax*100)}%${R.pst?' · holds the system':''}</div>`;
  if(t&&t.hurt)h+=`<div class="coalert"><span class="cdot" style="background:var(--danger)"></span><span style="flex:1">Its hull is down</span><button class="btn sm" type="button" data-co="hgguard" data-arg="${R.sid}">Send a guard</button></div>`;
  if(R.pst){h+=`<div class="lab">Station · level ${staLvl(R)} of 5 · ${B.length} of 5 buildings</div><div class="cobld">${[0,1,2,3,4].map(i=>B[i]?`<span>${esc(STA.B[B[i]]?STA.B[B[i]][0]:B[i])}</span>`:`<span class="open">open</span>`).join('')}</div>`;
    h+=`<div class="lab" style="margin-top:12px">Modules kept from the Depot</div><div class="note" style="margin:4px 0 0">${bbMods(R)}</div>`;
    const sl=bbSlips(R);if(sl.length)h+=`<div class="lab" style="margin-top:12px">In the slip</div>`+sl.map(e=>`<div class="note" style="margin:4px 0 0">${bbSlipName(e)} · ${fmtT(Math.max(0,e.until-S.T))}</div>`).join('')}
  else{h+=`<div class="lab">Depot · level ${depLvl(R)} of 3 · modules</div><div class="note" style="margin:4px 0 0">${bbMods(R)}</div>`;
    h+=`<div class="lab" style="margin-top:12px">Next step</div><div class="note" style="margin:4px 0 0">Upgrade to a Station: it holds the system and opens five building berths. Its modules come with it.</div>`}
  if(Q.length)h+=`<div class="lab" style="margin-top:12px">Queued here</div><div class="note" style="margin:4px 0 0">${Q.map(x=>esc(pqName(x))).join(' · ')}</div>`;
  return h+bbGo()}
// ---- Build & upgrade: everything built at this base
function bbWorks(P,R,dock){const here=P.docked==='station'&&P.sector===R.sid;let w=worksHtml(dockCtx(),P,[R.stock,P.vault||{},P.cargo],R);
  // 133 draws the Station's buildings above the modules: they have their own section here
  w=w.replace(/<div class="h3" style="margin-top:0">Station buildings[\s\S]*?<div class="h3" style="margin-top:0">Development modules<\/div>/,'');
  if(!dock)w=w.replace(/data-act="dev" data-arg="([a-z]+)"( disabled)?/g,(m,k,dis)=>`data-co="uxdev" data-arg="${R.sid}:${k}"${dis||!here?' disabled':''}`);
  // "who can run this base" is not building: it goes to the end of the view
  let acc='';const i=w.indexOf('<div class="h3" style="margin-top:20px">Who can run this base');if(i>=0){const j=w.indexOf('<div class="lab" style="margin-top:14px">Queued here',i);acc=j>i?w.slice(i,j):w.slice(i);w=w.replace(acc,'')}
  return{w:(dock||here?'':`<div class="note" style="margin:0 0 8px;color:#f0b24a">Dock at ${esc(R.name)} to build modules from your hold; from here they build from its store or queue.</div>`)+w,acc}}
function bbBldRows(P,R){const B=R.bld||[],srcs=[P.cargo,R.stock],can=haveIn(STA.bcost,srcs),full=B.length>=5,dv=devOf(R);
  let h=`<div class="cobld" style="margin:4px 0 8px">${[0,1,2,3,4].map(i=>B[i]?`<span>${esc(STA.B[B[i]]?STA.B[B[i]][0]:B[i])}</span>`:`<span class="open">open</span>`).join('')}</div>`;
  if(!full)h+=`<div style="margin:4px 0 8px">Each building takes ${Object.keys(STA.bcost).map(k=>chip(k,STA.bcost[k],countIn(k,srcs))).join(' ')}</div>`;
  h+=`<div class="tblw"><table class="t"><tbody>`;
  for(const k of Object.keys(STA.B)){const has=hasB(R,k),mk=BB.stack[k],q=bbQueued(P,R,'bld',k);
    const st=mk?(dv[mk]?` · stacks with your ${DEV_TXT[mk][0]} module (level ${dv[mk]})`:` · stacks with the ${DEV_TXT[mk][0]} module`):'';
    let btn='';if(has)btn=`<span class="req ok">built</span>`;else if(q)btn=`<span class="mass" style="margin:0">queued</span>`;else if(full)btn=`<span class="mass" style="margin:0">berths full</span>`;
    else btn=`<button class="btn sm" type="button" data-co="stabld" data-arg="${R.sid}:${k}" ${can?'':RES.on?'title="Queue it: funded from this store as materials come in"':'disabled'}>${can||!RES.on?'Build':'Queue'}</button>`;
    h+=`<tr><td><b>${esc(STA.B[k][0])}</b><br><span class="mass" style="margin:0">${esc(STA.B[k][1])}${st}</span></td><td class="r">${btn}</td></tr>`}
  return h+`</tbody></table></div>`}
function bbCaps(P,R){if(!hasB(R,'yard'))return'';const srcs=[P.cargo,R.stock],right=typeof capRight!=='function'||capRight(P);
  let h=`<div class="h3" style="margin-top:18px">Capital ships · ${esc(STA.B.yard[0])}</div>`;
  if(!right)h+=`<p class="note" style="margin:0">${esc(typeof CAP_RIGHT_MSG==='string'?CAP_RIGHT_MSG:'Capital ships need a declared faction.')}</p>`;
  else{const L=[['esc','Escort',3,()=>escCost('player')],['dst','Destroyer',DST.lvl,()=>dstCost('player')],['car','Carrier',5,()=>carCostF('player')]];
    h+=`<div class="act" style="flex-wrap:wrap;margin-top:6px">${L.map(([k,n,lv,cf])=>{const ok=staLvl(R)>=lv,have=ok&&haveIn(cf(),srcs);return`<button class="btn sm" type="button" data-co="capbld" data-arg="${R.sid}:${k}" ${have?'':ok&&RES.on?'title="Queue it: funded from this store as materials come in"':'disabled'}>${n} · level ${lv}${have||!ok?'':' · queue'}</button>`}).join('')}</div>`}
  return h+bbSlips(R).map(e=>`<div class="note" style="margin:4px 0 0">${bbSlipName(e)} in the slip: ${fmtT(Math.max(0,e.until-S.T))}</div>`).join('')}
function bbBuild(P,R,dock){const srcs=[P.cargo,R.stock],{w,acc}=bbWorks(P,R,dock);let h='';
  if(R.pst){h+=`<p class="note" style="margin:0 0 12px">${esc(R.name)} is a Station: its level comes from its buildings. The modules it had as a Depot came with it and keep working; they still level up below, and each building says which module it stacks with.</p>`;
    h+=`<div class="h3" style="margin-top:0">Station buildings · level ${staLvl(R)} of 5</div>`+bbBldRows(P,R)+bbCaps(P,R);
    h+=`<div class="h3" style="margin-top:18px">Modules kept from the Depot</div>`+w}
  else{h+=`<p class="note" style="margin:0 0 12px">A Depot grows with modules (level 2 at three, 3 at six; life support makes room for more). Its next step is a Station, which holds the system and adds five building berths. The modules carry over to the Station and keep working.</p>`;
    h+=`<div class="h3" style="margin-top:0">Modules · Depot level ${depLvl(R)} of 3</div>`+w;
    h+=`<div class="h3" style="margin-top:18px">Next: Upgrade to a Station</div><p class="note" style="margin:0 0 6px">Holds ${esc(DEF[R.sid].name)} for you, a stronger hull and shield, and five building berths (they set the Station's level). Every module here comes with it.</p>`;
    h+=`<div style="margin:6px 0">${countIn('kit_station',srcs)?'The Station Kit you have':`A Station Kit (one purchase on a station's Market; it rides in a Heavy Hauler), or its parts: ${coCost(STA.cost,srcs)}`}</div><div class="act"><button class="btn pri" type="button" data-co="staup" data-arg="${R.sid}" ${kitOr(STA.cost,srcs,'kit_station')?'':'disabled'}>Upgrade to a Station</button></div>`}
  return h+acc}
// ---- the views: Status and Build & upgrade, at Holdings and in the dock's Manage tab
{const o=uxHSubs;uxHSubs=function(b){const V=o.apply(this,arguments);if(!b||!b.R||b.C||b.L)return V;return V.map(([k,n])=>k==='status'?[k,'Status']:k==='modules'?[k,'Build & upgrade']:[k,n])}}
{const o=uxBaseView;uxBaseView=function(P,b,dock){if(!b||!b.R||b.C||b.L)return o.apply(this,arguments);
  const V=dock?[...uxHSubs(b),['post','Post a job']]:uxHSubs(b);if(!V.some(v=>v[0]===coHSub))coHSub='status';const s=coHSub;if(s!=='status'&&s!=='modules')return o.apply(this,arguments);
  let h=dock?'':`<div class="lab">${b.kind}</div><div class="ldname"><b>${esc(uxBaseName(b))}</b></div>`;h+=uxStrip(V,s,'hsub');
  try{return h+(s==='status'?bbStatus(P,b.R):bbBuild(P,b.R,dock))}catch(e){console.error(e);return o.apply(this,arguments)}}}
// the Overview's next goal opens Build & upgrade for a Station upgrade or a building
{const o=uxGoal;uxGoal=function(P){const G=o.apply(this,arguments);try{if(G&&G[1]==='uxgo'&&/^holdings:D:[^:]+:status$/.test(G[2]||'')&&/Station|building/.test(G[0])){G[2]=G[2].replace(/:status$/,':modules');G[3]=/Station/.test(G[0])&&!/level 5/.test(G[0])?'Build & upgrade':G[3]}}catch(e){}return G}}
