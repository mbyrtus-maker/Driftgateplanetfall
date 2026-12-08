//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_empcrew.js
// ============================================================ the emplacement's gunner stays on the gun (the user's playtest, 8 Dec 2026:
// "The guard on the heavy emplacement left it to run for cover and shoot at us. He should stay on the gun.")
// The crew guard (f.crewOf, set by bdEmpCrew) holds his place at the gun while it works: no cover-seeking, no repositioning, no
// alarm run (he is picked only if no one else in the room can run), never pulled into a wave of reinforcements; the gun's armoured
// plate is his cover. He leaves (back to an ordinary guard) only when the gun is out of action (wrecked, EMP'd, captured or turned)
// or when you have been out of its arc for a long while (BRD.emp.crewOut s, UNTUNED).
BRD.emp.crewOut=25;
function empGunUp(e){const t=W.t;return!!e&&!e.dead&&!e.off&&!e.captured&&!(e.turned>t)&&!(e.empT>t)}
function empCrewHolds(H,f){const e=f&&f.crewOf;if(!e||f.dead||f.crewFree)return false;if(!empGunUp(e)){f.crewFree=1;f.noCov=false;return false}
  // you out of its arc a long while: he goes to find you
  if(bdEmpArc(e,H.x,H.z))f.crewOutT=0;else{f.crewOutT=(f.crewOutT||0)+(H.bd.dtLast||.05);if(f.crewOutT>BRD.emp.crewOut){f.crewFree=1;f.noCov=false;return false}}return true}
{const o=bdFoeTick;bdFoeTick=function(H,f,dt){if(!empCrewHolds(H,f))return o.apply(this,arguments);H.bd.dtLast=dt;const q=f.post||{x:f.home?f.home[0]:f.x,z:f.home?f.home[1]:f.z},x0=f.x,z0=f.z;
  const r=o.apply(this,arguments);
  // whatever the generic step chose, he stays at the gun (he may turn and fire; he does not move off his post)
  if(Math.hypot(f.x-q.x,f.z-q.z)>.25){f.x=x0;f.z=z0;if(Math.hypot(f.x-q.x,f.z-q.z)>.25){f.x=q.x;f.z=q.z}}f.cv=null;f.path=null;f.alrRun=null;if(f.n){f.n.x=f.x;f.n.z=f.z;f.n.alrRun=0}return r}}
// never the alarm runner while anyone else in his room could run
{const o=alrSend;alrSend=function(H,room,breach){const B=H.bd,crew=B.foes.filter(f=>f.crewOf&&!f.crewFree&&!f.dead&&f.room===room),others=B.foes.some(f=>!f.dead&&!f.off&&f.k!=='robot'&&f.room===room&&!f.key&&!crew.includes(f));
  if(!crew.length||!others)return o.apply(this,arguments);const sv=crew.map(f=>[f,f.room]);for(const f of crew)f.room='__gun';try{return o.apply(this,arguments)}finally{for(const[f,r]of sv)f.room=r}}}
// never sent off in a wave of reinforcements while his gun works
{const o=bdWave;if(typeof o==='function')bdWave=function(H){const B=H.bd,crew=B.foes.filter(f=>f.crewOf&&!f.crewFree&&!f.dead),sv=crew.map(f=>[f,f.key]);for(const f of crew)f.key=f.key||'__gun';try{return o.apply(this,arguments)}finally{for(const[f,k]of sv)f.key=k}}}
