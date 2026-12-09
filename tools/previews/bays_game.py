# Driftgate Planetfall: docking bays as the game draws them (2 Dec 2026), for review.
# For each line (Halcyon, Varkesh, Ostrova): a station port, a carrier, a destroyer and an escort, each in a close approach
# view (the hangar through the field) and a wider view; the corvette's Hangar Bay module; and the Unbound Ravager, a freeport
# and the Brood's Hive Ship and Gullet (a membrane, not a field). Rendered in the built game (index.html) in Chromium.
# Usage: flock /tmp/dgplanetfall-browser.lock python3 tools/previews/bays_game.py [OUTDIR] [only: a faction or shot-name prefix]
import asyncio,json,os,sys
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__))
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(HERE,'..','..','index.html')))
OUT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'bays'))
ONLY=sys.argv[2] if len(sys.argv)>2 else ''
VW,VH=960,600
SETUP=r"""(()=>{const P=S.player;if(P.docked)undock();window.__C={x:0,y:0,z:0,cx:0,cy:0,cz:400,ux:0,uy:1,uz:0,fov:40};
 const wu=worldUpdate;worldUpdate=function(){if(window.__run)return wu.apply(this,arguments)};wkDescs=function(){return[]};cam.mode='cockpit';
 updateCamera=function(){const C=__C,p=W.player;if(!window.__run){p.x=C.x+9000;p.y=C.y-9000;p.z=C.z+9000;p.vx=p.vy=p.vz=0}
   cam.x=C.cx;cam.y=C.cy;cam.z=C.cz;qLook(C.x-C.cx,C.y-C.cy,C.z-C.cz,C.ux,C.uy,C.uz,cam.q);cam.fov=C.fov};
 window.__clear=function(){for(const e of W.ents)if(e!==W.player&&e.type==='ship')e.alive=false;W.ents=W.ents.filter(e=>e===W.player||e.type!=='ship');W.fx=[];W.shots=[];W.missiles=[];W.bayFx=[]};
 window.__go=function(sid){exitSector();W=null;P.sector=sid;enterSector(sid);__clear();const E=W.stationEnt;if(E){E.shield=0;E.sMax=0}return E?{x:E.x,y:E.y,z:E.z,r:E.r,fac:E.fac,kind:E.kind,n:(bayDescs(E)||[]).length}:null};
 window.__cap=function(side,kind){__clear();const mk=kind==='escort'?makeEscort:kind==='destroyer'?makeDestroyer:makeCarrier;const t=mk(side,W.sid,{});const e=W.ents.find(x=>x.alive&&x.tok===t);e.x=0;e.y=4000;e.z=0;e.vx=e.vy=e.vz=0;e.q={x:0,y:0,z:0,w:1};e.shield=0;e.st={...e.st,sCap:0};
   for(const k of e.flights||[])k.alive=false;W.ents=W.ents.filter(x=>x.alive!==false||x.type!=='ship');W.fx=[];window.__E=e;return{r:e.st.radius*1.25,cls:e.cls,n:(bayDescs(e)||[]).length}};
 window.__cv=function(fac,fit){__clear();const e=makeNPC('patrol',fac,'corvette',2,{},'stock:'+fac);e.cvm=fit;e.x=0;e.y=4000;e.z=0;e.q={x:0,y:0,z:0,w:1};e.shield=0;W.ents.push(e);window.__E=e;return{r:e.st.radius*1.25,n:(bayDescs(e)||[]).length}};
 // look at bay i of host E: from dist away, swung side and up (in the bay's own frame); wide views look at the host
 window.__bay=function(E,i,dist,side,up,fov,host){const w=bayWorld(E,i,{q:q0()});if(!w)return null;const b=w.b,rx=w.uy*w.nz-w.uz*w.ny,ry=w.uz*w.nx-w.ux*w.nz,rz=w.ux*w.ny-w.uy*w.nx;
   let dx=w.nx+rx*side+w.ux*up,dy=w.ny+ry*side+w.uy*up,dz=w.nz+rz*side+w.uz*up;const l=Math.hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;const C=__C;
   C.x=host?E.x*host+w.x*(1-host):w.x-w.nx*b.d*.25;C.y=host?E.y*host+w.y*(1-host):w.y-w.ny*b.d*.25;C.z=host?E.z*host+w.z*(1-host):w.z-w.nz*b.d*.25;C.cx=w.x+dx*dist;C.cy=w.y+dy*dist;C.cz=w.z+dz*dist;
   const st=E.type!=='ship';C.ux=st?0:w.ux;C.uy=st?1:w.uy;C.uz=st?0:w.uz;if(!st&&Math.abs(w.ny)<.5){C.ux=0;C.uy=1;C.uz=0}C.fov=fov||40;return{w:b.w,h:b.h,d:b.d,sty:b.sty}};
 return 1})()"""
async def main():
  os.makedirs(OUT,exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':VW,'height':VH},device_scale_factor=1);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(3500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.add_style_tag(content='body *{visibility:hidden !important} #gl{visibility:visible !important}')
    await ev(SETUP);print('stencil:',await ev("JSON.stringify(G.getContextAttributes().stencil)"),flush=True)
    made=[]
    async def shot(name,host,i,dist,side,up,fov=40,hostk=0):
      if ONLY and not name.startswith(ONLY):return
      r=await ev(f"JSON.stringify(__bay({host},{i},{dist},{side},{up},{fov},{hostk}))");await pg.wait_for_timeout(350)
      f=os.path.join(OUT,name+'.png');await pg.locator('#gl').screenshot(path=f);made.append(f);print(name,r,flush=True)
    for f in ['halcyon','varkesh','ostrova']:
      if ONLY and not ONLY.startswith(f):continue
      st=json.loads(await ev(f"JSON.stringify(__go(FAC_HOME('{f}')))"));print(f,st,flush=True)
      await shot(f'{f}_station_close','W.stationEnt',0,150,.35,.18,42)
      await shot(f'{f}_station_wide','W.stationEnt',0,620,.75,.3,44,.6)
      for k,cd,wd in [('carrier',70,560),('destroyer',95,470),('escort',80,330)]:
        c=json.loads(await ev(f"JSON.stringify(__cap('{f}','{k}'))"));print(c,flush=True)
        await shot(f'{f}_{k}_close','__E',0,cd,.4,.25,42)
        await shot(f'{f}_{k}_wide','__E',0,wd,.9,.45,40,.7)
    if not ONLY or ONLY.startswith('corvette'):
      await ev("JSON.stringify(__go(FAC_HOME('halcyon')))")
      for f,fit in [('halcyon',"['hangar','hangar','tender']"),('varkesh',"['weapons','hangar','hangar']"),('ostrova',"['hangar','hangar','hangar']")]:
        c=json.loads(await ev(f"JSON.stringify(__cv('{f}',{fit}))"));print(c,flush=True)
        i=1 if f!='halcyon' else 0
        await shot(f'corvette_{f}_hangar_close','__E',i,42,.45,.3,42)
        await shot(f'corvette_{f}_hangar_wide','__E',i,190,.9,.5,40,.8)
    if not ONLY or ONLY.startswith('other'):
      await ev("JSON.stringify(__go(FAC_HOME('halcyon')))")
      for nm,side,k,cd,wd in [('other_unbound_ravager','pirate','carrier',80,520),('other_brood_hive','brood','carrier',90,560),('other_brood_gullet','brood','destroyer',90,470)]:
        c=json.loads(await ev(f"JSON.stringify(__cap('{side}','{k}'))"));print(nm,c,flush=True)
        await shot(nm+'_close','__E',0,cd,.4,.25,42);await shot(nm+'_wide','__E',0,wd,.9,.45,40,.7)
      fp=await ev("JSON.stringify(FREEPORTS.map(F=>F.sid))");print('freeports',fp,flush=True)
      st=await ev(f"JSON.stringify(__go(FREEPORTS[0].sid))");print(st,flush=True)
      await shot('other_freeport_close','W.stationEnt',0,150,.35,.18,42);await shot('other_freeport_wide','W.stationEnt',0,700,.75,.3,44,.6)
    print('errors:',errs[:6],flush=True);await b.close()
  # contact sheets
  groups={}
  for f in made:groups.setdefault(os.path.basename(f).split('_')[0],[]).append(f)
  for g,L in groups.items():
    cols=2;rows=(len(L)+1)//2;sh=Image.new('RGB',(VW*cols,VH*rows),(9,12,18))
    for i,f in enumerate(L):sh.paste(Image.open(f).convert('RGB'),((i%cols)*VW,(i//cols)*VH))
    d=ImageDraw.Draw(sh)
    for i,f in enumerate(L):d.text(((i%cols)*VW+12,(i//cols)*VH+10),os.path.basename(f)[:-4].replace('_',' '),fill=(225,230,238),font=ImageFont.truetype('DejaVuSans-Bold.ttf',18))
    o=os.path.join(OUT,f'sheet_{g}.png');sh.save(o);print('wrote',o)
asyncio.run(main())
