# Planetfall stage 4: troops from colonies, a power's siege of a hostile colony (gate wear, dark gate or storming, ground war,
# bombardment, the outcome), rebellion, your gate shots, storming with your troops, landing at a drop zone, an air support job with
# ground targets, the 1.5-system count, and the ledger.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
WAR="""((sid)=>{const w=S.pw[sid],c=coOf(sid);return JSON.stringify({own:c.owner,pop:+c.pop.toFixed(1),un:+c.unrest.toFixed(2),hp:w&&Math.round(w.hp),dark:w&&w.dark>S.T,holder:w&&w.holder,war:w&&w.war&&{att:w.war.att,def:w.war.def,ph:w.war.ph,fort:+w.war.fort.toFixed(2),z:w.war.z.map(z=>[+z.a.toFixed(1),+z.d.toFixed(1),z.own]),as:w.war.as},inbound:(S.traders||[]).filter(t=>t.pwSup===sid).map(t=>t.sector+">"+t.to+":"+JSON.stringify(t.load)),ctrp:c.store.trp||0})})"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    W=lambda s:pg.wait_for_timeout(int(s*1000))
    await ev("(()=>{undock();return 1})()")
    print('ledger',await ev(LED))
    print('troops after 2 h',await ev("""(()=>{for(let i=0;i<720;i++){S.T+=10;strategicTick()}return JSON.stringify({trp:Object.fromEntries(FAC_IDS.map(f=>[f,S.econ.stock[f].trp||0])),colTrp:S.cols.map(c=>c.store.trp||0),convoys:(S.traders||[]).filter(t=>(t.load||{}).trp||t.why==='troops').length,cols:S.cols.map(c=>[c.name,c.owner,coStage(c)])})})()"""))
    print('  ledger',await ev(LED))
    # a siege: another power takes (its troops ride a freighter from home to the war)
    # a siege: another power takes the station of Calder's system (Halcyon's colony)
    att=await ev("""(()=>{const c=coOf('hp'),f=FAC_IDS.find(f=>f!==c.owner);relAdd(f,c.owner,-200,'test');const R=S.stations.hp;window._R0=R&&R.owner;if(R)R.owner=f;{const o=pwTick;window._pwT0=o;pwTick=function(c){if(c.sid==='hp'&&S.stations.hp)S.stations.hp.owner=f;return o.apply(this,arguments)}}inv.add(S.econ.stock[f],'trp',30);S.pw.hp&&(S.pw.hp.cool=0);c.unrest=0;return f})()""")
    print('siege by',att)
    for k in range(20):
      await ev("(()=>{for(let i=0;i<30;i++){if(S.stations.hp)S.stations.hp.owner=%s;S.T+=10;strategicTick()}return 1})()"%json.dumps(att))
      r=json.loads(await ev(WAR+"('hp')"))
      print(' ',k*5,'min',json.dumps({x:r[x] for x in ['own','pop','hp','dark','holder','war','inbound','ctrp']}))
      if r['own']!='halcyon' and r['own']!=None and not r['war']:break
    print('  ledger',await ev(LED))
    await ev("(()=>{if(window._pwT0)pwTick=window._pwT0;if(S.stations.hp)S.stations.hp.owner=window._R0;return 1})()")
    print('  control counts',await ev("JSON.stringify(controlCounts())"))
    # rebellion on another colony
    rb=await ev("""(()=>{const c=S.cols.find(c=>c.sid!=='hp'&&c.stage>=1&&c.owner!=='player');c.unrest=.9;S.pw[c.sid]&&(S.pw[c.sid].cool=0);return c.sid})()""")
    for k in range(8):
      await ev(f"(()=>{{const c=coOf('{rb}');c.unrest=Math.max(c.unrest,.8);for(let i=0;i<30;i++){{S.T+=10;strategicTick()}}return 1}})()")
      r=json.loads(await ev(WAR+f"('{rb}')"));print(' rebellion',rb,k*5,'min',json.dumps({x:r[x] for x in ['own','un','war']}))
      if r['war'] is None and k>1:break
    print('  ledger',await ev(LED))
    # you: a colony of your own, troops, then attack a neighbour's gate and storm it
    print('player colony',await ev("""(()=>{const sid=Object.keys(PLANETS).find(s=>pfSolid(s)&&!coOf(s));let c;devLedger(()=>{c=coMake('player',sid,14,1,{food:40,plate:20,med:10})});for(let i=0;i<360;i++){S.T+=10;pwTroopTick(c)}return JSON.stringify({sid,tr:c.troops})})()"""))
    tgt=await ev("""(()=>{const c=S.cols.find(c=>FAC_IDS.includes(c.owner)&&!(S.pw[c.sid]&&S.pw[c.sid].war));return c.sid})()""")
    print('attack gate of',tgt,await ev(f"""(()=>{{const P=S.player;P.troops=6;exitSector();P.sector='{tgt}';enterSector('{tgt}');const g=pfGeo(W.sid),e=W.player;e.x=g.ring.x+g.n.x*900;e.y=g.ring.y+g.n.y*900;e.z=g.ring.z+g.n.z*900;e.vx=e.vy=e.vz=0;
      const w=pwOf(W.sid);for(let i=0;i<60;i++){{W.shots.push({{x:g.ring.x+g.n.x*120+g.u.x*600,y:g.ring.y+g.n.y*120+(g.u?g.u.y:0)*600,z:g.ring.z+g.n.z*120+(g.u?g.u.z:0)*600,vx:-g.n.x*2000,vy:-g.n.y*2000,vz:-g.n.z*2000,dmg:40,side:'player',src:e,ttl:1,col:'#ffcc66'}});shotsUpdate(.05)}}
      return JSON.stringify({{hp:Math.round(w.hp),max:w.max,war:w.war&&w.war.att,stand:P.stand}})}})()""") if False else 'skipped geometry test')
    print('gate shots',await ev(f"""(()=>{{const P=S.player,e=W.player;P.troops=6;exitSector();P.sector='{tgt}';enterSector('{tgt}');const g=pfGeo(W.sid),w=pwOf(W.sid),ux=-g.n.z,uz=g.n.x,ul=hyp(ux,uz)||1;let hits=0;const h0=w.hp;
      for(let i=0;i<40;i++){{const px=g.ring.x+ux/ul*600+g.n.x*150,py=g.ring.y+g.n.y*150,pz=g.ring.z+uz/ul*600+g.n.z*150;W.shots.push({{x:px,y:py,z:pz,vx:-g.n.x*3000,vy:-g.n.y*3000,vz:-g.n.z*3000,dmg:60,side:'player',src:e,ttl:1,col:'#ffcc66'}});const n=W.shots.length;shotsUpdate(.05);if(W.shots.length<n)hits++}}
      return JSON.stringify({{hits,hp:[Math.round(h0),Math.round(w.hp)],war:w.war&&[w.war.att,w.war.ph]}})}})()"""))
    print('storm',await ev(f"""(()=>{{const w=pwOf(W.sid),g=pfGeo(W.sid),e=W.player;w.hp=w.max*.3;e.x=g.ring.x+g.n.x*800;e.y=g.ring.y+g.n.y*800;e.z=g.ring.z+g.n.z*800;const r=pwKey();return JSON.stringify({{r,holder:w.holder,ph:w.war&&w.war.ph,troops:S.player.troops,z:w.war&&w.war.z.map(z=>[z.a,+z.d.toFixed(1)])}})}})()"""))
    await W(.5);await pg.screenshot(path=OUT+'/pw_gate.png')
    print('land at zone',await ev(f"""(()=>{{const P=S.player,e=W.player,w=S.pw[W.sid];pfToSurf(e);const z=w.war.z[0];e.x=z.x+120;e.z=z.z;e.y=PF.Y+coGround(W.sid,e.x,e.z)+e.st.radius+15;e.vx=e.vy=e.vz=0;e.landed=null;const c2=landCandidate();c2&&landOn(c2.a);devLedger(()=>{{inv.add(P.cargo,'food',10)}});const r=pwKey();return JSON.stringify({{r,landed:!!e.landed,z:w.war.z.map(z=>[+z.a.toFixed(1),+z.d.toFixed(1),z.own]),as:w.war.as}})}})()"""))
    print('  ledger',await ev(LED))
    print('  20 min',await ev(f"(()=>{{for(let i=0;i<120;i++){{S.T+=10;strategicTick()}}return 1}})()"),await ev(WAR+f"('{tgt}')"))
    # an air support job: find a ground war, take its job at a station of one side
    print('job',await ev("""(()=>{let sid=Object.keys(S.pw).find(k=>S.pw[k].war&&S.pw[k].war.ph==='ground'&&FAC_IDS.includes(S.pw[k].war.def));if(!sid){const c=S.cols.find(c=>FAC_IDS.includes(c.owner)&&!(S.pw[c.sid]&&S.pw[c.sid].war));sid=c.sid;pwStart(c,'rebels','ground')}
      const w=S.pw[sid],def=w.war.def,P=S.player;P.sworn=null;exitSector();P.sector=FAC_HOME(def);enterSector(P.sector);P.docked='station';openDock('jobs');const c=dockCtx(),L=pwJobsFor(c);const html=document.getElementById('dock').innerHTML.includes('Air support');
      if(L[0])dockAction('pwjob',L[0].sid+':'+L[0].side);undock();return JSON.stringify({sid,def,jobs:L.map(j=>[j.sid,j.side,j.foe,j.need,j.pay]),html,pwm:P.pwm})})()"""))
    print('  to the surface',await ev("""(()=>{const P=S.player,m=P.pwm;if(!m)return'no job';exitSector();P.sector=m.sid;enterSector(m.sid);pfToSurf(W.player);const w=S.pw[m.sid],z=w.war.z[0],e=W.player;e.x=z.x+1200;e.z=z.z+600;e.y=PF.Y+coGround(m.sid,e.x,e.z)+500;faceInstant(e,-1200,-500,-600);e.vx=e.vy=e.vz=0;e.pfSpd=0;
      window._PI=setInterval(()=>{e.vx=e.vy=e.vz=0;e.pfSpd=0;e.hull=e.st.hull},16);return 1})()"""))
    await W(8);print('  targets',await ev("JSON.stringify((W.pwT||[]).map(t=>[t.ty,t.hp,t.zone]))"))
    await pg.screenshot(path=OUT+'/pw_targets.png')
    print('  kill them',await ev("""(()=>{const P=S.player,e=W.player;let n=0;window._dbg=[];for(let k=0;k<40&&P.pwm;k++){pwTargets();const t=(W.pwT||[]).find(t=>t.hp>0);if(!t){W.pwSp=0;continue}const sx=t.x+60,sy=t.y+t.r*.5+10,sz=t.z;const d=hyp(t.x-sx,t.y+t.r*.5-sy,t.z-sz);
      for(let j=0;j<12&&t.hp>0;j++){W.shots.push({x:sx,y:sy,z:sz,vx:(t.x-sx)/d*2500,vy:(t.y+t.r*.5-sy)/d*2500,vz:(t.z-sz)/d*2500,dmg:40,side:'player',src:e,ttl:1,col:'#ffcc66'});shotsUpdate(.05)}if(t.hp<=0)n++;W.pwSp=0}return JSON.stringify({killed:n,pwm:P.pwm,cr:P.credits})})()"""))
    print('  ledger',await ev(LED))
    await ev("clearInterval(window._PI);1")
    print('errors',len(errs));[print(' ',e) for e in errs[:12]]
    await b.close()
asyncio.run(main())
