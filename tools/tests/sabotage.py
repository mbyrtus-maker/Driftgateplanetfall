# usage: python3 tools/tests/sabotage.py   (DG_OUT=<folder> keeps screenshots)
# Walk around step 6, stage 2: sabotage (7 Dec 2026). A service door on the public deck of a station you visit (not your own, nor
# your sworn power's) lists its targets; going in is a stealth run on the place's own layout with the target at the end. Charges
# (planted over a few seconds, blown on the way out or after the fuse, the alarm if you are still inside) or a virus (the hacking
# puzzle, at once). The galaxy: a reactor darkens the place, a slip stops its builds, an array silences its guns and drops its
# shield, a store loses a share of its goods to the Outer drift (ledger exact), a relay blinds its system (no garrison wing, no
# customs scans). Out through the door, back on the public deck. Identified: heat and standing with the owner, a known face; unseen:
# nothing; caught: more, and ransomed. A duty officer at war offers a sabotage job, done when that target is hit, paid in person.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
SOLVE="(()=>{const H=LR,Q=H.hack;if(!Q)return 'no hack';for(const d of Q.code.slice())bdHackKey(H,d);return 'ok'})()"
SUM="const sum=l=>({c:Math.round(l.credits),t:Math.round(Object.values(l.tot).reduce((a,b)=>a+b,0))});"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    # brokers' secret traits filter offers (secret.py tests them); off here so the kinds tested are always offered
    await ev("(()=>{if(typeof WKG==='object')WKG.on=false;return 1})()")
    async def shot(n,w=500):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    await ev("(()=>{htLock=function(){};PLT.noDoor=1;CSAB.on=false;return 1})()")
    # ---- the door
    await ev("ptJump('sab_door')");await pg.wait_for_timeout(800)
    r=json.loads(await ev("(()=>{const H=LR,t=document.getElementById('lrMenu').innerText;return JSON.stringify({panel:H.panel,door:!!H.Pl.sabDoor,T:sabTargets(H.R),reactor:t.includes('Reactor'),relay:t.includes('Comms relay'),owner:H.R.owner})})()"))
    chk('a service door on a visited station\'s public deck: F lists the targets there (reactor, weapons array, comms relay; a slip and a store where there are) and what each does',r['panel']=='sab' and r['door'] and r['reactor'] and r['relay'] and {'reactor','array','relay'}<=set(r['T']),r)
    await shot('sb_0_door.png')
    r=json.loads(await ev("(()=>{const H=LR,R=H.R,P=S.player;P.sworn=R.owner;const a=sabMay(R,P);P.sworn=null;const b=sabMay(R,P);const own=Object.values(S.stations).find(x=>x.owner==='player');return JSON.stringify({sworn:a,free:b})})()"))
    chk('not your own power\'s station: a sworn pilot is refused there',r['sworn']!='' and r['free']=='',r)
    # ---- in: the reactor, charges, out through the door
    r=json.loads(await ev("""(()=>{const H=LR,R=H.R,sid=R.sid;delete (S.coreDark||{})[sid];const m=sabEnter(R,'reactor');const L=LR;if(!L)return JSON.stringify({m});if(!L.bd)L.site.def.tick(L);
      return JSON.stringify({m,stealth:!!L.mis.stealth,allies:L.bd.allies.length,bay:!!L.Pl.rooms.bay,room:L.Pl.names[L.Pl.obj.room],helm:(L.st.find(s=>s.helm)||{}).name,tier:L.mis.tier,real:!!L.mis.real})})()"""))
    chk('going in: a stealth run (no soldiers, no breach), real, the target named at the end of the route (the reactor hall)',r['m']=='' and r['stealth'] and r['allies']==0 and not r['bay'] and r['room']=='Reactor hall' and r['helm']=='Reactor' and r['real'],r)
    r=json.loads(await ev("""(()=>{const H=LR,sid=H.mis.sab.sid;ptSabAtObj(H);const s=H.st.find(s=>s.helm);lrUseS(s);for(let i=0;i<20;i++){W.t+=.05;bdTick(H)}const half=!!H.bd.sab.set;H.x+=4;for(let i=0;i<4;i++){W.t+=.05;bdTick(H)}const cut=!H.bd.sab.plant&&!H.bd.sab.set;
      H.x=s.x;H.z=s.z;lrUseS(s);for(let i=0;i<100;i++){W.t+=.05;bdTick(H)}return JSON.stringify({half,cut,set:!!H.bd.sab.set,ob:bdObjective(H),dark:bdDark(sid)})})()"""))
    chk('the charges take a few seconds at the console (walk away and it stops); set, the line says get out; nothing has blown yet',not r['half'] and r['cut'] and r['set'] and 'get out' in r['ob'] and not r['dark'],r)
    r=json.loads(await ev("""(()=>{const H=LR,sid=H.mis.sab.sid;lrUseS(H.st.find(s=>s.retreat));const s=LR&&LR.st.find(s=>s.sabDoor);return JSON.stringify({dark:bdDark(sid),dock:canDock(W.stationEnt),back:!!s,at:s?Math.hypot(LR.x-s.x,LR.z-s.z):-1,known:!!(S.player.known||{})[S.stations[sid].owner]})})()"""))
    chk('out through the door: the charges blow as you leave (the place goes dark, no docking); you are back on the public deck at the door; unseen, nobody knows',r['dark'] and r['back'] and r['at']<.1 and not r['known'],r)
    # ---- blown while inside: the alarm
    r=json.loads(await ev("""(()=>{const R=LR.R;delete S.coreDark[R.sid];sabEnter(R,'reactor');const H=LR;if(!H.bd)H.site.def.tick(H);ptSabAtObj(H);const s=H.st.find(s=>s.helm);lrUseS(s);for(let i=0;i<100;i++){W.t+=.05;bdTick(H)}H.bd.sab.set.t=W.t;W.t+=.05;bdTick(H);
      return JSON.stringify({blown:!!H.bd.sab.blown,alarm:!!H.bd.alarm,dark:bdDark(R.sid)})})()"""))
    chk('still inside when the fuse runs out: they blow and raise the alarm',r['blown'] and r['alarm'] and r['dark'],r)
    # ---- identified: heat, standing, a known face
    r=json.loads(await ev("""(()=>{const H=LR,M=H.mis,f=M.sab.owner,P=S.player;P.heat=P.heat||{};const h0=heatOf(f,P),s0=standOf(f,P);const g=H.bd.foes.find(f=>f.k!=='robot');g.off=false;g.dead=false;g.ko=false;g.wit=1;H.bd.stl.kill=2;H.bd.stl.ko=1;lrUseS(H.st.find(s=>s.retreat));
      return JSON.stringify({heat:+(heatOf(f,P)-h0).toFixed(1),stand:+(standOf(f,P)-s0).toFixed(1),known:!!(P.known||{})[f],f})})()"""))
    chk('seen and a witness left alive: heat and standing with the owner (more for the kills), and a known face there',r['heat']>20 and r['stand']<0 and r['known'],r)
    # ---- caught
    r=json.loads(await ev("""(()=>{const R=S.stations[LR.R.sid];delete S.coreDark[R.sid];sabEnter(R,'relay');const H=LR;if(!H.bd)H.site.def.tick(H);const f=R.owner,P=S.player;ptCash(5000);const c0=P.credits,h0=heatOf(f,P),T0=S.econ.treasury[f];bdHurtMe(H,9999);bdEnd(H,'down');const cell=!!(P.cell&&P.cell.sid===R.sid);P.cell=null;cellShow();
      return JSON.stringify({paid:c0-P.credits,to:S.econ.treasury[f]-T0,heat:+(heatOf(f,P)-h0).toFixed(1),lr:!!LR,cell})})()"""))
    chk('caught inside: identified (more heat), and held in a cell at that station (stage 4)',r['cell'] and r['paid']==0 and r['heat']>20,r)
    # ---- the other targets, and what they do
    r=json.loads(await ev("""(()=>{"""+SUM+"""const R=ptSabPlace(),P=S.player;sabApply('relay',R,P);const blind=sabOn('blind',R.sid);sabApply('array',R,P);const guns=sabOn('guns',R.sid),sh=R.shield;
      let silent=null;if(W.sid!==R.sid){}else silent=!stHostile(W.stationEnt,W.player);let ok=null;try{const s0=W.sid;W.sid=R.sid;let ran=0;const sc=W.scT;W.scT=-1;scanTick(1);ran=W.scT===-1;W.sid=s0;W.scT=sc;ok=ran}catch(e){ok='err '+e.message}
      const st=sabStore(R);let drift=null,la=null,lb=null;if(st&&R.kind==='depot'){const k=Object.keys(st).sort((x,y)=>st[y]-st[x])[0],q0=st[k],d0=(S.drift||{})[k]||0;la=sum(ledger());sabApply('store',R,P);lb=sum(ledger());drift={lost:q0-(st[k]||0),gained:((S.drift||{})[k]||0)-d0}}
      const ev={type:'escbuild',sector:R.sid,stage:'building',until:S.T+500,att:R.owner};S.events.push(ev);sabApply('slip',R,P);const u0=ev.until;S.sabT=S.T-30;strategicTick();const slip=ev.until-u0;S.events=S.events.filter(e=>e!==ev);
      const map=mpHtml(R.sid).includes('Comms relay down')||mpHtml(R.sid).includes('Comms down');return JSON.stringify({blind,guns,sh,scanSkipped:ok,drift,slip:Math.round(slip),map,a:la,b:lb})})()"""))
    chk('a relay blinds the system (no customs scans there; the map says so); an array silences the guns and drops the shield',r['blind'] and r['guns'] and r['sh']==0 and r['scanSkipped'] is True and r['map'],r)
    chk('a store loses a share of each good to the Outer drift, exactly (the ledger unchanged); a slip\'s builds stop while it is down',(r['drift'] is None or (r['drift']['lost']>0 and r['drift']['lost']==r['drift']['gained'])) and r['slip']>=29 and r['a']==r['b'],r)
    # ---- an assignment
    await ev("ptJump('sab_asg')");await pg.wait_for_timeout(800)
    r=json.loads(await ev("""(()=>{const P=S.player,pl=vdPlace(LR),g=wkGiversAt(pl,P).find(g=>g.kind==='official');const o=wkOffers(g,pl,P).find(o=>o.kind==='sabotage');if(!o)return JSON.stringify({none:1});dockClick('wkacc',[pl.k,g.id,o.key].join('|~|'));const a=(P.asg||[]).find(a=>a.key===o.key);
      const R=S.stations[o.tgt.sid];sabApply(o.tgt.what,R,P);const done=a&&a.state;dockClick('wkpay',String(a.id));return JSON.stringify({kind:o.kind,owner:o.tgt.owner,what:o.tgt.what,done,paid:a&&a.state,pay:a&&a.paid})})()"""))
    chk('a duty officer at war offers Sabotage (a named enemy station and target); hitting it does the job; paid in person',r.get('kind')=='sabotage' and r.get('owner')=='varkesh' and r.get('done')=='done' and r.get('paid')=='paid' and (r.get('pay') or 0)>0,r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
