# World roles rebalanced (Matt, 13 Dec 2026; src/persist/1538_colroles.js), on the galaxy server with a guest:
#  - every world type offers two roles (Refinery and Haven on gas); Forge is rock only; Trade is the Smugglers' Haven and
#    Mercantile the Bazaar world
#  - a Forge on ice and a Haven on an ocean world move to the Bazaar once, with no retooling time and a free change
#  - Forge no longer speeds base crews' mining; the Bazaar no longer multiplies tax
#  - Lab: maker parts at a Market near the guest's Lab world cost 15% less, on the server and on the guest's screen; ledger exact
#  - Bazaar: a guest selling at its market pad gets more, buys with no fee, and the owner takes dues; the ledger stays exact
#  - the guest's Company screen offers the new names and the server sets the pick
#   python3 tools/tests/persist_colroles.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
GP='clipid1'
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  async def GJ(js):return json.loads(await G(js))
  LD="(()=>{const L=ledger(),d={};for(const e of RAWS){const x=Math.round(L.tot[e]-S.ledger0.tot[e]);if(x)d[e]=x}const c=Math.round(L.credits-S.ledger0.credits);if(c)d.cr=c;return JSON.stringify(d)})()"
  r=await HJ("""(()=>{const o={};for(const t of['ice','rock','jungle','ocean','gas'])o[t]=ROLE_IDS.filter(r=>ROLE[r].w.includes(t));return JSON.stringify({o,n:{trade:ROLE.trade.n,merc:ROLE.merc.n},mine:XS.forge.mine})})()""")
  chk('two roles on every world type, AI order first',r['o']=={'ice':['lab','merc'],'rock':['forge','trade'],'jungle':['farm','lab'],'ocean':['farm','merc'],'gas':['refinery','trade']},r)
  chk('new names',r['n']=={'trade':"Smugglers' Haven",'merc':'Bazaar world'},r)
  chk('Forge drops the mining bonus',r['mine']==[0,0],r)
  # migration
  m=await HJ("""(()=>{const pick=t=>Object.keys(PLANETS).filter(s=>PLANETS[s].type===t);const mk=(sid,own)=>{let c=coOf(sid);devLedger(()=>{if(!c)c=coMake(own,sid,40,2,{food:900})});c.stage=2;return c};
    const a=mk(pick('ice')[0],'halcyon');a.role='forge';a.roleCh=1;a.roleOff=S.T+999;const b=mk(pick('ocean')[0],'varkesh');b.role='trade';b.roleCh=1;
    S.crV=0;crMigrate();return JSON.stringify({a:[a.role,a.roleCh,a.roleOff>S.T],b:[b.role,b.roleCh],v:S.crV})})()""")
  chk('ice Forge and ocean Haven move to the Bazaar, free to change again',m['a']==['merc',0,False] and m['b']==['merc',0] and m['v']==1,m)
  chk('ledger exact',await Hh(LD)=='{}',await Hh(LD))
  # Lab: the guest's Lab world in the system it is docked in; maker parts at that station's Market cost 15% less
  sec=await G("S.player.sector")
  l=await HJ("""(()=>{const P=S.pilots['%s'],sid=P.sector;let c=coOf(sid);const ty=PLANETS[sid]&&PLANETS[sid].type;if(!['ice','jungle'].includes(ty))return JSON.stringify({no:ty});
    devLedger(()=>{if(!c)c=coMake('player',sid,40,2,{food:900})});c.owner='player';c.pid='%s';c.stage=2;c.role='lab';c.roleOff=0;c._own='player';
    let out={};runAs('%s',()=>{const ctx=dockCtx(),st=ctx.market||{};const id=Object.keys(st).find(k=>st[k]>0&&mStP(ctx,k));if(!id){out.no='part';return}out.id=id;out.k=lbHere();
      out.p1=mBuy(ctx,id);c.role='farm';out.p0=mBuy(ctx,id);c.role='lab';devLedger(()=>{P.credits=Math.max(P.credits,out.p1+100000)});const c0=P.credits;dockAction('buy',id+':1');out.paid=c0-P.credits;out.msg=dockErr});
    return JSON.stringify(out)})()"""%(GP,GP,GP))
  chk('Lab: a maker part costs 15%% less near the Lab (%s vs %s)'%(l.get('p1'),l.get('p0')),l.get('p0') and abs(l['p1']-l['p0']*.85)<=1 and l.get('k')==.15,l)
  chk('Lab: the purchase is charged the Lab price',l.get('paid')==l.get('p1'),l)
  chk('ledger exact after the Lab purchase',await Hh(LD)=='{}',await Hh(LD))
  for _ in range(15):
    g=await GJ("(()=>{const c=dockCtx(),id=%s,C=coOf(S.player.sector);const p=c&&c.market?mBuy(c,id):null;let p0=null;if(C){const r=C.role;C.role='farm';p0=mBuy(c,id);C.role=r}return JSON.stringify({k:lbHere(),p,p0})})()"%json.dumps(l.get('id')))
    if g.get('k')==.15:break
    await K.wait(1000)
  chk('the guest\'s Market shows the Lab price',g.get('k')==.15 and g.get('p0') and abs(g['p']-g['p0']*.85)<=1,g)
  # Bazaar: a power's colony, the guest at its market pad
  b=await HJ("""(()=>{const sid=Object.keys(PLANETS).find(s=>PLANETS[s].type==='ice'&&(!coOf(s)||coOf(s).owner!=='player'));let c=coOf(sid);devLedger(()=>{if(!c)c=coMake('ostrova',sid,40,2,{food:900})});
    c.owner='ostrova';c.stage=2;c.role='merc';c.roleOff=0;c.unrest=0;const P=S.pilots['%s'];devLedger(()=>{inv.add(P.cargo,'plate',20);inv.add(c.store,'wire',20)});P.credits=Math.max(P.credits,50000);S.ledger0=ledger();
    const T0=S.econ.treasury.ostrova||0;let out={};runAs('%s',()=>{const was=[P.docked,P.colId,P.colPad,P.sector];P.docked='col';P.colId=c.id;P.colPad=1;P.sector=sid;
      try{const ctx=dockCtx();out.base=mBase(ctx,'plate');out.sellP=mSell(ctx,'plate');c.role=null;out.sell0=mSell(ctx,'plate');c.role='merc';out.buyP=mBuy(ctx,'wire');out.baseW=mBase(ctx,'wire');const c0=P.credits;dockAction('sell','plate:10');out.got=P.credits-c0;out.m1=dockErr;
        const c1=P.credits;dockAction('buy','wire:5');out.paid=c1-P.credits;out.m2=dockErr}finally{[P.docked,P.colId,P.colPad,P.sector]=was}});
    out.dues=c.bzPaid||0;out.tr=(S.econ.treasury.ostrova||0)-T0;out.mc=mcK(c);return JSON.stringify(out)})()"""%(GP,GP))
  chk('Bazaar: sellers get 10%% more (%s vs %s)'%(b.get('sellP'),b.get('sell0')),b.get('sell0') and abs(b['sellP']-b['sell0']*1.1)<=1,b)
  chk('Bazaar: buyers pay no fee',b.get('buyP')==-(-b.get('baseW',0)//1),b)
  chk('Bazaar: the sale and purchase went through',b.get('got',0)>0 and b.get('paid',0)>0,b)
  chk('Bazaar: the owner took dues of about 5%%',b.get('dues',0)>=int((b.get('got',0)+b.get('paid',0))*.05)-1 and b.get('dues',0)>0,b)
  chk('Bazaar: no tax multiplier',b.get('mc')==1,b)
  chk('ledger exact after the Bazaar trades (dues booked as tax)',await Hh(LD)=='{}',await Hh(LD))
  # the guest picks a role on a gas colony from the Company screen
  r=await HJ("""(()=>{const sid=Object.keys(PLANETS).find(s=>PLANETS[s].type==='gas'&&(!coOf(s)||coOf(s).owner!=='player'||coOf(s).pid==='%s'));let c=coOf(sid);
    devLedger(()=>{if(!c)c=coMake('player',sid,40,2,{food:900})});c.owner='player';c.pid='%s';c.stage=2;c.pop=40;c.role=null;c.role2=null;c.roleCh=0;c.roleOff=0;c._own='player';return JSON.stringify({col:c.id,L:roleOK(c)})})()"""%(GP,GP))
  col=r['col']
  for _ in range(20):
    if await G("(S.cols||[]).some(c=>c.id===%s&&c.pid==='%s')"%(col,GP)):break
    await K.wait(1000)
  await G("(()=>{if(S.player.docked)undock();return 1})()")
  await K.wait(3000)
  g=await GJ(f"""(()=>{{const c=coById({col});const el=$('company');el.hidden=false;coTab='holdings';coSec='holdings';coSel='C:'+c.id;coHSub='status';renderCompany();
    const b=[...el.querySelectorAll('[data-co="corole"]')].map(x=>x.dataset.arg);return JSON.stringify({{b,t:el.textContent.includes("Smugglers' Haven: tax"),r:el.textContent.includes('Refinery')}})}})()""")
  chk('the guest sees Refinery and Smugglers\' Haven on a gas world',any(a.startswith('1:trade:') for a in g.get('b',[])) and any(a.startswith('1:refinery:') for a in g.get('b',[])) and g.get('t'),g)
  await G("(()=>{const b=[...$('company').querySelectorAll('[data-co=\"corole\"]')].find(x=>x.dataset.arg.startsWith('1:trade:'));b.click();return 1})()")
  ok=False
  for _ in range(20):
    await K.wait(1000)
    if await Hh("coById(%s).role"%col)=='trade':ok=True;break
  chk('the server sets the Haven',ok)
  chk('ledger exact at the end',await Hh(LD)=='{}',await Hh(LD))
pkit_run(body,gport='hp')
