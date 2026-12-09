// ---- the rigs' looks: an ore platform on caisson legs (land or sea) and a gas platform under three lift bags
// Replaces prRigMesh by assignment. Origin at the rig's base, y up, drawn at scale 1.6.
prRigMesh=function(gas,fac){const key='prig2'+(gas?'g':'s')+fac;if(MESH[key])return MESH[key];
  const g=new GB(),H=[.4,.42,.46],D=[.2,.21,.24],L=[.56,.58,.61],K=[.11,.12,.14],Y=[.8,.6,.2],AM=[1,.78,.42],RD=[1,.22,.16],fc=rgb(sideCol(fac)||'#8c91a5'),PI=Math.PI;
  const yaw=a=>qAxis(0,1,0,a,q0());
  // a square beam between two points
  const beam=(p,q,w,col,em)=>{g.T=null;let dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;let ux=0,uy=1,uz=0;if(Math.abs(dy)>.9){ux=1;uy=0}
    let vx=dy*uz-dz*uy,vy=dz*ux-dx*uz,vz=dx*uy-dy*ux;const vl=Math.hypot(vx,vy,vz)||1;vx/=vl;vy/=vl;vz/=vl;ux=vy*dz-vz*dy;uy=vz*dx-vx*dz;uz=vx*dy-vy*dx;
    const h=w/2,C=[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],c=(o,a,b)=>[o[0]+(ux*a+vx*b)*h,o[1]+(uy*a+vy*b)*h,o[2]+(uz*a+vz*b)*h];
    for(const[a,b,a2,b2]of[[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1],[-1,1,1,1]])g.quad(c(p,a,b),c(p,a2,b2),c(q,a2,b2),c(q,a,b),col,em||0,C)};
  const lamp=(x,y,z,s,col)=>{g.set(x,y,z);g.box(s,s,s,col||AM,1)};
  // lit windows on the four walls of a box (w along x, d along z), n and m to a wall; every few are dark
  const wins=(cx,cy,cz,w,d,n,m,seed)=>{let k=seed||0;const one=(x,z,a)=>{k++;const on=(k*7)%5!==0;g.set(x,cy,z,yaw(a));g.box(2.2,1.7,.5,on?AM:K,on?.95:0)};
    for(let i=0;i<n;i++){const x=cx+(i-(n-1)/2)*(w/n);one(x,cz+d/2+.1,0);one(x,cz-d/2-.1,0)}for(let i=0;i<m;i++){const z=cz+(i-(m-1)/2)*(d/m);one(cx+w/2+.1,z,PI/2);one(cx-w/2-.1,z,PI/2)}};
  // lit windows round a drum
  const ringWins=(y,r,n,a0)=>{for(let i=0;i<n;i++){const a=(a0||0)+i/n*TAU,on=(i*7+3)%6!==0;g.set(Math.cos(a)*r,y,Math.sin(a)*r,yaw(PI/2-a));g.box(2.4,1.7,.6,on?AM:K,on?.95:0)}};
  // a landing pad: an octagon with a painted ring and edge lights
  const pad=(x,y,z,r)=>{g.set(x,y,z,yaw(PI/8));g.cyl(r,r,2,8,D,0);g.set(x,y+.6,z,yaw(PI/8));g.cyl(r-1.5,r-1.5,1,8,H,0);g.set(x,y+1.2,z);g.torus(r*.6,.5,16,4,Y,.35);g.set(x,y+1.2,z);g.box(r*.5,.3,1.6,Y,.35);
    for(let i=0;i<8;i++){const a=i/8*TAU;lamp(x+Math.cos(a)*(r-.8),y+1.3,z+Math.sin(a)*(r-.8),1.2,i%2?AM:fc)}};
  if(!gas){
    // four caisson legs on footings (pontoons at sea), braced
    const E=32,C4=[[E,E],[E,-E],[-E,-E],[-E,E]];
    for(let i=0;i<4;i++){const[x,z]=C4[i],[x2,z2]=C4[(i+1)%4];g.set(x,-1,z);g.cyl(6,6,42,12,H,0,false);g.set(x,-6,z);g.cyl(11,11,20,12,D,0);g.set(x,4.6,z);g.cyl(11.3,11.3,1.6,12,Y,0,false);g.set(x,14,z);g.cyl(7,7,2,12,L,0,false);
      beam([x,9,z],[x2,9,z2],3,L);beam([x,6,z],[x2,17,z2],1.8,H);beam([x,17,z],[x2,6,z2],1.8,H)}
    // the deck: a dark hull, the owner's band, a lighter plate and a guard rail
    g.set(0,20,0);g.box(80,4,80,D,0,1);g.set(0,20.4,0);g.box(80.8,1.4,80.8,fc,.18);g.set(0,22.2,0);g.box(77,.6,77,H,0);
    for(const[x,z,w,d]of[[0,39.4,80,1.2],[0,-39.4,80,1.2],[39.4,0,1.2,80],[-39.4,0,1.2,80]]){g.set(x,24,z);g.box(w,.7,d,L,0);g.set(x,23,z);g.box(w*.99,.3,d*.9,K,0)}
    for(const[x,z]of C4){beam([x*1.2,22,z*1.2],[x*1.2,33,z*1.2],1,L);lamp(x*1.2,33.6,z*1.2,2.2,AM)}
    // the derrick: a tapering lattice tower over the well, crown block, beacon and mast
    const dx=-10,dz=-8,y0=27,y1=102,b0=13,b1=3.6,NL=6,hw=t=>b0+(b1-b0)*t;
    g.set(dx,24.5,dz);g.box(30,4,30,H,0,1);g.set(dx,26.8,dz);g.box(31,.8,31,Y,0);wins(dx,24.6,dz,30,30,5,5,2);
    for(const[sx,sz]of[[1,1],[1,-1],[-1,-1],[-1,1]])beam([dx+sx*b0,y0,dz+sz*b0],[dx+sx*b1,y1,dz+sz*b1],2.2,Y);
    for(let i=0;i<NL;i++){const t0=i/NL,t1=(i+1)/NL,ya=y0+(y1-y0)*t0,yb=y0+(y1-y0)*t1,wa=hw(t0),wb=hw(t1);
      for(let s=0;s<4;s++){const[ax,az]=[[1,1],[1,-1],[-1,-1],[-1,1]][s],[bx,bz]=[[1,-1],[-1,-1],[-1,1],[1,1]][s];
        beam([dx+ax*wb,yb,dz+az*wb],[dx+bx*wb,yb,dz+bz*wb],1.3,Y);
        if((i+s)%2)beam([dx+ax*wa,ya,dz+az*wa],[dx+bx*wb,yb,dz+bz*wb],1,L);else beam([dx+bx*wa,ya,dz+bz*wa],[dx+ax*wb,yb,dz+az*wb],1,L)}}
    g.set(dx,y1+2,dz);g.box(11,4,11,D,0);g.set(dx,y1+4.6,dz);g.box(12,1,12,fc,.2);lamp(dx,y1+7,dz,4.5,AM);beam([dx,y1+9,dz],[dx,y1+22,dz],1,L);lamp(dx,y1+23,dz,2.4,RD);
    for(const[sx,sz]of[[1,1],[-1,-1]])lamp(dx+sx*hw(.5),y0+(y1-y0)*.5,dz+sz*hw(.5),1.8,RD);
    // the drill string through the deck, its travelling block and the conductor below
    g.set(dx,42,dz);g.cyl(1.5,1.5,120,8,K,0,false);g.set(dx,70,dz);g.box(5,7,5,fc,.2);g.set(dx,76,dz);g.box(3,5,3,D,0);g.set(dx,4,dz);g.cyl(4.5,4.5,30,10,D,0,false);g.set(dx,-9,dz);g.cyl(7,7,6,10,H,0);
    beam([dx-2,y1,dz],[dx-2,76,dz],.5,K);beam([dx+2,y1,dz],[dx+2,76,dz],.5,K);
    // quarters: two storeys of lit windows, a dish and an aerial
    const qx=22,qz=-22;g.set(qx,28.5,qz);g.box(28,12,26,L,0,1);g.set(qx,38.5,qz+3);g.box(20,8,16,H,0,1);g.set(qx,42.8,qz+3);g.box(21,.6,17,D,0);g.set(qx,34.8,qz);g.box(28.6,.6,26.6,D,0);
    wins(qx,26.5,qz,28,26,6,5,0);wins(qx,31,qz,28,26,6,5,3);wins(qx,39,qz+3,20,16,5,3,1);
    g.set(qx+6,45,qz+6);g.cyl(1.2,4.5,3,10,L,0);beam([qx-7,43,qz-2],[qx-7,58,qz-2],.7,L);lamp(qx-7,58.6,qz-2,1.6,RD);g.set(qx-12,36,qz-10);g.box(3,3,4,fc,.25);
    // two ore silos with the owner's bands, and the conveyor that feeds them
    for(const[x,z]of[[-25,25],[-6,27]]){g.set(x,35.5,z);g.cyl(8.5,8.5,26,14,L,0);g.set(x,51,z);g.cyl(8.5,2.5,5,14,H,0);g.set(x,43,z);g.cyl(8.8,8.8,3,14,fc,.2,false);g.set(x,25,z);g.cyl(9.2,9.2,1.6,14,D,0,false);lamp(x,54.6,z,1.8,AM)}
    beam([-25,53,25],[-6,53,27],2,Y);beam([dx-2,31,dz+12],[-15,54,24],3,Y);beam([dx-2,31,dz+12],[-15,54,24],3.6,K);beam([-13,23,10],[-13,43,10],1.4,H);beam([-13,43,10],[-9,43,8],1.4,H);
    // a pedestal crane
    const kx=30,kz=27;g.set(kx,29,kz);g.cyl(3,3,14,10,H,0);g.set(kx,38.5,kz,yaw(-.7));g.box(8,5,6,Y,0);g.set(kx+3,39,kz+2.6,yaw(-.7));g.box(2.4,1.8,.6,AM,.9);
    beam([kx,40,kz],[kx+22,62,kz+17],2,Y);beam([kx-3,42,kz-2],[kx+22,62,kz+17],.6,K);beam([kx+22,62,kz+17],[kx+22,37,kz+17],.5,K);g.set(kx+22,36,kz+17);g.box(2.4,2.4,2.4,Y,0);lamp(kx+22,63.4,kz+17,1.6,RD);
    // a sphere tank and a pipe rack along the edge
    g.set(8,29.5,31);g.sphere(6.5,6,10,L,0);g.set(8,23.5,31);g.cyl(4,5,2,8,D,0);g.set(8,29.5,31);g.torus(6.6,.5,12,4,fc,.2);
    const PC=[L,fc,Y];for(let i=0;i<3;i++){beam([-37,23.6+i*1.6,-36],[4,23.6+i*1.6,-36],1.2,PC[i],i===1?.15:0)}for(const x of[-34,-20,-6,3])beam([x,22,-36],[x,29,-36],.9,D);
    // a vent boom off the far corner with a burning tip
    beam([-38,23,-38],[-66,50,-66],1.8,L);beam([-38,23,-30],[-56,40,-56],.8,H);beam([-30,23,-38],[-56,40,-56],.8,H);g.set(-66.6,52,-66.6);g.cyl(1.2,2.2,4,8,[1,.55,.2],1);
    // the landing pad out over the side
    pad(58,21.5,6,18);beam([40,19,-6],[58,20.5,6],2.4,H);beam([40,19,18],[58,20.5,6],2.4,H);beam([38,8,6],[60,20,6],1.6,L);
  }else{
    // the deck: a dark hull ring with lit ports, the owner's band, the working deck above
    g.set(0,0,0);g.cyl(46,46,6,24,D,0);g.set(0,2.2,0);g.cyl(46.5,46.5,1.2,24,fc,.2,false);g.set(0,5,0);g.cyl(41,39,4,24,H,0);g.set(0,7.2,0);g.torus(39,.5,24,4,L,0);ringWins(-.6,46.2,30,0);
    // the keel: a tapering pump house the hose hangs from
    g.set(0,-11,0);g.cyl(16,42,16,20,D,0);g.set(0,-24,0);g.cyl(11,15,10,14,H,0);g.set(0,-20,0);g.cyl(15.6,15.6,1.4,14,Y,0,false);ringWins(-25,13.4,10,.2);
    for(let i=0;i<6;i++){const a=i/6*TAU+.26;lamp(Math.cos(a)*30,-9.4,Math.sin(a)*30,2,i%2?AM:fc)}
    // the processing tower: a windowed drum, a neck, a control cab with a lit band, the mast
    g.set(0,18,0);g.cyl(14,13,22,16,L,0);ringWins(14,14,14,.1);ringWins(22,13.4,14,.3);g.set(0,29.6,0);g.cyl(14.5,14.5,1.2,16,D,0);g.set(0,34,0);g.cyl(8,8,8,12,H,0);
    g.set(0,40.5,0);g.cyl(10,12,5,16,D,0);g.set(0,40.5,0);g.cyl(11.2,11.2,2,16,AM,.95,false);g.set(0,44,0);g.cyl(12,6,2.4,16,H,0);g.set(0,45.6,0);g.cyl(6.4,6.4,1,16,fc,.25);
    lamp(0,48,0,4,AM);beam([0,48,0],[0,72,0],1.1,L);lamp(0,73,0,2.6,RD);beam([-4,45,3],[-4,58,3],.6,L);g.set(4,48,-3);g.cyl(1,3.6,2.6,10,L,0);
    // three lift bags on outrigger arms, each gored, banded in the owner's colour, slung from a load ring
    const R=52,BY=54,RX=22,RY=.8,NM=14,NL=8,LB=[.74,.75,.76];
    for(let i=0;i<3;i++){const a=i/3*TAU,cx=Math.cos(a)*R,cz=Math.sin(a)*R,P=(t,p)=>[Math.sin(t)*Math.cos(p)*RX,Math.cos(t)*RX,Math.sin(t)*Math.sin(p)*RX];
      g.set(cx,BY,cz,null,1,RY,1);for(let j=0;j<NM;j++){const p1=j/NM*TAU,p2=(j+1)/NM*TAU,col=scaleC(LB,j%2?1:.86);for(let k=0;k<NL;k++){const t1=k/NL*PI,t2=(k+1)/NL*PI;g.quad(P(t1,p1),P(t1,p2),P(t2,p2),P(t2,p1),col,0,[0,0,0])}}
      g.set(cx,BY,cz);g.torus(RX+.2,1.5,NM,5,fc,.22);g.set(cx,BY+RX*RY,cz);g.cyl(5,3,1.6,10,D,0);lamp(cx,BY+RX*RY+1.8,cz,2.2,RD);
      g.set(cx,BY-RX*RY-1,cz);g.cyl(7,5,3,10,D,0);g.set(cx,12,cz);g.cyl(5,6,4,10,H,0);g.set(cx,BY-RX*RY-12,cz);g.cyl(1.6,1.6,BY-RX*RY-12-14+8,8,H,0,false);lamp(cx,15,cz,2,AM);
      beam([Math.cos(a)*30,6,Math.sin(a)*30],[cx,11,cz],4.5,H);beam([Math.cos(a)*38,-3,Math.sin(a)*38],[cx,10,cz],2,L);
      for(let j=0;j<4;j++){const b=a+j/4*TAU+PI/4,ex=Math.cos(b)*RX*.92,ez=Math.sin(b)*RX*.92;beam([cx+ex,BY-RX*RY*.38,cz+ez],[cx+Math.cos(b)*5,13,cz+Math.sin(b)*5],.6,K)}
      for(const s of[-1,1]){const b=a+s*.62;beam([cx+Math.cos(a+s*1.9)*RX*.9,BY-RX*RY*.4,cz+Math.sin(a+s*1.9)*RX*.9],[Math.cos(b)*40,7,Math.sin(b)*40],.6,K)}}
    // storage spheres on the deck between the arms
    for(let i=0;i<3;i++){const a=i/3*TAU+PI/3+(i===1?.0:0),x=Math.cos(a)*27,z=Math.sin(a)*27;g.set(x,14,z);g.sphere(7.5,6,10,L,0);g.set(x,14,z);g.torus(7.6,.6,12,4,fc,.2);g.set(x,7.6,z);g.cyl(4,5.5,2,8,D,0);beam([x*.9,20,z*.9],[x*.45,26,z*.45],1.2,Y)}
    // two ducted station-keeping rotors, and the landing pad on the third side
    for(const a of[PI/3,-PI/3]){const x=Math.cos(a)*58,z=Math.sin(a)*58;beam([Math.cos(a)*44,0,Math.sin(a)*44],[Math.cos(a)*49,0,Math.sin(a)*49],3,H);g.set(x,0,z);g.torus(9.5,1.8,16,6,Y,0,1);g.set(x,0,z);g.cyl(2.2,2.2,5,8,D,0);
      for(let k=0;k<3;k++){g.set(x,0,z,yaw(k/3*PI+a));g.box(18,.5,2.2,K,0)}lamp(x+Math.cos(a)*11.6,0,z+Math.sin(a)*11.6,1.6,a>0?[.3,1,.45]:RD)}
    pad(-62,2,0,17);beam([-44,0,-8],[-62,1,0],2.6,H);beam([-44,0,8],[-62,1,0],2.6,H);beam([-36,-8,0],[-64,0,0],1.6,L);
    // the intake hose: a long sagging line of sections with collars and lamps, down to the bell in the clouds
    const HP=t=>[15*t*t+2.5*Math.sin(t*5),-29-292*t,7*Math.sin(t*2.6)],NS=10;g.set(0,-30,0);g.cyl(5,7,4,10,Y,0);
    for(let i=0;i<NS;i++){const p=HP(i/NS),q=HP((i+1)/NS);beam(p,q,5.6,i%2?D:K);g.set(q[0],q[1],q[2]);g.cyl(4.6,4.6,3,8,i%2?Y:H,0);if(i%2===0){g.set(q[0],q[1]+2.2,q[2]);g.cyl(4.9,4.9,1.2,8,AM,1,false)}}
    const e=HP(1);g.set(e[0],e[1]-7,e[2]);g.cyl(15,5,12,12,Y,.1);g.set(e[0],e[1]-13.2,e[2]);g.cyl(13,13,.8,12,fc,1);g.set(e[0],e[1]-2,e[2]);g.torus(6,1,10,4,D,0)}
  return MESH[key]=g.upload()};
