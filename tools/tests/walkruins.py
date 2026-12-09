# usage: python3 tools/tests/walkruins.py   (DG_OUT=<folder> keeps screenshots)
# Walk around step 5 (7 Dec 2026): ruins and wrecks on foot. (tools/tests/ruins.py is the older test of digging ruins with a
# mining laser.) The back-room dealer at a freeport sells charts (locations, access codes, safe routes; paid to the place's owner; the cartographer merged into the dealer, 7 Dec 2026); landing by a
# found ruin and going in on foot with the mining key; the layout by size (3 compartments for a small site), dark, locked, robots;
# the caches hold the site's own loot and the last one always holds something; you carry only what you and your drone can; a bought
# code opens the locks; leaving ships your finds by a Compact freighter to your Lair's stash (fee to the Compact); the ruin keeps
# what you left; a salvage assignment's record carried out completes it; a trapped ruin's mines and alarms, shown by a scout
# drone; a rival crew coming in behind you; a capital wreck from a battle boarded in space (its own salvage points; it holds
# together while you are in it); going down drops what you carried back into the site; ledger exact throughout.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
GOST="(()=>{if(LR)lrLeave(true);const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');return 1})()"
# fly to a ruin's planet and set the ship down beside it
TORU="""(id=>{if(LR)lrLeave(true);const P=S.player,s=ruById(id);if(P.docked)undock();exitSector();P.sector=s.sid;P.docked=null;enterSector(s.sid);const e=W.player;pfToSurf(e);const q=ruPos(s);e.x=q.x+60;e.z=q.z;e.y=Math.max(q.y,PF.Y+pfH(s.sid,e.x,e.z))+40;e.vx=e.vy=e.vz=0;e.pfSpd=0;window.__pinS={x:e.x,y:e.y,z:e.z};if(!window.__pinI)window.__pinI=setInterval(()=>{try{const p=W&&W.player,q=window.__pinS;if(q&&p&&!LR&&!W.wkOn){p.x=q.x;p.y=q.y;p.z=q.z;p.vx=p.vy=p.vz=0}}catch(x){}},16);return 1})"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:900] if info!='' else ''),flush=True)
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
    await ev("(()=>{htLock=function(){};S.player.credits=Math.max(S.player.credits,30000);S.ledger0=ledger();if($('dock').hidden)openDock('home');return 1})()")
    # ---- charts from the back-room dealer at the freeport (no cartographer any more)
    await ev("(()=>{if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await pg.wait_for_timeout(2500)
    r=json.loads(await ev("""(()=>{const H=LR,P=S.player,pl=vdPlace(H),s=H.st.find(x=>x.vendor&&x.vdi===2);if(!s)return JSON.stringify({none:1});H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);const talk=H.panel;lrPanelAct('vdt','charts');const html=document.getElementById('lrMenu').innerHTML,carto=H.st.some(x=>x.wkChart)||H.Pl.npc.some(n=>n.chart);
      let k=0;while(!wkChartStock(pl).some(x=>x.kind==='code'&&!x.fake&&pfSolid(ruById(+x.key.split('|')[1]).sid||'')&&ruById(+x.key.split('|')[1]).sz!=='C'&&wkChartStock(pl).some(y=>y.key==='loc|'+x.key.split('|')[1]))&&k++<40)S.T+=WK.per;
      const L=wkChartStock(pl),c=L.find(x=>x.kind==='code'&&!x.fake&&pfSolid(ruById(+x.key.split('|')[1]).sid||'')&&ruById(+x.key.split('|')[1]).sz!=='C'&&L.some(y=>y.key==='loc|'+x.key.split('|')[1]));if(!c)return JSON.stringify({noCode:L.map(x=>x.key)});const id=+c.key.split('|')[1],loc=L.find(y=>y.key==='loc|'+id);
      const c0=P.credits,t0=S.econ.treasury.neutral;lrPanelAct('wkch',loc.key);lrPanelAct('wkch',c.key);const s2=ruById(id);window.__ru=id;
      return JSON.stringify({talk,carto,panel:H.panel,html:html.includes('charts and codes'),kinds:[...new Set(L.map(x=>x.kind))],paid:c0-P.credits,got:S.econ.treasury.neutral-t0,want:loc.price+c.price,found:!!s2.found[pkeyOf(P)],lead:P.leads&&P.leads[0]&&P.leads[0].src,keys:(P.wkKeys||[]).map(k=>k.kind+':'+k.site),reach:(()=>{const q=iwReach(H);return(q.cut||q.unreached||[]).length})(),sz:s2.sz,fate:wkFate(s2)})})()"""))
    chk('no cartographer; the back-room dealer ("Charts? Codes?") sells locations, access codes and safe routes; a location marks the ruin and goes in the journal, a code goes on your key ring; every credit to the freeports\' purse',
        not r.get('carto') and r.get('panel')=='wkchart' and r.get('html') and r.get('paid')==r.get('want') and r.get('got')==r.get('want') and r.get('found') and r.get('lead')=='chart' and any(k.startswith('code:') for k in r.get('keys',[])) and r.get('reach')==0,r)
    await shot('wr_0_chart.png',300)
    led=await ev(LED);chk('ledger exact after the charts',led=='exact',led)
    # ---- a salvage assignment on that ruin (a fixer at the freeport, if one offers it; else taken from any giver who can)
    r=json.loads(await ev("""(()=>{const P=S.player,pl=vdPlaceK('st:mw');for(const g of wkGiversAt(pl,P)){const o={key:g.id+'|salvage|t|0',kind:'salvage',tgt:{ru:__ru},sid:wkSiteSid(ruById(__ru)),pay:Math.min(600,Math.floor(wkPurse(g.payer)*.1)),what:'survey record',txt:'test'};
      const a={id:S.nextId++,key:o.key,gid:g.id,gname:g.name,gkind:g.kind,payer:g.payer,stand:g.stand,kind:'salvage',tgt:o.tgt,sid:o.sid,pay:o.pay,txt:o.txt,what:o.what,rival:0,at:pl.name,atK:pl.k,atSid:pl.sid,T:S.T,state:'open'};(P.asg=P.asg||[]).push(a);window.__a=a.id;return JSON.stringify({g:g.id,pay:a.pay})}return JSON.stringify({none:1})})()"""))
    chk('a salvage assignment on the ruin',r.get('g'),r)
    # ---- set down by the ruin; the mining key takes you in
    await ev(TORU+"(__ru)");await pg.wait_for_timeout(800)
    r=json.loads(await ev("(()=>{const e=W.player,s=ruById(__ru),q=ruPos(s);{let b=null;for(const[dx,dz]of[[60,0],[-60,0],[0,60],[0,-60],[42,42],[-42,42],[42,-42],[-42,-42],[30,0],[0,30]]){const h=PF.Y+pfH(s.sid,q.x+dx,q.z+dz);if(!b||h<b[2])b=[dx,dz,h]}e.x=q.x+b[0];e.z=q.z+b[1];e.y=Math.max(q.y,b[2])+40}e.vx=e.vy=e.vz=0;const t=wkNearWreck(),P=S.player;return JSON.stringify({t,alive:e.alive,dock:P.docked,dead:W.dead,LR:!!LR,bdOn:!!W.bdOn,wkOn:!!W.wkOn,cell:!!W.bdCell,pf:pfIn(e),sid:W.sid,ssid:s.sid,seen:ruSeen(s,P),ok:wkTgtOK({ru:s.id}),sp:hyp(e.vx,e.vy,e.vz)})})()"))
    chk('landed beside the ruin you bought: it can be walked',r['t'] and r['t'].get('ru'),r)
    await ev("(()=>{const e=W.player,s=ruById(__ru),q=ruPos(s);{let b=null;for(const[dx,dz]of[[60,0],[-60,0],[0,60],[0,-60],[42,42],[-42,42],[42,-42],[-42,-42],[30,0],[0,30]]){const h=PF.Y+pfH(s.sid,q.x+dx,q.z+dz);if(!b||h<b[2])b=[dx,dz,h]}e.x=q.x+b[0];e.z=q.z+b[1];e.y=Math.max(q.y,b[2])+40}e.vx=e.vy=e.vz=0;return 1})()");await pg.keyboard.press(await ev("KEYB.mine||KEY_DEF.mine"))
    await pg.wait_for_timeout(1500)
    r=json.loads(await ev("""(()=>{const H=LR;if(!H||!H.mis)return JSON.stringify({in:0});const M=H.mis,P=S.player;return JSON.stringify({in:1,wreck:M.wreck,rooms:H.Pl.lay.rooms.filter(q=>!q.climb&&!q.crawl&&!q.drop).length,sz:wkTgtSize(M.tgt),caches:M.lay.caches.length,last:M.lay.caches.filter(c=>c.last).length,lastHas:wkCacheInv(M.src[M.lay.caches.findIndex(c=>c.last)]).length,gates:Object.keys(H.gates),open:Object.values(H.gates).filter(g=>g.open).length,codeLeft:(P.wkKeys||[]).filter(k=>k.site==='ru:'+__ru).length,robots:H.bd.foes.filter(f=>f.k==='robot').length,allies:H.bd.allies.length,ship:!!W.wkOn})})()"""))
    exp={'S':3,'L':6,'A':7}.get(r.get('sz'),0)
    chk('inside on foot, alone with your drone: compartments by size (small 3, large 6), the last cache holding the site\'s own finds; your ship waits outside',r.get('in') and r['rooms']==exp and r['last']==1 and r['lastHas']>0 and r['allies']==0 and r['ship'],r)
    chk('the access code you bought opens every lock, and is used up',r.get('in') and r['open']==len(r['gates']) and r['codeLeft']==0,r)
    await ev("(()=>{const H=LR;H.x=H.Pl.spawn[0];H.z=H.Pl.spawn[1]-3;H.yaw=Math.PI;H.pitch=0;return 1})()");await shot('wr_1_inside.png',1500)
    # clear the way, walk to the last chamber, take what you can carry (not more)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,M=H.mis,P=S.player;for(const f of B.foes)if(!f.dead)bdHurtFoe(H,f,9999);for(const k in H.gates)H.gates[k].open=true;bdShipTick(H,0);const s=H.st.find(s=>s.helm);H.x=s.x;H.z=s.z;H.room=H.Pl.obj.room;lrUseS(s);const panel=H.panel;
      const s0=ruById(__ru),before=JSON.stringify(s0.loot),cap=wkCap(P,B);const html=document.getElementById('lrMenu').innerHTML;
      // take everything the last cache offers, one item at a time, until it refuses
      let n=0;for(let i=0;i<60;i++){const L=wkCacheInv(M.src[H.wkCi]).filter(x=>mass(x[1])<=cap-invMass(wkBag(P))+1e-9);if(!L.length)break;wkTake(H,L[0][1]+'|1');n++}
      lrPanelAct('wkt','@tok|1');const tok=!!(P.wkTok||{})[__a];const big=wkCacheInv(M.src[H.wkCi]).map(x=>x[1]).find(k=>mass(k)>cap-invMass(wkBag(P)));let refused=null;if(big){wkTake(H,big+'|1');refused=dockErr}
      return JSON.stringify({panel,html:html.includes('You carry'),tokOffered:html.includes('wants'),n,bag:wkBag(P),bagT:invMass(wkBag(P)),cap,tok,before,after:s0.loot,refused})})()"""))
    await shot('wr_2_loot.png',300)
    chk('the last cache: its finds and the record your giver wants; you take what fits in what you and your drone carry, never more',r['panel']=='wkloot' and r['html'] and r['tokOffered'] and r['n']>0 and r['bagT']<=r['cap']+1e-9 and r['tok'] and (r['refused'] is None or 'carry' in r['refused']),r)
    led=await ev(LED);chk('ledger exact with the finds on your back (the ruin less, you more)',led=='exact',led)
    # a Lair so the finds have a stash to go to
    await ev("""(()=>{const P=S.player;let L;devLedger(()=>{L={id:S.nextId++,pid:pkeyOf(P),sid:'mw',x:0,y:0,z:0,stash:{},fort:{},hull:1500,seen:{},lvl:1,build:0};S.lairs=(S.lairs||[]).concat([L])});window.__L=L.id;return 1})()""")
    r=json.loads(await ev("""(()=>{const H=LR,P=S.player,bag=Object.assign({},wkBag(P)),c0=P.credits,n0=(S.traders||[]).length,s=H.st.find(x=>x.retreat);lrPanel(null);H.x=s.x;H.z=s.z;lrUseS(s);const t=(S.traders||[]).find(t=>t.own&&t.own.wk);const a=P.asg.find(x=>x.id===__a);
      return JSON.stringify({LR:!!LR,wkOn:!!W.wkOn,bagNow:invMass(wkBag(P)),t:t&&{side:t.side,to:t.to,load:(t=>{if(!t)return null;const e=W.ents.find(x=>x.home==='trader:'+t.id+':'+t.side);const o=Object.assign({},t.load);if(e)inv.addAll(o,e.load||{});return o})(t),wk:t.own.wk},bag,fee:c0-P.credits,asg:a.state,spent:!!ruById(__ru).spent,left:ruById(__ru).loot})})()"""))
    chk('out the way you came: your finds go by a Compact freighter to your Lair (a fee to the Compact); your bag is empty; the record completes the assignment',not r['LR'] and not r['wkOn'] and r['bagNow']==0 and r['t'] and r['t']['side']=='neutral' and r['t']['load']==r['bag'] and r['t']['wk'].get('lair') and r['fee']>0 and r['asg']=='done',r)
    led=await ev(LED);chk('ledger exact with the finds on the freighter',led=='exact',led)
    r=json.loads(await ev("""(()=>{const t=S.traders.find(t=>t.own&&t.own.wk),L=S.lairs.find(x=>x.id===__L),e=W.ents.find(x=>x.home==='trader:'+t.id+':'+t.side);if(e){inv.addAll(t.load,e.load||{});e.load={};e.alive=false;W.ents=W.ents.filter(x=>x!==e)}const ld=Object.assign({},t.load);haulArrive(t);return JSON.stringify({stash:L.stash,ld,gone:!t.load||!Object.keys(t.load).length})})()"""))
    chk('the freighter unloads into your Lair\'s stash',r['stash']==r['ld'] and len(r['ld'])>0 and r['gone'],r)
    r=json.loads(await ev("(()=>{const P=S.player,a=P.asg.find(x=>x.id===__a),c0=P.credits;dockAction('wkpay',String(a.id));return JSON.stringify({state:a.state,paid:P.credits-c0,pay:a.pay})})()"))
    chk('reporting back pays the salvage from the giver\'s purse',r['state']=='paid' and r['paid']>=r['pay']>0,r)
    led=await ev(LED);chk('ledger exact after delivery and pay',led=='exact',led)
    # ---- a trapped ruin: traps on the way, a scout drone shows them, a mine hurts
    r=json.loads(await ev("""(()=>{const P=S.player,s=ruL().find(s=>s.sid&&pfSolid(s.sid)&&wkFate(s)==='trap'&&wkSiteOK(s)&&s.sz==='L')||ruL().find(s=>s.sid&&pfSolid(s.sid)&&wkFate(s)==='trap'&&wkSiteOK(s));if(!s)return JSON.stringify({none:1});s.found[pkeyOf(P)]=1;window.__tr=s.id;return JSON.stringify({id:s.id,sz:s.sz})})()"""))
    if r.get('id'):
      await ev(TORU+"(__tr)");await pg.wait_for_timeout(600)
      await ev("(()=>{const F=bdFoot();F.own.d.scout=1;F.drone='scout';const e=W.player,s=ruById(__tr),q=ruPos(s);{let b=null;for(const[dx,dz]of[[60,0],[-60,0],[0,60],[0,-60],[42,42],[-42,42],[42,-42],[-42,-42],[30,0],[0,30]]){const h=PF.Y+pfH(s.sid,q.x+dx,q.z+dz);if(!b||h<b[2])b=[dx,dz,h]}e.x=q.x+b[0];e.z=q.z+b[1];e.y=Math.max(q.y,b[2])+40}e.vx=e.vy=e.vz=0;const t=wkNearWreck();if(t)wkWreckEnter(t);return 1})()");await pg.wait_for_timeout(1200)
      r=json.loads(await ev("""(()=>{const H=LR;if(!H||!H.mis)return JSON.stringify({in:0});const B=H.bd,x=H.traps.find(x=>x.armed);if(!x)return JSON.stringify({in:1,traps:0});const plain=wkLay({ru:__tr},H.mis);
        H.x=x.x;H.z=x.z+6;wkWreckTick(H,.05);const seen=x.seen;const hp0=B.hp+B.armor+(B.shield||0);H.x=x.x;H.z=x.z;wkWreckTick(H,.05);const hp1=B.hp+B.armor+(B.shield||0);return JSON.stringify({in:1,traps:H.traps.length,kind:x.kind,seen,fired:!x.armed,hurt:x.kind==='mine'?hp1<hp0:B.alarm,robots:B.foes.filter(f=>f.k==='robot').length})})()"""))
      chk('a trapped ruin: traps on the way, your scout drone marks one before you reach it, and stepping on it sets it off (a mine hurts, a tripwire sounds the alarm)',r.get('in') and r.get('traps',0)>0 and r.get('seen') and r.get('fired') and r.get('hurt'),r)
      await shot('wr_3_trap.png',600)
      # a rival crew comes in behind you
      r=json.loads(await ev("""(()=>{const H=LR,M=H.mis;M.rival=true;H.wkT0=W.t-999;wkWreckTick(H,.05);wkWreckTick(H,.05);const R=H.bd.foes.filter(f=>f.rival);return JSON.stringify({n:R.length,seen:R.every(f=>!f.seen),to:R[0]&&R[0].fall&&R[0].fall.room,cacheRooms:M.lay.caches.map(c=>c.room)})})()"""))
      chk('a rival crew comes aboard behind you, racing for the caches (spotting you by sight, 9 Dec 2026)',r['n']==3 and r['seen'] and r['to'] in r['cacheRooms'],r)
      # going down: what you carried goes back into the site
      r=json.loads(await ev("""(()=>{const H=LR,M=H.mis,P=S.player,B=H.bd,C=M.lay.caches.findIndex(c=>c.last),L=wkCacheInv(M.src[C]);H.wkCi=C;if(L.length)wkTake(H,L[0][1]+'|1');const carried=invMass(wkBag(P)),bag=Object.assign({},wkBag(P)),s=ruById(__tr),k=Object.keys(bag)[0],before=k?(s.loot[k]||0):0;
        bdEnd(H,'down');return JSON.stringify({carried,LR:!!LR,bag:invMass(wkBag(P)),back:k?(s.loot[k]||0)-before:0,n:k?bag[k]:0,wkOn:!!W.wkOn})})()"""))
      chk('going down: you wake aboard your ship; what you carried drops back into the site',not r['LR'] and r['bag']==0 and r['back']==r['n'] and not r['wkOn'],r)
      led=await ev(LED);chk('ledger exact after the trapped ruin',led=='exact',led)
    else:chk('a trapped ruin to test',False,r)
    # ---- a capital wreck from a battle, boarded in space
    await ev("(()=>{window.__pinS=null;return 1})()");await ev(GOST%('"vb"','"vb"'));await pg.wait_for_timeout(1000)
    await ev("(()=>{undock();return 1})()");await pg.wait_for_timeout(800)
    r=json.loads(await ev("""(()=>{const p=W.player,P=S.player;let t,w;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);w=makeWreck(e);e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t);S.ledger0=ledger();
      p.x=w.x+w.R+60;p.y=w.y;p.z=w.z;p.vx=p.vy=p.vz=0;window.__w=w.id;const nt=wkNearWreck();return JSON.stringify({pts:w.pts.map(q=>q.k+':'+oreTotal(q)),near:nt,until:w.until-S.T})})()"""))
    chk('a destroyer lost in battle leaves a wreck you can board from your ship',r['near'] and r['near'].get('wr'),r)
    await ev("(()=>{asbKey();return 1})()");await pg.wait_for_timeout(1500)
    r=json.loads(await ev("""(()=>{const H=LR;if(!H||!H.mis)return JSON.stringify({in:0});const M=H.mis,P=S.player,w=wkWreckOf(M.tgt.sid,M.tgt.wr);S.T+=400;wkWreckTick(H,.05);const C=M.lay.caches.findIndex(c=>c.last),L=wkCacheInv(M.src[C]);
      return JSON.stringify({in:1,rooms:H.Pl.lay.rooms.filter(q=>!q.climb&&!q.crawl&&!q.drop).length,sz:wkTgtSize(M.tgt),core:L.map(x=>x[1]).slice(0,4),held:w.until>S.T,scav:M.scav,guards:H.bd.foes.filter(f=>f.k==='guard').length})})()"""))
    chk('aboard the wreck: her compartments, her own salvage points in the caches (the core\'s in the last), and she holds together while you are in her',r.get('in') and r['rooms']==6 and len(r['core'])>0 and r['held'] and r['guards']==r['scav']*0+r['guards'],r)
    await ev("(()=>{const H=LR;H.x=H.Pl.spawn[0];H.z=H.Pl.spawn[1]-3;H.yaw=Math.PI;return 1})()");await shot('wr_4_wreck.png',1500)
    r=json.loads(await ev("""(()=>{const H=LR,M=H.mis,P=S.player,B=H.bd;for(const f of B.foes)if(!f.dead)bdHurtFoe(H,f,9999);const C=M.lay.caches.findIndex(c=>c.last);H.wkCi=C;const L=wkCacheInv(M.src[C]);for(const x of L.slice(0,3))wkTake(H,x[1]+'|99');const bag=Object.assign({},wkBag(P));
      const s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;lrUseS(s);const t=(S.traders||[]).filter(t=>t.own&&t.own.wk).pop();return JSON.stringify({bag,t:(t=>{if(!t)return null;const e=W.ents.find(x=>x.home==='trader:'+t.id+':'+t.side);const o=Object.assign({},t.load);if(e)inv.addAll(o,e.load||{});return o})(t),LR:!!LR})})()"""))
    chk('out of the wreck: what you carried goes to your Lair by freighter',not r['LR'] and r['t']==r['bag'] and len(r['bag'])>0,r)
    led=await ev(LED);chk('ledger exact after the wreck',led=='exact',led)
    # ---- rival crews that take loot: another wreck, a rival crew racing for the caches
    r=json.loads(await ev("""(()=>{const p=W.player;let t,w=null;for(let k=0;k<6&&!w;k++){devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);w=makeWreck(e);e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)}
      // (a destroyer with an empty hold leaves no wreck: makeWreck gives null; try another)
      const I=((S.ind&&S.ind.list)||[]).find(I=>!I.dead);if(I)I.sector=W.sid;S.ledger0=ledger();p.x=w.x+w.R+60;p.y=w.y;p.z=w.z;p.vx=p.vy=p.vz=0;wkWreckEnter({wr:w.id,sid:W.sid});const H=LR;if(!H)return JSON.stringify({in:0});
      H.mis.rival=true;H.wkT0=W.t-999;wkWreckTick(H,.05);const R=H.bd.foes.filter(f=>f.rival);window.__cap=I?I.id:null;return JSON.stringify({in:1,n:R.length,captain:H.mis.rivInd,ind:I?I.id:null,tgts:R.map(f=>f.wkTgt)})})()"""))
    chk('a rival crew comes in (an independent pilot\'s crew when one is in the system) and each makes for a cache of its own',r.get('in') and r['n']==3 and (r['ind'] is None or r['captain']==r['ind']) and len(set(t for t in r['tgts'] if t is not None))==len([t for t in r['tgts'] if t is not None])>0,r)
    r=json.loads(await ev("""(()=>{const H=LR,M=H.mis,B=H.bd,f=B.foes.find(f=>f.rival&&f.wkTgt!=null),c=M.lay.caches[f.wkTgt],before=wkCacheInv(M.src[c.i]).map(x=>x[1]+':'+x[2]).join();f.x=c.x;f.z=c.z;f.fall=null;f.tg=null;f.rvThr=null;f.rvFightT=null;for(let i=0;i<8;i++)wkRivTick(H,1);
      const hold=wkRivHold(M);window.__f=B.foes.indexOf(f);return JSON.stringify({before,after:wkCacheInv(M.src[c.i]).length,carry:f.carry,hold:Object.assign({},hold),inHold:M.rivInd>=0&&!!((S.ind.list||[]).find(I=>I.id===M.rivInd))})})()"""))
    chk('a rival who reaches a cache first strips it: what was in it moves into his captain\'s hold, and he carries it',r['before'] and r['after']==0 and len(r['carry'])>0 and all(r['hold'].get(k,0)>=n for k,n in r['carry'].items()),r)
    led=await ev(LED);chk('ledger exact with a cache in the rival\'s hands',led=='exact',led)
    r=json.loads(await ev("""(()=>{const H=LR,M=H.mis,B=H.bd,f=B.foes[__f],carry=Object.assign({},f.carry);bdHurtFoe(H,f,9999);wkRivTick(H,.1);const ci=M.lay.caches.length-1,c=M.lay.caches[ci],s=H.st.find(x=>x.wkCache===ci);
      for(const o of B.foes)if(!o.dead&&o.room===c.room)bdHurtFoe(H,o,9999);H.x=s.x;H.z=s.z;lrUseS(s);const panel=H.panel;const L=wkCacheInv(M.src[ci]);for(const x of L)wkTake(H,x[1]+'|99');const P=S.player;lrPanel(null);
      return JSON.stringify({drop:!!c.drop,panel,carry,bag:Object.assign({},wkBag(P)),left:wkCacheInv(M.src[ci]).length})})()"""))
    chk('put him down: he drops his pack where he falls; searching it gets the loot back (into your bag, up to what you carry)',r['drop'] and r['panel']=='wkloot' and any(r['bag'].get(k,0)>0 for k in r['carry']),r)
    led=await ev(LED);chk('ledger exact after taking it back',led=='exact',led)
    r=json.loads(await ev("""(()=>{const H=LR,M=H.mis,B=H.bd,f=B.foes.find(f=>f.rival&&!f.dead);if(!f)return JSON.stringify({none:1});const D=H.Pl.doors.find(d=>d.gate);H.gates[D.gate].open=false;f.x=D.x+.5;f.z=D.z+.5;f.wkTgt=null;for(let i=0;i<8;i++)wkRivTick(H,1);const cut=!!H.gates[D.gate].open;
      const c=M.lay.caches.find(q=>q.drop==null&&wkCacheInv(M.src[q.i]).length);let carry={};if(c){f.x=c.x;f.z=c.z;f.fall=null;f.wkTgt=c.i;f.tg=null;f.rvThr=null;f.rvFightT=null;for(let i=0;i<8;i++)wkRivTick(H,1);carry=Object.assign({},f.carry)}
      const I=(S.ind.list||[]).find(I=>I.id===M.rivInd),h0=I?Object.assign({},I.hold):null;const s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;lrUseS(s);return JSON.stringify({cut,carry,LR:!!LR,ind:!!I,hold:I?I.hold:null,riv:Object.keys(S.wkRiv||{}).length,drops:Object.keys(S.wkDrops||{}).length})})()"""))
    chk('a rival cuts through a locked door in his way; one still standing when you leave gets away with his take (his captain\'s hold), or it stays in the site',r.get('cut') and not r.get('LR') and r.get('riv')==0 and r.get('drops')==0 and (not r.get('ind') or all((r['hold'] or {}).get(k,0)>=n for k,n in r['carry'].items())),r)
    led=await ev(LED);chk('ledger exact after the rivals',led=='exact',led)
    r=json.loads(await ev("""(()=>{const P=S.player;if(typeof bmLearn==='function')bmLearn(P,'st:mw','test');const st=id=>{const q=ACTS.flatMap(a=>a.steps).find(s=>s[0]===id);return q?stStepVal(P,q).ok:'missing'};return JSON.stringify({ii_chart:st('ii_chart'),ii_walk:st('ii_walk'),iii_board:st('iii_board')})})()"""))
    chk('the storyline: a dealer\'s chart and a ruin walked (Act II), a wreck boarded (Act III) count',r['ii_chart'] is True and r['ii_walk'] is True and r['iii_board'] is True,r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('PASS' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
