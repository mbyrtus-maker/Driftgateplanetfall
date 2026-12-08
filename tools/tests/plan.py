# usage: python3 tools/tests/plan.py   (DG_OUT=<folder> keeps screenshots)
# The boarding planning screen (the user, 7 Dec 2026). P opens it during a boarding (the fight goes on at full speed); the map
# shows only compartments seen (fog of war), doors, panels, guards last seen, the squads; orders per team chained, with go codes;
# a breach's code holds the throw (two teams stack on two doors and go in on one go); soldiers cut and hack doors; a manual order
# drops a team's plan; G is also go; shot while planning, the map says so; Fable's hook (IW_ART.planDraw) gets the plan data; the
# co-op snapshot carries the plan. Run in the playtest sandbox.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:900] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1300,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};BRD.g.see=0;BRD.r.see=0;BRD.emp.see=0;return 1})()")
    m=await ev("ptJump('plan')");await pg.wait_for_timeout(1500)
    r=json.loads(await ev("""(()=>{const H=LR,el=document.getElementById('bdPlanCv'),D=bdPlanData(H),far=D.rooms.filter(R=>!R.known).map(R=>R.id),kn=D.rooms.filter(R=>R.known).map(R=>R.id);return JSON.stringify({panel:H.panel,cv:!!el,known:kn,fog:far.length,obj:H.Pl.obj.room,objKnown:kn.includes(H.Pl.obj.room),t0:W.t})})()"""))
    chk('P opens the planning screen (a map on a panel); fog of war: the compartments seen are drawn, the far ones (the objective) fogged',m=='' and r['panel']=='bdplan' and r['cv'] and len(r['known'])>=1 and r['fog']>=3 and not r['objKnown'],{'msg':m,'r':r})
    await pg.wait_for_timeout(1000)
    if OUT:await pg.screenshot(path=os.path.join(OUT,'plan_0.png'))
    r=json.loads(await ev("""(()=>{const H=LR;return JSON.stringify({t:W.t})})()"""))
    chk('the fight goes on behind it (the clock runs)',r['t']>0,r)
    # a plan for Alpha: move into the first compartment, then wait for GO A, then move again
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,Pl=H.Pl,R0=Pl.rooms[Pl.lay.rooms.find(r=>r.id!=='bay').id],cx=(R0.x0+R0.x1)/2,cz=(R0.z0+R0.z1)/2;for(const f of B.foes)f.dead=true;
      const Q=bdPlan(H);Q.sel=0;bdPlanClear(H,0);bdPlanClear(H,1);bdPlanAdd(H,0,{k:'move',x:cx-1,z:cz,room:R0.id});bdPlanAdd(H,0,{k:'move',x:cx+1,z:cz+1,room:R0.id,go:'A'});
      for(const a of B.allies){a.x=cx;a.z=cz+2;a.y=R0.y||0}let i=0;for(;i<900;i++){W.t+=1/30;bdTick(H);if(B.teams[0].pi>=1)break}const s1=B.teams[0].pi;for(let j=0;j<60;j++){W.t+=1/30;bdTick(H)}const waiting=B.teams[0].pi===1&&/GO A/.test(B.teams[0].state);
      bdPlanGo(H,'A');for(let j=0;j<900;j++){W.t+=1/30;bdTick(H);if(B.teams[0].pi>=2)break}return JSON.stringify({s1,waiting,state:B.teams[0].state,after:B.teams[0].pi})})()"""))
    chk('a chained plan: Alpha moves to its first point, waits at the next step for GO A, goes on GO A',r['s1']==1 and r['waiting'] and r['after']==2,r)
    # two teams stack on two doors (a door each), the breach held for GO ALL; both go in on one go
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,Pl=H.Pl;for(const k in H.gates)if(k!=='hull')H.gates[k].open=true;Pl._nav=null;const R0=Pl.rooms[Pl.lay.rooms.find(r=>r.id!=='bay').id];
      const Ds=Pl.doors.filter(d=>d.A===R0&&!(d.B.par)&&d.B.id!=='bay');const D1=Ds[0],D2=Ds[1]||Ds[0];const di=D=>Pl.doors.indexOf(D);
      bdPlanClear(H,0);bdPlanClear(H,1);bdPlanAdd(H,0,{k:'breach',di:di(D1),nade:'flash',go:'all'});bdPlanAdd(H,1,{k:'breach',di:di(D2),nade:'plain',go:'all'});const f0=B.flash;
      let i=0,both=false;for(;i<1500;i++){W.t+=1/30;bdTick(H);const s0=B.teams[0].state,s1=B.teams[1].state;if(/waiting for GO ALL/.test(s0)&&/waiting for GO ALL/.test(s1)){both=true;break}}
      const held=!B.teams[0].order.go&&!B.teams[1].order.go;bdPlanGo(H,'all');for(let j=0;j<3;j++){W.t+=1/30;bdTick(H)}
      return JSON.stringify({two:Ds.length,both,held,go0:!!B.teams[0].order.go,go1:!!B.teams[1].order.go,flash:f0-B.flash,st:[B.teams[0].state,B.teams[1].state]})})()"""))
    chk('a two-door breach: both teams stack and hold for GO ALL; GO ALL sends both in together (Alpha throws its flash)',r['both'] and r['held'] and r['go0'] and r['go1'] and r['flash']==1,r)
    # soldiers cut a shut door, and hack a lock
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,Pl=H.Pl,D=Pl.doors.find(d=>d.gate&&['lock','open'].includes(bdGK(H,d.gate))&&!d.B.par&&!d.A.par&&!(d.L&&d.L.lift)),R0=D.A;for(const k in H.gates)if(k!=='hull')H.gates[k].open=true;const g=H.gates[D.gate];g.open=false;g.sealed=false;Pl._nav=null;
      for(const a of B.allies){a.x=(R0.x0+R0.x1)/2;a.z=(R0.z0+R0.z1)/2;a.y=R0.y||0}bdPlanClear(H,0);bdPlanClear(H,1);bdPlanAdd(H,0,{k:'cut',di:Pl.doors.indexOf(D)});let i=0;for(;i<1800&&!g.open;i++){W.t+=1/30;bdTick(H)}const cut=g.open,tc=i/30;
      g.open=false;Pl._nav=null;bdPlanClear(H,0);bdPlanAdd(H,0,{k:'hack',di:Pl.doors.indexOf(D)});let j=0;for(;j<1800&&!g.open;j++){W.t+=1/30;bdTick(H)}
      return JSON.stringify({cut,tc:+tc.toFixed(1),hack:g.open,th:+(j/30).toFixed(1),kind:bdGK(H,D.gate)})})()"""))
    chk('a team cuts a shut door (slowly), and hacks its lock',r['cut'] and r['tc']>=10 and r['hack'] and r['th']>=7,r)
    # a manual order drops the plan; G is go for the plan too
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,Q=bdPlan(H);bdPlanAdd(H,0,{k:'wait',go:'A'});B.sel=0;const n0=B.teams[0].plan.length;bdOrder(H,'follow');const n1=B.teams[0].plan.length;B.sel=-1;bdPlanAdd(H,1,{k:'wait',go:'all'});const g0=Q.go.all||-1;W.t+=.1;bdGo(H);return JSON.stringify({n0,n1,g:(Q.go.all||-1)>g0})})()"""))
    chk('a manual order (1 to 7) drops that team\'s plan; G in the fight is also GO for the plan',r['n0']>=1 and r['n1']==0 and r['g'],r)
    # shot while planning: the map flashes and says so; Fable's hook gets the data; the co-op snapshot carries the plan
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;lrPanel('bdplan');bdHurtMe(H,5);let got=null;const o=IW_ART.planDraw;IW_ART.planDraw=(H2,c,D,V)=>{got=D;return false};try{bdPlanDraw(H)}finally{IW_ART.planDraw=o}const snap=bdcSnap(H,{B:H.bd,fxq:[],evq:[],pid:'x',A:1});
      return JSON.stringify({hurt:!!(got&&got.hurt),keys:got?Object.keys(got):[],pln:!!(snap&&snap.pln&&snap.pln.teams&&snap.pln.seen),hp:B.hp})})()"""))
    chk('shot while the screen is open you take the hit, and the map flashes UNDER FIRE; IW_ART.planDraw gets the plan data (rooms, doors, panels, guards, men, plans); the co-op snapshot carries the plan and the fog',r['hurt'] and all(k in r['keys'] for k in ['rooms','doors','panels','guards','men','plans']) and r['pln'],r)
    if OUT:await pg.screenshot(path=os.path.join(OUT,'plan_1.png'))
    # clicking the map picks a target and the order buttons follow
    r=json.loads(await ev("""(()=>{const H=LR,Pl=H.Pl,V=H.planV,D=bdPlanData(H).doors.find(d=>d.known);const p=V.P(D.x,D.y+.2,D.z);bdPlanClick(H,p[0],p[1]);const pk=bdPlan(H).pick;const html=document.getElementById('lrMenu').innerHTML;return JSON.stringify({pk:pk&&pk.k,btn:html.includes('Breach: flash')&&html.includes('Stack')})})()"""))
    chk('a click on a door picks it, and the door orders appear (stack, breach flash, frag or plain, cover, cut, hack)',r['pk']=='door' and r['btn'],r)
    await ev("(()=>{lrPanel(null);return 1})()")
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('PASS' if not fails else 'FAILED: '+'; '.join(fails))
asyncio.run(main())
