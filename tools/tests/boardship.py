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
      await ev("(()=>{if(!window.__see)window.__see=[BRD.g.see,BRD.r.see,BRD.ally.see,BRD.drone.see];BRD.g.see=0;BRD.r.see=0;BRD.ally.see=0;BRD.drone.see=0;return 1})()")
    kill="(room)=>{const H=LR;for(const f of H.bd.foes)if(f.room===room&&f.k!=='robot'&&!f.dead)bdHurtFoe(H,f,999);return 1}"
    await ev("(()=>{htLock=function(){};dockTab='home';renderDock();return 1})()")
    chk('the dock offers the boarding exercise',await pg.locator('#dock [data-act="bdex"]').count()==1)
    await start()
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,rc=iwReach(H);return JSON.stringify({rooms:rc.rooms,guards:B.foes.filter(f=>f.k==='guard').length,robot:B.foes.filter(f=>f.k==='robot').length,key:B.foes.filter(f=>f.key).length,allies:B.allies.length,share:B.allies[0].share,A:B.A,G:B.G,style:H.Pl.S.key,gates:Object.keys(H.gates).filter(k=>!H.gates[k].open).length})})()"))
    chk('aboard: the garrison (guards, an officer with the key, one robot), your soldiers standing for your companies, three doors shut',r['rooms']==['breach'] and r['guards']==14 and r['robot']==1 and r['key']==1 and r['allies']==6 and abs(r['share']*6-4)<1e-6 and r['A']==4 and abs(r['G']-4)<1e-6 and r['gates']==3,r)
    await ev("(()=>{const H=LR;H.x=0;H.z=-1.2;H.yaw=Math.PI;H.pitch=-.05;return 1})()");await shot('1_breach_with_your_soldiers.png',1800)
    # nothing repeats nonstop: twenty seconds standing in the breach, the garrison awake and firing at soldiers and drone working, and no one sound is called for more than a sane number of times
    await ev("(()=>{window.__s0=Object.assign({},BD_SND);window.__st0=W.t;BRD.drone.see=__see[3];LR.bd.hp=1e7;return 1})()");await until('W.t-__st0>20',240)
    r=json.loads(await ev("(()=>{const o={};for(const k in BD_SND)o[k]=BD_SND[k]-(__s0[k]||0);BRD.drone.see=0;LR.bd.hp=BRD.hp;return JSON.stringify(o)})()"));worst=max(r.values()) if r else 0
    chk('twenty idle seconds aboard: no sound is called for more than 8 times (no beeping on a timer)',worst<=8 and r.get('droneScan',0)<=3,r)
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
    # the bridge door is a proper checkpoint: shut to walking and to sight; F without the key starts a harder hack and opens nothing
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,s=H.st.find(s=>s.id==='g2'),D=H.Pl.doors.find(d=>d.gate==='g2');H.x=s.x;H.z=s.z;H.room='eng';const walk0=!!lrFloorAt(H.Pl,D.x,D.z,0),see0=bdLOS(H,[D.x,1.5,D.z+1.5],[D.x,1.5,D.z-1.5]);lrUseS(s);const panel=H.panel,tier=H.hack&&H.hack.tier,what=H.hack&&H.hack.what;lrPanel(null);lrUseS(s);lrPanel(null);lrUseS(s);lrPanel(null);return JSON.stringify({walk0,see0,panel,tier,what,open:!!H.gates.g2.open,cut:!!B.cut})})()"))
    chk('the bridge door is locked: no walking or seeing through it; F without the key only starts the hack (a tier harder); F again and again opens nothing',not r['walk0'] and not r['see0'] and r['panel']=='hack' and r['tier']==1 and r['what']=='g2' and not r['open'] and not r['cut'],r)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,s=H.st.find(s=>s.id==='g2'),D=H.Pl.doors.find(d=>d.gate==='g2');const o=B.foes.find(f=>f.key);bdHurtFoe(H,o,999);const sx=H.x,sz=H.z;H.x=o.x;H.z=o.z;bdShipTick(H,0);const key=B.key;H.x=sx;H.z=sz;lrUseS(s);return JSON.stringify({key,open:!!H.gates.g2.open,walk:!!lrFloorAt(H.Pl,D.x,D.z,0)})})()"))
    chk('the officer drops the key, you pick it up, and it opens the bridge door',r['key'] and r['open'] and r['walk'],r)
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
    chk('out of tries: the alarm goes, the doors still shut are sealed, every guard is alert, the garrison rallies 10%',r['alarm'] and r['sealed']==[True,True] and not r['open'] and abs(r['dG']-1.1)<1e-6 and r['alert']==12,r)
    await shot('6_alarm_sealed_door.png',600)
    # the alarm brings reinforcements, out of the garrison
    g0=await ev("LR.bd.G");ok=await until("LR.bd.foes.filter(f=>f.rf).length>=2",60)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,L=B.foes.filter(f=>f.rf),G1=B.G;bdHurtFoe(H,L[0],9999);return JSON.stringify({n:L.length,rooms:L.map(f=>f.room),fig:L.every(f=>!!f.n),waves:B.waves,G1,G2:B.G,share:BRD.reinf.share*B.G0/B.n0,cleared:Object.keys(B.clear)})})()"))
    chk('a few seconds into the alarm a wave arrives in a compartment not yet cleared; it adds nothing to the garrison, and one put down takes its share off',ok and r['n']==2 and r['waves']==1 and all(x not in r['cleared'] for x in r['rooms']) and abs(r['G1']-g0)<1e-9 and abs(r['G1']-r['G2']-r['share'])<1e-9,r)
    await ev("(()=>{const H=LR,f=H.bd.foes.find(f=>f.rf&&!f.dead);H.x=f.x+1.5;H.z=f.z+6;H.yaw=Math.atan2(f.x-H.x,f.z-H.z);H.pitch=-.05;return 1})()");await shot('14_reinforcements_arrive.png',900)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,s=H.st.find(s=>s.id==='sec');lrUseS(s);for(const d of H.hack.code.slice())bdHackKey(H,d);const w=B.waves;return JSON.stringify({alarm:!!B.alarm,sealed:!!H.gates.g1.sealed,w})})()"))
    await ev("(()=>{window.__t2=W.t;return 1})()");await until('W.t-__t2>BRD.reinf.every+3',240);w2=await ev("LR.bd.waves")
    chk('the security console silences the alarm: no more waves (the sealed doors stay sealed)',not r['alarm'] and r['sealed'] and w2==r['w'],{'r':r,'w2':w2})
    await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='g1');H.x=s.x;H.z=s.z;H.room='mess';H.yaw=Math.PI;return 1})()")
    trace="(()=>{clearInterval(window.__tr);window.__tr=setInterval(()=>{try{const H=LR,c=H&&H.bd&&H.bd.cut;if(!c||!window.__trace){return}const p=bdCutAt(c,c.d+.1),D=c.D,e=bdEye(H),x=c.ns?D.x+p[0]:D.x+c.sd*.12,z=c.ns?D.z+c.sd*.12:D.z+p[0],y=D.y+p[1]+(window.__off||0);H.yaw=Math.atan2(x-e[0],z-e[2]);H.pitch=Math.atan2(y-e[1],Math.hypot(x-e[0],z-e[2]));H.bd.trig=true}catch(x){}},20);return 1})()"
    r0=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='g1');lrUseS(s);const f=!!H.bd.cut;bdKey(H,'KeyT');const c=H.bd.cut;return JSON.stringify({f,t:!!c,len:c&&c.len,frame:c&&c.P===BRD.torch.frame})})()"));chk('a sealed door ignores F; T lights the torch and marks the cut line (the whole frame on a sealed door)',not r0['f'] and r0['t'] and r0['frame'] and r0['len']>5,r0)
    await ev("(()=>{window.__t1=W.t;return 1})()");await until('W.t-__t1>2',40);d0=await ev("LR.bd.cut.d");chk('lit but not traced, nothing is cut',d0==0,d0)
    await ev(trace);await ev("(()=>{window.__trace=1;window.__off=.8;LR.bd.trig=true;window.__t1=W.t;return 1})()");await until('W.t-__t1>2',40);d1=await ev("LR.bd.cut.d");chk('fire held off the line cuts nothing',d1==0,d1)
    await ev("(()=>{window.__off=0;return 1})()");await until('LR.bd.cut&&LR.bd.cut.d>1.6',120);await ev("(()=>{window.__trace=0;LR.bd.trig=false;return 1})()");await shot('7_cutting_with_the_torch.png',300)
    d2=await ev("LR.bd.cut.d");await ev("(()=>{const H=LR;H.x=-4;H.z=-16;return 1})()");await until('!LR.bd.cut',20);a=await ev("LR.gates.g1.open")
    await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='g1');H.x=s.x;H.z=s.z;bdKey(H,'KeyT');window.__trace=1;return 1})()");ok=await until('LR.gates.g1.open',240);await ev("(()=>{window.__trace=0;if(LR)LR.bd.trig=false;return 1})()")
    chk('tracing the line with fire held cuts along it; walking away puts the torch out; tracing all of it drops the panel',d2>1.6 and not a and ok,{'d':d2})
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,a=B.allies[0],A0=B.A;bdHurtAlly(H,a,999);return JSON.stringify({dead:a.dead,dA:A0-B.A,share:a.share})})()"))
    chk('a soldier lost is its share of your companies lost',r['dead'] and abs(r['dA']-r['share'])<1e-9,r)
    # ---- orders to the fire teams (all quiet: nobody can see anybody yet)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;return JSON.stringify({teams:B.allies.map(a=>a.team),sel:B.sel,k:B.teams.map(T=>T.order.k)})})()"))
    chk('two fire teams, both following, orders going to both',sorted(set(r['teams']))==[0,1] and r['sel']==2 and r['k']==['follow','follow'],r)
    await ev("(()=>{const H=LR,B=H.bd;H.x=0;H.z=-6;H.room='breach';H.yaw=Math.PI;H.pitch=0;B.trail.length=0;B.trN=0;for(const a of B.allies){a.wi=null;if(!a.dead){a.x=(a.team?1:-1)*1.2;a.z=-3-B.allies.indexOf(a)*.5}}bdKey(H,'Digit2');window.__p0=B.allies.filter(a=>!a.dead).map(a=>[a.x,a.z]);window.__t0=W.t;H.z=-9;return 1})()")
    await until('W.t-__t0>2.5',60);r=json.loads(await ev("(()=>{const B=LR.bd,L=B.allies.filter(a=>!a.dead);return JSON.stringify({moved:Math.max(...L.map((a,i)=>Math.hypot(a.x-__p0[i][0],a.z-__p0[i][1]))),st:L[0].state})})()"))
    chk('2 hold: they stay where they are while you walk on',r['moved']<.05 and r['st']=='holding',r)
    await ev("(()=>{const H=LR;H.x=0;H.z=-3;H.yaw=Math.PI;H.pitch=-.28;bdKey(H,'Digit3');return 1})()");o=json.loads(await ev("JSON.stringify(LR.bd.teams[0].order)"))
    ok=await until("LR.bd.allies.filter(a=>!a.dead).every(a=>Math.hypot(a.x-LR.bd.teams[0].order.x,a.z-LR.bd.teams[0].order.z)<1.8)",90)
    chk('3 move: they go to the spot you aim at',ok and o['k']=='move' and o['z']<-5,o);await ev("(()=>{const H=LR;H.x=3.5;H.z=-2;H.yaw=Math.PI+.5;H.pitch=-.12;return 1})()");await shot('9_order_move_there_team_panel.png',1200)
    await ev("(()=>{const H=LR;bdKey(H,'Tab');bdKey(H,'Digit1');return 1})()");r=json.loads(await ev("JSON.stringify({sel:LR.bd.sel,k:LR.bd.teams.map(T=>T.order.k)})"))
    chk('Tab picks a team: an order then goes to that team alone',r['sel']==0 and r['k']==['follow','move'],r);await ev("(()=>{bdKey(LR,'Tab');bdKey(LR,'Tab');return LR.bd.sel})()")
    # breach: the open bulkhead doorway into the mess, with a flash
    await ev("(()=>{const H=LR;H.x=0;H.z=-7;H.room='breach';H.yaw=Math.PI;H.pitch=0;bdKey(H,'Digit6');return 1})()");o=json.loads(await ev("JSON.stringify(LR.bd.teams[0].order)"))
    ok=await until("LR.bd.allies.filter(a=>!a.dead).every(a=>a.stk)",120);r=json.loads(await ev("(()=>{const B=LR.bd,L=B.allies.filter(a=>!a.dead);return JSON.stringify({z:L.map(a=>Math.round(a.z*10)/10),x:L.map(a=>Math.round(a.x*10)/10),st:L.map(a=>a.state),flash:B.flash})})()"))
    chk('6 breach: both teams stack either side of the doorway, on the near side, and wait for the go',ok and o['room']=='mess' and all(z>-12 for z in r['z']) and all(abs(x)>1.2 for x in r['x']) and set(r['st'])=={'stacked'} and r['flash']==3,{'o':o,'r':r})
    await ev("(()=>{const H=LR;H.x=0;H.z=-3.2;H.yaw=Math.PI;H.pitch=-.06;return 1})()");await shot('10_stacked_at_the_doorway.png',1200)
    await ev("(()=>{bdKey(LR,'KeyG');return 1})()");ok=await until("LR.bd.foes.some(f=>f.room==='mess'&&!f.dead&&f.stunT>W.t)",40);r=json.loads(await ev("(()=>{const B=LR.bd;return JSON.stringify({flash:B.flash,stun:B.foes.filter(f=>f.room==='mess'&&!f.dead&&f.stunT>W.t).length,robot:!!B.foes.find(f=>f.k==='robot').stunT,snd:BD_SND.flashbang})})()"))
    ok2=await until("LR.bd.allies.filter(a=>!a.dead&&a.z<-12.5).length>=3",90)
    chk('G: the flash goes in (one spent), the guards beyond are stunned (never the robot), and the teams go in to clear',ok and ok2 and r['flash']==2 and r['stun']>=1 and not r['robot'] and r['snd']>=1,r)
    await ev("(()=>{const H=LR;H.x=0;H.z=-13.2;H.room='mess';H.yaw=Math.PI;bdKey(H,'Digit5');return 1})()");ok=await until("LR.bd.allies.filter(a=>!a.dead&&a.cv&&a.cv.st!=='go').length>=2",120)
    chk('5 take cover: they go to cover against the nearest of the garrison',ok,await ev("JSON.stringify(LR.bd.allies.filter(a=>!a.dead).map(a=>a.state))"))
    await ev("(()=>{bdKey(LR,'Digit1');return 1})()")
    # the drone; the sounds; the world outside shut out
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,D=B.drone,n0=BD_DUCKED;SFX.boom(100,1);SFX.mineOn();const d1=BD_DUCKED-n0;SFX.clunk();return JSON.stringify({drone:!!D,near:Math.hypot(D.x-H.x,D.z-H.z)<5,ducked:d1,after:BD_DUCKED-n0})})()"))
    chk('your drone rides with you; on foot the world outside is not heard (blasts, mining), the door clunk still is',r['drone'] and r['near'] and r['ducked']==2 and r['after']==2,r)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,D=B.drone;H.x=0;H.z=-14;H.yaw=Math.PI;H.pitch=-.2;bdKey(H,'KeyB');const free=D.free;bdKey(H,'KeyB');bdKey(H,'KeyZ');const sc=D.scout&&[D.scout.x,D.scout.z];return JSON.stringify({name:BRD.drone.name,hp:D.hp,free,free2:D.free,sc})})()"));ok=await until("LR.bd.drone.scout&&Math.hypot(LR.bd.drone.x-LR.bd.drone.scout.x,LR.bd.drone.z-LR.bd.drone.scout.z)<1.5",60);m=await ev("LR.bd.drone.mode");await ev("(()=>{bdKey(LR,'KeyZ');return 1})()")
    chk('the drone has a name, health and orders: B holds its fire, Z sends it to scout where you aim and recalls it',r['name'] and r['hp']==60 and r['free'] is False and r['free2'] is True and r['sc'] and r['sc'][1]<-16 and ok and m in('scouting','marking','attacking') and not await ev("!!LR.bd.drone.scout"),{'r':r,'mode':m})
    await ev("(()=>{BRD.drone.see=__see[3];const H=LR;H.x=0;H.z=-14;return 1})()");ok=await until("LR.bd.foes.some(f=>!f.dead&&W.t-(f.mark||-9)<1)",60);chk('the drone marks what it can see (health, armour and whether they know)',ok);await shot('11_drone_marks.png',600)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;H.x=0;H.z=-13.5;H.room='mess';H.yaw=Math.PI;H.pitch=.05;H.keys.KeyV=true;return JSON.stringify({g:B.gren,sel:B.gsel})})()"));await until('LR.bd.cook>0',20)
    chk('you carry one stack of one type (three frags by default); holding V brings one up',r['g']=={'frag':3} and r['sel']=='frag',r);await shot('13_grenades_hud_and_throw_arc.png',400)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,P=bdThrowPath(H),L=P[P.length-1];H.keys.KeyV=false;bdNadeTick(H);return JSON.stringify({land:[L[0],L[2]],n:B.gren.frag,fly:B.nades.filter(N=>N.mine&&!N.done).length,cook:B.cook})})()"))
    ok=await until("LR.bd.nades.every(N=>!N.mine)||LR.bd.nades.some(N=>N.mine&&N.done)",40)
    chk('letting go throws it along the arc shown (one frag spent); it goes off on its fuse',r['n']==2 and r['fly']==1 and r['cook']<0 and r['land'][1]<-17 and ok and await ev("BD_SND.frag>0"),r)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,rb=B.foes.find(f=>f.k==='robot');bdKey(H,'KeyX');const same=B.gsel==='frag';B.gsel='emp';B.gren={emp:1};const sel=B.gsel,x0=H.x,z0=H.z,rm=H.room;rb.off=false;H.secDone=false;H.x=rb.x;H.z=rb.z+5;H.yaw=Math.PI;H.pitch=-.1;H.keys.KeyV=true;bdNadeTick(H);H.keys.KeyV=false;bdNadeTick(H);const N=B.nades.find(N=>N.k==='emp');N.t=W.t;bdNadeTick(H);H.x=x0;H.z=z0;H.room=rm;B.gsel='gas';B.gren={gas:1};const g=B.foes.find(f=>!f.dead&&f.k!=='robot'&&f.room==='mess');let gas=null;if(g){const hp0=g.hp+g.armor;B.nades.push({k:'gas',gk:'gas',pts:[[g.x,1,g.z,0],[g.x,.1,g.z,.1]],t0:W.t,t:W.t,x:g.x,z:g.z,mine:1});bdNadeTick(H);gas={cloud:B.clouds.length,hurt:hp0-(g.hp+g.armor),cough:g.stunT>W.t}}B.gsel='frag';B.gren={frag:2};return JSON.stringify({same,sel,emp:B.gren.emp||0,off:!!rb.off,back:rb.empT-W.t,gas,pick:[bdGrenPick(),bdGrenNext(),bdGrenNext(),bdGrenNext(),bdGrenNext()]})})()"))
    chk('no switching type on foot; the type is picked beforehand (frag, EMP, stun, gas); an EMP shuts the robot down for a while; gas hangs, hurts and chokes',r['same'] and r['pick']==['frag','emp','stun','gas','frag'] and r['off'] and 10<r['back']<=18 and r['gas'] and r['gas']['cloud']==1 and r['gas']['hurt']>0 and r['gas']['cough'],r)
    await ev("(()=>{const H=LR;H.bd.lineup=true;H.x=0;H.z=-6;H.room='breach';H.yaw=0;H.pitch=0;return 1})()");await shot('15_grenade_lineup_frag_emp_stun_gas.png',900);await ev("(()=>{LR.bd.lineup=false;LR.x=0;LR.z=-13.5;LR.room='mess';LR.yaw=Math.PI;return 1})()")
    await ev("(()=>{const H=LR;H.bd.heat=0;H.bd.lock=0;bdShoot(H);window.__sx=H.x;return 1})()")
    for i in range(8):await ev("(()=>{LR.x=__sx+((%d%%2)?1.2:0);return 1})()"%i);await pg.wait_for_timeout(700)
    r=json.loads(await ev("JSON.stringify(BD_SND)"));need=['fire','door','hackKey','hackBad','alarm','torch','step','order','droneScan','fall','flashbang','nade','frag','emp']
    chk('on-foot sounds are called for: carbine, doors, hacking, alarm, torch, footsteps, orders, drone, a body falling, the flash',all(r.get(k,0)>0 for k in need),{k:r.get(k,0) for k in need})
    r=json.loads(await ev("JSON.stringify({zip:!!JSON.parse(document.getElementById('sndpack').textContent).d.zip,kinds:Object.keys(BD_LAS)})"));chk('the laser zip is in the sound pack, with a variant per weapon (and for guards and the robot)',r['zip'] and all(k in r['kinds'] for k in['carbine','pistol','rifle','shotgun','guard','robot']),r)
    # a live exchange: guards and soldiers fire on each other
    await ev("(()=>{BRD.g.see=__see[0];BRD.r.see=__see[1];BRD.ally.see=__see[2];BRD.drone.see=__see[3];const H=LR,B=H.bd;B.trail.length=0;B.trN=0;for(const a of B.allies)a.wi=null;for(let z=-3;z>=-16;z-=.7){B.trail.push([0,z]);B.trN++}H.x=0;H.z=-16;H.room='mess';H.yaw=Math.PI;B.hp=1e7;return 1})()")
    await until('LR.bd.allies.some(a=>!a.dead&&a.z<-10.8&&a.z>-13)',60);await ev("(()=>{const H=LR;window.__pp=[H.x,H.z,H.yaw,H.pitch,H.room];H.x=3.2;H.z=-5.5;H.room='breach';H.yaw=Math.PI+.45;H.pitch=-.08;return 1})()");await shot('16_squad_through_the_doorway.png',500);await ev("(()=>{const H=LR,p=__pp;H.x=p[0];H.z=p[1];H.yaw=p[2];H.pitch=p[3];H.room=p[4];return 1})()")
    await until('LR.bd.allies.filter(a=>!a.dead&&a.z<-11).length>=3',90)
    ok=await until("LR.bd.foes.some(f=>f.room==='mess'&&(f.dead||f.hp<BRD.g.hp||f.armor<BRD.g.armor))&&(LR.bd.allies.some(a=>a.dead&&a!==LR.bd.allies[0]||!a.dead&&a.hp<BRD.ally.hp)||LR.bd.shield<BRD.shield||LR.bd.armor<BRD.armor)",150);await ev('(()=>{LR.bd.hp=BRD.hp;return 1})()');await shot('8_firefight_in_the_mess.png',0);await ev('(()=>{if(LR)LR.bd.hp=1e7;return 1})()')
    chk('your soldiers follow you through the bulkhead and trade fire with the guards',ok and await ev("LR.bd.allies.filter(a=>!a.dead&&a.z<-11).length>=3"),await ev("JSON.stringify({allies:LR.bd.allies.filter(a=>!a.dead).map(a=>[Math.round(a.x),Math.round(a.z),Math.round(a.hp)])})"))
    await ev("(()=>{window.__cv={};const o=bdFoeTick;window.__cvN=0;return 1})()")
    seen=set()
    for i in range(240):
      for st in json.loads(await ev("JSON.stringify(LR?LR.bd.foes.filter(f=>!f.dead&&f.k!=='robot'&&f.cv).map(f=>f.cv.st+(f.crouch?'-crouched':'')):[])")):seen.add(st)
      if {'hide','peek'}<={x.split('-')[0] for x in seen} and any('crouched' in x for x in seen):break
      await pg.wait_for_timeout(250)
    r=json.loads(await ev("JSON.stringify(LR.bd.foes.filter(f=>!f.dead&&f.cv&&f.cv.st!=='go').map(f=>{const c=f.cv.p.c;return Math.max(Math.abs(f.x-c.x)-c.hw,Math.abs(f.z-c.z)-c.hd)}))"))
    chk('alerted guards use cover: they go to a crate, hide (crouched behind a low one), and come out to fire',{'hide','peek'}<={x.split('-')[0] for x in seen} and any('crouched' in x for x in seen) and all(d<1.2 for d in r),{'seen':sorted(seen),'gap':r})
    await ev("(()=>{const H=LR,f=H.bd.foes.find(f=>!f.dead&&f.cv&&f.cv.st!=='go');if(f){H.x=f.x+2.2;H.z=f.z+3.4;H.yaw=Math.atan2(f.x-H.x,f.z-H.z);H.pitch=-.1}H.bd.hp=BRD.hp;return 1})()");await shot('12_guard_in_cover.png',700);await ev('(()=>{if(LR)LR.bd.hp=1e7;return 1})()')
    await ev("(()=>{bdHurtMe(LR,1e9);return 1})()");await until('!LR',60)
    r=json.loads(await ev("JSON.stringify({out:!LR,last:BD_LAST,docked:S.player.docked})"));chk('going down ends it as a loss for you (the exercise: no stakes)',r['out'] and r['last']['res']=='down' and r['docked']=='station',r)
    led=await ev(LED);chk('ledger exact',led=='exact',led);chk('no errors',not errs,errs[:5]);await b.close()
  print('FAILED: '+', '.join(fails) if fails else 'ALL OK',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
