# A guest through the real galaxy server (pkit.py): Trade → Makers' shelf at your own base shows what each part does
# (src/persist/1913_pbdetail.js; Matt, 21 Dec 2026: "Need their details so i know what I'm buying when at my depots / stations")
#  - every row has a line under the name: kind and grade, the maker's traits, and for a system the change to the guest's own ship
#    against the system in that slot now (worked out on the guest's screen, the record put back as it was)
#  - a weapon or utility part says what is fitted of that kind, or that the hull can't fit it
#  - Details opens the full comparison under the row, pressing it again closes it; Buy still works beside it
#   python3 tools/tests/persist_pbdetail.py     (build the persistent copy first; DG_OUT=<dir> saves screenshots)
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
      await G("(()=>{for(const e of document.querySelectorAll('#lvlUp,.lvlup,#plvUp,.toast'))e.remove();return 1})()")
      el=await K.C.query_selector('#dock');await el.screenshot(path=os.path.join(OUT,name),timeout=60000)
    except Exception as e:print('  (no screenshot: %s)'%str(e)[:120],flush=True)
  sec=await G("S.player.sector")
  sid=await Hh("""(()=>{const L=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&PLANETS[id]&&!coOf(id)&&!DEF[id].home&&canBuildIn(id,'player'));
    return L.sort((a,b)=>HOP[%s][a]-HOP[%s][b])[0]})()"""%(J(sec),J(sec)))
  chk('a free system: %s'%sid,bool(sid),sid)
  await K.undock()
  chk('flew there',await K.goto(sid),await G("S.player.sector"))
  # the guest's Station, its shelf holding a shield emitter G2, a drive, a laser and a cargo hold G2 (four makers)
  ks=await HJ("""(()=>{const sid=%s;let R;const want=['sy_bl_shield_g2','sy_ewd_engine','mp_bl_laser','mp_ewd_cargo_g2'].filter(k=>ITEMS[k]);
    runAs('clipid1',()=>{const P=S.player;P.credits=Math.max(P.credits,200000);devLedger(()=>{R=depMake(P,sid,stationSite(sid),{},{fe:20});R.pst=1;R.mkc={};for(const k of want)inv.add(R.mkc,k,1)})});
    depEnt(R);return JSON.stringify({bid:R.sid,ks:want})})()"""%J(sid))
  chk('four shelf lines made',len(ks['ks'])==4,ks)
  await K.wait(3000)
  pos=await HJ("(()=>{const E=WORLDS[%s]&&WORLDS[%s].stationEnt;return JSON.stringify(E?{x:E.x+(E.st&&E.st.radius||200)+150,y:E.y,z:E.z}:null)})()"%(J(sid),J(sid)))
  await G("(()=>{const p=W.player;p.x=%s;p.y=%s;p.z=%s;p.vx=p.vy=p.vz=0;return 1})()"%(pos['x'],pos['y'],pos['z']));await K.wait(2500)
  await G("(()=>{const P=S.player;P.docked='station';netSend({t:'dock',d:'station'});openDock('home');return 1})()");await K.wait(4000)
  await G("(()=>{dockClick('tab','pbshelf');return 1})()");await K.wait(1500)
  before=await G("JSON.stringify([S.player.tiers,S.player.sysm||{}])")
  txt=await G("$('dBody').textContent")
  chk('the shelf lists all four',all(n in txt for n in ['Shield','Laser','laser','hold']),txt[:500])
  chk('a system says its kind and grade',"Shield Emitter system · grade 2" in txt,txt[:800])
  chk('a system shows the change to the guest\'s ship against what is in the slot now',"vs your Standard Shield Emitter" in txt and "Shields" in txt and "→" in txt,txt[:800])
  chk('a maker\'s traits are shown',"+12% shields" in txt and "−2% top speed" in txt,txt[:800])
  chk('a weapon part says what is fitted of that kind (or that the hull can\'t take it)',"fitted now:" in txt or "none fitted now" in txt or "can't fit it" in txt,txt[:900])
  after=await G("JSON.stringify([S.player.tiers,S.player.sysm||{}])")
  chk('working out the stats leaves the guest\'s record as it was',before==after,[before,after])
  # the numbers: the shield line matches the stats the guest would get
  sh=await GJ("""(()=>{const P=S.player,a=fitStats(P),b=pbdWith(P,'shield',2,'bl');return JSON.stringify({a:Math.round(a.sCap),b:Math.round(b.sCap),cap:Math.round(W.player.st.sCap)})})()""")
  chk('shields now %s (flying %s), with it %s'%(sh['a'],sh['cap'],sh['b']),sh['b']>sh['a'] and abs(sh['a']-sh['cap'])<=1 and ('%s → %s'%(f"{sh['a']:,}",f"{sh['b']:,}")) in txt,[sh,txt[:600]])
  await shot('pbdetail_rows.png')
  await G("(()=>{$('dBody').querySelector('button[data-act=\"pbsdet\"][data-arg=\"sy_bl_shield_g2\"]').click();return 1})()");await K.wait(1200)
  t2=await G("$('dBody').textContent")
  chk('Details opens the full comparison',"in place of your" in t2 and "Against a standard grade 1 system" in t2 and "Hide" in t2,t2[:1200])
  await G("(()=>{renderDock();renderDock();return 1})()");await K.wait(2500)
  t3=await G("$('dBody').textContent")
  chk('it stays open through the dock\'s rebuilds',"in place of your" in t3,t3[:300])
  await shot('pbdetail_open.png')
  await G("(()=>{$('dBody').querySelector('button[data-act=\"pbsdet\"][data-arg=\"sy_bl_shield_g2\"]').click();return 1})()");await K.wait(1000)
  t4=await G("$('dBody').textContent")
  chk('pressing it again closes it',"in place of your" not in t4,t4[:300])
  # Buy still works beside it
  b0=await Hh("(S.stations[%s].mkc||{}).mp_bl_laser||0"%J(ks['bid']))
  await G("(()=>{$('dBody').querySelector('button[data-act=\"pbsbuy\"][data-arg=\"mp_bl_laser\"]').click();return 1})()")
  for i in range(30):
    await K.wait(500);b1=await Hh("(S.stations[%s].mkc||{}).mp_bl_laser||0"%J(ks['bid']))
    if b1!=b0:break
  chk('Buy still works',b1==b0-1,[b0,b1])
pkit_run(body)
