// ==== The forge systems open without their outposts (Matt, 12 Dec 2026: "net hello TypeError: Cannot read properties of undefined
// (reading 'owner')", can't join the server; persistent test copy only)
// 1061_noforges.js took the forge outposts out of Kestrel Drift, Cinder Reach and The Shoal, but those systems are still 'contested'
// in DEF, and the base popWants (08_world.js) reads the system's outpost owner without a check. So opening one of them (a pilot
// joining or jumping in, or landed at a colony there, as Smaggler was at Cindermoss Hold) threw, and the join failed.
// While the wish list is drawn up, a system of the outpost kinds with no outpost lends popWants an empty stand-in with no owner
// (no goods, never saved: it is removed before the call returns), so every layer runs as for an unowned outpost.
const NFW={id:'__nfw'};
{const o=popWants;popWants=function(){let lent=false;try{const d=W&&DEF[W.sid],oid=W&&OUT_BY_SECTOR[W.sid];
  if(d&&!d.home&&(d.kind==='contested'||d.kind==='hub'||d.kind==='den')&&!(oid&&S.outposts&&S.outposts[oid])){
    OUT_BY_SECTOR[W.sid]=NFW.id;S.outposts[NFW.id]={owner:null,sector:W.sid,stock:{},fort:{}};lent=true}}catch(e){}
  try{return o.apply(this,arguments)}finally{if(lent){delete S.outposts[NFW.id];delete OUT_BY_SECTOR[W.sid]}}}}
