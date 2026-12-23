# Training sections (the start screen's Flight school): drive each section start to finish with real key presses and dock
# clicks (long flights shortened as in training.py). Usage: python3 trainsec.py [b1 b2 b3 b4 b5 b6] (default: all built)
import asyncio,json,os,sys,time,tempfile
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__))
src=open(os.path.join(HERE,'training.py')).read();g={'__file__':os.path.join(HERE,'training.py')};exec(src[:src.index('async def main')],g)
GAME=g['GAME'];HELP=g['HELP'];ACK=g['ACK'];LAUNCH=g['LAUNCH']
# keys are pressed as a pilot presses them (keyPh: act on F, autopilot on Shift+F), not by the logic code KEY_DEF holds
K=lambda id:f"H.press('{id}')"
EXTRA=r"""Object.assign(H,{
 press(id){const c=keyPh(id);return c.startsWith('Shift+')?H.skey(c.slice(6)):H.key(c)},
 job(want){const b0=document.querySelector('#dock [data-act="jtrack"]');if(b0&&(!want||String(b0.dataset.arg).startsWith(want))){b0.click();return'selected '+b0.dataset.arg}
  const L=[...document.querySelectorAll('#dock [data-act="jsel"]')];const e=want?L.find(x=>String(x.dataset.arg).startsWith(want)):L[0];if(!e)return'no job '+(want||'');e.click();return'opened '+e.dataset.arg},
 drop(){const b=document.querySelector('#dock [data-act="jdrop"]');if(b){b.click();return'dropped'}return H.job()},
 go(){const P=S.player;if(P.docked)return H.press('act');if(W.docking)return'docking';if(!apOn)H.press('autopilot');const T=apTarget();if(T&&T.kind==='gate'){const R=T.ref,p=W.player,d=d3(R,p);if(d>600){p.x=R.x-(R.x-p.x)/d*500;p.y=R.y-(R.y-p.y)/d*500;p.z=R.z-(R.z-p.z)/d*500}}return'route '+P.sector+'->'+(P.route||'')},
 home(){const P=S.player;if(P.docked)return'docked';if(P.sector!==S.training.v.home){P.route=S.training.v.home;return H.go()}return H.dock()},
 buyfor(k){const n=k.n-(S.player.cargo[k.item]||0);if(n<=0)return'have';const b=document.querySelector(`#dock [data-act="fpbuy"],#dock [data-act="buy"][data-arg^="${k.item}:"]`);if(b){b.click();return'buy '+b.dataset.act+' '+b.dataset.arg}H.tab2('jobs');return'no buy button'},
 // (the game clock crawls under swiftshader: each raider is left on its last hull so the fight ends in the test's time)
 fight(){const L=bt3WingLive();if(!L.length)return'clear';const e=L[0];e.shield=0;e.hull=Math.min(e.hull,12);W.tgt={kind:'ship',ref:e};const p=W.player;if(d3(e,p)>400)H.fly(e,250);faceInstant(p,e.x-p.x,e.y-p.y,e.z-p.z);keys.Space=true;p.shield=p.st.sCap;p.hull=p.st.hull;return'fight '+Math.round(e.shield)+'/'+Math.round(e.hull)},
 aim(){if(!(W.tgt&&W.tgt.ref&&W.tgt.ref.alive&&W.tgt.ref.train))H.press('tgtH');const t=W.tgt&&W.tgt.ref;if(!t)return'none';const p=W.player;if(d3(t,p)>500)H.fly(t,350);p.vx=p.vy=p.vz=0;faceInstant(p,t.x-p.x,t.y-p.y,t.z-p.z);keys.Space=false;if(W.lock.locked)return H.press('msl');return'locking '+Math.round(W.lock.p*100)},
 kill(){const e=W.tgt&&W.tgt.ref;if(!(e&&e.train)){H.press('tgtH')}const t=W.tgt&&W.tgt.ref;if(!t)return'none';const p=W.player;if(d3(t,p)>350)H.fly(t,250);faceInstant(p,t.x-p.x,t.y-p.y,t.z-p.z);keys.Space=true;p.energy=p.st.eCap;return'shoot '+Math.round(t.shield)+'/'+Math.round(t.hull)},
 lase(){const s=S.sectors[W.sid];let a=W.tgt&&W.tgt.kind==='ast'?W.tgt.ref:null;if(!a){H.press('ast');a=W.tgt&&W.tgt.ref}if(!a)return'no rock';const p=W.player,R=astR(a);if(d3(a,p)>R+250){H.fly(a,R+150);return'closing'}apOn=false;p.vx=p.vy=p.vz=0;faceInstant(p,a.x-p.x,a.y-p.y,a.z-p.z);p.energy=p.st.eCap;keys[KEY_DEF.mine]=true;return'lasing ore '+trOre()},
});1"""
SEC={
 'b1':[LAUNCH,"keys[KEY_DEF.thrust]=true;Math.round(btSpd())","keys[KEY_DEF.thrust]=false;keys[KEY_DEF.brake]=true;Math.round(btSpd())","keys[KEY_DEF.brake]=false;keys[KEY_DEF.rollL]=true;'roll'",
   "keys[KEY_DEF.rollL]=false;keys[KEY_DEF.thrust]=true;keys.ShiftLeft=true;Math.round(btSpd())","keys[KEY_DEF.thrust]=false;keys.ShiftLeft=false;S.player.fa===false?'off':"+K('fa'),
   "S.player.fa!==false?'on':"+K('fa'),"S.player.level===false?'off':"+K('level'),"S.player.level!==false?'on':"+K('level'),"cam.mode==='cockpit'?'c':"+K('cam'),"cam.mode==='chase'?'chase':"+K('cam'),
   "W.tgt&&W.tgt.kind==='ast'?'t':"+K('ast'),"H.land()","W.player.landed?"+K('act')+":'lifted'","H.tab('station');apOn?'ap':"+K('autopilot'),"H.dock()","H.tab2('jobs')","H.job()",ACK,"H.go()",ACK],
 'b2':["H.tab2('allegiance')",ACK,ACK,"H.tab2('jobs')",ACK,"S.training.v.sel?H.drop():H.job()","H.job('r:'+bt2K().id)","H.tab2('jobs');H.job('r:'+bt2K().id);H.btn('hbuy')","H.go()","H.dock()","H.tab2('jobs');(document.querySelector('#dock [data-act=\"deliver\"]')?H.btn('deliver'):H.job('k:'+(bt2K()||{}).id))",ACK,ACK],
 'b3':[LAUNCH,K('tgtH'),K('cycleH'),"S.player.wpn==='laser'?'laser':"+K('kin'),"H.kill()","keys.Space=false;"+ACK,"H.aim()","keys.Space=false;"+K('flare'),"H.kill()","keys.Space=false;(()=>{const c=S.sectors[W.sid].crates.find(c=>c.id===S.training.v.crate);return c?H.fly(c,0):'none'})()","H.fight()","keys.Space=false;"+K('distress'),ACK,ACK],
 'b5':["H.btn('tab','market')","H.btn('mkf','comp')",ACK,"(document.querySelector('#dock [data-act=\"buy\"][data-arg=\"plate:1\"]')?H.btn('buy','plate:1'):H.btn('mksel','plate'))","H.btn('tab','trade')",ACK,"H.btn('croute',bt5Dest())","H.go()","H.dock()","(dockTab==='market'||H.tab2('market'),mkFilter==='comp'||H.btn('mkf','comp'),H.btn('mksel','plate')+' '+H.btn('sell','plate:all'))",ACK],
 'b6':["H.btn('tab','upg')",ACK,"H.btn('vfit','shield:snapback')",ACK,"H.btn('tab','ship')",ACK,"dockTab==='upg'?H.btn('mv','plate:in:1'):H.tab2('upg')",ACK,ACK],
 'b4':[LAUNCH,K('ast'),ACK,"H.lase()","keys[KEY_DEF.mine]=false;S.player.mtool==='charge'?'charges':"+K('mtool'),"H.mine()","H.mine()","H.mine()",ACK,"keys[KEY_DEF.mine]=false;H.home()","H.tab2('jobs');H.btn('deliver')+' '+H.btn('fpdeliver')","S.training.v.ore>0?(dockTab==='market'||H.btn('tab','market'),TR_ORE.filter(k=>S.player.cargo[k]).map(k=>(mkFilter==='ore'||H.btn('mkf','ore'),H.btn('mksel',k))+' '+H.btn('sell',k+':all')).join(' ')):"+ACK,ACK],
}
async def run(sec):
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':1100,'height':700});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    await pg.add_init_script('window.__fastDock=1')
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Cadet7';__dg.ev(\"trainStart('"+sec+"')\")");await pg.wait_for_timeout(2500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev(HELP);await ev(EXTRA)
    n=await ev("TRAIN[S.training.i].steps.length");acts=SEC[sec];print(f'== {sec}: {await ev("TRAIN[S.training.i].t")}, {n} steps, {len(acts)} actions')
    t0=time.time();stuck=None
    for k,a in enumerate(acts):
      before=await ev("S.training.i+'.'+S.training.j")
      for _ in range(160):
        try:r=await ev(a)
        except Exception as e:r='ERR '+str(e).split('\n')[0][:200]
        await pg.wait_for_timeout(350)
        now=await ev("S.training.i+'.'+S.training.j+(S.training.done&&S.training.done.length?' done':'')")
        if now!=before:break
      print(k,before,'->',now,str(r)[:90].replace('\n',' '),'cargo',await ev('JSON.stringify(S.player.cargo)+" hull "+Math.round(W.player?W.player.hull:0)'),f'({time.time()-t0:.0f}s)')
      if now==before:print('   MKT',await ev("(H.btn('tab','market'),dockTab+' | '+[...new Set([...document.querySelectorAll('#dock [data-act]')].map(b=>b.dataset.act+':'+b.dataset.arg))].filter(x=>!x.startsWith('tab:')).slice(0,60).join(' '))"))
      if now==before:print('   DOM',await ev("dockTab+' | '+[...new Set([...document.querySelectorAll('#dock [data-act]')].map(b=>b.dataset.act+':'+b.dataset.arg))].slice(0,40).join(' ')+' | cargo '+JSON.stringify(S.player.cargo)+' | k '+JSON.stringify(typeof bt2K==='function'?bt2K():null)+' at '+S.player.sector+' deliverable '+(typeof bt2K==='function'&&bt2K()?fpDeliverable(S.player,bt2K(),[S.player.cargo]):'-')+' | list '+jobsList(dockCtx(),S.player,[S.player.cargo]).map(j=>j.id).join(',')+' | ctx '+JSON.stringify({o:dockCtx().owner,ct:dockCtx().contracts})+' S.T '+Math.round(S.T)"))
      if now==before:stuck=k;print('   STUCK step text:',(await ev("document.getElementById('train')?document.getElementById('train').innerText.slice(0,300):''")).replace('\n',' '));break
    print('end',await ev("JSON.stringify([S.training.i,S.training.j,S.training.done])"),'errors',err[:3])
    await b.close();return stuck
async def main():
  secs=sys.argv[1:] or ['b1','b2','b3','b4','b5','b6']
  res={}
  for s in secs:res[s]=await run(s)
  print('RESULT',json.dumps(res))
asyncio.run(main())
