# A deeds office on every Freeport world, for a guest on the galaxy server (Matt, 30 Dec 2026: "Need a deeds place on Freeport
# worlds."; src/persist/2138_deedoffice.js).
#  - Every colony a broker serves (the Compact's and each power's, Outpost to Metropolis) has him and an Outfitter in its walk, one
#    of each, within reach of where you start, nothing in their doorways.
#  - A Compact world: sold under the Compact's own Depot to a company with no base there, with that Depot's deed beside it;
#    refused under a power's base; the server takes the price from the company treasury, ledger exact.
#   python3 tools/tests/persist_deedoffice.py     (build the persistent copy first; DG_OUT for a screenshot)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
SETUP="""(()=>{const out={};runAs('clipid1',()=>{devLedger(()=>{const P=S.player;coDefault(P);P.co.fund=1;P.co.w='co_clipid1';S.econ.treasury[P.co.w]=(S.econ.treasury[P.co.w]||0)+20000000;P.sworn=null;P.decl=null});
  const used=new Set((S.cols||[]).map(c=>c.sid)),L=Object.keys(PLANETS).filter(s=>DEF[s]&&!used.has(s)&&pfSolid(s)&&!DEF[s].home&&!FAC_IDS.some(f=>FAC_HOME(f)===s)&&!isFreeF(S.stations[s]));
  // A, D: a Compact Depot with its world; B: a power's Depot over a Compact world; C: no base, a Compact world
  const[A,B,C,D]=L;out.sids=[A,B,C,D];
  devLedger(()=>{for(const s of[A,B,D]){const R=S.stations[s]||makeStation(s,'varkesh','depot',stationSite(s),{});R.owner=s===B?'varkesh':'neutral';R.kind='depot';R.hull=R.hull||2000;delete R.pid;if(s!==B)R.rebel={from:'varkesh',T:S.T,fav:{},cdCol:1};S.stations[s]=R}delete S.stations[C];
    out.ids=[A,B,C,D].map(s=>{const c=coMake('neutral',s,1,0,{food:20,plate:20});c._own='neutral';c.loy=50;c._uSet=c.unrest=.5;return c.id})})});return JSON.stringify(out)})()"""
SWEEP="""(()=>{const c=coById(%d),P=S.player,k=[P.docked,P.colId,P.sector,c.owner,c.stage,c.pop,c.id],out=[];P.docked='col';P.sector=c.sid;
  try{for(const ow of['neutral',...FAC_IDS])for(let st=0;st<4;st++)for(const id of st?[k[6]]:[k[6],91001,91002,91003,91004]){c.id=id;P.colId=id;c.owner=ow;c.stage=st;c.pop=[1,8,30,80][st];let m='';try{m=cwEnter()||''}catch(e){m='ERR '+e.message}
    const H=LR;if(!H){out.push([ow,st,'no walk '+m]);continue}try{if(!H.rm)H.rm=H.site.build(H);const B=H.st.filter(s=>s.vdi===DL.vi),K=H.st.filter(s=>s.vdi===1),miss=iwReach(H).miss,blk=iwDoorBlock(H).filter(d=>/deedshop|kitshop/.test(d));
      if(B.length!==1||K.length!==1||miss.some(x=>K.some(b=>b.id===x))||miss.some(x=>B.some(b=>b.id===x))||blk.length)out.push([ow,st,id,B.length,K.length,miss,blk])}finally{lrLeave(true)}}}
  finally{c.id=k[6];c.owner=k[3];c.stage=k[4];c.pop=k[5];P.docked=k[0];P.colId=k[1];P.sector=k[2]}return JSON.stringify(out)})()"""
PAN="""(()=>{const c=coById(%d),H={c,site:CW_SITE,vdi:DL.vi},h=vdHtml(H),b=[...h.matchAll(/data-arg="([^"]+)"( disabled)?/g)].map(m=>[m[1],!m[2]]);return JSON.stringify({b,h:h.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ')})})()"""
async def body(K):
  async def J(js):return json.loads(await K.G(js))
  async def HJ(js):return json.loads(await K.Hh(js))
  o=json.loads(await K.Hh(SETUP));A,B,C,D=o['sids'];ia,ib,ic,id_=o['ids']
  K.check('systems and Compact worlds set up',all(o['sids']) and all(o['ids']),o)
  await K.wait(6000)
  bad=await J(SWEEP%ia);K.check('a broker and an Outfitter within reach at every colony, Outpost to Metropolis, the Compact\'s and the powers\'',not bad,bad)
  g=await J(PAN%ia)
  K.check('under the Compact\'s Depot: the world is on sale to a company with no base there',[f'cb:{ia}',True] in g['b'],g)
  K.check('and the Depot\'s deed beside it',[f'pw:{A}',True] in g['b'] and 'This system\'s deed' in g['h'],g)
  g=await J(PAN%ib);K.check('under a power\'s Depot: locked, saying why, no Depot deed',g['b']==[[f'cb:{ib}',False]] and 'from under their guns' in g['h'],g)
  g=await J(PAN%ic);K.check('no base there, not declared: locked, saying why',g['b']==[[f'cb:{ic}',False]] and 'only a declared faction' in g['h'],g)
  async def land(i,sid):
    await K.Hh(f"(()=>{{const Q=S.pilots.clipid1;Q.docked='col';Q.colId={i};Q.sector={json.dumps(sid)};return 1}})()");await K.wait(2500)
  async def buy(i,key):
    await K.G(f"(()=>{{netSend({{t:'act',act:'vdbuy',arg:'col:{i}|'+DL.vi+'|{key}'}});return 1}})()");await K.wait(3500)
  st=lambda i,s:HJ(f"(()=>{{const c=coById({i}),R=S.stations[{json.dumps(s)}];return JSON.stringify({{o:c.owner,pid:c.pid,b:R&&R.owner,bp:R&&R.pid,t:Math.floor(S.econ.treasury.co_clipid1)}})}})()")
  await land(ib,B);await buy(ib,f'cb:{ib}');s=await st(ib,B);K.check('the server refuses the one under a power\'s Depot',s['o']=='neutral',s)
  await buy(ib,f'pw:{A}');s=await st(ia,A);K.check('and another system\'s deed',s['b']=='neutral',s)
  await land(ia,A)
  if OUT:
    await K.G(f"(()=>{{const P=S.player;P.docked='col';P.colId={ia};cwEnter();const H=LR,s=H.st.find(s=>s.vdi===DL.vi),d=H.Pl.doors.find(d=>/deedshop/.test(d.A.id+d.B.id));H.x=s.x;H.z=s.z;H.yaw=Math.atan2(s.lx-s.x||0,s.lz-s.z||0);return 1}})()");await K.wait(2500)
    await K.C.screenshot(path=os.path.join(OUT,'office.png'));await K.G("(()=>{lrLeave(true);return 1})()")
  k=await J(f"(()=>{{const H={{c:coById({ia}),site:CW_SITE}},pl=vdPlace(H),i=vdStock(pl,vdVendors(pl)[1]).find(x=>x.key==='c:medkit');return JSON.stringify(i)}})()")
  q="JSON.stringify(runAs('clipid1',()=>[bdFoot().stock.medkit||0,S.player.credits]))";m0=await HJ(q);await K.G(f"(()=>{{netSend({{t:'act',act:'vdbuy',arg:'col:{ia}|1|c:medkit'}});return 1}})()");await K.wait(3000);m1=await HJ(q)
  K.check('the Outfitter sells a medkit there',m1[0]==m0[0]+1 and m0[1]-m1[1]==k['price'],[m0,m1,k])
  t0=(await st(ia,A))['t'];pr=await K.Hh(f"cqPrice(coById({ia}))");await buy(ia,f'cb:{ia}');s=await st(ia,A)
  K.check('the world bought from its office is the guest\'s company\'s, its Depot still the Compact\'s',s['o']=='player' and s['pid']=='clipid1' and s['b']=='neutral',s)
  # the world's tax (about 1,200 cr an hour) comes in from the moment it is bought: a tick of it is 3 cr
  K.check('the price left the company treasury',abs((t0-s['t'])-pr)<pr*.01,[t0,s['t'],pr])
  await land(id_,D);await buy(id_,f'pw:{D}');s=await st(id_,D)
  K.check('the Depot\'s deed bought there brings the Depot and its world',s['b']=='player' and s['bp']=='clipid1' and s['o']=='player',s)
  await K.ledger('after buying at the deeds offices')
pkit_run(body,gport='hp',gfac='halcyon')
