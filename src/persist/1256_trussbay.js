// ============================================================ The Truss cluster Station's front bay moves clear of hardpoint 1 (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "The hangar bay on the truss cluster station is behind a beam". The Truss cluster core (design 4, by_d4_core) docks at
// its two collars, straight out the front (+z) and back (-z) of its cube frame. The back one opens between two hardpoints, but
// the front one stands right over hardpoint 1 (BM_HP[0], +z): that hardpoint's truss runs out under the bay, and the first
// building you put up (a shipyard, say) stands on its pad in front of the bay, so from level or a little below the bay was hidden
// behind the building's frame and the truss (a sweep of approach lines within 30 degrees of the mouth: 16-20% blocked with
// buildings up, the back bay 0%). The front bay moves to the end of the habitat drum on the +x side (TRB.a degrees round from
// +x, at the drum's height), which opens into the gap between hardpoints 5 and 4 (306 and 18 degrees): no approach line within
// 30 degrees is blocked by the core, any building, a module stack or a turret. The collar stays on the model as a fitting.
// Only the port moves; the bay, the dock prompt, the autopilot's way in and the launch all follow the port (643_bays.js, 646_baydock.js).
const TRB={a:-6,r:154,y:6};
{const o=mdlPorts;mdlPorts=function(name){const P=o.apply(this,arguments);if(name!=='by_d4_core'||!P||P.length<1||P._tb)return P;
  const a=TRB.a*Math.PI/180,Q=P.map(p=>p.slice());Q[0]=[Math.cos(a)*TRB.r,TRB.y,Math.sin(a)*TRB.r];Q._tb=1;PORTS[name]=Q;return Q}}
