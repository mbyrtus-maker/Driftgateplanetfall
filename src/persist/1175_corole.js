//@src persist/1175_corole.js
// Picking a colony's world role from anywhere (Matt, 12 Dec 2026: "Its not letting me pick", at Cindermoss Hold's "Pick a
// role: FARM WORLD / LAB WORLD"). Persistent galaxy copy only.
// The role buttons (505_roles.js) sent 'corole' with only the slot and the role, and the host looked the colony up from the
// pilot's dock (P.colId), so they worked only while landed at that very colony. Everywhere else they did nothing at all:
//  - on the Company screen's Holdings (it listens for data-co, the buttons were data-act), the click went nowhere;
//  - docked at a station (the dock's Holdings tab), the host found no colony and returned without a word;
//  - in flight, a guest's act was refused by the host (only CO_REMOTE actions run for a guest who is not docked).
// Now each button carries its colony's id, works on the Company screen and in the dock, the host runs it for a guest
// wherever they are (as for the host, which can run its company from anywhere), and any refusal is said.
// yours as the Company screen counts it (481_coux.js uxCols)
function crlMine(c,P){return!!c&&c.owner==='player'&&(!c.pid||c.pid===pkeyOf(P))}
// the buttons: add the colony's id, and data-co so the Company screen's click handler sees them too
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{if(c&&h.includes('data-act="corole"'))h=h.replace(/data-act="corole" data-arg="(\d):([a-z]+)"/g,`data-act="corole" data-co="corole" data-arg="$1:$2:${c.id}"`)}catch(e){console.error(e)}return h}}
// the host: slot:role:colonyId (the old slot:role still means the colony you are landed at)
{DOCK_ACT.on(['corole'],o=>function(act,arg){if(act!=='corole')return o.apply(this,arguments);const P=S.player,[s,r,id]=String(arg).split(':');
  const c=id!=null&&id!==''?coById(+id):(P.docked==='col'?coById(P.colId):null);
  if(!c){dockErr='That colony is gone.';return}if(!crlMine(c,P)){dockErr=`${c.name} isn't yours to set.`;return}
  dockErr=roleSet(c,r,+s)||'That is already its role.';return},'1175_corole');}
// a guest's role pick runs wherever the guest is, like the other company orders
CO_REMOTE.add('corole');
// the Company screen
{const o=coClick;coClick=function(act,arg){if(act==='corole'){if(NET.cl){netSend({t:'act',act,arg});coErr='Working…';renderCompany();return}
  dockErr='';dockAction(act,arg);coErr=dockErr;renderCompany();return}return o.apply(this,arguments)}}
