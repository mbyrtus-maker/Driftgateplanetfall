//@src 16zzzzld_pads.js
// ============================================================ Planetfall: a colony's landing pads (23 Nov 2026)
// The user: "Have one spot to land in an outpost, two in a town, three in a city, and four in a metropolis. Different
// offerings at each."
//  1. Spaceport (every colony): the colony's needs, its supply route, selling it supplies, its store, repairs.
//  2. Market pad (Town up): the colony's market, buying its produce and selling it goods (your own colony: its store).
//  3. Shipyard pad (City up): fabricate, refit, change hulls.
//  4. Exchange pad (Metropolis): the owner's contracts and jobs, and the news.
// Pads 2 to 4 are landing decks raised on pylons above the rooftops, out among the city, each with a lit kiosk.
const PAD_K=[{k:'port',n:'Spaceport'},{k:'market',n:'Market pad',col:[1,.72,.3]},{k:'yard',n:'Shipyard pad',col:[.4,.75,1]},{k:'exch',n:'Exchange pad',col:null}];
const PAD_C={};
function coPads(c){const L=CO_L[c.id];if(!L||!L.grid)return[];const key=L.key;if(PAD_C[c.id]&&PAD_C[c.id].key===key)return PAD_C[c.id].P;
  const K=L.cfg||{x:c.x,z:c.z,R:CO_R[c.stage],pa:0},P=[],p0=coPad(c);P.push({i:0,...PAD_K[0],x:p0.x,y:p0.y,z:p0.z,main:1});
  const gas=pfGas(c.sid),lim=PF.EDGE-500;
  for(let i=1;i<=c.stage;i++){let best=null;for(let tr=0;tr<36;tr++){const a=(K.pa||0)+i*TAU/(c.stage+1)+(tr%2?1:-1)*Math.floor((tr+1)/2)*.06,d=Math.max(1000,K.R*[0,.32,.5,.66][i])*(.8+(tr%3)*.2),x=K.x+Math.cos(a)*d,z=K.z+Math.sin(a)*d;
      if(Math.abs(x)>lim||Math.abs(z)>lim)continue;let top=-1e9;const g=gas?coDeck(c.sid,x,z):coGround(c.sid,x,z);for(let gx=Math.floor((x-160)/200);gx<=Math.floor((x+160)/200);gx++)for(let gz=Math.floor((z-160)/200);gz<=Math.floor((z+160)/200);gz++){for(const b of L.grid.get(gx+','+gz)||[])if(b.x1>x-110&&b.x0<x+110&&b.z1>z-110&&b.z0<z+110)top=Math.max(top,b.y1)}
      const y=Math.max(g+90,top+45);if(!best||y<best.y)best={x,z,y,g}}
    if(best)P.push({i,...PAD_K[i],x:best.x,y:PF.Y+best.y,z:best.z,g:best.g})}
  // (3 Dec 2026) a City's and a Metropolis's Shipyard and Exchange are hangar bays in towers (16zzzzzzzzzzzzzzzzzzzz_landbays.js):
  // their pad's point is the bay mouth, and they have no deck, pylon or kiosk
  try{if(typeof lbPadsFix==='function')lbPadsFix(c,L,P)}catch(e){console.error(e)}
  // the decks are solid where they stand (the pylon and the kiosk), clear above
  if(!L.padsPut){L.padsPut=1;for(const p of P){if(p.main||p.bay)continue;const put=(x0,x1,z0,z1,y0,y1)=>{for(let gx=Math.floor(x0/200);gx<=Math.floor(x1/200);gx++)for(let gz=Math.floor(z0/200);gz<=Math.floor(z1/200);gz++){const k=gx+','+gz;let a=L.grid.get(k);if(!a)L.grid.set(k,a=[]);a.push({x0,x1,z0,z1,y0,y1})}};
    const y=p.y-PF.Y;put(p.x-14,p.x+14,p.z-14,p.z+14,(p.g||0)-20,y-6);put(p.x+60,p.x+84,p.z-12,p.z+12,y-6,y+34)}}
  PAD_C[c.id]={key,P};return P}
function coPadMesh(c){const L=CO_L[c.id],P=coPads(c),key='pads:'+(L&&L.key)+':'+c.owner;if(PAD_C[c.id].M&&PAD_C[c.id].mk===key)return PAD_C[c.id].M;
  const g=new GB(),fc=rgb(sideCol(c.owner==='player'?'player':c.owner)||'#8c91a5'),H=[.62,.64,.68],D=[.34,.35,.39],Wn=[1,.86,.56];
  // (24 Nov: the user still saw it flicker from afar. Every face that lay on another is gone: the deck's top is one flat disc in three
  // rings of colour (dark centre, the pad's colour, dark rim) with nothing on it, the colour band wide enough (26 m) not to shimmer away at a few kilometres, the kiosk is three stacked boxes of one size, and the
  // pylon and the cone stop short of the deck. Nothing left for the depth buffer to confuse at any range.)
  const ann=(r0,r1,yy,cl,em,up)=>{const n=24;for(let k=0;k<n;k++){const a=k/n*TAU,b=(k+1)/n*TAU,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),Ia=[ca*r0,yy,sa*r0],Ib=[cb*r0,yy,sb*r0],Oa=[ca*r1,yy,sa*r1],Ob=[cb*r1,yy,sb*r1];
    if(up){if(r0>0)g.tri(Ia,Oa,Ob,cl,em,[0,0,0]),g.tri(Ia,Ob,Ib,cl,em,[0,0,0]);else g.tri([0,yy,0],Oa,Ob,cl,em,[0,0,0])}else{if(r0>0)g.tri(Ia,Ob,Oa,cl,em,[0,0,0]),g.tri(Ia,Ib,Ob,cl,em,[0,0,0]);else g.tri([0,yy,0],Ob,Oa,cl,em,[0,0,0])}}};
  for(const p of P){if(p.main||p.bay)continue;const y=p.y-PF.Y,col=p.col||fc;g.T=null;
    const pb=(p.g||0)-20,pt=y-10;g.set(p.x,(pb+pt)/2,p.z);g.cyl(12,16,pt-pb,10,D,.03);g.set(p.x,y-14.5,p.z);g.cyl(70,26,20,20,H,.05);
    g.set(p.x,y-2,p.z);g.cyl(78,78,4,24,D,.05,false);g.set(p.x,0,p.z);ann(0,34,y,D,.05,true);ann(34,60,y,col,.45,true);ann(60,78,y,D,.05,true);ann(0,78,y-4,D,.05,false);
    for(let k=0;k<16;k++){const a=k/16*TAU;g.set(p.x+Math.cos(a)*74,y+1.6,p.z+Math.sin(a)*74);g.box(3,3,3,Wn,1)}
    g.set(p.x+72,y+9.5,p.z);g.box(22,23,22,H,.05,1);g.set(p.x+72,y+24,p.z);g.box(22,6,22,col,.9);g.set(p.x+72,y+30.5,p.z);g.box(22,7,22,H,.05,1);
    g.set(p.x+72,y+38.3,p.z);g.box(2,8,2,D);g.set(p.x+72,y+43,p.z);g.box(3,3,3,[1,.2,.15],1)}
  const old=PAD_C[c.id].M;if(old)try{G.deleteBuffer(old.buf);if(old.L)for(const m of old.L)G.deleteBuffer(m.buf)}catch(e){}const M=g.d.length?g.upload():null;PAD_C[c.id].M=M;PAD_C[c.id].mk=key;return M}
// (24 Nov: the depth state is set before the pads: some frames an earlier pass left depth writes off, and the pad's underside
// drew over its top, which is the flicker the user kept seeing)
{const o=pfScene;pfScene=function(){const r=o.apply(this,arguments);try{if(W&&pfSurf(W.sid)&&cam.y<PF.Y/2){const c=coOf(W.sid);if(c&&c.stage>0){const M=coPadMesh(c);if(M){useMesh();G.enable(G.DEPTH_TEST);G.depthMask(true);G.disable(G.BLEND);mModel(MM,0,PF.Y,0,_coq0,1,1,1);drawMesh(M,MM);}}}}catch(e){console.error(e)}return r}}
// which pad: the nearest within reach; landing and take-off use it
function coPadNear(c){const p=W.player,P=coPads(c);let b=null,bd=1e9;for(const q of P){const d=hyp(q.x-p.x,q.y-p.y,q.z-p.z);if(d<bd){bd=d;b=q}}return b&&bd<=CO.dockR?{q:b,d:bd}:null}
{const o=coPos;coPos=function(c){const i=W&&W.coPadI;if(i&&c&&W.coPadC===c.id){const q=coPads(c)[i];if(q)return{x:q.x,y:q.y,z:q.z}}return o.apply(this,arguments)}}
{const o=coNear;coNear=function(){const p=W&&W.player;if(!p||!pfIn(p)||!pfSurf(W.sid))return null;const c=coOf(W.sid);if(!c)return null;const n=coPadNear(c);return n?{c,d:n.d,pad:n.q}:null}}
{const o=coDock;coDock=function(c){const n=coPadNear(c);W.coPadC=c.id;W.coPadI=n?n.q.i:0;S.player.colPad=W.coPadI;return o.apply(this,arguments)}}
{const o=coAnimStep;coAnimStep=function(A,p,dt){const r=o.apply(this,arguments);if(A.k==='off'&&!W.coAnim){W.coPadI=0;W.coPadC=null}return r}}
{const o=undock;undock=function(){const P=S.player;if(P.docked==='col')P.colPad=0;return o.apply(this,arguments)}}
// what each pad offers
{const o=dockCtx;dockCtx=function(){const r=o.apply(this,arguments),P=S.player;if(P.docked!=='col'||!r||!r.col)return r;const c=r.col,i=P.colPad||0,K=PAD_K[i]||PAD_K[0],mine=c.owner==='player';r.pad=K.k;r.name=`${c.name} · ${K.n}`;
  if(K.k==='port'){r.fee=false}
  else if(K.k==='market'){if(mine){r.storage=c.store;r.storageName='Colony store'}else{r.market=c.store;r.wallet=c.owner;r.fee=true;r.storage=P.vault;r.storageName='Vault'}}
  else if(K.k==='yard'){r.fab=true;r.refit=true;r.hulls=true;r.storage=P.vault;r.storageName='Vault'}
  else if(K.k==='exch'){r.contracts=!mine&&c.owner!=='neutral';r.wallet=mine?null:c.owner;r.storage=P.vault;r.storageName='Vault'}
  return r}}
const PAD_TXT={port:'The spaceport: the colony\'s needs, its supply route and its store.',market:'The market pad: buy the colony\'s produce and sell it goods.',yard:'The shipyard pad: fabricate parts, refit, and change hulls.',exch:'The exchange pad: contracts and jobs from the colony\'s owner.'};
{const o=homeHtml;homeHtml=function(c,P,srcs,p){if(c&&c.kind==='col'&&c.col&&c.pad&&c.pad!=='port'){const C=c.col,L=coPads(C);
  return`<div class="rcard"><div class="rt"><span>${esc(C.name)} · ${esc(PAD_K.find(x=>x.k===c.pad).n)}</span><span class="rv">${coStage(C)} · ${coPop(C)} people</span></div><div class="note" style="margin:6px 0">${PAD_TXT[c.pad]} The tabs above have what's here.</div><div class="note" style="margin:0">Landing pads at ${esc(C.name)}: ${L.map(q=>q.n).join(' · ')}. The spaceport has the colony's needs and its supply route.</div></div>`}return o.apply(this,arguments)}}
// HUD: every pad marked, and the dock prompt names the pad
{const o=pfHud;pfHud=function(){const r=o.apply(this,arguments);try{const c0=octx,p=W&&W.player;if(!p||S.player.docked||W.dead||W.coAnim||!pfIn(p)||!pfSurf(W.sid))return r;const c=coOf(W.sid);if(!c)return r;c0.save();
  for(const q of coPads(c)){if(q.main||q.bay)continue;prMark(c0,q.x,q.y+50,q.z,'rgba(236,228,207,.85)',q.n,8)}const n=coNear();if(n){c0.font='600 12px "JetBrains Mono",monospace';c0.textAlign='left';c0.fillStyle='rgba(236,228,207,.95)';c0.fillText(n.pad.bay?`${kb('act')}: dock at the ${n.pad.bn.toLowerCase()}`:`${kb('act')}: land at the ${n.pad.n.toLowerCase()}`,VW/2+150,VH/2+110)}c0.restore()}catch(e){console.error(e)}return r}}
