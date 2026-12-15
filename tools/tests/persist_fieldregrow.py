# Persistent test copy, 15 Dec 2026 (Matt: "most of the asteroids are gone now at this stage in the game"): src/persist/1685_fieldregrow.js.
# Each system's asteroid field regrows toward its start in proportion to its shortfall; the hourly drift is off; the ledger stays exact.
# Run: DG_SAVE=<a server latest.json> python3 tools/tests/persist_fieldregrow.py   (loads test/index.html; without DG_SAVE, a new galaxy)
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
SAVE=os.environ.get('DG_SAVE','')
FAILS=[]
def check(n,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+n+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:FAILS.append(n)
FIELDS="""(()=>{const o={};for(const d of SECTOR_DEFS){const s=S.sectors[d.id];o[d.id]={n:s.ast.filter(a=>!a.comet).length,m:Math.round(fieldMass(s)),b:Math.round(s.base0||0),own:sectorOwner(d.id)}}return JSON.stringify(o)})()"""
LDIFF="""(()=>{const l=ledger(),d={};for(const e of RAWS)d[e]=Math.round(((l.tot[e]||0)-(S.ledger0.tot[e]||0))*100)/100;return JSON.stringify(d)})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await (await b.new_context(viewport={'width':1400,'height':860})).new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()")
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=60000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    if SAVE:
      ck=open(SAVE).read();await ev("(()=>{const ck=JSON.parse(%s);mpAdoptState(ck.S);return 1})()"%json.dumps(ck))
    else:
      # strip ten systems bare, as 70 crews would
      await ev("(()=>{let n=0;for(const d of SECTOR_DEFS){if(n>=10||d.kind==='hive'||broodHeld(d.id))continue;const s=S.sectors[d.id];if(s.base0===undefined)s.base0=fieldMass(s);devLedger(()=>{for(const a of s.ast.slice())if(!a.comet){toDebris(s,a.ore);removeAst(s,a)}});n++}return n})()")
    check('the hourly drift is off',await ev("RICH.rep")==0)
    d0=json.loads(await ev(LDIFF));f0=json.loads(await ev(FIELDS))
    empty=[k for k,v in f0.items() if v['b']>0 and v['n']<=7 and v['own']!='brood']
    print('stripped fields',len(empty),empty)
    # four hours: the crews mine out of sight every minute and the fields regrow every minute
    r=json.loads(await ev("""(()=>{const W0={...WORLDS};for(const k in WORLDS)delete WORLDS[k];let add=0;try{for(let i=0;i<240;i++){S.T+=60;crewTick();const a=frgTick(60);for(const e in a)add+=a[e]}}finally{Object.assign(WORLDS,W0)}return JSON.stringify({add})})()"""))
    f1=json.loads(await ev(FIELDS));d1=json.loads(await ev(LDIFF))
    print('added in 4 h',r['add'],'t')
    rows=[(k,f0[k]['n'],f1[k]['n'],f0[k]['m'],f1[k]['m'],f1[k]['b']) for k in empty]
    for x in rows:print('  %-4s rocks %3d -> %3d   ore %6d -> %6d of %6d'%x)
    check('every stripped field has rocks again',all(f1[k]['n']>=10 for k in empty),[(k,f1[k]['n']) for k in empty if f1[k]['n']<10])
    check('no field grows past its start from regrowth',all(f1[k]['m']<=max(f0[k]['m'],f1[k]['b'])+FRGTOL for k in f1),'')
    full=[k for k,v in f0.items() if v['b']>0 and v['m']>=v['b']]
    check('a field at its start gets no new rock',all(f1[k]['n']<=f0[k]['n'] for k in full),[(k,f0[k]['n'],f1[k]['n']) for k in full if f1[k]['n']>f0[k]['n']])
    brood=[k for k,v in f0.items() if v['own']=='brood']
    check('Brood-held fields still do not regrow',all(f1[k]['m']<=f0[k]['m'] for k in brood),brood)
    check('the ledger stays exact',d0==d1,{'before':d0,'after':d1})
    # the live tick runs it
    # (a loaded save has no open system, and its strategic tick stops before the layers; checked on a new galaxy)
    t=json.loads(await ev("(()=>{S.frgT=S.T-120;try{strategicTick()}catch(e){console.error(e)}return JSON.stringify([S.frgT,S.T])})()"))
    if not SAVE:check('the strategic tick runs the regrowth',t[0]==t[1],t)
    check('no page errors',not errs,errs[:3])
    await b.close()
FRGTOL=0
asyncio.run(main())
print('FAILED: '+', '.join(FAILS) if FAILS else 'ALL OK')
