# Desk and table labels on the furniture (2105_furnlabels.js; Matt, 26 Dec 2026: "Put company not on a banner but on the screen, for
# the command table put it on the side of the table"; the company sign "Goes off the screen"; the Map table's banner; the wall map's
# missing background). A guest on the real galaxy server walks its own Station's office and command centre.
#   python3 tools/tests/persist_furnlabels.py     (build the test copy first; DG_OUT=<folder> keeps screenshots; DG_BEFORE=1 only
#   takes the pictures, with the labels as they were)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT');BEF=os.environ.get('DG_BEFORE')
LOOK="""(()=>{const H=LR,F=H.Pl.rooms['%s'].y;H.panel=null;H.room='%s';H.x=%s;H.z=%s;H.y=F;const e=lrEye(H,{});H.yaw=Math.atan2(%s-H.x,%s-H.z);H.pitch=Math.atan2(F+%s-e.y,Math.hypot(%s-H.x,%s-H.z));return 1})()"""
async def body(K):
  G,chk=K.G,K.check
  sid=await K.Hh("""(()=>{const P=S.pilots.clipid1;runAs('clipid1',()=>{devLedger(()=>coDefault(S.player))});const N=brSlot(P,true);S.brands[N].name='Harbingers';P.co=P.co||{};P.co.ok=1;
    const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]).sort((a,b)=>HOP.ew[a]-HOP.ew[b])[0];
    devLedger(()=>{const R=makeStation(sid,'player','depot',stationSite(sid),{});R.pid='clipid1';R.pst=1;R.bld=[];R.name=DEF[sid].name+' Station'});return sid})()""")
  await K.undock();chk('flew to '+sid,await K.goto(sid));await K.wait(3000);await K.dock()
  await G("(()=>{htLock=function(){};openDock();dockClick('depotwalk','');return 1})()");await K.wait(3000)
  chk('walking the Station',await G("!!(LR&&LR.Pl&&LR.Pl.rooms.office&&LR.Pl.rooms.cc)"))
  async def shot(n):
    await K.wait(1800);await K.C.evaluate("[...document.querySelectorAll('body *')].forEach(e=>{if(!e.children.length&&/^Click to look around/.test(e.textContent))e.style.visibility='hidden'})")
    if OUT:os.makedirs(OUT,exist_ok=True);await K.C.screenshot(path=os.path.join(OUT,n+'.png'))
  st=json.loads(await G("JSON.stringify(Object.fromEntries(LR.st.filter(s=>['desk','cmdt','map'].includes(s.id)).map(s=>[s.id,{a:s.a,x:s.x,z:s.z,no:!!s.nolabel,ov:!!s.ovHide}])))"))
  async def look(room,x,z,tx,tz,ty):await G(LOOK%(room,room,x,z,tx,tz,ty,tx,tz))
  d,t,m=st['desk'],st['cmdt'],st['map']
  await look('office',d['a'][0]-3.4,d['a'][1]+.9,d['a'][0],d['a'][1],1.4);await shot('desk')
  await look('office',t['a'][0]-2.6,t['a'][1]-2.4,t['a'][0],t['a'][1],.7);await shot('command_table')
  await look('office',d['a'][0]-5,d['a'][1]-1.6,t['a'][0]-1,t['a'][1]-1,.9);await shot('office')
  await look('cc',m['a'][0]+1.9,m['a'][1]+2.2,m['a'][0],m['a'][1],.8);await shot('map_table')
  q=json.loads(await G("JSON.stringify(LR.Pl.mapQ)"));cx,cz,cy=q['a'][0],(q['a'][2]+q['b'][2])/2,(q['a'][1]+q['c'][1])/2
  fy=await G("LR.Pl.rooms.cc.y");await look('cc',cx+4.6,cz,cx,cz,cy-fy);await shot('wall_map')
  if BEF:return
  for k,n in(('desk',1),('cmdt',10),('map',10)):
    c=await G("LR.Pl.screens.filter(s=>s._fl==='%s').length"%k);chk('%s: no floating pane or name, its label on the furniture'%k,st[k]['no'] and st[k]['ov'] and c==n,[st[k],c])
  # what the pilot would read: every text drawn, from a spot in front
  REC="""(()=>{const H=LR,L=[];for(const s of H.Pl.screens.filter(q=>q._fl==='%s')){const cv=document.createElement('canvas');cv.width=s.w;cv.height=s.h;const c=cv.getContext('2d'),f=c.fillText.bind(c);c.fillText=(t,x,y)=>{L.push(t);f(t,x,y)};s.fn(c,s.w,s.h,H,'sans-serif')}return JSON.stringify([...new Set(L)])})()"""
  await look('office',t['a'][0]-2.6,t['a'][1]-2.4,t['a'][0],t['a'][1],.7);r=await G(REC%'cmdt');chk('the table side reads COMMAND TABLE','COMMAND TABLE' in r,r)
  await look('cc',m['a'][0]+1.9,m['a'][1]+2.2,m['a'][0],m['a'][1],.8);r=await G(REC%'map');chk('the table side reads MAP TABLE','MAP TABLE' in r,r)
  await look('office',d['a'][0]-3.4,d['a'][1]+.9,d['a'][0],d['a'][1],1.4);r=await G(REC%'desk');chk('the monitor reads COMPANY DESK','COMPANY DESK' in r,r)
  # behind something: a person between the eye and the monitor leaves the writing out
  r=await G("(()=>{const H=LR,s=H.st.find(q=>q.id==='desk'),n={_x:(H.x+s.a[0])/2,_y:H.y,_z:(H.z+s.a[1])/2,x:0,z:0,y:H.y};H.guests=(H.guests||[]).concat(n);try{return "+(REC%'desk')+"}finally{H.guests=H.guests.filter(q=>q!==n)}})()");chk('a pilot standing in between hides the writing',r=='[]',r)
  # the sign and the wall map: nothing drawn past the edge, for short and long names, and the ground is painted all over
  r=json.loads(await G("""(()=>{const H=LR,R=H.R,out=[],SF='"Saira Semi Condensed",sans-serif',N=S.brandOf[R.pid],b0=S.brands[N].name,run=(tag,w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d'),f=c.fillText.bind(c);let over=[];c.fillText=(t,x,y)=>{const m=c.measureText(t).width,l=c.textAlign==='right'?x-m:x,r=c.textAlign==='right'?x:x+m;if(l<4||r>w-6)over.push([t,Math.round(r)]);f(t,x,y)};fn(c,w,h);const d=c.getImageData(0,0,w,h).data;let clear=0;for(let i=3;i<d.length;i+=4)if(d[i]<255)clear++;out.push([tag,over,clear])};
    try{for(const nm of ['Harbingers','The Consolidated Outer Rim Mining','Wwwwwwwwwwwwwwwwwwwwwwww']){S.brands[N].name=nm;for(const id in DEF)run('sign '+nm+' '+id,480,210,(c,w,h)=>drLogoScreen(c,w,h,Object.assign({},R,{sid:id}),SF))}}finally{S.brands[N].name=b0}
    const s0=H.sel;for(const id in DEF){H.sel=id;run('map '+id,870,560,(c,w,h)=>drMapScreen(c,w,h,H,R,SF))}H.sel=s0;return JSON.stringify({n:out.length,bad:out.filter(q=>q[1].length||q[2]).slice(0,5)})})()"""))
  chk('the company sign and the wall map: all text inside, no bare wall',r['n']>20 and not r['bad'],r)
pkit_run(body)
