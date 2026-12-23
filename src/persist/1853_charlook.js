//@src persist/1853_charlook.js
// ==== Character look: how other pilots see you on foot (Matt, 21 Dec 2026; the persistent test copy only)
// Matt: "Need to add Character look in the loadout screen so people can choose their armor color helmet color and style and
// male/female switches." Until now another pilot's figure was cast like any named stranger: the body (male or female) was a
// hash of their name and their place in the room's list (so it could change from one room to the next), the suit a random
// shade of the company livery, and the helmet on or off by the same hash.
// Pilot -> Loadout now ends with a Character look section:
//  - Body: male or female (the walk's two bodies, 895_walkpeople.js)
//  - Armour colour: the suit's base (the flight suit's panels and pads follow it; its trim takes a little of the helmet's colour)
//  - Helmet: bare head (your hair shows), the flight helmet, the EVA helmet, or one of four sealed faceplates (T visor, slit,
//    chevron, split brow); a crest on top (none, swept fins, horns, a tall crest); and the helmet's colour
//  A small drawing beside the choices shows the combination. The look is kept in this browser and sent to the galaxy server,
//  which keeps it on your pilot record (so it follows you to another browser) and sends every pilot's look to the others.
//  Every other pilot then sees you in it, walking (1817_walkpeers.js) or standing at the tavern's guest spots.
// Looks only: nobody's place, act, collision or loadout changes. A pilot who never picks a look is drawn as before.
const LK={key:'dgplanetfall.look.v1',
  pal:[['Pearl',[.88,.89,.91]],['Steel',[.5,.54,.6]],['Graphite',[.22,.23,.26]],['Black',[.07,.07,.09]],['Crimson',[.66,.1,.13]],['Orange',[.86,.42,.1]],
    ['Gold',[.8,.64,.18]],['Olive',[.38,.43,.2]],['Forest',[.13,.38,.2]],['Teal',[.1,.52,.52]],['Cobalt',[.14,.28,.68]],['Violet',[.43,.24,.64]],['Magenta',[.68,.18,.48]]],
  styles:{bare:{n:'Bare head'},flight:{n:'Flight',role:'pilot'},eva:{n:'EVA',role:'crew'},face0:{n:'Faceplate: T',role:'guard',vi:0},
    face1:{n:'Faceplate: slit',role:'guard',vi:1},face2:{n:'Faceplate: chevron',role:'guard',vi:2},face3:{n:'Faceplate: split brow',role:'guard',vi:3}},
  crests:{none:['None','company'],fins:['Fins','halcyon'],horns:['Horns','varkesh'],crest:['Crest','ostrova']},
  def:{g:'m',a:1,h:2,s:'flight',c:'none'},head:0,femN:[]};
function lkClean(o){if(!o||typeof o!=='object')return null;const n=LK.pal.length,i=v=>{v=v|0;return v>=0&&v<n?v:0};
  return{g:o.g==='f'?'f':'m',a:i(o.a),h:i(o.h),s:LK.styles[o.s]?String(o.s):'flight',c:LK.crests[o.c]?String(o.c):'none'}}
function lkSig(k){return k?k.g+k.a+'.'+k.h+k.s+k.c:''}
function lkCol(i){return(LK.pal[i]||LK.pal[0])[1]}
// ---- your own look: this browser first, the server's copy when this browser has none
function lkMine(){try{const s=localStorage.getItem(LK.key);return s?lkClean(JSON.parse(s)):null}catch(e){return null}}
function lkStore(k){try{localStorage.setItem(LK.key,JSON.stringify(k))}catch(e){}}
function lkSet(k){k=lkClean(k);if(!k)return;lkStore(k);
  try{if(NET.cl&&MP.host&&MP.host.open)send(MP.host,{t:'plook',lk:k});else if(S&&S.player){S.player.look=k;if(NET.host)lkBcast()}}catch(e){}}
// ---- whose look a figure wears
function lkOf(pid){if(pid==null)return null;pid=String(pid);
  if(typeof NET==='object'&&NET.host){const P=pid===NET.me?S.player:S.pilots&&S.pilots[pid];return P&&P.look?lkClean(P.look):null}
  const m=MP.looks&&MP.looks[pid];return m?lkClean(m):null}
function lkForN(H,n){if(n&&n.lkSelf)return n.lkSelf;if(!n||!n.name||!H||!(H.guests||[]).includes(n))return null;if(n.pid)return lkOf(n.pid);
  const r=(MP.roster||[]).find(q=>String(q[1]||'')===n.name);return r?lkOf(r[0]):null}
// dress a cast figure in the look
function lkDress(F,k){const L=F.L;L.lk=k;L.role='pilot';L.mis=null;L.vi=k.s==='bare'?1:0;L.A=lkCol(k.a);L.B=mixC(L.A,[.08,.08,.1],.6);F.tint=new Float32Array([1,1,1])}
{const o=iwCast;iwCast=function(H,n,i){const f=o.apply(this,arguments);try{const k=f&&f.L?lkForN(H,n):null;if(f){f._lks=lkSig(k);if(k)lkDress(f,k)}}catch(e){}return f}}
// each frame: a figure whose look changed is cast again; which bodies the looks ask for (read by prHash below)
function lkFrame(H){const fl=[];for(const n of H.guests||[]){const k=lkForN(H,n),s=lkSig(k);if(n.fig&&(n.fig._lks||'')!==s)n.fig=null;if(k)fl.push(['wpb'+n.name,k.g==='f'?1:0])}
  fl.sort((a,b)=>b[0].length-a[0].length);LK.femN=fl}
{const o=iwPeople;iwPeople=function(H){try{lkFrame(H)}catch(e){LK.femN=[]}return o.apply(this,arguments)}}
// the walk picks a body by prHash('wpb'+name+index+phase)&1 (895_walkpeople.js wpDraw): a pilot with a look gets the body they chose
{const o=prHash;prHash=function(str){const F=LK.femN;if(F.length&&typeof str==='string'&&str.charCodeAt(0)===119&&str.charCodeAt(1)===112&&str.charCodeAt(2)===98){
    for(const q of F)if(str.startsWith(q[0])){const c=str.charCodeAt(q[0].length);if(c>=48&&c<=57)return q[1]}}
  return o.apply(this,arguments)}}
// the paint: the suit in the armour colour, the helmet in the helmet colour, each trimmed with a little of the other
{const o=hlTones;hlTones=function(L){const T=o.apply(this,arguments);try{const k=L&&L.lk;if(!k||!T)return T;const a=lkCol(k.a),h=lkCol(k.h),D=L.D||[.09,.09,.11],c=LK.head?h:a,x=LK.head?a:h;
    T.hc=c;T.h2=mixC(c,D,.3);T.h3=mixC(x,c,.3);T.DK=scaleC(D,.8)}catch(e){}return T}}
// the helmet: its style (the head of a flight pilot, a crewman's EVA or a guard's faceplate) and its crest (a power's mark)
{const o=hlHead;hlHead=function(g,L,oo,kit){const k=L&&L.lk;if(!k)return o.apply(this,arguments);const st=LK.styles[k.s]||LK.styles.flight,L2=Object.create(L);
  L2.role=st.role||'pilot';if(st.vi!=null)L2.vi=st.vi;L2.style=(LK.crests[k.c]||LK.crests.none)[1];LK.head++;try{return o.call(this,g,L2,oo,kit)}finally{LK.head--}}}
// the figure's meshes are cached by livery: a look gets its own entry, never the plain livery's
{const o=iwSuit;iwSuit=function(L){if(!L||!L.lk)return o.apply(this,arguments);const key='iwp3|lk|'+lkSig(L.lk)+'|'+L.role+'|'+L.vi+'|'+(L.kit||'');if(MESH[key])return MESH[key];
  const pre='iwp3|'+L.style+'|',sv={};for(const q in MESH)if(q.indexOf(pre)===0){sv[q]=MESH[q];delete MESH[q]}
  let M;try{M=o.apply(this,arguments)}finally{for(const q in MESH)if(q.indexOf(pre)===0&&!(q in sv))delete MESH[q];Object.assign(MESH,sv)}
  return MESH[key]=M}}
// ---- the network: a guest sends its look once it joins and on each change; the server keeps it and sends every look to all
function lkBcast(){if(!NET.host)return;const m={};for(const c of readyCl()){const P=S.pilots&&S.pilots[c.pid];if(P&&P.look)m[c.pid]=lkClean(P.look)}
  if(S.player&&S.player.look&&NET.me)m[NET.me]=lkClean(S.player.look);for(const c of readyCl())try{send(c.L,{t:'looks',m})}catch(e){}}
{const o=netRoster;netRoster=function(){const r=o.apply(this,arguments);try{lkBcast()}catch(e){}return r}}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='plook'){const c=MP.cl[L.peer];try{if(c&&c.ready){const P=S.pilots&&S.pilots[c.pid],k=lkClean(m.lk);if(P&&k&&lkSig(k)!==lkSig(P.look&&lkClean(P.look))){P.look=k}lkBcast()}}catch(e){lrErr(e)}return}return o.apply(this,arguments)}}
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='looks'){MP.looks=m.m&&typeof m.m==='object'?m.m:{};const me=String(MP.pid||'').slice(0,24);
      if(!lkMine()&&MP.looks[me]){const k=lkClean(MP.looks[me]);if(k)lkStore(k)}return}
    if(m&&m.t==='roster'&&MP.host&&MP._lkL!==MP.host){MP._lkL=MP.host;const k=lkMine();setTimeout(()=>{try{if(MP.host&&MP.host.open)send(MP.host,{t:'plook',lk:k})}catch(e){}},0)}}catch(e){}
  return o.apply(this,arguments)}}
// ---- Pilot -> Loadout: the Character look section
function lkSvg(k){const a=lkCol(k.a),h=lkCol(k.h),hx=c=>'#'+c.map(v=>Math.round(clamp(v,0,1)*255).toString(16).padStart(2,'0')).join(''),A=hx(a),Ad=hx(mixC(a,[.05,.05,.07],.45)),Hc=hx(h),Hd=hx(mixC(h,[.05,.05,.07],.45)),Tr=hx(mixC(h,a,.3)),f=k.g==='f',bare=k.s==='bare';
  let s=`<svg viewBox="0 0 120 210" width="120" height="210" style="display:block">`;
  // legs, torso, arms (the female body narrower at the waist and fuller at the hips)
  s+=`<path d="M${f?41:42} 120 L${f?36:40} 196 L55 196 L58 132 L62 132 L65 196 L${f?84:80} 196 L${f?79:78} 120 Z" fill="${Ad}"/>`;
  s+=`<path d="M${f?40:36} 58 Q60 52 ${f?80:84} 58 L${f?76:80} 92 Q${f?70:76} 100 ${f?80:78} 122 L${f?40:42} 122 Q${f?50:44} 100 ${f?44:40} 92 Z" fill="${A}"/>`;
  s+=`<path d="M${f?40:36} 60 L${f?30:26} 110 L${f?36:33} 112 L${f?46:44} 72 Z" fill="${Ad}"/><path d="M${f?80:84} 60 L${f?90:94} 110 L${f?84:87} 112 L${f?74:76} 72 Z" fill="${Ad}"/>`;
  s+=`<rect x="56" y="62" width="8" height="54" fill="${Tr}" opacity=".8"/><rect x="${f?40:42}" y="116" width="${f?40:36}" height="5" fill="#1a1c20"/><rect x="36" y="190" width="20" height="8" rx="2" fill="#141518"/><rect x="64" y="190" width="20" height="8" rx="2" fill="#141518"/>`;
  if(bare){s+=`<ellipse cx="60" cy="34" rx="15" ry="18" fill="#c99a7c"/><path d="M45 32 Q46 ${f?12:14} 60 ${f?12:15} Q74 ${f?12:14} 75 32 Q${f?78:72} ${f?48:24} ${f?74:70} ${f?52:22} Q60 ${f?20:20} 46 ${f?52:22} Q${f?42:48} ${f?48:24} 45 32 Z" fill="#3a2a1e"/><rect x="52" y="34" width="5" height="2" fill="#222"/><rect x="63" y="34" width="5" height="2" fill="#222"/>`}
  else{s+=`<ellipse cx="60" cy="33" rx="19" ry="21" fill="${Hc}"/><path d="M44 44 Q60 58 76 44 L74 52 Q60 60 46 52 Z" fill="${Hd}"/>`;
    const V='#0c1118',G='#7fd6ff';
    if(k.s==='flight')s+=`<path d="M44 27 L76 27 L74 38 L62 40 L60 37 L58 40 L46 38 Z" fill="${V}"/><rect x="54" y="42" width="12" height="8" rx="2" fill="${Hd}"/>`;
    else if(k.s==='eva')s+=`<path d="M43 24 Q60 18 77 24 L76 42 Q60 48 44 42 Z" fill="${V}"/><path d="M47 26 Q60 22 72 26" stroke="${G}" stroke-width="1.5" fill="none" opacity=".6"/>`;
    else if(k.s==='face0')s+=`<rect x="46" y="27" width="28" height="5" fill="${G}"/><rect x="57.5" y="27" width="5" height="16" fill="${G}"/>`;
    else if(k.s==='face1')s+=`<rect x="45" y="30" width="30" height="3" fill="${G}"/><circle cx="53" cy="39" r="2" fill="${G}"/><circle cx="67" cy="39" r="2" fill="${G}"/>`;
    else if(k.s==='face2')s+=`<path d="M45 26 L60 36 L75 26 L75 30 L60 40 L45 30 Z" fill="${G}"/>`;
    else s+=`<path d="M45 27 L57 31 L57 34 L45 31 Z" fill="${G}"/><path d="M75 27 L63 31 L63 34 L75 31 Z" fill="${G}"/>`;
    if(k.c==='fins')s+=`<path d="M58 13 L40 4 L44 14 Z" fill="${Tr}"/><path d="M62 13 L80 4 L76 14 Z" fill="${Tr}"/>`;
    else if(k.c==='horns')s+=`<path d="M45 20 Q34 12 36 2 Q42 12 50 16 Z" fill="${Tr}"/><path d="M75 20 Q86 12 84 2 Q78 12 70 16 Z" fill="${Tr}"/>`;
    else if(k.c==='crest')s+=`<path d="M56 13 Q60 -2 64 13 Z" fill="${Tr}"/>`}
  return s+'</svg>'}
function lkHtml(){const cur=lkMine(),k=cur||LK.def,hx=c=>'#'+c.map(v=>Math.round(clamp(v,0,1)*255).toString(16).padStart(2,'0')).join(''),
    B=(arg,txt,on)=>`<button class="btn sm${on?' pri':''}" type="button" data-act="lklook" data-arg="${arg}">${esc(txt)}</button>`,
    SW=(p,on)=>LK.pal.map((q,i)=>`<button class="btn sm" type="button" data-act="lklook" data-arg="${p}:${i}" title="${esc(q[0])}" style="width:24px;height:22px;min-width:0;padding:0;background:${hx(q[1])};border:2px solid ${on===i?'#fff':'rgba(255,255,255,.12)'};box-shadow:${on===i?'0 0 0 1px #000 inset':'none'}"></button>`).join(''),
    R=(lab,h)=>`<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin:0 0 9px"><span class="lab" style="min-width:96px;text-align:left">${lab}</span>${h}</div>`,bare=k.s==='bare';
  let h=`<div class="h3" style="margin-top:14px">Character look</div><div class="note" style="margin:0 0 10px;text-align:left">How other pilots see you when you walk a station or a colony.${cur?'':' You have not picked one yet: until you do, others see a random pilot.'}</div>`;
  h+=`<div style="display:flex;gap:16px;align-items:flex-start"><div style="flex:1;min-width:0">`;
  h+=R('Body',B('g:m','Male',k.g==='m')+B('g:f','Female',k.g==='f'));
  h+=R('Armour colour',SW('a',k.a));
  h+=R('Helmet',Object.keys(LK.styles).map(s=>B('s:'+s,LK.styles[s].n,k.s===s)).join(''));
  if(!bare){h+=R('Helmet colour',SW('h',k.h));h+=R('Crest',Object.keys(LK.crests).map(c=>B('c:'+c,LK.crests[c][0],k.c===c)).join(''))}
  h+=`</div><div style="flex:0 0 auto;padding:6px;border:1px solid rgba(255,255,255,.12);border-radius:6px;background:rgba(0,0,0,.25)">${lkMirOK()?`<canvas id="lkMirror" title="Drag to turn" style="display:block;width:180px;height:300px;cursor:grab;touch-action:none"></canvas><div class="note" style="margin:4px 0 0;text-align:center">drag to turn</div>`:lkSvg(k)}</div></div>`;
  return h}
{const o=bdLoadoutHtml;bdLoadoutHtml=function(){let h=o.apply(this,arguments);try{h+=lkHtml()}catch(e){console.error(e)}return h}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='lklook'){const k=Object.assign({},lkMine()||LK.def),a=String(arg||'').split(':');
    if(a[0]==='g'||a[0]==='s'||a[0]==='c')k[a[0]]=a[1];else if(a[0]==='a'||a[0]==='h')k[a[0]]=a[1]|0;lkSet(k);try{renderDock()}catch(e){}return}
  return o.apply(this,arguments)},'1853_charlook');}

// ---- the mirror (Matt, 23 Dec 2026: "rather than a stick figure make it like a mirror where you are actually seeing your walk
// around look"). The Character look panel shows your own walk-around figure, drawn by the walk's renderer (the same body,
// suit, gear, helmet and hair other pilots see), standing idle and facing you; drag it to turn it. Each 3D frame, while the
// panel is open, the figure is drawn into a corner of the 3D canvas before the frame's own drawing clears it, and that corner
// is copied into the panel (as the title screen's ship picture is, 229_start2.js). If the people pack is not loaded, the
// drawing of the combination stays.
Object.assign(LK,{yaw:0,mn:null,off:null,drag:null,fov:24,cam:[0,.98,5.1]});
function lkMirOK(){return typeof WKP==='object'&&WKP.ready&&!WKP.err&&!!G}
function lkMirFig(k){const L=iwLivery('company','pilot',0,[.6,.75,.9]);let nm='pilot';try{nm=(S&&S.player&&S.player.name)||MP.name||nm}catch(e){}
  L.hs=prHash('hair:'+nm);const F={L,act:'idle',sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:0};try{if(typeof ppDress==='function')ppDress(L,L.hs)}catch(e){}lkDress(F,k);F._lks=lkSig(k);return F}
function lkMirrorNow(cv){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||!lkMirOK())return false;const Wd=Math.round(w*DPR),Hd=Math.round(h*DPR);if(glc.width<Wd||glc.height<Hd)return false;
  if(cv.width!==Wd||cv.height!==Hd){cv.width=Wd;cv.height=Hd}
  const k=lkMine()||LK.def,sig=lkSig(k);let n=LK.mn;if(!n)n=LK.mn={x:0,y:0,z:0,yaw:0,name:'(mirror)',room:'mirror',sub:'',lkSelf:k};
  n.lkSelf=k;n.yaw=LK.yaw;if(!n.fig||n.fig._lks!==sig)n.fig=lkMirFig(k);
  const fb=G.getParameter(G.FRAMEBUFFER_BINDING),sv=VP.slice(),keep={};G.useProgram(PM.p);for(const u of['uL','uSun','uAmb','uFog','uFogD','uKey','uRoll','uHS','uHG'])if(PM.u[u])keep[u]=G.getUniform(PM.p,PM.u[u]);
  try{G.bindFramebuffer(G.FRAMEBUFFER,null);G.viewport(0,0,Wd,Hd);G.enable(G.SCISSOR_TEST);G.scissor(0,0,Wd,Hd);G.clearColor(.035,.045,.07,1);G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);
    G.enable(G.DEPTH_TEST);G.depthMask(true);G.depthFunc(G.LEQUAL);G.disable(G.BLEND);
    const f=1/Math.tan(LK.fov*Math.PI/360),nn=.1,fa=40,Pp=new Float32Array(16),C=LK.cam,Vv=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,-C[0],-C[1],-C[2],1]);
    Pp[0]=f/(Wd/Hd);Pp[5]=f;Pp[10]=(fa+nn)/(nn-fa);Pp[11]=-1;Pp[14]=2*fa*nn/(nn-fa);mMul(VP,Pp,Vv);
    G.uniformMatrix4fv(PM.u.uVP,false,VP);G.uniform3f(PM.u.uL,.35,.8,.55);G.uniform3f(PM.u.uSun,.55,.52,.48);G.uniform3f(PM.u.uAmb,.5,.5,.53);
    if(PM.u.uFog)G.uniform4f(PM.u.uFog,0,0,0,0);if(PM.u.uFogD)G.uniform1f(PM.u.uFogD,0);if(PM.u.uKey)G.uniform1f(PM.u.uKey,0);if(PM.u.uRoll)G.uniform1f(PM.u.uRoll,0);if(PM.u.uHS)G.uniform3f(PM.u.uHS,0,0,0);if(PM.u.uHG)G.uniform3f(PM.u.uHG,0,0,0);curMesh=null;
    const H={Pl:{npc:[],S:{acc:[.6,.75,.9],key:'company'},rooms:{mirror:{}},seed:1},guests:[n],q:q0(),x:C[0],y:0,z:C[2],O:{x:0,y:0,z:0},room:'mirror',mirror:1},
      rel=(x,y,z,q,sx,sy,sz)=>{mModel(MM,x,y,z,q||H.q,sx||1,sy||sx||1,sz||sx||1)};
    iwPeople(H,rel,performance.now()/1000);
    if(!LK.off)LK.off=document.createElement('canvas');if(LK.off.width!==Wd||LK.off.height!==Hd){LK.off.width=Wd;LK.off.height=Hd}
    const oc=LK.off.getContext('2d');oc.globalCompositeOperation='copy';oc.drawImage(glc,0,glc.height-Hd,Wd,Hd,0,0,Wd,Hd);
    const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='copy';c.drawImage(LK.off,0,0);return true}
  catch(e){console.error('mirror',e);return false}
  finally{G.disable(G.SCISSOR_TEST);VP.set(sv);G.bindFramebuffer(G.FRAMEBUFFER,fb);G.useProgram(PM.p);G.uniformMatrix4fv(PM.u.uVP,false,VP);
    for(const u in keep){const v=keep[u];if(v==null)continue;if(typeof v==='number')G.uniform1f(PM.u[u],v);else if(v.length===4)G.uniform4fv(PM.u[u],v);else G.uniform3fv(PM.u[u],v)}curMesh=null}}
function lkMirCv(){const cv=$('lkMirror');return cv&&cv.offsetParent?cv:null}
{const o=draw3D;draw3D=function(){try{const cv=lkMirCv();if(cv)lkMirrorNow(cv)}catch(e){}return o.apply(this,arguments)}}
// a rebuilt panel shows the last picture at once (the next frame draws a new one)
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const cv=lkMirCv();if(cv&&LK.off&&LK.off.width){cv.width=LK.off.width;cv.height=LK.off.height;const c=cv.getContext('2d');c.globalCompositeOperation='copy';c.drawImage(LK.off,0,0)}}catch(e){}return r},'1853_charlook');}
// drag to turn
document.addEventListener('pointerdown',e=>{if(e.target&&e.target.id==='lkMirror'){LK.drag={x:e.clientX,y0:LK.yaw};e.preventDefault()}},true);
document.addEventListener('pointermove',e=>{if(LK.drag)LK.yaw=LK.drag.y0+(e.clientX-LK.drag.x)*.012},true);
document.addEventListener('pointerup',()=>{LK.drag=null},true);
