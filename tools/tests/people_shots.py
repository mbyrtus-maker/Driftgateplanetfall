# usage: DG_OUT=<folder> python3 tools/tests/people_shots.py   (DG_GAME=<file> for another build; DG_PERF=1 only measures)
# The people of the walk-around interiors (5 Dec 2026): a lineup of every role in each style's suits and builds, four frames
# of the walk cycle, a busy tavern, a concourse crowd, a colony street crowd; and what the people cost a frame in the
# busiest scene (a Metropolis's main street).
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp');PERF=os.environ.get('DG_PERF')=='1'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(n,w=1200,clip=None):
      await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n),clip=clip)
    await ev("(()=>{htLock=function(){};window.__pm={ms:0,n:0};const o=iwPeople;iwPeople=function(){const t0=performance.now();const r=o.apply(this,arguments);__pm.ms+=performance.now()-t0;__pm.n++;return r};return 1})()")
    async def perf(label):
      await ev("(()=>{__pm.ms=0;__pm.n=0;window.__f=0;window.__t0=performance.now();const f=()=>{__f++;if(performance.now()-__t0<6000)requestAnimationFrame(f)};requestAnimationFrame(f);return 1})()");await pg.wait_for_timeout(6500)
      print('PERF',label,await ev("JSON.stringify({people_ms_per_frame:+(__pm.ms/Math.max(1,__pm.n)).toFixed(2),frame_ms:+(6000/Math.max(1,__f)).toFixed(1),people:LR.Pl.npc.length,drawn:typeof IW_PPL!=='undefined'?IW_PPL.n:null,jointed:typeof IW_PPL!=='undefined'?IW_PPL.anim:null})"),flush=True)
    if not PERF:
      sid=await ev("(()=>{for(const s in S.stations){const R=S.stations[s];if(R&&R.owner==='neutral'&&R.hull>0)return s}return ''})()")
      await ev("(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');dockClick('depotwalk','');return 1})()"%(json.dumps(sid),json.dumps(sid)));await pg.wait_for_timeout(2500)
      await ev("(()=>{const H=LR,R=H.Pl.rooms.tavern;H.x=R.x1-2.5;H.z=R.z1-2.5;H.y=0;H.yaw=3.55;H.pitch=-.1;H.room='tavern';return 1})()");await shot('busy_tavern.png',2000)
      await ev("(()=>{const H=LR,R=H.Pl.rooms.tavern;H.x=R.x0+7;H.z=R.z0+6.6;H.y=0;H.yaw=3.3;H.pitch=-.05;H.room='tavern';return 1})()");await shot('tavern_at_the_bar.png',900)
      await ev("(()=>{const H=LR,R=H.Pl.rooms.conc;H.x=R.x0+4;H.z=R.z1-4;H.y=0;H.yaw=2.75;H.pitch=-.03;H.room='conc';return 1})()");await shot('station_concourse_crowd.png',1500)
      await ev("(()=>{const H=LR;H.x=6;H.z=-14;H.y=0;H.yaw=Math.PI+.4;H.pitch=0;H.room='hangar';return 1})()");await shot('hangar_crew.png',1200)
      print('bots',await ev("JSON.stringify({bots:LR.bots.length,drawn:IW_BOT.n,drones:LR.bots.filter(b=>!b.kind).length})"))
      await ev("(()=>{const H=LR,b=H.bots.find(b=>b.kind&&b.room==='conc')||H.bots.find(b=>b.kind),R=H.Pl.rooms[b.room];H.x=b.pts[0][0]+2.2;H.z=b.pts[0][1]+2.6;H.y=R.y;H.room=b.room;H.yaw=Math.atan2(b.pts[0][0]-H.x,b.pts[0][1]-H.z);H.pitch=-.25;return 1})()");await shot('drones_and_floor_robots.png',1200)
      # the lineups: one row per style (its suits and its build)
      await ev("(()=>{const H=LR;H.x=0;H.z=-9.5;H.y=0;H.yaw=0;H.pitch=-.03;H.room='hangar';H.site.def.tick=null;IW_PPL.tfix=3.1;return 1})()")
      for st in('halcyon','varkesh','ostrova','company','freeport','unbound'):
        await ev("(()=>{iwLineup(LR,%s);return 1})()"%json.dumps(st));await shot('row_%s.png'%st,700,clip={'x':120,'y':270,'width':1160,'height':300})
      await ev("(()=>{const H=LR;iwLineup(H,'halcyon');const A=H.Pl.npc.slice(0,2);iwLineup(H,'varkesh');const B=[H.Pl.npc[0],H.Pl.npc[7]];iwLineup(H,'ostrova');const C=[H.Pl.npc[6]];iwLineup(H,'unbound');const D=[H.Pl.npc[1]];H.Pl.npc=A.concat(B,C,D);H.Pl.npc.forEach((n,i)=>{n.x=H.x-(i-2.5)*1.0;n.z=H.z+3.3});H.pitch=-.12;return 1})()");await shot('closeup.png',700)
      await ev("(()=>{LR.pitch=-.03;return 1})()")
      for i,t in enumerate((0,.46,.92,1.38)):
        await ev("(()=>{const H=LR;iwLineup(H,'company','walk');H.Pl.npc=H.Pl.npc.filter((n,i)=>i===0||i===1||i===6).map((n,i)=>{n.x=H.x+(i-1)*1.5;n.z=H.z+3.6;n.yaw=Math.PI/2;return n});IW_PPL.tfix=%f;return 1})()"%t);await shot('walk_%d.png'%i,500,clip={'x':330,'y':230,'width':740,'height':400})
      await ev("(()=>{IW_PPL.tfix=null;lrLeave(true);return 1})()")
    await ev("(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector='hp';P.docked=null;enterSector('hp');pfToSurf(W.player);const c=coOf('hp');c.stage=3;c.pop=120;c.domes=2;P.stand=P.stand||{};P.stand[c.owner]=30;delete CO_L[c.id];delete CO_K[c.id];coUrbSync(W.sid);coBuild(c);coDockNow(c);dockClick('colwalk','');return 1})()");await pg.wait_for_timeout(3000)
    await ev("(()=>{const H=LR,R=H.Pl.rooms.street;H.x=1.5;H.z=R.z0+20;H.y=0;H.yaw=.05;H.pitch=.03;H.room='street';return 1})()");await pg.wait_for_timeout(2000)
    if not PERF:await shot('colony_street_crowd.png',1500)
    await perf('metropolis main street')
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
