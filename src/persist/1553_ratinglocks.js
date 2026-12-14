//@src persist/1553_ratinglocks.js
// The Contractor Rating's grade locks, shown before you try (Matt, 14 Dec 2026: "Some parts still won't install. Does my rating
// have to be higher than 5?" / "Needs to be more clearly displayed"; he chose to keep the rule). Persistent test copy only. See
// "The Contractor Rating's grade locks, shown where you fit and buy" in PLANETFALL_DESIGN.md.
// The rule (124_rating.js, GRADE_RATING): grade 1 any Rating, grade 2 at Rating 2, grade 3 at 4, grade 4 at 6, grade 5 at 8.
// It gates fitting a part and installing a system, never buying, holding, selling or taking out.
// - A Rating strip at the top of the Loadout and of the Market's Parts view: your Rating, the grades it fits (each grade 1 to 5
//   ticked or locked with the Rating it needs) and how far the next unlock is.
// - Loadout: "Fit instead" rows and system rows above your cap are marked locked with the Rating they need and their button
//   is disabled; the fitted part's panel says so too if it is above your cap (fitted before, it keeps working).
// - Market: every part or system above your cap shows a lock and the Rating on its row, and its detail panel says plainly that
//   you can buy it but not fit or install it until that Rating.
function rlGrade(id){const I=ITEMS[id];return I&&(I.part||I.sys)?(I.grade||1):0}
function rlLocked(P,id){const g=rlGrade(id);return g>1&&!S.unb&&g>gradeCap(P)}
function rlNeed(g){return GRADE_RATING[g]||0}
function rlStrip(P){const r=ratingOf(P),cap=gradeCap(P),nx=ratingNext(P),rp=P.rp||0;
  const chips=[1,2,3,4,5].map(g=>{const ok=g<=cap;return`<span style="display:inline-block;padding:1px 7px;margin:0 4px 2px 0;border:1px solid ${ok?'var(--ok,#7ad9a7)':'#5a647c'};color:${ok?'var(--ok,#7ad9a7)':'var(--dim,#8a93a8)'};font-size:11px">${ok?'✓':'🔒'} G${g}${ok?'':` · Rating ${rlNeed(g)}`}</span>`}).join('');
  const next=cap<5?` Grade ${cap+1} unlocks at Rating ${rlNeed(cap+1)}${nx?` (${fmt(Math.max(0,RATING.need[rlNeed(cap+1)]-rp))} rating points to go)`:''}.`:'';
  return`<div class="rlstrip" style="border:1px solid var(--line,#26344a);padding:6px 10px;margin:0 0 10px;background:#0f1729"><b>Contractor Rating ${r}</b> <span class="note" style="margin:0">fits parts and installs systems up to <b>grade ${cap}</b>.${next} Buying, keeping, selling and taking out are never locked.</span><div style="margin-top:4px">${chips}</div></div>`}
function rlTag(g,P){return`<span class="rltag" style="color:var(--danger,#ff7a7a);font-weight:600">🔒 needs Contractor Rating ${rlNeed(g)} (you're ${ratingOf(P)})</span>`}
RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!S||S.unb||S.training||!rdOn())return r;const B=$('dBody'),P=S.player;if(!B||!P)return r;
  if(dockTab==='upg'){
    if(!B.querySelector('.rlstrip')){const d=document.createElement('div');d.innerHTML=rlStrip(P);B.insertBefore(d.firstChild,B.firstChild)}
    // Fit instead rows (parts) and Install rows (systems)
    for(const b of B.querySelectorAll('.ldopt button[data-act="fit"],.ldopt button[data-act="sysfit"]')){const a=String(b.dataset.arg||''),id=b.dataset.act==='fit'?a.split(':')[2]:a.split(':')[1];if(!id||!rlLocked(P,id))continue;
      b.disabled=true;b.title=`Grade ${rlGrade(id)} needs Contractor Rating ${rlNeed(rlGrade(id))}`;const row=b.closest('.ldopt'),sp=row&&row.querySelector('.mass');if(sp&&!row.querySelector('.rltag')){sp.innerHTML=sp.innerHTML.replace(/ · needs Contractor Rating \d+ \(you're \d+\)| · needs Rating for grade \d/,'');sp.insertAdjacentHTML('beforeend',' · '+rlTag(rlGrade(id),P))}}
    // the fitted part above your cap (fitted before your Rating fell short, or by a yard): it works, but can't be refitted
    if(typeof ldSel==='string'&&/^[wu]:\d+$/.test(ldSel)){const[g,i]=ldSel.split(':'),F=fitOf(P),gr=((g==='w'?F.g:F.ug)||[])[+i]||1;if(gr>gradeCap(P)){const n=B.querySelector('.ldname');if(n&&!B.querySelector('.rlfit'))n.insertAdjacentHTML('afterend',`<div class="note rlfit" style="margin:4px 0;color:var(--danger,#ff7a7a)">Grade ${gr}: it works while fitted, but once taken out it needs Contractor Rating ${rlNeed(gr)} to fit again (you're ${ratingOf(P)}).</div>`)}}}
  if(dockTab==='market'){const rows=[...B.querySelectorAll('.mkt[data-act="mksel"]')];if(!rows.some(x=>rlGrade(x.dataset.arg)))return r;
    if(!B.querySelector('.rlstrip')){const host=rows[0].parentElement;const d=document.createElement('div');d.innerHTML=rlStrip(P);const box=host&&host.parentElement;if(box)box.insertBefore(d.firstChild,box.firstChild)}
    for(const x of rows){const id=x.dataset.arg;if(!rlLocked(P,id)||x.querySelector('.rltag'))continue;const m=x.querySelector('.mass');if(m)m.insertAdjacentHTML('beforeend',` <span class="rltag" style="color:var(--danger,#ff7a7a)">🔒 Rating ${rlNeed(rlGrade(id))}</span>`)}
    const on=B.querySelector('.mkt.on[data-act="mksel"]'),id=on&&on.dataset.arg,D=B.querySelector('.mkdet');
    if(id&&D&&rlLocked(P,id)&&!D.querySelector('.rltag')){const n=D.querySelector('.ldname');const g=rlGrade(id);(n||D.firstChild).insertAdjacentHTML('afterend',`<div class="note" style="margin:4px 0 6px;padding:4px 8px;border-left:3px solid var(--danger,#ff7a7a)">${rlTag(g,P)}<br>You can buy, keep or sell it, but you can't ${ITEMS[id].sys?'install':'fit'} it until Contractor Rating ${rlNeed(g)}.</div>`)}}
  }catch(e){console.error(e)}return r},'1553_ratinglocks');
