// usage: node render.js PAGE OUTDIR TAG
const {chromium}=require('playwright');const [,,PAGE,OUT,TAG]=process.argv;
const VIEWS=['wide','side','front','muzzle'];
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:640,height:440},deviceScaleFactor:2});const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await pg.goto('file://'+PAGE+'?name=Tester',{waitUntil:'domcontentloaded'});await pg.waitForFunction('window.__dg&&__dg.ev("MDL.ready")',null,{timeout:90000});
await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.waitForTimeout(3500);
const ev=c=>pg.evaluate(c=>__dg.ev(c),c);
await pg.addStyleTag({content:'body *{visibility:hidden !important} #gl{visibility:visible !important}'});
const SIDS=JSON.parse(await ev(`JSON.stringify([Object.values(S.stations).find(R=>R.owner==='brood'&&R.kind==='depot').sid,'bl'])`));for(const[si,sid0]of SIDS.entries()){const sid=sid0,nm=['node','hive'][si];
  console.log(await ev(`(()=>{const P=S.player;if(P.docked)undock();exitSector();W=null;P.sector='${sid}';enterSector('${sid}');const SE=W.stationEnt;cam.mode='cockpit';window.__V={v:'wide',ti:${process.env.TI||0}};window.__last=0;
    try{wkDescs=function(){return[]}}catch(e){}
    updateCamera=function(){const E=W.stationEnt,p=W.player,V=__V;for(const e of W.ents)if(e!==p&&e.type==='ship')e.alive=false;p.x=E.x+9000;p.y=E.y-9000;p.z=E.z+9000;p.vx=p.vy=p.vz=0;p.shield=p.st.shield;p.hull=p.st.hull;E.shield=0;E.lastHit=-99;cam.fov=34;
      const tu=E.turrets[V.ti%E.turrets.length],u={x:0,y:0,z:0};qRot(E.q,tu.p[0],tu.p[1],tu.p[2],u);const Px=E.x+u.x,Py=E.y+u.y,Pz=E.z+u.z;
      let n=tu.n?qRot(E.q,tu.n[0],tu.n[1],tu.n[2],{x:0,y:0,z:0}):(()=>{const l=Math.hypot(u.x,u.y,u.z)||1;return{x:u.x/l,y:u.y/l,z:u.z/l}})();
      let t1={x:n.y,y:-n.x,z:0};if(Math.hypot(t1.x,t1.y)<.2)t1={x:0,y:n.z,z:-n.y};let l=Math.hypot(t1.x,t1.y,t1.z);t1.x/=l;t1.y/=l;t1.z/=l;const t2={x:n.y*t1.z-n.z*t1.y,y:n.z*t1.x-n.x*t1.z,z:n.x*t1.y-n.y*t1.x};
      let A={x:t1.x*.85+n.x*.5,y:t1.y*.85+n.y*.5,z:t1.z*.85+n.z*.5};l=Math.hypot(A.x,A.y,A.z);A.x/=l;A.y/=l;A.z/=l;
      const at=(a,nn,s)=>({x:Px+A.x*a+n.x*nn+t2.x*s,y:Py+A.y*a+n.y*nn+t2.y*s,z:Pz+A.z*a+n.z*nn+t2.z*s});let c,look;
      if(V.v==='wide'){const d=E.kind==='hive'?760:560;c={x:E.x+Math.cos(.7)*Math.cos(.35)*d,y:E.y+Math.sin(.35)*d,z:E.z+Math.sin(.7)*Math.cos(.35)*d};look={x:E.x,y:E.y,z:E.z}}
      else if(V.v==='side'){c=at(45,22,150);look=at(45,2,0)}else if(V.v==='front'){c=at(95,18,52);look=at(6,-4,0)}else{c=at(52,60,-70);look=at(8,-4,0)}
      cam.x=c.x;cam.y=c.y;cam.z=c.z;qLook(look.x-c.x,look.y-c.y,look.z-c.z,n.x,n.y,n.z,cam.q);if(V.v==='wide')qLook(look.x-c.x,look.y-c.y,look.z-c.z,0,1,0,cam.q);
      for(const t of E.turrets){t.cool=99;if(t!==tu&&V.v==='wide'){const q={x:0,y:0,z:0};qRot(E.q,t.p[0],t.p[1],t.p[2],q);const ll=Math.hypot(q.x,q.y,q.z)||1;const d={x:c.x-E.x-q.x,y:c.y-E.y-q.y,z:c.z-E.z-q.z},dl=Math.hypot(d.x,d.y,d.z);t.aim={x:q.x/ll*.6+d.x/dl*.6,y:q.y/ll*.6+d.y/dl*.6,z:q.z/ll*.6+d.z/dl*.6}}}
      tu.aim=A;if(V.v!=='wide'&&W.t-__last>.16){__last=W.t;const tg=at(900,0,0);tg.vx=tg.vy=tg.vz=0;tu.aim=turretShot({x:Px,y:Py,z:Pz},tg,${process.env.SPD||420},0,'brood',22*${sid==='bl'?1:1},1);tu.aim=A}
      if(V.v==='wide'&&W.t-__last>.3){__last=W.t;for(const t of E.turrets){const q={x:0,y:0,z:0};qRot(E.q,t.p[0],t.p[1],t.p[2],q);const wp={x:E.x+q.x,y:E.y+q.y,z:E.z+q.z};const tg={x:wp.x+t.aim.x*900,y:wp.y+t.aim.y*900,z:wp.z+t.aim.z*900,vx:0,vy:0,vz:0};const a=t.aim;turretShot(wp,tg,420,0,'brood',22,1);t.aim=a}}};
    return JSON.stringify({sid:'${sid}',kind:SE.kind,fac:SE.fac,n:SE.turrets.length,hasN:!!SE.turrets[0].n,p:SE.turrets.map(t=>t.p.map(Math.round))})})()`));
  for(const v of VIEWS){await ev(`(()=>{__V.v='${v}';return 1})()`);await pg.waitForTimeout(1600);await pg.locator('#gl').screenshot({path:`${OUT}/${TAG}_${nm}_${v}.png`})}}
console.log('errors',errs.slice(0,4));await b.close()})();
