# usage: python3 tools/tests/heistjobs.py
# Walk around step 6 (8 Dec 2026): heist jobs, payday rumours, dragging bodies. A maker's fixer offers a Heist for a rival maker's
# design, a tier-2 contact for a power's war picture; the job is done when you hold the copy and paid in person, the copy handed
# over (sold elsewhere first, the job reopens). Payday makes a vault's cut bigger (still the owner's treasury); rumours carry it.
# On a stealth run G drags a body behind you (slower), G puts it down; a body dragged out of a guard's sight is not found.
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
    # brokers' secret traits filter offers (secret.py tests them); off here so the kinds tested are always offered
    await ev("(()=>{if(typeof WKG==='object')WKG.on=false;return 1})()")
    await ev("(()=>{htLock=function(){};PLT.noDoor=1;MOR.heist.reach=40;return 1})()")
    # a contact's heist job: a war picture
    r=json.loads(await ev("""(()=>{const P=S.player,R=ptSabPlace();ptWalk(R.sid);const pl=vdPlace(LR);const g={id:'ct:test',kind:'contact',payer:'halcyon',name:'Test Contact'};const ot=wkTier;wkTier=()=>2;let o=null;try{o=wkOffers(g,pl,P).find(x=>x.kind==='heist')}finally{wkTier=ot}if(!o)return JSON.stringify({none:1});
      const a={id:S.nextId++,key:o.key,gid:g.id,gname:g.name,gkind:'contact',payer:'halcyon',kind:'heist',tgt:o.tgt,sid:o.sid,pay:o.pay,txt:o.txt,at:pl.name,atK:pl.k,atSid:pl.sid,T:S.T,state:'open'};(P.asg=P.asg||[]).push(a);P.hsData=[];
      P.hsData.push({k:'intel',f:o.tgt.f,T:S.T});morCheck(P);const done=a.state;const c0=P.credits;dockAction('wkpay',String(a.id));return JSON.stringify({what:o.tgt.what,f:o.tgt.f,done,paid:a.state,got:P.credits-c0,left:P.hsData.length,pay:o.pay})})()"""))
    chk('a tier-2 contact offers a Heist (a power\'s war picture); holding the copy does it; paid in person, the copy handed over',r.get('what')=='intel' and r.get('done')=='done' and r.get('paid')=='paid' and r.get('got',0)>0 and r.get('left')==0,r)
    # a fixer's: a rival maker's design; sold elsewhere first, the job reopens
    r=json.loads(await ev("""(()=>{const P=S.player,pl=vdPlace(LR);for(const m in MAKERS){const c=ceOf(m),h=mkAtHome(m);if(c&&!c.dead&&h&&!c.rd){const id=Object.keys(ITEMS).find(k=>ITEMS[k].maker===m);if(id)c.rd={id,g:2,stage:'materials',until:S.T+600,proto:{},t0:S.T}}}
      const ms=Object.keys(MAKERS).filter(m=>S.econ.treasury['corp_'+m]!==undefined);const g={id:'fx:test',kind:'fixer',payer:'corp_'+ms[0],name:'Test Fixer'};const o=wkOffers(g,pl,P).find(x=>x.kind==='heist');if(!o)return JSON.stringify({none:1,ms});
      const a={id:S.nextId++,key:o.key,gid:g.id,gname:g.name,gkind:'fixer',payer:g.payer,kind:'heist',tgt:o.tgt,sid:o.sid,pay:o.pay,txt:o.txt,at:pl.name,atK:pl.k,atSid:pl.sid,T:S.T,state:'open'};P.asg.push(a);P.hsData=[{k:'rd',m:o.tgt.m,T:S.T}];morCheck(P);const d1=a.state;
      const g2={kind:'fixer',payer:'corp_'+ms.find(m=>m!==o.tgt.m&&'corp_'+m!==g.payer)};const i=hsBuyerFor(g2,P);if(i>=0)hsSell(P,g2,i);return JSON.stringify({what:o.tgt.what,rival:o.tgt.m!==ms[0],d1,after:a.state,sold:i>=0})})()"""))
    chk('a maker\'s fixer offers a Heist for a rival maker\'s design; done when held; sold to someone else first, the job reopens',r.get('what')=='rd' and r.get('rival') and r.get('d1')=='done' and r.get('after')=='open' and r.get('sold'),r)
    # payday
    r=json.loads(await ev("""(()=>{const R=ptSabPlace(),o=morPayday;morPayday=()=>false;const a=hsVaultCut(R);morPayday=()=>true;const b=hsVaultCut(R);const c={key:'x',k:'vault',sid:R.sid,ref:{st:R.sid}};const t1=wkSay(c,true,()=>0);morPayday=o;const L=wkCands(R.sid,2).filter(c=>c.k==='vault');return JSON.stringify({a,b,t1,cands:L.length})})()"""))
    chk('payday: the vault\'s cut is bigger (still from the treasury); rumours point at vaults and tell of the pay chest',r['b']>r['a'] and 'pay chest' in r['t1'] and r['cands']>0,r)
    # dragging a body out of sight
    await ev("ptJump('s_drag')");await pg.wait_for_timeout(600)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,f=B.foes.find(f=>f.ko);const x0=f.x,z0=f.z;H.site.def.onKey(H,'KeyG');const carrying=B.drag===f;stlTick(H,.05);const slow=B.dragK;H.x+=2;H.z+=.5;for(let i=0;i<3;i++){W.t+=.05;H.site.def.bdTick(H,.05)}const moved=Math.hypot(f.x-x0,f.z-z0);
      H.site.def.onKey(H,'KeyG');const dropped=!B.drag;stlTick(H,.05);return JSON.stringify({carrying,slow,moved:+moved.toFixed(2),dropped,after:B.dragK})})()"""))
    chk('G picks up a body and drags it behind you (slower); G puts it down',r['carrying'] and r['slow']<1 and r['moved']>.8 and r['dropped'] and r['after']==1,r)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,b=B.foes.find(f=>f.ko),g=B.foes.find(f=>!f.dead&&f.k!=='robot'&&!f.emp);for(const o of B.foes)if(o!==g&&o!==b)o.off=true;b.found=0;B.stl.bodies=0;
      Object.assign(g,{x:b.x,z:b.z-4,y:b.y,yaw:Math.PI,gy:Math.PI,beat:null,beat0:null,st:0,sus:0,seen:false,room:b.room,post:{x:b.x,z:b.z-4,yaw:Math.PI},zz:false,pT:W.t-1});stlPerceive(H,g);const hidden=!b.found;
      g.yaw=g.gy=0;g.post.yaw=0;g.pT=W.t-1;stlPerceive(H,g);return JSON.stringify({hidden,foundInView:!!b.found})})()"""))
    chk('a body behind a guard\'s back is not found; in his sight it is',r['hidden'] and r['foundInView'],r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
