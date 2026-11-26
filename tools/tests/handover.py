# when an outpost changes hands while you're in its system, the old owner's patrol wing leaves through a gate
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);return b.length?'DRIFT '+b:'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':900,'height':600});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print(await ev("(()=>{const o=S.outposts[OUT_BY_SECTOR.sh];o.owner='halcyon';const P=S.player;undock();exitSector();P.sector='sh';P.docked=null;enterSector('sh');spawnWing('patrol','halcyon',3,true);return o.name})()"))
    lst="JSON.stringify(W.ents.filter(e=>e.npc&&e.alive&&e.side==='halcyon').map(e=>e.role))"
    print('before',await ev(lst),await ev(LED))
    await ev("(()=>{capture(S.outposts[OUT_BY_SECTOR.sh],'ostrova');return 1})()")
    print('after capture',await ev(lst))
    for i in range(6):
      await pg.wait_for_timeout(8000);print(' ',await ev(lst))
    # at war: the wing stays to fight and a counter-strike is launched at the forge
    print('war setup',await ev("(()=>{const o=S.outposts[OUT_BY_SECTOR.sh];o.owner='halcyon';for(const e of W.ents)if(e.npc&&e.side==='halcyon')despawn(e);spawnWing('patrol','halcyon',3,true);S.pair=S.pair||{};const k=pkey2('halcyon','ostrova');S.pair[k]=Object.assign(S.pair[k]||{},{war:true});S.events=S.events.filter(v=>v.target!==OUT_BY_SECTOR.sh);S.coal=null;const en=FAC_IDS.find(f=>f!=='halcyon'&&warWith('halcyon',f))||'brood';window._EN=en;return 'enemy '+en+' war? '+warWith('halcyon',en)})()"))
    print('capture by enemy',await ev("(()=>{const n0=S.events.length;S.ai.halcyon.next=S.T+999;capture(S.outposts[OUT_BY_SECTOR.sh],_EN);const ev=S.events.slice(n0).find(v=>v.att==='halcyon');return JSON.stringify({roles:W.ents.filter(e=>e.npc&&e.alive&&e.side==='halcyon').map(e=>e.role),strike:ev?{type:ev.type,out:ev.out,to:ev.to,st:ev.st,from:ev.from,sector:ev.sector}:null})})()"))
    print('cands',await ev("(()=>{let C=null;const o=wpickArr;wpickArr=function(c){C=c;throw 1};try{planOffensive('halcyon')}catch(e){}wpickArr=o;const oid=OUT_BY_SECTOR.sh;return JSON.stringify({n:C&&C.length,has:!!(C&&C.find(x=>x[0].out===oid)),lock:outLockBars('sh','halcyon'),busy:S.events.filter(v=>v.target===oid).length,camp:campBusy('halcyon')})})()"))
    print('ledger',await ev(LED),'errors',errs[:3]);await b.close()
asyncio.run(main())
