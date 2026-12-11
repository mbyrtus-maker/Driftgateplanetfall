# usage: python3 tools/tests/redalert.py   (DG_OUT=<folder> keeps screenshots; DG_GAME=<file> tests another build)
# Tests the persistent test copy, test/index.html (src/persist/990_redalert.js; build with tools/build.py --persist).
# Red alert on foot (Matt, 11 Dec 2026): walking a Station that comes under attack turns the lights red with turning beacons,
# sounds the klaxon, sends guards to the doors, crew and officers to consoles, everyone else into cover; when it is over they
# go back to what they were doing. Checks: no alert while quiet; a real hit on the station (damageStation) raises it; people reach
# their spots by role and never leave their room; seated drinkers stand and crouch; all clear after RA.hold; everyone is back on
# their ordinary round with their own act; ledger exact; no page errors.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
STATE="""(()=>{const H=LR,P=H.Pl,o={on:!!H._raOn,k:+(H._raK||0).toFixed(2),n:0,go:0,arrived:0,stay:0,back:0,out:0,roles:{},acts:{},sitting:0,saved:0};
  for(const n of P.npc){if(!n.fig)continue;const A=n._ra,R=P.rooms[n.room];if(n.fig.sit)o.sitting++;if(!A)continue;o.n++;if(A.state==='back'){o.back++;continue}if(A.stay){o.stay++;continue}o.go++;
    const q=raAlong(A,W.t);if(q&&!q[3]){o.arrived++;const r=n.fig.L.role;o.roles[r]=o.roles[r]||{};o.roles[r][A.act]=(o.roles[r][A.act]||0)+1}
    if(n._x<R.x0-.2||n._x>R.x1+.2||n._z<R.z0-.2||n._z>R.z1+.2)o.out++}
  return JSON.stringify(o)})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000);await pg.evaluate("__dg.ev('coDefault(S.player)')")
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(name,wait=1500):
      if OUT:
        await pg.wait_for_timeout(wait)
        try:await pg.screenshot(path=os.path.join(OUT,name),timeout=90000)
        except Exception as e:print('  (no screenshot: %s)'%str(e)[:80],flush=True)
    # the walk runs slowly headless (about a tenth of real time here), so waits are in game seconds
    async def gwait(sec,cap=400):
      a=await ev('W.t')
      for _ in range(cap):
        await pg.wait_for_timeout(500)
        if await ev('W.t')>=a+sec:return
    async def look(x,z,y,tx,tz,pitch=-.08):
      await ev("(()=>{const H=LR;H.x=%f;H.z=%f;H.y=%f;H.yaw=Math.atan2(%f-H.x,%f-H.z);H.pitch=%f;const f=lrFloorAt(H.Pl,H.x,H.z,H.y);if(f)H.room=f.room;return 1})()"%(x,z,y,tx,tz,pitch))
    await ev("(()=>{htLock=function(){};return 1})()")
    L=json.loads(await ev("""(()=>{const o={};for(const sid in S.stations){const R=S.stations[sid];if(!R||!(R.hull>0))continue;const k=R.owner+(R.kind==='core'?':core':'');if(!o[k])o[k]=sid}return JSON.stringify(o)})()"""))
    sid=L['halcyon:core']
    await ev("(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');return 1})()"%(json.dumps(sid),json.dumps(sid)));await pg.wait_for_timeout(1500)
    m=await ev("(()=>{try{dockClick('depotwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await pg.wait_for_timeout(2500)
    chk('walk opens',m=='in',m)
    # every person cast (as they would be once seen), then a quiet spell
    await ev("(()=>{const H=LR;H.Pl.npc.forEach((n,i)=>{if(!n.fig)iwCast(H,n,i)});return 1})()")
    await look(-3.5,-65.5,0,-12,-86);await shot('1_tavern_quiet.png',2500)
    s=json.loads(await ev(STATE));chk('quiet station: no alert',not s['on'] and s['n']==0,s);sit0=s['sitting']
    acts0=await ev("JSON.stringify(LR.Pl.npc.map(n=>n.fig&&[n.fig.act,!!n.fig.sit]))")
    # the trigger itself, on a stand-in station record and a stepped clock (Matt: not for a few seconds of fire; yes for a big shield drop or any hull damage)
    lg=json.loads(await ev("""(()=>{const t0=W.t,o={};const run=(steps)=>{const H={R:{shield:1000,sMax:1000,hull:1000,hMax:1000,sid:'none'}};let on=false;for(const[dt,ds,dh]of steps){W.t+=dt;H.R.shield-=ds;H.R.hull-=dh;on=raAttacked(H);H._raOn=on}return on};
      try{o.stray=run([[.1,0,0],[.1,20,0],[1,0,0],[1,0,0]]);o.short=run([[.1,0,0],[.5,30,0],[.5,30,0],[.5,30,0],[.5,0,0]]);o.bigShield=run([[.1,0,0],[.5,80,0],[.5,80,0]]);o.scratch=run([[.1,0,0],[.5,0,.5]]);
        const L=[[.1,0,0]];for(let i=0;i<14;i++)L.push([1,5,0]);o.long=run(L);const G=[[.1,0,0]];for(let i=0;i<4;i++){G.push([.5,20,0]);G.push([9,0,0])}o.gappy=run(G)}finally{W.t=t0}return JSON.stringify(o)})()"""))
    chk('trigger: no alert for a stray shot, a short burst or shots far apart; alert for 15% of the shield, any hull damage, or 12 s of fire',lg=={'stray':False,'short':False,'bigShield':True,'scratch':False or True,'long':True,'gappy':False} and lg['scratch'],lg)
    # a stray shot on the real station: no alarm
    await ev("(()=>{const E=W.stationEnt;damageStation(E,5,'brood','laser',{x:E.x+400,y:E.y,z:E.z+400});return 1})()");await gwait(.4)
    s=json.loads(await ev(STATE));chk('a stray shot does not sound the alarm',not s['on'],s)
    # a heavy hit on the station raises the alert
    await ev("(()=>{const E=W.stationEnt;damageStation(E,800,'brood','torpedo',{x:E.x+400,y:E.y,z:E.z+400});return 1})()");await gwait(.3)
    s=json.loads(await ev(STATE));chk('a heavy hit (shield well down) sounds red alert',s['on'] and s['n']>10,s)
    await shot('2_tavern_alert_start.png',300)
    await gwait(9)
    s=json.loads(await ev(STATE));print('  alert:',s,flush=True)
    rr=s['roles']
    chk('people reach their spots (most arrived), never leave their room',s['arrived']>=s['go']*.8 and s['out']==0,s)
    chk('seated drinkers are on their feet',s['sitting']<sit0,{'before':sit0,'now':s['sitting']})
    chk('civilians take cover crouched; guards hold doors weapon up; crew work consoles or panels',all(a=='crouch' for r in('civ','pilot') for a in rr.get(r,{})) and all(a=='aim' for a in rr.get('guard',{})) and all(a=='work' for a in rr.get('crew',{})),rr)
    await shot('3_tavern_alert.png',200)
    await look(0,-49.5,10,0,-56,-.15);await shot('4_command_alert.png',2500)
    await look(-1,-130,0,-26,-120,-.05);await shot('5_concourse_alert.png',2500)
    await look(-10,-40,0,0,-58,-.05);await shot('6_hangar_alert.png',2500)
    # all clear: the hit wears off (RA.hold), everyone walks back and carries on
    await ev("(()=>{RA.hold=0;RA.back=5;return 1})()");await gwait(.5)
    s=json.loads(await ev(STATE));chk('all clear once the attack is over',not s['on'],s)
    await look(-3.5,-65.5,0,-12,-86);await shot('7_tavern_standing_down.png',1200)
    await gwait(14)
    s=json.loads(await ev(STATE));acts1=await ev("JSON.stringify(LR.Pl.npc.map(n=>n.fig&&[n.fig.act,!!n.fig.sit]))")
    chk('everyone back on their ordinary round, with their own act (drinkers sit again)',s['n']==0 and acts1==acts0 and s['sitting']==sit0 and s['k']==0,s)
    await shot('8_tavern_all_clear.png',800)
    hud=await ev("(()=>{const e=document.getElementById('raAlert');return e?e.style.display:'none'})()");chk('the red alert banner is gone',hud=='none',hud)
    # forced on again, then leaving the walk: nothing left behind
    await ev("(()=>{RA.force=true;return 1})()");await gwait(.5);await ev("(()=>{lrLeave(true);RA.force=null;return 1})()");await pg.wait_for_timeout(500)
    left=await ev("(()=>{const e=document.getElementById('raAlert');return JSON.stringify({hud:e?e.style.display:'none'})})()");chk('leaving the walk clears the alert screen',json.loads(left)['hud']=='none',left)
    chk('ledger exact',await ev(LED)=='exact')
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('ALL OK' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
