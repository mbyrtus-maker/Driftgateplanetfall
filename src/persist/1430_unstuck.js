// ==== An unstuck key for fights on foot (Matt, 13 Dec 2026: "There's no unstuck key so I literally can't move"; persistent
// test copy only)
// In a boarding, a wreck or ruin walk (and every run built on them: vault hunts, service doors, drop zones, the storeroom),
// K frees you: it ends a vault, a ladder climb or a zero-g float that has hung, and puts you on the nearest open floor that
// can be walked to from the way in (a flood over the floor from where the run starts, as you walk it; debris lines left out).
// Press K again within UNS.again seconds and you go back to the way in itself. On the galaxy server your screen moves you and
// the server's copy follows your place, as it does with every step. A short line by the controls says so.
const UNS={again:6,step:.5,near:.35,cells:200000};
// the flood from the way in: cells [x,z,y], every one walkable and joined to the start by walkable steps
function unsCells(H){const Pl=H.Pl;if(!Pl||!Pl.spawn)return[];return lrSolWith(H,()=>{const st=UNS.step,seen=new Set(),Q=[],out=[],key=(x,z,y)=>Math.round(x/st)+','+Math.round(z/st)+','+Math.round(y*2);
    const push=(x,z,y)=>{const k=key(x,z,y);if(seen.has(k))return;seen.add(k);Q.push([x,z,y]);if(!(typeof wtInVault==='function'&&wtInVault(Pl,x,z,y)))out.push([x,z,y])};
    const s0=lrFloorAt(Pl,Pl.spawn[0],Pl.spawn[1],Pl.spawn[3]||0);push(Pl.spawn[0],Pl.spawn[1],s0?s0.y:(Pl.spawn[3]||0));
    while(Q.length&&seen.size<UNS.cells){const[x,z,y]=Q.pop();for(const[dx,dz]of[[st,0],[-st,0],[0,st],[0,-st]]){const f=lrFloorAt(Pl,x+dx,z+dz,y);if(!f||!lrFreeAt(H,x+dx,z+dz,f.y))continue;push(x+dx,z+dz,f.y)}}
    return out})}
function unsPut(H,x,z,y){H.x=x;H.z=z;H.y=y;const f=lrFloorAt(H.Pl,x,z,y);H.room=(f&&f.room)||bdRoomAt(H,x,z)||H.room;H.vlt=null;H.lad=null;if(H.trav==='vault'||H.trav==='ladder'||H.trav==='float')H.trav=null;
  if(H.zg){H.zg.f=0;H.zg.h=0;H.zg.vx=H.zg.vy=H.zg.vz=0}H.zgV=[0,0];H.mode='walk';H.keys={};try{cam.snap=true}catch(e){}}
function unsFree(H){const B=H.bd;if(!H.Pl||!B||B.down)return;const t=W.t;
  if(H.unsT&&t-H.unsT<UNS.again&&H.Pl.spawn){const s=H.Pl.spawn,f=lrFloorAt(H.Pl,s[0],s[1],s[3]||0);unsPut(H,s[0],s[1],f?f.y:(s[3]||0));if(s[2]!=null)H.yaw=s[2];H.unsT=0;bdSay(B,'Unstuck: back at the way in');return}
  const C=unsCells(H);let best=null,bd=1e9;for(const c of C){const d=Math.hypot(c[0]-H.x,c[1]-H.z)+3*Math.abs(c[2]-(H.y||0));if(d<bd){bd=d;best=c}}
  H.unsT=t;if(!best){bdSay(B,'Unstuck: no open floor found · K again goes back to the way in');return}
  unsPut(H,best[0],best[1],best[2]);bdSay(B,`Unstuck: on open floor${bd>UNS.near?` (${bd.toFixed(1)} m)`:''} · K again within ${UNS.again} s goes back to the way in`)}
for(const ST of[BD_SHIP,BD_WRK]){const d=ST.def,o=d.onKey;d.onKey=function(H,c){if(c==='KeyK'&&H&&H.bd&&!H.panel){try{unsFree(H)}catch(e){lrErr(e)}return}return o.apply(this,arguments)}}
// the line by the controls
for(const ST of[BD_SHIP,BD_WRK]){const d=ST.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o?o.apply(this,arguments):undefined;try{if(!H.panel&&H.bd&&!H.bd.down){c.textAlign='right';c.font=`500 11px ${SF}`;c.fillStyle='rgba(207,214,228,.55)';c.fillText('K · unstuck',VW-28,VH-12)}}catch(e){}return r}}
