# Company members fly their company's colours (1895_cocolmem.js; Matt, 21 Dec 2026: "Gman is not using company colors he still
# shows as independent"). Two guests on the real galaxy server: Clie owns a Cobalt company, Clue joins it as an Officer (Members,
# no declared faction) and flies a power's hull. On Clie's screen Clue's marker is Cobalt and the tag reads the company's name in
# place of [I]; once Clue leaves the company, Clue is [I] and neutral again.
#   python3 tools/tests/persist_cocolmem.py     (build the test copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  for g in (K.G,G2):await g("(()=>{undock();return 1})()")
  await K.wait(5000)
  await K.Hh("""(()=>{const P=S.pilots.clipid1;runAs('clipid1',()=>{devLedger(()=>coDefault(S.player))});const N=brSlot(P,true);S.brands[N].col=cpCol(cpOfHue(222));S.brands[N].name='Harbingers';
    const D=cmData();D.clipid1=D.clipid1||{m:{},inv:{}};D.clipid1.m=D.clipid1.m||{};D.clipid1.m.clipid2={r:3,t:Math.round(S.T),wd:[]};return 1})()""")
  await K.wait(6000)
  look="""(()=>{const e=W.ents.find(x=>x.rp==='clipid2'&&x.alive);if(!e)return JSON.stringify({none:1});const mf=meshFac(e),m=shipMesh(mf,e.cls),d=designOf('freehold',e.cls);return JSON.stringify({fac:e.fac,cls:e.cls,side:e.side,sc:scCol(e),nm:ctName(e),mem:cmMemberOf('clipid2'),fh:fhCol(),mf,mdl:m&&m.hull&&m.hull.mdl,fhm:d&&d.m})})()"""
  r=json.loads(await K.G(look));print('member',r)
  K.check("a company member in a power's hull is marked in the company's colour on the owner's screen",r.get('sc')=='#4775e1',r)
  K.check("and tagged with the company's name, not [I]",str(r.get('nm','')).startswith('[Harbingers] ') and '[I]' not in r['nm'],r)
  K.check("and drawn as the Freehold design of its class in the company's colour",r.get('mf') in ('fhc:#4775e1','freehold') and r.get('fh')=='#4775e1' and r.get('mdl')==r.get('fhm') and r.get('fhm'),r)
  await K.Hh("(()=>{delete cmData().clipid1.m.clipid2;return 1})()");await K.wait(6000)
  r=json.loads(await K.G(look));print('left',r)
  K.check('once the member leaves, they are an independent again ([I], no company colour)',r.get('sc') is None and str(r.get('nm','')).startswith('[I] ') and not str(r.get('mf','')).startswith('fhc') and r.get('mf')!='freehold',r)
pkit_run(body,gport='mw',two={'port':'mw'})
