# Live danger calibration (30 Nov 2026): a lone non-combat unit in a system, with the system's real population (nothing
# suppressed) and its stations, garrisons and guns, run with the real world simulation for a set time. Measures the share
# lost. These replace the off-screen danger rolls (scouts lost in hostile systems, constructor parties driven off,
# independents downed in Brood space and dens), which were never measured live.
# Jobs: [name, unit, side, selector, seconds]. unit: 'scout' | 'scout2' | 'build' (constructor + 3 patrol fighters, as
# planBuild sends) | 'indhauler' (an independent hauler crossing the system gate to gate, as indSpawn makes it).
# selector: 'hive' | 'den' | 'broodheld' | 'broodnear' | 'hostout' | 'hoststation' | 'deep' | 'plain'
# argv: jobs.json N out.json
import asyncio,json,sys,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html'))
JOBS=json.load(open(sys.argv[1]));N=int(sys.argv[2]);OUT=sys.argv[3]
SETUP=r"""(()=>{running=false;exitSector();for(let i=0;i<360;i++){S.T+=10;strategicTick();updateEvents()}
 window._DSNAP=JSON.stringify(S);
 window.DG_LIST=function(sel,side,unit){const out=[];for(const d of SECTOR_DEFS){const id=d.id,oid=OUT_BY_SECTOR[id],o=oid&&S.outposts[oid],R=S.stations[id];
   const hostO=!!(o&&o.owner&&hostile(side,o.owner)),hostS=!!(R&&hostileStationAt(id,side)),bh=broodHeld(id),bn=!bh&&NEIGH[id].some(n=>broodHeld(n)||DEF[n].kind==='den');
   if(unit==='build'&&!canBuildIn(id,side))continue;if(d.home&&d.home!==side&&unit!=='indhauler')continue;
   let ok=false;
   if(sel==='hive')ok=d.kind==='hive';else if(sel==='den')ok=d.kind==='den';else if(sel==='broodheld')ok=bh&&d.kind!=='hive';else if(sel==='broodnear')ok=bn&&d.kind!=='den'&&!hostO&&!hostS;
   else if(sel==='hostout')ok=hostO&&!hostS&&!bh;else if(sel==='hoststation')ok=hostS&&R.kind==='depot'&&!bh;else if(sel==='deep')ok=d.kind==='deep'&&!hostO&&!hostS&&!bh&&!bn;
   else if(sel==='plain')ok=d.kind!=='hive'&&d.kind!=='den'&&!hostO&&!hostS&&!bh&&!bn;
   if(ok)out.push(id)}return out.sort()};
 window.DG_RUN=function(unit,side,sel,secs,k){S=JSON.parse(_DSNAP);W=null;for(const x in WORLDS)delete WORLDS[x];const L=DG_LIST(sel,side,unit);if(!L.length)return null;const sid=L[k%L.length];
   let watch=()=>false,done=()=>false,ok=()=>true;
   if(unit==='build'){const force={...CONSTR_LD,...FWD_COST},cls=[];const tier=factionTier(side);for(let i=0;i<3;i++){const cl=pickFighter('patrol');inv.addAll(force,loadout('patrol',tier,cl));cls.push(cl)}
     const ev={id:S.nextId++,type:'build',att:side,sector:sid,eta:S.T,stage:'inbound',force,n:cls.length,tier,cls,site:stationSite(sid),prog:0};S.events.push(ev);
     W=openWorld(sid);W.player=null;updateEvents();ok=()=>!!(S.stations[sid]&&S.stations[sid].owner===side);done=()=>ok()||ev.stage==='done'||!S.events.includes(ev)}
   else if(unit==='scout'||unit==='scout2'){W=openWorld(sid);W.player=null;const t={id:S.nextId++,side,sector:sid,load:{...(unit==='scout2'?SCOUT2_LD:SCOUT_LD)}};if(unit==='scout2')t.cls='scout2';S.scouts.push(t);const e=spawnScout(t,true);
     ok=()=>!e.killed;done=()=>!!e.killed}
   else if(unit==='indhauler'){W=openWorld(sid);W.player=null;const gs=W.ents.filter(x=>x.type==='gate');const e=makeNPC('trader','neutral','freighter',1,{plate:5},'cal');const g0=gs[k%gs.length],g1=gs[(k+1)%gs.length];
     e.x=g0.x*.93;e.y=g0.y*.93;e.z=g0.z*.93;e.ai.dest=g1;W.ents.push(e);ok=()=>!e.killed;done=()=>!!e.killed||!e.alive}
   const dt=1/30;let x=0;while(x<secs){worldUpdate(dt);x+=dt;if(x%1<dt){S.T+=1;updateEvents()}if(done())break}
   return{lost:ok()?0:1,t:Math.round(x),sid}};
 return 'ok'})()"""
async def main():
  async with async_playwright() as p:
    br=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await br.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    GALS=int(os.environ.get('GALS','3'));ALL={};RES={}
    for g in range(GALS):
     await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
     await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
     print('galaxy',g,await ev(SETUP),flush=True)
     for j in JOBS:
        name,unit,side,sel,secs=j;a=json.dumps
        L=ALL.setdefault(name,[])
        for k in range(max(1,N//GALS)):
          r=json.loads(await ev(f"JSON.stringify(DG_RUN({a(unit)},{a(side)},{a(sel)},{secs},{k+g*7}))"))
          if r is None:break
          L.append(r)
        if not L:continue
        row={'name':name,'unit':unit,'sel':sel,'secs':secs,'lost':round(sum(x['lost'] for x in L)/len(L),3),'n':len(L),'where':sorted(set(x['sid'] for x in L)),'meanT':round(sum(x['t'] for x in L)/len(L))}
        RES[name]=row;print(json.dumps(row),flush=True);json.dump(list(RES.values()),open(OUT,'w'))
    print('errors',errs[:3]);await br.close()
asyncio.run(main())
