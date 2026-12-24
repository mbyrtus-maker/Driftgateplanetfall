//@src persist/2093_basecvj.js
// ==== Corvette jobs on your own base's board (Matt, 24 Dec 2026: "So corvettes are the most powerful, why does my galaxy have no
// corvette jobs right now?"; persistent test copy only)
// Corvette jobs are written by the power or freeport whose station you are docked at (574_cvjobs.js cvJobPool), so at a player's own
// Depot or Station nobody wrote any, though that board lists every other kind of job. A player's base now shows the corvette jobs
// posted at the nearest station of each power that would hire you, and at the nearest freeport: the very same jobs, with the same ids,
// as on those stations' own boards. They are taken, dropped and paid as before (data and ore are still reported at the issuer's
// stations). A job with a Troop landing is left out: its companies are loaded from the power's warehouse, so you take it there.
function bcjPosts(P){const H=HOP[P.sector]||{},out=[];
  for(const f of[...jobIssuers({owner:'neutral'},P),'neutral']){if(f!=='neutral'&&typeof pilotHostile==='function'&&pilotHostile(P,f))continue;
    const L=Object.keys(S.stations).filter(s=>s!==P.sector&&S.stations[s]&&S.stations[s].owner===f&&H[s]!=null).sort((a,b)=>H[a]-H[b]||(a<b?-1:1));if(L.length)out.push(L[0])}
  return out}
{const o=cvJobOffers;cvJobOffers=function(c,P){if(!c||c.kind!=='station'||c.owner!=='player'||!P||S.unb||S.training)return o.apply(this,arguments);
  const out=[],home=P.sector;
  for(const sid of bcjPosts(P))try{P.sector=sid;out.push(...o({kind:'station',owner:S.stations[sid].owner},P).filter(J=>!J.steps.some(s=>s.k==='troop')))}catch(e){console.error(e)}finally{P.sector=home}
  // the job you are on stays on the board, to read or drop, after the boards turn over
  const cur=P.cls==='corvette'&&cvJ(P);if(cur&&!out.some(J=>J.id===cur.id))out.unshift(cur);
  return out}}
