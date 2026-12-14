# A guest through the real galaxy server (pkit.py): the on-foot loadout's six choices (src/persist/1565_kit6.js; Matt, 14 Dec
# 2026: "Should be weapon type, armor type, drone type, grenades types, medpacks. And 2nd grenade types. That's it."). The dock's
# Loadout shows exactly six rows; grenade, second grenade and medpack picks (real clicks) reach the server's pilot; the Gear up
# screen beside a wreck shows the same six; going in, the server's run carries both grenade stacks, the medpacks picked and the
# owned tools; L swaps the guest's grenade type and a throw of the second type comes off the right stack on the server and on the
# guest's screen; out again, the stock pays for what was thrown. Ledger exact.
#   python3 tools/tests/persist_kit6.py     (build test/index.html first; KIT6_SHOTS=<dir> saves screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
from persist_lopick import WRECK
SHOTS=os.environ.get('KIT6_SHOTS')
ROWS="JSON.stringify([...document.querySelectorAll(SEL+' .lab')].map(e=>e.textContent.trim()).filter(Boolean))"
async def body(K):
  await K.wait(3000)
  await K.Hh("(()=>{runAs('clipid1',()=>bdOwnAll());return 1})()");await K.G("(()=>{bdOwnAll();return 1})()");await K.wait(2500)
  await K.G("(()=>{dockTab='loadout';renderDock();return 1})()");await K.wait(1500)
  rows=json.loads(await K.G("(()=>{const SEL='#dBody';return "+ROWS+"})()"))
  txt=await K.G("document.getElementById('dBody').innerText")
  K.check('the dock\'s Loadout shows six rows: weapon, armour, drone, grenades, second grenades, medpacks',rows==['Weapon','Armour','Drone','Grenades','Second grenades','Medpacks'] and 'Utility' not in txt and 'Storage' not in txt and 'What you own' not in txt,rows)
  if SHOTS:await K.C.screenshot(path=SHOTS+'/dock_loadout.png')
  for a in ['g:emp','g2:stun','m:1']:
    await K.C.click(f'#dBody [data-act="bdlo"][data-arg="{a}"]');await K.wait(1500)
  h=json.loads(await K.Hh("JSON.stringify((()=>{const F=S.pilots.clipid1.foot;return{g1:F.g1,g2:F.g2,m:F.medN}})())"))
  g=json.loads(await K.G("JSON.stringify((()=>{const F=bdFoot();return{g1:F.g1,g2:F.g2,m:F.medN,pick:bdGrenPick()}})())"))
  K.check('grenades EMP, second grenades Stun and 1 medpack, picked on the dock, are the pilot\'s on the server too',h=={'g1':'emp','g2':'stun','m':1} and g['g1']=='emp' and g['g2']=='stun' and g['m']==1 and g['pick']=='emp',[h,g])
  await K.C.click('#dBody [data-act="bdlo"][data-arg="g:stun"]');await K.wait(1200)
  g=json.loads(await K.G("JSON.stringify((()=>{const F=bdFoot();return{g1:F.g1,g2:F.g2}})())"))
  K.check('picking the second type as the first swaps them',g=={'g1':'stun','g2':'emp'},g)
  await K.C.click('#dBody [data-act="bdlo"][data-arg="g:emp"]');await K.wait(1500)
  # beside a wreck: the Gear up screen
  await K.G("(()=>{window.__dgLoPickOn=1;if(S.player.docked){dockTab='home';undock()}return 1})()");await K.wait(4000)
  w=json.loads(await K.Hh(WRECK+"('clipid1')"));await K.wait(3000)
  st0=json.loads(await K.Hh("JSON.stringify(S.pilots.clipid1.foot.stock)"))
  await K.G(f"""(()=>{{const p=W.player;p.x={w['x']}+{w['R']}+60;p.y={w['y']};p.z={w['z']};p.vx=p.vy=p.vz=0;return 1}})()""");await K.wait(2000)
  await K.G("(()=>{asbKey();return 1})()");await K.wait(2500)
  rows=json.loads(await K.G("(()=>{const SEL='#lpkPick';return "+ROWS+"})()"))
  K.check('the Gear up screen shows the same six rows',rows==['Weapon','Armour','Drone','Grenades','Second grenades','Medpacks'],rows)
  if SHOTS:await K.C.screenshot(path=SHOTS+'/gearup.png')
  await K.C.keyboard.press('Enter');await K.wait(5000)
  s=json.loads(await K.Hh("JSON.stringify((()=>{const R=SRUN.clipid1;if(!R)return null;const B=R.H.bd;return{gren:B.gren,gsel:B.gsel,med:B.med,util:B.util,dst:B.dst}})())"))
  K.check('in the run on the server: both grenade stacks (EMP in hand, Stun second), 1 medpack, the owned tools carried',s and s['gren']=={'emp':3,'stun':3} and s['gsel']=='emp' and s['med']==1 and all(u in s['util'] for u in ['shield','torch','hackkit','keyring']),s)
  g=json.loads(await K.G("JSON.stringify({LR:!!LR,gren:LR&&LR.bd&&LR.bd.gren,gsel:LR&&LR.bd&&LR.bd.gsel})"))
  K.check('the guest\'s screen has both stacks too',g['LR'] and g['gren'].get('emp')==3 and g['gren'].get('stun')==3,g)
  await K.C.keyboard.press('KeyL');await K.wait(600)
  g=json.loads(await K.G("JSON.stringify({gsel:LR.bd.gsel,msg:LR.bd.msg})"))
  K.check('L swaps to the second type',g['gsel']=='stun',g)
  if SHOTS:await K.C.screenshot(path=SHOTS+'/run_hud.png')
  await K.C.keyboard.down('KeyV');await K.wait(700);await K.C.keyboard.up('KeyV');await K.wait(3000)
  s=json.loads(await K.Hh("JSON.stringify((()=>{const B=SRUN.clipid1.H.bd;return{gren:B.gren}})())"))
  g=json.loads(await K.G("JSON.stringify({gren:LR.bd.gren,gsel:LR.bd.gsel})"))
  K.check('a Stun thrown comes off the Stun stack on the server and on the guest\'s screen (EMP untouched)',s['gren']=={'emp':3,'stun':2} and g['gren'].get('stun')==2 and g['gren'].get('emp')==3,[s,g])
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(4000)
  st1=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN),st:S.pilots.clipid1.foot.stock})"))
  K.check('out again: the stock paid one Stun grenade, no EMP and no medpack',st1['runs']==[] and st1['st']['stun']==st0['stun']-1 and st1['st']['emp']==st0['emp'] and st1['st']['medkit']==st0['medkit'],[st0,st1])
pkit_run(body)
