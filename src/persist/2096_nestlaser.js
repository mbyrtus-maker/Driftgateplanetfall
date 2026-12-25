//@src persist/2096_nestlaser.js
// Lasers burn Brood nests, and a corvette's gunners fire at them (Matt, 25 Dec 2026: "Brood nest could not be damaged by my corvette
// laser. It needs to be able to be damaged by lasers."). Persistent galaxy copy only.
// A nest is not an entity (1592_nesttgt.js): rounds and missiles were tested against nests, but a beam is instant and looks only at
// ships, stations, outposts and rocks (laserRay), so every laser passed through. And a corvette's AI gunners pick only ships, stations and
// the like, so no Weapons Bay ever fired at a nest, even a targeted one. Now, for a pilot's ship low over a planet with creep:
//  - the hull's lasers (gunboats' linked ones too), the railgun and the Lodestar's beam stop at a nest and burn it for their damage;
//  - a corvette's Weapons Bays (cannon, laser, flak, both point defences) fire at the nest you have targeted first, and at the nearest nest in
//    reach when no ship is; the main battery and the Payload Bay fire at a nest only when you have it targeted. Hold Fire holds them;
//  - from the gunner's seat (your own, or as another pilot's crew) both lasers burn a nest under the sight. Its other guns' rounds did.
// A hill between the ship and the nest stops a beam. Nothing is made or moved: the ledger is untouched.
const NL={R:46,f:null,g:0,err:0};
function nlErr(e){if(!NL.err++)console.error(e)}
function nlPilot(e){return!!e&&(e.isPlayer||!!e.rp)&&!!W&&!!PLANETS[W.sid]&&pfIn(e)}
// the first nest along a line from (x,y,z) along unit (fx,fy,fz), closer than D: {n, d}
function nlHit(x,y,z,fx,fy,fz,D){let b=null;for(const n of ntList(W.sid)){const lx=n.x-x,ly=n.y-y,lz=n.z-z,t=lx*fx+ly*fy+lz*fz;if(t<0)continue;const d2=lx*lx+ly*ly+lz*lz-t*t;if(d2>NL.R*NL.R)continue;
    const d=Math.max(0,t-Math.sqrt(NL.R*NL.R-d2));if(d<D&&nlSee({x,y,z},n)){D=d;b={n,d}}}return b}
function nlSee(from,n){return pfLOS({x:n.x,y:n.y+16,z:n.z},{x:from.x,y:from.y,z:from.z})}
// ---- the hull's beams. NL.f says what is firing, so a ray cast only to draw the sight does no damage
{const o=laserRay;laserRay=function(e,range){const r=o.apply(this,arguments);try{if(!nlPilot(e))return r;qRot(e.q,0,0,1,_f);const fx=_f.x,fy=_f.y,fz=_f.z,R0=e.st.radius,ox=e.x+fx*R0,oy=e.y+fy*R0,oz=e.z+fz*R0,h=nlHit(ox,oy,oz,fx,fy,fz,r.d);if(!h)return r;
  e._lsub=null;r.hit={kind:'nest',ref:h.n};r.d=h.d;r.x=ox+fx*h.d;r.y=oy+fy*h.d;r.z=oz+fz*h.d;
  const F=NL.f;if(F&&!NET.cl){const d=F.lb?torpDmg(e.lbTier||1)*LB.k*F.lb/LB.dur:F.e!==e?0:F.dmg||e.st.dmg*.5;if(d>0)ntBurn(h.n,d,e)}}catch(x){nlErr(x)}return r}}
function nlAs(F,fn){const was=NL.f;NL.f=F;try{return fn()}finally{NL.f=was}}
{const o=fireLaser;fireLaser=function(e){return nlAs({e},()=>o.apply(this,arguments))}}
{const o=railShot;railShot=function(e){const k=Math.max(.15,railK(e)),ek=Math.min(1,e.energy/(RAIL.e*k)),C=CLASSES[e.cls]||CLASSES.vesper;return nlAs({e,dmg:RAIL.dmg*(e.st.dmg/(8*(C.weapon||1)))*k*Math.max(.3,ek)},()=>o.apply(this,arguments))}}
{const o=lbTick;lbTick=function(dt){return nlAs({lb:dt},()=>o.apply(this,arguments))}}
// ---- a gunner's beam is dealt straight to its target (damageShip): a nest takes it as a burn
{const o=damageShip;damageShip=function(e,dmg,side,at){if(e&&e.type==='nest'){if(!NET.cl&&ntLive(e))ntBurn(e,dmg,at&&at.src);return}return o.apply(this,arguments)}}
// ---- a corvette's gunners
function nlLock(e){const L=nlPilot(e)?cvgLock(e):null;return L&&L.type==='nest'&&ntLive(L)?L:null}
function nlReach(S0,n,R){return d3(n,S0)<R&&cvArc(S0,n.x,n.y,n.z)&&nlSee(S0,n)}
{const o=cvGun;cvGun=function(){const g=NL.g;NL.g=1;try{return o.apply(this,arguments)}finally{NL.g=g}}}
{const o=cvTgt;cvTgt=function(e,S0,R){try{const L=nlLock(e);if(L&&nlReach(S0,L,R))return L}catch(x){nlErr(x)}
  const r=o.apply(this,arguments);if(r||!NL.g||!nlPilot(e))return r;
  try{let b=null,bd=R;for(const n of ntList(W.sid)){const d=d3(n,S0);if(d<bd&&nlReach(S0,n,R)){bd=d;b=n}}return b}catch(x){nlErr(x)}return r}}
{const o=battTarget;battTarget=function(e,R){try{if(e&&e.cls==='corvette'){const L=nlLock(e);if(L&&d3(L,e)<R&&nlSee(e,L))return L}}catch(x){nlErr(x)}return o.apply(this,arguments)}}
// the flak battery: with no small craft in reach its shells burst over a nest, which takes the burst
function nlNear(e,R){const L=nlLock(e);if(L&&d3(L,e)<R&&nlSee(e,L))return L;let b=null,bd=R;for(const n of ntList(W.sid)){const d=d3(n,e);if(d<bd&&nlSee(e,n)){bd=d;b=n}}return b}
{const o=flakTarget;flakTarget=function(e,R){const r=o.apply(this,arguments);if(r||!NL.g||!nlPilot(e))return r;try{return nlNear(e,R)}catch(x){nlErr(x)}return r}}
{const o=cvgnBurst;cvgnBurst=function(s){const r=o.apply(this,arguments);try{if(!NET.cl&&nlPilot(s.src))for(const n of ntList(W.sid))if(d3(n,s)<CUP.flak.ar)ntBurn(n,s.dmg,s.src)}catch(x){nlErr(x)}return r}}
{const o=cvgnSeatFuse;cvgnSeatFuse=function(p,S0,f){try{if(nlPilot(p)){const h=nlHit(S0.x,S0.y,S0.z,f.x,f.y,f.z,CUP.flak.r);if(h)return h.d/CUP.flak.spd}}catch(x){nlErr(x)}return o.apply(this,arguments)}}
// ---- the gunner's seat: its two lasers stop at a nest under the sight (every seat beam passes through cvgnTagBeam, 1580_cvguns.js)
{const o=cvgnTagBeam;cvgnTagBeam=function(e,i,k,b,seat){try{const s=b&&b.o;if(seat&&s&&nlPilot(e)&&(k==='laser'||k==='pdl')){const dx=b.x-s.x,dy=b.y-s.y,dz=b.z-s.z,l=hyp(dx,dy,dz)||1,h=nlHit(s.x,s.y,s.z,dx/l,dy/l,dz/l,l);
    if(h){b.x=s.x+dx/l*h.d;b.y=s.y+dy/l*h.d;b.z=s.z+dz/l*h.d;if(!MUTE)fxSpark(b,'#d08cff',4);if(!NET.cl)ntBurn(h.n,e.st.dmg*(k==='laser'?.6:.4),e)}}}catch(x){nlErr(x)}return o.apply(this,arguments)}}
