// ============================================================ Spelunking, dressed (graphics only, 15 Dec 2026)
// For 1721_spelunk.js. Looks only: no gate, cut, solid, layout or number of its is changed.
//  - A welded door: a heavy scarred hatch plugged into its frame, lumpy bronze weld beads down both jambs, the head and the
//    sill, soot and heat-tint beside them, tack straps, a hazard band and a SEALED plate. In a ruin: a stone slab, its seams
//    fused with poured bronze, a dim glyph ring. Everything on its face stays under 0.118 m proud, so the cutter's seam marks
//    (0.125 m proud, drawn here as 1721 drew them) are always on top.
//  - Cut open: the rim of the hatch stays welded in the frame (its cut edge glows, then cools), and the cut-out plate tips out
//    and lies on the deck in front of the doorway (flat: nothing to walk round).
//  - A bolted vent grille, shut: the crawlspace art's own 'grille' mesh (799_travart.js), square in its mouth, in a collar with
//    hex bolts, rust runs and grime. It is the same grille that pops off once it is cut.
//  - Sealed stowage inside: shelving down one side wall, lockers down the other (0.45 m deep), a tool board and a dim caged
//    work light on the back wall. A ruin's sealed vault: stone niches with urns, tablets and idols, and a carved slab that
//    glows a little. A Brood hulk's sealed pod is left to the Brood art.
const SPA={z:.118,cool:5,fall:.75,dt:[.62,.62,.64],vt:[.5,.5,.52]};
const _spq={x:0,y:0,z:0,w:1},_spq2={x:0,y:0,z:0,w:1},_spq3={x:0,y:0,z:0,w:1},_spc=new Float32Array(3),_spe=new Float32Array(3);
function spaRuin(H){const P=H&&H.Pl;return!!(P&&P.wk&&P.wk.ruin)||!!(H&&H.mis&&H.mis.tgt&&H.mis.tgt.ru)}
function spaBrood(H){return typeof bwkIs==='function'&&bwkIs(H)}
// ---- the meshes. A door's is one face (local +z towards the viewer, x along the wall, y up from the deck): drawn twice, once
// each way round, so words read the right way from both sides.
function spaMesh(k,gi){const key='spa_'+k+(gi||0);if(MESH[key])return MESH[key];const g=new GB(),B0=GB.prototype.box0||GB.prototype.box,bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(g.set(x,y,z,q),w,h,d,c,em)},
    rn=cvBrRng(prHash('spa'+k)),rz=a=>qAxis(0,0,1,a,q0()),rx=a=>qAxis(1,0,0,a,q0()),ruin=/r$/.test(k),gc=(typeof WKART==='object'?WKART.glyph[(gi||0)%3]:[.3,.9,.8]),
    SOOT=[.045,.04,.038],ST=[.4,.38,.33],SL=ruin?[.33,.315,.275]:[.2,.21,.23],
    BR=ruin?[[.6,.5,.28],[.4,.56,.42],[.7,.5,.25],[.32,.46,.38]]:[[.8,.5,.22],[.62,.38,.17],[.9,.6,.27],[.5,.31,.15],[.4,.39,.55]];
  // a weld bead: lumps of uneven size overlapping along the seam, a few spatters beside it
  const bead=(x0,y0,x1,y1,z,r0)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.round(L/.075),hz=Math.abs(x1-x0)>Math.abs(y1-y0);for(let i=0;i<=n;i++){const u=i/n,r=(r0||.04)*(.72+rn()*.5),c=BR[rn()<.12?BR.length-1:Math.floor(rn()*(BR.length-1))],j=(rn()-.5)*.04,
        px=x0+(x1-x0)*u+(hz?0:j),py=y0+(y1-y0)*u+(hz?j:0),zz=Math.min(z,SPA.z-r);g.set(px,py,zz,qMul(rz((hz?Math.PI/2:0)+(rn()-.5)*.5),rx((rn()-.5)*.5),q0())).cyl(r,r*(.6+rn()*.35),.09+rn()*.06,6,scaleC(c,.85+rn()*.3),.1);
      if(rn()<.16){const s=(rn()<.5?-1:1)*(.07+rn()*.09);bx(px+(hz?0:s),py+(hz?s:0),Math.min(z,SPA.z-.014),.022,.022,.012,scaleC(BR[1],.9),.1)}}g.T=null},
    // soot beside a bead, then the heat's colours: straw, then blue (uneven)
    scorch=(x0,y0,x1,y1,nx,ny,z)=>{const L=Math.hypot(x1-x0,y1-y0),hz=Math.abs(x1-x0)>Math.abs(y1-y0);let a=0;while(a<L-.02){const ln=Math.min(L-a,.14+rn()*.26),w=.06+rn()*.1,u=(a+ln/2)/L,cx=x0+(x1-x0)*u,cy=y0+(y1-y0)*u;
        bx(cx+nx*w/2,cy+ny*w/2,z,hz?ln:w,hz?w:ln,.006,scaleC(SOOT,.8+rn()*.5));if(!ruin){bx(cx+nx*(w+.012),cy+ny*(w+.012),z,hz?ln*.9:.024,hz?.024:ln*.9,.005,[.34,.25,.12]);if(rn()<.7)bx(cx+nx*(w+.034),cy+ny*(w+.034),z,hz?ln*.7:.02,hz?.02:ln*.7,.005,[.16,.17,.3])}a+=ln}},
    beads=(w,h)=>{bead(-w/2+.115,.06,-w/2+.115,h-.08,.07,.05);bead(w/2-.115,.06,w/2-.115,h-.08,.07,.05);bead(-w/2+.1,h-.085,w/2-.1,h-.085,.07,.05);bead(-w/2+.1,.065,w/2-.1,.065,.07,.042)};
  if(k==='weld'||k==='weldr'){const w=2.4,h=2.7;bx(0,h/2,.045,w-.04,h-.02,.09,SL);
    if(!ruin){const P1=[.27,.28,.3],P2=[.24,.25,.27],BLK=[.05,.05,.055],HZ=[.86,.62,.08],RV=[.42,.43,.45];
      // two face plates, riveted; stiffeners between them
      bx(0,2.02,.096,1.84,.98,.012,P1);bx(0,.6,.096,1.84,.86,.012,P2);for(const[y0,hh]of[[2.02,.98],[.6,.86]])for(let i=0;i<9;i++)for(const s of[-1,1]){bx(-.86+i*.215,y0+s*(hh/2-.05),.104,.03,.03,.006,RV);if(i<4)bx(s*.87,y0-hh/2+.16+i*(hh-.32)/3,.104,.03,.03,.006,RV)}
      // the hazard band: worn stripes
      bx(0,1.3,.096,1.96,.36,.012,BLK);for(let i=0;i<10;i++){if(i===6)continue;bx(-.86+i*.191,1.3,.104,.08,.3,.006,scaleC(HZ,i%4===1?.55:.8+rn()*.25),0,rz(-.6))}for(const s of[-1,1])bx(0,1.3+s*.172,.104,1.96,.016,.006,scaleC(HZ,.7));
      // SEALED, on a worn plate screwed to the upper face
      bx(0,2.06,.105,1.42,.42,.008,[.6,.585,.52]);bx(0,2.06,.1065,1.36,.36,.008,[.68,.66,.6]);for(const sx of[-1,1])for(const sy of[-1,1])bx(sx*.66,2.06+sy*.16,.111,.03,.03,.006,RV);
      {const F={S:'111100111001111',E:'111100110100111',A:'010101111101101',L:'100100100100111',D:'110101101101110'},px=.052,W0=6*px*4-px;'SEALED'.split('').forEach((ch,ci)=>{const b=F[ch];for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(b[r*3+c]==='1')bx(-W0/2+px/2+ci*px*4+c*px,2.06+(2-r)*px,.1125,px,px,.005,[.74,.1,.07])})}
      bx(.3,1.93,.1125,.5,.05,.005,[.5,.48,.43],0,rz(.2));
      // where its lock was: torn off, the wire stubs left
      bx(.74,.82,.104,.24,.32,.01,BLK);bx(.74,.82,.108,.18,.24,.006,[.1,.1,.11]);for(let i=0;i<3;i++)bx(.69+i*.05,.7,.111,.02,.09+i*.02,.008,[[.6,.3,.12],[.15,.22,.4],[.5,.12,.1]][i],0,rz(.3-i*.3));
      // scars: gouges, a dent, an old blast smudge
      for(let i=0;i<7;i++){const x=-.8+rn()*1.5,y=.3+rn()*.6+(i>4?1.3:0),a=(rn()-.5)*1.6,l=.25+rn()*.5;bx(x,y,.1035,l,.009,.005,[.4,.4,.43],0,rz(a));bx(x+.01,y-.01,.1035,l*.9,.008,.005,[.1,.1,.11],0,rz(a))}
      for(let i=0;i<3;i++)bx(-.5+rn()*.2,.5+rn()*.2,.1032,.24+rn()*.2,.18+rn()*.16,.004,[.17+i*.015,.175+i*.015,.19+i*.015],0,rz(rn()*3));bx(.2,.45,.1032,.22,.16,.004,[.17,.18,.2],0,rz(.4));
      for(let i=0;i<5;i++){const x=-.9+rn()*1.8;bx(x,1.02-rn()*.1,.1032,.02+rn()*.02,.2+rn()*.5,.004,[.3,.19,.11])}
      // tack straps bridging hatch and frame, a blob of weld at each end
      for(const s of[-1,1])for(const y of[.5,1.62,2.36]){const yy=y+(s>0?.14:0);bx(s*1.03,yy,.105,.3,.09,.014,[.31,.31,.33],0,rz(s*(rn()-.5)*.2));for(const e of[-1,1])g.set(s*1.03+e*.13,yy,.094,rx(Math.PI/2)).cyl(.035,.02,.04,6,BR[Math.floor(rn()*4)],.1)}g.T=null}
    else{const LT=scaleC(ST,1.18),DK=scaleC(ST,.6);
      // a raised border, a sunk field, the ring and its marks, cracks
      for(const s of[-1,1]){bx(s*1.0,h/2,.097,.2,h-.2,.014,LT);bx(0,h/2+s*(h/2-.2),.097,2.2,.2,.014,LT)}bx(0,h/2,.092,1.7,2.1,.006,DK);
      g.set(0,1.62,.1,rx(Math.PI/2)).torus(.4,.028,16,3,gc,.75);g.T=null;bx(0,1.62,.1,.05,.56,.012,gc,.75);for(const s of[-1,1])bx(s*.2,1.62,.1,.05,.3,.012,gc,.55);
      for(let r=0;r<2;r++)for(let c=0;c<5;c++){if(rn()<.25)continue;const hz=(r+c)%2===0;bx(-.5+c*.25,.82-r*.22,.099,hz?.16:.05,hz?.05:.16,.01,gc,rn()<.6?.6:.12)}
      for(let i=0;i<5;i++){const x=-.7+rn()*1.4,y=.4+rn()*2;bx(x,y,.0965,.02,.3+rn()*.5,.005,[.12,.11,.1],0,rz((rn()-.5)*1.4))}
      // bronze poured over the seams ran down the face
      for(let i=0;i<7;i++){const x=-1+rn()*2,l=.12+rn()*.4;bx(x,h-.1-l/2,.106,.035+rn()*.03,l,.01,BR[Math.floor(rn()*4)],.1)}}
    scorch(-w/2+.16,.1,-w/2+.16,h-.1,1,0,.106);scorch(w/2-.16,.1,w/2-.16,h-.1,-1,0,.106);scorch(-w/2+.1,h-.13,w/2-.1,h-.13,0,-1,.106);scorch(-w/2+.1,.11,w/2-.1,.11,0,1,.106);beads(w,h)}
  else if(k==='cut'||k==='cutr'){const w=2.4,h=2.7,C=ruin?scaleC(ST,.8):[.21,.22,.24];
    // the rim left welded in the frame, its inner edge ragged and burnt
    for(const s of[-1,1]){bx(s*1.09,h/2,.045,.18,h-.02,.09,C);bx(s*1.004,h/2+.1,.045,.012,h-.5,.094,SOOT);for(let i=0;i<16;i++)bx(s*(.998-rn()*.006),.3+i*.13+rn()*.04,.045,.012+rn()*.01,.05+rn()*.07,.086,scaleC(C,.6))}
    bx(0,h-.16,.045,2.0,.3,.09,C);bx(0,h-.316,.045,1.98,.012,.094,SOOT);for(let i=0;i<14;i++)bx(-.9+i*.13+rn()*.04,h-.314,.045,.05+rn()*.07,.012+rn()*.01,.086,scaleC(C,.6));
    bx(0,.03,.045,2.0,.06,.09,scaleC(C,.8));if(!ruin){for(const s of[-1,1])bx(s*1.09,1.3,.096,.18,.36,.012,[.05,.05,.055])}
    for(const s of[-1,1])bx(s*1.04,h/2,.092,.07,h-.3,.005,SOOT);scorch(-w/2+.2,h-.13,w/2-.2,h-.13,0,-1,.094);beads(w,h)}
  else if(k==='plug'||k==='plugr'){const C=ruin?scaleC(ST,.78):[.19,.2,.22],R2=ruin?scaleC(ST,1.05):[.27,.28,.3];
    // the piece cut out, seen from its inner face (local -z, uppermost once it lies on the deck): origin at its lower edge
    bx(0,1.05,0,1.88,2.08,.09,C);for(const s of[-1,1]){bx(s*.925,1.05,-.047,.05,2.08,.006,SOOT);bx(0,1.05+s*1.025,-.047,1.88,.05,.006,SOOT)}
    if(!ruin){bx(0,1.6,.048,1.84,.9,.008,[.27,.28,.3]);bx(0,.38,.048,1.84,.72,.008,[.24,.25,.27]);bx(0,1.05,.048,1.88,.36,.008,[.05,.05,.055]);for(let i=0;i<10;i++){if(i===6)continue;bx(-.86+i*.191,1.05,.054,.08,.3,.005,[.7,.5,.07],0,rz(-.6))}
      for(const y of[.35,1.05,1.75])bx(0,y,-.07,1.66,.09,.05,R2);for(const s of[-1,1])bx(s*.7,1.05,-.065,.08,1.9,.04,scaleC(R2,.85));
      // dogged from inside: the wheel and its bars
      g.set(0,1.05,-.11,rx(Math.PI/2)).torus(.2,.025,12,4,[.34,.3,.2]);g.set(0,1.05,-.09,rx(Math.PI/2)).cyl(.06,.06,.08,8,[.12,.12,.13]);g.T=null;for(let i=0;i<3;i++)bx(0,1.05,-.11,.4,.03,.02,[.34,.3,.2],0,rz(i*Math.PI/3));
      for(const s of[-1,1])bx(s*.45,1.05,-.1,.5,.05,.03,[.3,.3,.32]);for(let i=0;i<4;i++)bx(-.6+rn()*1.2,.3+rn()*1.5,-.047,.2+rn()*.3,.15+rn()*.2,.005,scaleC(SOOT,1.5),0,rz(rn()*3))}
    else{bx(0,1.05,-.05,1.5,1.7,.012,scaleC(ST,.55));for(let i=0;i<4;i++)bx(-.5+rn(),.3+rn()*1.5,-.058,.02,.3+rn()*.4,.005,[.12,.11,.1],0,rz((rn()-.5)*1.4))}}
  else if(k==='ventrim'){const M=[.3,.32,.36],M2=[.22,.235,.26],RU=[.3,.17,.09],GRM=[.045,.04,.038],rxq=rx(Math.PI/2);
    // behind the grille: the dark of the duct; round it a collar that fills the mouth
    bx(0,0,-.03,1.4,1,.02,[.02,.02,.025]);for(const s of[-1,1]){bx(0,s*.475,.004,1.4,.05,.07,M2);bx(s*.675,0,.004,.05,1,.07,M2);bx(0,s*.452,.03,1.32,.012,.022,M);bx(s*.652,0,.03,.012,.92,.022,M)}
    // hex bolts on washers at the corners, rust run down from each
    for(const sx of[-1,1])for(const sy of[-1,1]){const x=sx*.6,y=sy*.4;g.set(x,y,.044,rxq).cyl(.05,.05,.01,10,[.2,.2,.22]);g.set(x,y,.052,qMul(rxq,qAxis(0,1,0,rn()*1,q0()),q0())).cyl(.034,.03,.016,6,[.55,.55,.57]);g.T=null;
      bx(x+.012,y-.07-rn()*.03,.0415,.022,.1+rn()*.06,.003,RU);if(sy>0)bx(x-.02,y-.2,.037,.014,.2+rn()*.2,.003,scaleC(RU,.7))}
    // grime where the air came through: thick low on the bars, streaks, a fringe of dust on the lower rim
    for(let i=0;i<7;i++){const xb=-.52+i*.175,l=.1+rn()*.22;bx(xb,-.39+l/2,.0365,.054,l,.003,scaleC(GRM,.8+rn()*.6));if(rn()<.6)bx(xb,.3-rn()*.3,.0365,.03,.06+rn()*.14,.003,scaleC(GRM,1.4));if(rn()<.5)bx(xb+.02,-.43-rn()*.02,.05,.012,.05+rn()*.05,.003,[.3,.29,.27])}
    bx(0,-.455,.043,1.28,.02,.003,[.16,.15,.14]);
    // its tag: a worn plate on the upper rim
    bx(.34,.42,.0425,.26,.045,.004,[.72,.55,.1]);for(let i=0;i<4;i++)bx(.25+i*.06,.42,.045,.02,.045,.003,[.06,.06,.07],0,rz(-.5));bx(-.38,.42,.0425,.12,.03,.004,[.5,.5,.52])}
  g.T=null;return MESH[key]=g.upload()}
// ---- the shut doors, drawn (1721's spkDoorLive, with a welded door and a grille as art; the seam's marks and the plain
// side-wall doors exactly as it drew them). A Brood hulk's are left to 1721.
{const o0=spkDoorLive;spkDoorLive=function(H,rel,t,V){if(spaBrood(H)||typeof IW_ART!=='object'||!IW_ART.on)return o0.apply(this,arguments);
  const B=H.bd,cube=htUnit('cube'),ruin=spaRuin(H),gi=ruin?((H.Pl.wk&&H.Pl.wk.seed)||0)%3:0;G.disable(G.BLEND);G.depthMask(true);
  for(const D of V){const ns=D.ax==='n'||D.ax==='s',y=D.y||0,g=H.gates[D.gate],k=spkKind(D),vent=k==='vent',
      mk=(u,v,sx,sy,d,col,em)=>{if(ns)rel(D.x+u,y+v,D.z,H.q,sx,sy,d);else rel(D.x,y+v,D.z+u,H.q,d,sy,sx);drawMesh(cube,MM,col,em)};
    if(vent){const A=D.A,toP=A?(ns?Math.sign((A.z0+A.z1)/2-D.z):Math.sign((A.x0+A.x1)/2-D.x))||1:1,yaw=ns?(toP>0?0:Math.PI):(toP>0?Math.PI/2:-Math.PI/2);
      qMul(H.q,qAxis(0,1,0,yaw,_spq),_spq2);rel(D.x,y+.5,D.z,_spq2,1);drawMesh(spaMesh('ventrim'),MM,SPA.vt);drawMesh(tvMesh('grille'),MM,SPA.vt)}
    else if(k==='weld'){const M=spaMesh(ruin?'weldr':'weld',gi),sw=(D.w||2.4)/2.4;H._spa=H._spa||{};H._spa[D.gate]=-1;
      for(const a of[0,Math.PI]){qMul(H.q,qAxis(0,1,0,(ns?0:Math.PI/2)+a,_spq),_spq2);rel(D.x,y,D.z,_spq2,sw,1,1);drawMesh(M,MM,SPA.dt)}}
    else{const c=g.sealed?[.5,.12,.1]:[.36,.3,.16];mk(0,1.35,D.w,2.7,.22,c);mk(0,1.5,D.w*.5,.16,.26,g.sealed?[1,.25,.2]:[1,.7,.2],[.3,.1,.05])}
    if(B&&B.cut&&B.cut.id===D.gate){const c=B.cut,off=c.sd*(vent?.07:.125),at=(u,v,sx,sy,col,em)=>{if(c.ns)rel(D.x+u,y+v,D.z+off,H.q,sx,sy,.02);else rel(D.x+off,y+v,D.z+u,H.q,.02,sy,sx);drawMesh(cube,MM,col,em)};
      for(let i=1;i<c.P.length;i++){const a=c.P[i-1],b=c.P[i],hz=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1]),L0=c.L[i-1],L1=c.L[i],k2=clamp((c.d-L0)/(L1-L0),0,1);
        for(let j=0;j<8;j++){const u0=(j+.25)/8,u1=(j+.75)/8;if(u1<=k2)continue;const m=(Math.max(u0,k2)+u1)/2,ln=(u1-Math.max(u0,k2))*(L1-L0);at(a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,hz?ln:.035,hz?.035:ln,[1,.85,.25],[.5,.4,.1])}
        if(k2>0){const m=k2/2,ln=k2*(L1-L0);at(a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,hz?ln:.06,hz?.06:ln,[1,.5,.15],[1,.45,.1])}}
      {const p=bdCutAt(c,c.d),f=c.on?1+.5*Math.sin(t*40):.5;at(p[0],p[1],.1*f,.1*f,[1,1,.8],[1,.9,.6]);if(c.on)for(let j=0;j<5;j++){const a=(t*13+j*1.7)%1,an=j*2.4+t*3;at(p[0]+Math.cos(an)*a*.35,p[1]-a*.5+Math.sin(an)*a*.15,.025,.025,[1,.8,.4],[1,.7,.3])}}}}}}
// ---- a welded door once it is open: its rim still in the frame, the cut-out plate on the deck in front of it
function spaOpenLive(H,rel,t){const P=H&&H.Pl;if(!P||!P.doors||!H.gates||spaBrood(H)||typeof IW_ART!=='object'||!IW_ART.on)return;let any=0;const cube=htUnit('cube'),ruin=spaRuin(H),X=H._spa||(H._spa={});
  for(const D of P.doors){if(spkKind(D)!=='weld'||!D.gate)continue;const g=H.gates[D.gate];if(!g||!g.open)continue;if(!any){any=1;G.disable(G.BLEND);G.depthMask(true)}
    // seen shut a moment ago: it falls now; never seen shut: it fell before you came
    if(X[D.gate]===-1)X[D.gate]=t;const t0=X[D.gate],u=t0>0?t-t0:99,ns=D.ax==='n'||D.ax==='s',y=D.y||0,A=D.A,toP=A?(ns?Math.sign((A.z0+A.z1)/2-D.z):Math.sign((A.x0+A.x1)/2-D.x))||1:1,sw=(D.w||2.4)/2.4,M=spaMesh(ruin?'cutr':'cut');
    for(const a of[0,Math.PI]){qMul(H.q,qAxis(0,1,0,(ns?0:Math.PI/2)+a,_spq),_spq2);rel(D.x,y,D.z,_spq2,sw,1,1);drawMesh(M,MM,SPA.dt)}
    // the cut edge, hot and cooling
    if(u<SPA.cool){const f=1-u/SPA.cool,k=f*f;_spc[0]=.2+.5*k;_spc[1]=.1+.14*k;_spc[2]=.07;_spe[0]=.7*k;_spe[1]=.2*k;_spe[2]=.02*k;
      for(const s of[-1,1]){if(ns)rel(D.x+s*.985*sw,y+1.33,D.z,H.q,.02,2.14,.1);else rel(D.x,y+1.33,D.z+s*.985*sw,H.q,.1,2.14,.02);drawMesh(cube,MM,_spc,_spe)}
      if(ns)rel(D.x,y+2.385,D.z,H.q,1.96*sw,.02,.1);else rel(D.x,y+2.385,D.z,H.q,.1,.02,1.96*sw);drawMesh(cube,MM,_spc,_spe)}
    // the plate: tips out about its lower edge, settles on the deck
    {const k=Math.min(1,u/SPA.fall),fall=k*k,bounce=k<1?0:(u-SPA.fall<.25?.05*Math.sin((u-SPA.fall)/.25*Math.PI):0),yaw=ns?(toP>0?0:Math.PI):(toP>0?Math.PI/2:-Math.PI/2),off=.16+.2*fall;
      qAxis(0,1,0,yaw+.07*fall,_spq);qMul(_spq,qAxis(1,0,0,(Math.PI/2)*fall-bounce,_spq3),_spq);qMul(H.q,_spq,_spq2);
      rel(D.x+(ns?0:toP*off),y+.25-.19*fall,D.z+(ns?toP*off:0),_spq2,sw,1,1);drawMesh(spaMesh(ruin?'plugr':'plug'),MM,SPA.dt);
      if(u<.6&&typeof iwFxSparks==='function')iwFxSparks(H,rel,D.x+(ns?0:toP*.3),y+1.2,D.z+(ns?toP*.3:0),u,7)}}}
for(const DF of[BD_SHIP.def,BD_WRK.def]){const o=DF.live;if(typeof o!=='function')continue;DF.live=function(H,rel,t){const r=o.apply(this,arguments);try{spaOpenLive(H,rel,t)}catch(e){lrErr(e)}return r}}
// ---- the room behind it, built with the rooms: side walls only, nothing deeper than 0.45 m (the back wall's fittings are flat)
function spaDress(P,g,glow){const S0=P.S,B0=GB.prototype.box0||GB.prototype.box,ruin=!!(P.wk&&P.wk.ruin);if((P.lay&&P.lay.brood)||(P.wk&&P.wk.brood))return;
  for(const id in P.rooms){if(!/^stow\d/.test(id))continue;const R=P.rooms[id],D=(P.doors||[]).find(d=>d.L&&d.L.b===id);if(!R||!D)continue;
    const rn=cvBrRng(prHash('spa'+(P.seed||1)+id+((P.wk&&P.wk.seed)||0))),ns=D.ax==='n'||D.ax==='s',cx=(R.x0+R.x1)/2,cz=(R.z0+R.z1)/2,y=R.y||0,h=R.h||3,
      // u runs from the door's wall into the room, w across it (0 at the middle)
      ux=ns?0:(cx>D.x?1:-1),uz=ns?(cz>D.z?1:-1):0,dep=ns?R.z1-R.z0:R.x1-R.x0,wid=ns?R.x1-R.x0:R.z1-R.z0,ox=ns?cx:(ux>0?R.x0:R.x1),oz=ns?(uz>0?R.z0:R.z1):cz,wx=ns?1:0,wz=ns?0:1,
      qU=a=>qAxis(ux,0,uz,a,q0()),qW=a=>qAxis(wx,0,wz,a,q0()),qY=a=>qAxis(0,1,0,a,q0()),v=(c,a)=>scaleC(c,1-(a||.1)+rn()*(a||.1)*2),
      pb=(u,yy,w,su,sy,sw,c,em,q)=>{B0.call(g.set(ox+ux*u+wx*w,y+yy,oz+uz*u+wz*w,q),ns?sw:su,sy,ns?su:sw,c,em)},
      cy=(u,yy,w,r1,r2,hh,n,c,em,q)=>{g.set(ox+ux*u+wx*w,y+yy,oz+uz*u+wz*w,q).cyl(r1,r2,hh,n,c,em)},hw=wid/2,u0=.35,u1=dep-.3,Ls=u1-u0;
    if(ruin){const ST=S0.wall,LT=scaleC(ST,1.22),DK=scaleC(ST,.55),gc=WKART.glyph[((P.wk&&P.wk.seed)||0)%3];
      for(const s of[-1,1]){const wv=d=>s*(hw-d),n=3,bay=Ls/n;
        // a bench of stone along the wall, pilasters, a lintel: three niches
        pb((u0+u1)/2,.36,wv(.22),Ls,.72,.44,v(scaleC(ST,.9)));pb((u0+u1)/2,.75,wv(.23),Ls+.06,.07,.47,v(LT));pb((u0+u1)/2,2.3,wv(.18),Ls,.3,.36,v(scaleC(ST,.95)));pb((u0+u1)/2,2.5,wv(.2),Ls+.1,.1,.42,v(LT));
        for(let i=0;i<=n;i++){const u=u0+i*bay;pb(u,1.5,wv(.17),.3,1.5,.34,v(LT));pb(u,.86,wv(.19),.38,.16,.4,v(scaleC(ST,.85)));pb(u,2.1,wv(.19),.38,.12,.4,v(scaleC(ST,.85)))}
        for(let i=0;i<n;i++){const uc=u0+(i+.5)*bay,lit=rn()<.65;pb(uc,1.5,wv(.03),bay-.3,1.4,.05,DK);
          // the lintel's marks over each niche
          for(let c=0;c<3;c++){if(rn()<.2)continue;const hz=(c+i)%2===0;pb(uc-.25+c*.25,2.3,wv(.365),hz?.16:.05,hz?.05:.16,.012,gc,lit?.6:.1)}
          // what was put away: urns, tablets, an idol
          const kind=Math.floor(rn()*4);
          if(kind===0){cy(uc-.2,1.02,wv(.24),.1,.16,.36,7,v([.42,.3,.2]));cy(uc-.2,1.23,wv(.24),.16,.08,.06,7,[.3,.2,.14]);cy(uc+.2,.95,wv(.2),.08,.12,.24,7,v([.36,.34,.3]));if(rn()<.6)cy(uc+.02,.86,wv(.34),.07,.1,.2,7,v([.42,.3,.2]),0,qU(Math.PI/2))}
          else if(kind===1){for(let j=0;j<4;j++)pb(uc-.1+rn()*.06,.81+j*.05,wv(.24),.34,.045,.26,v(scaleC(ST,.7+j*.12)),0,qY((rn()-.5)*.4));pb(uc+.28,.98,wv(.1),.05,.4,.28,v(LT),0,qU(s*.2));for(let c=0;c<3;c++)pb(uc+.28,.9+c*.1,wv(.13)-s*.03,.012,.03,.16,gc,.4)}
          else if(kind===2){pb(uc,.83,wv(.24),.3,.1,.3,DK);cy(uc,1.06,wv(.24),.1,0,.3,4,gc,.55);cy(uc,.9,wv(.24),0,.1,.12,4,gc,.55);glow.push([ox+ux*uc+wx*wv(.6),y+1.2,oz+uz*uc+wz*wv(.6),gc,.14,1.8])}
          else{cy(uc-.15,.9,wv(.22),.14,.18,.24,8,v([.3,.32,.3]));cy(uc+.2,.84,wv(.3),.1,.13,.12,8,v([.42,.3,.2]));for(let j=0;j<3;j++)pb(uc+.1+rn()*.2,.8,wv(.12+rn()*.2),.08+rn()*.08,.03,.06+rn()*.08,v([.42,.3,.2]),0,qY(rn()*3))}}
        // fallen stone at the bench's foot
        for(let j=0;j<3;j++)pb(u0+.3+rn()*(Ls-.6),.07,wv(.5+rn()*.08),.14+rn()*.2,.1+rn()*.06,.12+rn()*.1,v(LT),0,qY(rn()*3))}
      // the back wall: a carved slab, its ring alight
      pb(dep-.06,1.45,0,.1,2.3,1.7,DK);pb(dep-.09,2.66,0,.16,.14,1.9,v(LT));pb(dep-.09,.2,0,.16,.2,1.9,v(LT));for(const s of[-1,1])pb(dep-.09,1.45,s*.92,.16,2.4,.14,v(LT));
      g.set(ox+ux*(dep-.13)+wx*0,y+1.75,oz+uz*(dep-.13),ns?cvRx(Math.PI/2):qAxis(0,0,1,Math.PI/2,q0())).torus(.36,.026,14,3,gc,.85);pb(dep-.125,1.75,0,.012,.5,.045,gc,.85);for(const s of[-1,1])pb(dep-.125,1.75,s*.18,.012,.26,.045,gc,.6);
      for(let r=0;r<2;r++)for(let c=0;c<5;c++){if(rn()<.25)continue;const hz=(r+c)%2===0;pb(dep-.125,.95-r*.22,-.5+c*.25,.012,hz?.05:.16,hz?.16:.05,gc,rn()<.6?.55:.1)}
      glow.push([ox+ux*(dep-1),y+1.7,oz+uz*(dep-1),gc,.4,3.6]);g.T=null;continue}
    // ---- a derelict's stowage
    const MT=S0.metal,BK=[.07,.075,.09],sS=rn()<.5?1:-1,
      KIT=[[.3,.33,.24],[.24,.27,.25],[.45,.38,.26],[.2,.25,.34],[.36,.3,.22],[.3,.3,.32]],LBL=[[.75,.72,.6],[.9,.7,.1],[.7,.16,.12],[.3,.6,.8]];
    {const s=sS,wv=d=>s*(hw-d),YS=[.2,.82,1.44,2.06],nb=3,bay=Ls/nb,drop=1+Math.floor(rn()*2),dropBay=Math.floor(rn()*nb);
      // shelving: uprights, four shelves (one bay's has let go at one end), what is still on them
      for(let i=0;i<=nb;i++){const u=u0+i*bay;for(const d of[.04,.42])pb(u,1.14,wv(d),.045,2.28,.045,v(scaleC(MT,.55)));pb(u,2.24,wv(.23),.04,.04,.4,scaleC(MT,.5));pb(u,.05,wv(.23),.04,.04,.4,scaleC(MT,.5))}
      pb((u0+u1)/2,1.2,wv(.025),Ls,.04,.02,scaleC(MT,.45));pb((u0+u1)/2,1.2,wv(.03),Ls*.6,.03,.02,scaleC(MT,.45),0,qW(s*.5));
      for(let j=0;j<4;j++)for(let i=0;i<nb;i++){const uc=u0+(i+.5)*bay,yy=YS[j],bad=j===drop&&i===dropBay;
        if(bad){pb(uc,yy-.17,wv(.23),bay-.06,.03,.4,v(scaleC(MT,.7)),0,qW(-s*.32*(ux||uz)*(ns?-1:1)));continue}
        pb(uc,yy,wv(.23),bay-.05,.03,.4,v(scaleC(MT,.7)));pb(uc,yy-.03,wv(.425),bay-.05,.05,.02,scaleC(MT,.5));
        if(j===drop-1&&i===dropBay)continue;
        // boxes, cases, drums and canisters, some labelled, none past the shelf's lip
        let a=uc-bay/2+.1;const top=j<3?.52:.42;while(a<uc+bay/2-.22){const t2=rn(),bw=.2+rn()*.26,bh=Math.min(top,.16+rn()*.34),bd=.22+rn()*.14,c=v(KIT[Math.floor(rn()*KIT.length)],.12);if(a+bw>uc+bay/2-.06)break;if(rn()<.16){a+=bw*.7;continue}
          if(t2<.2){const r=Math.min(.13,bw/2);cy(a+r,yy+.015+bh/2,wv(.24),r,r,bh,9,v([.2,.25,.34],.15));cy(a+r,yy+.015+bh+.012,wv(.24),r*.5,r*.4,.03,6,BK);a+=r*2+.04}
          else if(t2<.3){const r=.07;for(let q=0;q<2;q++){cy(a+r+q*.16,yy+.015+.17,wv(.2+q*.05),r,r,.34,8,v([.55,.15,.1],.12));cy(a+r+q*.16,yy+.015+.36,wv(.2+q*.05),.03,.02,.05,6,[.5,.5,.52])}a+=.36}
          else{pb(a+bw/2,yy+.015+bh/2,wv(.05+bd/2+rn()*.04),bw,bh,bd,c,0,qY((rn()-.5)*.14));if(rn()<.7)pb(a+bw/2,yy+.015+bh*.55,wv(.05+bd+.045),bw*.5,Math.min(.1,bh*.4),.012,LBL[Math.floor(rn()*LBL.length)],.12);if(rn()<.4)pb(a+bw/2,yy+.015+bh+.006,wv(.05+bd/2),bw*.2,.012,bd+.02,BK);a+=bw+.03+rn()*.05}}
        if(rn()<.3)for(let q=0;q<3;q++)pb(uc-bay/2+.2+q*(bay-.4)/2,yy+.28,wv(.43),.025,.54,.012,[.8,.42,.1])}
      // what slid off the shelf that let go
      {const uc=u0+(dropBay+.5)*bay;pb(uc-.2,.1,wv(.5),.3,.2,.24,v(KIT[2]),0,qY(.5));pb(uc+.25,.07,wv(.52),.2,.14,.16,v(KIT[0]),0,qY(-.3));cy(uc+.1,.07,wv(.3),.07,.07,.3,8,v([.55,.15,.1]),0,qW(Math.PI/2))}}
    {const s=-sS,wv=d=>s*(hw-d),n=Math.max(2,Math.floor(Ls/.72)),lw=Ls/n,ajar=Math.floor(rn()*n),gone=(ajar+1+Math.floor(rn()*(n-1)))%n,LK=scaleC(MT,.62);
      // lockers: a plinth, the carcase, a door each (one ajar, one gone and its locker rifled), kit left on top
      pb((u0+u1)/2,.05,wv(.22),Ls,.1,.4,BK);pb((u0+u1)/2,2.07,wv(.22),Ls+.02,.04,.45,scaleC(LK,.8));pb((u0+u1)/2,1.08,wv(.02),Ls,1.96,.03,scaleC(LK,.5));
      for(let i=0;i<=n;i++)pb(u0+i*lw,1.08,wv(.22),.03,1.96,.42,scaleC(LK,.75));
      for(let i=0;i<n;i++){const uc=u0+(i+.5)*lw,c=v(LK,.08),front=wv(.44);pb(uc,1.08,wv(.06),lw-.03,1.94,.04,[.04,.04,.045]);
        if(i===gone){pb(uc,1.3,wv(.22),lw-.04,.025,.38,scaleC(LK,.6));pb(uc-.05,.24,wv(.24),.3,.26,.26,v(KIT[2]),0,qY(.3));pb(uc,1.39,wv(.22),.2,.14,.2,v(KIT[3]));pb(uc+.06,1.7,wv(.1),.03,.36,.03,[.6,.58,.5]);continue}
        const hs=(ux||uz)*(ns?-1:1),a=i===ajar?-s*hs*(.5+rn()*.5):0,hu=uc-(lw/2-.02);
        // (its hinge at one edge: an open door swings into the room about it)
        {const q=qY(a),dx=(lw-.05)/2,cu=hu+Math.cos(a)*dx,cw=front-s*Math.abs(Math.sin(a))*dx;pb(cu,1.08,cw,lw-.05,1.9,.025,c,0,q);
          if(!a){for(let j=0;j<4;j++)pb(uc,1.78-j*.05,front-s*.016,lw*.55,.018,.008,BK);pb(uc,1.5,front-s*.016,.16,.07,.008,LBL[i%2?0:1],.1);pb(uc+lw*.3,1.1,front-s*.03,.03,.14,.03,[.5,.5,.52]);for(let j=0;j<3;j++)pb(uc,.36-j*.05,front-s*.016,lw*.55,.018,.008,BK);
            if(rn()<.35)pb(uc-.05,.9,front-s*.016,.2+rn()*.14,.012,.006,[.5,.5,.53],0,qU(s*(rn()-.5)));if(rn()<.3)pb(uc,.7+rn()*.3,front-s*.015,.22,.2,.005,[.05,.045,.04])}
          else{pb(uc,.8,wv(.22),lw-.04,.025,.38,scaleC(LK,.6));pb(uc,.92,wv(.22),.22,.2,.24,v(KIT[0]));pb(uc,1.5,wv(.22),lw-.04,.025,.38,scaleC(LK,.6))}}
        if(rn()<.6){const bw=.24+rn()*.2,bh=.14+rn()*.2;pb(uc,2.09+bh/2,wv(.24),bw,bh,.3,v(KIT[Math.floor(rn()*KIT.length)],.12),0,qY((rn()-.5)*.3))}else if(rn()<.5)cy(uc,2.17,wv(.24),.08,.08,lw*.8,8,v([.3,.3,.22]),0,ns?qAxis(1,0,0,Math.PI/2,q0()):qAxis(0,0,1,Math.PI/2,q0()))}
      // the door that came off, flat on the deck by the lockers
      {const uc=u0+(gone+.5)*lw;pb(uc+.1,.025,wv(.5)-s*.38,lw-.05,.03,1.5,v(LK,.08),0,qY(.18));pb(uc+.1,.045,wv(.5)-s*.38,lw*.5,.012,.3,BK,0,qY(.18))}}
    // the back wall: a tool board, a caged work light on its bracket with its lead down to the deck
    {const ub=dep,TB=[.1,.105,.12];pb(ub-.03,1.3,0,.04,.9,1.7,TB);pb(ub-.035,1.3,0,.05,.96,.04,scaleC(MT,.5));for(const s of[-1,1])pb(ub-.035,1.3,s*.86,.05,.96,.04,scaleC(MT,.5));
      for(let i=0;i<6;i++){const w=-.7+i*.28,l=.2+rn()*.4;if(rn()<.25){pb(ub-.055,1.6-l/2,w,.012,l,.07,[.16,.17,.2]);continue}pb(ub-.06,1.62-l/2,w,.02,l,.045,v([.5,.5,.53]),0,qU((rn()-.5)*.25*(ns?1:1)));pb(ub-.06,1.64,w,.02,.07,.1,v([.5,.5,.53]))}
      for(let i=0;i<3;i++)pb(ub-.06,1,-.5+i*.5,.03,.05,.3+rn()*.1,[[.9,.7,.1],[.7,.16,.12],[.3,.3,.32]][i]);pb(ub-.02,.45,0,.02,.3,1.2,[.86,.62,.08],.06);for(let i=0;i<6;i++)pb(ub-.025,.45,-.5+i*.2,.022,.3,.08,[.05,.05,.055],0,qU(.55));
      const LC=[1,.74,.42],lw0=(rn()-.5)*.8;pb(ub-.07,2.52,lw0,.14,.05,.1,BK);pb(ub-.16,2.44,lw0,.14,.16,.34,[.9,.68,.4],1);pb(ub-.16,2.44,lw0,.17,.19,.05,BK);for(const s of[-1,1]){pb(ub-.16,2.44,lw0+s*.17,.18,.2,.025,BK);pb(ub-.16,2.44+s*.09,lw0,.17,.02,.36,BK)}
      for(let j=0;j<4;j++)pb(ub-.02,2.3-j*.55,lw0+.3+j*.05+(j%2)*.03,.02,.58,.022,BK,0,qU((j%2?-.12:.12)));
      glow.push([ox+ux*(ub-.9)+wx*lw0,y+2.15,oz+uz*(ub-.9)+wz*lw0,LC,.5,4.2])}
    g.T=null}
  g.T=null}
{const o=iwBuild;iwBuild=function(P){try{if(typeof IW_ART==='object'&&IW_ART.on&&P&&P.rooms&&!P._spaX&&Object.keys(P.rooms).some(id=>/^stow\d/.test(id))){P._spaX=1;const e0=P.extra;P.extra=function(g,gl,glow,fires,K){if(e0)e0.apply(this,arguments);try{spaDress(P,g,glow)}catch(e){lrErr(e)}}}}catch(e){}return o.apply(this,arguments)}}
