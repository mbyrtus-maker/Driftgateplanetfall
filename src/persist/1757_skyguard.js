//@src persist/1757_skyguard.js
// ===== The painted sky never turns white (Matt, 15 Dec 2026) =====
// Matt, on Medium and High only: whole stretches of the sky solid white, with hard stepped edges that follow the nebula and
// the galactic band (The Wrack, Mirrorwater, Blackwater Rift, Gloam Deep, Dusk Lanes); ships, stations and rocks drawn in
// front of it. That is the sky picture each system paints once on the GPU (1676_gfxplanets.js, rskyEnsure: 1024 by 512 on
// Medium, 2048 by 1024 on High), whose texels show as the steps. On his card some texels came out at full white; on
// ours (and in a solo check on his card) the brightest is about half that, so the shader's output went bad on that driver
// (a NaN or an out-of-range value written as white). Two guards, display only:
//  - the sky shader ends with a sanity check: a value that is not a number or not in range is drawn as the empty sky's dark
//    blue, and every value is capped well below white (the real sky never comes near the cap);
//  - the painted picture is checked: right after it is painted, and every 6 s after, 16 rows of it are read back; if more than
//    a few texels are near white it is painted again, and if it is still white the game's own sky is used in that system
//    for the rest of the session. Each finding goes to the console ("sky: …", and SKG holds the counts) so the cause can
//    be traced further.
// Since 23 Dec 2026 the picture is checked only as it is painted, not every 6 s: each read-back makes the game wait for the
// graphics card (a hitch), and the white shapes were never the sky (1856_fxclamp.js). SKG.watch() brings the repeat back.
// See "The painted sky never turns white" and "Hitching" in PLANETFALL_DESIGN.md.
const SKG={auto:false,watch(){SKG.auto=true;return 'sky guard on for this session'},every:6,last:0,checks:0,white:0,redraws:0,off:{},log:[]};
rskyProg=function(){if(RSK.prog)return RSK.prog;
  const FS=RPL_HDR+'#define OCT 5\nuniform vec3 uSd,uNb,uT1,uT2,uT3;uniform vec4 uK;varying vec2 vU;'+RPL_NOISE
    +'float neb(vec3 d,vec3 o,float f){float mk=smoothstep(.47,.7,fb3(d*1.25+o));if(mk<=0.)return 0.;float w=fb3(d*2.3+o.yzx);float nb=fb(d*f+o.zxy+vec3(w*2.1)),fil=clamp(1.-abs(2.*fb(d*f*1.7+o+vec3(w*1.4))-1.),0.,1.);return mk*(smoothstep(.4,.82,nb)*.78+pow(fil,7.)*.3*smoothstep(.3,.6,nb));}'
    +'void main(){float t=vU.y*3.14159265,p=vU.x*6.2831853;vec3 d=vec3(sin(t)*cos(p),cos(t),sin(t)*sin(p));vec3 c=vec3(.011,.018,.037);'
    +'float bd=dot(d,uNb),w1=fb3(d*2.+uSd),m=fb(d*3.4+uSd+vec3(w1*1.6)),band=exp(-bd*bd/(.02+.06*clamp(w1,0.,1.))),dust=fb(d*6.5+uSd.yzx+vec3(m*1.5));'
    +'vec3 bc=mix(vec3(.2,.27,.5),vec3(.5,.42,.32),smoothstep(.42,.62,fb3(d*1.4+uSd.zxy)));c+=bc*band*(.08+.4*smoothstep(.36,.74,m))*(1.-.8*smoothstep(.5,.66,dust));'
    +'c+=uT1*neb(d,uSd*1.7+3.1,3.6)*.42;c+=uT2*neb(d,uSd.yzx*1.3+17.4,4.4)*.36;c+=uT3*neb(d,uSd.zxy*2.1+41.,5.2)*.32;'
    +'c*=1.-.7*smoothstep(.58,.74,fb(d*2.4+uSd.zxy*3.3+9.))*smoothstep(.45,.6,fb3(d*.9+uSd+5.));'
    +'c=c*uK.y+(h3(vec3(vU*uK.x,1.3))-.5)/200.;'
    +'bool ok=c.r>-1.&&c.r<4.&&c.g>-1.&&c.g<4.&&c.b>-1.&&c.b<4.;if(!ok)c=vec3(.011,.018,.037);gl_FragColor=vec4(clamp(c,0.,.72),1.);}';
  return RSK.prog=program('attribute vec2 aP;varying vec2 vU;void main(){vU=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}',FS,['aP'])};
// near-white texels in 16 rows of the painted sky (the real sky's brightest is about 140 of 255)
function skgCount(){const F=RSK.fbo;if(!F||!F.f)return 0;const w=F.w,h=F.h,buf=SKG.buf&&SKG.buf.length===w*4?SKG.buf:(SKG.buf=new Uint8Array(w*4));let n=0;
  G.bindFramebuffer(G.FRAMEBUFFER,F.f);
  try{for(let k=0;k<16;k++){const y=Math.min(h-1,Math.floor((k+.5)*h/16));G.readPixels(0,y,w,1,G.RGBA,G.UNSIGNED_BYTE,buf);for(let i=0;i<w*4;i+=4)if(buf[i]>215&&buf[i+1]>215&&buf[i+2]>215)n++}}
  finally{G.bindFramebuffer(G.FRAMEBUFFER,null)}return n}
function skgCheck(why){const key=RSK.key;if(!key||!RSK.tex||SKG.off[key])return;let n=0;try{n=skgCount()}catch(e){SKG.err=String(e&&e.message||e);return}SKG.checks++;SKG.last=W?W.t:0;
  if(n<=12)return;SKG.white++;const msg='sky: '+n+' white texels in '+key+' ('+why+')';SKG.log.push(msg);if(SKG.log.length>20)SKG.log.shift();
  SKG.tries=SKG.tries||{};const tr=SKG.tries[key]=(SKG.tries[key]||0)+1;
  if(tr<=2){console.warn(msg+', painting it again');SKG.redraws++;RSK.key=null}
  else{console.warn(msg+', using the plain sky in this system');SKG.off[key]=1}}
{const o=rskyEnsure;rskyEnsure=function(){const k0=RSK.key;const r=o.apply(this,arguments);if(RSK.key&&RSK.key!==k0)skgCheck('painted');return r}}
// for the frame: a system whose sky stayed white draws the game's own sky; every few seconds the picture is checked again
{const o=draw3D;draw3D=function(){const sid=(typeof SCN!=='undefined'&&SCN&&SCN.sid)||'menu',key=sid+'/'+(RGX.q==='high'?2048:1024),off=!!SKG.off[key];const s0=RPL.skyOff;if(off)RPL.skyOff=1;
  try{return o.apply(this,arguments)}finally{if(off)RPL.skyOff=s0;
    try{if(SKG.auto&&!off&&RGX.q!=='low'&&!RGX.srv&&W&&RSK.key===key&&Math.abs(W.t-SKG.last)>SKG.every)skgCheck('recheck')}catch(e){}}}}
