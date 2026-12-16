# The corvette's bridge table: a live sector screen with every console, for a guest pilot on the galaxy server (Matt, 16 Dec 2026;
# src/persist/1796_cvtablemap.js). A guest flies a corvette of each line, stands up on the bridge, walks to the table and presses F:
# the screen opens with the live map and the consoles; the helm, a module tab and a gunner's seat are each picked from it; a
# ship is targeted from the map; F closes it. Screenshots go to $DG_OUT (default /tmp).
#   DG_PERSIST=1 CHROME=/opt/pw-browsers/chromium python3 tools/tests/persist_cvtablemap.py $PWD/test/index.html
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
OUT=os.environ.get('DG_OUT','/tmp')
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  async def GJ(js):return json.loads(await G(js))
  async def stand():
    await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
    await G("cvBrEnter()");await K.wait(1000)
    await G("(()=>{const B=W.cvBr;B.x=0;B.z=1.9;B.yaw=Math.PI;B.pitch=-.4;return 1})()");await K.wait(300)
  async def pressF():
    await G("(()=>{dispatchEvent(new KeyboardEvent('keydown',{code:keyPh('act'),bubbles:true}));dispatchEvent(new KeyboardEvent('keyup',{code:keyPh('act'),bubbles:true}));return 1})()");await K.wait(500)
  for fac in ['freehold','halcyon','varkesh','ostrova','pirate']:
    await Hh(f"runAs('clipid1',()=>devCvMe({json.dumps(fac)},['weapons','mining','payload']))");await K.wait(2500)
    await stand()
    near=await G("(cvBrNear()||{}).id||''")
    check(f'[{fac}] standing at the table',near=='con',near)
    await pressF()
    n0=await G("CVTB.n");await K.wait(1200)
    r=await GJ("JSON.stringify({open:cvtbOpen(),n:CVTB.n,err:CVTB.err,list:cvtbList().map(c=>c.a),mods:$('cvCon')&&!$('cvCon').hidden})")
    check(f'[{fac}] F at the table opens the live screen',r['open'] and r['n']>n0 and not r['err'] and not r['mods'],r)
    check(f'[{fac}] it lists the helm, the module tabs and the gunners\' seats',r['list'][0]=='helm' and any(a.startswith('tab:') for a in r['list']) and any(a.startswith('seat:') for a in r['list']),r['list'])
    await K.C.screenshot(path=os.path.join(OUT,'cvtable_'+fac+'.png'))
    if fac=='freehold':
      # target a ship from the map
      xy=await GJ("JSON.stringify((()=>{const m=CVTB.map,c=$('cvtbC').getBoundingClientRect(),q=m.pts.find(([x,y,e])=>validTgt({kind:'ship',ref:e}));return q?{x:c.left+q[0],y:c.top+q[1],id:q[2].id}:null})())")
      if xy:
        await K.C.mouse.click(xy['x'],xy['y']);await K.wait(400)
        # ships move and cluster: the click takes whichever ship is nearest the pointer then
        t=await G("W.tgt&&W.tgt.kind==='ship'&&W.tgt.ref&&W.tgt.ref.id||''")
        check('clicking a ship on the map targets it',bool(t),[t,xy])
      else:check('a ship to target on the map',False,'none')
      # a module tab
      await K.C.click('#cvtbL [data-tb="tab:mining"]');await K.wait(500)
      r=await GJ("JSON.stringify({tbl:cvtbOpen(),con:!$('cvCon').hidden,tab:cvConTab,br:!!W.cvBr})")
      check('picking Mining opens the module console on Mining, still on the deck',not r['tbl'] and r['con'] and r['tab']=='mining' and r['br'],r)
      await G("cvConToggle(false)");await pressF()
      # a gunner's seat
      seat=await G("(document.querySelector('#cvtbL [data-tb^=\"seat:\"]')||{dataset:{}}).dataset.tb||''")
      await K.C.click(f'#cvtbL [data-tb="{seat}"]');await K.wait(700)
      r=await GJ("JSON.stringify({tbl:cvtbOpen(),seat:!!W.cvSeat,br:!!W.cvBr})")
      check(f'picking {seat} sits you at that gun',not r['tbl'] and r['seat'] and not r['br'],r)
      await G("cvSeatLeave()");await K.wait(700)
      check('standing up again puts you back on the deck',await G("!!W.cvBr"),'')
      await G("(()=>{const B=W.cvBr;B.x=0;B.z=1.9;B.yaw=Math.PI;return 1})()");await pressF()
      # F closes it
      await pressF()
      check('F closes the table',not await G("cvtbOpen()") and await G("!!W.cvBr"),'')
      await pressF()
      # the helm
      await K.C.click('#cvtbL [data-tb="helm"]');await K.wait(500)
      check('picking the helm takes the helm',not await G("cvtbOpen()") and not await G("!!W.cvBr"),'')
    else:
      await G("cvBrLeave(true)")
    await K.wait(500)
run(body,gfac='halcyon',gport='hp')
