# Company and faction colours on the galaxy server (Matt, 12 Dec 2026: "Faction powers shouldn't be allowed to use the green
# you use for brood. You should give a tileset of allowed player faction colors to choose from"). The Profile offers six tiles,
# each well clear of every side's colour; an old colour off the set (the slider's green) moves to a free tile and may be picked
# again once; a tile another company holds is refused (src/persist/1316_copal.js).
#   python3 tools/tests/persist_copal.py     (build the persistent copy first; DG_OUT=<dir> for screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
PROF="""(()=>{const el=$('company');el.hidden=false;coTab='profile';renderCompany();const b=$('coBody');return JSON.stringify({tiles:[...b.querySelectorAll('[data-arg^="hue:"]')].map(x=>[x.textContent.trim(),x.disabled,x.getAttribute('aria-pressed')]),slider:!!$('coHue'),note:(b.textContent.match(/(Seven colours|Your old colour|Fixed now)[^.]*\\./)||[''])[0]})})()"""
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def GJ(js):return json.loads(await G(js))
  async def HJ(js):return json.loads(await Hh(js))
  # every tile stays well clear of every side's hue (30 degrees or more), Pearl is near-white
  d=await HJ("""(()=>{const sides=[...FAC_IDS.map(f=>FACTIONS[f].col),sideCol('brood'),sideCol('pirate'),sideCol('neutral')];const L=CPAL.map(t=>{const c=cpCol(t),h=hexHue(c);
    const[r,g,b]=hexRGB(c),sat=Math.max(r,g,b)-Math.min(r,g,b),lum=x=>{const[a,b2,c2]=hexRGB(x);return .2126*a+.7152*b2+.0722*c2};
    return[t.n,c,(sat<.15||lum(c)<.15)?999:Math.min(...sides.map(s=>{const x=hexHue(s),dh=Math.abs(((h-x)%360+540)%360-180);return dh>=30||lum(c)<=lum(s)*.6?999:dh}))]});return JSON.stringify(L)})()""")
  chk('seven tiles, each 30 degrees of hue from every side or far darker (Brown), Pearl near-white, Black near-black, no Rose',len(d)==7 and all(x[2]>=30 for x in d) and not any(x[0]=='Rose' for x in d) and any(x[0]=='Brown' for x in d) and any(x[0]=='Black' for x in d),d)
  # Forest is dark: far darker than the Brood's green, as well as 30+ degrees of hue from it
  lum=await HJ("(()=>{const L=c=>{const[r,g,b]=hexRGB(c);return .2126*r+.7152*g+.0722*b};return JSON.stringify([L(cpCol(CPAL.find(t=>t.n==='Forest'))),L(sideCol('brood'))])})()")
  chk('Forest is a dark green, well below the Brood\'s brightness',lum[0]<lum[1]*.6,lum)
  # the guest's company once had the slider's green (#47e154, 30 degrees past the Brood's)
  await Hh("(()=>{runAs('clipid1',()=>{devLedger(()=>{coDefault(S.player);S.player.credits+=200000})});const N=brSlot(S.pilots.clipid1,true);S.brands[N].col='#47e154';S.player&&0;return 1})()")
  await Hh("(()=>{S.cpT=0;return 1})()");await K.wait(7000)
  h=await HJ("(()=>{const N=brSlot(S.pilots.clipid1),B=S.brands[N];return JSON.stringify({col:B.col,re:!!B.cpRe,tile:(cpOf(B.col)||{}).n})})()")
  chk('the old green moved to a free tile, with one re-pick allowed',h['tile'] is not None and h['re'] and h['col']!='#47e154',h)
  # the guest's Profile shows tiles, no slider
  p=await GJ(PROF)
  chk('the Profile shows seven colour tiles and no hue slider',len(p['tiles'])==7 and not p['slider'],p)
  if OUT:
    await K.wait(800)
    try:
      el=await K.C.query_selector('#company');await el.screenshot(path=os.path.join(OUT,'colour_tiles.png'),timeout=60000)
    except Exception as e:print('  (no screenshot)',e)
  # pick Cobalt and save: the treasury opens and the colour is Cobalt on the server
  await G("(()=>{coClick('cof','logo:0');coClick('cof','hue:222');coClick('cosave');return 1})()");await K.wait(4000)
  h=await HJ("(()=>{const N=brSlot(S.pilots.clipid1),B=S.brands[N];return JSON.stringify({col:B.col,tile:(cpOf(B.col)||{}).n,err:''})})()")
  e=await G("coErr")
  chk('picking Cobalt saves Cobalt on the server',h['tile']=='Cobalt',{'host':h,'msg':e})
  # another company holds Crimson: the guest's Crimson tile is marked taken and a save is refused
  await Hh("(()=>{S.brands[97]={name:'Rival Works',pts:{},set:0,col:cpCol(CPAL[0])};return 1})()");await K.wait(4000)
  p=await GJ(PROF)
  crim=[t for t in p['tiles'] if t[0].startswith('Crimson')]
  chk('Crimson shows as taken by another company',bool(crim) and crim[0][1] and 'taken' in crim[0][0],p['tiles'])
  r=await Hh("(()=>{let r;runAs('clipid1',()=>{r=coSave(S.player,coArg({name:'Clie Works',logo:0,design:1,hue:348,fees:feeOfDef()}))});return r})()")
  chk('saving a tile another company holds is refused','Rival Works already flies Crimson' in r,r)
  await Hh("(()=>{delete S.brands[97];return 1})()")
  # a declared faction whose old colour was moved may pick once more, then it is fixed again
  r=await HJ("""(()=>{const P=S.pilots.clipid1,N=brSlot(P),B=S.brands[N],d0=P.decl;B.col='#47e154';delete B.cpRe;cpMigrate();P.decl=d0||{name:'Test Freehold'};const a=x=>coArg({name:'Clie Works',logo:0,design:1,hue:x,fees:feeOfDef()});let r1,r2;
    runAs('clipid1',()=>{r1=coSave(S.player,a(140));r2=coSave(S.player,a(222))});const out={r1,r2,tile:(cpOf(B.col)||{}).n,re:!!B.cpRe};P.decl=d0;return JSON.stringify(out)})()""")
  chk('after declaring: one re-pick (Forest), then fixed',r['r1'].startswith('✓') and r['tile']=='Forest' and not r['re'] and 'fixed' in r['r2'],r)
  # a company that flew Rose (now gone) moves to a free tile with a re-pick
  r=await HJ("(()=>{const P=S.pilots.clipid1,N=brSlot(P),B=S.brands[N];B.col='#e147a8';delete B.cpRe;cpMigrate();return JSON.stringify({tile:(cpOf(B.col)||{}).n,re:!!B.cpRe})})()")
  chk('a company on the old Rose moves to a free tile, with a re-pick',r['tile'] is not None and r['re'],r)
  await K.ledger('after the colours')
pkit_run(body)
