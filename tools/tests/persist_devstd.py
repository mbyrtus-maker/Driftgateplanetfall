# A hull summoned from the dev menu comes Standard (Matt, 16 Dec 2026: "These are all supposed to be Standard G0. (I did summon
# it from the DevMenu)"; src/persist/1781_devstd.js), on the persistent test copy. A guest pilot (runAs, as the server runs a
# guest's dev 'hull' request) and the host's own pilot summon hulls from every line: every weapon and utility slot must hold its
# plain Standard part at grade 0 (fit grade 1, no item id), every system grade 1 with no maker, ammo and drones full, the ledger
# exact. "Load it" afterwards must still load the top grade.
#   python3 tools/tests/persist_devstd.py      (DG_CHROME=<chromium> if Playwright's own browser is missing)
import asyncio,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
CHECK=r"""(()=>{const out=[];let B=null;const LED=()=>{const l=ledger();const d={};for(const e of RAWS)d[e]=l.tot[e]-S.ledger0.tot[e];d.cr=l.credits-S.ledger0.credits;if(!B){B=d;return 'base'}let b=[];for(const k in d)if(Math.abs(d[k]-B[k])>1e-6)b.push(k+':'+(d[k]-B[k]).toFixed(3));B=d;return b.length?'DRIFT '+b:'exact'};
S.pilots=S.pilots||{};
const std=P=>{const F=fitOf(P),bad=[];(F.w||[]).forEach((k,i)=>{if(k&&((F.g[i]||1)!==1||(F.wi&&F.wi[i])))bad.push('w'+i+'g'+F.g[i])});(F.u||[]).forEach((k,i)=>{if(k&&((F.ug[i]||1)!==1||(F.ui&&F.ui[i])))bad.push('u'+i+'g'+F.ug[i])});
  for(const k in P.tiers)if(P.tiers[k]!==1)bad.push(k+'T'+P.tiers[k]);for(const k in P.sysm||{})if(P.sysm[k])bad.push(k+'M');return bad};
const cases=[['halcyon','heavy'],['varkesh','striker'],['ostrova','corvette'],['freehold','heavy'],['pirate','corsair'],['halcyon','skiff'],['ostrova','bulker']].filter(([f,k])=>CLASSES[k]);
LED();let n=0;
for(const who of ['guest','host'])for(const [fac,k] of cases){let P,pid,r;
  if(who==='guest'){pid='g'+(n++);P=newPilot(pid,'T'+pid,'halcyon','interceptor',{lvl:0,pts:0},null);LED();r=runAs(pid,()=>{devLoad(P);return devHullAs(fac,k)})}
  else{P=S.player;devLoad(P);LED();r=devHullAs(fac,k)}
  const bad=std(P),ammo=P.ammo===ammoCap(P),dr=(P.bay&&P.bay.drone||0)===(CLASSES[P.cls].drones||0),led=LED();
  out.push(`${who} ${fac} ${k}: ${P.cls===k?'OK':'NOT FLOWN'} std[${bad.join(' ')}] ammo ${ammo?'full':'SHORT'} drones ${dr?'full':'SHORT'} ledger ${led} :: ${String(r).slice(0,120)}`)}
{const P=S.player;const r=devLoad(P),F=fitOf(P),top=Object.values(P.tiers).every(t=>t===MK_TOP)&&F.w.every((k,i)=>!k||F.g[i]===MK_TOP);out.push(`load-it: ${top?'top grade':'NOT TOP'} ledger ${LED()} :: ${r}`)}
return out.join('\n')})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await (await b.new_context(viewport={'width':1400,'height':860})).new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("c=>__dg.ev(c)","(nsBlock=function(){return false},1)");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2500)
    lines=(await pg.evaluate('c=>__dg.ev(c)',CHECK)).split('\n');await b.close()
  bad=[l for l in lines if ('NOT' in l or 'SHORT' in l or 'ledger exact' not in l or ('std[]' not in l and not l.startswith('load-it')))]
  for l in lines:print(('FAIL ' if l in bad else 'PASS ')+l)
  if errs:print('page errors',errs)
  print('RESULT','all passed' if not bad and not errs else 'FAILED')
  sys.exit(1 if bad or errs else 0)
asyncio.run(main())
