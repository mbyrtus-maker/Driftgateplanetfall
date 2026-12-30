//@src persist/2126_shelffilt.js
// ============================================================ filters on your base's makers' shelf (Matt, 30 Dec 2026; persistent galaxy only)
// Matt: "Maker's shelf needs filters". A Station's shelf (1556_pbshelf.js) holds every maker's lines in one long list.
//  - Rows of buttons above the list: Part (the Market's own categories: Drive, Reactors, Shields, Weapons…), Type under Weapons
//    (as 1058_wpntype.js), Grade, Maker, and "Fits my ship" (your hull takes it and your Contractor Rating allows its grade).
//  - They combine. As on the Market and the Jobs board there is no All button: nothing picked shows everything, a second click turns
//    a pick off; Clear filters drops them all. Each button counts what it would show with the other picks, and is off at 0.
//  - A row shows only when the shelf has two or more choices for it. When the last match sells, the picks stay and the list says so.
// Display only, on the pilot's own screen: the picks never go to the server, and reset when the page is reloaded.
const SHF={kind:null,type:null,grade:null,maker:null,fits:false};
function shfAny(){return!!(SHF.kind||SHF.type||SHF.grade||SHF.maker||SHF.fits)}
function shfClear(){SHF.kind=SHF.type=SHF.grade=SHF.maker=null;SHF.fits=false}
function shfVal(f,k){const I=ITEMS[k];return f==='kind'?mkGroup(k):f==='type'?(mkGroup(k)==='p_wpn'?wptOf(k)||'other':null):f==='grade'?String(I.grade||1):I.maker||null}
// your hull has a slot for it, and your Rating allows its grade
function shfFits(P,k){try{const I=ITEMS[k];if(rlLocked(P,k))return false;if(I.sys)return!!ldbFits(P,'sys:'+I.sys)(k);
  if(I.cvm)return[0,1,2,3].some(i=>ldbFits(P,'cv:'+i)(k));const F=fitOf(P),g=WPN[I.part]?'w':'u';return(F[g]||[]).some((_,i)=>ldbFits(P,g+':'+i)(k))}catch(e){console.error(e);return true}}
// does part k pass the picks (all but the one named)
function shfPass(P,k,but){for(const f of['kind','type','grade','maker'])if(f!==but&&!(but==='kind'&&f==='type')&&SHF[f]&&shfVal(f,k)!==SHF[f])return false;return but==='fits'||!SHF.fits||shfFits(P,k)}
function shfBar(P,ks){const rows=[];
  const row=(f,lab,opts,tail)=>{const has=opts.filter(([v])=>SHF[f]===v||ks.some(k=>shfVal(f,k)===v));if(has.length<2&&!SHF[f]&&!tail)return;
    const L=has.length<2&&!SHF[f]?[]:has;
    rows.push(`<div class="shfrow"><span class="lab">${L.length?lab:'Show'}</span><div class="obox-row obox-sys">${L.map(([v,n])=>{const on=SHF[f]===v,c=ks.filter(k=>shfVal(f,k)===v&&shfPass(P,k,f)).length;
      return`<button class="obox${on?' on':''}" type="button" data-act="shf_${f}" data-arg="${v}" ${c||on?'':'disabled'} aria-pressed="${on}">${esc(n)} <span>${c}</span></button>`}).join('')}${tail||''}</div></div>`)};
  row('kind','Part',[...MK_PARTS,'cvp'].map(g=>[g,MK_GN[g]||'Corvette modules']));
  if(SHF.kind==='p_wpn')row('type','Type',[...WPT_TY,['other','Other']]);
  row('maker','Maker',[...new Set(ks.map(k=>ITEMS[k].maker).concat(SHF.maker||[]).filter(m=>m&&MAKERS[m]))].map(m=>[m,MAKERS[m].short]).sort((a,b)=>a[1].localeCompare(b[1])));
  const n=ks.filter(k=>shfPass(P,k,'fits')&&shfFits(P,k)).length;
  row('grade','Grade',[1,2,3,4,5].map(g=>[String(g),'G'+g]),`<button class="obox shfit${SHF.fits?' on':''}" type="button" data-act="shf_fits" data-arg="1" ${n||SHF.fits?'':'disabled'} aria-pressed="${SHF.fits}" title="Your hull takes it and your Contractor Rating allows its grade">Fits my ship <span>${n}</span></button>`+
    (shfAny()?`<button class="btn sm" type="button" data-act="shf_clear">Clear filters</button><span class="note" style="margin:0;align-self:center">${ks.filter(k=>shfPass(P,k)).length} of ${ks.length} parts</span>`:''));
  return`<div id="shfBar">${rows.join('')}</div>`}
// the list is drawn from the parts that pass; the shelf itself is put back in the same call
{const o=pbsHtml;pbsHtml=function(P){const R=P&&S.stations&&S.stations[P.sector];if(!R||!R.mkc||!pbsMine(R,P))return o.apply(this,arguments);
  const sh=R.mkc,ks=Object.keys(sh).filter(k=>sh[k]>0&&ITEMS[k]);if(ks.length<2&&!shfAny())return o.apply(this,arguments);
  let bar='',cut=null;try{bar=shfBar(P,ks);if(shfAny()){cut={};for(const k of ks)if(shfPass(P,k))cut[k]=sh[k]}}catch(e){console.error(e);return o.apply(this,arguments)}
  let h;if(cut)R.mkc=cut;try{h=o.apply(this,arguments)}finally{R.mkc=sh}
  if(cut&&ks.length&&!Object.keys(cut).length)h=h.replace('Nothing on the shelf right now.','Nothing on the shelf matches these filters.');
  const i=h.indexOf('</p>');return i<0?bar+h:h.slice(0,i+4)+bar+h.slice(i+4)}}
DOCKCLICK_H.on(null,o=>function(act,arg){if(typeof act!=='string'||!act.startsWith('shf_'))return o.apply(this,arguments);const f=act.slice(4),v=String(arg);
  if(f==='clear')shfClear();else if(f==='fits')SHF.fits=!SHF.fits;else if(f in SHF){SHF[f]=SHF[f]===v?null:v;if(f==='kind')SHF.type=null}
  renderDock()},'2126_shelffilt');
try{const st=document.createElement('style');st.textContent='#shfBar{margin:0 0 10px}#shfBar .shfrow{display:flex;gap:8px;margin:0 0 5px}#shfBar .shfrow>.lab{flex:0 0 42px;margin:0;padding-top:5px}'+
  '#shfBar .obox-row{margin:0;gap:4px;flex-wrap:wrap;align-items:center}#shfBar .obox-sys .obox{padding:4px 8px 3px;gap:5px}#shfBar .obox.shfit{margin-left:12px}';document.head.appendChild(st)}catch(e){console.error(e)}
