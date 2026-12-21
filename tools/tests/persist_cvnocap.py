# Corvettes never dock with capital ships (Matt, 21 Dec 2026; src/persist/1913_cvnocap.js), on the persistent test copy.
# At a Halcyon destroyer's bay mouth: a fighter is offered the docking and the bay autopilot; a corvette is offered neither, has
# no bay marker, and F says why; the server refuses a guest in a corvette asking to board (t:'bridge' -> nobridge); an AI fighter
# guarding a spinning-up capital rides its hull, an AI corvette doesn't.
#   python3 tools/tests/persist_cvnocap.py      (DG_CHROME=<chromium> if Playwright's own browser is missing)
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
SETUP=r"""(()=>{const P=S.player;if(P.docked)undock();wkDescs=function(){return[]};window.__E=null;window.__pin=1;
 window.__clear=function(){for(const e of W.ents)if(e!==W.player&&e.type==='ship'){e.alive=false;if(e.tok)e.tok.dummy=1}W.ents=W.ents.filter(e=>e===W.player||e.type!=='ship'||e.alive);W.shots.length=0;W.missiles.length=0;W.bayFx=[];__E=null};
 window.__cap=function(side,kind){__clear();S.player.sworn=side;const mk={escort:makeEscort,destroyer:makeDestroyer,carrier:makeCarrier}[kind];let t;devLedger(()=>{t=mk(side,W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);
   for(const k of W.ents)if(k!==e&&k!==W.player&&k.type==='ship')k.alive=false;W.ents=W.ents.filter(x=>x===W.player||x.type!=='ship'||x.alive);__E=e;e.x=1800;e.y=700;e.z=-2200;e.q.x=e.q.y=e.q.z=0;e.q.w=1;e.vx=e.vy=e.vz=0;return e};
 const wu=worldUpdate;worldUpdate=function(dt){const e=__E;if(e&&__pin){e.x=1800;e.y=700;e.z=-2200;e.q.x=e.q.y=e.q.z=0;e.q.w=1;e.vx=e.vy=e.vz=0;if(e.ai)e.ai.tgt=null}const p=W.player;if(p){p.hull=p.st.hull;p.alive=true}return wu.apply(this,arguments)};
 // the player at a point given in bay i's own frame: along its way out (f), to its right (r), up (u)
 window.__at=function(E,i,f,r,u){const w=bayWorld(E,i,{q:q0()}),p=W.player,rx=w.uy*w.nz-w.uz*w.ny,ry=w.uz*w.nx-w.ux*w.nz,rz=w.ux*w.ny-w.uy*w.nx;p.x=w.x+w.nx*f+rx*r+w.ux*u;p.y=w.y+w.ny*f+ry*r+w.uy*u;p.z=w.z+w.nz*f+rz*r+w.uz*u;p.vx=E.vx||0;p.vy=E.vy||0;p.vz=E.vz||0;return 1};
 // where the player is in the frame of the nearest bay of E: f along the way out, lat off its axis, d from the mouth
 window.__rel=function(E){const p=W.player,i=bayNearest(E,p),w=bayWorld(E,i,{q:q0()}),x=p.x-w.x,y=p.y-w.y,z=p.z-w.z,f=x*w.nx+y*w.ny+z*w.nz;return{i,f:+f.toFixed(1),lat:+Math.hypot(x-w.nx*f,y-w.ny*f,z-w.nz*f).toFixed(1),d:+Math.hypot(x,y,z).toFixed(1),w:+w.b.w.toFixed(1),h:+w.b.h.toFixed(1),c:+d3(E,p).toFixed(1)}};
 return 1})()"""

T=r"""(()=>{const out={};const e=__cap('halcyon','destroyer');__at(e,0,180,0,0);const fl=[];const of=flash;flash=function(m){fl.push(m);return of.apply(this,arguments)};
 S.player.cls='interceptor';const a=dockChoice();out.fighter=a&&a.k;out.fighterAp=bayApOk({ref:e,kind:'ship'});
 S.player.cls='corvette';const b=dockChoice();out.cv=b&&b.k;out.cvAp=bayApOk({ref:e,kind:'ship'});out.cvMark=!!bayMarkHost();out.near=!!myFrigNear();
 out.dock=tryDock();out.docking=!!W.docking;out.msg=fl.slice(-1)[0];
 out.fbAfter=fBoard(e.tok);
 // server: a guest in a corvette asking to board
 const sent=[];const os=send;send=function(L,m){sent.push(m)};S.pilots=S.pilots||{};const P=S.pilots.zz={cls:'corvette',sector:W.sid,docked:null};MP.rp=MP.rp||{};MP.rp.zz={x:e.x,y:e.y,z:e.z};
 try{hBridge({pid:'zz',L:null},{id:e.tok.id,slot:0})}catch(x){out.hErr=String(x)}out.srv=JSON.stringify(sent);out.pdock=P.docked;send=os;delete S.pilots.zz;delete MP.rp.zz;
 // AI corvette on guard with a spinning capital
 const res={};for(const cls of ['interceptor','corvette']){let n;devLedger(()=>{n=makeNPC('patrol','halcyon',cls,1,{},W.sid)});W.ents.push(n);const B=capBerth(e,0);n.x=B.x;n.y=B.y;n.z=B.z;n.order={kind:'guard',tgt:e,until:W.t+999,slot:0};e.tok.spin={p:.9};orderThink(n,.05);res[cls]=n.hullRide===e;n.alive=false;W.ents=W.ents.filter(x=>x!==n)}e.tok.spin=null;out.ride=res;
 return JSON.stringify(out)})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':960,'height':600});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate('c=>__dg.ev(c)','nsBlock=function(){return false}');await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(3500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev(SETUP);r=json.loads(await ev(T));await b.close()
  exp={'fighter':'frigate','fighterAp':True,'cv':None,'cvAp':False,'cvMark':False,'near':False,'dock':False,'docking':False,'pdock':None}
  bad=[k for k,v in exp.items() if r.get(k)!=v]
  if 'nobridge' not in r.get('srv',''):bad.append('srv')
  if r['ride']!={'interceptor':True,'corvette':False}:bad.append('ride')
  if not r.get('msg','').startswith("Corvettes can't dock"):bad.append('msg')
  print(json.dumps(r,indent=1));print('page errors',errs) if errs else None
  print('RESULT','all passed' if not bad and not errs else 'FAILED '+','.join(bad));sys.exit(1 if bad or errs else 0)
asyncio.run(main())
