# usage: python3 tools/tests/boardship.py   (DG_OUT=<folder> keeps screenshots)
# Boarding on foot, stage 2: an escort's interior (5 Dec 2026), run as the station's boarding exercise. The route and its
# three shut doors; the garrison (guards in the owner's style, an officer with the key, one security robot); your soldiers
# (a share of your companies each; one lost is that share lost); the bulkhead opening when the breach is clear; the hack
# (the right code opens the lock; running out of tries sets off the alarm and seals the doors); the torch; the key; the
# security console shutting the robot down; each step taking its share off the garrison; the helm; going down. Ledger exact.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(n,w=900):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    async def until(cond,secs=60):
      for i in range(int(secs*4)):
        if await ev(cond):return True
        await pg.wait_for_timeout(250)
      return False
    async def start():
      await ev("(()=>{if(LR)lrLeave(true);dockTab='home';if($('dock').hidden)openDock('home');renderDock();dockClick('bdex','');return 1})()");await until('!!(LR&&LR.bd)');
      # the checks below move the pieces themselves: nobody fires unless a check says so
      await ev("(()=>{if(!window.__see)window.__see=[BRD.g.see,BRD.r.see,BRD.ally.see];BRD.g.see=0;BRD.r.see=0;BRD.ally.see=0;return 1})()")
    kill="(room)=>{const H=LR;for(const f of H.bd.foes)if(f.room===room&&f.k!=='robot'&&!f.dead)bdHurtFoe(H,f,999);return 1}"
    await ev("(()=>{htLock=function(){};dockTab='home';renderDock();return 1})()")
    chk('the dock offers the boarding exercise',await pg.locator('#dock [data-act="bdex"]').count()==1)
    await start()
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,rc=iwReach(H);return JSON.stringify({rooms:rc.rooms,guards:B.foes.filter(f=>f.k==='guard').length,robot:B.foes.filter(f=>f.k==='robot').length,key:B.foes.filter(f=>f.key).length,allies:B.allies.length,share:B.allies[0].share,A:B.A,G:B.G,style:H.Pl.S.key,gates:Object.keys(H.gates).filter(k=>!H.gates[k].open).length})})()"))
    chk('aboard: the garrison (guards, an officer with the key, one robot), your soldiers standing for your companies, three doors shut',r['rooms']==['breach'] and r['guards']==10 and r['robot']==1 and r['key']==1 and r['allies']==6 and abs(r['share']*6-4)<1e-6 and r['A']==4 and abs(r['G']-4)<1e-6 and r['gates']==3,r)
    await ev("(()=>{const H=LR;H.x=0;H.z=-1.2;H.yaw=Math.PI;H.pitch=-.05;return 1})()");await shot('1_breach_with_your_soldiers.png',1800)
    # the breach cleared: the bulkhead opens, the garrison loses its share
    await ev("(%s)('breach')"%kill);await until('LR.gates.g0.open')
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;return JSON.stringify({open:H.gates.g0.open,G:B.G,rooms:iwReach(H).rooms})})()"))
    chk('the breach clear: the bulkhead opens and the garrison is down 15%',r['open'] and abs(r['G']-4*.85)<1e-6 and 'mess' in r['rooms'] and 'eng' not in r['rooms'],r)
    await ev("(()=>{const H=LR;H.x=0;H.z=-13.5;H.yaw=Math.PI+.25;H.pitch=-.03;H.room='mess';return 1})()");await shot('2_crew_mess_guards.png',1500)
    # the door lock: the puzzle, solved
    await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='g1');H.x=s.x;H.z=s.z;H.room='mess';H.yaw=Math.PI;lrUseS(s);return 1})()");await pg.wait_for_timeout(500)
    r=json.loads(await ev("(()=>{const H=LR,Q=H.hack;return JSON.stringify({panel:H.panel,len:Q.code.length,tries:Q.tries})})()"));chk('the door lock opens the hacking puzzle (tier 1: three symbols, five tries)',r['panel']=='hack' and r['len']==3 and r['tries']==5,r)
    await ev("(()=>{const H=LR,Q=H.hack,c=Q.code,w=c.map(x=>x%4+1);for(const d of w)bdHackKey(H,d);return 1})()");await shot('3_hacking_puzzle.png',500)
    r=json.loads(await ev("(()=>{const H=LR,Q=H.hack;const fb=Q.log[0];for(const d of Q.code.slice())bdHackKey(H,d);return JSON.stringify({fb,open:H.gates.g1.open,panel:H.panel,alarm:!!H.bd.alarm})})()"))
    chk('a wrong try costs one and tells you what was right; the right code opens the door',r['fb']['ex']==0 and r['open'] and r['panel'] is None and not r['alarm'],r)
    # engineering: the robot, the security console
    await ev("(()=>{const H=LR;H.x=3;H.z=-30.4;H.yaw=Math.PI+.2;H.pitch=-.02;H.room='eng';return 1})()");await shot('4_engineering_robot.png',1500)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,s=H.st.find(s=>s.id==='sec'),G0=B.G;lrUseS(s);const t=H.hack.tier;for(const d of H.hack.code.slice())bdHackKey(H,d);const rb=B.foes.find(f=>f.k==='robot');bdShipTick(H,0);return JSON.stringify({tier:t,off:!!rb.off,dG:B.G/G0})})()"))
    chk('the security console (a tier harder) shuts the robot down: the garrison is down a further 20%',r['tier']==1 and r['off'] and abs(r['dG']-.8)<1e-6,r)
    # the key
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,s=H.st.find(s=>s.id==='g2');lrUseS(s);const locked=!H.gates.g2.open;const o=B.foes.find(f=>f.key);bdHurtFoe(H,o,999);H.x=o.x;H.z=o.z;bdShipTick(H,0);const key=B.key;lrUseS(s);return JSON.stringify({locked,key,open:H.gates.g2.open})})()"))
    chk('the bridge door wants the key: the officer drops it, you pick it up, it opens',r['locked'] and r['key'] and r['open'],r)
    # the bridge
    await ev("(()=>{const H=LR;H.x=-3;H.z=-48.4;H.yaw=Math.PI-.3;H.pitch=-.03;H.room='bridge';return 1})()");await shot('5_bridge.png',1500)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,s=H.st.find(s=>s.id==='helm');lrUseS(s);return JSON.stringify({in:!!LR,msg:B.msg})})()"));chk('the helm refuses while the bridge is held',r['in'] and 'Clear' in r['msg'],r)
    await ev("(%s)('eng')"%kill);await ev("(%s)('mess')"%kill);await ev("(%s)('bridge')"%kill);await ev("(()=>{bdShipTick(LR,0);return 1})()")
    g=await ev("LR.bd.G");chk('every compartment cleared and the robot out: 4 x .85^4 x .8 left of the garrison',abs(g-4*.85**4*.8)<1e-6,g)
    r=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='helm');lrUseS(s);return JSON.stringify({out:!LR,last:BD_LAST,dock:!$('dock').hidden})})()"))
    chk('taking the helm ends it: a win, with the companies you have left',r['out'] and r['last']['res']=='win' and r['last']['A']==4 and r['dock'],r)
    # ---- again: a failed hack, the alarm, the torch; soldiers lost; going down
    await start();await ev("(%s)('breach')"%kill);await until('LR.gates.g0.open')
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,s=H.st.find(s=>s.id==='g1'),G0=B.G;H.x=s.x;H.z=s.z;H.room='mess';lrUseS(s);const n=H.hack.tries;for(let i=0;i<n;i++){const w=H.hack.code.map(x=>x%4+1);for(const d of w)bdHackKey(H,d)}return JSON.stringify({alarm:!!B.alarm,sealed:[!!H.gates.g1.sealed,!!H.gates.g2.sealed],open:!!H.gates.g1.open,dG:B.G/G0,alert:B.foes.filter(f=>!f.dead&&f.seen).length})})()"))
    chk('out of tries: the alarm goes, the doors still shut are sealed, every guard is alert, the garrison rallies 10%',r['alarm'] and r['sealed']==[True,True] and not r['open'] and abs(r['dG']-1.1)<1e-6 and r['alert']==9,r)
    await shot('6_alarm_sealed_door.png',600)
    await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='g1');lrUseS(s);return 1})()");await until('LR.bd.cut&&LR.bd.cut.t>3',90);await shot('7_cutting_with_the_torch.png',0)
    await ev("(()=>{const H=LR;H.x=-4;H.z=-16;return 1})()");await until('!LR.bd.cut',20);a=await ev("LR.gates.g1.open")
    await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='g1');H.x=s.x;H.z=s.z;lrUseS(s);return 1})()");ok=await until('LR.gates.g1.open',180)
    chk('the torch cuts a sealed door if you stay by it (walk away and it stops)',not a and ok)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,a=B.allies[0],A0=B.A;bdHurtAlly(H,a,999);return JSON.stringify({dead:a.dead,dA:A0-B.A,share:a.share})})()"))
    chk('a soldier lost is its share of your companies lost',r['dead'] and abs(r['dA']-r['share'])<1e-9,r)
    # a live exchange: guards and soldiers fire on each other
    await ev("(()=>{BRD.g.see=__see[0];BRD.r.see=__see[1];BRD.ally.see=__see[2];const H=LR,B=H.bd;B.trail.length=0;B.trN=0;for(const a of B.allies)a.wi=null;for(let z=-3;z>=-16;z-=.7){B.trail.push([0,z]);B.trN++}H.x=0;H.z=-16;H.room='mess';H.yaw=Math.PI;B.hp=1e7;return 1})()")
    await until('LR.bd.allies.filter(a=>!a.dead&&a.z<-11).length>=3',90)
    ok=await until("LR.bd.foes.some(f=>f.room==='mess'&&(f.dead||f.hp<BRD.g.hp||f.armor<BRD.g.armor))&&(LR.bd.allies.some(a=>a.dead&&a!==LR.bd.allies[0]||!a.dead&&a.hp<BRD.ally.hp)||LR.bd.armor<BRD.armor)",150);await ev('(()=>{LR.bd.hp=BRD.hp;return 1})()');await shot('8_firefight_in_the_mess.png',0);await ev('(()=>{if(LR)LR.bd.hp=1e7;return 1})()')
    chk('your soldiers follow you through the bulkhead and trade fire with the guards',ok and await ev("LR.bd.allies.filter(a=>!a.dead&&a.z<-11).length>=3"),await ev("JSON.stringify({allies:LR.bd.allies.filter(a=>!a.dead).map(a=>[Math.round(a.x),Math.round(a.z),Math.round(a.hp)])})"))
    await ev("(()=>{bdHurtMe(LR,1e9);return 1})()");await until('!LR',60)
    r=json.loads(await ev("JSON.stringify({out:!LR,last:BD_LAST,docked:S.player.docked})"));chk('going down ends it as a loss for you (the exercise: no stakes)',r['out'] and r['last']['res']=='down' and r['docked']=='station',r)
    led=await ev(LED);chk('ledger exact',led=='exact',led);chk('no errors',not errs,errs[:5]);await b.close()
  print('FAILED: '+', '.join(fails) if fails else 'ALL OK',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
