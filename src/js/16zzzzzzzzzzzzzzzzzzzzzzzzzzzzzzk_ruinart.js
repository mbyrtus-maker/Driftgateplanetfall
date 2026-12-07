//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzk_ruinart.js
// ============================================================ walkable ruins and derelicts, dressed (graphics, 7 Dec 2026)
// The sites of 16…i_wrecks.js (BD_WRK) read as what they are. A RUIN: worn stone in place of a station's fittings, pilasters
// (some broken off), panels of dim glyphs, an inlaid ring in each floor, lintels and hanging roots, rubble at the walls' feet,
// a fall of light where the entry's roof gave way, a standing stone in the last chamber; its consoles are plinths, its caches
// stone coffers. A DERELICT (a wreck, or a crashed hull): the owner's style gone dark and scorched, a breach in the first
// compartment's side open to the stars, red emergency lamps (half of them dead), cables hanging from the deckhead that spark,
// deckhead panels hanging loose, scorch on the deck, buckled plates; its caches strapped cargo cases with a status lamp.
// TRAPS: an armed mine shows a faint blinking pip between the deck plates, a tripwire a faint line across at shin height, if
// you look; one your scout drone has marked gets a pulsing ring on the deck. Looks only: the layout, cover, solids, caches,
// traps and every number are i_wrecks.js's. Everything here is on a wall (within .45 m), on the deck as paint or low rubble
// at the wall's foot, or overhead above head height. The designs are this game's own.
const WKART={glyph:[[.3,.9,.8],[.95,.7,.3],[.7,.5,1]],spark:.5};
function wkArtPlan(H,P){const M=H.mis,L=M.lay,ruin=!!(M.tgt&&M.tgt.ru)&&P.names&&P.names[L.rooms[0].id]==='Collapsed entry',S0=P.S,off={neon:0,holo:0,notices:0,banners:0,stacks:0,hang:0};
  P.wk={ruin,fate:M.fate,seed:prHash('wkart'+M.name)};
  P.S=ruin?Object.assign({},S0,off,{wall:[.37,.35,.31],trim:[.29,.27,.23],floor:[.25,.24,.22],ceil:[.2,.19,.18],metal:[.42,.4,.35],dark:[.1,.1,.09],wood:[.3,.26,.2],vary:.09,pipes:0,panels:0,curves:0,rivets:0,patch:0,arches:0,ribs:0,scrap:0,glass:0,plants:0})
    :Object.assign({},S0,off,{wall:scaleC(S0.wall,.62),trim:scaleC(S0.trim,.6),floor:scaleC(S0.floor,.6),ceil:scaleC(S0.ceil,.5),metal:scaleC(S0.metal,.7),vary:Math.max(.08,S0.vary||0),patch:1,glass:0,plants:0});
  for(const id in P.rooms){P.rooms[id].dimw=1;P.rooms[id].nolamp=1}
  for(const p of P.props){if(p.k==='crates'&&L.caches.some(c=>Math.abs(c.x-p.x)<.05&&Math.abs(c.z-p.z)<.05))p.a=Object.assign({},p.a,{wk:ruin?'ruin':'wreck'});else if(ruin&&p.k==='console')p.a=Object.assign({},p.a,{wk:'ruin'})}
  if(ruin)P.props=P.props.filter(p=>p.k!=='bigscreen')}
{const o=BD_WRK.def.plan;BD_WRK.def.plan=function(H){const P=o.apply(this,arguments);try{if(typeof IW_ART==='object'&&IW_ART.on&&!IW_ART.wkOff)wkArtPlan(H,P)}catch(e){lrErr(e)}return P}}
// the caches and (in a ruin) the consoles, inside the footprints their props already have
{const o=IW_ART.draw.crates;IW_ART.draw.crates=function(X){const a=X.a,f=X.f,B0=GB.prototype.box0;if(!a||!a.wk)return o.apply(this,arguments);const gc=WKART.glyph[(X.seed||0)%3];
  if(a.wk==='ruin'){const ST=[.4,.38,.33],DK=[.2,.19,.17];B0.call(f(-.3,.1,0),1.5,.2,1,DK);B0.call(f(-.3,.5,0),1.3,.6,.84,ST);B0.call(f(-.3,.86,0,cvRy(.06)),1.44,.14,.96,scaleC(ST,1.1));B0.call(f(-.3,.96,0,cvRy(.06)),1,.08,.6,ST);
    B0.call(f(-.3,.8,0),1.32,.025,.86,gc,.7);for(let k=0;k<4;k++)B0.call(f(-.75+k*.3,.5,.425),.12,.3-(k%2)*.1,.012,gc,.5);for(const s of[-1,1])B0.call(f(-.3+s*.68,.3,0),.08,.4,.9,DK);
    f(.72,.3,.3).cyl(.2,.26,.6,7,scaleC(ST,.9));f(.72,.63,.3).cyl(.12,.2,.08,7,DK);B0.call(f(.7,.08,-.4,cvRy(.5)),.5,.16,.36,scaleC(ST,.8));X.g.T=null;return}
  const C=[.24,.27,.25],D=[.07,.075,.09];B0.call(f(-.3,.42,0),1.5,.84,1,C);B0.call(f(-.3,.86,0),1.56,.06,1.06,scaleC(C,.7));for(const s of[-1,1]){B0.call(f(-.3+s*.5,.43,0),.1,.9,1.04,D);B0.call(f(-.3+s*.5,.6,.525),.14,.1,.03,[.5,.5,.52])}
  for(const sx of[-1,1])for(const sz of[-1,1])B0.call(f(-.3+sx*.74,.42,sz*.49),.06,.86,.06,scaleC(C,.6));B0.call(f(-.3,.62,.512),.3,.16,.012,D);B0.call(f(-.36,.62,.52),.08,.06,.012,[1,.7,.2],.9);B0.call(f(-.24,.62,.52),.1,.03,.012,[.3,.9,.5],.6);
  for(let k=0;k<5;k++)B0.call(f(-.9+k*.3,.2,.512),.16,.14,.012,k%2?D:[.9,.7,.1],k%2?0:.25);B0.call(f(.74,.2,.2,cvRy(.4)),.5,.4,.5,scaleC(C,.85));B0.call(f(.74,.42,.2,cvRy(.4)),.52,.04,.52,D);X.g.T=null}}
{const o=IW_ART.draw.console;IW_ART.draw.console=function(X){const a=X.a,f=X.f,B0=GB.prototype.box0;if(!a||a.wk!=='ruin')return o.apply(this,arguments);const ST=[.4,.38,.33],gc=WKART.glyph[(X.seed||0)%3];
  // a plinth with a sloped slab of lit glyphs
  B0.call(f(0,.08,0),1.3,.16,.7,[.2,.19,.17]);B0.call(f(0,.5,0),1,.7,.5,ST);B0.call(f(0,.9,0),1.2,.1,.62,scaleC(ST,1.1));B0.call(f(0,1.02,.02,cvRx(-.45)),1.1,.05,.5,scaleC(ST,.8));
  for(let k=0;k<5;k++)B0.call(f(-.4+k*.2,1.05,.03,cvRx(-.45)),.1,.012,.2+((k*7)%3)*.08,gc,.8);B0.call(f(0,.5,.255),.5,.4,.012,gc,.35);X.g.T=null}}
// the fixed dressing, built with the rooms
function wkArtDress(P,g,glow,K){const wk=P.wk,S0=P.S,B0=GB.prototype.box0,rn=cvBrRng(wk.seed||7),gc=WKART.glyph[(wk.seed||0)%3],D=[.06,.06,.07],spk=P._wkSpk=[];
  const bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(g.set(x,y,z,q),w,h,d,c,em)},v=(c,a)=>scaleC(c,1-(a||.1)+rn()*(a||.1)*2),ord=P.ord||Object.keys(P.rooms);
  ord.forEach((id,ri)=>{const R=P.rooms[id];if(!R||R.par)return;const x0=R.x0,x1=R.x1,z0=R.z0,z1=R.z1,y=R.y||0,h=R.h||3.6,len=z1-z0,wd=x1-x0,cx=(x0+x1)/2,cz=(z0+z1)/2,last=ri===ord.length-1,W=s=>s>0?x1:x0;
    // nothing against a wall where the layout's own props or stations stand
    const free=(s,z,r)=>!(P.doors||[]).some(d=>Math.abs(d.x-W(s))<.8&&Math.abs(d.z-z)<(d.w||2.4)/2+r+1)&&!(P.props||[]).some(p=>Math.abs(p.x-W(s))<2&&Math.abs(p.z-z)<r+1.3)&&!(P.st||[]).some(q=>Math.abs(q.x-W(s))<2.2&&Math.abs(q.z-z)<r+1);
    if(last){   // the data core's mount on the far wall (its light is drawn while the core is unread: wkArtPost)
      const kx=cx+2.3,kz=z0;P._wkCore=[kx,y+1.35,kz+.2,wk.ruin?1:0];
      if(wk.ruin){bx(kx,y+1.35,kz+.06,.9,1.3,.12,scaleC(S0.wall,.55));bx(kx,y+.66,kz+.16,1,.1,.3,scaleC(S0.wall,1.2));bx(kx,y+2.04,kz+.16,1,.1,.3,scaleC(S0.wall,1.2));for(const s of[-1,1])bx(kx+s*.46,y+1.35,kz+.14,.1,1.3,.24,scaleC(S0.wall,1.1));
        g.set(kx,y+1.35,kz+.2,cvRx(Math.PI/2)).torus(.28,.03,12,3,[.42,.34,.2]);g.set(kx,y+1.35,kz+.2).cyl(.1,0,.26,4,[.16,.2,.22]);g.set(kx,y+1.09,kz+.2).cyl(0,.1,.26,4,[.16,.2,.22])}
      else{bx(kx,y+1.35,kz+.07,.8,1.1,.14,[.1,.1,.12]);bx(kx,y+1.35,kz+.15,.6,.9,.04,scaleC(S0.metal,.6));for(const s of[-1,1])bx(kx+s*.36,y+1.35,kz+.16,.06,1,.1,[.07,.075,.09]);
        g.set(kx,y+1.35,kz+.3,cvRx(Math.PI/2)).cyl(.14,.14,.3,8,[.2,.22,.26]);g.set(kx,y+1.35,kz+.46,cvRx(Math.PI/2)).cyl(.16,.16,.03,8,[.07,.075,.09]);bx(kx,y+1.35,kz+.5,.04,.2,.03,[.5,.5,.52]);for(let k=0;k<3;k++)bx(kx-.2+k*.2,y+.92,kz+.18,.1,.04,.012,[[1,.7,.2],[.3,.9,.5],[.2,.07,.06]][k],k<2?.6:0);
        for(let k=0;k<3;k++)bx(kx+.5+k*.06,y+1.1-k*.2,kz+.08,.03,.6,.03,[[.5,.3,.15],[.15,.2,.3],[.07,.075,.09]][k])}}
    if(wk.ruin){const ST=S0.wall,LT=scaleC(ST,1.25);
      for(const s of[-1,1]){const i=-s;let k=0;for(let z=z1-1.6;z>z0+1.2;z-=3.1,k++){if(!free(s,z,.5))continue;const broke=rn()<.4,hh=broke?1+rn()*1.4:h;
          bx(W(s)+i*.17,y+hh/2,z,.34,hh,.56,v(LT));bx(W(s)+i*.2,y+.12,z,.44,.24,.7,v(scaleC(ST,.9)));if(broke){bx(W(s)+i*.17,y+hh+.06,z+.05,.3,.14,.4,v(LT),0,cvRx(.3));bx(W(s)+i*.3,y+.1,z+.6+rn()*.3,.36,.2,.3,v(LT),0,cvRy(rn()*2))}else bx(W(s)+i*.2,y+h-.14,z,.44,.28,.7,v(scaleC(ST,.9)));
          // between the pilasters: a slab of glyphs, dim, some gone dark
          const zg=z-1.55;if(zg>z0+1&&free(s,zg,.8)){bx(W(s)+i*.04,y+1.7,zg,.06,1.7,1.5,scaleC(ST,.6));const lit=rn()<.7;for(let r=0;r<5;r++)for(let c=0;c<3;c++){if(rn()<.25)continue;const hz=(r+c)%2===0,ln=.14+rn()*.2;
              bx(W(s)+i*.08,y+2.3-r*.3,zg-.42+c*.42,.012,hz?.05:ln,hz?ln:.05,lit?gc:scaleC(ST,.45),lit?.55:0)}
            bx(W(s)+i*.08,y+.95,zg,.012,.04,1.2,lit?gc:scaleC(ST,.45),lit?.4:0);if(lit)glow.push([W(s)+i*.9,y+1.7,zg,gc,.2,2.6])}
          // rubble at the wall's foot
          for(let j=0;j<3;j++)if(rn()<.7){const zz=z-.5-rn()*2;if(zz>z0+.8&&free(s,zz,.3))bx(W(s)+i*(.14+rn()*.22),y+.07+rn()*.07,zz,.16+rn()*.2,.12+rn()*.14,.16+rn()*.22,v(ST,.15),0,cvRy(rn()*3))}}}
      // the floor: an inlaid ring and cracks; lintels and roots overhead
      {const r0=Math.min(wd,len)*.2;for(let k=0;k<16;k++){if(rn()<.2)continue;const a=k/16*TAU;bx(cx+Math.cos(a)*r0,y+.012,cz+Math.sin(a)*r0,r0*.34,.016,.1,[.42,.34,.2],.06,cvRy(-a+Math.PI/2))}
        for(let k=0;k<4;k++){const a=k/4*TAU+.4;bx(cx+Math.cos(a)*r0*.5,y+.012,cz+Math.sin(a)*r0*.5,r0*.5,.016,.05,gc,.25,cvRy(-a))}
        for(let k=0;k<5;k++)bx(x0+1+rn()*(wd-2),y+.011,z0+1+rn()*(len-2),.04,.014,.8+rn()*1.6,D,0,cvRy(rn()*3))}
      for(let z=z1-2;z>z0+1.5;z-=3.6){bx(cx,y+h-.18,z,wd-.1,.36,.5,v(scaleC(ST,.8)));for(let k=0;k<3;k++)if(rn()<.6){const l=.25+rn()*.7;bx(x0+.6+rn()*(wd-1.2),y+h-.36-l/2,z+(rn()-.5)*.3,.03,l,.03,[.2,.17,.12],0,qAxis(0,0,1,(rn()-.5)*.3,q0()))}}
      if(ri===0){   // the entry: the roof fell in here, and a little light comes down
        bx(cx+1.2,y+h-.03,cz,2.2,.02,2.6,[.62,.72,.9],.8);for(let k=0;k<4;k++)bx(cx+.4+k*.55,y+h-.2,cz+(k%2?1.1:-1.1),.3,.36,.5,v(ST),0,cvRy(k));glow.push([cx+1.2,y+2,cz,[.6,.7,.95],.55,4.5]);
        bx(x1-.3,y+1,cz+2.2,.2,2.3,1.5,v(LT),0,qAxis(0,0,1,.24,q0()))}
      if(last){   // the standing stone at the far wall, lit from within
        bx(cx,y+1.5,z0+.2,1.5,3,.34,scaleC(ST,.5));g.set(cx,y+2,z0+.39,cvRx(Math.PI/2)).torus(.42,.03,14,3,gc,.9);bx(cx,y+1.2,z0+.385,.05,1.4,.012,gc,.9);for(const s of[-1,1])bx(cx+s*.4,y+.9,z0+.385,.3,.04,.012,gc,.7);glow.push([cx,y+1.8,z0+1.2,gc,.5,4.5])}
      return}
    // ---- a derelict
    const MT=S0.metal,RED=[1,.2,.14];
    for(const s of[-1,1]){const i=-s;let k=0;for(let z=z1-2;z>z0+1.4;z-=3.8,k++){if(!free(s,z,.4))continue;const on=rn()<.72;
        bx(W(s)+i*.07,y+2.5,z,.14,.2,.5,D);bx(W(s)+i*.15,y+2.5,z,.05,.14,.42,on?RED:[.2,.07,.06],on?1:0);if(on){bx(W(s)+i*.02,y+1.7,z,.012,1.5,1.5,[.5,.08,.05],.16);bx(W(s)+i*.6,y+.012,z,1.1,.014,1.6,[.4,.06,.04],.1)}for(const o of[-.27,.27])bx(W(s)+i*.1,y+2.5,z+o,.18,.24,.03,D);if(on)glow.push([W(s)+i*.7,y+2.3,z,RED,.42,3.6]);
        // a wall plate hanging by one corner, a scorch behind it
        const zp=z-2.1;if(zp>z0+1&&free(s,zp,.7)&&rn()<.7){bx(W(s)+i*.03,y+1.5,zp,.03,1.3,1.2,[.05,.05,.055]);bx(W(s)+i*.1,y+1.3,zp+.1,.04,1.1,1,v(scaleC(MT,.7)),0,cvRx(.25+rn()*.3));for(let j=0;j<3;j++)bx(W(s)+i*.07,y+1.1+j*.3,zp-.3+j*.2,.03,.03,.5,[[.5,.3,.15],[.15,.2,.3],D][j])}
        for(let j=0;j<2;j++)if(rn()<.7){const zz=z-.6-rn()*2.4;if(zz>z0+.8&&free(s,zz,.3))bx(W(s)+i*(.16+rn()*.2),y+.05+rn()*.05,zz,.2+rn()*.3,.08+rn()*.08,.14+rn()*.3,v(scaleC(MT,.6),.2),0,cvRy(rn()*3))}}}
    // overhead: cables down from the deckhead (their ends spark), panels hanging loose, the open cavity above them
    for(let k=0;k<Math.max(2,Math.round(len/4.5));k++){const x=x0+1.2+rn()*(wd-2.4),z=z0+1.5+rn()*(len-3),l=.5+rn()*.75,a=(rn()-.5)*.5;
      bx(x,y+h-.03,z,.5,.03,.5,[.03,.03,.035]);for(let j=0;j<2;j++){const lj=l*(j?.7:1),aj=a+(j?.3:0);bx(x+j*.1+Math.sin(aj)*lj/2,y+h-lj/2,z+j*.08,.03,lj,.03,j?[.5,.3,.15]:D,0,qAxis(0,0,1,aj,q0()))}
      spk.push([x+Math.sin(a)*l,y+h-l-.02,z,rn()*9]);bx(x+Math.sin(a)*l,y+h-l-.02,z,.045,.05,.045,[1,.8,.5],.5)}
    for(let k=0;k<Math.max(1,Math.round(len/7));k++){const x=x0+1.6+rn()*(wd-3.2),z=z0+2+rn()*(len-4),a=.35+rn()*.3;bx(x,y+h-.03,z,1.3,.03,1.3,[.03,.03,.035]);bx(x+.3,y+h-.05-Math.sin(a)*.6,z,1.25,.04,1.25,v(scaleC(S0.ceil,1.3)),0,qAxis(0,0,1,a,q0()));for(let j=0;j<3;j++)bx(x-.4+j*.3,y+h-.12,z+(j-1)*.3,.04,.2,.04,MT)}
    // the deck: scorch, a buckled plate, a dark trail
    for(let k=0;k<Math.max(2,Math.round(len/4));k++){const x=x0+1+rn()*(wd-2),z=z0+1+rn()*(len-2),r=.5+rn()*.8;bx(x,y+.011,z,r*2,.014,r*1.5,[.03,.03,.03],0,cvRy(rn()*3));bx(x+.2,y+.012,z+.1,r,.014,r*.8,[.07,.05,.04],0,cvRy(rn()*3))}
    {const x=x0+1.2+rn()*(wd-2.4),z=z0+2+rn()*(len-4);bx(x,y+.035,z,1.1,.02,1.1,v(scaleC(S0.floor,1.2)),0,qAxis(0,0,1,.05,q0()));bx(x-.55,y+.012,z,.06,.016,1.1,D)}
    if(ri===0&&free(-1,cz,2.4)){   // the breach: the port side torn open to the stars
      const bw=4.4,bh=2.5,wx=x0+.03;bx(wx,y+1.75,cz,.03,bh,bw,[.004,.006,.012]);for(let k=0;k<38;k++){const b=rn();bx(wx+.02,y+.6+rn()*(bh-.2),cz-bw/2+.15+rn()*(bw-.3),.012,.012+b*.02,.012+b*.02,[.8+.2*rn(),.85,1],.5+b*.5)}
      const n=18;for(let k=0;k<n;k++){const a=k/n*TAU,py=y+1.75+Math.sin(a)*(bh/2+.02),pz=cz+Math.cos(a)*(bw/2+.02),l=.5+rn()*.6;bx(wx+.12+rn()*.1,py,pz,.05,l*(.4+.6*Math.abs(Math.sin(a)))+.2,l*(.4+.6*Math.abs(Math.cos(a)))+.2,v(scaleC(MT,.75),.2),0,qAxis(Math.cos(a)>0?0:0,Math.sin(a),Math.cos(a),.0,q0()))}
      for(let k=0;k<7;k++){const a=k/7*TAU+.3;bx(wx+.26,y+1.75+Math.sin(a)*(bh/2-.1),cz+Math.cos(a)*(bw/2-.1),.3,.06,.5+rn()*.4,v(scaleC(MT,.6),.2),0,qAxis(1,0,0,-a+rn()*.4,q0()))}
      glow.push([x0+1.4,y+1.8,cz,[.45,.6,1],.5,5]);bx(x0+.7,y+.012,cz,1.2,.014,bw,[.16,.2,.28],.1)}
    if(last){bx(cx,y+2.6,z0+.14,2.2,.16,.05,D);bx(cx,y+2.6,z0+.17,2,.08,.012,RED,(wk.seed&1)?.9:.3);glow.push([cx,y+2.3,z0+1,RED,.4,4])}});
  g.T=null}
{const o=iwBuild;iwBuild=function(P){try{if(typeof IW_ART==='object'&&IW_ART.on&&P.wk&&!P._wkX){P._wkX=1;const e0=P.extra;P.extra=function(g,gl,glow,fires,K){if(e0)e0.apply(this,arguments);try{wkArtDress(P,g,glow,K)}catch(e){lrErr(e)}}}}catch(e){}return o.apply(this,arguments)}}
function wkArtMesh(k){const key='wkart_'+k;if(MESH[key])return MESH[key];const g=new GB(),B0=GB.prototype.box0,bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(g.set(x,y,z,q),w,h,d,c,em)};
  if(k==='crystal'){g.set(0,.13,0).cyl(.1,0,.26,4,[1,1,1]);g.set(0,-.1,0).cyl(0,.1,.2,4,[1,1,1])}
  else{const RG=[.2,.21,.2],CL=[.3,.28,.22],HZ=[.95,.72,.1],q=qAxis(0,0,1,.12,q0());   // the pack: on its back, a little askew
    bx(0,.17,0,.62,.3,.44,CL,0,q);bx(-.02,.34,0,.5,.07,.4,scaleC(CL,.8),0,q);bx(.36,.2,0,.1,.26,.4,RG,0,q);for(const s of[-1,1]){bx(0,.18,s*.225,.5,.2,.03,RG,0,q);bx(-.1,.36,s*.1,.4,.02,.05,RG,0,q)}
    g.set(-.36,.16,0,cvRx(Math.PI/2)).cyl(.1,.1,.5,7,[.5,.4,.3]);for(const s of[-1,1])bx(-.36,.16,s*.16,.22,.22,.03,RG);for(let i=0;i<4;i++)bx(.1,.33,-.14+i*.09,.3,.012,.05,i%2?RG:HZ,i%2?0:.25,q);bx(.2,.1,.24,.16,.14,.06,[.7,.16,.12]);
    bx(.05,.4,0,.1,.06,.08,[.07,.075,.09],0,q);bx(-.6,.03,.2,.4,.03,.05,RG,0,cvRy(.5));bx(-.55,.03,-.22,.36,.03,.05,RG,0,cvRy(-.4));g.set(.48,.07,-.2,cvRx(Math.PI/2)).cyl(.06,.06,.26,6,[.5,.52,.55])}
  g.T=null;return MESH[key]=g.upload()}
// each frame: the cables' sparks, the traps' hints and marks
const _wkc=new Float32Array(3);
function wkArtPost(H,rel,t){const P=H.Pl;if(!P||!P.wk)return;const cube=htUnit('cube');
  for(const s of P._wkSpk||[]){const u=(t*WKART.spark*(.6+(s[3]%1)*.8)+s[3])%1;if(u<.22){iwFxSparks(H,rel,s[0],s[1],s[2],u*4,6);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);rel(s[0],s[1],s[2],H.q,.05+.04*Math.sin(u*90));_wkc[0]=.7;_wkc[1]=.85;_wkc[2]=1;drawMesh(cube,MM,_wkc,ZERO3,1-u/.22);G.disable(G.BLEND);G.depthMask(true)}}
  // the data core, unread. A wreck's: the canister's lit window. A ruin's: a crystal turning in its niche, three shards circling it
  try{const c=P._wkCore;if(c&&wkCoreFor(S.player,H.mis)){const col=c[3]?WKART.glyph[(P.wk.seed||0)%3]:[.35,.85,1],p=.65+.35*Math.sin(t*2.4);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);_wkc[0]=col[0];_wkc[1]=col[1];_wkc[2]=col[2];
      if(c[3]){const bob=.03*Math.sin(t*1.3);qAxis(0,1,0,t*.7,_emq);qMul(H.q,_emq,_emq2);rel(c[0],c[1]+bob,c[2],_emq2,1);drawMesh(wkArtMesh('crystal'),MM,_wkc,ZERO3,.55+.3*p);rel(c[0],c[1]+bob,c[2],_emq2,.45);drawMesh(wkArtMesh('crystal'),MM,ONE3,ZERO3,.5*p);
        for(let k=0;k<3;k++){const a=t*1.1+k*TAU/3;qAxis(0,1,0,-a*2,_emq);qMul(H.q,_emq,_emq2);rel(c[0]+Math.cos(a)*.27,c[1]+bob+.14*Math.sin(a*1.3+k),c[2]+Math.sin(a)*.1+.04,_emq2,.22);drawMesh(wkArtMesh('crystal'),MM,_wkc,ZERO3,.7)}}
      else{qAxis(0,1,0,t*.9,_emq);qMul(H.q,_emq,_emq2);rel(c[0],c[1],c[2]+.14,_emq2,.2,.16,.2);drawMesh(cube,MM,_wkc,ZERO3,p);rel(c[0],c[1],c[2]+.14,H.q,.5,.5,.03);drawMesh(cube,MM,_wkc,ZERO3,p*.22)}G.disable(G.BLEND);G.depthMask(true)}}catch(e){}
  // a rival's dropped pack, where he fell (a cache with .drop): a salvager's rucksack on its side, its lamp lit while anything is in it
  try{const M=H.mis;for(const q of(M&&M.lay&&M.lay.caches)||[]){if(q.drop==null)continue;let full=false;try{full=wkCacheInv(M.src[q.i]).length>0}catch(e){}G.disable(G.BLEND);G.depthMask(true);qAxis(0,1,0,(q.x*3.1+q.z*1.7)%TAU,_emq);qMul(H.q,_emq,_emq2);rel(q.x,0,q.z,_emq2,1);drawMesh(wkArtMesh('pack'),MM,ONE3);
      if(full){G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);_wkc[0]=1;_wkc[1]=.7;_wkc[2]=.2;const b=.5+.5*Math.sin(t*4+q.x);rel(q.x,.42,q.z,H.q,.06);drawMesh(cube,MM,_wkc,ZERO3,b);rel(q.x,.02,q.z,H.q,.9,.01,.9);drawMesh(cube,MM,_wkc,ZERO3,.06+.05*b);G.disable(G.BLEND);G.depthMask(true)}}}catch(e){}
  // who is in here with you (co-op): a chevron over each, in their company's colour; red and blinking when they are down
  try{const L=[];if(H.bd&&H.bd.mates)for(const m of Object.values(H.bd.mates))L.push([m.pid,m.x,m.z,m.down]);if(H.cg&&H.cg.pl)for(const k in H.cg.pl){const n=H.cg.pl[k];if(n&&k!==String(NET.me))L.push([k,n.x,n.z,n.down||(n.fig&&n.fig.act==='die')])}
    if(L.length){G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);for(const[pid,x,z,down]of L){if(x==null)continue;let col=[.45,.85,1];try{col=hexRGB(coCol(pid))}catch(e){}if(down){col=[1,.25,.2];if((t*3%1)<.4)continue}_wkc[0]=col[0];_wkc[1]=col[1];_wkc[2]=col[2];
        const yw=Math.atan2(H.x-x,H.z-z),y=(down?1.1:2.32)+.05*Math.sin(t*3+x);for(const s of[-1,1]){qAxis(0,1,0,yw,_emq);qMul(_emq,qAxis(0,0,1,s*.75,_emq3),_emq);qMul(H.q,_emq,_emq2);rel(x+Math.cos(yw)*s*.085,y,z-Math.sin(yw)*s*.085,_emq2,.26,.05,.03);drawMesh(cube,MM,_wkc,ZERO3,.95)}
        rel(x,y+.2,z,H.q,.05);drawMesh(cube,MM,_wkc,ZERO3,.9)}G.disable(G.BLEND);G.depthMask(true)}}catch(e){}
  // the drone's lamp: its lens and a faint shaft of light in the dust, so you can see where it is looking
  try{const L=H._wkDL;if(L&&t-L[5]<.2){const c=WKTORCH.drone,sy=Math.sin(L[3]),cy=Math.cos(L[3]),cp=Math.cos(L[4]),sp=Math.sin(L[4]);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);_wkc[0]=c[0]/3;_wkc[1]=c[1]/3;_wkc[2]=c[2]/3;
      qAxis(0,1,0,L[3],_emq);qMul(_emq,qAxis(1,0,0,-L[4],_emq3),_emq);qMul(H.q,_emq,_emq2);rel(L[0]+sy*.12,L[1],L[2]+cy*.12,_emq2,.07);drawMesh(cube,MM,_wkc,ZERO3,1);
      for(let k=0;k<6;k++){const d=.5+k*.8,w=.05+d*.16;rel(L[0]+sy*cp*d,L[1]+sp*d,L[2]+cy*cp*d,_emq2,w,w,.8);drawMesh(cube,MM,_wkc,ZERO3,.075*(1-k/7))}G.disable(G.BLEND);G.depthMask(true)}}catch(e){}
  const T=H.traps||[];if(!T.length)return;G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  for(const x of T){if(!x.armed)continue;const R=P.rooms[x.room];
    if(x.kind==='mine'){const b=(t*.8+x.x)%1<.12?1:.12;rel(x.x,.03,x.z,H.q,.035);_wkc[0]=1;_wkc[1]=.2;_wkc[2]=.1;drawMesh(cube,MM,_wkc,ZERO3,b*.8);rel(x.x,.012,x.z,H.q,.7,.01,.7);_wkc[0]=.2;_wkc[1]=.12;_wkc[2]=.08;drawMesh(cube,MM,_wkc,ZERO3,.16)}
    else if(R){rel((R.x0+R.x1)/2,.24,x.z,H.q,R.x1-R.x0-.1,.008,.008);_wkc[0]=1;_wkc[1]=.3;_wkc[2]=.2;drawMesh(cube,MM,_wkc,ZERO3,.22+.08*Math.sin(t*3+x.z));for(const s of[-1,1]){rel(s>0?R.x1-.08:R.x0+.08,.24,x.z,H.q,.07);drawMesh(cube,MM,_wkc,ZERO3,.7)}}
    if(x.seen){const p=.6+.4*Math.sin(t*6),r=(typeof WKW==='object'&&WKW.trapR)||1.3;_wkc[0]=1;_wkc[1]=.35;_wkc[2]=.2;for(let k=0;k<14;k++){const a=k/14*TAU+t*.5;qAxis(0,1,0,-a,_emq);qMul(H.q,_emq,_emq2);rel(x.x+Math.cos(a)*r,.03,x.z+Math.sin(a)*r,_emq2,.05,.02,.34);drawMesh(cube,MM,_wkc,ZERO3,p)}
      for(let k=0;k<3;k++){rel(x.x,.5+k*.5,x.z,H.q,.03,.3,.03);drawMesh(cube,MM,_wkc,ZERO3,p*.6)}rel(x.x,2.1,x.z,H.q,.12);drawMesh(cube,MM,_wkc,ZERO3,p)}}
  G.disable(G.BLEND);G.depthMask(true)}
for(const HK of['post']){const o=BD_WRK.def[HK];BD_WRK.def[HK]=function(H,rel,t){const r=o?o.apply(this,arguments):undefined;try{if(typeof IW_ART==='object'&&IW_ART.on)wkArtPost(H,rel,t)}catch(e){}return r}}

// ---- (7 Dec 2026) the torch: in a ruin or a derelict your suit lamp throws a cone of light where you look (12_render.js: uTP,
// uTD, uTC). Set with the site's own light each frame; off again whenever the mesh shader is next set up, and for what you hold.
const WKTORCH={on:1,col:[1.9,1.8,1.55],drone:[1.7,2.5,3],sweep:null},_wkt={x:0,y:0,z:0};
{const o=BD_WRK.light;BD_WRK.light=function(H,fl){if(o)o.apply(this,arguments);try{if(WKTORCH.on&&typeof IW_ART==='object'&&IW_ART.on&&PM.u.uTC&&!(H.bd&&H.bd.down)){qRot(cam.q,0,0,1,_wkt);G.uniform3f(PM.u.uTP,0,-.12,0);G.uniform3f(PM.u.uTD,_wkt.x,_wkt.y,_wkt.z);const k=.92+.08*Math.sin(W.t*31)*Math.sin(W.t*7.3);G.uniform3f(PM.u.uTC,WKTORCH.col[0]*k,WKTORCH.col[1]*k,WKTORCH.col[2]*k)}
  // your drone's own lamp: from where it hovers, along the way it faces, sweeping as it looks about (wider and quicker on a scout)
  const D=H.bd&&H.bd.drone;if(WKTORCH.on&&typeof IW_ART==='object'&&IW_ART.on&&PM.u.uTC2&&D&&!D.dead&&!D.offT){const t=W.t,sc=D.scout||D.k==='scout',yw=(D.yw===undefined?H.yaw:D.yw)+(WKTORCH.sweep!=null?WKTORCH.sweep:(sc?1.1:.9)*Math.sin(t*(sc?1.5:.7)+1)),pt=-.38+.1*Math.sin(t*.9);
    H._wkDL=[D.x,D.y-.08,D.z,yw,pt,t];
    qRot(H.q,D.x,D.y-.08,D.z,_wkt);G.uniform3f(PM.u.uTP2,H.O.x+_wkt.x-cam.x,H.O.y+_wkt.y-cam.y,H.O.z+_wkt.z-cam.z);qRot(H.q,Math.sin(yw)*Math.cos(pt),Math.sin(pt),Math.cos(yw)*Math.cos(pt),_wkt);G.uniform3f(PM.u.uTD2,_wkt.x,_wkt.y,_wkt.z);const c=WKTORCH.drone;G.uniform3f(PM.u.uTC2,c[0],c[1],c[2])}}catch(e){}}}
{const o=useMesh;useMesh=function(){const r=o.apply(this,arguments);try{if(PM.u.uTC){G.uniform3f(PM.u.uTC,0,0,0);G.uniform3f(PM.u.uTC2,0,0,0)}}catch(e){}return r}}
{const o=bdViewGun;bdViewGun=function(H){if(H&&H.site===BD_WRK&&PM.u.uTC){let sv=null;try{sv=G.getUniform(PM.p,PM.u.uTC);G.uniform3f(PM.u.uTC,sv[0]*.12,sv[1]*.12,sv[2]*.12)}catch(e){}try{return o.apply(this,arguments)}finally{try{if(sv)G.uniform3f(PM.u.uTC,sv[0],sv[1],sv[2])}catch(e){}}}return o.apply(this,arguments)}}
// ---- the cartographer (npc.chart) and a rival crew (a foe's n.role 'rival'): suits, and the cartographer's chart stand
{const o=IW_ART.folk;IW_ART.folk=function(H,n){if(n.chart)return{role:'civ',vi:2,kit:'carto',act:'papers'};if(n.role==='rival')return{role:'pilot',vi:0,style:'lair',kit:'rival',armed:1};return o.apply(this,arguments)}}
{const o=IW_ART.kit;IW_ART.kit=function(k,L,B,SP){const K=L.kit;if(K!=='carto'&&K!=='rival')return o.apply(this,arguments);const D=L.D,BR=[.75,.62,.3],LE=[.36,.26,.16],PA=[.86,.84,.78];
  if(K==='carto'){if(k==='torso'){B(0,.28,.128,.36,.42,.012,[.26,.34,.38]);B(.04,.34,.14,.44,.035,.02,LE);B(-.1,.4,.137,.1,.06,.01,PA);for(let i=0;i<3;i++)B(-.14+i*.035,.46,.14,.015,.07,.012,[[.2,.4,.7],[.7,.2,.2],[.1,.1,.1]][i]);
      B(.1,.34,-.18,.085,.62,.085,[.5,.4,.25]);B(.1,.66,-.18,.1,.04,.1,BR);B(.1,.03,-.18,.1,.04,.1,BR);B(-.06,.4,-.17,.07,.5,.07,[.3,.36,.4]);B(-.06,.66,-.17,.085,.03,.085,BR)}
    if(k==='head'){B(0,.275,.13,.22,.015,.12,[.2,.55,.35],.25);B(0,.28,.0,.22,.03,.22,D);SP(.05,.215,.125,.03,.03,.02,BR,.2)}
    if(k==='pelvis'){B(-.24,-.04,.02,.1,.24,.24,LE);B(-.24,.12,.02,.05,.05,.32,PA);B(-.24,.12,-.06,.05,.05,.28,[.8,.76,.66]);B(.2,-.02,.06,.04,.14,.04,BR)}return}
  // a rival crew: salvagers' rigs, not a garrison's plate: a respirator and amber goggles, a hazard-striped chest rig, a red shoulder cloth, a cutter's tanks on the back
  const HZ=[.95,.72,.1],RD=[.7,.16,.12],RG=[.14,.15,.17];
  if(k==='head'){SP(0,.13,.13,.075,.065,.06,RG);for(const s of[-1,1]){SP(s*.085,.12,.1,.04,.04,.04,[.4,.4,.42]);SP(s*.055,.225,.14,.045,.04,.03,[1,.7,.2],.6)}B(0,.36,0,.05,.03,.3,RD)}
  if(k==='torso'){B(0,.3,.135,.38,.32,.04,RG);for(let i=0;i<4;i++)B(-.135+i*.09,.42,.158,.05,.07,.012,i%2?RG:HZ,i%2?0:.3);for(const s of[-1,1]){B(s*.1,.2,.165,.11,.12,.05,[.3,.28,.22]);B(s*.13,.5,.05,.05,.1,.28,HZ,.15)}
    B(-.09,.3,-.2,.13,.46,.13,[.5,.52,.55]);B(.09,.3,-.2,.13,.46,.13,RD);B(0,.56,-.2,.3,.05,.14,RG);B(0,.08,-.2,.3,.06,.16,RG);B(.2,.44,-.02,.05,.3,.05,[.2,.2,.22])}
  if(k==='uarmL'){B(.01,-.06,0,.17,.14,.18,RD);B(.07,-.2,0,.012,.1,.1,HZ,.3)}if(k==='uarmR')B(0,-.2,0,.135,.05,.145,HZ,.25);
  if(k==='pelvis'){B(0,.1,0,.4,.06,.27,RG);B(.2,-.04,.04,.1,.14,.1,[.3,.28,.22]);B(-.21,-.06,.02,.05,.2,.16,[.55,.5,.4]);B(-.24,-.06,.02,.02,.14,.1,RG)}
  if(k==='thigh')B(0,-.3,0,.165,.05,.185,HZ,.2)}}
Object.assign(IW_SOL,{chartstand:[.55,.3]});Object.assign(IW_SOLH,{chartstand:1.9});
IW_ART.draw.chartstand=X=>{const B0=GB.prototype.box0,{f,S0}=X,WD=[.34,.26,.17],D=[.07,.075,.09],BR=[.75,.62,.3],lit=[.5,.85,1];
  for(const s of[-1,1]){B0.call(f(s*.5,.95,-.12,cvRx(-.12)),.05,1.9,.05,WD);B0.call(f(s*.5,.5,.14,cvRx(.3)),.04,1,.04,WD)}B0.call(f(0,.95,0),1.1,.05,.26,WD);B0.call(f(0,.3,0),1.04,.04,.4,WD);
  // the chart: a dark sheet of stars, lanes between them, a few sites ringed
  B0.call(f(0,1.45,-.08,cvRx(-.12)),1.06,.86,.03,D);B0.call(f(0,1.45,-.06,cvRx(-.12)),.98,.78,.012,[.05,.08,.13],.25);
  const st=[[-.34,.24],[-.1,.3],[.2,.2],[.38,.02],[.1,-.05],[-.2,0],[-.38,-.2],[0,-.28],[.3,-.26]];for(let i=0;i<st.length;i++){const[x,y]=st[i];B0.call(f(x,1.45+y,-.05-y*.12),.035,.035,.012,i%4===0?[1,.75,.3]:lit,.9);if(i){const[x0,y0]=st[i-1],dx=x-x0,dy=y-y0,l=Math.hypot(dx,dy);if(l<.42)B0.call(f((x+x0)/2,1.45+(y+y0)/2,-.052-(y+y0)*.06,qAxis(0,0,1,Math.atan2(dy,dx),q0())),l,.01,.01,[.3,.5,.6],.5)}}
  for(const[x,y]of[[.2,.2],[-.38,-.2]])for(const[ox,oy,w,h]of[[0,.07,.16,.012],[0,-.07,.16,.012],[.07,0,.012,.16],[-.07,0,.012,.16]])B0.call(f(x+ox,1.45+y+oy,-.048-(y+oy)*.12),w,h,.012,[1,.4,.3],.9);
  B0.call(f(0,1.93,-.14),.5,.05,.08,D);B0.call(f(0,1.9,-.1),.4,.02,.04,[1,.9,.7],.9);
  // rolled charts in the rack below, a brass instrument on the shelf
  for(let i=0;i<5;i++)f(-.4+i*.2,.62,.02,cvRx(.35)).cyl(.045,.045,.6,6,i%2?[.86,.84,.78]:[.5,.4,.25]);f(.3,1.03,.02).cyl(.07,.09,.1,8,BR);f(.3,1.12,.02).cyl(.012,.012,.1,5,BR);B0.call(f(-.25,1,.02,cvRy(.3)),.3,.04,.2,[.86,.84,.78]);X.g.T=null};
{const o=iwBuild;iwBuild=function(P){try{if(typeof IW_ART==='object'&&IW_ART.on&&!P._ctX){P._ctX=1;for(const n of(P.npc||[]).filter(n=>n.chart)){const R=P.rooms[n.room];if(!R)continue;const y=n.y||0,c=Math.cos(n.yaw||0),s=Math.sin(n.yaw||0);
        for(const sd of[1,-1]){const x=n.x-c*1.35*sd-s*.15,z=n.z+s*1.35*sd-c*.15,sw=Math.abs(s)>.7,hx=sw?.3:.55,hz=sw?.55:.3;
          if(x-hx<R.x0+.3||x+hx>R.x1-.3||z-hz<R.z0+.3||z+hz>R.z1-.3)continue;if(P.sol.some(q=>Math.abs((q[4]||0)-y)<2&&Math.abs(q[0]-x)<q[2]+hx+.55&&Math.abs(q[1]-z)<q[3]+hz+.55))continue;
          if((P.st||[]).some(q=>Math.abs((q.y||0)-y)<2&&Math.hypot(q.x-x,q.z-z)<1.5)||(P.npc||[]).some(q=>q!==n&&Math.abs((q.y||0)-y)<2&&(q.path?q.path.some(w=>Math.hypot(w[0]-x,w[1]-z)<1.4):Math.hypot(q.x-x,q.z-z)<1.2)))continue;
          if((P.doors||[]).some(D=>Math.hypot((D.x||0)-x,(D.z||0)-z)<2.6)||(P.props||[]).some(q=>Math.abs((q.y||0)-y)<2&&Math.hypot(q.x-x,q.z-z)<1.5))continue;P.prop('chartstand',x,z,y,n.yaw||0,{});break}}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
