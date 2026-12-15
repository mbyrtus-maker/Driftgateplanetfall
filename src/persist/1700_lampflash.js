//@src persist/1700_lampflash.js
// ============================================================ no lights from space inside the room you walk (15 Dec 2026)
// Seen in the people and robots pass, on Medium and High: a ceiling lamp in a station's concourse and one in its market
// flashed into a large white bloom for a few frames every few seconds. Not the room's lamps and not the bloom: lights that
// belong to space. The room you walk is drawn after the world with the depth buffer cleared and its own projection (near
// plane 7 cm, 679_lairroom.js); the effects' cards (1661_gfxfx.js: phase 3's hull beacons, bay lamps and engine halos, and
// every particle of a fight outside) and phase 1's fireballs are drawn after it with space's projection (near plane 2 m).
// The two depths do not compare: a card 300 m off in space has a smaller depth than a wall 12 m away, so it was drawn over
// the room. A station's beacons (four at its widest points, each flashing in turn, a red one top and bottom) lie a few
// hundred metres from its rooms: each flash showed as a bloom in the middle of the concourse and the market.
// Now, while you walk an enclosed place (LR, not a colony's open street):
//  - a hull light (beacons, bay lamps, engine halos, muzzle flashes and beams of ships) inside the place's own rooms, or
//    within LFX.pad of them, is left out;
//  - every other card and fireball outside the place's rooms is moved out along its line from the eye (and grown to match,
//    so it looks the same) to where its depth lies behind anything the room can draw. It is then seen only where the
//    room has drawn nothing: through a window or a hangar's mouth, as it should be, and never over a wall;
//  - the walk's own particles, inside the rooms, are left as they were.
// Display only. LFX.on=false puts the flash back.
const LFX={on:true,pad:45,in:0,cut:0,far:0,D:200000,box:null,q:{x:0,y:0,z:0,w:1},v:{x:0,y:0,z:0},t:-1};
function lfxWrap(fn){if(typeof fn!=='function'||fn._lfx)return fn;const w=function(){LFX.in++;try{return fn.apply(this,arguments)}finally{LFX.in--}};w._lfx=1;return w}
for(let i=0;i<RFX.extra.length;i++)RFX.extra[i]=lfxWrap(RFX.extra[i]);
RFX.extra.push=function(){return Array.prototype.push.apply(this,Array.prototype.map.call(arguments,lfxWrap))};
// the place you walk, as a box in its own frame (from its mesh), once per frame
function lfxBox(){const t=W&&W.t;if(LFX.t===t)return LFX.box;LFX.t=t;LFX.box=null;
  const H=typeof LR!=='undefined'&&LR;if(!LFX.on||!H||!H.rm||!H.rm.data||!H.O||!H.q)return null;
  try{const R=H.Pl&&H.Pl.rooms&&H.Pl.rooms[H.room];if(R&&R.sky)return null}catch(e){}
  let b=H.rm._lfb;if(!b){const d=H.rm.data;b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=0;i+9<d.length;i+=10)for(let a=0;a<3;a++){const v=d[i+a];if(v<b[a])b[a]=v;if(v>b[a+3])b[a+3]=v}H.rm._lfb=b}
  LFX.q.x=-H.q.x;LFX.q.y=-H.q.y;LFX.q.z=-H.q.z;LFX.q.w=H.q.w;return LFX.box={b,O:H.O}}
// is a point of space inside the place's box, grown by p
function lfxIn(B,px,py,pz,p){const b=B.b,v=LFX.v;qRot(LFX.q,px-B.O.x,py-B.O.y,pz-B.O.z,v);return v.x>b[0]-p&&v.x<b[3]+p&&v.y>b[1]-p&&v.y<b[4]+p&&v.z>b[2]-p&&v.z<b[5]+p}
// how far out a point is moved along its line from the eye (1: not at all)
function lfxPush(px,py,pz){const d=Math.hypot(px-cam.x,py-cam.y,pz-cam.z);return d>1e-3&&d<LFX.D?LFX.D/d:1}
{const o=rfxQuad;rfxQuad=function(px,py,pz,rx,ry,rz,ux,uy,uz,cl,c0,c1,c2,a){const B=lfxBox();if(!B)return o.apply(this,arguments);
  if(LFX.in){if(lfxIn(B,px,py,pz,LFX.pad)){LFX.cut++;return}}else if(lfxIn(B,px,py,pz,2))return o.apply(this,arguments);
  const s=lfxPush(px,py,pz);LFX.far++;
  return o.call(this,cam.x+(px-cam.x)*s,cam.y+(py-cam.y)*s,cam.z+(pz-cam.z)*s,rx*s,ry*s,rz*s,ux*s,uy*s,uz*s,cl,c0,c1,c2,a)}}
// phase 1's fireballs (and every pass drawn with them): a blast outside the rooms is moved out the same way for the draw
{const o=rgxBoomDraw;rgxBoomDraw=function(){let sv=null;
  try{const B=lfxBox();if(B&&typeof REX!=='undefined'&&REX.L.length)for(const b of REX.L){if(lfxIn(B,b.x,b.y,b.z,2))continue;const s=lfxPush(b.x,b.y,b.z);if(s===1)continue;
      (sv||(sv=[])).push([b,b.x,b.y,b.z,b.r]);b.x=cam.x+(b.x-cam.x)*s;b.y=cam.y+(b.y-cam.y)*s;b.z=cam.z+(b.z-cam.z)*s;b.r*=s;LFX.far++}}catch(e){}
  try{return o.apply(this,arguments)}finally{if(sv)for(const e of sv){const b=e[0];b.x=e[1];b.y=e[2];b.z=e[3];b.r=e[4]}}}}
