// ============================================================ Station works stand clear of the docking bays (Matt, 20 Dec 2026; persistent galaxy only)
// Matt, with a screenshot of Mirrorwater Freeport's Habitat & life support module right in front of a bay: "Need to move this
// further out, player can't launch". The works ring (05_freeports_campaigns.js wkLayout) puts each module between two bays,
// using the bays of the plain 'station' or 'depot' model (wkAngles); but every power's core, depot and freeport is drawn with its
// own model (172_models.js stMdlName: by_freeport, by_st_*, by_dp_*, by_haven), whose bays sit elsewhere. On by_freeport they
// are 45 degrees round, so the modules stood squarely in front of the bays, 150 to 180 m out: a ship launched into them.
// Now (1) the ring is laid out between the bays of the model the station is really drawn with, and (2) any module still in
// a bay's way (models with three bays, the yard slips, the fighter hangar's row) is turned round the station, the least it
// takes, until every bay's launch lane is clear by WKCL.gap metres. Only where the works stand changes; nothing else.
const WKCL={gap:110,len:2500,step:.05,out:[1,1.2,1.4,1.6]};
// the bays of the model this station is drawn with (model frame, scaled as portsW scales them), or null
function wkcPorts(SE){if(!SE||!SE.rec||bmOwned(SE.rec))return null;const nm=portName(SE),P=nm&&mdlPorts(nm);if(!P||!P.length)return null;const k=SE.sc||1;
  return P.map(v=>{const l=Math.hypot(v[0],v[2])||1;return{x:v[0]*k,y:v[1]*k,z:v[2]*k,dx:v[0]/l,dz:v[2]/l}})}
{const o=wkAngles;wkAngles=function(kind){const SE=W&&W.stationEnt;if(SE&&SE.kind===kind){const P=wkcPorts(SE);if(P&&P.length>=2){
    const ang=P.map(v=>Math.atan2(v.z,v.x)).sort((a,b)=>a-b),mid=[];for(let i=0;i<ang.length;i++){const a=ang[i],b=i+1<ang.length?ang[i+1]:ang[0]+TAU;mid.push((a+b)/2)}
    while(mid.length<4)mid.push(mid[mid.length-1]+Math.PI);return mid}}
  return o.apply(this,arguments)}}
// how far a module part (model frame, radius r) stands from the nearest bay lane, less its radius (negative: in the lane)
function wkcMiss(P,parts,r){let m=1e9;for(const p of P)for(const c of parts){const vx=c[0]-p.x,vy=c[1]-p.y,vz=c[2]-p.z,t=vx*p.dx+vz*p.dz;if(t<-40||t>WKCL.len)continue;
    const d=Math.hypot(vx-p.dx*t,vy,vz-p.dz*t)-r;if(d<m)m=d}return m}
function wkcTurn(parts,a){const c=Math.cos(a),s=Math.sin(a);return parts.map(p=>[p[0]*c-p[2]*s,p[1],p[0]*s+p[2]*c])}
// each module in turn, in wkDescs order, also keeps off the modules placed before it; the whole set is worked out once per
// layout (station, scale and what stands there) and kept on the station entity
function wkcHit(Q,r,done){for(const D of done)for(const a of Q)for(const b of D.parts)if(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<r+D.r)return true;return false}
let wkcIn=false;
function wkcAll(SE,o){const L0=wkDescs(W.sid),key=SE.kind+'|'+(SE.sc||1)+'|'+portName(SE)+'|'+L0.map(w=>w.k+w.lvl+':'+(w.slot||0)).join(',');if(SE._wkcK===key)return SE._wkc;
  const P=wkcPorts(SE),out={},done=[];
  for(const w of L0){const L=o(SE.kind,w.k,w.lvl,w.slot),id=w.k+':'+(w.slot||0);if(!L||w.k==='def'||L.hide||L.hub||!P){out[id]=L;continue}
    const ru=WKU[w.k]*(L.sc||1)*.78,r=ru+WKCL.gap;let best=L;
    if(wkcMiss(P,L.parts,r)<0||wkcHit(L.parts,ru,done)){best=null;
      // the least turn that clears the lanes and the modules already placed; failing that, the same a little further out;
      // failing that, the lanes alone (a ship must always get out)
      for(const pass of[0,1])for(const f of WKCL.out){if(best)break;const B=L.parts.map(p=>[p[0]*f,p[1],p[2]*f]);
        for(let i=0;i*WKCL.step<=Math.PI&&!best;i++)for(const sg of i?[1,-1]:[1]){const a=sg*i*WKCL.step,Q=wkcTurn(B,a);if(wkcMiss(P,Q,r)>=0&&(pass||!wkcHit(Q,ru,done))){best={...L,parts:Q,yaw:L.yaw-a,sig:(L.sig||'')+'|wkc'+a.toFixed(2)+'x'+f};break}}}
      if(!best)best=L}
    out[id]=best;done.push({parts:best.parts,r:ru})}
  SE._wkcK=key;SE._wkc=out;return out}
{const o=wkLayout;wkLayout=function(kind,k,lvl,slot){const SE=W&&W.stationEnt;
  if(!wkcIn&&k!=='def'&&SE&&SE.kind===kind&&W.sid&&wkcPorts(SE)){wkcIn=true;try{const A=wkcAll(SE,o),L=A[k+':'+(slot||0)];if(L)return L}catch(e){}finally{wkcIn=false}}
  return o.apply(this,arguments)}}
