// ============================================================ Saves never crash on a ship whose home store is gone (Matt, 13 Dec 2026; persistent galaxy only)
// Matt: "Did the server not save.... I did a ton of stuff". From 5:37 PM PT on 12 Dec the server's save failed most minutes with
// "Cannot read properties of undefined (reading 'fe')": serialize (14_save_start_legend_training.js) puts every live NPC ship's
// load back into its home store with holderIn(c,e.home)||c.econ.stock[e.side], and a ship of a pilot's own side (side 'player',
// or a declared faction such as 'freehold') whose home was gone (a carrier sortie that had ended, a capital that died) found
// neither: there is no econ.stock for a pilot's side. The save threw, the 5:53 PM restart onto a new build could not save first,
// and it reloaded the 5:45 PM save (about nine minutes of Matt's play lost). The same lookup crashed the simulation tick.
// Now, before every save and every strategic tick, any NPC ship with no reachable home store is re-homed: to its owning pilot's
// vault when the ship (or its side) names one pilot, else to its side's faction store (sideNorm), else the neutral store. The
// goods still go to a real store, so the ledger stays exact. A new holder path 'pvault:<pid>' reaches a pilot's vault.
{const o=holderIn;holderIn=function(st,path){if(typeof path==='string'&&path.startsWith('pvault:')){const P=st.pilots&&st.pilots[path.slice(7)];return P?(P.vault=P.vault||{}):(st.econ.stock.neutral||st.econ.stock.pirate)}return o.apply(this,arguments)}}
function ssOwner(e){
  const ps=(S&&S.pilots)||{},id=e.owner||e.pid||e.pilot;if(id&&ps[id])return id;
  if(e.side&&e.side!=='player'){const m=Object.keys(ps).filter(k=>ps[k]&&ps[k].faction===e.side);if(m.length===1)return m[0]}
  return null}
function ssRehome(){if(!S||typeof WORLDS==='undefined'||!WORLDS)return 0;let n=0;
  for(const w of Object.values(WORLDS)){if(!w||!w.ents)continue;
    for(const e of w.ents){if(!e||!e.npc)continue;let h=null;try{h=holderIn(S,e.home)}catch(x){h=null}
      if(h||S.econ.stock[e.side])continue;
      const pid=ssOwner(e);let sd=null;try{sd=sideNorm(e.side)}catch(x){}
      const old=e.home;e.home=pid?'pvault:'+pid:'stock:'+(sd&&S.econ.stock[sd]?sd:'neutral');n++;
      try{console.warn('[savesafe] re-homed '+(e.cls||'ship')+' of side '+e.side+' from '+old+' to '+e.home)}catch(x){}}}
  return n}
{const o=serialize;serialize=function(){try{ssRehome()}catch(e){console.error(e)}return o.apply(this,arguments)}}
TICK_H.on(null,o=>function(){try{ssRehome()}catch(e){console.error(e)}return o.apply(this,arguments)},'1352_savesafe');
