// ==== Taking a corvette job on the galaxy server (Matt, 15 Dec 2026: "That job is gone: the board has changed." on Take the job,
// a Black-market contract at a freeport; persistent test copy only)
// The Jobs board a guest sees is drawn on the guest's own screen from its own copy of the galaxy (574_cvjobs.js cvJobOffers), and
// it files each offer in CVJ_OFF there. Take the job goes to the server as an action, and the server looks the id up in its own
// CVJ_OFF, which is filled only when the server itself works out that station's offers. After a restart (every new build) or
// before the server has drawn that station's board for anyone, the server had nothing, so every corvette job was "gone".
// Now the server works out the docked pilot's offers itself when a take names one it hasn't seen (the offers are the same on both
// sides: the station, the system and the 10-minute slot set them). A take that still matches nothing is a job from a board that
// has since turned over: the message says so.
{DOCK_ACT.on(['cvjtake'],o=>function(act,arg){try{const P=S&&S.player;
  if(act==='cvjtake'&&P&&P.docked==='station'&&!S.unb&&!S.training&&!CVJ_OFF[arg]&&!cvJ(P)){const c=dockCtx();if(c&&c.kind==='station')cvJobOffers(c,P);
    if(!CVJ_OFF[arg]){const m=/^cvj:[^:]+:[^:]+:(\d+):/.exec(String(arg||'')),slot=Math.floor(S.T/CVJ.slot);
      if(m&&+m[1]!==slot){dockErr='The board has turned over since you opened it (it changes every 10 minutes): pick from the new list.';return}}}}catch(e){console.error(e)}
  return o.apply(this,arguments)},'1748_cvjtake');}
