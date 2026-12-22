# join src/ into index.html (see tools/srcfiles.py); --check only compares
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from srcfiles import *
names=[l.strip() for l in open(ORDER) if l.strip()]
# --persist: the persistent-galaxy test copy (PLANETFALL_DESIGN.md, "Building the persistent galaxy: the test copy"). Every live
# file, then src/persist/ORDER.txt's files before the closing script (17_main.js stays last), built into test/index.html with the
# game's identity renamed in the output only. The live index.html is never touched by a --persist build.
PERSIST='--persist' in sys.argv
if PERSIST:
  pn=['persist/'+l.strip() for l in open(os.path.join(SRC,'persist','ORDER.txt')) if l.strip()]
  k=names.index('js/17_main.js');names=names[:k]+pn+names[k:]
  # src/persist/EARLY.txt: persist files that must run before the galaxy's tables are built from the map (the Bloom heartland adds
  # systems to SECTOR_DEFS), placed right after js/02_state.js
  ep=os.path.join(SRC,'persist','EARLY.txt')
  if os.path.exists(ep):
    en=['persist/'+l.strip() for l in open(ep) if l.strip()];k=names.index('js/02_state.js')+1;names=names[:k]+en+names[k:]
  INDEX=os.path.join(ROOT,'test','index.html');os.makedirs(os.path.dirname(INDEX),exist_ok=True)
parts=[(n,open(os.path.normpath(os.path.join(SRC,n)),encoding='utf-8',newline='').read().split('\n')) for n in names]
text=join_parts(parts)
if PERSIST:
  import hashlib
  text=text.replace("'__PERSIST_BUILD__'","'"+hashlib.sha1(text.encode()).hexdigest()[:10]+"'")
  # src/persist/CONST.txt: const numbers of the shared code that only the persistent build changes (old => new, each found once)
  cp=os.path.join(SRC,'persist','CONST.txt')
  for l in (open(cp,encoding='utf-8') if os.path.exists(cp) else []):
    if not l.strip() or l.startswith('#'):continue
    x,y=l.strip().split(' => ')
    assert text.count(x)==1,'persist build: CONST.txt text not found exactly once: '+x
    text=text.replace(x,y)
  for a,b in [('dgplanetfall','dgpftest'),('<title>Driftgate: Planetfall</title>','<title>Driftgate: Planetfall (persistent test)</title>'),
              ('<h1>Driftgate: Planetfall</h1>','<h1>Driftgate: Planetfall <small>persistent test</small></h1>'),
              ("'https://mbyrtus-maker.github.io/Driftgateplanetfall/'","'https://mbyrtus-maker.github.io/Driftgateplanetfall/test/'"),
              ("'music/","'../music/")]:
    assert a in text,'persist build: nothing to rename for '+a
    text=text.replace(a,b)
# two function declarations with one name: the later silently replaces the earlier everywhere (the game is one script).
# Refuse to build or pass the check until one is renamed.
import re,collections
_seen=collections.defaultdict(list)
for n,lines in parts:
  if n.endswith('.js'):
    for m in re.finditer(r'(?:^|[;{}\s])function\s+([A-Za-z_$][\w$]*)\s*\(','\n'.join(lines)):_seen[m.group(1)].append(n)
_dup={k:v for k,v in _seen.items() if len(v)>1}
if _dup:print('duplicate function names (rename one):',_dup);sys.exit(2)
# code hidden behind a line comment: a '// ...' comment added in the middle of a packed line swallows the rest of that line
_hid=re.compile(r'(?:^|[;{}\)\]])\s+//[^\n]*?(?:;\s*(?:const|let|if|for|return|function)\b|\)\{|=>\{)')
_bad=[(n,i+1,l.strip()[:120]) for n,lines in parts if n.endswith('.js') for i,l in enumerate(lines) if _hid.search(l) and 'http' not in l]
if _bad:print('code after a // comment on the same line (it would never run):');[print('  ',*b) for b in _bad];sys.exit(3)
# the eight functions that take registered layers (fork plan phase 4): a wrapper that reassigns one would sit outside every
# layer registered after it, out of load order. Refuse it and say how to add a layer instead.
_HK={'dockAction':'DOCK_ACT','strategicTick':'TICK_H','ledger':'LEDGER_H','worldUpdate':'WORLD_H','jobsList':'JOBS_H','dockClick':'DOCKCLICK_H','hudUpdate':'HUD_H','renderDock':'RDOCK_H'}
_rw=re.compile(r'(?<![\w.$])('+'|'.join(_HK)+r')\s*=\s*(?:async\s+)?function')
_bad=[(n,i+1,m.group(1)) for n,lines in parts if n.endswith('.js') for i,l in enumerate(lines) for m in _rw.finditer(l)]
if _bad:
  print('these functions take registered layers: write H.on(acts|null,o=>function(...){...},file) instead of reassigning (CLAUDE.md):')
  [print('  ',n,i,f,'->',_HK[f]+'.on(...)') for n,i,f in _bad];sys.exit(4)
cur=open(INDEX,encoding='utf-8',newline='').read() if os.path.exists(INDEX) else ''
if '--check' in sys.argv:
  if text==cur:print('src/ and index.html match');sys.exit(0)
  print('src/ and index.html differ: run tools/build.py (if you edited src/) or tools/split.py (if you edited index.html)');sys.exit(1)
if PERSIST:
  # the live page must still be exactly what src/ builds without the persist files
  import subprocess
  if subprocess.run([sys.executable,os.path.abspath(__file__),'--check'],capture_output=True).returncode:
    print('persist build: the live index.html does not match src/ (run tools/build.py first)');sys.exit(5)
OUTN=os.path.relpath(INDEX,ROOT)
if text!=cur:open(INDEX,'w',encoding='utf-8',newline='').write(text);print(f'built {OUTN} from {len(names)} files')
else:print(OUTN+' already up to date')
