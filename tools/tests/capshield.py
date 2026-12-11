# Planetfall (11 Dec 2026): the capital shield upgrades. A Shield capacitor bank (Kryon) gives +35% shield capacity, a Shield
# recharger (Nitrel) recharges 60% faster and starts 1.5 s after a hit; a ship carries one or the other; the cost scales by
# hull like flak; the fit survives leaving view; the powers fit them at their yards; the ledger stays exact.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def check(name,ok,info=''):
  print(('PASS ' if ok else 'FAIL ')+name,info)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    r=json.loads(await ev("""(()=>{const P=S.player;const ids=SECTOR_DEFS.map(d=>d.id),sid=FAC_HOME('halcyon');exitSector();P.sector=sid;P.docked=null;enterSector(sid);
      for(const e of W.ents.slice())if(e.type==='ship'&&!e.isPlayer&&e.alive&&hostile('halcyon',e.side))despawn(e);W.player.x=6000;W.player.y=3000;W.player.z=6000;window._SID=sid;
      let c=null,d=null,es=null;devLedger(()=>{c=makeCarrier('player',sid,{},null,true);es=makeEscort('player',sid,{});d=makeDestroyer('player',sid,{})});for(const t of [c,d,es])t.dummy=true;window._C=c;window._D=d;window._E=es;strategicTick();
      const g={};for(const k of ['kr','nt','lattice','plate','coil','wire'])g[k]=200;devLedger(()=>{for(const k in g)inv.add(P.cargo,k,g[k])});
      const C=carEnt(c),D=carEnt(d),E=carEnt(es);return JSON.stringify({c:C&&C.st.sCap,d:D&&D.st.sCap,e:E&&E.st.sCap,costC:cupCost('shc',P.cargo,c),costE:cupCost('shr',P.cargo,es)})})()"""))
    print('base',r);base=r
    check('cost scales by hull',r['costC']=={'kr':60,'lattice':8,'plate':40} and r['costE']=={'nt':40,'coil':12,'wire':20},r)
    # fit through the dock action, as a pilot would; dummy capitals reset their shield every frame, so make them real
    r=json.loads(await ev("""(()=>{const P=S.player,c=window._C,d=window._D,es=window._E;for(const t of [c,d,es])t.dummy=false;const k0=P.cargo.kr;
      dockAction('capup',c.id+':shc');const m1=dockErr;dockAction('capup',c.id+':shr');const m2=dockErr;dockAction('capup',es.id+':shr');dockAction('capup',d.id+':shc');
      const C=carEnt(c),D=carEnt(d),E=carEnt(es);return JSON.stringify({m1,m2,c:C.st.sCap,d:D.st.sCap,eDelay:E.st.shDelay,krUsed:k0-P.cargo.kr,up:[c.up,d.up,es.up],pm:pmul(es,'shd')/1})})()"""))
    print('fitted',r)
    check('capacitor +35% on the carrier',abs(r['c']-base['c']*1.35)<1,r['c'])
    check('capacitor +35% on the destroyer',abs(r['d']-base['d']*1.35)<1,r['d'])
    check('one shield upgrade per ship',not r['up'][0].get('shr') and 'one shield upgrade' in r['m2'],r['m2'])
    check('recharger: 1.5 s wait',r['eDelay']==1.5)
    check('Kryon taken',r['krUsed']==60+45,r['krUsed'])
    print('ledger',await ev(LED));check('ledger exact after fit',(await ev(LED))=='exact')
    # recharge: empty the escort's shields and time it against a plain escort
    r=json.loads(await ev("""(()=>{let p=null;devLedger(()=>{p=makeEscort('player',window._SID,{})});window._P=p;strategicTick();const E=carEnt(window._E),Q=carEnt(p);for(const x of [E,Q]){x.shield=0;x.lastHit=W.t-3}return JSON.stringify({a:E.st.sCap,b:Q.st.sCap})})()"""))
    await pg.wait_for_timeout(5000)
    r=json.loads(await ev("""(()=>{const E=carEnt(window._E),Q=carEnt(window._P);return JSON.stringify({fit:E.shield/E.st.sCap,plain:Q.shield/Q.st.sCap})})()"""))
    print('recharge after 5 s',r);check('recharger ~1.6x faster',r['plain']>0 and 1.4<r['fit']/r['plain']<1.8,r)
    # out of view and back: the fit stays
    r=json.loads(await ev("""(()=>{const c=window._C;carEnt(c).shield=1e9;const sid=window._SID,oth=NEIGH[sid][0];exitSector();S.player.sector=oth;enterSector(oth);const sh=c.shield;exitSector();S.player.sector=sid;enterSector(sid);strategicTick();const C=carEnt(c);return JSON.stringify({sCap:C&&C.st.sCap,sh:C&&C.shield,tokSh:sh})})()"""))
    print('back in view',r);check('fit kept out of view',abs(r['sCap']-base['c']*1.35)<1 and r['sh']>base['c'],r)
    # the powers fit them at their yards
    r=json.loads(await ev("""(()=>{let c=null,e=null;const y=capBase({side:'varkesh'});devLedger(()=>{c=makeCarrier('varkesh',y,{},null,true);e=makeEscort('varkesh',y,{})});c.up={jump:1,flak:1};e.up={jump:1,flak:1};const st=S.econ.stock.varkesh;
      devLedger(()=>{for(const k of ['kr','nt','lattice','plate','coil','wire'])inv.add(st,k,300)});for(let i=0;i<3;i++)cupAiTick();return JSON.stringify({c:c.up,e:e.up})})()"""))
    print('powers',r);check('power carrier takes the capacitor',r['c'].get('shc')==1 and not r['c'].get('shr'));check('power escort takes the recharger',r['e'].get('shr')==1 and not r['e'].get('shc'))
    # out of sight: hunter groups read the +SC / +SR live tables, duels and guns the measured share
    r=json.loads(await ev("""(()=>{const sig=['E','D','C'];const ok=sig.every(k=>LH[k+'+SC']&&LH[k+'+SR']&&LH[k+'+N']);let e=null;devLedger(()=>{e=makeEscort('varkesh','gs',{})});const t0=cupShTake(e);e.up={shc:1};const t1=cupShTake(e);e.up={shr:1};const t2=cupShTake(e);devLedger(()=>{S.frigates=S.frigates.filter(x=>x!==e)});return JSON.stringify({ok,t0,t1,t2})})()"""))
    print('out of sight',r);check('live tables and damage shares',r['ok'] and r['t0']==1 and r['t1']<1 and r['t2']<1,r)
    # the Overview panel lists them
    h=await ev("""(()=>{const P=S.player;if(S.player.sector!==window._SID)return 'moved';P.docked='station';openDock('home');return document.body.innerHTML})()""")
    check('Overview panel offers the shield upgrades','Shield capacitor bank' in h or 'Shield recharger' in h)
    l=await ev(LED);print('ledger',l);check('ledger exact',l=='exact')
    check('no page errors',not errs,errs[:3])
    await b.close()
  print('ALL PASS' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
