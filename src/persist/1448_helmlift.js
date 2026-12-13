//@src persist/1448_helmlift.js
// ============================================================ the Freehold Escort's and Destroyer's helm views look over the bow (view only, 13 Dec 2026; persistent galaxy only)
// Matt, shown the helm views of a player faction's Escort, Destroyer and Carrier: yes to clearing the first two, "but just the
// view not the graphics of the bridge". From the Escort (dz_marshal) the hull's tower block and mast stood in the middle of the
// windows; from the Destroyer (dz_arbiter) the forward battery turret filled them. 1352_helmview.js places the bridge so the
// hull ahead stays HLV.tan (about 6 degrees) under a standing eye; for these two hulls that still left the tower and the gun
// at eye level. On them the line is now HLV_LIFT.tan (about 15.6 degrees), so the bridge stands higher and the helm looks over
// them. Nothing in the room, the consoles or the crew changes, and every other hull keeps 1352's placement.
const HLV_LIFT={tan:.28,mk:{dz_marshal:1,dz_arbiter:1}};
{const o=hlvPlace;hlvPlace=function(mk,k,O){if(!HLV_LIFT.mk[mk])return o.apply(this,arguments);const t=HLV.tan,tn=HLV.tanN;HLV.tan=Math.max(t,HLV_LIFT.tan);HLV.tanN=Math.max(tn,HLV_LIFT.tan);
  try{return o.apply(this,arguments)}finally{HLV.tan=t;HLV.tanN=tn}}}
