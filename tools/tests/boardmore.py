# usage: python3 tools/tests/boardmore.py   (DG_OUT=<folder> keeps screenshots)
# STEP 4: real boardings beyond the escort. Stage 2: "Go with them" on a crippled hostile destroyer and carrier (their own
# layouts, today's garrison by type from ASB.gar, kept within your capital limits). Stage 3: a hostile power's Station
# (its core, level 5) and a depot stormed on foot from the hangar to the command console; taken for your sworn power as
# companies would take it (paid as today). Stage 4: a corvette's Troop Bay: walk the bridge to the troop bay hatch, the same
# choice, aboard with the troop bay's companies, and back to it. Ledger exact.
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
    await ev("(()=>{const F=bdOwnAll();F.armor='medium';F.util=['shield','grenade'];return 1})()")
    async def shot(n,w=900):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    async def until(cond,secs=60):
      for i in range(int(secs*4)):
        if await ev(cond):return True
        await pg.wait_for_timeout(250)
      return False
    await ev("""(()=>{htLock=function(){};window.__cap=pwCap;pwCap=()=>12;const h=hostile;hostile=function(a,b){if((a==='player'&&b==='varkesh')||(b==='player'&&a==='varkesh'))return true;return h.apply(this,arguments)};
      BRD.g.see=0;BRD.r.see=0;BRD.ally.see=0;BRD.drone.see=0;if(S.player.docked)undock();
      setInterval(()=>{try{const e=window.__e,p=W&&W.player;if(e&&e.alive&&p&&!W.bdOn&&!LR&&window.__pin){if(e.side!=='player'){e.shield=0;e.hull=e.st.hull*.3}p.x=e.x+e.st.radius+40;p.y=e.y;p.z=e.z;p.vx=e.vx||0;p.vy=e.vy||0;p.vz=e.vz||0}}catch(x){}},30);return 1})()""")
    await until('!S.player.docked&&W.player&&W.player.alive',30)
    mk=lambda f:"""(()=>{const p=W.player,P=S.player;let t;devLedger(()=>{t=%s('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);e.st.sCap=0;e.shield=0;e.hull=e.st.hull*.3;e.vx=e.vy=e.vz=0;e.wpnOff=1;
      p.x=e.x+e.st.radius+40;p.y=e.y;p.z=e.z;p.vx=p.vy=p.vz=0;p.hull=p.st.hull;P.troops=6;W.bdAsk=null;window.__e=e;window.__t=t;window.__pin=1;const n=asbNear();return JSON.stringify({near:!!n,walk:!!n&&bdCanWalk(n.t),cls:t.cls})})()"""%f
    go="(()=>{asbKey();return 1})()"
    aboard="!!(LR&&LR.bd&&LR.bd.allies&&LR.bd.allies.length)"
    win="(()=>{const H=LR,B=H.bd;for(const f of B.foes)if(!f.dead)bdHurtFoe(H,f,9999);for(const k in H.gates)H.gates[k].open=true;bdShipTick(H,0);const s=H.st.find(s=>s.id==='helm');H.x=s.x;H.z=s.z;H.room=H.Pl.obj.room;lrUseS(s);return JSON.stringify({panel:H.panel,keep:bdKeepOK(B.A),A:B.A})})()"
    info="(()=>{const H=LR,B=H.bd;return JSON.stringify({kind:H.mis.kind,lvl:H.mis.lvl,rooms:H.Pl.ord,G:B.G,n:B.foes.filter(f=>f.k!=='robot').length,robots:B.foes.filter(f=>f.k==='robot').length,A:B.A,allies:B.allies.length,troops:S.player.troops,ob:bdObjective(H),gates:Object.keys(H.gates).length})})()"
    # ---- stage 2: a destroyer
    r=json.loads(await ev(mk('makeDestroyer')));chk('a crippled hostile destroyer can be boarded on foot (the escort-only limit is lifted)',r['near'] and r['walk'] and r['cls']=='frigate',r)
    await ev(go);await pg.keyboard.press('2');await until(aboard,60)
    r=json.loads(await ev(info));chk("aboard a destroyer: her own six compartments and four doors; today's garrison by type (ASB.gar.destroyer 5 x (0.4 + 0.3): 14 defenders)",r['kind']=='destroyer' and len(r['rooms'])==6 and r['gates']==4 and abs(r['G']-3.5)<.02 and r['n']==14 and r['A']==6 and r['allies']==4,r)
    await ev("(()=>{const H=LR;H.x=0;H.z=-1.2;H.yaw=Math.PI;H.pitch=-.05;return 1})()");await shot('d_1_destroyer_breach.png',1500)
    r=json.loads(await ev(win));chk('the destroyer\'s helm asks keep or scuttle; she can be kept (two destroyers allowed)',r['panel']=='prize' and r['keep']['ok'],r)
    r=json.loads(await ev("(()=>{LR.site.def.panelAct(LR,'pz','keep');const t=__t;return JSON.stringify({LR:!!LR,side:t.side,mine:fMine(t),troops:S.player.troops})})()"))
    chk('keep: the destroyer is yours, a company crews her, the rest come home',not r['LR'] and r['side']=='player' and r['mine'] and r['troops']==5,r)
    led=await ev(LED);chk('ledger exact after the destroyer',led=='exact',led)
    # ---- a carrier: the hangar deck; fall back
    r=json.loads(await ev(mk('makeCarrier')));chk('a crippled hostile carrier can be boarded on foot',r['near'] and r['walk'] and r['cls']=='carrier',r)
    await ev(go);await pg.keyboard.press('2');await until(aboard,60)
    r=json.loads(await ev(info));chk('aboard a carrier: eight compartments with the hangar deck, two robots',r['kind']=='carrier' and len(r['rooms'])==8 and 'hangar' in r['rooms'] and r['robots']==2,r)
    await ev("(()=>{const H=LR,R=H.Pl.rooms.hangar;for(const k in H.gates)H.gates[k].open=true;H.x=0;H.z=R.z1-1.2;H.yaw=Math.PI;H.pitch=-.05;H.room='hangar';return 1})()");await shot('d_2_carrier_hangar.png',1500)
    r=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='retreat');lrUseS(s);return JSON.stringify({LR:!!LR,troops:S.player.troops,alive:__e.alive})})()"))
    chk('back down the tube from the carrier: all six companies home, she is still there',not r['LR'] and r['troops']==6 and r['alive'],r)
    await ev("(()=>{window.__pin=0;window.__e=null;return 1})()")
    # ---- stage 3: a power's Station (its core) and a depot
    st="""(()=>{const P=S.player,R=Object.values(S.stations).find(R=>R.owner==='%s'&&R.kind==='%s'&&R.hull>0);if(!R)return JSON.stringify({none:1});exitSector();P.sector=R.sid;enterSector(R.sid);P.sworn=%s;
      const SE=W.stationEnt,p=W.player;SE.shield=0;R.shield=0;p.x=SE.x+%s;p.y=SE.y;p.z=SE.z;p.vx=p.vy=p.vz=0;p.hull=p.st.hull;P.troops=6;W.bdAsk=null;window.__R=R;clearInterval(window.__sp);SE.offline=W.t+1e5;window.__sp=setInterval(()=>{try{if(W.stationEnt&&!LR){W.stationEnt.shield=0;W.stationEnt.offline=W.t+1e5}}catch(x){}},30);const n=asbNear();return JSON.stringify({sid:R.sid,name:R.name,k:n&&n.t.k,walk:!!n&&bdCanWalk(n.t),pst:!!R.pst,d:Math.round(d3(p,SE)),nd:n&&Math.round(n.d)})})()"""
    await ev("(()=>{const h=hostile;hostile=function(a,b){if((a==='player'&&b==='ostrova')||(b==='player'&&a==='ostrova'))return true;return h.apply(this,arguments)};return 1})()")
    r=json.loads(await ev(st%('varkesh','core',"'halcyon'",'77')))
    if r.get('none'):chk('a Varkesh station to storm',False,r)
    else:
      chk('a hostile power\'s station with its shields down can be stormed on foot, from just outside its collision (77 m from its centre)',r['k']=='core' and r['walk'] and r['d']<=80,r)
      await ev(go);r0=json.loads(await ev("JSON.stringify({ask:!!W.bdAsk})"));await pg.keyboard.press('2');await until(aboard,60)
      r=json.loads(await ev(info));chk("aboard the station from its hangar: a level 5 Station's route (the longest), the private core and the command centre; today's garrison (ASB.gar.core 12 x (0.4 + hull left))",r0['ask'] and r['kind']=='station' and r['lvl']==5 and r['rooms'][0]=='hangar' and r['rooms'][-1]=='cc' and 'pass' in r['rooms'] and r['n']==round(r['G']*4) and r['n']>=round(12*.4*4),r)
      await ev("(()=>{const H=LR;H.x=0;H.z=-1.2;H.yaw=Math.PI;H.pitch=-.05;return 1})()");await shot('s_1_station_hangar.png',1500)
      await ev("(()=>{const H=LR,R=H.Pl.rooms.conc;for(const k in H.gates)H.gates[k].open=true;H.x=0;H.z=R.z1-1.2;H.yaw=Math.PI;H.pitch=-.05;H.room='conc';return 1})()");await shot('s_2_station_concourse.png',1500)
      r=json.loads(await ev(win));chk('the command console of a taken station asks what becomes of it',r['panel']=='prize',r);await shot('s_3_station_taken.png',900)
      r=json.loads(await ev("(()=>{const P=S.player,c0=P.credits,T=S.econ.treasury,t0=T.halcyon;LR.site.def.panelAct(LR,'pz','take');return JSON.stringify({LR:!!LR,owner:__R.owner,got:P.credits-c0,paid:t0-T.halcyon,want:Math.min(ASB.pay.core,t0)})})()"))
      chk('handed to your sworn power, which pays for it as today',not r['LR'] and r['owner']=='halcyon' and r['got']==r['paid']==r['want'],r)
      led=await ev(LED);chk('ledger exact after the station',led=='exact',led)
    r=json.loads(await ev(st%('varkesh','depot','null','150')))
    if r.get('none'):print('note: no Varkesh depot in this galaxy to storm')
    else:
      chk('an unsworn pilot can storm a hostile depot too (to keep it)',r['walk'],r)
      await ev(go);await pg.keyboard.press('2');await until(aboard,60)
      r=json.loads(await ev(info));chk('a depot\'s route: hangar, service passage and tavern, workshop, the private core, the command centre',r['kind'] in('depot','station') and r['rooms'][0]=='hangar' and r['rooms'][-1]=='cc',r)
      r=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='retreat');lrUseS(s);return JSON.stringify({LR:!!LR,troops:S.player.troops})})()"))
      chk('falling back from a depot: the companies come home',not r['LR'] and r['troops']==6,r)
      await ev("(()=>{S.player.troops=6;asbKey();return 1})()");await pg.keyboard.press('2');await until(aboard,60)
      r=json.loads(await ev(win));html=await ev("LR.site.panelHtml(LR,'prize')")
      chk('unsworn at the command console: keep it for your company (no power to hand it to)',r['panel']=='prize' and 'Keep it for your company' in html and 'Hand it to' not in html,html[:300])
      r=json.loads(await ev("(()=>{const R=__R,st0=invMass(dStore(R))+invMass(R.stock||{});LR.site.def.panelAct(LR,'pz','keep');return JSON.stringify({LR:!!LR,owner:R.owner,pid:R.pid,me:pkeyOf(S.player),kind:R.kind,store:Math.round(invMass(R.stock)),st0:Math.round(st0),ds:Math.round(invMass(dStore(R))),ent:W.stationEnt&&W.stationEnt.fac,rec:!!drRec({docked:'station',sector:R.sid})})})()"))
      chk('kept: the depot is your company\'s (owner, its store its own, the station in your colours)',not r['LR'] and r['owner']=='player' and r['pid']==r['me'] and r['kind']=='depot' and r['store']==r['st0'] and r['ds']==0 and r['ent']=='player',r)
      led=await ev(LED);chk('ledger exact after keeping a depot',led=='exact',led)
    r=json.loads(await ev(st%('ostrova','core',"'halcyon'",'150')))
    if r.get('none'):print('note: no Ostrova station to storm')
    else:
      await ev(go);await pg.keyboard.press('2');await until(aboard,60);r=json.loads(await ev(win));html=await ev("LR.site.panelHtml(LR,'prize')")
      chk('sworn at the command console: keep it for your company, or hand it to your power',r['panel']=='prize' and 'Keep it for your company' in html and 'Hand it to' in html,html[:300])
      r=json.loads(await ev("(()=>{const R=__R,c0=S.player.credits;LR.site.def.panelAct(LR,'pz','keep');return JSON.stringify({LR:!!LR,owner:R.owner,pst:!!R.pst,lvl:staLvl(R),kind:R.kind,psta:isPSta(R),paid:S.player.credits-c0})})()"))
      chk("kept: a power's capital station becomes your company's level 5 Station (no power pays for it)",not r['LR'] and r['owner']=='player' and r['psta'] and r['lvl']==5 and r['kind']=='depot' and r['paid']==0,r)
      led=await ev(LED);chk('ledger exact after keeping a station',led=='exact',led)
    # ---- stage 4: the corvette's troop bay
    await ev("(()=>{pwCap=__cap;S.player.sworn=null;return 1})()")
    r=await ev("(devCvMe('varkesh',['weapons','troops','troops']),'cap '+pwCap()+' troops '+S.player.troops)");print('corvette:',r)
    r=json.loads(await ev(mk('makeEscort').replace('P.troops=6','P.troops=cvTroopMax(P)')))
    r=json.loads(await ev("""(()=>{const P=S.player,e=__e,p=W.player;window.__pin=0;e.hull=e.st.hull*.25;p.x=e.x+e.st.radius+200;p.vx=p.vy=p.vz=0;cvBrEnter();const B=W.cvBr,L=cvBrStations(P),h=L.find(s=>s.hatch);if(h){B.x=h.x;B.z=h.z+.6}const n=cvBrNear();return JSON.stringify({br:!!W.cvBr,hatch:h&&h.name,near:n&&n.id,troops:P.troops,max:cvTroopMax(P)})})()"""))
    chk('a corvette with a Troop Bay: walk the bridge aft to the troop bay hatch',r['br'] and r['hatch']=='Troop bay hatch' and r['near'] and r['troops']==r['max']==6,r)
    await shot('c_1_troop_bay_hatch.png',1200)
    r=json.loads(await ev("(()=>{cvBrUse();return JSON.stringify({ask:!!W.bdAsk,cv:!!(W.bdAsk&&W.bdAsk.cv),br:!!W.cvBr})})()"))
    chk('E at the hatch with a crippled capital in reach: the same choice as at an Assault Bay',r['ask'] and r['cv'] and not r['br'],r);await shot('c_2_choice_from_the_troop_bay.png',900)
    await pg.keyboard.press('2');await until(aboard,60)
    r=json.loads(await ev(info));chk('aboard her with the troop bay\'s companies (two Troop Bays: six)',r['kind']=='escort' and r['A']==6 and r['troops']==0,r)
    r=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='retreat');lrUseS(s);return JSON.stringify({LR:!!LR,troops:S.player.troops})})()"))
    chk('back to the troop bay: the companies home',not r['LR'] and r['troops']==6,r)
    r=json.loads(await ev("(()=>{const e=__e;e.hull=e.st.hull;cvBrEnter();const B=W.cvBr,h=cvBrStations(S.player).find(s=>s.hatch);B.x=h.x;B.z=h.z+.6;cvBrUse();return JSON.stringify({ask:!!W.bdAsk,br:!!W.cvBr})})()"))
    chk('nothing in reach: the hatch says so and nothing happens',not r['ask'] and r['br'],r)
    await ev("(()=>{cvBrLeave(true);return 1})()")
    led=await ev(LED);chk('ledger exact',led=='exact',led);chk('no errors',not errs,errs[:5]);await b.close()
  print('FAILED: '+', '.join(fails) if fails else 'ALL OK',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
