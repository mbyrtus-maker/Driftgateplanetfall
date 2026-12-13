# The company overseer runs a pilot's rig on the galaxy server (pkit.py): supply convoys from the company's base to the silo,
# output convoys home, a warning when the base has nothing to send (Matt, 13 Dec 2026, "Overseer runs your rigs";
# src/persist/1451_ovrigs.js).
#   python3 tools/tests/persist_ovrigs.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  # an ore rig of the guest's on hp's world, a Depot of the guest's company one jump away, Hydrane and plate in its store
  r=await HJ("""(()=>{const P=%s;try{prInit()}catch(e){}const s=prSites('hp').find(s=>!s.m&&!s.rig);const R=prMakeRig('player','hp',s);R.pid='clipid1';
    const sid=NEIGH.hp.find(n=>!S.stations[n]&&!DEF[n].home)||NEIGH.hp[0];let B;runAs('clipid1',()=>{if(!coReady(P))coDefault(P);B=depMake(P,sid,{x:0,y:0,z:0},{},{})});
    const st=storeOf(B);st.hy=80;st.plate=30;S.ledger0=ledger();return JSON.stringify({rig:R.id,dep:B.sid,ov:ovCan(P),home:(rgoHome(P,'hp')||{}).sid})})()"""%H)
  print('setup:',r)
  K.check('the guest\'s company has a base the overseer can supply the rig from',r['ov'] and r['home']==r['dep'],r)
  # 1. supplies: the empty silo gets gas and plate from the base
  h=await HJ("""(()=>{const land=t=>{if(t.live){const w=WORLDS[t.sector],e=w&&w.ents.find(x=>x.alive&&x.home===`trader:${t.id}:${t.side}`);if(e)inW(w,()=>{returnHome(e);despawn(e)});t.live=false}haulArrive(t)};const R=prRig(%d);rgoTick(R);const t=S.traders.find(t=>t.key==='ovs:'+R.id);if(!t)return JSON.stringify({none:1});const ld={...t.load},st=storeOf(S.stations['%s']);
    land(t);S.traders=S.traders.filter(x=>x!==t);return JSON.stringify({ld,silo:R.silo,st:{hy:st.hy||0,plate:st.plate||0}})})()"""%(r['rig'],r['dep']))
  print('supplies:',h)
  K.check('a supply convoy takes Hydrane and Alloy Plate from the base into the silo',h.get('silo',{}).get('hy')==60 and h['silo'].get('plate')==20 and h['st']['hy']==20 and h['st']['plate']==10,h)
  # 2. output: 300 Iridium in the silo goes to the base store, the reserves stay
  h=await HJ("""(()=>{const land=t=>{if(t.live){const w=WORLDS[t.sector],e=w&&w.ents.find(x=>x.alive&&x.home===`trader:${t.id}:${t.side}`);if(e)inW(w,()=>{returnHome(e);despawn(e)});t.live=false}haulArrive(t)};const R=prRig(%d);R.silo.ir=(R.silo.ir||0)+300;S.ledger0=ledger();rgoTick(R);const t=S.traders.find(t=>t.key==='ovr:'+R.id);if(!t)return JSON.stringify({none:1});
    const dbg={to:t.to,ovk:t.ovk,key:t.key,rid:t.rigId||null,ld:{...t.load}};land(t);dbg.left={...t.load};S.traders=S.traders.filter(x=>x!==t);const st=storeOf(S.stations['%s']);return JSON.stringify({silo:R.silo,ir:st.ir||0,dbg,st})})()"""%(r['rig'],r['dep']))
  print('output:',h)
  K.check('an output convoy takes the silo home and leaves the reserves (24 Hydrane, 4 plate)',h.get('ir')==300 and h['silo'].get('hy')==24 and h['silo'].get('plate')==4,h)
  # 3. nothing to send: the overseer says so once
  h=await HJ("""(()=>{const land=t=>{if(t.live){const w=WORLDS[t.sector],e=w&&w.ents.find(x=>x.alive&&x.home===`trader:${t.id}:${t.side}`);if(e)inW(w,()=>{returnHome(e);despawn(e)});t.live=false}haulArrive(t)};const R=prRig(%d);R.silo={};const st=storeOf(S.stations['%s']);const keep={hy:st.hy,plate:st.plate};st.hy=0;st.plate=0;S.ledger0=ledger();rgoTick(R);rgoTick(R);
    const busy=haulBusy('ovs:'+R.id);st.hy=keep.hy;st.plate=keep.plate;S.ledger0=ledger();return JSON.stringify({busy,said:Object.keys(R.ovSaid||{})})})()"""%(r['rig'],r['dep']))
  K.check('an empty base store: no convoy, and the overseer warns about gas and plate',not h['busy'] and 'gas' in h['said'] and 'plate' in h['said'],h)
  # 4. a supply convoy whose rig is gone takes its load back to the base
  h=await HJ("""(()=>{const land=t=>{if(t.live){const w=WORLDS[t.sector],e=w&&w.ents.find(x=>x.alive&&x.home===`trader:${t.id}:${t.side}`);if(e)inW(w,()=>{returnHome(e);despawn(e)});t.live=false}haulArrive(t)};const R=prRig(%d);rgoTick(R);const t=S.traders.find(t=>t.key==='ovs:'+R.id);if(!t)return JSON.stringify({none:1});t.to=t.sector='hp';prKill(R);
    const st=storeOf(S.stations['%s']),before=st.hy||0;land(t);S.traders=S.traders.filter(x=>x!==t);const back=S.traders.find(x=>x.key==='ovr:back:'+t.id);let home=0;if(back){land(back);S.traders=S.traders.filter(x=>x!==back);home=(st.hy||0)-before}
    return JSON.stringify({back:!!back,home})})()"""%(r['rig'],r['dep']))
  K.check('a rig gone before the supplies land: they go back to the base',h.get('back') and h['home']>0,h)
  await K.Hh("(()=>{S.ledger0=ledger();return 1})()")
pkit_run(body,gport='hp',gfac='halcyon')
