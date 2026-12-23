//@src persist/2021_hitch.js
// ============================================================ No galaxy copies for pilots (Matt, 23 Dec 2026; persistent galaxy only)
// Matt: "I'm getting some hitching now when playing". Every 15 s the host packed the whole galaxy (1.2 MB in his save) and sent it to
// every pilot, so that one of them could take the galaxy over. On the persistent galaxy nobody does: a guest throws the copy away
// (903_master.js), and server.js saves the galaxy to disk itself every minute. Packing it held the server up for about 55 ms, so every
// ship froze for that long, and each pilot's computer still had to unpack it. The server now only keeps the pilots' records up to
// date at that moment, which the old copy also did (945_pilotrec.js). See "Hitching" in PLANETFALL_DESIGN.md.
const HIT={ck:15,n:0};
{const o=netTick;netTick=function(dt){
  if(MP.server&&NET.host&&MP.ckT-dt<=0){MP.ckT=HIT.ck+dt;HIT.n++;try{pstRecSync()}catch(e){console.error(e)}}
  return o.apply(this,arguments)}}
