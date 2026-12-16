# The Freeport Compact's deeds on the galaxy server (Matt, 16 Dec 2026: "Freeport compact needs a deed dude. Sometimes a depot
# and planet switch to compact and they should be purchasable slightly cheaper than the powers"). src/persist/1769_cmpdeeds.js.
# A rebel Depot is named for the Compact and has its own deed broker; the Compact's deeds and worlds cost 0.85 of a power's price;
# a guest buys a broken-away world at a freeport and the Compact Depot's deed at its own broker; a world under a power's base is
# not sold.   python3 tools/tests/persist_cmpdeeds.py     (build test/index.html first; CHROME=<path> for another browser)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  HP="S.pilots.clipid1"
  async def HJ(js):return json.loads(await K.Hh(js))
  g=json.loads(await K.G("JSON.stringify({sec:S.player.sector,docked:S.player.docked})"))
  # two power colonies away from the capitals, each in a system whose Depot is a power's: one system rebels to the Compact with
  # its world, the other's world breaks away under its power's Depot
  r=await HJ("""(()=>{runAs('clipid1',()=>{devLedger(()=>{coDefault(S.player);S.player.credits+=600000})});
    const fr=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&PLANETS[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&HOP[FAC_HOME('halcyon')][id]>=3).slice(0,3);
    if(fr.length<3)return JSON.stringify({err:'no free planet systems: '+fr});const C=[];
    devLedger(()=>{for(const sid of fr){makeStation(sid,'halcyon','depot',stationSite(sid),{});C.push(coMake('halcyon',sid,8,1,{}))}});
    const a=C[0],b=C.find(c=>c.sid!==a.sid),Ra=S.stations[a.sid],from=Ra.owner,os0=ovrStrain;ovrStrain=()=>0;let pPow;try{pPow=dlPrice(Ra)}finally{ovrStrain=os0};
    loyBreak(a);loyBreak(b);Ra.owner='neutral';Ra.rebel={from,T:S.T,fav:{}};sectorOwnerReset();
    const c3=C[2],R3=S.stations[c3.sid];R3.owner='neutral';R3.rebel={from:'halcyon',T:S.T,fav:{}};sectorOwnerReset();
    return JSON.stringify({c3:c3.id,c3sid:c3.sid,a:a.id,asid:a.sid,b:b.id,bsid:b.sid,bown:S.stations[b.sid].owner,pPow,pReb:dlPrice(Ra),fp:%s.sector,free:isFreeF(S.stations[%s.sector])})})()"""%(HP,HP))
  if 'err' in r:K.check('found colonies to break away',False,r);return
  K.check('the guest is docked at a freeport',r['free'] and g['docked'],{**r,**g})
  # renamed on the server's next pass (every 5 s of galaxy time; slower under load), then synced to the guest
  for i in range(30):
    nm=json.loads(await K.Hh(f"JSON.stringify([S.stations['{r['asid']}'].name,DEF['{r['asid']}'].name])"))
    if nm[0].startswith('Compact'):break
    await K.wait(1000)
  await K.wait(3000)
  K.check('a rebel Depot is named for the Compact',nm[0]=='Compact Depot · '+nm[1],nm)
  # a Depot that rebelled before this (an old save): its power's world goes over to the Compact, and its deed carries it
  j=await HJ(f"(()=>{{const c=coById({r['c3']}),R=S.stations['{r['c3sid']}'];return JSON.stringify({{o:c.owner,col:!!dlCol(R),name:c.name}})}})()")
  K.check("a rebel Depot's world goes over to the Compact and comes with its deed",j['o']=='neutral' and j['col'],j)
  # a Depot rebelling now takes its power's worlds with it
  j=await HJ("""(()=>{const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&PLANETS[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]);let R,c;
    devLedger(()=>{R=makeStation(sid,'varkesh','depot',stationSite(sid),{});c=coMake('varkesh',sid,8,1,{})});ovrRebel(R,'colonies');return JSON.stringify({o:c.owner,ro:R.owner,col:!!dlCol(R)})})()""")
  K.check('a Depot rebelling now takes its power\'s world to the Compact',j['o']=='neutral' and j['ro']=='neutral' and j['col'],j)
  gn=await K.G(f"S.stations['{r['asid']}'].name");K.check("and the guest's copy shows the name",gn==nm[0],gn)
  # the price: 0.85 of the power's (the world's worth moved to the Compact's price as well, so compare the deed on its own terms)
  K.check("the Compact's deed costs 0.85 of a power's",abs(r['pReb']-0.85*r['pPow'])<=200,{'power':r['pPow'],'compact':r['pReb']})
  # the guest's own screens: the freeport broker lists the Compact's worlds; a Compact Depot has its own broker
  fh=await K.G(f"(()=>{{LR={{R:S.stations['{r['fp']}'],site:DR_SITE,vdi:DL.vi}};const h=vdHtml(LR);LR=null;return h.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ')}})()")
  K.check("the freeport's broker lists the Compact's worlds","Compact worlds (15% under a power's price)" in fh and "Compact systems (15% under a power's price)" in fh,fh[:300])
  K.check('a world under a power\'s Depot is listed but not sold',"won't sell it from under their guns" in fh,'')
  vend=await K.G(f"vdVendors(vdPlaceK('st:{r['asid']}')).map(v=>v.kind).join(',')")
  K.check('a Compact Depot has a deed broker',('deed' in vend.split(',')),vend)
  dh=await K.G(f"(()=>{{LR={{R:S.stations['{r['asid']}'],site:DR_SITE,vdi:DL.vi}};const h=vdHtml(LR);LR=null;return h.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ')}})()")
  K.check("its broker sells this system's deed and its world","This system's deed" in dh and 'Compact worlds' in dh,dh[:400])
  # the guest buys the world under a power's Depot: refused
  m=await K.act('vdbuy',f"st:{r['fp']}|5|cd:{r['b']}",3000)
  K.check('the world under a power\'s Depot is refused',await K.Hh(f"coById({r['b']}).owner")=='neutral' and 'guns' in m,m)
  # the Compact Depot's own broker won't sell another system
  m=await K.act('vdbuy',f"st:{r['asid']}|5|pw:{r['fp']}",2500)
  K.check("a Compact Depot's broker sells only its own system",'only this system' in m,m)
  # the guest buys the Compact Depot's deed there, its world with it, from the guest's credits to the Compact
  c0=await K.Hh(HP+".credits");n0=await K.Hh("S.econ.treasury.neutral||0");pr=await K.Hh(f"dlPrice(S.stations['{r['asid']}'])")
  m=await K.act('vdbuy',f"st:{r['asid']}|5|pw:{r['asid']}",3000)
  c1=await K.Hh(HP+".credits");n1=await K.Hh("S.econ.treasury.neutral||0")
  own=await HJ(f"JSON.stringify({{R:S.stations['{r['asid']}'].owner+':'+S.stations['{r['asid']}'].pid,c:coById({r['a']}).owner+':'+coById({r['a']}).pid}})")
  K.check("the Compact Depot's deed: bought, its world with it",own['R']=='player:clipid1' and own['c']=='player:clipid1',{'msg':m,**own})
  K.check('the price went from the guest to the Compact',abs((c0-c1)-pr)<1 and (n1-n0)>=pr-1,{'paid':c0-c1,'price':pr,'compact':n1-n0})
  # the world under the power's Depot becomes sellable once the guest holds that base: hand it over and buy the world
  await K.Hh(f"(()=>{{const R=S.stations['{r['bsid']}'];dlGive(R,{HP},true);return 1}})()")
  # (the guest's colony from the deed pays its tax meanwhile, so the credits drift by a few cr)
  pr2=await K.Hh(f"cqPrice(coById({r['b']}))");c0=await K.Hh(HP+".credits")
  m=await K.act('vdbuy',f"st:{r['fp']}|5|cd:{r['b']}",3000);c1=await K.Hh(HP+".credits")
  ow=await K.Hh(f"coById({r['b']}).owner+':'+coById({r['b']}).pid")
  K.check("under the guest's own base, the Compact's world is sold at the freeport",ow=='player:clipid1' and abs((c0-c1)-pr2)<200,{'msg':m,'own':ow,'paid':c0-c1,'price':pr2})
  await K.ledger('after the Compact deeds')
pkit_run(body)
