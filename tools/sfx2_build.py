#!/usr/bin/env python3
"""Cut the Full-quality sound clips (persistent test copy, 14 Dec 2026) into music/sfx2/, streamed beside the game.

  python3 tools/sfx2_build.py SRC_DIR      SRC_DIR holds the source WAVs (or FLAC copies named NN.flac with an index.txt
                                           of "NN|duration|original file name" lines)

Sources: the Sonniss #GameAudioGDC Bundle 2026 (Part 9), royalty-free, commercial use, no attribution (Matt chose "Sonniss
plus CC0", 14 Dec 2026). Its licence allows the clips inside a game but not passing the files on by themselves, so only these
short processed cuts are kept here, never the source files.
"""
import subprocess,os,sys,numpy as np
SR=48000
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(HERE,'..','music','sfx2')
# key: (source name contains, start s, length s, fade-in s, fade-out s, rms, stereo)
C={
 # capital booms (EffectiveTrailer Booms Vol 2): main batteries, capital and big ship deaths
 'boomA':('Booms_Vol2_075',.24,2.2,.004,1.2,.22,1),'boomB':('Booms_Vol2_011',.24,3.0,.004,1.8,.2,1),'boomC':('Booms_Vol2_214',.24,3.2,.004,2.0,.2,1),
 # near fireworks blasts: medium explosions with a crackling tail
 'exM1':('13 Fireworks_powerful',2.55,1.1,.003,.6,.16,1),'exM2':('13 Fireworks_powerful',4.30,1.1,.003,.6,.16,1),
 'exM3':('13 Fireworks_powerful',6.60,1.1,.003,.6,.16,1),'exM4':('13 Fireworks_powerful',8.98,1.1,.003,.6,.16,1),
 # small designed blast: small ships and missile hits
 'exS':('EXPLDsgn_Explosion Small Blast',0,1.2,.002,.5,.18,1),
 # thunder crash: a station or capital breaking up
 'thun':('STORM_Texas Rain Thunder',3.25,4.0,.01,2.2,.2,1),
 # whip crack: the transient on cannons and battery shots
 'crk1':('WEAPWhip_WHIP Snap Crack',.13,.22,.001,.12,.14,0),'crk2':('WEAPWhip_WHIP Snap Crack',.43,.25,.001,.14,.14,0),
 # heavy impacts on the hull
 'impH':('GORESplt_Gore Designed Transient Heavy',0,.9,.001,.5,.18,0),'impM':('METLImpt_METAL SWING HIT',.06,1.4,.002,.9,.16,0),
 'impL':('DSGNImpt_Metal Hit Thud Thump Low Ring',0,1.6,.002,1.0,.2,0),
 # sub drops under explosions
 'sub1':('Bass Drop & Downer Fast 12',0,1.6,.003,.9,.22,0),'sub2':('Bass Drop & Downer Medium 15',0,2.0,.003,1.2,.22,0),
 # debris after a kill
 'deb':('Woosh Debris',.25,1.6,.02,.8,.12,1),
 # electric impact: shield hits; arc: lance and laser crackle
 'shdE':('ELECMisc_Impact Electric Tonal Deep',0,1.0,.002,.6,.13,0),'arc':('ELECArc_ArcDesign15',0,.9,.002,.4,.1,0),
 # afterburner: the old one-shot (kept for reference); the afterburner is now the engine bed turned up (1655_sfx2.js)
 'jet':('AEROJet_Blast Off Clean',5.0,2.2,.15,1.0,.12,1),
}
# (Matt, 15 Dec 2026: "afterburner sounds like a whooshing sound rather than thrusting sound and the guns sound like pop guns")
# seamless loops: key: (source, start s, loop length s, crossfade s, rms, stereo)
# no loops: the jet roar for the afterburner was dropped (Matt, 15 Dec 2026: "It just needs to be the normal engine thrusters amped up")
LOOPS={}
# the pilot's cannon: a built shot, layered from cuts: (source, start s, length s, level)
GUN=[('WEAPWhip_WHIP Snap Crack',.13,.12,.35),('GORESplt_Gore Designed Transient Heavy',0,.14,.55),('EXPLDsgn_Explosion Small Blast',0,.32,.6)]
GUNV={'gunP1':1.0,'gunP2':.92,'gunP3':1.08}
# (Matt, 15 Dec 2026: "redo the gun sounds. They all need to reflect better deeper sounds")
# heavy cannon (turrets, corvette cannon): the gun's layers over a deeper kick and a boom's first 0.45 s, played slower
HEAVY=('Booms_Vol2_075',.24,.45,.7);HEAVYV={'gunH1':.82,'gunH2':.76}
# deep laser bolt: a falling saturated saw and sine (from ~520 to ~70 Hz) over a kick, with an electric arc's bite
LASV={'lasD1':(520,70,.30),'lasD2':(460,62,.34),'lasD3':(600,80,.27)}
# (Matt, 15 Dec 2026: "Thrusters are a little grainy as are the guns") a smooth low-pass (12 dB/octave past fc), applied after
# the saturation that made the fizz, and gentler drive
def lp(x,fc):
  X=np.fft.rfft(x,axis=0);f=np.fft.rfftfreq(len(x),1/SR);H=1/np.sqrt(1+(f/fc)**4)
  return np.fft.irfft(X*(H[:,None] if X.ndim>1 else H),n=len(x),axis=0).astype(np.float32)
def srcs(d):
  m={}
  ix=os.path.join(d,'index.txt')
  if os.path.exists(ix):
    for l in open(ix,encoding='utf-8'):
      p=l.rstrip('\n').split('|')
      if len(p)>=3:m[p[2]]=os.path.join(d,p[0]+'.flac')
  for r,_,fs in os.walk(d):
    for f in fs:
      if f.lower().endswith('.wav'):m[f]=os.path.join(r,f)
  return m
def load(f,ch):
  r=subprocess.run(['ffmpeg','-v','quiet','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True)
  return np.frombuffer(r.stdout,np.float32).reshape(-1,ch).copy()
def enc(x,ch,path):
  subprocess.run(['ffmpeg','-v','quiet','-y','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-','-c:a','libmp3lame','-b:a','160k' if ch==2 else '128k',path],
    input=x.astype(np.float32).tobytes(),check=True)
def main():
  M=srcs(sys.argv[1]);os.makedirs(OUT,exist_ok=True);tot=0
  for k,(nm,st,du,fi,fo,rms,stereo) in C.items():
    f=next((p for n,p in M.items() if nm in n),None)
    if not f:print('missing',k,nm);continue
    ch=2 if stereo else 1;x=load(f,ch);a=int(st*SR);x=x[a:a+int(du*SR)]
    n=len(x);e=np.ones(n,np.float32);i=int(fi*SR);o=int(fo*SR)
    if i:e[:i]=np.linspace(0,1,i)
    if o:e[-o:]*=np.linspace(1,0,o)**1.5
    x=x*e[:,None];r=np.sqrt((x**2).mean())+1e-9;x*=rms/r;pk=np.abs(x).max()
    if pk>.95:x*=.95/pk
    p=os.path.join(OUT,k+'.mp3');enc(x,ch,p);s=os.path.getsize(p);tot+=s;print(k,'%.2fs'%(n/SR),s)
  for k,(nm,st,ln,xf,rms,stereo) in LOOPS.items():
    f=next((p for n,p in M.items() if nm in n),None)
    if not f:print('missing',k,nm);continue
    ch=2 if stereo else 1;x=load(f,ch);a=int(st*SR);L=int(ln*SR);X=int(xf*SR);y=x[a:a+L+X].copy()
    # level the roar: divide out its slow swell (0.5 s RMS), so the burn holds steady instead of pulsing every lap
    W_=int(.5*SR);e=np.sqrt(np.convolve((y**2).mean(1),np.ones(W_)/W_,'same'))+1e-6;y=y*(np.median(e)/e)[:,None]
    w=np.sqrt(np.linspace(0,1,X))[:,None];y[:X]=y[:X]*w+y[L:L+X]*np.sqrt(1-w**2);y=y[:L];y=lp(y,4200)
    y*=rms/(np.sqrt((y**2).mean())+1e-9);pk=np.abs(y).max()
    if pk>.95:y*=.95/pk
    # wrap padding so the decoder's priming can be skipped with loopStart/loopEnd (PAD s each side)
    P=int(.12*SR);z=np.concatenate([y[-P:],y,y[:P]])
    p=os.path.join(OUT,k+'.mp3');enc(z,ch,p);s_=os.path.getsize(p);tot+=s_;print(k,'loop %.2fs'%(L/SR),s_)
  parts=[]
  for nm,st,ln,lv in GUN:
    f=next((p for n,p in M.items() if nm in n),None)
    if not f:print('missing gun part',nm);parts=None;break
    x=load(f,1)[:,0];a=int(st*SR);y=x[a:a+int(ln*SR)];y=y/(np.sqrt((y**2).mean())+1e-9)*lv;parts.append(y)
  if parts:
    n=max(len(y) for y in parts);t=np.arange(n)/SR
    kick=np.sin(2*np.pi*np.cumsum(40+70*np.exp(-t/.03))/SR)*np.exp(-t/.07)*.9
    g=kick.copy()
    for y in parts:g[:len(y)]+=y
    g=np.tanh(g*1.15)/np.tanh(1.15);g=lp(g,5500);o=int(.12*SR);g[-o:]*=np.linspace(1,0,o)**1.5
    for k,r in GUNV.items():
      m=int(n/r);y=np.interp(np.arange(m)*r,np.arange(n),g);y*=.2/(np.sqrt((y**2).mean())+1e-9);pk=np.abs(y).max()
      if pk>.95:y*=.95/pk
      p=os.path.join(OUT,k+'.mp3');enc(y[:,None],1,p);s_=os.path.getsize(p);tot+=s_;print(k,'%.2fs'%(m/SR),s_)
    hb=next((p for n,p in M.items() if HEAVY[0] in n),None)
    if hb:
      x=load(hb,1)[:,0];a=int(HEAVY[1]*SR);b=x[a:a+int(HEAVY[2]*SR)];b=b/(np.sqrt((b**2).mean())+1e-9)*HEAVY[3]
      n2=max(n,len(b));t2=np.arange(n2)/SR;h=np.sin(2*np.pi*np.cumsum(32+60*np.exp(-t2/.04))/SR)*np.exp(-t2/.12)*1.1
      h[:n]+=g*.8;h[:len(b)]+=b;h=np.tanh(h*1.15)/np.tanh(1.15);h=lp(h,4500);o=int(.2*SR);h[-o:]*=np.linspace(1,0,o)**1.5
      for k,r in HEAVYV.items():
        m=int(n2/r);y=np.interp(np.arange(m)*r,np.arange(n2),h);y*=.22/(np.sqrt((y**2).mean())+1e-9);pk=np.abs(y).max()
        if pk>.95:y*=.95/pk
        p=os.path.join(OUT,k+'.mp3');enc(y[:,None],1,p);s_=os.path.getsize(p);tot+=s_;print(k,'%.2fs'%(m/SR),s_)
  arcf=next((p for n,p in M.items() if 'ELECArc_ArcDesign15' in n),None);arc=load(arcf,1)[:,0] if arcf else None
  rng=np.random.default_rng(7)
  for k,(f0,f1,du) in LASV.items():
    n=int(du*SR);t=np.arange(n)/SR;f=f1+(f0-f1)*np.exp(-t/(du*.28));ph=np.cumsum(f)/SR
    saw=2*(ph%1)-1;sn=np.sin(2*np.pi*ph);env=np.exp(-t/(du*.35))*np.minimum(1,t/.002)
    kick=np.sin(2*np.pi*np.cumsum(38+90*np.exp(-t/.025))/SR)*np.exp(-t/.06)
    y=(saw*.45+sn*.8)*env+kick*.9
    if arc is not None:a=arc[:n]*np.exp(-t[:len(arc[:n])]/.05);y[:len(a)]+=a/(np.abs(a).max()+1e-9)*.25
    # a one-pole low-pass at ~2.2 kHz keeps the bolt dark
    al=np.exp(-2*np.pi*2200/SR);z=np.zeros(n);acc=0.
    for i in range(n):acc=(1-al)*y[i]+al*acc;z[i]=acc
    z=np.tanh(z*1.3)/np.tanh(1.3);z=lp(z,3500);o=int(.08*SR);z[-o:]*=np.linspace(1,0,o)**1.5;z*=.2/(np.sqrt((z**2).mean())+1e-9);pk=np.abs(z).max()
    if pk>.95:z*=.95/pk
    p=os.path.join(OUT,k+'.mp3');enc(z[:,None],1,p);s_=os.path.getsize(p);tot+=s_;print(k,'%.2fs'%du,s_)
  print('total',tot)
main()
