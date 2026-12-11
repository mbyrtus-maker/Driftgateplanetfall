# usage: DG_OUT=<folder> python3 tools/tests/suitart.py   (DG_GAME=<file>, DG_CHROME=<chrome binary> optional)
# The stealth suit's look (11 Dec 2026, 931_suitart.js). Renders, before (SGA off: the suit drawn as plain armour) and after:
#   suit_lineup / suit_helmet / suit_helmet_turned   three wearers on a deck as another pilot sees them (a co-op mate from
#       the front, one with a gun up, one from behind) beside a Varkesh guard for scale
#   suit_first_person   your own view on a stealth run: the sleeves, the gloves and the slit (unseen, then seen)
# and checks that the look changes no rule: the suit's numbers, who sees you, what a guest is told. Prints page errors.
import asyncio,json,os
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
def side(parts,out,vert=False):
  I=[Image.open(a).convert('RGB') for a,_ in parts];w,h=I[0].size;n=len(I)
  C=Image.new('RGB',(w,h*n+6*(n-1)) if vert else (w*n+6*(n-1),h));d=ImageDraw.Draw(C)
  for i,(im,(_,lab)) in enumerate(zip(I,parts)):
    x,y=(0,i*(h+6)) if vert else (i*(w+6),0);C.paste(im,(x,y));d.rectangle((x+4,y+2,x+12+7*len(lab),y+18),fill=(0,0,0));d.text((x+8,y+4),lab,fill=(255,255,255))
  C.save(out)
LINE="""(()=>{const H=LR,yaw=%s,D=%s,sp=%s,W0=[['ally','pilot',1,'ready'],['ally','pilot',1,'aimfire'],['ally','pilot',1,'ready'],['varkesh','guard',2,'ready']];if(!H._c0)H._c0=[H.x,H.z];const px=H._c0[0],pz=H._c0[1]+D;H.x=px;H.z=pz-D;H.yaw=0;
  H.Pl.npc=W0.map(([st,role,vi,act],i)=>{const col=[[.3,.7,1],[1,.7,.3],[.5,1,.6]][i]||[.3,.7,1],L=iwLivery(st,role,vi,col);if(st==='ally'){L.A=mixC(col,[.45,.47,.52],.3);L.B=scaleC(col,.6);sgWear(L,true)}
    return{x:px-(i-(W0.length-1)/2)*sp,z:pz,y:H.y,yaw:Math.PI+yaw+(i===2?Math.PI:0),room:H.room,sp:1,ph:i,fig:{L,act,_armed:act==='aimfire',sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:i*1.7,sit:false}}});
  H.guests=[];H.pitch=-.02;if(H.rm)H.rm.n=0;IW_PPL.tfix=3.1;for(const n of H.Pl.npc)n.fig.an=null;return 1})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1280,'height':760});errs=[];bad=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    def ok(name,v):
      print(('OK   ' if v else 'FAIL ')+name)
      if not v:bad.append(name)
    # ---- the rules are the rules of 928_stealthsuit.js
    r=json.loads(await ev("JSON.stringify({a:BRD.armorT.ghost,p:VND.armor.ghost,rare:VND.rare['a:ghost']})"))
    ok('the suit keeps its numbers (15 armour, absorbs 25%, pace 1.12, 6,000 cr, Ostrova and the black market)',r['a']['armor']==15 and r['a']['abs']==.25 and r['a']['spd']==1.12 and r['p']==6000 and r['rare']=='ostrova')
    r=json.loads(await ev("(()=>{const L=iwLivery('ally','pilot',1,[.3,.7,1]),A=L.A,k=L.kit;sgWear(L,true);const on=L.kit==='ghost'&&wpHelm(L)&&wpParts(L).join()==='body';sgWear(L,false);return JSON.stringify({on,back:L.A===A&&L.kit===k&&!wpHelm(L)})})()"))
    ok('a figure puts the suit on (the body alone, the helmet) and takes it off again',r['on'] and r['back'])
    # ---- on a deck, as another pilot sees a wearer
    sid=await ev("(()=>{for(const s in S.stations){const R=S.stations[s];if(R&&R.owner==='neutral'&&R.hull>0)return s}return ''})()")
    await ev("(()=>{htLock=function(){};const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');dockClick('depotwalk','');return 1})()"%(json.dumps(sid),json.dumps(sid)));await pg.wait_for_timeout(2500)
    await pg.evaluate("for(const e of document.body.querySelectorAll('*'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden'")
    await ev("(()=>{const H=LR;H.yaw=0;H.site&&H.site.def&&(H.site.def.tick=null);LR.bots=[];if(LR.rm){LR.rm.n0=LR.rm.n;LR.rm.n=0}return 1})()")
    for tag,yaw,D,sp in(('lineup',0,3.0,.8),('helmet',0,.95,.42),('helmet_turned',1.0,.95,.42)):
      for on in(False,True):
        await ev("sgSet(%s)"%('true' if on else 'false'));await ev(LINE%(yaw,D,sp));await pg.wait_for_timeout(700);await ev(LINE%(yaw,D,sp));await pg.wait_for_timeout(400)
        await pg.screenshot(path=os.path.join(OUT,'_sg_%s_%d.png'%(tag,on)))
      side([(os.path.join(OUT,'_sg_%s_0.png'%tag),'BEFORE'),(os.path.join(OUT,'_sg_%s_1.png'%tag),'AFTER')],os.path.join(OUT,'suit_%s.png'%tag),True)
    await ev("sgSet(true)")
    await pg.evaluate("for(const e of document.body.querySelectorAll('*'))e.style.visibility=''")
    # ---- first person, on a stealth run
    r=json.loads(await ev("(()=>{IW_PPL.tfix=null;try{lrLeave(true)}catch(e){}bdOwnAll();const F=bdFoot();F.armor='ghost';F.wpn='carbine';const m=ptStl('escort',0);const H=LR;return JSON.stringify({m,arm:H&&H.bd&&H.bd.arm,hid:!!(H&&suitHid(H))})})()"));await pg.wait_for_timeout(3000)
    ok('a stealth run in the suit: worn, unseen',r['arm']=='ghost' and r['hid'])
    await ev("sgSet(false)");await pg.wait_for_timeout(900);await pg.screenshot(path=os.path.join(OUT,'_sg_fp_0.png'))
    await ev("sgSet(true)");await pg.wait_for_timeout(1200);await pg.screenshot(path=os.path.join(OUT,'_sg_fp_1.png'))
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;const s=bdcSnap(H,{pid:'zz',B:Object.create(H.bd),fxq:[],evq:[],seen:{},x:H.x,z:H.z});suitShow(H,'you fired');return JSON.stringify({sg:s.sg,me:NET.me,seen:!suitHid(H),k:SGA._k})})()"));await pg.wait_for_timeout(900);await pg.screenshot(path=os.path.join(OUT,'_sg_fp_2.png'))
    ok('guests are told the host wears it; firing still shows you (the visor is up)',bool(r['sg']) and r['sg'][0]==[r['me']] and r['seen'] and r['k']>.9)
    side([(os.path.join(OUT,'_sg_fp_0.png'),'BEFORE'),(os.path.join(OUT,'_sg_fp_1.png'),'AFTER: UNSEEN')],os.path.join(OUT,'suit_first_person.png'),True)
    side([(os.path.join(OUT,'_sg_fp_1.png'),'UNSEEN'),(os.path.join(OUT,'_sg_fp_2.png'),'SEEN (after a shot)')],os.path.join(OUT,'suit_first_person_seen.png'),True)
    # ---- a foe marked as a wearer (the Ghost outlaw) is dressed, on the host and for a guest
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd,f=B.foes.find(f=>f.n&&f.k!=='robot');if(!f)return JSON.stringify({no:1});f.sgSuit=1;if(!f.n.fig)return JSON.stringify({nofig:1});sgDress(H);const s=bdcSnap(H,{pid:'zz',B:Object.create(H.bd),fxq:[],evq:[],seen:{},x:H.x,z:H.z});return JSON.stringify({kit:f.n.fig.L.kit,i:B.foes.indexOf(f),sg:s.sg})})()"))
    ok('a marked foe wears it, and guests are told which',r.get('kit')=='ghost' and r['i'] in r['sg'][1])
    for f in os.listdir(OUT):
      if f.startswith('_sg_'):os.remove(os.path.join(OUT,f))
    print('errors',errs[:6]);print('ALL OK' if not bad and not errs else 'FAILED')
    await b.close()
asyncio.run(main())
