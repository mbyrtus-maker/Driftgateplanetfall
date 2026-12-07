# usage: python3 tools/tests/boarddrill.py   (DG_OUT=<folder> keeps screenshots)
# Boarding on foot, stage 1: the combat core in the drill room (5 Dec 2026). The drill offered at a station; the carbine
# (heat a shot, venting, overheat lock, cell swap: heat to nothing, a cell spent); crouch and lean move the eye; cover stops
# sight and shots (crouched behind a low crate the guard is hidden, leaning out it is not); shots put the guard down; the
# guard's shots take the shield first, then armour and health; a medkit heals; only the shield comes back; going down restarts the drill;
# real keys (C, Q, E, R, mouse) work. Ledger exact.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
BRDX=.55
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
    await ev("(()=>{const F=bdOwnAll();F.armor='medium';F.util=['shield','medkit'];return 1})()")
    async def shot(n,w=900):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    await ev("(()=>{htLock=function(){};return 1})()")
    # headless frames are slow and the game's clock steps a tenth of a second a frame: wait on the game, not the wall clock
    async def until(cond,secs=60):
      for i in range(int(secs*4)):
        if await ev(cond):return True
        await pg.wait_for_timeout(250)
      return False
    await ev("(()=>{dockTab='home';renderDock();return 1})()")
    n=await pg.locator('#dock [data-act="bddrill"]').count();chk('the dock offers the boarding drill',n==1)
    await pg.locator('#dock [data-act="bddrill"]').first.click();await pg.wait_for_timeout(2500)
    r=json.loads(await ev("JSON.stringify({in:!!LR,bd:!!(LR&&LR.bd),foes:LR&&LR.bd?LR.bd.foes.length:0,hp:LR&&LR.bd&&LR.bd.hp})"))
    chk('in the drill room with the carbine and one guard',r['in'] and r['bd'] and r['foes']==1 and r['hp']==100,r)
    # hold the guard still and blind for the weapon checks
    await ev("(()=>{window.__g=BRD.g.see;BRD.g.see=0;return 1})()")
    await ev("(()=>{const H=LR;H.x=0;H.z=-3;H.yaw=Math.PI;H.pitch=0;return 1})()");await shot('1_drill_room.png',1500)
    # (7 Dec 2026) count your own beams: your combat drone fires at the guard too, so B.fx may already hold its beam
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,h0=B.heat,n0=B.fx.filter(q=>q.me).length;H.yaw=0;bdShoot(H);return JSON.stringify({d:B.heat-h0,shots:B.shots,fx:B.fx.filter(q=>q.me).length-n0})})()"))
    chk('a shot heats the carbine',abs(r['d']-7.5)<.01 and r['fx']==1,r)
    await until('LR.bd.heat<1');h=await ev("LR.bd.heat");chk('left alone it vents',h<1,h)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;B.lastShot=-9;let n=0;while(B.lock<=0&&n<40){bdShoot(H);n++}return JSON.stringify({n,lock:B.lock,heat:B.heat})})()"))
    chk('at full heat it locks for a long forced vent',r['lock']==4.5 and r['n']==14,r)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,s0=B.shots;B.trig=true;bdTick(H);return JSON.stringify({fired:B.shots-s0})})()"));chk('locked, it will not fire',r['fired']==0,r)
    await shot('2_overheat.png',300)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;B.trig=false;const c0=B.cells,ok=bdSwap(H);return JSON.stringify({ok,c:c0-B.cells,swap:B.swap})})()"));await until('LR.bd.swap<.8');await shot('3_cell_swap.png',0);await until('LR.bd.swap===0')
    r2=json.loads(await ev("JSON.stringify({heat:LR.bd.heat,lock:LR.bd.lock,swap:LR.bd.swap})"))
    chk('R swaps the cell: one spare spent, heat to nothing, the lock cleared',r['ok'] and r['c']==1 and r2['heat']<1 and r2['lock']==0 and r2['swap']==0,{'r':r,'r2':r2})
    # stance: real keys
    await pg.keyboard.down('c');await until('LR.ey<-.6');a=json.loads(await ev("JSON.stringify({ey:LR.ey,spd:LR.spd})"));await pg.keyboard.up('c')
    await pg.keyboard.down('e');await until('Math.hypot(LR.ex,LR.ez)>BRD.leanX*.97');l=json.loads(await ev("JSON.stringify({ex:LR.ex,ez:LR.ez,roll:LR.roll})"));await shot('4_lean_right.png',0);await pg.keyboard.up('e');await pg.wait_for_timeout(500)
    chk('C crouches (the eye drops, you slow); E leans (the eye moves aside, the view tips)',a['ey']<-.5 and a['spd']<.6 and abs(l['ex'])+abs(l['ez'])>.4 and abs(l['roll'])<=.031,{'c':a,'e':l})
    # the peek stops short of a wall and of tall cover (the eye never goes through either)
    w=json.loads(await ev("(()=>{const H=LR,x0=H.x,z0=H.z,y0=H.yaw,R=H.Pl.rooms[H.room];H.yaw=Math.PI;H.z=(R.z0+R.z1)/2;H.x=R.x1-.75;H.keys.KeyQ=false;H.keys.KeyE=true;H.bd.lean=1;bdTick(H);const a=Math.hypot(H.ex,H.ez),inA=!!lrFloorAt(H.Pl,H.x+H.ex,H.z+H.ez,H.y);H.x=R.x0+.75;H.keys.KeyQ=true;H.keys.KeyE=false;H.bd.lean=-1;bdTick(H);const b=Math.hypot(H.ex,H.ez),inB=!!lrFloorAt(H.Pl,H.x+H.ex,H.z+H.ez,H.y);H.keys.KeyE=false;H.keys.KeyQ=false;H.bd.lean=0;H.x=x0;H.z=z0;H.yaw=y0;bdTick(H);return JSON.stringify({a,b,inA,inB,min:Math.min(a,b)})})()"))
    chk('against a wall the peek is cut short (both sides) and the eye stays in the room',max(w['a'],w['b'])<BRDX*.8 and w['inA'] and w['inB'],w)
    # cover: behind the low crate at (-3,-8) the guard at (-2,-25) is hidden when you crouch, seen standing; behind the tall one, leaning shows it
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,f=B.foes[0];f.x=-3;f.z=-25;const m=[f.x,f.y+1.45,f.z],see=()=>bdLOS(H,m,bdEye(H));H.x=-3;H.z=-6.6;H.yaw=Math.PI;H.ex=H.ez=0;
      H.ey=0;const stand=see();H.ey=BRD.crouchEye;const crouch=see();H.ey=0;f.x=-5;f.z=-25;H.x=-5;H.z=-15.6;const behind=see();H.ex=BRD.leanX+.35;const lean=see();H.ex=0;return JSON.stringify({stand,crouch,behind,lean})})()"""))
    chk('cover: standing sees over a low crate, crouching hides; a tall crate hides, leaning out shows',r['stand'] and not r['crouch'] and not r['behind'] and r['lean'],r)
    await ev("(()=>{const H=LR;H.x=-3;H.z=-6.3;H.yaw=Math.PI;H.keys.KeyC=true;return 1})()");await shot('5_crouched_behind_cover.png',900);await ev("(()=>{LR.keys.KeyC=false;return 1})()")
    # holster (Y): the weapon goes away, nothing fires; Y again draws it
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;const d0=B.hol;bdKey(H,'KeyY');return JSON.stringify({d0,hol:B.hol})})()"));await until('LR.bd.holA>.97',30)
    n=json.loads(await ev("(()=>{const H=LR,B=H.bd;B.heat=0;B.lock=0;B.lastShot=-9;const s0=B.shots;B.trig=true;window.__h0=s0;return JSON.stringify({spd:H.spd})})()"));await pg.wait_for_timeout(1500)
    r2=json.loads(await ev("(()=>{const H=LR,B=H.bd;const fired=B.shots-__h0;B.trig=false;bdKey(H,'KeyY');return JSON.stringify({fired,hol:B.hol,spd:H.spd})})()"));await until('LR.bd.holA<.03',30)
    chk('boarding starts with the weapon drawn; Y holsters it (no firing, a slightly freer stride) and Y draws it again',r['d0'] is False and r['hol'] is True and r2['fired']==0 and r2['hol'] is False and r2['spd']>1.05,{'r':r,'r2':r2})
    # ---- step 2, stage 1: the five weapons and their upgrades
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,st=H.st.find(s=>s.id==='rack'),seen=[B.wpn],W={};for(let i=0;i<5;i++){W[B.wpn]=bdW(B);lrUseS(st);seen.push(B.wpn)}return JSON.stringify({seen,foot:S.player.foot.wpn,
      dmg:Object.keys(W).map(k=>[k,W[k].dmg*W[k].pellets,W[k].rof,W[k].heatShot,W[k].cells,W[k].auto,W[k].silent])})})()"""))
    chk('the weapon rack hands out the five weapons in turn (carbine, dual pistols, pistol and sword, rifle, shotgun), each with its own numbers',r['seen']==['carbine','pistols','psword','rifle','shotgun','carbine'] and r['foot']=='carbine' and len({tuple(x[1:]) for x in r['dmg']})==5,r)
    T="(()=>{const H=LR,B=H.bd,f=B.foes[0],set=k=>{B.wpn=k;B.upg={};B.heat=0;B.lock=0;B.swap=0;B.cells=bdW(B).cells;B.fx=[];B.swing=-9},calm=()=>{f.dead=false;f.hp=BRD.g.hp;f.armor=BRD.g.armor;f.seen=false;f.alertT=1e9;f.stunT=0;f.cv=null;f.crouch=0};H.x=0;H.z=-4;H.yaw=Math.PI;H.pitch=-.03;f.noCov=true;f.x=0;f.z=-16;f.yaw=0;calm();const s0=BRD.spread;%s})()"
    r=json.loads(await ev(T%"""set('pistols');bdShoot(H);const a=B.fx[0].sx;bdShoot(H);const b=B.fx[1].sx;set('rifle');B.trig=true;const hp0=f.hp+f.armor;bdShoot(H);const rifle={trig:B.trig,took:hp0-(f.hp+f.armor),heat:B.heat};calm();
      set('shotgun');f.z=-9;bdShoot(H);const shot={beams:B.fx.length,heat:B.heat,trig:B.trig};f.z=-16;calm();set('carbine');return JSON.stringify({a,b,rifle,shot})"""))
    chk('dual pistols fire from alternate hands; the rifle is one heavy shot a pull; the shotgun throws eight beams and runs hot',r['a']==-r['b'] and abs(r['a'])>.1 and r['rifle']['trig'] is False and r['rifle']['took']>70 and r['shot']['beams']==8 and r['shot']['heat']==30,r)
    r=json.loads(await ev(T%"""const see=BRD.g.see;BRD.g.see=45;H.yaw=0;set('psword');bdShoot(H);const quiet=f.seen;set('carbine');bdShoot(H);const loud=f.seen;BRD.g.see=see;H.yaw=Math.PI;calm();
      set('psword');f.z=-5.8;f.yaw=0;f.seen=true;const front=!!bdSword(H),msg=B.msg;B.swing=-9;f.hp=BRD.g.hp*.3;const fin=!!bdSword(H);calm();B.swing=-9;f.seen=true;f.yaw=Math.PI;const behind=!!bdSword(H);calm();B.swing=-9;const unaware=!!bdSword(H),n=B.takedowns,snd=BD_SND.sword;B.kills=0;calm();f.z=-16;f.yaw=0;set('carbine');return JSON.stringify({quiet,loud,front,msg,fin,behind,unaware,n,snd})"""))
    chk('the silenced pistol is not heard (a carbine shot is); the sword takes down the unaware and from behind, finishes the badly hurt, and does nothing to a guard who sees it coming',r['quiet'] is False and r['loud'] is True and r['front'] is False and 'sees it' in r['msg'] and r['fin'] and r['behind'] and r['unaware'] and r['n']==3,r)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,a=bdW(B);B.upg={dmg:3,rof:3,heat:3,cell:3,cool:3};const b=bdW(B);B.upg={dmg:9};const c=bdW(B);B.upg={};const st=H.st.find(s=>s.id==='bench');lrUseS(st);const l1=B.upg.dmg,c1=B.cells;B.upg={};B.benchL=0;B.cells=a.cells;
      return JSON.stringify({dmg:b.dmg/a.dmg,rof:b.rof/a.rof,heat:b.heatShot/a.heatShot,cells:b.cells-a.cells,vent:b.vent/a.vent,swap:b.swapT/a.swapT,cap:c.dmg/a.dmg,l1,c1,saved:JSON.stringify(S.player.foot.upg)})})()"""))
    chk('weapon upgrades, three levels each: damage, rate of fire, heat build-up, spare cells, cooling (capped at three; the bench tries them in the drill without keeping them)',abs(r['dmg']-1.36)<1e-6 and abs(r['rof']-1.24)<1e-6 and abs(r['heat']-.7)<1e-6 and r['cells']==3 and abs(r['vent']-1.6)<1e-6 and abs(r['swap']-.7)<1e-6 and abs(r['cap']-1.36)<1e-6 and r['l1']==1 and r['c1']==4 and r['saved']=='{}',r)
    # ---- step 2, stage 2: armour, the two utility slots, the locker
    r=json.loads(await ev("""(()=>{const H=LR,B0=H.bd,F=bdFoot(),sv=JSON.stringify(F),mk=(u,a)=>{F.util=u;F.armor=a;const B=bdNew(H);return B};
      const hv=mk(['grenade','silencer'],'heavy'),lt=mk(['medkit','torch'],'light'),dup=mk(['grenade','grenade','medkit','shield'],'nonsense');
      H.bd=hv;bdHurtMe(H,50);const took={armor:100-hv.armor,hp:100-hv.hp};H.bd=B0;Object.assign(F,JSON.parse(sv));
      return JSON.stringify({hv:{armor:hv.armorMax,abs:hv.abs,spd:hv.aspd,sh:hv.shieldMax,med:hv.med,gren:Object.values(hv.gren)[0]||0,silent:bdW(hv).silent,dmg:bdW(hv).dmg},lt:{armor:lt.armorMax,spd:lt.aspd,med:lt.med,gren:Object.keys(lt.gren).length,silent:bdW(lt).silent},took,dup:dup.util,arm:dup.arm})})()"""))
    chk('armour light to heavy (points, share of a hit, pace); two utility slots give what is in them and nothing else; never the same item twice',r['hv']=={'armor':100,'abs':.6,'spd':.9,'sh':0,'med':0,'gren':3,'silent':True,'dmg':24*.9} and r['lt']=={'armor':35,'spd':1.06,'med':2,'gren':0,'silent':False} and r['took']=={'armor':30,'hp':20} and r['dup']==['grenade','medkit'] and r['arm']=='medium',r)
    r=json.loads(await ev("""(()=>{const F=bdFoot(),sv=JSON.stringify(F);lrPanel('loadout');const el=document.getElementById('lrMenu'),n=el.querySelectorAll('[data-lr=lo]').length,click=a=>el.querySelector('[data-arg="'+a+'"]').click();
      click('w:rifle');click('a:heavy');click('u0:shield');click('u1:shield');const a=JSON.stringify(bdFoot().util);click('u0:grenade');const g=!!document.getElementById('lrMenu').querySelector('[data-arg="g:emp"]');const out={n,w:F.wpn,arm:F.armor,a,b:bdFoot().util,g,txt:document.getElementById('lrMenu').textContent.slice(0,40)};
      Object.assign(F,JSON.parse(sv));lrPanel(null);return JSON.stringify(out)})()"""))
    chk('the loadout locker panel: weapon, armour, the two utility slots (an item moves rather than doubling), grenade type when grenades are carried',r['n']>=30 and r['w']=='rifle' and r['arm']=='heavy' and r['a']=='["medkit","shield"]' and r['b']==['grenade','shield'] and r['g'],r)
    r=json.loads(await ev("""(()=>{const F=bdFoot(),sv=JSON.stringify(F);F.armor='heavy';F.ac.heavy=.4;lrPanel('loadout');const el=()=>document.getElementById('lrMenu'),rep=!el().querySelector('[data-arg="r:heavy"]')&&/40%/.test(el().textContent);
      const B1=bdNew(LR);F.ac.heavy=1;const fixed=1;el().querySelector('[data-arg="d:none"]').click();const B2=bdNew(LR);el().querySelector('[data-arg="d:combat"]').click();const B3=bdNew(LR);
      const o={rep,worn:B1.armor,fixed,none:B2.drone===null,back:!!B3.drone,drone:F.drone};Object.assign(F,JSON.parse(sv));lrPanel(null);return JSON.stringify(o)})()"""))
    chk('armour comes aboard as worn as it is (the locker shows its condition; a gunsmith repairs it); the drone slot carries the combat drone or none',r['rep'] and abs(r['worn']-40)<1e-6 and r['fixed']==1 and r['none'] and r['back'] and r['drone']=='combat',r)
    r=json.loads(await ev("""(()=>{const F=bdFoot(),sv=JSON.stringify(F);lrPanel('loadout');const q=a=>document.getElementById('lrMenu').querySelector('[data-arg="'+a+'"]');F.dup.medic.heal=2;q('d:medic').click();const rows=!q('du:heal.2')&&!!q('ds2:grenade')&&/Pool II/.test(document.getElementById('lrMenu').textContent);q('ds0:cell').click();q('ds1:medkit').click();
      const o={rows,drone:F.drone,heal:F.dup.medic.heal,dst:F.dst.slice(),pool:Math.round(bdDK('medic',F.dup.medic).pool)};q('d:hacker').click();o.dst2=F.dst.slice();Object.assign(F,JSON.parse(sv));lrPanel(null);return JSON.stringify(o)})()"""))
    chk('the locker sets the drone and what its storage carries, and shows its upgrades (bought from vendors)',r['rows'] and r['drone']=='medic' and r['heal']==2 and r['dst']==['cell','medkit',None] and r['pool']==120 and r['dst2']==['cell'],r)
    if OUT:
      await ev("(()=>{lrPanel('loadout');return 1})()");await shot('locker_panel.png',700);await ev("(()=>{lrPanel(null);const H=LR,B=H.bd;B.util=['turret','breach'];B.turrets=1;B.charges=2;H.x=0;H.z=-4;H.yaw=Math.PI;H.pitch=-.2;bdUtilKey(H);return 1})()");await shot('turret_down.png',900);await ev("(()=>{const B=LR.bd;B.turret=null;B.util=['shield','medkit'];return 1})()")
    if OUT:
      for k in['pistols','psword','rifle','shotgun','carbine']:
        await ev("(()=>{const H=LR,B=H.bd;B.wpn=%s;B.upg={};B.cells=bdW(B).cells;B.heat=k==='rifle'?70:20;B.lastShot=W.t+30;H.x=0;H.z=-4;H.yaw=Math.PI;H.pitch=-.03;return 1})()".replace('k===',"'%s'===")%(json.dumps(k),k));await shot('w_%s.png'%k,1300)
      await ev("(()=>{const B=LR.bd;B.wpn='psword';B.swing=W.t+.05;return 1})()");await shot('w_psword_swing.png',120)
      await ev("(()=>{const B=LR.bd;B.wpn='carbine';B.heat=0;B.lastShot=-9;return 1})()")
    # shooting the guard: aim at its chest and hold the real mouse button
    await ev("(()=>{const H=LR,B=H.bd,f=B.foes[0];window.__acc=BRD.g.acc;BRD.g.acc=0;f.noCov=true;f.cv=null;f.crouch=0;f.x=0;f.z=-16;f.n.x=0;f.n.z=-16;H.x=0;H.z=-4;H.yaw=Math.PI;H.pitch=-.03;B.heat=0;B.lastShot=-9;window.__s=BRD.spread;BRD.spread=0;BRD.spreadHot=0;return 1})()");await pg.wait_for_timeout(400);await shot('6_guard_in_the_sight.png',300)
    await pg.mouse.move(700,430);await pg.wait_for_timeout(300);await ev("(()=>{const H=LR,f=H.bd.foes[0];H.yaw=Math.PI;H.pitch=-.03;H.x=0;H.z=-4;window.__st=BRD.g.step;BRD.g.step=0;f.x=0;f.z=-16;f.cv=null;f.crouch=0;f.noCov=true;return JSON.stringify([f.dead,f.hp,H.bd.down,H.bd.hp])})()");await pg.mouse.down();await until('LR.bd.foes[0].dead');await pg.mouse.up();await until('(LR.bd.foes[0].n.fall||0)>.9',20)
    r=json.loads(await ev("(()=>{const B=LR.bd,f=B.foes[0];BRD.g.acc=__acc;BRD.g.step=__st;return JSON.stringify({dead:f.dead,kills:B.kills,shots:B.shots,fall:f.n.fall||0,trig:B.trig})})()"))
    chk('holding the mouse fires; the guard goes down (hit markers on the way)',r['dead'] and r['kills']==1 and not r['trig'],r);await shot('7_guard_down.png',0)
    # (user: "the lasers lag behind me when I'm moving") fire while strafing with the real keys: on every later frame the beam's
    # near end is at the muzzle of the carbine as it stands then, not where it was fired
    await ev("(()=>{const H=LR,B=H.bd;H.x=-6;H.z=-4;H.yaw=Math.PI;H.pitch=0;B.heat=0;B.lastShot=-9;BRD.beamT=3;window.__lag=[];const o=H.site.def.post;H.site.def.post=function(H2,rel,t){const r=o.apply(this,arguments);const q=H2.bd.fx.find(q=>q.me);if(q){const m=bdMuzzle(H2);__lag.push([Math.hypot(q.a[0]-m[0],q.a[1]-m[1],q.a[2]-m[2]),H2.x])}return r};return 1})()")
    await pg.keyboard.down('d');await pg.wait_for_timeout(400);await ev("(()=>{bdShoot(LR);return 1})()");await until('__lag.length>=6',30);await pg.keyboard.up('d')
    r=json.loads(await ev("(()=>{const L=__lag;BRD.beamT=.09;return JSON.stringify({n:L.length,off:Math.max(...L.map(x=>x[0])),moved:Math.abs(L[L.length-1][1]-L[0][1])})})()"))
    chk('firing while strafing: the beam stays at the muzzle as you move',r['n']>=6 and r['moved']>.5 and r['off']<.01,r)
    await ev("(()=>{LR.bd.fx=[];return 1})()")
    # the guard shoots back: armour first, then health
    await ev("(()=>{BRD.g.see=__g;const H=LR,B=H.bd;H.Pl.npc=H.Pl.npc.filter(n=>n.role!=='guard');H.bd=bdNew(H);const f=bdGuard(H,0,-12,0,{room:'drill'});H.x=0;H.z=-4;H.yaw=Math.PI;return 1})()")
    await until('LR.bd.shield<BRD.shield',120)
    r=json.loads(await ev("JSON.stringify({sh:LR.bd.shield,armor:LR.bd.armor,hp:LR.bd.hp,seen:LR.bd.foes[0].seen})"));chk('the guard sees you, takes its time, and its hits come off the shield first',r['sh']<50 and r['armor']==60 and r['hp']==100 and r['seen'],r);await shot('8_under_fire.png',0)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;BRD.g.see=0;for(const f of B.foes){f.tg=null;f.pickT=W.t+99}B.shield=10;B.armor=60;B.hp=100;bdHurtMe(H,50);const a={sh:B.shield,armor:B.armor,hp:B.hp};B.armor=0;B.shield=0;bdHurtMe(H,20);const h0=B.hp;const ok=bdMed(H);return JSON.stringify({a,h0,ok,med:B.med})})()"));await until('LR.bd.medT===0')
    h=await ev("LR.bd.hp");chk('past the shield armour takes half of what gets through and wears away; with neither, health takes it all; H uses a medkit',r['a']=={'sh':0,'armor':40,'hp':80} and r['h0']==60 and r['ok'] and r['med']==1 and h==100,{'r':r,'hp':h})
    await ev("(()=>{const H=LR,B=H.bd;B.hp=50;B.armor=20;B.shield=0;B.lastHurt=W.t-BRD.shieldWait-.1;return 1})()");await until('LR.bd.shield>=BRD.shield',60);r=json.loads(await ev("JSON.stringify({hp:LR.bd.hp,armor:LR.bd.armor,sh:LR.bd.shield})"));chk('out of fire the shield comes back; health and armour do not',r['hp']==50 and r['armor']==20 and r['sh']==50,r);await shot('9_hud_shield_and_drone.png',300)
    await ev("(()=>{bdHurtMe(LR,500);return 1})()");await pg.wait_for_timeout(700);d=await ev("LR.bd.down");await shot('9_down.png',0);await until('!LR.bd.down')
    r=json.loads(await ev("JSON.stringify({down:LR.bd.down,hp:LR.bd.hp,in:!!LR})"));chk('going down restarts the drill (no stakes)',d and not r['down'] and r['hp']==100 and r['in'],r)
    await pg.keyboard.press('Escape');await pg.wait_for_timeout(800);chk('Esc leaves: back at the dock',await ev("!LR&&!$('dock').hidden&&S.player.docked==='station'"))
    led=await ev(LED);chk('ledger exact',led=='exact',led);chk('no errors',not errs,errs[:5]);await b.close()
  print('FAILED: '+', '.join(fails) if fails else 'ALL OK',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
