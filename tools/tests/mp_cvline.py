# A guest buys a corvette of another power's line at a freeport yard (Matt, 11 Dec 2026: "I bought the Mastiff, but I'm in
# an Egret when I launched"; then "my shields and hull are flickering up and down" with an Armour Bay fitted)
import json
from mpkit import run
async def body(K):
  H="S.pilots.clipid1"
  # the freeport's yard builds Varkesh corvettes (the Mastiff); the guest is a Halcyon contractor, Pilot level 8
  await K.Hh("(()=>{yardRoll();S.yardRoll.ew.corvette='varkesh';const P=%s;pxOf(P).plv=8;devLedger(()=>{P.credits+=100000;inv.add(P.cargo,'cv_armour',1)});return 1})()"%H)
  await K.wait(2500)
  print('docked:',await K.dock())
  await K.G("(()=>{yardRoll();S.yardRoll.ew.corvette='varkesh';return 1})()")
  print('pre-buy guest:',await K.G("JSON.stringify({d:S.player.docked,dh:$('dock').hidden})"))
  r=await K.act('hull','corvette',3000)
  print('post-buy guest:',await K.G("JSON.stringify({d:S.player.docked,dh:$('dock').hidden})"));K.check('bought',str(r).startswith('✓'),r)
  K.check('host: the guest flies a Varkesh line corvette',await K.Hh(H+".cls+'/'+"+H+".faction")=='corvette/varkesh',await K.Hh(H+".cls+'/'+"+H+".faction"))
  await K.wait(2500)
  g=await K.G("S.player.cls+'/'+S.player.faction");K.check('guest: its pilot record says the Varkesh line',g=='corvette/varkesh',g)
  r=await K.act('cvfit','0:armour',3000);K.check('Armour Bay fitted',str(r).startswith('✓'),r)
  await K.G("(()=>{window.__sent=[];const o=netSend;netSend=function(m){__sent.push(m&&m.t);return o.apply(this,arguments)};return 1})()")
  print('before undock guest:',await K.G("JSON.stringify({d:S.player.docked,dh:$('dock').hidden,alive:W.player.alive})"))
  print('undock ->',await K.G("(()=>{try{if(!S.player.docked)S.player.docked='station';dockTab='home';undock();return 'ok'}catch(e){return 'ERR '+e.stack}})()"));await K.wait(4000)
  print('guest sent:',await K.G("JSON.stringify(__sent)"))
  print('after undock guest:',await K.G("JSON.stringify({d:S.player.docked,e:dockErr,dh:$('dock').hidden})"))
  m=await K.G("(()=>{const p=W.player;return JSON.stringify({fac:p.fac,mfac:meshFac(p),mdl:cvMdlOf(p)===MDL.i.dz_mastiff,hull:p.st.hull,sCap:p.st.sCap})})()")
  print('guest ship:',m);j=json.loads(m)
  K.check('guest: its own ship is drawn as the Mastiff',j['mdl'],m)
  print('host pilot:',await K.Hh("JSON.stringify({d:%s.docked,s:%s.sector,rp:Object.keys(MP.rp)})"%(H,H)))
  hm=await K.Hh("(()=>{const e=MP.rp.clipid1;return JSON.stringify({fac:e&&e.fac,hull:e&&e.st.hull,sCap:e&&e.st.sCap})})()");print('host stand-in:',hm)
  K.check('host: the guest\'s ship is a Varkesh one',json.loads(hm)['fac']=='varkesh',hm)
  await K.G("(()=>{window.__rps=0;const o=refreshPlayerStats;refreshPlayerStats=function(){__rps++;return o.apply(this,arguments)};return 1})()")
  # hull and shields hold steady over a few syncs (no flicker between two caps)
  caps=set();vals=[]
  for i in range(16):
    s=await K.G("(()=>{const p=W.player;return JSON.stringify([Math.round(p.st.hull),Math.round(p.st.sCap),Math.round(p.hull),Math.round(p.shield)])})()");a=json.loads(s);caps.add((a[0],a[1]));vals.append(a);await K.wait(400)
  print('samples:',vals,'refreshes:',await K.G("__rps"))
  K.check('guest: hull and shield caps hold steady',len(caps)==1,caps)
  K.check('guest: hull never drops back by the Armour Bay\'s fifth',all(abs(vals[i+1][2]-vals[i][2])<30 for i in range(len(vals)-1)),[v[2] for v in vals])
  K.check('guest: shield never drops between samples',all(vals[i+1][3]>=vals[i][3]-5 for i in range(len(vals)-1)),[v[3] for v in vals])
run(body,gcls='interceptor',gfac='halcyon',gport='ew')
