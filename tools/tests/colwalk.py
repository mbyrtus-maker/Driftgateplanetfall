# usage: python3 tools/tests/colwalk.py   (DG_OUT=<folder> keeps screenshots)
# Colonies on foot, single player (5 Dec 2026): the walk offered on a colony's Overview; an Outpost (pad yard, prefab
# modules), a Town (main street, cantina, market hall, hotel lobby, colony hall, biodome park, square), a City (the tram
# to the Exchange district: trading floor, Shipyard gallery over its slips) and a Metropolis (the Heights: two-level
# plaza, sky bridge); every station reachable on foot (the colony hall only at your own colony); the screens they open; the
# quick menu and the tram on it; the hotel from the street (its fee as always); each owner's style; ledger exact.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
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
    async def shot(name,wait=1500):
      if OUT:
        await pg.wait_for_timeout(wait)
        try:await pg.screenshot(path=os.path.join(OUT,name),timeout=90000)
        except Exception as e:print('  (no screenshot: %s)'%str(e)[:80],flush=True)
    async def at(room,fx,fz,yaw,pitch=0):
      await ev("(()=>{const H=LR,R=H.Pl.rooms[%s];H.x=R.x0+(R.x1-R.x0)*%f;H.z=R.z0+(R.z1-R.z0)*%f;H.y=R.y;H.yaw=%f;H.pitch=%f;H.room=R.id;return 1})()"%(json.dumps(room),fx,fz,yaw,pitch))
    await ev("(()=>{htLock=function(){};return 1})()")
    # a colony to land at (Halcyon's on the rock world), daylight
    print('colony',await ev("""(()=>{const P=S.player;undock();exitSector();P.sector='hp';P.docked=null;enterSector('hp');pfToSurf(W.player);let c=coOf('hp');if(!c)c=coMake('halcyon','hp',2,0,{});
      let best=0,bk=-9;for(let d=0;d<PF.DAY;d+=40){S.T+=d;const D=pfDay('hp'),k=D.y>.75?1-Math.abs(D.y-.8):D.y-1;S.T-=d;if(k>bk){bk=k;best=d}}S.T+=best;P.stand=P.stand||{};P.stand.halcyon=30;return JSON.stringify({id:c.id,owner:c.owner,stage:c.stage})})()"""))
    async def land(stage,owner,domes=0):
      await ev("(()=>{if(LR)lrLeave(true);if(HT)htLeave(true);const P=S.player;if(P.docked)undock();return 1})()");await pg.wait_for_timeout(800)
      r=await ev("(()=>{const c=coOf('hp');c.stage=%d;c.pop=[3,12,40,120][%d];c.owner=%s;c.domes=%d;if(c.owner==='player')delete c.pid;delete CO_L[c.id];delete CO_K[c.id];coUrbSync(W.sid);coBuild(c);coDockNow(c);dockTab='home';renderDock();return JSON.stringify({d:S.player.docked,walk:$('dock').innerHTML.includes('data-act=\"colwalk\"')})})()"%(stage,stage,json.dumps(owner),domes))
      await pg.wait_for_timeout(1200);return json.loads(r)
    async def enter():
      m=await ev("(()=>{try{dockClick('colwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await pg.wait_for_timeout(2500);return m
    # (7 Dec 2026) a back room behind a hidden way in not yet learned is out of reach by design: its stations are left out here
    reach="(()=>{const H=LR,rc=iwReach(H);if(!H.rm)H.rm=H.site.build(H);return JSON.stringify({doors:iwDoorBlock(H),dist:H.dist,role:H.role,rooms:rc.rooms,miss:rc.miss.filter((id=>{const s=H.st.find(s=>s.id===id);return!(s&&/^backroom/.test(s.room||''))})),shut:H.st.filter(s=>s.shut).map(s=>s.id),npc:H.Pl.npc.length,deck:H.O.y-PF.Y})})()"
    ADM=['admin','acrew','ajobs','aup','astore']
    # ---- an Outpost (Halcyon's)
    r=await land(0,'halcyon');chk('the Overview at a colony offers the walk',r['d']=='col' and r['walk'],r)
    m=await enter();r=json.loads(await ev(reach))
    chk('an Outpost: the terminal hall, the pad yard and the cantina module; the colony hall is its owner\'s',m=='in' and all(k in r['rooms'] for k in('hall','yard','cantina')) and 'admin' not in r['rooms'] and sorted(r['miss'])==sorted(ADM) and sorted(r['shut'])==sorted(ADM),r)
    await at('yard',.5,.05,0,.08);await shot('s4_outpost_pad_yard_halcyon.png',2500)
    npc0=r['npc']
    # ---- a Town of your own, with domes
    r=await land(1,'player',2);m=await enter();r=json.loads(await ev(reach))
    chk('your own Town: main street, cantina, hotel lobby, market hall, biodome park, square, and your colony hall, all on foot',m=='in' and r['role']=='owner' and all(k in r['rooms'] for k in('hall','street','cantina','lobby','markt','park','square','admin')) and r['miss']==[] and r['shut']==[] and r['npc']>npc0,r)
    await at('street',.5,.03,0,.1);await shot('s4_town_main_street_player.png',2500)
    await at('admin',.8,.5,-1.57,0);await shot('s4_town_colony_hall_player.png')
    await at('park',.9,.5,-1.57,.15);await shot('s4_town_biodome_park.png')
    r=json.loads(await ev("""(()=>{const o={},H=LR;for(const s of H.st){if(s.shut||s.kiosk||s.leave||s.hotel||s.tram)continue;H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);o[s.id]=H.panel==='dock'?'dock:'+dockTab:H.panel;lrPanel(null);$('dock').hidden=true}return JSON.stringify(o)})()"""))
    chk('the stations open the dock\'s own screens (market, supplies, jobs, crews, upgrades, the store) and the panels',r.get('market','').startswith('dock:') and r.get('supply')=='dock:home' and r.get('acrew')=='dock:manage' and r.get('aup')=='dock:manage' and r.get('astore')=='dock:storage' and r.get('news')=='news' and r.get('barkeep')=='rumour' and r.get('board')=='board' and r.get('svc')=='dock:upg',r)
    # fast mode on the street
    r=json.loads(await ev("(()=>{const H=LR;H.x=0;H.z=4;H.y=0;H.room='street';lrFast(false);const L=lrFastList(H),i=L.findIndex(s=>s.id==='market');lrFastGo(i);const s=L[i];return JSON.stringify({n:L.length,at:Math.hypot(H.x-s.x,H.z-s.z)<.01,room:H.room,panel:H.panel,tab:dockTab})})()"))
    chk('the quick menu takes you to the market desk with its screen open',r['n']>=12 and r['at'] and r['room']=='markt' and r['panel']=='dock',r)
    await ev("(()=>{lrPanel(null);$('dock').hidden=true;const H=LR;H.x=0;H.z=4;H.y=0;H.room='street';lrFast(false);return 1})()");await shot('fast_menu_colony_street.png',800);await ev("(()=>{lrPanel(null);return 1})()")
    await at('cantina',.2,.8,2.4,-.05);await shot('s4_town_cantina.png')
    # the hotel from the street: the hotel's own fee and room
    r=json.loads(await ev("(()=>{const P=S.player;devLedger(()=>{P.credits+=500});const c0=P.credits,H=LR,s=H.st.find(s=>s.hotel);H.x=s.x;H.z=s.z;H.y=0;H.room='lobby';lrUse();return JSON.stringify({ht:!!HT,lr:!!LR,paid:c0-P.credits,fee:HTL.fee})})()"));await pg.wait_for_timeout(1500)
    chk('the hotel desk: the hotel\'s own room, its fee paid as always',r['ht'] and not r['lr'] and r['paid']==r['fee'],r)
    # "Hit the street": out of the room into the colony walk at the hotel's door; the desk takes you back in (the stay already paid)
    r=json.loads(await ev("""(()=>{const H=HT,s=htPlan(H.li).st.find(q=>q.id==='street');if(!s)return JSON.stringify({none:1});H.x=s.x;H.z=s.z;const near=htNear();htUse();const L=LR,h=L&&L.st.find(q=>q.hotel);return JSON.stringify({near:near&&near.id,ht:!!HT,lr:!!L,at:!!(h&&Math.hypot(L.x-h.x,L.z-h.z)<.5)})})()"""))
    chk('in the hotel room, "Hit the street" beside the door drops you into the colony walk at the hotel\'s door',r.get('near')=='street' and not r.get('ht') and r.get('lr') and r.get('at'),r)
    r=json.loads(await ev("(()=>{const P=S.player,c0=P.credits,H=LR,s=H.st.find(s=>s.hotel);H.x=s.x;H.z=s.z;H.y=s.y||0;lrUse();return JSON.stringify({ht:!!HT,lr:!!LR,paid:c0-P.credits})})()"))
    chk('and the hotel desk takes you back into the room',r['ht'] and not r['lr'],r)
    await ev("(()=>{htLeave(true);return 1})()");await pg.wait_for_timeout(800)
    print('ledger town',await ev(LED))
    # ---- a City (Varkesh's): the tram to the Exchange district
    r=await land(2,'varkesh');m=await enter();r=json.loads(await ev(reach))
    chk('a Varkesh City: the Spaceport district, the colony hall shut to you',m=='in' and r['role']=='guest' and all(k in r['rooms'] for k in('street','cantina','markt','square')) and sorted(r['miss'])==sorted(ADM),r)
    await at('street',.5,.03,0,.12);await shot('s4_city_main_street_varkesh.png',2500)
    await at('square',.5,.1,0,.15);await shot('s4_city_square_varkesh.png',1500)
    r=json.loads(await ev("(()=>{const H=LR,L=lrFastList(H),i=L.findIndex(s=>s.tram==='exchange');const O0=H.O;lrFast(false);lrFastGo(i);return JSON.stringify({i,dist:H.dist})})()"));await pg.wait_for_timeout(2500)
    r2=json.loads(await ev(reach))
    chk('the tram (on the quick menu) rides to the Exchange district: plaza, trading floor, Shipyard gallery',r['i']>=0 and r2['dist']=='exchange' and all(k in r2['rooms'] for k in('plaza','exch','cyard')) and r2['miss']==[],{'r':r,'r2':r2})
    await at('plaza',.3,.1,.35,.2);await shot('s4_city_exchange_plaza_varkesh.png',2500)
    await at('exch',.5,.15,0,.1);await shot('s4_city_exchange_floor_varkesh.png')
    await at('cyard',.3,.5,-1.57,0);await shot('s4_city_shipyard_gallery_varkesh.png',1500)
    r=json.loads(await ev("(()=>{const H=LR;return JSON.stringify({hulls:H.site.hulls(H).length})})()"));chk('hulls stand on the slips',r['hulls']>=1,r)
    # ---- a Metropolis (Ostrova's): the Heights
    r=await land(3,'ostrova',3);m=await enter();r=json.loads(await ev(reach))
    chk('an Ostrova Metropolis: the Spaceport district',m=='in' and 'street' in r['rooms'] and 'park' in r['rooms'],r)
    await at('street',.5,.03,0,.12);await shot('s4_metropolis_main_street_ostrova.png',2500)
    await ev("(()=>{const H=LR,s=H.st.find(s=>s.tram==='heights');H.x=s.x;H.z=s.z;H.y=0;H.room='square';lrUse();return 1})()");await pg.wait_for_timeout(2500)
    r=json.loads(await ev(reach))
    chk('the Heights by tram: the lower plaza, both terraces and the sky bridge by the stairs, the garden',r['dist']=='heights' and all(k in r['rooms'] for k in('lower','terE','terW','bridge','park')) and r['miss']==[],r)
    await at('lower',.5,.05,0,.3);await shot('s4_metropolis_heights_plaza_ostrova.png',2500)
    await at('bridge',.5,.5,1.57,-.05);await shot('s4_metropolis_sky_bridge_ostrova.png',1500)
    # ---- (5 Dec 2026, user: "lower walls blocking all the entrances and exits") every doorway of every district at every stage in
    # every owner's style is clear of the mesh from ankle to head height, and every station (tram stops too) can be walked to
    bad=[]
    for o in('halcyon','varkesh','ostrova','neutral','pirate','player'):
      for stg in(0,1,2,3):
        await land(stg,o,2);await enter()
        r=json.loads(await ev("(()=>{const H=LR,c=H.c,out={};for(const d of cwDists(c)){H.dist=d;H.x=2e9;H.site.refresh(H);if(H.rm)lrFreeMeshes(H);H.rm=H.site.build(H);const rc=iwReach(H),own=cwRole(c,S.player)!=='guest';out[d]={doors:iwDoorBlock(H),miss:rc.miss.filter((id=>{const s=H.st.find(s=>s.id===id);return!(s&&/^backroom/.test(s.room||''))})).filter(m=>own||!/^a(dmin|crew|jobs|up|store)$/.test(m)),n:H.Pl.doors.length};lrFreeMeshes(H)}return JSON.stringify(out)})()"))
        for d,v in r.items():
          if v['doors'] or v['miss'] or not v['n']:bad.append((o,stg,d,v))
    chk('every doorway and tram stop of every district, stage and style is open and can be walked through',not bad,bad[:4])
    # ---- the freeports' and the Unbound's streets
    for o,nm in(('neutral','freeport'),('pirate','unbound'),('halcyon','halcyon')):
      r=await land(1,o,1);m=await enter();await at('street',.5,.03,0,.1);await shot('s4_town_main_street_%s.png'%nm,2500)
      r=json.loads(await ev(reach));chk('a %s Town walks'%nm,m=='in' and 'street' in r['rooms'],r)
    r=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.leave);H.x=s.x;H.z=s.z;H.y=0;H.room='hall';lrUse();return JSON.stringify({out:!LR,dock:!$('dock').hidden,docked:S.player.docked})})()"))
    chk('the gate to the pad brings the dock back',r['out'] and r['dock'] and r['docked']=='col',r)
    led=await ev(LED);chk('ledger exact',led=='exact',led)
    await ev("(()=>{undock();return 1})()");await pg.wait_for_timeout(3000)
    chk('no errors',not errs,errs[:5]);await b.close()
  print('FAILED: '+', '.join(fails) if fails else 'ALL OK',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
