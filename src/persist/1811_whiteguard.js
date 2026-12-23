//@src persist/1811_whiteguard.js
// ===== A white-out finds its own cause and turns it off (Matt, 20 Dec 2026) =====
// Matt, on Medium and High: a huge solid-white shape with stepped edges behind his ship, in many systems (The Wrack, Mirrorwater,
// Blackwater Rift, Gloam Deep, Dusk Lanes, and on 20 Dec Quietwater Sound, after the sky guard of 1757_skyguard.js). It never
// shows on our renderer, so the layer that paints it on his card is not known for certain: the sky guard reads the painted
// sky back and found nothing it had to repaint. So the game now looks at its own finished frame:
//  - every 3 s (Medium and High) it reads 18 rows of the frame just drawn and counts pure-white pixels;
//  - if a fifth or more of the frame is pure white two checks running, it turns the new graphics layers off one at a time
//    (the painted sky, the bloom, the planet globes, the textured effects, the ship plating, the explosion meshes, the gas
//    clouds), a frame or two each, and checks again; the first layer whose loss clears the white stays off;
//  - the finding is logged to the console ("white-out: …"), told to the pilot once, kept in WGD, and remembered on this
//    computer (localStorage dgpftest.wguard), so that layer starts off next time too. If no layer clears it, everything
//    is put back and it waits a minute before trying again.
// A real white view (flying into a sun, a lit hull filling the screen) is rarely pure white over a fifth of the frame, and
// at worst costs one layer until the next login after "Clear" in the console (WGD.clear()). Display only.
// Off since 23 Dec 2026 ("I'm getting some hitching now when playing"): reading the frame back makes the game wait for the
// graphics card, a dropped frame or more every 3 s, and the white shape's real cause is fixed (1856_fxclamp.js). WGD.watch() in
// the console turns the check on for the session. A layer it turned off before stays off until WGD.clear().
// See "A white-out finds its own cause and turns it off" and "Hitching" in PLANETFALL_DESIGN.md.
const WGD={auto:false,every:3,frac:.2,clearFrac:.05,last:0,hits:0,state:'watch',i:0,wait:0,until:0,off:{},log:[],checks:0,buf:null,
  order:['sky','bloom','globe','fx','ships','boom','gas'],
  names:{sky:'painted sky',bloom:'bloom',globe:'planet globes',fx:'textured effects',ships:'ship plating',boom:'explosion meshes',gas:'gas clouds'},
  watch(){WGD.auto=true;return 'white-out guard on for this session'},
  clear(){WGD.off={};try{localStorage.removeItem('dgpftest.wguard')}catch(e){}return 'white-out guard cleared'}};
try{const s=JSON.parse(localStorage.getItem('dgpftest.wguard')||'null');if(s&&s.off)for(const k of Object.keys(s.off))if(WGD.order.includes(k))WGD.off[k]=1}catch(e){}
function wgdOn(k){return !WGD.off[k]&&!(WGD.state==='probe'&&WGD.order[WGD.i]===k)}
// the switches
{const o=rgxBloom;rgxBloom=function(){if(!wgdOn('bloom'))return;return o.apply(this,arguments)}}
{const o=rplOn;rplOn=function(){if(!wgdOn('globe'))return false;return o.apply(this,arguments)}}
{const o=rfxReady;rfxReady=function(){if(!wgdOn('fx'))return false;return o.apply(this,arguments)}}
{const o=rshReady;rshReady=function(){if(!wgdOn('ships'))return false;return o.apply(this,arguments)}}
{const o=bexDraw;bexDraw=function(){if(!wgdOn('boom'))return;return o.apply(this,arguments)}}
{const o=gfaDraw;gfaDraw=function(){if(!wgdOn('gas'))return;return o.apply(this,arguments)}}
// the share of pure-white pixels in the frame just drawn (18 rows, every 4th pixel)
function wgdWhite(){const w=glc.width,h=glc.height;if(w<64||h<64)return 0;if(!WGD.buf||WGD.buf.length<w*4)WGD.buf=new Uint8Array(w*4);const B=WGD.buf;let n=0,m=0;
  G.bindFramebuffer(G.FRAMEBUFFER,null);
  for(let k=0;k<18;k++){const y=Math.floor((k+.5)*h/18);G.readPixels(0,y,w,1,G.RGBA,G.UNSIGNED_BYTE,B);for(let i=0;i<w;i+=4){const o=i*4;m++;if(B[o]>=250&&B[o+1]>=250&&B[o+2]>=250)n++}}
  return m?n/m:0}
function wgdSay(msg,show){WGD.log.push(msg);if(WGD.log.length>30)WGD.log.shift();console.warn(msg);if(show)try{flash(msg.replace(/^white-out: /,'Graphics: '))}catch(e){}}
function wgdTick(){const now=performance.now()/1000;if(now<WGD.until)return;
  if(WGD.state==='probe'){if(now<WGD.wait)return}else if(now-WGD.last<WGD.every)return;WGD.last=now;
  const f=wgdWhite();WGD.checks++;WGD.f=f;
  if(WGD.state==='watch'){if(f>=WGD.frac){WGD.hits++;if(WGD.hits>=2){WGD.hits=0;WGD.state='probe';WGD.i=0;while(WGD.i<WGD.order.length&&WGD.off[WGD.order[WGD.i]])WGD.i++;
      wgdSay('white-out: '+Math.round(f*100)+'% of the view pure white in '+(W&&W.sid)+', looking for the layer');WGD.wait=now+.6;if(WGD.i>=WGD.order.length){WGD.state='watch';WGD.until=now+60}}}
    else WGD.hits=0;return}
  // probing: layer WGD.order[WGD.i] is off this frame
  const k=WGD.order[WGD.i];
  if(f<WGD.clearFrac){WGD.off[k]=1;WGD.state='watch';try{localStorage.setItem('dgpftest.wguard',JSON.stringify({off:WGD.off,at:Date.now(),sid:W&&W.sid,q:RGX.q}))}catch(e){}
    wgdSay('white-out: the '+WGD.names[k]+' drew white on this computer, so it is off now (console: WGD.clear() to try it again)',true);return}
  WGD.i++;while(WGD.i<WGD.order.length&&WGD.off[WGD.order[WGD.i]])WGD.i++;
  if(WGD.i>=WGD.order.length){WGD.state='watch';WGD.until=now+60;wgdSay('white-out: no single layer cleared it ('+Math.round(f*100)+'% white); trying again in a minute');return}
  WGD.wait=now+.6}
// the painted sky's own switch is RPL.skyOff, read inside the frame
{const o=draw3D;draw3D=function(){const sky=!wgdOn('sky'),s0=RPL.skyOff;if(sky)RPL.skyOff=1;let r;
  try{r=o.apply(this,arguments)}finally{if(sky)RPL.skyOff=s0}
  try{if(WGD.auto&&RGX.q!=='low'&&!RGX.srv&&W&&!S.player.docked)wgdTick()}catch(e){WGD.err=String(e&&e.message||e)}return r}}
