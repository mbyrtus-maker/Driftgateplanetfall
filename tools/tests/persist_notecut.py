# The menus without their how-it-works text (Matt, 24 Dec 2026; src/persist/2090_notecut.js), through the real galaxy server.
#   python3 tools/tests/persist_notecut.py     (build the persistent copy first; SHOTS=/some/dir saves before and after pictures)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SHOTS=os.environ.get('SHOTS')
SHOW="(sel)=>{const R=document.querySelector(sel);return R&&!R.hidden?R.innerText.replace(/\\s+/g,' '):''}"
async def body(K):
  chk=K.check
  async def txt(sel):return await K.C.evaluate(SHOW,sel)
  async def shot(n,sel):
    if SHOTS:os.makedirs(SHOTS,exist_ok=True);await K.C.locator(sel).screenshot(path=os.path.join(SHOTS,n+'.png'),timeout=60000)
  # one screen drawn as it was, then as it is now: what must go, what must stay
  async def screen(name,sel,draw,gone,keep):
    await K.G("(()=>{NC.on=false;%s;return 1})()"%draw);await K.wait(300);b=await txt(sel);await shot(name+'_before',sel)
    nb=await K.C.evaluate("s=>document.querySelectorAll(s+' button').length",sel)
    await K.G("(()=>{NC.on=true;%s;return 1})()"%draw);await K.wait(300);a=await txt(sel);await shot(name+'_after',sel)
    na=await K.C.evaluate("s=>document.querySelectorAll(s+' button').length",sel)
    for g in gone:chk(f'{name}: "{g[:34]}" was there and is gone',g.lower() in b.lower() and g.lower() not in a.lower(),[g.lower() in b.lower(),a[:300]])
    for k in keep:chk(f'{name}: "{k[:34]}" stays',k.lower() in a.lower(),a[:400])
    chk(f'{name}: every button is still there',nb==na and nb>0,[nb,na])
  await K.C.set_viewport_size({'width':1400,'height':900})
  await K.G("(()=>{const s=document.createElement('style');s.textContent='#pxCele{display:none!important}';document.head.appendChild(s);return 1})()")
  tab=lambda t:"$('company').hidden=true;dockClick('tab',%s)"%json.dumps(t)
  await screen('trade','#dBody',"dockTab='trade';renderDock()",['Prices are live where','Faction traders fly the same gaps'],['Hold free now'])
  await screen('pilot','#dBody',tab('pilot'),['Each Pilot level grants one token'],['XP to level 2'])
  await screen('map','#map',"$('map').hidden=true;toggleMap()",['a Gas Extractor or Mining Bay drones draw them'],['you are here'])
  chk('map: the line under its title is gone','Jumpgate network' not in await txt('#map'),'')
  await K.G("(()=>{$('map').hidden=true;openDock('home');return 1})()")
  # a company with a Station it is told about by the server
  sid=await K.Hh("""(()=>{const P=S.pilots.clipid1;runAs('clipid1',()=>devLedger(()=>{P.credits+=400000}));
    for(const h of [200,230,260,290,320,170,140,110,80,50,20,350]){runAs('clipid1',()=>coSave(S.player,'name=Clie%20Haulage;logo=0;design=1;hue='+h));if(coFunded(P))break}
    const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]);
    devLedger(()=>{const R=runAs('clipid1',()=>depMake(P,sid,stationSite(sid),{},{}));R.pst=1;R.bld=['yard'];R.name=DEF[sid].name+' Station';Object.assign(devOf(R),{life:2,store:1});applyDev(R);inv.addAll(R.stock,{plate:300,coil:60});R.grace=S.T+3600});return sid})()""")
  for i in range(40):
    if await K.G("!!(S.stations['%s']&&S.stations['%s'].pst&&coFunded(S.player))"%(sid,sid)):break
    await K.wait(500)
  hold=lambda v:"$('company').hidden=false;coSec='holdings';coSel='D:%s';coHSub='%s';renderCompany()"%(sid,v)
  await screen('build','#coBody',hold('modules'),['its level comes from its buildings','Every module stands beside the station','Crews repair damage','A declared faction may keep'],["Capital ships are a declared faction's right",'of ore a minute','Alloy Plate'])
  await screen('crews','#coBody',hold('crews'),['The hull is paid from your credits','each crew also burns'],['berths','cr an hour'])
  await screen('shares','#coBody',"$('company').hidden=false;coSec='products';renderCompany()",['Every maker in the galaxy has','Set an amount of your credits'],['cr'])
  await screen('ai','#coBody',"$('company').hidden=false;coSec='ai';renderCompany()",['Your overseer runs'],['Appoint'])
  # the timed redraws never bring a line back, and the menus still answer
  await K.G("(()=>{"+hold('modules')+";window.__seen=0;const f=()=>{if(/Every module stands/.test($('coBody').innerText))__seen++;if(!window.__stop)requestAnimationFrame(f)};requestAnimationFrame(f);return 1})()")
  await K.wait(4000);chk('nothing flashes back through 4 s of redraws',await K.G("(()=>{window.__stop=1;return __seen})()")==0,'')
  s0=await K.Hh("devOf(S.stations['%s']).store"%sid)
  chk('the cut costs under 3 ms a redraw',float(await K.G("(()=>{const B=$('coBody');ncRun(B);const t=performance.now();for(let i=0;i<50;i++)ncRun(B);return (performance.now()-t)/50})()"))<3,'')
  # bringing one back: its line taken off the list
  await K.G("(()=>{NC.L=NC.L.filter(p=>!p.s.startsWith('Every module stands'));NC.seen.clear();renderCompany();return 1})()");await K.wait(400);a=await txt('#coBody')
  chk('a line taken off the list comes back, alone','Every module stands' in a and 'Crews repair damage' not in a,a[:300])
  chk('Help is whole',await K.G("[...$('help').querySelectorAll('*')].every(e=>e.style.display!=='none')&&$('help').textContent.length>2000"),'')
  chk('Training is left whole',await K.G("(()=>{const d=document.createElement('div');d.innerHTML='<p class=\"note\">Prices are live where you are docked, where it says.</p>';const t=S.training;try{S.training=1;ncRun(d);const w=d.textContent.length;S.training=t;ncRun(d);return w>20&&!d.textContent}finally{S.training=t}})()"),'')
pkit_run(body)
