# usage: python3 tools/tests/vempty.py
# Walk-around tuning, round 1 (9 Dec 2026). The user: a cracked vault is "Empty until its next payday". A station's vault and a
# colony's treasury vault, once cracked, give nothing (the door says so, going in for it is refused) until a payday hour of that
# place begins; caught, the money goes back and the vault is full again. Also the tuned pay: sabotage jobs by the place's guard
# tier, a colony sabotage job priced for its own target, and a second copy of the same war picture to the same buyer at a quarter.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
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
    # ---- a station's vault: cracked, then empty until a payday hour begins
    r=json.loads(await ev("(()=>{ptJump('hs_vault');const H=LR,sid=H.mis.hs.sid,R=S.stations[sid],P=S.player,c0=P.credits;"+CRACK+"const got=P.credits-c0;lrUseS(H.st.find(s=>s.retreat));const cut=hsVaultCut(R),again=hsEnter(R,'vault');"
      "let h=Math.floor(S.T/MOR.pay.per)+1;while(!vemPaydayK(sid,h))h++;const T0=S.T;S.T=h*MOR.pay.per-60;const before=hsVaultCut(R);S.T=h*MOR.pay.per+5;const after=hsVaultCut(R);S.T=T0;"
      "return JSON.stringify({got,cut,again,before,after,mark:!!(S.hsEmpty||{})[sid]})})()"))
    await pg.wait_for_timeout(500);d=await ev("(()=>{PLT.noDoor=1;ptJump('sab_door');const R=LR&&LR.R;S.hsEmpty=S.hsEmpty||{};if(R)S.hsEmpty[R.sid]=S.T;return R?sabDoorHtml(LR).replace(/<[^>]+>/g,' '):'no door'})()");r['door']='empty until its next payday' in d;r['d']=d[:300]
    chk('a cracked vault pays nothing afterwards, the door says it is empty until its next payday, going in for it is refused',r['got']>0 and r['cut']==0 and 'payday' in r['again'] and r['door'],r)
    chk('it stays empty right up to its next payday hour, and is full again once that hour begins',r['before']==0 and r['after']>0 and not r['mark'],r)
    r=json.loads(await ev("(()=>{ptJump('hs_vault');const H=LR,sid=H.mis.hs.sid,R=S.stations[sid];ptCash(20000);"+CRACK+"const mid=hsVaultCut(R);bdHurtMe(H,9999);bdEnd(H,'down');const P=S.player;P.cell=null;cellShow();return JSON.stringify({mid,after:hsVaultCut(R)})})()"))
    chk('caught inside: the money goes back, so the vault is full again',r['mid']==0 and r['after']>0,r)
    # ---- a colony's treasury vault
    r=json.loads(await ev("(()=>{const m=ptCsIn('cvault',ptSabAtObj);const H=LR,c=coById(H.mis.sab.col);const n0=csVaultCut(c);bdGateOpen(H,'sab');const mid=csVaultCut(c),tg=csTargets(c).includes('cvault');lrUseS(H.st.find(s=>s.retreat));return JSON.stringify({m,n0,mid,tg,mark:(S.hsEmpty||{})['col'+c.id]!==undefined})})()"))
    chk('a colony\'s treasury vault: cracked, it is empty (no longer a target at the door) until the colony\'s next payday',r['n0']>0 and r['mid']==0 and not r['tg'] and r['mark'],r)
    # ---- sabotage job pay by the place's guard tier
    r=json.loads(await ev("(()=>{const a=SAB.tierK.map(k=>Math.round((SAB.pay+SAB.t.reactor.pay)*k));return JSON.stringify({a})})()"))
    chk('sabotage pays by the place\'s guards: a Depot\'s reactor 3,500, a home capital\'s about 11,900',r['a'][0]==3500 and 11000<r['a'][3]<13000,r)
    # ---- the same war picture twice to the same buyer: a quarter
    r=json.loads(await ev("""(()=>{const P=S.player,f='varkesh',b='ostrova';const g={kind:'official',payer:b,id:'of:x'};S.econ.treasury[b]=Math.max(S.econ.treasury[b],200000);
      P.hsData=[{k:'intel',f,T:S.T},{k:'intel',f,T:S.T}];S.hsIntel={};const c0=P.credits;const m1=hsSell(P,g,0);const c1=P.credits;const m2=hsSell(P,g,0);const c2=P.credits;return JSON.stringify({first:c1-c0,second:c2-c1,m2})})()"""))
    chk('a buyer who already bought that power\'s war picture lately pays a quarter for another',r['first']==4500 and r['second']==1125 and 'quarter' in r['m2'],r)
    chk('no page errors',not errs,errs[:3])
    await b.close()
  print('\nALL OK' if not fails else f'\nFAILED: {fails}')
asyncio.run(main())
