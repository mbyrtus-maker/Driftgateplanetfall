// ==== The company overseer runs your rigs (Matt, 13 Dec 2026: "will the AI overseers know that a rig has deployed and it needs
// gas?", then chose "Overseer runs your rigs"; persistent test copy only)
// Only the powers' rigs had convoys (prAiLogistics, 442_planetres.js): nothing brought gas or Alloy Plate to a pilot's rig or
// took its silo home, so an ore rig stopped when its gas ran out and its silo filled. Now, for every rig of a pilot whose company
// has a base (a Depot or Station of theirs), the company runs it the same way, with the company's own haulers (convoys of side
// 'player', which fly in view like any hauler and can be raided):
//  - supplies: when an ore rig's silo is under half its gas reserve, or any rig has under 3 Alloy Plate, a convoy leaves the
//    nearest base with up to 60 t of gas (Hydrane first) and up to 20 Alloy Plate from that base's store, into the silo;
//  - output: when the silo holds RGO.out t beyond its reserves (PR.keep), a convoy takes it to the nearest base's store;
//  - nothing in the base store to send: the overseer says so once (log and feed) and tries again when it can.
// Goods only move (base store, convoy, silo), so the ledger stays exact; a convoy whose rig or base is gone takes its load to
// another of the pilot's bases, or drops it as debris where it is if there is none. It runs whether or not the pilot is online
// (the pilot can still load and empty the silo by hand).
const RGO={out:PR.outMin,gas:60,plate:20,minGas:5};
function rgoPilot(R){return pilotOfKey(R.pid||'me')}
function rgoHome(P,sid){let b=null,bh=1e9;for(const B of myDepots(P)){const h=HOP[sid]&&HOP[sid][B.sid];if(h==null||!trPath(B.sid,sid))continue;if(h<bh){bh=h;b=B}}return b}
function rgoSay(P,R,key,msg){R.ovSaid=R.ovSaid||{};if(R.ovSaid[key])return;R.ovSaid[key]=S.T;try{ovLog(P,msg,'warn')}catch(e){}if(P===S.player)feed(msg,'warn');else{try{runAs(pkeyOf(P),()=>feed(msg,'warn'))}catch(e){}}}
function rgoTick(R){const P=rgoPilot(R);if(!P||!ovCan(P))return;const B=rgoHome(P,R.sid);if(!B)return;const si=R.silo=R.silo||{},st=storeOf(B),s=prSiteOf(R),oreRig=!(s||{}).m,k=pkeyOf(P);
  // output home
  const keyO='ovr:'+R.id;if(!haulBusy(keyO)){const load={};let m=0;for(const g in si){const n=(si[g]||0)-(g==='plate'||oreRig&&g==='hy'?(PR.keep[g]||0):0);if(n>0){load[g]=n;m+=mass(g)*n}}
    if(m>=RGO.out){for(const g in load)inv.take(si,g,load[g]);const t=haulSend('player',R.sid,B.sid,load,keyO,'rig output');if(t){t.ovk=k;t.ovTo=B.sid}else inv.addAll(si,load)}}
  // supplies out
  const keyS='ovs:'+R.id;if(haulBusy(keyS))return;const gasIn=GASES.reduce((a,g)=>a+(si[g]||0),0),needG=oreRig&&gasIn<PR.keep.hy/2,needP=(si.plate||0)<3;if(!needG&&!needP)return;
  const load={};if(needG){const fg=(st.hy||0)>=RGO.minGas?'hy':GASES.filter(g=>(st[g]||0)>=RGO.minGas).sort((a,b)=>st[b]-st[a])[0];if(fg){load[fg]=inv.take(st,fg,Math.min(RGO.gas,st[fg]));R.ovSaid&&delete R.ovSaid.gas}
    else rgoSay(P,R,'gas',`⚠ ${ovName(P)}: your rig on ${PLANETS[R.sid].name} is running out of gas, and ${B.name} has none to send (Hydrane is best). Put some in its store.`)}
  if(needP){const n=Math.min(RGO.plate,st.plate||0);if(n>=1){load.plate=inv.take(st,'plate',n);R.ovSaid&&delete R.ovSaid.plate}
    else rgoSay(P,R,'plate',`⚠ ${ovName(P)}: your rig on ${PLANETS[R.sid].name} needs Alloy Plate for upkeep, and ${B.name} has none to send.`)}
  if(!Object.keys(load).length)return;const t=haulSend('player',B.sid,R.sid,load,keyS,'rig supplies');if(t){t.rigId=R.id;t.ovk=k;t.ovFrom=B.sid}else inv.addAll(st,load)}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.gasV&&!S.training&&!S.unb)for(const R of(S.rigs||[]).slice())if(R.owner==='player')rgoTick(R)}catch(e){console.error(e)}return r},'1451_ovrigs')}
// arrivals (handled here, before the other convoy layers): supplies into a rig that's still the company's; output into the
// pilot's own base. Otherwise
// to another of the pilot's bases, or debris where the convoy is
{const o=haulArrive;haulArrive=function(t){try{if(t&&t.ovk&&/^ov[rs]:/.test(String(t.key))){const P=pilotOfKey(t.ovk),R=t.rigId?prRig(t.rigId):null;
  cvEnd(t,true);if(t.rigId&&R&&R.owner==='player'&&R.sid===t.to){inv.addAll(R.silo=R.silo||{},t.load);t.load={};return}
  const B=S.stations[t.to];if(!t.rigId&&P&&B&&myDepots(P).includes(B)){inv.addAll(storeOf(B),t.load);t.load={};return}const H=P?rgoHome(P,t.to):null;if(H&&H.sid!==t.to&&Object.keys(t.load||{}).length){const n=haulSend('player',t.to,H.sid,t.load,'ovr:back:'+t.id,'returning');if(n){n.ovk=t.ovk;t.load={};return}}
  if(H&&H.sid===t.to){inv.addAll(storeOf(H),t.load);t.load={};return}
  const sec=S.sectors[t.to];if(sec){toDebris(sec,t.load||{});t.load={}}return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
