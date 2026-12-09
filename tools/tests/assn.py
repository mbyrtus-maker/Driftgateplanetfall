# usage: python3 tools/tests/assn.py
# Walk around step 8a (8 Dec 2026): assassinations on foot. A leader at home is in the throne room (a CEO between shuttle runs in
# the corporate office): the service door lists them, contract or not. A stealth run, an elite detail by the target (more for a
# bigger power); the kill (a knockout on the target is a silent kill); then only the maintenance shaft (hack, or a loud charge)
# takes you out. Succession or a new CEO; a held contract paid; heat only if seen; a rival's token on the body frames that rival.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
SUM="const sum=l=>({c:Math.round(l.credits),t:Math.round(Object.values(l.tot).reduce((a,b)=>a+b,0)*100)/100});"
KILL="const H=LR,B=H.bd,v=B.foes.find(f=>f.vip);stlKO(H,v,'melee');W.t+=.05;H.site.def.bdTick(H,.05);"
HATCH="const sh=H.st.find(s=>s.mash);H.site.def.use(H,sh);const Q=H.hack;if(Q)for(const d of Q.code.slice())bdHackKey(H,d);"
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
    await ev("(()=>{htLock=function(){};relInit();return 1})()")
    wait=lambda js:ev("new Promise(r=>setTimeout(()=>r(("+js+")()),700))")
    # home or away
    r=json.loads(await ev("(()=>{const L=leaderOf('varkesh');L.ship.alive=true;L.ship.sid='xx';const away=!asPowHome('varkesh');L.ship.sid=FAC_HOME('varkesh');const home=!!asPowHome('varkesh');const m=Object.keys(MAKERS).find(m=>{try{return!!mkAtHome(m)&&ceOf(m)&&!ceOf(m).dead}catch(e){return false}});const t=ceoShuttle(m);const ceoHome=!t?!!asCeoHome(m):null;return JSON.stringify({away,home,ceoHome})})()"))
    chk('a leader is home (the throne room) while the flagship is at the home station, not while it flies elsewhere',r['away'] and r['home'],r)
    r=json.loads(await ev("(()=>{ptJump('as_door');return JSON.stringify({throne:/throne room/i.test(document.getElementById('lrMenu').innerText),contract:!!asContract({k:'L',f:'varkesh'},S.player)})})()"))
    chk('the service door lists the throne room, contract or not (freelance)',r['throne'] and not r['contract'],r)
    await ev("(()=>{ptJump('as_run');return 1})()");r=json.loads(await wait("()=>{const H=LR,d=H.st.find(s=>s.helm);return JSON.stringify({doors:!!d&&/doors/i.test(d.name),vip:H.bd.foes.some(f=>f.vip)})}"))
    chk('stage 1, the back rooms: a stealth run ending at the doors, no target yet',r['doors'] and not r['vip'],r)
    await ev("(()=>{const H=LR;H.site.def.use(H,H.st.find(s=>s.helm));return 1})()")
    await pg.wait_for_timeout(900);r=json.loads(await wait("()=>{const H=LR;const B=H.bd,v=B.foes.find(f=>f.vip),el=B.foes.filter(f=>f.elite);return JSON.stringify({vip:!!v,room:v&&v.room,name:H.Pl.rooms.hall&&H.Pl.rooms.hall.name,cn:!!H.Pl.cn,seat:!!(v&&v.n&&v.n.sit),elite:el.length,tough:el.length?el[0].hp>BRD.g.hp:false,mash:!!H.st.find(s=>s.mash)})}"))
    chk("stage 2, Fable's throne room: the target seated, an elite detail (tougher), a maintenance shaft",r['vip'] and r['room']=='hall' and r['cn'] and r['seat'] and r['elite']>=2 and r['tough'] and r['mash'] and 'throne' in (r['name'] or '').lower(),r)
    r=json.loads(await ev("(()=>{const H=LR;const sh=H.st.find(s=>s.mash);H.site.def.use(H,sh);const early=!H.hack;bdEnd(H,'retreat');return JSON.stringify({early})})()"))
    chk('the shaft is not a way out before the job is done',r['early'],r)
    # (9 Dec 2026) the playtest "target in front of you": the ruler stays seated on the throne (stealth's first frame and the
    # decks' floor snap had stood them up, sunk in the seat) and you stand somewhere you can walk from (not inside the throne)
    await ev("(()=>{ptJump('as_kill');return 1})()");await pg.wait_for_timeout(1200)
    r=json.loads(await ev("(()=>{const H=LR,v=H.bd.foes.find(f=>f.vip),C=H.Pl.cn,x0=H.x,z0=H.z,free=lrFreeAt(H,H.x,H.z,H.y);H.keys={KeyS:true};for(let i=0;i<10;i++)lrTick(.05);H.keys={};const moved=Math.hypot(H.x-x0,H.z-z0);return JSON.stringify({sy:v.n.y,ty:C.target.y,act:v.n.act,sit:!!v.n.sit,free,moved})})()"))
    chk('playtest, the target in front of you: the ruler sits on the throne and you can walk',abs(r['sy']-r['ty'])<.01 and r['ty']>.3 and r['act']=='sit' and r['sit'] and r['free'] and r['moved']>.3,r)
    # the kill, unseen: succession, no heat
    r=json.loads(await ev("(()=>{const n0=leaderOf('varkesh').name,h0=JSON.stringify(S.player.heat||{});ptJump('as_kill');return JSON.stringify({n0,h0})})()"))
    r2=json.loads(await wait("()=>{"+KILL+"const ko=v.ko,dead=v.dead;const ret=H.st.find(s=>s.retreat);H.site.def.use(H,ret);const still=LR===H;"+HATCH+"return JSON.stringify({dead,ko,still})}"))
    r3=json.loads(await wait("()=>JSON.stringify({LR:!!LR&&LR.site===DR_SITE,n1:leaderOf('varkesh').name,known:!!(S.player.known&&S.player.known.varkesh),ct:stCt(S.player,'assn')})"))
    chk('a knockout on the target is a silent kill; the way in is shut after; the shaft\'s hack takes you out',r2['dead'] and not r2['ko'] and r2['still'] and r3['LR'],{'a':r2,'b':r3})
    chk('the leader is dead: a successor takes over; unseen, nobody knows your face',r3['n1']!=r['n0'] and not r3['known'] and r3['ct']>=1,{'a':r,'b':r3})
    # a contract, seen: paid, Severe heat; the loud charge
    await ev("(()=>{ptJump('as_kill');const P=S.player;bmoAll().push({id:S.nextId++,k:'kill',by:'ostrova',tgt:'varkesh',pay:BMO.kill,T0:S.T,until:S.T+3000,taker:pkeyOf(P)});return 1})()")
    await pg.wait_for_timeout(600);r=json.loads(await wait("()=>{const c0=S.player.credits;"+KILL+"H.mis.stlOut=null;H.bd.stl.rec=1;H.bd.stl.wiped=false;const sh=H.st.find(s=>s.mash);H.x=sh.x;H.z=sh.z;H.site.def.onKey(H,'KeyT');const set=!!H.mis.asBoom;window.__c0=c0;W.t=H.mis.asBoom+.01;H.site.def.bdTick(H,.02);return JSON.stringify({set})}"))
    await pg.wait_for_timeout(1500)
    r2=json.loads(await ev("(()=>{const P=S.player;return JSON.stringify({LR:!!LR&&LR.site===DR_SITE,got:P.credits-__c0,known:!!(P.known&&P.known.varkesh)})})()"))
    chk('the charge blows the shaft (loud) and takes you out; a held contract pays; seen, your face is known',r['set'] and r2['LR'] and r2['got']>=4000 and r2['known'],{'a':r,'b':r2})
    # framing
    await ev("(()=>{S.player.known={};S.player.ftok={halcyon:1};S.rel.varkesh.halcyon=0;ptJump('as_kill');return 1})()")
    r=json.loads(await wait("()=>{"+KILL+"const body=H.st.find(s=>s.asBody);H.site.def.use(H,body);const fr=H.mis.asFrame;"+HATCH+"return JSON.stringify({fr,tok:S.player.ftok.halcyon})}"))
    r2=json.loads(await wait("()=>JSON.stringify({rel:S.rel.varkesh.halcyon,known:!!(S.player.known&&S.player.known.varkesh)})"))
    chk('a rival\'s token planted at the body: unseen, the dead leader\'s power blames that rival',r['fr']=='halcyon' and r['tok']==0 and r2['rel']<0 and not r2['known'],{'a':r,'b':r2})
    # the token on the black market
    r=json.loads(await ev("(()=>{ptCash(20000);ptJump('back');const pl=vdPlace(LR),v=vdVendors(pl).find(v=>v.kind==='black');const it=vdStock(pl,v).find(x=>x.key==='ft:ostrova');if(!it)return JSON.stringify({none:1});const c0=S.player.credits;const r=vdBuy([pl.k,v.i,'ft:ostrova'].join('|'));return JSON.stringify({r,tok:(S.player.ftok||{}).ostrova,paid:c0-S.player.credits})})()"))
    chk('a black-market dealer sells a rival\'s agent token',str(r.get('r','')).startswith('✓') and r.get('tok',0)>=1 and r.get('paid')==2500,r)
    # a CEO
    r=json.loads(await ev("(()=>{const e=ptJump('as_ceo');return JSON.stringify({e})})()"))
    r2=json.loads(await wait("()=>{const m=LR.mis.as.t.m,c=ceOf(m),c0=c.ceo;"+KILL+HATCH+"return JSON.stringify({m,c0})}"))
    r3=json.loads(await wait("()=>JSON.stringify({c1:ceOf(%s).ceo})"%json.dumps(r2['m'])))
    chk('a CEO in the corporate office: killed, the board names a new one',r['e']=='' and r3['c1']!=r2['c0'],{'a':r2,'b':r3})
    # caught: the cell
    await ev("(()=>{ptJump('as_run');return 1})()")
    r=json.loads(await wait("()=>{const H=LR;H.bd.down=true;bdEnd(H,'down');return JSON.stringify({cell:!!cellOf(S.player)})}"))
    chk('caught in there: the cell',r['cell'],r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
