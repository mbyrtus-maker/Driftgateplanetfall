# Two real pilots (Smaggler and GMan by default) on a copy of the galaxy server's save, through server/server.js: each guest joins
# with its own pilot id and token from pilots.json. RS_SAVE=<folder with latest.json and pilots.json> (RS_CODE: the galaxy code).
import asyncio,json,os,sys,time,tempfile,shutil,threading,socketserver,functools
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import Srv,_Q,_free,ARGS,ROOT
from playwright.async_api import async_playwright
SAVE=os.environ.get('RS_SAVE','').rstrip('/')+'/'  # a copy of the server's data-test/<galaxy>/ folder (latest.json, pilots.json)
PIL=json.load(open(SAVE+'pilots.json'))
SM='6xzrgs6d9ybe';GM='dt8wnghstbeb'
class K:pass
async def join(b,k,name,pid,web,sig,code):
  ctx=await b.new_context(viewport={'width':1280,'height':800});pg=await ctx.new_page()
  pg.on('pageerror',lambda e:k.errs.append(name+': '+str(e.stack)[:400]))
  pg.on('console',lambda m:k.errs.append(name+' console: '+m.text[:300]) if m.type=='error' and not any(x in m.text for x in ('TUNNEL','fonts','favicon','ERR_CONNECTION_REFUSED','WebSocket','ERR_UNSAFE_PORT')) else None)
  url=f'http://127.0.0.1:{web}/test/index.html?galaxy={code}&name={name}&pid={pid}&sig=ws://127.0.0.1:{sig}/&mqtt=ws://127.0.0.1:9/&ice=none'
  await pg.goto(url,timeout=400000,wait_until='domcontentloaded')
  await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=400000)
  await pg.evaluate("c=>__dg.ev(c)",f"(()=>{{localStorage.setItem(SAVE_KEY.split('.')[0]+'.tok.'+mpSlug({json.dumps(code)}),{json.dumps(PIL['tok'][pid])});localStorage.setItem(SAVE_KEY.split('.')[0]+'.pid',{json.dumps(pid)});mpJoin();return 1}})()")
  for i in range(300):
    try:
      if await pg.evaluate("c=>__dg.ev(c)",f"!!(running&&S&&S.player&&NET.cl&&S.player.pid==={json.dumps(pid)})"):return pg
    except Exception:pass
    await asyncio.sleep(.5)
  raise RuntimeError(name+' did not join: '+str(await pg.evaluate("c=>__dg.ev(c)","$('mpStat').textContent+' | '+document.body.innerText.slice(0,300)")))
async def run(body):
  k=K();k.errs=[];k.fails=[];k.passes=[]
  def check(n,c,d=''):
    (k.passes if c else k.fails).append(n);print(('PASS ' if c else 'FAIL ')+n+('' if c else '  :: '+str(d)[:900]),flush=True)
  k.check=check
  code=os.environ.get('RS_CODE','pftest-yjhzjbhd2c')
  sig=_free();data=tempfile.mkdtemp(prefix='gms-')
  import re;d=os.path.join(data,re.sub('[^a-z0-9]','',code.lower())[:24]);os.makedirs(d)
  # the slug the server uses
  shutil.copyfile(SAVE+'latest.json',os.path.join(d,'latest.json'));shutil.copyfile(SAVE+'pilots.json',os.path.join(d,'pilots.json'))
  sp=await asyncio.create_subprocess_exec('node',os.path.join(ROOT,'tools','tests','sigserver.js'),str(sig),stdout=asyncio.subprocess.DEVNULL,stderr=asyncio.subprocess.DEVNULL)
  httpd=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(_Q,directory=ROOT));web=httpd.server_address[1]
  threading.Thread(target=httpd.serve_forever,daemon=True).start()
  srv=Srv(code,sig,data);k.srv=srv;await srv.start();k.H=srv.ev
  try:
    if not await srv.waitfor('Hosting “',400):raise RuntimeError('no host:\n'+'\n'.join(srv.out[-30:]))
    print('\n'.join(l for l in srv.out if 'Continuing' in l or 'pilot records' in l or 'No backup' in l))
    async with async_playwright() as p:
      b=await p.chromium.launch(args=ARGS,**({'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}))
      k.A=await join(b,k,'Smaggler',SM,web,sig,code)
      k.B=await join(b,k,'GMan',GM,web,sig,code)
      k.a=lambda js:k.A.evaluate("c=>__dg.ev(c)",js);k.b=lambda js:k.B.evaluate("c=>__dg.ev(c)",js)
      k.wait=lambda ms:asyncio.sleep(ms/1000)
      await asyncio.sleep(3)
      try:await body(k)
      except Exception as e:
        import traceback;traceback.print_exc();k.fails.append('exception '+str(e)[:300])
      SE=[l for l in srv.out if 'page error' in l and 'ERR_UNSAFE_PORT' not in l]
      check('no page errors',not k.errs and not SE,(k.errs+SE)[:10])
      await b.close()
  finally:
    await srv.stop();sp.kill();httpd.shutdown()
  print('FAILED: '+' | '.join(k.fails) if k.fails else 'ALL OK')
