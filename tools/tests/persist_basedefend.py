# A guest through the real galaxy server (pkit.py): in a system where the guest owns a depot, the depot's turrets, its hangar
# fighters and the guest's crews defend the guest from criminals (Matt, 12 Dec 2026: "my base, my fighters, my hires should
# protect me from criminals while in my space"). src/persist/1094_basedefend.js.
#   python3 tools/tests/persist_basedefend.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  # the guest in flight in its own sector, with a depot there (hangar level 1, two ready fighters) and two crews: a guard and a miner
  await K.G("(()=>{if(S.player.docked)undock();return 1})()")
  await K.wait(3000)
  # into a neighbouring system with no station, where the guest's depot is built
  j=await K.G("(()=>{const nb=(NEIGH[S.player.sector]||[]).find(s=>!S.stations[s]&&DEF[s]&&DEF[s].kind!=='brood'&&!(S.sectors[s]&&S.sectors[s].brood));if(!nb)return 'none';doJump(nb);return nb})()")
  await K.wait(6000)
  K.check('the guest jumps to a system with no station',j!='none' and await K.Hh("S.pilots.clipid1.sector")==j,j)
  r=await HJ("""(()=>{const P=S.pilots.clipid1,sid=P.sector;let out={};
    devLedger(()=>{runAs('clipid1',()=>{let R=S.stations[sid];if(!R||R.owner!=='player'||R.pid!=='clipid1'){if(R)dlGive(R,P,false);else R=depMake(P,sid,stationSite(sid),{},{})}
      R=S.stations[sid];R.dev=R.dev||{};devOf(R).hangar=1;R.dev.hangar=1;const cls=hgPick(1),tier=1;R.hg=[0,1].map(()=>({cls,tier,load:loadout('patrol',tier,cls)}));
      R.crew=[{id:9101,name:'Guard Vale',cls:'interceptor',job:'guard'},{id:9102,name:'Miner Oake',cls:'prospector',job:'mine'}];
      out={sid,pid:R.pid,kind:R.kind,docked:P.docked,hg:hgLvl(R)}})});
    const w=WORLDS[sid]||openWorld(sid);inW(w,()=>{const SE=W.stationEnt;if(SE&&SE.rec!==S.stations[sid]){const i=W.ents.indexOf(SE);if(i>=0)W.ents.splice(i,1);addStationEnt(S.stations[sid])}else if(!SE)addStationEnt(S.stations[sid])});
    return JSON.stringify(out)})()""")
  K.check('the guest owns a depot with a hangar in its own sector, in flight',r.get('pid')=='clipid1' and r.get('hg')==1 and not r.get('docked'),r)
  sid=r['sid']
  await K.wait(3000)
  c=await HJ(f"""(()=>{{const w=WORLDS[{json.dumps(sid)}];const L=w.ents.filter(e=>e.crewId&&e.alive);return JSON.stringify({{crews:L.map(e=>e.crewId+':'+e.job),owner:L.map(e=>dfOwnerOf(e))}})}})()""")
  K.check("the guest's crews fly in its system on the server",sorted(c['crews'])==['9101:guard','9102:mine'] and set(c['owner'])=={'clipid1'},c)
  # an Unbound raider jumps the guest 5 km from the depot (out of turret and old scramble reach)
  r=await HJ(f"""(()=>{{const w=WORLDS[{json.dumps(sid)}];let out={{}};inW(w,()=>{{const G=pilotEntIn(W,'clipid1'),R=S.stations[{json.dumps(sid)}];
      const dx=G.x-R.x,dz=G.z-R.z,l=Math.hypot(dx,dz)||1;G.x=R.x+dx/l*5200;G.z=R.z+dz/l*5200;G.y=R.y;
      const e=makeNPC('pirate','pirate','interceptor',1,{{}},null);e.x=G.x+300;e.y=G.y;e.z=G.z+200;e.ai.tgt=G;e.ai.hunt=G;e.ai.huntUntil=W.t+300;e.dfTest=1;W.ents.push(e);
      out={{dG:Math.round(Math.hypot(G.x-R.x,G.z-R.z))}}}});return JSON.stringify(out)}})()""")
  await K.wait(2500)
  r=await HJ(f"""(()=>{{const w=WORLDS[{json.dumps(sid)}],R=S.stations[{json.dumps(sid)}],f=w.ents.find(e=>e.dfTest&&e.alive);const fl=w.ents.filter(e=>e.hgSid==={json.dumps(sid)}&&e.alive);
      const g=w.ents.find(e=>e.crewId===9101&&e.alive),m=w.ents.find(e=>e.crewId===9102&&e.alive);
      return JSON.stringify({{foe:!!(f&&w.dfFoes&&w.dfFoes.has(f)),dead:!f,launched:fl.length,ready:(R.hg||[]).length,flTgt:fl.filter(x=>x.ai.tgt&&x.ai.tgt.dfTest).length,guard:!!(g&&g.ai.tgt&&g.ai.tgt.dfTest),miner:!!(m&&m.ai.tgt&&m.ai.tgt.dfTest)}})}})()""")
  K.check('a raider attacking the guest 5 km out is the base\'s foe',r['foe'] or r['dead'],r)
  K.check('the hangar scrambles for it and its fighters go for it',r['launched']>=1 and (r['flTgt']>=1 or r['dead']),r)
  K.check('the guard crew goes for it; the miner keeps mining',(r['guard'] or r['dead']) and not r['miner'],r)
  await K.wait(12000)
  r=await HJ(f"""(()=>{{const w=WORLDS[{json.dumps(sid)}],f=w.ents.find(e=>e.dfTest&&e.alive);return JSON.stringify({{alive:!!f,hull:f?Math.round(f.hull):0,max:f?Math.round(f.st.hull):0,dmg:f?f.dmg||{{}}:null}})}})()""")
  K.check('the defenders hurt or kill it',not r['alive'] or r['hull']<r['max'] or sum((r['dmg'] or {}).values())>0,r)
  K.check("the defenders' damage is the guest's",not r['alive'] or ('clipid1' in (r['dmg'] or {}) and 'me' not in (r['dmg'] or {})),r)
  # an outlaw under a letter of marque (a power's flag), near the guest: a foe, so the base's side can hit it
  r=await HJ(f"""(()=>{{const w=WORLDS[{json.dumps(sid)}];let out={{}};inW(w,()=>{{for(const e of W.ents)if(e.dfTest&&e.alive){{e.alive=false}}W.ents=W.ents.filter(e=>!e.dfTest);const G=pilotEntIn(W,'clipid1');
      const fac=FAC_IDS.find(f=>!hostile('player',f))||FAC_IDS[0];const e=makeNPC('raider',fac,'interceptor',1,{{}},null);e.x=G.x+900;e.y=G.y;e.z=G.z;e.outId='dftest';e.dfTest=2;W.ents.push(e);
      out={{fac,before:hostE('player',e)}}}});return JSON.stringify(out)}})()""")
  await K.wait(1500)
  r2=await HJ(f"""(()=>{{const w=WORLDS[{json.dumps(sid)}];let h=null,f=null;inW(w,()=>{{f=W.ents.find(e=>e.dfTest===2&&e.alive);h=f?hostE('player',f):null}});return JSON.stringify({{alive:!!f,foe:!!(f&&w.dfFoes&&w.dfFoes.has(f)),host:h}})}})()""")
  K.check('a marque outlaw near the guest is a foe the base\'s side can hit',(r2['foe'] and r2['host']) or not r2['alive'],{**r,**r2})
  # the guest docks: nothing is defended for it (the depot still defends itself as before)
  await K.Hh(f"""(()=>{{const w=WORLDS[{json.dumps(sid)}];w.ents=w.ents.filter(e=>!e.dfTest);return 1}})()""")
  await K.ledger('after the fights')
pkit_run(body)
