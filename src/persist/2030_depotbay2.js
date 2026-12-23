//@src persist/2030_depotbay2.js
// ============================================================ A pilot's Depot has two docking bays outside too (Matt, 23 Dec 2026; persistent galaxy only)
// Matt: "Depots should probably start with two bays." Every player Depot model (six designs, three levels) carried one docking port.
// Each now has a second on another side of the hull, clear of every module (all at level 3), turret, ring and company sign. Where
// the hull is wide enough the bay sits on it; the others get a docking arm, a gantry with a walk tube out to a bay house: the standard
// level 1, the ring design at level 1, the spire, the truss at level 1, the disc (its modules stand all round the rim, so the bay
// house is beyond them) and the asteroid at level 2. The model pack is not touched: the arm is built as the model is copied (bmPart),
// and the port is added to the model's list (mdlPorts), so the bay, the dock prompt, the autopilot's way in, launches and traders
// all follow it (643_bays.js, 646_baydock.js).
//   name: [degrees round from +x, height, radius of the mouth, and for an arm the hull's radius there]
const DB2={by_depot1:[90,30,100,29],by_depot2:[270,-22.5,118.4],by_depot3:[270,-22.5,118.4],by_d2_depot1:[199,12,100,20],by_d2_depot2:[270,0,137.8],by_d2_depot3:[270,0,137.8],
  by_d3_depot1:[142.5,0,100,17],by_d3_depot2:[142.5,0,100,17],by_d3_depot3:[142.5,0,100,17],by_d4_depot1:[160,30,100,24],by_d4_depot2:[180,0,118.6],by_d4_depot3:[180,0,118.6],
  by_d5_depot1:[240,0,137,86],by_d5_depot2:[187,0,137,86],by_d5_depot3:[187,0,137,86],by_d6_depot1:[134,-25,75.7],by_d6_depot2:[155,-10,137,80],by_d6_depot3:[277.5,30,69]};
{const o=mdlPorts;mdlPorts=function(name){const P=o.apply(this,arguments),d=DB2[name];if(!d||!P||!P.length||P._db2)return P;
  const a=d[0]*Math.PI/180,Q=P.map(p=>p.slice());Q.push([Math.cos(a)*d[2],d[1],Math.sin(a)*d[2]]);Q._db2=1;PORTS[name]=Q;return Q}}
// the docking arm, in the base's own colours: along +z from the hull (z0) to the bay house's face (z1)
function db2Arm(g,name,fac,yaw,s,ox,oy,oz){const d=DB2[name],C=mdlPal(fac).c,k=s/BM.K.depot,[L,M,D,A]=C,a=Math.PI/2-d[0]*Math.PI/180+yaw,q=qAxis(0,1,0,a,q0()),sn=Math.sin(a),cs=Math.cos(a),z0=d[3]-4,z1=d[2]-1,zh=z1-15;
  const bx=(x,y,z,w,h,l,c,em)=>g.set(ox+(cs*x+sn*z)*k,oy+(d[1]+y)*k,oz+(-sn*x+cs*z)*k,q).box(w*k,h*k,l*k,c,em||0);
  // the gantry: a walk tube with lit ports, four longerons and frames
  const len=zh-z0,zm=(zh+z0)/2,n=Math.max(3,Math.round(len/9));bx(0,0,zm,5,4.6,len,L);bx(0,2.6,zm,2.2,.9,len,M);bx(0,-2.7,zm,3,.9,len,D);
  for(const x of[-5.4,5.4])for(const y of[-4,4])bx(x,y,zm,.9,.9,len,M);
  for(let i=0;i<=n;i++){const z=z0+len*i/n;for(const x of[-5.4,5.4])bx(x,0,z,.7,8,.7,D);for(const y of[-4,4])bx(0,y,z,10.8,.7,.7,D);bx(0,0,z,5.7,5.3,1.1,i%3===1?A:M);
    if(i<n)for(const x of[-2.53,2.53])bx(x,.5,z+len/n/2,.12,.8,len/n*.45,[1,.86,.6],.9)}
  // the bay house: a stepped block behind the mouth, a control cab over it, light bars and an apron
  bx(0,0,zh+7,50,25,14,L);bx(0,0,zh-.8,34,18,3,M);for(const x of[-25.6,25.6]){bx(x,0,zh+7,1.6,17,11,M);bx(x*1.045,0,zh+7,.4,1,9,A)}bx(0,13.4,zh+6,24,2,10,M);bx(0,15.8,zh+8,9,3,6,L);bx(0,16.2,zh+11.1,7.6,1,.2,[.7,.92,1],.9);
  bx(0,-13.2,zh+7.5,40,1.6,13,D);bx(0,18.8,zh+7,.3,4,.3,D);bx(0,21,zh+7,.7,.7,.7,A,.8);g.T=null}
{const o=bmPart;bmPart=function(g,name,fac,yaw,s,ox,oy,oz){const r=o.apply(this,arguments),d=DB2[name];if(d&&d[3]&&MDL.i[name])try{db2Arm(g,name,fac,yaw,s,ox,oy,oz)}catch(e){if(!DB2.err){DB2.err=1;console.error(e)}}return r}}
