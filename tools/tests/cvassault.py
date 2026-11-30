# the corvette's Troop Bay does what an Assault Bay does: its companies are the pilot's (pwCap 3 a bay), the board prompt and
# F at a shields-down hostile outpost send them across; capital ships stay its own landing (no prize-and-scuttle prompt)
import asyncio,os
from playwright.async_api import async_playwright
G='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("undock()");await pg.wait_for_timeout(800)
    print('plain corvette cap',await ev("(devCvMe('varkesh',['weapons','intel','payload']),pwCap())"))
    print('troop bay',await ev("(devCvMe('varkesh',['weapons','troops','troops']),'cap '+pwCap()+' troops '+S.player.troops)"))
    # an outpost system: jump to one with a held outpost, make its holder hostile and its shields down
    print(await ev("""(()=>{const o=Object.values(S.outposts)[0];S.player.sworn='varkesh';const sid=Object.keys(SECTOR_DEFS.reduce((a,d)=>a,{})).length?null:null;
      const id=Object.keys(S.outposts)[0],sec=(DEF[id]&&id)||o.sector||o.sid||(SECTOR_DEFS.find(d=>d.outpost===id||d.op===id)||{}).id;exitSector();S.player.sector=sec;enterSector(sec);return id+' → '+W.sid+' '+!!W.outpostEnt})()"""))
    await pg.wait_for_timeout(800)
    print('board',await ev("""(()=>{const OE=W.outpostEnt,o=OE.o;o.owner=FAC_IDS.find(f=>f!=='varkesh'&&hostile('player',f))||o.owner;o.shield=0;o.breached=true;const p=W.player;
      p.x=OE.x+(OE.r||95)+30;p.y=OE.y;p.z=OE.z;p.vx=p.vy=p.vz=0;S.player.troops=6;const n=asbNear();const r=asbKey();
      return 'owner '+o.owner+' near '+(n&&n.t.k+' '+Math.round(n.d))+' key '+r+' boarding '+!!W.asb+' troops left '+S.player.troops})()"""))
    for i in range(19):
      await pg.wait_for_timeout(500)
    print('after',await ev("(()=>{const o=W.outpostEnt.o;return 'owner '+o.owner+' asb '+!!W.asb})()"))
    print('feed',await ev("S.feed?S.feed.slice(-3).map(f=>f.t||f[0]||f).join(' | '):(document.getElementById('feed')||{}).innerText.slice(0,300)"))
    print('capital not a prompt',await ev("(()=>{const t=makeDestroyer('ostrova',W.sid,{});const e=W.ents.find(x=>x.tok===t)||spawnFrigate(t,true);e.shield=0;e.hull=e.st.hull*.2;return asbTargets().filter(t=>t.k==='frigate').length})()"))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
