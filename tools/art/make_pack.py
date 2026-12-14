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

# ---- graphics phase 2 (Matt, 14 Dec 2026): the effects atlas. A 4 x 4 sheet of 128 px cells, premultiplied: a light cell has
# alpha 0 (it only adds light), a smoke cell carries its cover in alpha and a dim grey in rgb. The renderer tints each cell
# with the particle's own colour (src/persist/1661_gfxfx.js, RFX.cell names the cells).
FR=256
def _uv(fr=None):
  fr=fr or FR
  yy,xx=np.mgrid[0:fr,0:fr];u=(xx+.5)/fr*2-1;v=(yy+.5)/fr*2-1;return u,v,np.hypot(u,v),np.arctan2(v,u)
def _edge(r,a=.86,b=1.):return np.clip((b-r)/(b-a),0,1)
def fx_flare():
  u,v,r,a=_uv();core=np.exp(-r*r/.006)+.55*np.exp(-r*r/.03);halo=.3*np.exp(-r*r/.16)
  ray=lambda ang,w,L:np.exp(-((u*np.sin(ang)-v*np.cos(ang))/w)**2)*np.clip(1-r/L,0,1)**2
  rays=sum(ray(k*np.pi/2,.022,1.)for k in range(2))*.9+sum(ray(np.pi/4+k*np.pi/2,.016,.55)for k in range(2))*.45
  L=np.clip(core+halo+rays,0,1)*_edge(r);return L,None
def fx_glow():
  u,v,r,a=_uv();n=fbm(FR,np.random.default_rng(21),4,6);L=np.exp(-r*r*3.2)*(.88+.24*n)+.6*np.exp(-r*r/.02);return np.clip(L,0,1)*_edge(r),None
def fx_spark():
  u,v,r,a=_uv();t=(u+1)/2;body=np.exp(-(v/.16)**2)*t**1.6;core=np.exp(-(v/.055)**2)*t**3;head=np.exp(-(((u-.82)/.16)**2+(v/.2)**2))
  L=np.clip(body*.7+core*.8+head*.9,0,1)*np.clip((1-np.abs(u))/.06,0,1);return L,None
def fx_ember():
  u,v,r,a=_uv();n=fbm(FR,np.random.default_rng(23),5,5);d=np.clip(1-r/(.5+.45*n),0,1);d=d*d*(3-2*d)
  L=np.clip(d*(.55+.7*n)+.7*np.exp(-r*r/.03),0,1)*_edge(r);return L,None
def fx_smoke(seed):
  u,v,r,a=_uv();g=np.random.default_rng(seed);n1=fbm(FR,g,5,4);n2=fbm(FR,g,5,8);n3=fbm(FR,g,4,16)
  cov=np.clip(1-r/(.6+.45*n1),0,1);cov=cov*cov*(3-2*cov);cov*=np.clip(.55+.75*n2,0,1)*(.85+.3*n3);cov=np.clip(cov*1.9,0,1)*_edge(r,.8)
  shade=np.clip(.62+.3*n2+.25*(-v)+.12*(-u)-.2*r,0,1);return shade*cov,cov
def fx_ring():
  u,v,r,a=_uv();n=fbm(FR,np.random.default_rng(29),5,6);rr=r+.07*(n-.5)
  L=np.exp(-((rr-.76)/.055)**2)*(.55+.7*n)+.16*np.exp(-((rr-.55)/.22)**2);return np.clip(L,0,1)*_edge(r,.9),None
def fx_hex():
  u,v,r,a=_uv();S=.16;x=u/S;y=v/S
  # pointy-top hexagons of circumradius 1: round to the nearest centre in cube coordinates, then the hexagonal distance
  q=(np.sqrt(3)/3*x-y/3);rq=2/3*y;cx=q;cz=rq;cy=-cx-cz
  rx,ry,rz=np.round(cx),np.round(cy),np.round(cz);dx,dy,dz=np.abs(rx-cx),np.abs(ry-cy),np.abs(rz-cz)
  m1=(dx>dy)&(dx>dz);m2=(~m1)&(dy>dz);rx=np.where(m1,-ry-rz,rx);ry=np.where(m2,-rx-rz,ry);rz=np.where(~m1&~m2,-rx-ry,rz)
  hx=np.sqrt(3)*(rx+rz/2);hy=1.5*rz;px=np.abs(x-hx);py=np.abs(y-hy);m=np.maximum(px,px*.5+py*np.sqrt(3)/2)/(np.sqrt(3)/2)
  line=np.exp(-((1-m)/.1)**2);fall=np.clip(1-r,0,1)**1.1
  L=line*(.35+.9*fall)*.9*np.clip(1-r,0,1)**.4+.3*np.exp(-r*r/.06)+.3*np.exp(-((r-.9)/.07)**2);return np.clip(L,0,1)*_edge(r,.95),None
def fx_star():
  u,v,r,a=_uv();sp=np.abs(np.cos(a*3))**18;L=np.exp(-r*r/.01)+np.clip(1-r/(.25+.75*sp),0,1)**3*.9+.25*np.exp(-r*r/.12)
  return np.clip(L,0,1)*_edge(r),None
FX_CELLS=[('flare',fx_flare),('glow',fx_glow),('spark',fx_spark),('ember',fx_ember),('smoke0',lambda:fx_smoke(31)),('smoke1',lambda:fx_smoke(37)),
  ('smoke2',lambda:fx_smoke(41)),('smoke3',lambda:fx_smoke(43)),('ring',fx_ring),('hex',fx_hex),('star',fx_star)]
# Binbun's flares, rings and flashes (CC0, tools/art/binbun/): light cells, their grey as brightness
BB=os.path.join(os.path.dirname(os.path.abspath(__file__)),'binbun')
def fx_bb(k):
  def f():return np.asarray(Image.open(os.path.join(BB,k+'.png')).convert('L').resize((FR,FR),Image.LANCZOS),np.float32)/255,None
  return f
FX_CELLS+=[('b'+k,fx_bb(k))for k in('ring','ring2','flash','front')]
# Kenney's Particle Pack (CC0, tools/art/kenney/): its smoke puffs replace ours (brightness as cover, a little brighter where
# denser), and its fire_01 is the ember
KN=os.path.join(os.path.dirname(os.path.abspath(__file__)),'kenney')
def _kn(k):return np.asarray(Image.open(os.path.join(KN,k+'.png')).convert('L').resize((FR,FR),Image.LANCZOS),np.float32)/255
def fx_ksmoke(k):
  def f():
    L=_kn(k);u,v,r,a=_uv();cov=np.clip(L*1.25,0,1)*_edge(r,.85);shade=np.clip(.55+.45*L+.15*(-v),0,1);return shade*cov,cov
  return f
for i,k in enumerate(('smoke_01','smoke_02','smoke_04','smoke_05')):FX_CELLS[[c[0] for c in FX_CELLS].index('smoke%d'%i)]=('smoke%d'%i,fx_ksmoke(k))
FX_CELLS[[c[0] for c in FX_CELLS].index('ember')]=('ember',lambda:(np.clip(_kn('fire_01')*1.2,0,1),None))
# phase 2's second pass: a muzzle flash pointing along +u (its root at the left edge), a wavy beam sheath along u, a scorch burst
# for beam hits, an acid splotch (Brood spores) and two flames (burning hulls and wrecks). The muzzle and beam are stored turned.
def _klight(k,gain=1.15):return lambda:(np.clip(_kn(k)*gain,0,1),None)
FX_CELLS+=[('muzzle',_klight('muzzle_02')),('beam',_klight('trace_03')),('scorch',_klight('scorch_01')),('acid',_klight('dirt_01',1.3)),
  ('flame',_klight('flame_02',1.25)),('flame2',_klight('flame_04',1.25))]
GRID=5
def fxatlas():
  out=np.zeros((FR*GRID,FR*GRID,4),np.float32)
  for i,(nm,fn) in enumerate(FX_CELLS):
    L,a=fn();y0,x0=(i//GRID)*FR,(i%GRID)*FR;out[y0:y0+FR,x0:x0+FR,:3]=L[...,None];out[y0:y0+FR,x0:x0+FR,3]=0 if a is None else a
  return np.clip(out*255,0,255).astype(np.uint8)

# the fireball (phase 2 replaces phase 1's stand-in): 16 frames of a blast that flashes white-hot, rolls out as turbulent fire
# that cools from yellow through orange to dull red and breaks up into sooty smoke. The noise drifts outward frame to frame, so
# it billows rather than just growing.
def boom2(fr=128,N=4):
  out=np.zeros((fr*N,fr*N,4),np.float32);u,v,rr,ang=_uv(fr)
  g=np.random.default_rng(1658);A=[fbm(fr*2,g,5,5)for _ in range(3)]
  def samp(F,s,ox,oy):
    xs=((u*s*.5+.5)*fr+ox).astype(int)%(fr*2);ys=((v*s*.5+.5)*fr+oy).astype(int)%(fr*2);return F[ys,xs]
  # lumps: a cluster of noisy balls that roll outward, so the silhouette is lumpy and keeps changing
  B=[(g.uniform(0,6.283),g.uniform(.05,.36),g.uniform(.14,.3))for _ in range(16)]+[(0,0,.38)]
  # black-body-ish ramp: white, yellow, orange, red, dark
  RP=np.array([[0,.05,.02,.01],[.25,.55,.1,.02],[.5,1,.42,.07],[.75,1,.78,.3],[1,1,.98,.85]])
  def ramp(T):return np.stack([np.interp(T,RP[:,0],RP[:,k])for k in (1,2,3)],-1)
  for i in range(N*N):
    t=i/(N*N-1);grow=.75+.9*t**.5
    n0=samp(A[0],1.3-.4*t,i*3,i*2);n1=samp(A[1],2.2,-i*4,i*3);n2=samp(A[2],3.6,i*5,-i*4)
    wu=u+.22*(n1-.5)*grow;wv=v+.22*(n2-.5)*grow;D=np.zeros_like(rr)
    for (an,dist,sz) in B:
      cx,cy=np.cos(an)*dist*grow,np.sin(an)*dist*grow;s=sz*grow;d=np.hypot(wu-cx,wv-cy)/(s*(.55+.9*n0))
      D=np.maximum(D,np.clip(1-d,0,1))
    D=np.clip(D*1.6,0,1);D=D*D*(3-2*D)
    heat=np.clip(1.35-t*1.9,0,1.35);T=np.clip(D*heat*(.55+.6*n1)*(.75+.4*n2),0,1)
    em=ramp(T)*np.clip(T*2.2,0,1)[...,None]
    if t<.14:em+=(np.exp(-rr*rr/(.04+.6*t))*(1-t/.14)*1.3)[...,None]
    smoke=np.clip(D*(.35+1.1*t)*(.6+.55*n0),0,1)*np.clip((1-t)/.35,0,1)
    lit=np.clip(.45+.5*(-v)+.25*n2,0,1)
    soot=(.04+.09*lit)[...,None]*np.array([1,.9,.8])
    edge=_edge(rr,.8,.99);em*=edge[...,None];smoke*=edge
    a=np.clip(smoke*(1-np.clip(heat,0,1)*.7),0,1);rgb=np.clip(em+soot*a[...,None],0,1)
    y0,x0=(i//N)*fr,(i%N)*fr;out[y0:y0+fr,x0:x0+fr,:3]=rgb;out[y0:y0+fr,x0:x0+fr,3]=a
  return np.clip(out*255,0,255).astype(np.uint8)

def png(arr,mode):
  b=io.BytesIO();Image.fromarray(arr,mode).save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()

pack={'v':1,'tex':{}}
h=hull();pack['tex']['hull']={'w':256,'h':256,'wrap':'repeat','mean':round(float(h.mean())/255,4),'png':png(h,'L')}
bm=boom2();pack['tex']['boom']={'w':512,'h':512,'frames':[4,4],'premul':1,'png':png(bm,'RGBA')}
fa=fxatlas();pack['tex']['fx']={'w':FR*GRID,'h':FR*GRID,'cells':[c[0] for c in FX_CELLS],'grid':[GRID,GRID],'premul':1,'png':png(fa,'RGBA')}
Image.fromarray(fa,'RGBA').save('/tmp/art_fx.png')
for k,p in SOURCES.items():
  im=Image.open(p).convert('RGBA');pack['tex'][k]={'w':im.width,'h':im.height,'png':png(np.array(im),'RGBA')}
os.makedirs(os.path.join(ROOT,'test','art'),exist_ok=True)
f=os.path.join(ROOT,'test','art','pack1.json');open(f,'w').write(json.dumps(pack,separators=(',',':')))
Image.fromarray(h,'L').save('/tmp/art_hull.png');Image.fromarray(bm,'RGBA').save('/tmp/art_boom.png')
print('wrote',f,os.path.getsize(f),'bytes')
