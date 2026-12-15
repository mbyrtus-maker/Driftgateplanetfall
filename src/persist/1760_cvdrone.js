// ============================================================ a service drone on the corvette's crew deck (Matt, 15 Dec 2026; persistent galaxy only)
// Matt, of a white lump in his corvette's bunk room: "not sure what this is on the floor of my corvette but go ahead and turn it
// into a random cute service drone". The lump was the captain's armchair cushion, placed in the deck's frame instead of the
// chair's (1450_cvupdeck.js, now on its chair). In its place a small service drone now hovers about the crew deck: a round
// pearl body with a face screen, two big eyes that blink, blush marks, an antenna whose tip blinks, two ducted fans that spin
// and a little tool arm. It drifts up and down the bunk room's aisle, bobbing and leaning as it goes, turns to look at you
// when you come near and backs off if you walk at it. F beside it says hello (a chirp and a line).
// Graphics and the walk only, on each pilot's own screen: nothing is saved or sent, and the galaxy server's own page draws none.
const CVDRN={on:1,hy:1.05,sp:.45,x0:-1.6,x1:1.2,z0:-5.4,z1:1.0,s:null,t:0,
  says:['It chirps and spins once, delighted to see you.','It beeps twice and polishes the rail beside you with its little arm.',
    'It blinks at you, then goes back to dusting the top bunks.','It hums a short tune and bobs on the spot.',
    'Its screen shows a heart for a moment. Then a fault code. Then the heart again.','It scans your boots, tuts, and wipes a smear off the deck.']};
function cvdrOn(){return CVDRN.on&&W&&W.cvBr&&!CVUP.off&&!(typeof RGX!=='undefined'&&RGX.srv)}
function cvdrCols(){const fac=S.unb?'pirate':S.player.faction,line=cvBrLine(fac),pal=mdlPal(line==='freehold'?fmFac(fac):line),T=cvBrSty(line,pal);
  return{line,BD:[.88,.89,.9],MD:[.62,.64,.68],D:[.16,.17,.2],A2:T.AC||T.GL,LT:T.GL?mixC(T.GL,[.5,1,1],.4):[.45,.95,1],SC:[.03,.04,.06],BL:[1,.5,.6]}}
// the drone's meshes, by line: the body, its eyes (blink), the antenna's tip (blinks), one fan rotor (spins)
function cvdrMeshes(){const C=cvdrCols(),key='cvdrn|'+C.line+'|'+C.A2.map(v=>Math.round(v*20)).join('');if(MESH[key])return MESH[key];
  const rx=cvRx(Math.PI/2),RZ=a=>qAxis(0,0,1,a,q0());
  const b=new GB();
  b.set(0,0,0,null,1,.88,1).sphere(.16,8,14,C.BD);b.set(0,-.005,0).torus(.158,.013,16,4,C.A2);
  b.set(0,0,.145,rx).cyl(.105,.115,.06,16,C.MD);b.set(0,0,.176,rx).cyl(.1,.1,.006,16,C.SC,.15);
  for(const s of[-1,1])b.set(s*.082,-.035,.178,rx).cyl(.018,.018,.004,10,C.BL,.55);
  b.set(0,.13,-.02).cyl(.04,.06,.03,10,C.MD);b.set(0,.2,-.03,cvRx(-.2)).cyl(.006,.008,.13,5,C.D);
  for(const s of[-1,1]){b.set(s*.17,.02,0,RZ(Math.PI/2)).cyl(.026,.032,.07,8,C.MD);b.set(s*.25,.03,0).torus(.075,.016,14,4,C.BD);b.set(s*.25,.012,0).torus(.069,.005,14,3,C.LT,.7);
    b.set(s*.25,.03,0).cyl(.018,.018,.04,6,C.D);for(let i=0;i<3;i++)b.set(s*.25,.022,0,cvRy(i*TAU/3+.4)).box(.008,.006,.13,C.D)}
  b.set(0,-.14,.02).cyl(.035,.045,.03,8,C.MD);b.set(0,-.18,.05,cvRx(.5)).cyl(.009,.009,.07,5,C.D);for(const s of[-1,1])b.set(s*.012,-.215,.075,RZ(s*.4)).box(.008,.03,.008,C.D);
  const e=new GB();for(const s of[-1,1]){e.set(s*.042,.012,.18,rx,1,1,1.25).cyl(.022,.022,.004,12,C.LT,1);e.set(s*.036,.024,.1815,rx).cyl(.007,.007,.003,8,[1,1,1],1)}
  e.set(0,-.03,.18,null).box(.03,.005,.003,C.LT,.9);
  const t=new GB();t.set(0,0,0).sphere(.017,5,8,[1,.4,.35],1);
  const r=new GB();for(let i=0;i<4;i++)r.set(0,0,0,cvRy(i*Math.PI/2+.3),1,1,1).box(.1,.004,.022,[.55,.57,.6]);
  return MESH[key]={body:b.upload(),eyes:e.upload(),tip:t.upload(),rot:r.upload()}}
// where it drifts: up and down the aisle, curious about you when you're upstairs
function cvdrStep(dt){let D=CVDRN.s;const B=W.cvBr;if(!D)D=CVDRN.s={x:.1,z:-.2,yaw:0,lean:0,tx:.1,tz:-.2,wait:2,blink:3,hop:0,fan:0,vx:0,vz:0};
  dt=Math.min(.1,Math.max(0,dt||0));D.fan+=dt*38;D.blink-=dt;if(D.blink<-.14)D.blink=2+Math.random()*4;D.hop=Math.max(0,D.hop-dt);
  const up=B.lv===1&&!B.climb,dp=up?Math.hypot(B.x-D.x,B.z-D.z):99;
  if(dp<.95){const k=(.95-dp)/(dp||.01);D.tx=D.x-(B.x-D.x)*k*1.6;D.tz=D.z-(B.z-D.z)*k*1.6;D.wait=1}
  else if(Math.hypot(D.tx-D.x,D.tz-D.z)<.15){D.wait-=dt;if(D.wait<=0){D.tx=CVDRN.x0+Math.random()*(CVDRN.x1-CVDRN.x0);D.tz=CVDRN.z0+Math.random()*(CVDRN.z1-CVDRN.z0);D.wait=1.5+Math.random()*3.5}}
  D.tx=clamp(D.tx,CVDRN.x0,CVDRN.x1);D.tz=clamp(D.tz,CVDRN.z0,CVDRN.z1);
  const dx=D.tx-D.x,dz=D.tz-D.z,d=Math.hypot(dx,dz),v=Math.min(CVDRN.sp,d*1.2),ax=d>.01?dx/d*v:0,az=d>.01?dz/d*v:0;
  D.vx+=(ax-D.vx)*Math.min(1,dt*2.5);D.vz+=(az-D.vz)*Math.min(1,dt*2.5);D.x+=D.vx*dt;D.z+=D.vz*dt;
  const sp=Math.hypot(D.vx,D.vz),look=dp<2.6?Math.atan2(B.x-D.x,B.z-D.z):sp>.05?Math.atan2(D.vx,D.vz):D.yaw;
  let dy=look-D.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;D.yaw+=dy*Math.min(1,dt*(D.hop>0?9:3));if(D.hop>0)D.yaw+=dt*TAU*1.6;
  D.lean+=(Math.min(.3,sp*.6)-D.lean)*Math.min(1,dt*3);return D}
function cvdrDraw(){const B=W.cvBr,p=W.player;if(!B||!p)return;const now=performance.now()/1000,dt=CVDRN.t?now-CVDRN.t:0;CVDRN.t=now;
  const D=cvdrStep(dt),M=cvdrMeshes(),oo=cvBrOff(),Y=CVUP.y+CVDRN.hy+Math.sin(now*2.1)*.035+(D.hop>0?Math.sin((1-D.hop/.8)*Math.PI)*.12:0);
  // the body's turn in the ship's frame: its heading, then its lean into the way it moves
  const mv=Math.hypot(D.vx,D.vz),la=mv>.02?Math.atan2(D.vx,D.vz)-D.yaw:0,ql=qMul(cvRy(D.yaw),qMul(cvRy(la),qMul(cvRx(D.lean),cvRy(-la),q0()),q0()),q0()),qw=qMul(p.q,ql,q0());
  const at=(lx,ly,lz)=>{qRot(ql,lx,ly,lz,_u);const x=oo[0]+D.x+_u.x,y=oo[1]+Y+_u.y,z=oo[2]+D.z+_u.z;qRot(p.q,x,y,z,_u);return[p.x+_u.x,p.y+_u.y,p.z+_u.z]};
  qRot(p.q,.2,1,-.28,_u);const l=hyp(_u.x,_u.y,_u.z);G.uniform3f(PM.u.uL,_u.x/l,_u.y/l,_u.z/l);G.uniform3fv(PM.u.uSun,[.62,.6,.56]);G.uniform3fv(PM.u.uAmb,[.5,.5,.52]);
  let c=at(0,0,0);mModel(MM,c[0],c[1],c[2],qw,1,1,1);drawMesh(M.body,MM,ONE3,ZERO3);
  const bl=D.blink<0?.12:1;mModel(MM,c[0],c[1],c[2],qw,1,bl,1);drawMesh(M.eyes,MM,ONE3,ZERO3);
  c=at(0,.27,-.045);const tp=(now%1.6)<.25?[.9,.3,.25]:ZERO3;mModel(MM,c[0],c[1],c[2],qw,1,1,1);drawMesh(M.tip,MM,ONE3,tp);
  for(const s of[-1,1]){c=at(s*.25,.045,0);const qr=qMul(qw,cvRy(D.fan*s),q0());mModel(MM,c[0],c[1],c[2],qr,1,1,1);drawMesh(M.rot,MM,ONE3,ZERO3)}}
{const o=drawWorks;drawWorks=function(t){const r=o.apply(this,arguments);try{if(cvdrOn()){cvdrDraw();useMesh()}}catch(err){if(!cvConErr.n++)console.error(err)}return r}}
// F beside it: say hello
{const o=cvBrStations;cvBrStations=function(P){const L=o.apply(this,arguments);try{const B=W&&W.cvBr,D=CVDRN.s;if(cvdrOn()&&B&&B.lv===1&&D&&B.z<CVUP.pz)L.push({id:'cvbot',x:D.x,z:D.z,name:'Service drone',sub:'say hello'})}catch(e){}return L}}
{const o=cvBrUse;cvBrUse=function(){const B=W&&W.cvBr,s=B&&!B.climb&&cvBrNear();if(s&&s.id==='cvbot'){const D=CVDRN.s;if(D)D.hop=.8;try{SFX.ping()}catch(e){}
    flash(CVDRN.says[Math.random()*CVDRN.says.length|0]);return}return o.apply(this,arguments)}}
