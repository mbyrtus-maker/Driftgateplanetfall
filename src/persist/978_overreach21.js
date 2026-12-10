//@src persist/978_overreach21.js
// A power on 21 systems or more strains harder (Matt, 10 Dec 2026, "Do number 4": a power at 21+ pays more overreach upkeep, so it
// ascends by holding rather than by flattening everyone). With the 1-in-3 Queen, second place held only 1.5 to 5.5 systems at
// each Ascendancy. Every strained system of a power holding OVR21.at systems or more carries OVR21.k times its strain (912_overreach.js):
// more garrison pay from its treasury and faster loyalty loss in its colonies. Stacks with the Hegemon's x1.5.
const OVR21={at:21,k:1.5};
{const o=ovrStrain;ovrStrain=function(f,sid,n){const s=o.apply(this,arguments);if(!s)return s;const c=(n||controlCounts())[f]||0;return c>=OVR21.at?s*OVR21.k:s}}
