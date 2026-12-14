#!/usr/bin/env python3
# The art pack (graphics phase 1, Matt, 14 Dec 2026): textures the renderer loads from a file beside the page instead of having
# them inlined in it (src/persist/1634_gfxbloom.js, rgxArt). Writes test/art/pack1.json: {v, tex:{name:{w,h,png,...}}}, each PNG
# a data URL. Phase 1's textures are drawn here from noise (original work, free to use); later phases add CC0 textures from the
# Kenney, Quaternius and KayKit kits by listing them in SOURCES below.
#   hull: a tileable 256 x 256 grey of hull plates (seams, rivets, grime), multiplied over ship and station faces
#   boom: a 4 x 4 flipbook (128 px a frame) of a fireball turning to smoke, premultiplied: rgb is light, alpha is smoke
# usage: python3 tools/art/make_pack.py
import numpy as np, json, base64, io, os
from PIL import Image
R=np.random.default_rng(1634)
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
SOURCES={}  # name: path of a CC0 PNG to pack as is (phases 2 and on)

def blur_noise(n,scale,rng):
  # tileable, isotropic noise: white noise low-passed in frequency (no grid, so no square lumps), scaled to 0..1
  w=rng.standard_normal((n,n));k=np.fft.fftfreq(n)[:,None]**2+np.fft.fftfreq(n)[None,:]**2
  f=np.real(np.fft.ifft2(np.fft.fft2(w)*np.exp(-k*(n/scale)**2*9)));f-=f.min();return f/(f.max()+1e-9)
def fbm(n,rng,o=5,c0=4):
  s=np.zeros((n,n));a=1;t=0
  for k in range(o):s+=a*blur_noise(n,c0*2**k,rng);t+=a;a*=.5
  s/=t;s-=s.min();return s/(s.max()+1e-9)

def hull(n=256):
  img=np.ones((n,n));cell=n//8;owner=-np.ones((8,8),int);k=0;plates=[]
  for y in range(8):
    for x in range(8):
      if owner[y,x]>=0:continue
      w=1+int(R.integers(0,3));h=1+int(R.integers(0,2))
      w=min(w,8-x);h=min(h,8-y)
      while w>1 and (owner[y:y+h,x:x+w]>=0).any():w-=1
      while h>1 and (owner[y:y+h,x:x+w]>=0).any():h-=1
      owner[y:y+h,x:x+w]=k;plates.append((x,y,w,h));k+=1
  for (x,y,w,h) in plates:
    x0,y0,x1,y1=x*cell,y*cell,(x+w)*cell,(y+h)*cell;img[y0:y1,x0:x1]*=.9+.13*R.random()
    img[y0:y0+2,x0:x1]*=.62;img[y0:y1,x0:x0+2]*=.62;img[y0+2:y0+3,x0:x1]*=1.08;img[y0:y1,x0+2:x0+3]*=1.06
    for (rx,ry) in [(x0+6,y0+6),(x1-6,y0+6),(x0+6,y1-6),(x1-6,y1-6)]:
      img[ry-1:ry+2,rx-1:rx+2]*=.72;img[ry-1,rx-1]*=1.3
    if R.random()<.25:  # a vent grille on some plates
      gx,gy=x0+cell//4,y0+cell//3
      for r in range(0,cell//3,4):img[gy+r:gy+r+2,gx:gx+cell//2]*=.7
  g=fbm(n,R,5,4);img*=.86+.18*g
  st=fbm(n,R,4,16);img*=1-.08*np.clip((st-.55)*6,0,1)
  return np.clip(img*235,0,255).astype(np.uint8)

def boom(fr=128,N=4):
  out=np.zeros((fr*N,fr*N,4),np.float32);yy,xx=np.mgrid[0:fr,0:fr];u=(xx+.5)/fr*2-1;v=(yy+.5)/fr*2-1;rr=np.hypot(u,v);ang=np.arctan2(v,u)
  nz=[fbm(fr,np.random.default_rng(7+k),5,6) for k in range(3)]
  for i in range(N*N):
    t=i/(N*N-1);rad=.5+.42*t**.6
    turb=nz[0]*.6+nz[1]*.4;d=np.clip(1-(rr/(rad*(.45+1.1*turb))),0,1);d=np.clip(d*(.7+.7*nz[2]),0,1);d=d*d*(3-2*d)
    fire=np.clip((1-t*1.35),0,1)**1.4;hot=np.clip(d*1.6-.3,0,1)
    col=np.stack([np.ones_like(d),.38+.55*hot,.08+.75*hot**2],-1)
    em=(np.clip(d*1.5,0,1)*fire*(.35+1.2*nz[2]))[...,None]*col
    smoke=np.clip(d*(.25+.95*t)*(1-t**2.5)*(.6+.6*nz[1]),0,1)
    sc=(.06+.12*nz[0])[...,None]*np.array([1,.9,.8])
    edge=np.clip((.97-rr)/.17,0,1);em*=edge[...,None];smoke*=edge
    rgb=np.clip(em+sc*smoke[...,None],0,1);a=smoke*(1-fire*.6)
    y0,x0=(i//N)*fr,(i%N)*fr;out[y0:y0+fr,x0:x0+fr,:3]=rgb;out[y0:y0+fr,x0:x0+fr,3]=a
  return np.clip(out*255,0,255).astype(np.uint8)

def png(arr,mode):
  b=io.BytesIO();Image.fromarray(arr,mode).save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()

pack={'v':1,'tex':{}}
h=hull();pack['tex']['hull']={'w':256,'h':256,'wrap':'repeat','mean':round(float(h.mean())/255,4),'png':png(h,'L')}
bm=boom();pack['tex']['boom']={'w':512,'h':512,'frames':[4,4],'premul':1,'png':png(bm,'RGBA')}
for k,p in SOURCES.items():
  im=Image.open(p).convert('RGBA');pack['tex'][k]={'w':im.width,'h':im.height,'png':png(np.array(im),'RGBA')}
os.makedirs(os.path.join(ROOT,'test','art'),exist_ok=True)
f=os.path.join(ROOT,'test','art','pack1.json');open(f,'w').write(json.dumps(pack,separators=(',',':')))
Image.fromarray(h,'L').save('/tmp/art_hull.png');Image.fromarray(bm,'RGBA').save('/tmp/art_boom.png')
print('wrote',f,os.path.getsize(f),'bytes')
