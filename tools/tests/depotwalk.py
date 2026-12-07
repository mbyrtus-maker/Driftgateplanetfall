# usage: python3 tools/tests/depotwalk.py   (DG_OUT=<folder> keeps screenshots; DG_GAME=<file> tests another build)
# The Depot and the Station on foot, single player (5 Dec 2026): a Depot built from a Lair; the walk offered on the Overview;
# the bare Depot (outlines where the modules will stand); every room reachable on foot; every station opens its screen; the
# quick menu (Q) takes you to a terminal with its screen open, a kiosk opens it where you stand; the build-out with every
# module; fighters in the racks; the bed; raising to a Station from the upgrade console; a 1-building and a 5-building
# Station (concourse, wings, the slip with an Escort laid down); the ledger exact throughout.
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
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000);await pg.evaluate("__dg.ev('coDefault(S.player)')")
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(name,wait=1200):
      if OUT:
        await pg.wait_for_timeout(wait)
        try:await pg.screenshot(path=os.path.join(OUT,name),timeout=90000)
        except Exception as e:print('  (no screenshot: %s)'%str(e)[:80],flush=True)
    async def look(x,z,y,yaw,pitch=0):
      await ev("(()=>{const H=LR;H.x=%f;H.z=%f;H.y=%f;H.yaw=%f;H.pitch=%f;const f=lrFloorAt(H.Pl,H.x,H.z,H.y);if(f)H.room=f.room;return 1})()"%(x,z,y,yaw,pitch))
    async def at(room,dx=0,dz=0,yaw=0,pitch=0,fx=.5,fz=.5):
      await ev("(()=>{const H=LR,R=H.Pl.rooms[%s];H.x=R.x0+(R.x1-R.x0)*%f+%f;H.z=R.z0+(R.z1-R.z0)*%f+%f;H.y=R.y;H.yaw=%f;H.pitch=%f;H.room=R.id;return 1})()"%(json.dumps(room),fx,dx,fz,dz,yaw,pitch))
    await ev("(()=>{htLock=function(){};return 1})()")
    print('lair',await ev("""(()=>{const P=S.player;undock();P.rp=5000;const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&canBuildIn(id,'player')&&S.sectors[id].ast.filter(a=>oreTotal(a)>=60&&!a.rift).length>=3);exitSector();P.sector=sid;P.docked=null;enterSector(sid);
      const a=S.sectors[sid].ast.filter(r=>oreTotal(r)>=60&&!r.rift)[0],e=W.player;e.x=a.x+astR(a)+200;e.y=a.y;e.z=a.z;P.cls='bulker';fitOf(P);refreshPlayerStats();devLedger(()=>{P.cargo={frame:3,plate:6,fe:20}});lairBuildB();const L=lairsOf(P)[0];S.T=L.build+1;lairWorldB(.1);lairDock(L);dockAction('mv','fe:in:all');dockAction('depotup');const R=S.stations[P.sector];return JSON.stringify({sid,owner:R&&R.owner,kind:R&&R.kind,docked:P.docked,msg:dockErr})})()"""))
    await pg.wait_for_timeout(1500)
    r=json.loads(await ev("(()=>{dockTab='home';renderDock();return JSON.stringify({walk:$('dock').innerHTML.includes('data-act=\"depotwalk\"'),ok:drOpenOK()})})()"))
    chk('the Overview at your Depot offers the walk',r['walk'] and r['ok'],r)
    m=await ev("(()=>{try{dockClick('depotwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await pg.wait_for_timeout(2500)
    r=json.loads(await ev("JSON.stringify({in:!!LR,site:!!(LR&&LR.site),role:LR&&LR.role,room:LR&&LR.room,dock:!$('dock').hidden,st:LR?LR.st.map(s=>s.id+(s.shut?'!':'')):null,btn:!!document.getElementById('lrFastBtn')&&!document.getElementById('lrFastBtn').hidden})"))
    chk('on the hangar deck of the bare Depot, the quick-menu button showing',m=='in' and r['in'] and r['site'] and r['role']=='owner' and r['room']=='hangar' and not r['dock'] and r['btn'],r)
    r=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='lockr');if(!s)return JSON.stringify({s:false});lrUseS(s);const el=document.getElementById('lrMenu'),o={s:true,panel:H.panel,txt:el&&!el.hidden?el.textContent.slice(0,15):''};lrPanel(null);return JSON.stringify(o)})()"))
    chk('the loadout locker stands in your quarters and opens the loadout panel',r['s'] and r['panel']=='loadout' and 'Loadout' in r['txt'],r)
    r=json.loads(await ev("JSON.stringify(iwReach(LR))"))
    chk('every station of the bare Depot can be walked to',r['miss']==[] and all(k in r['rooms'] for k in('hangar','spine','tavern','craft','stair','office','bed','hallu','cc')),r)
    chk('the bare workshop: the fabricator bay is shut until Production',await ev("LR.st.find(s=>s.id==='fab').shut===true"))
    await ev("(()=>{const H=LR;H.x=H.Pl.ship.x-12;H.z=-H.Pl.rooms.hangar.z1-0+H.Pl.rooms.hangar.z0+10;H.yaw=.25;H.pitch=.1;return 1})()");await shot('s1_depot_bare_hangar_door_view.png',2500)
    await at('tavern',0,0,3.6,-.05,.75,.85);await shot('s1_depot_bare_tavern.png')
    await at('craft',0,0,2.6,-.1,.2,.85);await shot('s1_depot_bare_workshop.png')
    await at('cc',0,0,3.14,0,.5,.2);await shot('s1_depot_bare_command_centre.png')
    # every station opens what it says
    r=json.loads(await ev("""(()=>{const o={},H=LR;for(const s of H.st){if(s.shut||s.kiosk||s.id==='ramp'||s.id==='bed')continue;H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);o[s.id]=H.panel==='dock'?'dock:'+dockTab:H.panel;if(H.panel==='co'){$('company').hidden=true}lrPanel(null);$('dock').hidden=true}return JSON.stringify(o)})()"""))
    want={'term':'dock:upg','yardt':'dock:ship','cargo':'dock:storage','post':'dock:manage','hire':'hire','news':'news','works':'dock:manage','desk':'desk','map':'map','up':'up','defb':'def'}
    chk('each station opens its screen (dock tabs and panels)',all(r.get(k)==v for k,v in want.items()) and str(r.get('jobs','')).startswith('dock:'),r)
    # fast mode: Q lists what you may use; picking stands you there with the screen open; a kiosk opens it where you stand
    r=json.loads(await ev("""(()=>{const H=LR;H.x=H.Pl.spawn[0];H.z=H.Pl.spawn[1];H.y=0;lrFast(false);const L=lrFastList(H),html=document.getElementById('lrMenu').textContent,i=L.findIndex(s=>s.id==='up');const p0=H.panel;lrFastGo(i);const s=L[i];
      return JSON.stringify({p0,n:L.length,hasShut:L.some(s=>s.shut),listed:html.includes('Upgrade console')&&html.includes('Quick list'),at:Math.hypot(H.x-s.x,H.z-s.z)<.01&&H.y===s.y,room:H.room,panel:H.panel,facing:Math.abs(Math.sin(H.yaw)-(s.a[0]-s.x)/Math.hypot(s.a[0]-s.x,s.a[1]-s.z))<.01})})()"""))
    chk('Q: the quick menu lists the stations; picking one stands you at it, facing it, its screen open',r['p0']=='fast' and r['n']>=10 and not r['hasShut'] and r['listed'] and r['at'] and r['room']=='cc' and r['panel']=='up' and r['facing'],r)
    await ev("(()=>{lrPanel(null);const H=LR;H.x=H.Pl.spawn[0];H.z=H.Pl.spawn[1];H.y=0;H.room='hangar';lrFast(false);return 1})()");await shot('fast_menu_depot.png')
    r=json.loads(await ev("""(()=>{lrPanel(null);const H=LR,k=H.st.find(s=>s.kiosk&&s.room==='tavern');H.x=k.x;H.z=k.z;H.y=k.y;H.room='tavern';H.yaw=Math.atan2(k.a[0]-k.x,k.a[1]-k.z);H.pitch=-.15;lrUse();const p0=H.panel,fk=H.fastK,x0=H.x,z0=H.z;const L=lrFastList(H),i=L.findIndex(s=>s.id==='map');lrFastGo(i);
      return JSON.stringify({p0,fk,stayed:H.x===x0&&H.z===z0&&H.room==='tavern',panel:H.panel})})()"""))
    chk('a kiosk opens the same list and the screen opens where you stand (no teleport)',r['p0']=='fast' and r['fk'] and r['stayed'] and r['panel']=='map',r)
    await ev("(()=>{lrPanel(null);return 1})()");await shot('kiosk_in_the_tavern.png')
    chk('closing leaves you on your feet there',await ev("LR&&LR.panel===null&&LR.mode==='walk'&&LR.room==='tavern'"))
    # the bed
    r=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='bed');H.x=s.x;H.z=s.z;H.y=s.y;H.room='bed';S.player.heat={halcyon:50};lrUse();return JSON.stringify({lie:lrResting(),mode:H.mode})})()"));await pg.wait_for_timeout(3000)
    h=await ev("(S.player.heat||{}).halcyon||0");chk('the bed: lying down, heat cools',r['lie'] and h<50,{'r':r,'heat':h});await shot('s1_depot_bed.png',300)
    await ev("(()=>{lrStand();return 1})()")
    print('ledger bare',await ev(LED))
    # ---- the build-out: every module, fighters in the racks, stored ships, goods in the store
    await ev("""(()=>{const P=S.player,R=S.stations[P.sector],d=devOf(R);devLedger(()=>{d.life=3;d.store=2;d.prod=2;d.def=3;d.armor=3;d.hangar=3;applyDev(R);const tr=factionTier(sideNorm('player'));R.hg=['interceptor','interceptor','striker'].map(cls=>({cls,tier:tr,load:loadout('patrol',tr,cls)}));inv.add(R.stock,'fe',300);inv.add(R.stock,'plate',80);
      P.ships=P.ships||[];P.ships.push(Object.assign(shipRec(P),{cls:'interceptor',at:R.sid}),Object.assign(shipRec(P),{cls:'heavy',at:R.sid}));P.credits+=50000;crewHire(R,P,'prospector');crewHire(R,P,'freighter')});return 1})()""");await pg.wait_for_timeout(2500)
    r=json.loads(await ev("(()=>{const H=LR,rc=iwReach(H);return JSON.stringify({miss:rc.miss,hulls:H.site.hulls(H).length,racks:H.Pl.racks.length,fab:!H.st.find(s=>s.id==='fab').shut,hull:!!H.st.find(s=>s.id==='hullline'),stacks:H.Pl.stacks.length,npc:H.Pl.npc.length})})()"))
    chk('built out: racks by the Fighter Hangar level with the fighters in them, stored ships on cradles, machines, pallets, more people',r['miss']==[] and r['hulls']==6 and r['racks']==6 and r['fab'] and r['hull'] and r['stacks']==6 and r['npc']>=8,r)
    await ev("(()=>{const H=LR;H.x=H.Pl.ship.x-14;H.z=H.Pl.rooms.hangar.z0+34;H.y=0;H.yaw=.3;H.pitch=.12;H.room='hangar';return 1})()");await shot('s1_depot_built_hangar_door_view.png',2500)
    await ev("(()=>{const H=LR;H.x=6;H.z=-12;H.y=0;H.yaw=3.14;H.pitch=.2;H.room='hangar';return 1})()");await shot('s1_depot_built_hangar_racks_and_cc.png',1500)
    await ev("(()=>{const H=LR;H.x=H.Pl.rooms.hangar.x1-14;H.z=-3;H.y=0;H.yaw=2.2;H.pitch=-.05;H.room='hangar';return 1})()");await shot('s1_depot_built_cargo_area.png',1200)
    await at('tavern',0,0,3.6,-.05,.75,.85);await shot('s1_depot_built_tavern.png')
    await at('craft',0,0,2.6,-.1,.2,.85);await shot('s1_depot_built_workshop.png')
    await at('office',0,0,1.2,-.05,.3,.6);await shot('s1_depot_office.png')
    await at('cc',0,0,3.14+1.2,0.05,.6,.35);await shot('s1_depot_built_command_centre_map.png')
    await at('cc',0,0,0,-.1,.5,.25);await shot('s1_depot_built_command_centre_window.png')
    # a fighter launched leaves its rack (the racks show R.hg, which hgLive empties)
    r=json.loads(await ev("(()=>{const H=LR,R=H.R,a=H.site.hulls(H).length;const f=R.hg.pop();const b=H.site.hulls(H).length;R.hg.push(f);return JSON.stringify({a,b})})()"))
    chk('a fighter that launches leaves its rack',r['a']-r['b']==1,r)
    # the map table picks a neighbour
    r=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='map');H.x=s.x;H.z=s.z;H.y=s.y;H.room='cc';lrUse();const nb=NEIGH[H.R.sid][0];lrPanelKey(2);return JSON.stringify({sel:H.sel,nb,panel:H.panel})})()"))
    chk('the map table picks a neighbouring system for the big map',r['sel']==r['nb'] and r['panel'] is None,r)
    await ev("(()=>{LR.sel=LR.R.sid;return 1})()")
    print('ledger built',await ev(LED))
    # ---- raise to a Station from the upgrade console
    r=json.loads(await ev("""(()=>{const P=S.player,R=S.stations[P.sector],H=LR;devLedger(()=>{inv.addAll(R.stock,STA.cost);inv.add(R.stock,'frame',6);inv.add(R.stock,'plate',120);inv.add(R.stock,'coil',30)});const s=H.st.find(s=>s.id==='up');H.x=s.x;H.z=s.z;H.y=s.y;H.room='cc';lrUse();lrPanelKey(2);return JSON.stringify({pst:R.pst,msg:dockErr})})()"""));await pg.wait_for_timeout(2000)
    chk('"Raise to a Station" at the upgrade console (the dock\'s own staup)',r['pst']==1,r)
    print('ledger station',await ev(LED))
    await ev("(()=>{lrPanel(null);dockAction('stabld',S.player.sector+':market');return dockErr})()");await pg.wait_for_timeout(2500)
    r=json.loads(await ev("(()=>{const H=LR,rc=iwReach(H);return JSON.stringify({miss:rc.miss,rooms:rc.rooms,shut:H.Pl.shut.length,npc:H.Pl.npc.length,lock:H.Pl.doors.filter(d=>d.lock).length})})()"))
    chk('a level 1 Station: the concourse and the market wing, four berths shuttered, the private door',r['miss']==[] and 'conc' in r['rooms'] and 'market' in r['rooms'] and r['shut']==4 and r['lock']>=1,r)
    npc1=r['npc']
    await at('conc',0,0,3.14,0,.5,.93);await shot('s2_station_L1_concourse.png',2000)
    await at('market',0,0,1.57,-.05,.9,.5);await shot('s2_station_L1_market_wing.png')
    await at('tavern',0,0,3.4,-.05,.6,.9);await shot('s2_station_L1_tavern.png')
    await ev("(()=>{for(const k of['yard','storage','defence','hangar'])dockAction('stabld',S.player.sector+':'+k);return (S.stations[S.player.sector].bld||[]).join(',')})()");await pg.wait_for_timeout(2500)
    await at('yard',0,0,3.14,-.06,.5,.75);await shot('yard_idle.png',2500)
    r=json.loads(await ev("(()=>{const R=S.stations[S.player.sector];dockAction('declare','shield:hull');devLedger(()=>{inv.addAll(R.stock,escCost('player'))});const H=LR;H.site.refresh(H);const s=H.st.find(s=>s.id==='slipc');H.x=s.x;H.z=s.z;H.y=0;H.room='yard';lrUse();lrPanelKey(1);return JSON.stringify({msg:dockErr,slip:!!drSlip(R),lvl:staLvl(R)})})()"));await pg.wait_for_timeout(3000)
    chk('a level 5 Station: an Escort laid down at the slip console (the dock\'s own capbld)',r['slip'] and r['lvl']==5,r)
    await ev("(()=>{lrPanel(null);return 1})()");await pg.wait_for_timeout(1500)
    r=json.loads(await ev("(()=>{const H=LR,rc=iwReach(H);return JSON.stringify({miss:rc.miss,rooms:rc.rooms,shut:H.Pl.shut.length,npc:H.Pl.npc.length,slip:!!(H.Pl.yardNow&&H.Pl.yardNow.on),doors:iwDoorBlock(H)})})()"))
    chk('every wing can be walked to; the hull is building in the yard; nothing stands in a doorway; more people than at level 1',r['miss']==[] and all(k in r['rooms'] for k in('conc','market','store','defence','crew','yard')) and r['shut']==0 and r['slip'] and r['npc']>npc1 and r['doors']==[],r)
    await at('conc',0,0,3.14,0,.5,.93);await shot('s2_station_L5_concourse.png',2500)
    await at('yard',0,0,3.14,-.06,.5,.75);await shot('s2_station_L5_shipyard_overlook.png',2000)
    await ev("(()=>{const e=drSlip(LR.R);window.__e=[e.t0,e.until];e.t0=S.T-700;e.until=S.T+300;return 1})()");await shot('yard_active_build_70pct.png',1500)
    await ev("(()=>{const H=LR,Y=H.Pl.yard;H.x=Y.x+Y.hw*.9;H.z=Y.z+Y.hl+16;H.y=Y.y0+Y.hh*.75;H.yaw=Math.PI+.35;H.pitch=-.12;return 1})()");await shot('yard_active_build_close.png',1200)
    await ev("(()=>{const e=drSlip(LR.R);e.t0=__e[0];e.until=__e[1];return 1})()")
    await at('market',0,0,1.57,-.05,.9,.5);await shot('s2_station_L5_market_wing.png')
    await at('store',0,0,-1.57,-.05,.1,.5);await shot('s2_station_L5_external_storage.png')
    await at('defence',0,0,1.57,-.05,.8,.5);await shot('s2_station_L5_defence_platform.png')
    await at('crew',0,0,-1.57,-.05,.2,.5);await shot('s2_station_L5_hangar_wing.png')
    await at('tavern',0,0,3.4,-.05,.6,.9);await shot('s2_station_L5_tavern.png')
    await at('office',0,0,1.2,-.05,.3,.6);await shot('s2_station_L5_office.png')
    await ev("(()=>{const H=LR;H.x=H.Pl.ship.x-14;H.z=H.Pl.rooms.hangar.z0+34;H.y=0;H.yaw=.3;H.pitch=.12;H.room='hangar';return 1})()");await shot('s2_station_L5_hangar.png',2000)
    # one room in each style set (the concourse, redressed)
    for k in('halcyon','varkesh','ostrova','freeport','unbound'):
      await ev("(()=>{IW_FORCE=%s;return 1})()"%json.dumps(k));await pg.wait_for_timeout(1500);await at('conc',0,0,3.14,0,.5,.93);await shot('s3_style_%s_concourse.png'%k,1800)
      await at('tavern',0,0,3.4,-.05,.6,.9);await shot('s3_style_%s_tavern.png'%k,600)
    await ev("(()=>{IW_FORCE=null;return 1})()");await pg.wait_for_timeout(1500)
    # back to the dock, and off
    r=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='ramp');H.x=s.x;H.z=s.z;H.y=0;H.room='hangar';lrUse();return JSON.stringify({out:!LR,dock:!$('dock').hidden,docked:S.player.docked,btn:document.getElementById('lrFastBtn').hidden})})()"))
    await pg.wait_for_timeout(600);r['btn']=await ev("document.getElementById('lrFastBtn').hidden")
    chk('the boarding steps bring the dock back (the plain dock screen as before)',r['out'] and r['dock'] and r['docked']=='station' and r['btn'],r)
    led=await ev(LED);chk('ledger exact',led=='exact',led)
    await ev("(()=>{undock();return 1})()");await pg.wait_for_timeout(4000)
    chk('no errors',not errs,errs[:5]);await b.close()
  print('FAILED: '+', '.join(fails) if fails else 'ALL OK',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
