# Gunboats wear their owner's company colour (1976_gbform.js; Matt, 26 Dec 2026: "I don't think the gunboats are adopting the company
# colors either"). Two guests on the real galaxy server: Clie sets a company up (Cobalt) and flies each gunboat, closed and open;
# Clue, with no company, watches. What each screen draws is read from the meshes themselves, and the server's laser colour from its events.
#   python3 tools/tests/persist_gbcolour.py     (build the test copy first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT');COB='#4775e1';CLS=['gbcaltrop','gbwindlass','gblariat','gbjackdaw','gbthistle','gbhuckster']
# the colours of a set of meshes, as shares of vertices: near = lit panels, bands and drives of hue 222 (Cobalt) in strong colour
HUE="""window.__hue=L=>{let n=0,t=0,h={};for(const m of L){const d=m.data;for(let i=0;i<d.length;i+=10){const r=d[i+6],g=d[i+7],b=d[i+8],M=Math.max(r,g,b),q=M-Math.min(r,g,b);if(q/M<.45||M<.25)continue;t++;
    const u=((M===r?(g-b)/q:M===g?2+(b-r)/q:4+(r-g)/q)*60+360)%360,k=Math.round(u/20)*20;h[k]=(h[k]||0)+1}}for(const k in h)h[k]=+(h[k]/t).toFixed(2);return h};1"""
FLY="""(()=>{const e=%s;if(!e)return'null';const o=drawMesh,L=[];drawMesh=function(m){L.push(m);return o.apply(this,arguments)};try{G.useProgram&&useMesh();gbDraw(e)}finally{drawMesh=o}
  return JSON.stringify({n:L.length,h:__hue(L),tag:[...new Set(L.map(m=>{const q=RSH.info.get(m);return q&&q.col.map(x=>Math.round(x*255)).join()}))]})})()"""
async def body(K):
  G,chk=K.G,K.check
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  async def until(f,js,n=40):
    for i in range(n):
      if await f(js):return True
      await K.wait(250)
    return False
  for g in (G,G2):await g(HUE)
  await K.undock();await G2("(()=>{dockTab='home';undock();return 1})()");await K.wait(3500)
  hold="(()=>{clearInterval(window.__fly);window.__fly=setInterval(()=>{const p=W.player;if(!p)return;p.x=%d;p.y=1200;p.z=%d;p.vx=p.vy=p.vz=0;p.energy=p.st.eCap;qLook(%s,0,1,0,p.q)},4);return 1})()"
  await G(hold%(2600,3300,'-.6,0,.8'));await G2(hold%(2600,3235,'0,0,1'))
  async def fly(c):
    await K.Hh("runAs('clipid1',()=>devHull('%s'))"%c);await until(G,"W.player&&W.player.cls==='%s'"%c)
    await until(G2,"(()=>{const e=W.pup.p_clipid1;return !!(e&&gbOf(e)==='%s'&&e.st)})()"%c[2:]);await K.wait(800)
  me,them="W.player","W.pup.p_clipid1"
  blue=lambda h:sum(v for k,v in h.items() if 200<=int(k)<=240)
  # with no company: as built, on both screens
  await fly('gbhuckster')
  for g,e,n in ((G,me,'own screen'),(G2,them,'the other pilot')):
    r=json.loads(await g(FLY%e));chk(f'no company, {n}: the Huckster is in its own sand',r['n']>5 and r['tag']!=['71,117,225'] and blue(r['h'])<.3,r)
  await K.Hh("""(()=>{runAs('clipid1',()=>devLedger(()=>{S.player.credits+=300000}));return 1})()""")
  await G("(()=>{$('company').hidden=false;coTab='profile';renderCompany();coClick('cof','hue:222');coClick('cof','logo:4');coClick('cosave');return 1})()")
  chk('the company is set up in Cobalt',await until(K.Hh,"cmcCol('clipid1')==='%s'"%COB));await G("(()=>{$('company').hidden=true;return 1})()")
  chk('both screens know its colour',await until(G,"gbMine()==='%s'"%COB) and await until(G2,"cmcCol('clipid1')==='%s'"%COB))
  for c in CLS:
    await fly(c);k=c[2:]
    for op in (0,1):
      await G("(()=>{W.player.gbo=%s;return 1})()"%('true' if op else 'false'))
      await until(G,"gbK(W.player)===%d"%op);await until(G2,"gbK(W.pup.p_clipid1)===%d"%op)
      for g,e,n in ((G,me,'own screen'),(G2,them,'the other pilot')):
        r=json.loads(await g(FLY%e));chk(f"{k}, {'open' if op else 'closed'}, {n}: painted Cobalt",r['n']>5 and r['tag']==['71,117,225'] and blue(r['h'])>(.12 if k=='thistle' else .5),r)
      if OUT:
        await K.C2.bring_to_front();await K.wait(700);await K.C2.screenshot(path=os.path.join(OUT,f'{k}_{op}.png'))
    await G("(()=>{W.player.gbo=false;return 1})()")
    r=json.loads(await G("""(()=>{const f=(q)=>__hue([shipMesh(meshFac(q),'%s').hull]);
      return JSON.stringify({docked:f(W.player),stored:f({side:'player',fac:W.player.fac,cls:'%s',tiers:{},tune:{}}),plain:__hue([shipMesh('varkesh','%s').hull])})})()"""%(c,c,c)))
    lim=.12 if k=='thistle' else .5
    chk(k+': your docked and stored one are Cobalt too',blue(r['docked'])>lim and blue(r['stored'])>lim,r)
    if k=='windlass':chk('one for sale at a power\'s yard keeps its own paint',blue(r['plain'])<.3,r['plain'])
  # the bay another pilot's hangar shows
  r=json.loads(await G2("(()=>{const Q=S.pilots.clipid1;return JSON.stringify(__hue([shipMesh(meshFac({type:'ship',alive:true,rp:'clipid1',side:Q.faction,fac:Q.faction,cls:'gbwindlass',tiers:{},tune:{}}),'gbwindlass').hull]))})()"))
  chk("in the other pilot's hangar it is Cobalt",blue(r)>.5,r)
  # its lasers and its drive, on the other screen
  await fly('gblariat');await G2("(()=>{window.__gl=[];const o=applySnap;applySnap=function(m){for(const v of m.ev||[])if(v[0]==='gl')__gl.push(v[5]);return o.apply(this,arguments)};return 1})()")
  await G("(()=>{W.player.gbo=true;return 1})()");await until(K.Hh,"gbK(MP.rp.clipid1)===1")
  await K.Hh("(()=>{const e=MP.rp.clipid1;inW(worldOf(e),()=>{e.energy=99;e.lcd=e.cool=0;fireLaser(e)});return 1})()");await K.wait(1500)
  L=json.loads(await G2("JSON.stringify(__gl)"));chk('its lasers reach the other pilot in Cobalt',len(L)>0 and set(L)=={COB},L[:4])
  chk("its drive burns in the company's colour there",await G2("W.pup.p_clipid1.trail")==COB,await G2("W.pup.p_clipid1.trail"))
  chk('no drawing errors',await G("GBF.err")==0 and await G2("GBF.err")==0)
pkit_run(body,gport='mw',gfac='halcyon',two={'port':'mw'})
