//@src persist/1844_kioskyield.js
// ============================================================ A kiosk gives way to the person you face (Matt, 21 Dec 2026; persistent galaxy only)
// Matt: "I can't talk to this guy because the teleport terminal grabs the 'interaction'" (a seated drinker by a tavern table,
// with a kiosk and its pad a step away).
// F (and the prompt at the foot of the screen) goes to the use point nearest your feet (lrNear, 679_lairroom.js). A kiosk's use
// point is its pad, 0.95 m out in front of it, so anyone you can talk to, and any screen, within a few steps of a kiosk lost F
// to it whenever you stood nearer the pad than their own spot.
// Now, when the nearest use point is a kiosk, any other use point within reach that you are looking at more squarely than the
// kiosk (within 55 degrees of where you look) takes F instead; of several, the one most in front of you. Face the kiosk and it
// is the kiosk's again. Nothing else about F changes. Your own screen only, as walking is; nothing is held, paid or stored.
// See PLANETFALL_DESIGN.md, "A kiosk gives way to the person you face".
const KYD={cone:55*Math.PI/180};
// how far from straight ahead (radians) a point lies for the walker H
function kydOff(H,x,z){const dx=x-H.x,dz=z-H.z;if(hyp(dx,dz)<.05)return 0;let a=Math.atan2(dx,dz)-H.yaw;a=((a%TAU)+TAU)%TAU;return a>Math.PI?TAU-a:a}
// the thing a use point stands for: its anchor (the person, the screen, the kiosk), else the spot itself
function kydAt(s){return s.a&&isFinite(s.a[0])&&isFinite(s.a[1])?s.a:[s.x,s.z]}
function kydPick(H,k){let best=null,bo=Math.min(KYD.cone,kydOff(H,...kydAt(k)));
  for(const s of H.st||[]){if(s===k||s.kiosk||Math.abs(s.y-H.y)>1.4||hyp(s.x-H.x,s.z-H.z)>=LRM.use)continue;const off=kydOff(H,...kydAt(s));if(off<bo){bo=off;best=s}}
  return best}
{const o=lrNear;lrNear=function(){const s=o.apply(this,arguments);try{const H=LR;if(s&&s.kiosk&&H&&H.mode==='walk'&&(H.st||[]).includes(s)){const q=kydPick(H,s);if(q)return q}}catch(e){lrErr(e)}return s}}
