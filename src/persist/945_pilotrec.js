// ---------------------------------------------------------------- pilot records outlive the galaxy (the user, 9 Dec 2026)
// "When a galaxy is reset, it should not reset pilot records. Those should remain separate." pilots.json already kept each
// pilot's token, Legend, bans and developer flag through a galaxy reset; their Pilot level, XP, tokens, perks and achievements
// (P.px) lived only in the galaxy save, so a reset lost them. Now every save copies each pilot's px into their server record
// (PERSIST.srv.rec[pid].px, saved in pilots.json), and a pilot's first join in a new galaxy starts from it (903_master's
// newpilot). Only Reset pilot / Reset all pilots start a pilot over (a new pilot id, so a new record).
function pstRecSync(){if(!MP.server||!S||!S.pilots)return;const R=PERSIST.srv.rec;
  for(const pid in S.pilots){const P=S.pilots[pid];if(!P||P.retired||pid===NET.me||!R[pid]||!P.px)continue;try{R[pid].px=pxClean(P.px);const n=legAchPts(R[pid].px);R[pid].leg={lvl:legLevel(n),pts:n}}catch(e){}}}
{const o=hostSave;hostSave=function(){try{pstRecSync()}catch(e){console.error(e)}return o.apply(this,arguments)}}
