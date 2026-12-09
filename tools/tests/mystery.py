# usage: python3 tools/tests/mystery.py
# Walk around step 7 (8 Dec 2026): mysteries. Cases from givers (murder, missing pilot, sabotaged ship) over two or three places;
# clues on foot; the case board; accusing (talk-down, security, draw); a wrong accusation and the real one strikes again; the
# fight and the chase on foot; the getaway in flight (no salvage: the ship is made from nothing and carries nothing); a missing
# pilot held captive, found dead, hiding or ran off; an agent's murder exposed costs two powers relations. Ledger exact.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
SUM="const sum=l=>({c:Math.round(l.credits),t:Math.round(Object.values(l.tot).reduce((a,b)=>a+b,0)*100)/100});"
CASE="const A=()=>S.player.asg.find(x=>x.kind==='case');"
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:600] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    # brokers' secret traits filter offers (secret.py tests them); off here so the kinds tested are always offered
    await ev("(()=>{if(typeof WKG==='object')WKG.on=false;return 1})()")
    await ev("(()=>{htLock=function(){};return 1})()")
    # offers: every kind of giver; a case of each type over 2-3 places; the same case from the same seed
    r=json.loads(await ev("""(()=>{const R=ptSabPlace();ptWalk(R.sid);const pl=vdPlace(LR),P=S.player;PLT.mysAll=1;const kinds={},types={},places=[];for(const kind of['official','contact','stranger','fixer','gov']){const g={id:'t:'+kind,kind,payer:kind==='fixer'?Object.keys(S.econ.treasury).find(k=>k.startsWith('corp_')):kind==='stranger'?'neutral':'varkesh',name:'T'};for(let i=0;i<6;i++){S.T+=WK.per;const o=wkOffers(g,pl,P).find(x=>x.kind==='case');if(o){kinds[kind]=1;types[o.tgt.cs.type]=1;places.push(new Set([o.tgt.cs.scene,...o.tgt.cs.leads]).size)}}}
      PLT.mysAll=0;const g={id:'x',kind:'official',payer:'varkesh'};const a=JSON.stringify(mysGen('k1',g,pl)),b=JSON.stringify(mysGen('k1',g,pl));return JSON.stringify({kinds:Object.keys(kinds),types:Object.keys(types),pmin:Math.min(...places),pmax:Math.max(...places),same:a===b})})()"""))
    chk('cases offered by officials, contacts, strangers, fixers and aides; murder, missing and sabotage; two or three places; seeded',len(r['kinds'])==5 and len(r['types'])==3 and r['pmin']>=2 and r['pmax']<=3 and r['same'],r)
    # the scene: clues placed; examining pins them; asking pins the alibi; the board lists them
    r=json.loads(await ev("(()=>{"+CASE+"ptJump('case_scene');const H=LR,a=A(),cs=a.tgt.cs,ms=mysMs(a);const here=cs.clues.filter(c=>c.pk===cs.scene).length,st=H.st.filter(s=>s.mysClue).length;const s=H.st.find(s=>s.mysClue===a.id+'|scene');lrUseS(s);const t=H.wkD&&H.wkD.lines[0];const si=cs.sus.findIndex(x=>x.pk===cs.scene);dockClick('mysask',a.id+'|'+si);const al=dockErr;dockClick('mysmark',a.id+'|'+si);const mk=ms.marks[si];JRN.tab='clues';const j=wkJournalHtml(S.player,false);JRN.tab='now';return JSON.stringify({here,st,found:!!ms.found.scene,t:!!t,al,mk,board:/Case board/.test(j)&&j.includes(cs.victim)})})()"))
    chk('the scene\'s clues are placed; F examines and pins one; asking a suspect pins their story; marks and the case board',r['st']==r['here'] and r['found'] and r['t'] and r['al']!='' and r['mk']=='suspect' and r['board'],r)
    # accusing
    r=json.loads(await ev("(()=>{"+CASE+"ptJump('case_scene');const a=A(),cs=a.tgt.cs,ms=mysMs(a),cul=cs.cul,inn=[0,1,2].find(i=>i!==cul),p0=a.pay;cs.sus[cul].temper='calm';const t1=mysAcc(S.player,a.id+'|'+cul+'|talk');const s1=mysAcc(S.player,a.id+'|'+cul+'|sec');const w=mysAcc(S.player,a.id+'|'+inn+'|talk');const p1=a.pay;for(const c of cs.clues)ms.found[c.id]=S.T;const ev=mysEv(a,cul);const t2=mysAcc(S.player,a.id+'|'+cul+'|talk');return JSON.stringify({t1,s1,w:!!w,cut:p1<p0,wrong:ms.wrong,ev,t2:!!t2,state:a.state})})()"))
    chk('accusing: without enough clues they walk off and security won\'t hold them; the wrong one: the real one strikes again (fee cut); with the evidence they confess','walks off' in r['t1'] and "can't hold" in r['s1'] and r['cut'] and r['wrong']==1 and r['ev']>=3 and r['state']=='done',r)
    r=json.loads(await ev("(()=>{"+CASE+"ptJump('case_scene');const a=A(),cs=a.tgt.cs,ms=mysMs(a),cul=cs.cul,L=[0,1,2].filter(i=>i!==cul);mysAcc(S.player,a.id+'|'+L[0]+'|talk');mysAcc(S.player,a.id+'|'+L[1]+'|talk');return JSON.stringify({state:a.state})})()"))
    chk('two wrong accusations: the real one gets away (the case fails)',r['state']=='failed',r)
    r=json.loads(await ev("(()=>{"+CASE+"ptJump('case_scene');const a=A(),cs=a.tgt.cs,ms=mysMs(a),cul=cs.cul;ms.found.log1=1;ms.found.rec=1;const t=mysAcc(S.player,a.id+'|'+cul+'|sec');return JSON.stringify({t,state:a.state})})()"))
    chk('security holds the culprit on two clues against them',r['state']=='done',r)
    # the chase on foot: caught; and fled, then the getaway in flight
    r=json.loads(await ev("(()=>{"+CASE+"ptJump('case_chase');return new Promise(res=>setTimeout(()=>{const H=LR,B=H.bd,f=B.foes.find(f=>f.mysCul);const d0=Math.hypot(f.x-H.x,f.z-H.z);H.x=f.x+.4;H.z=f.z;W.t+=.05;H.site.def.bdTick(H,.05);setTimeout(()=>res(JSON.stringify({d0,state:A().state,back:!!(LR&&LR.site===DR_SITE)})),1500)},500))})()"))
    chk('the chase: they start a few metres ahead; get close and you have them; back on the concourse',4<r['d0']<12 and r['state']=='done' and r['back'],r)
    r=json.loads(await ev("(()=>{"+SUM+CASE+"ptJump('case_chase');return new Promise(res=>setTimeout(()=>{const H=LR;for(let i=0;i<3000&&!H.mis.mysEnd;i++){W.t+=.05;H.site.def.bdTick(H,.05)}setTimeout(()=>{const a=A(),F=mysMs(a).flee;lrLeave(true);const l0=sum(ledger());undock();setTimeout(()=>{const e=W.ents.find(e=>e.mysAid);const l1=sum(ledger());const n0=S.sectors[W.sid].crates.length;let killed=false;if(e){killShip(e,'player',null);killed=true}const n1=S.sectors[W.sid].crates.length,l2=sum(ledger());res(JSON.stringify({flee:!!F,ship:!!e,killed,state:A().state,crates:n1-n0,l0,l1,l2}))},2500)},1200)},500))})()"))
    chk('they make the hangar: undock and their ship breaks for a gate; destroyed, the case closes and leaves no salvage (ledger exact)',r['flee'] and r['ship'] and r['state']=='done' and r['crates']==0 and r['l1']==r['l2'],r)
    r=json.loads(await ev("(()=>{"+CASE+"ptJump('case_flight');return new Promise(res=>setTimeout(()=>{const e=W.ents.find(e=>e.mysAid);e.hull=e.st.hull*.1;strategicTick();res(JSON.stringify({state:A().state,how:mysMs(A()).how}))},3000))})()"))
    chk('knock the getaway\'s hull down and they give up',r['state']=='done',r)
    r=json.loads(await ev("(()=>{"+CASE+"ptJump('case_flight');return new Promise(res=>setTimeout(()=>{const e=W.ents.find(e=>e.mysAid);despawn(e);res(JSON.stringify({state:A().state}))},3000))})()"))
    chk('through the gate, they are gone (the case fails)',r['state']=='failed',r)
    # the fight
    r=json.loads(await ev("(()=>{"+CASE+"ptJump('case_fight');return new Promise(res=>setTimeout(()=>{const H=LR,B=H.bd,L=B.foes.filter(f=>f.mysCul||f.mysFoe);const n=L.length,others=B.foes.length-n;for(const f of L){f.dead=true;f.hp=0;f.deadT=W.t}W.t+=.05;H.site.def.bdTick(H,.05);setTimeout(()=>res(JSON.stringify({n,others,state:A().state})),2000)},500))})()"))
    chk('the fight: the culprit and their friends, nobody else; win and the case closes',r['n']==1+2 and r['others']==0 and r['state']=='done',r)
    r=json.loads(await ev("(()=>{"+CASE+"ptJump('case_fight');return new Promise(res=>setTimeout(()=>{const H=LR;H.bd.down=true;bdEnd(H,'down');res(JSON.stringify({state:A().state}))},500))})()"))
    chk('go down in the fight and they get away',r['state']=='failed',r)
    # missing pilots
    r=json.loads(await ev("(()=>{"+CASE+"ptJump('case_free');return new Promise(res=>setTimeout(()=>{const H=LR,s=H.st.find(s=>s.helm);H.site.def.use(H,s);const fr=H.mis.mysFreed;bdEnd(H,'retreat');res(JSON.stringify({fr,state:A().state}))},500))})()"))
    chk('held captive: the storeroom run; cut them loose and get out, and the case closes',r['fr'] and r['state']=='done',r)
    r=json.loads(await ev("(()=>{"+CASE+"ptCase('missing','dead');const a=A(),cs=a.tgt.cs;mysClue(S.player,a.id+'|body');return JSON.stringify({t:mysType(a)})})()"))
    chk('found dead: the body turns it into a murder',r['t']=='murder',r)
    r=json.loads(await ev("(()=>{"+CASE+"ptCase('missing','hiding');let a=A();const h=mysVic(S.player,String(a.id)),s1=a.state,p1=a.pay;ptCase('missing','ran');a=A();const p0=a.pay;mysVic(S.player,String(a.id));return JSON.stringify({s1,s2:a.state,cut:a.pay<p0,cul:a.tgt.cs.cul})})()"))
    chk('hiding: talk them back; ran off: found, and the fee halves; nobody to accuse',r['s1']=='done' and r['s2']=='done' and r['cut'] and r['cul']==-1,r)
    # an agent of another power
    r=json.loads(await ev("(()=>{"+CASE+"ptCase('murder');const a=A(),cs=a.tgt.cs;cs.agent='halcyon';cs.pow='varkesh';const r0=S.rel.varkesh.halcyon;mysDone(S.player,a,'confessed');return JSON.stringify({r0,r1:S.rel.varkesh.halcyon})})()"))
    chk('a murder by another power\'s agent, exposed: the two powers\' relations fall',r['r1']<r['r0'],r)
    # paid in person
    r=json.loads(await ev("(()=>{"+SUM+CASE+"ptCase('murder');const a=A();mysDone(S.player,a,'confessed');const l0=sum(ledger()),c0=S.player.credits;dockAction('wkpay',String(a.id));const l1=sum(ledger());return JSON.stringify({got:S.player.credits-c0,state:a.state,same:l0.c===l1.c})})()"))
    chk('a closed case is paid in person from the giver\'s purse (ledger exact)',r['got']>0 and r['state']=='paid' and r['same'],r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
