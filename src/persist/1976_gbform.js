//@src persist/1976_gbform.js
// ============================================================ the gunboats: opening, closing and drawing (Matt, 22 Dec 2026; persistent galaxy only)
//  - K (the stealth key) opens battle formation in 3 s and closes it in 2 s. Open: about a quarter slower, a fifth bigger as a target,
//    no afterburner, and every gun works once the ship is fully open. Docking, landing and jumping close it.
//  - The pilot's screen decides (W.player.gbo) and says so with each position it sends (u.gb); the server moves the same clock on its
//    copy (e.gbo, e.gbk from 0 closed to 1 open) and passes it on in every ship row (flag 1024), so every pilot sees it move.
//  - The Huckster closed is a Medium Hauler to every other pilot, its own side included: the server sends the row as a `freighter`
//    with flag 2048, which only tells the other screen which hull to draw. As it starts to open, the row turns into the gunboat's.
//  - Drawing: each moving part has its own mesh and matrix (1970_gbmodels.js); yards, hangars and wrecks draw the closed ship as
//    one mesh. The two point-defense heads turn to what they last fired at (1979_gbguns.js).
const GBF={on:0,cur:null,err:0,fl:1024,dis:2048,mesh:{},pose:{},empty:null};
function gbErr(e){if(!GBF.err++)console.error(e)}
// the gunboat a ship is (a disguised Huckster on another pilot's screen has cls 'freighter')
function gbOf(e){if(!e)return null;const k=GB_CLS[e.cls];return k||(e.gbDis?'huckster':null)}
function gbK(e){return e&&e.gbk||0}

// ---- open and close
function gbStat(e,k){const st=e.st,D=GBX.k[k];if(!st)return;const b=st.gb0||(st.gb0={r:st.radius,v:st.maxSpd,rg:st.shRegK||1}),t=gbK(e);
  st.radius=b.r*(1+(GBX.openR-1)*t);st.maxSpd=b.v*(1-(1-GBX.openSpd)*t);if(D.shOpen)st.shRegK=b.rg*(t>=1?D.shOpen:1)}
function gbMustClose(p){return!!(S.player.docked||W.dead||W.docking||W.jump||p.inJump||p.landed||p.stealth||W.lairIn)}
function gbStep(dt){for(const e of W.ents){if(e.type!=='ship'||!e.alive)continue;const k=gbOf(e);if(!k)continue;
    if(e.isPlayer){if(e.gbo&&gbMustClose(e))e.gbo=false;if(S.player.docked)e.gbk=0}
    else if(e.rp&&!NET.cl){const u=MP.inp[e.rp];e.gbo=!!(u&&u.gb)&&!e.landed&&!e.inJump}
    const t0=gbK(e),t=e.gbo?Math.min(1,t0+dt/GBX.openT):Math.max(0,t0-dt/GBX.closeT);e.gbk=t;if(!e.gbDis)gbStat(e,k);
    if(e.gbHcd>0)e.gbHcd-=dt;
    // the servos: heard as it starts, a latch as it locks
    if(!MUTE&&!GBS.b.lock&&auOK())gbsReady();
    if(!MUTE&&e.gbo!==!!e._gbWas){e._gbWas=!!e.gbo;if(t>0&&t<1||e.gbo)gbSnd(e,'go')}if(!MUTE&&t!==t0&&(t===1||t===0))gbSnd(e,'lock');
    // the server: a Huckster changing between hauler and gunboat is sent whole, at once
    if((e.rp||e.npc)&&!NET.cl&&k==='huckster'){const d=gbHidden(e);if(e._gbHid!==undefined&&e._gbHid!==d)for(const c of readyCl())if(c.known)c.known.delete(e.rp?'p_'+e.rp:e.id);e._gbHid=d}}}
// The servo's sound (Matt, 23 Dec 2026: "the sound effect for battle formation just sounds like a flat ping. Needs to sound like
// mechanical unwinding or winding if going back"; then "close. Make it more" like an X-wing's wings locking, "but make it a lower
// tone"; then a B-wing clip, "More along this sound", whose recording he sent). Built from measurements of that clip, with none of its
// audio: a drive that spins up, runs on steady tones (GBS.lines) beaten 23 times a second with a slow surge, and rumbles as it starts
// and stops. It sits lower than the clip (GBS.low). Opening runs down long; closing winds up long and stops
// short. Either way it ends in the latch's deep knock.
// The three sounds are made once, 1.5 ms a frame, when a gunboat is first in view (so the first K has them ready and no frame stalls).
// low: how far under the clip it sits. lines: the motor's tones, [Hz, share, how much of the pitch holds still as it spins up]
const GBS={sr:32000,low:.82,lines:[[113,.27,0],[221.3,.4,.4],[232.8,.9,.5],[254.8,.83,.5],[277.8,.25,.3],[353.9,.3,0],[363,.55,0],[464.6,.3,0],[622.4,.14,0],[674.4,1,0],[929.1,.5,0]],
  b:{},g:{},rate:{caltrop:1,lariat:.97,jackdaw:.94,huckster:.92,windlass:.88,thistle:.8}};
function gbsRnd(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
// one struck piece of metal added at time t0: partials [Hz, share, decay s], and a grain of noise
function gbsHit(a,t0,g,L,R,ns,nd){const sr=GBS.sr,i0=Math.floor(t0*sr);for(const[f,k,d]of L){const n=Math.min(a.length-i0,Math.floor(d*6*sr)),w=TAU*f/sr,q=Math.exp(-1/(d*sr));let e=g*k;for(let i=0;i<n;i++){a[i0+i]+=e*Math.sin(w*i)*Math.min(1,i/12);e*=q}}
  if(ns){const n=Math.min(a.length-i0,Math.floor(nd*6*sr)),q=Math.exp(-1/(nd*sr));let e=g*ns,p=0;for(let i=0;i<n;i++){const x=R()*2-1;a[i0+i]+=e*(x-p*.6);p=x;e*=q}}}
function*gbsMake(w){const sr=GBS.sr,R=gbsRnd(w==='open'?7:w==='close'?19:31),lock=w==='lock',T=lock?.9:w==='open'?GBX.openT/.8+.1:GBX.closeT/.8+.1,D=w==='open'?GBX.openT:GBX.closeT,a=new Float32Array(Math.floor(T*sr));
  if(lock){// the latch: a deep knock, the plates ringing, and the bolt a moment later
    gbsHit(a,0,1,[[44,1,.12],[78,.7,.08],[176,.35,.08],[287,.2,.09],[455,.12,.07],[840,.07,.03]],R,.4,.014);gbsHit(a,.1,.55,[[104,.8,.04],[372,.36,.04],[715,.22,.022],[1260,.12,.012]],R,.4,.006)}
  else{// the motor: v is its speed (0 to 1). Opening spins up fast and runs down long; closing winds up long and stops short
    const up=w==='close',sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},t1=up?.38*D:.17*D,t2=up?.14*D:.36*D,L=GBS.lines,n=L.length,ph=L.map(()=>R()),mp=L.map(()=>[R()*TAU,R()*TAU,R()*TAU,R()*TAU]),mv=new Float32Array(n),pf=new Float32Array(n);
    // the breath round the tones: noise through three narrow filters
    const B=[[1,.30,.10,0,0],[2.05,.17,.09,0,0],[2.95,.26,.07,0,0],[.5,.1,.3,0,0]].map(b=>b.slice());let j=0,jt=0;
    for(let i=0;i<a.length;i++){const t=i/sr,v=Math.min(sm(t/t1),1-.93*sm((t-(D-t2))/t2));
      if(!(i%64)){if(R()<.05)jt=(R()-.5)*.012;j+=(jt-j)*.08;const dr=1+(up?.05:-.05)*(2*Math.min(1,t/D)-1);
        for(let k=0;k<n;k++){const[f,g,fix]=L[k],m=mp[k];pf[k]=GBS.low*f*dr*(1+j)*(fix+(1-fix)*(.1+.9*v))/sr;
          mv[k]=g*(.35+.65*v)*Math.max(.05,1+.2*Math.sin(TAU*2.3*t+m[0])+.36*Math.sin(TAU*4.61*t+m[1])+.3*Math.sin(TAU*9.22*t+m[2]))}
        for(const b of B){b[5]=2*Math.sin(Math.PI*GBS.low*233*b[0]*dr*(.35+.65*v)/sr)}}
      // 23 beats a second over everything: the teeth of the drive
      const c=t*23.05%1,beat=.74+.26*Math.cos(TAU*c)+.1*Math.cos(TAU*2*c);let x=0;for(let k=0;k<n;k++){ph[k]+=pf[k];if(ph[k]>=1)ph[k]-=1;const s=Math.sin(TAU*ph[k]);x+=mv[k]*(s+.25*s*s*s)}
      // it strains as it starts and as it stops, a low rumble: the clip is loudest there
      const st=.9*Math.exp(-(((t-t1*.4)/(t1*.45))**2))+.8*Math.exp(-(((t-D*.88)/.17)**2)),ns=R()*2-1;for(const b of B){b[3]+=b[5]*b[4];b[4]+=b[5]*(ns-b[3]-b[2]*b[4]);x+=b[4]*b[1]*(.5+.5*v)*1.5}x+=B[3][4]*st*1.6+B[0][4]*st*.5;
      a[i]=x*beat*(1+.35*st)*Math.min(1,t/.03)*(t>D?Math.max(0,1-(t-D)/(T-D)):1);if(!(i%2000))yield}
    // the wings let go as it starts
    gbsHit(a,.01,1.1,[[48,1,.08],[131,.5,.05],[290,.2,.04]],R,.25,.008)}
  let m=0;for(const x of a)m=Math.max(m,Math.abs(x));for(let i=0;i<a.length;i++)a[i]/=m;return a}
function gbsBuf(w){if(!GBS.b[w]){const a=gbsRun(w,1e9),b=AU.ctx.createBuffer(1,a.length,GBS.sr);b.copyToChannel(a,0);GBS.b[w]=b}return GBS.b[w]}
// worked on for at most ms of this frame; the samples once they are done, else null
function gbsRun(w,ms){const g=GBS.g[w]||(GBS.g[w]=gbsMake(w)),t=performance.now();for(;;){const r=g.next();if(r.done){GBS.g[w]={next:()=>r};return r.value}if(performance.now()-t>ms)return null}}
function gbsReady(){for(const w of['open','close','lock'])if(!GBS.b[w]){if(gbsRun(w,1.5))gbsBuf(w);return}}
function gbsStop(e){const n=e._gbAu;if(!n)return;e._gbAu=null;try{const t=AU.ctx.currentTime;n.g.gain.cancelScheduledValues(t);n.g.gain.setValueAtTime(n.v,t);n.g.gain.linearRampToValueAtTime(0,t+.05);n.s.stop(t+.07)}catch(x){}}
function gbSnd(e,w){gbsStop(e);const v=e===W.player?1:(typeof vAt==='function'?vAt(e)*.75:.3);if(!(v>.03)||!auOK()||!AU.on.sfx)return;try{const c=AU.ctx,t=c.currentTime,k=w==='lock'?'lock':e.gbo?'open':'close',s=c.createBufferSource(),g=c.createGain(),r=GBS.rate[gbOf(e)]||1,done=k==='open'?gbK(e)*GBX.openT:k==='close'?(1-gbK(e))*GBX.closeT:0;
    s.buffer=gbsBuf(k);s.playbackRate.value=r;const vol=v*(k==='lock'?.3:.2);g.gain.setValueAtTime(vol,t);s.connect(g);g.connect(AU.sfx);s.start(t,Math.min(done*r,s.buffer.duration-.05));if(k!=='lock')e._gbAu={s,g,v:vol}}catch(err){gbErr(err)}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(W&&W.ents)gbStep(dt)}catch(err){gbErr(err)}return r},'1976_gbform')}
// no afterburner while any of it is open
{const o=playerUpdate;playerUpdate=function(){const p=W&&W.player;if(p&&gbK(p)>0&&gbOf(p)&&(keys.ShiftLeft||keys.ShiftRight||touch.boost)){p.bLock=true;if(p.gbo&&W.t-(p._gbB||-9)>4){p._gbB=W.t;flash(`No afterburner in battle formation. ${kb('stealth')} closes it.`,true)}}return o.apply(this,arguments)}}
function gbToggle(){const p=W&&W.player,k=gbOf(p);if(!k)return false;if(!p.gbo&&gbMustClose(p)){flash(p.landed?'Lift off first (F).':'Not now.',true);return true}
  p.gbo=!p.gbo;flash(p.gbo?`Battle formation: guns ready in ${GBX.openT} s. Slower, and no afterburner.`:'Closing to cruise.');return true}
addEventListener('keydown',e=>{try{if(!running||!S||!W||!S.player||!GB_CLS[S.player.cls]||S.player.docked||W.dead)return;const tg=e.target;if(tg&&/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||e.ctrlKey||e.altKey||e.metaKey)return;
  if(keyOf(e.code)!=='KeyK')return;if(!$('map').hidden||!$('help').hidden||!$('company').hidden||W.bridge||W.gunseat||W.bdOn||W.bdCell||(typeof LR!=='undefined'&&LR))return;
  e.stopImmediatePropagation();if(!e.repeat)gbToggle()}catch(err){gbErr(err)}},true);

// ---- the server hears it, every pilot sees it
{const o=netSend;netSend=function(m){if(m&&m.t==='u'&&W&&W.player&&W.player.gbo&&GB_CLS[S.player.cls])m.gb=1;return o.apply(this,arguments)}}
function gbHidden(e){return gbKey(e.cls)==='huckster'&&!e.gbo&&!(gbK(e)>0)}
{const o=shipRow;shipRow=function(e,full){const r=o.apply(this,arguments);try{if(e&&GB_CLS[e.cls]){const i=r.length>16?20:13;if(e.gbo)r[i]|=GBF.fl;if(gbHidden(e)){r[i]|=GBF.dis;if(r.length>16)r[3]='freighter'}}}catch(err){gbErr(err)}return r}}
{const o=applySnap;applySnap=function(m){const w=LW,was={};try{if(w&&w.pup&&m&&m.e)for(const r of m.e)if(r.length>16){const e=w.pup[r[0]];if(e&&gbOf(e))was[r[0]]=e}}catch(err){gbErr(err)}
  const ret=o.apply(this,arguments);
  try{if(w&&w.pup&&m&&m.sid===w.sid)for(const r of m.e){const e=w.pup[r[0]];if(!e)continue;const fl=r[r.length>16?20:13];if(!GB_CLS[e.cls]&&!(fl&GBF.dis)){if(e.gbDis)e.gbDis=false;continue}
      e.gbDis=!!(fl&GBF.dis);e.gbo=!!(fl&GBF.fl);const q=was[r[0]];
      if(e.gbk===undefined){e.gbk=q?gbK(q):e.gbo?1:0;e._gbWas=q?q._gbWas:!!e.gbo}
      // the same ship under its other name: whatever was looking at it keeps looking at it
      if(q&&q!==e){if(w.tgt&&w.tgt.ref===q)w.tgt.ref=e;else if(!w.tgt&&q._gbTg)w.tgt={kind:'ship',ref:e};if(w.lock&&w.lock.ref===q)w.lock.ref=e}}}catch(err){gbErr(err)}return ret}}

// ---- the parts' places at t (0 closed, 1 open), in the ship's own unit
const gbEase=x=>x*x*(3-2*x);
function gbRot(o,ax,a){const l=Math.hypot(ax[0],ax[1],ax[2])||1,x=ax[0]/l,y=ax[1]/l,z=ax[2]/l,c=Math.cos(a),s=Math.sin(a),k=1-c;
  o[0]=c+x*x*k;o[1]=y*x*k+z*s;o[2]=z*x*k-y*s;o[3]=0;o[4]=x*y*k-z*s;o[5]=c+y*y*k;o[6]=z*y*k+x*s;o[7]=0;o[8]=x*z*k+y*s;o[9]=y*z*k-x*s;o[10]=c+z*z*k;o[11]=0;o[12]=o[13]=o[14]=0;o[15]=1;return o}
function gbAbout(o,v){const x=v[0],y=v[1],z=v[2];o[12]=x-(o[0]*x+o[4]*y+o[8]*z);o[13]=y-(o[1]*x+o[5]*y+o[9]*z);o[14]=z-(o[2]*x+o[6]*y+o[10]*z);return o}
const _gbA=new Float32Array(16),_gbB=new Float32Array(16),_gbM=new Float32Array(16);
function gbIdent(o){o.fill(0);o[0]=o[5]=o[10]=o[15]=1;return o}
function gbPose(key,t){const P=GBF.pose[key]||(GBF.pose[key]=new Map()),q=Math.round(t*120);let R=P.get(q);if(R)return R;const X=GBM_IDX[key];R={};t=q/120;
  for(const p of X.parts){const A=gbIdent(new Float32Array(16));for(const m of p.m||[]){const a=m[m.length-2],b=m[m.length-1],k=gbEase(clamp((t-a)/(b-a),0,1));
      if(m[0]==='r')gbAbout(gbRot(_gbB,m[1],(m[2]+(m[3]-m[2])*k)*Math.PI/180),p.v);
      else if(m[0]==='g'){gbIdent(_gbB);_gbB[0]=_gbB[5]=_gbB[10]=Math.max(k,1e-3);gbAbout(_gbB,p.v)}
      else{gbIdent(_gbB);_gbB[12]=m[1][0]*k;_gbB[13]=m[1][1]*k;_gbB[14]=m[1][2]*k}mMul(A,A,_gbB)}
    if(p.p)mMul(A,R[p.p],A);R[p.n]=A}
  P.set(q,R);return R}
function gbScale(e){return((e.st&&e.st.gb0&&e.st.gb0.r)||GBX.R)*1.25*GBX.unit}
// a point of a part, in the world: [part, x, y, z]
function gbPt(e,key,q,o){const M=gbPose(key,gbK(e))[q[0]],s=e.gbDis?GBX.R*1.25*GBX.unit:gbScale(e),x=q[1],y=q[2],z=q[3];
  qRot(e.q,(M[0]*x+M[4]*y+M[8]*z+M[12])*s,(M[1]*x+M[5]*y+M[9]*z+M[13])*s,(M[2]*x+M[6]*y+M[10]*z+M[14])*s,o);o.x+=e.x;o.y+=e.y;o.z+=e.z;return o}

// ---- meshes
// The paint (Matt, 26 Dec 2026: "I don't think the gunboats are adopting the company colors either"): a company's gunboat keeps its own
// line's plating and wears the company's colour where that line's colour was: bands and panels, lit windows and drives. gbCol is that
// colour for a ship in the world (on every screen, its pilot's too), gbMine for your own ship and stored ones; null leaves it as built.
function gbCol(e){try{return e?cmcCol(cmcOwnKey(e)):null}catch(x){return null}}
function gbMine(){try{return cmcCol(cmcKey(pkeyOf(S.player)))}catch(x){return null}}
function gbPaint(P,fac,col){if(!col)return P;const Q=mdlPal('fhc:'+col),F=hexRGB(col),c=P.c.slice();c[5]=Q.c[5];if(fac==='brood')c[6]=mixC(F,[1,1,.85],.18);else{c[3]=Q.c[3];c[6]=Q.c[6]}return{c,e:P.e}}
function gbPal(key,own){const F={freeport:'neutral',pirate:'pirate'}[key]||key;const b=mdlPal(F);if(!own||own===key)return b;
  // a piece the Unbound took: its first owner's paint, faded and dirtied toward their sand
  const a=mdlPal(key==='freeport'?'neutral':key),u=mdlPal('pirate'),K=[.5,.45,.2,.42,0,.35,.35];return{c:a.c.map((c,i)=>i<7?scaleC(mixC(c,u.c[i],K[i]),i<4?.86:1):c),e:a.e}}
function gbTris(g,X,p,pal,M){const n=p.k,P=new Int16Array(GBM.b,p.o,n*9),R=new Uint8Array(GBM.b,p.o+n*18,n),H=new Uint8Array(GBM.b,p.o+n*19,n),v=new Float32Array(9);
  for(let t=0;t<n;t++){for(let j=0;j<3;j++){const x=P[t*9+j*3]/1e4,y=P[t*9+j*3+1]/1e4,z=P[t*9+j*3+2]/1e4;if(M){v[j*3]=M[0]*x+M[4]*y+M[8]*z+M[12];v[j*3+1]=M[1]*x+M[5]*y+M[9]*z+M[13];v[j*3+2]=M[2]*x+M[6]*y+M[10]*z+M[14]}else{v[j*3]=x;v[j*3+1]=y;v[j*3+2]=z}}
    if(M)for(let j=0;j<9;j++)v[j]*=GBX.unit;
    const ux=v[3]-v[0],uy=v[4]-v[1],uz=v[5]-v[2],wx=v[6]-v[0],wy=v[7]-v[1],wz=v[8]-v[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz);if(l<1e-12)continue;nx/=l;ny/=l;nz/=l;
    const r=R[t],c=pal.c[r],s=H[t]/150,em=pal.e[r];for(let j=0;j<3;j++)g.d.push(v[j*3],v[j*3+1],v[j*3+2],nx,ny,nz,c[0]*s,c[1]*s,c[2]*s,em)}}
function gbTag(m,key,R,col){const f=GBM_IDX[key].fac,s=f==='freeport'?'neutral':f;try{RSH.info.set(m,{mat:rshMat(s),col:col?hexRGB(col):rshCol(s),kind:'ship',R});if(s!=='brood')rgxMark(m)}catch(e){}return m}
function gbLine(){const L=new GB();L.seg([0,0,0],[0,0,0],[0,0,0]);return L.upload(true)}
function gbEng(key,t){const X=GBM_IDX[key],P=gbPose(key,t),u=GBX.unit;return X.e.map(q=>{const M=P[q[0]],x=q[1],y=q[2],z=q[3];return[(M[0]*x+M[4]*y+M[8]*z+M[12])*u,(M[1]*x+M[5]*y+M[9]*z+M[13])*u,(M[2]*x+M[6]*y+M[10]*z+M[14])*u,q[4]*u*.24]})}
// the closed ship as one mesh, in the form shipMesh gives (yards, hangars, wrecks)
function gbWhole(key,col){const k='gbw'+key+(col?':'+col:'');if(MESH[k])return MESH[k];const X=GBM_IDX[key],P=gbPose(key,0),g=new GB();for(const p of X.parts)gbTris(g,X,p,gbPaint(gbPal(p.f||X.fac,X.fac),X.fac,col),P[p.n]);
  return MESH[k]={hull:gbTag(g.upload(),key,1,col),rim:gbLine(),eng:gbEng(key,0),mdl:true}}
function gbParts(key,col){const k=key+(col?':'+col:'');if(GBF.mesh[k])return GBF.mesh[k];const X=GBM_IDX[key],L={};for(const p of X.parts){const g=new GB();gbTris(g,X,p,gbPaint(gbPal(p.f||X.fac,X.fac),X.fac,col),null);if(g.d.length)L[p.n]=gbTag(g.upload(),key,1.45,col)}return GBF.mesh[k]=L}
// in the world pass the hull itself is drawn part by part (gbDraw): the ship loop gets an empty mesh and the engines' places
function gbFly(e,key){const m=GBF.empty||(GBF.empty={hull:(()=>{const g=new GB();for(let i=0;i<3;i++)g.d.push(0,0,0,0,1,0,0,0,0,0);const u=g.upload();try{RSH.info.set(u,{mat:'civ',col:[0,0,0],kind:'none',R:1})}catch(x){}return u})(),rim:gbLine()});
  // engine points are laid out at the ship's drawn scale; a disguised or open ship's radius differs from it
  const s=(e.gbDis?GBX.R:(e.st.gb0&&e.st.gb0.r)||GBX.R)/(e.st.radius||GBX.R);return{hull:m.hull,rim:m.rim,eng:gbEng(key,gbK(e)).map(v=>v.map(x=>x*s)),mdl:true}}
{const o=draw3D;draw3D=function(){GBF.on=1;try{return o.apply(this,arguments)}finally{GBF.on=0;GBF.cur=null}}}
{const o=meshFac;meshFac=function(e){if(GBF.on&&GBM.ready&&e&&e.type==='ship'&&gbOf(e)){GBF.cur=e;return'gbfly'}
  // docked, in a hangar, a jump or a wreck: the closed ship in its owner's paint (a stored ship has no owner of its own: it is yours)
  if(e&&GB_CLS[e.cls]){const c=e.type==='ship'?gbCol(e):e.side==='player'?gbMine():null;if(c)return'fhc:'+c}return o.apply(this,arguments)}}
{const o=shipMesh;shipMesh=function(fac,cls){if(fac==='gbfly'){const e=GBF.cur,k=gbOf(e);if(e&&k)return gbFly(e,k);arguments[0]='halcyon'}
  const k=GB_CLS[cls];if(!k)return o.apply(this,arguments);
  if(GBM.ready)return gbWhole(k,GBF.yard||(typeof fac!=='string'?null:fac.startsWith('fhc:')?fac.slice(4):fac==='freehold'||fac==='player'?gbMine():null));arguments[1]='heavy';return o.apply(this,arguments)}}

// the yard's picture of the gunboat you already fly
{const o=yardSpin;yardSpin=function(){try{GBF.yard=S&&S.player&&(yardSel||S.player.cls)===S.player.cls?gbMine():null}catch(e){}try{return o.apply(this,arguments)}finally{GBF.yard=null}}}

// ---- the point-defense heads: turned from the part's rest toward the last shot, back to rest after 2 s
const _gbv={x:0,y:0,z:0},_gbw={x:0,y:0,z:0};
function gbHead(e,i,R,par,out){const top=i===0,L=e._gbPd&&e._gbPd[i],now=W.t,A=e._gbHd||(e._gbHd=[{y:0,p:0},{y:0,p:0}]),h=A[i];let ty=0,tp=.12;
  if(L&&now-L.t<2){// the aim in the parent's frame
    qRot({x:-e.q.x,y:-e.q.y,z:-e.q.z,w:e.q.w},L.x,L.y,L.z,_gbv);const M=R[par],x=M?M[0]*_gbv.x+M[1]*_gbv.y+M[2]*_gbv.z:_gbv.x,y=M?M[4]*_gbv.x+M[5]*_gbv.y+M[6]*_gbv.z:_gbv.y,z=M?M[8]*_gbv.x+M[9]*_gbv.y+M[10]*_gbv.z:_gbv.z;
    ty=Math.atan2(x,z);tp=clamp(Math.asin(clamp(y,-1,1))*(top?1:-1),-.05,1.35)}
  const dt=clamp(now-(h.t||now),0,.1);h.t=now;let d=ty-h.y;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;h.y+=clamp(d,-9*dt,9*dt);h.p+=clamp(tp-h.p,-6*dt,6*dt);
  gbRot(_gbA,[0,1,0],h.y);gbRot(_gbB,[1,0,0],(top?-1:1)*(h.p-.244));return mMul(out,_gbA,_gbB)}
function gbDraw(e){const key=gbOf(e),X=GBM_IDX[key],s=e.gbDis?GBX.R*1.25*GBX.unit:gbScale(e);if(!inView(e.x,e.y,e.z,s*2.4))return;const R=gbPose(key,gbK(e)),L=gbParts(key,gbCol(e)),em=W.t-e.lastHit<.08?[.35,.25,.15]:ZERO3,B=GBF.base||(GBF.base=new Float32Array(16));
  mModel(B,e.x,e.y,e.z,e.q,s,s,s);
  for(const p of X.parts){const m=L[p.n];if(!m)continue;const h=p.n==='pdT'?0:p.n==='pdB'?1:-1;if(h>=0){gbHead(e,h,R,p.p,_gbM);gbAbout(_gbM,p.v);mMul(_gbM,R[p.n],_gbM);mMul(MM,B,_gbM)}else mMul(MM,B,R[p.n]);drawMesh(m,MM,ONE3,em)}}
{const o0=drawBerthed,o=function(){// a gunboat berthed on a capital ship's hull: its pilot's company colour
    const sw=[];try{for(const P of[S.player,...Object.values(S.pilots||{})])if(P&&GB_CLS[P.cls]&&P.docked==='bridge'){const c=P===S.player?gbMine():cmcCol(cmcKey(pkeyOf(P)));if(c){sw.push([P,P.faction]);P.faction='fhc:'+c}}}catch(e){gbErr(e)}
    try{return o0.apply(this,arguments)}finally{for(const[P,f]of sw)P.faction=f}};
  drawBerthed=function(){try{if(GBF.on&&W&&GBM.ready&&G){const hp=(cam.mode==='cockpit')||S.player.docked||W.dead;let n=0;
    for(const e of W.ents)if(e.type==='ship'&&e.alive&&gbOf(e)&&!(e.isPlayer&&hp)){if(!n++)useMesh();gbDraw(e)}if(n)useMesh()}}catch(err){gbErr(err)}return o.apply(this,arguments)}}
// the chase camera and the keys strip
{const o=keysNow;keysNow=function(){const k=o.apply(this,arguments);try{const p=W&&W.player;if(p&&!S.player.docked&&!W.dead&&!W.bridge&&!W.gunseat&&!LR&&!W.bdOn&&GB_CLS[S.player.cls]&&!touchUI())k.unshift([kb('stealth'),p.gbo?'close up':'battle formation'])}catch(e){}return k}}
