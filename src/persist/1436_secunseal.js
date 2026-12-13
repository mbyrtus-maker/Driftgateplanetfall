// ==== The security console unseals the doors (Matt, 13 Dec 2026: "the security console when disabled doesn't unseal the
// doors. I had to cut through all of them."; persistent test copy only)
// An alarm (a failed hack, a robot, a tripwire) seals every door still shut (bdAlarm), and a sealed door is torch-only. Hacking
// the security console shut the robots down and silenced the alarm, but left every sealed door sealed ("sealed doors stay
// sealed", 691_boarding.js), so in a wreck or ruin walk you cut through every door after it. Now when the console goes down
// each door the alarm sealed is unsealed: back to the lock it had (hack it, use the key, or the bulkhead opens when its
// compartment is clear). A hull's lockdown doors (g.ld, 763_lockdown.js) are left to the lockdown's own end, which the silenced
// alarm already brings and which puts each door back as it was. On the galaxy server the hack is worked by the server's copy
// of the run, so the unsealed doors reach the pilot's screen with the next snapshot.
{const o=bdHackKey;bdHackKey=function(H){const was=!!(H&&H.secDone);const r=o.apply(this,arguments);
  try{if(H&&H.secDone&&!was&&H.gates&&H.bd){let n=0;for(const id in H.gates){const g=H.gates[id];if(g.sealed&&!g.open&&!g.ld){g.sealed=false;n++}}
      if(n){H.Pl&&(H.Pl._nav=null);bdSay(H.bd,`Security console: ${bdRobots(H.bd).length||H.bd.foes.some(f=>f.k==='robot')?'the robots shut down, ':''}alarm silenced, ${n} sealed door${n>1?'s':''} unsealed`)}}}catch(e){lrErr(e)}return r}}
