# The cleaner flight HUD on the galaxy server (Matt, 23 Dec 2026; src/persist/2066_hudclean.js), as a guest: news folds and opens
# by key and by click and counts what came in, the ship's own messages show for a few seconds, the story box starts open and its
# key folds it, the ship readout is icons whose numbers match the ship, every hull's row draws, the keys can be moved, and the
# cockpit view shows icons too.
#   CHROME=... python3 tools/tests/persist_hudclean.py     (build the persistent copy first; DG_OUT=<folder> saves pictures)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
async def body(K):
  pg=K.C;G=K.G;Hh=K.Hh;check=K.check
  async def shot(n):
    if OUT:await pg.screenshot(path=os.path.join(OUT,n+'.png'))
  async def J(c):return json.loads(await G('JSON.stringify('+c+')'))
  vis="(i=>{const e=$(i);return!!(e&&e.getClientRects().length)})"
  await pg.set_viewport_size({'width':1600,'height':900});await pg.bring_to_front()
  await G("(undock(),1)");await K.wait(7000)
  news=lambda n:Hh("(()=>{for(let i=0;i<%d;i++)newsAdd({f:['halcyon','varkesh','ostrova'][i%%3],who:'Consul Test',msg:'A test declaration about the border and trade between the powers, number '+i+'.'},false);return 1})()"%n)
  # ---- news
  await news(2)
  for _ in range(24):
    if '2' in await G("$('hNwTab').textContent"):break
    await K.wait(500)
  r=await J(f"{{n:{vis}('hNews'),f:{vis}('hFeedL'),t:$('hNwTab').textContent,s:{vis}('hStory'),fold:sttFold()}}")
  check('news and recent start folded, the tab counts two new stories and names its key',not r['n'] and not r['f'] and r['t'].startswith('News') and r['t'][4:-1].isdigit() and int(r['t'][4:-1])>=2,r)
  check('the story box starts open and names its key',r['s'] and not r['fold'] and '[' in await G("$('hStory').textContent"),r);await shot('1_folded')
  await pg.keyboard.press('BracketRight');await K.wait(500)
  r=await J(f"{{n:{vis}('hNews'),f:{vis}('hFeedL'),t:$('hNwTab').textContent}}");check('] opens both and clears the count',r['n'] and r['f'] and r['t']=='News]',r);await shot('2_news_open')
  await G("(S.news=[],newsSig='',newsRender(),1)");check('an opened news box with nothing fresh shows the last stories',await G("!$('hNews').hidden&&$('hNews').querySelectorAll('.nwi').length>=2"))
  await pg.click('#hNwTab');await K.wait(400);check('a click folds it again',not await G(vis+"('hNews')"))
  await pg.click('#hNwTab');await K.wait(400);check('and a click opens it',await G(vis+"('hNews')"));await pg.click('#hNwTab')
  # ---- the ship's own messages
  await G("(feed('Hull patched by the test.','good'),feed('📦 Freeport request · an advert.'),1)");await K.wait(500)
  t=await G("$('hMsgs').textContent");check("the ship's own message shows, a job advert waits",'Hull patched' in t and 'advert' not in t,t)
  await K.wait(9500);t=await G("$('hMsgs').textContent");check('and is gone after a few seconds','Hull patched' not in t,t)
  # ---- the story
  await pg.keyboard.press('BracketLeft');await K.wait(400);a=await G("sttFold()&&$('hStory').classList.contains('fold')");await pg.keyboard.press('BracketLeft');await K.wait(400)
  check('[ folds the story and opens it again',a and not await G("sttFold()"))
  # ---- the readout
  r=await J(f"{{row:$('hIco').textContent,lab:[...document.querySelectorAll('#hIco [aria-label],#hWp [role=img]')].map(e=>e.getAttribute('aria-label')),fl:{vis}('hWpn'),cd:{vis}('hCds'),ammo:S.player.ammo,rack:S.player.rack+'/'+pRack(S.player),hold:Math.round(invMass(S.player.cargo))+'/'+W.player.st.cargo,bar:getComputedStyle($('bS')).fontSize,v:$('bS').querySelector('.v').textContent,sh:Math.round(W.player.shield)}}")
  check('icons with the right numbers in place of the words',f"Machine gun rounds {r['ammo']}, selected" in r['lab'] and 'Missiles '+r['rack']+', selected' in r['lab'] and 'Hold, tonnes '+r['hold'] in r['lab'] and not r['fl'] and not r['cd'] and r['bar']=='0px' and 'ready' not in r['row'],r)
  check('the hold chip is off the left edge',await G("[...$('hML').children].filter(e=>/^Hold/.test(e.textContent)).every(e=>!e.getClientRects().length)"))
  # low and reloading
  r=await J("(()=>{const P=S.player,a=P.ammo,k=P.rack;P.ammo=20;P.rack=0;hudUpdate();const h=hcParts().wp;P.ammo=a;P.rack=k;return h})()")
  check('few rounds and an empty rack read red, with a reload bar and seconds','hwt on bad" role="img" aria-label="Machine gun rounds 20, selected"' in r and 'aria-label="Missiles 0/' in r and '<s>' in r and '</small>' in r,r)
  # every hull draws a row, with nothing thrown and no leftover words
  r=await J("(()=>{const P=S.player,c0=P.cls,out={};for(const k of Object.keys(CLASSES)){if(!FAC(P.faction).hulls[k])continue;P.cls=k;try{hudUpdate();const q=hcParts();out[k]=(q.wp+' | '+q.row).replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ').trim()}catch(e){out[k]='ERR '+e.message}}P.cls=c0;hudUpdate();return out})()")
  print(r);check('every hull draws a row',len(r)>10 and not any(v.startswith('ERR') or 'undefined' in v or 'NaN' in v for v in r.values()),r)
  w=lambda k:r[k].split(' | ')[0]
  check("a Bombard's cannon and a Vesper's railgun sit alone under Guns, a Lodestar's beam under Missiles",w('bombard').startswith('Guns') and 'Missiles' not in w('bombard') and '1200' not in w('vesper') and 'Missiles' in w('lodestar'),[w('bombard'),w('vesper'),w('lodestar')])
  # ---- a target, and the cockpit
  await G("(targetAhead(),W.tgt||cycleTarget(1),1)");await K.wait(600);await shot('3_target')
  await G("(W.tgt={kind:'ship',ref:W.ents.find(e=>e.type==='ship'&&!e.isPlayer&&e.alive)},1)");await K.wait(300);await shot('3b_ship_target')
  await pg.keyboard.press('v');await K.wait(2500);await shot('4_cockpit')
  check('the cockpit dash still reads the ship',await G("ckDashOn()&&!!CK.D&&/ROUNDS/.test(CK.D.wpn)&&CK.D.cds.length>1&&CK.D.news===''"),await G("JSON.stringify(CK.D&&[CK.D.wpn,CK.D.cds,CK.D.news])"))
  await pg.keyboard.press('v');await K.wait(500)
  # ---- keys: moved in the manual, and quiet while typing or docked
  await G("(KEYB.hudnews='Comma',keySave(),1)");await pg.keyboard.press('BracketRight');await K.wait(300);a=await G(vis+"('hNews')");await pg.keyboard.press('Comma');await K.wait(300);b=await G(vis+"('hNews')")
  check('the news key can be moved',not a and b and ',' in await G("$('hNwTab').textContent"),[a,b]);await pg.keyboard.press('Comma');await G("(delete KEYB.hudnews,keySave(),1)")
  # ---- a corvette
  print('corvette',await Hh("runAs('clipid1',()=>devCvMe('varkesh',['payload','weapons',null]))"));await K.wait(3000)
  if await G("!!S.player.docked"):await G("(undock(),1)");await K.wait(4000)
  await pg.keyboard.press('Digit2');await K.wait(1500);await shot('5_corvette')
  r=await J("{sel:mslSel(S.player),x:[...document.querySelectorAll('#hWp .hwb:nth-child(2) .on')].map(e=>e.getAttribute('aria-label')),row:[...document.querySelectorAll('#hWp [role=img]')].map(e=>e.getAttribute('aria-label'))}")
  check('a corvette marks the launcher picked on key 2',r['sel']=='swarm' and len(r['x'])==1 and r['x'][0].startswith('Swarm'),r)
  # ---- the two weapon boxes: key 1 and key 2 move the lit tile round every weapon aboard and back
  lit=lambda n:J("(()=>{const b=document.querySelectorAll('#hWp .hwb')["+str(n)+"];return{on:[...b.querySelectorAll('.on')].map(e=>e.getAttribute('aria-label').replace(/ .*/,'')),n:b.querySelectorAll('.hwt').length,h:b.querySelector('em').textContent}})()")
  for box,key,name,num in((0,'Digit1','Guns',2),(1,'Digit2','Missiles',3)):
    a=await lit(box);seen=[a['on'][0]]
    for _ in range(num):await pg.keyboard.press(key);await K.wait(450);seen.append((await lit(box))['on'][0])
    check(f'{name}: a box with its key; the key lights each weapon in turn',a['n']==num and a['h']==f'{name} {key[-1]}' and len(set(seen))==num and seen[0]==seen[-1],[a,seen])
  await shot('5b_boxes')
  # ---- the Rating shares the Pilot level's line, and the Brood's count is gone (its warnings stay)
  r=await J("(()=>{const a=$('hPxLv').querySelector('.pl').getBoundingClientRect(),b=$('hPxLv').querySelector('.cr').getBoundingClientRect(),n=$('hSec').getBoundingClientRect();return[a.top,b.top,a.right,b.left,b.bottom,n.top]})()")
  check('the Rating is on the Pilot level line',abs(r[0]-r[1])<1 and abs(r[2]-r[3])<1.5,r)
  r=await J("(()=>{const o=controlCounts;let a;controlCounts=function(){return{...o(),brood:6}};try{hudUpdate();a=$('hChips').textContent;HUC.on=false;hudUpdate();const b=$('hChips').textContent;HUC.on=true;hudUpdate();return[a,b]}finally{controlCounts=o;HUC.on=true}})()")
  check("the Brood's count of systems is off the HUD",'Brood 6/' not in r[0] and 'Brood 6/' in r[1],r)
  await pg.set_viewport_size({'width':1180,'height':700});await K.wait(1200);await shot('6_small_window');check('the top buttons keep their icons in a small window',await G("getComputedStyle($('bQuit'),'::before').content!=='none'"))
  r=await J("(()=>{const a=$('hBL').getBoundingClientRect(),b=$('hBR').getBoundingClientRect(),s=$('hStory').getBoundingClientRect();return[a.right,b.left,s.bottom,a.top]})()");check('in a small window the readout clears the Command box',r[0]<=r[1],r)
  await G("(hcSet(false),1)");await K.wait(400);check('hcSet(false) brings the old readout back',await G(vis+"('hCds')&&"+vis+"('hFeedL')"));await G("(hcSet(true),1)")
  check('the server page draws none of it',await Hh("!HUC.on&&!document.body.classList.contains('hc')"))
pkit_run(body)
