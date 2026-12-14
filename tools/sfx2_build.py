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
 # afterburner
 'jet':('AEROJet_Blast Off Clean',5.0,2.2,.15,1.0,.12,1),
}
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
  subprocess.run(['ffmpeg','-v','quiet','-y','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-','-c:a','libmp3lame','-b:a','128k' if ch==2 else '96k',path],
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
  print('total',tot)
main()
