# usage: python3 tools/tests/vendors.py   (DG_OUT=<folder> keeps screenshots)
# On-foot gear vendors (6 Dec 2026; the user's economy exception: "Vendors stock it from nothing and you pay for it"). A new
# pilot's starter kit; the stalls in a freeport station (a gunsmith, an outfitter, a back-room dealer in a lawless place); buying
# gear, supplies, a weapon upgrade and an armour repair for cash, every credit to the owner (ledger exact); the house's own gear
# cheaper, the black market dearer, rare gear only from its house; the locker offering what you own.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(n,w=900):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    await ev("(()=>{htLock=function(){};dockTab='home';if($('dock').hidden)openDock('home');renderDock();return 1})()")
    r=json.loads(await ev("(()=>{const F=bdFoot();lrPanel=lrPanel;return JSON.stringify({w:Object.keys(F.own.w),a:Object.keys(F.own.a),d:Object.keys(F.own.d),u:Object.keys(F.own.u),stock:F.stock,util:F.util,wpn:F.wpn,armor:F.armor,cr:S.player.credits})})()"))
    chk('a new pilot owns the starter kit: the carbine, light armour, the combat drone, medkits',r['w']==['carbine'] and r['a']==['light'] and r['d']==['combat'] and r['u']==[] and r['stock'].get('medkit')==4 and r['util']==['medkit'] and r['wpn']=='carbine' and r['armor']=='light',r)
    await ev("(()=>{if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await pg.wait_for_timeout(2500)
    # (the user, 7 Dec 2026: "The black market should have a secret entrance you have to learn about.") hidden until learned
    r=json.loads(await ev("""(()=>{const H=LR,pl=vdPlace(H),q=H.Pl.bmHid,D=H.Pl.doors.find(d=>d.B&&(d.B.id==='backroom'||d.B.id==='backroom_c')&&d.A.id!=='backroom_c'),rc=iwReach(H),known0=bmKnown(S.player,pl.k);
      bmLearn(S.player,pl.k,'test');H.key=null;H.site.refresh(H);if(H.rm)lrFreeMeshes(H);H.rm=H.site.build(H);const D2=H.Pl.doors.find(d=>d.B&&(d.B.id==='backroom'||d.B.id==='backroom_c')&&d.A.id!=='backroom_c'),rc2=iwReach(H);
      return JSON.stringify({known0,hid:!!q,kind:q&&q.kind,door:!!D,missDealer:rc.miss.includes('vd2'),door2:!!D2,label:D2&&D2.la,reach2:!rc2.miss.includes('vd2')})})()"""))
    chk('the back room is behind a hidden way in: until it is learned there is no door at all (the dealer cannot be reached; a hidden entrance of a seeded kind for the art); learned, the way in opens, unmarked',
        not r['known0'] and r['hid'] and r['kind'] in ['panel','falsewall','stockroom','hatch'] and not r['door'] and r['missDealer'] and r['door2'] and r['label']=='' and r['reach2'],r)
    # now and then a drone scan finds it (an on-foot drone in your kit, near it, at the places where the seed lets it); the art's cues
    r=json.loads(await ev("""(()=>{const H=LR,P=S.player,pl=vdPlace(H),F=bdFoot(),d0=F.drone,p0=BMW.drone.p;lrPanel(null);F.drone='none';H.x+=40;delete P.bmKnown[pl.k];H.key=null;H.site.refresh(H);const q=H.Pl.bmHid,ev=[];const o=IW_ART.bmFx;IW_ART.bmFx=(H2,e,q2)=>ev.push(e);
      try{F.drone='none';H.x=q.x;H.z=q.z;H.y=q.y;bmDroneTick(H);const noDrone=bmKnown(P,pl.k);F.drone=d0||'combat';F.own.d[F.drone]=1;BMW.drone.p=1;BMW.drone.scout=1;H.x=q.x+20;bmDroneTick(H);const far=bmKnown(P,pl.k);H.x=q.x;bmDroneTick(H);const near=bmKnown(P,pl.k);
        bmOpenTick(H);H.x=q.x+20;H.site.refresh(H);const q2=H.Pl.bmHid;H.x=q2.x;H.z=q2.z;bmOpenTick(H);bmOpenTick(H);return JSON.stringify({noDrone,far,near,how:P.bmKnown[pl.k],open:q2.known,ev})}finally{IW_ART.bmFx=o;BMW.drone.p=p0;BMW.drone.scout=.6;F.drone=d0}})()"""))
    chk('a drone scan can find it: with an on-foot drone in your kit, near the hidden way in (not without one, not from afar); the art gets "learn" and then "open" once as you come to it',
        not r['noDrone'] and not r['far'] and r['near'] and r['how']=='drone' and r['open'] and r['ev']==['learn','open'],r)
    r=json.loads(await ev("(()=>{const H=LR,pl=vdPlace(H),V=H.st.filter(s=>s.vendor);return JSON.stringify({in:!!H,pl,v:V.map(s=>[s.vdi,s.name,H.Pl.props.some(p=>['gearshop','droneshop','bmtable'][s.vdi]===p.k&&Math.hypot(p.x-s.a[0],p.z-s.a[1])<.1)||!!s.dlg&&s.room==='backroom',s.room]),reach:(()=>{const r=iwReach(H);return(r.cut||r.unreached||[]).length})()})})()"))
    chk('a freeport station: a gunsmith at a gear shop, an outfitter at a drone shop, and a back-room dealer at his table (a lawless place); every station still reachable',r['in'] and r['pl'] and r['pl']['lawless'] and sorted(v[0] for v in r['v'])==[0,1,2] and all(v[2] for v in r['v']) and r['reach']==0,r)
    rm={v[0]:v[3] for v in r['v']}
    chk('a big place: the gunsmith and the outfitter each in a shop of their own (an enterable room), the back-room dealer a man in a back room through an unmarked door',rm.get(2)=='backroom' and rm.get(0)=='gunshop' and rm.get(1)=='kitshop',r)
    # every Station and big place has its shops; every lawless one its back room (never the cantina table)
    r=json.loads(await ev("""(()=>{const o={};const sv=LR;for(const sid in S.stations){const R=S.stations[sid];if(!R||!(R.hull>0)||R.owner==='player'||R.owner==='brood')continue;const pl={k:'st:'+sid};const H={R,site:DR_SITE,me:null};let P=null;try{P=drPlan(Object.assign({},H,{R}));vdStalls(Object.assign({},H,{R}),P)}catch(e){o[sid]='err '+e.message;continue}const lawless=R.owner==='pirate'||R.owner==='neutral',big=R.kind!=='depot';
      o[sid]={big,lawless,gun:P.st.filter(s=>s.vendor&&s.vdi===0).map(s=>s.room)[0],kit:P.st.filter(s=>s.vendor&&s.vdi===1).map(s=>s.room)[0],dealer:P.st.filter(s=>s.vendor&&s.vdi===2).map(s=>s.room)[0]}}return JSON.stringify(o)})()"""))
    bad={k:v for k,v in r.items() if isinstance(v,str) or (v['big'] and (v['gun']!='gunshop' or v['kit']!='kitshop')) or (v['lawless'] and v['dealer']!='backroom')}
    chk('every Station and core: the gunsmith and the outfitter in shops of their own; every lawless place: the dealer in a back room (%d places)'%len(r),not bad,bad or r)
    r=json.loads(await ev("""(()=>{const H=LR,s=H.st.find(s=>s.vendor&&s.vdi===2),D=H.Pl.doors.find(d=>d.B&&d.B.id==='backroom'),man=H.Pl.npc.some(n=>n.dealer&&n.room==='backroom');H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);const p1=H.panel,html=document.getElementById('lrMenu').innerHTML;lrPanelAct('vdt','wares');const p2=H.panel;lrPanel(null);return JSON.stringify({p1,p2,label:D&&D.la,man,talk:html.includes('What do you need')})})()"""))
    chk('E at the dealer opens a talk ("What do you need?") and his wares open from it; the back room\'s door is unmarked',r['p1']=='vdtalk' and r['talk'] and r['p2']=='vendor' and r['label']=='' and r['man'],r)
    await shot('0_back_room.png',600)
    # (the user, 7 Dec 2026: "Cartographer and black market dealer should be merged. Keep the back room aesthetic.") the dealer sells charts
    r=json.loads(await ev("""(()=>{const H=LR,s=H.st.find(s=>s.vendor&&s.vdi===2);H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);const t=document.getElementById('lrMenu').innerHTML.includes('Charts?');lrPanelAct('vdt','charts');const p=H.panel,html=document.getElementById('lrMenu').innerHTML;lrPanel(null);
      const pl=vdPlace(H),n=wkChartStock(pl).length,carto=H.st.some(x=>x.wkChart)||H.Pl.npc.some(q=>q.chart);
      // (the user, 7 Dec 2026: "Powers colonies should absolutely have black markets.") a power's colony has its back room and charts; a power's station has neither
      const pw=Object.values(S.stations).find(R=>R&&R.hull>0&&['varkesh','ostrova','halcyon'].includes(R.owner)),pp=pw&&vdPlaceK('st:'+pw.sid),pc=(S.cols||[]).find(c=>c&&['varkesh','ostrova','halcyon'].includes(c.owner)),cp=pc?vdPlaceK('col:'+pc.id):{k:'col:test',sid:pw?pw.sid:'mw',owner:'varkesh',grade:2,lawless:false,name:'A Varkesh colony'};
      return JSON.stringify({t,p,charts:html.includes('charts and codes'),n,carto,power:pp?wkChartStock(pp).length:0,col:cp?wkChartStock(cp).length:0,colPlace:cp?wkChartPlace(cp):null,colBack:cp?vdVendors(cp).some(v=>v.i===2&&v.kind==='black'):null,stBack:pp?vdVendors(pp).some(v=>v.kind==='black'):null})})()"""))
    chk('the back-room dealer sells charts too ("Charts? Codes? A quiet way in?": locations, codes, safe routes); no cartographer; a power\'s colony has a back room and charts too; a power\'s station (the house rule) neither',r['t'] and r['p']=='wkchart' and r['charts'] and r['n']>0 and not r['carto'] and r['power']==0 and r['colPlace'] is True and r['colBack'] is True and r['stBack'] is False,r)
    # the gunsmith: buy the cheapest weapon you do not own, every credit to the freeports' purse
    r=json.loads(await ev("""(()=>{const H=LR,P=S.player,s=H.st.find(s=>s.vendor&&s.vdi===0);H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);const pl=vdPlace(H),v=vdVendors(pl)[0],it=vdStock(pl,v).filter(x=>x.key.startsWith('w:')&&!vdOwned(bdFoot(),x.key)&&x.qty>0).sort((a,b)=>a.price-b.price)[0];
      if(P.credits<it.price)return JSON.stringify({poor:P.credits,it});const c0=P.credits,t0=S.econ.treasury[vdPayee(pl)]||0,q0=it.qty,btn=document.querySelector('#lrMenu [data-arg="'+it.key+'"]');btn.click();
      const it2=vdStock(pl,v).find(x=>x.key===it.key);return JSON.stringify({panel:H.panel,it,paid:c0-P.credits,got:(S.econ.treasury[vdPayee(pl)]||0)-t0,own:vdOwned(bdFoot(),it.key),q:it2.qty,q0,msg:dockErr})})()"""))
    await shot('1_gunsmith.png',600)
    chk('buying a weapon: cash only, the price to the vendor’s owner exactly, yours, one fewer in stock',r.get('panel')=='vendor' and r.get('paid')==r['it']['price'] and r.get('got')==r['it']['price'] and r.get('own') and r.get('q')==r.get('q0',0)-1,r)
    led=await ev(LED);chk('ledger exact after buying',led=='exact',led)
    # an upgrade for it, and an armour repair (now paid)
    r=json.loads(await ev("""(()=>{const H=LR,P=S.player,F=bdFoot(),pl=vdPlace(H),v=vdVendors(pl)[0];F.ac.light=.5;const L=vdStock(pl,v),up=L.find(x=>x.key.startsWith('wu:')),rep=L.find(x=>x.key==='rep:light');const o={up:up&&up.key,rep:rep&&rep.price,want:VND.repair*Math.round(35*.5)};
      if(up&&P.credits>=up.price){const[,w,n]=up.key.split(':'),l0=(F.upg[w]||{})[n]|0;dockClick('vdbuy',pl.k+'|0|'+up.key);o.uplv=((F.upg[w]||{})[n]|0)-l0}const c0=P.credits;dockClick('vdbuy',pl.k+'|0|rep:light');o.ac=F.ac.light;o.paid=c0-P.credits;return JSON.stringify(o)})()"""))
    chk('the gunsmith sells the next level of an upgrade for a weapon you own, and mends your armour for its points',r['up'] and r.get('uplv')==1 and 0<r['rep']<=r['want'] and r['ac']==1 and r['paid']==r['rep'],r)
    # the outfitter: supplies are stock; the back-room dealer: dearer
    r=json.loads(await ev("""(()=>{const H=LR,F=bdFoot(),pl=vdPlace(H),V=vdVendors(pl),k=vdStock(pl,V[1]).find(x=>x.key==='c:medkit'),bl=vdStock(pl,V[2]).find(x=>x.key==='c:medkit'),m0=F.stock.medkit;dockClick('vdbuy',pl.k+'|1|c:medkit');return JSON.stringify({m:F.stock.medkit-m0,ratio:bl&&k?bl.price/k.price:0,blk:V[2].kind})})()"""))
    chk('the outfitter adds supplies to your stock; the back-room dealer charges more for the same',r['m']==1 and 1.35<r['ratio']<1.55 and r['blk']=='black',r)
    led=await ev(LED);chk('ledger exact after supplies and a repair',led=='exact',led)
    # the houses: their own gear cheaper; rare gear only from its house (or the black market)
    r=json.loads(await ev("""(()=>{const out={};for(const f of['varkesh','halcyon','ostrova']){const R=Object.values(S.stations).find(R=>R.owner===f&&R.kind!=='depot');if(!R)continue;const pl=vdPlaceK('st:'+R.sid),C=vdCond(pl),m=(C.siege?VND.siege:C.war?VND.war:1)*(C.boom?VND.boom:1);
        const all=[];for(let i=0;i<8;i++){S.T+=VND.restock;for(const v of vdVendors(pl))for(const x of vdStock(pl,v))all.push(x)}S.T-=8*VND.restock;
        const fav=all.find(x=>x.key===VND.house[f][0]);out[f]={fav:fav&&Math.abs(fav.price-Math.round(({w:VND.wpn,a:VND.armor,u:VND.util,c:VND.cons,d:VND.drone})[fav.key[0]][fav.key.split(':')[1]]*m*VND.fav))<=1,rare:[...new Set(all.filter(x=>VND.rare[x.key]&&VND.rare[x.key]!==f).map(x=>x.key))]}}return JSON.stringify(out)})()"""))
    chk('each power’s stations: its own kind of gear at the house price (with war, siege or boom applied); other houses’ rare gear never',len(r)==3 and all(r[f]['fav'] and not r[f]['rare'] for f in r),r)
    # the locker offers what you own
    await ev("(()=>{lrPanel(null);return 1})()")
    r=json.loads(await ev("(()=>{const F=bdFoot();lrPanel('loadout');const el=document.getElementById('lrMenu'),w=[...el.querySelectorAll('[data-arg^=\"w:\"]')].map(x=>x.dataset.arg.slice(2));lrPanel(null);return JSON.stringify({w,own:Object.keys(F.own.w)})})()"))
    chk('the locker offers only what you own (the new weapon among it)',sorted(r['w'])==sorted(r['own']) and len(r['w'])==2,r)
    await ev("(()=>{if(LR)lrLeave(true);return 1})()")
    led=await ev(LED);chk('ledger exact',led=='exact',led);chk('no errors',not errs,errs[:5]);await b.close()
  print('FAILED: '+', '.join(fails) if fails else 'ALL OK',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
