# usage: python3 tools/tests/hunt.py
# Walk around step 8c (8 Dec 2026): the ancient-vault hunts. Ships placed with the galaxy (one rare in a gas giant's Deep band,
# small ones in deep space), hidden from scans until their hunt shows them. The rare chain: lead -> chart (a dealer) -> the log
# decoded by your hacker drone -> the collector -> an archive heist and a trapped ruin's last chamber -> the ship -> the sealed
# vault (fragments, or T cuts it: alarm, robots). Small: lead -> chart -> one fragment -> ship. Loot: unique gear (rare), a
# blueprint, the haul (real from the start), a bigger mystery (small: the rare lead). Rivals can't strip the sealed vault. Ledger exact.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
SUM="const sum=l=>({c:Math.round(l.credits),t:Math.round(Object.values(l.tot).reduce((a,b)=>a+b,0)*100)/100});"
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:600] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};relInit();PLT.noDoor=1;return 1})()")
    r=json.loads(await ev("(()=>{const H=huAll(),R=H.find(h=>h.kind==='rare'),s=ruById(R.ru),sm=H.filter(h=>h.kind==='small');const P=S.player;const f0=Object.keys(s.found||{}).length;ruFound(s,P,'a probe reading');const f1=Object.keys(s.found||{}).length;return JSON.stringify({n:H.length,rareGas:!!(s.sid&&pfGas(s.sid)&&s.band===2),small:sm.length,deep:sm.every(h=>{const x=ruById(h.ru);return!x.sid&&!Object.values(S.stations).some(R=>R.sid===x.sec)}),hidden:f0===f1,loot:Object.keys(s.loot)})})()"))
    chk('hunt ships placed with the galaxy: the rare one in a gas giant\'s Deep band, small ones in deep space; scans can\'t find them',r['rareGas'] and r['small']==3 and r['deep'] and r['hidden'] and any(k.startswith('bpv_') for k in r['loot']),r)
    # the rare chain
    r=json.loads(await ev("""(()=>{const P=S.player,R=huAll().find(h=>h.kind==='rare');P.hu={};const c={key:'hu'+R.id,k:'hunt',sid:P.sector,ref:{hu:R.id}};c.txt=wkSay(c,true,()=>0);wkLeadAdd(P,c,'bar',vdPlaceK('st:'+P.sector)||{k:'st:'+P.sector,sid:P.sector,name:'x'},true);const a=P.hu[R.id]&&P.hu[R.id].st;
      ptCash(20000);ptJump('back');const pl=vdPlace(LR);const it=wkChartStock(pl).find(x=>x.key==='hunt:'+R.id);const m=wkChartBuy([pl.k,'hunt:'+R.id,'backroom'].join('|~|'));const b=P.hu[R.id].st;
      const F=bdFoot();delete F.own.d.hacker;const d0=huDecode(P,R.id);F.own.d.hacker=1;const d1=huDecode(P,R.id);const c2=P.hu[R.id].st;
      const k=huCollector(P,R.id);const e=P.hu[R.id].st;const trapFound=!!(ruById(R.trap).found||{})[pkeyOf(P)];return JSON.stringify({a,item:!!it,m,b,d0,c2,e,trapFound,txt:huJournalHtml(P,false).length>0})})()"""))
    chk('the rare chain: a lead, the chart from a dealer, decoded only with a hacker drone, the collector names the fragments (the ruin marked)',r['a']=='lead' and r['item'] and r['b']=='chart' and 'hacker' in r['d0'] and r['c2']=='log' and r['e']=='frag' and r['trapFound'] and r['txt'],r)
    r=json.loads(await ev("""(()=>{const P=S.player,R=huAll().find(h=>h.kind==='rare'),q=P.hu[R.id];hsDone({res:'win'},{hs:{what:'intel',sid:R.arch,took:{cr:0,goods:[],data:{k:'intel',f:'ostrova',T:S.T}}}});const a=q.arch;
      const site=ruById(R.trap);site.spent=0;const st0=q.st;return JSON.stringify({a,st0})})()"""))
    chk('an archive heist at the named station gives a fragment',r['a']==1 and r['st0']=='frag',r)
    r=json.loads(await ev("""(()=>{const P=S.player,R=huAll().find(h=>h.kind==='rare'),site=ruById(R.trap);const e=W.player;if(P.docked)undock();exitSector();P.sector=site.sid;P.docked=null;enterSector(site.sid);pfToSurf(W.player);const q2=ruPos(site);W.player.x=q2.x+60;W.player.y=q2.y;W.player.z=q2.z;
      wkWreckEnter({ru:site.id});const H=LR;if(!H)return JSON.stringify({no:1});if(!H.bd)H.site.def.tick(H);for(const f of H.bd.foes){f.off=true;f.x+=300}const s=H.st.find(s=>s.helm);H.site.def.use(H,s);const q=P.hu[R.id];lrUseS(H.st.find(s=>s.retreat));const sh=ruById(R.ru);return JSON.stringify({trap:q.trap,st:q.st,found:!!(sh.found||{})[pkeyOf(P)]})})()"""))
    chk('the trapped ruin\'s last chamber gives the other: both fragments, and the ship is marked for you',r.get('trap')==1 and r.get('st')=='ship' and r.get('found'),r)
    # the vault: rivals can't strip it sealed; the fragments open it; the unique gear
    r=json.loads(await ev("""(()=>{"""+SUM+"""const P=S.player,R=huAll().find(h=>h.kind==='rare'),s=ruById(R.ru);const l0=sum(ledger());const F=bdFoot(),ow0=Object.keys(F.own.w).length+Object.keys(F.own.a).length;
      const e=W.player;if(P.docked)undock();exitSector();P.sector=s.sid;P.docked=null;enterSector(s.sid);pfToSurf(W.player);const q2=ruPos(s);W.player.x=q2.x+60;W.player.y=q2.y;W.player.z=q2.z;wkWreckEnter({ru:s.id});const H=LR;if(!H)return JSON.stringify({no:1});if(!H.bd)H.site.def.tick(H);
      const C=H.mis.lay.caches.find(c=>c.last);const riv=!!H.mis.rival;const sv=wkCacheInv(H.mis.src[C.i]).length;for(const f of H.bd.foes){f.off=true;f.x+=300}const st=H.st.find(s=>s.helm);H.site.def.use(H,st);const open=H.mis.huOpen,ow1=Object.keys(F.own.w).length+Object.keys(F.own.a).length;lrUseS(H.st.find(s=>s.retreat));const l1=sum(ledger());return JSON.stringify({riv,sv,open,gear:ow1>ow0,done:P.hu[R.id].st,l0,l1})})()"""))
    chk('the rare vault: a rival crew aboard; the fragments open it; the unique gear is yours; the ledger exact',r.get('riv') and r.get('open') and r.get('gear') and r.get('done')=='done' and r.get('l0')==r.get('l1'),r)
    r=json.loads(await ev("""(()=>{const H0=huAll().find(h=>h.kind==='small'),P=S.player;P.hu[H0.id]=null;const R=huAll().find(h=>h.kind==='rare');delete P.hu[R.id];R.doneBy=null;ptJump('hu_vault');const H=LR;const st=H.st.find(s=>s.helm);H.site.def.use(H,st);const lead=P.hu[R.id]&&P.hu[R.id].st;lrUseS(H.st.find(s=>s.retreat));return JSON.stringify({lead})})()"""))
    chk('a small vault\'s bigger mystery: the lead to the rare hunt',r['lead']=='lead',r)
    r=json.loads(await ev("""(()=>{const st0=0;ptJump('hu_cut');const H=LR;const C=H.mis.lay.caches.find(c=>c.last);const s=H.st.find(s=>s.helm);H.site.def.use(H,s);const sealed=!H.mis.huOpen;H.x=s.x;H.z=s.z;H.site.def.onKey(H,'KeyT');W.t=H.mis.huCut+.01;H.site.def.bdTick(H,.02);const awake=H.bd.foes.some(f=>f.k==='robot'&&!f.off&&!f.dead);return JSON.stringify({sealed,open:H.mis.huOpen,alarm:!!H.bd.alarm})})()"""))
    chk('without fragments the vault is sealed; T cuts it open: the alarm sounds',r['sealed'] and r['open'] and r['alarm'],r)
    r=json.loads(await ev("(()=>{if(LR)lrUseS(LR.st.find(s=>s.retreat));ptJump('hu_chart');return JSON.stringify({chart:/Hunt chart/.test(document.getElementById('lrMenu').innerText)||wkChartStock(vdPlace(LR)).some(x=>x.kind==='hunt')})})()"))
    chk('a hunt lead: the hunt chart is on the dealer\'s list',r['chart'],r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
