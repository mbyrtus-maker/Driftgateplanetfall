// "Resetting pilot did not clear the pilot. Upon entering again, he received that pilot already exists in that galaxy" (Matt,
// 20 Dec 2026). Reset pilot retires the old pilot (903_master.js: kept in the galaxy, offline for good, its device given a new
// pilot id), but the retired pilot kept its callsign, and hostRecv's callsign check (15_multiplayer_dev.js) counts every pilot
// in the galaxy, retired ones too, so the new pilot joining under the same callsign was refused as "already taken".
// Now a retired pilot gives its callsign up: when someone joins under it, the retired pilot (and its server record) is renamed
// "<callsign> (reset)", so it still reads as the old pilot on anything it owns, and the join goes ahead.
// Found with it: the admin commands found a pilot by callsign from the first server record with that name, which after a reset
// could be the old, already reset record, so a second Reset pilot (or kick, ban, Pilot level +1) hit the old pilot and left the
// new one alone. Callsigns now resolve to the online pilot, then a live pilot, then a record that was never reset.
function rnmFree(name,pid){const k=String(name||'').toLowerCase();if(!k||!S||!S.pilots)return 0;const R=PERSIST.srv;let n=0;
  const used=nm=>Object.values(S.pilots).some(P=>P&&String(P.name||'').toLowerCase()===nm.toLowerCase());
  for(const id in S.pilots){const P=S.pilots[id];if(id===pid||!P||!P.retired||String(P.name||'').toLowerCase()!==k)continue;
    let nm=`${P.name} (reset)`,i=2;while(used(nm))nm=`${P.name} (reset ${i++})`;P.name=nm;if(R&&R.rec[id])R.rec[id].name=nm;n++}
  return n}
{const o=hostRecv;hostRecv=function(L,m){
  if(MP.server&&m&&m.t==='hello'){const pid=String(m.pid||'').slice(0,24),me=S&&S.pilots&&S.pilots[pid];
    // only for a pilot that may join: not the retired pilot itself, nor a banned one
    if(!(me&&me.retired)&&!(PERSIST.srv&&PERSIST.srv.ban[pid])){try{rnmFree(String(m.name||'Pilot').slice(0,16),pid)}catch(e){}}}
  return o.apply(this,arguments)}}
{const o=pstFind;pstFind=function(name){const k=String(name||'').toLowerCase(),R=PERSIST.srv;
  const c=Object.values(MP.cl).find(c=>String(c.name).toLowerCase()===k);if(c)return{c,pid:c.pid};
  const live=Object.keys(S&&S.pilots||{}).find(id=>{const P=S.pilots[id];return P&&!P.retired&&String(P.name||'').toLowerCase()===k});
  if(live)return{c:null,pid:live};
  const rec=Object.entries(R.rec).find(([id,r])=>!r.reset&&!(S&&S.pilots&&S.pilots[id]&&S.pilots[id].retired)&&String(r.name).toLowerCase()===k);
  if(rec)return{c:null,pid:rec[0]};
  return o.apply(this,arguments)}}
