# usage: python3 tools/tests/mp_wreck.py $PWD/index.html  (DG_OUT=<folder> keeps screenshots)
# Walk around step 5b (7 Dec 2026): a co-op guest in a wreck walk. The host goes aboard a battle wreck on foot; the guest in the
# same system is told, comes alongside and presses the mining key: they are inside in their own body, in a copy of the same
# interior (the host's game runs it). Each pilot their own bag: the guest takes from a cache through the host (in their name, up to
# what they can carry), the host takes from it too; the caches show the same contents on both screens. The guest leaves the way
# they came: their finds go to their own base by freighter; the host's walk ends and the host's go to the host's. Ledger exact.
import json,os
from mpkit import run
J=json.dumps
OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def shot(pg,name):
    if OUT:
      await K.wait(1200)
      try:await pg.screenshot(path=os.path.join(OUT,name),timeout=90000)
      except Exception as e:print('  (no screenshot: %s)'%str(e)[:80],flush=True)
  await G("(()=>{htLock=function(){};return 1})()");await Hh("(()=>{htLock=function(){};return 1})()")
  await K.undock()
  gs=await G("S.player.sector")
  r=await Hh("""(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;enterSector(%s);BRD.g.see=0;BRD.r.see=0;BRD.drone.see=0;return P.sector})()"""%(J(gs),J(gs)))
  chk('host and guest in one system (%s)'%gs,r==gs,r)
  await K.wait(2500)
  # a destroyer's wreck from a battle beside the host; the host goes in
  r=json.loads(await Hh("""(()=>{const p=W.player;let t,w;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);w=makeWreck(e);e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t);S.ledger0=ledger();
    p.x=w.x+w.R+60;p.y=w.y;p.z=w.z;p.vx=p.vy=p.vz=0;window.__w=w.id;const k=asbKey();return JSON.stringify({k,LR:!!LR,wreck:!!(LR&&LR.mis&&LR.mis.wreck),rooms:LR&&LR.Pl.ord.length})})()"""))
  chk('the host goes into the wreck on foot in a shared galaxy',r['LR'] and r['wreck'],r)
  ok=False
  for i in range(20):
    if await G("!!(MP.wkco&&MP.wkco.on)"):ok=True;break
    await K.wait(500)
  chk('the guest in the system is told the host has gone in',ok,await G("JSON.stringify(MP.wkco||null)"))
  # alone, a guest cannot go into a site in a shared galaxy; alongside the host's ship, the mining key follows them in
  await G("(()=>{const on=MP.wkco,p=W.player;p.x=on.x+80;p.y=on.y;p.z=on.z;p.vx=p.vy=p.vz=0;window.__gp=setInterval(()=>{if(!LR&&W.player){W.player.x=on.x+80;W.player.y=on.y;W.player.z=on.z;W.player.vx=W.player.vy=W.player.vz=0}},30);return 1})()")
  await K.wait(2500)
  await G("(()=>{asbKey();return 1})()")
  for i in range(30):
    if await G("!!(LR&&LR.mirror&&LR.bd)"):break
    await K.wait(500)
  rg=json.loads(await G("(()=>{const H=LR;return JSON.stringify({LR:!!H,mirror:!!(H&&H.mirror),wreck:!!(H&&H.mis&&H.mis.wreck),rooms:H&&H.Pl.ord.length,caches:H&&H.mis.lay.caches.length})})()"))
  rh=json.loads(await Hh("(()=>{const M=LR.bd.mates&&LR.bd.mates.clipid1;return JSON.stringify({mate:!!M,rooms:LR.Pl.ord.length,caches:LR.mis.lay.caches.length,bag:S.pilots.clipid1.wkBag||{}})})()"))
  chk('the guest follows the host in: the same interior (rooms and caches), the host\'s game runs it',rg['LR'] and rg['mirror'] and rg['wreck'] and rh['mate'] and rg['rooms']==rh['rooms'] and rg['caches']==rh['caches'],{'guest':rg,'host':rh})
  await G("(()=>{const H=LR;H.yaw=Math.PI;return 1})()");await shot(K.C,'mpw_0_guest_inside.png')
  # the host clears the way; the guest walks to the last cache and takes from it (through the host, in their name)
  await Hh("(()=>{const H=LR,B=H.bd;for(const f of B.foes)if(!f.dead)bdHurtFoe(H,f,9999);for(const k in H.gates)H.gates[k].open=true;bdShipTick(H,0);return 1})()")
  await G("(()=>{const H=LR,s=H.st.find(s=>s.helm);H.x=s.x;H.z=s.z;return 1})()");await K.wait(2000)
  r=json.loads(await G("(()=>{const H=LR,s=H.st.find(s=>s.helm);lrUseS(s);const X=H.cg.wk||{},ci=H.wkCi,L=(X.c||[])[ci]||[];const it=L.find(x=>mass(x[0])<=X.cap)||L[0];window.__k=it&&it[0];if(it)lrPanelAct('wkt',it[0]+'|1');return JSON.stringify({panel:H.panel,cap:X.cap,items:L,k:it&&it[0]})})()"))
  await K.wait(2500)
  rh=json.loads(await Hh("(()=>{const P=S.pilots.clipid1;return JSON.stringify({gbag:P.wkBag||{},hbag:S.player.wkBag||{}})})()"))
  rg=json.loads(await G("(()=>{const X=LR.cg.wk||{};return JSON.stringify({bag:X.bag||{},msg:dockErr,panel:LR.panel})})()"))
  chk('the guest opens the last cache (F) and takes from it: the host takes it into the GUEST\'s bag, not the host\'s, and the guest sees it',r['panel']=='wkloot' and r['k'] and rh['gbag'].get(r['k'],0)>=1 and not rh['hbag'] and rg['bag'].get(r['k'],0)>=1,{'take':r,'host':rh,'guest':rg})
  await shot(K.C,'mpw_1_guest_loot.png')
  # the host takes from the same cache into the host's own bag
  r=json.loads(await Hh("(()=>{const H=LR,M=H.mis,ci=M.lay.caches.findIndex(c=>c.last);H.wkCi=ci;const L=wkCacheInv(M.src[ci]);if(L.length)wkTake(H,L[0][1]+'|1');return JSON.stringify({hbag:wkBag(S.player),gbag:S.pilots.clipid1.wkBag})})()"))
  chk('the host takes from the same cache into the host\'s own bag; each pilot their own',len(r['hbag'])>0 and len(r['gbag'])>0,r)
  await K.ledger('with two bags full')
  # the guest leaves the way they came: their finds to their own base
  gb=r['gbag']
  await G("(()=>{const H=LR,s=H.st.find(s=>s.retreat);H.x=s.x;H.z=s.z;lrUseS(s);return 1})()");await K.wait(3000)
  rh=json.loads(await Hh("""(()=>{const P=S.pilots.clipid1,t=(S.traders||[]).find(t=>t.own&&t.own.k==='clipid1'&&t.own.wk!==undefined);const e=t&&W.ents.find(x=>x.home==='trader:'+t.id+':'+t.side),ld=t?Object.assign({},t.load):{};if(e)inv.addAll(ld,e.load||{});return JSON.stringify({mate:!!(LR&&LR.bd.mates&&LR.bd.mates.clipid1),bag:P.wkBag||{},t:!!t,ld,hold:P.cargo})})()"""))
  rg=json.loads(await G("(()=>JSON.stringify({LR:!!LR,feed:FEED.slice(-2).map(f=>f.msg.slice(0,120))}))()"))
  got=rh['ld'] if rh['t'] else rh['hold']
  chk('the guest leaves: out of the walk on both screens, their bag emptied into a freighter to their own base (or their hold)',not rg['LR'] and not rh['mate'] and not rh['bag'] and all(got.get(k,0)>=n for k,n in gb.items()),{'host':rh,'guest':rg,'bag':gb})
  await K.ledger('after the guest left')
  # the guest goes back in, takes again; then the host's walk ends with the guest inside: both come out, each with their own finds
  await K.wait(2000);await G("(()=>{asbKey();return 1})()")
  for i in range(30):
    if await G("!!(LR&&LR.mirror&&LR.bd)"):break
    await K.wait(500)
  await G("(()=>{const H=LR,s=H.st.find(s=>s.helm);H.x=s.x;H.z=s.z;return 1})()");await K.wait(2000)
  await G("(()=>{const H=LR,s=H.st.find(s=>s.helm);lrUseS(s);const X=H.cg.wk||{},L=(X.c||[])[H.wkCi]||[];if(L[0])lrPanelAct('wkt',L[0][0]+'|1');return 1})()");await K.wait(2500)
  gb=json.loads(await Hh("JSON.stringify(S.pilots.clipid1.wkBag||{})"))
  r=json.loads(await Hh("(()=>{const H=LR,s=H.st.find(s=>s.retreat);H.x=s.x;H.z=s.z;lrUseS(s);return JSON.stringify({LR:!!LR,bag:S.player.wkBag||{},gbag:S.pilots.clipid1.wkBag||{},sent:(S.traders||[]).filter(t=>t.own&&t.own.wk!==undefined&&t.own.k==='clipid1').length})})()"))
  await K.wait(2500);rg=json.loads(await G("(()=>JSON.stringify({LR:!!LR}))()"))
  chk('the host\'s walk ends with the guest inside: both come out; the host\'s bag and the guest\'s own finds sent on',len(gb)>0 and not r['LR'] and not r['bag'] and not r['gbag'] and r['sent']>=2 and not rg['LR'],{'host':r,'guest':rg,'gbag':gb})
  await G("(()=>{clearInterval(__gp);return 1})()")
run(body)
