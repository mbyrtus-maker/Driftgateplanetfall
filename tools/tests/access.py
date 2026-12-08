# usage: python3 tools/tests/access.py
# Walk around step 6, stage 5: the mask, uniforms, restricted areas, known faces, the transponder change (7 Dec 2026). The service
# door wants a way through (standing, a pass, a bribe, a uniform, or the lock); a known face can't use passes or bribes; spotted
# masked leaves no witness; a uniform fools that side's guards at range until you fire; a known face on the deck is arrested if they
# stay; Hot heat refuses docking unless the transponder is changed (which also lets a sworn pilot dock at an enemy's); identified
# again burns it; the black market sells passes, uniforms and the change.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};ACC.bribe.refuse=0;return 1})()")
    await ev("ptJump('acc_door')");await pg.wait_for_timeout(600)
    r=json.loads(await ev("(()=>{const t=document.getElementById('lrMenu').innerText,R=LR.R,P=S.player;const blocked=sabEnter(R,'reactor');return JSON.stringify({ways:/pass/i.test(t)&&/bribe/i.test(t)&&/uniform/i.test(t)&&/lock/i.test(t),blocked,list:accWays(R,P).map(w=>w.k+':'+w.ok)})})()"))
    chk('the service door asks for a way through first (standing, a pass, a bribe, a uniform, the lock); without one you cannot go in',r['ways'] and 'way through' in r['blocked'],r)
    r=json.loads(await ev("(()=>{const R=LR.R,P=S.player,f=R.owner,n0=P.passes[f];const a=accWay(R,'pass');const used=n0-P.passes[f];P.accIn=null;const c0=P.credits,t0=S.econ.treasury[f];const b=accWay(R,'bribe');const paid=c0-P.credits,got=S.econ.treasury[f]-t0;return JSON.stringify({a,used,b,paid,got,inn:accIn(R,P)})})()"))
    chk('a pass is used up; a bribe goes to the owner\'s treasury; either lets you through for the visit',r['a']=='' and r['used']==1 and r['b']=='' and r['paid']>0 and r['paid']==r['got'] and r['inn'],r)
    r=json.loads(await ev("(()=>{const R=LR.R,P=S.player,f=R.owner;P.known=P.known||{};P.known[f]=S.T;P.passes[f]=1;const L=accWays(R,P);const pass=L.find(w=>w.k==='pass').ok,bribe=L.find(w=>w.k==='bribe').ok,uni=L.find(w=>w.k==='uni').ok,hack=L.find(w=>w.k==='hack').ok;delete P.known[f];return JSON.stringify({pass,bribe,uni,hack})})()"))
    chk('a known face: no pass, no bribe; a uniform or the lock still works',not r['pass'] and not r['bribe'] and r['uni'] and r['hack'],r)
    # the lock way: the first door inside is shut
    r=json.loads(await ev("(()=>{const R=LR.R,P=S.player;P.accIn=null;accWay(R,'hack');const m=sabEnter(R,'relay');const H=LR;if(!H.bd)H.site.def.tick(H);const first=H.Pl.ord[0],D=H.Pl.doors.find(d=>d.gate&&d.A&&d.A.id===first);return JSON.stringify({m,shut:!!(D&&!H.gates[D.gate].open),kind:D&&bdGK(H,D.gate)})})()"))
    chk('the lock: you go in, and the first door inside is shut and locked (the hacking puzzle or the torch)',r['m']=='' and r['shut'] and r['kind']=='lock',r)
    await ev("(()=>{if(LR)lrLeave(true);return 1})()")
    # the mask on a run
    await ev("ptJump('acc_mask')");await pg.wait_for_timeout(600)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,f=B.foes.find(f=>f.k!=='robot');const w0=B.stl.wit;stlSpot(H,f);const masked={wit:B.stl.wit-w0,f:!!f.wit,ident:stlIdent(H)};bdFoot().mask=false;const g=B.foes.find(o=>o!==f&&o.k!=='robot');stlSpot(H,g);const bare={wit:!!g.wit,ident:stlIdent(H)};return JSON.stringify({masked,bare})})()"))
    chk('spotted with the mask up: no witness, not identifiable; with it down: a witness',r['masked']['wit']==0 and not r['masked']['f'] and not r['masked']['ident'] and r['bare']['wit'] and r['bare']['ident'],r)
    # a uniform: fools at range, not up close; firing blows it
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,f=B.foes.find(f=>f.k!=='robot'&&!f.seen);B.uni=H.mis.owner;B.blown=false;const far=stlFill(H,f,STL.g,{d:10,frac:1,per:false,behind:false,near:false},.2,false),near=stlFill(H,f,STL.g,{d:2,frac:1,per:false,behind:false,near:false},.2,false);B.lastShot=-9;B.heat=0;B.lock=0;bdShoot(H);return JSON.stringify({far,near:near>0,blown:B.blown})})()"))
    chk('in their uniform their guards do not make you out at range, only up close; firing gives it away',r['far']==0 and r['near'] and r['blown'],r)
    # F at a downed guard: his uniform
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;B.uni=null;const f=B.foes.find(f=>f.k!=='robot'&&!f.dead);stlKO(H,f,'melee');H.x=f.x+.8;H.z=f.z;H.site.def.onKey(H,'KeyF');return JSON.stringify({uni:B.uni,stripped:!!f.stripped})})()"))
    chk('F at a downed guard takes his uniform',r['uni'] and r['stripped'],r)
    await ev("(()=>{if(LR)lrLeave(true);bdFoot().mask=false;return 1})()")
    # a known face on the deck: recognised, then arrested
    await ev("ptJump('acc_known')");await pg.wait_for_timeout(600)
    r=json.loads(await ev("(()=>{const H=LR,P=S.player;accDeck(H);S.T+=ACC.spotT+1;accDeck(H);const warned=!!(H.acc&&H.acc.warn);S.T+=ACC.arrestT+1;accDeck(H);return JSON.stringify({warned,cell:!!P.cell,lr:!!LR})})()"))
    chk('a known face on that side\'s deck: recognised, warned, and arrested (the cells) if they stay',r['warned'] and r['cell'],r)
    await ev("(()=>{S.player.cell=null;cellShow();return 1})()")
    # docking, the transponder change, forged papers for a sworn pilot
    r=json.loads(await ev("""(()=>{const P=S.player,R=ptSabPlace(),f=R.owner;ptFly(R.sid);const E=W.stationEnt;P.known=P.known||{};P.known[f]=S.T;P.heat=P.heat||{};P.heat[f]=60;const refused=!canDock(E);
      ptJump('back');const pl=vdPlace(LR),v=vdVendors(pl).find(v=>v.kind==='black');const st=vdStock(pl,v);const items=['sp:'+f,'cu:'+f,'xp:'+f].every(k=>st.some(x=>x.key===k));ptCash(20000);const b=vdBuy([pl.k,v.i,'xp:'+f].join('|'));ptFly(R.sid);const after=canDock(W.stationEnt);
      P.sworn='halcyon';const w=warWith;const sworn=tradeOK(P,f);P.sworn=null;return JSON.stringify({refused,items,b,after,sworn})})()"""))
    chk('a known face at Hot heat is refused docking; the black market sells passes, uniforms and a transponder change; changed, you dock again',r['refused'] and r['items'] and r['b'].startswith('✓') and r['after'],r)
    chk('forged papers: with the change, a sworn pilot may dock at that side even when it is the enemy',r['sworn'],r)
    r=json.loads(await ev("(()=>{const P=S.player,R=ptSabPlace(),f=R.owner;delete P.known[f];PLT.noDoor=1;ptWalk(R.sid);sabEnter(R,'relay');const H=LR;if(!H.bd)H.site.def.tick(H);const g=H.bd.foes.find(f=>f.k!=='robot');g.wit=1;lrUseS(H.st.find(s=>s.retreat));PLT.noDoor=0;return JSON.stringify({burned:!(P.xpdrNew||{})[f],known:!!P.known[f]})})()"))
    chk('identified by that side again: the new registration is burned',r['burned'] and r['known'],r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
