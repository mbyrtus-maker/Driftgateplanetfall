# Pilot XP and achievements: sources, caps, falloff, levels, tokens (cash from the Compact, Rating, perks), achievements,
# the callsign record, AI pilots earn nothing, the ledger stays exact
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits).toFixed(1));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=XPTester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("localStorage.removeItem('dgplanetfall.legend')")
    await pg.evaluate("document.getElementById('mpName').value='XPTester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.wait_for_timeout(1500)
    print('start',await ev("JSON.stringify({lv:S.player.px.plv,xp:S.player.px.xp,sys:Object.keys(S.player.pxg.sys)})"))
    print('startlog',await ev("JSON.stringify(S.player.px.log)"))
    print('curve',await ev("[1,2,5,10,17,20].map(L=>L+':'+pxNeed(L)).join(' ')"))
    # exploring: a new system
    print('system',await ev("(()=>{const P=S.player,to=Object.keys(DEF).find(s=>!P.pxg.sys[s]&&SECTOR_DEFS.some(d=>d.id===s));exitSector();P.sector=to;enterSector(to);pxTick();return P.px.log.at(-1).why+' '+P.px.log.at(-1).n})()"))
    print('again',await ev("(()=>{const n=S.player.px.xp;pxTick();return S.player.px.xp-n})()"))
    # jobs with falloff
    print('jobs',await ev("(()=>{const P=S.player,a=[];for(let i=0;i<3;i++){const x=P.px.xp;pxJob(P,'test job',2);a.push(P.px.xp-x)}return a.join(',')})()"))
    # kills: hostile only, falloff after 10 of a class in 5 min
    print('kills',await ev("""(()=>{const P=S.player,mk=(side,cls)=>({side,cls,role:'patrol',dmg:{me:100},alive:true});const a=[];
      let x=P.px.xp;payKill(mk('brood','interceptor'),'player',null);a.push('brood '+(P.px.xp-x)+JSON.stringify(P.px.log.slice(-4).map(l=>l.why+':'+l.n)));
      x=P.px.xp;payKill(mk('neutral','courier'),'player',null);a.push('neutral '+(P.px.xp-x));
      x=P.px.xp;for(let i=0;i<12;i++)payKill(mk('brood','striker'),'player',null);a.push('12 strikers '+(P.px.xp-x));
      x=P.px.xp;payKill({side:'brood',cls:'carrier',role:'frigate',tok:{cls:'carrier'},dmg:{me:1}},'player',null);a.push('hive '+(P.px.xp-x));return a.join(' | ')})()"""))
    # mining and trade caps
    print('mine cap',await ev("(()=>{const P=S.player;for(let i=0;i<500;i++)pxMine(P,3,3);return P.pxg.hr.mine.got+' cnt.ore '+P.px.cnt.ore})()"))
    print('ach so far',await ev("Object.keys(S.player.px.ach).join(',')"))
    print('level',await ev("JSON.stringify({lv:S.player.px.plv,tok:S.player.px.tok,xp:S.player.px.xp})"))
    # tokens: cash from the Compact, Rating, perk
    print('ledger before tokens',await ev(LED))
    print('cash',await ev("(()=>{S.econ.treasury.neutral=Math.max(S.econ.treasury.neutral,0);const P=S.player,c0=P.credits,t0=S.econ.treasury.neutral;dockAction('pxtok','cash');return dockErr+' | credits +'+(P.credits-c0)+' compact '+(S.econ.treasury.neutral-t0)})()"))
    print('rate',await ev("(()=>{const P=S.player,r0=P.rp||0;dockAction('pxtok','rate');return dockErr+' | rp +'+((P.rp||0)-r0)})()"))
    print('perk',await ev("(()=>{const P=S.player,a=W.player.st.dmg;dockAction('pxtok','perk:dmg');return dockErr+' | dmg '+a.toFixed(2)+' -> '+W.player.st.dmg.toFixed(2)})()"))
    print('no tokens',await ev("(()=>{const P=S.player;P.px.tok=0;dockAction('pxtok','cash');return dockErr})()"))
    print('ledger after tokens',await ev(LED))
    # AI pilots earn nothing
    print('ai',await ev("(()=>{const A={name:'AI',px:null};return xpAdd(A,100,'x')})()"))
    # record written and loaded
    print('record',await ev("(()=>{pxPersist(true);const r=legPeek('XPTester');return r&&r.px?('xp '+r.px.xp+' lv '+r.px.plv+' perk dmg '+r.px.perk.dmg):'none'})()"))
    print('pack',await ev("(()=>{const pk=legPack('XPTester');return pk.px?pk.px.plv:'none'})()"))
    # UI
    print('dock tab',await ev("(()=>{const P=S.player;exitSector();P.sector='mw';enterSector('mw');P.docked='station';openDock('home');dockTab='pilot';renderDock();return document.getElementById('dBody').innerText.slice(0,160).replace(/\\n+/g,' | ')})()"))
    await pg.screenshot(path='/home/claude/pilot_page.png')
    print('hud',await ev("(()=>{undock();hudUpdate();const e=document.getElementById('hPx');return e&&!e.hidden?e.innerText.replace(/\\n+/g,' '):'none'})()"))
    print('panel',await ev("(()=>{pxOpen();return !!document.getElementById('pxPanel')})()"))
    await pg.wait_for_timeout(300);await pg.screenshot(path='/home/claude/pilot_panel.png')
    print('training',await ev("(()=>{const keep=S.training;S.training={plan:[1],i:999};let r;try{pxTrainDone();pxTrainDone()}finally{S.training=keep}const x=legPeek('XPTester').px;return 'xp '+x.xp+' first '+!!x.ach.first+' trained '+x.cnt.trained})()"))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
