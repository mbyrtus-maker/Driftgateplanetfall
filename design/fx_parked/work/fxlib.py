# Mockup-only helpers for the "High graphics" faction effect sheets (not part of the game, not in src/ORDER.txt).
# Reads the game's real packed models (tools/models_idx.json + tools/models_gz.b64), optionally re-runs the model's builder
# with its helper calls recorded (so rings, vents and salvaged parts can be found by triangle range), and draws them with a
# depth buffer in the game's palette and lighting model (ambient + sun Lambert + back fill, as the mesh shader in 12_render.js).
import sys,os,json,base64,gzip,math,types
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
PV='/home/claude/planetfall/tools/previews';TOOLS='/home/claude/planetfall/tools'
sys.path.insert(0,PV);sys.path.insert(0,TOOLS)
_cwd=os.getcwd();os.chdir(PV)
import brood,beyond_hulls,beyond_recon,beyond_work,beyond_capitals,beyond_unbound
import model_view as mv
os.chdir(_cwd)
IDX=json.load(open(TOOLS+'/models_idx.json'));BUF=gzip.decompress(base64.b64decode(open(TOOLS+'/models_gz.b64').read()))

# ------------------------------------------------------------------ recording the builders' helper calls
LOG=[];_depth=[0];_snap=[None]
def _wrap(fn,name):
    def g(*a,**k):
        M=a[0] if a and isinstance(a[0],brood.Mesh) else None
        if M is None:return fn(*a,**k)
        i0=len(M.T);_depth[0]+=1
        try:r=fn(*a,**k)
        finally:_depth[0]-=1
        i1=len(M.T);LOG.append(dict(name=name,a=a[1:],k=k,i0=i0,i1=i1,d=_depth[0]))
        if _snap[0] is None and i1>i0+8:_snap[0]=(i0,i1,np.array([np.array(t,float) for t in M.T[i0:i1]]))
        return r
    g._orig=fn;return g
_mods=[brood,beyond_hulls,beyond_recon,beyond_work,beyond_capitals,beyond_unbound]
_cache={}
for m in _mods:
    for nm,f in list(vars(m).items()):
        if isinstance(f,types.FunctionType) and f.__module__ in [x.__name__ for x in _mods] and f.__code__.co_argcount>=1 and f.__code__.co_varnames[:1]==('M',):
            if f not in _cache:_cache[f]=_wrap(f,f.__name__)
            setattr(m,nm,_cache[f])
for nm in ('vent','spine','blob','eyes','tube','membrane','mound'):
    setattr(brood.Mesh,nm,_wrap(getattr(brood.Mesh,nm),'M.'+nm))

class Model:pass
def load(name,tags=True):
    I=IDX[name];n=I['n'];M=Model();M.name=name;M.I=I
    M.P=np.frombuffer(BUF,np.int16,n*9,I['o']).reshape(n,3,3)/32767.
    M.role=np.frombuffer(BUF,np.uint8,n,I['o']+n*18).astype(int);M.sh=np.frombuffer(BUF,np.uint8,n,I['o']+n*19)/100.
    M.log=[];M.xs=None;M.C0=M.P.mean(1)
    M.U=None;M.bi=None
    if tags:
        try:
            # the builder again with its nozzle-cutting step off, so triangle ranges recorded per helper call stay valid;
            # each packed triangle then takes the builder triangle nearest to it
            from scipy.spatial import cKDTree
            LOG.clear();_snap[0]=None;on=brood.Mesh.open_nozzles;brood.Mesh.open_nozzles=lambda s,pid:(s.T,s.R,pid)
            try:B,pts,kind=mv.load(name)
            finally:brood.Mesh.open_nozzles=on
            M.U=np.array(B.T,float);M.log=list(LOG);d,M.bi=cKDTree(M.U.mean(1)).query(M.C0)
            if _snap[0]:
                i0,i1,S=_snap[0];A=S.reshape(-1,3);F=M.U[i0:i1].reshape(-1,3);sc=np.zeros(3);of=np.zeros(3)
                for ax in range(3):
                    if np.ptp(A[:,ax])<1e-6:sc[ax]=np.nan;continue
                    sc[ax],of[ax]=np.polyfit(A[:,ax],F[:,ax],1)
                s0=np.nanmean(sc);sc=np.where(np.isnan(sc),s0,sc);M.xs=(sc,of);M.fiterr=np.abs(A*sc+of-F).max()
        except Exception as e:print('  (no builder tags for',name,repr(e)[:80],')')
    u=M.P[:,1]-M.P[:,0];v=M.P[:,2]-M.P[:,0];N=np.cross(u,v);M.area=np.linalg.norm(N,axis=1)/2;M.N=N/(np.linalg.norm(N,axis=1)[:,None]+1e-12);M.C=M.P.mean(1)
    return M
def b2m(M,p):
    # a point in the builder's coordinates -> the packed model's coordinates
    sc,of=M.xs;return np.array(p,float)*sc+of
def calls(M,name,depth=None):return [r for r in M.log if r['name']==name and (depth is None or r['d']==depth)]
def verts(M,r):return M.U[r['i0']:r['i1']].reshape(-1,3)        # a recorded call's vertices, in packed-model coordinates
def in_call(M,rs):
    # packed triangles that belong to any of the recorded calls
    m=np.zeros(len(M.U),bool)
    for r in rs:m[r['i0']:r['i1']]=True
    return m[M.bi]

# ------------------------------------------------------------------ palettes (mdlPal / broodPal in 12_render.js)
FAC_HEX={'halcyon':'#4fd8d0','varkesh':'#ff7a3d','ostrova':'#b893ff','pirate':'#d8cd98','brood':'#9be35a','freehold':'#f0b24a'}
HULL={'halcyon':[.6,.61,.62],'varkesh':[.43,.41,.4],'ostrova':[.56,.54,.6],'pirate':[.5,.45,.37]}
def rgb(h):return np.array([int(h[i:i+2],16)/255 for i in (1,3,5)])
def mix(a,b,t):return np.array(a,float)*(1-t)+np.array(b,float)*t
def pal(fac):
    F=rgb(FAC_HEX[fac]);base=HULL.get(fac,[.57,.58,.6])
    if fac=='brood':return np.array([[.74,.69,.56],mix([.19,.23,.16],F,.12),[.07,.08,.06],[.52,.27,.34],[.06,.08,.1],F,mix(F,[1,1,.85],.18),[.4,.37,.33],[.25,.23,.21]]),np.array([0,0,0,.04,.25,.9,.7,0,0])
    return np.array([mix(base,F,.1),mix([.36,.38,.43],F,.04),[.15,.16,.19],F*.92,[.16,.3,.4],F,mix([.2,.33,.42],F,.25),[.43,.4,.36],[.25,.23,.21]]),np.array([0,0,0,0,.15,.85,.4,0,0])

# ------------------------------------------------------------------ camera and rasteriser (orthographic, z toward the eye)
def rot(yaw,pitch,roll=0.0):
    cy,sy,cp,sp=math.cos(yaw),math.sin(yaw),math.cos(pitch),math.sin(pitch)
    Ry=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Rx=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]]);cr,sr=math.cos(roll),math.sin(roll)
    Rz=np.array([[cr,-sr,0],[sr,cr,0],[0,0,1]]);return Rz@Rx@Ry
SUN=np.array([-.55,.62,.56]);SUN/=np.linalg.norm(SUN)            # in view space: high, left, toward the eye
SUNCOL=np.array([1.0,.95,.86]);AMB=np.array([.26,.29,.36])
class View:
    def __init__(s,M,R,W,H,ppu,ss=2,cx=.5,cy=.5,fac=None,roll_body=None):
        s.M=M;s.R=R;s.W=W*ss;s.H=H*ss;s.k=ppu*ss;s.ss=ss;s.ox=s.W*cx;s.oy=s.H*cy
        V=M.P@R.T;s.zb=np.full((s.H,s.W),-1e9);s.id=np.full((s.H,s.W),-1,int)
        xs=s.ox+V[:,:,0]*s.k;ys=s.oy-V[:,:,1]*s.k;zs=V[:,:,2]
        for i in range(len(V)):
            x,y,z=xs[i],ys[i],zs[i]
            x0=max(int(x.min()),0);x1=min(int(x.max())+1,s.W-1);y0=max(int(y.min()),0);y1=min(int(y.max())+1,s.H-1)
            if x1<x0 or y1<y0:continue
            d=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
            if abs(d)<1e-9:continue
            gx=np.arange(x0,x1+1)+.5;gy=(np.arange(y0,y1+1)+.5)[:,None]
            a=((y[1]-y[2])*(gx-x[2])+(x[2]-x[1])*(gy-y[2]))/d;b=((y[2]-y[0])*(gx-x[2])+(x[0]-x[2])*(gy-y[2]))/d;g=1-a-b
            m=(a>=-1e-4)&(b>=-1e-4)&(g>=-1e-4)
            if not m.any():continue
            zz=a*z[0]+b*z[1]+g*z[2];sub=s.zb[y0:y1+1,x0:x1+1];m&=zz>sub;sub[m]=zz[m];s.id[y0:y1+1,x0:x1+1][m]=i
        s.mask=s.id>=0;idc=np.where(s.mask,s.id,0)
        N=M.N@R.T;N=np.where((N[:,2:3]<0),-N,N)                   # two-sided, as drawn
        s.n=N[idc];s.role=np.where(s.mask,M.role[idc],-1);s.shd=M.sh[idc]
        yy,xx=np.mgrid[0:s.H,0:s.W];vx=(xx+.5-s.ox)/s.k;vy=-(yy+.5-s.oy)/s.k
        s.vpos=np.stack([vx,vy,np.where(s.mask,s.zb,0)],-1);s.mpos=s.vpos@R       # model-space position of each hull pixel
    def proj(s,p):
        v=np.atleast_2d(np.array(p,float))@s.R.T;return np.stack([s.ox+v[:,0]*s.k,s.oy-v[:,1]*s.k,v[:,2]],-1)
    def shade(s,fac,pal_px=None,sun=SUN):
        c,e=pal(fac);base=(c[np.clip(s.role,0,8)] if pal_px is None else pal_px)*s.shd[...,None];em=e[np.clip(s.role,0,8)][...,None]
        d=np.clip(s.n@sun,0,None)[...,None];b=np.clip(-(s.n@sun),0,None)[...,None]
        lit=base*(AMB+SUNCOL*d+AMB*.6*b);col=lit*(1-em)+base*em*1.15
        return np.where(s.mask[...,None],col,0.0)
    def visible(s,p,eps=.03):
        q=s.proj(p)[0];x,y=int(q[0]),int(q[1])
        if not(0<=x<s.W and 0<=y<s.H):return False
        return q[2]>=s.zb[y,x]-eps

# ------------------------------------------------------------------ 2D layers (all at the supersampled size, float RGB)
def space(W,H,seed=1,sun=True):
    r=np.random.default_rng(seed);yy,xx=np.mgrid[0:H,0:W];img=np.zeros((H,W,3))
    img+=np.array([.012,.016,.028])+np.array([.01,.012,.022])*(yy/H)[...,None]
    neb=np.zeros((H//8+1,W//8+1));neb=r.random(neb.shape);neb=np.array(Image.fromarray((neb*255).astype(np.uint8)).resize((W,H),Image.BICUBIC).filter(ImageFilter.GaussianBlur(W/14)),float)/255
    img+=np.clip(neb-.42,0,1)[...,None]*np.array([.05,.06,.12])
    n=int(W*H/5200)
    for _ in range(n):
        x,y=r.integers(0,W),r.integers(0,H);b=r.random()**3*.9+.08;c=np.array([1,1,1])*.8+r.random(3)*.2
        img[y,x]+=c*b
        if b>.55 and 0<x<W-1 and 0<y<H-1:
            for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):img[y+dy,x+dx]+=c*b*.35
    if sun:
        d=np.hypot(xx-W*.02,yy-H*.02)/W;img+=(np.exp(-d*9)*.5+np.exp(-d*38)*1.2)[...,None]*np.array([1.0,.9,.72])
    return img
def over(img,V,col):
    m=V.mask[...,None];return np.where(m,col,img)
def blur(a,r):
    from scipy.ndimage import gaussian_filter
    return gaussian_filter(a,(r,r) if a.ndim==2 else (r,r,0),mode='constant',truncate=2.5)
def blob(img,x,y,r,col,a=1.0,add=True,sq=(1,1),ang=0.0,mask=None):
    # a soft gaussian disc, additive or alpha-blended
    H,W=img.shape[:2];R=int(r*3*max(sq))+2;x0=max(int(x)-R,0);x1=min(int(x)+R+1,W);y0=max(int(y)-R,0);y1=min(int(y)+R+1,H)
    if x1<=x0 or y1<=y0:return
    yy,xx=np.mgrid[y0:y1,x0:x1];dx=xx-x;dy=yy-y;c,s_=math.cos(ang),math.sin(ang);u=(dx*c+dy*s_)/sq[0];v=(-dx*s_+dy*c)/sq[1]
    g=np.exp(-(u*u+v*v)/(2*r*r))[...,None]*a
    if mask is not None:g=g*(~mask[y0:y1,x0:x1])[...,None]
    if add:img[y0:y1,x0:x1]+=g*np.array(col)
    else:img[y0:y1,x0:x1]=img[y0:y1,x0:x1]*(1-np.clip(g,0,1))+np.array(col)*np.clip(g,0,1)
def star_glint(img,x,y,r,col,a=1.0,rot=0.0):
    # a four-point star: a tight core and two thin crossed streaks
    blob(img,x,y,r*.16,col,a*1.6);blob(img,x,y,r*.5,col,a*.25)
    for k in range(2):blob(img,x,y,r*.045,col,a*.9,sq=(22,1),ang=rot+k*math.pi/2)
def lines(W,H,segs,width):
    im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im)
    for s in segs:d.line([tuple(p) for p in s],fill=255,width=width,joint='curve')
    return np.array(im,float)/255
def bolt3(rng,a,b,jag=.07,depth=4,fork=0.0):
    # a jagged arc between two 3D points by midpoint displacement; returns a list of polylines (the trunk and any forks)
    pts=[np.array(a,float),np.array(b,float)];L=np.linalg.norm(pts[1]-pts[0])
    for d in range(depth):
        out=[pts[0]]
        for p,q in zip(pts[:-1],pts[1:]):out+=[(p+q)/2+rng.normal(0,1,3)*jag*L/(1.7**d),q]
        pts=out
    res=[np.array(pts)]
    if fork>0:
        for i in range(2,len(pts)-2):
            if rng.random()<fork:
                d=pts[i+1]-pts[i-1];e=pts[i]+d*rng.uniform(.4,.9)+rng.normal(0,1,3)*L*.12;res+=bolt3(rng,pts[i],e,jag*1.3,2)
    return res
def draw_bolts(img,V,polys,col=(.74,.62,1.0),core=(1,1,1),w=1.0,a=1.0,occl=True):
    segs=[]
    for P in polys:
        q=V.proj(P)
        for i in range(len(q)-1):
            if occl:
                m=(P[i]+P[i+1])/2
                if not V.visible(m,.06):continue
            segs.append([(q[i][0],q[i][1]),(q[i+1][0],q[i+1][1])])
    if not segs:return
    ss=V.ss;L=lines(V.W,V.H,segs,max(1,int(round(1.2*ss*w))))
    img+=blur(L,5*ss*w)[...,None]*np.array(col)*1.5*a+blur(L,1.6*ss*w)[...,None]*np.array(col)*1.3*a+blur(L,.5*ss)[...,None]*np.array(core)*1.2*a
def finish(img,ss,bloom=.35):
    # a little bloom on what is over-bright, tone clip, downsample
    hi=np.clip(img-.85,0,None);img=img+blur(hi,6*ss)*bloom*2+blur(hi,2*ss)*bloom
    im=Image.fromarray((np.clip(img,0,1)**(1/1.08)*255).astype(np.uint8));return im.resize((img.shape[1]//ss,img.shape[0]//ss),Image.LANCZOS)

# ------------------------------------------------------------------ sheets
def font(sz,bold=False):return ImageFont.truetype('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf',sz)
def sheet(out,title,sub,rows,cols,cells,PW,PH,rowlab,collab,foot=None,labw=150):
    # cells[(r,c)] = PIL image PWxPH
    HD=78;CL=26;FT=46 if foot else 12;W=labw+PW*len(collab)+10;H=HD+CL+PH*len(rowlab)+FT
    bg=Image.new('RGB',(W,H),(9,12,18));g=ImageDraw.Draw(bg)
    g.text((16,12),title,font=font(24,True),fill=(232,236,244));g.text((16,46),sub,font=font(13),fill=(150,160,178))
    for c,t in enumerate(collab):g.text((labw+PW*c+8,HD+4),t,font=font(13,True),fill=(190,198,214))
    for r,(t,t2) in enumerate(rowlab):
        y=HD+CL+PH*r;g.text((14,y+PH//2-18),t,font=font(16,True),fill=(232,236,244))
        for i,l in enumerate(t2.split('\n')):g.text((14,y+PH//2+4+i*15),l,font=font(11),fill=(140,150,168))
        for c in range(len(collab)):
            im=cells.get((r,c))
            if im:bg.paste(im,(labw+PW*c,y))
            g.rectangle([labw+PW*c,y,labw+PW*(c+1)-1,y+PH-1],outline=(30,36,48))
    if foot:
        for i,l in enumerate(foot.split('\n')):g.text((16,H-FT+6+i*16),l,font=font(12),fill=(150,160,178))
    bg.save(out);print('wrote',out,bg.size)
