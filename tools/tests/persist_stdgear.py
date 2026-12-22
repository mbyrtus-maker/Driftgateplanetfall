# Every player hull comes with all its standard gear (Matt, 15 Dec 2026: "verify all player hulls come with all standard gear as
# part of purchase regardless of parts or components situations"; src/persist/1706_startgear.js), on the persistent test copy.
# Every station's stores and every power's warehouse are emptied of plate, wire, coil, lattice, drones and parts, then a guest
# pilot (runAs, as the server runs a guest's dock action) of each power buys every yard hull and the Corvette at its home
# station, once from a bare starter and once from an upgraded one (berthed): each slot must hold its standard part, a drone
# hull's bay must be full, and the ledger exact. (Your own Station's yard: persist_ownyard.py; the Wraith and perk 4's corvette
# were checked by hand and in persist_legperks.py.)
#   python3 tools/tests/persist_stdgear.py      (DG_CHROME=<chromium> if Playwright's own browser is missing)
import asyncio,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
CHECK=r"""(()=>{const out=[];let B=null;const LED=()=>{const l=ledger();const d={};for(const e of RAWS)d[e]=l.tot[e]-S.ledger0.tot[e];d.cr=l.credits-S.ledger0.credits;if(!B){B=d;return 'base'}let b=[];for(const k in d)if(Math.abs(d[k]-B[k])>1e-6)b.push(k+':'+(d[k]-B[k]).toFixed(3));B=d;return b.length?'DRIFT '+b:'exact'};
S.pilots=S.pilots||{};
const strip=h=>{if(!h)return;for(const k of Object.keys(h))if(/^(plate|wire|coil|lattice|drone|optic|vane|acell|seal|vplate)$/.test(k)||k.startsWith('pt_')||k.startsWith('sy_')||k.startsWith('mp_')||k.startsWith('mq_'))h[k]=0};
devLedger(()=>{for(const R of Object.values(S.stations)){try{strip(storeOf(R))}catch(e){}strip(R.stock);strip(R.store);if(R.mk)for(const k in R.mk)if(R.mk[k]>0&&/^(plate|wire|coil|lattice|drone)$/.test(k))R.mk[k]=0}for(const f in S.econ.stock)strip(S.econ.stock[f])});
LED();const hulls=[...new Set([...YARD_IDS,'corvette'])];let n=0;
for(const fac of ['halcyon','varkesh','ostrova'])for(const where of ['home','berth'])for(const k of hulls){if(gbSpec(k)&&gbSpec(k).fac!==fac)continue;const pid='h'+(n++);const port=null;
  const P=newPilot(pid,'T'+pid,fac,k==='interceptor'?'skiff':'interceptor',{lvl:0,pts:0},port);
  devLedger(()=>{P.credits=5e6;P.vault={};P.cargo={};P.rp=RATING.need[10];P.sworn=fac;P.px=Object.assign(P.px||{},{plv:60,xp:9e6})});if(where==='berth'){fitOf(P);P.fit.g[0]=2}LED();
  let msg='';runAs(pid,()=>{dockAction('hull',k);msg=dockErr});
  const d=designOf(P.faction,P.cls)?P.faction:null,D=slotsOf(P.cls,d),F=fitOf(P),miss=[];
  (D.w||[]).forEach((s,i)=>{if(s&&PART[s]&&F.w[i]!==s)miss.push('w'+i+':'+s+'='+(F.w[i]||'-'))});(D.u||[]).forEach((s,i)=>{if(s&&PART[s]&&F.u[i]!==s)miss.push('u'+i+':'+s+'='+(F.u[i]||'-'))});
  const tiers=Object.values(P.tiers).every(t=>t>=1),dn=drnHull(P.cls)?drnNeed(P):0,led=LED();
  out.push(`${fac} ${where} ${k}: ${P.cls===k?'OK':'NOT BOUGHT'} slots ${D.w.length}w/${(D.u||[]).length}u miss[${miss.join(' ')}] drones ${P.bay&&P.bay.drone||0}${dn?' SHORT '+dn:''} sys ${tiers?'ok':'BAD'} ledger ${led} ships ${(P.ships||[]).length}${P.cls!==k?' :: '+msg.slice(0,160):''}`)}
return out.join('\n')})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await (await b.new_context(viewport={'width':1400,'height':860})).new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("c=>__dg.ev(c)","nsBlock=function(){return false}")  # a solo page for the check (1820_nosolo.js)
    await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2500)
    lines=(await pg.evaluate('c=>__dg.ev(c)',CHECK)).split('\n');await b.close()
  bad=[l for l in lines if not l.endswith(('ships 0','ships 1')) or 'miss[]' not in l or 'SHORT' in l or 'NOT BOUGHT' in l or 'ledger exact' not in l or 'sys ok' not in l]
  for l in lines:print(('FAIL ' if l in bad else 'PASS ')+l)
  if errs:print('page errors',errs)
  print('RESULT','all passed (%d purchases)'%len(lines) if not bad and not errs else 'FAILED')
  sys.exit(1 if bad or errs else 0)
asyncio.run(main())
