# A guest through the real galaxy server (pkit.py): the countdown of a strike on the guest's base while the strike group flies
# the lanes (src/persist/1583_strikeeta.js; Matt, 14 Dec 2026: "The Unbound strike on your Station · about 16666662901:17" /
# "Not sure that strike is ever coming").
#  - an Unbound strike on the guest's Depot, a few jumps from the Unbound's home, sets out as a travelling party (eta parked at 1e12)
#  - the guest's map side panel says "about M:SS", matching the route (evEtaS), never the parked number
#  - on its last jump it says "arriving now"; with no fleet known, "en route"
#  - the strike group really arrives: its offensive gets a real eta and is fought or resolved
#   python3 tools/tests/persist_strikeeta.py     (build the persistent copy first)
import json,os,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
J=json.dumps
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  r=await HJ("""(()=>{const home=homeOf('pirate'),me=S.pilots.clipid1;const L=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&!DEF[id].home&&canBuildIn(id,'player')&&HOP[home][id]>=3&&id!==me.sector);
    const sid=L.sort((a,b)=>HOP[home][a]-HOP[home][b])[0];let R;runAs('clipid1',()=>{devLedger(()=>{R=depMake(S.player,sid,stationSite(sid),{},{})})});
    const ev={id:S.nextId++,type:'offensive',att:'pirate',target:null,st:sid,stName:R.name,sector:sid,eta:S.T+60,force:{},n:4,tier:2,cls:['bomber','bomber','striker','heavy'],stage:'inbound'};
    S.events.push(ev);prwStrikeStart(ev);const rd=S.raids.find(x=>x.id===ev.tr);
    return JSON.stringify({sid,home,hops:HOP[home][sid],evId:ev.id,eta:ev.eta,tr:ev.tr,path:rd&&rd.path,s:evEtaS(ev)})})()""")
  K.check('a strike on the guest\'s Depot sets out as a travelling party (eta parked)',r['eta']>=1e11 and r['tr'] and r['path'],r)
  sid=r['sid'];evId=r['evId']
  await K.wait(3500)
  g=await GJ("""(()=>{const sid=%s,ev=S.events.find(e=>e.id===%s);const h=mpHtml(sid),d=document.createElement('div');d.innerHTML=h;
    const t=[...d.querySelectorAll('.coalert')].map(e=>e.textContent).join(' | ');return JSON.stringify({t,s:evEtaS(ev),mine:!!myDepots(S.player).find(x=>x.sid===sid),raid:!!(S.raids||[]).find(x=>x.id===ev.tr)})})()"""%(J(sid),evId))
  m=re.search(r'about (\d+):(\d\d)',g['t'])
  secs=int(m.group(1))*60+int(m.group(2)) if m else None
  K.check('the guest\'s map says "about M:SS" for the strike on its Depot',bool(m) and 'strike on your Depot' in g['t'],g)
  K.check('the time matches the route (jumps left x 35 s) and is not the parked number',secs is not None and secs<=(len(r['path']))*35+5 and abs(secs-(g['s'] or 0))<=3,[secs,g,r['path']])
  K.check('no absurd countdown',not re.search(r'\d{6,}',g['t']),g['t'])
  # last jump, overdue (e.g. still flying out of a live system): "arriving now"; no fleet known: "en route"
  g=await GJ("""(()=>{const sid=%s,ev=S.events.find(e=>e.id===%s),rd=S.raids.find(x=>x.id===ev.tr);const d=document.createElement('div');
    rd.leg=rd.path.length-2;rd.next=S.T-5;d.innerHTML=mpHtml(sid);const a=d.textContent;
    const i=S.raids.indexOf(rd);S.raids.splice(i,1);d.innerHTML=mpHtml(sid);const b=d.textContent;S.raids.splice(i,0,rd);return JSON.stringify({a:a.slice(0,300),b:b.slice(0,300),eta:ev.eta})})()"""%(J(sid),evId))
  K.check('on its last jump, overdue, the map says "arriving now"','strike on your Depot · arriving now' in g['a'],g['a'])
  K.check('with no fleet known it says "en route"','strike on your Depot · en route' in g['b'],g['b'])
  K.check('the parked eta is put back after drawing',g['eta']>=1e11,g['eta'])
  # the strike really arrives: hurry its jumps on the server
  ok=False
  for i in range(60):
    st=await HJ("""(()=>{const ev=S.events.find(e=>e.id===%s);const rd=ev&&ev.tr&&S.raids.find(x=>x.id===ev.tr);if(rd&&!rd.live)rd.next=Math.min(rd.next,S.T);
      return JSON.stringify(ev?{stage:ev.stage,eta:ev.eta,tr:ev.tr||null,leg:rd?rd.leg:null,sec:rd?rd.sector:null}:{gone:1})})()"""%evId)
    if st.get('gone') or st['stage']!='inbound' or (st['tr'] is None and st['eta']<1e8):ok=True;break
    await K.wait(1000)
  K.check('the strike group reaches the Depot (real eta, or fought/resolved)',ok,st)
  if ok and not st.get('gone') and st['stage']=='inbound':
    g=await K.G("""(()=>{const d=document.createElement('div');d.innerHTML=mpHtml(%s);return d.textContent.slice(0,300)})()"""%J(sid))
    K.check('after it lands the countdown is still sane',not re.search(r'\d{6,}',g),g)
pkit_run(body)
