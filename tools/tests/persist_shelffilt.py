# A guest through the real galaxy server (pkit.py): filters on Trade → Makers' shelf at your own base
# (src/persist/2123_shelffilt.js; Matt, 30 Dec 2026: "Maker's shelf needs filters")
#   python3 tools/tests/persist_shelffilt.py     (build the persistent copy first; DG_OUT=<dir> saves screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
J=json.dumps;OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  async def GJ(js):return json.loads(await G(js))
  async def shot(name):
    if not OUT:return
    await K.wait(800)
    try:
      el=await K.C.query_selector('#dock');await el.screenshot(path=os.path.join(OUT,name),timeout=60000)
    except Exception as e:print('  (no screenshot: %s)'%str(e)[:120],flush=True)
  rows="[...$('dBody').querySelectorAll('button[data-act=\"pbsbuy\"]')].map(b=>b.dataset.arg)"
  async def shown():return await GJ("JSON.stringify(%s)"%rows)
  async def press(act,arg=None):
    q='button[data-act="%s"]'%act+('' if arg is None else '[data-arg="%s"]'%arg)
    r=await G("(()=>{const b=$('dBody').querySelector(%s);if(!b||b.disabled)return 0;b.click();return 1})()"%J(q));await K.wait(700);return r
  sec=await G("S.player.sector")
  sid=await Hh("""(()=>{const L=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&PLANETS[id]&&!coOf(id)&&!DEF[id].home&&canBuildIn(id,'player'));
    return L.sort((a,b)=>HOP[%s][a]-HOP[%s][b])[0]})()"""%(J(sec),J(sec)))
  await K.undock()
  chk('flew to a free system',await K.goto(sid),sid)
  # the guest's Station with every maker's every line on its shelf, grades 1 to 3
  bid=await Hh("""(()=>{const sid=%s;let R;runAs('clipid1',()=>{const P=S.player;P.credits=Math.max(P.credits,200000);devLedger(()=>{R=depMake(P,sid,stationSite(sid),{},{fe:20});R.pst=1;R.mkc={};
    for(const k in ITEMS){const I=ITEMS[k];if(I.maker&&MAKERS[I.maker]&&(I.sys||I.part)&&(I.grade||1)<=3)inv.add(R.mkc,k,1)}})});depEnt(R);return R.sid})()"""%J(sid))
  await K.wait(3000)
  pos=await HJ("(()=>{const E=WORLDS[%s].stationEnt;return JSON.stringify({x:E.x+(E.st&&E.st.radius||200)+150,y:E.y,z:E.z})})()"%J(sid))
  await G("(()=>{const p=W.player;p.x=%s;p.y=%s;p.z=%s;p.vx=p.vy=p.vz=0;return 1})()"%(pos['x'],pos['y'],pos['z']));await K.wait(2500)
  await G("(()=>{S.player.docked='station';netSend({t:'dock',d:'station'});openDock('home');return 1})()");await K.wait(4000)
  await G("(()=>{dockClick('tab','pbshelf');return 1})()");await K.wait(1500)
  al=await shown();n=await Hh("Object.keys(S.stations[%s].mkc).length"%J(bid))
  chk('nothing picked shows the whole shelf (%d lines)'%n,len(al)==n and n>20,[len(al),n])
  chk('Weapons can be picked',await press('shf_kind','p_wpn'))
  w=await shown();ok=await GJ("JSON.stringify(%s.filter(k=>mkGroup(k)!=='p_wpn'))"%rows)
  chk('Weapons shows only weapons',0<len(w)<n and not ok,ok)
  c=await G("+$('dBody').querySelector('button[data-act=\"shf_type\"][data-arg=\"laser\"] span').textContent")
  await press('shf_type','laser');l=await shown()
  chk('Type: Lasers shows as many as its button counted',len(l)==c and all('laser' in k for k in l),[c,l])
  await press('shf_grade','2');g=await shown()
  chk('Grade 2 narrows the lasers',0<len(g)<len(l) and all(k.endswith('_g2') for k in g),g)
  await press('shf_maker','bl');m=await shown()
  chk('Maker: Brightline leaves its grade 2 laser','mp_bl_laser_g2' in m and all('_bl_' in k for k in m),m)
  await shot('shelf_filtered.png')
  await G("(()=>{renderDock();renderDock();return 1})()");await K.wait(4000)
  chk('the picks hold through rebuilds and server updates',await shown()==m)
  chk('the server\'s shelf and the guest\'s copy are whole',await Hh("Object.keys(S.stations[%s].mkc).length"%J(bid))==n and await G("Object.keys(S.stations[S.player.sector].mkc).length")==n)
  await press('pbsdet','mp_bl_laser_g2')
  chk('Details still opens on a filtered row',await G("$('dBody').querySelectorAll('.mkvs').length>0"))
  await press('pbsdet','mp_bl_laser_g2')
  # buy every match: the list says nothing matches, the picks stay
  for id in m:
    await press('pbsbuy',id)
    for i in range(30):
      if id not in await shown():break
      await K.wait(400)
  n-=len(m)
  chk('Buy works on the filtered rows',await Hh("Object.values(S.stations[%s].mkc).filter(q=>q>0).length"%J(bid))==n)
  chk('with the last match sold the list says so',"matches these filters" in await G("$('dBody').textContent"))
  chk('Clear filters is there',await press('shf_clear'))
  chk('and shows the rest of the shelf',len(await shown())==n)
  await shot('shelf_filters.png')
  await press('shf_kind','p_shield');a=len(await shown());await press('shf_kind','p_shield')
  chk('a second click turns a pick off',0<a<n and len(await shown())==n,a)
  await press('shf_fits','1');f=await shown()
  bad=await GJ("JSON.stringify(%s.filter(k=>{const I=ITEMS[k],P=S.player;return (I.grade||1)>gradeCap(P)||(I.part&&!pbdFits(P,I.part))}))"%rows)
  chk('Fits my ship leaves out what the hull or the Rating can\'t take (%d of %d)'%(len(f),n),0<len(f)<n and not bad,bad)
pkit_run(body)
