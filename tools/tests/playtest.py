# usage: python3 tools/tests/playtest.py   (DG_OUT=<folder> keeps a screenshot of the menu)
# The playtest menu (the user, 7 Dec 2026: "I need shortcuts to test all this stuff"). Open the game with ?playtest=1; F8 (or the
# PLAYTEST button) opens the menu. Checks: the sandbox never writes the save (a marker left in storage before the page loads is
# still there after a save()); F8 opens the menu with every group and the storyline steps; every jump lands in its state (the
# boarding exercises, the home core stormed, disabled and relit, the carrier window, the corvette's troop bay hatch, the freeport's
# talkers, bar, roaming dealer, back room with a stolen blueprint, gunsmith, outfitter, the back-room dealer's charts, each kind of giver and a
# courier receiver, a small trapped ruin, a large ruin, a wreck with scavengers, a wreck with a rival crew, the Loadout tab with
# everything owned; co-op explained); no page errors; and without ?playtest=1 the menu does not exist.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
NEAR="(()=>{const s=lrNear();return s?JSON.stringify({id:s.id,over:!!s.wkOver,panel:s.panel||null,dealer:s.wkDealer||null,dlg:!!s.dlg,vdi:s.vdi==null?null:s.vdi,chart:!!s.wkChart,giver:s.wkGiver||null,rcv:s.wkRcv||null}):'null'})()"
# each jump: id -> a check run after it (JS returning true when it landed in the right state)
CHECKS=[
 ('breach',"!!(LR&&LR.brc&&LR.brc.s==='set'&&LR.Pl.rooms.bay&&bdRoomAt(LR,LR.x,LR.z)==='bay')"),
 ('breachcv',"!!(LR&&LR.brc&&LR.Pl.rooms.bay&&LR.Pl.rooms.bay.name==='Your troop bay')"),
 ('alarm',"!!(LR&&LR.Pl.alarmPanels&&LR.Pl.alarmPanels.length>3&&LR.bd.drone&&LR.bd.drone.k==='hacker')"),
 ('alarmrun',"!!(LR&&LR.bd&&LR.bd.foes.some(f=>f.alrRun))"),
 ('alarmoff',"!!(LR&&LR.bd&&LR.bd.alarm&&lrNear()&&lrNear().alrPanel==='mess')"),
 ('doors',"!!(LR&&LR.Pl.doors.some(d=>d.L&&d.L.x2))"),
 ('hotel',"!!(typeof HT!=='undefined'&&HT&&htNear()&&htNear().id==='street')"),
 ('street',"!!(LR&&lrNear()&&lrNear().hotel)"),
 ('stairs',"!!(LR&&LR.Pl.lifts&&Object.keys(LR.Pl.lifts).length&&LR.Pl.decks.length>1&&LR.Pl.rooms[LR.room]&&LR.Pl.doors.some(d=>d.A.id===LR.room&&d.B.id==='stairs'))"),
 ('branch',"!!(LR&&LR.mis.kind==='station'&&LR.room==='lobby'&&LR.Pl.rooms.secoff&&LR.Pl.rooms.secoff.par==='lobby'&&LR.Pl.rooms.arms)"),
 ('armoury',"!!(LR&&lrNear()&&lrNear().dkArms==='arms')"),
 ('strongroom',"!!(LR&&lrNear()&&lrNear().dkSafe==='strong')"),
 ('plan',"!!(LR&&LR.panel==='bdplan'&&document.getElementById('bdPlanCv'))"),
 ('bmway',"!!(LR&&LR.Pl.bmHid&&LR.Pl.bmHid.known&&LR.Pl.doors.some(d=>d.B&&(d.B.id==='backroom'||d.B.id==='backroom_c')))"),
 ('lockdown',"!!(LR&&LR.bd&&LR.bd.alarm&&LR.ld&&LR.ld.on&&lrNear()&&lrNear().ld)"),
 ('st5',"!!(LR&&LR.mis&&LR.mis.kind==='station'&&LR.mis.lvl===5&&(LR.Pl.lay.craft||[]).length>0)"),
 ('dgun',"!!(LR&&LR.mis&&LR.mis.kind==='destroyer'&&LR.bd&&LR.bd.foes.some(f=>f.emp&&f.crew))"),
 ('carrier',"!!(LR&&LR.mis&&LR.mis.kind==='carrier'&&LR.room==='flight')"),
 ('cvbay',"!!(W.cvBr&&cvBrNear()&&cvBrNear().hatch)"),
 ('cantina',"!!(LR&&lrNear()&&lrNear().wkOver)"),
 ('bar',"!!(LR&&lrNear()&&lrNear().panel==='rumour')"),
 ('dealer',"!!(LR&&lrNear()&&lrNear().wkDealer)"),
 ('back',"!!(LR&&lrNear()&&lrNear().dlg&&(()=>{const pl=vdPlace(LR);return vdStock(pl,vdVendors(pl).find(v=>v.i===2)).some(x=>x.key.startsWith('bs:'))})())"),
 ('gun',"!!(LR&&lrNear()&&lrNear().vendor&&lrNear().vdi===0)"),
 ('kit',"!!(LR&&lrNear()&&lrNear().vendor&&lrNear().vdi===1)"),
 ('chart',"!!(LR&&LR.panel==='wkchart'&&lrNear()&&lrNear().vdi===2)"),
 ('g_fixer',"!!(LR&&lrNear()&&/^fx:/.test(lrNear().wkGiver||''))"),
 ('g_official',"!!(LR&&lrNear()&&/^of:/.test(lrNear().wkGiver||''))"),
 ('g_sworn',"!!(LR&&lrNear()&&/^sw:/.test(lrNear().wkGiver||''))"),
 ('g_contact',"!!(LR&&lrNear()&&/^ct:/.test(lrNear().wkGiver||''))"),
 ('g_gov',"!!(LR&&lrNear()&&/^gv:/.test(lrNear().wkGiver||''))"),
 ('g_courier',"!!(LR&&lrNear()&&lrNear().wkRcv)"),
 ('r_trap',"!!(LR&&LR.mis&&LR.mis.wreck&&LR.traps&&LR.traps.length>0&&bdFoot().drone==='scout')"),
 ('r_large',"!!(LR&&LR.mis&&LR.mis.wreck&&LR.Pl.lay.rooms.filter(r=>!r.climb&&!r.crawl&&!r.drop).length===6)"),
 ('t_ladder',"!!(LR&&LR.Pl.drops&&LR.Pl.drops.some(d=>d.ladder))"),
 ('zerog',"!!(LR&&LR.Pl.zg&&LR.Pl.zg.includes(LR.room))"),
 ('w_scav',"!!(LR&&LR.mis&&LR.mis.wreck&&LR.mis.tgt.wr&&LR.bd.foes.some(f=>f.k==='guard'))"),
 ('w_rival',"(()=>{if(!(LR&&LR.mis&&LR.mis.wreck&&LR.mis.rival))return false;LR.wkT0-=30;wkWreckTick(LR,.05);return LR.bd.foes.filter(f=>f.rival).length>0})()"),
 ('s_ex',"!!(LR&&LR.mis.stealth&&LR.bd.stl&&LR.bd.allies.length===0&&!LR.Pl.rooms.bay&&LR.bd.foes.every(f=>!f.seen))"),
 ('s_cam',"!!(LR&&LR.mis.stealth&&LR.cams&&LR.cams.length>0&&LR.room===LR.cams[0].room)"),
 ('s_body',"!!(LR&&LR.mis.stealth&&LR.bd.foes.some(f=>f.ko&&!f.found))"),
 ('s_ko',"!!(LR&&LR.mis.stealth&&LR.bd.foes.some(f=>!f.dead&&f.k!=='robot'&&Math.hypot(f.x-LR.x,f.z-LR.z)<2.2))"),
 ('sab_door',"!!(LR&&LR.panel==='sab'&&lrNear()&&lrNear().sabDoor)"),
 ('sab_reactor',"!!(LR&&LR.mis&&LR.mis.sab&&LR.mis.sab.what==='reactor'&&lrNear()&&lrNear().helm)"),
 ('sab_relay',"!!(LR&&LR.mis&&LR.mis.sab&&LR.mis.sab.what==='relay'&&lrNear()&&lrNear().helm)"),
 ('sab_run',"!!(LR&&LR.mis&&LR.mis.sab&&LR.mis.stealth&&LR.bd&&LR.bd.stl)"),
 ('sab_asg',"!!(LR&&lrNear()&&/^of:/.test(lrNear().wkGiver||'')&&wkOffers(wkGiversAt(vdPlace(LR),S.player).find(g=>g.kind==='official'),vdPlace(LR),S.player).some(o=>o.kind==='sabotage'))"),
 ('hs_vault',"!!(LR&&LR.mis&&LR.mis.hs&&LR.mis.hs.what==='vault'&&lrNear()&&lrNear().helm)"),
 ('hs_proto',"!!(LR&&LR.mis&&LR.mis.hs&&LR.mis.hs.what==='proto'&&lrNear()&&lrNear().helm)"),
 ('hs_rd',"!!(LR&&LR.mis&&LR.mis.hs&&LR.mis.hs.what==='rd'&&lrNear()&&lrNear().helm)"),
 ('cell',"!!(S.player.cell&&document.getElementById('stlCell')&&document.getElementById('stlCell').style.display==='flex')"),
 ('cell_esc',"!!(LR&&LR.mis&&LR.mis.cellEsc&&LR.bd&&LR.bd.wpn==='pistols')"),
 ('jail',"!!(LR&&LR.panel==='sab'&&/cell block/i.test(document.getElementById('lrMenu').innerText))"),
 ('acc_door',"!!(LR&&LR.panel==='sab'&&/bribe/i.test(document.getElementById('lrMenu').innerText))"),
 ('acc_known',"!!(LR&&LR.R&&S.player.known&&S.player.known[LR.R.owner])"),
 ('acc_mask',"!!(LR&&LR.mis&&LR.mis.stealth&&bdFoot().mask)"),
 ('hs_payday',"!!(LR&&LR.mis&&LR.mis.hs&&LR.mis.hs.what==='vault'&&morPayday(S.stations[LR.mis.hs.sid]))"),
 ('s_drag',"!!(LR&&LR.mis&&LR.mis.stealth&&LR.bd.foes.some(f=>f.ko&&Math.hypot(f.x-LR.x,f.z-LR.z)<MOR.drag.reach))"),
 ('cs_door',"!!(LR&&LR.site===CW_SITE&&LR.panel==='csab')"),
 ('cs_power',"!!(LR&&LR.mis&&LR.mis.militia&&LR.mis.sab.what==='cpower')"),
 ('cs_def',"!!(LR&&LR.mis&&LR.mis.militia&&LR.mis.sab.what==='cdef')"),
 ('cs_run',"!!(LR&&LR.mis&&LR.mis.militia&&LR.bd&&LR.bd.foes.length>0)"),
 ('cs_cell',"!!(cellOf(S.player)&&S.player.cell.col!=null)"),
 ('cs_jail',"!!(LR&&LR.site===CW_SITE&&LR.panel==='csab'&&cellHeldAt(LR.c,S.player).length)"),
 ('case_offer',"!!(LR&&LR.panel==='wkdlg'&&LR.wkD&&LR.wkD.lines.some(l=>/^Case/.test(l)))"),
 ('case_scene',"!!(LR&&S.player.asg.some(a=>a.kind==='case')&&lrNear()&&lrNear().mysClue)"),
 ('case_accuse',"!!(LR&&LR.panel==='wkdlg'&&S.player.asg.some(a=>a.kind==='case'))"),
 ('case_fight',"!!(LR&&LR.mis&&LR.mis.mys&&LR.mis.mys.how==='fight')"),
 ('case_chase',"!!(LR&&LR.mis&&LR.mis.mys&&LR.mis.mys.how==='chase')"),
 ('case_flight',"!!(!S.player.docked&&S.player.asg.some(a=>a.kind==='case'&&a.ms&&a.ms.flee))"),
 ('case_free',"!!(LR&&LR.mis&&LR.mis.mys&&LR.mis.mys.how==='free')"),
 ('as_door',"!!(LR&&LR.panel==='sab'&&/throne room/i.test(document.getElementById('lrMenu').innerText))"),
 ('as_run',"!!(LR&&LR.mis&&LR.mis.as)"),
 ('as_kill',"!!(LR&&LR.mis&&LR.mis.as&&LR.bd.foes.some(f=>f.vip&&Math.hypot(f.x-LR.x,f.z-LR.z)<3))"),
 ('as_ceo',"!!(LR&&LR.mis&&LR.mis.as&&LR.mis.as.t.k==='C')"),
 ('cw_zone',"!!(!S.player.docked&&pwOf(W.sid)&&pwOf(W.sid).war&&cwarAt())"),
 ('cw_fight',"!!(LR&&LR.mis&&LR.mis.cw)"),
 ('cw_obj',"!!(LR&&LR.mis&&LR.mis.cw&&lrNear()&&lrNear().cwObj)"),
 ('hu_chart',"!!(LR&&wkChartStock(vdPlace(LR)).some(x=>x.kind==='hunt'))"),
 ('hu_vault',"!!(LR&&LR.mis&&LR.mis.hunt&&lrNear()&&(lrNear().helm||lrNear().wkCache!==undefined))"),
 ('hu_cut',"!!(LR&&LR.mis&&LR.mis.hunt)"),
 ('hu_rare',"!!(LR&&LR.mis&&LR.mis.hunt)"),
 ('vd_try',"!!(LR&&LR.bd&&LR.bd.drone&&LR.bd.drone.vk)"),
 ('loadout',"!!(!LR&&dockTab==='loadout'&&$('dBody').innerHTML.includes('What you own')&&BRD.wpnOrder.every(k=>bdFoot().own.w[k]))"),
]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);ctx=await b.new_context(viewport={'width':1400,'height':860});pg=await ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    # a marker where the save lives: the sandbox must never write over it
    await pg.add_init_script("(()=>{try{if(!sessionStorage.getItem('ptm')){localStorage.setItem('dgplanetfall.save.v1','PLAYTEST-MARKER');sessionStorage.setItem('ptm','1')}}catch(e){}})()")
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    # brokers' secret traits filter offers (secret.py tests them); off here so the kinds tested are always offered
    await ev("(()=>{if(typeof WKG==='object')WKG.on=false;return 1})()")
    await ev("(()=>{htLock=function(){};return 1})()")
    r=json.loads(await ev("(()=>{save();return JSON.stringify({on:PLT.on,save:localStorage.getItem('dgplanetfall.save.v1'),btn:!!document.getElementById('ptBtn')})})()"))
    chk('?playtest=1 turns the sandbox on: a save() writes nothing over the player\'s save; the PLAYTEST button shows',r['on'] and r['save']=='PLAYTEST-MARKER' and r['btn'],r)
    await pg.keyboard.press('F8');await pg.wait_for_timeout(400)
    r=json.loads(await ev("(()=>{const el=document.getElementById('ptMenu');return JSON.stringify({open:!!el&&!el.hidden,n:el?el.querySelectorAll('[data-pt]').length:0,story:!!el&&el.innerHTML.includes('STORYLINE'),groups:['BOARDING','FREEPORT','GIVERS','RUINS AND WRECKS','STEALTH','SABOTAGE','HEISTS','CAPTURE','RESTRICTED','MYSTERIES','ASSASSINATION','COLONY WAR','ANCIENT VAULT','LOADOUT','CO-OP'].every(g=>el&&el.innerHTML.includes(g))})})()"))
    chk('F8 opens the menu: every group of jumps and the storyline steps',r['open'] and r['n']>=25 and r['story'] and r['groups'],r)
    if OUT:await pg.screenshot(path=os.path.join(OUT,'pt_menu.png'))
    # (the user, 8 Dec 2026: "I need the F8 test menu restored, and I need to be able to choose a loadout") Backslash too; the button on top; the title's note
    await pg.keyboard.press('F8');await pg.wait_for_timeout(300)
    a=await ev("!!(document.getElementById('ptMenu')&&!document.getElementById('ptMenu').hidden)")
    await pg.keyboard.press('Backslash');await pg.wait_for_timeout(300)
    r=json.loads(await ev("(()=>{const el=document.getElementById('ptMenu'),b=document.getElementById('ptBtn'),t=document.getElementById('bPlaytest');const z=b?+getComputedStyle(b).zIndex:0;const r=b&&b.getBoundingClientRect(),top=r&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return JSON.stringify({open:!!el&&!el.hidden,z,onTop:top===b,lab:b&&b.textContent,title:t&&t.textContent})})()"))
    chk('the menu by F8 and by Backslash (\\), the PLAYTEST button on top of everything, the title screen saying the mode is on',not a and r['open'] and r['z']>2147483000 and r['onTop'] and '\\' in (r['lab'] or '') and 'Playtest mode on' in (r['title'] or ''),{'closedByF8':not a,'r':r})
    # the loadout: a preset, then a boarding exercise starts with it
    await ev("(()=>{const b=[...document.querySelectorAll('#ptMenu button[data-lo]')].find(b=>b.dataset.lo==='p:breacher');b.click();return 1})()");await pg.wait_for_timeout(300)
    r0=json.loads(await ev("JSON.stringify({now:(document.getElementById('ptLoNow')||{}).textContent||'',sel:document.querySelectorAll('#ptMenu select[data-lo]').length})"))
    m=await ev("ptJump('plan')");await pg.wait_for_timeout(1500)
    r=json.loads(await ev("(()=>{const B=LR&&LR.bd;if(!B)return '{}';return JSON.stringify({wpn:B.wpn,arm:B.arm,util:B.util,gren:B.gren,charges:B.charges,drone:B.drone&&B.drone.k,upg:B.upg})})()"))
    chk('the loadout chooser: every control in the menu, the "breacher" preset shown, and a boarding started with it (shotgun +2, heavy armour, breaching charges x4 and stun grenades x6, the shield drone)',r0['sel']>=10 and 'Shotgun' in r0['now'] and m=='' and r.get('wpn')=='shotgun' and r.get('arm')=='heavy' and r.get('charges')==4 and (r.get('gren') or {}).get('stun')==6 and r.get('drone')=='shield' and (r.get('upg') or {}).get('dmg')==2,{'menu':r0,'msg':m,'r':r})
    # a single control: the main weapon, applied to the next jump; then back to the jumps' own kit
    await ev("(()=>{lrPanel(null);ptToggle();return 1})()");await pg.wait_for_timeout(300)
    await pg.select_option('#ptMenu select[data-lo="wpn"]','rifle');await pg.wait_for_timeout(200)
    m=await ev("ptJump('plan')");await pg.wait_for_timeout(1500)
    w=await ev("LR&&LR.bd?LR.bd.wpn:null")
    await ev("(()=>{PTLO.on=false;return 1})()")
    chk('a control changed in the menu (the main weapon: rifle) holds for the next jump',m=='' and w=='rifle',{'msg':m,'wpn':w})
    await ev("(()=>{if(LR)lrPanel(null);if(!PLT.open)ptToggle();return 1})()")
    # a click on a jump closes the menu and lands there
    await pg.click('#ptMenu [data-pt="cantina"]');await pg.wait_for_timeout(1500)
    r=json.loads(await ev("(()=>{const el=document.getElementById('ptMenu');return JSON.stringify({closed:!el||el.hidden,at:!!(LR&&lrNear()&&lrNear().wkOver)})})()"))
    chk('clicking a jump closes the menu and puts you there (the cantina\'s talkers)',r['closed'] and r['at'],r)
    for jid,cond in CHECKS:
      m=await ev("ptJump(%s)"%json.dumps(jid));await pg.wait_for_timeout(1200)
      ok=False
      for i in range(10):
        try:ok=await ev(cond)
        except Exception as e:ok=False
        if ok:break
        await pg.wait_for_timeout(500)
      info={'msg':m}
      if not ok:
        try:info['near']=await ev(NEAR);info['LR']=await ev("!!LR")
        except Exception:pass
      chk('jump %s lands in its state'%jid,ok and m=='',info)
    # the home core: stormed, the command console disables it, relit at once
    m=await ev("(()=>{PLT.shortCore=true;BDK.disT=120;return ptJump('core')})()");await pg.wait_for_timeout(1500)
    r=json.loads(await ev("(()=>JSON.stringify({LR:!!LR,real:!!(LR&&LR.mis&&LR.mis.real),tk:LR&&LR.mis&&LR.mis.st&&LR.mis.st.tk}))()"))
    chk('storming a power\'s home core: aboard for real at its hangar',m=='' and r['LR'] and r['real'] and r['tk']=='core',{'msg':m,'r':r})
    m=await ev("ptJump('corecc')");await pg.wait_for_timeout(1500)
    r=json.loads(await ev("(()=>{const H=LR;if(!H)return JSON.stringify({LR:false});const sid=H.mis.st.sid;lrUseS(lrNear());const panel=H.panel,html=document.getElementById('lrMenu').innerHTML;H.site.def.panelAct(H,'pz','take');return JSON.stringify({LR:true,sid,panel,dis:html.includes('Disable it'),dark:bdDark(sid),left:Math.round(bdDarkLeft(sid))})})()"))
    chk('at the command console: "Disable it" goes dark, on the short timer (2 minutes)',r.get('panel')=='prize' and r.get('dis') and r.get('dark') and 0<r.get('left',0)<=120,{'msg':m,'r':r})
    sid=r.get('sid')
    r=json.loads(await ev("(()=>{ptJump('relight');return JSON.stringify({dark:bdDark(%s)})})()"%json.dumps(sid)))
    chk('"Relight every disabled core now": it comes back at once',not r['dark'],r)
    m=await ev("ptJump('coop')")
    chk('the co-op jump explains how (two players, or tools/tests/mp_wreck.py)','mp_wreck' in m,m)
    r=json.loads(await ev("(()=>{save();return JSON.stringify({save:localStorage.getItem('dgplanetfall.save.v1')})})()"))
    chk('after every jump the player\'s save is still untouched',r['save']=='PLAYTEST-MARKER',r)
    chk('no page errors in the sandbox',not errs,errs[:5])
    # without ?playtest=1 there is no menu
    pg2=await ctx.new_page();await pg2.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg2.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    tb=await pg2.evaluate("(()=>{const b=document.getElementById('bPlaytest');return b?b.textContent+'|'+b.disabled:''})()")
    chk('the title screen without the sandbox: a Playtest button (it reloads the page with ?playtest=1)',tb=='Playtest|false',tb)
    await pg2.evaluate("document.getElementById('mpName').value='Tester'");await pg2.evaluate("document.getElementById('bLaunch').click()");await pg2.wait_for_timeout(1500)
    await pg2.keyboard.press('F8');await pg2.wait_for_timeout(300)
    r=json.loads(await pg2.evaluate("c=>__dg.ev(c)","(()=>JSON.stringify({on:PLT.on,menu:!!document.getElementById('ptMenu'),btn:!!document.getElementById('ptBtn'),jump:ptJump('cantina')}))()"))
    chk('without ?playtest=1: no menu, no button, F8 does nothing, a jump is refused',not r['on'] and not r['menu'] and not r['btn'] and 'off' in r['jump'],r)
    await b.close()
  print('PASS' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
