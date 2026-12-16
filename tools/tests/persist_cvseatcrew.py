# AI crew at the corvette's empty stations, for a guest pilot on the galaxy server (Matt, 16 Dec 2026; src/persist/1778_cvseatcrew.js).
# A guest flies a corvette of each line with a Weapons Bay, a Mining Bay and a Payload Bay, stands up on the bridge, and checks a crew
# member sits at the helm and each module station (and none at a Troop Bay hatch or an empty socket), that the labels say so, that
# the crew draw with no error, and that taking a gunner's seat and coming back works. Screenshots go to $DG_OUT (default /tmp).
#   DG_PERSIST=1 CHROME=/opt/pw-browsers/chromium python3 tools/tests/persist_cvseatcrew.py $PWD/test/index.html
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
OUT=os.environ.get('DG_OUT','/tmp')
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  async def GJ(js):return json.loads(await G(js))
  async def shot(name):
    await K.wait(900);await K.C.screenshot(path=os.path.join(OUT,'cvseatcrew_'+name+'.png'))
  for fac in ['freehold','halcyon','varkesh','ostrova','pirate']:
    await Hh(f"runAs('clipid1',()=>devCvMe({json.dumps(fac)},['weapons','mining','payload']))");await K.wait(2500)
    await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
    m=await G("cvBrEnter()")
    check(f'[{fac}] the guest stands up on the bridge',await G("!!W.cvBr"),m[:80])
    await K.wait(1500)
    r=await GJ("JSON.stringify({on:cvscOn(),seats:cvscSeats().map(c=>(c.s.id||'s'+c.s.i)+':'+c.kind),err:WKP.err,subs:cvBrStations(S.player).map(s=>s.id+'='+s.sub)})")
    want=4 if fac!='pirate' else 4
    check(f'[{fac}] crew sit at the helm and every module station',r['on'] and len(r['seats'])==want and r['err']==0,r)
    check(f'[{fac}] the helm label names the AI pilot',any(s.startswith('helm=AI pilot') for s in r['subs']),r['subs'])
    await G("(()=>{const B=W.cvBr;B.x=.9;B.z=1.8;B.yaw=.15;B.pitch=-.2;return 1})()");await shot(fac+'_helm')
    await G("(()=>{const B=W.cvBr;B.x=.2;B.z=.9;B.yaw=Math.PI-.05;B.pitch=-.25;return 1})()");await shot(fac+'_aft')
    await G("(()=>{const B=W.cvBr;B.x=-1.2;B.z=-1.0;B.yaw=Math.PI/2+.3;B.pitch=-.3;return 1})()");await shot(fac+'_port')
    if fac=='freehold':
      await G("(()=>{const B=W.cvBr;B.x=2.2;B.z=-1.0;B.yaw=Math.PI/2;B.pitch=-.35;return 1})()");await shot(fac+'_port_close')
      await G("(()=>{const B=W.cvBr;B.x=.6;B.z=3.4;B.yaw=-.4;B.pitch=-.35;return 1})()");await shot(fac+'_helm_close')
      await G("(()=>{const B=W.cvBr;B.x=0;B.z=-3.2;B.yaw=Math.PI;B.pitch=-.35;return 1})()");await shot(fac+'_spine_close')
    errs=await G("WKP.err")
    check(f'[{fac}] the crew draw with no error',errs==0,errs)
    # take the spine gunner's seat and stand up again
    if fac!='pirate':
      await G("(()=>{const B=W.cvBr;B.x=0;B.z=-4.2;B.yaw=Math.PI;const s=cvBrNear();cvBrUse();return s&&s.id})()");await K.wait(800)
      r=await GJ("JSON.stringify({seat:!!W.cvSeat,br:!!W.cvBr,on:cvscOn()})")
      check(f'[{fac}] in the gunner\'s seat no crew are drawn',r['seat'] and not r['br'] and not r['on'],r)
      await G("cvSeatLeave()");await K.wait(800)
      r=await GJ("JSON.stringify({br:!!W.cvBr,n:W.cvBr?cvscSeats().length:0})")
      check(f'[{fac}] back on the deck the crew sit again',r['br'] and r['n']==4,r)
    await G("cvBrLeave(true)");await K.wait(800)
  # a Troop Bay hatch and an empty socket have no one
  await Hh("runAs('clipid1',()=>devCvMe('freehold',['troops',null,'weapons']))");await K.wait(2500)
  await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
  await G("cvBrEnter()");await K.wait(1200)
  r=await GJ("JSON.stringify({seats:cvscSeats().map(c=>(c.s.id||'s'+c.s.i)+':'+c.kind),hatch:!!(IW_ART.on&&IW_ART.troopBay)})")
  exp=['helm:helm','s2:grip'] if r['hatch'] else ['helm:helm','s0:keys','s2:grip']
  check('no crew at a Troop Bay hatch or an empty socket',r['seats']==exp,r)
  await G("cvBrLeave(true)")
run(body,gfac='halcyon',gport='hp')
