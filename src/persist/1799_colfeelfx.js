// ============================================================ Colonies feel like their current state: the looks (Matt, 16 Dec 2026; persistent galaxy only)
// Matt: "Colonies need to feel like their current state. So if there's brood nests nearby they are attacked by brood. If they are
// rioting it needs to look like it. Etc.." 1796_colfeel.js works out what is happening to a colony (cflMood); this file draws it.
// Graphics only: nothing here touches the simulation, a store, a credit or what the server sends. Everything is drawn from the
// state every pilot's screen already has (S.cols, S.pw, S.hmk), so a guest of the galaxy server sees it all.
//
// Over the colony (in flight, from the dock camera and over the rooftops while you walk its streets):
//  - Brood attack: raiders (the game's own Brood hulls) stream from each nest in reach, dive on the edge of town nearest the
//    nests, strafe it and wheel home; batteries on the rooftops answer with tracer and flak; the blocks they hit burn under
//    purple-black smoke. With the Brood's ground war in the streets the fight is in the core as well.
//  - Riot / breaking away: fires in the core and midtown under black smoke, an orange glow at night, police craft low over
//    the fires with red and blue strobes and a searchlight. Breaking away: about twice as much of everything.
//  - Strike: the industrial districts' lights are out and half the air traffic is gone. Blockade: no liners, a few shuttles.
//    Shortage and blackout thin the traffic too. Blackout: the windows are dark, a few tiles flickering on emergency power.
//  - Siege: flak bursts in the sky and tracer going up from the rooftop batteries. Ground war: tracer and mortar arcs between
//    the drop zones, flashes and fires round them. Bombarded: burning blocks under heavy smoke.
//  - Thriving: fireworks over the core at night.
// On foot (the colony walk, 688_colwalk.js): the plan is rebuilt when the mood changes and its open-air rooms are dressed:
//  - riot: burning barricades, a chanting crowd with placards, a militia line facing it, scorch marks and debris, few walkers;
//  - strike: a picket line with ON STRIKE placards and a brazier by the market;
//  - Brood attack: sandbag walls with militia aiming out toward the nests, red alarm lamps and a pulsing red light, people
//    cowering, a siren now and then, and the raid itself in the sky;
//  - shortage: a queue at the market, RATIONED and SOLD OUT boards; blackout: every lamp out but a few amber emergency lamps;
//  - siege, ground war, bombardment: sandbags, scorch and rubble; newly taken: the new owner's troops on patrol;
//  - thriving: bunting and banners.
// See "Colonies look like what is happening to them: the looks" in PLANETFALL_DESIGN.md.
const CFX={on:true,st:{},mood:{},sm:[],li:[],sk:[],fl:[],maxFire:34,far:15000,boomT:0,err:0};
function cfxErr(e){if(CFX.err++<5)console.error(e)}
function cfxMood(c){const t=performance.now(),m=CFX.mood[c.id];if(m&&t-m.t<800)return m.M;let M;try{M=cflMood(c)}catch(e){M={key:'',brood:0,nests:0,loy:1}}CFX.mood[c.id]={t,M};return M}
function cfxGy(sid,x,z){return pfGas(sid)?coDeck(sid,x,z):Math.max(coGround(sid,x,z),coSea(sid)?0:-1e9)}
// the roof nearest a point: the centre of the nearest block of the colony's own mesh and the top of whatever stands there
function cfxRoof(L,x,z){const g=L.grid;if(!g)return null;let best=null,bd=1e9;const C=[];
  for(let gx=Math.floor((x-110)/200);gx<=Math.floor((x+110)/200);gx++)for(let gz=Math.floor((z-110)/200);gz<=Math.floor((z+110)/200);gz++)for(const b of g.get(gx+','+gz)||[]){C.push(b);
    if(Math.min(b.x1-b.x0,b.z1-b.z0)<14)continue;const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,d=hyp(cx-x,cz-z);if(d<bd){bd=d;best={x:cx,z:cz,y:b.y1,w:Math.min(b.x1-b.x0,b.z1-b.z0)}}}
  if(!best||bd>150)return null;for(const b of C)if(b.x0<=best.x&&b.x1>=best.x&&b.z0<=best.z&&b.z1>=best.z&&b.y1>best.y)best.y=b.y1;return best}
// the highest roof within r of a point (what a low flier must clear)
function cfxTop(L,x,z,r){const g=L.grid;let t=-1e9;if(!g)return 0;for(let gx=Math.floor((x-r)/200);gx<=Math.floor((x+r)/200);gx++)for(let gz=Math.floor((z-r)/200);gz<=Math.floor((z+r)/200);gz++)for(const b of g.get(gx+','+gz)||[])if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r&&b.y1>t)t=b.y1;return t}
function cfxSideC(s){if(s==='brood')return[.82,.42,1];if(s==='rebels')return[1,.5,.3];try{return rgb(sideCol(s==='player'?'player':s))}catch(e){return[.6,.8,1]}}
// ---- what burns, who shoots and who flies, worked out once for a colony's layout and mood
function cfxState(c,M,L){const key=L.key+'|'+M.key+'|'+M.nests+'|'+(M.war?M.war.att+M.war.ph:'');let s=CFX.st[c.id];if(s&&s.key===key)return s;
  s=CFX.st[c.id]={key,fires:[],guns:[],raid:[],cops:[],nf:0};const B=L.B,id=c.id,st=c.stage,HM=CO_HMAX[st],w=S.pw&&S.pw[c.sid];
  const add=(b,k,sz)=>{if(s.fires.length>=CFX.maxFire)return null;const r=cfxRoof(L,b.x,b.z);if(!r)return null;if(s.fires.some(f=>hyp(f.x-r.x,f.z-r.z)<70))return null;
    const f={x:r.x,y:PF.Y+r.y,z:r.z,k,s:sz*(.75+.5*coRnd(id,b.li,92)),ph:coRnd(id,b.li,91)*9,w:r.w};s.fires.push(f);return f};
  const pick=(F,n,key2,k,sz)=>{const C=[];for(const b of B){if(b.zn==='agri')continue;if(F&&!F(b))continue;C.push([key2(b),b])}C.sort((a,b)=>a[0]-b[0]);let m=0;for(let i=0;i<C.length&&m<n;i++)if(add(C[i][1],k,sz))m++;return m};
  const low=b=>coRnd(id,b.li,93)*.6+b.h/HM*.35+b.t*2.2;
  // the Brood: the blocks nearest the nests burn, the rooftops behind them shoot back
  let src=[];if(M.brood){try{src=cflNests(c)}catch(e){}if(!src.length&&w&&w.cs)src=[{x:w.cs.x,z:w.cs.z,seed:1}];s.src=src}
  if(M.brood&&src.length){const nd=b=>{let m=1e9;for(const n of src)m=Math.min(m,hyp(b.x-n.x,b.z-n.z));return m};
    pick(null,M.brood===1?2+Math.min(4,src.length)*2:M.brood===2?10:8,b=>nd(b)+coRnd(id,b.li,94)*500,'b',1.1);
    const C=B.filter(b=>b.zn!=='agri').map(b=>[nd(b)+coRnd(id,b.li,96)*300,b]).sort((a,b)=>a[0]-b[0]);
    for(const i of[3,7,12,18,25]){if(s.guns.length>=3+Math.min(2,st)||!C[i])continue;const r=cfxRoof(L,C[i][1].x,C[i][1].z);if(r&&!s.fires.some(f=>hyp(f.x-r.x,f.z-r.z)<40))s.guns.push({x:r.x,y:PF.Y+r.y+4,z:r.z,nf:0,ph:i})}
    // the raiders: from a nest up and over, down onto a burning block, across it and round for home
    const T=s.fires.filter(f=>f.k==='b'),n=clamp(2+2*Math.min(src.length,4)+(M.brood-1)*2,3,12);
    if(T.length)for(let i=0;i<n;i++){const N=src[i%src.length],tg=T[(i*3+1)%T.length],r=k=>coRnd(id,700+i,k),ny=PF.Y+cfxGy(c.sid,N.x,N.z)+70;let dx=tg.x-N.x,dz=tg.z-N.z;const D=hyp(dx,dz)||1;dx/=D;dz/=D;
        const sd=i%2?1:-1,px=-dz*sd,pz=dx*sd,hi=Math.max(ny,tg.y)+320+r(1)*220,ty=tg.y+38+r(5)*20;
        const P=[[N.x,ny,N.z],[N.x+dx*D*.45+px*(120+r(2)*220),hi,N.z+dz*D*.45+pz*(120+r(2)*220)],[tg.x-dx*520,tg.y+250+r(3)*80,tg.z-dz*520],[tg.x,ty,tg.z],[tg.x+dx*430+px*480,tg.y+300+r(4)*120,tg.z+dz*430+pz*480],[N.x+dx*D*.5-px*(320+r(6)*200),hi+90,N.z+dz*D*.5-pz*(320+r(6)*200)]];
        const cum=[0];for(let k=0;k<P.length;k++){const a=P[k],b=P[(k+1)%P.length];cum.push(cum[k]+hyp(b[0]-a[0],b[1]-a[1],b[2]-a[2]))}
        s.raid.push({P,cum,len:cum[P.length],sp:190+r(7)*60,ph:r(8),tg,big:i%4===3,u:0,p:{x:N.x,y:ny,z:N.z}})}}
  // the Brood's ground war and a power's: fires round the drop zones (and through the core when it is the Brood's)
  const W2=w&&w.war;if(W2&&W2.ph==='ground'&&W2.z){for(const z of W2.z)pick(null,2+(st>1?1:0),b=>hyp(b.x-z.x,b.z-z.z),'g',1.15);if(W2.att==='brood'){const n=5+2*st;if(pick(b=>b.zn==='core'||b.zn==='mid',n,low,'g',1.2)<n)pick(null,3,low,'g',1.2)}}
  // riot and breaking away: the core and the midtown burn
  if(M.riot||M.breaking){const n=(M.breaking?7:4)+st*(M.breaking?4:2),got=pick(b=>b.zn==='core'||b.zn==='mid',n,low,'r',M.breaking?1.25:1);if(got<n)pick(null,n-got,low,'r',1);
    const R=s.fires.filter(f=>f.k==='r'),nc=R.length?Math.min(6,2+st+(M.breaking?2:0)):0;
    for(let i=0;i<nc;i++){const f=R[(i*2)%R.length],rr=150+70*coRnd(id,800+i,1),top=cfxTop(L,f.x,f.z,rr+40);s.cops.push({f,rr,y:PF.Y+top+45+30*coRnd(id,800+i,2),w:(i%2?1:-1)*(34+10*coRnd(id,800+i,3))/rr,ph:coRnd(id,800+i,4)*TAU})}}
  // a bombardment: whole blocks burn
  if(M.bombed)pick(null,5+3*st,b=>coRnd(id,b.li,95),'m',1.5);
  // a siege: the rooftop batteries
  if(M.siege){const C=B.filter(b=>b.zn!=='agri'&&b.zn!=='port').map(b=>[coRnd(id,b.li,97),b]).sort((a,b)=>a[0]-b[0]);for(let i=0;i<C.length&&s.guns.length<3+st;i++){const r=cfxRoof(L,C[i][1].x,C[i][1].z);if(r)s.guns.push({x:r.x,y:PF.Y+r.y+4,z:r.z,nf:0,ph:i,sky:1})}}
  return s}
// ---- the three lists a frame fills: smoke puffs, lights and streaks
function cfxSm(x,y,z,s,a,c){CFX.sm.push(x,y,z,s,a,c[0],c[1],c[2])}
function cfxLi(x,y,z,s,c,a){CFX.li.push(x,y,z,s,c[0],c[1],c[2],a)}
function cfxSk(x1,y1,z1,x2,y2,z2,w,c,a){w=Math.max(w,hyp(x1-cam.x,y1-cam.y,z1-cam.z)*.002);CFX.sk.push(x1,y1,z1,x2,y2,z2,w,c[0],c[1],c[2],a)}
function cfxFlushBB(vp){if(!BBn)return;G.useProgram(PB.p);G.uniformMatrix4fv(PB.u.uVP,false,vp);G.bindBuffer(G.ARRAY_BUFFER,GEN.bb.buf);G.bufferData(G.ARRAY_BUFFER,GEN.bb.arr.subarray(0,BBn*9),G.DYNAMIC_DRAW);attribs([3,4,2],9);G.drawArrays(G.TRIANGLES,0,BBn);BBn=0;curMesh=null}
// the pass: smoke darkens what is behind it and adds its own dim grey (as flak smoke does, 673_flakfx.js), then the lights
const _cfxC=[0,0,0];
function cfxPass(vp,day){const sm=CFX.sm,li=CFX.li,sk=CFX.sk;if(!sm.length&&!li.length&&!sk.length)return;
  G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL);G.depthMask(false);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);cfxFlushBB(vp);const c=_cfxC;
  if(sm.length){for(let i=0;i<sm.length;i+=8){c[0]=c[1]=c[2]=1;sprite(sm[i],sm[i+1],sm[i+2],sm[i+3],c,Math.min(1,sm[i+4]*1.7))}G.blendFunc(G.ZERO,G.ONE_MINUS_SRC_COLOR);cfxFlushBB(vp);
    for(let i=0;i<sm.length;i+=8){c[0]=sm[i+5];c[1]=sm[i+6];c[2]=sm[i+7];sprite(sm[i],sm[i+1],sm[i+2],sm[i+3],c,sm[i+4]*day)}G.blendFunc(G.ONE,G.ONE);cfxFlushBB(vp)}
  for(let i=0;i<li.length;i+=8){c[0]=li[i+4];c[1]=li[i+5];c[2]=li[i+6];sprite(li[i],li[i+1],li[i+2],li[i+3],c,li[i+7])}
  for(let i=0;i<sk.length;i+=11){c[0]=sk[i+7];c[1]=sk[i+8];c[2]=sk[i+9];streak(sk[i],sk[i+1],sk[i+2],sk[i+3],sk[i+4],sk[i+5],sk[i+6],c,sk[i+10])}
  cfxFlushBB(vp);G.disable(G.BLEND);G.depthMask(true);sm.length=0;li.length=0;sk.length=0}
// ---- pieces of the scene
const CFX_SMK={r:[.1,.1,.11],b:[.2,.12,.25],g:[.14,.13,.13],m:[.15,.13,.11]};
function cfxFire(f,t,wind,night,sev){const d=hyp(f.x-cam.x,f.y-cam.y,f.z-cam.z);if(d>CFX.far)return;const s=f.s*clamp(f.w/48,.8,2.4),H=(300+150*s)*sev;if(!coSee(f.x,f.y+H*.5,f.z,H+300))return;
  const k=1-coFogAt(f.x,f.y,f.z),fl=.8+.2*Math.sin(t*9+f.ph*3)+.12*Math.sin(t*23+f.ph),N=d<3000?16:d<7000?11:6;
  cfxLi(f.x,f.y+10*s,f.z,30*s*fl,[1,.48,.12],k);cfxLi(f.x,f.y+8*s,f.z,16*s,[1,.8,.4],.9*k);
  if(d<8000){cfxLi(f.x+Math.sin(t*3+f.ph)*7*s,f.y+26*s,f.z+Math.cos(t*2.3+f.ph)*7*s,20*s*fl,[1,.62,.2],.85*k);cfxLi(f.x-Math.sin(t*2.1+f.ph)*8*s,f.y+18*s,f.z+Math.sin(t*2.9+f.ph)*8*s,17*s*fl,[1,.5,.14],.8*k);cfxLi(f.x,f.y+42*s+6*Math.sin(t*6+f.ph),f.z,12*s,[1,.8,.45],.6*k)}
  if(night>.05){cfxLi(f.x,f.y+25*s,f.z,(130+40*fl)*s,[1,.42,.1],.34*night*k);cfxLi(f.x,f.y+60*s,f.z,(300+60*fl)*s,[1,.36,.08],.13*night*k)}
  const tint=CFX_SMK[f.k]||CFX_SMK.r;for(let j=0;j<N;j++){const u=(t*.035*(.8+.4*((j*7)%5)/5)+j/N+f.ph)%1,e=Math.pow(u,1.4),sz=(26+95*u)*s*sev,a=Math.min(1,u*10)*Math.pow(1-u,1.1)*.62*k;if(a<.015)continue;
    cfxSm(f.x+wind.x*e*H*.55+Math.sin(j*2.1+t*.2)*12*u*s,f.y+14*s+u*H,f.z+wind.z*e*H*.55+Math.cos(j*1.7+t*.17)*12*u*s,sz,a,u<.16&&night>.3?[.55,.26,.08]:tint)}}
// a burst kept for a few seconds: a hit on a block, a flak shell
function cfxBurst(x,y,z,k,s){if(CFX.fl.length>40)CFX.fl.shift();CFX.fl.push({x,y,z,k,s:s||1,t0:W.t,r:Math.random()})}
function cfxBursts(t,wind){CFX.fl=CFX.fl.filter(b=>t-b.t0<6&&t>=b.t0);for(const b of CFX.fl){const a=t-b.t0,s=b.s;if(!coSee(b.x,b.y,b.z,200))continue;const k=1-coFogAt(b.x,b.y,b.z);
    if(b.k==='hit'){if(a<.5)cfxLi(b.x,b.y,b.z,(30+70*(a/.5))*s,[1,.75,.4],(1-a/.5)*k);if(a<1.6)for(let i=0;i<5;i++){const an=i*1.26+b.r*6,r=(12+60*a)*s;cfxLi(b.x+Math.cos(an)*r,b.y+a*50-a*a*22+i*3,b.z+Math.sin(an)*r,4*s,[1,.7,.3],(1-a/1.6)*k)}
      cfxSm(b.x+wind.x*a*10,b.y+10+a*22,b.z+wind.z*a*10,(22+16*a)*s,Math.min(1,a*4)*(1-a/6)*.8*k,CFX_SMK.g)}
    else{if(a<.35)cfxLi(b.x,b.y,b.z,80*s,[1,.92,.75],(1-a/.35)*k);if(a<1.2)cfxLi(b.x,b.y,b.z,36*s,[1,.55,.2],(1-a/1.2)*.8*k);
      for(let i=0;i<3;i++){const an=i*2.1+b.r*6;cfxSm(b.x+Math.cos(an)*9*s+wind.x*a*6,b.y+Math.sin(an*1.3)*7*s+a*3,b.z+Math.sin(an)*9*s+wind.z*a*6,(20+7*a)*s,Math.min(1,a*5)*(1-a/6)*.7*k,[.16,.15,.15])}}}}
function cfxSpl(P,u,o){const n=P.length,i0=Math.floor(u),i=((i0%n)+n)%n,t=u-i0,a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n],t2=t*t,t3=t2*t;
  for(let k=0;k<3;k++)o[k]=.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3);return o}
function cfxRaidU(R,dist){let s=((dist%R.len)+R.len)%R.len,i=0;while(i<R.P.length-1&&s>R.cum[i+1])i++;return i+(s-R.cum[i])/((R.cum[i+1]-R.cum[i])||1)}
const _cfa=[0,0,0],_cfb=[0,0,0],_cfqa={x:0,y:0,z:0,w:1},_cfqb={x:0,y:0,z:0,w:1},_cfTn=new Float32Array(3),_cfEm=new Float32Array(3);
// a craft drawn at p heading for n, in the colony's haze
function cfxCraft(mesh,p,n,sc,bank,tint){const dx=n[0]-p[0],dy=n[1]-p[1],dz=n[2]-p[2],hl=hyp(dx,dz);qAxis(0,1,0,Math.atan2(dx,dz),_cfqa);qMul(_cfqa,qAxis(1,0,0,-clamp(Math.atan2(dy,hl+1e-6),-.9,.9),_cfqb),_cfqa);if(bank)qMul(_cfqa,qAxis(0,0,1,bank,_cfqb),_cfqa);
  const Lk=W.pfLook,hz=Lk?Lk.hor:ZERO3,F=coFogAt(p[0],p[1],p[2]),k=1-F;_cfTn[0]=k*tint[0];_cfTn[1]=k*tint[1];_cfTn[2]=k*tint[2];_cfEm[0]=hz[0]*F;_cfEm[1]=hz[1]*F;_cfEm[2]=hz[2]*F;mModel(MM,p[0],p[1],p[2],_cfqa,sc,sc,sc);drawMesh(mesh,MM,_cfTn,_cfEm)}
function cfxCopMesh(){if(MESH.cfxCop)return MESH.cfxCop;const g=new GB(),B=[.12,.14,.2],Wt=[.86,.88,.92],Gl=[.2,.3,.42];g.set(0,0,0).box(5,2.6,11,B);g.set(0,.5,5.5).box(4.2,1.8,3,Gl,.3);g.set(0,1.6,-1).box(3.6,.7,5,Wt);
  for(const s of[-1,1]){g.set(s*4.6,.2,-1).box(3.4,1,4.4,Wt);g.set(s*6.4,.2,-1).cyl(2.2,2.2,1.2,8,B,0);g.set(s*1.6,.9,-6.6).box(.5,2.6,2.4,B)}g.set(0,2.2,1).box(3.2,.5,.9,[.7,.75,.9],.6);return MESH.cfxCop=g.upload()}
// the Brood's raid: raiders on their runs, their fire, the rooftops' answer
function cfxRaid(c,s,t,M){let bm=null;try{bm=[shipMesh('brood','interceptor').hull,shipMesh('brood','bomber').hull]}catch(e){}
  const P=_cfa,N=_cfb,sid=c.sid;
  for(let i=0;i<s.raid.length;i++){const R=s.raid[i],dist=t*R.sp+R.ph*R.len,u=cfxRaidU(R,dist);cfxSpl(R.P,u,P);cfxSpl(R.P,cfxRaidU(R,dist+14),N);
    const g=PF.Y+cfxGy(sid,P[0],P[2])+45;if(P[1]<g){N[1]+=g-P[1];P[1]=g}R.p.x=P[0];R.p.y=P[1];R.p.z=P[2];const u0=R.u;R.u=u;
    if(u0<3&&u>=3&&u-u0<1){cfxBurst(R.tg.x,R.tg.y+6,R.tg.z,'hit',1.1);if(t-CFX.boomT>1.4&&hyp(R.tg.x-cam.x,R.tg.y-cam.y,R.tg.z-cam.z)<3400){CFX.boomT=t;try{fxBoom({x:R.tg.x,y:R.tg.y+8,z:R.tg.z},38,'#ff9a50')}catch(e){}}}
    if(!coSee(P[0],P[1],P[2],80))continue;const sc=R.big?30:21;if(bm&&bm[R.big?1:0])cfxCraft(bm[R.big?1:0],P,N,sc,0,ONE3);
    const k=1-coFogAt(P[0],P[1],P[2]);cfxLi(P[0]-(N[0]-P[0])*.9,P[1]-(N[1]-P[1])*.9,P[2]-(N[2]-P[2])*.9,sc*.5,[.8,.35,1],.8*k);
    // the strafing run: spore bolts down onto the block
    if(u>=2.05&&u<3){const T=R.tg;for(let j=0;j<3;j++){const f=(t*2.4+j/3+i*.31)%1,f2=Math.min(1,f+.05);cfxSk(P[0]+(T.x-P[0])*f,P[1]+(T.y-P[1])*f,P[2]+(T.z-P[2])*f,P[0]+(T.x-P[0])*f2,P[1]+(T.y-P[1])*f2,P[2]+(T.z-P[2])*f2,3.4,[.85,.4,1],.95*k)}
      cfxLi(T.x+Math.sin(t*31+i)*8,T.y+5,T.z+Math.cos(t*27+i)*8,16+8*Math.sin(t*40+i),[1,.6,.9],.7*k)}}
  // the rooftop batteries: tracer at the nearest raider on its run, and flak round it
  for(let gi=0;gi<s.guns.length;gi++){const g=s.guns[gi];if(g.sky)continue;let best=null,bd=2600;for(const R of s.raid){if(R.u<1||R.u>4.7)continue;const d=hyp(R.p.x-g.x,R.p.y-g.y,R.p.z-g.z);if(d<bd){bd=d;best=R}}if(!best)continue;
    const dx=best.p.x-g.x,dy=best.p.y-g.y,dz=best.p.z-g.z,k=1-coFogAt(g.x,g.y,g.z);
    for(let j=0;j<6;j++){const f=(t*1.7+j/6+gi*.23)%1,f2=f+38/bd,wob=Math.sin(j*3.3+gi)*.02;cfxSk(g.x+dx*(f+wob),g.y+dy*f,g.z+dz*(f-wob),g.x+dx*(f2+wob),g.y+dy*f2,g.z+dz*(f2-wob),2.6,[1,.8,.35],.9*(1-f*.45)*k)}
    cfxLi(g.x,g.y,g.z,9+5*Math.sin(t*37+gi),[1,.85,.5],.8*k);
    if(t>g.nf){g.nf=t+.5+Math.random()*.9;const o=rdir();cfxBurst(best.p.x+o.x*(50+Math.random()*80),best.p.y+o.y*50,best.p.z+o.z*(50+Math.random()*80),'flak',1)}}}
// a ground war: flashes round the drop zones, tracer and mortar arcs between them (S.pw[sid].war.z holds the zones)
function cfxWar(c,W2,t){const Z=W2.z||[],ca=cfxSideC(W2.att),cd=cfxSideC(W2.def),n=Z.length,sid=c.sid;if(!n)return;
  for(let zi=0;zi<n;zi++){const z=Z[zi],gy=PF.Y+cfxGy(sid,z.x,z.z);if(hyp(z.x-cam.x,z.z-cam.z)>CFX.far)continue;
    for(let k=0;k<3;k++){const q=t*1.3+k*.37+zi*.61,sl=Math.floor(q),a=(q-sl)/1.3;if(a>.45)continue;const an=coRnd(sl,zi*7+k,1)*TAU,r=40+coRnd(sl,zi*7+k,2)*240,x=z.x+Math.cos(an)*r,zz=z.z+Math.sin(an)*r,fy=PF.Y+cfxGy(sid,x,zz)+14+coRnd(sl,zi*7+k,3)*70;
      cfxLi(x,fy,zz,22+60*(a/.45),k%2?mixC(ca,[1,.8,.5],.5):[1,.78,.45],(1-a/.45)*(1-coFogAt(x,fy,zz)))}
    const o=n>1?Z[(zi+1)%n]:{x:c.x,z:c.z},oy=PF.Y+cfxGy(sid,o.x,o.z),D=hyp(o.x-z.x,o.z-z.z)||1;if(n===2&&zi===1)continue;
    for(let dir=0;dir<2;dir++){const A=dir?o:z,B2=dir?z:o,ay=(dir?oy:gy)+70,by=(dir?gy:oy)+70,col=(dir?(o.own||'d'):(z.own||'d'))==='a'?ca:cd;
      for(let j=0;j<4;j++){const f=(t*.55*(900/Math.max(500,D))+j/4+zi*.19+dir*.4)%1,f2=Math.min(1,f+45/D),sx=Math.sin(j*2.7+dir)*30;
        cfxSk(A.x+(B2.x-A.x)*f+sx,ay+(by-ay)*f,A.z+(B2.z-A.z)*f+sx,A.x+(B2.x-A.x)*f2+sx,ay+(by-ay)*f2,A.z+(B2.z-A.z)*f2+sx,2.8,col,.9)}
      // a mortar round on its arc
      const m=(t*.16+zi*.37+dir*.5)%1,my=ay+(by-ay)*m+Math.sin(m*Math.PI)*D*.28,m2=m+.012,my2=ay+(by-ay)*m2+Math.sin(m2*Math.PI)*D*.28;cfxSk(A.x+(B2.x-A.x)*m,my,A.z+(B2.z-A.z)*m,A.x+(B2.x-A.x)*m2,my2,A.z+(B2.z-A.z)*m2,3.5,[1,.7,.35],.9);cfxLi(A.x+(B2.x-A.x)*m2,my2,A.z+(B2.z-A.z)*m2,7,[1,.85,.6],.9)}}}
// a siege: the gate is being battered overhead; flak in the sky over the colony and tracer going up
function cfxSiege(c,s,t){const R=CO_R[c.stage],gy=PF.Y+cfxGy(c.sid,c.x,c.z),top=coTop(c);
  if(t>s.nf){s.nf=t+.1+Math.random()*.22;const a=Math.random()*TAU,r=Math.sqrt(Math.random())*Math.max(900,R*.7);cfxBurst(c.x+Math.cos(a)*r,gy+top+150+Math.random()*900,c.z+Math.sin(a)*r,'flak',3.2+Math.random()*1.6)}
  for(let gi=0;gi<s.guns.length;gi++){const g=s.guns[gi];if(!g.sky||!coSee(g.x,g.y+600,g.z,900))continue;const az=g.ph*2.1+Math.sin(t*.23+g.ph)*1.1,el=1.05+.3*Math.sin(t*.31+g.ph*1.7),L2=1900,dx=Math.cos(az)*Math.cos(el)*L2,dy=Math.sin(el)*L2,dz=Math.sin(az)*Math.cos(el)*L2,k=1-coFogAt(g.x,g.y,g.z);
    for(let j=0;j<7;j++){const f=(t*.75+j/7+gi*.17)%1,f2=f+.024;cfxSk(g.x+dx*f,g.y+dy*f,g.z+dz*f,g.x+dx*f2,g.y+dy*f2,g.z+dz*f2,2.8,[1,.8,.35],.9*(1-f*.7)*k)}cfxLi(g.x,g.y,g.z,10+5*Math.sin(t*33+gi),[1,.85,.5],.8*k)}
  // the fight at the gate, far overhead
  for(let k=0;k<3;k++){const q=t*.9+k*.41,sl=Math.floor(q),a=q-sl;if(a>.35)continue;const an=coRnd(sl,k,7)*TAU,r=coRnd(sl,k,8)*2600;cfxLi(c.x+Math.cos(an)*r,PF.Y+PF.CEIL-300-coRnd(sl,k,9)*900,c.z+Math.sin(an)*r,90+160*a,k?[1,.8,.55]:[.7,.8,1],(1-a/.35)*.8)}}
// riot police: low over the fires, strobes and a searchlight
function cfxCops(c,s,t,night){const M=cfxCopMesh(),P=_cfa,N=_cfb;for(let i=0;i<s.cops.length;i++){const o=s.cops[i],a=o.ph+o.w*t,a2=a+o.w*.5;P[0]=o.f.x+Math.cos(a)*o.rr;P[2]=o.f.z+Math.sin(a)*o.rr;P[1]=o.y+Math.sin(t*.4+o.ph)*8;N[0]=o.f.x+Math.cos(a2)*o.rr;N[2]=o.f.z+Math.sin(a2)*o.rr;N[1]=P[1];
    if(!coSee(P[0],P[1],P[2],60))continue;cfxCraft(M,P,N,3.6,-Math.sign(o.w)*.25,ONE3);const k=1-coFogAt(P[0],P[1],P[2]),ph=Math.floor(t*6+i*1.7)%4;
    cfxLi(P[0],P[1]+9,P[2],ph<2?26:8,[1,.12,.1],(ph<2?1:.3)*k);cfxLi(P[0],P[1]+6,P[2],ph>=2?26:8,[.15,.3,1],(ph>=2?1:.3)*k);
    cfxSk(P[0],P[1]-3,P[2],o.f.x+Math.cos(a*1.7)*18,o.f.y,o.f.z+Math.sin(a*1.3)*18,7+10*night,[.75,.85,1],(.1+.22*night)*k)}}
// good times: fireworks over the core at night
const CFX_FW=[[1,.35,.3],[.4,.7,1],[1,.85,.4],[.5,1,.6],[1,.5,.9],[.95,.95,1]];
function cfxFireworks(c,t,night){const Tm=1.5,q=t/Tm,gy=PF.Y+cfxGy(c.sid,c.x,c.z),R=CO_R[c.stage],top=coTop(c);
  for(let k=0;k<3;k++){const sl=Math.floor(q)-k,age=(q-sl)*Tm,h=n=>coRnd(c.id,sl,n);if(h(1)>.8||age>4.4)continue;const an=h(2)*TAU,r=120+h(3)*Math.max(200,R*.16),x=c.x+Math.cos(an)*r,z=c.z+Math.sin(an)*r,yb=gy+top*.55+140+h(4)*220,col=CFX_FW[Math.floor(h(5)*6)%6],col2=CFX_FW[Math.floor(h(6)*6)%6];
    if(!coSee(x,yb,z,400))continue;
    if(age<1.3){const y1=yb-(1.3-age)*240,y0=y1-40;cfxSk(x,y0,z,x,y1,z,2.5,[1,.8,.45],.8*night);cfxLi(x,y1,z,6,[1,.9,.7],night);continue}
    const a=age-1.3,R0=150+h(7)*120,rr=R0*(1-Math.exp(-a*2.4)),al=Math.pow(Math.max(0,1-a/3),1.3)*night,n=44;if(a<.22)cfxLi(x,yb,z,150,[1,.95,.85],(1-a/.22)*night);
    for(let i=0;i<n;i++){const yy=1-2*(i+.5)/n,rad=Math.sqrt(1-yy*yy),th=i*2.39996+h(8)*6,tw=.7+.3*Math.sin(t*14+i*1.9);cfxLi(x+Math.cos(th)*rad*rr,yb+yy*rr-16*a*a,z+Math.sin(th)*rad*rr,(15+6*tw)*Math.max(1,hyp(x-cam.x,z-cam.z)/1100),i%3?col:col2,Math.min(1,al*tw*1.5))}}}
// ---- the scene over a colony
function cfxScene(c){const M=cfxMood(c),war=S.pw&&S.pw[c.sid]&&S.pw[c.sid].war;if(!(M.brood||M.riot||M.breaking||M.siege||M.ground||M.bombed||M.thriving||(war&&war.ph==='ground')||CFX.fl.length))return;
  if(hyp(cam.x-c.x,cam.z-c.z)>CO_R[c.stage]+CFX.far)return;const L=coLay(c);if(!L.grid)return;const s=cfxState(c,M,L),t=W.t,Lk=W.pfLook,night=Lk?clamp(Lk.night,0,1):0,ni=pfSm(.35,.8,night);
  const wa=coRnd(c.id,5,55)*TAU,wind={x:Math.cos(wa),z:Math.sin(wa)},sev=M.breaking||M.bombed||M.brood>=3?1.25:1;
  // solid things first: the raiders and the police craft
  useMesh();G.enable(G.DEPTH_TEST);G.depthMask(true);G.disable(G.BLEND);
  if(s.raid.length)cfxRaid(c,s,t,M);if(s.cops.length)cfxCops(c,s,t,ni);
  for(const f of s.fires)cfxFire(f,t,wind,ni,sev);
  if(war&&war.ph==='ground')cfxWar(c,war,t);
  if(M.siege)cfxSiege(c,s,t);
  if(M.thriving&&ni>.3)cfxFireworks(c,t,ni);
  cfxBursts(t,wind);
  cfxPass(VP,.24*(1-.8*ni));useMesh()}
{const o=pfScene;pfScene=function(){const r=o.apply(this,arguments);try{if(CFX.on&&W&&G&&pfSurf(W.sid)&&cam.y<PF.Y/2){const c=coOf(W.sid);if(c)cfxScene(c)}}catch(e){cfxErr(e);CFX.sm.length=CFX.li.length=CFX.sk.length=0;try{G.disable(G.BLEND);G.depthMask(true);useMesh()}catch(e2){}}return r}}
// ---- air traffic thins with the trouble: a strike, a shortage, a blackout, a blockade (no liners), an attack
function cfxTraf(c){const M=cfxMood(c);let keep=1,shut=false;if(M.strike)keep*=.5;if(M.short)keep*=.7;if(M.dark)keep*=.5;if(M.blockade){shut=true;keep*=.6}if(M.riot)keep*=.6;if(M.breaking)keep*=.35;
  if(M.brood===1)keep*=.6;else if(M.brood===2)keep*=.35;else if(M.brood>=3){keep*=.12;shut=true}if(M.siege){keep*=.3;shut=true}if(M.ground){keep*=.12;shut=true}return keep>=1&&!shut?null:{keep,shut,k:keep.toFixed(3)+shut}}
{const o=coTraffic;coTraffic=function(c){let f=null;try{f=CFX.on?cfxTraf(c):null}catch(e){}if(!f)return o.apply(this,arguments);const L=coLay(c),T=coTrafPlan(c,L);let F=L._cfxT;
  if(!F||F.k!==f.k||F.src!==T)F=L._cfxT={k:f.k,src:T,T:T.filter((q,i)=>(!f.shut||q.k===2)&&coRnd(c.id,i,77)<f.keep)};L.tr=F.T;try{return o.apply(this,arguments)}finally{L.tr=T}}}
// the sky lanes (the air cars over the avenues) thin the same way: whole lanes fall quiet
{const o=skyDraw;skyDraw=function(c){let f=null,S2=null;try{f=CFX.on?cfxTraf(c):null;if(f)S2=skyPlan(c)}catch(e){}if(!f||!S2)return o.apply(this,arguments);
  let F=S2._cfxL;if(!F||F.k!==f.k)F=S2._cfxL={k:f.k,L:S2.lanes.filter((l,i)=>coRnd(c.id,i,79)<f.keep*(f.shut&&l.hi?.3:1))};const all=S2.lanes;S2.lanes=F.L;try{return o.apply(this,arguments)}finally{S2.lanes=all}}}
// ---- the windows: dark in a blackout (a few tiles flickering), out over the works in a strike, dimmed by a fight in the streets.
// The colony's own draw leaves its lights out for the frame and this pass draws them, tile by tile, at their own strength.
function cfxDim(c){const M=cfxMood(c);if(!(M.dark||M.strike||M.breaking||M.ground||M.brood>=3))return null;const K=coLay(c).cfg,t=W.t,all=M.ground||M.brood>=3?.5:M.breaking?.7:1;
  return h=>{let d=all;if(M.dark){const i=Math.round(h.x/7)+Math.round(h.z/7)*131;d*=coRnd(i,3,3)<.08?.3:coRnd(i,Math.floor(t*5),4)<.02?.7:.015}
    if(M.strike){if(h._cz===undefined)h._cz=coZone(K,h.x,h.z).zn;if(h._cz==='ind')d*=.08}return d}}
function cfxLights(c,dim){const M=coBuild(c),Lk=W.pfLook,hz=Lk?Lk.hor:ZERO3,lk=pfSm(.3,.8,Lk?Lk.night:0),u=PM.u;useMesh();mModel(MM,0,PF.Y,0,_coq0,1,1,1);G.uniformMatrix4fv(u.uM,false,typeof crM==='function'?crM(MM):MM);G.uniform1f(u.uA,1);G.bindBuffer(G.ARRAY_BUFFER,M.buf);attribs([3,3,4],10);
  const gk=(1-lk)*(Lk?.4+.6*(1-clamp(Lk.night,0,1)):1),g0=CO_GLASS[0]*gk,g1=CO_GLASS[1]*gk,g2=CO_GLASS[2]*gk;G.enable(G.POLYGON_OFFSET_FILL);G.polygonOffset(-1.5,-6);
  for(const h0 of M.ch){if(!coSee(h0.x,PF.Y+h0.y,h0.z,h0.r))continue;const F=coFogAt(h0.x,PF.Y+h0.y,h0.z),k=1-F,far=hyp(h0.x-cam.x,PF.Y+h0.y-cam.y,h0.z-cam.z)-h0.r>CO_LOD,qn=far?h0.fqn:h0.qn,q0=far?h0.fq0:h0.q0;if(!qn)continue;
    const d=dim(h0),lit=lk*d,tk=.12+.88*lit,Fq=F*(1-.6*lit),kq=(1-Fq)*tk*(1+.7*lit*F);G.uniform3f(u.uEm,hz[0]*Fq+g0*k,hz[1]*Fq+g1*k,hz[2]*Fq+g2*k);G.uniform3f(u.uTint,kq,kq,kq);G.drawArrays(G.TRIANGLES,q0,qn)}
  G.disable(G.POLYGON_OFFSET_FILL);curMesh=null}
{const o=coDraw;coDraw=function(c){let dim=null;try{dim=CFX.on?cfxDim(c):null}catch(e){}if(!dim)return o.apply(this,arguments);const M=coBuild(c),sv=[];for(const h of M.ch){sv.push(h.qn,h.fqn);h.qn=0;h.fqn=0}
  try{return o.apply(this,arguments)}finally{let i=0;for(const h of M.ch){h.qn=sv[i++];h.fqn=sv[i++]}try{cfxLights(c,dim)}catch(e){cfxErr(e)}}}}

// ============================================================ on foot: the streets
// two new poses: a chant with a fist in the air, a placard held up in both hands; and cowering from the raid
{const o=iwPose;iwPose=function(act,t,ph){if(act!=='chant'&&act!=='placard'&&act!=='cower')return o.apply(this,arguments);const P=o.call(this,'still',t,ph),Sn=Math.sin,u=t+ph;
  if(act==='chant'){const k=.5+.5*Sn(u*5.2);P.sR=2.45+.35*k;P.aR=.22;P.eR=.3+.9*(1-k);P.dy=.025*k;P.lean=.07;P.hp=-.14;P.sL=.1;P.eL=.5;P.aL=.12;P.hy=.25*Sn(u*.7);P.kL=P.kR=.12;P.sway=.03*Sn(u*1.1)}
  else if(act==='placard'){const k=Sn(u*2.6);P.sL=1.18+.06*k;P.sR=1.18+.06*k;P.eL=1.05;P.eR=1.05;P.aL=-.28;P.aR=-.28;P.dy=.018*k;P.sway=.04*Sn(u*1.3);P.hp=-.1;P.hy=.2*Sn(u*.6);P.kL=P.kR=.12}
  else{P.dy=-.5;P.lean=.5;P.hL=1.35;P.kL=1.75;P.hR=.35;P.kR=1.9;P.sL=P.sR=.5;P.aL=P.aR=1.75;P.eL=P.eR=2.3;P.hp=.45;P.sway=.02*Sn(u*7)}
  return P}}
// where a colony's market is, and the way out from it into the open
// the skinned bodies (895_walkpeople.js) play clips, not poses: there a chanter's fist and a placard bearer's hands are placed by its arm reach
const _cfIK={L:null,R:null},_cfIL=[0,0,0],_cfIR=[0,0,0];
{const o=wpChoose;wpChoose=function(n,F,t){CFX.wpF=F;CFX.wpT=t;return o.apply(this,arguments)}}
{const o=wpPose;wpPose=function(bd,s,p,k,ik){const F=CFX.wpF;CFX.wpF=null;if(!ik&&F&&CFX.on&&(F.act==='chant'||F.act==='placard')){const u=CFX.wpT+(F.ph||0);
    if(F.act==='chant'){const q=.5+.5*Math.sin(u*5.2);_cfIR[0]=-.24;_cfIR[1]=.5+.2*q;_cfIR[2]=.14;_cfIK.R=_cfIR;_cfIK.L=null}
    else{const q=.03*Math.sin(u*2.6);_cfIR[0]=-.04;_cfIR[1]=-.12+q;_cfIR[2]=.33;_cfIL[0]=.04;_cfIL[1]=.12+q;_cfIL[2]=.33;_cfIK.R=_cfIR;_cfIK.L=_cfIL}
    ik=_cfIK}return o.call(this,bd,s,p,k,ik)}}
function cfxMarket(P,main){const D=P.doors.find(d=>d.A.id==='markt'||d.B.id==='markt'||d.A.id==='exch'||d.B.id==='exch');
  if(D){const R=D.A.sky?D.A:D.B;if(R.sky){let nx=0,nz=0;if(D.ax==='e'||D.ax==='w')nx=Math.sign((R.x0+R.x1)/2-D.x)||1;else nz=Math.sign((R.z0+R.z1)/2-D.z)||1;return{x:D.x,z:D.z,nx,nz,R,door:1}}}
  const s=P.st.find(s=>s.id==='market');if(s&&P.rooms[s.room]&&P.rooms[s.room].sky){const dx=s.x-s.a[0],dz=s.z-s.a[1],l=hyp(dx,dz)||1;return{x:s.x,z:s.z,nx:Math.abs(dx)>Math.abs(dz)?Math.sign(dx):0,nz:Math.abs(dx)>Math.abs(dz)?0:Math.sign(dz),R:P.rooms[s.room]}}
  return{x:(main.x0+main.x1)/2,z:main.z0+4,nx:0,nz:1,R:main,none:1}}
function cfxPlacard(txt){const key='cfxpl|'+txt;if(MESH[key])return MESH[key];const g=new GB(),Wd=[.5,.38,.24],Bd=[.9,.88,.8],Ink=[.62,.08,.06];g.set(0,1.9,.36).box(.05,2.0,.05,Wd);g.set(0,2.62,.36).box(1.05,.62,.04,Bd,.12);
  const L=String(txt).split(' '),two=L.length>1&&txt.length>7,A=two?[L.slice(0,Math.ceil(L.length/2)).join(' '),L.slice(Math.ceil(L.length/2)).join(' ')]:[txt];
  A.forEach((s,i)=>{const y=2.62+(two?(i?-.14:.14):0);iwText(g,s,0,y,.385,1,0,0,1,two?.2:.26,.92,Ink);iwText(g,s,0,y,.335,-1,0,0,-1,two?.2:.26,.92,Ink)});g.T=null;return MESH[key]=g.upload()}
// ---- dressing the open-air rooms of the district you walk
function cfxDress(H,P){const c=H.c;if(!c||!CFX.on)return;const M=cflMood(c),st=c.stage,S0=P.S;if(!(M.brood||M.riot||M.breaking||M.strike||M.siege||M.ground||M.bombed||M.short||M.dark||M.captured||M.thriving))return;
  const X=P.cfx={M,geo:[],fl:[],used:[],sir:0},ids=H.dist==='port'?(st?['street','square']:['yard']):H.dist==='exchange'?['plaza']:['lower'],RS=ids.map(i=>P.rooms[i]).filter(R=>R&&R.sky);if(!RS.length)return;
  const main=RS[0],second=RS[1]||null,rn=cvBrRng(5200+c.id*17+st*3+H.dist.length),FLAT={outline:1,rug:1,grass:1,bay:1,board:1,rack:1,bigscreen:1,facade:1,alleyfill:1,cwapron:1,catwalk:1};
  // is a spot of radius r in room R clear of everything already there?
  const solidAt=(x,z,r,R)=>{if(x-r<R.x0+.5||x+r>R.x1-.5||z-r<R.z0+.5||z+r>R.z1-.5)return true;for(const q of P.sol)if(Math.abs((q[4]||0)-R.y)<3&&Math.abs(x-q[0])<q[2]+r&&Math.abs(z-q[1])<q[3]+r)return true;
    for(const p of P.props)if(!FLAT[p.k]&&Math.abs(p.y-R.y)<3&&hyp(x-p.x,z-p.z)<r+.55)return true;for(const St of P.stairs)if(x>St.x0-r-.4&&x<St.x1+r+.4&&z>Math.min(St.zf,St.zt)-r-1&&z<Math.max(St.zf,St.zt)+r+1)return true;
    for(const k of P.kiosks)if(hyp(x-k[0],z-k[1])<r+1.1)return true;return false};
  const free=(x,z,r,R,dm)=>{if(solidAt(x,z,r,R))return false;for(const s of P.st)if(Math.abs(s.y-R.y)<3&&(hyp(x-s.x,z-s.z)<r+1.3||hyp(x-s.a[0],z-s.a[1])<r+.9))return false;
    for(const D of P.doors)if(hyp(x-D.x,z-D.z)<r+D.w/2+(dm===undefined?1.4:dm))return false;for(const u of X.used)if(hyp(x-u[0],z-u[1])<r+u[2])return false;
    for(const n of P.npc){if(n.room!==R.id)continue;if(!n.path){if(hyp(x-n.x,z-n.z)<r+.55)return false;continue}for(let i=1;i<n.path.length;i++){const a=n.path[i-1],b=n.path[i],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,q=clamp(((x-a[0])*dx+(z-a[1])*dz)/l2,0,1);if(hyp(x-a[0]-dx*q,z-a[1]-dz*q)<r+.75)return false}}
    return true};
  const use=(x,z,r)=>X.used.push([x,z,r]);
  const spot=(R,r)=>{for(let i=0;i<70;i++){const x=R.x0+1+rn()*(R.x1-R.x0-2),z=R.z0+1+rn()*(R.z1-R.z0-2);if(free(x,z,r,R)){use(x,z,r);return[x,z]}}return null};
  const folk=(R,o)=>{const n=Object.assign({room:R.id,y:R.y,cfx:1},o);P.person(n);use(n.x,n.z,.42);return P.npc[P.npc.length-1]};
  // a room's long axis: A(u, v) is u along it from its near end and v across it from the middle
  const axis=R=>{const lz=(R.z1-R.z0)>=(R.x1-R.x0),len=lz?R.z1-R.z0:R.x1-R.x0,wid=lz?R.x1-R.x0:R.z1-R.z0,xm=(R.x0+R.x1)/2,zm=(R.z0+R.z1)/2;return{lz,len,wid,A:(u,v)=>lz?[xm+v,R.z0+u]:[R.x0+u,zm+v],fw:lz?0:Math.PI/2}};
  // ---- pieces
  const scorch=(R,x,z,r)=>X.geo.push((g,gl,glow,fires,K)=>{const a=K.rn()*3;for(let i=0;i<5;i++){const q=1-i*.17;K.bx(x+(K.rn()-.5)*r*.3,R.y+.012+i*.003,z+(K.rn()-.5)*r*.3,r*1.5*q,.01,r*1.2*q,scaleC([.2,.19,.19],1-i*.2),0,cvRy(a+i*.7))}});
  const debris=(R,x,z)=>X.geo.push((g,gl,glow,fires,K)=>{for(let i=0;i<5;i++){const s=.12+K.rn()*.3;K.bx(x+(K.rn()-.5)*1.6,R.y+s*.3,z+(K.rn()-.5)*1.6,s*1.6,s*.6,s,K.v(i%2?[.3,.28,.26]:[.42,.36,.3],.1),0,cvRy(K.rn()*3))}});
  const rubble=(R,x,z)=>{X.geo.push((g,gl,glow,fires,K)=>{for(let i=0;i<9;i++){const s=.3+K.rn()*.5,a=K.rn()*TAU,r=K.rn()*1.1;K.bx(x+Math.cos(a)*r,R.y+s*.35,z+Math.sin(a)*r,s*1.4,s*.7,s,K.v([.4,.38,.36],.12),0,qMul(cvRy(a),cvRz((K.rn()-.5)*.6),q0()))}K.bx(x,R.y+.5,z,.1,1.6,.1,[.2,.2,.22],0,cvRz(.5))});P.so(x,z,1.1,1.1,R.y);P.sol[P.sol.length-1].h=.9;use(x,z,1.5)};
  // a barricade of crates, plating and planks across part of the room, alight
  const barricade=(R,x,z,len,alongX,burn)=>{const hw=alongX?len/2:.6,hd=alongX?.6:len/2;P.so(x,z,hw,hd,R.y);P.sol[P.sol.length-1].h=1.3;use(x,z,len/2+.4);
    X.geo.push((g,gl,glow,fires,K)=>{const n=Math.round(len/1.05),CR=[[.42,.33,.2],[.3,.3,.32],[.45,.24,.16],[.24,.3,.28],[.36,.36,.38]];
      for(let i=0;i<n;i++){const o=(i+.5)/n*len-len/2,px=alongX?x+o:x+(K.rn()-.5)*.3,pz=alongX?z+(K.rn()-.5)*.3:z+o,s=.7+K.rn()*.35,q=qMul(cvRy((K.rn()-.5)*.7),cvRz((K.rn()-.5)*.25),q0());K.bx(px,R.y+s*.42,pz,s*1.1,s*.84,s*.9,K.v(CR[i%5],.12),0,q);
        if(K.rn()<.6){const s2=.45+K.rn()*.25;K.bx(px+(K.rn()-.5)*.3,R.y+s*.84+s2*.4,pz+(K.rn()-.5)*.3,s2*1.2,s2*.8,s2,K.v(CR[(i+2)%5],.12),0,cvRy(K.rn()*3))}}
      // planks and a sheet of plating leant across the front
      for(let i=0;i<3;i++){const o=(K.rn()-.5)*len*.7;K.bx(alongX?x+o:x,R.y+.75,alongX?z:z+o,alongX?2.6:.08,.16,alongX?.08:2.6,K.v([.44,.34,.22],.1),0,alongX?cvRz((K.rn()-.5)*.5):qAxis(1,0,0,(K.rn()-.5)*.5,q0()))}
      K.bx(x,R.y+.6,z,alongX?1.6:.06,1.2,alongX?.06:1.6,K.v(S0.metal,.08),0,alongX?qAxis(1,0,0,.25,q0()):cvRz(.25));
      if(burn){fires.push({x,y:R.y+.95,z,w:len*.28,ax:alongX?1:0,az:alongX?0:1,nx:alongX?0:1,nz:alongX?1:0});glow.push([x,R.y+1.6,z,[1,.5,.15],1.5,9])}});
    if(burn)X.fl.push({x,y:R.y+1.0,z,s:1.25,w:len*.3,ax:alongX?1:0,az:alongX?0:1,smoke:1})};
  // a sandbag wall, running along x (alongX) or z
  const sandbags=(R,x,z,len,alongX)=>{const hw=alongX?len/2:.36,hd=alongX?.36:len/2;P.so(x,z,hw,hd,R.y);P.sol[P.sol.length-1].h=1;use(x,z,len/2+.3);
    X.geo.push((g,gl,glow,fires,K)=>{const n=Math.round(len/.62);for(let r=0;r<4;r++)for(let i=0;i<n-(r%2);i++){const o=(i+.5+(r%2)*.5)/n*len-len/2;K.bx(alongX?x+o:x,R.y+.13+r*.24,alongX?z:z+o,alongX?.6:.36-(r>2?.06:0),.23,alongX?.36-(r>2?.06:0):.6,K.v([.5,.47,.4],.1),0,cvRy((K.rn()-.5)*.12))}})};
  const board=(R,x,z,yaw,t1,t2,col)=>{use(x,z,.7);P.so(x,z,.4,.4,R.y);P.sol[P.sol.length-1].h=1.3;X.geo.push((g,gl,glow,fires,K)=>{const fx=Math.sin(yaw),fz=Math.cos(yaw),ux=-fz,uz=fx;for(const s of[-1,1])K.bx(x+fx*.14*s,R.y+.68,z+fz*.14*s,1.0,1.34,.05,[.92,.9,.84],.1,qMul(cvRy(yaw),qAxis(1,0,0,-.2*s,q0()),q0()));
      iwText(g,t1,x+fx*.21,R.y+(t2?1.0:.85),z+fz*.21,ux,uz,fx,fz,.2,.86,col||[.62,.08,.06]);if(t2)iwText(g,t2,x+fx*.25,R.y+.68,z+fz*.25,ux,uz,fx,fz,.15,.86,[.1,.1,.12]);g.T=null})};
  const lamp=(R,x,z,col,k)=>{use(x,z,.5);X.geo.push((g,gl,glow,fires,K)=>{K.bx(x,R.y+.9,z,.07,1.8,.07,[.14,.14,.16]);for(const a of[0,2.1,4.2])K.bx(x+Math.cos(a)*.22,R.y+.2,z+Math.sin(a)*.22,.05,.5,.05,[.14,.14,.16],0,qMul(cvRy(-a),cvRz(.5),q0()));K.bx(x,R.y+1.88,z,.3,.22,.3,col,1);K.bx(x,R.y+2.02,z,.36,.06,.36,[.1,.1,.12]);glow.push([x,R.y+1.7,z,col,k,7])});X.fl.push({x,y:R.y+1.88,z,lamp:col})};
  // walkers: fewer of the calm ones when there is trouble
  const thin=(keep,ids2)=>{for(let i=P.npc.length-1;i>=0;i--){const n=P.npc[i],R=P.rooms[n.room];if(n.path&&!n.name&&!n.cfx&&R&&R.sky&&(ids2?ids2.includes(R.id):rn()>keep))P.npc.splice(i,1)}};
  const bad=M.brood||M.riot||M.breaking||M.siege||M.ground||M.bombed;if(M.brood>=2||M.breaking||M.ground)thin(.08);else if(M.brood||M.riot||M.siege||M.bombed)thin(.25);else if(M.strike||M.short||M.dark)thin(.65);if(bad)thin(0,ids);
  let riotR=main;
  // ---- the Brood: sandbags and militia toward the nests, alarm lamps, people taking cover
  if(M.brood){let dx=0,dz=1;try{const N=cflNests(c),w=S.pw&&S.pw[c.sid],q=N[0]||(w&&w.cs);if(q){const wx=q.x-H.O.x,wz=q.z-H.O.z,cy=Math.cos(-H.ryaw),sy=Math.sin(-H.ryaw),lx=wx*cy+wz*sy,lz=-wx*sy+wz*cy;if(Math.abs(lx)>Math.abs(lz)){dx=Math.sign(lx);dz=0}else{dx=0;dz=Math.sign(lz)||1}}}catch(e){}
    X.aim=Math.atan2(dx,dz);const R=main,alongX=dz!==0,xm=(R.x0+R.x1)/2,zm=(R.z0+R.z1)/2,span=alongX?R.x1-R.x0:R.z1-R.z0,dep=alongX?R.z1-R.z0:R.x1-R.x0,nw=clamp(Math.floor(span/7),2,4);let built=0;
    for(const fr of[.72,.6,.84,.45]){if(built)break;for(let i=0;i<nw;i++){const o=(i+.5)/nw*span-span/2+(i%2?.6:-.6),e=(fr-.5)*dep,x=alongX?xm+o:xm+dx*e,z=alongX?zm+dz*e:zm+o,len=3.4;
        let ok=true;for(const q of[-1.2,0,1.2])if(!free(alongX?x+q:x,alongX?z:z+q,.6,R)||!free((alongX?x+q:x)-dx*1,(alongX?z:z+q)-dz*1,.4,R))ok=false;if(!ok)continue;built++;sandbags(R,x,z,len,alongX);
        for(const q of[-.85,.85])folk(R,{x:(alongX?x+q:x)-dx*.95,z:(alongX?z:z+q)-dz*.95,yaw:X.aim,role:'guard',act:q<0?'aim':'crouch',cfxAim:.42})}}
    for(let i=0;i<3+st;i++){const s=spot(R,.5);if(s)lamp(R,s[0],s[1],[1,.1,.06],.8)}
    for(let i=0;i<2+st;i++){const s=spot(R,.6);if(s)folk(R,{x:s[0],z:s[1],yaw:X.aim+Math.PI+(rn()-.5),role:'civ',act:'cower'})}
    for(let i=0;i<2;i++){const s=spot(R,.6);if(s)folk(R,{x:s[0],z:s[1],yaw:X.aim+(rn()-.5)*.8,role:'guard',act:'idle'})}
    if(M.brood>=2)for(let i=0;i<3;i++){const s=spot(R,1.2);if(s){scorch(R,s[0],s[1],1.1);debris(R,s[0]+.6,s[1]+.4)}}
    P.sign(xm,6.2,zm,'Brood raid',{t2:M.brood>=3?'the Brood are in the streets':'take cover · militia to the walls',big:1,far:70,col:'#ff7a6b',room:R.id});X.alarm=1;if(second)riotR=second;else riotR=null}
  // ---- riot, breaking away: barricades alight, the crowd, the militia line
  if((M.riot||M.breaking)&&riotR){const R=riotR,A=axis(R),bl=Math.min(6,A.wid*.42),v1=-A.wid/2+1.3+bl/2,v2=A.wid/2-1.3-bl/2,okStrip=(u,v)=>{for(const q of[-bl*.4,0,bl*.4]){const p=A.A(u,v+q);if(!free(p[0],p[1],.75,R))return false}return true};let u0=-1;
    for(const fr of[.34,.46,.24,.58,.16,.68]){const u=fr*A.len;if(u+8<A.len-1.5&&okStrip(u,v1)&&okStrip(u+8,v2)){u0=u;break}}
    if(u0>=0){let p=A.A(u0,v1);barricade(R,p[0],p[1],bl,A.lz,1);p=A.A(u0+8,v2);barricade(R,p[0],p[1],bl,A.lz,1);if(M.breaking&&u0-7>1.5&&okStrip(u0-7,v2)){p=A.A(u0-7,v2);barricade(R,p[0],p[1],bl,A.lz,1)}}else u0=A.len*.35;
    const mil=u0+12.6<A.len-1.5,um=mil?u0+12.6:Math.max(1.6,u0-4.6),uc=u0+4,face=A.fw+(um>uc?0:Math.PI),nC=clamp(6+st*3+(M.breaking?4:0),6,16),TX=M.breaking?['FREEDOM','OUT NOW','OUR WORLD','NO MORE']:['ENOUGH','NO MORE','BREAD','OUT NOW'];let k=0;
    for(let j=0;j<4&&k<nC;j++)for(let i=0;i<6&&k<nC;i++){const p=A.A(uc+(j-1.5)*1.05+(rn()-.5)*.3,(i-2.5)*1.0+(rn()-.5)*.3);if(!free(p[0],p[1],.3,R))continue;const pl=k%3===1;folk(R,{x:p[0],z:p[1],yaw:face+(rn()-.5)*.5,role:rn()<.6?'civ':'crew',act:pl?'placard':'chant',cfxPl:pl?TX[k%TX.length]:null,ph:rn()*9});k++}
    const nM=Math.min(8,4+st+(M.breaking?-1:1));for(let i=0;i<nM;i++){const p=A.A(um,(i-(nM-1)/2)*1.15);if(free(p[0],p[1],.3,R))folk(R,{x:p[0],z:p[1],yaw:face+Math.PI,role:'guard',act:i%3===1?'aim':'idle'})}
    for(let i=0;i<5+st*2;i++){const s=spot(R,.9);if(s){scorch(R,s[0],s[1],.7+rn()*.6);if(i%2)debris(R,s[0]+.5,s[1]-.3)}}
    P.sign((R.x0+R.x1)/2,6.6,(R.z0+R.z1)/2,M.breaking?'Open revolt':'Riot',{t2:M.breaking?'the colony is breaking away':'the militia are out · keep clear',big:1,far:70,col:'#ff8f6b',room:R.id})}
  // ---- a siege, a ground war, a bombardment: sandbags, rubble, scorch
  if((M.siege||M.ground||M.bombed)&&!M.brood){const R=main,A=axis(R);for(const[fr,sd]of[[.3,-1],[.62,1]]){const p=A.A(fr*A.len,sd*(A.wid/2-2.6));let ok=true;for(const q of[-1.2,0,1.2])if(!free(A.lz?p[0]:p[0]+q,A.lz?p[1]+q:p[1],.6,R))ok=false;if(!ok)continue;sandbags(R,p[0],p[1],3.4,!A.lz);
      for(const q of[-.8,.8]){const x=(A.lz?p[0]-sd*.95:p[0]+q),z=(A.lz?p[1]+q:p[1]-sd*.95);if(free(x,z,.3,R))folk(R,{x,z,yaw:A.lz?sd*Math.PI/2:(sd>0?0:Math.PI),role:'guard',act:q<0?'idle':'aim'})}}
    for(let i=0;i<(M.bombed?3:1)+(M.ground?1:0);i++){const s=spot(R,1.7);if(s){rubble(R,s[0],s[1]);scorch(R,s[0],s[1],1.6);if(M.bombed&&i===0)X.fl.push({x:s[0],y:R.y+.5,z:s[1],s:.8,w:.5,ax:1,az:0,smoke:1})}}
    for(let i=0;i<4;i++){const s=spot(R,.9);if(s)scorch(R,s[0],s[1],.8)}
    P.sign((R.x0+R.x1)/2,6.2,(R.z0+R.z1)/2,M.ground?'Ground war':M.siege?'Under siege':'Bombarded',{t2:M.ground?'fighting at the drop zones · stay off the streets':'shelters are open',big:1,far:70,col:'#ff8f6b',room:R.id})}
  // ---- a strike: the picket line by the market, a brazier, the boards
  const mk=cfxMarket(P,main),tx=mk.nz,tz=-mk.nx;
  if(M.strike){const R=mk.R,d0=mk.door?3.3:2.4;let n=0;for(let i=0;i<7;i++){const o=(i-3)*1.15,x=mk.x+mk.nx*d0+tx*o,z=mk.z+mk.nz*d0+tz*o;if(!free(x,z,.3,R,.2))continue;const pl=i%2===0;folk(R,{x,z,yaw:Math.atan2(mk.nx,mk.nz)+(rn()-.5)*.3,role:'crew',act:pl?'placard':'chant',cfxPl:pl?(n%2?'FAIR PAY':'ON STRIKE'):null,ph:rn()*9});n++}
    for(const sd of[1,-1]){const x=mk.x+mk.nx*(d0-1.5)+tx*sd*5.4,z=mk.z+mk.nz*(d0-1.5)+tz*sd*5.4;if(sd>0&&free(x,z,.7,R)){use(x,z,.8);P.so(x,z,.35,.35,R.y);P.sol[P.sol.length-1].h=1;X.geo.push((g,gl,glow,fires,K)=>{g.set(x,R.y+.45,z).cyl(.32,.34,.9,10,[.25,.18,.14],0);g.T=null;K.bx(x,R.y+.9,z,.5,.04,.5,[.05,.05,.05]);fires.push({x,y:R.y+.92,z,w:.14,ax:1,az:0,nx:mk.nx,nz:mk.nz});glow.push([x,R.y+1.4,z,[1,.5,.15],.8,5])});
        for(const a of[.9,-.9]){const px=x+mk.nx*.2+tx*a+mk.nx*.6,pz=z+mk.nz*.2+tz*a+mk.nz*.6;if(free(px,pz,.3,R))folk(R,{x:px,z:pz,yaw:Math.atan2(x-px,z-pz),role:'crew',act:'talk'})}}
      else if(sd<0&&free(x,z,.7,R))board(R,x,z,Math.atan2(mk.nx,mk.nz),'ON STRIKE','NO WORK TODAY')}
    P.sign(mk.x+mk.nx*1.2,4.6,mk.z+mk.nz*1.2,'On strike',{t2:'the works stand idle · pickets hold the gates',big:1,far:50,col:'#f0b24a',room:R.id})}
  // ---- a shortage: the queue, the boards
  if(M.short){const R=mk.R,line=sd=>{const L=[];let miss=0;for(let i=0;i<7+st*2&&miss<3;i++){const d=(mk.door?2.9:1.6)+i*.9,x=mk.x+mk.nx*(M.strike?1.2:1.5)+tx*sd*d+mk.nx*Math.sin(i*1.3)*.15,z=mk.z+mk.nz*(M.strike?1.2:1.5)+tz*sd*d+mk.nz*Math.sin(i*1.3)*.15;if(!free(x,z,.28,R,.1)){if(L.length)miss++;else if(i>3)break;continue}L.push([x,z])}return L};
    let sdq=1,L=line(1);const L2=line(-1);if(L2.length>L.length){L=L2;sdq=-1}L.forEach((q,n)=>folk(R,{x:q[0],z:q[1],yaw:Math.atan2(-tx*sdq,-tz*sdq)+(rn()-.5)*.3,role:'civ',act:n%4===2?'talk':'idle'}));
    for(const d of[3.2,4.4,2.6,5.6]){const x=mk.x+mk.nx*2.6-tx*sdq*d,z=mk.z+mk.nz*2.6-tz*sdq*d;if(free(x,z,.6,R,.2)){board(R,x,z,Math.atan2(mk.nx,mk.nz),'RATIONED','ONE PER HOUSEHOLD',[.1,.1,.12]);break}}
    let nb=0;for(const p of P.props){if(p.k!=='stall'||nb>=6)continue;const fx=Math.sin(p.yaw),fz=Math.cos(p.yaw);nb++;X.geo.push((g,gl,glow,fires,K)=>{K.bx(p.x+fx*.82,p.y+1.12,p.z+fz*.82,.78,.3,.03,[.9,.88,.8],.1,cvRy(p.yaw));iwText(g,'SOLD OUT',p.x+fx*.845,p.y+1.12,p.z+fz*.845,-fz,fx,fx,fz,.13,.7,[.62,.08,.06]);g.T=null})}
    if(!M.strike)P.sign(mk.x+mk.nx*1.2,4.6,mk.z+mk.nz*1.2,'Rationed',{t2:`short of ${M.short} need${M.short>1?'s':''} · queue here`,big:1,far:50,col:'#f0b24a',room:R.id})}
  // ---- a blackout: emergency lamps (the rest go out in the build, below)
  if(M.dark){for(const R of RS)for(let i=0;i<3;i++){const s=spot(R,.5);if(s)lamp(R,s[0],s[1],[1,.62,.2],.55)}X.dark=1}
  // ---- newly taken: the new owner's troops on patrol
  if(M.captured){const col=cfxSideC(c.owner);for(const R of RS){const A=axis(R);for(const sd of[-1,1]){const a=A.A(2,sd*1.25-1.25),b=A.A(A.len-2,sd*1.25-1.25);if(R.id!=='street'){a[0]+=0;a[1]+=0}
        for(let i=0;i<2;i++){const o=i*.8-.4;P.person({path:[[a[0]+(A.lz?o:0),a[1]+(A.lz?0:o)],[b[0]+(A.lz?o:0),b[1]+(A.lz?0:o)]],sp:.75,ph:sd*3+i*.02+R.x0,room:R.id,role:'guard',act:'walk',cfx:1,cfxTint:col})}}}
    P.sign((main.x0+main.x1)/2,5.4,main.z0+6,'Under new rule',{t2:`${pwSideName(c.owner==='player'?'player':c.owner)} hold${c.owner==='player'?'':'s'} ${c.name} · patrols on the streets`,big:1,far:60,col:'#f0b24a',room:main.id})}
  // ---- good times: bunting across the streets and banners
  if(M.thriving){const BC=[[.95,.3,.25],[.98,.8,.25],[.3,.65,.95],[.4,.85,.5],S0.acc];for(const R of RS){const A=axis(R),n=Math.max(2,Math.floor(A.len/9));X.geo.push((g,gl,glow,fires,K)=>{g.T=null;for(let i=0;i<n;i++){const u=(i+.5)/n*A.len,a=A.A(u,-A.wid/2+.3),b=A.A(u,A.wid/2-.3),N=Math.max(8,Math.round(A.wid/.7));
          for(let j=0;j<N;j++){const f0=j/N,f1=(j+1)/N,y=f=>R.y+5.6-1.5*Math.sin(f*Math.PI),p0=[a[0]+(b[0]-a[0])*f0,y(f0),a[1]+(b[1]-a[1])*f0],p1=[a[0]+(b[0]-a[0])*f1,y(f1),a[1]+(b[1]-a[1])*f1],pm=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2-.55,(p0[2]+p1[2])/2],cl=BC[(j+i)%5];
            g.tri(p0,p1,pm,cl,.3,[pm[0]+(A.lz?0:9),pm[1],pm[2]+(A.lz?9:0)]);g.tri(p0,p1,pm,cl,.3,[pm[0]-(A.lz?0:9),pm[1],pm[2]-(A.lz?9:0)]);K.bx((p0[0]+p1[0])/2,(p0[1]+p1[1])/2+.02,(p0[2]+p1[2])/2,A.lz?hyp(p1[0]-p0[0],p1[1]-p0[1])+.02:.02,.02,A.lz?.02:hyp(p1[2]-p0[2],p1[1]-p0[1])+.02,[.2,.2,.22],0,A.lz?cvRz(Math.atan2(p1[1]-p0[1],p1[0]-p0[0])):qAxis(1,0,0,-Math.atan2(p1[1]-p0[1],p1[2]-p0[2]),q0()))}}});
      for(let i=0;i<2+st;i++){const s=spot(R,.6);if(s)P.prop('flag',s[0],s[1],R.y,rn()*TAU,{})}}}
  // the geometry goes in with the room's own (before its lights are baked)
  const ex0=P.extra;P.extra=function(g,gl,glow,fires,K){if(ex0)try{ex0.apply(this,arguments)}catch(e){lrErr(e)}
    try{if(X.dark){for(const q of glow)q[4]*=.1;const d=g.d;for(let i=0;i<d.length;i+=10)if(d[i+9]>.3){const keep=coRnd(Math.round(d[i]*3),Math.round(d[i+2]*3),9)<.06;d[i+9]=keep?d[i+9]:.02;if(!keep){d[i+6]*=.22;d[i+7]*=.22;d[i+8]*=.22}}}
      for(const f of X.geo)f(g,gl,glow,fires,K)}catch(e){lrErr(e)}}}
{const D=CW_SITE.def,o=D.plan;D.plan=function(H){const P=o.apply(this,arguments);try{cfxDress(H,P)}catch(e){lrErr(e)}return P}}
{const D=CW_SITE.def,o=D.key;D.key=function(H){let k=o.apply(this,arguments);try{if(CFX.on&&H.c)k+='|cf'+cflMood(H.c).key}catch(e){}return k}}
// ---- the light on the streets: a red pulse in a raid, firelight in a riot, near dark in a blackout
{const o=CW_SITE.light;CW_SITE.light=function(H,fl){if(o)o.apply(this,arguments);try{const X=H.Pl&&H.Pl.cfx;if(!X||!CFX.on)return;const M=X.M,ni=htNight(),day=1-ni,st=htStorm(H)?.65:1,t=W.t;let a=(.44+.5*day*st)*fl,r=a,g=a,b=a*1.02,ch=false;
    if(X.dark){const k=1-.72*ni;r*=k;g*=k;b*=k;ch=true;const Lk=W.pfLook,sc=Lk&&Lk.sunC?Lk.sunC:[1,1,1],ks=.5*day*st*k;G.uniform3f(PM.u.uSun,sc[0]*ks,sc[1]*ks,sc[2]*ks)}
    if(X.alarm){const p=.5+.5*Math.sin(t*4.4);r*=.82+.5*p;g*=.78-.22*p;b*=.78-.22*p;ch=true}
    else if(M.riot||M.breaking){const f=.5+.3*Math.sin(t*7.3)+.2*Math.sin(t*17.1),k=.1+.16*ni;r+=k*f;g+=k*.45*f;ch=true}
    if(ch)G.uniform3f(PM.u.uAmb,r,g,b)}catch(e){}}}
// ---- live: the placards people hold, the militia's aim at the sky, the troops' colours, less in the air, the siren
const _cfv={x:0,y:0,z:0},_cfq3={x:0,y:0,z:0,w:1},_cfq4={x:0,y:0,z:0,w:1};
{const D=CW_SITE.def,o=D.live;D.live=function(H,rel,t){if(o)o.apply(this,arguments);try{const X=H.Pl&&H.Pl.cfx;if(!X||!CFX.on)return;let np=0;
    for(const n of H.Pl.npc){if(!n.cfx)continue;const F=n.fig;if(F){if((n.act==='chant'||n.act==='placard'||n.act==='cower')&&F.act!==n.act)F.act=n.act;if(n.cfxAim&&F.aimP===undefined)F.aimP=n.cfxAim;if(n.cfxTint&&!F._cfx){F._cfx=1;F.tint[0]*=.55+.6*n.cfxTint[0];F.tint[1]*=.55+.6*n.cfxTint[1];F.tint[2]*=.55+.6*n.cfxTint[2]}}
      if(n.cfxPl&&np<16&&n._x!==undefined&&hyp(n._x-H.x,n._z-H.z)<70){np++;const bob=.03*Math.sin(t*2.6+(n.ph||0)*3);qMul(H.q,qMul(qAxis(0,1,0,n.yaw||0,_cfq3),qAxis(0,0,1,.05*Math.sin(t*1.3+(n.ph||0)),_cfq4),_cfq3),_cfq4);rel(n._x,(n._y||0)+bob,n._z,_cfq4,1);drawMesh(cfxPlacard(n.cfxPl),MM)}}
    // fewer craft in the air over the streets when the colony's own traffic is thinned
    if(H.tr&&!H.tr._cfx){H.tr._cfx=1;const f=cfxTraf(H.c);if(f)for(let i=H.tr.length-1;i>=0;i--)if(H.tr[i].k!==3&&H.tr[i].k!==2&&coRnd(H.c.id,i,78)>f.keep)H.tr.splice(i,1)}
    if(X.alarm&&t-(X.sir||-99)>22){X.sir=t;try{thump(390,820,1.7,.05,'sawtooth');setTimeout(()=>{try{if(LR===H)thump(820,390,1.7,.05,'sawtooth')}catch(e){}},1650)}catch(e){}}
  }catch(e){lrErr(e)}}}
// ---- after the room: the barricades' flames and smoke, the alarm lamps' flare
{const D=CW_SITE.def,o=D.post;D.post=function(H,rel,t){if(o)o.apply(this,arguments);try{const X=H.Pl&&H.Pl.cfx;if(!X||!CFX.on||!X.fl.length)return;const flame=htUnit('flame'),c=[1,.45,.12],c2=[1,.85,.5],ni=htNight();
    const wpos=(x,y,z)=>{qRot(H.q,x,y,z,_cfv);return _cfv};let any=false;
    for(const f of X.fl){if(hyp(f.x-H.x,f.z-H.z)>90)continue;
      if(f.lamp){const p=wpos(f.x,f.y,f.z),k=X.alarm?.5+.5*Math.sin(t*4.4+f.x):.75+.25*Math.sin(t*2+f.x);cfxLi(H.O.x+p.x-cam.x,H.O.y+p.y-cam.y,H.O.z+p.z-cam.z,.9+.5*k,f.lamp,.55*k);any=true;continue}
      for(let i=0;i<7;i++){const u=(i-3)/3,hh=(.9+.7*(.5+.5*Math.sin(t*3.3+i*1.7+f.x))+.15*Math.sin(t*9.7+i*2.3))*f.s,px=f.x+f.ax*u*f.w*2.2,pz=f.z+f.az*u*f.w*2.2;rel(px,f.y-.1,pz,H.q,.5*f.s,hh,.5*f.s);drawMesh(flame,MM,c,ZERO3,.42);rel(px,f.y-.1,pz,H.q,.24*f.s,hh*.7,.24*f.s);drawMesh(flame,MM,c2,ZERO3,.55)}
      if(f.smoke){const N=7;for(let j=0;j<N;j++){const u=(t*.16*(.8+.4*((j*7)%5)/5)+j/N+f.x*.37)%1,p=wpos(f.x+Math.sin(j*2.1+t*.3)*.5*u+u*u*2.2,f.y+1.2*f.s+u*11,f.z+Math.cos(j*1.7+t*.26)*.5*u+u*u*1.2);
          cfxSm(H.O.x+p.x-cam.x,H.O.y+p.y-cam.y,H.O.z+p.z-cam.z,(.8+3.4*u)*f.s,Math.min(1,u*7)*Math.pow(1-u,1.2)*.85,u<.12?[.45,.22,.08]:[.1,.1,.11])}
        for(let j=0;j<5;j++){const u=(t*(.4+j*.07)+j*.37+f.z)%1,p=wpos(f.x+Math.sin(j*2.4+t)*f.w,f.y+.6+u*3.2,f.z+Math.cos(j*1.9+t)*.4);cfxLi(H.O.x+p.x-cam.x,H.O.y+p.y-cam.y,H.O.z+p.z-cam.z,.07,c2,.9*(1-u))}any=true}}
    if(any){cfxPass(LR_VP,.24*(1-.8*ni));G.useProgram(PM.p);G.enable(G.DEPTH_TEST);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);curMesh=null}
  }catch(e){lrErr(e);CFX.sm.length=CFX.li.length=CFX.sk.length=0}}}
