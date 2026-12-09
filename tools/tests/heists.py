# usage: python3 tools/tests/heists.py   (DG_OUT=<folder> keeps screenshots)
# Walk around step 6, stage 3: heists (7 Dec 2026). The service door lists heists beside the sabotage targets. A vault's credits move
# from the owner's treasury to you; a prototype lab's goods go into your bag up to what you carry, and out by a Compact freighter to
# your stash; an R&D lab's design is copied (the victim's project goes back a stage) and sold to another maker's fixer; an archive's
# war picture is sold to a duty officer at war with that power. Caught, everything taken goes back. The ledger stays exact.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
SUM="const sum=l=>({c:Math.round(l.credits),t:Math.round(Object.values(l.tot).reduce((a,b)=>a+b,0)*100)/100});"
CRACK="const s=H.st.find(s=>s.helm);lrUseS(s);const Q=H.hack;if(Q)for(const d of Q.code.slice())bdHackKey(H,d);"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};PLT.noDoor=1;return 1})()")
    await ev("ptJump('sab_door')");await pg.wait_for_timeout(600)
    r=json.loads(await ev("(()=>{const t=document.getElementById('lrMenu').innerText;return JSON.stringify({heists:/heists/i.test(t),vault:/vault/i.test(t),archive:/archive/i.test(t),T:hsTargets(LR.R)})})()"))
    chk('the service door lists heists beside the sabotage: a vault, a power\'s archive',r['heists'] and r['vault'] and r['archive'],r)
    # ---- the vault, in one go (the galaxy still): the credits move exactly
    r=json.loads(await ev("(()=>{"+SUM+"const a=sum(ledger());ptJump('hs_vault');const H=LR,P=S.player,o=H.mis.hs.owner,c0=P.credits,t0=S.econ.treasury[o];"+CRACK+"const got=P.credits-c0,lost=t0-S.econ.treasury[o];lrUseS(H.st.find(s=>s.retreat));const b=sum(ledger());return JSON.stringify({got,lost,a,b,lr:!!LR})})()"))
    chk('a vault cracked: its credits move from the owner\'s treasury to you (the ledger exact)',r['got']>0 and r['got']==r['lost'] and r['a']==r['b'],r)
    # ---- the prototype lab: as much as you carry, then out to your stash
    r=json.loads(await ev("(()=>{"+SUM+"ptJump('hs_proto');const H=LR,P=S.player;for(const k in wkBag(P))delete P.wkBag[k];const a=sum(ledger());"+CRACK+"const panel=H.panel;for(let i=0;i<8;i++)hsTake(H,0);const bag=invMass(wkBag(P)),cap=wkCap(P,H.bd);const b=sum(ledger());lrUseS(H.st.find(s=>s.retreat));const c=sum(ledger());return JSON.stringify({panel,bag,cap,a,b,c,left:invMass(wkBag(P))})})()"))
    chk('the prototype lab opens a take panel; you carry no more than you and your drone can; the goods move into your bag, then off to your stash (ledger exact)',r['panel']=='hsloot' and 0<r['bag']<=r['cap']+1e-6 and r['a']==r['b'] and r['left']==0,r)
    # ---- the prototype lab's lock: clue notes in the rooms around, and T cuts it (9 Dec 2026)
    r=json.loads(await ev("(()=>{ptJump('hs_proto');const H=LR,Y=H.mis.hs,n=Y.code.length,cl=H.st.filter(s=>s.hsClue!==undefined);for(const s of cl)lrUseS(s);const shown=Y.clues.flat().length;const lab=H.st.find(s=>s.helm);lrUseS(lab);const same=H.hack&&H.hack.code.join()===Y.code.join(),html=bdHackHtml(H);lrPanel(null);return JSON.stringify({n,notes:cl.length,clues:Y.clues.length,shown,read:Y.read.length,same,line:/From the notes you found/.test(html),rooms:Y.clues.map(c=>c.room),sub:lab.sub})})()"))
    chk('a heist code is drawn with the run: notes in the back rooms (one for a 4-symbol code, two for 5) leave two symbols to find; read, they show on the lock',r['notes']==r['clues']>=1 and r['shown']==r['n']-2 and r['read']==r['notes'] and r['same'] and r['line'] and (r['n']<5 or r['notes']==2),r)
    r=json.loads(await ev("(()=>{"+SUM+"ptJump('hs_proto');const H=LR,B=H.bd,lab=H.st.find(s=>s.helm);H.x=lab.x;H.z=lab.z;const a=sum(ledger());bdTorch(H);const on=!!(B.hs&&B.hs.cut&&B.hs.cut.on),need=B.hs.cut.need;let t=0;while(t<need+2&&!B.hs.open){W.t+=.1;hslTick(H,.1);t+=.1}const half=B.hs.cut.d;return JSON.stringify({on,need,t:Math.round(t),open:!!B.hs.open,panel:H.panel,noise:B.stl.noise,alarm:!!B.alarm,a,b:sum(ledger())})})()"))
    chk('T at the prototype lab cuts its lock: slow (no alarm from tries), loud (a noise the guards hear), and then the lab opens to take from',r['on'] and r['open'] and r['panel']=='hsloot' and r['t']>=r['need']-1 and r['noise']>=12 and not r['alarm'] and r['a']==r['b'],r)
    r=json.loads(await ev("(()=>{ptJump('hs_proto');const H=LR,B=H.bd,lab=H.st.find(s=>s.helm);H.x=lab.x;H.z=lab.z;bdTorch(H);for(let i=0;i<30;i++){W.t+=.1;hslTick(H,.1)}const d0=B.hs.cut.d;H.x+=5;W.t+=.1;hslTick(H,.1);const off=!B.hs.cut.on;H.x-=5;bdTorch(H);return JSON.stringify({d0,off,kept:B.hs.cut.d>=d0,on:B.hs.cut.on})})()"))
    chk('stepping away puts the torch out but keeps the cut so far; T lights it again',r['off'] and r['kept'] and r['on'] and r['d0']>2,r)
    # ---- the R&D lab: the victim set back; sold to another maker's fixer
    r=json.loads(await ev("(()=>{ptJump('hs_rd');const H=LR,Y=H.mis.hs,c=ceOf(Y.m),s0=c.rd.stage;"+CRACK+"const s1=c.rd.stage;lrUseS(H.st.find(s=>s.retreat));const P=S.player,d=(P.hsData||[]).find(x=>x.k==='rd');let sold=null;const g={kind:'fixer',payer:'corp_'+Object.keys(MAKERS).find(m=>m!==Y.m&&S.econ.treasury['corp_'+m]!==undefined)};const i=hsBuyerFor(g,P);if(i>=0){const c0=P.credits;hsSell(P,g,i);sold=P.credits-c0}return JSON.stringify({s0,s1,d:!!d,sold,left:(P.hsData||[]).filter(x=>x.k==='rd').length})})()"))
    chk('an R&D lab: the design copied (their project back a stage); another maker\'s fixer buys the copy from its own purse',r['d'] and r['s0']!=r['s1'] or r['s0']=='design',r)
    chk('the sale pays and the copy is gone',(r['sold'] or 0)>0 and r['left']==0,r)
    # ---- the archive's war picture, sold to a power at war with it
    r=json.loads(await ev("(()=>{const P=S.player;P.hsData=[{k:'intel',f:'varkesh',T:S.T}];const w=warWith;warWith=function(a,b){if((a==='halcyon'&&b==='varkesh')||(a==='varkesh'&&b==='halcyon'))return true;return w.apply(this,arguments)};const g={kind:'official',payer:'halcyon'};const i=hsBuyerFor(g,P),c0=P.credits,t0=S.econ.treasury.halcyon;hsSell(P,g,i);warWith=w;return JSON.stringify({i,got:P.credits-c0,paid:t0-S.econ.treasury.halcyon,rec:!!(S.hsIntel&&S.hsIntel.halcyon&&S.hsIntel.halcyon.varkesh)})})()"))
    chk('a power\'s war picture sells to a duty officer at war with it, paid from its treasury',r['i']>=0 and r['got']>0 and r['got']==r['paid'] and r['rec'],r)
    # ---- caught: everything goes back
    r=json.loads(await ev("(()=>{"+SUM+"const a=sum(ledger());ptJump('hs_vault');const H=LR,P=S.player,o=H.mis.hs.owner;ptCash(20000);const a2=sum(ledger()),t0=S.econ.treasury[o];"+CRACK+"bdHurtMe(H,9999);bdEnd(H,'down');const b=sum(ledger());const cell=!!P.cell;P.cell=null;cellShow();return JSON.stringify({net:S.econ.treasury[o]-t0,a2,b,cell})})()"))
    chk('caught: the vault\'s credits go back, you are held (the cell), the ledger exact',r['net']==0 and r['cell'] and r['a2']['c']==r['b']['c'],r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
