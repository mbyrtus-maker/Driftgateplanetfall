# artifacts as luxuries: sold at a power's station its leader comes for it, at a freeport a CEO, at the Wrack the Dread Pirate;
# collected, it gives +10% to one stat on their ships and a mark on their name; shot down, it drops in a crate; ledger exact
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
DOCK="""(sid=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=sid;P.docked=null;enterSector(sid);P.docked='station';openDock('market');return dockCtx().owner})"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1300,'height':820});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    hal=await ev("Object.keys(S.stations).find(s=>S.stations[s].owner==='halcyon'&&S.stations[s].kind!=='outpost'&&(HOP[FAC_HOME('halcyon')][s]||0)>=2)||FAC_HOME('halcyon')")
    for where in [hal,'mw','wr']:
      print('dock',where,await ev(DOCK+f"('{where}')"))
      print(' sell',await ev("""(()=>{const P=S.player;devLedger(()=>inv.add(P.cargo,'a_lens',1));dockAction('sell','a_lens:1');return dockErr.slice(-90)})()"""))
    print('ledger',await ev(LED))
    print('errands',await ev("JSON.stringify(Object.fromEntries(Object.entries(S.artL).map(([k,R])=>[k,R.jobs.map(j=>j.sid)])))"))
    await ev("(()=>{undock();exitSector();S.player.sector='ew';S.player.docked=null;enterSector('ew');return 1})()")
    print('2h',await ev("""(()=>{for(let i=0;i<720;i++){S.T+=10;strategicTick()}return JSON.stringify(Object.fromEntries(Object.entries(S.artL).map(([k,R])=>[k,{arts:R.arts,jobs:R.jobs.length,at:(alShip(k)||{}).sid}])))})()"""))
    print('ledger',await ev(LED))
    print('bonus',await ev("""(()=>{const k=Object.keys(S.artL).find(k=>k.startsWith('lead')&&S.artL[k].arts.length);if(!k)return 'no leader holds one';const f=k.split(':')[1],a=S.artL[k].arts[0];const b=shipStatsBase(f,'striker',3)[a.s],w=shipStats(f,'striker',3,1)[a.s],w0=shipStats('varkesh'===f?'ostrova':'varkesh','striker',3,1)[a.s];return f+' '+a.s+': base '+(+b).toFixed(1)+' with artifact '+(+w).toFixed(1)+' | mark '+alMark(k)})()"""))
    print('drop',await ev("""(()=>{const k=Object.keys(S.artL).find(k=>k.startsWith('lead')&&S.artL[k].arts.length);if(!k)return 'none';const f=k.split(':')[1];const e={leaderOf:f,alive:true,x:10,y:20,z:30};const n0=(S.sectors[W.sid].crates||[]).length;alDrop(k,e);const c=S.sectors[W.sid].crates.at(-1);return 'crates '+n0+'->'+S.sectors[W.sid].crates.length+' inv '+JSON.stringify(c.inv)+' held now '+S.artL[k].arts.length})()"""))
    print('ledger',await ev(LED))
    print('allegiance',await ev("allegianceHtml(S.player).includes('Precursor artifacts held')"))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
