# Runs one of the older two-page guest tests (their own setup, not mpkit) through the real galaxy server (pkit.py): the test's own
# setup of a host page and a faked link is skipped, the guest joins the server with the faction, hull and freeport the test asked
# for, and the rest of the test runs as written with ev(H, ...) going to the server's page. Most of these tests print what they see
# rather than assert it: compare the output with the same test run over the faked link.
#   python3 tools/tests/pkit_legacy.py mp_guest_play
import sys,os,re,textwrap,asyncio
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import pkit
name=sys.argv[1];path=os.path.join(os.path.dirname(os.path.abspath(__file__)),name+'.py')
src=open(path).read().split('\n')
m=next(i for i,l in enumerate(src) if l.startswith('async def main'))
L=next(i for i,l in enumerate(src) if i>m and 'mpLaunch(' in l and 'ev(C' in l)
a=re.search(r"mpLaunch\(([^)]*)\)",src[L]).group(1).replace("'",'').split(',')
fac,cls=a[0].strip(),a[1].strip();port=a[2].strip() if len(a)>2 else None
pre='\n'.join(src[:m])
end=max(i for i,l in enumerate(src) if 'await b.close()' in l)
body=src[L+1:end+1]
body[-1]=body[-1].replace('await b.close()','pass')
# a sleep after the launch on the same line
tail=src[L].split(';',1)[1] if ';await' in src[L] else ''
code='async def __body(K):\n  H=K.H;C=K.C;errs=K.errs;b=None\n  global ev\n'
code+='  G=lambda c:ev(C,c)\n  Hh=lambda c:ev(H,c)\n'
code+=textwrap.indent(textwrap.dedent('\n'.join(body)),'  ')+'\n'
sys.argv=[path,os.path.abspath(os.path.join(os.path.dirname(path),'..','..','test','index.html'))]
g={'__name__':'legacy'};exec(pre,g)
async def _ev(pg,c):
  if isinstance(pg,pkit.HostShim):return await pg.srv.ev(c)
  return await pg.evaluate("c=>__dg.ev(c)",c)
g['ev']=_ev
exec(code,g)
print(f'persist run of {name}: guest {fac} {cls} {port}',flush=True)
pkit.pkit_run(g['__body'],cls,fac,port if port and port!='None' else None)
