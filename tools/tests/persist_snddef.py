# The sound settings a new pilot starts with (Matt, 23 Dec 2026; src/persist/2036_snddef.js), on the real galaxy server: effects
# 100%, music on at 5%, boarding music on, graphics High, sound quality Full. A choice a pilot saved is kept; the server stays silent.
#   python3 tools/tests/persist_snddef.py     (build the persistent copy first; DG_OUT=<folder> saves a picture of the panel)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
ST="JSON.stringify({sfx:$('sfxOn').checked,sv:+$('sfxVol').value,mus:$('musOn').checked,mv:+$('musVol').value,bm:$('bmusOn').checked,g:$('gfxQ').value,q:$('sndQ').value,on:AU.on,full:SNDQ.full,rgx:RGX.q})"
WANT={'sfx':True,'sv':100,'mus':True,'mv':5,'bm':True,'g':'high','q':'full','full':True,'rgx':'high'}
async def body(K):
  await K.G("(sndPanel(true),1)");r=json.loads(await K.G(ST))
  K.check('a new pilot starts on the new settings',all(r[k]==v for k,v in WANT.items()) and r['on']['music'] is True and r['on']['mvol']==5,r)
  if os.environ.get('DG_OUT'):await K.C.locator('#sndPop').screenshot(path=os.path.join(os.environ['DG_OUT'],'sound_defaults.png'))
  await K.G("(sndPanel(false),1)")
  # before the browser allows sound no track is asked to play, so none is marked failed
  r=json.loads(await K.G("""(()=>{const el=MZ.el,bad=MZ.bad,ok=auOK;MZ.el={};MZ.bad={};auOK=()=>false;try{musRecTick(.1);const a=Object.keys(MZ.el).length;auOK=()=>true;musRecTick(.1);
    const b=Object.keys(MZ.el).length;for(const k in MZ.el)MZ.el[k].pause();return JSON.stringify({a,b})}finally{auOK=ok;MZ.el=el;MZ.bad=bad}})()"""))
  K.check('no track starts until sound is allowed, then one does',r=={'a':0,'b':1},r)
  await K.C.mouse.click(600,400);await K.wait(9000)
  r=json.loads(await K.G("JSON.stringify({ok:auOK(),k:musKey(),bad:MZ.bad,t:SNDQ.tone&&Math.round(SNDQ.tone.frequency.value),el:Object.entries(MZ.el).map(([k,a])=>[k,!a.paused,+a.volume.toFixed(3)])})"))
  K.check('after a click the music plays at 5% and the Full mix is open',r['ok'] and not r['bad'] and any(p and .03<v<=.05 for _,p,v in r['el']) and r['t']>5000,r)
  h=json.loads(await K.Hh("JSON.stringify({srv:RGX.srv,m:AU.on.music,f:SNDQ.full,g:RGX.q,el:Object.keys(MZ.el).length})"))
  K.check("the server's own page keeps music off, Classic and Low",h=={'srv':True,'m':False,'f':False,'g':'low','el':0},h)
  # saved choices win: a second page of the same browser
  for name,js,want in(('a pilot with saved settings keeps them',"localStorage.setItem('dgpftest.audio2',JSON.stringify({sfx:true,music:false,mvol:35,mv2:1,svol:60,bmus:false}));localStorage.setItem('dgpftest.sndq','classic');localStorage.setItem('dgpftest.gfxq','low')",{'sfx':True,'sv':60,'mus':False,'mv':35,'bm':False,'g':'low','q':'classic'}),
    ('a browser with nothing saved gets the new settings again',"for(const k of ['audio2','sndq','gfxq'])localStorage.removeItem('dgpftest.'+k)",WANT)):
    await K.C.evaluate("()=>{"+js+"}");pg=await K.C.context.new_page();await pg.goto(K.C.url.split('?')[0],wait_until='domcontentloaded')
    await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=400000);r=json.loads(await pg.evaluate("c=>__dg.ev(c)","(sndSync(),"+ST+")"));await pg.close()
    K.check(name,all(r[k]==v for k,v in want.items()),r)
pkit_run(body)
