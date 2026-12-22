// ==== A manned Weapons or Payload Bay seat no longer loses shots on the galaxy server (Matt, 22 Dec 2026; persistent test copy only)
// Matt, asked whether to look into the corvette's flak seat: "yes". From the seat, a guest's screen plays the shot and the server
// fires the real shell once its own cooldown for the seat agrees. That cooldown went wrong for the slow guns (flak 2 s, main
// battery 7 s, the Payload Bay's loads), so the pilot saw and heard a shot that was never fired:
//  - The second shot after first taking a seat, and the first after every jump: 1766_payrearm.js starts the cooldown afresh when
//    the seat's record has no system yet or another one, which put a second back on a gun that was ready.
//  - One record served all three sockets: a main battery's 7 s held up the flak seat you moved to.
// Now each socket keeps its own cooldown, timed by the server page's clock, which no jump or system clock disturbs. The guest's
// screen remembers a socket's cooldown too, so standing up and sitting down again no longer shows a shot the server refuses.
const SCD={};
{const o=hostRecv;hostRecv=function(L,m){if(!(m&&m.t==='cvsf'&&NET.host))return o.apply(this,arguments);let R=null;
  try{const c=MP.cl[L.peer],pid=c&&c.ready&&c.pid,P=pid&&S.pilots[pid],e=pid&&MP.rp[pid],i=m.i|0;
    if(P&&e&&e.alive&&i>=0&&i<3){const w=runAs(pid,()=>W?W.t:null);if(w!=null){const now=performance.now(),A=SCD[pid]||(SCD[pid]=[null,null,null]);R=A[i]||(A[i]={G:{cd:0},at:now-9000});
        R.G.last=w-Math.max(0,now-R.at)/1000;R.G.sid=P.sector;R.at=now;MP.cvsg=MP.cvsg||{};MP.cvsg[pid]=R.G}}}catch(err){console.error(err)}
  return o.apply(this,arguments)}}
{const o=cvSeatFire;cvSeatFire=function(p,G){const r=o.apply(this,arguments);if(NET.cl&&W&&G&&G===W.cvSeat)(W.scdT||(W.scdT=[0,0,0]))[G.i]=W.t+Math.max(0,G.cd);return r}}
{const o=cvSeatTake;cvSeatTake=function(i){const was=W&&W.cvSeat,r=o.apply(this,arguments);if(NET.cl&&W&&W.cvSeat&&W.cvSeat!==was&&W.scdT)W.cvSeat.cd=Math.max(0,(W.scdT[i]||0)-W.t);return r}}
