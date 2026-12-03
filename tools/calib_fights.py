# Live-vs-off-screen fight calibration (30 Nov 2026).
# Two groups of AI warships, built with the standard patrol kit for their tier, fight in an empty system with the real combat
# simulation (worldUpdate), until one group is gone or MAXT seconds pass. Each matchup is also scored with the off-screen
# offensive formula (resolveAbstract: strength = kit value x class factor x tough; no defender bonus, no station) to give the
# win chance it would predict. Jobs: [name, sideA, [cls...], tierA, sideB, [cls...], tierB]. argv: jobs.json N out.json
import asyncio,json,sys,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html'))
JOBS=json.load(open(sys.argv[1]));N=int(sys.argv[2]);OUT=sys.argv[3];MAXT=float(os.environ.get('MAXT','240'))
SETUP=r"""(()=>{running=false;exitSector();xNoAce=true;
 const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&!OUT_BY_SECTOR[id]&&!(DEF[id].kind==='den'));
 if(!window._calRg){window._calRg=1;const o=vkRegen;vkRegen=function(e){return!(e&&e.noRegen)&&o.apply(this,arguments)}}
 const mk=(side,cls,t,pl)=>{pl=pl||'';const kit=loadout('patrol',t,cls);const F=FACTIONS[side],tr=F&&F.trait,dz=DESIGN[side];if(pl.includes('t')&&F)F.trait={};if(pl.includes('d')&&dz)DESIGN[side]={};let e;try{e=makeNPC('patrol',side,cls,t,{...kit},null)}finally{if(F)F.trait=tr;if(dz)DESIGN[side]=dz}if(pl.includes('r'))e.noRegen=1;e.kit0={...kit};return e};
 window.CAL=function(A0,B0,maxT,seed){W=openWorld(sid);W.player=null;W.ents=W.ents.filter(e=>!e.npc&&e.type!=='ship');W.popT=1e9;
  const sx=(seed%2)?-1:1;const A=A0.cls.map((c,i)=>{const e=mk(A0.side,c,A0.t,A0.plain);e.x=-1500*sx;e.y=(i-A0.cls.length/2)*120;e.z=9000;return e});if(A0.ace&&A[0])aceBoost(A[0],{id:'HACE',side:A0.side,name:'Test Ace',nick:'Ace'});
  const B=B0.cls.map((c,i)=>{const e=mk(B0.side,c,B0.t,B0.plain);e.x=1500*sx;e.y=(i-B0.cls.length/2)*120;e.z=9000;return e});
  const all=new Set([...A,...B]);if(seed%4<2)W.ents.push(...A,...B);else W.ents.push(...B,...A);const dt=1/30;let t=0;const up=L=>L.filter(e=>e.alive&&e.hull>0).length;
  while(t<maxT&&up(A)&&up(B)){W.popT=1e9;W.ents=W.ents.filter(e=>all.has(e)||!(e.npc||e.type==='ship'));worldUpdate(dt);t+=dt}
  const val=L=>L.reduce((a,e)=>a+invValue(e.kit0),0),left=L=>L.filter(e=>e.alive&&e.hull>0).reduce((a,e)=>a+invValue(e.kit0)*((Math.max(0,e.hull)/e.st.hull+Math.max(0,e.shield||0)/Math.max(1,e.st.sCap))/2),0);
  const r={t:Math.round(t),aUp:up(A),bUp:up(B),aLeft:left(A)/val(A),bLeft:left(B)/val(B)};delete WORLDS[sid];return r};
 window.CALP=function(A0,B0){const kv=(X)=>X.cls.reduce((a,c)=>a+invValue(loadout('patrol',X.t,c)),0);const a=kv(A0)*clsF(A0.cls)*toughK(A0.side),b=kv(B0)*clsF(B0.cls)*toughK(B0.side);return{p:a/(a+b),a:Math.round(a),b:Math.round(b),lossWinA:[.15,.4],lossLoseA:[.45,.8]}};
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
      name,sa,ca,ta,sb,cb,tb=j[:7];o=j[7] if len(j)>7 else {};A={'side':sa,'cls':ca,'t':ta,'plain':o.get('plainA',0)};B={'side':sb,'cls':cb,'t':tb,'plain':o.get('plainB',0)}
      pred=json.loads(await ev(f"JSON.stringify(CALP({json.dumps(A)},{json.dumps(B)}))"))
      w=l=d=0;aL=[];bL=[];T=[]
      for k in range(N):
        r=json.loads(await ev(f"JSON.stringify(CAL({json.dumps(A)},{json.dumps(B)},{MAXT},{k}))"))
        if r['aUp'] and not r['bUp']:w+=1
        elif r['bUp'] and not r['aUp']:l+=1
        else:
          d+=1
          if r['aLeft']>r['bLeft']:w+=.5
          else:l+=.5
        aL.append(1-r['aLeft']);bL.append(1-r['bLeft']);T.append(r['t'])
      row={'name':name,'live_pA':round(w/N,2),'draws':d,'pred_pA':round(pred['p'],2),'strA':pred['a'],'strB':pred['b'],'lossA':round(sum(aL)/N,2),'lossB':round(sum(bL)/N,2),'secs':round(sum(T)/N)}
      res.append(row);print(json.dumps(row),flush=True);json.dump(res,open(OUT,'w'))
    print('errors',errs[:3]);await br.close()
asyncio.run(main())
