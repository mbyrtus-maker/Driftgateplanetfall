# Driftgate Planetfall: the cockpit view of every line, as the game draws it (2 Dec 2026), for review.
# For each line (Halcyon, Varkesh, Ostrova, Freehold, Unbound): the Medium Fighter's cockpit in flight with a target locked and
# contacts around, the same with warnings showing (missile inbound, shields down, hull critical), then the cockpits of the
# other frames (light and heavy fighter, bomber, scout, miner, hauler, corvette). Rendered in the built game in Chromium.
# Usage: flock /tmp/dgplanetfall-browser.lock python3 tools/previews/cockpit_game.py [OUTDIR] [only: a faction] [prefix for file names]
#   DG_GAME=/path/to/other/index.html and a prefix of "before_" render the same scenes in another build (the old cockpit).
import asyncio,json,os,sys
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__))
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(HERE,'..','..','index.html')))
OUT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'cockpit'))
ONLY=sys.argv[2] if len(sys.argv)>2 and sys.argv[2]!='-' else ''
PRE=sys.argv[3] if len(sys.argv)>3 else ''
VW,VH=int(os.environ.get('CK_W','1280')),int(os.environ.get('CK_H','720'))
SETUP=r"""(()=>{const P=S.player;if(P.docked)undock();P.credits=48250;
 const wu=worldUpdate;worldUpdate=function(){if(window.__run)return wu.apply(this,arguments)};
 window.__scene=function(fac,cls,warn){const P=S.player;S.unb=fac==='pirate'?1:0;if(S.unb)unbP();P.devFh=fac==='freehold'?1:0;
   const msg=devHullAs(fac,cls);if(typeof devReload==='function')try{devReload()}catch(e){}
   const p=W.player;for(const e of W.ents)if(e!==p&&e.type==='ship')e.alive=false;W.ents=W.ents.filter(e=>e===p||e.type!=='ship');W.fx=[];W.shots=[];W.missiles=[];W.beams=[];W.hitDirs=[];
   W.t=Math.ceil(W.t/2)*2;p.x=2600;p.y=420;p.z=-2300;const q=qLook(-p.x,-p.y*.4,-p.z,0,1,0,q0());p.q=q;qRot(q,0,0,1,_f);qRot(q,1,0,0,_r);qRot(q,0,1,0,_u);
   const f={x:_f.x,y:_f.y,z:_f.z},r={x:_r.x,y:_r.y,z:_r.z},u={x:_u.x,y:_u.y,z:_u.z};p.vx=f.x*190;p.vy=f.y*190;p.vz=f.z*190;p.wx=p.wy=0;p.boosting=false;p.thrusting=true;p.stealth=false;p.landed=null;
   p.hull=p.st.hull;p.shield=p.st.sCap;p.energy=p.st.eCap*.82;p.lastHit=-99;P.fa=true;
   const foe=['pirate','brood','varkesh','ostrova','halcyon'].filter(s=>hostile('player',s)),fr=['halcyon','varkesh','ostrova'].filter(s=>!hostile('player',s));
   const put=(side,c,role,a,b,d)=>{const e=makeNPC(role,side,c,2,{},'stock:'+side);e.x=p.x+f.x*d-r.x*a+u.x*b;e.y=p.y+f.y*d-r.y*a+u.y*b;e.z=p.z+f.z*d-r.z*a+u.z*b;e.vx=f.x*120;e.vy=f.y*120;e.vz=f.z*120;qLook(-f.x+r.x*.4,-f.y,-f.z+r.z*.4,0,1,0,e.q);W.ents.push(e);return e};
   const h0=foe[0]||'brood',h1=foe[1]||h0;
   const T=put(h0,'striker','patrol',-60,34,430);T.shield*=.45;T.hull*=.8;put(h0,'interceptor','patrol',210,-40,700);put(h1,'heavy','patrol',-330,90,980);put(h1,'striker','patrol',420,160,-600);
   if(fr[0]){put(fr[0],'striker','escort',150,-30,260);put(fr[0],'freighter','trader',-420,-120,1400)}
   W.tgt={kind:'ship',ref:T};W.lock={ref:T,p:1,locked:true,t:0};if(P.rack<1)P.rack=Math.max(1,pRack(P));
   if(warn){p.shield=0;p.hull=p.st.hull*.29;p.energy=p.st.eCap*.14;p.lastHit=W.t-.6;p.lastHitBy=h0;W.hitDirs.push({x:-f.x*.5+r.x*.8,y:.1,z:-f.z*.5+r.z*.8,t:W.t-.2});
     for(const e of W.ents)if(e.npc&&hostile('player',e.side)){e.ai.tgt=p;e.ai.lock=.7}
     W.missiles.push({kind:'missile',x:p.x+f.x*330+r.x*120+u.x*60,y:p.y+f.y*330+r.y*120+u.y*60,z:p.z+f.z*330+r.z*120+u.z*60,vx:-f.x*400,vy:-f.y*400,vz:-f.z*400,side:h0,src:T,tgt:p,ttl:5,dmg:20,hp:0,inv:{},col:sideCol(h0),smoke:0,checked:true});
     W.lock={ref:T,p:.6,locked:false,t:0}}
   cam.snap=true;return JSON.stringify({msg,fac:P.faction,cls:P.cls,foe,fr})};
 return 1})()"""
SHOTS=[('striker',0,'flight'),('striker',1,'warnings'),('interceptor',0,'light'),('heavy',0,'heavy'),('bomber',0,'bomber'),('scout',0,'scout'),('dredger',0,'miner'),('freighter',0,'hauler'),('corvette',0,'corvette')]
UNB=[('corsair',0,'flight'),('corsair',1,'warnings'),('raider',0,'light'),('plunderer',0,'heavy'),('uskiff',0,'scout'),('corvette',0,'corvette')]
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
    await ev(SETUP);await pg.wait_for_timeout(1500);made=[]
    for fac in ['halcyon','varkesh','ostrova','freehold','pirate']:
      if ONLY and ONLY!=fac:continue
      for cls,warn,tag in (UNB if fac=='pirate' else SHOTS):
        if PRE and tag not in('flight','warnings'):continue
        r=await ev(f"__scene('{fac}','{cls}',{warn})");await ev("cam.mode='cockpit';cam.snap=true;1");await pg.wait_for_timeout(900)
        name=('unbound' if fac=='pirate' else fac)+'_'+tag;f=os.path.join(OUT,PRE+name+'.png');await pg.screenshot(path=f);made.append(f);print(name,r,flush=True)
    print('errors:',errs[:8],await ev("JSON.stringify(window.__dgErr||[])"),flush=True);await b.close()
  if PRE:return
  groups={}
  for f in made:groups.setdefault(os.path.basename(f).split('_')[0],[]).append(f)
  font=ImageFont.truetype('DejaVuSans-Bold.ttf',22)
  for g,L in groups.items():
    cols=2;rows=(len(L)+1)//2;sh=Image.new('RGB',(VW*cols,VH*rows),(9,12,18))
    for i,f in enumerate(L):sh.paste(Image.open(f).convert('RGB'),((i%cols)*VW,(i//cols)*VH))
    o=os.path.join(OUT,f'sheet_{g}.png');sh.save(o);print('wrote',o)
    # before / after, when the old build's shots are there
    pairs=[(os.path.join(OUT,'before_'+g+'_'+t+'.png'),os.path.join(OUT,g+'_'+t+'.png')) for t in('flight','warnings')]
    if all(os.path.exists(a) and os.path.exists(c) for a,c in pairs):
      sh=Image.new('RGB',(VW*2,VH*2),(9,12,18));d=ImageDraw.Draw(sh)
      for i,(a,c) in enumerate(pairs):
        sh.paste(Image.open(a).convert('RGB'),(0,i*VH));sh.paste(Image.open(c).convert('RGB'),(VW,i*VH))
        d.text((VW//2-60,i*VH+VH-34),'BEFORE',fill=(240,178,74),font=font);d.text((VW+VW//2-50,i*VH+8),'AFTER',fill=(240,178,74),font=font)
      o=os.path.join(OUT,f'beforeafter_{g}.png');sh.save(o);print('wrote',o)
asyncio.run(main())
