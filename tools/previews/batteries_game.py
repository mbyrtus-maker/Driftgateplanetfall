# Driftgate Planetfall: every escort, destroyer and battery-fitted corvette with its main batteries, and the stations' battery
# emplacements, as the game draws them (2 Dec 2026), for review. One sheet per faction. Rendered in the built game
# (index.html) in Chromium: the live turrets of src/js/16zzzzzzzzzzzzzzzb_battmounts.js on the approved hulls.
# Usage: python3 tools/previews/batteries_game.py [OUTDIR] [only-sheet-key ...]
import asyncio,json,os,sys,tempfile
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__))
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(HERE,'..','..','index.html')))
OUT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'batteries'))
ONLY=sys.argv[2:]
CW,CH=430,300
# camera: azimuth, elevation, distance (x the subject's size), look-at offset along the hull (x size); aim: where the guns train
SHIP_V=[('three-quarter, at rest',.95,.34,3.3,None,None),('from above, at rest',.0001,1.25,3.4,None,None),('broadside, trained to port',3.142,.14,3.1,None,[-1,.25,.25]),('battery 1 close, at rest',.75,.42,.95,0,None),('last battery close, trained on a target off the beam',2.5,.4,1.0,-2,[-1,.5,.7])]
CAP=lambda side,kind:f"(()=>{{const mk={{escort:makeEscort,destroyer:makeDestroyer,carrier:makeCarrier}}['{kind}'];let t;devLedger(()=>{{t=mk('{side}',W.sid,{{}})}});const e=W.ents.find(x=>x.alive&&x.tok===t);for(const k of e.flights||[])k.alive=false;return __pin(e)}})()"
CV=lambda side,fit,opt:f"(()=>{{const n0=W.ents.length;devCorvettes('{side}',1,{json.dumps(fit)},false);const e=W.ents.slice(n0).find(x=>x.cls==='corvette');e.cvo={json.dumps(opt)};return __pin(e)}})()"
ST=lambda fac,kind,n:f"__station('{fac}','{kind}',{n})"
ST_V=[('the Defence platform from above',.8,.5,None),('nearly level',2.5,.14,None),('emplacement 1 close, trained on a target',.45,.34,[1,.3,.5])]
W1=['weapons',None,None];W3=['weapons','weapons','weapons'];M1=['mbc',None,None];M3=['mbc','mbc','mbc']
SHEETS=[
 ('halcyon','Halcyon: twin rail lance batteries',[('Escort (Shrike): 2 batteries',CAP('halcyon','escort'),SHIP_V),('Destroyer (Peregrine): 3 batteries and the Annihilator',CAP('halcyon','destroyer'),SHIP_V)]),
 ('varkesh','Varkesh: twin hammer gun batteries',[('Escort (Vanguard): 2 batteries',CAP('varkesh','escort'),SHIP_V),('Destroyer (Ironclad): 3 batteries and the Annihilator',CAP('varkesh','destroyer'),SHIP_V)]),
 ('ostrova','Ostrova: prism lance batteries',[('Escort (Lantern): 2 batteries',CAP('ostrova','escort'),SHIP_V),('Destroyer (Prism): 3 batteries and the Annihilator',CAP('ostrova','destroyer'),SHIP_V)]),
 ('brood','The Brood: spine cannons',[('Escort (Prowler): 2 spine cannons',CAP('brood','escort'),SHIP_V),('Destroyer (Gullet): 3 spine cannons and the maw',CAP('brood','destroyer'),SHIP_V)]),
 ('unbound','The Unbound: scrap batteries',[('Ravager (the Unbound destroyer-class ship): 3 batteries; the Unbound sail no escort',CAP('pirate','carrier'),SHIP_V)]),
 ('corvette','Corvettes: a Weapons Bay set to "Main battery" (1 battery in that socket)',[
   ('Halcyon Egret: Weapons Bay in socket 1',CV('halcyon',W1,M1),SHIP_V),('Varkesh Mastiff: Weapons Bay in socket 1',CV('varkesh',W1,M1),SHIP_V),
   ('Ostrova Chancel: Weapons Bay in socket 1',CV('ostrova',W1,M1),SHIP_V),('Freehold Yeoman: Weapons Bay in socket 1',CV('freehold',W1,M1),SHIP_V),
   ('Halcyon Egret: all three sockets as battery-fitted Weapons Bays',CV('halcyon',W3,M3),SHIP_V)]),
 ('stations','Stations: battery emplacements on the Defence platform',[
   ('Halcyon capital station, Defence platform 3: 3 batteries',ST('halcyon','core',3),ST_V),('Varkesh depot, Defence platform 2: 2 batteries',ST('varkesh','depot',2),ST_V),
   ('Ostrova capital station, Defence platform 3: 3 batteries',ST('ostrova','core',3),ST_V),('Scrapheart Haven (Unbound), Defence platform 1: 1 battery',ST('pirate','haven',1),ST_V),
   ('Freeport, Defence platform 2: 2 batteries',ST('neutral','free',2),ST_V)]),
]
SETUP="""(()=>{const P=S.player;if(P.docked)undock();cam.mode='cockpit';window.__C={a:0,e:0,d:400,o:[0,0,0]};window.__E=null;window.__SE=null;window.__P0={x:9000,y:4000,z:-7000};
  window.__clear=function(){for(const e of W.ents)if(e!==W.player&&e.type==='ship'){e.alive=false;if(e.tok)e.tok.dummy=1}W.shots.length=0;W.missiles.length=0;W.beams.length=0;__E=null};
  window.__pin=function(e){__E=e;e._bT=null;e.vx=e.vy=e.vz=0;return JSON.stringify({cls:e.cls,side:e.side,r:e.st.radius,n:(battMounts(e)||[]).length,local:battMountsLocal(e)})};
  window.__aim=function(v){const E=__E||W.stationEnt,k=__E?1:0;if(!v){E._bT=null;return 1}const c=__E?__E:__SEC();E._bT={x:c.x+v[0]*5000,y:c.y+v[1]*5000,z:c.z+v[2]*5000};return 1};
  window.__SEC=function(){const SE=W.stationEnt,L=stBattMountsLocal(SE)||[[0,0,0]];let x=0,y=0,z=0;for(const p of L){x+=p[0]/L.length;y+=p[1]/L.length;z+=p[2]/L.length}qRot(SE.q,x,y,z,_u);return{x:SE.x+_u.x,y:SE.y+_u.y,z:SE.z+_u.z}};
  window.__station=function(fac,kind,n){__clear();const sid=Object.keys(S.stations).find(s=>{const R=S.stations[s];return R&&R.kind===kind&&(fac==='neutral'||fac==='pirate'||R.owner===fac)});if(!sid)return JSON.stringify({err:'no '+fac+' '+kind});
    if(W.sid!==sid){exitSector();W=null;P.sector=sid;enterSector(sid);cam.mode='cockpit'}__clear();const R=S.stations[sid],d=devOf(R);d.def=n;applyDev(R);worksSync();const SE=W.stationEnt;SE._bs=null;SE._ba=null;SE._bT=null;
    const L=stBattMountsLocal(SE)||[[0,0,0]],c=__SEC();qRot(SE.q,L[0][0],L[0][1],L[0][2],_u);return JSON.stringify({sid,fac:SE.fac,kind:SE.kind,n:(stBattMounts(SE)||[]).length,local:L,off:[SE.x+_u.x-c.x,SE.y+_u.y-c.y,SE.z+_u.z-c.z]})};
  updateCamera=function(){const p=W.player,C=__C;p.vx=p.vy=p.vz=0;let cx,cy,cz,R;
    if(__E){const e=__E;e.x=__P0.x;e.y=__P0.y;e.z=__P0.z;e.vx=e.vy=e.vz=0;e.q.x=e.q.y=e.q.z=0;e.q.w=1;e.shield=0;e.lastHit=-99;if(e.ai){e.ai.tgt=null}R=e.st.radius*1.25;cx=e.x+C.o[0];cy=e.y+C.o[1];cz=e.z+C.o[2];p.x=e.x-30000;p.y=e.y+20000;p.z=e.z-30000}
    else{const SE=W.stationEnt,c=__SEC();SE.shield=0;SE.lastHit=-99;R=1;cx=c.x+C.o[0];cy=c.y+C.o[1];cz=c.z+C.o[2];p.x=SE.x+30000;p.y=SE.y-20000;p.z=SE.z+30000}
    const d=C.d*R,x=Math.cos(C.a)*Math.cos(C.e)*d,y=Math.sin(C.e)*d,z=Math.sin(C.a)*Math.cos(C.e)*d;cam.x=cx+x;cam.y=cy+y;cam.z=cz+z;qLook(-x,-y,-z,0,1,0,cam.q);cam.fov=30};
  return 1})()"""
async def main():
  os.makedirs(OUT,exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':CW,'height':CH},device_scale_factor=2);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(3500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.add_style_tag(content='body *{visibility:hidden !important} #gl{visibility:visible !important}')
    await ev(SETUP);tmp=tempfile.mkdtemp(prefix='batt_')
    for key,title,rows in SHEETS:
      if ONLY and key not in ONLY:continue
      shots={};info={}
      for i,(lab,js,views) in enumerate(rows):
        if key!='stations':await ev("__clear()")
        info[i]=json.loads(await ev(js));print(key,lab,info[i],flush=True);await pg.wait_for_timeout(2600)
        for k,v in enumerate(views):
          if key=='stations':an,a,e,aim=v;d,o=(300 if k<2 else 110),0
          else:an,a,e,d,o,aim=v
          L=info[i].get('local') or [[0,0,0]];o=([0,0,0] if k<2 else info[i].get('off',[0,0,0])) if key=='stations' else [0,0,0] if o is None else L[o] if o>=0 else L[-1] if o==-2 else [sum(p[j] for p in L)/len(L) for j in range(3)]
          if key!='stations' and o[1]<-12 and v[4] is not None:e=-e;aim=[aim[0],-aim[1],aim[2]] if aim else aim
          if key=='stations' and k==2:
            import math;ox,oy,oz=info[i].get('off',[1,0,0]);hl=math.hypot(ox,oz) or 1;a=math.atan2(oz,ox)+.5;e=.5;aim=[ox/hl*math.cos(.9)-oz/hl*math.sin(.9),.3,oz/hl*math.cos(.9)+ox/hl*math.sin(.9)]
          await ev(f"(()=>{{__C.a={a};__C.e={e};__C.d={d};__C.o={json.dumps(o[:3])};return __aim({json.dumps(aim)})}})()");await pg.wait_for_timeout(2300 if aim else 900)
          f=os.path.join(tmp,f'{key}_{i}_{k}.png');await pg.locator('#gl').screenshot(path=f);shots[(i,k)]=f
      S=2;NV=max(len(r[2]) for r in rows);HD=46;RH=CH+26;Wd=CW*NV*S;H=(HD+RH*len(rows)+24)*S
      fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s*S);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s*S)
      sh=Image.new('RGB',(Wd,H),(9,12,18));g=ImageDraw.Draw(sh)
      g.text((14*S,10*S),'Driftgate Planetfall · Main batteries · '+title,font=fb(18),fill=(230,232,236))
      for i,(lab,js,views) in enumerate(rows):
        y0=(HD+RH*i)*S;g.line([(0,y0),(Wd,y0)],fill=(40,46,60));g.text((14*S,y0+6*S),lab,font=fb(13),fill=(200,206,216))
        for k,v in enumerate(views):
          sh.paste(Image.open(shots[(i,k)]).convert('RGB'),(CW*k*S,y0+26*S));g.text((CW*k*S+8*S,y0+(26+CH-18)*S),v[0],font=fr(10),fill=(150,158,170))
      g.text((14*S,H-18*S),'Rendered in the game build. Errors in the page: %s'%(errs[:2] if errs else 'none'),font=fr(10),fill=(110,118,130))
      o=os.path.join(OUT,f'batteries_{key}.png');sh.save(o);print('wrote',o,sh.size,flush=True)
    await b.close();print('errors:',errs[:6])
asyncio.run(main())
