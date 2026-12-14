# Flicker (z-fighting) in the corvette's rooms on the galaxy server (Matt, 14 Dec 2026: "flickering textures in the ten berths and
# captains rooms" and "along the ceiling of the corvette"; src/persist/1628_cvzfight.js). A guest flies a corvette of each line,
# stands on the bridge and climbs to the crew deck. At each view the ship is nudged by millimetres between frames (as flight does)
# with the camera held still in the room, so any of the room's own pixels that change is two faces fighting for them (the room's
# pixels are those that change when the room is left out of the picture: space and ships through the windows are not counted). Each view
# gives a picture with those pixels marked red (DG_OUT, default /tmp) and a count. The room mesh is also searched directly for
# faces that share a plane, overlap and differ in colour (cvZfFix's own search, run once more on the finished mesh).
#   DG_PERSIST=1 CHROME=/opt/pw-browsers/chromium python3 tools/tests/persist_cvzfight.py $PWD/test/index.html
import json,os,sys,io
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
from PIL import Image,ImageChops,ImageFilter
OUT=os.environ.get('DG_OUT','/tmp');TAG=os.environ.get('DG_TAG','cvzf')
VIEWS=[('bunks',1,dict(x=.2,z=-1.2,yaw=3.14159,pitch=-.12)),('bunks_up',1,dict(x=0,z=-3.9,yaw=-.6,pitch=.45)),('door',1,dict(x=0,z=-.6,yaw=0,pitch=.05)),
  ('quarters',1,dict(x=.1,z=2.3,yaw=.25,pitch=-.12)),('desk',1,dict(x=.9,z=2.9,yaw=-.95,pitch=-.18)),('window',1,dict(x=.3,z=3.2,yaw=0,pitch=-.08)),
  ('bridge_ceiling',0,dict(x=0,z=-.2,yaw=3.14159,pitch=.75)),('bridge_hatch',0,dict(x=.6,z=-.4,yaw=2.75,pitch=.6)),('bridge_helm',0,dict(x=0,z=1.6,yaw=0,pitch=.35))]
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  tot={}
  for fac in (os.environ.get('DG_LINES') or 'halcyon,varkesh,ostrova,freehold,pirate').split(','):
    await Hh(f"runAs('clipid1',()=>devCvMe({json.dumps(fac)},['weapons','hangar','payload']))");await K.wait(2500)
    await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
    await G("cvBrEnter()");check(f'[{fac}] on the bridge',await G("!!W.cvBr"))
    # the mesh itself: no faces left that share a plane, overlap and differ in colour (where the fix is in)
    left=await G("(()=>{if(typeof cvZfFix!=='function')return -1;const g=new GB();const Z=CVZF.rec={g,p:0,dp:0,pid:[]};CVZF.off=1;try{cvBrBuild(g,cvBrLine(S.unb?'pirate':S.player.faction),mdlPal('halcyon'),['weapons','hangar','payload'])}finally{CVZF.rec=null;CVZF.off=0}"
                 "const U=new Map();for(let k=0;k<6;k++){const r=cvZfFix(g.d,Z.pid,U);if(!r.moved)break}return cvZfFix(g.d,Z.pid,new Map()).pairs})()")
    print(f'[{fac}] fighting face pairs left in the mesh',left,flush=True)
    for name,lv,v in VIEWS:
      if lv==1:
        await G("(()=>{const B=W.cvBr;if(B.lv!==1){B.lv=1;B.cy=CVUP.y}return 1})()")
      else:
        await G("(()=>{const B=W.cvBr;if(B.lv){B.lv=0;B.cy=0}return 1})()")
      await G("(()=>{const B=W.cvBr;Object.assign(B,%s);B.keys={};B.bob=0;return 1})()"%json.dumps(v));await K.wait(1200)
      shots=[]
      for i in range(8):
        await G("(()=>{const p=W.player;p.x+=.0137*(%d%%2?1:-1);p.y+=.0071;p.z-=.0113;return 1})()"%i);await K.wait(120)
        shots.append(Image.open(io.BytesIO(await K.C.screenshot())).convert('RGB'))
      # the room's own pixels: where the picture changes when the room is left out (space and ships through the windows don't)
      await G("(()=>{const m=cvBrMesh(S.player);window.__cvbm=cvBrMesh;cvBrMesh=()=>Object.assign({},m,{n:0});return 1})()");await K.wait(250)
      bare=Image.open(io.BytesIO(await K.C.screenshot())).convert('RGB')
      await G("(()=>{cvBrMesh=window.__cvbm;return 1})()")
      dif=lambda a,b,t=40:ImageChops.difference(a,b).convert('L').point(lambda q:255 if q>t else 0)
      room=dif(shots[0],bare,12).filter(ImageFilter.MinFilter(5))
      base=shots[0];mask=Image.new('L',base.size,0)
      for f in shots[1:]:mask=ImageChops.lighter(mask,dif(base,f))
      mask=ImageChops.multiply(mask,room)
      n=sum(1 for q in mask.get_flattened_data() if q);tot[(fac,name)]=n
      red=Image.new('RGB',base.size,(255,0,0));shot=Image.composite(red,base,mask)
      shot.save(os.path.join(OUT,f'{TAG}_{fac}_{name}.png'));print(f'[{fac}] {name}: {n} flickering pixels',flush=True)
    await G("cvBrLeave(true)");await K.wait(800)
  json.dump({f'{a}/{b}':n for (a,b),n in tot.items()},open(os.path.join(OUT,f'{TAG}_counts.json'),'w'))
  if os.environ.get('DG_EXPECT_CLEAN'):
    for (fac,name),n in tot.items():check(f'[{fac}] {name}: no flicker',n<400,n)
run(body,gfac='halcyon',gport='hp')
