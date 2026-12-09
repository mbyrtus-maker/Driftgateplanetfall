# usage: python3 tools/tests/schfx.py
# What on-foot work does to the galaxy (9 Dec 2026): a caught broker's pilot names the client (relations fall; a Wrecker disowns;
# Clean Hands pays the ransom); colony sabotage and case verdicts move loyalty; cases have a real boss behind them; scheme courier
# packets act on delivery; a flight recorder names the killer; a leader killed at home shakes its colonies. Ledger exact.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000);await pg.evaluate("__dg.ev('coDefault(S.player)')")
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.wait_for_timeout(3000);await ev("(()=>{try{relInit()}catch(e){}return 1})()")
    r=json.loads(await ev("""(()=>{const c=(S.cols||[]).find(c=>c&&FAC_IDS.includes(c.owner));if(!c)return JSON.stringify({none:1});const l0=loyOf(c);csApply('cpower',c,S.player);const l1=loyOf(c);c.loy=50;scDone({kind:'courier',tgt:{fx:'arms',col:c.id,st:'x'},boss:'pirate'},S.player,{});return JSON.stringify({drop:l0-l1,arms:50-loyOf(c)})})()"""))
    chk('a blown power plant costs the colony loyalty at once; an Agitator\'s arms run delivered costs more',r.get('drop')==10 and r.get('arms')==6,r)
    # caught on a broker's sabotage job: the client is named
    r=json.loads(await ev("""(()=>{const P=S.player,R=ptSabPlace(),v=R.owner,boss=FAC_IDS.find(f=>f!==v);ptDock(R.sid);ptCash(5000);const run=(sec,res)=>{P.cell=null;P.asg=[{id:S.nextId++,key:'k'+sec,gid:'of:x',gname:'Duty officer',gkind:'official',payer:boss,kind:'sabotage',tgt:{sid:R.sid,what:'reactor',owner:v},boss,sec,state:'open',T:S.T,at:'x'}];
        const r0=relOf(v,boss),t0=wkPurse(boss);try{sabDone({res},{sab:{sid:R.sid,what:'reactor',owner:v},stlOut:{ident:1},sabSet:false,sabBlown:true,sabDoneNow:false})}catch(e){return{err:String(e)}}return{rel:r0-relOf(v,boss),cell:!!P.cell,paid:t0-wkPurse(boss)}};
      const a=run('Spymaster','win'),b=run('Wrecker','win'),c=run('Clean Hands','down');P.cell=null;return JSON.stringify({a,b,c})})()"""))
    chk('identified on a broker\'s job: the victim learns the client, relations fall',r['a'].get('rel',0)>=6,r)
    chk('a Wrecker client disowns you: relations untouched',r['b'].get('rel',1)==0,r)
    chk('caught on a Clean Hands job: the client pays the ransom and you walk out',r['c'].get('cell') is False and r['c'].get('paid',0)>0,r)
    # cases: a real boss behind every culprit; a verdict moves loyalty and exposes the boss
    r=json.loads(await ev("""(()=>{const P=S.player;let m=ptCase('murder');const a=(P.asg||[]).find(x=>x.kind==='case');if(!a)return JSON.stringify({m});const cs=a.tgt.cs;const R=S.stations[mysPkSid(cs.scene)];
      let c=(S.cols||[]).find(c=>c&&c.sid===R.sid&&c.owner===R.owner);if(!c){c=(S.cols||[]).find(c=>c&&c.owner===R.owner&&c.owner!=='brood');if(c){c.sid0=c.sid;c.sid=R.sid}}
      if(c)c.loy=50;const boss=cs.boss,rec=(cs.clues.find(x=>x.id==='rec')||{}).txt||'';const r0=FAC_IDS.includes(boss)?relOf(R.owner,boss):0;mysWrong(P,a,(cs.cul+1)%3);const lw=c?50-loyOf(c):null;if(c)c.loy=50;
      a.state='open';mysDone(P,a,'confessed');const ls=c?loyOf(c)-50:null;const rd=FAC_IDS.includes(boss)?r0-relOf(R.owner,boss):null;if(c&&c.sid0){c.sid=c.sid0;delete c.sid0}
      return JSON.stringify({boss,cul:cs.cul,traced:/traced to|account/.test(rec),lw,ls,rd,agent:cs.agent})})()"""))
    chk('a case\'s culprit has a real boss behind it, traced in the record clue',bool(r.get('boss')) and r.get('traced'),r)
    chk('a wrong accusation costs the scene\'s loyalty; solving it raises it',r.get('lw') in (5,None) and r.get('ls') in (5,None) and r.get('lw') is not None,r)
    chk('solved, the boss is exposed: relations with the scene\'s owner fall (a power boss)',r.get('rd') is None or r.get('rd')>=6,r)
    # a flight recorder names the killer; a leader killed shakes its home colonies
    r=json.loads(await ev("""(()=>{const P=S.player,s=ruL().find(s=>s)||null;if(!s)return JSON.stringify({noRuin:1});s.lost={side:'halcyon',by:'varkesh',T:S.T};s.recShown=0;const r0=relOf('halcyon','varkesh');const a={id:S.nextId++,key:'fr',gid:'x',gname:'X',payer:'neutral',kind:'salvage',what:'flight recorder',tgt:{ru:s.id},pay:0,state:'done'};P.asg=[a];wkSettle(P,a);
      const rd=r0-relOf('halcyon','varkesh');const f='ostrova',h=FAC_HOME(f);let c=(S.cols||[]).find(c=>c&&c.owner===f&&c.sid===h);if(!c){c=(S.cols||[]).find(c=>c&&c.owner===f);if(c){c.sid0=c.sid;c.sid=h}}if(c)c.loy=50;succession(f,'killed');const kl=c?50-loyOf(c):null;if(c&&c.sid0){c.sid=c.sid0;delete c.sid0}return JSON.stringify({rd,kl})})()"""))
    chk('a flight recorder handed in shows who killed the ship: relations fall',r.get('rd',0)>=4,r)
    chk('a leader killed: its home system\'s colonies lose loyalty',r.get('kl') in (3,None),r)
    led=await ev(LED);chk('ledger exact',led=='exact',led)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
