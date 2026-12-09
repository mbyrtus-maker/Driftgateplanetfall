// ============================================================ biodomes (user, 4 Dec 2026)
// The galaxy runs showed gas piling up after hour 5 and a rock-world colony (Halcyon's first) unable to farm. The user: "let's
// just have colonies build biodomes instead which add physical buildings to colonies" ... "Colony but pilots haul the
// materials." So:
//   - A colony (a power's or yours) starts a biodome when it has room for one (DOME.max by stage) and is doing well (every need
//     in stock 10 minutes, and either crowded, at DOME.crowd of its stage's cap, or on a world with no Biomass to farm).
//   - It needs DOME.need: Nitrogen and Hydrogen (gas) with Alloy Plate and Power Coils. Pilots sell them to the colony (its
//     Overview, "Biodome" card) at DOME.price times their value, paid by the owner; your own colony takes them from its store.
//     After DOME.wait with materials still missing, a power ships the rest from its warehouse in its own convoy.
//   - Built, the dome stands at the colony's edge (451_colonyart.js) and keeps its materials (they stay in the ledger with
//     the colony's founding kit). Each dome:
//       grows DOME.bio of Biomass capacity the colony farms Food from (regrowing from the drift, as the jungle worlds do), so a
//       rock, ice or gas-giant colony can feed itself;
//       raises the colony's population cap at its stage by DOME.capK;
//       breathes DOME.nt Nitrogen an hour (a new need while it has domes; burned to the drift).
//   - A colony the Brood raze drops its dome materials with the rest (debris).
const DOME={max:[1,2,3,4],need:{nt:30,hy:20,plate:60,coil:12},price:1.6,wait:1200,bio:2500,capK:.15,nt:.5,ok:600,crowd:.6};
function coDomeMax(c){return DOME.max[c.stage]||0}
function coDomeLeft(c){const D=c.dome;if(!D)return{};const o={};for(const k in DOME.need){const n=DOME.need[k]-(D.got[k]||0);if(n>0)o[k]=n}return o}
function coDomePrice(k){return Math.ceil(baseValue(k)*DOME.price)}
// the new need while a colony has domes: Nitrogen
{const o=coNeeds;coNeeds=function(c){const r=o.apply(this,arguments);if((c.domes||0)>0&&!r.includes('nt'))r.push('nt');return r}}
{const o=coRate;coRate=function(c,k){if(k==='nt'&&!(k in CO.need))return(c.domes||0)*DOME.nt;return o.apply(this,arguments)}}
// the stage's cap, raised by the domes, while the colony's ten seconds run
{const o=coTick;coTick=function(c){const st=c.stage,cap0=CO.cap[st];if(c.domes)CO.cap[st]=cap0*(1+DOME.capK*c.domes);try{return o.apply(this,arguments)}finally{CO.cap[st]=cap0}}}
// starting, gathering, finishing
function coDomeTick(c){if(!c||!(FAC_IDS.includes(c.owner)||c.owner==='player'))return;const B=S.bio&&S.bio[c.sid];
  if(!c.dome){if((c.domes||0)>=coDomeMax(c)||c.okT<DOME.ok)return;const bare=!B||B.cap<=(c.domes||0)*DOME.bio;if(!bare&&c.pop<CO.cap[c.stage]*DOME.crowd)return;
    c.dome={T0:S.T,got:{}};coNews(c,`${c.name} on ${PLANETS[c.sid].name} is building a biodome: it buys Nitrogen, Hydrogen, Alloy Plate and Power Coils.`,'info');return}
  const D=c.dome,left=coDomeLeft(c);
  // your own colony: from its store, keeping its own needs
  if(c.owner==='player')for(const k in left){const keep=coNeeds(c).includes(k)?Math.ceil(coRate(c,k)*CO.aiHrs):0,n=Math.min(left[k],Math.max(0,(c.store[k]||0)-keep));if(n>0){inv.take(c.store,k,n);inv.add(D.got,k,n)}}
  // a power: after the wait, the rest from its warehouse by convoy
  if(FAC_IDS.includes(c.owner)&&S.T-D.T0>DOME.wait&&!haulBusy('dome:'+c.id)&&!coBlocked(c)){const f=c.owner,st=S.econ.stock[f],home=FAC_HOME(f);if(st&&home&&trPath(home,c.sid)){const load={};
      for(const k in left){const n=Math.min(left[k],Math.max(0,Math.floor((st[k]||0)-8)));if(n>0)load[k]=inv.take(st,k,n)}if(Object.keys(load).length){const t=haulSend(f,home,c.sid,load,'dome:'+c.id,'biodome materials');if(t)t.domeCol=c.id;else inv.addAll(st,load)}}}
  if(!Object.keys(coDomeLeft(c)).length){inv.addAll(c.kit=c.kit||{},D.got);c.dome=null;c.domes=(c.domes||0)+1;const sb=S.bio=S.bio||{};if(!sb[c.sid])sb[c.sid]={amt:0,cap:0};sb[c.sid].cap+=DOME.bio;
    coNews(c,`${c.name} on ${PLANETS[c.sid].name} has opened biodome ${c.domes}: more farmland, room for more people.`,'good')}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training)for(const c of S.cols||[])coDomeTick(c)}catch(e){console.error(e)}return r},'652_landbays');}
// the convoy docks: into the dome's materials
{const o=haulArrive;haulArrive=function(t){try{if(t&&t.domeCol!=null){const c=coById(t.domeCol);if(c&&c.dome){cvEnd(t,true);inv.addAll(c.dome.got,t.load||{});t.load={};return}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the ledger: materials gathered for a dome
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Colonies'];for(const c of S.cols||[])if(c.dome){const v=invVec(c.dome.got);for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}}catch(e){console.error(e)}return r},'652_landbays');}
// razed: the dome's gathered materials fall with the rest, and its farmland goes
{const o=crpRaze;crpRaze=function(c){try{const s=S.sectors[c.sid];if(c.dome){toDebris(s,c.dome.got);c.dome=null}const B=S.bio&&S.bio[c.sid];if(B&&c.domes){B.cap=Math.max(CO.bioCap[PLANETS[c.sid].type]||0,B.cap-c.domes*DOME.bio)}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// the colony's Overview: the dome being built, and selling it materials
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{const n=c.domes||0;let d=`<div class="rcard"><div class="rt"><span>Biodomes</span><span class="rv">${n} of ${coDomeMax(c)}</span></div>`;
  if(c.dome){const left=coDomeLeft(c),mine=c.owner==='player';d+=`<div class="note" style="margin:6px 0">Building biodome ${n+1}: each adds ${fmt(DOME.bio)} of farmland and ${Math.round(DOME.capK*100)}% more room for people, and breathes ${DOME.nt} Nitrogen an hour.${mine?' It takes the materials from the colony store.':FAC_IDS.includes(c.owner)?` If nobody brings them in ${Math.max(0,Math.ceil((DOME.wait-S.T+c.dome.T0)/60))} min, ${sideName(c.owner)} ships the rest.`:''}</div>`;
    d+=`<div class="tblw"><table class="t"><thead><tr><th>Material</th><th class="r">Still needed</th>${mine?'':'<th class="r">Pays</th><th></th>'}</tr></thead><tbody>`;
    for(const k in DOME.need){const L=left[k]||0,have=P&&P.cargo[k]||0;d+=`<tr><td class="iname">${esc(ITEMS[k].name)}</td><td class="r num">${L}</td>${mine?'':`<td class="r num">${fmt(coDomePrice(k))} cr</td><td><button class="btn sm" data-act="col" data-arg="dome:${k}" ${have&&L?'':'disabled'}>Sell ${Math.min(have,L)||''}</button></td>`}</tr>`}
    d+=`</tbody></table></div>`}else d+=`<div class="note" style="margin:6px 0">${n>=coDomeMax(c)?`All the biodomes a ${coStage(c)} has room for.`:'None being built: a colony starts one when it is doing well and short of farmland or room.'}${n?` Its domes farm ${fmt(n*DOME.bio)} of Biomass and hold ${Math.round(n*DOME.capK*100)}% more people.`:''}</div>`;
  h+=d+`</div>`}catch(e){console.error(e)}return h}}
{const o=coAct;coAct=function(a){const P=S.player,c=coById(P.colId);if(c&&String(a).startsWith('dome:')){const k=String(a).slice(5),D=c.dome;if(!D||!(k in DOME.need)||c.owner==='player')return;const L=coDomeLeft(c)[k]||0,n=Math.min(L,P.cargo[k]||0);if(n<=0)return;
    const f=c.owner,pr=coDomePrice(k),T=S.econ.treasury,can=Math.min(n,Math.floor((T[f]||0)/pr));if(can<=0){dockErr=`${sideName(f)} can't pay right now.`;return}
    inv.take(P.cargo,k,can);inv.add(D.got,k,can);transfer(f,'player',can*pr);standAdd(f,Math.min(3,can*.05),'you supplied its biodome',P);dockErr=`✓ Sold ${can} ${ITEMS[k].name} to ${c.name}'s biodome for ${fmt(can*pr)} cr.`;return}
  return o.apply(this,arguments)}}
