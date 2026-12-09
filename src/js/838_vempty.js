// ============================================================ a cracked vault stays empty until its next payday (9 Dec 2026; Opus)
// The user (9 Dec 2026), asked whether a cracked vault should stay empty for a while: "Empty until its next payday". Without it a
// pilot could crack the same Depot vault every ten minutes. Design: PLANETFALL_DESIGN.md "Walk-around tuning, round 1".
//   EMPTIED  a station's vault (heists) or a colony's treasury vault (colony service doors), once cracked, gives nothing until a
//            payday hour of that place begins after the crack (MOR.pay: a seeded hour per place, 18% of hours, so about 5.5 h on
//            average). A colony's payday is seeded the same way on its own key ('col'+id); it refills the vault but gives no
//            bonus (paydays' 2.5x is the stations' heist rule). The door says so, and going in for the vault is refused.
//   CAUGHT   everything taken goes back to the treasury, so the vault is full again (the mark is cleared).
// S.hsEmpty[key] = the game time of the crack (key: a station's sid, or 'col'+colony id). Saved with the galaxy.
const VEM={look:72};
function vemPaydayK(k,h){return wkRng('pay|'+k+'|'+h)()<MOR.pay.p}
function vemEmpty(k){const E=S.hsEmpty&&S.hsEmpty[k];if(E===undefined)return false;const h0=Math.floor(E/MOR.pay.per),h1=Math.floor(S.T/MOR.pay.per);
  for(let h=h0+1;h<=Math.min(h1,h0+VEM.look);h++)if(vemPaydayK(k,h)){delete S.hsEmpty[k];return false}
  if(h1>h0+VEM.look){delete S.hsEmpty[k];return false}return true}
function vemMark(k){S.hsEmpty=S.hsEmpty||{};S.hsEmpty[k]=S.T}
function vemClear(k){if(S.hsEmpty)delete S.hsEmpty[k]}
const VEM_TXT='cracked lately: empty until its next payday';
// ---- a station's vault
{const o=hsVaultCut;hsVaultCut=function(R){if(R&&vemEmpty(R.sid))return 0;return o.apply(this,arguments)}}
{const o=hsEnter;hsEnter=function(R,what){if(what==='vault'&&R&&vemEmpty(R.sid))return`The vault at ${R.name} was ${VEM_TXT}.`;return o.apply(this,arguments)}}
{const o=hsCrack;hsCrack=function(H){const r=o.apply(this,arguments);try{const Y=H&&H.mis&&H.mis.hs;if(Y&&Y.what==='vault'&&Y.took&&Y.took.cr>0)vemMark(Y.sid)}catch(e){lrErr(e)}return r}}
{const o=hsDone;hsDone=function(ob,M){const r=o.apply(this,arguments);try{if(ob&&ob.res==='down'&&M&&M.hs&&M.hs.what==='vault')vemClear(M.hs.sid)}catch(e){lrErr(e)}return r}}
{const o=sabDoorHtml;sabDoorHtml=function(H){const h=o.apply(this,arguments);try{if(H&&H.R&&vemEmpty(H.R.sid))return h.replace(/\b0 cr from [^<]*?'s treasury/,VEM_TXT)}catch(e){}return h}}
// ---- a colony's treasury vault
{const o=csVaultCut;csVaultCut=function(c){if(c&&vemEmpty('col'+c.id))return 0;return o.apply(this,arguments)}}
{const o=csApply;csApply=function(what,c,P){const had=what==='cvault'&&c?csVaultCut(c):0;const r=o.apply(this,arguments);try{if(had>0)vemMark('col'+c.id)}catch(e){lrErr(e)}return r}}
{const o=csDone;csDone=function(ob,M){const r=o.apply(this,arguments);try{if(ob&&ob.res==='down'&&M&&M.sab&&M.sab.what==='cvault'&&M.sab.col!==undefined)vemClear('col'+M.sab.col)}catch(e){lrErr(e)}return r}}
// ---- the playtest menu: a jump always finds the vaults full (a jump is a fresh start, not a second visit)
{const o=ptJump;ptJump=function(){if(S&&S.hsEmpty)S.hsEmpty={};return o.apply(this,arguments)}}
