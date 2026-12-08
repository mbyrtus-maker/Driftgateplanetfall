# usage: python3 tools/tests/boardship.py   (DG_OUT=<folder> keeps screenshots)
# Boarding on foot, stage 2: an escort's interior (5 Dec 2026), run as the station's boarding exercise. The route and its
# three shut doors; the garrison (guards in the owner's style, an officer with the key, one security robot); your soldiers
# (four to a company, one squad aboard at a time; one lost is a quarter of a company); the bulkhead opening when the breach is clear; the hack
# (the right code opens the lock; running out of tries sets off the alarm and seals the doors); the torch; the key; the
# security console shutting the robot down; each step taking its share off the garrison; the helm; going down. Ledger exact.
# (7 Dec 2026) this test starts inside the target as before the breach existed: BRH.skip leaves out the bay, BRD.alarm.on=false the
# alarm panels, BDX.on=false the extra doors, BLD.on=false the doors the alarm locks, BDR.on=false the random layouts (an open doorway is a door); breach.py and alarm.py cover those.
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
    # (everything owned, medium armour: what these checks were written for; buying is vendors.py's)
    await ev("(()=>{const F=bdOwnAll();F.armor='medium';F.util=['shield','grenade'];return 1})()")
    async def shot(n,w=900):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    async def until(cond,secs=60):
      for i in range(int(secs*4)):
        if await ev(cond):return True
        await pg.wait_for_timeout(250)
      return False
    async def start():
      await ev("(()=>{BRH.skip=true;BRD.alarm.on=false;BDX.on=false;BLD.on=false;BDR.on=false;if(LR)lrLeave(true);dockTab='home';if($('dock').hidden)openDock('home');renderDock();dockClick('bdex','');return 1})()");await until('!!(LR&&LR.bd)');
      # the checks below move the pieces themselves: nobody fires unless a check says so
      await ev("(()=>{if(!window.__see)window.__see=[BRD.g.see,BRD.r.see,BRD.ally.see,BRD.drone.see];BRD.g.see=0;BRD.r.see=0;BRD.ally.see=0;BRD.drone.see=0;return 1})()")
    kill="(room)=>{const H=LR;for(const f of H.bd.foes)if(f.room===room&&f.k!=='robot'&&!f.dead)bdHurtFoe(H,f,999);return 1}"
    await ev("(()=>{htLock=function(){};dockTab='home';renderDock();return 1})()")
    chk('the dock offers the boarding exercise',await pg.locator('#dock [data-act="bdex"]').count()==1)
    await start()
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,rc=iwReach(H);return JSON.stringify({rooms:rc.rooms,guards:B.foes.filter(f=>f.k==='guard').length,robot:B.foes.filter(f=>f.k==='robot').length,key:B.foes.filter(f=>f.key).length,allies:B.allies.length,share:B.allies[0].share,A:B.A,G:B.G,style:H.Pl.S.key,gates:Object.keys(H.gates).filter(k=>!H.gates[k].open).length})})()"))
    chk('aboard: the whole garrison (four companies, four to a company: 16, an officer with the key, one robot); one squad of four of yours (a quarter of a company each, two fire teams); three doors shut',r['rooms']==['breach'] and r['guards']==16 and r['robot']==1 and r['key']==1 and r['allies']==4 and abs(r['share']-.25)<1e-9 and r['A']==4 and abs(r['G']-4)<1e-6 and r['gates']==3,r)
    # (6 Dec 2026, user: "they should already be in defensive positions since we're boarding")
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,G=B.foes.filter(f=>f.k!=='robot'),by={},bad=[];for(const f of G){(by[f.room]=by[f.room]||0);by[f.room]++;const q=f.post;let d=q?f.yaw-q.yaw:9;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;const act=f.n.fig?f.n.fig.act:f.n.act;
        if(!q||Math.hypot(f.x-q.x,f.z-q.z)>.35||!f.seen&&Math.abs(d)>.35||!(f.seen||['ready','crouch'].includes(act)))bad.push([f.room,q&&q.role,act,Math.round(Math.abs(d)*100)/100])}
      const D={mess:H.Pl.doors.find(d=>d.gate==='g0'),eng:H.Pl.doors.find(d=>d.gate==='g1'),bridge:H.Pl.doors.find(d=>d.gate==='g2')},hid=G.filter(f=>f.post.role==='cover').every(f=>{const D0=D[f.room];return !bdLOS(H,[f.x,f.post.low?.8:1.5,f.z],D0?[D0.x,1.5,D0.z]:[H.Pl.spawn[0],1.5,H.Pl.spawn[1]])});
      const rb=B.foes.find(f=>f.k==='robot');return JSON.stringify({by,bad,cover:G.filter(f=>f.post.role==='cover').length,over:G.filter(f=>f.post.role==='over').length,hid,awake:B.foes.filter(f=>!f.zz&&!f.dead).length,bridgeAsleep:B.foes.filter(f=>f.room==='bridge').every(f=>f.zz),robot:[Math.round(rb.x),Math.round(rb.z)]})})()"""))
    chk('the garrison is spread through the ship (the bridge most) and already at its posts: none idle or wandering, each facing the way in, ready or crouched (or already onto you) behind a low crate; those in cover are hidden from the doorway; some on overwatch; the robot at its post',r['by']=={'breach':3,'mess':4,'eng':4,'bridge':5} and not r['bad'] and r['cover']>=8 and r['over']>=2 and r['hid'] and r['robot']==[1,-43],r)
    chk('only defenders near you are thought for (the rest counted, at their posts, until you come near)',r['awake']<=5 and r['bridgeAsleep'],r)
    await shot('0_defenders_at_their_posts.png',300)
    await ev("(()=>{const H=LR;H.x=0;H.z=-1.2;H.yaw=Math.PI;H.pitch=-.05;return 1})()");await shot('1_breach_with_your_soldiers.png',1800)
    # nothing repeats nonstop: twenty seconds standing in the breach, the garrison awake and firing at soldiers and drone working, and no one sound is called for more than a sane number of times
    # (the breach guards saw you in the moment before the checks blinded them: calm them, or the drone rightly fires on them)
    await ev("(()=>{for(const f of LR.bd.foes){f.seen=false;f.alertT=1e9;f.thr=null;f.cv=null;f.tg=null;f.callT=0}window.__s0=Object.assign({},BD_SND);window.__st0=W.t;BRD.drone.see=__see[3];LR.bd.hp=1e7;return 1})()");await until('W.t-__st0>20',240)
    r=json.loads(await ev("(()=>{const o={};for(const k in BD_SND)o[k]=BD_SND[k]-(__s0[k]||0);BRD.drone.see=0;LR.bd.hp=BRD.hp;o._alert=LR.bd.foes.filter(f=>!f.dead&&f.seen).length;o._drof=BRD.drone.rof;return JSON.stringify(o)})()"))
    worst=max([v for k,v in r.items() if not k.startswith('_')] or [0])
    chk('twenty idle seconds aboard (nobody alerted): no sound is called for more than 8 times (no beeping on a timer); the drone holds its fire on guards who do not know you',worst<=8 and r.get('droneScan',0)<=3 and r.get('droneFire',0)==0,r)
    # the breach cleared: the bulkhead opens, the garrison loses its share
    await ev("(%s)('breach')"%kill);await until('LR.gates.g0.open')
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;return JSON.stringify({open:H.gates.g0.open,G:B.G,rooms:iwReach(H).rooms})})()"))
    chk('the breach clear: the bulkhead opens and the garrison is down by its three dead (13 of 16 left: 3.25 companies)',r['open'] and abs(r['G']-13/4)<1e-6 and 'mess' in r['rooms'] and 'eng' not in r['rooms'],r)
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
    g=await ev("LR.bd.G");chk('every compartment cleared: nothing left of the garrison',abs(g)<1e-9,g)
    r=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='helm');lrUseS(s);return JSON.stringify({out:!LR,last:BD_LAST,dock:!$('dock').hidden})})()"))
    chk('taking the helm ends it: a win, with the companies you have left',r['out'] and r['last']['res']=='win' and r['last']['A']==4 and r['dock'],r)
    # ---- again: a failed hack, the alarm, the torch; soldiers lost; going down
    await start();await ev("(%s)('breach')"%kill);await until('LR.gates.g0.open')
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,s=H.st.find(s=>s.id==='g1'),G0=B.G;H.x=s.x;H.z=s.z;H.room='mess';lrUseS(s);const n=H.hack.tries;for(let i=0;i<n;i++){const w=H.hack.code.map(x=>x%4+1);for(const d of w)bdHackKey(H,d)}return JSON.stringify({alarm:!!B.alarm,sealed:[!!H.gates.g1.sealed,!!H.gates.g2.sealed],open:!!H.gates.g1.open,dG:B.G/G0,alert:B.foes.filter(f=>!f.dead&&f.seen).length})})()"))
    chk('out of tries: the alarm goes, the doors still shut are sealed, every guard is alert, the garrison rallies 10%',r['alarm'] and r['sealed']==[True,True] and not r['open'] and abs(r['dG']-1.1)<1e-6 and r['alert']==14,r)
    await shot('6_alarm_sealed_door.png',600)
    # the alarm brings reinforcements out of the garrison: defenders of another compartment with a way through come to you (in the breach, from the mess)
    await ev("(()=>{const H=LR;window.__sp=[H.x,H.z,H.room];H.x=0;H.z=-6;H.room='breach';window.__n0=LR.bd.foes.length;return 1})()")
    g0=await ev("LR.bd.G");ok=await until("LR.bd.foes.filter(f=>f.fell).length>=2",80)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,L=B.foes.filter(f=>f.fell),G1=B.G;bdHurtFoe(H,L[0],9999);bdShipTick(H,0);return JSON.stringify({n:L.length,rooms:[...new Set(L.map(f=>f.fall?f.fall.room:f.room))],made:B.foes.length-__n0,waves:B.waves,G1,G2:B.G,moving:L.filter(f=>!f.dead).every(f=>f.fall||f.room==='breach')})})()"))
    chk('a few seconds into the alarm a wave of the garrison\'s own comes from the next compartment to where you are: none are made, and one put down takes a quarter company (rallied) off',ok and 2<=r['n']<=3 and r['made']==0 and r['waves']==1 and r['rooms']==['breach'] and abs(r['G1']-g0)<1e-9 and abs(r['G1']-r['G2']-.25*1.1)<1e-9 and r['moving'],r)
    await ev("(()=>{const H=LR,f=H.bd.foes.find(f=>f.fell&&!f.dead);if(f){H.x=f.x+1.5;H.z=f.z+6;H.yaw=Math.atan2(f.x-H.x,f.z-H.z);H.pitch=-.05}return 1})()");await shot('14_reinforcements_arrive.png',900);await ev("(()=>{const H=LR;H.x=__sp[0];H.z=__sp[1];H.room=__sp[2];return 1})()")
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
    chk('a soldier lost is a quarter of a company lost',r['dead'] and abs(r['dA']-.25)<1e-9,r)
    # the squad all down: the next company comes aboard through the breach; none when the companies are gone
    await ev("(()=>{const H=LR,B=H.bd;window.__A0=B.A;window.__nA=B.allies.length;for(const a of B.allies)if(!a.dead&&(a.sq||0)===(B.sq||0))bdHurtAlly(H,a,999);window.__t5=W.t;return 1})()")
    ok=await until("LR.bd.allies.length>__nA",120)
    r=json.loads(await ev("(()=>{const B=LR.bd,N=B.allies.filter(a=>(a.sq||0)===B.sq);return JSON.stringify({A:B.A,A0:__A0,n:N.length,live:N.filter(a=>!a.dead).length,teams:N.map(a=>a.team),sq:B.sq,dt:W.t-__t5,at:N.map(a=>Math.round(a.z))})})()"))
    chk('the squad all down: a few seconds later the next company comes aboard at the breach, four strong, two teams of two',ok and abs(r['A']-(r['A0']-.75))<1e-9 and r['n']==4 and r['live']==4 and sorted(r['teams'])==[0,0,1,1] and r['sq']==1 and r['dt']>=5.5,r)
    # (user, 6 Dec 2026: "Need a call for reinforcements key") N calls the next company now, as team Charlie
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;window.__nA2=B.allies.length;window.__A2=B.A;bdKey(H,'KeyN');const c1={callT:B.callT-W.t,n:B.callN};bdKey(H,'KeyN');return JSON.stringify({c1,msg:B.msg})})()"))
    ok=await until("LR.bd.allies.length>=__nA2+4",120)
    r2=json.loads(await ev("(()=>{const H=LR,B=H.bd,C=B.allies.filter(a=>a.team===2);bdKey(H,'KeyN');const cd=B.msg;const A0=B.A;bdHurtAlly(H,C[0],999);return JSON.stringify({n:C.length,teams:B.teams.length,A:A0,A2:__A2,cd,dA:A0-B.A,msg2:''})})()"))
    chk('N calls the next company aboard now: it comes through the breach as team Charlie, a second call waits for the cooldown, the companies count stays true (a quarter a soldier lost)',abs(r['c1']['callT']-8)<.5 and r['c1']['n']==4 and 'on its way' in r['msg'] and ok and r2['n']==4 and r2['teams']==3 and abs(r2['A']-r2['A2'])<1e-9 and 'call again' in r2['cd'] and abs(r2['dA']-.25)<1e-9,{'r':r,'r2':r2})
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,sq0=B.sq;B.A=1;for(const a of B.allies)if(!a.dead)bdHurtAlly(H,a,999);bdShipTick(H,0);B.callCd=0;bdKey(H,'KeyN');return JSON.stringify({A:B.A,coT:B.coT||0,same:B.sq===sq0,call:B.callT||0,msg:B.msg})})()"))
    chk('the last company down: no one comes, and there is nobody to call',r['A']<1e-9 and not r['coT'] and r['same'] and not r['call'] and 'No companies' in r['msg'],r)
    await start();await ev("(%s)('breach')"%kill);await until('LR.gates.g0.open')
    # ---- orders to the fire teams (all quiet: nobody can see anybody yet)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;return JSON.stringify({teams:B.allies.map(a=>a.team),sel:B.sel,k:B.teams.map(T=>T.order.k)})})()"))
    chk('two fire teams, both following, orders going to both',sorted(set(r['teams']))==[0,1] and r['sel']==-1 and r['k']==['follow','follow'],r)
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
    chk('no switching type on foot; the type is picked beforehand (frag, EMP, stun, gas); an EMP shuts the robot down for a while; gas hangs, hurts and chokes',r['same'] and r['pick']==['frag','emp','stun','gas','frag'] and r['off'] and 10<r['back']<=18.01 and r['gas'] and r['gas']['cloud']==1 and r['gas']['hurt']>0 and r['gas']['cough'],r)
    await ev("(()=>{const H=LR;H.bd.lineup=true;H.x=0;H.z=-6;H.room='breach';H.yaw=0;H.pitch=0;return 1})()");await shot('15_grenade_lineup_frag_emp_stun_gas.png',900);await ev("(()=>{LR.bd.lineup=false;LR.x=0;LR.z=-13.5;LR.room='mess';LR.yaw=Math.PI;return 1})()")
    await ev("(()=>{const H=LR;H.bd.heat=0;H.bd.lock=0;bdShoot(H);window.__sx=H.x;return 1})()")
    for i in range(8):await ev("(()=>{LR.x=__sx+((%d%%2)?1.2:0);return 1})()"%i);await pg.wait_for_timeout(700)
    r=json.loads(await ev("JSON.stringify(BD_SND)"));need=['fire','door','hackKey','hackBad','alarm','torch','step','order','droneScan','fall','flashbang','nade','frag','emp']
    chk('on-foot sounds are called for: carbine, doors, hacking, alarm, torch, footsteps, orders, drone, a body falling, the flash',all(r.get(k,0)>0 for k in need),{k:r.get(k,0) for k in need})
    r=json.loads(await ev("JSON.stringify({zip:!!JSON.parse(document.getElementById('sndpack').textContent).d.zip,kinds:Object.keys(BD_LAS)})"));chk('the laser zip is in the sound pack, with a variant per weapon (and for guards and the robot)',r['zip'] and all(k in r['kinds'] for k in['carbine','pistol','rifle','shotgun','guard','robot']),r)
    # a live exchange: guards and soldiers fire on each other (watched in the page every 30 ms from the start)
    # (the mess garrison as it stood at the start, whatever the checks above did to it: whole, at its posts, unaware; no gas left hanging)
    await ev("(()=>{const B=LR.bd;for(const f of B.foes)if(f.room==='mess'&&f.k!=='robot'&&f.post){Object.assign(f,{dead:false,hp:BRD.g.hp,armor:BRD.g.armor,x:f.post.x,z:f.post.z,yaw:f.post.yaw,seen:false,alertT:1e9,cv:null,thr:null,tg:null,fall:null,stunT:0,path:null,vx:0,vz:0});if(f.n){f.n.fall=0;f.n.x=f.x;f.n.z=f.z}}B.clouds.length=0;B.nades.length=0;window.__m0=B.foes.filter(f=>f.room==='mess'&&!f.dead).length;return 1})()")
    await ev("(()=>{window.__cvs={};window.__thru=0;window.__ct=W.t;window.__cvI=setInterval(()=>{if(!LR||!LR.bd)return;for(const a of LR.bd.allies)if(!a.dead&&a.z<-11)__thru=1;for(const f of LR.bd.foes)if(!f.dead&&f.k!=='robot'&&f.cv){__cvs[f.cv.st+(f.crouch?'-crouched':'')]=1;if(f.cv.st!=='go'){const c=f.cv.p.c;window.__cvg=Math.max(window.__cvg||0,Math.max(Math.abs(f.x-c.x)-c.hw,Math.abs(f.z-c.z)-c.hd))}}},30);return 1})()")
    await ev("(()=>{BRD.g.see=__see[0];BRD.r.see=__see[1];BRD.ally.see=__see[2];BRD.drone.see=__see[3];const H=LR,B=H.bd;B.trail.length=0;B.trN=0;for(const a of B.allies)a.wi=null;for(let z=-3;z>=-16;z-=.7){B.trail.push([0,z]);B.trN++}H.x=0;H.z=-16;H.room='mess';H.yaw=Math.PI;B.hp=1e7;return 1})()")
    await until('LR.bd.allies.some(a=>!a.dead&&a.z<-10.8&&a.z>-13)',60);await ev("(()=>{const H=LR;window.__pp=[H.x,H.z,H.yaw,H.pitch,H.room];H.x=3.2;H.z=-5.5;H.room='breach';H.yaw=Math.PI+.45;H.pitch=-.08;return 1})()");await shot('16_squad_through_the_doorway.png',500);await ev("(()=>{const H=LR,p=__pp;H.x=p[0];H.z=p[1];H.yaw=p[2];H.pitch=p[3];H.room=p[4];return 1})()")
    await until('__thru',90)
    ok=await until("LR.bd.foes.some(f=>f.room==='mess'&&(f.dead||f.hp<BRD.g.hp||f.armor<BRD.g.armor))&&(LR.bd.allies.some(a=>a.dead&&a!==LR.bd.allies[0]||!a.dead&&a.hp<BRD.ally.hp)||LR.bd.shield<BRD.shield||LR.bd.armor<BRD.armor)",150);await ev('(()=>{LR.bd.hp=BRD.hp;return 1})()');await shot('8_firefight_in_the_mess.png',0);await ev('(()=>{if(LR)LR.bd.hp=1e7;return 1})()')
    chk('your soldiers follow you through the bulkhead and trade fire with the guards',ok and await ev("__thru"),await ev("JSON.stringify({allies:LR.bd.allies.filter(a=>!a.dead).map(a=>[Math.round(a.x),Math.round(a.z),Math.round(a.hp)])})"))
    seen=set()
    for i in range(1600):
      if await ev("W.t-__ct>30"):break
      seen=set(json.loads(await ev("JSON.stringify(Object.keys(__cvs))")))
      if {'hide','peek'}<={x.split('-')[0] for x in seen} and any('crouched' in x for x in seen):break
      await pg.wait_for_timeout(250)
    await ev("(()=>{clearInterval(__cvI);return 1})()")
    r=json.loads(await ev("JSON.stringify([window.__cvg||0])"))
    m0=await ev("window.__m0")
    chk('alerted guards use cover: they go to a crate, hide (crouched behind a low one), and come out to fire',{'hide','peek'}<={x.split('-')[0] for x in seen} and any('crouched' in x for x in seen) and all(d<1.2 for d in r),{'seen':sorted(seen),'gap':r,'mess0':m0})
    await ev("(()=>{const H=LR,f=H.bd.foes.find(f=>!f.dead&&f.cv&&f.cv.st!=='go');if(f){H.x=f.x+2.2;H.z=f.z+3.4;H.yaw=Math.atan2(f.x-H.x,f.z-H.z);H.pitch=-.1}H.bd.hp=BRD.hp;return 1})()");await shot('12_guard_in_cover.png',700);await ev('(()=>{if(LR)LR.bd.hp=1e7;return 1})()')
    await ev("(()=>{bdHurtMe(LR,1e9);return 1})()");await until('!LR',60)
    r=json.loads(await ev("JSON.stringify({out:!LR,last:BD_LAST,docked:S.player.docked})"));chk('going down ends it as a loss for you (the exercise: no stakes)',r['out'] and r['last']['res']=='down' and r['docked']=='station',r)
    # ---- step 2, stage 2: the utility items at work aboard
    await start()
    # shots go through open doorways at their full width and stop at walls, door heads, shut doors and solid props
    r=json.loads(await ev("""(()=>{const H=LR,out=[];for(const D of H.Pl.doors){const g=H.gates[D.gate],L=(u,y)=>bdLOS(H,[D.c+u,y,D.z+1.6],[D.c+u,y,D.z-1.6]),shut=L(0,1.5);g.open=true;H.Pl._nav=null;
        out.push({shut,mid:L(0,1.5),edgeA:L(D.w/2-.12,1.5),edgeB:L(-D.w/2+.12,2.4),head:L(0,D.top+.25),wall:L(D.w/2+.5,1.5)});g.open=false}
      const m=H.Pl.props.find(p=>p.k==='machine'),c=H.Pl.props.find(p=>p.k==='console');return JSON.stringify({out,machine:bdBlocked(H,m.x,1.6,m.z),overConsole:bdBlocked(H,c.x,1.5,c.z),inConsole:bdBlocked(H,c.x,.6,c.z)})})()"""))
    chk('beams pass every open doorway edge to edge and up to its head; a shut door, the wall beside it and the head above it stop them; a tall machine stops them, a console only below its top',len(r['out'])==3 and all((not d['shut']) and d['mid'] and d['edgeA'] and d['edgeB'] and (not d['head']) and (not d['wall']) for d in r['out']) and r['machine'] and not r['overConsole'] and r['inConsole'],r)
    # guards notice what happens round them
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,M=B.foes.filter(f=>f.room==='mess'&&f.k!=='robot'),E=B.foes.filter(f=>f.room==='eng'),calm=()=>{for(const f of B.foes){f.seen=false;f.alertT=1e9;f.thr=null;f.cv=null;f.callT=0;f.called=false;f.lost=0}};BRD.g.see=__see[0];
      bdHurtFoe(H,M[0],5);const loud={mess:M.slice(1).filter(f=>f.seen).length,eng:E.filter(f=>f.seen).length,thr:!!M[1].thr};calm();
      const [v,w,x]=M.slice(1,4);for(const[f,px,pz]of[[v,5.5,-17],[w,4,-23.5],[x,-4.5,-19]]){f.x=px;f.z=pz;f.post=null;f.zz=false;if(f.n){f.n.x=px;f.n.z=pz}}w.yaw=Math.atan2(v.x-w.x,v.z-w.z);x.yaw=Math.atan2(x.x-v.x,x.z-v.z);BD_LOUD=false;bdHurtFoe(H,v,999);BD_LOUD=true;const quiet={witness:w.seen,turned:x.seen,dead:!!v.dead};v.dead=false;v.hp=BRD.g.hp;v.armor=BRD.g.armor;if(v.n)v.n.fall=0;B.kills--;calm();
      w.yaw=Math.atan2(v.x-w.x,v.z-w.z);BD_LOUD=false;bdStir(H,w.x+1,w.z+2,null);const near=w.seen;bdStir(H,x.x,x.z+12,null);BD_LOUD=true;const far=x.seen;calm();BRD.g.see=0;return JSON.stringify({loud,quiet,near,far})})()"""))
    chk('a guard hit rouses his whole compartment (not the next one); a silenced kill only the guard who sees it; a shot striking near a guard rouses him, one far off does not',r['loud']=={'mess':3,'eng':0,'thr':True} and r['quiet']=={'witness':True,'turned':False,'dead':True} and r['near'] and not r['far'],r)
    # a guard in the open with a shot striking beside him: to cover, then out to peek and fire
    await ev("(()=>{window.__bk=LR.bd.foes.map(f=>({f,x:f.x,z:f.z,yaw:f.yaw,hp:f.hp,armor:f.armor,dead:f.dead}));return 1})()")
    await ev("(()=>{const H=LR,B=H.bd,f=B.foes.find(f=>f.room==='breach'&&!f.dead);window.__gf=f;f.noCov=false;f.shotN=0;BRD.g.see=__see[0];window.__out=B.allies.filter(a=>!a.dead);for(const a of __out)a.dead=true;B.hp=1e7;H.x=0;H.z=-1;window.__gs=[];window.__gsI=setInterval(()=>{if(f.cv&&f.cv.st==='hide')f.shotN=0;const st=f.cv?f.cv.st+(f.cv.st==='peek'&&(f.shotN||0)>0?'+fire':''):'-';if(__gs[__gs.length-1]!==st)__gs.push(st)},30);bdStir(H,f.x+.5,f.z,null);return 1})()")
    ok=await until("__gs.indexOf('hide')>=0&&__gs.indexOf('peek+fire')>__gs.indexOf('hide')",60)
    seq=json.loads(await ev("(()=>{clearInterval(__gsI);return JSON.stringify(__gs.slice(0,12))})()"))
    chk('a guard shot at in the open goes to cover, hides, then peeks out and fires',ok,seq)
    await ev("(()=>{const H=LR,f=__gf;if(f.cv){H.x=f.x+1.8;H.z=f.z+3;H.yaw=Math.atan2(f.x-H.x,f.z-H.z);H.pitch=-.12}return 1})()");await shot('18_guard_ducks_to_cover.png',300);await ev("(()=>{LR.x=0;LR.z=-1;return 1})()")
    # your soldiers: one fired on goes to cover, then peeks and fires; one ordered to hold stays where he is
    await ev("(()=>{for(const a of __out){a.dead=false;if(a.n)a.n.fall=0}return 1})()")
    await ev("(()=>{const H=LR,B=H.bd;BRD.ally.see=__see[2];for(const f of B.foes)if(!f.dead)f.hp=1e6;for(const o of B.allies)if(!o.dead)o.hp=1e6;const a=B.allies.find(a=>!a.dead);window.__sa=a;a.shotN=0;a.fireT=W.t;window.__ss=[];window.__ssI=setInterval(()=>{a.fireT=W.t;if(a.cv&&a.cv.st==='hide')a.shotN=0;const st=a.cv?a.cv.st+(a.cv.st==='peek'&&(a.shotN||0)>0?'+fire':''):'-';if(__ss[__ss.length-1]!==st)__ss.push(st)},30);return 1})()")
    s1=await until("__ss.indexOf('hide')>=0&&__ss.indexOf('peek+fire')>__ss.indexOf('hide')",60)
    sseq=json.loads(await ev("(()=>{clearInterval(__ssI);return JSON.stringify(__ss.slice(0,12))})()"));s2=s3=True
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,a=__sa,h=B.allies.find(o=>!o.dead&&o!==a&&(o.team||0)!==(a.team||0))||B.allies.find(o=>!o.dead&&o!==a);B.sel=h.team||0;bdOrder(H,'hold');B.sel=-1;window.__ha=h;window.__hx=[h.x,h.z];window.__ht=W.t;return JSON.stringify({team:h.team||0})})()"""))
    await until("(__ha.fireT=W.t,W.t-__ht>4)",40)
    r=json.loads(await ev("JSON.stringify({cv:!!__ha.cv,moved:Math.hypot(__ha.x-__hx[0],__ha.z-__hx[1]),st:__ha.state})"))
    chk('a soldier fired on goes to cover, hides, then peeks and fires; one told to hold stays put under fire',s1 and s2 and s3 and not r['cv'] and r['moved']<.3,{'seq':sseq,'hold':r})
    await ev("(()=>{for(const o of __bk){Object.assign(o.f,{x:o.x,z:o.z,yaw:o.yaw,hp:o.hp,armor:o.armor,dead:o.dead,path:null,vx:0,vz:0});if(o.f.n){o.f.n.fall=0;o.f.n.x=o.x;o.f.n.z=o.z}}for(const o of LR.bd.allies)if(!o.dead)o.hp=Math.min(o.hp,BRD.ally.hp);return 1})()")
    await ev("(()=>{BRD.g.see=0;BRD.ally.see=0;const B=LR.bd;B.hp=BRD.hp;B.sel=-1;bdOrder(LR,'follow');for(const f of B.foes){f.seen=false;f.alertT=1e9;f.thr=null;f.cv=null;f.tg=null;f.crouch=0}return 1})()")
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;B.util=['disguise','keyring'];B.blown=false;BRD.g.see=__see[0];H.x=0;H.z=-.8;H.yaw=Math.PI;window.__t3=W.t;return JSON.stringify({d:Math.min(...B.foes.map(f=>Math.hypot(f.x-H.x,f.z-H.z)))})})()"))
    await until('W.t-__t3>3',60);b0=await ev("LR.bd.blown");await ev("(()=>{LR.x=0;LR.z=-3.6;return 1})()");ok=await until('LR.bd.blown',40);await ev("(()=>{BRD.g.see=0;return 1})()")
    chk('disguise: at five metres the guards do not know you; up close they do',r['d']>4 and b0 is False and ok,{'r':r,'b0':b0})
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,g0=H.st.find(s=>s.id==='g0'),g1=H.st.find(s=>s.id==='g1');lrUseS(g0);const key=!!H.gates.g0.open;B.util=['hackkit','breach'];B.charges=2;H.x=g1.x;H.z=g1.z;H.room='mess';lrUseS(g1);const tries=H.hack.tries;lrPanel(null);
      bdKey(H,'KeyT');return JSON.stringify({key,tries,charge:!!B.charge,left:B.charges,cut:!!B.cut})})()"""));ok=await until('LR.gates.g1.open',40)
    chk('key ring opens the bulkhead; the hacking kit gives two more tries; T sets a breaching charge that blows the door',r['key'] and r['tries']==7 and r['charge'] and r['left']==1 and not r['cut'] and ok,r)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,o=B.foes.find(f=>f.key);B.util=['cloner','turret'];B.turrets=1;o.seen=true;H.x=o.x+1.5;H.z=o.z+1.5;H.room='eng';bdKey(H,'KeyU');const seen=B.key||!!B.turret;B.turret=null;B.turrets=1;o.seen=false;o.alertT=1e9;bdKey(H,'KeyU');const key=B.key;
      H.x=0;H.z=-31;H.yaw=Math.PI;H.pitch=-.3;bdKey(H,'KeyU');const T=B.turret;return JSON.stringify({seen,key,turret:!!T,left:B.turrets,tz:T&&T.z})})()"""))
    ok=await until("BD_SND.allyFire>0&&LR.bd.fx.some(q=>q.src===LR.bd.turret)||LR.bd.foes.some(f=>f.room==='eng'&&(f.dead||f.hp<(f.k==='robot'?BRD.r.hp:BRD.g.hp)||f.armor<(f.k==='robot'?BRD.r.armor:BRD.g.armor)))",60)
    chk('U: the card cloner copies the key from an officer who has not seen you; the turret is set down where you aim and opens fire',not r['seen'] and r['key'] and r['turret'] and r['left']==0 and r['tz']<-32 and ok,r);await shot('17_turret_in_engineering.png',600)
    # ---- grenades and what they do to people (6 Dec 2026, user: "Grenades need a bigger blast radius and reaction by those hit")
    await start()
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,G=B.foes.filter(f=>f.k!=='robot'&&!f.dead).slice(0,5),pos=[[0,-3.5],[0,-6.5],[0,-9],[0,-10.7]];H.x=4.2;H.z=-11.4;H.room='breach';B.hp=1e7;
      G.slice(0,4).forEach((f,i)=>{Object.assign(f,{x:pos[i][0],z:pos[i][1],yaw:0,room:'breach',post:null,zz:false,seen:false,alertT:1e9,hp:BRD.g.hp,armor:BRD.g.armor,cv:null,rx:null,fall:null,path:null,vx:0,vz:0});if(f.n){f.n.x=f.x;f.n.z=f.z}});
      window.__G=G.slice(0,4);window.__x0=__G.map(f=>[f.x,f.z]);const h0=__G.map(f=>f.hp+f.armor);bdBlast(H,0,-1.5,BRD.breach.fragR,BRD.breach.fragDmg);
      window.__rs=[];window.__rI=setInterval(()=>{const k=__G[0].rx?__G[0].rx.k:'-';if(__rs[__rs.length-1]!==k)__rs.push(k)},20);
      return JSON.stringify({R:BRD.breach.fragR,lost:__G.map((f,i)=>Math.round(h0[i]-(f.hp+f.armor))),rx:__G.map(f=>f.rx?f.rx.k:null),kdir:__G[0].rx&&__G[0].rx.kdir,alive:__G.every(f=>!f.dead)})})()"""))
    chk('a frag reaches 6 m, its damage falling off with distance (none past its reach); within 3.4 m it knocks a guard down, thrown away from it; further out it staggers him; past 8 m nothing',r['R']>=6 and r['lost'][0]>r['lost'][1]>0 and r['lost'][2]==0 and r['lost'][3]==0 and r['rx']==['knockdown','stagger','stagger',None] and abs(abs(r['kdir'])-3.14159)<.05 and r['alive'],r)
    ok=await until("!__G[0].rx&&!__G[1].rx",240)
    r=json.loads(await ev("(()=>{clearInterval(__rI);return JSON.stringify({seq:__rs,slid:__x0[0][1]-__G[0].z,slid1:__x0[1][1]-__G[1].z,act:__G[0].n&&__G[0].n.fig?__G[0].n.fig.act:null})})()"))
    chk('the one knocked down slides back, lies, gets up and carries on; the staggered one is thrown less',ok and r['seq'][:3]==['knockdown','getup','-'] and r['slid']>.5 and 0<r['slid1']<r['slid'] and r['act']!='knockdown',r)
    # you, two metres from one: hurt, thrown back, the view shoved, a stumble
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;B.hp=BRD.hp;B.armor=B.armorMax||BRD.armor;B.shield=B.shieldMax||0;const h0=B.hp+B.armor+B.shield;H.x=0;H.z=-4;H.yaw=0;window.__z0=H.z;window.__roll=0;window.__rI=setInterval(()=>{window.__roll=Math.max(__roll,Math.abs(LR.roll||0))},15);
      bdBlast(H,0,-2,BRD.breach.fragR,BRD.breach.fragDmg);window.__tb=W.t;return JSON.stringify({lost:Math.round(h0-(B.hp+B.armor+B.shield)),kv:Math.hypot(B.kvx||0,B.kvz||0),stum:B.stumT-W.t})})()"""))
    await until("W.t-__tb>1",120)
    r2=json.loads(await ev("(()=>{clearInterval(__rI);const B=LR.bd;B.hp=1e7;return JSON.stringify({moved:__z0-LR.z,roll:__roll})})()"))
    chk('you, close to a frag: hurt, thrown back, the view shoved, a stumble',r['lost']>20 and r['kv']>2 and r['stum']>.3 and r2['moved']>.3 and r2['roll']>.02,{'r':r,'r2':r2})
    # a heavy hit staggers; any hit flinches; a flash blinds
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,f=__G[2],g=__G[3];f.rx=null;bdHurtFoe(H,f,BRD.blast.heavy+5);const st=f.rx&&f.rx.k,fl=f.n.fig?f.n.fig.flinch===W.t:'nofig';g.stunT=W.t+4;window.__gg=g;return JSON.stringify({st,fl})})()"""))
    ok=await until("__gg.n.fig&&__gg.n.fig.act==='blinded'",60)
    chk('a heavy hit staggers a guard and any hit flinches him; a flash (or gas) leaves him blinded',r['st']=='stagger' and r['fl'] is True and ok,r)
    # an EMP: the robot and your drone shut down (sparking), your shield emptied
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,rb=B.foes.find(f=>f.k==='robot');window.__rb0=[rb.x,rb.z,rb.room];rb.x=2;rb.z=-6;rb.room='breach';rb.zz=false;H.x=0;H.z=-5;B.shield=BRD.shield;const D=B.drone;D.x=0;D.z=-5;D.offT=0;
      B.nades.push({k:'emp',gk:'emp',pts:[[0,1,-5,0],[0,.1,-5,.1]],t0:W.t,t:W.t,x:0,z:-5,mine:1});bdNadeTick(H);const o={R:BRD.gren.empR,off:!!rb.off,spk:rb.spk===W.t,drone:!!D.offT,dspk:D.spk===W.t,shield:B.shield};
      rb.off=false;rb.empT=0;rb.spk=0;rb.x=__rb0[0];rb.z=__rb0[1];rb.room=__rb0[2];D.offT=0;D.hp=BRD.drone.hp;D.spk=0;return JSON.stringify(o)})()"""))
    chk('an EMP (8 m) shuts the robot and your drone down, sparking, and empties your shield',r['R']>=8 and r['off'] and r['spk'] and r['drone'] and r['dspk'] and r['shield']==0,r)
    # a guard who sees you raises his weapon, then aims and fires (from the drawn muzzle); after a few bursts he lowers it to vent
    await ev("""(()=>{const H=LR,B=H.bd,f=__G[3];Object.assign(f,{stunT:0,rx:null,seen:false,alertT:1e9,x:0,z:-9,yaw:0,hp:BRD.g.hp,cv:null,noCov:true});f.n.x=0;f.n.z=-9;H.x=0;H.z=-3;H.room='breach';H.yaw=Math.PI;B.hp=1e7;BRD.g.see=__see[0];
      window.__gs=[];window.__gI=setInterval(()=>{const a=f.n.fig?f.n.fig.act:'-';if(__gs[__gs.length-1]!==a)__gs.push(a);for(const q of LR.bd.fx)if(q.src===f&&q.nn===f.n&&f.n._mz){const b=bdBeamFrom(LR,q);if(b===f.n._mz)window.__mzok=1}},15);return 1})()""")
    ok=await until("__gs.indexOf('raise')>=0&&__gs.indexOf('aimfire')>__gs.indexOf('raise')&&window.__mzok",120)
    await ev("(()=>{__G[3].ventT=W.t+3;return 1})()");ok2=await until("__gs.lastIndexOf('lower')>__gs.indexOf('aimfire')",120)
    seq=json.loads(await ev("(()=>{clearInterval(__gI);BRD.g.see=0;return JSON.stringify({seq:__gs.slice(0,10),mz:!!window.__mzok})})()"))
    chk('a guard who sees you raises his weapon, then aims and fires from its drawn muzzle; venting, he lowers it',ok and ok2,seq)
    await shot('19_after_the_blast.png',300)
    # ---- the drone types (step 2, stage 3): one at a time, storage, upgrades; each at its own work
    await start()
    r=json.loads(await ev("""(()=>{const F=bdFoot();window.__fsv=JSON.stringify(F);const out={};for(const k of BRD.drones.order){F.drone=k;bdFoot();F.dup[k].plate=2;const B=bdNew(LR);out[k]=[B.drone.k,Math.round(B.drone.hp),B.dst.length];F.dup[k].plate=0}F.drone='none';bdFoot();out.none=bdNew(LR).drone===null;
      window.__mkD=k=>{const F=bdFoot();F.drone=k;bdFoot();const H=LR,B=H.bd,K=bdDK(k,F.dup[k]);Object.assign(B.drone,{k,hp:K.hp,free:k==='combat',pool:K.pool||0,charges:K.charges||0,revived:false,offT:0,scout:null,plant:null,chan:null,x:H.x+1,z:H.z,vx:0,vz:0});B.dst=F.dst.slice();B.wall=null;B.wallCd=0;return 1};return JSON.stringify(out)})()"""))
    chk('six drone types, one carried at a time (or none), each with its own storage; plating raises its health',all(r[k][0]==k and r[k][1]==90 for k in['combat','shield','medic','hacker','scout','saboteur']) and [r[k][2] for k in['combat','shield','medic','hacker','scout','saboteur']]==[2,1,3,1,2,2] and r['none'],r)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;__mkD('medic');B.dst=['cell','medkit','grenade'];B.cells=0;B.swap=0;const sw=bdSwap(H),c=B.dst[0];B.swap=0;B.med=0;B.medT=0;B.hp=50;const md=bdMed(H),m=B.dst[1];B.medT=0;B.hp=BRD.hp;
      B.gren={frag:0};B.gsel='frag';B.cook=-1;H.keys.KeyV=true;bdNadeTick(H);const g=B.gren.frag,ck=B.cook>=0;H.keys.KeyV=false;B.cook=-1;B.cookT=W.t;return JSON.stringify({sw,c,md,m,g,ck,left:B.dst})})()"""))
    chk('the drone hands over what it carries when you run out: a spare cell, a medkit, a grenade',r['sw'] and r['c'] is None and r['md'] and r['m'] is None and r['g']==1 and r['ck'] and r['left']==[None,None,None],r)
    # the shield drone's wall: their fire from the far side stops, yours from behind it passes
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;__mkD('shield');H.x=0;H.z=-3;H.room='breach';H.yaw=Math.PI;H.pitch=-.12;bdKey(H,'KeyZ');const Wl=B.wall,e=bdEye(H),f=[Wl?Wl.x+Wl.nx*1.5:0,1.4,Wl?Wl.z+Wl.nz*1.5:-11.5];const o={wall:!!Wl,d:Wl&&Math.hypot(Wl.x-H.x,Wl.z-H.z),in:bdLOS(H,f,e),out:bdLOS(H,e,f)};bdKey(H,'KeyZ');o.down=!B.wall;return JSON.stringify(o)})()"""))
    chk('shield drone: Z raises a wall where you aim; it stops their sight and fire from the far side, not yours from behind it; Z again drops it',r['wall'] and 1<r['d']<=7.1 and not r['in'] and r['out'] and r['down'],r)
    # the medic: heals you once nobody is shooting, and brings you back up once
    await ev("(()=>{const H=LR,B=H.bd;__mkD('medic');B.hp=50;B.lastHurt=W.t-10;window.__p0=B.drone.pool;return 1})()")
    ok=await until("LR.bd.hp>=60",120);r=json.loads(await ev("(()=>{const B=LR.bd;return JSON.stringify({hp:B.hp,pool:B.drone.pool,p0:__p0})})()"))
    await ev("(()=>{const H=LR,B=H.bd;B.shield=0;B.armor=0;bdHurtMe(H,1e9);return 1})()");ok2=await until("LR&&!LR.bd.down&&LR.bd.drone.revived",60)
    r2=json.loads(await ev("(()=>{const B=LR.bd;const o={hp:B.hp,rev:B.drone.revived};B.hp=BRD.hp;return JSON.stringify(o)})()"))
    chk('medic drone: heals you from its pool once nobody is shooting at you; brings you back up once',ok and r['pool']<r['p0'] and ok2 and r2['rev'] and abs(r2['hp']-35)<1e-6,{'r':r,'r2':r2})
    # the hacker: every lock easier; Z hacks the lock you aim at from range; Z on the robot turns it on the guards
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;__mkD('hacker');H.x=4.9;H.z=-21.3;H.room='mess';H.yaw=Math.PI;H.pitch=-.05;const base=BRD.hack.tries[0];bdKey(H,'KeyZ');const Q=H.hack,o={what:Q&&Q.what,tries:Q&&Q.tries,base,first:Q&&Q.first===Q.code[0]};lrPanel(null);H.hack=null;
      const rb=B.foes.find(f=>f.k==='robot');H.x=rb.x;H.z=rb.z+6.5;H.room='eng';H.yaw=Math.PI;H.pitch=-.2;B.drone.x=H.x+1;B.drone.z=H.z;bdKey(H,'KeyZ');o.chan=!!B.drone.chan;window.__rb=rb;return JSON.stringify(o)})()"""))
    ok=await until("__rb.turned>W.t",60);await ev("(()=>{BRD.r.see=__see[1];BRD.g.see=0;LR.bd.hp=1e7;return 1})()")
    ok2=await until("LR.bd.foes.some(f=>f.room==='eng'&&f.k!=='robot'&&(f.dead||f.hp<BRD.g.hp||f.armor<BRD.g.armor))",120)
    await ev("(()=>{BRD.r.see=0;__rb.turned=0;LR.bd.hp=BRD.hp;return 1})()")
    chk('hacker drone: every lock a try easier with the first symbol shown; Z hacks the lock you aim at from range; Z on the robot turns it on the guards',r['what']=='g1' and r['tries']==r['base']+1 and r['first'] and r['chan'] and ok and ok2,r)
    # the scout: marks through walls close by; the officer with the key, and the key dropped
    await ev("(()=>{const H=LR,B=H.bd;__mkD('scout');H.x=0;H.z=-10.5;H.room='breach';H.yaw=Math.PI;B.drone.x=0;B.drone.z=-10.5;for(const f of B.foes)f.mark=undefined;window.__t6=W.t;return 1})()")
    ok=await until("LR.bd.foes.some(f=>f.room==='mess'&&W.t-(f.mark||-9)<1)",60)
    await ev("(()=>{const H=LR,B=H.bd,o=B.foes.find(f=>f.key);H.x=o.x+2.5;H.z=o.z+2.5;H.room='eng';B.drone.x=H.x;B.drone.z=H.z;B.drop={x:H.x-1,z:H.z+1};return 1})()")
    ok2=await until("LR.bd.foes.some(f=>f.key&&W.t-(f.kmark||-9)<1)&&W.t-(LR.bd.dropMark||-9)<1",60);await ev("(()=>{LR.bd.drop=null;return 1})()")
    chk('scout drone: marks guards through the bulkhead close by; picks out the officer with the key, and a dropped key',ok and ok2)
    # the saboteur: Z plants a charge on the door you aim at; B draws a guard who does not know you to look
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;__mkD('saboteur');H.x=4.9;H.z=-21.3;H.room='mess';H.yaw=Math.PI;H.pitch=-.05;B.drone.x=H.x;B.drone.z=H.z;B.hp=1e7;bdKey(H,'KeyZ');return JSON.stringify({plant:!!B.drone.plant,n:B.drone.charges})})()"""))
    ok=await until("LR.gates.g1.open",80)
    r2=json.loads(await ev("""(()=>{const H=LR,B=H.bd,D=B.drone,f=B.foes.find(f=>f.room==='mess'&&!f.dead&&f.k!=='robot');Object.assign(f,{seen:false,alertT:1e9,rx:null,stunT:0});H.x=f.x+5;H.z=f.z;D.x=H.x;D.z=H.z;window.__lf=f;window.__lp=[f.x,f.z];D.lureCd=0;bdKey(H,'KeyB');return JSON.stringify({inv:!!f.inv,left:D.charges})})()"""))
    ok2=await until("Math.hypot(__lf.x-__lp[0],__lf.z-__lp[1])>1",60)
    chk('saboteur drone: Z plants a charge on the door you aim at and blows it; B draws a guard who does not know you to come and look',r['plant'] and ok and r2['left']==r['n']-1 and r2['inv'] and ok2,{'r':r,'r2':r2})
    await ev("(()=>{const H=LR;H.x=0;H.z=-24;H.room='mess';H.yaw=Math.PI;H.pitch=-.05;return 1})()");await shot('20_saboteur_drone.png',600)
    await ev("(()=>{Object.assign(S.player.foot,JSON.parse(__fsv));return 1})()")
    # a body going down (Fable's death animations): 'die', thrown away from what killed it, and how
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,f=B.foes.find(f=>!f.dead&&f.k!=='robot'&&f.room==='mess'),g=B.foes.find(o=>!o.dead&&o.k!=='robot'&&o!==f);H.x=f.x+3;H.z=f.z+3;f.hp=1;f.armor=0;bdBlast(H,f.x+1,f.z,BRD.breach.fragR,BRD.breach.fragDmg);const F=f.n.fig;g.hp=1;g.armor=0;bdHurtFoe(H,g,50);const G=g.n.fig;return JSON.stringify({dead:f.dead,act:f.n.act,cause:F?F.cause:'blast',kdir:F?F.kdir:-Math.PI/2,g:g.n.act,gc:G?G.cause:'shot'})})()"))
    chk('a guard killed goes down with the death animation: thrown away from the blast (or the shot) that killed him, and how',r['dead'] and r['act']=='die' and r['cause']=='blast' and abs(r['kdir']+1.5708)<.05 and r['g']=='die' and r['gc']=='shot',r)
    await ev("(()=>{if(LR)lrLeave(true);return 1})()")
    led=await ev(LED);chk('ledger exact',led=='exact',led);chk('no errors',not errs,errs[:5]);await b.close()
  print('FAILED: '+', '.join(fails) if fails else 'ALL OK',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
