// ============================================================ A Station's Hangar building gets a docking bay's door (Matt, 12 Dec 2026; persistent galaxy only)
// Matt, of the long pale hall with a dark apron under its mouth on his Station: "what is that building supposed to be? And if
// its a hangar, then it should have the bay treatment, translucent shield etc." It is the Hangar you build on a Station
// hardpoint (by_hangar, tools/previews/stations.py hangar(): a half-drum roof over a long box, its mouth in the outward end
// above the apron). Its mouth was only a dark recess with a lit lip. Now it carries the same bay as the station's docking
// ports and the Fighter hangar works (643_bays.js, 649_bays2.js): a collar round the mouth, the translucent glowing field
// across it, and the lit hangar seen through it, in the base's own bay style. Graphics only: nothing docks or launches here
// (the station's own bays still take docking), and the door dims with the station's like the others when the base is offline.
//   HPB.m  the mouth in the building's own model units (centre, half-width, half-height), as the model puts it;
//          HPB.d how deep the hangar behind it is drawn, HPB.zb how far the collar's skirt runs back
//          (1295_hangarbld.js rebuilds the building and sets these to the recess in its gateway)
const HPB={m:[0,-.05,3.33],w:.75,h:.35,d:2.2,zb:.3};
// one bay host per Hangar building on the Station in view, standing on the station (the station's own frame and scale)
function hpbHosts(){const SE=W&&W.stationEnt,R=SE&&SE.rec;if(!SE||!R||!R.pst||!bmOwned(R)||!bmReady())return null;const L=[];
  (R.bld||[]).slice(0,5).forEach((b,i)=>{if(b!=='hangar')return;const C=W._hpb||(W._hpb={});let E=C[i];if(!E||E.se!==SE)E=C[i]={type:'hpbay',se:SE,i,x:0,y:0,z:0,q:q0(),r:SE.r||95};
    E.x=SE.x;E.y=SE.y;E.z=SE.z;E.q=SE.q||Q_ID;E.fac=SE.fac;E.r=SE.r||95;E.bayOff=!!SE.offline;L.push(E)});return L}
// the bay at that building's mouth: the model put on hardpoint i as 160_bases.js bmBase puts it, then the station's scale
function hpbDescs(E){const SE=E.se,k=SE.sc||1,a=BM_HP[E.i],K=BM.K.station,s=BM.bS*K;let sty='free';try{const D=bayDescs(SE);if(D&&D[0])sty=D[0].sty}catch(e){}
  const key='hp'+E.i+':'+k+':'+sty;if(E._bayK===key)return E._bayD;E._bayK=key;const n=[Math.cos(a),0,Math.sin(a)],r=BM.hpR*K+HPB.m[2]*s,y=BM.hpY*K+HPB.m[1]*s;
  return E._bayD=[bayMk([n[0]*r*k,y*k,n[2]*r*k],n,[0,1,0],HPB.w*s*k,HPB.h*s*k,HPB.d*s*k,sty,HPB.zb*s*k)]}
{const o=bayDescs;bayDescs=function(E){if(E&&E.type==='hpbay'&&MDL.ready)return hpbDescs(E);return o.apply(this,arguments)}}
{const o=bayHosts;bayHosts=function(){const L=o.apply(this,arguments);try{const H=hpbHosts();if(H)for(const E of H)L.push(E)}catch(e){if(!hpbHosts.err){hpbHosts.err=1;console.error(e)}}return L}}
