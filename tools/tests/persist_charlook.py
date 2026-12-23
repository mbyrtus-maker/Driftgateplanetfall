# Character look (1829_charlook.js; Matt, 21 Dec 2026), through the real galaxy server: guest A picks a look on Pilot -> Loadout
# (female, armour and helmet colours, a faceplate with a crest). The server keeps it on A's pilot record and sends it to B; when
# both walk the station, B draws A in it (the chosen body, the colours, the helmet), and a later change reaches B's figure.
#   python3 tools/tests/persist_charlook.py     (build the test copy first: python3 tools/build.py --persist)
#   SHOTS=/some/dir also saves screenshots.
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SHOTS=os.environ.get('SHOTS')
async def body(K):
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  for p in (K.C,K.C2):p.on('response',lambda q:print('HTTP',q.status,q.url) if q.status>=400 else None)
  for p in (K.C,K.C2):await p.set_viewport_size({'width':1280,'height':800})
  # A: the Loadout tab shows the section; pick by clicking its buttons
  r=json.loads(await K.G("(()=>{dockTab='loadout';renderDock();const b=$('dBody');return JSON.stringify({sec:/Character look/.test(b.innerHTML),n:b.querySelectorAll('[data-act=lklook]').length})})()"))
  K.check('Pilot -> Loadout has a Character look section with its choices',r['sec'] and r['n']>30,r)
  for arg in ['g:f','a:10','s:face2','h:4','c:fins']:
    await K.G(f"(()=>{{const e=document.querySelector('#dBody [data-act=lklook][data-arg=\"{arg}\"]');e.click();return 1}})()")
    await K.wait(150)
  r=json.loads(await K.G("JSON.stringify(lkMine())"))
  K.check('the clicks set the look in this browser',r=={'g':'f','a':10,'h':4,'s':'face2','c':'fins'},r)
  # the mirror: your own walk-around figure drawn in the panel (not the stick figure)
  mr=None
  for i in range(40):
    mr=json.loads(await K.G("(()=>{const cv=$('lkMirror');if(!cv)return JSON.stringify({cv:0,ok:lkMirOK()});const c=cv.getContext('2d'),d=c.getImageData(0,0,cv.width,cv.height).data;let lit=0,n=0;const bg=[d[0],d[1],d[2]];for(let i=0;i<d.length;i+=16){n++;if(Math.abs(d[i]-bg[0])+Math.abs(d[i+1]-bg[1])+Math.abs(d[i+2]-bg[2])>30)lit++}return JSON.stringify({cv:1,w:cv.width,h:cv.height,lit:lit/n,svg:!!document.querySelector('#dBody svg')})})()"))
    if mr.get('cv') and mr.get('lit',0)>.04:break
    await K.wait(500)
  K.check('the look panel is a mirror: your own figure is drawn there',mr.get('cv') and mr.get('lit',0)>.04 and not mr.get('svg'),mr)
  if SHOTS:
    await K.G("(()=>{dockTab='loadout';renderDock();const b=$('dBody');const s=b.querySelector('.h3:last-of-type');[...b.querySelectorAll('.h3')].find(e=>/Character look/.test(e.textContent)).scrollIntoView();return 1})()")
    await K.wait(1500);await K.C.screenshot(path=os.path.join(SHOTS,'1_loadout_character_look.png'))
    await K.G("(()=>{LK.yaw=Math.PI*.75;return 1})()");await K.wait(1500)
    bb=json.loads(await K.G("(()=>{const r=$('lkMirror').getBoundingClientRect();return JSON.stringify({x:r.x,y:r.y,width:r.width,height:r.height})})()"))
    await K.C.screenshot(path=os.path.join(SHOTS,'1b_mirror_turned.png'),clip=bb)
    await K.G("(()=>{LK.yaw=0;return 1})()")
  srv=None
  for i in range(60):
    srv=json.loads(await K.Hh("JSON.stringify((S.pilots.clipid1||{}).look||null)"))
    if srv:break
    await K.wait(500)
  K.check("the server keeps it on A's pilot record",srv=={'g':'f','a':10,'h':4,'s':'face2','c':'fins'},srv)
  bl=None
  for i in range(60):
    bl=json.loads(await G2("JSON.stringify((MP.looks||{}).clipid1||null)"))
    if bl:break
    await K.wait(500)
  K.check("B gets A's look from the server",bl and bl.get('s')=='face2',bl)
  # a bad look is cleaned by the server
  r=json.loads(await K.Hh("(()=>JSON.stringify(lkClean({g:'x',a:99,h:-3,s:'<b>',c:'z'})))()"))
  K.check('the server cleans a bad look',r=={'g':'m','a':0,'h':0,'s':'flight','c':'none'},r)
  # both on foot: B draws A in the look
  for g in (K.G,G2):
    r=json.loads(await g("(()=>{const w=drEnter();return JSON.stringify({w,lr:!!LR})})()"))
    K.check('a guest docked at the station goes on foot',r['lr'],r)
  a=json.loads(await K.G("JSON.stringify({x:LR.x,z:LR.z,y:LR.y})"))
  f=None
  for i in range(80):
    f=json.loads(await G2("(()=>{const n=(LR.guests||[]).find(g=>g.name==='Clie'&&g.walker);if(!n||!n.fig)return 'null';const L=n.fig.L;return JSON.stringify({lk:L.lk||null,sig:n.fig._lks,A:L.A,vi:L.vi,role:L.role,fem:prHash('wpb'+n.name+'3'+(n.fig.ph||0))&1,femN:LK.femN})})()"))
    if f and f.get('lk'):break
    await K.wait(500)
  K.check("B's figure of A wears A's look",f and f.get('lk') and f['lk']['s']=='face2' and f['role']=='pilot' and f['vi']==0,f)
  K.check("in the armour colour A chose",f and f.get('A')==[.14,.28,.68],f)
  K.check("on the female body",f and f.get('fem')==1,f)
  # the helmet and suit tones: the faceplate in the helmet colour, the suit in the armour colour
  r=json.loads(await G2("(()=>{const n=LR.guests.find(g=>g.name==='Clie'&&g.walker),L=n.fig.L;const s=hlTones(L);LK.head++;let h;try{h=hlTones(L)}finally{LK.head--}const M=iwSuit(L);return JSON.stringify({suit:s.hc,helm:h.hc,head:!!(M&&M.head),hw:hlWears(L),wh:wpHelm(L)})})()"))
  K.check('the suit is painted the armour colour and the helmet the helmet colour',r['suit']==[.14,.28,.68] and r['helm']==[.66,.1,.13] and r['head'] and r['hw'] and r['wh'],r)
  async def shot(name):
    if not SHOTS:return
    # A stands 2.8 m in front of B, in B's view; each faces the other
    r=json.loads(await G2("""(()=>{const H=LR;H.pitch=0;let best=null;for(let k=0;k<24;k++){const a=k/24*Math.PI*2,x=H.x+Math.sin(a)*2.8,z=H.z+Math.cos(a)*2.8,f=lrFloorAt(H.Pl,x,z,H.y);if(!f||Math.abs(f.y-H.y)>.3)continue;
      const q=lrProj(H,x,H.y+1.2,z,{});if(q.behind)continue;const d=Math.abs(q.x-innerWidth/2);if(!best||d<best.d)best={d,x,z}}return JSON.stringify(best?{x:best.x,z:best.z,bx:H.x,bz:H.z}:null)})()"""))
    if not r:print('no open spot in view for the shot');return
    await K.G("""(()=>{const H=LR;H.x=%f;H.z=%f;H.pitch=0;let by=0,bd=1e9;for(let k=0;k<72;k++){H.yaw=k/72*Math.PI*2;const q=lrProj(H,%f,H.y+1.2,%f,{});if(!q.behind){const d=Math.abs(q.x-innerWidth/2);if(d<bd){bd=d;by=H.yaw}}}H.yaw=by+Math.PI;return 1})()"""%(r['x'],r['z'],r['bx'],r['bz']))
    await K.wait(9000)
    await K.C2.screenshot(path=os.path.join(SHOTS,name))
  await shot('2_other_pilot_female_faceplate_fins.png')
  # A changes the look: B's figure follows
  for arg in ['g:m','s:flight','a:3','h:6','c:horns']:
    v=repr(arg[2:]) if arg[0] in 'gsc' else arg[2:]
    await K.G("(()=>{lkSet(Object.assign({},lkMine(),{%s:%s}));return 1})()"%(arg[0],v))
  f=None
  for i in range(60):
    f=json.loads(await G2("(()=>{const n=(LR.guests||[]).find(g=>g.name==='Clie'&&g.walker);if(!n||!n.fig)return 'null';const L=n.fig.L;return JSON.stringify({lk:L.lk||null,A:L.A,fem:prHash('wpb'+n.name+'3'+(n.fig.ph||0))&1})})()"))
    if f and f.get('lk')=={'g':'m','a':3,'h':6,'s':'flight','c':'horns'}:break
    await K.wait(500)
  K.check("a change reaches B's figure (male, flight helmet, black armour)",f and f['lk']=={'g':'m','a':3,'h':6,'s':'flight','c':'horns'} and f['fem']==0 and f['A']==[.07,.07,.09],f)
  await shot('3_other_pilot_male_flight_horns.png')
  await K.G("(()=>{lkSet(Object.assign({},lkMine(),{s:'bare',g:'f',a:9}));return 1})()")
  for i in range(60):
    f=json.loads(await G2("(()=>{const n=(LR.guests||[]).find(g=>g.name==='Clie'&&g.walker);if(!n||!n.fig)return 'null';const L=n.fig.L;return JSON.stringify({s:L.lk&&L.lk.s,wh:wpHelm(L)})})()"))
    if f and f.get('s')=='bare':break
    await K.wait(500)
  K.check('bare head: no helmet drawn',f and f['s']=='bare' and not f['wh'],f)
  await shot('4_other_pilot_female_bare_head.png')
pkit_run(body,gfac='halcyon',gport='mw',two={'fac':'halcyon','cls':'interceptor','port':'mw'})
