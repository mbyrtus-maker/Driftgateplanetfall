# usage: DG_GAME=http://127.0.0.1:PORT/test/index.html DG_OUT=<folder> python3 tools/tests/spacegear.py   (serve the repo over http so
#   the art pack loads; PICKS='[["halcyon",1],...]' picks people from iwLineup rows; DIST metres away; DG_CHROME optional)
# Spacer gear (15 Dec 2026, src/persist/1745_spacegear.js): a few people close up from the front, a quarter, the side and the
# back, each shot without the gear (spgSet(false)) and with it, side by side in <view>_before_after.png. Prints page errors.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
from PIL import Image
GAME=os.environ['DG_GAME'];OUT=os.environ.get('DG_OUT');os.makedirs(OUT,exist_ok=True)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=180000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=60000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};return 1})()")
    sid=await ev("(()=>{for(const s in S.stations){const R=S.stations[s];if(R&&R.owner==='neutral'&&R.hull>0)return s}return ''})()")
    await ev("(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');dockClick('depotwalk','');return 1})()"%(json.dumps(sid),json.dumps(sid)));await pg.wait_for_timeout(2500)
    await pg.evaluate("for(const e of document.body.querySelectorAll('*'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden'")
    await ev("(()=>{const H=LR;H.x=0;H.z=-9.5;H.y=0;H.yaw=0;H.pitch=-.03;H.room='hangar';H.site.def.tick=null;IW_PPL.tfix=3.1;return 1})()")
    # [style,index in lineup] : 0 crew,1 pilot H,2 pilot bare,3 civ,4 civ,5 bar,6 officer,7 guard
    picks=json.loads(os.environ.get('PICKS','[["halcyon",1],["halcyon",0],["varkesh",7],["unbound",3]]'))
    await ev("(()=>{const H=LR,P=%s,out=[];for(const[st,i]of P){iwLineup(H,st);out.push(H.Pl.npc[i])}window.__zz=out;return 1})()"%json.dumps(picks))
    for tag,yaw in(('front',0),('quarter',-.75),('side',-1.57),('back',3.0)):
      await ev("(()=>{const H=LR;H.Pl.npc=__zz;H.Pl.npc.forEach((n,i)=>{n.x=H.x-(i-(__zz.length-1)/2)*.78;n.z=H.z+%s;n.yaw=Math.PI+%f;n.fig.an=null});H.pitch=-.3;H.y=-.12;return 1})()"%(os.environ.get("DIST","1.9"),yaw))
      paths=[]
      if os.environ.get('DBG'):print(await ev("JSON.stringify({n:LR.Pl.npc.length,ppl:IW_PPL.n,wkp:WKP.n,err:[WKP.err,SPG.err,PPX.err],room:LR.room,x:LR.x,z:LR.z,np:LR.Pl.npc.slice(0,2).map(n=>[n.x,n.z,n.room,n.fig&&n.fig.act])})"))
      for on in(False,True):
        await ev("spgSet(%s)"%('true' if on else 'false'));await pg.wait_for_timeout(1000);f=os.path.join(OUT,'_%s_%d.png'%(tag,on));await pg.screenshot(path=f,clip={'x':200,'y':0,'width':1000,'height':860});paths.append(f)
      I=[Image.open(f) for f in paths];C=Image.new('RGB',(I[0].width*2+8,I[0].height));C.paste(I[0],(0,0));C.paste(I[1],(I[0].width+8,0));C.save(os.path.join(OUT,'%s_before_after.png'%tag))
      for f in paths:os.remove(f)
    print('errors',errs[:6]);await b.close()
asyncio.run(main())
