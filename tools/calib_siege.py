# Live-vs-off-screen siege calibration (30 Nov 2026): an offensive against a real outpost or station, with its live garrison
# and guns, run with the real world simulation; the same offensive, from the same saved galaxy, resolved by the off-screen
# formula (resolveAbstract). Jobs: [name, attacker, targetKind ('outpost'|'depot'|'core'), defender, [cls...], tier].
# argv: jobs.json N out.json
import asyncio,json,sys,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html'))
JOBS=json.load(open(sys.argv[1]));N=int(sys.argv[2]);OUT=sys.argv[3];MAXT=float(os.environ.get('MAXT','300'))
SETUP=r"""(()=>{running=false;exitSector();for(let i=0;i<360;i++){S.T+=10;strategicTick();updateEvents()}
 window._SNAP=JSON.stringify(S);
 window.SG_T=function(kind,def,att){const ok=f=>FAC_IDS.includes(f)&&f!==att&&(def==='*'||f===def);let t=null;
   if(kind==='outpost'){const o=Object.values(S.outposts).filter(o=>ok(o.owner)&&!outLockBars(o.sector,att)).sort((a,b)=>String(a.id).localeCompare(String(b.id)))[0];t=o?{target:o.id,sector:o.sector,owner:o.owner}:null}
   else{const R=Object.values(S.stations).filter(R=>R&&ok(R.owner)&&R.kind===kind).sort((a,b)=>String(a.sid).localeCompare(String(b.sid)))[0];t=R?{st:R.sid,sector:R.sid,owner:R.owner}:null}
   if(t&&isPow(att)&&isPow(t.owner)){const P=pairOf(att,t.owner);if(P)P.war=1}return t};
 window.SG_EV=function(att,t,cls,tier){const force={};for(const c of cls)inv.addAll(force,loadout(att==='pirate'?'pirate':'patrol',tier,c));
   return{id:S.nextId++,type:'offensive',att,target:t.target,st:t.st,sector:t.sector,force,cls:cls.slice(),n:cls.length,tier,stage:'inbound',eta:S.T,born:S.T}};
 window.SG_OUT=function(att,t){if(t.target){const o=S.outposts[t.target];return o.owner===att?1:0}const R=S.stations[t.st];if(!R)return 1;if(R.owner===att)return 1;
   return(R.hull<=1||(W&&W.stationEnt&&W.stationEnt.offline>W.t))?1:0};
 window.SG_LIVE=function(att,kind,def,cls,tier,maxT){S=JSON.parse(_SNAP);W=null;for(const k in WORLDS)delete WORLDS[k];const t=SG_T(kind,def,att);if(!t)return null;
   const ev=SG_EV(att,t,cls,tier);S.events.push(ev);W=openWorld(t.sector);W.player=null;W.popT=1e9;engageOffensive(ev);const v0=invValue(ev.force)+cls.reduce((a,c)=>a+invValue(loadout('patrol',tier,c)),0);
   const dt=1/30;let x=0,won=0;while(x<maxT){W.popT=1e9;worldUpdate(dt);x+=dt;if(x%1<dt){S.T+=1;updateEvents()}if(SG_OUT(att,t)){won=1;break}if(ev.stage==='done')break}
   const alive=W.ents.filter(e=>e.npc&&e.evId===ev.id&&e.alive&&e.hull>0).length;return{won,t:Math.round(x),alive,n:cls.length,owner:t.owner,where:t.sector,lock:t.target?outLockBars(t.sector,att):false,gar:(S.gar&&S.gar[(t.target?'O.'+t.target:'S.'+t.st)]||{m:[]}).m.length}};
 window.SG_ABS=function(att,kind,def,cls,tier){S=JSON.parse(_SNAP);W=null;for(const k in WORLDS)delete WORLDS[k];const t=SG_T(kind,def,att);if(!t)return null;
   const ev=SG_EV(att,t,cls,tier);S.events.push(ev);const v0=invValue(ev.force);const of=finishOffensive;finishOffensive=function(e){if(e===ev)e._left=invValue(e.force||{});return of.apply(this,arguments)};try{resolveAbstract(ev)}finally{finishOffensive=of}return{won:SG_OUT(att,t),lost:1-(ev._left!=null?ev._left:0)/Math.max(1,v0)}};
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
        name,att,kind,dfn,cls,tier=j;a=json.dumps
        L=ALL.setdefault(name,{'L':[],'A':[]})['L'];A=ALL[name]['A']
        for k in range(max(1,N//GALS)):
          r=json.loads(await ev(f"JSON.stringify(SG_LIVE({a(att)},{a(kind)},{a(dfn)},{a(cls)},{tier},{MAXT}))"))
          if r is None:break
          L.append(r)
          q=json.loads(await ev(f"JSON.stringify(SG_ABS({a(att)},{a(kind)},{a(dfn)},{a(cls)},{tier}))"));A.append(q)
        if not L:continue
        row={'name':name,'live_win':round(sum(x['won'] for x in L)/len(L),2),'abs_win':round(sum(x['won'] for x in A)/len(A),2),'live_alive':round(sum(x['alive']/x['n'] for x in L)/len(L),2),'abs_lost':round(sum(x['lost'] for x in A)/len(A),2),'secs':round(sum(x['t'] for x in L)/len(L)),'n':len(L),'where':sorted(set(x.get('where') for x in L)),'locked':sum(1 for x in L if x.get('lock')),'gar':round(sum(x.get('gar',0) for x in L)/len(L),1)}
        RES[name]=row;print(json.dumps(row),flush=True);json.dump(list(RES.values()),open(OUT,'w'))
    print('errors',errs[:3]);await br.close()
asyncio.run(main())
