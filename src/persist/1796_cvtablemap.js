//@src persist/1796_cvtablemap.js
// ============================================================ The corvette's console table shows the system (Matt, 16 Dec 2026)
// Matt: "Corvette center console table should show a map of the current sector like the capital helms do". A capital's
// holo table (08_world.js bridgeScreens) lights the ships round it over the table; the corvette's module console table showed
// only its fixed projection. Now, while you walk the bridge, the whole system is drawn on the table top: the space edge as its
// rim, the gates (named for where they lead), the station, outpost and works, the sector beacon, the way down to the planet (on
// the rim, toward it), the rocks, every ship you can see in its side's colour (hostiles larger), other pilots in amber, your
// target in magenta, and your corvette as an arrow. The map turns with the ship, so the table's bow end is the ship's bow, as on
// a capital. In an ion storm (without a radar hull) the ships go dark, as on the radar. Not aboard a Brigand (its table is a
// stack of monitors) and not from the crew deck above. Drawn on each pilot's own screen over the bridge (the overlay, as the
// capitals' table), so nothing is sent and the galaxy server's own page draws nothing. Persistent test copy only.
// See "The corvette's console table shows the system" in PLANETFALL_DESIGN.md.
const CVTM={on:true,err:null,n:0,c:{},h:[0,1],y:1.1,z:.2};
// the table's size and the line's glow colour, by the bridge's line (583_cvbridge.js cvBrTable / cvBrSty)
function cvtmLook(){const P=S.player,fac=S.unb?'pirate':P.faction,line=cvBrLine(fac);if(line==='pirate')return null;
  const key=fac+'|'+line;if(CVTM.c[key])return CVTM.c[key];const pal=mdlPal(line==='freehold'?fmFac(fac):line),T=cvBrSty(line,pal),n=T.tabN,
    k=n===4?1.4:n<=6?1.08:n<=9?1.03:1,G=T.GL||[.55,.8,1],css=a=>`rgba(${G.map(v=>Math.round(clamp(v,0,1)*255)).join(',')},${a})`;
  return CVTM.c[key]={k,R:.9*k,css}}
// a point of the system, as the table draws it: table-frame x, z (clamped to the rim), and whether it was clamped
function cvtmPt(wx,wz,R,sc){const[hx,hz]=CVTM.h;let lx=wx*hz-wz*hx,lz=wx*hx+wz*hz;lx*=sc;lz*=sc;const d=hyp(lx,lz),out=d>R;if(out){lx*=R/d;lz*=R/d}return[lx,CVTM.z+lz,out]}
function cvtmDraw(c){const B=W&&W.cvBr,p=W&&W.player;if(!CVTM.on||!B||!p||!S||B.lv||B.climb||(B.cy||0)>.3)return;
  if(typeof RGX!=='undefined'&&RGX.srv)return;const L=cvtmLook();if(!L)return;const s=S.sectors[W.sid];if(!s)return;
  // the ship's heading in the plane: the table's +z is the bow
  {const f={x:0,y:0,z:0};qRot(p.q,0,0,1,f);const l=hyp(f.x,f.z);if(l>.05)CVTM.h=[f.x/l,f.z/l]}
  const oo=cvBrOff(),Y=CVTM.y,R=L.R,E=3300*SPACE,sc=R/E,t=performance.now()/1000,tmp={x:0,y:0,z:0};
  // proj() hands back one shared object, so each point is copied
  const at=(x,y,z)=>{qRot(p.q,x+oo[0],y+oo[1],z+oo[2],tmp);const P=proj(p.x+tmp.x,p.y+tmp.y,p.z+tmp.z);return{x:P.x,y:P.y,d:P.d,behind:P.behind}};
  const C0=at(0,Y,CVTM.z);if(C0.behind||C0.d>9)return;const fs=d=>Math.round(clamp(30/d,8,13));
  const ring=(r,fill,stroke,lw)=>{c.beginPath();let pen=false,ok=false;for(let i=0;i<=56;i++){const a=i/56*TAU,P=at(Math.sin(a)*r,Y,CVTM.z+Math.cos(a)*r);if(P.behind){pen=false;continue}pen?c.lineTo(P.x,P.y):c.moveTo(P.x,P.y);pen=ok=true}
    if(!ok)return;if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1;c.stroke()}};
  const mk=(o,col,size,shape,lbl,lcol)=>{const[x,z,out]=cvtmPt(o.x,o.z,R,sc),P=at(x,Y,z);if(P.behind)return null;const r=Math.max(1.2,size*clamp(2.2/P.d,.55,1.6));c.fillStyle=col;
    if(shape==='sq')c.fillRect(P.x-r,P.y-r,r*2,r*2);else if(shape==='dia'){c.beginPath();c.moveTo(P.x,P.y-r*1.3);c.lineTo(P.x+r,P.y);c.lineTo(P.x,P.y+r*1.3);c.lineTo(P.x-r,P.y);c.closePath();c.fill()}
    else{c.beginPath();c.arc(P.x,P.y,r,0,TAU);c.fill()}
    if(out){c.strokeStyle=col;c.lineWidth=1;c.beginPath();c.arc(P.x,P.y,r+2.5,0,TAU);c.stroke()}
    if(lbl){c.font=`600 ${fs(P.d)}px "Saira Semi Condensed",sans-serif`;c.fillStyle=lcol||col;c.fillText(lbl,P.x,P.y-r-3)}return P};
  c.save();try{c.textAlign='center';c.globalAlpha=1;
    // the plate: a dark glass with the edge as its rim, the gates' ring and the middle marked
    ring(R,'rgba(3,9,16,.74)',L.css(.85),1.5);ring(R*2500/3300,null,L.css(.22),1);ring(R*.33,null,L.css(.14),1);
    c.strokeStyle=L.css(.12);c.lineWidth=1;for(const[a,b]of[[[-R,0],[R,0]],[[0,-R],[0,R]]]){const A=at(a[0],Y,CVTM.z+a[1]),Bp=at(b[0],Y,CVTM.z+b[1]);if(!A.behind&&!Bp.behind){c.beginPath();c.moveTo(A.x,A.y);c.lineTo(Bp.x,Bp.y);c.stroke()}}
    {const P=at(0,Y,CVTM.z+R*1.06);if(!P.behind){c.font=`700 ${fs(P.d)}px "Saira Semi Condensed",sans-serif`;c.fillStyle=L.css(.9);c.fillText('BOW',P.x,P.y)}}
    {const P=at(0,Y,CVTM.z-R*1.1);if(!P.behind){c.font=`700 ${fs(P.d)+1}px "Big Shoulders Display",sans-serif`;c.fillStyle=L.css(.95);c.fillText(String(DEF[W.sid].name).toUpperCase(),P.x,P.y)}}
    // the rocks: faint grey points
    {c.fillStyle='rgba(150,155,175,.55)';const A=s.ast||[],st=Math.max(1,Math.ceil(A.length/500));for(let i=0;i<A.length;i+=st){const a=A[i],[x,z,out]=cvtmPt(a.x,a.z,R,sc);if(out)continue;const P=at(x,Y,z);if(!P.behind)c.fillRect(P.x-.8,P.y-.8,1.6,1.6)}}
    // the way down to the planet, on the rim toward it
    try{if(typeof PLANETS!=='undefined'&&PLANETS[W.sid]){const g=pfGeo(W.sid);if(g&&g.ring)mk(g.ring,'#8fe0b0',3.2,'dot',PLANETS[W.sid].name||'Planet')}}catch(e){}
    for(const g of GATES[W.sid]||[])mk(g,'#dfe8ff',3,'sq',DEF[g.to]?DEF[g.to].name:'Gate','rgba(223,232,255,.85)');
    for(const w of W.works||[])mk(w,sideCol(w.fac),w.k==='yard'||w.k==='yardb'?2.6:1.8,'sq');
    if(W.stationEnt){const SE=W.stationEnt,R2=S.stations[W.sid];mk(SE,sideCol(SE.fac),4,'sq',R2&&R2.name||'Station')}
    if(W.outpostEnt){const OE=W.outpostEnt;mk(OE,OE.o.owner?sideCol(OE.o.owner):'#e8e2d0',3.6,'sq','Outpost')}
    {const Bc=S.beacons&&S.beacons[W.sid];if(Bc)mk(Bc,Bc.owner?sideCol(Bc.owner):'#e8e2d0',2.8,'dia')}
    // the ships, unless a storm blinds the sensors
    const storm=(s.storm>S.T&&!CLASSES[S.player.cls].radar)||jamDark(p);
    if(storm){const P=at(0,Y,CVTM.z);if(!P.behind){c.font=`700 ${fs(P.d)+2}px "Saira Semi Condensed",sans-serif`;c.fillStyle='rgba(200,206,230,'+(.6+.3*Math.sin(t*3))+')';c.fillText('ION STORM · NO CONTACTS',P.x,P.y+fs(P.d)*2)}}
    else for(const e of W.ents){if(e.type!=='ship'||!e.alive||e===p||e.isPlayer)continue;try{if(!seenShip(e))continue}catch(er){}
      const other=!!e.rp,hs=!other&&hostile('player',e.side),big=e.role==="frigate";mk(e,other?'#f0b24a':hs?'#ff5d4f':sideCol(e.side),big?4:e.role==='drone'||e.role==='flight'?1.5:hs?3:2.4,'dot',big&&e.tok&&e.tok.name?e.tok.name:null)}
    // your target
    try{if(W.tgt&&validTgt(W.tgt)&&W.tgt.ref&&W.tgt.ref.x!==undefined){const[x,z]=cvtmPt(W.tgt.ref.x,W.tgt.ref.z,R,sc),P=at(x,Y,z);if(!P.behind){const r=Math.max(5,13/P.d)+Math.sin(t*6)*1.2;c.strokeStyle='#ff3df0';c.lineWidth=1.6;c.beginPath();c.arc(P.x,P.y,r,0,TAU);c.stroke()}}}catch(e){}
    // you: an arrow along the bow
    {const[x,z]=cvtmPt(p.x,p.z,R,sc),a=.11*L.k,Tp=at(x,Y,z+a),Lp=at(x+a*.6,Y,z-a*.7),Rp=at(x-a*.6,Y,z-a*.7),Mp=at(x,Y,z-a*.35);
      if(!Tp.behind&&!Lp.behind&&!Rp.behind){c.fillStyle=PLAYER_COL;c.strokeStyle='rgba(5,7,13,.9)';c.lineWidth=1;c.beginPath();c.moveTo(Tp.x,Tp.y);c.lineTo(Lp.x,Lp.y);c.lineTo(Mp.x,Mp.y);c.lineTo(Rp.x,Rp.y);c.closePath();c.fill();c.stroke();
        const P=at(x,Y,z);c.globalAlpha=.35+.25*Math.sin(t*2.5);c.strokeStyle=PLAYER_COL;c.beginPath();c.arc(P.x,P.y,Math.max(6,18/P.d),0,TAU);c.stroke();c.globalAlpha=1}}
    CVTM.n++}
  catch(err){if(!CVTM.err){CVTM.err=String(err&&err.message||err);console.error('cv table map',err)}}finally{c.restore()}}
// drawn after the bridge's own overlay (583_cvbridge.js: the stations' names and the prompt)
{const o=drawOverlay;drawOverlay=function(){const r=o.apply(this,arguments);try{if(W&&W.cvBr&&typeof octx!=='undefined'&&octx){octx.setTransform(DPR,0,0,DPR,0,0);cvtmDraw(octx)}}catch(e){if(!CVTM.err)CVTM.err=String(e&&e.message||e)}return r}}
