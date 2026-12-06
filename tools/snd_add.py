#!/usr/bin/env python3
"""Add or replace clips in the sound pack (src/data/sndpack.html) without the original kits.

build_snd.py rebuilds the whole pack from the CC0 kits, which are not kept in the repository. This adds clips cut from
other files to the pack that is already there, encoded the same way (mono, 22.05 kHz, 48 kbit MP3, base64).

  python3 tools/snd_add.py DIR      DIR holds the source files named in EXTRA

Sources (supplied by the user on 14 Nov 2026; the file names follow Pixabay's pattern, whose licence allows use in a
game without credit but not passing the files on by themselves, so the files are not kept in the repository):
  zip-laser-10x-burst-37028.mp3                        about ten laser zips in 1.1 s (Freesound community, via Pixabay)
  robot-6282.mp3, grenade_fire_explosion_05-96471.mp3, emp-blast-107780.mp3, hacking_glitching-98305.mp3 (Freesound community),
  alarm-451404.mp3 (jeremayjimenez), boarding_music_total-war-epic-action-513669.mp3 (audioatlant): all via Pixabay, 5 Dec 2026
  freesound_community-short-beep-countdown-81121.mp3   three 420 Hz beeps a second apart, then a 720 Hz beep
  benvibrant-hyper-jump-sfx-562716.mp3                 a 4.8 s charge, the jump's blast at 4.80 s, a tail to about 9.5 s
"""
import subprocess,json,base64,os,sys,re,numpy as np
SR=22050;SR_BASE=SR
HERE=os.path.dirname(os.path.abspath(__file__));PACK=os.path.join(HERE,'..','src','data','sndpack.html')
# name: (file ending, start s, length s, fade-in s, fade-out s, level)
#   level ('rms',x): scale the whole clip to that rms; ('win',a,b,x): scale so the stretch from a to b s (of the clip) has rms x
EXTRA={
 'cdBeep':('short-beep-countdown-81121.mp3',0.0,0.56,.005,.012,('rms',.12)),
 'cdGo':('short-beep-countdown-81121.mp3',3.0,0.53,.005,.05,('rms',.12)),
 'hjump':('hyper-jump-sfx-562716.mp3',0.0,9.6,.02,1.5,('win',4.8,6.5,.2)),
 # (5 Dec 2026) one zip cut from the user's ten-zip burst: the base laser shot on foot, reshaped in the game for each weapon
 'zip':('zip-laser-10x-burst-37028.mp3',0.04,0.135,.002,.07,('rms',.16)),
 # robot and drone voices cut from the user's 21 s of robot sounds: a chirp, a falling scan tone, a power-down, a blip, a servo whir, a steady hum
 'rbChirp':('robot-6282.mp3',0.05,0.35,.004,.04,('rms',.12)),'rbScan':('robot-6282.mp3',0.8,0.45,.004,.05,('rms',.12)),'rbDown':('robot-6282.mp3',2.1,1.2,.01,.3,('rms',.12)),
 'rbBlip':('robot-6282.mp3',3.9,0.3,.004,.04,('rms',.1)),'rbWhir':('robot-6282.mp3',7.0,0.6,.02,.1,('rms',.12)),'rbHum':('robot-6282.mp3',10.05,0.5,.06,.06,('rms',.12)),
 # grenades: the launch and the blast
 'gnFire':('grenade_fire_explosion_05-96471.mp3',0.0,0.5,.003,.1,('rms',.16)),'gnBoom':('grenade_fire_explosion_05-96471.mp3',0.55,1.7,.004,.7,('rms',.2)),
 'emp':('emp-blast-107780.mp3',0.0,1.4,.02,.5,('rms',.16)),
 # the alarm: one two-second cycle, quiet at both ends so it loops
 'alarmL':('alarm-451404.mp3',4.0,2.0,.005,.02,('rms',.1)),
 # hacking: a working texture and a harsher glitch
 'hkLoop':('hacking_glitching-98305.mp3',0.5,1.2,.05,.05,('rms',.1)),'hkGl':('hacking_glitching-98305.mp3',3.3,0.45,.004,.08,('rms',.12)),
 # boarding music: the main body of the user's track (0.85 s to 34.4 s), stereo at 128 kbit and 44.1 kHz, the track's own rate, so nothing is resampled (the first cut, mono at 64 kbit, was grainy: user, 5 Dec 2026); the game restarts it over its own dying last second
 'bdMusic':('boarding_music_total-war-epic-action-513669.mp3',0.85,33.55,.01,.3,('rms',.12),{'sr':44100,'br':'128k','ch':2}),
}
# clips whose timing matters keep their leading quiet; the beeps lose theirs
KEEP_LEAD={'hjump','alarmL','hkLoop','bdMusic','rbHum'}
def find(d,end):
  for f in sorted(os.listdir(d)):
    if f.endswith(end):return os.path.join(d,f)
  raise FileNotFoundError(end+' in '+d)
def load(f,SR=SR,ch=1):
  r=subprocess.run(['ffmpeg','-v','quiet','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True);return np.frombuffer(r.stdout,np.float32).copy().reshape(-1,ch)
def enc(x,SR=SR,br='48k'):
  p=subprocess.run(['ffmpeg','-v','quiet','-f','f32le','-ar',str(SR),'-ac',str(x.shape[1]),'-i','-','-c:a','libmp3lame','-b:a',br,'-f','mp3','-'],input=x.astype(np.float32).tobytes(),capture_output=True,check=True);return p.stdout
def main(d):
  SR0=SR_BASE
  h=open(PACK).read();m=re.match(r'(<script[^>]*>)(.*)(</script>)\s*$',h,re.S);pack=json.loads(m.group(2))
  for k,E in EXTRA.items():
    end,st,du,fi,fo,lv=E[:6];O=E[6] if len(E)>6 else {};SR=O.get('sr',SR0)
    try:f=find(d,end)
    except FileNotFoundError:print(k,'source not in',d,': kept as it is');continue
    x=load(f,SR,O.get('ch',1));a=int(st*SR);x=x[a:a+int(du*SR)].copy()
    if k not in KEEP_LEAD:
      nz=np.where(np.abs(x).max(axis=1)>.01)[0];x=x[max(0,nz[0]-20):] if len(nz) else x
    n=max(1,int(fi*SR));x[:n]*=np.linspace(0,1,n)[:,None];n=max(1,min(len(x),int(fo*SR)));x[-n:]*=(np.linspace(1,0,n)**1.5)[:,None]
    seg=x if lv[0]=='rms' else x[int(lv[1]*SR):int(lv[2]*SR)]
    x=x*(lv[-1]/(np.sqrt((seg**2).mean())+1e-9));pk=np.abs(x).max()
    if pk>.97:x*=.97/pk
    b=enc(x,SR,O.get('br','48k'));pack['d'][k]=base64.b64encode(b).decode();pack['m'][k]=[round(len(x)/SR,3)]
    print(k,'%.2f s'%(len(x)/SR),'%d KB'%(len(b)/1024),'peak %.2f'%np.abs(x).max())
  js=json.dumps(pack,separators=(',',':'));open(PACK,'w').write(m.group(1)+js+m.group(3)+('\n' if h.endswith('\n') else ''))
  print(len(pack['d']),'clips',round(len(js)/1024),'KB')
if __name__=='__main__':main(sys.argv[1])
