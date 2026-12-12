# A guest through the real galaxy server (pkit.py): bags and personal goods in walk-around adventures (src/persist/1133_pgoods.js), on top of Act II's ruin steps as Matt asked (12 Dec 2026: "Get a scout. Find a ruin or a
  # wreck and explore it on foot, get the cached artifact in the last chest and bring it back to a station"; src/persist/1130_ruinstory.js).
  # A Scout finds a Small ruin, goes in on foot (the server runs the walk), takes the artifact from the last chest (the step counts),
  # leaves the way in (the artifact is in the ship's hold), docks and sells it (the next step counts). Ledger exact throughout.
  #   python3 tools/tests/persist_ruinstory.py     (build test/index.html first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.Hh(f"(()=>{{const P={H};const X=pxOf(P);X.plv=5;const St=stOf(P);for(const s of ACTS[0].steps)St.done[s[0]]=S.T;St.acts[1]=S.T;for(const id of['ii_land','ii_survey'])St.done[id]=S.T;return 1}})()")
  await K.Hh(f"(()=>{{const P={H};P.cls='scout';P.fit=null;fitOf(P);return 1}})()");await K.wait(2500)
  await K.G("(()=>{S.player.cls='scout';S.player.fit=null;fitOf(S.player);return 1})()")
  j=await K.G("stHtml(S.player)")
  K.check('journal: the ruin step in four parts','1. Get a Scout.' in j and '3. Go in on foot.' in j and '4. Take the artifact from the last chest.' in j and 'explore it on foot' in j,'')
  await K.undock();await K.wait(2000)
  await K.Hh("(()=>{S.ledger0=ledger();return 1})()")
  sid=(await GJ("JSON.stringify({s:S.player.sector})"))['s']
  r=await HJ(f"(()=>{{const s=ruL().find(s=>s.sid==={json.dumps(sid)}&&!s.spent&&!s.pool&&!s.hidden&&s.sz==='S'&&Object.keys(s.loot).some(k=>k.startsWith('a_')));if(!s)return '{{}}';s.found.clipid1=1;const q=ruPos(s);return JSON.stringify({{id:s.id,x:q.x,y:q.y,z:q.z,arts:Object.keys(s.loot).filter(k=>k.startsWith('a_'))}})}})()")
  K.check('a Small ruin with an artifact, found by the guest',r.get('id') is not None,r)
  await K.wait(3000)
  await K.G(f"""(()=>{{clearInterval(window.__hold);const p=W.player,sid=W.sid;window.__hold=setInterval(()=>{{p.x={r['x']}+120;p.z={r['z']};p.y=PF.Y+pfH(sid,p.x,p.z)+40;p.vx=p.vy=p.vz=0}},30);return 1}})()""")
  await K.wait(1500)
  n=await GJ("JSON.stringify({near:wkNearWreck()})")
  K.check('beside the ruin the guest can go in on foot',n['near'] and n['near'].get('ru')==r['id'],n)
  await K.G("clearInterval(window.__hold)")
  await K.G("(()=>{asbKey();return 1})()");await K.wait(5000)
  sr=await HJ("JSON.stringify({runs:Object.keys(SRUN)})")
  K.check('the server runs the walk','clipid1' in sr['runs'],sr)
  # caches: no heavy salvage; personal goods and the artifact
  c=await HJ("(()=>{const H=SRUN.clipid1.H,M=H.mis,P=S.pilots.clipid1;const out=M.lay.caches.map((c,i)=>({last:!!c.last,items:wkCacheInv(M.src[i]).map(x=>x[1]),pg:pgCacheFor(P,M,i).map(e=>[e.id,e.k,e.w,e.h,e.v])}));for(const f of H.bd.foes)f.dead=true;return JSON.stringify(out)})()")
  print('caches:',c)
  K.check('no heavy salvage in any cache',all(all(k.startswith(('a_','bp','alog')) for k in x['items']) for x in c),c)
  K.check('caches hold personal goods',sum(len(x['pg']) for x in c)>=2,c)
  li=[i for i,x in enumerate(c) if x['last']][0]
  async def goto_cache(ci):
    p=await HJ(f"(()=>{{const H=SRUN.clipid1.H,C=H.mis.lay.caches[{ci}],s=H.st.find(q=>q.wkCache==={ci}||(C.last&&q.helm));H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return JSON.stringify({{x:s.x,z:s.z}})}})()")
    await K.G(f"(()=>{{const H=LR;H.x={p['x']};H.z={p['z']};H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1}})()")
  await goto_cache(li)
  ids=[e[0] for e in c[li]['pg']];art=[k for k in c[li]['items'] if k.startswith('a_')][0]
  for i in ids+[art]:
    a=('@pg:'+i if i!=art else art)+'|1'
    await K.G(f"(()=>{{netSend({{t:'wkt',ci:{li},a:{json.dumps(a)}}});return 1}})()");await K.wait(1200)
  b=await HJ("(()=>{const P=S.pilots.clipid1;return JSON.stringify({me:pgOf(P).me.map(e=>[e.id,e.k,e.w,e.h,e.x,e.y]),dr:pgOf(P).dr.length,ds:pgDrStore(P),ev:stCt(P,'artcache'),bag:P.wkBag||{}})})()")
  print('bag:',b)
  K.check('personal goods and the artifact are in the bag',len(b['me'])+b['dr']==len(ids)+1 and b['ev']>=1 and art in b['bag'],b)
  await K.wait(1000)
  g=await GJ("JSON.stringify({pg:!!(LR&&LR.cg&&LR.cg.wk&&LR.cg.wk.pg),n:(LR&&LR.cg&&LR.cg.wk&&LR.cg.wk.pg?LR.cg.wk.pg.me.length:0)})")
  K.check('the guest sees its bag (from the server)',g['pg'] and g['n']>=1,g)
  # the bag panel on the guest: open with the bag key, move an item into the drone's bag, rotate it
  await K.G("(()=>{lrPanel('pgbag');return 1})()")
  h=await K.G("document.getElementById('lrMenu').innerHTML")
  K.check('the bag panel is the journal-style Inventory with its tabs','Inventory' in h and 'jr-tab' in h and 'Drone' in h and 'Aboard' in h and 'data-lr="pgc"' in h,'')
  e0=[e for e in b['me'] if not e[0].startswith('L~')][0]
  await K.G(f"(()=>{{lrPanelAct('pgs',{json.dumps(e0[0])});lrPanelAct('pgc','dr|0|0');return 1}})()");await K.wait(1500)
  m=await HJ(f"(()=>{{const f=pgFind(S.pilots.clipid1,{json.dumps(e0[0])});return JSON.stringify({{g:f&&f.g,x:f&&f.e.x,y:f&&f.e.y,w:f&&f.e.w,h:f&&f.e.h}})}})()")
  K.check('moving an item into the drone\'s bag (if it has one)',m['g']=='dr' or b['ds']==0,m)
  await K.G(f"(()=>{{PGSEL={json.dumps(e0[0])};lrPanelAct('pgr');return 1}})()");await K.wait(1500)
  m2=await HJ(f"(()=>{{const f=pgFind(S.pilots.clipid1,{json.dumps(e0[0])});return JSON.stringify({{w:f&&f.e.w,h:f&&f.e.h}})}})()")
  K.check('rotating it (or told why not)',(m2['w']==m['h'] and m2['h']==m['w']) or m['w']==m['h'],[m,m2])
  if m['g']=='dr':
    await K.G(f"(()=>{{lrPanelKey(2);PGSEL={json.dumps(e0[0])};lrPanelDraw();return 1}})()");await K.wait(800)
    if os.environ.get('SHOT'):await K.C.screenshot(path='/tmp/bag_drone.png')
    await K.G(f"(()=>{{PGSEL={json.dumps(e0[0])};lrPanelAct('pgmv');return 1}})()");await K.wait(1500)
    m3=await HJ(f"(()=>{{const f=pgFind(S.pilots.clipid1,{json.dumps(e0[0])});return JSON.stringify({{g:f&&f.g}})}})()")
    K.check('Move to your bag carries it back',m3['g']=='me',m3)
  await K.G(f"(()=>{{lrPanelKey(1);PGSEL={json.dumps(e0[0])};lrPanelDraw();return 1}})()");await K.wait(800)
  if os.environ.get('SHOT'):await K.C.screenshot(path='/tmp/bag_me.png')
  await K.G("(()=>{lrPanelKey(3);lrPanelDraw();return 1})()");await K.wait(500)
  h=await K.G("document.getElementById('lrMenu').innerHTML")
  K.check('the Aboard tab lists personal effects','Personal effects aboard' in h,'')
  await K.G("(()=>{lrPanelKey(1);PGSEL=null;return 1})()")
  await K.G("(()=>{lrPanel(null);return 1})()")
  # out the way in
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(4000)
  o=await HJ(f"(()=>{{const P=S.pilots.clipid1;return JSON.stringify({{runs:Object.keys(SRUN),fx:P.pfx.map(e=>[e.id,e.k,e.v]),cargo:P.cargo['{art}']||0,me:pgOf(P).me.length,dr:pgOf(P).dr.length}})}})()")
  K.check('out the way in: goods are personal effects, the artifact in the hold, bags empty',not o['runs'] and len(o['fx'])==len(ids) and o['cargo']>=1 and o['me']==0 and o['dr']==0,o)
  await K.ledger('after the walk')
  # fit a part if there is one; sell the rest at the Curio broker (Halcyon's capital)
  print('docked:',await K.dock())
  await K.wait(2000)
  for e in o['fx']:
    if e[1] in ('pin','spring','fins','clip','loop','dplate','dchip','apatch'):
      await K.G(f"(()=>{{netSend({{t:'pgact',op:'fit',id:{json.dumps(e[0])}}});return 1}})()");await K.wait(1500)
      f=await HJ(f"(()=>JSON.stringify({{left:S.pilots.clipid1.pfx.some(x=>x.id==={json.dumps(e[0])}),foot:S.pilots.clipid1.foot}}))()")
      print('fit',e[1],'->',f['left'])
  sid=(await HJ("JSON.stringify({s:S.pilots.clipid1.sector})"))['s']
  v=await HJ(f"(()=>{{const pl=vdPlaceK('st:{sid}');return JSON.stringify({{cu:!!pl&&cuAt(pl),v:pl?vdVendors(pl).map(x=>x.kind):[]}})}})()")
  K.check('a Curio broker at Halcyon\'s capital',v['cu'] and 'curio' in v['v'],v)
  left=(await HJ("JSON.stringify({fx:S.pilots.clipid1.pfx.map(e=>[e.id,e.v])})"))['fx']
  cr0=(await HJ("JSON.stringify({c:S.pilots.clipid1.credits})"))['c']
  r1=await K.act('vdbuy',f"st:{sid}|6|pg:deal:{left[0][0]}",2500);print('sell:',r1)
  r2=await K.act('vdbuy',f"st:{sid}|6|pg:pawn:{left[1][0]}",2500) if len(left)>1 else '(none)';print('pawn:',r2)
  cr1=(await HJ("JSON.stringify({c:S.pilots.clipid1.credits,fx:S.pilots.clipid1.pfx.length,pawn:(S.pilots.clipid1.pawn||[]).length})"))
  K.check('selling and pawning at the Curio broker pay the guest',cr1['c']>cr0 and '✓' in (r1 or ''),[cr0,cr1,r1,r2])
  if len(left)>1:
    r3=await K.act('vdbuy',f"st:{sid}|6|pg:red:{left[1][0]}",2500);print('redeem:',r3)
    K.check('redeeming a pawned item',(r3 or '').startswith('✓'),r3)
  await K.ledger('after the sales')
pkit_run(body,gport='hp',gfac='halcyon')
