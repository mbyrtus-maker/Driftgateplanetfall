//@src persist/1526_holdfilt.js
// ============================================================ Holdings: a filter over your bases (Matt, 13 Dec 2026; persistent galaxy only)
// Matt: "In holdings give me a filter - all (default) stations, Depots, colonies"
// Company → Holdings gets a row of chips above the list of bases: All (the default), Stations, Depots, Colonies, each with its
// count. A pick hides the other rows (Lairs show under All only) and moves the picked base to the first one shown when the one
// you had is hidden. The pick is a screen setting on your own machine (like the Market's filters), so it never goes to the server
// and holds through every rebuild of the screen (the Company screen redraws each second and at each server update) until you
// pick another chip. Nothing in the game changes; the list and the base views are the same code as before.
let hfPick='all';
const HF_TABS=[['all','All'],['station','Stations'],['depot','Depots'],['colony','Colonies']];
function hfBaseKind(b){return b.C?'colony':b.L?'lair':b.R&&b.R.pst?'station':'depot'}
function hfShow(b){return hfPick==='all'||hfBaseKind(b)===hfPick}
{const o=uxHolding;uxHolding=function(P){if(!S||S.glen!=='persist')return o.apply(this,arguments);
  let B=[];try{B=uxBases(P||S.player);const V=B.filter(hfShow);if(V.length&&!V.some(b=>b.key===coSel))coSel=V[0].key}catch(e){console.error(e)}
  let h=o.apply(this,arguments);
  try{const n=k=>B.filter(b=>k==='all'||hfBaseKind(b)===k).length;
    const chips=`<div class="coviews uxchips hfchips" style="margin:0 0 6px;gap:4px;flex-wrap:nowrap">${HF_TABS.map(([k,nm])=>`<button class="cov${hfPick===k?' on':''}" style="padding-left:7px;padding-right:7px;letter-spacing:.06em;white-space:nowrap" type="button" data-co="hfilt" data-arg="${k}">${nm} · ${n(k)}</button>`).join('')}</div>`;
    const keep=new Set(B.filter(hfShow).map(b=>b.key));
    h=h.replace(/<button class="corow[^"]*" type="button" data-co="cosel" data-arg="([^"]+)">[\s\S]*?<\/button>/g,(m,k)=>keep.has(k)?m:'');
    if(hfPick!=='all'&&!keep.size){const nm=HF_TABS.find(t=>t[0]===hfPick)[1].toLowerCase();
      h=h.replace(/<div class="codet">[\s\S]*$/,`<div class="codet"><div class="note">No ${nm} yet.</div></div></div>`);
      h=h.replace('<div class="colist">',`<div class="colist"><div class="empty">No ${nm} yet.</div>`)}
    const i=h.indexOf('<div class="colist">');h=i>=0?h.slice(0,i+20)+chips+h.slice(i+20):chips+h}catch(e){console.error(e)}
  return h}}
{const o=coClick;coClick=function(act,arg){if(act==='hfilt'){coErr='';hfPick=HF_TABS.some(t=>t[0]===arg)?arg:'all';renderCompany();return}return o.apply(this,arguments)}}
