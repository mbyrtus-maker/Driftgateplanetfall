# world roles: picking, the bonuses (farm food and less eaten, forge hull price, trade tax, refinery cells, lab R&D), the AI picks, one change
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1300,'height':820});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('docked',await ev("S.player.docked+' at '+S.player.sector+' owner '+S.stations[S.player.sector].owner"))
    print('lists',await ev("S.cols.map(c=>c.name+' '+PLANETS[c.sid].type+': '+roleOK(c).join('/')).join(' | ')"))
    # AI picks once a colony is a City
    print('ai pick',await ev("""(()=>{for(const c of S.cols){c.stage=2;c.pop=30}S.T+=10;strategicTick();return S.cols.map(c=>c.name+' '+c.role).join(' | ')})()"""))
    # forge discount at this station
    print('forge',await ev("""(()=>{const k='striker',v0=hullPrice(k);const P=S.player,R=S.stations[P.sector];const f=R.owner;const c=S.cols.find(c=>c.owner===f)||S.cols[0];const o=c.owner,s=c.sid,r=c.role;c.owner=f;c.role='forge';const near=roleNear(P.sector,c);const v1=hullPrice(k);c.stage=3;const v2=hullPrice(k);c.stage=2;c.owner=o;c.role=r;return v0+' -> '+v1+' (City) '+v2+' (Metro) near '+near})()"""))
    print('forge2',await ev("""(()=>{const P=S.player,c=S.cols[0],f=c.owner;const sid=Object.keys(S.stations).find(id=>S.stations[id].owner===f&&(HOP[c.sid][id]||0)<=2);if(!sid)return 'no station';const s0=P.sector;P.sector=sid;const r=c.role;c.role='forge';const v1=hullPrice('striker');c.role=null;const v0=hullPrice('striker');c.role=r;P.sector=s0;return sid+': '+v0+' -> '+v1})()"""))
    # farm: food made and eaten
    print('farm',await ev("""(()=>{const c=S.cols.find(c=>roleOK(c).includes('farm'));if(!c)return 'no farm world';c.role=null;const r0=coRate(c,'food');c.role='farm';const r1=coRate(c,'food');const f0=c.store.food||0;c.acc.farm=0;c.acc.farmX=0;for(let i=0;i<360;i++){S.T+=10;coTick(c)}return 'eat '+r0.toFixed(1)+' -> '+r1.toFixed(1)+' /h; food +'+((c.store.food||0)-f0)})()"""))
    # trade tax
    print('trade',await ev("""(()=>{const c=S.cols.find(c=>roleOK(c).includes('trade'));if(!c)return 'none';c.role='trade';const p0=c.paid||0;for(let i=0;i<360;i++){S.T+=10;coTick(c)}const a=(c.paid||0)-p0;c.role=null;const p1=c.paid||0;for(let i=0;i<360;i++){S.T+=10;coTick(c)}return 'tax/h with '+a+' without '+((c.paid||0)-p1)})()"""))
    # player's own colony: pick, change once, second at Metropolis
    print('mine',await ev("""(()=>{const c=S.cols[0];c.owner='player';c._own='player';c.role=null;c.roleCh=0;c.stage=2;const P=S.player;P.colId=c.id;const L=roleOK(c);const a=roleSet(c,L[0],1),b2=roleSet(c,L[1]||L[0],1),c3=roleSet(c,L[0],1),d=roleSet(c,L[0],2);c.stage=3;const e=roleSet(c,L[0]===c.role?L[1]:L[0],2);const h=coHtml(c,P).includes('Role:');return [a,b2,c3,d,e,'html '+h].join(' | ')})()"""))
    print('ledger',await ev(LED))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
