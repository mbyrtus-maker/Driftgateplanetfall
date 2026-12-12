// ==== Trade → Market → Parts → Weapons gets a weapon-type filter (Matt, 12 Dec 2026: "For parts - weapons - can I get a filter for
// type please"; persistent test copy only)
// Under Weapons a third row lists the weapon types this market has (or you carry): Machine guns, Lasers, Missile launchers, Torpedo
// launchers, Swarm launchers, Jammers, Fire control and Payload bays; a type shows only when it has parts here. As on the Jobs board
// (Matt, 11 Dec 2026) there is no All button: nothing picked shows every weapon part, clicking a type shows only it, clicking it again
// turns it off. Picking another category (or another Parts filter) clears it. The market window keeps its full height whatever the
// filter shows (Matt's rule for the Jobs board: "Just resize the jobs screen inside the window"): only the tiles change inside it.
const WPT_TY=[['gun','Machine guns'],['laser','Lasers'],['missile','Missile launchers'],['torpedo','Torpedo launchers'],['swarm','Swarm launchers'],
  ['jammer','Jammers'],['fc','Fire control'],['bay','Payload bays']];
let mkWt=null;
// a weapon part's type (null: none of the above, listed under Other)
function wptOf(k){const I=ITEMS[k]||{};if(I.sys==='weapon')return'fc';if(I.sys==='payload')return'bay';const p=I.part;return WPT_TY.some(([t])=>t===p)?p:null}
// the weapon parts the market's tiles show (the same goods mkHtml lists)
function wptItems(c,P){const st=c.market,srcs=[P.cargo,c.storage];
  return ITEM_ORDER.filter(k=>k!=='beacon'&&!String(k).startsWith('bc_')&&!MUNITIONS.has(k)&&ITEMS[k]&&((st[k]||0)>0||countIn(k,srcs)>0)&&mkGroup(k)==='p_wpn')}
{const o=mkHtml;mkHtml=function(c,P){if(mkFilter!=='p_wpn'||S.unb){mkWt=null;return o.apply(this,arguments)}
  let L=[];try{L=wptItems(c,P)}catch(e){console.error(e);return o.apply(this,arguments)}
  const ty=k=>wptOf(k)||'other';if(mkWt&&!L.some(k=>ty(k)===mkWt))mkWt=null;
  // the picked tile stays within the type
  if(mkWt&&(!mkSel||mkGroup(mkSel)!=='p_wpn'||ty(mkSel)!==mkWt))mkSel=L.find(k=>ty(k)===mkWt)||mkSel;
  let h=o.apply(this,arguments);
  try{const T=[...WPT_TY.filter(([t])=>L.some(k=>ty(k)===t))];if(L.some(k=>ty(k)==='other'))T.push(['other','Other']);
    const row=`<div class="obox-row obox-sys wptrow"><span class="lab" style="margin:0 6px 0 0;align-self:center">Type</span>${T.map(([t,lab])=>{const on=mkWt===t;return`<button class="obox${on?' on':''}" type="button" data-act="mkwt" data-arg="${t}" aria-pressed="${on}">${lab} <span>${L.filter(k=>ty(k)===t).length}</span></button>`}).join('')}</div>`;
    // the row goes under the Parts filters
    const i=h.indexOf('<div class="obox-row obox-sys">');const j=i<0?-1:h.indexOf('</div>',i);
    if(j>=0&&T.length>1)h=h.slice(0,j+6)+row+h.slice(j+6);
    // tiles of other types are left off
    if(mkWt)h=h.replace(/<button class="mkt[^"]*" type="button"[^>]*data-act="mksel" data-arg="([^"]+)">[\s\S]*?<\/button>/g,(all,k)=>ty(k)===mkWt?all:'');
  }catch(e){console.error(e)}
  return h}}
DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='mkwt'){mkWt=String(arg)===mkWt?null:String(arg);renderDock();return}
  if(act==='mkf')mkWt=null;return o.apply(this,arguments)},'1058_wpntype');
// the market window keeps its full height on the tiles view (the Jobs board's rule, 987_jobcats.js)
try{const st=document.createElement('style');st.textContent='#dock.mkfull>.console{height:100%}#dock.mkfull #dBody{flex:1 1 auto}';document.head.appendChild(st)}catch(e){console.error(e)}
RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const d=document.getElementById('dock');if(d)d.classList.toggle('mkfull',typeof dockTab!=='undefined'&&dockTab==='market'&&mkView==='tiles'&&!!S&&!S.unb)}catch(e){}return r},'1058_wpntype');
