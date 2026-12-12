# A guest queues a Depot module and a capital ship from the Company screen (Matt, 12 Dec 2026: "I can't add a module to a
# queue"; "Check capital ship queueing as well once shipyards are built"). Run on the persistent test copy:
#   python3 tools/tests/mp_pqueue.py $PWD/test/index.html
import json
from mpkit import run
H="S.pilots.clipid1"
async def body(K):
  # the guest owns a Depot in a free system, with an empty store
  sid=await K.Hh("Object.keys(DEF).find(s=>depCan(s))")
  await K.Hh("(()=>{const P=%s;let R;runAs('clipid1',()=>{R=depMake(P,%s,{x:0,y:0,z:0},{},{})});return R.pid})()"%(H,json.dumps(sid)))
  for i in range(30):
    if await K.G("!!S.stations[%s]"%json.dumps(sid)):break
    await K.wait(1000)
  print('depot',sid,'owner pid',await K.Hh("S.stations[%s].pid"%json.dumps(sid)))
  # the Company screen's Holdings → Modules view on the guest: a Queue button for Life support
  html=await K.G("(()=>{const P=S.player,R=S.stations[%s];return worksHtml(dockCtx()||{},P,[R.stock,P.vault||{},P.cargo],R)})()"%json.dumps(sid))
  K.check('guest: the Modules view offers Queue for a module it is short for','data-co="pqdev"' in html and '>Queue<' in html,'')
  det=await K.G("(()=>{const P=S.player,R=S.stations[%s];return coDetail(P,{R,kind:'Depot',key:'D:'+R.sid})})()"%json.dumps(sid))
  K.check('guest: the Status view\'s module buttons are not disabled','data-co="pqdev"' in det and not __import__('re').search(r'data-co="pqdev"[^>]*disabled',det),'')
  # press it on the guest's Company screen
  await K.G("(()=>{toggleCompany&&$('company').hidden&&toggleCompany();coClick('pqdev',%s+':life');return 1})()"%json.dumps(sid));await K.wait(2500)
  q=await K.Hh("JSON.stringify((%s.pq||[]).map(x=>[x.kind,x.arg,x.sid,x.by]))"%H);print('host: guest queue',q)
  K.check('host: the module is queued on the guest\'s record',json.loads(q)==[['dev','life',sid,'clipid1']],q)
  K.check('host: nothing queued on the host',await K.Hh("(S.player.pq||[]).length")==0)
  print('guest coErr:',await K.G("coErr"))
  g=await K.G("JSON.stringify((S.player.pq||[]).map(x=>x.arg))");K.check('guest: its own record shows the queue',json.loads(g)==['life'],g)
  # supply orders go up for it, tagged as the guest's
  await K.Hh("(()=>{resPlayerTick();return 1})()")
  o=await K.Hh("JSON.stringify(S.contracts.filter(c=>c.pq).map(c=>[c.item,c.n,c.by,c.dest]))");print('supply orders:',o)
  K.check('supply orders are the guest\'s',all(x[2]=='clipid1' and x[3]==sid for x in json.loads(o)) and len(json.loads(o))>0,o)
  # the materials come into the depot's store (moved from the host's vault, so the ledger stays exact): the module is built
  cost=json.loads(await K.Hh("JSON.stringify(devNext(S.stations[%s],'life'))"%json.dumps(sid)))
  await K.Hh("(()=>{const R=S.stations[%s],c=%s;for(const k in c){const n=c[k];S.player.vault[k]=(S.player.vault[k]||0);inv.add(R.stock,k,inv.take(S.econ.stock.halcyon,k,n)||0);if((R.stock[k]||0)<n)inv.add(R.stock,k,inv.take(S.econ.stock.varkesh,k,n-(R.stock[k]||0))||0);if((R.stock[k]||0)<n)inv.add(R.stock,k,inv.take(S.econ.stock.ostrova,k,n-(R.stock[k]||0))||0)}return JSON.stringify(R.stock)})()"%(json.dumps(sid),json.dumps(cost)))
  await K.Hh("(()=>{resPlayerTick();return 1})()")
  lv=await K.Hh("devOf(S.stations[%s]).life"%json.dumps(sid));K.check('host: the queued Life support is built when funded',lv==1,lv)
  K.check('host: the queue is empty and its orders gone',await K.Hh("(%s.pq||[]).length+S.contracts.filter(c=>c.pq).length"%H)==0)
  # capital ships: the depot becomes a level 3 Station with a shipyard, the guest declares a faction, and queues an Escort
  await K.Hh("(()=>{const R=S.stations[%s],P=%s;R.pst=1;R.bld=['yard','forge','hangar'];S.yards['p:clipid1']={sector:R.sid,fort:{},pst:R.sid};P.decl={name:'Clie Co',hue:30};return 1})()"%(json.dumps(sid),H))
  for i in range(30):
    if await K.G("!!(S.stations[%s].pst&&S.player.decl)"%json.dumps(sid)):break
    await K.wait(1000)
  det=await K.G("(()=>{const P=S.player,R=S.stations[%s];return coDetail(P,{R,kind:'Station',key:'D:'+R.sid})})()"%json.dumps(sid))
  import re;m=re.search(r'<button[^>]*data-co="capbld" data-arg="[^"]*:esc"[^>]*>',det);print('escort button:',m and m.group(0))
  K.check('guest: the Escort button can be pressed',bool(m) and 'disabled' not in m.group(0),'')
  await K.G("(()=>{coClick('capbld',%s+':esc');return 1})()"%json.dumps(sid));await K.wait(2500)
  print('guest coErr:',await K.G("coErr"))
  q=await K.Hh("JSON.stringify((%s.pq||[]).map(x=>[x.kind,x.sid,x.by]))"%H);K.check('host: the Escort is queued on the guest\'s record',json.loads(q)==[['esc',sid,'clipid1']],q)
  cost=json.loads(await K.Hh("JSON.stringify(escCost('player'))"))
  await K.Hh("(()=>{const R=S.stations[%s],c=%s;for(const k in c){const L=[...Object.values(S.econ.stock),...Object.values(S.stations).filter(x=>x&&x!==R).map(x=>dStore(x))];for(const st of L){const n=c[k]-(R.stock[k]||0);if(n>0&&st)inv.add(R.stock,k,inv.take(st,k,Math.min(n,Math.floor(st[k]||0)))||0)}}return JSON.stringify(R.stock)})()"%(json.dumps(sid),json.dumps(cost)))
  await K.Hh("(()=>{const R=S.stations[%s],c=escCost('player');devLedger(()=>{for(const k in c){const n=c[k]-(R.stock[k]||0);if(n>0)inv.add(R.stock,k,n)}});return 1})()"%json.dumps(sid))
  print('escort lacks:',await K.Hh("lackText(escCost('player'),S.stations[%s].stock)"%json.dumps(sid)),await K.Hh("JSON.stringify(escCost('player'))"))
  print('store has escort cost:',await K.Hh("haveIn(escCost('player'),[S.stations[%s].stock])"%json.dumps(sid)))
  await K.Hh("(()=>{resPlayerTick();return 1})()")
  ev=await K.Hh("JSON.stringify(S.events.filter(e=>e.type==='escbuild').map(e=>[e.att,e.sector]))");print('escort slips:',ev)
  K.check('host: the guest\'s Escort is laid down in its own slip',['p:clipid1',sid] in json.loads(ev),ev)
  K.check('host: the queue is empty',await K.Hh("(%s.pq||[]).length"%H)==0)
  # cancel: a queued module comes off the queue from the guest's screen
  await K.G("(()=>{coClick('pqdev',%s+':store');return 1})()"%json.dumps(sid));await K.wait(2500)
  qid=await K.Hh("(%s.pq||[]).filter(x=>x.arg==='store').map(x=>x.id)[0]"%H);print('queued store id',qid)
  await K.G("(()=>{coClick('pqcancel',%s);return 1})()"%json.dumps(str(qid)));await K.wait(2500)
  K.check('guest: cancelling takes it off the queue',await K.Hh("(%s.pq||[]).filter(x=>x.arg==='store').length"%H)==0)
  # the Shipyard's hull dropdown is not rebuilt under the pointer by a sync's redraw; choosing redraws at once
  r=await K.G("(()=>{S.player.docked='station';S.player.sector='ew';openDock('ship');dockTab='ship';renderDock();const a=$('yardSelEl');if(!a)return 'no select '+S.player.docked+' '+dockTab+' '+$('dock').hidden;a.focus();renderDock();const same=$('yardSelEl')===a;const opt=[...a.options].find(o=>o.value!==a.value);a.value=opt.value;a.dispatchEvent(new Event('change',{bubbles:true}));return JSON.stringify({same,after:$('yardSelEl')!==a,sel:yardSel===opt.value,shown:$('yardSelEl').value===opt.value})})()")
  print('dropdown:',r);j=json.loads(r)
  K.check('guest: an open hull dropdown survives a redraw',j['same'],r)
  K.check('guest: picking a hull redraws with the choice',j['after'] and j['sel'] and j['shown'],r)
run(body,gcls='interceptor',gfac='halcyon',gport='ew')
