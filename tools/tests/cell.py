# usage: python3 tools/tests/cell.py
# Walk around step 6, stage 4: capture, the cell, escape and jailbreak (7 Dec 2026). Caught on a sabotage run: a cell at that
# station, the gear you carried taken (gone from what you own; on the black market to buy back), supplies carried in gone, the ship
# impounded; pay the ransom to the captor, wait (released later with a standing loss), or escape (a short cell-block run with a
# sidearm, no drone); a jailbreak (another pilot held there): the service door offers the cell block, open it and they walk free.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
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
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};PLT.noDoor=1;return 1})()")
    # caught on a real run
    r=json.loads(await ev("""(()=>{ptJump('sab_run');const H=LR,F=bdFoot(),P=S.player;F.own.w.carbine=1;const sid=H.mis.sab.sid,c0=P.credits,stock0=Object.assign({},F.stock);const kit=H.bd&&H.bd.kit0?Object.assign({},H.bd.kit0):{};bdHurtMe(H,9999);bdEnd(H,'down');
      const el=document.getElementById('stlCell');return JSON.stringify({cell:!!P.cell&&P.cell.sid===sid,paid:c0-P.credits,carbine:!!F.own.w.carbine,seized:(P.seized||[]).map(x=>x.key),page:el&&el.style.display,med0:stock0.medkit|0,med1:F.stock.medkit|0,kit:kit.medkit|0})})()"""))
    chk('caught on a run: a cell at that station (no ransom taken yet), the carbine you carried seized, the supplies you carried in gone, the cell page up',r['cell'] and r['paid']==0 and not r['carbine'] and 'w:carbine' in r['seized'] and r['page']=='flex' and r['med1']==max(0,r['med0']-r['kit']),r)
    r=json.loads(await ev("(()=>{const d0=S.player.docked;undock();return JSON.stringify({docked:S.player.docked===d0,walk:drEnter()})})()"))
    chk('the ship impounded: no undocking, no walking the station',r['docked'] and 'cell' in r['walk'],r)
    # the black market: buy it back
    r=json.loads(await ev("""(()=>{ptCash(20000);const P=S.player;P.cell=null;ptJump('back');const pl=vdPlace(LR),v=vdVendors(pl).find(v=>v.kind==='black');const it=vdStock(pl,v).find(x=>x.key==='w:carbine'&&x.seized);if(!it)return JSON.stringify({none:1});const r=vdBuy([pl.k,v.i,'w:carbine'].join('|'));return JSON.stringify({r,own:!!bdFoot().own.w.carbine,left:(P.seized||[]).some(x=>x.key==='w:carbine')})})()"""))
    chk('your seized gear turns up at the back-room dealer; buying it back makes it yours again',r.get('own') and not r.get('left') and str(r.get('r','')).startswith('✓'),r)
    # pay
    r=json.loads(await ev("(()=>{const m=ptJump('cell'),P=S.player,o=P.cell.owner,t0=S.econ.treasury[o],c0=P.credits;cellRansom(P);return JSON.stringify({free:!P.cell,paid:c0-P.credits,to:S.econ.treasury[o]-t0})})()"))
    chk('pay the ransom: it goes to the captor\'s treasury and you walk out',r['free'] and r['paid']>0 and r['paid']==r['to'],r)
    # wait
    r=json.loads(await ev("(()=>{ptJump('cell');const P=S.player,o=P.cell.owner,s0=standOf(o,P);P.cell.until=S.T-1;strategicTick();return JSON.stringify({free:!P.cell,stand:+(standOf(o,P)-s0).toFixed(1),o})})()"))
    chk('wait: released when the time is up, with standing lost with the captor',r['free'] and (r['stand']<0 or r['o'] not in('halcyon','varkesh','ostrova','neutral')),r)
    # escape
    r=json.loads(await ev("(()=>{ptJump('cell');const P=S.player,o=P.cell.owner,h0=heatOf(o,P);const m=cellEscape();const H=LR;const kit={wpn:H.bd.wpn,drone:!!H.bd.drone,util:H.bd.util.length};for(const f of H.bd.foes)f.off=true;lrUseS(H.st.find(s=>s.helm));return JSON.stringify({m,kit,free:!P.cell,heat:+(heatOf(o,P)-h0).toFixed(1)})})()"))
    chk('escape: the cell block with a lifted sidearm and nothing else; out the far end, free, with more heat',r['m']=='' and r['kit']['wpn']=='pistols' and not r['kit']['drone'] and r['kit']['util']==0 and r['free'] and r['heat']>0,r)
    r=json.loads(await ev("(()=>{ptJump('cell');const P=S.player,u0=P.cell.until;cellEscape();const H=LR;bdHurtMe(H,9999);bdEnd(H,'down');return JSON.stringify({held:!!P.cell,longer:P.cell&&P.cell.until>u0})})()"))
    chk('caught escaping: back in the cell, held longer',r['held'] and r['longer'],r)
    await ev("(()=>{S.player.cell=null;return 1})()")
    # jailbreak
    await ev("ptJump('jail')");await pg.wait_for_timeout(600)
    r=json.loads(await ev("(()=>{const t=document.getElementById('lrMenu').innerText;const r=cellJail(LR.R,'ptfriend');const L=LR;for(const f of L.bd.foes)f.off=true;lrUseS(L.st.find(s=>s.helm));lrUseS(L.st.find(s=>s.retreat));return JSON.stringify({door:/cell block/i.test(t),r,free:!S.pilots.ptfriend.cell})})()"))
    chk('a jailbreak: the service door offers the cell block where a friend is held; open the cells and they walk free',r['door'] and r['r']=='' and r['free'],r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
