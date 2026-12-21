//@src persist/1856_baycam.js
// ==== The hotel room and the colony walk from a tower bay (Matt, 21 Dec 2026: "Gman is unable to use the hotel. Only my pilot
// has been able to do" / "Just shows the hangar"; persistent test copy only)
// Docked in one of a colony's tower bays (a City's or Metropolis's Shipyard or Exchange), 652_landbays.js's camera layer stands the
// camera off the bay's mouth and returns without calling the layers under it, and the hotel's (607_hotel.js) and every walk's
// (679_lairroom.js: the colony walk, a station's rooms) are under it. So a pilot docked at a bay paid for the room, the room
// opened, and the camera stayed outside the tower looking at the bay. GMan was at Thalassa Haven's Exchange bay; Matt docks at
// the Spaceport, where there is no bay camera. While a room or walk is open the bay's camera now stands aside for the call:
// W.coPadC (which the bay layer checks) is hidden just for it.
{const o=updateCamera;updateCamera=function(dt){let pc;const hide=!!(W&&W.coPadC!=null&&((typeof HT!=='undefined'&&HT)||(typeof LR!=='undefined'&&LR)));
  if(hide){pc=W.coPadC;W.coPadC=null}try{return o.apply(this,arguments)}finally{if(hide&&W&&W.coPadC==null)W.coPadC=pc}}}
