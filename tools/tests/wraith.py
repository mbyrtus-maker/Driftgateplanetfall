# usage: python3 tools/tests/wraith.py
# The Wraith rework (Matt, 11 Dec 2026): free at a Shipyard once unlocked; shields stay up and recharge while stealthed; the
# launcher bay (fifth weapon slot) takes a Missile launcher (6), Torpedo launcher (2) or Swarm launcher (4 pods, reload in
# flight); a new kind of launcher starts empty; torpedoes fire from it; the Swarm launcher fits nowhere else; the ledger stays exact.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:500] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{window.give=(k,n)=>devLedger(()=>inv.add(S.player.vault,k,n||1));window.FC={storageName:'Vault',get storage(){return S.player.vault}};return 1})()")
    r=json.loads(await ev("""(()=>{const P=S.player;P.lvl=10;P.wraith=1;if(typeof wraithOK==='function')wraithOK=()=>true;const c0=P.credits;if(!P.docked)return JSON.stringify({err:'not docked'});dockAction('hull','wraith');const F=fitOf(P);magTick(P,.1);
      return JSON.stringify({cls:P.cls,paid:c0-P.credits,err:dockErr.slice(0,90),w:F.w,cap:pRack(P),rack:P.rack,swarm:swarmCap(P)})})()"""))
    chk('the Wraith is free at the Shipyard at Legend 10; its launcher bay is a fifth weapon slot and the old missile launcher moves into it (6 missiles, no swarm pods)',
        r.get('cls')=='wraith' and r['paid']<=0 and len(r['w'])==5 and r['w'][4]=='missile' and r['cap']==6 and r['swarm']==0,r)
    r=json.loads(await ev("JSON.stringify({gunInBay:wpnOK('wraith','gun',4),mslIn0:wpnOK('wraith','missile',0),torpInBay:wpnOK('wraith','torpedo',4),swInBay:wpnOK('wraith','swarm',4),swOnFighter:wpnOK('interceptor','swarm',2),swOnHeavy:wpnOK('heavy','swarm',3),bomberTorp:wpnOK('bomber','torpedo',0)})"))
    chk('the bay takes only launchers (missile, torpedo, swarm); the other four slots take no launcher; no other hull takes a Swarm launcher; bombers unchanged',
        not r['gunInBay'] and not r['mslIn0'] and r['torpInBay'] and r['swInBay'] and not r['swOnFighter'] and not r['swOnHeavy'] and r['bomberTorp'],r)
    r=json.loads(await ev("""(()=>{const P=S.player;give('pt_torp');P.rack=6;const m=fitDo(FC,P,'w:4:pt_torp');const q=rearmQuote(P);const c0=P.credits;const rr=rearmDo({wallet:'neutral'},P);
      return JSON.stringify({m,cap:pRack(P),quote:q.rack,cr:q.cr.rack,rr,paid:c0-P.credits,rack:P.rack,vault:P.vault.pt_msl||0})})()"""))
    chk('a Torpedo launcher in the bay: 2 torpedoes, the bay starts empty (6 missiles do not become torpedoes), rearmed at torpedo prices; the missile launcher goes to the vault',
        r['cap']==2 and r['quote']==2 and r['cr']==180 and r['rack']==2 and r['paid']==180 and r['vault']>=1 and 'starts empty' in r['m'],r)
    r=json.loads(await ev("""(()=>{undock();const P=S.player,e=W.player;e.boot=0;e.stealth=false;const T=W.ents.find(o=>o.type==='ship'&&o.alive&&o!==e);if(!T)return JSON.stringify({err:'no ship'});
      W.lock={p:1,locked:true,ref:T};W.mslCd=0;const n=W.missiles.length;fireMissile();const m=W.missiles[n];const out={kind:m&&m.kind,rack:P.rack,torpFlag:!!CLASSES.wraith.torp};if(m)W.missiles.splice(n,1);return JSON.stringify(out)})()"""))
    chk('the Wraith fires a torpedo from the bay (rack 2 to 1); the class itself is not left marked as a torpedo hull',r.get('kind')=='torpedo' and r['rack']==1 and not r['torpFlag'],r)
    r=json.loads(await ev("""(()=>{const P=S.player;give('pt_swarm');const m=fitDo(FC,P,'w:4:pt_swarm');const a={m,cap:swarmCap(P),rack:pRack(P),sw0:P.swarm};magTick(P,200);magTick(P,200);a.sw=P.swarm;a.opts=typeof mslOpts==='function'?mslOpts(P):null;return JSON.stringify(a)})()"""))
    chk('a Swarm launcher in the bay: 4 swarm pods, no rack, reloading in flight',r['cap']==4 and r['rack']==0 and r['sw0']==0 and r['sw']==4 and r['opts'] in (None,['swarm']),r)
    r=json.loads(await ev("""(()=>{const P=S.player;give('pt_msl');fitDo(FC,P,'w:4:pt_msl');const a={cap:pRack(P),sw:swarmCap(P),swarmLeft:P.swarm};P.swarm=3;let said='';const f=flash;flash=t=>{said=t};try{fireSwarm()}finally{flash=f}a.said=said;a.after=P.swarm;return JSON.stringify(a)})()"""))
    chk('back to missiles: 6 rack, no swarm pods, and the swarm key refuses',r['cap']==6 and r['sw']==0 and r['after']==3 and 'No swarm launcher' in r['said'],r)
    # ---- shields in stealth
    r=json.loads(await ev("""(()=>{const e=W.player;e.boot=0;e.stealth=false;e.lastHit=-99;e.shield=e.st.sCap*.5;const s0=e.shield;stealthOn();return JSON.stringify({on:!!e.stealth,s0,s1:e.shield,cap:e.st.sCap})})()"""))
    chk('stealth on: the Wraith keeps its shield charge',r['on'] and abs(r['s1']-r['s0'])<1e-6 and r['s0']>0,r)
    await pg.wait_for_timeout(2500)
    r=json.loads(await ev("""(()=>{const e=W.player;const a={on:!!e.stealth,s:e.shield,half:e.st.sCap*.5};stealthOff(false);a.after=e.shield;a.boot=e.boot>W.t;return JSON.stringify(a)})()"""))
    chk('hidden, its shields keep recharging; powering up keeps the charge and reboots the weapons',r['on'] and r['s']>r['half'] and r['after']>=r['s']-1e-6 and r['boot'],r)
    r=await ev("(()=>{const sc=[];return $('hud')&&W.player?'ok':'no hud'})()")
    chk('ledger exact',(await ev(LED))=='exact',await ev(LED))
    chk('no page errors',not errs,errs[:4])
    await b.close()
  print('FAILS: '+', '.join(fails) if fails else 'ALL OK')
asyncio.run(main())
