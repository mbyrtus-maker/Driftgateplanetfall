//@src persist/1403_cvbrgun.js
// ============================================================ the corvette's gunner stations, rebuilt (graphics, 13 Dec 2026; persistent galaxy only)
// Matt, of the Weapons Bay gunner's seat on his corvette's bridge: "that pic is hideous". The slabs he saw were his own hull
// standing in the room (fixed in 1400_cvfhmesh.js); the station under them was a chair in front of one flat desk. Each
// gunner's station (spine, port, starboard; Weapons Bay, Payload Bay, or a dark one at an empty or uncrewed socket) is now a
// wrap-round fire-control position at a person's scale: the seat on deck rails with a headrest and a footrest, a centre
// pedestal with a keyboard and twin firing grips, the module's sighting screen under a lit hood with an optical sight, and a
// wing console either side, turned in to the gunner, each with its own small display and switches. Lit trim runs along the
// hood, the desk and the deck. Each line keeps its style: Halcyon rounded with ring lights, Varkesh behind armour slabs,
// Ostrova with crystal finials, Freehold with rails, rivets and a stencil band, the Brigand out of mismatched salvage. The
// Matron's grown station is left as it was. The stations stand where they stood (cvBrStations), and the overlay's label
// still sits over the sighting screen. The side stations' consoles are solid to walk round now (they were not before).
{const o=cvBrGunner;cvBrGunner=function(g,T,rn,x,z,yaw,wd,k){if(T.org)return o.apply(this,arguments);
  const col=cvBrModCol(k,T),on=k?1:0,hc=on?.95:.05,f=cvFr(g,[x,0,z],cvRy(yaw)),L=T.line,zc=(wd+.62)/2,dp=wd-.62,PI=Math.PI,pr=L==='pirate',KEY=[.3,.33,.38];
  const body=c=>pr?scaleC(T.mix[rn()*T.mix.length|0],.85+rn()*.3):c;
  // the seat: on rails, with a headrest and a footrest
  cvBrChair(f,T,rn);f(0,1.0,-.345).box(.07,.2,.04,T.MT);f(0,1.14,-.36,cvRx(-.1)).box(.3,.2,.08,T.LE);f(0,1.14,-.315,cvRx(-.1)).box(.22,.13,.02,scaleC(T.LE,1.15));
  for(const s of[-1,1]){f(s*.2,.018,.3).box(.05,.036,.95,T.MT);for(let i=0;i<4;i++)f(s*.2,.04,-.05+i*.24).box(.07,.012,.03,T.DK)}
  f(0,.17,.5,cvRx(.55)).box(.66,.03,.24,T.DK);for(let i=0;i<3;i++)f(0,.19+i*.035,.53-i*.05,cvRx(.55)).box(.58,.012,.02,T.MT);
  // the centre pedestal: a kick recess with a toe light, vented knee panels
  f(0,.4,zc).box(1.04,.8,dp,body(T.MD));f(0,.13,.612).box(.84,.26,.02,T.DK);f(0,.275,.606).box(.74,.02,.012,T.AC,.7);f(0,.82,zc).box(1.1,.05,dp+.04,T.TR);
  for(const s of[-1,1]){f(s*.36,.53,.608).box(.22,.36,.016,T.TR);for(let i=0;i<4;i++)f(s*.36,.42+i*.07,.598).box(.16,.022,.012,T.DK)}
  f(0,.56,.606).box(.3,.2,.014,T.SC,.1);f(0,.6,.598).box(.2,.03,.012,col,hc);f(-.06,.53,.598).box(.08,.025,.012,T.GR,on?.9:.05);
  // the keyboard desk and the firing grips
  const d=f.sub(0,.86,.6,cvRx(-.3));d(0,0,0).box(1.06,.05,.44,T.TR);d(0,.03,.02).box(.94,.012,.3,T.SC,.1);
  for(let r=0;r<2;r++)for(let i=0;i<6;i++){const h=(r*6+i)%5===0,a=(i+r)%4===1;d(-.4+i*.16,.042,-.04+r*.13).box(.11,.012,.08,h?col:a?T.AM:KEY,h?hc:a?.7:.25)}
  d(0,.03,-.2).box(1.02,.02,.03,col,hc);
  f(0,.93,.47,cvRx(-.5)).box(.06,.2,.06,T.MT);f(0,1.0,.42).box(.44,.035,.035,T.DK);
  // (21 Dec 2026, 1940_controlgrips.js) the grips are round and a hand's size, so the AI gunner's fingers close round them: a
  // collar at the foot, the trigger on the far side under the forefinger, the lit button on top under the thumb
  for(const s of[-1,1]){f(s*.2,1.07,.42,cvRx(-.15)).cyl(.018,.018,.17,8,T.DK);f(s*.2,1.0,.4305,cvRx(-.15)).cyl(.027,.022,.024,8,T.MT);f(s*.2,1.152,.4077,cvRx(-.15)).cyl(.021,.021,.012,8,T.MT);
    f(s*.2,1.16,.405).box(.03,.014,.03,s>0?T.RD:col,s>0?.85:hc);f(s*.2,1.1,.438,cvRx(-.15)).box(.012,.04,.012,T.MT)}
  // the sighting screen under its hood, between cheek posts
  const sc=f.sub(0,1.38,wd-.12,cvRx(.16));cvBrScreen(sc,1.12,.64,T,col,on,rn,k);
  for(const s of[-1,1]){f(s*.61,1.3,wd-.17).box(.05,.92,.34,T.TR);f(s*.585,1.3,wd-.34).box(.012,.8,.02,T.AC,.55)}
  f(0,1.78,wd-.24).box(1.32,.05,.5,T.TR);f(0,1.75,wd-.36).box(.9,.016,.05,col,on?.85:.05);f(0,1.78,wd-.493).box(1.2,.02,.012,T.AC,.6);
  // an optical sight hung from the hood to the gunner's right, a row of ready lamps to the left
  f(.44,1.665,wd-.44).box(.17,.17,.24,T.DK);f(.44,1.665,wd-.59,cvRx(PI/2)).cyl(.06,.05,.08,8,T.MT);f(.44,1.665,wd-.635,cvRx(PI/2)).cyl(.036,.036,.012,8,mixC(col,[1,1,1],.3),hc);
  f(-.42,1.67,wd-.44).box(.3,.11,.04,T.TR);for(let i=0;i<4;i++)f(-.525+i*.07,1.67,wd-.465).box(.045,.05,.012,i<3?T.GR:T.AM,on?.9:.05);
  // the wing consoles, turned in to the gunner: a sloped switch panel and a small display each
  for(const s of[-1,1]){const w=f.sub(s*.8,0,zc-.06,cvRy(s*.5)),c2=s>0?T.AM:T.GL;
    w(0,.42,0).box(.46,.84,dp+.16,body(T.MD));w(0,.86,0).box(.5,.05,dp+.2,T.TR);w(0,.5,-(dp+.16)/2-.006).box(.34,.5,.012,body(scaleC(T.MD,1.1)));w(0,.3,-(dp+.16)/2-.014).box(.22,.03,.012,T.DK);
    w(0,.1,-(dp+.16)/2-.008).box(.4,.02,.012,T.AC,.6);
    const p=w.sub(0,.93,-(dp+.16)/2+.1,cvRx(-.5));p(0,0,0).box(.44,.04,.3,T.TR);p(0,.024,0).box(.36,.01,.22,T.SC,.1);
    for(let r=0;r<2;r++)for(let i=0;i<3;i++){const a=(r*3+i+(s>0?0:2))%4;p(-.11+i*.11,.034,-.05+r*.1).box(.07,.014,.06,a===0?c2:a===2?T.RD:KEY,a===0?hc:a===2?.6:.25)}
    for(let i=0;i<2;i++){p(-.13+i*.26,.05,.105,cvRx(.5)).box(.02,.06,.02,T.MT)}
    w(0,1.1,dp/2-.04).box(.1,.5,.06,T.TR);cvBrScreen(w.sub(0,1.32,dp/2-.1,cvRx(.14)),.48,.4,T,c2,on,rn);
    if(L==='halcyon'){w(0,.895,0).cyl(.2,.2,.02,14,T.RB);w(0,.91,0).torus(.16,.012,16,3,T.GL,.8)}
    if(L==='varkesh'){w(s*.29,.56,0).box(.1,1.12,dp+.36,T.RB);for(const y of[.3,.8])w(s*.29,y,-(dp+.36)/2-.006).box(.06,.05,.012,T.MT)}
    if(L==='ostrova'){w(0,1.66,dp/2-.04).cyl(.07,0,.32,4,T.CR,.85);w(0,1.47,dp/2-.04).cyl(0,.07,.1,4,T.CR,.85)}
    if(L==='freehold'){w(0,.7,-(dp+.16)/2-.05).box(.3,.03,.03,T.MT);for(const a of[-1,1]){w(a*.15,.7,-(dp+.16)/2-.025).box(.03,.03,.05,T.MT);for(const y of[.14,.8])w(a*.19,y,-(dp+.16)/2-.008).box(.025,.025,.012,T.MT)}}
    if(pr&&s<0){w(.05,.6,-(dp+.16)/2-.01,cvRz(.4)).box(.3,.05,.012,[.6,.6,.55]);w(0,1.6,dp/2-.08).box(.3,.16,.2,T.mix[3])}}
  // lit trim on the deck round the station
  for(const s of[-1,1])f(s*1.12,.016,zc-.3).box(.04,.012,dp+.9,T.AC,.6);f(0,.016,-.62).box(2.28,.012,.04,T.AC,.6);
  if(L==='halcyon'){f(0,.02,0).torus(.62,.014,24,3,T.GL,.8);for(const s of[-1,1])f(s*.66,1.78,wd-.24).cyl(.25,.25,.05,12,T.RB);f(0,1.81,wd-.24).box(1.0,.02,.3,T.RB)}
  if(L==='varkesh'){f(0,1.86,wd-.24).box(1.5,.1,.56,T.RB);f(0,1.8,wd-.525).box(1.5,.06,.03,T.RB);for(let i=0;i<7;i++)f(-.45+i*.15,.7,.611).box(.08,.06,.012,i%2?[.07,.07,.07]:T.AM,i%2?0:.45)}
  if(L==='ostrova'){for(const s of[-1,1])f(s*.61,1.96,wd-.17).cyl(.08,0,.42,4,T.CR,.85);f(0,1.9,wd-.24,cvRy(PI/4)).cyl(.1,0,.2,4,T.CR,.85)}
  if(L==='freehold'){f(0,1.87,wd-.46).box(1.1,.03,.03,T.MT);for(const s of[-1,1])f(s*.5,1.83,wd-.46).box(.03,.07,.03,T.MT);f(0,.7,.611).box(.9,.05,.012,T.AC,.5);for(let i=0;i<6;i++)f(-.45+i*.18,.77,.611).box(.025,.025,.012,T.MT)}
  if(pr){f(.42,1.95,wd-.25).box(.4,.3,.3,scaleC(T.mix[1],.9));f(.42,1.95,wd-.41).box(.3,.2,.012,mixC(T.SC,T.GR,.5),on?.5:.05);f(-.3,.9,.72).cyl(.05,.05,.12,6,[.6,.2,.15]);f(-.2,1.81,wd-.3,cvRy(.3)).box(.5,.012,.2,[.6,.6,.55])}}}
// the side stations' consoles stand between the seat and the wall: solid, unless that socket is a Troop Bay's hatchway
{const o=cvBrSolids;cvBrSolids=function(fac){let L=o.apply(this,arguments);try{const P=S&&S.player,K=P&&(cvKit(null,fac)||cvFit(P.cvm))||[],tb=typeof IW_ART!=='undefined'&&IW_ART.on&&IW_ART.troopBay;
  const add=[];if(!(tb&&K[1]==='troops'))add.push([4.22,-1.6,.38,1.2]);if(!(tb&&K[2]==='troops'))add.push([-4.22,-1.6,.38,1.2]);if(add.length)L=L.concat(add)}catch(e){}return L}}
