# usage: python3 tools/tests/colsab.py
# Walk around step 6 (8 Dec 2026): colony service doors. A colony you walk as a visitor has a service door in its Spaceport district;
# F lists the storehouse, the power plant, the treasury vault and the ground defences. Inside, the colonists' militia (more guards,
# slower to make you out). The power plant stops the works (no output, no tax); the defences' virus darkens the planet's gate; the
# vault's credits move from the owner's treasury (back again if you are caught); the storehouse's goods go to the drift. Ledger exact.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
SUM="const sum=l=>({c:Math.round(l.credits),t:Math.round(Object.values(l.tot).reduce((a,b)=>a+b,0)*100)/100});"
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
    # brokers' secret traits filter offers (secret.py tests them); off here so the kinds tested are always offered
    await ev("(()=>{if(typeof WKG==='object')WKG.on=false;return 1})()")
    await ev("(()=>{htLock=function(){};return 1})()")
    r=json.loads(await ev("(()=>{const m=ptJump('cs_door');const H=LR;const t=(CW_SITE.def.panelHtml(H,'csab')||'').replace(/<[^>]+>/g,' ');return JSON.stringify({m,panel:H&&H.panel,n:(t.match(/Go in/g)||[]).length,all:['Storehouse','Power plant','Treasury vault','Ground defences'].every(k=>t.includes(k))})})()"))
    chk('a colony you visit has a service door: F lists the storehouse, power plant, vault and ground defences',r['panel']=='csab' and r['n']==4 and r['all'],r)
    r=json.loads(await ev("(()=>{const c=cwCol(S.player),P=S.player;P.sworn=c.owner;const a=csMay(c,P);P.sworn=null;return JSON.stringify({a})})()"))
    chk('not your own side\'s colony',r['a']!='',r)
    # the power plant: charges, then the works stop
    r=json.loads(await ev("(()=>{ptJump('cs_power');const H=LR,B=H.bd,c=coById(H.mis.sab.col);lrUseS(H.st.find(s=>s.helm));for(let i=0;i<120;i++){W.t+=.05;H.site.def.bdTick(H,.05)}const set=!!(B.sab&&B.sab.set);const mil=B.foes.filter(f=>f.k!=='robot').length;bdEnd(H,'retreat');const dark=c.sabDark>S.T;const o0=c.acc.out||0,t0=c.tax;for(let i=0;i<30;i++)coTick(c);return JSON.stringify({set,dark,mil,out:(c.acc.out||0)-o0,tax:c.tax-t0,back:!!(LR&&LR.site===CW_SITE&&LR.st.find(s=>s.colDoor))})})()"))
    chk('the power plant: charges set, blown as you leave; the works stop (no output, no tax); back out at the service door',r['set'] and r['dark'] and r['out']==0 and r['tax']==0 and r['back'],r)
    chk('the militia on watch: more of them than a basic garrison\'s watch',r['mil']>=4,r)
    # the defences: a virus, the gate goes dark
    r=json.loads(await ev("(()=>{ptJump('cs_def');const H=LR,c=coById(H.mis.sab.col);const d0=pwDark(c.sid);bdGateOpen(H,'sab');const d1=pwDark(c.sid);bdEnd(H,'retreat');return JSON.stringify({d0,d1})})()"))
    chk('ground defences: the virus darkens the planet\'s gate',not r['d0'] and r['d1'],r)
    # the vault: credits from the owner's treasury; caught, they go back
    r=json.loads(await ev("(()=>{"+SUM+"const a=sum(ledger());const m=ptCsIn('cvault',ptSabAtObj);const H=LR,P=S.player,o=csPurse(coById(H.mis.sab.col)),c0=P.credits,t0=S.econ.treasury[o];bdGateOpen(H,'sab');const got=P.credits-c0,lost=t0-S.econ.treasury[o];const b=sum(ledger());H.bd.down=true;bdEnd(H,'down');const back=S.econ.treasury[o]-t0;const c=sum(ledger());return JSON.stringify({m,got,lost,back,a,b,c})})()"))
    chk('the vault: its credits move from the owner\'s treasury to you; caught, they go back; ledger exact',r['got']>0 and r['got']==r['lost'] and r['back']>=0 and r['a']==r['b'] and r['a']['c']==r['c']['c'],r)
    # the storehouse: goods to the drift, ledger exact
    r=json.loads(await ev("(()=>{"+SUM+"const c=cwCol(S.player)||ptColony();const a=sum(ledger()),m0=csStore(c);csApply('cstore',c,S.player);const b=sum(ledger());return JSON.stringify({a,b,m0,m1:csStore(c)})})()"))
    chk('the storehouse: a share of its goods to the drift (ledger exact)',r['m1']<r['m0'] and r['a']==r['b'],r)
    # the militia are slower to make you out
    r=json.loads(await ev("(()=>{ptJump('cs_run');const H=LR,B=H.bd,f=B.foes.find(f=>!f.dead&&f.k!=='robot');const s={d:6,frac:1,per:false,behind:false,near:false};const K={fov:.5,see:20,near:1.2};const a=stlFill(H,f,K,s,.1);H.mis.militia=0;const b=stlFill(H,f,K,s,.1);H.mis.militia=1;bdEnd(H,'retreat');return JSON.stringify({a,b})})()"))
    chk('the militia fill their suspicion slower than a garrison',r['a']<r['b'],r)
    # caught: the colony's cell (the user, 8 Dec 2026: "Colonies have cells"); a jailbreak through the colony's service door
    r=json.loads(await ev("(()=>{ptJump('cs_run');const H=LR,c=coById(H.mis.sab.col);H.bd.down=true;bdEnd(H,'down');const C=cellOf(S.player);const blocked=cwEnter();const jb=(S.pilots&&Object.values(S.pilots).some(Q=>(Q.asg||[]).some(a=>a.kind==='jailbreak'&&a.tgt.col===c.id)))||0;const m=cellEscape();const esc=!!(LR&&LR.mis&&LR.mis.cellEsc&&LR.dk==='col');if(LR)bdEnd(LR,'win');const out=!cellOf(S.player);return JSON.stringify({held:!!(C&&C.col===c.id),blocked,esc,out})})()"))
    chk('caught at a colony: you wake in its cell (no walking its streets); the escape is its cell block; out after',r['held'] and r['blocked']!='' and r['esc'] and r['out'],r)
    r=json.loads(await ev("(()=>{ptJump('cs_jail');const H=LR,t=(CW_SITE.def.panelHtml(H,'csab')||'');const has=/The cell block/.test(t);CW_SITE.def.panelAct(H,'jbgo','ptfriend');const inn=!!(LR&&LR.mis&&LR.mis.jail);LR.site.def.use(LR,LR.st.find(s=>s.helm));bdEnd(LR,'retreat');return JSON.stringify({has,inn,free:!S.pilots.ptfriend.cell,back:!!(LR&&LR.site===CW_SITE)})})()"))
    chk('a friend held at a colony: its service door offers the cell block; open the cells and they walk free',r['has'] and r['inn'] and r['free'] and r['back'],r)
    # jobs name colonies
    r=json.loads(await ev("(()=>{ptClear();const R=ptSabPlace();ptWalk(R.sid);const pl=vdPlace(LR),P=S.player;const g={id:'ct:t',kind:'contact',payer:'halcyon',name:'T'};const ot=wkTier;wkTier=()=>3;let n=0,col=0;try{for(let i=0;i<40;i++){S.T+=WK.per;const o=wkOffers(g,pl,P).find(x=>x.kind==='sabotage');if(o){n++;if(o.tgt.col!=null)col++}}}finally{wkTier=ot}return JSON.stringify({n,col})})()"))
    chk('sabotage jobs name colonies as well as stations',r['col']>0 and r['col']<r['n'],r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
