# Live calibration for capital ships and merchants (30 Nov 2026). Each side is a list of units:
#   'escort' | 'carrier' | 'destroyer'          a capital ship built by the game's own makeEscort / makeCarrier(full wing) /
#                                               makeDestroyer, spawned by openWorld (spawnFrigate) with its ammunition
#   'freighter' | 'bulker'                      a merchant (makeNPC 'trader') heading for the far gate with a cargo
#   'f:<class>:<tier>'                          an AI warship with the standard patrol kit
#   'r:<class>:<tier>'                          a raid ship as raidShips/raidSpawn make it (role raider, the Unbound with their pirate kit)
# Side A starts 1.5 km one way, side B the other; the real world simulation runs until one side has nothing fighting left
# (merchants that jump out count as escaped) or MAXT seconds pass. Jobs: [name, sideA, [units], sideB, [units]].
# argv: jobs.json N out.json
import asyncio,json,sys,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html'))
JOBS=json.load(open(sys.argv[1]));N=int(sys.argv[2]);OUT=sys.argv[3];MAXT=float(os.environ.get('MAXT','300'))
SETUP=r"""(()=>{running=false;exitSector();
 const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&!OUT_BY_SECTOR[id]&&!(DEF[id].kind==='den')&&(GATES[id]||[]).length>=2);
 window._CSNAP=JSON.stringify(S);window._CSID=sid;
 window.CAPS=function(A0,B0,maxT,seed){S=JSON.parse(_CSNAP);for(const k in WORLDS)delete WORLDS[k];W=null;const sid=_CSID;
  const toks={A:[],B:[]};
  for(const [key,X] of [['A',A0],['B',B0]])for(const u0 of X.units){let t=null;const um=u0.match(/\+(flak|shc|shr)$/),fl=um&&um[1],u=fl?u0.slice(0,-fl.length-1):u0;   /* (4 Dec 2026) a capital with a flak battery: unit+flak; (11 Dec 2026) a shield capacitor or recharger: unit+shc, unit+shr */
    if(u==='escort')t=makeEscort(X.side,sid,{},null);else if(u==='carrier')t=makeCarrier(X.side,sid,{},null,true);else if(/^carrier:w\d+$/.test(u)){const n=+u.split(':w')[1],oc=carFullLoad;carFullLoad=function(t){oc.apply(this,arguments);t.wing.length=Math.min(t.wing.length,n)};try{t=makeCarrier(X.side,sid,{},null,true)}finally{carFullLoad=oc}}   /* (4 Dec 2026) a carrier with only n craft aboard (the rest out on a strike) */else if(u==='destroyer')t=makeDestroyer(X.side,sid,{},null);
    if(t&&fl)t.up={[fl]:1};if(t)toks[key].push(t.id)}
  const w=openWorld(sid);W=w;W.player=null;W.popT=1e9;
  const keep=new Set();const grp={A:[],B:[]};const gates=W.ents.filter(e=>e.type==='gate');
  for(const e of W.ents){if(e.tok){const k=toks.A.includes(e.tok.id)?'A':toks.B.includes(e.tok.id)?'B':null;if(k){grp[k].push(e);keep.add(e);for(const f of e.flights||[]){grp[k].push(f);keep.add(f)}}}}
  W.ents=W.ents.filter(e=>e.type==='gate'||keep.has(e)||!(e.npc||e.type==='ship'));
  for(const [key,X,sx] of [['A',A0,-1],['B',B0,1]]){let i=0;for(const u of X.units){if(u.startsWith('f:')||u.startsWith('r:')){const[k0,c,t]=u.split(':'),rd=k0==='r';const kit=loadout(rd&&X.side==='pirate'?'pirate':'patrol',+t,c);const e=makeNPC(rd?'raider':'patrol',X.side,c,+t,{...kit},'cal');if(rd)docFit(e,0);grp[key].push(e);W.ents.push(e);keep.add(e)}
      else if(u==='freighter'||u==='bulker'){const e=makeNPC('trader',X.side,u,1,{plate:20},'cal');e.ai.dest=gates.at(sx<0?0:-1)||{x:0,y:0,z:0};e.merchant=1;grp[key].push(e);W.ents.push(e);keep.add(e)}}}
  const sx=(seed%2)?-1:1;for(const [key,s] of [['A',-1],['B',1]]){let i=0;for(const e of grp[key]){if(e.mom)continue;e.x=1500*s*sx;e.y=(i++-grp[key].length/2)*150;e.z=9000;for(const f of e.flights||[]){f.x=e.x+80;f.y=e.y;f.z=e.z+80}}}
  const val=e=>(e.tok?8:1)*(e.st&&e.st.hull?1:0);const hp=e=>Math.max(0,e.hull)/Math.max(1,e.st.hull);
  const fighting=L=>L.filter(e=>e.alive&&e.hull>0&&!e.merchant).length,live=L=>L.filter(e=>e.alive&&e.hull>0).length;
  const wn=L=>L.filter(e=>e.tok).reduce((a,e)=>a+(e.flights||[]).filter(f=>f.alive&&f.hull>0).length,0),wA0=wn(grp.A),wB0=wn(grp.B);   /* a carrier's wing (2 Dec 2026: duel wing losses measured live) */
  const dt=1/30;let x=0;while(x<maxT){W.popT=1e9;W.ents=W.ents.filter(e=>e.type==='gate'||keep.has(e)||!(e.npc||e.type==='ship'));worldUpdate(dt);x+=dt;
    const a=live(grp.A),b=live(grp.B);if(!a||!b)break;if(!fighting(grp.A)&&!fighting(grp.B))break}
  const sum=(L,f)=>L.reduce((s,e)=>s+f(e),0);
  const r={t:Math.round(x)};for(const k of['A','B']){const L=grp[k],caps=L.filter(e=>e.tok),mer=L.filter(e=>e.merchant),fs=L.filter(e=>!e.tok&&!e.merchant);
    r[k]={capsUp:caps.filter(e=>e.alive&&e.hull>0).length,caps:caps.length,capHull:caps.length?+(sum(caps,hp)/caps.length).toFixed(2):null,
      fUp:fs.filter(e=>e.alive&&e.hull>0).length,fs:fs.length,merUp:mer.filter(e=>e.alive&&e.hull>0&&!e.yielded).length,merOut:mer.filter(e=>!e.alive&&e.hull>0&&!e.yielded).length,merRob:mer.filter(e=>e.yielded).length,mer:mer.length,wing:(k==='A'?wA0:wB0)?wn(L)/(k==='A'?wA0:wB0):null}}
  for(const k in WORLDS)delete WORLDS[k];W=null;return r};
 return sid})()"""
async def main():
  async with async_playwright() as p:
    br=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await br.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('sector',await ev(SETUP),flush=True);res=[]
    if os.environ.get('TUNE'):print('tune',await ev(open(os.environ['TUNE']).read()),flush=True)
    for j in JOBS:
      name,sa,ua,sb,ub=j;A={'side':sa,'units':ua};B={'side':sb,'units':ub};R=[]
      for k in range(N):
        r=json.loads(await ev(f"JSON.stringify(CAPS({json.dumps(A)},{json.dumps(B)},{MAXT},{k}))"));R.append(r)
      def m(f):return round(sum(f(r) for r in R)/len(R),2)
      def win(side,o):return m(lambda r:1 if (r[side]['capsUp']+r[side]['fUp']+r[side]['merUp']+r[side]['merOut'])>0 and (r[o]['capsUp']+r[o]['fUp'])==0 else 0)
      row={'name':name,'A_wins':win('A','B'),'B_wins':win('B','A'),'A_capsUp':m(lambda r:r['A']['capsUp']/max(1,r['A']['caps'])) if R[0]['A']['caps'] else None,'A_capHull':m(lambda r:r['A']['capHull'] or 0) if R[0]['A']['caps'] else None,
           'B_capsUp':m(lambda r:r['B']['capsUp']/max(1,r['B']['caps'])) if R[0]['B']['caps'] else None,'B_capHull':m(lambda r:r['B']['capHull'] or 0) if R[0]['B']['caps'] else None,'A_fLeft':m(lambda r:r['A']['fUp']/max(1,r['A']['fs'])) if R[0]['A']['fs'] else None,'B_fLeft':m(lambda r:r['B']['fUp']/max(1,r['B']['fs'])) if R[0]['B']['fs'] else None,
           'A_merSafe':m(lambda r:(r['A']['merUp']+r['A']['merOut'])/max(1,r['A']['mer'])) if R[0]['A']['mer'] else None,'secs':m(lambda r:r['t']),'n':N}
      res.append(row);print(json.dumps(row),flush=True);json.dump(res,open(OUT,'w'))
    print('errors',errs[:3]);await br.close()
asyncio.run(main())
