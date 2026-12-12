# A guest through the real galaxy server (pkit.py): the hotel room's door and Act I's "Take a hotel room at a colony, then hit
# the street" (Matt, 12 Dec 2026; src/persist/1079_hotelstreet.js). The door hits the street (Matt: "Remove the door back to the
# ship mechanic"); Q still goes back to the ship; the server counts the story step for that guest.
#   python3 tools/tests/persist_hotelstreet.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
KEY="(k=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:k,bubbles:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:k,bubbles:true}))})"
OUT="(()=>{try{lrLeave&&lrLeave()}catch(e){}if(LR)try{LR=null}catch(e){}return 1})()"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  r=await HJ("""(()=>{const P=S.pilots.clipid1;let c=(S.cols||[]).find(c=>c.sid===P.sector)||(S.cols||[])[0];if(!c)return JSON.stringify({none:1});
    runAs('clipid1',()=>devLedger(()=>{P.credits+=5000}));P.docked='col';P.colId=c.id;return JSON.stringify({col:c.id,sid:c.sid,psec:P.sector})})()""")
  K.check('a colony for the guest',r.get('col') is not None,r)
  col=r['col']
  await K.wait(2500)
  await K.G(f"(()=>{{S.player.docked='col';S.player.colId={json.dumps(col)};return 1}})()")
  # in the room: one way out at the door, and its prompt says the street
  PR="(()=>{const T=[];const c=octx,f=c.fillText;c.fillText=function(t){T.push(String(t));return f.apply(this,arguments)};try{htOverlay()}finally{delete c.fillText}return T.filter(t=>/^F — /.test(t))[0]||''})()"
  g=await GJ("(()=>{let m='';try{m=htEnter()}catch(e){m='ERR '+e.message}if(!HT)return JSON.stringify({no:m});const st=htPlan(HT.li).st,d=st.find(s=>s.id==='door');HT.x=d.x;HT.z=d.z;HT.on='g';return JSON.stringify({ids:st.map(s=>s.id),sub:d.sub,pr:"+PR+",fast:HT_FN.door[1]})})()")
  K.check('the room has no separate Hit the street spot; the door says hit the street',not 'street' in g.get('ids',[]) and 'street' in g.get('sub','') and 'hit the street' in g.get('pr','') and 'street' in g.get('fast',''),g)
  g=await GJ("(()=>{"+KEY+"('KeyF');return JSON.stringify({ht:!!HT,LR:!!LR,room:LR&&LR.room})})()")
  K.check('F at the door: out into the colony walk, at the hotel',not g['ht'] and g['LR'],g)
  await K.wait(3000)
  h=await HJ("(()=>{const P=S.pilots.clipid1;const st=ACTS[0].steps.find(s=>s[0]==='i_street');return JSON.stringify({street:stCt(P,'street'),check:!!st[3](P)})})()")
  K.check('the server counts the guest\'s street for the Act I step',h['street']>=1 and h['check'],h)
  await K.G(OUT)
  # the quick list's door hits the street too
  g=await GJ("(()=>{try{htEnter()}catch(e){}if(!HT)return JSON.stringify({no:1});const i=htPlan(HT.li).st.findIndex(s=>s.id==='door');htFastGo(i);return JSON.stringify({ht:!!HT,LR:!!LR})})()")
  K.check('the quick list\'s door hits the street',not g.get('ht') and g.get('LR'),g)
  await K.G(OUT)
  # Q still takes you back to your ship
  g=await GJ("(()=>{try{htEnter()}catch(e){}if(!HT)return JSON.stringify({no:1});"+KEY+"('KeyQ');return JSON.stringify({ht:!!HT,LR:!!LR,dock:!document.getElementById('dock').hidden})})()")
  K.check('Q: back to your ship (the dock screen)',not g.get('ht') and not g.get('LR') and g.get('dock'),g)
  await K.Hh("(()=>{const P=S.pilots.clipid1;P.docked=null;delete P.colId;return 1})()")
pkit_run(body,gport='hp')
