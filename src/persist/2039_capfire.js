// ============================================================ A badly damaged big ship burns at spots on its hull (Matt, 23 Dec 2026; persistent galaxy only)
// Matt, beside his own Destroyer at 23% hull: "Not sure whats going on there" ... "Damaged hull?". It was: a ship below 34% hull
// burns (rfx2Fires, 1670_gfxfx2.js), but its one flame was sized to the ship and pulled out to its bounding sphere, so a
// Destroyer's was over 130 m across, hung in front of the hull and bloomed to solid white. Fine on a fighter, a fireball on a capital.
// Now any ship whose hull is over CFR.big across the radius (corvettes and up) burns at several small fires instead: each sits on a
// face of the ship's own model, stays there as the ship turns, is hidden by the hull from the far side, and trails thin smoke.
// More of them as the hull goes: 5 below 34%, 8 below 22%, 12 below 12%. Smaller ships burn as before. Display only.
// See "A damaged capital burns at spots on its hull" in PLANETFALL_DESIGN.md.
const CFR={big:40,min:5,max:18,k:.085,n:[5,8,12],cnt:0,spots:new Map(),q:{x:0,y:0,z:0},m:{x:0,y:0,z:0}};
function cfrBig(e){return e.type==='ship'&&e.alive&&e.st&&e.st.radius*1.25>CFR.big}
// fire spots on a model, in its own units (position and outward normal): faces of a fair size picked across the whole hull,
// each the farthest from those before it, so even five are spread out. The same for every ship of a design; each starts elsewhere in the list
function cfrSpots(M){let L=CFR.spots.get(M);if(L)return L;L=[];CFR.spots.set(M,L);const n=M.n,P=new Int16Array(MDL.b,M.o,n*9),R=new Uint8Array(MDL.b,M.o+n*18,n),C=[],k=1/32767;
  for(let i=0;i<n;i++){if(R[i]>3)continue;const o=i*9,a=[P[o]*k,P[o+1]*k,P[o+2]*k],u=[P[o+3]*k-a[0],P[o+4]*k-a[1],P[o+5]*k-a[2]],v=[P[o+6]*k-a[0],P[o+7]*k-a[1],P[o+8]*k-a[2]],
      nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0],l=Math.hypot(nx,ny,nz);if(l<.0015||Math.abs(nz)/l>.8)continue;
    C.push([a[0]+(u[0]+v[0])/3,a[1]+(u[1]+v[1])/3,a[2]+(u[2]+v[2])/3,nx/l,ny/l,nz/l])}
  if(!C.length)return L;const D=C.map(()=>9);let j=C.length>>1;
  while(L.length<Math.min(24,C.length)){const p=C[j];L.push(p);let b=0;for(let i=0;i<C.length;i++){const q=C[i],d=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])+.15*(1-(q[3]*p[3]+q[4]*p[4]+q[5]*p[5]));if(d<D[i])D[i]=d;if(D[i]>D[b])b=i}if(!(D[b]>.02))break;j=b}
  return L}
function cfrDraw(C,t,e){const h=e.hull/e.st.hull;if(!(h<.34)||!inView(e.x,e.y,e.z,e.st.radius*2))return true;const M=entMdl(e);if(!M)return false;const S0=cfrSpots(M);if(!S0.length)return false;
  const R=e.st.radius*1.25,id=e._fxs||(e._fxs=1+Math.random()*97),n=Math.min(S0.length,CFR.n[h<.12?2:h<.22?1:0]),st=Math.floor(id*7)%S0.length,f=CFR.q,m=CFR.m,fire=[1,.5,.17];CFR.cnt++;
  // smoke by the clock, not by the frame
  const dt=clamp(t-(e._cfT||t),0,.1);e._cfT=t;
  for(let i=0;i<n;i++){const p=S0[(st+i)%S0.length],s=clamp(R*CFR.k,CFR.min,CFR.max)*(.75+.5*((id*3.7+i*1.61)%1)),fk=.8+.2*Math.sin(t*15+i*5+id)+.12*Math.sin(t*37+i*3);
    qRot(e.q,p[0]*R,p[1]*R,p[2]*R,f);qRot(e.q,p[3],p[4],p[5],m);
    let x=e.x+f.x+m.x*s*.45,y=e.y+f.y+m.y*s*.45,z=e.z+f.z+m.z*s*.45;const cd=Math.hypot(cam.x-x,cam.y-y,cam.z-z)||1,b=Math.min(s*.5,cd*.3)/cd;x+=(cam.x-x)*b;y+=(cam.y-y)*b;z+=(cam.z-z)*b;
    rfxCard(x,y,z,s*(.85+.25*fk),t*(i&1?.9:-.7)+i*2,i&1?C.flame2:C.flame,fire,1.05*fk,0);rfxCard(x,y,z,s*.55,0,C.glow,[1,.55,.25],.4*fk,0);
    if(Math.random()<dt*2.2)W.fx.push({x:x+m.x*s*.5,y:y+m.y*s*.5,z:z+m.z*s*.5,vx:(e.vx||0)*.6+m.x*7+rnd(-2,2),vy:(e.vy||0)*.6+m.y*7+rnd(-2,2),vz:(e.vz||0)*.6+m.z*7+rnd(-2,2),life:2,max:2,c:[.2,.19,.185],sz:s*.5})}
  return true}
{const o=rfx2Fires;rfx2Fires=function(C,t){const E=W.ents,own=new Set();for(const e of E)if(cfrBig(e))try{if(cfrDraw(C,t,e))own.add(e)}catch(x){if(!CFR.err){CFR.err=String(x&&x.message||x);console.warn('capital fires:',x)}}
  if(!own.size)return o.apply(this,arguments);W.ents=E.filter(e=>!own.has(e));try{return o.apply(this,arguments)}finally{W.ents=E}}}
