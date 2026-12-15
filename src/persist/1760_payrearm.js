// ==== A corvette's Payload Bay rearms at every dock on the galaxy server, and a manned seat keeps firing after a jump (Matt, 15 Dec 2026)
// Matt: "Payload bay is not reloading." Cause: the server rearms a docked guest's Payload Bays every 2 s (cvgRearm, 997_cvgunners.js),
// timed by W.t, but every system keeps its own clock (W.t starts at 0 when the system opens). The timer remembered the clock of the
// system it last fired in; once that system closed (no pilot left in it) or the pilot moved on, a younger system's clock stayed
// below the remembered time for as long as the old system had been open, often hours, and no guest's bay was rearmed. The guest's
// own screen rearms itself at a dock, so the Loadout showed a full bay while the server's gunner still had the empty one.
// The same clock mix-up stopped a manned seat: the server timed a guest's seat shots ('cvsf') against the last shot's W.t, so after
// a jump to a younger system the time since the last shot came out negative and the seat's cooldown grew by hours.
//  - The rearm runs on the page's own clock (every second), whatever system it is in.
//  - A guest's seat cooldown starts fresh when the system's clock is behind its last shot.
const PRA={t:0,ms:1000};
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(NET.host){const t=performance.now();if(t-PRA.t>PRA.ms){PRA.t=t;cvgRearm()}}}catch(err){if(!PRA.err)PRA.err=console.error(err)||1}return r},'1760_payrearm');}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='cvsf'&&NET.host){try{const c=MP.cl[L.peer],pid=c&&c.ready&&c.pid,G=pid&&MP.cvsg&&MP.cvsg[pid];
      if(G){const t=runAs(pid,()=>W?W.t:null);if(t!=null&&(t<G.last||G.sid!==S.pilots[pid].sector)){G.last=t-.05;G.cd=Math.min(G.cd,1)}G.sid=S.pilots[pid].sector}}catch(err){console.error(err)}}
  return o.apply(this,arguments)}}
