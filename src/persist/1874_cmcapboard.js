//@src persist/1874_cmcapboard.js
// ============================================================ a company's Officers board and fly its capital ships (Matt, 21 Dec 2026)
// "Also he can't board company Capital ships." Persistent test copy only; builds on 1112_comembers.js and 1115_coofficers.js.
// The server's boarding check (hBridge, 15_multiplayer_dev.js) let a pilot aboard only their own capital ship, or one of their sworn
// power's (or a fellow sworn pilot's): a company Officer close up to the company's Escort, Destroyer or Carrier was refused ("You can
// only board your own capital ship, close up."), and their own screen offered no boarding at all (fBoard knew only your own and your sworn power's ships).
// Now a member of Officer rank or up is offered the boarding and boards any of the company's capital ships, on the same distance rule, and aboard uses its
// consoles as the owner does (any station not handed to another pilot: crewCan). Fleet command, building and the owner's own
// hand-overs stay as they were. Nothing in S changes but who is aboard; no goods move, the ledger is untouched.
function ccbOK(t,pid){try{return!!(t&&t.owner&&pid&&t.owner!==pid&&CMON()&&cmoOK(t.owner,pid))}catch(e){return false}}
{const o=hBridge;hBridge=function(c,m){try{const pid=c&&c.pid,P=pid&&S.pilots[pid],t=(S.frigates||[]).find(x=>x.id===m.id);
    if(P&&ccbOK(t,pid)){const e=MP.rp[pid],F=t.sector===P.sector?frigEnt(t):null;if(!e||!F||d3(e,F)>F.st.radius*1.25+700){send(c.L,{t:'nobridge'});return}
      despawnRP(pid,true);P.docked='bridge';P.bridgeId=t.id;P.limpetUsed=false;P.bslot=(+m.slot|0)&3;P.vx=P.vy=P.vz=0;delete MP.inp[pid];netRoster();
      try{cmLog(cmCo(t.owner),`${cmName(pid)} (${CM_RANK[cmRankIn(t.owner,pid)].n}) boarded ${t.name||'a capital ship'}`);cmBroadcast()}catch(x){}return}}catch(e){console.error(e)}
  return o.apply(this,arguments)}}
// (the Officer's screen) the company's capital ships count as boardable, so "Board" shows close up (fBoard: myFrigNear)
{const o=fBoard;fBoard=function(t){try{if(t&&t.owner&&NET.cl&&ccbOK(t,cmMe()))return true}catch(e){console.error(e)}return o.apply(this,arguments)}}
{const o=crewCan;crewCan=function(t,pid,a){try{if(ccbOK(t,pid)){const st=crewStn(a),C=t.crew||{};return!(st&&C[st]&&C[st]!==pid)}}catch(e){console.error(e)}return o.apply(this,arguments)}}
