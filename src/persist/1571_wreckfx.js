// ============================================================ Wreck walks on the server: the torch is heard, and the ruins track is the only music (Matt, 14 Dec 2026)
// The persistent test copy only. Matt, in a wreck on the galaxy server: "music defaulted to boarding music not ancient mystery and
// torch isn't making sound".
// - The torch: on the server the cut runs on the server (936_srvruns.js), so the guest's own boarding code, which sounds the torch
//   while it cuts, never ran and the guest heard nothing. The server's snapshot already says whether the torch is cutting
//   (srvCutIn sets B.cut.on); while it is, the guest's screen now sounds the torch as the solo game does (bdSnd('torch') every
//   .13 s, which 1145_robotstep.js turns into Matt's looped welding torch).
// - The music: a wreck or ruin walk plays "Ancient Mystery" (1136_ruinmusic.js). The short boarding clip (691_boarding.js) stood in
//   whenever that track was marked as failed, and the old music code marks a track failed for good on any refused play(), even
//   the harmless AbortError a pause during loading gives, so one hiccup left the boarding clip for the rest of the session.
//   Now: a wreck or ruin walk never plays the boarding clip; a refused play() that is only an interruption or a not-yet-allowed
//   autoplay is tried again rather than marking the track failed; and a mission track that did fail to load is tried again
//   every WFX.retry seconds while you are on that mission.
const WFX={retry:20,snd:.13};
function wfxWalk(){try{const H=LR,M=H&&H.mis;return!!(M&&M.wreck)}catch(e){return false}}
// a refused play(): only a real load failure condemns the track
{const o=musEl;musEl=function(k){const had=!!MZ.el[k],a=o.apply(this,arguments);try{if(!had&&a&&!a._wfx){a._wfx=1;const p0=a.play;
      a.play=function(){const pr=p0.apply(this,arguments);return pr&&pr.catch?pr.catch(e=>{if(e&&(e.name==='AbortError'||e.name==='NotAllowedError'))return;throw e}):pr}}}catch(e){}return a}}
// a mission track that failed to load is tried again while it is wanted
function wfxRetry(){try{if(!AU.on.music||!LR)return;let k=null;for(const[n,,f]of MUS_MIS){let ok=false;try{ok=!!f(LR.mis)}catch(e){}if(ok){k=n;break}}
    if(!k||!MZ.bad[k])return;const t=musNow();if(!MZ.badT)MZ.badT={};if(!MZ.badT[k]){MZ.badT[k]=t;return}if(t-MZ.badT[k]<WFX.retry)return;
    MZ.badT[k]=0;const a=MZ.el[k];if(a){try{a.pause();a.removeAttribute('src');a.load()}catch(e){}delete MZ.el[k]}delete MZ.bad[k]}catch(e){}}
// no boarding clip in a wreck or ruin walk: its own track or nothing
{const o=auFrame;auFrame=function(){let sv;const w=wfxWalk();if(w){wfxRetry();sv=AU.on.bmus;AU.on.bmus=false}
  try{return o.apply(this,arguments)}finally{if(w)AU.on.bmus=sv}}}
// the torch, heard on the guest's screen while the server's cut is on
{const o=bdcMirrorTick;bdcMirrorTick=function(H,dt){const r=o.apply(this,arguments);try{const B=H&&H.bd,c=B&&B.cut;
    if(c&&(c.on||(B.sc&&typeof sctOnLocal==='function'&&sctOnLocal(H,B,c)))&&!B.down){const t=W.t;if(t>(H.wfxT||0)){H.wfxT=t+WFX.snd;const v=B.sc?1:c.x!=null?bdVol(c.x,c.z):1;bdSnd('torch',v)}}}catch(e){lrErr(e)}return r}}
// ---- E on foot in a planet's air (Matt, 14 Dec 2026: "Just a regular boarding action, pressed E and it said that doesn't do
// anything here"). The planet key (442_planetres.js: core samples, probes, rigs; E, the mining key) listens ahead of the on-foot
// keys and took E whenever your ship hung in a planet's air, even while you were on foot inside a boarding, a wreck or a ruin: the
// server answered "Nothing to do here with that key." and the walk never saw E, so there was no peek right. On foot it is the walk's.
{const o=prKey;prKey=function(){if(LR)return false;return o.apply(this,arguments)}}
