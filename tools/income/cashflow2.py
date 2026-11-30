# Cash flow by wallet (29 Nov 2026): one galaxy, H hours strategic-only, every power's treasury, the Compact, the pirates,
# every corporation and (in the third scenario) a player company and a player faction, recorded each hour.
# Scenarios: the AI economy alone; four pilots drawing pay (miner, hauler, combat, combat corvette; 30% spent back);
# a player who flies a hauler, owns a Station with three hired crews, has declared a faction and runs one colony.
# Writes /tmp/cashflow2.json.
import asyncio,json,sys,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
H=int(sys.argv[1]) if len(sys.argv)>1 else 8
PILOTS={'miner':{'fac':27000},'hauler':{'fac':40000},'combat':{'fac':20000},'cv_combat':{'fac':60000}}
SETUP=r"""(()=>{const P=S.player;devLedger(()=>{P.credits+=400000});let hh=40;while(coHueClash(hh))hh+=11;coSave(P,`name=Tester%20Works;logo=2;design=2;hue=${hh};tx=0.05;svc=100;dock=0`);
  try{undock()}catch(e){}const BR=SECTOR_DEFS.map(d=>d.id).filter(id=>sectorOwner(id)==='brood'||(S.stations[id]&&S.stations[id].owner==='brood'));const far=id=>BR.length?Math.min(...BR.map(b=>(HOP[id]&&HOP[id][b]!=null)?HOP[id][b]:99)):99;
  const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]).sort((a,b)=>far(b)-far(a))[0];exitSector();P.sector=sid;P.docked=null;enterSector(sid);running=false;
  devLedger(()=>{P.cargo={kit_depot:1}});const m1=depFresh(P);P.rp=RATING.need[6];const R=S.stations[sid];devLedger(()=>{P.cargo.kit_station=1});const m2=staUp(P,R);
  R.recr=9;devLedger(()=>{inv.add(R.stock,'plate',40)});const hires=['prospector','freighter','heavy'].map(k=>crewHire(R,P,k));
  const m3=declare(P);exitSector();delete WORLDS[sid];const pl=Object.keys(PLANETS).filter(s=>!coOf(s)&&pfSolid(s)&&!S.stations[s]);const ref=(S.cols||[]).find(c=>c.owner!=='player');
  const c=coMake('player',pl[0],ref?ref.pop:20,ref?ref.stage:1,{});let sup=0;devLedger(()=>{for(const k of coNeeds(c)){const n=Math.ceil(coRate(c,k)*40)+50;inv.add(c.store,k,n);sup+=n*baseValue(k)}});sup=transfer('player','neutral',Math.round(sup));R.sell={};for(const k of RAWS)R.sell[k]=0;
  return JSON.stringify({sid,brood:BR,far:far(sid),sup,m1,m2,hires,m3,decl:P.decl&&P.decl.name,col:c.name,co:P.co&&P.co.w,crew:(R.crew||[]).map(q=>q.cls+':'+q.job)})})()"""
JS=r"""((draws,H,spend)=>{const rows=[];let owed=0,paid=0,fi=0;const step=10;const P=S.player;
  const corps=Object.keys(MAKERS).filter(m=>ceOf(m));const snap=()=>{const T=S.econ.treasury,o={h:S._h||0};for(const k of['halcyon','varkesh','ostrova','neutral','pirate'])o[k]=Math.round(T[k]||0);
    for(const m of corps){const c=ceOf(m);o['corp:'+m]=c&&!c.dead?Math.round(ceT(m)):0;const h=c&&c.hist&&c.hist.length?c.hist[c.hist.length-1]:null;o['prof:'+m]=c&&!c.dead&&h&&h[0]>S.T-3700?Math.round(h[1]):null}o.fitted=FAC_IDS.map(f=>spFitted(f)+'/'+spSlots(f)).join(' ');o.ind=((S.ind&&S.ind.list)||[]).filter(indAlive).length;
    if(P.co&&P.co.w)o.company=Math.round(T[P.co.w]||0);o.pilot=Math.round(P.credits);o.minted=Math.round(S.minted||0);
    o.feed=FEED.filter(e=>e.t>S.T-3600&&/Glass|Tester|Rime|colon|Station/i.test(e.msg)).slice(-4).map(e=>Math.round(e.t)+' '+e.msg.slice(0,170));const MS=Object.values(S.stations).find(x=>x&&x.owner==='player');o.stn=MS?MS.sid+(MS.pst?'/st':''):'none';o.colTax=Math.round((S.cols||[]).filter(c=>c.owner==='player').reduce((a,c)=>a+(c.paid||0),0));o.base=S._eco||{};const MB=Object.values(S.stations).find(x=>x&&x.owner==='player'&&x.pst);if(MB){let v=0;for(const k in MB.stock)v+=(MB.stock[k]||0)*baseValue(k);o.baseStock=Math.round(v)}S._eco={};const pc=(S.cols||[]).find(c=>c.owner==='player');if(pc){o.colPop=Math.round(pc.pop*10)/10;o.colUnrest=Math.round((pc.unrest||0)*100)}return o};
  if(!window._ecoW){window._ecoW=1;const o=eco;eco=function(R,k,n){if(R&&n){const a=S._eco=S._eco||{};a[k]=(a[k]||0)+Math.round(n)}return o.apply(this,arguments)}}S._eco={};if(!window._cfW){window._cfW=1;const o=ceFail;ceFail=function(m,why){(S._fails=S._fails||[]).push([Math.round(S.T),m,why||'']);return o.apply(this,arguments)}}S._fails=[];
  S._h=0;rows.push(snap());
  for(let t=0;t<H*3600;t+=step){S.T+=step;strategicTick();updateEvents();
    for(const d of draws)for(const payer in d){if(payer[0]==='_')continue;const amt=d[payer]*step/3600;owed+=amt;const f=FAC_IDS[(fi++)%3];d._r=(d._r||0)+amt;const n=Math.floor(d._r);d._r-=n;const got=transfer(f,'player',n);paid+=got;
      if(spend>0&&got>0){d._sp=(d._sp||0)+got*spend;const q=Math.floor(d._sp);if(q>0){d._sp-=q;transfer('player',FAC_IDS[(fi++)%3],q)}}}
    if((t+step)%3600===0){S._h=(t+step)/3600;rows.push(snap())}}
  const names=Object.fromEntries(corps.map(m=>[m,(MAKERS[m]&&MAKERS[m].name)||m]));const l=ledger();
  return JSON.stringify({fails:S._fails,rows,names,owed:Math.round(owed),paid:Math.round(paid),ledger:Math.round(l.credits-S.ledger0.credits)})})"""
SCEN=[('AI economy only',[],False),('4 pilots',['miner','hauler','combat','cv_combat'],False),('Player company + faction',['hauler'],True)]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    snap=await ev("JSON.stringify(S)");out={}
    for name,L,setup in SCEN:
      await pg.evaluate("s=>__dg.ev('S=JSON.parse('+JSON.stringify(s)+')')",snap)
      if setup:print('setup',await ev(SETUP),flush=True)
      draws=[dict(PILOTS[x]) for x in L]
      r=json.loads(await pg.evaluate("a=>__dg.ev('('+a.js+')('+JSON.stringify(a.d)+','+a.h+','+a.sp+')')",{'js':JS,'d':draws,'h':H,'sp':.3}))
      out[name]=r;R=r['rows']
      print(name,'owed',r['owed'],'paid',r['paid'],'ledger',r['ledger'],'| h0',{k:v for k,v in R[0].items() if not k.startswith('corp')},'| end',{k:v for k,v in R[-1].items() if not k.startswith('corp')},flush=True)
    print('errors',errs[:5]);json.dump(out,open('/tmp/cashflow2.json','w'));await b.close()
asyncio.run(main())
