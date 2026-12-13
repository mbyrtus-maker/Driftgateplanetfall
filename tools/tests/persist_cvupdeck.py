# The corvette's upper deck for a guest pilot on the galaxy server (Matt, 13 Dec 2026; src/persist/1450_cvupdeck.js).
# A guest flies a corvette of each line, stands up on the bridge, climbs the ladder, walks the bunk room, goes through the door
# into the captain's quarters, opens the console at the desk, and climbs back down. Screenshots go to $DG_OUT (default /tmp).
#   DG_PERSIST=1 CHROME=/opt/pw-browsers/chromium python3 tools/tests/persist_cvupdeck.py $PWD/test/index.html
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
OUT=os.environ.get('DG_OUT','/tmp')
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  async def GJ(js):return json.loads(await G(js))
  async def until(js,ms=12000):
    for i in range(ms//300):
      if await G(js):return True
      await K.wait(300)
    return False
  async def shot(name):
    await K.wait(900);await K.C.screenshot(path=os.path.join(OUT,'cvupdeck_'+name+'.png'))
  for fac in ['halcyon','varkesh','ostrova','freehold','pirate']:
    await Hh(f"runAs('clipid1',()=>devCvMe({json.dumps(fac)},['weapons','hangar','payload']))");await K.wait(2500)
    await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
    cls=await G("S.player.cls+' '+S.player.faction+' '+cvBrLine(S.unb?'pirate':S.player.faction)")
    srv=await Hh("S.pilots.clipid1.cls")
    print(fac,'guest',cls,'server',srv,flush=True)
    m=await G("cvBrEnter()")
    check(f'[{fac}] the guest stands up on the bridge',await G("!!W.cvBr"),m[:80])
    # the ladder's foot: F climbs
    r=await GJ("(()=>{const B=W.cvBr;B.x=CVUP.hx;B.z=-2.5;B.yaw=Math.PI;B.pitch=.35;const s=cvBrNear();return JSON.stringify({id:s&&s.id,name:s&&s.name})})()")
    check(f'[{fac}] the ladder is the station at its foot',r['id']=='up_lad',r)
    if fac in('freehold','halcyon'):
      await G("(()=>{const B=W.cvBr;B.x=.6;B.z=-.4;B.yaw=2.75;B.pitch=.25;return 1})()");await shot(fac+'_1_bridge_ladder')
      await G("(()=>{const B=W.cvBr;B.x=CVUP.hx;B.z=-2.5;B.yaw=Math.PI;return 1})()")
    await G("cvBrUse()")
    ok=await until("!!(W.cvBr&&W.cvBr.lv===1&&!W.cvBr.climb)")
    st=await GJ("JSON.stringify({lv:W.cvBr.lv,x:+W.cvBr.x.toFixed(2),z:+W.cvBr.z.toFixed(2),cy:W.cvBr.cy})")
    check(f'[{fac}] F climbs to the crew deck',ok and st['cy']>3,st)
    await G("(()=>{const B=W.cvBr;B.x=.2;B.z=-1.2;B.yaw=Math.PI;B.pitch=-.12;return 1})()");await shot(fac+'_2_bunks')
    # walk forward through the door, and the partition holds you beside it
    await G("(()=>{const B=W.cvBr;B.x=0;B.z=-1.4;B.yaw=0;B.pitch=0;B.keys={KeyW:true};return 1})()")
    ok=await until("W.cvBr.z>3.5")
    z=await G("(()=>{W.cvBr.keys={};return W.cvBr.z})()")
    check(f'[{fac}] walking forward goes through the door into the quarters',ok,z)
    await G("(()=>{const B=W.cvBr;B.x=-2;B.z=.2;B.yaw=0;B.keys={KeyW:true};return 1})()");await K.wait(3000)
    z=await G("(()=>{W.cvBr.keys={};return W.cvBr.z})()")
    check(f'[{fac}] the partition holds you beside the door',z<1.4,z)
    await G("(()=>{const B=W.cvBr;B.x=.1;B.z=2.3;B.yaw=.25;B.pitch=-.12;return 1})()");await shot(fac+'_3_quarters')
    if fac in('freehold','halcyon','varkesh'):
      await G("(()=>{const B=W.cvBr;B.x=.9;B.z=2.9;B.yaw=-.95;B.pitch=-.18;return 1})()");await shot(fac+'_4_desk')
      await G("(()=>{const B=W.cvBr;B.x=.3;B.z=3.2;B.yaw=0;B.pitch=-.08;return 1})()");await shot(fac+'_5_window')
    # the desk opens the corvette's console
    r=await GJ("(()=>{const B=W.cvBr;B.x=2.2;B.z=4;B.yaw=Math.PI/2;const s=cvBrNear();cvBrUse();const o=cvConOpen();cvConToggle(false);return JSON.stringify({id:s&&s.id,open:o})})()")
    check(f'[{fac}] F at the captain\'s desk opens the corvette console',r['id']=='up_desk' and r['open'],r)
    # back through the door and down the ladder
    await G("(()=>{const B=W.cvBr;B.x=CVUP.hx;B.z=-2.2;B.yaw=Math.PI;return 1})()")
    r=await G("(()=>{const s=cvBrNear();cvBrUse();return s&&s.id})()")
    ok=await until("!!(W.cvBr&&W.cvBr.lv===0&&!W.cvBr.climb)")
    check(f'[{fac}] F at the ladder\'s top climbs back down to the bridge',ok and r=='up_dn',[r,await G("JSON.stringify({lv:W.cvBr.lv,z:W.cvBr.z,cy:W.cvBr.cy})")])
    r=await GJ("(()=>{const B=W.cvBr;B.x=0;B.z=4.4;const s=cvBrNear();return JSON.stringify({id:s&&s.id})})()")
    check(f'[{fac}] the bridge stations are back',r['id']=='helm',r)
    await G("cvBrLeave(true)");await K.wait(800)
    srv=await Hh("JSON.stringify({cls:S.pilots.clipid1.cls,alive:!!(MP.rp.clipid1&&MP.rp.clipid1.alive)})")
    check(f'[{fac}] the server still has the guest flying the corvette',json.loads(srv)['cls']=='corvette',srv)
run(body,gfac='halcyon',gport='hp')
