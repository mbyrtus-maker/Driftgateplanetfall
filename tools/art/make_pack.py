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
# ---- graphics phase 3 (Matt, 14 Dec 2026): ships and stations. Each side its own hull plating (a grey multiplied over the hull's
# colours, laid on from the model's own coordinates by src/persist/1673_gfxships.js), packed three sides to a texture:
#   hullA: r Halcyon (clean pale panels), g Varkesh (heavy armour plates), b Ostrova (industrial ribbed plating)
#   hullB: r the Unbound (scuffed scrap patches), g the Freehold and every other civil hull (riveted courses), b the Brood (chitin and veins)
#   hullL: lights. r steady panel lights and strips, g running lights (they blink, in the side's colour), b rows of station windows
# All tileable, 256 px, drawn here from noise and rectangles (original work).
HN=256
G3=np.random.default_rng(1673)
def _rect(img,x0,y0,x1,y1,f,mul=True):
  # a wrapped rectangle
  ys=np.arange(y0,y1)%HN;xs=np.arange(x0,x1)%HN
  if mul:img[np.ix_(ys,xs)]*=f
  else:img[np.ix_(ys,xs)]=f
def _panels(cols,rows,maxw,maxh,rng):
  owner=-np.ones((rows,cols),int);out=[];k=0
  for y in range(rows):
    for x in range(cols):
      if owner[y,x]>=0:continue
      w=min(1+int(rng.integers(0,maxw)),cols-x);h=min(1+int(rng.integers(0,maxh)),rows-y)
      while w>1 and (owner[y:y+h,x:x+w]>=0).any():w-=1
      while h>1 and (owner[y:y+h,x:x+w]>=0).any():h-=1
      owner[y:y+h,x:x+w]=k;out.append((x,y,w,h));k+=1
  return out
def _scratch(img,n,rng,lo=.8,hi=1.12,L=(8,40)):
  for _ in range(n):
    x,y=rng.uniform(0,HN,2);a=rng.uniform(0,np.pi);l=rng.uniform(*L);f=rng.uniform(lo,hi)
    for t in np.arange(0,l,.7):img[int(y+np.sin(a)*t)%HN,int(x+np.cos(a)*t)%HN]*=f
def hull_halcyon():
  img=np.ones((HN,HN));c=HN//4
  for (x,y,w,h) in _panels(4,4,2,2,G3):
    x0,y0,x1,y1=x*c,y*c,(x+w)*c,(y+h)*c;_rect(img,x0,y0,x1,y1,.975+.05*G3.random())
    # a soft sheen down each panel, a hairline seam and its lit edge
    for r in range(y0,y1):img[r%HN,x0:x1]*=1.02-.04*(r-y0)/(y1-y0)
    _rect(img,x0,y0,x1,y0+1,.72);_rect(img,x0,y0,x0+1,y1,.72);_rect(img,x0,y0+1,x1,y0+2,1.05);_rect(img,x0+1,y0,x0+2,y1,1.04)
    if G3.random()<.35:  # a flush access hatch
      hx,hy=x0+c//4,y0+c//4;hw,hh=c//2,c//3
      _rect(img,hx,hy,hx+hw,hy+1,.86);_rect(img,hx,hy+hh,hx+hw,hy+hh+1,.86);_rect(img,hx,hy,hx+1,hy+hh,.86);_rect(img,hx+hw,hy,hx+hw+1,hy+hh+1,.86)
  img*=.985+.03*fbm(HN,G3,3,3);return img
def hull_varkesh():
  img=np.ones((HN,HN));c=HN//8
  for (x,y,w,h) in _panels(8,8,3,2,G3):
    x0,y0,x1,y1=x*c,y*c,(x+w)*c,(y+h)*c;_rect(img,x0,y0,x1,y1,.86+.22*G3.random())
    # a deep seam, a bevel lit from the top left, shadowed bottom right
    _rect(img,x0,y0,x1,y0+3,.5);_rect(img,x0,y0,x0+3,y1,.5);_rect(img,x0+3,y0+3,x1,y0+5,1.14);_rect(img,x0+3,y0+3,x0+5,y1,1.1)
    _rect(img,x0+3,y1-2,x1,y1,.84);_rect(img,x1-2,y0+3,x1,y1,.86)
    # bolts along the plate's edge
    for bx in range(x0+9,x1-5,12):
      for by in (y0+9,y1-7):
        if by>y0+6:_rect(img,bx,by,bx+3,by+3,.6);_rect(img,bx,by,bx+1,by+1,1.5)
  _scratch(img,26,G3,.78,1.15,(10,46))
  img*=.9+.16*fbm(HN,G3,4,5);return img
def hull_ostrova():
  img=np.ones((HN,HN));c=HN//4;yy,xx=np.mgrid[0:HN,0:HN]
  for (x,y,w,h) in _panels(4,4,2,1,G3):
    x0,y0,x1,y1=x*c,y*c,(x+w)*c,(y+h)*c;r=G3.random();ys=np.arange(y0+4,y1-3)%HN;xs=np.arange(x0+4,x1-3)%HN
    if r<.55:img[np.ix_(ys,xs)]*=(1+.11*np.sin((np.arange(y0+4,y1-3)-y0)*2*np.pi/8))[:,None]      # ribs along the panel
    elif r<.75:img[np.ix_(ys,xs)]*=(1+.1*np.sin((np.arange(x0+4,x1-3)-x0)*2*np.pi/8))[None,:]     # ribs across it
    else:
      _rect(img,x0+c//4,y0+c//4,x1-c//4,y1-c//4,.9)
      for q in range(y0+c//4+3,y1-c//4-2,5):_rect(img,x0+c//4+3,q,x1-c//4-3,q+2,.62)             # a louvred vent
    _rect(img,x0,y0,x1,y0+2,.58);_rect(img,x0,y0,x0+2,y1,.58);_rect(img,x0+2,y0+2,x1,y0+3,1.1);_rect(img,x0+2,y0+2,x0+3,y1,1.07)
  # a conduit run across the tile, with clamps
  for (py,ph) in ((90,7),(218,5)):
    for i in range(ph):_rect(img,0,py+i,HN,py+i+1,1.0+.16*np.sin(np.pi*(i+.5)/ph)-.03)
    _rect(img,0,py+ph,HN,py+ph+2,.7)
    for cx in range(20,HN,64):_rect(img,cx,py-1,cx+5,py+ph+1,.74)
  img*=.93+.1*fbm(HN,G3,4,5);return img
def hull_pirate():
  img=.9+.2*fbm(HN,G3,4,3);rust=fbm(HN,G3,5,5)
  for _ in range(15):
    x0,y0=int(G3.integers(0,HN)),int(G3.integers(0,HN));w,h=int(G3.integers(26,84)),int(G3.integers(20,64));f=.72+.44*G3.random()
    _rect(img,x0,y0,x0+w,y0+h,f*(.96+.08*G3.random()),mul=False);_rect(img,x0,y0,x0+w,y0+2,.55);_rect(img,x0,y0,x0+2,y0+h,.55);_rect(img,x0,y0+h-2,x0+w,y0+h,.6);_rect(img,x0+w-2,y0,x0+w,y0+h,.6)
    # a weld bead round the patch
    for bx in range(x0+5,x0+w-4,7):_rect(img,bx,y0+3,bx+3,y0+5,1.28);_rect(img,bx,y0+h-5,bx+3,y0+h-3,1.2)
    for by in range(y0+6,y0+h-5,7):_rect(img,x0+3,by,x0+5,by+3,1.25);_rect(img,x0+w-5,by,x0+w-3,by+3,1.2)
  img*=1-.3*np.clip((rust-.56)*5,0,1)
  _scratch(img,70,G3,.72,1.2,(6,34));img*=.9+.18*fbm(HN,G3,4,8);return img
def hull_freehold():
  img=np.ones((HN,HN));rows=6;rh=HN/rows;bw=64
  for r in range(rows):
    y0=int(round(r*rh));y1=int(round((r+1)*rh));off=(bw//2)*(r%2)
    for b in range(HN//bw):
      x0=b*bw+off;x1=x0+bw;t=G3.random();_rect(img,x0,y0,x1,y1,1.1 if t>.86 else .93+.1*G3.random())
      if t<.1:  # a hazard-striped strip along one course
        for d in range(8,bw-8):
          if ((d+0)//6)%2:_rect(img,x0+d,int(y0+rh*.38),x0+d+1,int(y0+rh*.62),.72)
      _rect(img,x0,y0,x1,y0+2,.62);_rect(img,x0,y0,x0+2,y1,.62);_rect(img,x0+2,y0+2,x1,y0+3,1.09)
      for (rx,ry) in ((x0+7,y0+7),(x1-6,y0+7),(x0+7,y1-6),(x1-6,y1-6)):_rect(img,rx,ry,rx+2,ry+2,.66);_rect(img,rx,ry,rx+1,ry+1,1.4)
  _scratch(img,18,G3,.84,1.1,(8,30));img*=.93+.11*fbm(HN,G3,4,5);return img
def hull_brood():
  # chitin: tileable Voronoi cells, domed, with dark cracks between them; over it a net of veins (the bright lines glow in the game)
  n=46;P=G3.uniform(0,HN,(n,2));yy,xx=np.mgrid[0:HN,0:HN];d1=np.full((HN,HN),1e9);d2=np.full((HN,HN),1e9);idx=np.zeros((HN,HN),int)
  for i,(px,py) in enumerate(P):
    dx=np.abs(xx-px);dx=np.minimum(dx,HN-dx);dy=np.abs(yy-py);dy=np.minimum(dy,HN-dy);d=np.hypot(dx,dy*1.25)
    m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));idx=np.where(m,i,idx);d1=np.where(m,d,d1)
  edge=d2-d1;tone=(.5+.2*G3.random(n))[idx];cell=tone*(.78+.3*np.clip(edge/14,0,1))*np.clip(.35+edge/3.2,0,1)
  a=fbm(HN,G3,4,4);b=fbm(HN,G3,4,6)
  def ridge(f,w):
    g=np.abs(f-np.median(f));return np.clip(1-g/w,0,1)**2
  v=np.maximum(ridge(a,.05),ridge(b,.04)*.9)
  img=cell*(.88+.24*fbm(HN,G3,4,8));img=np.maximum(img*(1-.4*np.clip(v*2,0,1)),v*1.22);return img
def hull_lights():
  out=np.zeros((HN,HN,3));yy,xx=np.mgrid[0:HN,0:HN]
  def dot(ch,px,py,r,a=1.):
    dx=np.abs(xx-px);dx=np.minimum(dx,HN-dx);dy=np.abs(yy-py);dy=np.minimum(dy,HN-dy);out[...,ch]=np.maximum(out[...,ch],a*np.exp(-(dx*dx+dy*dy)/(r*r)))
  # steady panel lights: points near plate corners (the plate grids share a 32 px pitch) and a few short strips
  for _ in range(9):dot(0,int(G3.integers(0,8))*32+10,int(G3.integers(0,8))*32+10,1.7,1.)
  for _ in range(4):
    x0,y0=int(G3.integers(0,8))*32+8,int(G3.integers(0,8))*32+20
    if G3.random()<.5:_rect(out[...,0],x0,y0,x0+14,y0+2,1.,mul=False)
    else:_rect(out[...,0],x0,y0,x0+2,y0+14,1.,mul=False)
  # running lights: three to a tile
  for (px,py) in ((46,54),(174,118),(110,214)):dot(1,px,py,2.3,1.)
  # station windows: two rows, most of them lit, each a little different
  for (wy,wh,step,p) in ((70,9,12,.72),(84,9,12,.55),(196,7,16,.5)):
    for wx in range(4,HN-6,step):
      if G3.random()<p:_rect(out[...,2],wx,wy,wx+6,wy+wh,.55+.45*G3.random(),mul=False)
  return out
def _u8(a):return np.clip(a*255,0,255).astype(np.uint8)
def hullsets():
  A=[hull_halcyon(),hull_varkesh(),hull_ostrova()];B=[hull_pirate(),hull_freehold(),hull_brood()]
  # each plating is scaled to sit in 0..1 with its mean stored, so the renderer keeps a hull's overall brightness
  def pk(L):
    L=[np.clip(x*.82,0,1) for x in L];return _u8(np.stack(L,-1)),[round(float(x.mean()),4) for x in L]
  return pk(A),pk(B),_u8(hull_lights())
(hA,mA),(hB,mB),hL=hullsets()
pack['tex']['hullA']={'w':HN,'h':HN,'wrap':'repeat','mean':mA,'png':png(hA,'RGB')}
pack['tex']['hullB']={'w':HN,'h':HN,'wrap':'repeat','mean':mB,'png':png(hB,'RGB')}
pack['tex']['hullL']={'w':HN,'h':HN,'wrap':'repeat','png':png(hL,'RGB')}
for i,k in enumerate(('halcyon','varkesh','ostrova')):Image.fromarray(hA[...,i],'L').save('/tmp/art_hull_%s.png'%k)
for i,k in enumerate(('pirate','freehold','brood')):Image.fromarray(hB[...,i],'L').save('/tmp/art_hull_%s.png'%k)
Image.fromarray(hL,'RGB').save('/tmp/art_hull_lights.png')
# ---- graphics phase 4 (Matt, 14 Dec 2026): planets and sky. Ground textures for landings and colony streets, laid over the
# terrain's own colours by src/persist/1676_gfxplanets.js (a grey multiplied over them, as the hull plates are). Drawn here from
# cell patterns and noise in the game's chunky low-poly look (original work), tileable, 256 px, three grounds to a texture:
#   groundA: r rock (faceted stone with cracks), g sand (wind ripples and grain), b pavement (slabs with seams, colony streets)
#   groundB: r grass and moss (tufts), g ice and snow (plates with thin cracks), b gravel (pebbles, a rock world's flats)
G4=np.random.default_rng(1676)
def _cells(npts,rng,n=256):
  # tileable cell pattern: for each pixel the nearest point's index, the distance to it and to the next nearest
  P=rng.uniform(0,n,(npts,2));yy,xx=np.mgrid[0:n,0:n];d1=np.full((n,n),1e9);d2=np.full((n,n),1e9);idx=np.zeros((n,n),int)
  for i,(px,py) in enumerate(P):
    dx=np.abs(xx-px);dx=np.minimum(dx,n-dx);dy=np.abs(yy-py);dy=np.minimum(dy,n-dy);d=np.hypot(dx,dy)
    cl=d<d1;d2=np.where(cl,d1,np.minimum(d2,d));idx=np.where(cl,i,idx);d1=np.where(cl,d,d1)
  return idx,d1,d2
def _norm(img,mean=.5,lo=.12,hi=.95):
  img=img*(mean/img.mean());return np.clip(img,lo,hi)
def ground_rock():
  idx,d1,d2=_cells(46,G4);tone=G4.uniform(.72,1.12,46)[idx];crack=np.clip((d2-d1)/2.6,0,1)
  # each facet shaded across itself, as a flat-shaded low-poly face is
  yy,xx=np.mgrid[0:256,0:256];ang=G4.uniform(0,np.pi*2,46)[idx];sh=1+.07*np.sin((xx*np.cos(ang)+yy*np.sin(ang))/9.)
  idx2,e1,e2=_cells(190,G4);fine=1-.16*(1-np.clip((e2-e1)/1.6,0,1))
  return _norm(tone*sh*(.5+.5*crack)*fine*(.92+.16*fbm(256,G4,4,6)))
def ground_sand():
  yy,xx=np.mgrid[0:256,0:256];w=fbm(256,G4,3,3)*2.2
  rip=.5+.5*np.sin((yy*5+xx*1)/256*2*np.pi*1+w*5+np.sin(xx/256*2*np.pi*2)*.9)
  rip2=.5+.5*np.sin((yy*11-xx*2)/256*2*np.pi+w*9)
  g=G4.random((256,256));grain=np.where(g>.93,1.14,np.where(g<.06,.84,1.))
  return _norm((.8+.2*rip**1.5)*(.93+.07*rip2)*grain*(.9+.2*fbm(256,G4,4,5)))
def ground_pave():
  img=np.ones((256,256))
  for (x,y,w,h) in _panels(8,8,2,2,G4):
    x0,y0,x1,y1=x*32,y*32,(x+w)*32,(y+h)*32;_rect(img,x0,y0,x1,y1,.86+.2*G4.random())
    _rect(img,x0,y0,x1,y0+2,.55);_rect(img,x0,y0,x0+2,y1,.55);_rect(img,x0,y0+2,x1,y0+3,1.07);_rect(img,x0+2,y0,x0+3,y1,1.05)
    if G4.random()<.16:
      for r in range(6,(y1-y0)-6,5):_rect(img,x0+7,y0+r,x1-7,y0+r+2,.8)
    elif G4.random()<.12:_rect(img,x0+10,y0+10,x0+22,y0+22,.72)
  st=fbm(256,G4,4,10);img*=1-.14*np.clip((st-.5)*5,0,1)
  return _norm(img*(.92+.14*fbm(256,G4,4,5)),lo=.2)
def ground_grass():
  idx,d1,d2=_cells(240,G4);tone=G4.uniform(.7,1.2,240)[idx];tuft=np.clip(1.06-d1/16.,.72,1.06)
  idx2,e1,e2=_cells(22,G4);patch=G4.uniform(.86,1.1,22)[idx2]
  return _norm(tone*tuft*patch*(.9+.2*fbm(256,G4,4,5)))
def ground_ice():
  idx,d1,d2=_cells(20,G4);tone=G4.uniform(.9,1.06,20)[idx];crack=np.clip((d2-d1)/1.8,0,1)
  idx2,e1,e2=_cells(90,G4);hair=np.clip((e2-e1)/1.1,0,1)
  g=G4.random((256,256));sp=np.where(g>.985,1.25,1.)
  return _norm(tone*(.55+.45*crack)*(.86+.14*hair)*sp*(.94+.12*fbm(256,G4,4,4)),mean=.62,hi=1.)
def ground_gravel():
  idx,d1,d2=_cells(520,G4);tone=G4.uniform(.6,1.25,520)[idx];edge=np.clip((d2-d1)/2.2,0,1)
  return _norm(tone*(.6+.4*edge)*(.88+.24*fbm(256,G4,4,5)))
gA=[ground_rock(),ground_sand(),ground_pave()];gB=[ground_grass(),ground_ice(),ground_gravel()]
pack['tex']['groundA']={'w':256,'h':256,'wrap':'repeat','mean':[round(float(x.mean()),4) for x in gA],'png':png(_u8(np.stack(gA,-1)),'RGB')}
pack['tex']['groundB']={'w':256,'h':256,'wrap':'repeat','mean':[round(float(x.mean()),4) for x in gB],'png':png(_u8(np.stack(gB,-1)),'RGB')}
for k,x in zip(('rock','sand','pave','grass','ice','gravel'),gA+gB):Image.fromarray(_u8(x),'L').save('/tmp/art_ground_%s.png'%k)
for k,p in SOURCES.items():
  im=Image.open(p).convert('RGBA');pack['tex'][k]={'w':im.width,'h':im.height,'png':png(np.array(im),'RGBA')}
os.makedirs(os.path.join(ROOT,'test','art'),exist_ok=True)
f=os.path.join(ROOT,'test','art','pack1.json');open(f,'w').write(json.dumps(pack,separators=(',',':')))
Image.fromarray(h,'L').save('/tmp/art_hull.png');Image.fromarray(bm,'RGBA').save('/tmp/art_boom.png')
print('wrote',f,os.path.getsize(f),'bytes')
