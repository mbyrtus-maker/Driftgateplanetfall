# Server-run on-foot runs, stage 1 (936_srvruns.js), through the real galaxy server: two guests, each beside a battle wreck in
# their own system, go in on their own at the same time (the server runs both runs at once; its own pilot is in neither); each
# leads: their body moves the run's, the server clears the guards for the test, a guest walks to the core and takes from it
# into their own bag (on the server), uses a door, and goes out the way in: their finds leave by freighter for their base, the
# run is gone from the server, the guest is back in their ship. Ledger exact.
#   python3 tools/tests/persist_srvwalk.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
WRECK="""(pid=>{let w=null;runAs(pid,()=>{let t;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);w=makeWreck(e);e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)});S.ledger0=ledger();return JSON.stringify(w?{id:w.id,x:w.x,y:w.y,z:w.z,R:w.R,sid:S.pilots[pid].sector}:null)})"""
async def body(K):
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  GS={'clipid1':K.G,'clipid2':G2}
  for pid in GS:
    await GS[pid]("(()=>{if(S.player.docked){dockTab='home';undock()}return 1})()")
  await K.wait(4000)
  W={}
  for pid,g in GS.items():
    w=json.loads(await K.Hh(WRECK+f"('{pid}')"));W[pid]=w;print(pid,'wreck',w,flush=True)
  await K.wait(3000)
  for pid,g in GS.items():
    w=W[pid]
    r=json.loads(await g(f"""(()=>{{const p=W.player;p.x={w['x']}+{w['R']}+60;p.y={w['y']};p.z={w['z']};p.vx=p.vy=p.vz=0;const n=wkNearWreck();return JSON.stringify({{near:n,sec:S.player.sector,docked:S.player.docked,wr:((S.sectors[W.sid]||{{}}).wrecks||[]).map(w=>w.id),pf:pfIn(p),alive:p.alive,LR:!!LR,wk:!!W.wkOn,bd:!!W.bdOn,dead:!!W.dead}})}})()"""))
    K.check(f'{pid}: beside its wreck, the guest sees it can go in',r['near'] and r['near'].get('wr'),r)
  await K.wait(1500)
  for pid,g in GS.items():await g("(()=>{asbKey();return 1})()")
  await K.wait(5000)
  srv=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN),LR:!!LR,me:S.player.docked})"))
  K.check('the server runs both walks at once, its own pilot in neither',sorted(srv['runs'])==['clipid1','clipid2'] and not srv['LR'],srv)
  for pid,g in GS.items():
    r=json.loads(await g("(()=>{const H=LR;return JSON.stringify({in:!!H,mirror:!!(H&&H.mirror),lead:!!(H&&H.mis&&H.mis.lead),name:H&&H.mis&&H.mis.name,foes:H&&H.bd?H.bd.foes.length:0,ob:H&&H.cg&&H.cg.ob})})()"))
    K.check(f'{pid}: inside, leading it (the server\'s copy moves the guards)',r['in'] and r['mirror'] and r['lead'],r)
  # the guest walks: its place reaches the server's run
  r=json.loads(await K.G("(()=>{const H=LR,s=H.st.find(x=>x.helm)||H.st.find(x=>x.wkCache!==undefined);H.x=s.x+.3;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return JSON.stringify({x:H.x,z:H.z,id:s.id})})()"))
  await K.wait(1500)
  h=json.loads(await K.Hh("(()=>{const H=SRUN.clipid1.H;return JSON.stringify({x:H.x,z:H.z})})()"))
  K.check('the leader\'s steps move the run\'s body on the server',abs(h['x']-r['x'])<.05 and abs(h['z']-r['z'])<.05,[r,h])
  # the guards cleared on the server; the core opened and taken from into the guest's own bag
  await K.Hh("(()=>{const R=SRUN.clipid1;srvIn(R,()=>{for(const f of LR.bd.foes)if(!f.dead)bdHurtFoe(LR,f,9999)});return 1})()")
  await K.wait(1500)
  r=json.loads(await K.G("(()=>{const H=LR,s=H.st.find(x=>x.helm)||H.st.find(x=>x.wkCache!==undefined);H.site.use(H,s);const ci=H.wkCi,X=(H.cg&&H.cg.wk)||{c:[]};const it=(X.c[ci]||[]);for(const[k,n]of it.slice(0,3))H.site.panelAct(H,'wkt',k+'|'+n);return JSON.stringify({ci,panel:H.panel,items:it})})()"))
  await K.wait(2500)
  bag=json.loads(await K.Hh("JSON.stringify(S.pilots.clipid1.wkBag||{})"))
  gb=json.loads(await K.G("JSON.stringify((LR&&LR.cg&&LR.cg.wk&&LR.cg.wk.bag)||{})"))
  K.check('the guest takes from the core into its own bag (on the server, and back on its screen)',len(bag)>0 and bag==gb,{**r,'bag':bag,'guest':gb})
  await K.G("(()=>{lrPanel(null);return 1})()")
  # a door: the leader's F at a door goes to the server, which works it
  r=json.loads(await K.G("(()=>{const H=LR,s=H.st.find(x=>x.gate||x.door||/door|hatch|console|panel/i.test(x.name||''));if(!s)return JSON.stringify({none:1,names:H.st.map(x=>x.name).slice(0,12)});H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;window.__ds=s;return JSON.stringify({name:s.name,id:s.id})})()"))
  if not r.get('none'):
    await K.wait(1200);await K.G("(()=>{LR.site.use(LR,window.__ds);return 1})()");await K.wait(2000)
    g=json.loads(await K.G("JSON.stringify({p:LR.panel,k:LR.srvP&&LR.srvP.k,html:(LR.srvP&&LR.srvP.html||'').replace(/<[^>]+>/g,' ').slice(0,120),msg:String(LR.bd.msg||'')})"))
    if g.get('k')=='hack':
      K.check('the leader\'s F at a locked door: the server\'s lock puzzle opens on the leader\'s screen',g['p']=='hack' and 'code' in g['html'],g)
      code=json.loads(await K.Hh("JSON.stringify(SRUN.clipid1.H.hack.code)"))
      for d in code:await K.G(f"(()=>{{LR.site.panelKey(LR,{d});return 1}})()");await K.wait(700)
      await K.wait(1500)
      gid=r['id']
      h=json.loads(await K.Hh(f"JSON.stringify({{open:!!SRUN.clipid1.H.gates['{gid}'].open,hack:!!SRUN.clipid1.H.hack}})"))
      g=json.loads(await K.G(f"JSON.stringify({{open:!!(LR.gates['{gid}']||{{}}).open,p:LR.panel}})"))
      K.check('the leader keys the code in: the server opens the door, the leader sees it open and the puzzle close',h['open'] and not h['hack'] and g['open'] and not g['p'],[h,g])
    else:K.check('the leader\'s F at a door or console is worked by the server (an answer comes back)',g['msg']!='',[r,g])
  else:print('no door in this wreck:',r,flush=True)
  # out the way in: the finds go by freighter to the guest's base; the run is gone; the guest is back in its ship
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(4000)
  r=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN),bag:S.pilots.clipid1.wkBag||{},fr:(S.traders||[]).filter(t=>t.own&&t.own.wk).length,frk:(S.traders||[]).filter(t=>t.own&&t.own.wk).map(t=>t.own.k)})"))
  g=json.loads(await K.G("JSON.stringify({LR:!!LR,wkOn:!!W.wkOn,feed:FEED.slice(-4).map(f=>f.msg)})"))
  K.check('out: the run is gone from the server, the guest\'s finds go by freighter, the guest is in its ship',r['runs']==['clipid2'] and not r['bag'] and any('Compact freighter' in f for f in g['feed']) and not g['LR'],{**r,**g})
  await K.ledger('after the first walk')
  # the second guest, still inside, leaves by losing its link (closes the page): its run ends on the server
  await K.C2.close();await K.wait(16000)
  r=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN)})"))
  K.check('a guest who drops out while inside: their run ends on the server',r['runs']==[],r)
pkit_run(body,two={'fac':'halcyon','cls':'interceptor','port':'mw'})
