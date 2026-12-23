# Dominion Arsenal on the galaxy server (Matt, 22 Dec 2026; src/persist/2021_arsenal.js): a guest docked at a Varkesh station pays
# 15% less for weapon parts and for rearming, the server charges what the screen shows, and other powers' prices are unchanged.
#   python3 tools/tests/persist_arsenal.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  # to Varkesh Hold: moved there on the server, then docked from the guest
  if await K.G("!!S.player.docked"):await K.undock()
  await K.Hh("(()=>{const P=%s,pid='clipid1';for(const f in P.stand)P.stand[f]=Math.max(P.stand[f],0);despawnRP(pid);P.docked=null;P.sector='vb';P.x=3000;P.y=300;P.z=0;delete MP.inp[pid];if(!WORLDS.vb)openWorld('vb');spawnRP(pid);netRoster();return 1})()"%H)
  await K.G("(()=>{if(S.player.sector!=='vb'||!W||W.sid!=='vb')devTeleport('vb');return 1})()");await K.wait(3500)
  if await K.dock()!='station':await K.wait(3000);await K.dock()
  own=await K.G("(dockCtx()||{}).owner");K.check('the guest is docked at a Varkesh station',own=='varkesh',own)
  # the guest's credits and a stocked weapon on the station's shelf, booked so the ledger stays exact
  await K.Hh("(()=>{devLedger(()=>{%s.credits+=200000;const R=S.stations[%s.sector];mkStock(R).pt_gun=(mkStock(R).pt_gun||0)+3});S.ledger0=ledger();return 1})()"%(H,H))
  await K.wait(3000)
  # prices, with and without the perk, for the same shelf at the same moment
  PR="""(()=>{const P=S.player,c=dockCtx(),k0=DAR.k,out={};for(const id of ['pt_gun','pt_msl','pt_torp','pt_cargo'])if(ITEMS[id]){DAR.k=1;const a=mBuy(c,id);DAR.k=k0;out[id]=[a,mBuy(c,id),mSell(c,id),mkGroup(id)]}return JSON.stringify(out)})()"""
  g=await GJ(PR);print('prices [plain, here, buys back at, group]:',g)
  for id,v in g.items():
    if v[3]=='p_wpn':
      K.check(id+' costs 15% less',abs(v[1]-v[0]*.85)<=1,v);K.check(id+' is bought back for no more than it sells for',v[2]<=v[1],v)
    else:K.check(id+' keeps its price',v[0]==v[1],v)
  oth=await GJ("(()=>{const o=Object.values(S.stations).find(R=>R.owner==='halcyon'),c={wallet:'halcyon',market:mkStock(o),owner:'halcyon',kind:'station'};const k=DAR.k;const b=mBuy(c,'pt_gun');DAR.k=1;const a=mBuy(c,'pt_gun');DAR.k=k;return JSON.stringify([a,b])})()")
  K.check('a Halcyon station\'s price is unchanged',oth[0]==oth[1],oth)
  # buying one: the server takes the price shown
  ST="JSON.stringify({cr:%s.credits,tr:S.econ.treasury.varkesh,st:((%s.gst||{}).ev||{}),n:(%s.cargo.pt_gun||0)+(%s.vault.pt_gun||0)})"%(H,H,H,H)
  a=await HJ(ST);want=await K.Hh("(()=>{let r;runAs('clipid1',()=>{r=mBuy(dockCtx(),'pt_gun')});return r})()")
  await K.G("(()=>{netSend({t:'act',act:'buy',arg:'pt_gun:1'});return 1})()");await K.wait(2500)
  b=await HJ(ST);print('bought',a['n'],'->',b['n'],'paid',a['cr']-b['cr'],'price',want)
  K.check('a gun bought on the server costs the lowered price',b['n']==a['n']+1 and abs(a['cr']-b['cr']-want)<=1,[a,b,want])
  K.check('the purchase counts for the storyline step',await K.Hh("stStepVal(%s,ACTS.find(a=>a.n===5).steps.find(s=>s[0]==='v_arsenal')).ok"%H))
  # rearming: empty the racks on the server, compare the quote and the charge
  await K.Hh("(()=>{%s.ammo=0;%s.rack=0;return 1})()"%(H,H));await K.wait(2500)
  q=await GJ("(()=>{const P=S.player,k0=DAR.k,b=rearmQuote(P);DAR.k=1;const a=rearmQuote(P);DAR.k=k0;return JSON.stringify({plain:a.cr,here:b.cr,tot:b.tot,n:b.ammo+'/'+b.rack,load:[LOAD.ammoCr,LOAD.mslCr,LOAD.torpCr]})})()")
  print('rearm quote:',q)
  K.check('rearming is quoted about 15% lower',q['plain']['ammo']>0 and abs(q['here']['ammo']-q['plain']['ammo']*.85)<=1 and (not q['plain']['rack'] or abs(q['here']['rack']/q['plain']['rack']-.84)<.015),q)
  K.check('the plain prices are back afterwards',q['load']==[.15,25,90],q['load'])
  c0=await HJ("JSON.stringify(%s.credits)"%H)
  await K.G("(()=>{netSend({t:'act',act:'rearm',arg:''});return 1})()");await K.wait(2500)
  c1=await HJ("JSON.stringify([%s.credits,%s.ammo,%s.rack,LOAD.mslCr])"%(H,H,H))
  print('rearm charged',c0-c1[0],'quoted',q['tot'],c1);K.check('the server charges what was quoted',c1[1]>0 and abs(c0-c1[0]-q['tot'])<=1 and c1[3]==25,[c0,c1,q['tot']])
  # the gunsmith on foot, and what the screens say
  v=await GJ("(()=>{const pl=vdPlaceK('st:'+S.player.sector);if(!pl)return 'null';const v=vdVendors(pl)[0],k=DAR.k,b=vdStock(pl,v);DAR.k=1;const a=vdStock(pl,v);DAR.k=k;return JSON.stringify(a.map((x,i)=>[x.key,x.price,b[i].price]))})()")
  print('gunsmith:',v)
  K.check('the gunsmith\'s weapons cost 15% less, the rest the same',bool(v) and any(x[0][:2]=='w:' for x in v) and all(abs(x[2]-x[1]*(.85 if x[0][:2]=='w:' else 1))<=1 for x in v),v)
  t=await K.G("(()=>{mkFilter='p_wpn';return mkHtml(dockCtx(),S.player).includes('Dominion Arsenal')+'|'+FACTIONS.varkesh.traitText+'|'+AL_PERK.varkesh.map(x=>x[0]).join()})()")
  print(t);K.check('the Market and the power\'s description say so',t.startswith('true') and 'Dominion Arsenal' in t.split('|')[1] and 'Arsenal' in t.split('|')[2],t)
if __name__=='__main__':pkit_run(body,gport='ew',gfac='varkesh')
