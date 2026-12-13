// ==== A deck hole beside a collapsed deck going down keeps its ledge by the upper door (Matt, 13 Dec 2026: "can't go through
// this doorway I'm stuck" / "There's no unstuck key so I literally can't move"; persistent test copy only)
// A wreck's "Collapsed deck (down)" has a deck hole beside it (layout room <id>_drop): the ledge, on the upper deck's level,
// should stand by the upper deck's door, and the hole's floor (the deck below) run on to the lower deck's door. wtPlan
// (793_trav.js) finds the upper door by the neighbouring room's y, but the upper deck of a wreck is y 0 and its rooms carry no
// y at all, so `undefined === 0` failed, no door was found, and the ledge went to the far end: against the lower door. Walking
// in from the upper deck you dropped into a pit with the ledge (4.5 m up) on one side and the upper door on the other, and the
// lower doorway, seen under the ledge, could not be walked through from either side. Here a room with no y counts as y 0 for
// that one search (the layout itself is not changed), so the ledge is by the upper door and the hole drops you by the lower
// one, as on a collapsed deck going up (where the upper rooms carry their y and it always worked).
{const o=wtPlan;wtPlan=function(P,L){const fix=[];try{if(L&&L.rooms&&L.rooms.some(r=>r.drop))for(const r of L.rooms)if(r.y===undefined){r.y=0;fix.push(r)}}catch(e){}
  try{return o.apply(this,arguments)}finally{for(const r of fix)delete r.y}}}
// a test's check: every doorway of the plan can be walked through both ways (dropping down a deck hole counts) from 1.3 m out;
// the doors that cannot, as 'a>b'. A lift's landings and a deck hole's upper door (one way, down) are left out.
function dhDoorAudit(H){const P=H.Pl,bad=[],sv={x:H.x,z:H.z,y:H.y,room:H.room,vlt:H.vlt,lad:H.lad};
  try{for(const D of P.doors||[]){if(!D.A||!D.B||D.lift&&!(D.A.drop||D.B.drop))continue;if(D.gate&&H.gates&&H.gates[D.gate]&&!H.gates[D.gate].open)continue;const ns=D.ax==='n'||D.ax==='s',y=D.y||0;
      for(const sd of[-1,1]){const sx=ns?D.x:D.x+sd*1.3,sz=ns?D.z+sd*1.3:D.z,ex=ns?D.x:D.x-sd*1.3,ez=ns?D.z-sd*1.3:D.z,f=lrFloorAt(P,sx,sz,y);if(!f)continue;
        H.x=sx;H.z=sz;H.y=f.y;H.vlt=null;H.lad=null;let ok=false;
        for(let i=0;i<90;i++){const dx=ex-H.x,dz=ez-H.z,Ld=Math.hypot(dx,dz);if(Ld<.06){ok=true;break}if(!lrTry(H,H.x+dx/Ld*Math.min(.05,Ld),H.z+dz/Ld*Math.min(.05,Ld)))break}
        // a deck hole's floor reached from its upper door: you are down, which is the way it goes
        if(!ok&&P.drops&&P.drops.some(d=>d.room===H.room&&Math.abs(H.y-d.lo)<.05))ok=true;
        if(!ok)bad.push(D.A.id+'>'+D.B.id+(sd>0?'':' (back)'))}}}
  finally{Object.assign(H,sv)}return bad}
