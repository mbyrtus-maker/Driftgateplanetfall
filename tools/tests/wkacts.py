# usage: python3 tools/tests/wkacts.py
# The storyline's on-foot steps (9 Dec 2026, the user's act map): each step in the act where a pilot first meets it, the new
# steps there, Act II's cash for on-foot gear, and each new step's tag completing it.

import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000);await pg.evaluate("__dg.ev('coDefault(S.player)')")
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.wait_for_timeout(3000);await ev("(()=>{try{relInit()}catch(e){}return 1})()")
    r=json.loads(await ev("""(()=>{const at=id=>{const a=ACTS.find(a=>a.steps.some(s=>s[0]===id));return a?a.n:0};const want={i_rum:1,i_asg:1,i_street:1,ii_vendor:2,ii_chart:2,ii_walk:2,ii_tram:2,iii_board:3,iii_courier:3,v_dealer:3,iv_contact:4,iv_stealth:4,iv_door:4,iv_ownwalk:4,iv_board:4,v_decks:4,v_safe:4,v_lock:4,v_case:4,v_asg:5,v_broker:5,v_sab:5,v_heist:5,v_hsjob:5,v_cell:5,v_colsab:6,vi_cwar:6,vi_secret:6,v_assn:7,vii_schemes:7,vii_hunt:7};
      const bad=Object.keys(want).filter(k=>at(k)!==want[k]).map(k=>k+':'+at(k));const n=k=>ACTS.find(a=>a.n===k).steps.length;const r2=ACTS.find(a=>a.n===2).ready.find(x=>/on-foot gear/.test(x[0]));return JSON.stringify({bad,iv:n(4),v:n(5),cash:r2&&r2[0],need:r2&&r2[2]})})()"""))
    chk('every on-foot step is in the act the map gives it (moved and new)',r['bad']==[],r)
    chk('Act V holds 12 steps, Act IV 16; Act II\'s cash covers on-foot gear',r['v']==12 and r['iv']==16 and r['cash'] and r['need']>=4000,r)
    r=json.loads(await ev("""(()=>{const P=S.player,st=id=>ACTS.flatMap(a=>a.steps).find(s=>s[0]===id);const ids=['i_street','ii_vendor','ii_tram','iii_courier','iv_ownwalk','iv_board','v_broker','vi_secret','vii_schemes'];const before=ids.filter(id=>{const v=st(id)[3](P);return v===true});
      for(const t of['street','ok:vdbuy','tram','ok:wkgive','ownqm','bdwin','brokerdone','seclearn','schsold'])stEv(P,t);const after=ids.filter(id=>st(id)[3](P)===true);return JSON.stringify({before,after:after.length,n:ids.length})})()"""))
    chk('each new step completes from its tag in normal play',r['before']==[] and r['after']==r['n'],r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
