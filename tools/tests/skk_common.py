# Shared by spawnkiosk_places.py and persist_spawnkiosk.py (1787_spawnkiosk.js): where "Walk around" put you, the nearest kiosk,
# and a walk (flood over the floor) from you to its use spot.
NEAR="""(()=>{const H=LR;if(!H)return JSON.stringify({err:'not walking'});const sx=H.x,sz=H.z,sy=H.y,f0=lrFloorAt(H.Pl,sx,sz,sy);let k=null,kd=1e9;
  for(const s of H.st)if(s.kiosk&&Math.abs((s.y||0)-sy)<1.4){const d=hyp(s.x-sx,s.z-sz);if(d<kd){kd=d;k=s}}
  if(!k)return JSON.stringify({err:'no kiosk',room:f0&&f0.room});const fk=lrFloorAt(H.Pl,k.x,k.z,k.y);
  const walk=lrSolWith(H,()=>{const st=.25,seen=new Set(),Q=[[sx,sz]];seen.add(Math.round(sx/st)+','+Math.round(sz/st));let qi=0;while(qi<Q.length&&qi<40000){const[x,z]=Q[qi++];if(hyp(x-k.x,z-k.z)<.4)return true;
    for(const[dx,dz]of[[st,0],[-st,0],[0,st],[0,-st]]){const nx=x+dx,nz=z+dz,kk=Math.round(nx/st)+','+Math.round(nz/st);if(seen.has(kk))continue;seen.add(kk);if(hyp(nx-sx,nz-sz)>12)continue;const f=lrFloorAt(H.Pl,nx,nz,sy);if(!f||!lrFreeAt(H,nx,nz,f.y))continue;Q.push([nx,nz])}}return false});
  return JSON.stringify({room:f0&&f0.room,kroom:fk&&fk.room,d:+kd.toFixed(2),walk,free:lrFreeAt(H,sx,sz,sy),skk:!!H.Pl.skk,cls:W.player.cls,me:H.me?[+H.me.hw.toFixed(1),+H.me.hl.toFixed(1)]:null})})()"""
