// ============================================================ independents take gas jobs (user, 4 Dec 2026: "1 yes")
// The galaxy runs showed no pilot ever took a gas job: the independents worked the other boards but never the gas board, so
// every Prospect, Rig Build and Gas Delivery job sat its 15 minutes (GJ.aiWait) and the power did it itself. Now a free
// independent signs on to a gas job left untaken IGJ.age seconds (the boards' 8 minutes), as a pilot would, and flies it as
// its own tracked run (it can be shot down like any of its runs):
//   Prospect   (any hull): fly to the gas giant, survey the band, hand the survey in at the power's nearest station: paid there.
//   Rig Build  (a Heavy Hauler, as a pilot needs): load the power's Rig Kit at its home station, fly it to the well and deploy
//              it: the rig is the power's; paid on deployment. Shot down with the kit, the kit falls with the hold (salvage).
//   Gas Delivery (a hauler): fly to the power's rig, load its output, unload at the power's home station: paid per unit.
// A job it can't finish (shot down, the rig gone) goes back on the board, already past its wait, so the power does it itself.
// Goods move only between stores, holds and rigs; credits from the power's treasury to the independent's purse.
const IGJ={age:480,maxHops:6};
function igjKey(I){return'ind:'+I.id}
function igjJob(I){const r=I.run;return r&&r.gj!=null?gjFind(r.gj):null}
function igjFits(I,j){if(j.k==='rig')return I.cls==='bulker'&&indCargo(I)-invMass(I.hold)>=mass('rigkit');if(j.k==='del')return I.role==='hauler'&&indCargo(I)-invMass(I.hold)>=40;return true}
function igjPick(I){if(typeof gjAll!=='function'||!S.gasV)return null;let best=null;
  for(const j of gjAll()){if(j.taker||S.T-j.T0<IGJ.age||j.done)continue;if(!FAC_IDS.includes(j.f)||(I.stand[j.f]||0)<=STAND.dock)continue;if(!igjFits(I,j))continue;
    if(j.k==='rig'&&!(S.econ.stock[j.f].rigkit>0))continue;if(j.k==='del'&&!prRig(j.rig))continue;
    const first=j.k==='rig'?gjHome(j.f):j.sid,h=indHops(I.sector,first)+indHops(first,j.k==='rig'?j.sid:gjHome(j.f));if(h>IGJ.maxHops*2)continue;
    const pay=j.k==='del'?j.unit*Math.min(60,Object.values(gjOut(prRig(j.rig))).reduce((a,b)=>a+b,0)):j.pay;const sc=pay/(h+1);if(!best||sc>best.sc)best={j,sc,first}}
  return best}
function igjRelease(I,j){if(!j)return;if(j.kitOut)j.kitOut=0;j.taker=null;j.carry=null;j.T0=Math.min(j.T0,S.T-GJ.aiWait)}
function igjPay(I,j,n,what){const got=transfer(j.f,indW(I),n);I.earned+=got;I.jobs++;indWork(I,j.f,STAND.contract+got/1500);return got}
function igjNear(I,f){let to=gjHome(f),bh=99;for(const id in S.stations){const D=S.stations[id];if(D&&D.owner===f&&D.kind!=='depot'){const h=indHops(I.sector,id);if(h<bh){bh=h;to=id}}}return to}
// a free independent, docked, looks at the gas board before its other work
{const o=indPlan;indPlan=function(I){try{if(I.st==='dock'&&!I.run){const b=igjPick(I);if(b){const j=b.j;j.taker=igjKey(I);j.until=Math.max(j.until,S.T+GJ.hold);
      indGo(I,j.k==='pros'?'gjp':j.k==='rig'?'gjk':'gjd',b.first,{gj:j.id});return}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the legs of a gas job
{const o=indArrive;indArrive=function(I){const r=I.run;if(!r||!/^gj/.test(r.k))return o.apply(this,arguments);const j=gjFind(r.gj);I.st='dock';I.idleT=S.T;I.run=null;
  try{if(!j||j.taker!==igjKey(I)){if(invMass(I.hold)>0||!S.stations[I.sector])indGo(I,'home',I.port,{});return}
    if(r.k==='gjp'){r.svd=1;indGo(I,'gjph',igjNear(I,j.f),{gj:j.id});return}   // the survey taken: hand it in
    if(r.k==='gjph'){for(const s of prSites(j.sid))if(s.b===j.b)s.kn[j.f]=1;igjPay(I,j,j.pay,'a gas survey');gjAll().splice(gjAll().indexOf(j),1);return}
    if(r.k==='gjk'){const st=S.econ.stock[j.f];if(!(st.rigkit>0)||indCargo(I)-invMass(I.hold)<mass('rigkit')){igjRelease(I,j);return}inv.take(st,'rigkit',1);inv.add(I.hold,'rigkit',1);j.kitOut=1;indGo(I,'gjr',j.sid,{gj:j.id});return}
    if(r.k==='gjr'){const s=prSites(j.sid)[j.i];if(!s||s.rig||!(I.hold.rigkit>0)){if(I.hold.rigkit>0)indGo(I,'gjkb',gjHome(j.f),{gj:j.id});else igjRelease(I,j);return}
      inv.take(I.hold,'rigkit',1);prMakeRig(j.f,j.sid,s);j.kitOut=0;j.done=1;igjPay(I,j,j.pay,'a rig build');gjAll().splice(gjAll().indexOf(j),1);
      if(S.player.sector===j.sid||covered(j.sid))feed(`${I.name}, an independent, set up a rig for ${FACTIONS[j.f].name} on ${PLANETS[j.sid].name}.`,'info');indGo(I,'home',I.port,{});return}
    if(r.k==='gjkb'){const n=inv.take(I.hold,'rigkit',I.hold.rigkit||0);if(n)inv.add(S.econ.stock[j.f],'rigkit',n);igjRelease(I,j);return}   // the well was taken: the kit goes back
    if(r.k==='gjd'){const R=prRig(j.rig);if(!R){igjRelease(I,j);return}const out=gjOut(R);let room=indCargo(I)-invMass(I.hold);j.carry={};
      for(const k of Object.keys(out).sort((a,b)=>out[b]-out[a])){const q=Math.min(out[k],Math.floor(room/mass(k)));if(q<=0)continue;inv.take(R.silo,k,q);inv.add(I.hold,k,q);j.carry[k]=q;room-=q*mass(k)}
      if(!Object.keys(j.carry).length){igjRelease(I,j);return}indGo(I,'gjdh',gjHome(j.f),{gj:j.id});return}
    if(r.k==='gjdh'){let n=0;for(const k in j.carry||{}){const q=Math.min(j.carry[k],I.hold[k]||0);if(q<=0)continue;inv.take(I.hold,k,q);inv.add(S.econ.stock[j.f],k,q);n+=q}j.carry=null;
      if(n){j.got=(j.got||0)+n;igjPay(I,j,n*j.unit,'a gas delivery')}const R=prRig(j.rig);if(R&&Object.keys(gjOut(R)).length)j.taker=null;else gjAll().splice(gjAll().indexOf(j),1);return}
  }catch(e){console.error(e)}}}
// shot down on a gas job: the job goes back on the board (the kit and any gas fall with the hold)
{const o=indDown;indDown=function(I){try{const j=igjJob(I);if(j&&j.taker===igjKey(I))igjRelease(I,j)}catch(e){}return o.apply(this,arguments)}}
