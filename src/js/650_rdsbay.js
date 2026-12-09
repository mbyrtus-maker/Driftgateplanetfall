//@src 650_rdsbay.js
// ============================================================ a hangar bay on each maker's R&D station (Planetfall, 9 Dec 2026)
// The user: "The corporate stations will need the hangar bay treatment instead of just the black block." The R&D station's
// launch bay (the CEO's bay at the tower's foot, tools/rdstation.py) was a dark box with a lit lip. It now carries the same bay
// as the stations, depots, carriers and station works (643_bays.js, 649_bays2.js): a collar round the mouth, the glowing
// translucent field, and a lit hangar behind it seen through the mouth, in the tower's own style (Halcyon, Varkesh, Ostrova,
// or the freeports' plain work bay). Offline, its field and hangar dim like a station's.
// Graphics only. The bay is the model's own CEO's bay, about 6.5 m across, so the maker's security wing (fighters twice that
// size) still launches round the tower as before, not out through it.
// The mouth in tower units [half width, half height] per style, from the recess tools/rdstation.py cuts (corp.ceo_bay w, h)
// (tower units are the model's raw units, RDS.K metres each; the packed points are those over the model's half-extent h)
// sh: a style's mouth moved [down, out] in tower units from the recess, where the hull would cut it off (the user, 9 Dec
// 2026: "The halcyon bay is cut off by the hull": the lens disc's underside overhangs Halcyon's recess)
const RDSB={m:{halcyon:[.25,.12],varkesh:[.25,.11],ostrova:[.21,.11],free:[.25,.15]},sh:{halcyon:[.1,.1]},proud:.4,deep:2.7,zb:.9};
function rdsBayDescs(E){const st=RDS_STYLE(E.m),T=MDL.i['rds_'+st],P=rdsPoints(E.m);if(!T||!P||!P.bay)return null;const key='rds'+st;if(E._bayK===key)return E._bayD;E._bayK=key;
  const k=RDS.K,S0=RDSB.m[st],hw=S0[0]*k,hh=S0[1]*k,n=P.bayDir,l=Math.hypot(n[0],n[1],n[2])||1,N=[n[0]/l,n[1]/l,n[2]/l];
  const sh=RDSB.sh[st]||[0,0],out=RDSB.proud+sh[1]*k,p=[P.bay[0]+N[0]*out,P.bay[1]+N[1]*out-sh[0]*k,P.bay[2]+N[2]*out];return E._bayD=[bayMk(p,N,[0,1,0],hw,hh,hw*RDSB.deep,st,hw*RDSB.zb)]}
{const o=bayDescs;bayDescs=function(E){if(E&&E.type==='rds'&&MDL.ready&&MAKERS[E.m])return rdsBayDescs(E);return o.apply(this,arguments)}}
// drawn with the other bays: the R&D stations in the system in view
{const o=bayHosts;bayHosts=function(){const L=o.apply(this,arguments);try{if(W&&MDL.ready)for(const e of W.ents)if(e.type==='rds'&&MAKERS[e.m]){e.bayOff=!!e.offline;L.push(e)}}catch(e){if(!rdsBayDescs.err){rdsBayDescs.err=1;console.error(e)}}return L}}
