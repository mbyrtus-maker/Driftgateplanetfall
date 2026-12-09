// ============================================================ Planetfall: taking a mining job (user, 28 Nov 2026)
// "Why doesn't it allow me to 'take' mining jobs. They just check if I have that in inventory. You should be allowed to 'take'
// a mining job and come back with a partial or full assignment."
//   A maker's ore request (Jobs → Mining) can be taken from any board that lists it: it's yours (AI miners leave it alone), it
//   stays open TJ.hold from when you take it, and its row shows what you have toward it. Bring back a part load or the lot:
//   each unit is paid as before; a part delivery keeps the job yours for the rest. Drop it from the job's details. One taker per
//   job; a pilot can hold up to TJ.max at once.
// Host decides (a guest's take arrives as a dock action); goods and credits move only on delivery, as before.
const TJ={hold:3600,max:3};
function tjMine(P){const k=pkeyOf(P);return oreqAll().filter(j=>j.taker===k)}
function tjTake(P,id){const j=oreqAll().find(x=>String(x.id)===String(id));if(!j)return'That request is over.';const k=pkeyOf(P);
  if(j.taker===k)return'You have this job already.';if(j.taker)return'Another pilot has taken this job.';if(tjMine(P).length>=TJ.max)return`You can hold ${TJ.max} mining jobs at once: deliver or drop one first.`;
  j.taker=k;j.takeT=S.T;j.until=Math.max(j.until,S.T+TJ.hold);const R=S.stations[j.to];
  return`✓ Job taken: ${j.n-j.got} ${ITEMS[j.ore].name} for ${MAKERS[j.m].name}, delivered at ${R.name} (${fmt(j.unit)} cr a unit, part loads paid). It's yours for ${Math.round(TJ.hold/60)} minutes. ${ITEMS[j.ore].name} is in the rock of ${Object.keys(DEF).filter(s=>(DEF[s].ores||{})[j.ore]).slice(0,3).map(s=>DEF[s].name).join(', ')}.`}
function tjDrop(P,id){const j=oreqAll().find(x=>String(x.id)===String(id));if(!j||j.taker!==pkeyOf(P))return'That job isn\'t yours.';j.taker=null;return'Job dropped: it\'s back on the board.'}
{DOCK_ACT.on(["oqdrop","oqtake"],o=>function(act,arg){if(act!=='oqtake'&&act!=='oqdrop')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}
  dockErr=act==='oqtake'?tjTake(S.player,arg):tjDrop(S.player,arg);try{renderDock()}catch(e){}},'493_handover');}
try{CO_REMOTE.add('oqtake');CO_REMOTE.add('oqdrop')}catch(e){}
// the board: Take job, then what you carry toward it; the details hold Drop
{JOBS_H.on(null,o=>function(c,P){const out=o.apply(this,arguments);try{const k=pkeyOf(P);for(const r of out){if(!String(r.id).startsWith('oq:'))continue;const id=String(r.id).slice(3),j=oreqAll().find(x=>String(x.id)===id);if(!j)continue;
    const here=P.sector===j.to&&P.docked==='station',have=P.cargo[j.ore]||0,left=j.n-j.got,nm=ITEMS[j.ore].name;
    if(!j.taker){r.btn=here&&have?r.btn:['oqtake',j.id,'Take job'];r.need=''}
    else if(j.taker===k){r.title='★ '+r.title+' (yours)';r.sub=`deliver at ${esc(S.stations[j.to].name)} · ${fmt(j.unit)} cr a unit · ${Math.max(0,Math.round((j.until-S.T)/60))} min left`;
      r.btn=here&&have?['oreqdel',j.id,`Deliver ${Math.min(have,left)}`]:!here?['croute',j.to,'Set course']:null;r.need=`${Math.min(have,left)} / ${left} ${esc(nm)} in your hold${here&&!have?': mine some and come back (part loads are paid)':''}`;
      const d0=r.detail;r.detail=()=>(d0?d0():'')+`<div class="act" style="margin-top:8px"><button class="btn sm" type="button" data-act="oqdrop" data-arg="${j.id}">Drop this job</button></div>`}
    else{const T=xPilotOfKey(j.taker);r.btn=null;r.need=`Taken by ${esc(T&&T.name||'another pilot')}.`}}}catch(e){console.error(e)}return out},'493_handover');}
// a taken job that runs out tells its pilot; delivering in full closes it as before
{const o=oreqTick;oreqTick=function(){const before=new Map(oreqAll().filter(j=>j.taker).map(j=>[j.id,j]));const r=o.apply(this,arguments);try{for(const[id,j]of before)if(!oreqAll().includes(j)&&j.got<j.n){const P=xPilotOfKey(j.taker);if(P)keyFeed(j.taker,`Your mining job for ${MAKERS[j.m]?MAKERS[j.m].name:'a maker'} ran out with ${j.got} of ${j.n} delivered.`,'warn')}}catch(e){}return r}}
