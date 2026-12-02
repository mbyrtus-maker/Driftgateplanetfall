//@src 16zzzzzzzzzzzz_reseed.js
// ============================================================ reseeding from the core outward (user, 1 Dec 2026)
// "When things are destroyed their salvage drops there but their ore debris starts reseeding core systems first and then
// moves towards deep space as it reseeds." Only the physical salvage of live wrecks (crates, capital wrecks) stays where a ship
// died. The raw debris of iron, copper, iridium and xenocrystal heads, hop by hop, for the nearest core system: every system
// with a capital station (not the Brood's hive: user, 1 Dec 2026, after the hive fed the Brood). There it joins that system's reseed pool (sector.rsd), which re-forms as ore in the
// rock (where that ore occurs) and drifts outward, a hop at a time, away from the core and toward deep space, reseeding as it
// goes; at the end of the line (no system further out) it re-forms whatever it is. Gold and nuclide keep their own routes (to
// deep space, to the nuclide fields). Nothing is created or lost: debris only moves between pools and into the rock.
const RS={ores:['fe','cu','ir','xc'],inK:.5,re:.06,out:.04};
let rsMemo={T:-1,D:null};
function rsCores(){const C=[];for(const id in S.stations){const R=S.stations[id];if(R&&R.kind==='core')C.push(id)}
  if(!C.length)for(const d of SECTOR_DEFS)if(d.kind==='core')C.push(d.id);return C}
function rsMap(){if(rsMemo.T===S.T&&rsMemo.D)return rsMemo.D;const C=rsCores(),D={};for(const d of SECTOR_DEFS){let m=99;for(const c of C)m=Math.min(m,HOP[c][d.id]);D[d.id]=m}rsMemo={T:S.T,D};return D}
function rsDeepH(id){let m=99;for(const x of DEEP)m=Math.min(m,HOP[x][id]);return m}
function rsHold(s){const h={};for(const e of RS.ores){h[e]=s.debris[e]||0;s.debris[e]=0}return h}
function rsBack(s,h){for(const e of RS.ores)s.debris[e]=(s.debris[e]||0)+h[e]}
function rsRock(s,e,m){const c=s.ast.filter(a=>!a.comet&&a.ore[e]&&oreTotal(a)<150);
  if(c.length&&(Math.random()<.7||s.ast.length>60))pick(c).ore[e]+=m;
  else if(s.ast.length>60){const a=pick(s.ast.filter(a=>!a.comet))||s.ast[0];inv.add(a.ore,e,m)}
  else s.ast.push({id:S.nextId++,...newAstPos(s),ore:{[e]:m},seed:ri(1,1e9)})}
// regrow: the old rule for every other ore; the reseed pool re-forms here where the ore occurs (anything, at the end of the line)
// (user, 2 Dec 2026) a system the Brood hold doesn't re-form at all: the grazed fields run dry (16zzzzzzzzzzzzz_biomass.js)
{const o=regrow;regrow=function(s){if(typeof BIO!=='undefined'&&BIO.on&&broodHeld(s.id))return;const h=rsHold(s);try{o.apply(this,arguments)}finally{rsBack(s,h)}
  const P=s.rsd;if(!P)return;const D=rsMap(),end=!NEIGH[s.id].some(n=>D[n]>D[s.id]);
  for(const e of RS.ores){const p=P[e]||0;if(p<=0)continue;if(!oreHere(e,s.id)&&!end)continue;const m=Math.min(p,Math.max(1,Math.ceil(p*RS.re)));P[e]=p-m;rsRock(s,e,m)}}}
// diffuse: raw debris moves toward the nearest core and joins its reseed pool there; the pool drifts outward toward deep space
{const o=diffuse;diffuse=function(){const D=rsMap(),mv=[],mo=[];
  for(const id in S.sectors){const s=S.sectors[id];
    for(const e of RS.ores){const m=s.debris[e]||0;if(m<=0)continue;
      if(D[id]===0){s.debris[e]=0;const P=s.rsd||(s.rsd={});P[e]=(P[e]||0)+m;continue}
      const nb=NEIGH[id].filter(n=>D[n]<D[id]);if(nb.length)mv.push([id,pick(nb),e,Math.min(m,Math.max(1,Math.ceil(m*RS.inK)))])}
    const P=s.rsd;if(!P)continue;const ob=NEIGH[id].filter(n=>D[n]>D[id]);if(!ob.length)continue;
    const bh=Math.min(...ob.map(rsDeepH)),to=ob.filter(n=>rsDeepH(n)===bh);
    for(const e of RS.ores){const p=P[e]||0,m=Math.floor(p*RS.out);if(m>0)mo.push([id,pick(to),e,m])}}
  for(const[a,b,e,m]of mv){S.sectors[a].debris[e]-=m;S.sectors[b].debris[e]=(S.sectors[b].debris[e]||0)+m}
  for(const[a,b,e,m]of mo){S.sectors[a].rsd[e]-=m;const P=S.sectors[b].rsd||(S.sectors[b].rsd={});P[e]=(P[e]||0)+m}
  const H={};for(const id in S.sectors)H[id]=rsHold(S.sectors[id]);try{return o.apply(this,arguments)}finally{for(const id in S.sectors)rsBack(S.sectors[id],H[id])}}}
