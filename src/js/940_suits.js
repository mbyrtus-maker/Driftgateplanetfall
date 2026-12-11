// ---- Suits that match their helmets, and the box carry (graphics, 11 Dec 2026). Matt: "All the clothes on all the people
// need to match their helmets now", with pictures of EVA and flight suits (colours, panels and trim that run from the helmet
// down through the torso, arms, legs and boots, and differ by trade), and "how to carry a box" (two pictures of a box held
// against the chest, both arms under it). Looks only: who stands where, what they do and what they carry are unchanged.
//  - the paint: everyone who wears a sealed helmet (crew, guards, helmeted pilots, the Unbound) is dressed in the helmet's own
//    tones (hlTones, 904_helmets.js: the shell, a second tone, the trim, the lenses' light), so helmet and suit read as one
//  - the panels: the people's shader paints a pattern on the body by where a point lies on the rest pose (yoke, side panels,
//    zip, stripes down the arms and legs, knee and shin panels, cuffs, soles, a lit chest unit), by kind of suit:
//      work (crew): a coverall in the shell's tone, second-tone yoke, forearms and knees, the trade's marks: a mechanic's
//        thigh pockets, an engineer's high-visibility bands, a loader's dark harness, a miner's dark shins and chest lamp
//      flight (helmeted pilots): a fitted suit, stripes in the trim down the arms and legs with a lit line along them
//      armour (guards): a dark undersuit under plates in the helmet's shell colour (chest, shoulders, thighs, knees, shins,
//        forearms), ribbed, trimmed
//      scrap (the Unbound): the same pieces from mismatched salvage, every limb a different scrap colour like the helmet
//  - the carry: the crate held against the chest, both arms under it, the forearms along its sides and the hands cupped
//    under its bottom (palms up and in, fingers curled)
// SUITS.waist: the waist band in the trousers' colour with a slim belt on top, on everyone (it read as underwear).
// Bare-headed pilots wear the flight suit with no helmet (SUITS.bare). Civilians, bar staff, officers, militia and the stealth
// suit are unchanged.
// SUITS.on=false (or ?suits=0) and WKP.carry2.on=false bring back the old clothes and the old carry.
const SUITS={on:true,bare:true,waist:true};
try{if(/[?&]suits=0/.test(location.search))SUITS.on=false}catch(e){}
WKP.carry2={on:true,
  // the hands (from the chest, body frame: +x the person's left, +z ahead), the elbows' pull (out, down, back), the crate
  ik:{L:[.168,-.205,.335],R:[-.168,-.205,.335],pole:[.7,-1,-.5]},crate:{at:[0,-.06,.3],s:.3},
  // each hand's fingers' and palm's direction (the left hand's; the right is its mirror): the palm against the crate's side,
  // turned up under its bottom edge, the fingers ahead and curled under it
  fing:[-.12,-.1,.99],palm:[-.82,.57,0]};
// the trade a person's room gives them (crew only)
function suTrade(role,room,vi){if(role!=='crew')return'';const r=String(room||'').toLowerCase();
  if(/eng|reactor|power/.test(r))return'eng';if(/drill|mine|ore|rock/.test(r))return'miner';if(/store|vault|cargo|dock/.test(r))return'cargo';
  if(/hangar|yard|craft|shop|bay/.test(r))return'mech';return['mech','eng','cargo','miner'][(vi|0)%4]}
{const o=iwCast;iwCast=function(H,n){const f=o.apply(this,arguments);try{if(f&&f.L&&!f.L.trade)f.L.trade=suTrade(f.L.role,n.room,f.L.vi)}catch(e){}return f}}
// bare-headed pilots (and the Unbound without a scrap helmet) wear the same suits, just with no helmet (Matt, 11 Dec 2026:
// "Put these people in clothes like above as well, just without helmets"); civilians, bar staff and officers keep their clothes
function suBare(L){return!!(SUITS.bare&&!wpHelm(L)&&(L.role==='pilot'||L.style==='unbound'))}
function suWho(L){return!!(SUITS.on&&L&&(wpHelm(L)||suBare(L))&&L.style!=='militia'&&!(typeof sgKit==='function'&&sgKit(L))&&L.kit!=='gateweave')}
// the kind of suit: 1 work, 2 flight, 3 armour, 4 scrap; the trade: 0 mechanic, 1 engineer, 2 loader, 3 miner
function suKind(L){return L.style==='unbound'?4:L.role==='guard'?3:L.role==='pilot'?2:1}
const SU_TR={mech:0,eng:1,cargo:2,miner:3};
// the four tones the shader paints with: the base, the panels, the trim, the light
function suTones(L){const T=hlTones(L),k=suKind(L),DK=[.11,.115,.13],acc=mixC(T.h3,T.lens,.35);
  if(k===3)return{base:mixC(T.h2,T.DK,.45),pan:T.hc,trim:T.h3,glow:T.lens,glove:scaleC(T.h2,.55),boot:scaleC(T.h2,.5),vest:T.hc,pad:T.hc};
  const pan=mixC(T.h2,DK,.55);
  if(k===2)return{base:T.hc,pan,trim:T.h3,glow:T.lens,glove:scaleC(pan,.8),boot:scaleC(pan,.75),vest:scaleC(pan,.9),pad:acc};
  if(k===4)return{base:T.hc,pan:T.h2,trim:T.h3,glow:T.lens,glove:scaleC(T.h2,.6),boot:scaleC(T.h3,.55),vest:mixC(T.h2,T.h3,.5),pad:T.h3};
  const tr=SU_TR[L.trade]|0;
  return{base:T.hc,pan,trim:acc,glow:T.lens,glove:scaleC(pan,.8),boot:scaleC(pan,.75),vest:tr===2?scaleC(DK,1.2):pan,pad:acc}}
// the gear a suit wears (no hair under a helmet, no loose jacket over a fitted flight suit, and no vest on one either: the
// vest is cut from the loose jacket, so on a fitted suit it stood off the back of the shoulders like a wing, 11 Dec 2026)
{const o=wpParts;wpParts=function(L){if(!suWho(L))return o.apply(this,arguments);const k=suKind(L),tr=L.trade;
  const p=['body','pants','boots'];if(k!==2)p.push('jacket');if(k===3||k===4||tr==='cargo'||tr==='miner')p.push('vest');if(k===3||k===4||tr==='mech'||tr==='eng')p.push('pads');if(k!==2)p.push('knees');if(!wpHelm(L))p.push('hair');return p}}
// ---- the shader: the people's program gets the pattern (its vertex shader passes each point's region on; the fragment
// shader paints by the rest-pose point and its normal)
const SU_FS=`uniform vec4 uSu,uSj;uniform vec3 uSa,uSb,uSc,uSd;varying float vR;float suE=0.;
bool suR(float k){return abs(vR-k)<.5;}
float suBand(float v,float a,float b){return step(a,v)*step(v,b);}
vec3 suPaint(vec3 c){
  // the waist band (region 5 round the hips) is in the trousers' colour but for a slim belt at its top: a broad band in the
  // trim or jacket colour read as underwear showing through the trousers (Matt, 11 Dec 2026)
  if(uSu.x<.5){if(uSu.z>.5&&suR(5.)&&abs(vO.x)<.3&&vO.y-uSj.x<.052)return uSa;return c;}
  vec3 p=vO,n=normalize(vON+1e-5);float ax=abs(p.x),sx=p.x>=0.?1.:-1.,ox=n.x*sx,pel=uSj.x,nek=uSj.y,kne=uSj.z,chs=mix(pel,nek,.62),k=uSu.x,tr=uSu.y,fr=step(.15,n.z);
  vec3 A=uSa,B=uSb,T=uSc,Lt=uSd,hv=mix(T,vec3(1.,.96,.82),.55),dk=A*.35;
  bool wk=k<1.5,fl=abs(k-2.)<.5,ar=abs(k-3.)<.5,sc=k>3.5;
  // scrap: each limb its own salvage
  if(sc){float s=p.x>0.?1.:0.;if(suR(9.)){A=s>.5?B:T;B=uSa;}else if(suR(2.)&&p.y<kne+.05){A=s>.5?T:B;}}
  if(suR(1.)){vec3 o=ar?A:A;float yoke=nek-.15+.05*clamp(ax/.2,0.,1.);
    if(p.y>yoke)o=ar?B:B;
    if(!ar&&ax>.125&&p.y<yoke)o=B;
    if(ar&&p.y<yoke&&p.y>pel+.09&&fr>.5)o=B*(.82+.18*step(.12,fract((p.y-pel)/.075)));
    if(fr>.5&&ax<.007&&p.y<yoke+.02)o=T*.7;
    if(wk&&tr>.5&&tr<1.5)o=mix(o,hv,suBand(p.y,chs-.02,chs+.018)*step(ax,.2));
    if((fl||tr>2.5)&&fr>.5&&p.x>.03&&p.x<.1&&p.y>chs-.005&&p.y<chs+.045){o=T*.6;if(p.x>.04&&p.x<.09&&p.y>chs+.005&&p.y<chs+.035){o=Lt;suE=.85;}}
    if(fl&&abs(ax-.13)<.006&&p.y<yoke&&n.z>.6){o=Lt;suE=.7;}
    return o;}
  if(suR(9.)){vec3 o=A;
    if(ax<.29)o=B;
    if(wk&&ax>.47)o=B;
    if(ar&&ax>.46&&n.y>-.35)o=B;
    if(fl&&n.y>.8)o=T;
    if(fl&&n.y>.975){o=Lt;suE=.7;}
    if(wk&&tr>.5&&tr<1.5)o=mix(o,hv,suBand(ax,.43,.465));
    if((wk||sc)&&abs(ax-.47)<.006)o=T*.8;
    return o;}
  if(suR(5.)&&ax<.3&&uSu.z>.5){vec3 o=A;if(p.y-pel>.052){o=ar?B*.8:B*.7;if(fr>.5&&ax<.022)o=T;}return o;}
  if(suR(5.)||suR(6.))return T;
  if(suR(2.)){vec3 o=A;
    if(wk&&ox>.62)o=B;
    if(fl&&ox>.8)o=T;
    if(fl&&ox>.975){o=Lt;suE=.7;}
    if(abs(p.y-kne)<.075&&n.z>.1)o=ar?B:B;
    if(wk&&tr>2.5&&p.y<kne-.075)o=B*.7;
    if(ar&&p.y<kne-.09&&n.z>-.1)o=B*(.85+.15*step(.1,fract(p.y/.09)));
    if(ar&&p.y>kne+.13&&p.y<pel-.09&&n.z>.15)o=B;
    if(wk&&tr<.5&&ox>.4&&p.y>pel-.32&&p.y<pel-.16)o=B*(.86+.14*step(.025,pel-.16-p.y));
    if(wk&&tr>.5&&tr<1.5)o=mix(o,hv,suBand(p.y,kne-.22,kne-.185));
    return o;}
  if(suR(3.)){vec3 o=c;if(p.y<.04)o=T;else if(p.y>.15&&p.y<.18)o=T*.85;return o;}
  if(suR(10.)){vec3 o=c;if(ar)o=c*(.84+.16*step(.1,fract((p.y-pel)/.08)));if(abs(ax-.075)<.012&&!ar)o=c*.7;
    if(wk&&tr>2.5&&fr>.5&&p.x>.03&&p.x<.11&&p.y>chs&&p.y<chs+.05){o=Lt;suE=.9;}return o;}
  return c;}
`;
{const o=wpInit;wpInit=function(){if(WKP.gl)return WKP.gl;const p0=program;
  program=function(vs,fs,at){{vs=vs.replace('varying vec3 vO,vON;','varying vec3 vO,vON;varying float vR;').replace('vO=aP;','vO=aP;vR=aR;');
      fs=fs.replace('void main(){',SU_FS+'void main(){').replace('vec3 c=vC.rgb*uTint;','vec3 c=suPaint(vC.rgb)*uTint;').replace('vec3 col=mix(lit,c,vC.a)+uEm;','vec3 col=mix(lit,c,max(vC.a,suE))+uEm;')}
    return p0(vs,fs,at)};
  try{return o.apply(this,arguments)}finally{program=p0}}}
// the palette, and the pattern's uniforms (set here: the people's program is the one in use when wpDraw asks for the palette)
{const o=wpPal;wpPal=function(F,out){const r=o.apply(this,arguments),g=WKP.gl,L=F&&F.L,u=g&&g.P&&g.P.u;
  if(!u||!u.uSu)return r;
  const W=(WKP._bd||g.B[0]).b.W,wa=SUITS.waist?1:0;G.uniform4f(u.uSj,W.pelvis[1],W.neck_01[1],W.calf_l[1],Math.abs(W.hand_l[0]));
  if(!suWho(L)){G.uniform4f(u.uSu,0,0,wa,0);G.uniform3f(u.uSa,out[6],out[7],out[8]);return r}
  const T=suTones(L),put=(i,c)=>{out[i*3]=c[0];out[i*3+1]=c[1];out[i*3+2]=c[2]};
  put(1,T.base);put(2,T.base);put(9,T.base);put(3,T.boot);put(4,T.glove);put(5,T.trim);put(6,T.trim);put(10,T.vest);put(11,T.pad);
  G.uniform4f(u.uSu,suKind(L),SU_TR[L.trade]|0,wa,0);
  G.uniform3fv(u.uSa,T.base);G.uniform3fv(u.uSb,T.pan);G.uniform3fv(u.uSc,T.trim);G.uniform3fv(u.uSd,T.glow);return r}}
// ---- the carry: the arms reach under the crate, then each hand is turned palm up and in under its bottom
const _suR=new Float32Array(9);
function suBasis(f,p){const N=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  f=N(f);let d=p[0]*f[0]+p[1]*f[1]+p[2]*f[2];p=N([p[0]-f[0]*d,p[1]-f[1]*d,p[2]-f[2]*d]);return[f,p,X(f,p)]}
function suHands(bd,S){const K=WKP.carry2,N=WKP.H.bones;
  for(const sd of[1,-1]){const nm=sd>0?'hand_l':'hand_r',ih=N.indexOf(nm),w=_wpW[ih],o=ih*16,j=bd.W[nm];
    const D=suBasis([K.fing[0]*sd,K.fing[1],K.fing[2]],[K.palm[0]*sd,K.palm[1],K.palm[2]]),R0=suBasis([sd,0,0],[0,-1,0]);
    // R = D * R0^T (columns: where the rest pose's finger, palm and thumb directions go)
    for(let c=0;c<3;c++)for(let r=0;r<3;r++)_suR[c*3+r]=D[0][r]*R0[0][c]+D[1][r]*R0[1][c]+D[2][r]*R0[2][c];
    const m=S.subarray(o,o+16),k=Math.cbrt(Math.abs(m[0]*(m[5]*m[10]-m[6]*m[9])-m[4]*(m[1]*m[10]-m[2]*m[9])+m[8]*(m[1]*m[6]-m[2]*m[5])))||1;
    for(let c=0;c<3;c++)for(let r=0;r<3;r++)S[o+c*4+r]=_suR[c*3+r]*k;S[o+3]=S[o+7]=S[o+11]=0;S[o+15]=1;
    for(let r=0;r<3;r++)S[o+12+r]=w[12+r]-k*(_suR[r]*j[0]+_suR[3+r]*j[1]+_suR[6+r]*j[2])}}
{const o=wpPose;wpPose=function(bd,s,p,k,ik){WKP._bd=bd;if(ik&&ik===WKP.carry&&WKP.carry2.on){const S=o.call(this,bd,s,p,k,WKP.carry2.ik);try{suHands(bd,S)}catch(e){}return S}return o.apply(this,arguments)}}
{const o=wpDraw;wpDraw=function(){const c0=WKP.crate;if(WKP.carry2.on)WKP.crate=WKP.carry2.crate;try{return o.apply(this,arguments)}finally{WKP.crate=c0}}}
