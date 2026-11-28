# the Freehold line: declaring with a brand trait switches the founder's design line to Freehold (model, stats with the trait,
# lasers for guns), the AI side resolves to it, the Lodestar's beam hurts what it points at near a torpedo's worth and slows
# turning while it fires, dissolving puts the old line back; ledger exact
import asyncio,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>.01)b.push('cr '+(l.credits-S.ledger0.credits).toFixed(2));return b.length?'DRIFT '+b:'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1300,'height':820});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player&&W&&W.player)")',timeout=90000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('models',await ev("['dz_quill','dz_lodestar','dz_marshal','dz_homestead','dz_arbiter','dz_caravan'].map(m=>m+':'+mdlHas(m)).join(' ')"))
    print('before',await ev("(()=>{const P=S.player;return JSON.stringify({fac:P.faction,cls:P.cls,sCap:Math.round(W.player.st.sCap),hull:Math.round(W.player.st.hull),fit:fitOf(P).w})})()"))
    await ev("(()=>{window._ms=myStations;myStations=Q=>Q===S.player?[{sid:'x'}]:[];return 1})()")
    print('picker',await ev("(()=>{const h=allegianceHtml(S.player);coClick('fhpick','up:shield');coClick('fhpick','down:hull');const h2=allegianceHtml(S.player);return h.includes('fhpick')+' '+h2.includes('shield:hull')})()"))
    print('no trait',await ev("(()=>{dockAction('declare','');return dockErr})()"))
    print('declare',await ev("(()=>{dockAction('declare','shield:hull');return dockErr})()"))
    print('after',await ev("(()=>{const P=S.player;return JSON.stringify({fac:P.faction,fac0:P.fac0,cls:P.cls,design:W.player.st.design,sCap:Math.round(W.player.st.sCap),hull:Math.round(W.player.st.hull),fit:fitOf(P).w,newFit:fitNew('striker','freehold').w,mesh:!!shipMesh('freehold',P.cls).mdl,aiSide:fmFac('player'),cap:fmdl(fmFac('player'),'carrier'),dst:dstMdl('freehold','frigate')})})()"))
    print('ledger',await ev(LED))
    await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/fh_ingame.png')
    print('undock',await ev("(()=>{if(S.player.docked)undock();return 1})()"),await ev(LED))
    print('lodestar',await ev("""(()=>{const P=S.player;if(P.docked)undock();const p=W.player;p.x+=9000;p.y+=3000;p.vx=p.vy=p.vz=0;P.cls='lodestar';refreshPlayerStats();p.energy=p.st.eCap;
      let t;qRot(p.q,0,0,1,_f);devLedger(()=>{t=makeNPC('pirate','pirate','heavy',1,{plate:3,wire:2},null);if(!W.ents.includes(t))W.ents.push(t)});t.x=p.x+_f.x*400;t.y=p.y+_f.y*400;t.z=p.z+_f.z*400;t.vx=t.vy=t.vz=0;if(t.ai)t.ai={...t.ai,tgt:null};
      const h0=t.hull+t.shield,turn0=handling(p).turn;W.lock=null;lbFire();const gated=!lbOn(p);W.lock={locked:true,ref:t};lbFire();const m=lbOn(p)?'':'did not fire';const turn1=handling(p).turn;let n=0;for(let i=0;i<60;i++){lbTick(.04);t.x=p.x+_f.x*400;t.y=p.y+_f.y*400;t.z=p.z+_f.z*400;n++}
      return JSON.stringify({gatedWithoutLock:gated,msg:m,dealt:Math.round(h0-(t.hull+t.shield)),torp:Math.round(torpDmg(1)),turn:[+turn0.toFixed(2),+turn1.toFixed(2)],beams:W.beams.length,cd:Math.round(p.lbCd-W.t),again:lbStart(p,P)})})()"""))
    print('right click',await ev("(()=>{const p=W.player;let n=0;const f=lbFire;lbFire=()=>{n++};p.lbR=false;mouse.free=false;mouse.r=true;worldUpdate(.02);worldUpdate(.02);mouse.r=false;worldUpdate(.02);mouse.r=true;worldUpdate(.02);mouse.r=false;lbFire=f;return 'presses fired '+n+' (expect 2: held is one press)'})()"))
    print('ledger after beam',await ev(LED))
    await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/fh_beam.png')
    print('ledger after wait',await ev(LED))
    print('dissolve',await ev("(()=>{const P=S.player;P.cls='striker';dissolveDecl(P);fhSync(P);return JSON.stringify({fac:P.faction,fit:fitOf(P).w})})()"))
    print('ledger',await ev(LED))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
