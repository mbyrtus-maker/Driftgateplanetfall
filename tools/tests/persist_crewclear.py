# A guest through the real galaxy server (pkit.py): the guest's own crews keep clear of its own depot's hull and shield
# (Matt, 14 Dec 2026: "my own ships keep hitting my own stations"). src/persist/1595_crewclear.js.
#   python3 tools/tests/persist_crewclear.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
# every 0.1 s on the server: each crew ship's distance from the shield's centre; counts samples inside the shield (B.r)
WATCH="""(()=>{const w=WORLDS[%s];window.__cc={in:{},min:{},n:0,unl:0,ds:0};const o=damageStation;damageStation=function(E){if(E&&E.rec&&E.rec.pid==='clipid1')__cc.ds++;return o.apply(this,arguments)};
  clearInterval(window.__cci);window.__cci=setInterval(()=>{inW(w,()=>{const SE=W.stationEnt;if(!SE)return;const B=stBub(SE),r=Math.max(B.rx,B.ry,B.rz);__cc.n++;
    for(const e of W.ents){if(!e.crewId||!e.alive)continue;const d=hyp(e.x-B.x,e.y-B.y,e.z-B.z),k=e.crewId,m=invMass(e.cargo||{});if(e._ccm>0&&m===0)__cc.unl++;e._ccm=m;__cc.min[k]=Math.min(__cc.min[k]||1e9,Math.round(d));if(d<r)__cc.in[k]=(__cc.in[k]||0)+1}})},100);return 1})()"""
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  await K.G("(()=>{if(S.player.docked)undock();return 1})()")
  await K.wait(3000)
  j=await K.G("(()=>{const nb=(NEIGH[S.player.sector]||[]).find(s=>!S.stations[s]&&DEF[s]&&DEF[s].kind!=='brood'&&!(S.sectors[s]&&S.sectors[s].brood)&&S.sectors[s].ast.some(a=>oreTotal(a)>0));if(!nb)return 'none';doJump(nb);return nb})()")
  await K.wait(6000)
  K.check('the guest jumps to a system with rock and no station',j!='none' and await K.Hh("S.pilots.clipid1.sector")==j,j)
  r=await HJ("""(()=>{const P=S.pilots.clipid1,sid=P.sector;let out={};
    devLedger(()=>{runAs('clipid1',()=>{let R=S.stations[sid];if(!R)R=depMake(P,sid,stationSite(sid),{},{});R=S.stations[sid];
      R.crew=[{id:9301,name:'Miner A',cls:'dredger',job:'mine'},{id:9302,name:'Miner B',cls:'dredger',job:'mine'},{id:9303,name:'Guard C',cls:'interceptor',job:'guard'},{id:9304,name:'Idle D',cls:'interceptor',job:'idle'}];out={sid,pid:R.pid}})});
    const w=WORLDS[sid]||openWorld(sid);inW(w,()=>{if(!W.stationEnt)addStationEnt(S.stations[sid])});return JSON.stringify(out)})()""")
  K.check('the guest owns a depot with four crews',r.get('pid')=='clipid1',r)
  sid=json.dumps(r['sid'])
  async def run(on,label):
    await K.Hh(f"(()=>{{CCL.on={on};const w=WORLDS[{sid}];inW(w,()=>{{for(const e of W.ents.filter(e=>e.crewId))despawn(e);crewSync()}});return 1}})()")
    await K.wait(1500)
    await K.Hh(WATCH%sid)
    # the miners fill their holds from real rock at once, so they head home to unload; one guard is hit, so it shelters at the base
    for t in range(4):
      await K.Hh(f"""(()=>{{const w=WORLDS[{sid}];inW(w,()=>{{for(const e of W.ents){{if(!e.crewId||!e.alive)continue;if(e.job==='mine'&&DEP.mine[e.cls]&&!invMass(e.cargo||{{}})){{e.cargo=e.cargo||{{}};const cap=Math.min(e.st.cargo||40,DEP.mine[e.cls]*4),s=S.sectors[W.sid];let n=0;while(invMass(e.cargo)<cap&&n++<400){{const a=s.ast.find(a=>!a.comet&&!a.rift&&oreTotal(a)>2);if(!a)break;oreLift(a,mainOre(a),e.cargo)}}}}if(e.job==='guard')e.lastHit=W.t}}}});return 1}})()""")
      await K.wait(7000)
    c=await HJ("JSON.stringify(window.__cc)")
    print(label,c,flush=True)
    return c
  off=await run(0,'without the fix')
  on=await run(1,'with the fix')
  K.check('without the fix the crews fly inside their own shield (the bug)',sum(off['in'].values())>0,off)
  K.check('with the fix no crew ship enters its own shield',sum(on['in'].values())==0,on)
  K.check('every crew ship still comes home to the shield edge (within 250 m of it)',all(on['min'].get(str(k),9e9)<Z for k,Z in [(9301,700),(9302,700),(9303,700),(9304,700)]),on['min'])
  K.check('the miners still unload at the depot',on['unl']>=2,on['unl'])
  K.check("the guest's own crews never hit its station",off['ds']==0 and on['ds']==0,(off['ds'],on['ds']))
  u=await HJ(f"""(()=>{{const R=S.stations[{sid}];return JSON.stringify({{crews:(R.crew||[]).length}})}})()""")
  K.check('no crew lost',u['crews']==4,u)
pkit_run(body,gcls='interceptor',gfac='halcyon',gport='ew')
