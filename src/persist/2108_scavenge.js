//@src persist/2108_scavenge.js
// ==== Scavenge on the Jobs board: every wreck you know of, in space and on planets (Matt, 26 Dec 2026; persistent galaxy only)
// Matt: "Why not just create a new category called Scavenge, for Wrecks on land and in space?" A job type of its own beside Haul, Mine,
// Fight, Scout and Corvette (987_jobcats.js), with two filters:
//   In space    a depot's Recover the wreck missions, and the wrecks drifting where you have intel (the systems whose amber ✕ your
//               galaxy map shows), with what is left in them; ancient wrecks you have found. They take a Salvage ship or a Salvage Bay.
//   On planets  the Freeport Compact's Wreck salvage jobs, and the wrecks you have found on a planet or in a gas giant. They take a
//               Salvage ship, a Salvage Bay or a miner.
// A wreck nobody posted a job for has no contract and no fee: the row says what it is worth and sets the course. Nothing new is told:
// only wrecks your map or your own finds already show. Ruins aren't wrecks and stay off it. These rows are on the board only (never
// the guide's next job or the Comms list). A Salvage ship opens the board on Scavenge.
JOB_TY.scav='Scavenge';JB_SH.scav='5,5 15,11 25,5 19,15 25,25 15,19 5,25 11,15';if(!JOB_ORDER.includes('scav'))JOB_ORDER.push('scav');
{const o=jobFit;jobFit=function(cls){return cls==='salvor'?['scav','haul']:o.apply(this,arguments)}}
function scvHop(P,sid){const h=HOP[P.sector]&&HOP[P.sector][sid];return h==null?99:h}
function scvRow(P,o){const h=scvHop(P,o.sid);return Object.assign({by:null,ty:'scav',hops:h,where:h?`${h} jump${h===1?'':'s'}`:'here',btn:h?['croute',o.sid,'Set course']:null},o)}
function scvRows(P){const out=[],note=t=>`<p class="note" style="margin:0 0 6px">${t}</p>`,free=note('No contract and no fee: what you recover is yours.');
  const sv=svCap(P),mn=blHull(P.cls),K=intelSectors(P);
  for(const sid in S.sectors){if(!K.has(sid)||!DEF[sid])continue;
    for(const w of S.sectors[sid].wrecks||[]){if(w.train||!(w.until>S.T))continue;let m=0,v=0;for(const p of w.pts||[]){m+=invMass(p.ore);v+=invValue(p.ore)}if(m<1)continue;
      const dep=dpmAll().filter(d=>d.k==='wreck'&&d.wid===w.id&&!d.taker&&S.stations[d.sid]);
      out.push(scvRow(P,{id:'scw:'+w.id,sid,_scv:'space',title:`Wreck: ${esc(w.name)}`,sub:`about ${fmt(Math.round(m))} t · breaks up in ${fmtT(w.until-S.T)}`,payN:v,pay:`~${fmt(Math.round(v))} cr`,
        need:sv?'':'Needs a Salvage ship, or a corvette with a Salvage Bay.',
        detail:()=>note(`The ${esc(w.name)} wreck is drifting in ${esc(DEF[sid].name)} with about ${fmt(Math.round(m))} t of salvage left in it. It breaks up in ${fmtT(w.until-S.T)}.${sv?" "+esc(svTip()):""}`)+free+(dep.length?note(`Depots paying extra for it: ${dep.map(d=>esc(S.stations[d.sid].name)).join(', ')} (take the mission there first).`):'')}))}}
  for(const s of ruL()){if(!ruSeen(s,P)||s.sz==='V')continue;const land=!!s.sid;if(land?!(s.sz==='C'||pfGas(s.sid)):!s.sec)continue;const sid=land?s.sid:s.sec;if(!DEF[sid])continue;
    // one the Compact has a job out for is that job's row
    if(s.job){const j=pjxById(s.job);if(j&&(!j.taken||P.pjx===j.id))continue}
    const on=land?`${pfGas(sid)?'in the clouds of':'on'} ${PLANETS[sid].name}`:`in ${DEF[sid].name}`,pc=s.dig>0?` · ${Math.floor(s.dig*100)}% cut`:'';
    out.push(scvRow(P,{id:'scr:'+s.id,sid,_scv:land?'land':'space',title:`${esc(ruName(s))} ${esc(on)}`,sub:`found, not yet stripped${pc}`,payN:0,pay:'unknown finds',
      need:land&&mn?'':sv?'':`Needs a Salvage ship, ${land?'a corvette with a Salvage Bay, or a miner':'or a corvette with a Salvage Bay'}.`,
      detail:()=>note(`${esc(ruName(s))} ${esc(on)}, marked on your HUD there. ${land?'Cut it with a salvage laser or a miner\'s mining laser':'Cut it with a salvage laser'}, with room in your hold for what it holds.${s.capHalf?' The Freeport Compact takes half of what comes out.':''}`)+(s.capHalf?note('No contract and no fee.'):free)}))}
  return out}
JOBS_H.on(null,o=>function(c,P){const out=o.apply(this,arguments);try{if(JB_CAT&&!JB_BM&&Array.isArray(out)&&S&&P&&!S.unb&&!S.training&&c)out.push(...scvRows(P))}catch(e){console.error(e)}return out},'2108_scavenge');
// ---- the board's types and filters (987_jobcats.js). This layer must stay the outermost: rows added after it miss the filters, as
// survey jobs did while it stood in 987 (they showed under every Scout filter)
JOBS_H.on(null,o=>function(){const out=o.apply(this,arguments);if(!JB_CAT||!Array.isArray(out))return out;
  for(const j of out){const m=j.pin||j._ty0?null:jcMove(j);if(m){j._ty0=j.ty;j.ty=m}j._sub=j.pin?null:jobSubOf(j)}
  JC_ALL=out.slice();if(jobSub==='all'||jobFilter==='all')return out;return out.filter(j=>j.ty!==jobFilter||(j._sub||'other')===jobSub)},'2108_scavenge');
{const o=jbBoard;jbBoard=function(){const h=o.apply(this,arguments);return jobFilter==='scav'&&!JB_BM?h.replace(/No jobs of this kind right now\.(?: Try All\.)?/,'No wrecks you know of right now. Wrecks show here where you have intel; find more on planets with a Scout.'):h}}
