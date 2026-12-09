# usage: python3 tools/tests/cwar.py
# Walk around step 8b (8 Dec 2026): colony wars on foot. At a drop zone in a ground war, F with nothing aboard takes you in on
# foot: the colony's own district streets, your side's companies at the zone beside you, the other side's holding it. Objectives
# shift the war's real numbers (artillery, shield generator, supply drop: a real transfer, wounded, mounted gun); the key
# building takes the zone once the district is clear; the zone's counts become what is left. Both sides. Ledger exact.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
SUM="const sum=l=>({c:Math.round(l.credits),t:Math.round(Object.values(l.tot).reduce((a,b)=>a+b,0)*100)/100});"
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
    wait=lambda js:ev("new Promise(r=>setTimeout(()=>r(("+js+")()),900))")
    # F at the drop zone with nothing aboard
    await ev("(()=>{ptJump('cw_zone');return 1})()")
    r=json.loads(await wait("()=>{const w0=pwOf(W.sid).war.z[0],p0=W.player;p0.x=w0.x;p0.z=w0.z;p0.landed=true;const k=pwKey();const H=LR;return JSON.stringify({k,in:!!(H&&H.mis&&H.mis.cw),dk:H&&H.dk,rooms:H&&H.Pl.ord,civ:H?H.Pl.npc.filter(n=>n.role!=='guard'&&!(H.bd&&H.bd.allies.some(a=>a.n===n))).length:-1,lander:!!(H&&H.st.find(s=>s.retreat&&s.name==='Your lander'))})}"))
    chk('F at a drop zone with nothing aboard: on foot in the colony\'s own streets (no civilians), your lander behind you',r['k'] and r['in'] and r['dk']=='col' and 'hall' in r['rooms'] and r['lander'],r)
    r=json.loads(await wait("()=>{const H=LR,B=H.bd,Y=H.mis.cw;return JSON.stringify({A:B.A,G:B.G,A0:Y.A0,G0:Y.G0,foes:B.foes.filter(f=>f.k!=='robot').length,allies:B.allies.length})}"))
    chk('your side\'s companies at the zone fight beside you; the other side\'s hold the district (the zone\'s counts)',r['A']==r['A0']==3 and r['G0']==2 and r['foes']==8 and r['allies']>0,r)
    # objectives
    r=json.loads(await ev("(()=>{"+SUM+"const H=LR,B=H.bd,M=H.mis,c=coById(M.cw.cid),w=pwOf(c.sid),W2=w.war;W2.fort=4;c.store.food=(c.store.food||0)+20;const l0=sum(ledger()),f0=c.store.food,a0=W2.as.food||0,g0=B.foes.filter(f=>!f.dead).length;cwarObj(H,'art');const g1=B.foes.filter(f=>!f.dead).length;cwarObj(H,'shield');cwarObj(H,'supply');const l1=sum(ledger());B.A=2;cwarObj(H,'wounded');const A=B.A;cwarObj(H,'gun');const g2=B.foes.filter(f=>!f.dead).length;return JSON.stringify({g0,g1,g2,fort:W2.fort,food:[f0,c.store.food,a0,W2.as.food||0],l0,l1,A})})()"))
    chk('objectives: artillery and the gun cut them down; the shield halves their fortification; the supply drop moves their food to you (ledger exact); the wounded bring companies back',r['g1']<r['g0'] and r['g2']<r['g1'] and r['fort']==2 and r['food'][1]<r['food'][0] and r['food'][3]>r['food'][2] and r['l0']==r['l1'] and r['A']>2,r)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;const live=B.foes.filter(f=>!f.dead&&f.k!=='robot');if(live.length){const s=H.st.find(s=>s.helm);H.site.def.use(H,s)}const still=!!LR;for(const f of B.foes){f.dead=true;f.hp=0;f.deadT=W.t}B.G=bdGarG(B);const s=H.st.find(s=>s.helm);H.site.def.use(H,s);return JSON.stringify({still,live:live.length})})()"))
    r2=json.loads(await wait("()=>{const c=ptColony?null:null;const w=pwOf(S.player.sector),z=w.war&&w.war.z[0];return JSON.stringify({LR:!!LR,own:z&&z.own,a:z&&z.a,d:z&&z.d})}"))
    chk('the key building: not while they hold the district; cleared, it takes the zone; the zone\'s counts are what is left',r['still'] and not r2['LR'] and r2['own']=='a' and r2['d']==0 and r2['a']>0,{'a':r,'b':r2})
    # falling back: losses count
    await ev("(()=>{ptJump('cw_fight');return 1})()")
    r=json.loads(await wait("()=>{const H=LR,B=H.bd;B.A=1.5;const f=B.foes.filter(f=>!f.dead).slice(0,4);for(const x of f){x.dead=true;x.hp=0}B.G=bdGarG(B);lrUseS(H.st.find(s=>s.retreat));const w=pwOf(S.player.sector),z=w.war.z[0];return JSON.stringify({a:z.a,d:z.d,own:z.own})}"))
    chk('fall back to the lander: the zone keeps what is left of both sides',abs(r['a']-1.5)<.01 and r['d']<2 and r['own']=='d',r)
    # defending
    r=json.loads(await ev("(()=>{const c=ptCwar('walk');const P=S.player;P.pwm={sid:c.sid,side:'halcyon'};const w=pwOf(c.sid),W2=w.war;W2.def='halcyon';const m=cwarEnter(c,0,'d');const H=LR;return JSON.stringify({m,side:H&&H.mis.cw.side,A:H&&H.mis.A,G:H&&H.mis.G})})()"))
    chk('defending: the defenders\' companies beside you, the attackers in the streets',r['m']=='' and r['side']=='d' and r['A']==2 and r['G']==3,r)
    await ev("(()=>{if(LR)bdEnd(LR,'retreat');return 1})()")
    # F (the act key) at the drop zone goes in on foot (9 Dec 2026: F landed on the merchant pads; only E went in)
    await ev("(()=>{if(LR)bdEnd(LR,'retreat');ptJump('cw_zone');return 1})()");await pg.wait_for_timeout(1200);await ev("(()=>{for(let i=0;i<120;i++)step(1/60);return 1})()")
    await pg.keyboard.press('f');await pg.wait_for_timeout(600)
    r=json.loads(await ev("JSON.stringify({in:!!(LR&&LR.mis&&LR.mis.cw),docked:S.player.docked||null,dead:!!W.dead})"))
    chk('F at the drop zone (set down, nothing aboard) takes you in on foot, not to the merchant pads',r['in'] and not r['docked'] and not r['dead'],r)
    await ev("(()=>{if(LR)bdEnd(LR,'retreat');return 1})()")
    # the playtest jump sets your ship down for real (9 Dec 2026: a bare landed=true lifted off in hover, flew on unpiloted
    # while you were on foot and crashed into a hill: the hull breached screen)
    # (back aboard, a passing pirate may shoot the landed ship: that is the game; what must not happen is flying into the ground)
    await ev("(()=>{window.__pfc=0;const o=pfCrash;pfCrash=function(e){if(e===W.player)window.__pfc++;return o.apply(this,arguments)};return 1})()")
    Q="JSON.stringify({LR:!!LR,g:!!W.player.ghost,inE:W.ents.includes(W.player),crash:window.__pfc,dead:!!W.dead,out:!!W.player.ghost&&!W.ents.includes(W.player),pfg:!!(W.player.landed&&W.player.landed.pfg),agl:Math.round(W.player.y-PF.Y-pfH(W.sid,W.player.x,W.player.z))})"
    await ev("(()=>{ptJump('cw_fight');return 1})()");await pg.wait_for_timeout(1200)
    a=json.loads(await ev("(()=>{for(let i=0;i<300;i++){if(!W.dead)step(1/60)}return "+Q+"})()"))
    await ev("(()=>{if(LR)lrUseS(LR.st.find(s=>s.retreat));return 1})()")
    r=json.loads(await ev("(()=>{for(let i=0;i<1200;i++){if(!W.dead)step(1/60)}return "+Q+"})()"))
    chk('playtest jump: on foot your ship is out of the world (not in space, not hit); back aboard it is set down where you left it (no crash)',a['crash']==0 and r['crash']==0 and not a['dead'] and a['LR'] and a['out'] and a['pfg'] and not r['out'] and (r['dead'] or (r['pfg'] and r['agl']<40)),{'on foot':a,'after':r})
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
