# usage: python3 tools/tests/breach.py   (DG_OUT=<folder> keeps screenshots)
# The breach (the user, 7 Dec 2026): every boarding opens in your own bay against the target's hull, your first squad stacked at the
# breach point; "Charges set" (F or G blows them, or they fire by themselves); a countdown; the blast opens the hull door; defenders
# near the hole stagger or are blinded; your teams are ordered to clear the first compartment. Hold Space skips after the first
# time. The bay is not one of the target's compartments (no garrison; the route order unchanged). A real boarding by an Assault Bay
# and the corvette's troop bay (named for how you came). The playtest jump. Ledger exact.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
STATE="""(()=>{const H=LR;if(!H||!H.bd)return JSON.stringify({LR:!!H});const B=H.bd,Pl=H.Pl,R=Pl.rooms.bay,first=Pl.ord[0],F=Pl.rooms[first];return JSON.stringify({LR:true,s:H.brc&&H.brc.s,room:bdRoomAt(H,H.x,H.z),bay:!!R,bayName:R&&R.name,ordHasBay:Pl.ord.includes('bay'),first,hull:H.gates.hull&&H.gates.hull.open,
  alliesInBay:B.allies.filter(a=>!a.dead&&!a.pid).every(a=>bdRoomAt(H,a.x,a.z)==='bay'),nAllies:B.allies.length,guardsInBay:B.foes.filter(f=>f.room==='bay').length,guardsFirst:B.foes.filter(f=>f.room===first&&!f.dead).length,ob:bdObjective(H)})})()"""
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
    async def until(c,secs):
      for i in range(int(secs*4)):
        if await ev(c):return True
        await pg.wait_for_timeout(250)
      return False
    await ev("(()=>{htLock=function(){};BRD.g.see=0;BRD.r.see=0;BRD.ally.see=0;BRD.drone.see=0;S.ledger0=ledger();return 1})()")
    # ---- the exercise (an escort), from the playtest jump
    m=await ev("ptJump('breach')");await pg.wait_for_timeout(1200)
    r=json.loads(await ev(STATE))
    chk('the boarding opens in your assault bay: the charges set, your first squad stacked in the bay at the breach point, the hull door shut, nobody of theirs in the bay',m=='' and r['LR'] and r['s']=='set' and r['room']=='bay' and r['bayName']=='Your assault bay' and r['alliesInBay'] and r['nAllies']==4 and not r.get('hull') and r['guardsInBay']==0 and 'charges' in r['ob'].lower(),{'msg':m,'r':r})
    chk('the bay is not one of the target\'s compartments (the route order and the garrison are the target\'s own)',not r['ordHasBay'] and r['guardsFirst']>0,r)
    await ev("(()=>{const H=LR;H.yaw=Math.PI;H.pitch=-.05;return 1})()");await shot('br_0_set.png',1200)
    # F blows them: the countdown, then the blast
    await pg.keyboard.press('KeyF');await pg.wait_for_timeout(300)
    r=json.loads(await ev("JSON.stringify({s:LR.brc.s})"))
    chk('F at the charges starts the countdown',r['s']=='count',r)
    await shot('br_1_count.png',400)
    # (the headless browser runs the game's clock slowly: the countdown's elapsed time is brought forward, then the game's own tick runs it)
    await ev("(()=>{LR.brc.t0-=BRH.count;brcTick(LR,.05);return 1})()");ok=await until("!!(LR&&LR.gates.hull&&LR.gates.hull.open)",8)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,bay=H.Pl.lay.bay,near=B.foes.filter(f=>!f.dead&&f.k!=='robot'&&Math.hypot(f.x-bay.x,f.z-bay.z)<BRH.stagR);return JSON.stringify({s:H.brc.s,near:near.length,hit:near.filter(f=>f.rx&&(f.rx.k==='stagger'||f.rx.k==='blinded')).length,orders:B.teams.map(T=>T.order.k+':'+(T.order.room||'')),first:H.Pl.ord[0],seen:bdFoot().brcSeen})})()"""))
    chk('the charges blow: the hull door opens, defenders near the hole stagger, every team is ordered to clear the first compartment',ok and r['s'] in ('blow','done') and r['hit']==r['near'] and all(o=='clear:'+r['first'] for o in r['orders']) and r['seen']==1,r)
    await shot('br_2_blown.png',200)
    led=await ev(LED);chk('ledger exact after the breach',led=='exact',led)
    # after the first time: hold Space to skip
    m=await ev("(()=>{bdFoot().brcSeen=1;W.bdViaNext=null;return ptEx('escort',H=>{},true)})()");await pg.wait_for_timeout(800)
    await pg.keyboard.down('Space');await pg.wait_for_timeout(400);await ev("(()=>{const H=LR;for(let i=0;i<12;i++)brcTick(H,.05);return 1})()");await pg.keyboard.up('Space')
    r=json.loads(await ev("JSON.stringify({s:LR&&LR.brc&&LR.brc.s,hull:!!(LR&&LR.gates.hull&&LR.gates.hull.open)})"))
    chk('after the first time, holding Space skips straight to the blast',r.get('hull') and r['s'] in ('blow','done'),r)
    # left alone, they fire by themselves
    m=await ev("(()=>{bdFoot().brcSeen=0;return ptEx('escort',H=>{},true)})()");await pg.wait_for_timeout(500)
    await ev("(()=>{const H=LR;H.brc.t0-=BRH.auto;brcTick(H,.05);const s1=H.brc.s;H.brc.t0-=BRH.count;brcTick(H,.05);window.__s1=s1;return 1})()");ok=await until("!!(LR&&LR.gates.hull&&LR.gates.hull.open&&__s1==='count')",8)
    chk('left alone, the charges fire by themselves after their wait (then the countdown)',ok)
    # a real boarding by the corvette's troop bay: the bay is named for it
    m=await ev("ptJump('breachcv')");await pg.wait_for_timeout(1000)
    r=json.loads(await ev(STATE))
    chk('from a corvette\'s troop module the bay is your troop bay (a destroyer: the same breach)',m=='' and r['LR'] and r['bayName']=='Your troop bay' and r['s']=='set',{'msg':m,'r':r})
    # a real boarding with an Assault Bay: the playtest's stormed core opens at the breach too
    m=await ev("ptJump('core')");await pg.wait_for_timeout(1500)
    r=json.loads(await ev(STATE))
    chk('a real boarding (a power\'s home core, by the Assault Bay) opens in the assault bay at the breach',m=='' and r['LR'] and r['s']=='set' and r['room']=='bay' and r['bayName']=='Your assault bay',{'msg':m,'r':r})
    # ---- more than one door: a carrier's extra doorways are the same checkpoint as their pair, reachable, clear, the panels off them
    m=await ev("(()=>{if(LR)bdEnd(LR,'retreat');return ptJump('doors')})()");await pg.wait_for_timeout(1000)
    r=json.loads(await ev("""(()=>{const H=LR,P=H.Pl,X=P.doors.filter(d=>d.L&&d.L.x2);const same=X.every(d=>{const f=P.doors.find(o=>o!==d&&o.A===d.A&&o.B===d.B&&!(o.L&&o.L.x2));return f&&(!!f.gate)===(!!d.gate)&&(!d.gate||P.gk[f.gate]===P.gk[d.gate])});
      const st=H.st.filter(s=>s.gate&&X.some(d=>d.gate===s.gate)).every(s=>!!lrFloorAt(P,s.x,s.z,s.y||0));for(const k in H.gates)H.gates[k].open=true;P._nav=null;const reach=iwReach(H).rooms;
      const panelsClear=(P.alarmPanels||[]).every(q=>!P.doors.some(d=>Math.abs(d.x-q.x)<d.w/2+.9&&Math.abs(d.z-q.z)<1.2));const db=X.length?X.map(d=>d.A.id+'>'+d.B.id+':'+(d.gate?P.gk[d.gate]:'open')):[];
      return JSON.stringify({n:X.length,db,same,st,all:P.ord.every(id=>reach.includes(id)),panelsClear})})()"""))
    chk('more than one door (a carrier, or the next big hull with them): every extra doorway is the same checkpoint as its pair, its station on the deck, every compartment reachable, the alarm panels clear of the doorways',m=='' and r['n']>0 and r['same'] and r['st'] and r['all'] and r['panelsClear'],{'msg':m,'r':r})
    await ev("(()=>{if(LR)bdEnd(LR,'retreat');return 1})()")
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('PASS' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
