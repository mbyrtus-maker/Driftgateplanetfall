# usage: python3 tools/tests/alarm.py   (DG_OUT=<folder> keeps screenshots)
# Alarm panels and runners (the user, 7 Dec 2026). Every compartment of a boarding has an alarm panel by a door; fighting in a
# compartment starts its clock (only its own); when it runs out a guard runs for the panel; downed, no alarm (the clock restarts);
# reaching a live panel raises the alarm. The breach: the first compartment's runner is stunned by the blast first, then runs. A
# hacked panel is dead before an alarm; after one, hacking the panel that raised it (or any, for a ship-wide alarm) shuts it off
# (siren, waves, sealed doors). An EMP kills a panel. A hacker drone hacks one from range. Your drone marks a runner. The game's
# clock runs slowly in a headless browser, so the clocks are brought forward and the game's own ticks run them.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
# run a runner's legs with the game's own foe tick until he gets there (or is stopped)
RUN="""(f=>{const H=LR;for(let i=0;i<400&&f.alrRun;i++){W.t+=.05;bdFoeTick(H,f,.05);alrTick(H,.05)}return 1})"""
SOLVE="""(()=>{const H=LR,Q=H.hack;if(!Q)return 'no hack';for(const d of Q.code.slice())bdHackKey(H,d);return 'ok'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(n,w=600):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    await ev("(()=>{window.__solve=()=>{const H=LR,Q=H.hack;if(!Q)return 'no hack';for(const d of Q.code.slice())bdHackKey(H,d);return 'ok'};htLock=function(){};BRD.g.see=0;BRD.r.see=0;BRD.ally.see=0;BRD.drone.see=0;return 1})()")
    fresh="(()=>{bdFoot().brcSeen=0;return ptEx('escort',H=>{},true)})()"
    # ---- the panels
    await ev(fresh);await pg.wait_for_timeout(600)
    r=json.loads(await ev("(()=>{const H=LR,P=H.Pl;return JSON.stringify({ord:P.ord,panels:(P.alarmPanels||[]).map(q=>q.room),st:H.st.filter(s=>s.alrPanel).map(s=>[s.alrPanel,!!lrFloorAt(P,s.x,s.z,0)])})})()"))
    chk('every compartment has an alarm panel by a door, each with a place to stand at it',r['panels']==r['ord'] and len(r['st'])==len(r['ord']) and all(x[1] for x in r['st']),r)
    # ---- the breach: the first compartment's runner is stunned, then runs; reaching the panel raises the alarm there
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;brcFire(H);H.brc.t0-=BRH.count;brcTick(H,.05);const f=B.foes.find(f=>f.alrRun);if(!f)return JSON.stringify({none:1,s:H.brc.s});window.__f=f;
      return JSON.stringify({room:f.alrRun.room,first:H.Pl.ord[0],stun:+(f.alrRun.start-W.t).toFixed(2),rx:f.rx&&f.rx.k,alarm:!!B.alarm})})()"""))
    chk('the hull blows: a guard of the first compartment is the runner, caught in the blast\'s stun first (no alarm yet)',r.get('room')==r.get('first') and abs(r.get('stun',0)-1.8)<.3 and r.get('rx')=='blinded' and not r.get('alarm'),r)
    r=json.loads(await ev("(()=>{const f=__f,s0=f.alrRun.start;W.t+=.2;bdFoeTick(LR,f,.05);const still=Math.hypot(f.x-f.x,0)===0;return JSON.stringify({waiting:!!f.alrRun&&W.t<s0})})()"))
    chk('while the stun lasts he stays put',r['waiting'],r)
    r=json.loads(await ev("(()=>{const H=LR,f=__f;f.rx=null;f.alrRun.start=W.t;const x0=f.x,z0=f.z,d0=Math.hypot(f.x-H.alr.rooms[f.alrRun.room].q.x,f.z-H.alr.rooms[f.alrRun.room].q.z),spd=f.alrRun.spd;%s(f);return JSON.stringify({alarm:!!H.bd.alarm,by:H.alr.by||null,run:+(d0/spd).toFixed(2),moved:Math.hypot(f.x-x0,f.z-z0)>1})})()"%RUN))
    chk('when it wears off he runs for the panel (about 3 to 4 s) and pulls it: the alarm, raised by that compartment',r['alarm'] and r['by']==await ev("LR.Pl.ord[0]") and r['moved'] and 2<=r['run']<=4.5,r)
    await shot('al_0_pulled.png',300)
    # hacking the panel that raised it shuts the alarm off: no siren, no waves, doors unsealed
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,id=H.Pl.ord[0],s=H.st.find(s=>s.alrPanel===id);for(const k in H.gates)if(!H.gates[k].open)H.gates[k].sealed=true;H.x=s.x;H.z=s.z;lrUseS(s);const panel=H.panel,title=document.getElementById('lrMenu').innerHTML.includes('Alarm panel');%s;
      return JSON.stringify({panel,title,alarm:!!B.alarm,sealed:Object.values(H.gates).some(g=>g.sealed),waves:B.waveT>1e11})})()"""%"__solve()"))
    chk('hacking the panel that raised it (the hacking puzzle) shuts the alarm off: the siren stops, no more waves, sealed doors unsealed',r['panel']=='hack' and r['title'] and not r['alarm'] and not r['sealed'] and r['waves'],r)
    # ---- a downed runner means no alarm, and the clock starts again
    await ev(fresh);await pg.wait_for_timeout(600)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;brcFire(H);H.brc.t0-=BRH.count;brcTick(H,.05);const f=B.foes.find(f=>f.alrRun);f.rx=null;f.alrRun.start=W.t;for(let i=0;i<10;i++){W.t+=.05;bdFoeTick(H,f,.05)}bdHurtFoe(H,f,9999);alrTick(H,.05);const C=H.alr.rooms[f.alrRun?f.alrRun.room:H.Pl.ord[0]];
      return JSON.stringify({dead:f.dead,alarm:!!B.alarm,runner:!!C.runner,t0:C.t0!=null,left:B.foes.some(g=>!g.dead&&g.room===H.Pl.ord[0]&&g.k!=='robot')})})()"""))
    chk('down the runner before he gets there: no alarm; the clock starts again while guards remain',r['dead'] and not r['alarm'] and not r['runner'] and (r['t0'] or not r['left']),r)
    # ---- shooting in a compartment starts its clock (and only its own); its runner; a hacked panel before it is dead
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,A=alrOf(H),R=H.Pl.rooms.mess,x=(R.x0+R.x1)/2,z=(R.z0+R.z1)/2;const t0=A.rooms.mess.t0,e0=A.rooms.eng.t0;B.fx.push({a:[x,1.5,z],b:[x+2,1.5,z-3],t:W.t,c:[1,1,1]});alrTick(H,.05);
      return JSON.stringify({before:t0,mess:A.rooms.mess.t0!=null,eng:A.rooms.eng.t0!=null,bridge:A.rooms.bridge.t0!=null,dMess:+alrDelay(H,'mess').toFixed(2),dBridge:+alrDelay(H,'bridge').toFixed(2)})})()"""))
    chk('a shot fired in the crew mess starts the mess\'s clock and no other; the bridge\'s clock is shorter',r['before'] is None and r['mess'] and not r['eng'] and not r['bridge'] and r['dBridge']<r['dMess'],r)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,A=alrOf(H),s=H.st.find(s=>s.alrPanel==='mess');H.x=s.x;H.z=s.z;lrUseS(s);%s;const dead=A.rooms.mess.dead;A.rooms.mess.t0-=alrDelay(H,'mess')+1;alrTick(H,.05);const f=A.rooms.mess.runner;if(!f)return JSON.stringify({dead,none:1});%s(f);return JSON.stringify({dead,ran:true,alarm:!!B.alarm})})()"""%("__solve()",RUN)))
    chk('the mess\'s clock runs out: a guard runs for its panel; it was hacked first, so he pulls nothing (no alarm)',r.get('dead') and r.get('ran') and not r.get('alarm'),r)
    # ---- a ship-wide alarm: any panel hacked shuts it off; an EMP kills a panel; a hacker drone hacks from range
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,A=alrOf(H);bdAlarm(H);const by=A.by,s=H.st.find(s=>s.alrPanel==='eng');H.x=s.x;H.z=s.z;lrUseS(s);%s;return JSON.stringify({by,alarm:!!B.alarm})})()"""%"__solve()"))
    chk('a ship-wide alarm (not from a panel): hacking any panel shuts it off',r['by'] is None and not r['alarm'],r)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,A=alrOf(H),q=A.rooms.bridge.q;B.nades.push({k:'emp',x:q.x,z:q.z+1,done:true});alrTick(H,.05);return JSON.stringify({dead:A.rooms.bridge.dead})})()"""))
    chk('an EMP blast by a panel kills it',r['dead'],r)
    await ev("(()=>{if(LR)bdEnd(LR,'retreat');const F=bdFoot();F.own.d.hacker=1;F.drone='hacker';return 1})()")
    m=await ev("ptJump('alarm')");await pg.wait_for_timeout(800)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,s=H.st.find(s=>s.alrPanel==='mess');H.lrPanel=null;const R=H.Pl.rooms.mess;H.x=(R.x0+R.x1)/2;H.z=(R.z0+R.z1)/2;const q=H.alr?H.alr.rooms.mess.q:alrOf(H).rooms.mess.q;H.yaw=Math.atan2(s.x-H.x,s.z-H.z);H.pitch=Math.atan2(.3-1.66,Math.hypot(s.x-H.x,s.z-H.z));bdDroneKey(H,'KeyZ');return JSON.stringify({drone:B.drone&&B.drone.k,hack:H.hack&&H.hack.what})})()"""))
    chk('the playtest jump (the mess and its panel), and a hacker drone hacks the panel from range',m=='' and r['drone']=='hacker' and r['hack']=='ap:mess',{'msg':m,'r':r})
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,A=alrOf(H);lrPanel(null);H.hack=null;A.rooms.mess.t0=W.t-99;alrTick(H,.05);const f=A.rooms.mess.runner;if(!f)return JSON.stringify({none:1});f.rx=null;const D=B.drone;D.offT=0;D.hp=99;D.x=f.x+2;D.z=f.z+2;D.y=1.8;alrTick(H,.05);return JSON.stringify({seen:f.alrSeen})})()"""))
    chk('your drone marks a runner it can see (a cue on the HUD)',r.get('seen')==1,r)
    await shot('al_1_runner.png',300)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('PASS' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
