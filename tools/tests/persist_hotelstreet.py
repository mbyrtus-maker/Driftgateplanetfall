# A guest through the real galaxy server (pkit.py): the hotel room's door and Act I's "Take a hotel room at a colony, then hit
# the street" (Matt, 12 Dec 2026; src/persist/1079_hotelstreet.js). The door asks ship or street; hitting the street drops the
# guest into the colony walk, and the server counts the story step for that guest. The quick list's door still goes straight out.
#   python3 tools/tests/persist_hotelstreet.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  r=await HJ("""(()=>{const P=S.pilots.clipid1;let c=(S.cols||[]).find(c=>c.sid===P.sector)||(S.cols||[])[0];if(!c)return JSON.stringify({none:1});
    runAs('clipid1',()=>devLedger(()=>{P.credits+=5000}));P.docked='col';P.colId=c.id;return JSON.stringify({col:c.id,sid:c.sid,psec:P.sector,ev:(P.stg&&P.stg.ev)||{}})})()""")
  K.check('a colony for the guest',r.get('col') is not None,r)
  col=r['col'];sid=r['sid']
  await K.wait(2500)
  await K.G(f"(()=>{{S.player.docked='col';S.player.colId={json.dumps(col)};return 1}})()")
  # in the room: the door asks
  g=await GJ("(()=>{let m='';try{m=htEnter()}catch(e){m='ERR '+e.message}if(!HT)return JSON.stringify({no:m});const d=htPlan(HT.li).st.find(s=>s.id==='door');HT.x=d.x;HT.z=d.z;HT.on='g';htUse();return JSON.stringify({panel:HT&&HT.panel,ask:!!(HT&&HT.doorAsk),txt:(document.getElementById('htMenu')||{}).innerText||'',sub:d.sub})})()")
  K.check('the room\'s door asks: back to your ship or hit the street',g.get('panel')=='menu' and g.get('ask') and 'hit the street' in g.get('txt','').lower() and 'ship' in g.get('txt','').lower(),g)
  g=await GJ("(()=>{htPanel(null);return JSON.stringify({ht:!!HT,panel:HT&&HT.panel,ask:!!(HT&&HT.doorAsk)})})()")
  K.check('Stay closes the question and keeps you in the room',g['ht'] and not g['panel'] and not g['ask'],g)
  g=await GJ("(()=>{htUse();htPanel('news');return JSON.stringify({ht:!!HT,LR:!!LR,room:LR&&LR.room})})()")
  K.check('Hit the street (2) from the door: out into the colony walk',not g['ht'] and g['LR'],g)
  await K.wait(3000)
  h=await HJ("(()=>{const P=S.pilots.clipid1;const st=ACTS[0].steps.find(s=>s[0]==='i_street');return JSON.stringify({street:stCt(P,'street'),check:!!st[3](P)})})()")
  K.check('the server counts the guest\'s street for the Act I step',h['street']>=1 and h['check'],h)
  # back in through the hotel desk, then the door's "back to your ship" (1)
  await K.G("(()=>{try{lrLeave&&lrLeave()}catch(e){}if(LR)try{LR=null}catch(e){}return 1})()")
  g=await GJ("(()=>{let m='';try{m=htEnter()}catch(e){m='ERR '+e.message}if(!HT)return JSON.stringify({no:m});const d=htPlan(HT.li).st.find(s=>s.id==='door');HT.x=d.x;HT.z=d.z;htUse();htPanel('co');return JSON.stringify({ht:!!HT,dock:!document.getElementById('dock').hidden,co:!document.getElementById('company').hidden})})()")
  K.check('Back to your ship (1) from the door: the dock screen, not the company screen',not g.get('ht') and g.get('dock') and not g.get('co'),g)
  # the quick list's door goes straight back aboard, no question
  g=await GJ("(()=>{try{htEnter()}catch(e){}if(!HT)return JSON.stringify({no:1});const i=htPlan(HT.li).st.findIndex(s=>s.id==='door');htFastGo(i);return JSON.stringify({ht:!!HT,panel:HT&&HT.panel})})()")
  K.check('the quick list\'s door goes straight back aboard',not g.get('ht'),g)
  await K.Hh("(()=>{const P=S.pilots.clipid1;P.docked=null;delete P.colId;return 1})()")
pkit_run(body,gport='hp')
