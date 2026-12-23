//@src persist/2012_ecstory.js
// ============================================================ the economy ships' storyline steps (Matt, 23 Dec 2026; persistent galaxy only)
// Every new pilot-facing feature gets a step in the act where a pilot first meets it (CLAUDE.md): the Salvage ship (Contractor
// Rating 5, 22,000 cr) in Act III beside the wrecks, the Mining barge (Pilot level 9) in Act IV with the company, the Bulk Freighter
// (level 10) in Act V. All three count on the server.
{const o=hDock;hDock=function(c){const P=c&&S.pilots[c.pid],r=o.apply(this,arguments);try{if(P&&P.docked==='station'&&P.cls==='bulkfr'&&invMass(P.cargo)>=400)stEv(P,'bulkrun')}catch(e){console.error(e)}return r}}
{const o=finishDock;finishDock=function(){const r=o.apply(this,arguments);try{const P=S.player;if(!NET.cl&&P&&P.docked==='station'&&P.cls==='bulkfr'&&invMass(P.cargo)>=400)stEv(P,'bulkrun')}catch(e){console.error(e)}return r}}
try{const add=(n,s)=>{const A=ACTS.find(a=>a.n===n);if(A&&!A.steps.some(x=>x[0]===s[0]))A.steps.push(s)};
  add(3,['iii_salv','Strip a wreck to nothing with a Salvage ship (or a corvette\'s Salvage Bay)',600,P=>((P.svN||{}).clean||0)>=1]);
  add(4,['iv_barge','Fly a Mining barge and have its cargo drones deliver 80 t',800,P=>((P.mb||{}).del||0)>=80?true:[Math.floor((P.mb||{}).del||0),80]]);
  add(5,['v_bulk','Bring 400 t into a station in one trip in a Bulk Freighter',900,P=>stCt(P,'bulkrun')>=1])}catch(e){console.error(e)}
Object.assign(A2_HOW,{
  iii_salv:P=>[`Buy a Salvage ship at a station's yard (${fmt(hullPrice('salvor'))} cr, Contractor Rating ${ECX.k.salvor.rating}), or fit a corvette with a Salvage Bay. Target a wreck, come within range and hold ${kb('mine')}: the laser cuts it and the beams pull in the pieces around it. Wrecks last 30 minutes and miners can't cut them.`,P.cls==='salvor'?'You are flying a Salvage ship.':''],
  iv_barge:P=>[`Buy a Mining barge at a station's yard (${fmt(hullPrice('mbarge'))} cr, Pilot level ${ECX.k.mbarge.plv}). Stop it by a rock field, below 30 m/s: its mining drones go to work. Press ${kb('cvcon')} to pick the ore and where the cargo drones deliver: the nearest friendly base here, or one jump away.`,P.mb&&P.mb.del?`Delivered so far: ${fmt(Math.floor(P.mb.del))} t.`:''],
  v_bulk:P=>[`Buy a Bulk Freighter at a station's yard (${fmt(hullPrice('bulkfr'))} cr, Pilot level ${ECX.k.bulkfr.plv}). It holds 1,000 t. Load it at one station and dock at another with 400 t or more aboard. It has no guns: its four guard drones do the fighting, and it can be boarded, so take an escort where the Unbound fly.`,P.cls==='bulkfr'?`In the hold: ${fmt(Math.floor(invMass(P.cargo)))} t.`:'']});
