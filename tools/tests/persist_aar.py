# After action report when your ship is destroyed (Matt, 21 Dec 2026: "My last corvette was destroyed and when I came back to my PC
# I was at one of the Freeport stations, but had no idea what had occurred."; src/persist/1937_aar.js). A Varkesh guest in an
# Interceptor with cargo is shot up by a Halcyon patrol and an Unbound raider and destroyed: the server writes the report (killing
# blow, who hit and their share, cargo spilled, hull lost and relaunch, home port), the guest gets it with its pilot record, and its
# screen shows it once docked, until closed; closing marks it read, and the map's side panel lists it to open again.
#   python3 tools/tests/persist_aar.py $PWD/test/index.html     (faked link; DG_PERSIST=1 for the real galaxy server)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.G("(()=>{localStorage.removeItem(AAR.seenKey);return 1})()")
  await K.undock();await K.wait(2500)
  r=await HJ("""(()=>{const e=MP.rp.clipid1,w=worldOf(e),P=S.pilots.clipid1;P.cls='striker';e.cls='striker';const st=storeOf(S.stations[P.sector]),gk=Object.keys(st).filter(k=>ITEMS[k]&&!/^(v_|sy_)/.test(k)).sort((x,y)=>st[y]-st[x])[0];window._gk=gk;P.cargo={[gk]:inv.take(st,gk,Math.min(12,st[gk]))};P.policy=null;let a,b;
    inW(w,()=>{a=makeNPC('patrol','halcyon','interceptor',1,{});a.x=e.x+400;a.y=e.y;a.z=e.z;W.ents.push(a);b=makeNPC('patrol','pirate','interceptor',1,{});b.x=e.x-400;b.y=e.y;b.z=e.z;W.ents.push(b)});
    e.hull=e.st.hull;e.shield=e.st.sCap;const tot=e.hull+e.shield;
    inW(w,()=>{for(let i=0;i<3;i++){S.T+=1;damageShip(e,tot*.12,'pirate',{src:b,kind:'kinetic',x:e.x,y:e.y,z:e.z},'kinetic')}
      for(let i=0;i<30&&e.alive;i++){S.T+=1;damageShip(e,tot*.12,'halcyon',{src:a,kind:'laser',x:e.x,y:e.y,z:e.z},'laser')}});
    const R=(P.aarLog||[]).slice(-1)[0];return JSON.stringify({alive:e.alive,cls:P.cls,R})})()""")
  print('server',json.dumps(r)[:900],flush=True)
  R=r['R'] or {}
  K.check('the server writes a report on the destroyed guest',bool(R) and not r['alive'],r['alive'])
  K.check('it names the killing blow (Halcyon, lasers)',R.get('kill') and R['kill']['side']=='halcyon' and R['kill']['w']=='lasers',R.get('kill'))
  K.check('it lists both attackers with damage shares',len(R.get('by',[]))==2 and sum(x['pc'] for x in R['by'])>=99 and {x['side'] for x in R['by']}=={'halcyon','pirate'},R.get('by'))
  K.check('it says what was lost: the hull, the relaunch, the cargo, the wreck',bool(R.get('now')) and bool(R.get('cargo')) and bool(R.get('crate')),[R.get('ship'),R.get('now'),R.get('cargo'),R.get('crate')])
  K.check('it says where the guest woke up',bool(R.get('home')),R.get('home'))
  # the guest relaunches docked at its home port (its own respawn opens the dock after the 3.2 s banner)
  for i in range(30):
    await K.wait(1000)
    if await K.G("$('dock').hidden===false"):break
  await K.wait(1500)
  await K.C.screenshot(path='/tmp/aar_guest.png')
  g=await GJ("(()=>{const el=document.getElementById('aarBox');return JSON.stringify({n:(S.player.aarLog||[]).length,docked:S.player.docked,show:!!el&&!el.hidden,txt:el?el.innerText.slice(0,600):'',banner:!$('deathMsg').hidden})})()")
  print('guest',json.dumps(g)[:800],flush=True)
  K.check('the guest has the report and its screen shows it, docked',g['n']>=1 and g['docked'] and g['show'] and 'after action report' in g['txt'].lower() and not g['banner'],g)
  await K.G("(()=>{document.querySelector('#aarBox [data-aarbtn=close]').click();return 1})()");await K.wait(2500)
  g=await GJ("(()=>{const el=document.getElementById('aarBox');return JSON.stringify({show:!el.hidden,seen:aarSeen().length})})()")
  K.check('Close hides it and it stays read',not g['show'] and g['seen']==1,g)
  g=await GJ("(()=>{if($('map').hidden)toggleMap();try{mapSel=S.player.sector;renderMapSide()}catch(e){}const b=document.querySelector('#mapSide [data-aaropen]');if(b)b.click();const el=document.getElementById('aarBox');return JSON.stringify({btn:!!b,show:!el.hidden})})()")
  K.check('the map side panel lists the loss and opens the report again',g['btn'] and g['show'],g)
  await K.G("(()=>{document.querySelector('#aarBox [data-aarbtn=close]').click();if(!$('map').hidden)toggleMap();return 1})()")
run(body,gcls='interceptor',gfac='varkesh',gport='ew')
