//@src 1079_hotelstreet.js
// ============================================================ the hotel room's way out, and its story step, on the galaxy server (Matt, 12 Dec 2026)
// "Take a hotel room at a colony, then hit the street: I just did that for Act 1 and it doesn't do anything. Also the Hit the
// street option is only on the quick list, you can't do it from the door of the hotel."
//  1. The story counts its on-foot steps with stEv, which only the host keeps (pxLive is false on a guest). On the server every
//     pilot is a guest and the walks run on the guest's own screen, so "hit the street" (Act I), "ride a colony's tram" (Act II)
//     and "use your Depot's quick list" (Act IV) were counted on the guest and thrown away. A guest now tells the server
//     ({t:'act',act:'stwalk'}), which counts it for that pilot as it does for the host.
//  2. The room's door (F) now asks: back to your ship (1) or hit the street (2). The separate "Hit the street" spot beside the
//     door stays, and the quick list still goes straight to each.
const STWALK=['street','tram','ownqm'];
function stWalk(tag){try{if(!STWALK.includes(tag))return;if(NET.cl){netSend({t:'act',act:'stwalk',arg:tag});return}stEv(S.player,tag)}catch(e){}}
CO_REMOTE.add('stwalk');
{DOCK_ACT.on(['stwalk'],o=>function(act,arg){if(act!=='stwalk')return o.apply(this,arguments);const P=S.player,t=String(arg||'');dockErr='';
  if(!STWALK.includes(t))return;if(t==='street'&&P.docked!=='col')return;stEv(P,t)},'1079_hotelstreet');}
// the guest's side of each tag (the host's own are counted by 856_wkacts.js's wrappers, which stEv drops on a guest)
{const o=htStreet;htStreet=function(){const r=o.apply(this,arguments);try{if(NET.cl)stWalk('street')}catch(e){}return r}}
{const o=lrUseS;lrUseS=function(s){try{if(NET.cl&&s&&s.tram)stWalk('tram')}catch(e){}return o.apply(this,arguments)}}
{const o=lrFastGo;lrFastGo=function(i){try{const H=LR,P=S.player;if(NET.cl&&H&&H.R&&H.R.owner==='player'&&drRole(H.R,P)==='owner'&&lrFastList(H)[i])stWalk('ownqm')}catch(e){}return o.apply(this,arguments)}}
// ---- the door asks: your ship or the street. It borrows the console menu's panel ('menu': 1 and 2 pick, F or Esc closes) with
// its own buttons; H.doorAsk turns the menu's two picks into the door's.
function htDoorAsk(){const H=HT;if(!H)return;htPanel('menu');H.doorAsk=true;
  const el=htPanelEl('htMenu',`<div class="c-title" style="font-size:19px">The door</div><div class="c-sub" style="margin:4px 0 12px">Where to?</div><div class="act" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn pri" type="button" data-ht="co">Back to your ship <kbd>1</kbd></button><button class="btn pri" type="button" data-ht="news">Hit the street <kbd>2</kbd></button><button class="btn" type="button" data-ht="x">Stay <kbd>F</kbd></button></div><div class="c-sub" style="margin-top:10px">The street drops you at the hotel's door in the colony; its desk brings you back to this room.</div>`);
  el.className='';el.style.cssText='position:absolute;left:50%;top:60%;transform:translate(-50%,-50%);z-index:6;background:rgba(8,10,16,.93);border:1px solid rgba(240,178,74,.55);border-radius:10px;padding:16px 20px;min-width:320px;max-width:92vw;text-align:center'}
{const o=htPanel;htPanel=function(k){const H=HT;if(H&&H.doorAsk){H.doorAsk=false;if(k==='co'){o.call(this,null);htLeave();return}if(k==='news'){o.call(this,null);htStreet();return}}return o.apply(this,arguments)}}
{const o=htUse;htUse=function(){const H=HT;try{if(H&&H.mode==='walk'&&!H.panel&&!H.fastUse){const s=htNear();if(s&&s.id==='door'){htDoorAsk();return}}}catch(e){}return o.apply(this,arguments)}}
{const o=htFastGo;htFastGo=function(i){const H=HT;if(H)H.fastUse=true;try{return o.apply(this,arguments)}finally{if(H)H.fastUse=false}}}
// the door's label says so
try{for(let i=0;i<HT_LAY.length;i++){const d=htPlan(i).st.find(s=>s.id==='door');if(d)d.sub='F: back to your ship, or hit the street'}}catch(e){}
// (Matt, 12 Dec 2026, after the first fix: "Hit the street… it's next to the door but asks if I want to lie down on the bed") the
// room's prompt line knew only the door, the couch and the console, and called anything else "lie down on the bed", so standing
// at the Hit the street spot said that; and the door's line still said only "back to your ship". The two lines now say what F does.
const HT_PR={'F — lie down on the bed':{street:'F — hit the street: out into the colony, at the hotel\'s door'},'F — leave: back to your ship':{door:'F — the door: back to your ship, or hit the street'}};
{const o=htOverlay;htOverlay=function(){const c=octx;let near=null;try{near=htNear()}catch(e){}if(!near||!c||!HT_PR)return o.apply(this,arguments);
  const ft=c.fillText;c.fillText=function(t,x,y){const m=HT_PR[t];if(m&&m[near.id])t=m[near.id];return ft.call(this,t,x,y)};try{return o.apply(this,arguments)}finally{delete c.fillText;if(c.fillText!==ft)c.fillText=ft}}}
