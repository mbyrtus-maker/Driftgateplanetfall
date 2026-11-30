# A guest lands its fighter in a fighter berth of the host's corvette (29 Nov 2026): carried, then launched. Ledger exact.
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run,HP
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  print('host',await Hh("(()=>{const P=S.player;devHullAs('halcyon','corvette');cvBerths(P,1)[0]='fighter';undock();return P.cls+' '+cvFighterBerths(P)})()"))
  await K.undock();await K.wait(1500)
  print('guest sees',await G("JSON.stringify(Object.values(W.pup||{}).filter(e=>e&&e.cls==='corvette').map(e=>({id:e.id,rp:e.rp,pid:e.pid})))"))
  for i in range(8):
    await G("(()=>{const e=Object.values(W.pup||{}).find(e=>e&&e.cls==='corvette');if(!e)return 0;const p=W.player;p.x=e.x+150;p.y=e.y;p.z=e.z;p.vx=e.vx;p.vy=e.vy;p.vz=e.vz;return 1})()");await K.wait(300)
  cand=await G("(()=>{const e=cvGuestCand();return e?e.id:null})()")
  check('candidate found',bool(cand),cand)
  await G("(()=>{const e=cvGuestCand();if(e)cvGuestEnter(e);return 1})()");await K.wait(2500)
  st=await Hh("(()=>{const P=%s;return JSON.stringify({docked:P.docked,seat:P.seatId})})()"%HP)
  check('host has the guest aboard',"turret" in st,st)
  check('guest rides',await G("S.player.docked==='turret'&&!!(W.gunseat&&W.gunseat.berth)"),'')
  await K.wait(2000)
  await G("(()=>{leaveSeat();return 1})()");await K.wait(2000)
  st=await Hh("(()=>{const P=%s;return String(P.docked)})()"%HP)
  check('launched',st in ('null','undefined'),st)
run(body,gport='mw')
