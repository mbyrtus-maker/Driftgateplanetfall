# The guest tests through the real galaxy server (the persistent test copy, test/index.html): the same Kit as mpkit.py, but the
# host is server/server.js running its own headless page, and the guest joins it the way a pilot does (a local matchmaking server,
# WebRTC over loopback, the server's pilot token). K.Hh(js) runs code in the server's page through the server's test hook
# (DG_TEST_EVAL). K.C2 / K.G2 is an optional second guest (pkit_run(..., two=True)) for guest-to-guest co-op.
#   DG_PERSIST=1 python3 tools/tests/mp_guest_trade.py      (mpkit.run hands over to this file)
# Build first: python3 tools/build.py && python3 tools/build.py --persist. Needs Node, Playwright for Node (NODE_PATH) and Python.
import asyncio,json,sys,os,base64,itertools,threading,http.server,socketserver,functools,time,tempfile,socket
from playwright.async_api import async_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
NODE_PATH=os.environ.get('NODE_PATH','/opt/node22/lib/node_modules')
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']
def _free():
  s=socket.socket();s.bind(('127.0.0.1',0));p=s.getsockname()[1];s.close();return p
class _Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
  # the browser asks for an icon the repository has none of: an empty answer, not a 404 in every test's error list
  def do_GET(s):
    if s.path.startswith('/favicon'):s.send_response(204);s.end_headers();return
    return super().do_GET()
class Srv:
  """server/server.js on test/index.html, with its stdin admin console and the test eval hook."""
  def __init__(s,code,sig,data):s.code=code;s.sig=sig;s.data=data;s.out=[];s.wait={};s.ids=itertools.count(1);s.p=None
  async def start(s):
    a=['server.js','--galaxy',s.code,'--game','test-local','--data',s.data,'--sig',f'ws://127.0.0.1:{s.sig}/','--mqtt','ws://127.0.0.1:9/','--ice','none']
    env=dict(os.environ,DG_ADMIN_STDIN='1',DG_TEST_EVAL='1',NODE_PATH=NODE_PATH)
    s.p=await asyncio.create_subprocess_exec('node',*a,cwd=os.path.join(ROOT,'server'),env=env,stdin=asyncio.subprocess.PIPE,stdout=asyncio.subprocess.PIPE,stderr=asyncio.subprocess.STDOUT)
    s.rd=asyncio.create_task(s._read())
  async def _read(s):
    while True:
      l=await s.p.stdout.readline()
      if not l:break
      l=l.decode('utf8','replace').rstrip('\n')
      if l.startswith('__evr '):
        _,i,b=l.split(' ',2);f=s.wait.pop(i,None)
        if f and not f.done():f.set_result(json.loads(base64.b64decode(b).decode('utf8')))
        continue
      s.out.append(l)
      if os.environ.get('DG_SRVLOG') or 'page error' in l or 'Hosting' in l or 'Pilots online' in l:print('  srv| '+l[:300],flush=True)
  def line(s,t):s.p.stdin.write((t+'\n').encode());
  async def ev(s,code,timeout=120):
    i=str(next(s.ids));f=asyncio.get_running_loop().create_future();s.wait[i]=f
    s.line('__ev '+i+' '+base64.b64encode(code.encode('utf8')).decode());await s.p.stdin.drain()
    o=await asyncio.wait_for(f,timeout)
    if 'e' in o:raise RuntimeError('host: '+o['e'])
    return o.get('r')
  async def waitfor(s,needle,secs):
    t=time.time()
    while time.time()-t<secs:
      if any(needle in l for l in s.out):return True
      await asyncio.sleep(.5)
    return False
  async def stop(s):
    if not s.p or s.p.returncode is not None:return
    try:s.p.send_signal(2);await asyncio.wait_for(s.p.wait(),40)
    except Exception:s.p.kill()
class HostShim:
  """K.H for tests written against two pages: only __dg.ev calls can reach the server's page."""
  def __init__(s,srv):s.srv=srv
  async def evaluate(s,fn,arg=None):
    if fn.replace(' ','') in ('c=>__dg.ev(c)',):return await s.srv.ev(arg)
    raise RuntimeError('the server page only takes __dg.ev calls in a persist run')
  async def wait_for_timeout(s,ms):await asyncio.sleep(ms/1000)
  def __getattr__(s,k):raise RuntimeError('K.H.'+k+' is not available on the galaxy server (persist run)')
async def _guest(b,K,name,pid,web,sig,code,fac,cls,port):
  ctx=await b.new_context(viewport={'width':1200,'height':800});pg=await ctx.new_page()
  pg.on('pageerror',lambda e:K.errs.append(name+': '+str(e.stack)[:500]))
  pg.on('console',lambda m:K.errs.append(name+' console: '+m.text[:400]) if m.type=='error' and not any(x in m.text for x in ('TUNNEL','fonts','favicon','ERR_CONNECTION_REFUSED','WebSocket','ERR_UNSAFE_PORT')) else None)
  await pg.goto(f'http://127.0.0.1:{web}/test/index.html?galaxy={code}&name={name}&pid={pid}&sig=ws://127.0.0.1:{sig}/&mqtt=ws://127.0.0.1:9/&ice=none',timeout=400000,wait_until='domcontentloaded')
  await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=400000)
  # the same Legend start mpkit gives its guest (a won galaxy, the interceptor last flown), put in the server's pilot record, which
  # is where a persistent galaxy takes a new pilot's Legend from
  pk=await pg.evaluate("c=>__dg.ev(c)",f"(()=>{{legGrant({json.dumps(name)},'halcyon',true,'interceptor',null);return JSON.stringify(legPack({json.dumps(name)}))}})()")
  await K.Hh(f"(()=>{{PERSIST.srv.rec[{json.dumps(pid)}]={{name:{json.dumps(name)},leg:{pk},first:Date.now()}};return 1}})()")
  await pg.evaluate("c=>__dg.ev(c)",f"(()=>{{selFac={json.dumps(fac)};auInit();auApply();MP.autoLaunch={{fac:{json.dumps(fac)},cls:{json.dumps(cls)},port:{json.dumps(port)}}};mpJoin();return 1}})()")
  return pg
async def _main(body,gcls,gfac,gport,two,Kit):
  K=Kit();K.persist=True
  code='pfg'+hex(int(time.time()*1000))[2:]
  sig=_free();data=tempfile.mkdtemp(prefix='pfguest-')
  sp=await asyncio.create_subprocess_exec('node',os.path.join(ROOT,'tools','tests','sigserver.js'),str(sig),stdout=asyncio.subprocess.DEVNULL,stderr=asyncio.subprocess.DEVNULL)
  httpd=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(_Q,directory=ROOT));web=httpd.server_address[1]
  threading.Thread(target=httpd.serve_forever,daemon=True).start()
  # PK_SAVE=<a server latest.json>: the server starts on that galaxy instead of a new one
  if os.environ.get('PK_SAVE'):
    import shutil;d=os.path.join(data,code.lower());os.makedirs(d,exist_ok=True);shutil.copyfile(os.environ['PK_SAVE'],os.path.join(d,'latest.json'))
    pj=os.path.join(os.path.dirname(os.environ['PK_SAVE']),'pilots.json')
    if os.path.exists(pj):shutil.copyfile(pj,os.path.join(d,'pilots.json'))
    # the server's own pilot is the save's: its pid goes in server-pid.txt (PK_SRVPID, else the save's first srv pilot)
    sp_=os.environ.get('PK_SRVPID') or next((k for k in json.load(open(os.environ['PK_SAVE']))['S'].get('pilots',{}) if k.startswith('srv')),'')
    if sp_:open(os.path.join(d,'server-pid.txt'),'w').write(sp_)
  srv=Srv(code,sig,data);K.srv=srv;await srv.start()
  K.H=HostShim(srv);K.Hh=srv.ev
  try:
    if not await srv.waitfor('Hosting “',300):raise RuntimeError('the server did not host:\n'+'\n'.join(srv.out[-20:]))
    # the server's page is the host from here on: a fixed ledger start for the test's own checks
    async with async_playwright() as p:
      b=await p.chromium.launch(args=ARGS,**({'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}))
      K.C=await _guest(b,K,'Clie','clipid1',web,sig,code,gfac,gcls,gport)
      ok=False
      for i in range(240):
        try:
          if await K.G("!!(running&&S&&S.player&&NET.cl&&MP.host&&S.player.pid==='clipid1')"):ok=True;break
        except Exception:pass
        await asyncio.sleep(.5)
      if not ok:raise RuntimeError('the guest did not join the server: '+str(await K.G("$('mpStat').textContent")))
      if two:
        K.C2=await _guest(b,K,'Clue','clipid2',web,sig,code,two.get('fac','halcyon'),two.get('cls','interceptor'),two.get('port','mw'))
        for i in range(240):
          if await K.C2.evaluate("c=>__dg.ev(c)","!!(running&&S&&S.player&&NET.cl&&S.player.pid==='clipid2')"):break
          await asyncio.sleep(.5)
      await K.wait(2500)
      # the test's ledger is measured from here (the server's galaxy has been running since it started)
      await K.Hh("(()=>{S.ledger0=ledger();return 1})()")
      print('guest joined the server:',await K.G("(()=>JSON.stringify({fac:S.player.faction,cls:S.player.cls,sector:S.player.sector,docked:S.player.docked,cr:S.player.credits}))()"),flush=True)
      try:await body(K)
      except Exception as e:
        import traceback;traceback.print_exc();K.fails.append('exception: '+str(e)[:300])
      led=await K.Hh(LED);K.check('ledger exact',led=='exact',led)
      E=[e for e in K.errs if 'favicon' not in e]
      SE=[l for l in srv.out if 'page error' in l and 'ERR_UNSAFE_PORT' not in l]
      K.check('no errors',not E and not SE,(E+SE)[:6])
      await b.close()
  except Exception as e:
    import traceback;traceback.print_exc();K.fails.append('setup: '+str(e)[:300])
  finally:
    await srv.stop();sp.kill();httpd.shutdown()
  print('FAILED: '+', '.join(K.fails) if K.fails else 'ALL OK',flush=True)
  sys.exit(1 if K.fails else 0)
LED="(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(1));return b.length?'DRIFT '+b:'exact'})()"
def pkit_run(body,gcls='interceptor',gfac='varkesh',gport='ew',two=None):
  from mpkit import Kit
  asyncio.run(_main(body,gcls,gfac,gport,two,Kit))
