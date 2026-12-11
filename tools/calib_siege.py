# Live-vs-off-screen siege calibration (30 Nov 2026): an offensive against a real outpost or station, with its live garrison
# and guns, run with the real world simulation; the same offensive, from the same saved galaxy, resolved by the off-screen
# formula (resolveAbstract). Jobs: [name, attacker, targetKind ('outpost'|'depot'|'core'), defender, [cls...], tier].
# argv: jobs.json N out.json
import asyncio,json,sys,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html'))
JOBS=json.load(open(sys.argv[1]));N=int(sys.argv[2]);OUT=sys.argv[3];MAXT=float(os.environ.get('MAXT','300'))
SETUP=r"""(()=>{running=false;exitSector();xNoAce=true;for(let i=0;i<360;i++){S.T+=10;strategicTick();updateEvents()}
 window._SNAP=JSON.stringify(S);
 window.SG_T=function(kind,def,att,opt){opt=opt||{};const ok=f=>f!==att&&(def==='*'?FAC_IDS.includes(f):def==='any'?!!f:f===def);let t=null;
   if(kind==='outpost'){const byId=(a,b)=>String(a.id).localeCompare(String(b.id));let o=Object.values(S.outposts).filter(o=>ok(o.owner)&&!outLockBars(o.sector,att)).sort(byId)[0];
     /* (2 Dec 2026) a galaxy an hour in has few outposts, and most are locked by a station in their system: when no open hostile
        outpost exists, an open one (no station lock) is handed to the defender, as asBrood already does; level and garrison are set
        by SG_PREP as usual. Without this most outpost jobs got 0-4 trials */
     if(!o){const dfn=def==='*'||def==='any'?FAC_IDS.find(f=>f!==att):def;
       /* the galaxy has four outposts and each sits in a system with a station: in the game an outpost can be attacked only once
          that station is gone, so the harness razes the system's depot (the game's own razeStation) and hands the outpost over */
       o=Object.values(S.outposts).filter(o=>{const R=S.stations[o.sector];return!outLock(o.sector)||(R&&R.kind==='depot')}).sort(byId)[0];
       if(o&&dfn){if(outLock(o.sector))razeStation(o.sector,att);if(outLock(o.sector))o=null;else{o.owner=dfn;const s2=oStats(o);o.hull=s2.hMax;o.shield=s2.sMax}}else o=null}
     t=o?{target:o.id,sector:o.sector,owner:o.owner}:null}
   else{const R=Object.values(S.stations).filter(R=>R&&ok(R.owner)&&R.kind===kind&&(opt.fwd==null||!!R.fwd===!!opt.fwd)).sort((a,b)=>String(a.sid).localeCompare(String(b.sid)))[0];t=R?{st:R.sid,sector:R.sid,owner:R.owner}:null}
   if(t&&isPow(att)&&isPow(t.owner)){const P=pairOf(att,t.owner);if(P)P.war=1}return t};
 window.SG_EV=function(att,t,cls,tier){const force={};for(const c of cls)inv.addAll(force,loadout(att==='pirate'?'pirate':'patrol',tier,c));
   return{id:S.nextId++,type:'offensive',att,target:t.target,st:t.st,sector:t.sector,force,cls:cls.slice(),n:cls.length,tier,stage:'inbound',eta:S.T,born:S.T}};
 window.SG_OUT=function(att,t){if(att==='pirate'){if(t.target){const o=S.outposts[t.target];return o&&o.raidT!=null?1:0}const R=S.stations[t.st];return R&&R.raidT!=null?1:0}   /* the Unbound raid: a raid is their win (user, 2 Dec 2026) */
  if(t.target){const o=S.outposts[t.target];return o.owner===att?1:0}const R=S.stations[t.st];if(!R)return 1;if(R.owner===att)return 1;
   return(R.hull<=1||(W&&W.stationEnt&&W.stationEnt.offline>W.t))?1:0};
 window.SG_PREP=function(t,opt){{const o0=t.target&&S.outposts[t.target],R0=t.st&&S.stations[t.st];if(o0)delete o0.raidT;if(R0)delete R0.raidT}   /* (10 Dec 2026) a raid before the trial isn't the trial's: on the PC, 199 of 275 Unbound jobs counted an old raidT as an instant win */
   if(!opt)return;
   if(t.target){const o=S.outposts[t.target];if(!o)return;if(opt.asBrood){o.owner='brood';o.shield=0;t.owner='brood'}if(opt.lvl){o.level=opt.lvl;const s2=oStats(o);o.hull=s2.hMax;o.shield=s2.sMax}
     if(opt.gar!=null){const key='O.'+t.target,f=o.owner,tier=factionTier(f)||2,n=opt.gar==='full'?1+(o.level||1):opt.gar;S.gar=S.gar||{};const ro=S.gar[key]={f,sid:o.sector,m:[],t:S.T+1e6,nid:1};for(let i=0;i<n;i++)ro.m.push({id:ro.nid++,c:'striker',t:tier,load:loadout('patrol',tier,'striker'),live:false,next:0})}
     S.frigates=(S.frigates||[]).filter(x=>x.sector!==o.sector);return}
   if(!t.st)return;const R=S.stations[t.st];if(!R||(R.kind!=='depot'&&R.kind!=='core'))return;const f=R.owner,tier=factionTier(f)||2,d=devOf(R);
   if(opt.bare&&R.kind==='core'){d.def=0;d.armor=0;applyDev(R);R.hull=R.hMax;R.shield=R.sMax}
   if(opt.lvl&&!R.fwd&&R.kind==='depot'){const k=opt.lvl-1;if(f==='brood'){const s3=3*k;d.def=Math.min(3,Math.ceil(s3/2));d.armor=Math.min(3,s3-d.def);d.hangar=0}else{d.def=k;d.armor=k;d.hangar=k}applyDev(R);R.hull=R.hMax;R.shield=R.sMax}
   if(opt.dev&&!R.fwd&&R.kind==='depot'){Object.assign(d,opt.dev);applyDev(R);R.hull=R.hMax;R.shield=R.sMax}   // a depot built module by module (3 Dec 2026)
   if(opt.hg!=null&&R.kind==='depot'){const L=hgLvl(R),cap=hgCap(R),seq=[];for(let i=0;i<L;i++)seq.push(...HGR_CLS[i]);R.hg=[];const n=opt.hg==='full'?cap:Math.min(cap,opt.hg);for(let i=0;i<n&&seq.length;i++){const c=seq[i%seq.length];R.hg.push({cls:c,tier,load:loadout('patrol',tier,c)})}}
   if(opt.gar!=null){const key='S.'+t.st,st=grSite(key),n=opt.gar==='full'?grTarget(st):opt.gar;S.gar=S.gar||{};const ro=S.gar[key]={f,sid:t.st,m:[],t:S.T+1e6,nid:1};for(let i=0;i<n;i++)ro.m.push({id:ro.nid++,c:'striker',t:tier,load:loadout('patrol',tier,'striker'),live:false,next:0})}
   S.frigates=(S.frigates||[]).filter(x=>x.sector!==t.st)};   /* no parked capital ships: station, garrison and bays only */
 window.SG_LIVE=function(att,kind,def,cls,tier,maxT,opt){if(opt&&opt.bal)for(const k in opt.bal)BAL2[k]=opt.bal[k];S=JSON.parse(_SNAP);W=null;for(const k in WORLDS)delete WORLDS[k];const t=SG_T(kind,def,att,opt);if(!t)return null;SG_PREP(t,opt);const D0=typeof intelDefence==='function'?intelDefence(t.sector,att):null;
   const CAPK={escort:makeEscort,destroyer:makeDestroyer,carrier:(f,sec,l,o)=>makeCarrier(f,sec,l,o,true)};const caps=cls.filter(c=>CAPK[c]),fcls=cls.filter(c=>!CAPK[c]);
   const ctoks=caps.map(c=>CAPK[c](att,t.sector,{},null).id);
   let ev,so=null;if(opt&&opt.sortie&&fcls.length){const nb=NEIGH[t.sector].find(n=>!S.stations[n]||!hostileStationAt(n,att))||NEIGH[t.sector][0],car=makeCarrier(att,nb,{},null,true),force={};for(const c of fcls)inv.addAll(force,carKit(c));
     so={id:S.nextId++,type:'sortie',wg:null,car:car.id,side:att,from:nb,to:t.sector,sector:t.sector,tgt:'st',craft:fcls.slice(),force,pending:0,stage:'strike',until:S.T+(BAL2.on?BAL2.sTime:SORTIE.time),start:S.T,lost:0,dmg:0,n0:fcls.length,mode:att!=='brood'?'cap':'raze'};S.events.push(so);ev={id:-1,stage:'none',cls:[]}}
   else{ev=fcls.length?SG_EV(att,t,fcls,tier):{id:-1,stage:'none',cls:[]};if(fcls.length)S.events.push(ev)}window.RT_FORCE=opt&&opt.doc?{B:.25,N:.4,C:.55}[opt.doc]:null;W=openWorld(t.sector);W.player=null;W.popT=1e9;if(fcls.length&&!so)engageOffensive(ev);if(opt&&opt.ace&&!so){const e0=W.ents.find(e=>e.npc&&e.evId===ev.id);if(e0)aceBoost(e0,{id:'HACE',side:att,name:'Test Ace',nick:'Ace'})}const fl0=W.ents.filter(e=>e.tok&&ctoks.includes(e.tok.id)).reduce((a,e)=>a+(e.flights||[]).filter(f=>f.alive).length,0);const v0=invValue(ev.force)+cls.reduce((a,c)=>a+invValue(loadout('patrol',tier,c)),0);
   const PART=new Set(),seen=()=>{for(const e of W.ents)if(e.npc&&((e.evId===ev.id&&ev.id>=0)||(so&&e.sortieEv===so.id)))PART.add(e)};const rtEv=()=>so||(ev.id>=0?ev:null);let rtAt=null;
   const dt=1/30;let x=0,won=0;while(x<maxT){W.popT=1e9;worldUpdate(dt);x+=dt;if(x%1<dt){seen();const v=rtEv();if(v&&v.retreat&&rtAt==null)rtAt=x}if(rtAt!=null&&x-rtAt>20)break;if(x%1<dt){S.T+=1;updateEvents();if(so)sortieTick()}if(SG_OUT(att,t)){won=1;break}if(fcls.length&&!so&&ev.stage==='done'&&!ctoks.length)break;if(so&&so.stage!=='strike')break;if(ctoks.length&&!W.ents.some(e=>e.tok&&ctoks.includes(e.tok.id)&&e.alive&&e.hull>0)&&(!fcls.length||ev.stage==='done'))break}
   seen();const capAlive=ctoks.filter(id=>{const t=S.frigates.find(x=>x.id===id);return t&&t.hull>0}).length;
   const alive=[...PART].filter(e=>!e.killed&&e.hull>0).length+capAlive;const R2=t.st&&S.stations[t.st],o2=t.target&&S.outposts[t.target],sh=R2?Math.max(0,R2.hull)/Math.max(1,R2.hMax||1):o2?Math.max(0,o2.hull||0)/Math.max(1,oStats(o2).hMax):0;
   const cE=W.ents.filter(e=>e.tok&&ctoks.includes(e.tok.id)),capHull=ctoks.length?ctoks.map(id=>{const t=S.frigates.find(x=>x.id===id),e=cE.find(x=>x.tok.id===id);return e&&e.alive?Math.max(0,e.hull)/e.st.hull:t&&t.hull>0?t.hull/capHullMax(t):0}).reduce((a,b)=>a+b,0)/ctoks.length:null;
   const fl1=cE.reduce((a,e)=>a+(e.flights||[]).filter(f=>f.alive&&f.hull>0).length,0);return{retreat:!!(rtEv()&&rtEv().retreat),D0,sh,capHull,wing:fl0?fl1/fl0:null,lvl:R2&&typeof stationLevel==='function'?stationLevel(R2):(o2?o2.level:0),won,t:Math.round(x),alive,n:cls.length,owner:t.owner,where:t.sector,lock:t.target?outLockBars(t.sector,att):false,gar:(S.gar&&S.gar[(t.target?'O.'+t.target:'S.'+t.st)]||{m:[]}).m.length}};
 window.SG_ABS=function(att,kind,def,cls,tier){if(cls.some(c=>c==='escort'||c==='destroyer'||c==='carrier'))return{won:0,lost:0,skip:1};S=JSON.parse(_SNAP);W=null;for(const k in WORLDS)delete WORLDS[k];const t=SG_T(kind,def,att);if(!t)return null;
   const ev=SG_EV(att,t,cls,tier);S.events.push(ev);const v0=invValue(ev.force);const of=finishOffensive;finishOffensive=function(e){if(e===ev)e._left=invValue(e.force||{});return of.apply(this,arguments)};try{resolveAbstract(ev)}finally{finishOffensive=of}return{won:SG_OUT(att,t),lost:1-(ev._left!=null?ev._left:0)/Math.max(1,v0)}};
 return 'ok'})()"""
async def main():
  async with async_playwright() as p:
    br=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await br.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    GALS=int(os.environ.get('GALS','3'));ALL={};RES={}
    for g in range(GALS):
     await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
     await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
     print('galaxy',g,await ev(SETUP),flush=True)
     for j in JOBS:
        name,att,kind,dfn,cls,tier=j;a=json.dumps
        L=ALL.setdefault(name,{'L':[],'A':[]})['L'];A=ALL[name]['A']
        for k in range(max(1,N//GALS)):
          r=json.loads(await ev(f"JSON.stringify(SG_LIVE({a(att)},{a(kind)},{a(dfn)},{a(cls)},{tier},{MAXT}))"))
          if r is None:break
          L.append(r)
          q=json.loads(await ev(f"JSON.stringify(SG_ABS({a(att)},{a(kind)},{a(dfn)},{a(cls)},{tier}))"));A.append(q)
        if not L:continue
        row={'name':name,'live_win':round(sum(x['won'] for x in L)/len(L),2),'abs_win':round(sum(x['won'] for x in A)/len(A),2),'live_alive':round(sum(x['alive']/x['n'] for x in L)/len(L),2),'abs_lost':round(sum(x['lost'] for x in A)/len(A),2),'secs':round(sum(x['t'] for x in L)/len(L)),'n':len(L),'where':sorted(set(x.get('where') for x in L)),'locked':sum(1 for x in L if x.get('lock')),'gar':round(sum(x.get('gar',0) for x in L)/len(L),1),'sHull':round(sum(x.get('sh',0) for x in L)/len(L),2),'capHull':(round(sum(x['capHull'] for x in L)/len(L),2) if L[0].get('capHull') is not None else None),'lvl':sorted(set(x.get('lvl') for x in L)),'wingLeft':(round(sum(x['wing'] for x in L if x.get('wing') is not None)/max(1,sum(1 for x in L if x.get('wing') is not None)),2) if any(x.get('wing') is not None for x in L) else None)}
        RES[name]=row;print(json.dumps(row),flush=True);json.dump(list(RES.values()),open(OUT,'w'))
    print('errors',errs[:3]);await br.close()
asyncio.run(main())
