// ============================================================ Ship markers in the owning player faction's colour (Matt, 13 Dec 2026; persistent galaxy only)
// Matt: "can you change the colors of the arrows identifying or floating above shpis to be the color of the chosen players
// faction if they belong to that faction please". The marker over each ship (drawOverlay, 12_render.js: the arrow over a
// friendly or neutral ship, the corner brackets around a hostile one) and a pilot's name tag took sideCol(e.side), the side's
// colour, so a declared faction's pilots, crews and capitals showed the Compact's or a power's colour. Now a ship of the Freehold
// line (fac 'freehold': its pilots, and the crews and capitals 1313_fhrows.js sends with their owner's faction) is marked in its
// faction's colour (its founder's company colour tile, 1316_copal.js). Shape and strength are unchanged, so a hostile ship still
// gets the bright brackets, and the lock ring, lead marker and UNDER FIRE stay red and green as before. The radar's blips and the
// Contacts list's swatches take the same colour.
// How: the server adds each such ship's owner to its row (after the row's last field, which older clients ignore). While the
// overlay draws, each such ship flies a stand-in side 'fc:<side>:<colour>' that sideCol reads as the colour and hostile,
// friendSide and the rest read as the real side; the real side is put back as soon as the overlay is drawn.
function scOwnerOf(e,d){if(!e||(d|0)>3)return null;if(e.scOwn)return e.scOwn;if(e.rp)return e.rp;if(e.isPlayer)return'me';if(e.role==='drone'&&e.mom&&e.mom!==e)return scOwnerOf(e.mom,(d|0)+1);try{return frOwner(e)}catch(x){return null}}
// (Matt, 13 Dec 2026: "Also my drones and guard drones should get the color marker of my faction") A drone belongs to the
// ship it guards (d.mom): a pilot's guard drones (08_world.js, 15_multiplayer_dev.js, 1409_cvguest.js) and the guard drones
// a crew or miner carries in its kit (deployDrones). Its row takes its mother's owner, and the Freehold line when that owner
// leads or flies for a declared faction, so its marker, radar dot and Contacts square are the faction's colour too.
// (Matt, 13 Dec 2026: "my hired pilots aren't wearing my ship markers. They are using my ship graphics but not my markers.")
// A company's hired crews (157_crews.js at a base, 304_crewruns.js on a run) fly fac P.faction, so they drew Freehold, but
// carried no owner frOwner knows: they now carry their base's or run's pilot from the moment they spawn.
{const o=crewSpawn;crewSpawn=function(R){const e=o.apply(this,arguments);try{if(e&&R)e.scOwn=R.pid||'me'}catch(x){}return e}}
{const o=crSpawn;crSpawn=function(r){const r0=o.apply(this,arguments);try{if(r&&W)for(const e of W.ents)if(e.crRun===r.id&&!e.scOwn)e.scOwn=r.pid||'me'}catch(x){}return r0}}
function scCol(e){try{if(!e||e.fac!=='freehold'||e.side==='pirate'||e.side==='brood')return null;const k=scOwnerOf(e);if(!k)return null;const P=xPilotOfKey(k),F=P&&facFounder(P),key=F?pkeyOf(F):k;return coCol(key)}catch(x){return null}}
function scReal(s){return typeof s==='string'&&s.startsWith('fc:')?s.slice(3,s.lastIndexOf(':')):s}
{const o=shipRow;shipRow=function(e,full){const r=o.apply(this,arguments);try{if(full&&NET.host&&e&&!e.isPlayer&&e.side!=='pirate'&&e.side!=='brood'){const k=scOwnerOf(e);if(k){
  if(r[2]!=='freehold'&&e.role==='drone'){const P=xPilotOfKey(k);if(P&&P.faction==='freehold')r[2]='freehold'}if(r[2]==='freehold')r[25]=k}}}catch(x){}return r}}
{const o=applySnap;applySnap=function(m){const r=o.apply(this,arguments);try{const w=LW;if(w&&m&&m.sid===w.sid&&w.pup&&m.e)for(const q of m.e)if(q.length>25&&q[25]){const e=w.pup[q[0]];if(e)e.scOwn=q[25]}}catch(x){console.error(x)}return r}}
{const o=sideCol;sideCol=function(s){if(typeof s==='string'&&s.startsWith('fc:'))return s.slice(s.lastIndexOf(':')+1);return o.apply(this,arguments)}}
{const o=hostile;hostile=function(a,b){return o.call(this,scReal(a),scReal(b))}}
{const o=friendSide;friendSide=function(s){return o.call(this,scReal(s))}}
const SCM={on:1};
function scSwap(o,self,args){if(!SCM.on||!W||!W.ents)return o.apply(self,args);const sw=[];
  try{for(const e of W.ents){if(e.type!=='ship'||!e.alive||e.isPlayer)continue;const c=scCol(e);if(!c)continue;sw.push([e,e.side]);e.side='fc:'+e.side+':'+c}}catch(x){console.error(x)}
  try{return o.apply(self,args)}finally{for(const[e,s]of sw)e.side=s}}
{const o=drawOverlay;drawOverlay=function(){return scSwap(o,this,arguments)}}
{const o=drawRadar;drawRadar=function(){return scSwap(o,this,arguments)}}
// the Contacts list: each row's swatch in the same colour
HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(SCM.on&&W&&W.ents){const C=$('contacts');if(C)for(const b of C.querySelectorAll('button[data-cid]')){const e=W.ents.find(x=>String(x.id)===b.dataset.cid);const c=e&&scCol(e),i=c&&b.querySelector('i');if(i)i.style.background=c}}}catch(x){console.error(x)}return r},'1349_shipcol');
