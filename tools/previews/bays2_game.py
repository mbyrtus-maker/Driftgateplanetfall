# Driftgate Planetfall: bays on station hangar works and planetary gate stations, as the game draws them (2 Dec 2026).
# For each line: a depot's Fighter hangar works (two halls: the outer hall's end bay, the inner hall's flank bays), close and
# wide; and a planetary gate station with its bays, close, wide and from the approach (Halcyon, Varkesh, Ostrova, an unheld
# system's plain gate, and the Brood gate's membranes). Plus fighters at the mouths just after a launch.
# Rendered in the built game (index.html) in Chromium.
# Usage: flock /tmp/dgplanetfall-browser.lock python3 tools/previews/bays2_game.py [OUTDIR] [only: a shot-name prefix]
import asyncio,json,os,sys
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__))
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(HERE,'..','..','index.html')))
OUT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'bays2'))
ONLY=sys.argv[2] if len(sys.argv)>2 else ''
VW,VH=960,600
SETUP=r"""(()=>{const P=S.player;if(P.docked)undock();window.__C={x:0,y:0,z:0,cx:0,cy:0,cz:400,ux:0,uy:1,uz:0,fov:40};window.__hg=null;window.__gf=null;window.__br=0;
 const wu=worldUpdate;worldUpdate=function(){if(window.__run)return wu.apply(this,arguments)};cam.mode='cockpit';
 wkDescs=function(sid){return window.__hg?[{id:'W:hangar',k:'hangar',lvl:__hg.lvl,fac:__hg.fac,sid,name:'Fighter hangar'}]:[]};
 pfGateOwner=function(){return window.__gf};pfBroodGrow=function(){return window.__br?1:0};pfBroodGate=function(){return!!window.__br};
 updateCamera=function(){const C=__C,p=W.player;if(!window.__run){p.x=C.x+9000;p.y=C.y-9000;p.z=C.z+9000;p.vx=p.vy=p.vz=0}
   cam.x=C.cx;cam.y=C.cy;cam.z=C.cz;qLook(C.x-C.cx,C.y-C.cy,C.z-C.cz,C.ux,C.uy,C.uz,cam.q);cam.fov=C.fov};
 window.__clear=function(){for(const e of W.ents)if(e!==W.player&&e.type==='ship')e.alive=false;W.ents=W.ents.filter(e=>e===W.player||e.type!=='ship');W.fx=[];W.shots=[];W.missiles=[];W.bayFx=[]};
 window.__go=function(sid){exitSector();W=null;P.sector=sid;enterSector(sid);__clear();const E=W.stationEnt;if(E){E.shield=0;E.sMax=0}return E?{sid,fac:E.fac,kind:E.kind}:{sid}};
 window.__hang=function(fac,lvl){__clear();__hg={fac,lvl};worksSync();const w=hgWorks();return{halls:w.parts.length,bays:(bayDescs(w)||[]).map(b=>b.flank?'flank':'end'),sty:bayDescs(w)[0].sty}};
 window.__gate=function(fac,br){__clear();__hg=null;worksSync();__gf=fac;__br=br?1:0;const E=bay2Gate();return{fac:E.fac,brood:E.brood,bays:(bayDescs(E)||[]).length,sty:bayDescs(E)[0].sty}};
 // look at bay i of host E: from dist away, swung side and up (in the bay's own frame); wide views look toward the host
 window.__bay=function(E,i,dist,side,up,fov,host){const w=bayWorld(E,i,{q:q0()});if(!w)return null;const b=w.b,rx=w.uy*w.nz-w.uz*w.ny,ry=w.uz*w.nx-w.ux*w.nz,rz=w.ux*w.ny-w.uy*w.nx;
   let dx=w.nx+rx*side+w.ux*up,dy=w.ny+ry*side+w.uy*up,dz=w.nz+rz*side+w.uz*up;const l=Math.hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;const C=__C;
   C.x=host?E.x*host+w.x*(1-host):w.x-w.nx*b.d*.25;C.y=host?E.y*host+w.y*(1-host):w.y-w.ny*b.d*.25;C.z=host?E.z*host+w.z*(1-host):w.z-w.nz*b.d*.25;C.cx=w.x+dx*dist;C.cy=w.y+dy*dist;C.cz=w.z+dz*dist;
   C.ux=0;C.uy=1;C.uz=0;if(E.type==='pgate'){C.ux=w.ux;C.uy=w.uy;C.uz=w.uz}C.fov=fov||40;return{w:+b.w.toFixed(1),h:+b.h.toFixed(1),d:+b.d.toFixed(1),sty:b.sty}};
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
    # ---- hangar works: a depot of each power; a freeport's; and the halls as an Unbound or a Freehold pilot's depot has them
    if not ONLY or ONLY.startswith('hangar'):
      dep=json.loads(await ev("JSON.stringify(Object.fromEntries(['halcyon','varkesh','ostrova','neutral'].map(f=>[f,Object.keys(S.stations).find(k=>S.stations[k].kind==='depot'&&S.stations[k].owner===f)||null])))"));print('depots',dep,flush=True)
      for nm,fac,at in [('halcyon','halcyon','halcyon'),('varkesh','varkesh','varkesh'),('ostrova','ostrova','ostrova'),('freeport','neutral','neutral'),('unbound','pirate','neutral'),('freehold','freehold','neutral')]:
        sid=dep.get(at) or dep.get('neutral') or dep.get('halcyon')
        print(nm,await ev(f"JSON.stringify(__go('{sid}'))"),await ev(f"JSON.stringify(__hang('{fac}',2))"),flush=True)
        await shot(f'hangar_{nm}_close','hgWorks()',0,88,.4,.2,42)
        await shot(f'hangar_{nm}_wide','hgWorks()',0,400,1.0,.42,40,.6)
        if nm in('halcyon','unbound'):
          await ev(f"(()=>{{const w=hgWorks();for(const[c,k]of[['interceptor',0],['striker',1]]){{const e=makeNPC('patrol','{fac}',c,2,{{}},'stock:{fac}');bayLaunch(w,e,90,0);e.x+=_byw.nx*(26+k*70);e.y+=_byw.ny*(26+k*70)+k*9;e.z+=_byw.nz*(26+k*70)+k*14;e._byS=1;W.ents.push(e)}}return 1}})()")
          await shot(f'hangar_{nm}_launch','hgWorks()',0,150,.75,.3,42)
    # ---- planetary gate stations
    if not ONLY or ONLY.startswith('gate'):
      sid=await ev("Object.keys(PLANETS).find(k=>{const g=pfGeo(k);return g&&g.ring&&PLANETS[k].type!=='gas'})");print('gate system',sid,await ev(f"JSON.stringify(__go('{sid}'))"),flush=True)
      for nm,fac,br in [('halcyon',"'halcyon'",0),('varkesh',"'varkesh'",0),('ostrova',"'ostrova'",0),('unheld','null',0),('brood',"'brood'",1)]:
        print(nm,await ev(f"JSON.stringify(__gate({fac},{br}))"),flush=True);i=0 if br else 2
        await shot(f'gate_{nm}_close','bay2Gate()',i,150 if br else 135,.4,.3,42)
        await shot(f'gate_{nm}_wide','bay2Gate()',i,620,.85,.55,44,.12)
        await shot(f'gate_{nm}_approach','bay2Gate()',i,2500,.12,.3,46,1)
        if nm in('varkesh','brood'):
          await ev("(()=>{const E=bay2Gate(),p=W.player,n=pfGeo(W.sid).n;p.x=E.x-n.x*1500;p.y=E.y-n.y*1500;p.z=E.z-n.z*1500;p.alive=true;window.__run=1;"+("pfBroodSwarm(p,false)" if br else "pfGateLaunch('varkesh')")+";window.__run=0;for(const e of W.ents)if(e.pfGate){e.x+=e.vx*.35;e.y+=e.vy*.35;e.z+=e.vz*.35}return 1})()")
          print(' launched',await ev("JSON.stringify(W.ents.filter(e=>e.pfGate).map(e=>[e.cls,bayNearest(bay2Gate(),e)]))"),flush=True)
          j=json.loads(await ev("JSON.stringify(W.ents.filter(e=>e.pfGate).map(e=>bayNearest(bay2Gate(),e)))"))
          await shot(f'gate_{nm}_launch','bay2Gate()',j[0] if j else i,230,.7,.5,44)
    print('errors:',errs[:6],flush=True);await b.close()
  # contact sheets
  groups={}
  for f in made:groups.setdefault(os.path.basename(f).split('_')[0],[]).append(f)
  for g,L in groups.items():
    cols=3;tw,th=VW*2//3,VH*2//3;rows=(len(L)+cols-1)//cols;sh=Image.new('RGB',(tw*cols,th*rows),(9,12,18))
    for i,f in enumerate(L):sh.paste(Image.open(f).convert('RGB').resize((tw,th),Image.LANCZOS),((i%cols)*tw,(i//cols)*th))
    d=ImageDraw.Draw(sh)
    for i,f in enumerate(L):d.text(((i%cols)*tw+10,(i//cols)*th+8),os.path.basename(f)[:-4].replace('_',' '),fill=(225,230,238),font=ImageFont.truetype('DejaVuSans-Bold.ttf',16))
    o=os.path.join(OUT,f'sheet_{g}.png');sh.save(o);print('wrote',o)
asyncio.run(main())
