// ============================================================ Planetfall: terraforming (More planet features doc, 26 Nov 2026)
// Every solid world has a habitability tier: Hostile (rock and ice worlds start here), Habitable (jungle and ocean), Garden
// (only by terraforming).
//   Hostile: a Metropolis tops out at 120k (x0.6); Food and Med needs +20%; storms 50% more often (508_weather.js)
//   Habitable: as before (200k)
//   Garden: a Metropolis grows to 280k (x1.4); Food and Med needs -30%; +1 loyalty an hour
// A City or Metropolis builds a Terraform Engine from its own store (120 Alloy Plate, 30 Conduit, 6 Flux Coil, 3 Depot Frame:
// they go into the engine, so the ledger keeps counting them). The engine burns gases from the colony store while it runs:
//   Hostile to Habitable: 300 t Helion, 250 t Kryon, 200 t Nitrel over 2 hours of running
//   Habitable to Garden:  500 t Helion, 350 t Solvene, 250 t Nitrel over 3 hours of running
// plus 1 Alloy Plate every 2 minutes. It runs only while every gas is in stock. A Lab world halves the running time for its
// owner's engines. Bombardment wipes the run's progress; capture keeps the engine and its progress. Burned gas goes to the
// drift and settles back into the gas giants' wells, so the economy stays closed. The sky shifts as the run goes on.
// The AI powers terraform only when they hold a gas surplus.
const TF={start:{rock:0,ice:0,jungle:1,ocean:1},name:['Hostile','Habitable','Garden'],cap3:[.6,1,1.4],need:[1.2,1,.7],
  step:[{gas:{hl:300,kr:250,nt:200},T:7200},{gas:{hl:500,sv:350,nt:250},T:10800}],build:{plate:120,wire:30,coil:6,frame:3},plateEvery:120,
  aiSurplus:1.6,sky:[[.62,.5,.4],[.55,.7,.82],[.5,.78,.62]]};
function tfOf(sid){S.tf=S.tf||{};let t=S.tf[sid];if(!t&&pfSolid(sid))t=S.tf[sid]={tier:TF.start[PLANETS[sid].type]??1};return t||null}
function tfTier(sid){const t=tfOf(sid);return t?t.tier:1}
function tfStep(c){const t=tfOf(c.sid);return t&&t.tier<2?TF.step[t.tier]:null}
function tfLabK(c){try{return(S.cols||[]).some(x=>x.owner===c.owner&&typeof roleHas==='function'&&roleHas(x,'lab'))?2:1}catch(e){return 1}}
// needs and caps
{const o=coRate;coRate=function(c,k){const v=o.apply(this,arguments);try{if(c&&(k==='food'||k==='med')&&pfSolid(c.sid))return v*TF.need[tfTier(c.sid)]}catch(e){}return v}}
{const o=coTick;coTick=function(c){const r=o.apply(this,arguments);try{if(!pfSolid(c.sid))return r;const tier=tfTier(c.sid),h=coH();
  if(c.stage>=3){const cap=CO.cap[3]*TF.cap3[tier];if(c.pop>cap)c.pop=cap}
  if(tier===2&&typeof loyAdd==='function'&&c.owner!=='neutral')loyAdd(c,h);
  tfRun(c,h)}catch(e){console.error(e)}return r}}
// the engine's run, every ten seconds
function tfRun(c,h){const E=c.tf;if(!E||!E.on)return;const st=tfStep(c);if(!st){E.on=0;return}const t=tfOf(c.sid),k=tfLabK(c),dt=10*k,frac=dt/st.T;
  for(const g in st.gas){if((c.store[g]||0)<st.gas[g]*frac+1){E.why=`waiting for ${ITEMS[g].name}`;return}}
  E.pa=(E.pa||0)+10;if(E.pa>=TF.plateEvery){if((c.store.plate||0)<1){E.why='waiting for Alloy Plate';return}coBurn(c.store,'plate',1);E.pa=0}
  for(const g in st.gas){E.acc=E.acc||{};E.acc[g]=(E.acc[g]||0)+st.gas[g]*frac;const n=Math.floor(E.acc[g]);if(n>0){coBurn(c.store,g,n);E.acc[g]-=n}}
  E.why='running';E.prog=(E.prog||0)+frac;
  if(E.prog>=1){t.tier++;E.prog=0;E.acc={};E.on=t.tier<2?E.on:0;const msg=`🌱 ${PLANETS[c.sid].name} is now a ${TF.name[t.tier]} world, after ${c.name}'s Terraform Engine ran its course.`;allFeed(msg,c.owner==='player'?'good':'news');try{chron(msg)}catch(e){}}}
function tfBuild(c){if(c.tf)return'It already has a Terraform Engine.';if(c.stage<2)return'A Terraform Engine needs a City.';if(!pfSolid(c.sid))return'Only solid worlds can be terraformed.';if(!tfStep(c))return'This world is already a Garden.';
  for(const k in TF.build)if((c.store[k]||0)<TF.build[k])return`The colony store needs ${TF.build[k]} ${ITEMS[k].name} (it has ${c.store[k]||0}).`;
  c.kit=c.kit||{};for(const k in TF.build){inv.take(c.store,k,TF.build[k]);inv.add(c.kit,k,TF.build[k])}c.tf={on:1,prog:0,acc:{},why:'starting'};return`✓ The Terraform Engine at ${c.name} is built and running. Keep its gases in stock.`}
// bombardment wipes the run's progress
{const o=pwBomb;pwBomb=function(c,w,by,k){const r=o.apply(this,arguments);try{if(c&&c.tf&&c.tf.prog>0){c.tf.prog=0;c.tf.acc={};if(c.owner==='player')feed(`✕ The bombardment of ${c.name} wiped out its Terraform Engine's progress.`,'bad')}}catch(e){}return r}}
// the AI: a power with a gas surplus terraforms its Hostile and Habitable worlds' Cities, feeding the engine by convoy
function tfAi(){for(const c of S.cols||[]){const f=c.owner;if(!FAC_IDS.includes(f)||c.stage<2||!pfSolid(c.sid))continue;const st=S.econ.stock[f];const step=tfStep(c);if(!st||!step)continue;
  const rich=Object.keys(step.gas).every(g=>(st[g]||0)>=step.gas[g]*TF.aiSurplus*.25);
  if(!c.tf){if(!rich)continue;const have=Object.keys(TF.build).every(k=>(st[k]||0)>=TF.build[k]);if(!have)continue;c.kit=c.kit||{};for(const k in TF.build){inv.take(st,k,TF.build[k]);inv.add(c.kit,k,TF.build[k])}c.tf={on:1,prog:0,acc:{},why:'starting'};continue}
  const key='tf:'+c.id,home=FAC_HOME(f);if(!home||haulBusy(key)||!trPath(home,c.sid))continue;const load={};for(const g in step.gas){const want=Math.ceil(step.gas[g]*.25)-(c.store[g]||0),n=Math.min(want,Math.max(0,(st[g]||0)-20));if(n>0)load[g]=n}
  if((c.store.plate||0)<10&&(st.plate||0)>40)load.plate=20;if(!Object.keys(load).length)continue;for(const k in load)inv.take(st,k,load[k]);const t=haulSend(f,home,c.sid,load,key,'gas for the Terraform Engine');if(t)t.colId=c.id;else inv.addAll(st,load)}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.colV&&!S.training)tfAi()}catch(e){console.error(e)}return r},'493_handover');}
// ---- on the colony card
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{if(!pfSolid(c.sid))return h;const tier=tfTier(c.sid),st=tfStep(c),E=c.tf;let t=`<div class="note" style="margin:4px 0">${esc(PLANETS[c.sid].name)} is a <b>${TF.name[tier]}</b> world${tier===0?': people need more Food and Med, and a Metropolis tops out at 120k':tier===2?': people need less, and the colony grows larger':''}.`;
  if(E&&st){t+=` Terraform Engine: ${Math.floor((E.prog||0)*100)}% toward ${TF.name[tier+1]}, ${esc(E.why||'')}. It burns ${Object.keys(st.gas).map(g=>`${st.gas[g]} t ${ITEMS[g].name}`).join(', ')} over ${Math.round(st.T/tfLabK(c)/3600)} hours of running.`}
  t+='</div>';
  if(P&&c.owner==='player'&&!E&&st&&c.stage>=2)t+=`<div class="act" style="margin:4px 0"><button class="btn sm" type="button" data-act="cotf" data-arg="build">Build a Terraform Engine</button> <span class="note" style="margin:0">From the colony store: ${Object.keys(TF.build).map(k=>`${TF.build[k]} ${ITEMS[k].name}`).join(', ')}.</span></div>`;
  if(P&&c.owner==='player'&&E&&st)t+=`<div class="act" style="margin:4px 0"><button class="btn sm" type="button" data-act="cotf" data-arg="${E.on?'stop':'go'}">${E.on?'Pause the engine':'Run the engine'}</button></div>`;
  h=h.replace(/(<\/div>\s*)$/,t+'$1')}catch(e){console.error(e)}return h}}
{DOCK_ACT.on(["cotf"],o=>function(act,arg){if(act==='cotf'){const P=S.player,c=coById(P.colId);if(c&&c.owner==='player'){if(arg==='build')dockErr=tfBuild(c);else if(c.tf){c.tf.on=arg==='go'?1:0;dockErr=c.tf.on?'The engine is running.':'The engine is paused.'}}return}return o.apply(this,arguments)},'493_handover');}
// ---- the sky follows the tier (and the run toward the next one)
{const o=pfLookOf;pfLookOf=function(sid){const L=o.apply(this,arguments);try{if(!pfSolid(sid)||!S||!S.tf||!S.tf[sid])return L;const t=S.tf[sid],c=coOf(sid),p=c&&c.tf&&c.tf.on?c.tf.prog||0:0,base=TF.start[PLANETS[sid].type]??1;
  const lvl=t.tier+p-base;if(lvl<=0.01)return L;const tgt=TF.sky[Math.min(2,t.tier+(p>0?1:0))],k=Math.min(.6,lvl*.3);return Object.assign({},L,{hor:pfMix(L.hor,tgt,k),zen:pfMix(L.zen,scaleC(tgt,.6),k*.6),fog:L.fog*(1-k*.3)})}catch(e){return L}}}
