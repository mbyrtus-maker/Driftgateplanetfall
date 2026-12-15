//@src 1685_fieldregrow.js
// ============================================================ asteroid fields regrow toward their start (Matt, 15 Dec 2026)
// Matt: "it also seems like most of the asteroids are gone now at this stage in the game." On his galaxy server 18 systems
// (every one with a Depot of his) and the three freeports were down to 0 to 7 rocks: his 73 mining crews (dredgers, 7 t a
// minute each) cut about 30,000 t an hour, while the hourly drift from the outer drift (313_bounty.js, 8% of the starting ore,
// about 14,000 t) went mostly to those same fields and was cut at once. The powers' fields stood full (70 rocks, 170,000 t).
// Now fresh rock drifts into each system's fields, every minute, in proportion to how far that field is below its own start
// (s.base0): FRG.k of the shortfall an hour. A field at its start gets nothing; a hard-worked field settles where the crews'
// cut matches the regrowth, never stripped for long. This replaces the hourly drift (RICH.rep 0). Fresh rock is new matter,
// counted into the ledger's starting totals as it arrives, as the hourly drift was. Systems the Brood hold still don't regrow
// (625_biomass.js, user 2 Dec 2026: the grazed fields run dry), nor does the hive. Same in view and out of view: it only adds
// rock to the sector's list.
const FRG={k:1,every:60,rock:[40,90],cap:70,small:150,min:20};
RICH.rep=0;
function frgOres(d){const o={};for(const e of Object.keys(d.ores||{fe:1}))if(oreHere(e,d.id))o[e]=d.ores&&d.ores[e]||1;return o}
function frgAdd(s,k,m){if(s.ast.length<FRG.cap){s.ast.push({id:S.nextId++,...newAstPos(s),ore:{[k]:m},seed:ri(1,1e9),fresh:S.T});return}
  const L=s.ast.filter(a=>!a.comet&&!a.rift&&oreTotal(a)<FRG.small);const a=L.find(x=>x.ore[k])||L[0]||s.ast.find(x=>!x.comet&&!x.rift);
  if(a)inv.add(a.ore,k,m);else s.ast.push({id:S.nextId++,...newAstPos(s),ore:{[k]:m},seed:ri(1,1e9),fresh:S.T})}
function frgTick(dt){const added={},f=1-Math.exp(-FRG.k*dt/3600);
  for(const d of SECTOR_DEFS){if(d.kind==='hive')continue;const s=S.sectors[d.id];if(!s||!s.ast)continue;
    if(typeof BIO!=='undefined'&&BIO.on&&broodHeld(d.id)){s.frgAcc=0;continue}
    if(s.base0===undefined)s.base0=fieldMass(s);const short=s.base0-fieldMass(s);if(short<=0){s.frgAcc=0;continue}
    const W8=frgOres(d);if(!Object.keys(W8).length)continue;
    s.frgAcc=Math.min(short,(s.frgAcc||0)+short*f);
    while(s.frgAcc>=FRG.min){const k=wpick(W8),m=Math.min(Math.floor(s.frgAcc),ri(FRG.rock[0],FRG.rock[1]));frgAdd(s,k,m);s.frgAcc-=m;added[k]=(added[k]||0)+m}}
  for(const e in added)S.ledger0.tot[e]=(S.ledger0.tot[e]||0)+added[e];return added}
{TICK_H.on(null,o=>function(){const x=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training&&S.ledger0){if(S.frgT===undefined)S.frgT=S.T;const dt=S.T-S.frgT;
    if(dt>=FRG.every){S.frgT=S.T;const a=frgTick(Math.min(dt,3600));const H=S.frgH||(S.frgH={t:S.T,n:0});for(const e in a)H.n+=a[e];
      if(S.T-H.t>=3600){if(H.n>0)allFeed(`Fresh rock has drifted in from the outer drift: ${fmt(Math.round(H.n))} t across the worked fields in the last hour.`,'news');S.frgH={t:S.T,n:0}}}}}catch(e){console.error(e)}return x},'1685_fieldregrow');}
