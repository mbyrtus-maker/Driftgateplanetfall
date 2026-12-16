# Corvette smuggling runs draw more patrol scans (Matt, 16 Dec 2026: "The corvette smuggling missions do seem pretty easy though" /
# "Just more patrol scans I think."; src/persist/1778_smugscan.js). A guest on the galaxy server carries a Black-market contract's
# leg into the power whose space it flies in, with one of that power's patrols 1,200 m off: the old scan (900 m) never sees it, the
# leg's scan does, more often in the drop-off system, and a scan gives 45 s of grace. An ordinary black-market run keeps the old
# scans. Then a real scan finds the goods and the guest's screen gets the customs box; surrendered, the goods go to the power.
#   DG_PERSIST=1 python3 tools/tests/persist_smugscan.py      (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.undock();await K.wait(2500)
  # the guest's system, its power, a station of that power (the drop-off) and one elsewhere; a patrol of the power 1,200 m off;
  # goods for the run taken from the freeport's market (ledger exact)
  r=await HJ("""(()=>{const P=S.pilots.clipid1,e=MP.rp.clipid1,w=worldOf(e),sid=w.sid,f=FAC_IDS.find(g=>inSpaceOf(sid,g));if(!f)return JSON.stringify({err:'not in a power\\'s space: '+sid});
    const here=Object.keys(S.stations).find(s=>s===sid&&S.stations[s].owner===f),other=Object.keys(S.stations).find(s=>s!==sid&&S.stations[s]&&S.stations[s].owner===f);
    let n;inW(w,()=>{n=makeNPC('patrol',f,'interceptor',1,{});n.x=e.x+1200;n.y=e.y;n.z=e.z;n.vx=n.vy=n.vz=0;n.ai=n.ai||{};W.ents.push(n)});window._pat=n;
    const fp=Object.keys(S.stations).find(s=>S.stations[s].owner==='neutral'&&(mkStock(S.stations[s]).fe||0)>=10)||Object.keys(S.stations).find(s=>S.stations[s].owner==='neutral');
    const st=mkStock(S.stations[fp]),k=['fe','cu','ir','au'].find(x=>(st[x]||0)>=10),got=inv.take(st,k,10);inv.add(P.cargo,k,got);
    P.heat={};P.sworn=null;P.scan=null;P.caught=null;P.sscG=0;e.stealth=0;
    return JSON.stringify({sid,f,here,other,k,got,stand:standOf(f,P)})})()""")
  print('setup',r,flush=True)
  K.check('the guest flies in a power\'s space with run goods aboard',not r.get('err') and r['got']==10,r)
  if r.get('err'):return
  f,k=r['f'],r['k']
  # count scans over 400 forced checks, the patrol kept 1,200 m off, every scan undone (and grace cleared) after it is counted
  async def count(run,n=1000,v=0):
    return await HJ(f"""(()=>{{const P=S.pilots.clipid1,e=MP.rp.clipid1,w=worldOf(e),m=window._pat;P.run={run};let c=0;
      for(let i=0;i<{n};i++){{e.vx={v};e.vy=e.vz=0;m.x=e.x+1200;m.y=e.y;m.z=e.z;m.alive=true;P.scan=null;P.caught=null;P.sscG=0;inW(w,()=>{{W.scT=0;W.sscT=0;scanTick(3)}});if(P.scan)c++}}
      P.scan=null;P.run=null;return JSON.stringify({{c,n:{n},near:!!(w.stationEnt&&d3(w.stationEnt,e)<3000)}})}})()""")
  to_other=r['other'] or r['sid']
  bm=await count(json.dumps({'id':'t1','item':k,'n':10,'f':f,'to':to_other,'rating':'Light','pay':0}))
  leg=await count(json.dumps({'id':'cvt:0','cvi':0,'cvjid':'t','item':k,'n':10,'f':f,'to':to_other,'rating':'Light','pay':0,'cvj':1}))
  drop=await count(json.dumps({'id':'cvt:0','cvi':0,'cvjid':'t','item':k,'n':10,'f':f,'to':r['sid'],'rating':'Light','pay':0,'cvj':1}))
  print('ordinary run',bm,'· corvette leg',leg,'· leg at the drop-off',drop,flush=True)
  # (the system's own patrols may be within the old 900 m too, so the ordinary run is the baseline)
  K.check('a corvette leg is scanned more often than an ordinary run (2.5x, and from 1,500 m)',leg['c']>bm['c']*1.6 and leg['c']>=30,[bm,leg])
  K.check('in the drop-off system it scans more often still (5x)',drop['c']>leg['c']*1.4,[leg,drop])
  fast=await count(json.dumps({'id':'cvt:0','cvi':0,'cvjid':'t','item':k,'n':10,'f':f,'to':r['sid'],'rating':'Light','pay':0,'cvj':1}),v=300)
  print('leg at the drop-off at 300 m/s',fast,flush=True)
  K.check('flying fast (300 m/s) cuts the chance to about a third',drop['c']*.2<fast['c']<drop['c']*.55,[drop,fast])
  # a scan in progress is lost if the patrol is left behind, or if the pilot docks first
  legj=json.dumps({'id':'cvt:0','cvi':0,'cvjid':'t','item':k,'n':10,'f':f,'to':r['sid'],'rating':'Light','pay':0,'cvj':1})
  sl=await HJ(f"""(()=>{{const P=S.pilots.clipid1,e=MP.rp.clipid1,w=worldOf(e),m=window._pat;P.run={legj};P.caught=null;P.sscG=0;P.scan={{f:{json.dumps(f)},t:5,by:m.id,key:'clipid1',ssc:1,R:2000}};P.sscOn=1;
    m.x=e.x+3000;m.y=e.y;m.z=e.z;inW(w,()=>{{W.sscT=9;sscTick(.1)}});const a={{scan:!!P.scan,gr:Math.round(P.sscG-S.T)}};
    P.sscG=0;P.scan={{f:{json.dumps(f)},t:5,by:m.id,key:'clipid1',ssc:1,R:2000}};P.sscOn=1;m.x=e.x+1200;inW(w,()=>{{W.sscT=9;sscTick(.1)}});const b={{scan:!!P.scan}};
    P.scan=null;P.docked='station';scanResolve(P,{json.dumps(f)},'clipid1');const c={{caught:!!P.caught,gr:Math.round(P.sscG-S.T)}};P.docked=null;P.caught=null;P.sscG=0;P.sscOn=0;P.run=null;
    return JSON.stringify({{a,b,c}})}})()""")
  print('slips',sl,flush=True)
  K.check('a scan is lost when the patrol is left 3,000 m behind',not sl['a']['scan'] and sl['a']['gr']==45,sl['a'])
  K.check('a scan holds while the patrol stays in range',sl['b']['scan'],sl['b'])
  K.check('docking before it finishes loses the scan: nothing found',not sl['c']['caught'] and sl['c']['gr']==45,sl['c'])
  # grace: right after a scan resolves, no new scan for 45 s
  g=await HJ(f"""(()=>{{const P=S.pilots.clipid1,e=MP.rp.clipid1,w=worldOf(e),m=window._pat;P.heat={{[{json.dumps(f)}]:100}};P.run={json.dumps({'id':'cvt:0','cvi':0,'cvjid':'t','item':k,'n':10,'f':f,'to':r['sid'],'rating':'Light','pay':0,'cvj':1})};
    P.scan=null;P.caught=null;P.cargo2=null;const keep=P.cargo;P.cargo={{}};scanResolve(P,{json.dumps(f)},'clipid1');P.cargo=keep;let c=0;
    for(let i=0;i<50;i++){{m.x=e.x+1200;m.y=e.y;m.z=e.z;P.scan=null;inW(w,()=>{{W.scT=0;W.sscT=0;scanTick(3)}});if(P.scan)c++}}
    const gr=Math.round(P.sscG-S.T);P.sscG=0;return JSON.stringify({{c,gr}})}})()""")
  K.check('a scan gives 45 s of grace',g['c']==0 and 40<=g['gr']<=45,g)
  # a real scan: heat up so the check is 50%; the server's own tick scans, finds the goods, and the guest gets the customs box
  await K.Hh(f"""(()=>{{const P=S.pilots.clipid1;P.sscG=0;P.scan=null;P.caught=null;P.run={json.dumps({'id':'cvt:0','cvi':0,'cvjid':'t','item':k,'n':10,'f':f,'to':r['sid'],'rating':'Light','pay':0,'cvj':1})};return 1}})()""")
  seen=None
  for i in range(30):
    await K.wait(1000)
    await K.Hh("(()=>{const e=MP.rp.clipid1,m=window._pat;m.x=e.x+1200;m.y=e.y;m.z=e.z;m.vx=m.vy=m.vz=0;m.alive=true;return 1})()")
    gc=await GJ("JSON.stringify(S.player.caught?{f:S.player.caught.f,L:S.player.caught.L}:null)")
    if gc:seen=gc;break
  K.check('on the server a patrol scans the leg and the guest gets the customs box',seen is not None and seen['f']==f,seen)
  if seen:
    await K.G("(()=>{netSend({t:'scanch',ch:'surrender'});S.player.caught=null;return 1})()");await K.wait(2500)
    s=await HJ(f"JSON.stringify({{cargo:S.pilots.clipid1.cargo[{json.dumps(k)}]||0,run:!!S.pilots.clipid1.run,caught:!!S.pilots.clipid1.caught}})")
    K.check('surrendered: the goods are gone to the power and the run with them',s['cargo']==0 and not s['run'] and not s['caught'],s)
  await K.Hh("(()=>{const P=S.pilots.clipid1;P.run=null;P.heat={};if(window._pat)window._pat.alive=false;return 1})()")
run(body,gcls='interceptor',gfac='halcyon',gport='hp')
