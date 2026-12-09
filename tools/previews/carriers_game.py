# Driftgate Planetfall: the carriers reworked round their hangar bays (2 Dec 2026), as the game draws them, for review.
# For each carrier (Halcyon Sovereign, Varkesh Bastille, Ostrova Cathedral, the Brood Hive Ship, the Unbound Ravager and the
# Freehold Homestead): the same set of views, rendered in the built game (index.html) in Chromium. Run once on the old
# build with the tag 'before' and once on the new one with 'after'; 'sheets' then lays out the comparisons, the bay close
# views, the wide views, one contact sheet per carrier, and the escorts' and destroyers' undersides (batteries and bays).
# Usage: flock /tmp/dgplanetfall-browser.lock python3 tools/previews/carriers_game.py shots before|after [OUTDIR] [only-prefix]
#        python3 tools/previews/carriers_game.py sheets [OUTDIR]
#        DG_GAME=/path/to/index.html picks the build to render.
import asyncio,json,os,sys,math
from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__))
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(HERE,'..','..','index.html')))
MODE=sys.argv[1] if len(sys.argv)>1 else 'sheets'
TAG=sys.argv[2] if MODE=='shots' and len(sys.argv)>2 else 'after'
_a=sys.argv[3:] if MODE=='shots' else sys.argv[2:]
OUT=os.path.abspath(_a[0] if _a else os.path.join(HERE,'carriers'));ONLY=_a[1] if len(_a)>1 else ''
RAW=os.path.join(OUT,'raw')
VW,VH=960,600
CARRIERS=[('halcyon','Halcyon Sovereign','halcyon'),('varkesh','Varkesh Bastille','varkesh'),('ostrova','Ostrova Cathedral','ostrova'),
          ('brood','Brood Hive Ship (the Leviathan)','brood'),('unbound','Unbound Ravager','pirate'),('freehold','Freehold Homestead','freehold')]
# name, azimuth, elevation, distance (x the hull's half-length), look-at offset along the hull (x half-length), fov
VIEWS=[('hero',.98,.3,3.5,0,30),('top',1.5708,1.35,3.6,0,30),('bow',1.36,.1,2.6,.25,30),('side',.02,.1,3.6,0,30),('under',1.05,-.45,3.5,0,30),('wide',.75,.24,6.5,0,30)]
SETUP=r"""(()=>{const P=S.player;if(P.docked)undock();cam.mode='cockpit';window.__C={a:0,e:0,d:4,o:0,fov:30,bay:null};window.__E=null;window.__P0={x:9000,y:4000,z:-7000};
 wkDescs=function(){return[]};
 window.__clear=function(){for(const e of W.ents)if(e!==W.player&&e.type==='ship'){e.alive=false;if(e.tok)e.tok.dummy=1}W.ents=W.ents.filter(e=>e===W.player||e.type!=='ship'||e.alive);W.shots.length=0;W.missiles.length=0;if(W.beams)W.beams.length=0;W.fx=[];W.bayFx=[];__E=null};
 window.__cap=function(side,kind){__clear();const mk={escort:makeEscort,destroyer:makeDestroyer,carrier:makeCarrier}[kind];let t;devLedger(()=>{t=mk(side,W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);
   for(const k of W.ents)if(k!==e&&k!==W.player&&k.type==='ship')k.alive=false;W.ents=W.ents.filter(x=>x===W.player||x.type!=='ship'||x.alive);__E=e;e._bT=null;e.x=__P0.x;e.y=__P0.y;e.z=__P0.z;e.q.x=e.q.y=e.q.z=0;e.q.w=1;
   const k=e.st.radius*1.25,D=typeof bayDescs==='function'?bayDescs(e)||[]:[],B=typeof battMountsLocal==='function'?battMountsLocal(e)||[]:[];
   return JSON.stringify({cls:e.cls,side:e.side,fac:e.fac,r:k,mdl:typeof bayCapMdl==='function'?bayCapMdl(e):null,bays:D.map(b=>({p:b.p.map(v=>+(v/k).toFixed(3)),n:b.n,w:+(b.w/k).toFixed(3),h:+(b.h/k).toFixed(3)})),batt:B.map(p=>[p[0]/k,p[1]/k,p[2]/k].map(v=>+v.toFixed(3)))})};
 updateCamera=function(){const p=W.player,C=__C,e=__E;p.vx=p.vy=p.vz=0;if(!e)return;e.x=__P0.x;e.y=__P0.y;e.z=__P0.z;e.vx=e.vy=e.vz=0;e.q.x=e.q.y=e.q.z=0;e.q.w=1;e.shield=0;e.lastHit=-99;if(e.ai)e.ai.tgt=null;if(window.__chg){e.mg=e.mg||{cd:9,ch:0};e.mg.ch=.35;e.mg.T=null}else if(e.mg&&e.mg.ch>0&&window.__chg===0){e.mg.ch=0;e.mg.cd=99}p.x=e.x-30000;p.y=e.y+20000;p.z=e.z-30000;
   const R=e.st.radius*1.25;
   if(C.bay){const B=C.bay,w=bayWorld(e,B.i,{q:q0()}),rx=w.uy*w.nz-w.uz*w.ny,ry=w.uz*w.nx-w.ux*w.nz,rz=w.ux*w.ny-w.uy*w.nx;let dx=w.nx+rx*B.s+w.ux*B.u,dy=w.ny+ry*B.s+w.uy*B.u,dz=w.nz+rz*B.s+w.uz*B.u;const l=Math.hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;
     const tx=w.x+(e.x-w.x)*B.h+rx*B.sx*R,ty=w.y+(e.y-w.y)*B.h+ry*B.sx*R,tz=w.z+(e.z-w.z)*B.h+rz*B.sx*R;cam.x=w.x+dx*B.d*R;cam.y=w.y+dy*B.d*R;cam.z=w.z+dz*B.d*R;let ux=0,uy=1,uz=0;if(Math.abs(w.ny)>.5){ux=w.ux;uy=w.uy;uz=w.uz}qLook(tx-cam.x,ty-cam.y,tz-cam.z,ux,uy,uz,cam.q);cam.fov=C.fov;return}
   const d=C.d*R,x=Math.cos(C.a)*Math.cos(C.e)*d,y=Math.sin(C.e)*d,z=Math.sin(C.a)*Math.cos(C.e)*d;cam.x=e.x+x;cam.y=e.y+y;cam.z=e.z+C.o*R+z;const top=Math.abs(C.e)>1.2;qLook(-x,-y,-z,0,top?0:1,top?1:0,cam.q);cam.fov=C.fov};
 return 1})()"""
async def shots():
  from playwright.async_api import async_playwright
  os.makedirs(RAW,exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':VW,'height':VH},device_scale_factor=1);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(3500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.add_style_tag(content='body *{visibility:hidden !important} #gl{visibility:visible !important}')
    await ev(SETUP);info={}
    async def snap(name):
      await pg.wait_for_timeout(350);f=os.path.join(RAW,name+'.png');await pg.locator('#gl').screenshot(path=f);print(' ',name,flush=True)
    async def view(a,e,d,o,fov):await ev(f"__C.bay=null;__C.a={a};__C.e={e};__C.d={d};__C.o={o};__C.fov={fov};1")
    async def bay(i,d,s,u,fov=40,h=0,sx=0):await ev(f"__C.bay={{i:{i},d:{d},s:{s},u:{u},h:{h},sx:{sx}}};__C.fov={fov};1")
    for key,title,side in CARRIERS:
      if ONLY and not key.startswith(ONLY):continue
      try:r=json.loads(await ev(f"__cap('{side}','carrier')"))
      except Exception as x:print(key,'could not be made:',str(x)[:200]);continue
      info[key]=r;print(key,r,flush=True)
      for nm,a,e,d,o,fov in VIEWS:await view(a,e,d,o,fov);await snap(f'{key}_{TAG}_{nm}')
      n=len(r['bays'])
      if n:
        # one bay face on (the hangar through the field), then every group of bays from a little way off
        lo=-1 if key=='unbound' else 1
        await bay(0,.2,.38,.22*lo,42);await snap(f'{key}_{TAG}_bay_close')
        await bay(0,.62,.75,.4*lo,40,.12);await snap(f'{key}_{TAG}_bay_group')
        if n>2:await bay(n-1,.62,-.75,.4,40,.12);await snap(f'{key}_{TAG}_bay_group2')
    if TAG=='after' and (not ONLY or ONLY.startswith('under')):
      for fac,side in (('halcyon','halcyon'),('varkesh','varkesh'),('ostrova','ostrova'),('brood','brood')):
        for kind in ('escort','destroyer'):
          r=json.loads(await ev(f"__cap('{side}','{kind}')"));info[f'{fac}_{kind}']=r;print(fac,kind,r,flush=True)
          await view(1.25,-.62,3.3,0,30);await snap(f'under_{fac}_{kind}');await view(.9,.4,3.3,0,30);await snap(f'over_{fac}_{kind}')
      r=json.loads(await ev("__cap('pirate','carrier')"));info['unbound_ravager']=r
      await view(1.25,-.62,3.3,0,30);await snap('under_unbound_ravager');await view(.9,.4,3.3,0,30);await snap('over_unbound_ravager')
    if not ONLY or ONLY.startswith('cv'):
      # the corvettes' Hangar Bay module on every hull line (three Hangar Bays fitted)
      for fac in ('halcyon','varkesh','ostrova','freehold'):
        try:
          r=json.loads(await ev(f"(()=>{{__clear();const n0=W.ents.length;devCorvettes('{fac}',1,['hangar','hangar','hangar'],false);const e=W.ents.slice(n0).find(x=>x.cls==='corvette');__E=e;e.x=__P0.x;e.y=__P0.y;e.z=__P0.z;e.q.x=e.q.y=e.q.z=0;e.q.w=1;const k=e.st.radius*1.25,D=bayDescs(e)||[];return JSON.stringify({{r:k,bays:D.map(b=>({{p:b.p.map(v=>+(v/k).toFixed(3)),n:b.n.map(v=>+v.toFixed(2)),w:+(b.w/k).toFixed(3),h:+(b.h/k).toFixed(3)}}))}})}})()"))
        except Exception as x:print('corvette',fac,'could not be made:',str(x)[:200]);continue
        info['cv_'+fac]=r;print('corvette',fac,r,flush=True)
        i=next((k for k,b in enumerate(r['bays']) if abs(b['n'][1])>.5 or abs(b['p'][1])>abs(b['p'][0])),0)
        await bay(i,1.0,.5,.55,42);await snap(f'cv_{fac}_{TAG}_close')
        await view(.95,.42,3.4,0,30);await snap(f'cv_{fac}_{TAG}_wide');await view(.25,.2,3.2,0,30);await snap(f'cv_{fac}_{TAG}_side')
    if not ONLY or ONLY.startswith('dst'):
      # the destroyers and the escort touched on 2 Dec 2026: the Varkesh Ironclad (one Annihilator), the Ostrova Prism (its held
      # crystal is the Annihilator; batteries all one kind) and the Ostrova Lantern (batteries all one kind)
      for fac,kind in (('varkesh','destroyer'),('ostrova','destroyer'),('ostrova','escort'),('halcyon','destroyer')):
        r=json.loads(await ev(f"__cap('{fac}','{kind}')"));g=await ev("(()=>{try{const e=__E,m=mgNose(e);return JSON.stringify([(m.x-e.x)/(e.st.radius*1.25),(m.y-e.y)/(e.st.radius*1.25),(m.z-e.z)/(e.st.radius*1.25)].map(v=>+v.toFixed(3)))}catch(x){return 'none'}})()")
        info[f'dst_{fac}_{kind}']=dict(r,muzzle=g);print('dst',fac,kind,r,'muzzle',g,flush=True)
        for nm,a,e,d,o,fov in (('hero',.98,.3,3.4,0,30),('top',1.5708,1.35,3.5,0,30),('bow',1.3,.14,2.3,.3,30),('side',.02,.1,3.4,0,30),('under',1.05,-.45,3.4,0,30)):await view(a,e,d,o,fov);await snap(f'dst_{fac}_{kind}_{TAG}_{nm}')
        if r['bays']:
          await bay(0,.55,.95,-.45,42);await snap(f'dst_{fac}_{kind}_{TAG}_bay_close');await bay(0,1.9,.8,.5,40,.5);await snap(f'dst_{fac}_{kind}_{TAG}_bay_wide')
        if kind=='destroyer':
          await ev("window.__chg=1");await view(1.3,.14,2.3,.3,30);await pg.wait_for_timeout(300);await snap(f'dst_{fac}_{kind}_{TAG}_charge');await ev("window.__chg=0");await pg.wait_for_timeout(200)
    json.dump(info,open(os.path.join(RAW,f'info_{TAG}.json'),'w'),indent=1)
    print('errors:',errs[:8],flush=True);await b.close()
F=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s)
def grid(cells,cols,title,out,cw=VW,ch=VH,scale=1.0):
  cells=[c for c in cells if os.path.exists(c[0])]
  if not cells:return None
  w,h=int(cw*scale),int(ch*scale);rows=(len(cells)+cols-1)//cols;top=46;sh=Image.new('RGB',(w*cols,h*rows+top),(9,12,18));d=ImageDraw.Draw(sh);d.text((14,10),title,fill=(235,240,248),font=F(24))
  for i,(f,lab) in enumerate(cells):
    im=Image.open(f).convert('RGB')
    if scale!=1:im=im.resize((w,h),Image.LANCZOS)
    x,y=(i%cols)*w,(i//cols)*h+top;sh.paste(im,(x,y));d.rectangle([x,y,x+w-1,y+h-1],outline=(40,48,62));d.text((x+12,y+10),lab,fill=(225,230,238),font=F(17),stroke_width=2,stroke_fill=(0,0,0))
  sh.save(out);print('wrote',out);return out
def sheets():
  R=lambda n:os.path.join(RAW,n+'.png');made=[]
  for key,title,side in CARRIERS:
    if not os.path.exists(R(f'{key}_after_hero')):continue
    cmp_=[]
    for nm,lab in (('hero','three-quarter'),('top','from above'),('bow','the bow'),('side','broadside'),('under','from below')):
      cmp_+=[(R(f'{key}_before_{nm}'),'BEFORE · '+lab),(R(f'{key}_after_{nm}'),'AFTER · '+lab)]
    made.append(grid(cmp_,2,f'{title}: before (flight deck) and after (built round its hangar bays)',os.path.join(OUT,f'{key}_before_after.png'),scale=.75))
    made.append(grid([(R(f'{key}_after_bay_close'),'a bay, close: the hangar through the field'),(R(f'{key}_after_bay_group'),'the bays'),(R(f'{key}_after_bay_group2'),'the bays, other side'),(R(f'{key}_after_bow'),'the bow')],2 if os.path.exists(R(f'{key}_after_bay_group2')) else 2,f'{title}: its bays',os.path.join(OUT,f'{key}_bays_close.png')))
    made.append(grid([(R(f'{key}_after_wide'),'wide')],1,f'{title}: wide',os.path.join(OUT,f'{key}_wide.png')))
    cs=[(R(f'{key}_before_hero'),'BEFORE'),(R(f'{key}_after_hero'),'AFTER'),(R(f'{key}_before_top'),'BEFORE · from above'),(R(f'{key}_after_top'),'AFTER · from above'),
        (R(f'{key}_after_bow'),'AFTER · the bow'),(R(f'{key}_after_bay_close'),'AFTER · a bay, close'),(R(f'{key}_after_bay_group'),'AFTER · the bays'),(R(f'{key}_after_bay_group2'),'AFTER · the bays, other side'),
        (R(f'{key}_after_side'),'AFTER · broadside'),(R(f'{key}_after_under'),'AFTER · from below'),(R(f'{key}_after_wide'),'AFTER · wide')]
    made.append(grid(cs,2,f'{title}: contact sheet',os.path.join(OUT,f'sheet_{key}.png'),scale=.75))
  cv=[]
  for fac,nm in (('halcyon','Halcyon Egret'),('varkesh','Varkesh Mastiff'),('ostrova','Ostrova Chancel'),('freehold','Freehold Yeoman')):
    for v,lab in (('close','a Hangar Bay, close'),('wide','wide'),('side','from the beam')):cv+=[(R(f'cv_{fac}_before_{v}'),f'BEFORE · {nm} · {lab}'),(R(f'cv_{fac}_after_{v}'),f'AFTER · {nm} · {lab}')]
    made.append(grid([c for c in cv[-6:]],2,f'{nm}: the corvette Hangar Bay module, before (door forward) and after (door on the module\'s outward top)',os.path.join(OUT,f'corvette_{fac}_hangar_before_after.png'),scale=.75))
  made.append(grid(cv,6,'Corvette Hangar Bay module on every hull line: before and after',os.path.join(OUT,'sheet_corvette_hangars.png'),scale=.5))
  for fac,kind,nm,note in (('varkesh','destroyer','Varkesh Ironclad','one Annihilator (it carried two giant guns)'),('ostrova','destroyer','Ostrova Prism','the held crystal is the Annihilator; its three batteries ride the three spars; its bay is under the keel'),
                           ('halcyon','destroyer','Halcyon Peregrine','its bay is at the stern, opening aft'),('ostrova','escort','Ostrova Lantern','batteries: both on the hull already (unchanged)')):
    k=f'dst_{fac}_{kind}';C=[]
    for v,lab in (('hero','three-quarter'),('top','from above'),('bow','the bow'),('charge','the Annihilator charging'),('under','from below'),('bay_close','the bay, close'),('bay_wide','the bay, wide')):
      if os.path.exists(R(f'{k}_after_{v}')):C+=[(R(f'{k}_before_{v}'),'BEFORE · '+lab),(R(f'{k}_after_{v}'),'AFTER · '+lab)]
    made.append(grid(C,2,f'{nm}: {note}',os.path.join(OUT,f'{fac}_{kind}_before_after.png'),scale=.75))
  U=[]
  for fac,nm in (('halcyon','Halcyon'),('varkesh','Varkesh'),('ostrova','Ostrova'),('brood','Brood')):
    for kind in ('escort','destroyer'):U+=[(R(f'under_{fac}_{kind}'),f'{nm} {kind} · underside'),(R(f'over_{fac}_{kind}'),f'{nm} {kind} · from above')]
  U+=[(R('under_unbound_ravager'),'Unbound Ravager · underside'),(R('over_unbound_ravager'),'Unbound Ravager · from above')]
  made.append(grid(U,4,'Escorts and destroyers: main batteries and docking bays together (underside, and from above)',os.path.join(OUT,'undersides_batteries_bays.png'),scale=.6))
  print('\n'.join(m for m in made if m))
if MODE=='shots':asyncio.run(shots())
else:sheets()
