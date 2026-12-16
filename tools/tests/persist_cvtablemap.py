# The corvette's console table shows the system, for a guest pilot on the galaxy server (Matt, 16 Dec 2026; src/persist/1793_cvtablemap.js).
# A guest flies a corvette of each line, stands up on the bridge, looks at the module console table and checks the map draws
# (gates, station, ships) with no error; none aboard a Brigand. Screenshots go to $DG_OUT (default /tmp).
#   DG_PERSIST=1 CHROME=/opt/pw-browsers/chromium python3 tools/tests/persist_cvtablemap.py $PWD/test/index.html
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
OUT=os.environ.get('DG_OUT','/tmp')
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  async def GJ(js):return json.loads(await G(js))
  for fac in ['freehold','halcyon','varkesh','ostrova','pirate']:
    await Hh(f"runAs('clipid1',()=>devCvMe({json.dumps(fac)},['weapons','mining','payload']))");await K.wait(2500)
    await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
    await G("cvBrEnter()");await K.wait(1200)
    await G("(()=>{const B=W.cvBr;B.x=0;B.z=2.1;B.yaw=Math.PI;B.pitch=-.62;return 1})()")
    n0=await G("CVTM.n");await K.wait(1200)
    r=await GJ("JSON.stringify({pc:PLAYER_COL,px:Math.round(W.player.x),pz:Math.round(W.player.z),n:CVTM.n,err:CVTM.err,gates:(GATES[W.sid]||[]).length,ships:W.ents.filter(e=>e.type==='ship'&&e.alive).length,sid:W.sid})")
    if fac=='pirate':check('[pirate] no map on the Brigand\'s monitors',r['n']==n0 and not r['err'],r)
    else:check(f'[{fac}] the table map draws on the guest\'s screen',r['n']>n0 and not r['err'] and r['gates']>0,r)
    await K.C.screenshot(path=os.path.join(OUT,'cvtablemap_'+fac+'.png'))
    if fac=='freehold':
      await G("(()=>{const B=W.cvBr;B.x=2.3;B.z=.2;B.yaw=-Math.PI/2;B.pitch=-.5;return 1})()");await K.wait(900)
      await K.C.screenshot(path=os.path.join(OUT,'cvtablemap_freehold_side.png'))
    await G("cvBrLeave(true)");await K.wait(800)
run(body,gfac='halcyon',gport='hp')
