# A guest through the real galaxy server (pkit.py): the guest's own Depot's roster miners (its 3 miners, 409_depminers.js) keep
# clear of its hull and shield, and stay docked in a system with nothing to mine (Matt, 15 Dec 2026: "Ships hitting against
# station again"). src/persist/1688_minerclear.js (on 1625_crewclear.js).
#   python3 tools/tests/persist_minerclear.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
# (FILL takes ore from rock no ship is working, so no miner's own rock is emptied under it)
# every 0.1 s on the server: each roster miner's distance from the shield's centre; samples inside the shield; unloads
WATCH="""(()=>{const w=WORLDS[%s];window.__mc={in:0,n:0,min:1e9,unl:0,last:[],ds:0,ids:{}};const o=damageStation;damageStation=function(E,d,by){if(by==='player')__mc.ds++;return o.apply(this,arguments)};
  let prev=new Map();clearInterval(window.__mci);window.__mci=setInterval(()=>{inW(w,()=>{const SE=W.stationEnt;if(!SE)return;const B=stBub(SE),now=new Map();
    for(const e of W.ents){if(!e.mrKey||!e.alive||e.side!=='player')continue;__mc.n++;__mc.ids[e.mrId]=1;const d=hyp(e.x-B.x,e.y-B.y,e.z-B.z);now.set(e,{m:invMass(e.cargo||{}),d});
      __mc.min=Math.min(__mc.min,Math.round(d));if(bubIn(B,e.x,e.y,e.z,0))__mc.in++}
    // a miner that was carrying ore and is gone has docked and unloaded (returnHome puts the hold in the store)
    for(const[e,v]of prev)if(!now.has(e)){(__mc.gone=__mc.gone||[]).push([e.mrId,Math.round(v.m),Math.round(v.d),e.ai&&e.ai.state,e.role]);if(v.m>0){__mc.unl++;__mc.last.push(Math.round(v.d))}}prev=now})},100);return 1})()"""
FILL="""(()=>{const w=WORLDS[%s];inW(w,()=>{const s=S.sectors[W.sid],busy=new Set(W.ents.map(e=>e.ai&&e.ai.ast).filter(Boolean));for(const e of W.ents){if(!e.mrKey||!e.alive||e.side!=='player'||invMass(e.cargo||{}))continue;e.cargo=e.cargo||{};let n=0;
  while(invMass(e.cargo)<e.st.cargo&&n++<400){const a=s.ast.filter(a=>!a.comet&&!a.rift&&oreTotal(a)>2&&!busy.has(a)).sort((x,y)=>oreTotal(y)-oreTotal(x))[0];if(!a)break;oreLift(a,mainOre(a),e.cargo)}}});return 1})()"""
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  await K.G("(()=>{if(S.player.docked)undock();return 1})()")
  await K.wait(3000)
  j=await K.G("(()=>{const nb=(NEIGH[S.player.sector]||[]).find(s=>!S.stations[s]&&DEF[s]&&DEF[s].kind!=='brood'&&!(S.sectors[s]&&S.sectors[s].brood)&&S.sectors[s].ast.some(a=>oreTotal(a)>0));if(!nb)return 'none';doJump(nb);return nb})()")
  await K.wait(6000)
  K.check('the guest jumps to a system with rock and no station',j!='none' and await K.Hh("S.pilots.clipid1.sector")==j,j)
  # a Depot of the guest's, its 3 miners' kits moved into its store from Halcyon's (an exact move), the roster built from them
  r=await HJ("""(()=>{const P=S.pilots.clipid1,sid=P.sector;let out={};
    devLedger(()=>{runAs('clipid1',()=>{let R=S.stations[sid];if(!R)depMake(P,sid,stationSite(sid),{},{});R=S.stations[sid];R.crew=[];const h=S.econ.stock.halcyon;R.stock=R.stock||{};
      for(const[k,n]of[['plate',20],['wire',10],['drone',12]]){const m=inv.take(h,k,Math.min(n,h[k]||0));inv.add(R.stock,k,m)}
      out={sid,pid:R.pid,seeded:dmSeed(R),ro:((S.mrs||{})['S.'+sid]||{m:[]}).m.length}})});
    const w=WORLDS[sid]||openWorld(sid);inW(w,()=>{if(!W.stationEnt)addStationEnt(S.stations[sid])});return JSON.stringify(out)})()""")
  K.check('the guest owns a depot with its 3 roster miners',r.get('pid')=='clipid1' and r.get('ro')==3,r)
  sid=json.dumps(r['sid'])
  async def run(on,label):
    # every roster miner docked, then launched again from the depot (as after a turnaround)
    await K.Hh(f"""(()=>{{CCL.on={on};const w=WORLDS[{sid}];inW(w,()=>{{for(const e of W.ents.filter(e=>e.mrKey&&e.side==='player'))despawn(e);const ro=S.mrs['S.'+W.sid];for(const m of ro.m){{m.live=false;m.next=0}};mrLive(false)}});return 1}})()""")
    await K.Hh(WATCH%sid)
    for t in range(4):
      await K.wait(1200 if t==0 else 5000)
      await K.Hh(FILL%sid)
    c=await HJ("JSON.stringify(window.__mc)")
    print(label,c,flush=True)
    return c
  # the fixed run first, while the system's rock is fresh (each run's fills take ore from it)
  on=await run(1,'with the fix')
  off=await run(0,'without the fix')
  await K.Hh("(()=>{CCL.on=1;return 1})()")
  K.check('without the fix the roster miners fly inside their own shield (the bug)',off['in']>0,off)
  K.check('with the fix no roster miner enters its own shield',on['in']==0 and on['n']>20,on)
  K.check('the roster miners still come home and unload, at the shield edge',on['unl']>=1 and len(on.get('gone',[]))>=2 and all(g[2]<700 for g in on.get('gone',[])),on)
  K.check("the depot's own miners never hit it",off['ds']==0 and on['ds']==0,(off['ds'],on['ds']))
  # nothing to mine: the rocks set aside for a moment, the miners docked stay docked
  n=await HJ(f"""(()=>{{const w=WORLDS[{sid}],s=S.sectors[{sid}];let out={{}};inW(w,()=>{{for(const e of W.ents.filter(e=>e.mrKey&&e.side==='player'))despawn(e);const ro=S.mrs['S.'+W.sid];for(const m of ro.m){{m.live=false;m.next=0}}
    const A=s.ast;s.ast=[];try{{out.rock=mclRock(W.sid);mrLive(false);mrLive(true);out.none=W.ents.filter(e=>e.mrKey&&e.side==='player').length}}finally{{s.ast=A}}
    out.rockBack=mclRock(W.sid);mrLive(false);out.back=W.ents.filter(e=>e.mrKey&&e.side==='player').length}});return JSON.stringify(out)}})()""")
  K.check('with nothing to mine the miners stay docked; with rock they launch',n.get('rock') is False and n.get('none')==0 and n.get('rockBack') and n.get('back')==3,n)
  u=await HJ(f"""(()=>JSON.stringify({{ro:S.mrs['S.'+{sid}].m.length}}))()""")
  K.check('no roster miner lost',u['ro']==3,u)
pkit_run(body,gcls='interceptor',gfac='halcyon',gport='ew')
