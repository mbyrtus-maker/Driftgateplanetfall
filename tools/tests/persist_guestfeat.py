# A guest through the real galaxy server (the persistent test copy, pkit.py): the Planetfall features the older co-op tests don't
# cover. On foot at a freeport (the walk, the bar's rumour into the journal, a vendor's medkit paid on the server), the journal in
# flight and docked, a corvette with the Armour Bay fabricated and fitted through the server, and every on-foot run's way in
# (a wreck, a ruin, a vault hunt ship, a station's and a colony's service door, the troop bay), each of which a guest can only
# join behind a host pilot. The server's own pilot never leads one, so these report what a guest is told.
#   python3 tools/tests/persist_guestfeat.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
GP="(()=>{const P=S.player;return JSON.stringify({cr:Math.round(P.credits),docked:P.docked,sec:P.sector,cls:P.cls})})()"
async def body(K):
  HP="S.pilots.clipid1"
  async def J(js):return json.loads(await K.G(js))
  async def HJ(js):return json.loads(await K.Hh(js))
  # ---- on foot at the freeport: the walk is the guest's own
  await K.G("(()=>{if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await K.wait(3000)
  r=await J("(()=>{const H=LR;return JSON.stringify({in:!!H,rooms:H&&H.Pl?Object.keys(H.Pl.rooms||{}):[],dk:H&&H.dk,vend:H?H.st.filter(s=>s.vendor).length:0,pl:H?vdPlace(H):null})})()")
  K.check('a guest walks the freeport on foot',r.get('in') and len(r.get('rooms',[]))>2,r)
  # a vendor's medkit, bought on foot: the server takes the credits
  c0=await K.Hh(HP+".credits")
  r=await J("""(()=>{const H=LR,pl=vdPlace(H),V=vdVendors(pl);let it=null,vi=-1;for(let i=0;i<V.length&&!it;i++){const x=vdStock(pl,V[i]).find(x=>x.key==='c:medkit'&&x.qty>0);if(x){it=x;vi=i}}
    if(!it)return JSON.stringify({none:1,n:V.length});const F=bdFoot(),m0=(F.stock||{}).medkit|0;dockErr='';dockClick('vdbuy',pl.k+'|'+vi+'|c:medkit');return JSON.stringify({price:it.price,m0,err:dockErr})})()""")
  await K.wait(2500)
  c1=await K.Hh(HP+".credits");m1=await K.G("(bdFoot().stock||{}).medkit|0")
  K.check('a vendor sells the guest a medkit (paid on the server)',r.get('price') and abs((c0-c1)-r['price'])<1 and m1>r.get('m0',0),{**r,'paid':c0-c1,'medkits':m1})
  # the bar's rumour, through the server, into the guest's journal
  l0=await K.Hh("("+HP+".leads||[]).length")
  r=await J("(()=>{const H=LR,pl=vdPlace(H);dockErr='';dockClick('wkrum',pl.k+'|bar');return JSON.stringify({err:dockErr})})()");await K.wait(2500)
  l1=await K.Hh("("+HP+".leads||[]).length");gl=await K.G("(S.player.leads||[]).length")
  K.check('a rumour at the bar becomes a lead on the server and in the guest\'s journal',l1>l0 and gl==l1,{**r,'server':[l0,l1],'guest':gl})
  r=await J("(()=>{lrPanel&&wkJournalKey(LR);const t=(document.body.innerText||'');return JSON.stringify({panel:LR&&LR.panel,leads:/Leads/.test(t)})})()")
  K.check('the journal opens on foot (J)',r['panel']=='journal',r)
  await K.G("(()=>{try{lrPanel(null)}catch(e){}lrLeave(true);return 1})()");await K.wait(1500)
  # ---- the journal docked and in flight
  r=await J("(()=>{jrToggle(true);const el=$('jrSheet');const h=el?el.innerText:'';jrToggle(false);return JSON.stringify({open:!!el,len:h.length,tabs:JRN.T.map(t=>t[0])})})()")
  K.check('the journal opens docked',r['open'] and r['len']>40,r)
  # ---- the Armour Bay: a corvette, three modules fabricated at the dock and fitted, all through the server
  await K.Hh("(()=>{runAs('clipid1',()=>{devLedger(()=>{S.player.credits+=80000;S.player.lvl=8;const v=S.player.vault=S.player.vault||{};inv.add(v,'plate',40);inv.add(v,'lattice',6);inv.add(v,'coil',6)});try{pxOf(S.player).plv=8}catch(e){}});return 1})()")
  await K.wait(2000)
  e=await K.act('hull','corvette',3000);cls=await K.Hh(HP+".cls")
  K.check('the guest buys a corvette',cls=='corvette',[cls,e])
  errs=[]
  for i in range(3):errs.append(await K.act('make','cv_armour:1',1500))
  n=await K.Hh("countIn('cv_armour',[S.pilots.clipid1.cargo,S.pilots.clipid1.vault])")
  K.check('the guest fabricates three Armour Bay modules',n==3,[n]+errs)
  fits=[]
  for i in range(3):fits.append(await K.act('cvfit',f'{i}:armour',1500))
  r=await HJ("(()=>{const P=S.pilots.clipid1;return JSON.stringify({cv:P.cvm||null,left:countIn('cv_armour',[P.cargo,P.vault])})})()")
  K.check('the guest fits them (the server has them in the corvette\'s slots)',r['left']==0 and 'armour' in json.dumps(r['cv']),{**r,'msgs':fits})
  g=await K.G("JSON.stringify(S.player.cvm||null)")
  K.check('the guest\'s copy shows the Armour Bay fitted','armour' in (g or ''),g)
  await K.ledger('after the Armour Bay')
  # ---- the on-foot runs' ways in, as a guest (the server's pilot never leads one)
  r=await J("""(()=>{const out={};const msgs=[];const of=flash;flash=function(m){msgs.push(String(m));return of.apply(this,arguments)};
    try{const s=(typeof ruAll==='function'?ruAll():[]).find(s=>!s.hunt);if(s){msgs.length=0;const ok=wkWreckEnter({ru:s.id});out.ruin={ok,LR:!!LR,msg:msgs.slice(-1)[0]||''}}}catch(e){out.ruin={err:String(e)}}
    try{const h=(typeof huAll==='function'?huAll():[])[0];if(h){msgs.length=0;const ok=wkWreckEnter({ru:h.ru});out.hunt={ok,LR:!!LR,msg:msgs.slice(-1)[0]||''}}}catch(e){out.hunt={err:String(e)}}
    try{msgs.length=0;const ok=wkWreckEnter({wr:1,sid:S.player.sector});out.wreck={ok,LR:!!LR,msg:msgs.slice(-1)[0]||''}}catch(e){out.wreck={err:String(e)}}
    try{const R=Object.values(S.stations).find(R=>R&&R.hull>0&&['varkesh','ostrova','halcyon'].includes(R.owner)&&R.kind!=='depot');const h=sabDoorHtml({R});const t=h.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ');out.door={host:/host/i.test(t),txt:t.slice(0,240)}}catch(e){out.door={err:String(e).slice(0,200)}}
    try{const c=(S.cols||[]).find(c=>c&&c.owner&&c.owner!=='player');if(c){const h=csDoorHtml({c});const t=h.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ');out.coldoor={host:/host/i.test(t),txt:t.slice(0,240)}}}catch(e){out.coldoor={err:String(e).slice(0,200)}}
    try{const oc=cvHas;cvHas=()=>true;const od=S.player.docked;S.player.docked=null;out.troop=cvTroopHatch();S.player.docked=od;cvHas=oc}catch(e){out.troop={err:String(e).slice(0,200)}}
    flash=of;return JSON.stringify(out)})()""")
  print('ways in:',json.dumps(r,indent=1)[:3000],flush=True)
  K.check('GAP: a guest can walk a ruin alone (no host pilot to follow)',r.get('ruin',{}).get('LR',False),r.get('ruin'))
  K.check('GAP: a guest can board a vault hunt ship alone',r.get('hunt',{}).get('LR',False),r.get('hunt'))
  K.check('GAP: a guest can board a battle wreck alone',r.get('wreck',{}).get('LR',False),r.get('wreck'))
  K.check('GAP: a guest can go through a station\'s service door alone (sabotage, heists, assassinations, jailbreaks)',not r.get('door',{}).get('host',True),r.get('door'))
  K.check('GAP: a guest can go through a colony\'s service door alone',not r.get('coldoor',{}).get('host',True),r.get('coldoor'))
  K.check('GAP: a guest can board from their own Troop Bay',isinstance(r.get('troop'),str) and 'host' not in r.get('troop',''),r.get('troop'))
pkit_run(body)
