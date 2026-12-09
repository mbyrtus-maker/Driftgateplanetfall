# usage: python3 tools/tests/vdrone.py
# Walk around step 8c, the vault drone (8 Dec 2026): the rare vault gives a Builder drone with its unique gear, its job drawn at random
# (a phase scout, a shield warden, a Builder's key, a lance turret). Each works on top of an ordinary drone. Black markets never sell
# the vault's one-of-a-kind things.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:600] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};return 1})()")
    wait=lambda js:ev("new Promise(r=>setTimeout(()=>r(("+js+")()),900))")
    # black markets: never the unique things
    r=json.loads(await ev("(()=>{ptJump('back');const pl=vdPlace(LR);let bad=[],n=0;for(let i=0;i<12;i++){S.T+=VND.restock;for(const v of vdVendors(pl)){for(const x of vdStock(pl,v)){n++;const m=/^(w|a|d):(.+)$/.exec(x.key);if(m){const T=m[1]==='w'?BRD.wpn[m[2]]:m[1]==='a'?BRD.armorT[m[2]]:BRD.drones[m[2]];if(T&&T.unique||!isFinite(x.price))bad.push(x.key)}}}}return JSON.stringify({n,bad})})()"))
    chk('no vendor sells the unique gear or a Builder drone',r['n']>0 and not r['bad'],r)
    # the rare vault gives one
    e=await ev("(()=>{if(LR)lrLeave&&lrLeave();return ptJump('hu_rare')||''})()")
    r=json.loads(await wait("()=>{const H=LR;if(!H)return JSON.stringify({noLR:1});const s=H.st.find(s=>s.helm)||null;const F=bdFoot(),before=MVD.kinds.filter(k=>F.own.d[k]);if(s)H.site.def.use(H,s);const h=huAll().find(x=>x.kind==='rare');return JSON.stringify({before,after:MVD.kinds.filter(k=>F.own.d[k]),vd:h&&h.vd,say:H.bd&&H.bd.say&&H.bd.say.t||''})}"))
    chk('the rare vault gives one Builder drone, drawn at random',e=='' and not r.get('before') and len(r.get('after',[]))==1 and r.get('vd')==r['after'][0],{'e':e,**r})
    for k in ['vphase','vward','vkey','vlance']:
      e=await ev("(()=>{const F=bdFoot();F.own.d.%s=1;F.drone='%s';return ptStl('depot',0)||''})()"%(k,k))
      r=json.loads(await wait("()=>{const H=LR,B=H.bd,D=B.drone,K=bdDKof(B);return JSON.stringify({k:D.k,vk:D.vk,name:K.name,base:BRD.drones[D.vk].base})}"))
      chk(k+': built on its base drone, under its own name',e=='' and r['vk']==k and r['k']==r['base'] and r['name']==json.loads(await ev("JSON.stringify(BRD.drones.%s.name)"%k)),r)
      if k=='vphase':
        r=json.loads(await ev("(()=>{const H=LR,B=H.bd,D=B.drone,K=bdDKof(B);let best=null;for(let a=0;a<6.3;a+=.1){H.yaw=a;D.scout=null;bdDroneKey(H,'KeyZ');if(D.scout){const d=Math.hypot(D.scout.x-H.x,D.scout.z-H.z);if(!best||d>best.d)best={d,a}}}H.yaw=best?best.a:0;D.scout=null;bdDroneKey(H,'KeyZ');const thruWall=D.scout&&bdRoomAt(H,D.scout.x,D.scout.z)!==H.room;return JSON.stringify({d:best&&+best.d.toFixed(1),thruWall:!!thruWall,xray:K.xray>=K.see,see:K.see})})()"))
        chk('the phase scout goes through walls to where you look, and marks through any wall',r['d'] and r['d']>8 and r['thruWall'] and r['xray'],r)
      if k=='vward':
        r=json.loads(await ev("(()=>{const H=LR,B=H.bd;bdDroneKey(H,'KeyZ');const up=!!B.ward,hp0=B.hp,ar0=B.armor;bdHurtMe(H,40);const soaked=B.hp===hp0&&B.armor===ar0;bdHurtMe(H,400);return JSON.stringify({up,soaked,broke:!B.ward,hurt:B.hp<hp0||B.armor<ar0})})()"))
        chk('the warden\'s ward soaks fire until it breaks',r['up'] and r['soaked'] and r['broke'] and r['hurt'],r)
      if k=='vkey':
        r=json.loads(await ev("(()=>{const H=LR,B=H.bd,D=B.drone,g=Object.keys(H.gates||{}).find(g=>!H.gates[g].open&&bdGK(H,g)!=='bulk');if(!g)return JSON.stringify({nog:1});const k0=D.keys;bdHackStart(H,g,0);return JSON.stringify({k0,k1:D.keys,open:!!H.gates[g].open,hack:!!H.hack})})()"))
        chk('the key opens a lock at once, three a run',r.get('k0')==3 and r.get('k1')==2 and r.get('open'),r)
      if k=='vlance':
        r=json.loads(await ev("(()=>{const K=bdDKof(LR.bd),C=bdDK('combat',{});return JSON.stringify({dmg:K.dmg,base:C.dmg,acc:K.acc,rof:K.rof})})()"))
        chk('the lance drone hits far harder, slower, rarely misses',r['dmg']>=r['base']*4 and r['acc']>=.9,r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
