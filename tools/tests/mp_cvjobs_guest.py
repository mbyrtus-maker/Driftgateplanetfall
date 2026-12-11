# A guest flying a corvette sees corvette jobs on the Jobs board (Matt, 11 Dec 2026: "Corvette is still strangely 0 jobs").
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run,HP
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  print('fit',await Hh("runAs('clipid1',()=>devCvMe('ostrova',['weapons','intel','payload']))"))
  await K.wait(2500)
  print('guest',await G("S.player.cls+' docked='+S.player.docked+' at '+S.player.sector"))
  r=await G("(()=>{const P=S.player,c=dockCtx();let L=[],err='';try{L=jobsList(c,P,[],false,false)}catch(e){err=e.message}let off=[],e2='';try{off=cvJobOffers(c,P)}catch(e){e2=e.stack.slice(0,300)}return JSON.stringify({kind:c.kind,own:c.owner,n:L.length,corv:L.filter(j=>j.ty==='corv').length,err,offers:off.length,e2})})()")
  print('guest board',r)
  h=await Hh("(()=>{const P=S.pilots.clipid1;return P.cls+' '+P.docked})()")
  print('host sees',h)
  check('guest corvette board lists corvette jobs',json.loads(r)['corv']>0,r)
run(body,gfac='ostrova',gport='mw')
