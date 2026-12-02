//@src 16zzzzzzzzzzzz_reseed.js
// ============================================================ reseeding from the core outward (user, 1 Dec 2026)
// (1 Dec 2026, superseded in part 2 Dec: see the 50/50 split below) "When things are destroyed their salvage drops there but their ore debris starts reseeding core systems first and then
// moves towards deep space as it reseeds." Only the physical salvage of live wrecks (crates, capital wrecks) stays where a ship
// died. The raw debris of iron, copper, iridium and xenocrystal heads, hop by hop, for the nearest core system: every system
// with a capital station (not the Brood's hive: user, 1 Dec 2026, after the hive fed the Brood). There it joins that system's reseed pool (sector.rsd), which re-forms as ore in the
// rock (where that ore occurs) and drifts outward, a hop at a time, away from the core and toward deep space, reseeding as it
// goes; at the end of the line (no system further out) it re-forms whatever it is. Gold and nuclide keep their own routes (to
// deep space, to the nuclide fields). Nothing is created or lost: debris only moves between pools and into the rock.
// (user, 2 Dec 2026) 50/50: half of a wreck's raw iron, copper, iridium and xenocrystal stays where it fell as ordinary debris (the
// old rule: it re-forms there where the ore occurs, else drifts at random; salvage yards, the Unbound and the surge can take it);
// the other half (sector.din) heads for the nearest capital and reseeds outward from there as above.
const RS={ores:['fe','cu','ir','xc'],split:.5,inK:.5,re:.06,out:.04};
let rsMemo={T:-1,D:null};
function rsCores(){const C=[];for(const id in S.stations){const R=S.stations[id];if(R&&R.kind==='core')C.push(id)}
  if(!C.length)for(const d of SECTOR_DEFS)if(d.kind==='core')C.push(d.id);return C}
function rsMap(){if(rsMemo.T===S.T&&rsMemo.D)return rsMemo.D;const C=rsCores(),D={};for(const d of SECTOR_DEFS){let m=99;for(const c of C)m=Math.min(m,HOP[c][d.id]);D[d.id]=m}rsMemo={T:S.T,D};return D}
function rsDeepH(id){let m=99;for(const x of DEEP)m=Math.min(m,HOP[x][id]);return m}
function rsRock(s,e,m){const c=s.ast.filter(a=>!a.comet&&a.ore[e]&&oreTotal(a)<150);
  if(c.length&&(Math.random()<.7||s.ast.length>60))pick(c).ore[e]+=m;
  else if(s.ast.length>60){const a=pick(s.ast.filter(a=>!a.comet))||s.ast[0];inv.add(a.ore,e,m)}
  else s.ast.push({id:S.nextId++,...newAstPos(s),ore:{[e]:m},seed:ri(1,1e9)})}
// a wreck's raws: the split share of the four ores goes on toward the capitals
{const o=toDebris;toDebris=function(s,ob){const b={};for(const e of RS.ores)b[e]=s.debris[e]||0;const r=o.apply(this,arguments);
  try{for(const e of RS.ores){const add=(s.debris[e]||0)-b[e];if(add<=0)continue;const m=Math.floor(add*RS.split);if(m<=0)continue;s.debris[e]-=m;const P=s.din||(s.din={});P[e]=(P[e]||0)+m}}catch(e){console.error(e)}return r}}
// regrow: ordinary debris by the old rule; the reseed pool re-forms here where the ore occurs (anything, at the end of the line).
// (user, 2 Dec 2026) a system the Brood hold doesn't re-form at all: the grazed fields run dry (16zzzzzzzzzzzzz_biomass.js)
{const o=regrow;regrow=function(s){if(typeof BIO!=='undefined'&&BIO.on&&broodHeld(s.id))return;o.apply(this,arguments);
  const P=s.rsd;if(!P)return;const D=rsMap(),end=!NEIGH[s.id].some(n=>D[n]>D[s.id]);
  for(const e of RS.ores){const p=P[e]||0;if(p<=0)continue;if(!oreHere(e,s.id)&&!end)continue;const m=Math.min(p,Math.max(1,Math.ceil(p*RS.re)));P[e]=p-m;rsRock(s,e,m)}}}
// diffuse: the capital-bound share moves toward the nearest capital and joins its reseed pool; the pool drifts outward toward deep
// space; ordinary debris drifts by the old rule
{const o=diffuse;diffuse=function(){const D=rsMap(),mv=[],mo=[];
  for(const id in S.sectors){const s=S.sectors[id],I=s.din;
    if(I)for(const e of RS.ores){const m=I[e]||0;if(m<=0)continue;
      if(D[id]===0){I[e]=0;const P=s.rsd||(s.rsd={});P[e]=(P[e]||0)+m;continue}
      const nb=NEIGH[id].filter(n=>D[n]<D[id]);if(nb.length)mv.push([id,pick(nb),e,Math.min(m,Math.max(1,Math.ceil(m*RS.inK)))])}
    const P=s.rsd;if(!P)continue;const ob=NEIGH[id].filter(n=>D[n]>D[id]);if(!ob.length)continue;
    const bh=Math.min(...ob.map(rsDeepH)),to=ob.filter(n=>rsDeepH(n)===bh);
    for(const e of RS.ores){const p=P[e]||0,m=Math.floor(p*RS.out);if(m>0)mo.push([id,pick(to),e,m])}}
  for(const[a,b,e,m]of mv){S.sectors[a].din[e]-=m;const I=S.sectors[b].din||(S.sectors[b].din={});I[e]=(I[e]||0)+m}
  for(const[a,b,e,m]of mo){S.sectors[a].rsd[e]-=m;const P=S.sectors[b].rsd||(S.sectors[b].rsd={});P[e]=(P[e]||0)+m}
  return o.apply(this,arguments)}}
