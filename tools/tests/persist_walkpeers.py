# Pilots see each other walking (1817_walkpeers.js; Matt, 20 Dec 2026) and the test page has no solo game (1820_nosolo.js),
# through the real galaxy server: two guests docked at the same station both go on foot. Each one's steps reach the server and the
# other's screen, drawn where they really are (not at a tavern guest spot), walking while they move and standing once they stop;
# a pilot who leaves the walk drops out. The server refuses a place a pilot is not docked at. A fresh page with no galaxy code
# does not start a solo game when Launch is pressed.
#   python3 tools/tests/persist_walkpeers.py     (build the test copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  for g in (K.G,G2):
    r=json.loads(await g("(()=>{const w=drEnter();return JSON.stringify({w,lr:!!LR})})()"))
    K.check('a guest docked at the station goes on foot',r['lr'],r)
  a=json.loads(await K.G("JSON.stringify({x:LR.x,z:LR.z,y:LR.y,k:wprKey(LR)})"))
  # the guests' pages draw slowly in a headless test (a few frames a second): wait for the updates rather than counting frames
  async def seen(g,name,fn,secs=40):
    for i in range(secs*2):
      L=json.loads(await g("JSON.stringify(LR.guests.map(n=>[n.name,n.walker||0,+n.x.toFixed(2),+n.z.toFixed(2),n.fig?n.fig.act:'',n.tx===undefined?null:+n.tx.toFixed(2)]))"))
      if fn([x for x in L if x[0]==name]):return L
      await K.wait(500)
    return L
  # (23 Dec 2026) A's hangar is A's own bay beside B's on B's screen (2033_hangarbays.js): the same spot by the same ship, a bay over
  for i in range(80):
    bx=json.loads(await G2("JSON.stringify((b=>b?b.sp.x-LR.Pl.ship.x:null)((LR.Pl.hb||[]).find(b=>b.id==='bay_clipid1')))"))
    if bx is not None:break
    await K.wait(500)
  K.check("B's screen has a bay for A",bx is not None,bx)
  ax=a['x'];a['x']+=bx or 0
  L=await seen(G2,'Clie',lambda m:len(m)==1 and m[0][1] and abs(m[0][5]-a['x'])<.3)
  K.check("B draws A on foot where A stands, and only there (not also at a tavern guest spot)",[x for x in L if x[0]=='Clie' and x[1] and abs(x[5]-a['x'])<.3] and sum(1 for x in L if x[0]=='Clie')==1,L)
  L=await seen(K.G,'Clue',lambda m:len(m)==1 and m[0][1])
  K.check('A draws B on foot too',any(x[0]=='Clue' and x[1] for x in L),L)
  # A walks 3.6 m along x: B's copy follows to the spot
  await K.G(f"(()=>{{LR.x={ax}+3.6;return 1}})()")
  L=await seen(G2,'Clie',lambda m:m and abs(m[0][2]-(a['x']+3.6))<.15)
  K.check("A's steps reach B: A is drawn where A stopped",any(x[0]=='Clie' and abs(x[2]-(a['x']+3.6))<.15 for x in L),L)
  L=await seen(G2,'Clie',lambda m:m and m[0][4]=='idle')
  K.check('standing once it stops',any(x[0]=='Clie' and x[4]=='idle' for x in L),L)
  # walking while it moves: the easing on B's screen, stepped by hand (a real screen runs it every frame)
  for i in range(40):
    r=json.loads(await G2("(()=>{const H=LR,n=H.guests.find(g=>g.walker);if(!n||!n.fig)return JSON.stringify({act:'none'});n.x=n.tx-1;wprLive(H,1/30);return JSON.stringify({act:n.fig.act,x:n.x})})()"))
    if r['act']!='none':break
    await K.wait(500)
  K.check('drawn walking while it moves',r['act']=='walk',r)
  # (21 Dec 2026) each screen lays the station out round its own ship (the owner's also round its stored ships), so rooms behind
  # the hangar stand at another z on another screen: a position from a copy 100 m longer lands in this screen's own copy of the room
  r=json.loads(await G2("""(()=>{const H=LR,Z=H.Pl.zones.find(Z=>Z.room!=='hangar'&&!/^bay_/.test(Z.room)&&!Z.ramp&&Z[1]-Z[0]>4&&Z[3]-Z[2]>4);const A=wprAnchor(H.Pl,Z.room),x=(Z[0]+Z[1])/2,z=(Z[2]+Z[3])/2,y=Z.y;
    const sv=H.wpk;H.wpk={at:performance.now(),p:[['zzfar','Far',x,y,z-100,0,Z.room,(x-A[0])/A[1],(z-A[2])/A[3]]]};H.wpw=H.wpw||{};delete H.wpw.zzfar;wprLive(H,1/30);
    const n=H.wpw.zzfar;delete H.wpw.zzfar;H.wpk=sv;return JSON.stringify({room:Z.room,ok:!!n,tz:n&&n.tz,tx:n&&n.tx,z,x})})()"""))
  K.check("a position from another screen's layout lands in this screen's copy of the room",r['ok'] and abs(r['tz']-r['z'])<.05 and abs(r['tx']-r['x'])<.05,r)
  # the server refuses a place the pilot is not docked at
  r=json.loads(await K.Hh("(()=>{MP.wpos=MP.wpos||{};const c=Object.values(MP.cl).find(c=>c.pid==='clipid1');const sent=[];const os=send;send=(L,m)=>{sent.push(m)};try{wprHost(c,{t:'wpos',k:'st:zz_nowhere',x:1,y:0,z:1,yaw:0})}finally{send=os}return JSON.stringify({kept:!!MP.wpos.clipid1,sent:sent.length})})()"))
  K.check('the server keeps no place for a pilot who is not docked there',not r['kept'] and r['sent']==0,r)
  # A leaves the walk: B stops drawing it as a walker
  await K.G("(()=>{lrLeave(true);return 1})()")
  L=await seen(G2,'Clie',lambda m:not any(x[1] for x in m))
  K.check('a pilot who leaves the walk drops out of the others\' walk',not any(x[0]=='Clie' and x[1] for x in L),L)
  # a fresh page with no galaxy code: Launch starts no solo game
  ctx=await K.C.context.browser.new_context();pg=await ctx.new_page()
  await pg.goto(K.C.url.split('?')[0],timeout=400000,wait_until='domcontentloaded')
  await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=400000)
  await pg.evaluate("c=>__dg.ev(c)","(()=>{$('mpName').value='Solo';$('mpCode').value='';shipCard();return 1})()")
  btn=await pg.evaluate("c=>__dg.ev(c)","$('bLaunch').textContent")
  await pg.evaluate("document.getElementById('bLaunch').click()")
  await pg.wait_for_timeout(2000)
  r=json.loads(await pg.evaluate("c=>__dg.ev(c)","JSON.stringify({running:!!running,S:!!S,net:NET.on,stat:$('mpStat').textContent})"))
  K.check('with no galaxy code, the button asks for one',btn=='Enter the galaxy code to join',btn)
  K.check('and Launch starts no solo game, saying why',not r['running'] and not r['net'] and 'galaxy server' in r['stat'],r)
  await ctx.close()
pkit_run(body,gfac='halcyon',gport='mw',two={'fac':'halcyon','cls':'interceptor','port':'mw'})
