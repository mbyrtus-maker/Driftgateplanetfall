# Maker shares and no brand parts, through the real galaxy server (pkit.py; Matt, 12 Dec 2026; src/persist/1151_nobrand.js,
# src/persist/1154_shares.js): a guest buys maker shares from Company → Shares, earns dividends when the maker pays out, sells
# them back, the 49-share cap, a failure leaving them worthless, companies holding no shares, brand R&D and brand building
# refused, and an old galaxy's brand parts turned into standard parts with the ledger exact.
#   python3 tools/tests/persist_shares.py     (build the persistent copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OPEN="(()=>{const el=$('company');el.hidden=false;coClick('sec','products');return 1})()"
def CLICK(act,arg):return "(()=>{const b=[...document.querySelectorAll('#company [data-co=\""+act+"\"]')].find(x=>x.dataset.arg==="+json.dumps(arg)+");if(!b||b.disabled)return 'nobutton';b.click();return 'ok'})()"
LED="(()=>{const L=ledger();return JSON.stringify({c:Math.round(L.credits),t:RAWS.map(e=>Math.round(L.tot[e]*1000)/1000)})})()"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def settle(ms=2500):await K.wait(ms)
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  # the makers are valued (an hour's books) and the guest has money
  r=await HJ("""(()=>{runAs('clipid1',()=>devLedger(()=>{S.player.credits+=400000}));ceHour();const m=Object.keys(MAKERS).find(m=>ceAlive(m)&&ceOf(m).px>0);return JSON.stringify({m,px:m&&ceOf(m).px,cr:S.pilots.clipid1.credits})})()""")
  m=r['m'];K.check('a maker has a share price after its first hour',m and r['px']>0,r)
  await settle(5000)
  g=json.loads(await K.G(OPEN+";JSON.stringify({tabs:[...document.querySelectorAll('#coTabs button')].map(b=>b.textContent),body:$('coBody').innerText})"))
  K.check('the Company screen has a Shares section instead of Products','Shares' in g['tabs'] and 'Products' not in g['tabs'],g['tabs'])
  K.check('Shares lists the makers with Buy buttons','dividend' in g['body'].lower() and await K.G("$('coBody').querySelectorAll('[data-co=shbuy]').length")>10,g['body'][:400])
  # buy 5
  L0=await K.Hh(LED);c0=await K.Hh("S.pilots.clipid1.credits");px=await K.Hh(f"shBuyPx('{m}')")
  K.check('Buy 5 button',await K.G(CLICK('shbuy',m+':5'))=='ok','')
  await settle()
  h=await HJ(f"JSON.stringify({{p:ceOf('{m}').sh.p,w:ceOf('{m}').sh.w,c:S.pilots.clipid1.credits}})")
  K.check('the server records 5 shares for the guest',h['p'].get('clipid1')==5,h)
  K.check('the guest paid 5 times the buying price',c0-h['c']==5*px,[c0,h['c'],px])
  K.check('the home and the Compact hold the rest',sum(h['w'].values())==95,h['w'])
  r=await HJ(f"(()=>{{const a={LED};const m1=runAs('clipid1',()=>shBuy({{P:S.player}},'{m}',3));const b={LED};const m2=runAs('clipid1',()=>shSell({{P:S.player}},'{m}',3));const c={LED};return JSON.stringify({{m1,m2,buy:a===b,sell:b===c}})}})()")
  K.check('buying and selling keep the ledger exact (credits and goods, checked in one step on the server)',r['buy'] and r['sell'] and r['m1'].startswith('✓') and r['m2'].startswith('✓'),r)
  K.check('the guest sees the server\'s answer','Bought 5 shares' in await K.G("coErr"),await K.G("coErr"))
  # a profitable hour: the dividend is shared out
  r=await HJ(f"""(()=>{{const c=ceOf('{m}');c.mar=(c.mar||0)+20000;c.up=0;c.str=0;const d0=c.div,c0=S.pilots.clipid1.credits,L0={LED};ceHour();const d=c.div-d0;return JSON.stringify({{d,got:S.pilots.clipid1.credits-c0,sh:S.pilots.clipid1.shDiv||0,same:{LED}===L0,last:c.lastDiv}})}})()""")
  K.check('the maker paid a dividend',r['d']>0,r)
  K.check('the guest got a twentieth of it (5 of 100 shares)',abs(r['got']-r['d']*5//100)<=1 and r['got']>0,r)
  K.check('dividends keep the ledger exact',r['same'],r)
  await settle(4000)
  g=await K.G(OPEN+";$('coBody').innerText")
  K.check('the Shares screen shows the dividends received','Dividends received' in g and str(r['sh']) in g.replace(',',''),g[:300])
  # the cap: 49 shares for pilots and companies
  await K.G(f"(()=>{{coClick('shbuy','{m}:60');return 1}})()");await settle()
  K.check('a pilot can hold at most 49 of a maker\'s shares',await K.Hh(f"ceOf('{m}').sh.p.clipid1")==49,await K.Hh(f"JSON.stringify(ceOf('{m}').sh)"))
  await K.G(f"(()=>{{coClick('shbuy','{m}:1');return 1}})()");await settle()
  K.check('a 50th is refused','49' in await K.G("coErr"),await K.G("coErr"))
  # sell them back
  L0=await K.Hh(LED);c0=await K.Hh("S.pilots.clipid1.credits");sp=await K.Hh(f"shSellPx('{m}')")
  await K.G(OPEN);await settle(1500)
  K.check('Sell all button',await K.G(CLICK('shsell',m+':all'))=='ok','')
  await settle()
  h=await HJ(f"JSON.stringify({{p:ceOf('{m}').sh.p,c:S.pilots.clipid1.credits}})")
  K.check('selling returns the shares and pays the selling price',not h['p'].get('clipid1') and h['c']-c0==49*sp,[h,c0,sp])
  # a failed maker's shares are worthless; the next company has fresh shares
  await K.G(f"(()=>{{coClick('shbuy','{m}:2');return 1}})()");await settle()
  r=await HJ(f"(()=>{{const had=ceOf('{m}').sh.p.clipid1;ceFail('{m}','broke');const c=ceOf('{m}');const a=shMine('{m}','clipid1');S.econ.treasury[ceHomeWallet('{m}')]=(S.econ.treasury[ceHomeWallet('{m}')]||0);c.reborn=0;try{{ceReborn('{m}')}}catch(e){{}}return JSON.stringify({{had,after:a,gen:c.gen,dead:c.dead,next:shMine('{m}','clipid1'),w:shOf('{m}').w}})}})()")
  K.check('a failure leaves the shares worthless',r['had']==2 and r['after']==0,r)
  K.check('a reborn company starts with fresh shares held by its home and the Compact',r['dead'] or (r['next']==0 and sum(r['w'].values())==100),r)
  # a liquidation pays the holders their part
  r=await HJ("""(()=>{const L=Object.keys(MAKERS).filter(x=>ceAlive(x)&&ceOf(x).px>0);const m=L[0];runAs('clipid1',()=>shBuy({P:S.player},m,10));const c0=S.pilots.clipid1.credits,t=ceT(m),L0=(()=>{const L=ledger();return Math.round(L.credits)})();
    for(const x of L)ceOf(x).vals=5;const c=ceOf(m);c.px=1;c.floorH=2;ceFloor();return JSON.stringify({m,t,dead:!!c.dead,got:S.pilots.clipid1.credits-c0,same:Math.round(ledger().credits)===L0})})()""")
  K.check('a liquidated maker pays its pilot shareholders their part',r['dead'] and abs(r['got']-r['t']*10//100)<=1,r)
  K.check('the liquidation keeps the credits exact',r['same'],r)
  # companies hold no shares (Matt, 23 Dec 2026): the Innovator no longer invests the treasury (src/persist/1961_ovshares.js)
  r=await HJ("""(()=>{const P=S.pilots.clipid1;let m0='';for(const h of [200,230,260,290,320,170,140,110,80,50,20,350]){m0=runAs('clipid1',()=>coSave(S.player,'name=Clie%20Shares;logo=0;design=1;hue='+h));if(coFunded(P))break}
    const w=coWal(P);const L=Object.keys(MAKERS).filter(x=>ceAlive(x)&&ceOf(x).px>0);const m=L[0],c=ceOf(m);c.pxH=[100,100,100,100,100,100,100,200];c.lastDiv=50;c.str=0;c.floorH=0;
    P.ov={floor:0,log:[],plateT:{},crew0:{}};P.ovs={name:'T',trait:'Innovator'};const t0=S.econ.treasury[w];shOverseer(P);const n=shCo(m,w);const t1=S.econ.treasury[w];
    c.str=1;shOverseer(P);return JSON.stringify({f:coFunded(P),n,paid:t0-t1,after:shCo(m,w),log:P.ov.log.map(x=>x.msg)})})()""")
  K.check('the Innovator overseer no longer buys shares with the company treasury',r['f'] and r['n']==0 and r['paid']==0,r)
  K.check('the company holds none',r['after']==0,r)
  # brand parts are gone: R&D, brand saves and branded building are refused; the Fab has no Your brand
  await K.G("(()=>{netSend({t:'act',act:'brrd',arg:'gun'});return 1})()");await settle()
  K.check('brand R&D is refused','brands are gone' in await K.G("dockErr+' '+coErr"),await K.G("dockErr+' '+coErr"))
  K.check('the workshop offers no Your brand',await K.Hh("brFabOn({baseOwner:1},S.pilots.clipid1)")==False,'')
  K.check('Innovator\'s description is about shares','shares' in await K.Hh("OV_TXT.Innovator"),'')
  K.check('Act IV has a shares step',await K.Hh("ACTS.find(a=>a.n===4).steps.some(x=>x[0]==='iv_share')")==True,'')
  # an old galaxy's brand parts become standard parts, the ledger exact
  r=await HJ("""(()=>{const P=S.pilots.clipid1;const R=Object.values(S.stations).find(R=>R&&R.stock);const N=0;S.brands=S.brands||{};S.brands[0]=S.brands[0]||{name:'X',pts:{}};
    const ids=['bp0_gun','bp0_laser','sy_bp0_engine','sy_bp0_engine_g3','bp0_gun_g3','bp0_dronec'].filter(k=>ITEMS[k]);
    devLedger(()=>{for(const k of ids)inv.add(R.stock,k,2);inv.add(P.cargo,'bp0_cargo',1);R.sell=R.sell||{};R.sell.bp0_gun=3});(P.sysm=P.sysm||{}).engine='bp0';
    const L0=ledger();S.nbDone=0;nbMigrate();const L1=ledger();const left=JSON.stringify(S).match(/"(sy_)?bp\\d+_[a-z_0-9]*"/g);
    return JSON.stringify({ids,tw:ids.map(k=>[k,nbTwin(k)]),left,same:RAWS.every(e=>Math.abs(L0.tot[e]-L1.tot[e])<1e-6)&&Math.round(L0.credits)===Math.round(L1.credits),mark:P.sysm.engine||null})})()""")
  K.check('brand parts and systems have standard twins (a graded brand part, which has none, goes back to its recipe)',all(t for k,t in r['tw'] if not k.startswith('bp0_gun_g')),r['tw'])
  K.check('no brand part is left anywhere in the galaxy',not r['left'],r['left'])
  K.check('the change keeps the ledger exact',r['same'],r)
  K.check('a fitted brand system is standard again',r['mark'] is None,r)
  # Legend level 9 pays 100,000 cr from the Compact, once (Matt, 12 Dec 2026)
  r=await HJ("""(()=>{const P=S.pilots.clipid1;const o=legLvOf;legLvOf=Q=>Q===P?9:o(Q);const c0=P.credits,n0=S.econ.treasury.neutral,L0=Math.round(ledger().credits);const n1=n0;
    legpCash(P);const a=P.credits-c0;legpCash(P);const b=P.credits-c0;legLvOf=o;return JSON.stringify({a,b,comp:n1-S.econ.treasury.neutral,due:P.legCash,txt:(LEGB_PERKS.find(x=>x&&x.k==='rp4')||{}).name,n0})})()""")
  K.check('level 9 pays 100,000 cr once, made from nothing (the Compact untouched)',r['a']==100000 and r['b']==100000 and r['comp']==0 and '100,000' in r['txt'],r)
  await K.G("(()=>{$('company').hidden=true;return 1})()")
pkit_run(body)
