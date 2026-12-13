//@src persist/1400_cvfhmesh.js
// ============================================================ a Freehold corvette keeps its pods, and its bridge its cut-out hull (graphics, 13 Dec 2026; persistent galaxy only)
// Matt, walking his corvette's bridge: "that pic is hideous" (huge flat slabs across the spine gunner's seat) and, of the
// view from the helm, "pretty low res and ugly". The slabs were not the gunner's station: they were his own hull. A corvette
// is drawn by its own layers of shipMesh: cvMesh (559_corvette.js) puts the fitted module pods on the hull, and on the deck
// cvDeckMesh (583_cvbridge.js) cuts the bridge room's box out of the hull so no plating stands in the room. 1310_fhmesh.js
// answers for every Freehold ship before those layers are asked, with the bare packed hull: so a declared faction's Yeoman
// flew without its pods, and aboard it the whole hull (its own window band, its plating) came through the bridge room.
// A corvette now skips that answer and goes to its own layers, which already draw the Freehold line's Yeoman (CV.mdl).
{const o=shipMesh;shipMesh=function(fac,cls,e){if(cls==='corvette'&&FHM.on){FHM.on=0;try{return o.apply(this,arguments)}finally{FHM.on=1}}return o.apply(this,arguments)}}
