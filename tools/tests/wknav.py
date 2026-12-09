# usage: python3 tools/tests/wknav.py   (DG_OUT=<folder> keeps screenshots)
# Finding your way to an assignment or a lead (the user's playtest, 8 Dec 2026: "I was given a mission by a fixer to go to a ruin but
# have no idea how to get there."): the journal's "Where to go" with Show on map and Set course; the galaxy map's ring and the system
# panel's line; in the target system the HUD waypoint with its distance and cue (fly down, land near the marker).
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(n,w=700):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    # a salvage assignment on a ruin on a solid planet in another system, and a marked lead
    r=json.loads(await ev("""(()=>{htLock=function(){};const P=S.player;if($('dock').hidden)openDock('home');const here=P.sector;
      const s=ruL().find(s=>s.sid&&pfSolid(s.sid)&&wkSiteSid(s)!==here);if(!s)return JSON.stringify({noRuin:1});window.__ru=s.id;
      const a={id:S.nextId++,key:'t|salvage',gid:'tg',gname:'Test Fixer',gkind:'fixer',payer:'neutral',stand:null,kind:'salvage',tgt:{ru:s.id},sid:wkSiteSid(s),pay:500,txt:'test',what:'survey record',rival:0,at:'Here',atK:'st:'+here,atSid:here,T:S.T,state:'open'};(P.asg=P.asg||[]).push(a);
      JRN.tab='now';const L=navTargets(P),h=wkJournalHtml(P,true),home=$('dock').innerHTML;openDock('home');const home2=$('dock').innerHTML;
      return JSON.stringify({sid:wkSiteSid(s),here,L:L.map(t=>[t.sid,t.label,t.k]),where:h.includes('Where to go'),btns:(h.match(/data-act="wknav"/g)||[]).length,home:home2.includes('Where to go')})})()"""))
    chk('a salvage assignment on a ruin is a place to go: the journal lists it under "Where to go" with Show on map and Set course (in the docked home screen too)',
        r.get('L') and r['L'][0][0]==r['sid'] and r['where'] and r['btns']==2 and r['home'],r)
    await shot('nav_0_journal.png')
    sid=r.get('sid')
    r=json.loads(await ev("""(()=>{const sid=%s;navGo('map|'+sid);const m={vis:!$('map').hidden,sel:mapSel,side:mpHtml(sid).includes('Test Fixer')};return JSON.stringify(m)})()"""%json.dumps(sid)))
    chk('Show on map opens the galaxy map on that system; its panel names the job',r['vis'] and r['sel']==sid and r['side'],r)
    await shot('nav_1_map.png',900)
    r=json.loads(await ev("""(()=>{const sid=%s;if(!$('map').hidden)toggleMap();navGo('course|'+sid);return JSON.stringify({route:S.player.route})})()"""%json.dumps(sid)))
    chk('Set course sets the jump route to that system',r['route']==sid,r)
    # in the system, in space: the way down
    r=json.loads(await ev("""(()=>{if(LR)lrLeave(true);const P=S.player,s=ruById(__ru);if(P.docked)undock();exitSector();P.sector=s.sid;P.docked=null;enterSector(s.sid);
      const H=navHud();return JSON.stringify(H.map(m=>({l:m.label,d:Math.round(m.d),cue:m.cue,x:m.x})))})()"""))
    chk('in the system, in space: a HUD waypoint to the planet\'s way down, with its distance and "fly down to the surface"',len(r)==1 and r[0]['cue']=='fly down to the surface' and r[0]['d']>0,r)
    await shot('nav_2_space.png',900)
    # in the air over the surface, far from the site, then landed beside it
    r=json.loads(await ev("""(()=>{const e=W.player,s=ruById(__ru);pfToSurf(e);const q=ruPos(s);e.x=q.x+2500;e.z=q.z;e.y=Math.max(q.y,PF.Y+pfH(s.sid,e.x,e.z))+300;e.vx=e.vy=e.vz=0;
      const a=navHud().map(m=>({d:Math.round(m.d),cue:m.cue}));e.x=q.x+60;e.y=Math.max(q.y,PF.Y+pfH(s.sid,e.x,e.z))+5;e.landed={pfg:1};const b=navHud().map(m=>({d:Math.round(m.d),cue:m.cue}));e.landed=null;e.y+=300;e.x=q.x+2500;return JSON.stringify({a,b})})()"""))
    chk('over the surface: the waypoint is the site itself, "land near the marker"; set down beside it, no cue (the walk-in prompt takes over)',
        r['a'] and r['a'][0]['cue']=='land near the marker' and r['b'] and r['b'][0]['cue']=='' and r['b'][0]['d']<r['a'][0]['d'],r)
    await shot('nav_3_air.png',900)
    # done: the waypoint becomes the giver's station
    r=json.loads(await ev("""(()=>{const P=S.player,a=P.asg.find(x=>x.key==='t|salvage');a.state='done';const L=navTargets(P);a.state='paid';const n=navTargets(P).length;return JSON.stringify({L:L.map(t=>[t.sid,t.label]),n})})()"""))
    chk('a done job points back to the giver for the pay; once paid it is gone',r['L'] and 'report back' in r['L'][0][1] and r['n']==0,r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('FAILED: '+'; '.join(fails) if fails else 'ALL OK')
asyncio.run(main())
