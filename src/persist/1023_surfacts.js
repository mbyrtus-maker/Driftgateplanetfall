//@src persist/1023_surfacts.js
// A guest's dock actions at a colony, a rig or a hidden market (Matt, 11 Dec 2026: "Company screen while docked on a colony, for
// the space depot when I go to hire 'You are not docked here anymore' ... I should be able to run my company from any docked
// position"). Persistent galaxy copy only.
// The host's 'act' handler (15_multiplayer_dev.js) only takes a guest docked at a station, a lair or an outpost, and the
// company shortcut (256_mpfix.js) only a guest who is not docked; 448_colonies.js, 442_planetres.js and 466_creep.js count a
// colony, rig or hidden-market pad as docked, so a guest landed there fell between the two and every action was refused: hiring
// for a base from the Company screen, Take aboard for recruits, the colony's store. Here the host runs them for that guest as it
// does at a station (runAs, dockAction, the answer and a sync back), while the place they are landed at still exists. What each
// action allows is dockAction's own rule, as for the host.
function saPlace(P){if(!P)return false;if(P.docked==='col')return!!coById(P.colId);if(P.docked==='rig')return!!prRig(P.rigId);if(P.docked==='hmk')return!!hmOf(P.hmSid);return false}
{const o=hostRecv;hostRecv=function(L,m){try{if(S&&S.glen==='persist'&&m&&m.t==='act'){const c=MP.cl[L.peer],P=c&&c.ready&&S.pilots&&S.pilots[c.pid];
      if(P&&(P.docked==='col'||P.docked==='rig'||P.docked==='hmk')){const pid=c.pid;
        if(!saPlace(P)){send(L,{t:'actr',err:'You are not docked here any more.'});return}
        let err='';const r0=P.route;try{err=runAs(pid,()=>{dockErr='';dockAction(m.act,String(m.arg||''));return dockErr})}catch(x){err='That did not work.';frameErr('guest dock action',x)}
        send(L,P.route!==r0?{t:'actr',err,route:P.route||null}:{t:'actr',err});sendPR(c,false,true);send(L,syncMsg(c));return}}}catch(x){frameErr('guest surface action',x)}
  return o.apply(this,arguments)}}
