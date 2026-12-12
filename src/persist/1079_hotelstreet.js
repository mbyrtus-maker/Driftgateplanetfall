//@src 1079_hotelstreet.js
// ============================================================ the hotel room's way out, and its story step, on the galaxy server (Matt, 12 Dec 2026)
// "Take a hotel room at a colony, then hit the street: I just did that for Act 1 and it doesn't do anything. Also the Hit the
// street option is only on the quick list, you can't do it from the door of the hotel."
//  1. The story counts its on-foot steps with stEv, which only the host keeps (pxLive is false on a guest). On the server every
//     pilot is a guest and the walks run on the guest's own screen, so "hit the street" (Act I), "ride a colony's tram" (Act II)
//     and "use your Depot's quick list" (Act IV) were counted on the guest and thrown away. A guest now tells the server
//     ({t:'act',act:'stwalk'}), which counts it for that pilot as it does for the host.
//  2. The room's door (F) hits the street (see below).
const STWALK=['street','tram','ownqm'];
function stWalk(tag){try{if(!STWALK.includes(tag))return;if(NET.cl){netSend({t:'act',act:'stwalk',arg:tag});return}stEv(S.player,tag)}catch(e){}}
CO_REMOTE.add('stwalk');
{DOCK_ACT.on(['stwalk'],o=>function(act,arg){if(act!=='stwalk')return o.apply(this,arguments);const P=S.player,t=String(arg||'');dockErr='';
  if(!STWALK.includes(t))return;if(t==='street'&&P.docked!=='col')return;stEv(P,t)},'1079_hotelstreet');}
// the guest's side of each tag (the host's own are counted by 856_wkacts.js's wrappers, which stEv drops on a guest)
{const o=htStreet;htStreet=function(){const r=o.apply(this,arguments);try{if(NET.cl)stWalk('street')}catch(e){}return r}}
{const o=lrUseS;lrUseS=function(s){try{if(NET.cl&&s&&s.tram)stWalk('tram')}catch(e){}return o.apply(this,arguments)}}
{const o=lrFastGo;lrFastGo=function(i){try{const H=LR,P=S.player;if(NET.cl&&H&&H.R&&H.R.owner==='player'&&drRole(H.R,P)==='owner'&&lrFastList(H)[i])stWalk('ownqm')}catch(e){}return o.apply(this,arguments)}}
// ---- the door is the way out to the street (Matt, 12 Dec 2026: "Just have the Door allow you to hit the street. You can always
// quick launch back to your ship. Remove the door back to the ship mechanic"). F at the door, or the door on the quick list, hits the
// street; the separate Hit the street spot is gone. Q (the room's own key) still takes you back to your ship.
{const o=htUse;htUse=function(){const H=HT;try{if(H&&H.mode==='walk'&&!H.panel){const s=htNear();if(s&&s.id==='door'){htStreet();return}}}catch(e){}return o.apply(this,arguments)}}
try{for(let i=0;i<HT_LAY.length;i++){const st=htPlan(i).st,j=st.findIndex(s=>s.id==='street');if(j>=0)st.splice(j,1);const d=st.find(s=>s.id==='door');if(d){d.name='Door';d.sub='hit the street · Q: back to your ship'}}}catch(e){}
HT_FN.door=['The door','hit the street: out into the colony, at the hotel\'s door'];
// (Matt, 12 Dec 2026, after the first fix: "Hit the street… it's next to the door but asks if I want to lie down on the bed") the
// room's prompt line knew only the door, the couch and the console, and called anything else "lie down on the bed", so standing
// at the Hit the street spot said that; and the door's line still said only "back to your ship". The two lines now say what F does.
const HT_PR={'F — leave: back to your ship':{door:'F — hit the street: out into the colony (Q takes you back to your ship)'}};
{const o=htOverlay;htOverlay=function(){const c=octx;let near=null;try{near=htNear()}catch(e){}if(!near||!c||!HT_PR)return o.apply(this,arguments);
  const ft=c.fillText;c.fillText=function(t,x,y){const m=HT_PR[t];if(m&&m[near.id])t=m[near.id];return ft.call(this,t,x,y)};try{return o.apply(this,arguments)}finally{delete c.fillText;if(c.fillText!==ft)c.fillText=ft}}}
{const o=htEnter;htEnter=function(){const had=!!HT,r=o.apply(this,arguments);try{if(!had&&HT&&!r)flash('Your room. W A S D walk, the mouse looks (click to capture it), F uses what you stand at. The door hits the street; Q brings the dock menu back.')}catch(e){}return r}}
