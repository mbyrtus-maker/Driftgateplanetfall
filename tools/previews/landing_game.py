# Driftgate Planetfall: planet landing bays, as the game draws them (3 Dec 2026).
# For each owner style (Halcyon, Varkesh, Ostrova, an independent colony, a Freehold settlement, the Unbound, the Brood): the
# tower with its hangar bay seen on approach (wide, with the building and the skyline), close (the field and the hangar), and
# the moment of flying in; a night view of two of them; a tower on a gas giant and one over water; and a view with a kept open
# pad and a tower bay together. Rendered in the built game (index.html) in Chromium.
# Usage: flock /tmp/dgplanetfall-browser.lock python3 tools/previews/landing_game.py [OUTDIR] [only: a shot-name prefix]
import asyncio,json,os,sys
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__))
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(HERE,'..','..','index.html')))
OUT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'landing'))
ONLY=sys.argv[2] if len(sys.argv)>2 else ''
VW,VH=960,600
SETUP=r"""(()=>{const P=S.player;if(P.docked)undock();window.__C={x:0,y:0,z:0,cx:0,cy:0,cz:400,fov:40};window.__ship=null;
 const wu=worldUpdate;worldUpdate=function(){if(window.__run)return wu.apply(this,arguments)};cam.mode='chase';wkDescs=function(){return[]};
 updateCamera=function(){const C=__C,p=W.player,s=window.__ship;if(s){p.x=s.x;p.y=s.y;p.z=s.z;faceInstant(p,s.fx,0,s.fz)}else{p.x=C.cx;p.y=C.cy+4000;p.z=C.cz}p.vx=p.vy=p.vz=0;p.alive=true;p.landed=null;
   cam.x=C.cx;cam.y=C.cy;cam.z=C.cz;qLook(C.x-C.cx,C.y-C.cy,C.z-C.cz,0,1,0,cam.q);cam.fov=C.fov};
 window.__clear=function(){for(const e of W.ents)if(e!==W.player&&e.type==='ship')e.alive=false;W.ents=W.ents.filter(e=>e===W.player||e.type!=='ship');W.fx=[];W.shots=[];W.missiles=[];W.bayFx=[]};
 // a colony of the given owner and stage on planet sid, seen at the given time of day (1 noon, 0 midnight)
 window.__col=function(sid,owner,stage,day){if(W.sid!==sid){exitSector();W=null;P.sector=sid;enterSector(sid)}__clear();const p=W.player;p.y=PF.Y+3000;let c=coOf(sid);if(!c)c=coMake(owner,sid,40,stage,{});
   c.owner=owner;c.stage=stage;c.pop=[3,12,40,120][stage];S.wx={};let best=0,bk=-9;for(let d=0;d<PF.DAY;d+=20){const k=pfDay(sid).k;S.T+=20;if((day?k:-k)>bk){bk=day?k:-k;best=d}}S.T+=best;
   coBuild(c);const B=lbBays(c)||[];return{sid,type:PLANETS[sid].type,owner,stage,day:+pfDay(sid).k.toFixed(2),pads:coPads(c).map(q=>q.bay?q.bn:q.n),towers:B.map(T=>({i:T.i,sty:T.sty,f:T.f,H:T.H,by:T.by,s:Math.round(T.s),d:Math.round(hyp(T.x-c.x,T.z-c.z))}))}};
 window.__T=function(i){const c=coOf(W.sid);return(lbBays(c)||[]).find(T=>T.i===i)||(lbBays(c)||[])[0]};
 // look at tower i's bay from dist away, swung side and up in the bay's own frame; aim: 0 the mouth, 1 the tower's middle
 window.__bay=function(i,dist,side,up,fov,aim,ship){const T=__T(i);if(!T)return null;const w=bayWorld(T.E,0,{q:q0()}),rx=w.nz,rz=-w.nx;let dx=w.nx+rx*side,dy=up,dz=w.nz+rz*side;const l=Math.hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;const C=__C;
   C.x=w.x+(T.x-w.x)*aim;C.y=w.y+(PF.Y+T.g+T.H*.55-w.y)*aim;C.z=w.z+(T.z-w.z)*aim;C.cx=w.x+dx*dist;C.cy=w.y+dy*dist;C.cz=w.z+dz*dist;C.fov=fov||40;{const gy=PF.Y+(pfGas(W.sid)?coDeck(W.sid,C.cx,C.cz):coGround(W.sid,C.cx,C.cz))+50;if(C.cy<gy)C.cy=gy}
   window.__ship=ship==null?null:{x:w.x+w.nx*ship,y:w.y,z:w.z+w.nz*ship,fx:-w.nx,fz:-w.nz};return{sty:T.sty,H:T.H,agl:Math.round(C.cy-PF.Y-coGround(W.sid,C.cx,C.cz))}};
 return 1})()"""
STY=[('halcyon','halcyon'),('varkesh','varkesh'),('ostrova','ostrova'),('freeport','neutral'),('freehold','freehold'),('unbound','pirate'),('brood','brood')]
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
    async def shot(name,i,dist,side,up,fov=40,aim=0,ship=None,wait=500):
      if ONLY and not name.startswith(ONLY):return
      r=await ev(f"JSON.stringify(__bay({i},{dist},{side},{up},{fov},{aim},{'null' if ship is None else ship}))");await pg.wait_for_timeout(wait)
      f=os.path.join(OUT,name+'.png');await pg.locator('#gl').screenshot(path=f);made.append(f);print(name,r,flush=True)
    async def col(sid,owner,stage,day=1):
      print(await ev(f"JSON.stringify(__col('{sid}','{owner}',{stage},{day}))"),flush=True);await pg.wait_for_timeout(900)
    SID=os.environ.get('LB_SID','hp')
    for nm,owner in STY:
      if ONLY and not ONLY.startswith(nm):continue
      await col(SID,owner,3)
      await shot(f'{nm}_1_approach',2,820,.38,.13,44,.55,wait=1500)
      await shot(f'{nm}_2_close',2,165,.42,.12,42,0)
      await shot(f'{nm}_3_flyin',2,150,.5,.2,42,0,ship=-4)
      await shot(f'{nm}_4_exchange',3,620,-.45,.2,46,.5)
    # the same towers at night, in a City, on a gas giant and over water
    if not ONLY or ONLY.startswith('more'):
      await col(SID,'halcyon',3,0);await shot('more_night_halcyon',2,560,.4,.12,44,.5,wait=1500);await shot('more_night_halcyon_close',2,170,.42,.1,42,0)
      await col(SID,'varkesh',3,0);await shot('more_night_varkesh',3,600,-.4,.14,44,.5,wait=1500)
      await col('vb','ostrova',2,1);await shot('more_city_ostrova',2,700,.4,.16,44,.5,wait=1500)
      gas=await ev("Object.keys(PLANETS).find(k=>PLANETS[k].type==='gas')");sea=await ev("Object.keys(PLANETS).find(k=>PLANETS[k].type==='ocean')")
      await col(gas,'halcyon',3,1);await shot('more_gas_halcyon',2,620,.4,.14,44,.5,wait=1800);await shot('more_gas_halcyon_close',2,170,.42,.1,42,0)
      await col(sea,'neutral',3,1);await shot('more_ocean_freeport',2,620,.4,.14,44,.5,wait=1800)
    # a kept open pad and a tower bay together: the Market deck (or the Spaceport) nearest a tower
    if not ONLY or ONLY.startswith('mix'):
      # (a Market deck and a tower stand 2 km or more apart, so this is a wide view from the air with both marked; Hoarfrost has
      # the nearest pair)
      await col(os.environ.get('LB_MIX','qs'),'halcyon',3,1)
      r=json.loads(await ev("""(()=>{const c=coOf(W.sid),B=lbBays(c),q=coPads(c)[1];let b=null;for(const T of B){const d=hyp(q.x-T.pad.x,q.z-T.pad.z);if(!b||d<b.d)b={d,T,q}}
        const T=b.T,w=bayWorld(T.E,0,{q:q0()}),C=__C;window.__ship=null;const mx=(q.x+w.x)/2,mz=(q.z+w.z)/2,dx=q.x-w.x,dz=q.z-w.z,l=Math.hypot(dx,dz)||1;let px=-dz/l,pz=dx/l;if(px*w.nx+pz*w.nz<0){px=-px;pz=-pz}
        const D=b.d*.62;C.x=mx;C.z=mz;C.y=(q.y+w.y)/2;C.cx=mx+px*D+w.nx*D*.3;C.cz=mz+pz*D+w.nz*D*.3;C.cy=Math.max(q.y,w.y)+D*.3;C.fov=52;
        return JSON.stringify({sid:W.sid,d:Math.round(b.d),pad:q.n,bay:T.pad.bn,q:[q.x,q.y,q.z],w:[w.x,w.y,w.z]})})()"""))
      await pg.wait_for_timeout(1500);xy=json.loads(await ev(f"JSON.stringify([{r['q']},{r['w']}].map(v=>{{const P2=proj(v[0],v[1],v[2]);return[P2.x*{VW}/VW,P2.y*{VH}/VH]}}))"))
      f=os.path.join(OUT,'mix_pad_and_bay.png');await pg.locator('#gl').screenshot(path=f);print('mix',r,xy,flush=True)
      im=Image.open(f).convert('RGB');d=ImageDraw.Draw(im);fn=ImageFont.truetype('DejaVuSans-Bold.ttf',15)
      for (x,y),t in zip(xy,[f"kept: {r['pad']} (open deck)",f"converted: {r['bay']} (tower)"]):
        d.line([(x,y-14),(x,y-70)],fill=(255,240,200),width=2);d.text((x-70,y-92),t,fill=(255,240,200),font=fn)
      im.save(f);made.append(f)
    print('errors:',errs[:6],flush=True);await b.close()
  # contact sheets: one per style
  groups={}
  for f in made:groups.setdefault(os.path.basename(f).split('_')[0],[]).append(f)
  for g,L in groups.items():
    cols=2 if len(L)<=4 else 3;tw,th=VW*3//4,VH*3//4;rows=(len(L)+cols-1)//cols;sh=Image.new('RGB',(tw*cols,th*rows),(9,12,18))
    for i,f in enumerate(L):sh.paste(Image.open(f).convert('RGB').resize((tw,th),Image.LANCZOS),((i%cols)*tw,(i//cols)*th))
    d=ImageDraw.Draw(sh)
    for i,f in enumerate(L):d.text(((i%cols)*tw+10,(i//cols)*th+8),os.path.basename(f)[:-4].replace('_',' '),fill=(235,238,244),font=ImageFont.truetype('DejaVuSans-Bold.ttf',16))
    o=os.path.join(OUT,f'sheet_{g}.png');sh.save(o);print('wrote',o)
asyncio.run(main())
