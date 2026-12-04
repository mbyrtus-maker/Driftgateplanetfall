# Mockup-only: the six faction effects, each drawn over a fxlib.View of a real packed model. Every effect takes a time t
# (seconds) so the same code makes the contact-sheet moments and the looping GIF frames.
import math
import numpy as np
from fxlib import *

def fit_view(M,yaw,pitch,W,H,ss=2,fill=.6,at=(.42,.52),roll=0.0):
    R=rot(yaw,pitch,roll);v=M.P.reshape(-1,3)@R.T;lo=v.min(0);hi=v.max(0)
    ppu=min(fill*W/(hi[0]-lo[0]),fill*1.05*H/(hi[1]-lo[1]));c=(lo+hi)/2
    V=View(M,R,W,H,ppu,ss,cx=at[0]-c[0]*ppu/W,cy=at[1]+c[1]*ppu/H);V.back=R@np.array([0,0,-1.0]);return V
def surf(M,V,p,out=.02,mask=None):
    # the visible surface point nearest to p (packed coordinates), lifted a little off the hull
    Nv=M.N@V.R.T;face=np.abs(Nv[:,2])>.12
    if mask is not None:face&=mask
    idx=np.where(face)[0];i=idx[np.argmin(np.linalg.norm(M.C[idx]-np.array(p,float),axis=1))];n=M.N[i]*(1 if Nv[i,2]>0 else -1)
    return M.C[i]+n*out,n
def flares(img,V,M,fac,boost=1.0,col=None):
    F=rgb(FAC_HEX[fac]) if col is None else np.array(col);b=V.back
    for e in M.I.get('e',[]):
        p=np.array(e[:3]);r=e[3]*V.k
        for j in range(5):
            q=V.proj(p+np.array([0,0,-1.0])*e[3]*(.3+j*.55*boost))[0];a=(1-j/5)**1.5
            behind=q[2]<V.zb[int(np.clip(q[1],0,V.H-1)),int(np.clip(q[0],0,V.W-1))]-.02
            blob(img,q[0],q[1],r*(1.0-.12*j)*(.75+.25*boost),mix(F,[1,1,1],.55*a),a*.55*boost,mask=V.mask if behind else None)

# ------------------------------------------------------------------ Varkesh: smoke out of the vents
SMOKE=np.array([.15,.125,.105]);SMOKE_LIT=np.array([.42,.36,.30])
def smoke(img,V,srcs,t,rate=16.0,life=1.6,heavy=1.0,ragged=.5,seed=1,only_age=None,embers=False):
    # srcs: [(point, outward normal, size)] in packed coordinates. Puffs leave along the normal, are swept back along the
    # wake, grow and fade. only_age=(a0,a1): draw only puffs in that age range (to show one puff at a given age).
    rng0=np.random.default_rng(seed);puffs=[]
    for si,(p,n,sz) in enumerate(srcs):
        nper=int(math.ceil(rate*life));ph=rng0.random()
        for i in range(nper):
            r=np.random.default_rng(seed*7919+si*131+i);age=((t*rate+i+ph)%nper)/rate
            if only_age and not(only_age[0]<=age<=only_age[1]):continue
            u=min(age/life,1.0);j=r.normal(0,1,3);cur=np.array([math.sin(age*3.1+i),math.cos(age*2.3+i*1.7),0])*.05*ragged
            pos=np.array(p)+np.array(n)*(.05+.10*min(age,.5)/.5)*(1+.4*heavy)+np.array([0,0,-1.0])*(.10*age+.42*age*age/life)*(1+.25*heavy)+j*(.008+.07*u*ragged)+cur*u*1.6
            rad=sz*(.42+1.25*u**.8)*(1+.3*(heavy-1));a=(.8 if heavy>1 else .7)*min(1,age/.05)*(1-u)**1.2
            puffs.append((pos,rad,a,r.random(),i,si))
    q=V.proj(np.array([x[0] for x in puffs])) if puffs else []
    order=np.argsort([x[2] for x in q]) if len(puffs) else []
    sx,sy=SUN[0],-SUN[1]
    for o in order:
        pos,rad,a,rr,i,si=puffs[o];x,y,z=q[o];R=rad*V.k
        yi=int(np.clip(y,0,V.H-1));xi=int(np.clip(x,0,V.W-1));m=V.mask if z<V.zb[yi,xi]-.02 else None
        blob(img,x,y,R,SMOKE*(.8+.4*rr),a,add=False,mask=m,sq=(1.25,.85),ang=rr*3.1)
        blob(img,x+sx*R*.45,y+sy*R*.45,R*.6,SMOKE_LIT*(.85+.3*rr),a*.5,add=False,mask=m)
        if ragged>.8:blob(img,x-sx*R*.6+R*.5*math.sin(i),y+R*.5*math.cos(i*2.1),R*.45,SMOKE*.7,a*.6,add=False,mask=m)
    if embers:
        r=np.random.default_rng(seed+5)
        for (p,n,sz) in srcs:
            for i in range(2):
                age=(t*1.3+r.random())%1*.7;pos=np.array(p)+np.array(n)*.08+np.array([0,0,-1.0])*(.2+.9*age)+r.normal(0,.05,3);x,y,z=V.proj(pos)[0]
                bx,by=V.back[0],-V.back[1];l=math.hypot(bx,by)+1e-6
                blob(img,x,y,1.3*V.ss,[1.0,.55,.2],1.4*(1-age/.7),sq=(3.5,1),ang=math.atan2(by,bx))

# ------------------------------------------------------------------ Ostrova: lightning in the rings, running along the body
VIO=np.array([.72,.58,1.0])
def ring_arcs(img,V,ring,t,n=3,seed=1,a=1.0,hub=.13,fps=8,sparks=True,lift=0.0):
    # ring: (centre, e1*R, e2*R[, (a0,a1) spans]) in packed coordinates: arcs from the halo's inner rim to the hull at its centre
    c,e1,e2=[np.array(x,float) for x in ring[:3]];spans=ring[3] if len(ring)>3 else [(0,2*math.pi)];fr=int(t*fps);rng=np.random.default_rng(seed*1000+fr)
    polys=[]
    for i in range(n):
        s0,s1=spans[rng.integers(len(spans))];th=rng.uniform(s0,s1);d=e1*math.cos(th)+e2*math.sin(th);rim=c+d*.93
        if rng.random()<.3:
            th2=th+rng.uniform(.5,1.3)*rng.choice([-1,1]);d2=e1*math.cos(th2)+e2*math.sin(th2);mid=c+(d+d2)*.38;polys+=bolt3(rng,rim,mid,.09,3)+bolt3(rng,mid,c+d2*.93,.09,3)
        else:polys+=bolt3(rng,rim,c+d*hub,.1,4,fork=.25)
        if sparks:
            for p in (rim,):
                x,y,z=V.proj(p)[0];star_glint(img,x,y,7*V.ss,mix(VIO,[1,1,1],.6),.55*a)
    if lift:polys=[P+V.R.T@np.array([0,0,lift]) for P in polys]
    draw_bolts(img,V,polys,VIO,w=.8,a=a)
    x,y,z=V.proj(c)[0];blob(img,x,y,np.linalg.norm(e1)*V.k*.42,VIO,.16*a)
def hull_arc(img,V,M,z0,z1,t,seed=1,a=1.0,mask=None,fps=8,nseg=7,head=True,width=.8,th0=None):
    # an arc crawling over the hull from z0 toward z1: a chain of visible surface points, re-rolled a few times a second
    fr=int(t*fps);rng=np.random.default_rng(seed*977+fr);Nv=M.N@V.R.T;ok=(Nv[:,2]>.1)|(Nv[:,2]<-.1)
    if mask is not None:ok&=mask
    idx=np.where(ok)[0]
    if len(idx)<3:return None
    zs=np.linspace(z0,z1,nseg);pts=[];prev=None
    for z in zs:
        cand=idx[np.abs(M.C[idx,2]-z)<max(.07,abs(z1-z0)/nseg*.8)]
        if len(cand)==0:continue
        if prev is None:i=cand[rng.integers(len(cand))]
        else:
            d=np.linalg.norm(M.C[cand]-prev,axis=1)+rng.random(len(cand))*.12;i=cand[np.argmin(d)]
        n=M.N[i]*(1 if Nv[i,2]>0 else -1);p=M.C[i]+n*.025;pts.append(p);prev=M.C[i]
    if len(pts)<2:return None
    polys=[]
    for p,q in zip(pts[:-1],pts[1:]):polys+=bolt3(rng,p,q,.16,2,fork=.2)
    draw_bolts(img,V,polys,VIO,w=width,a=a,occl=False)
    if head:
        x,y,z=V.proj(pts[-1])[0];star_glint(img,x,y,9*V.ss,mix(VIO,[1,1,1],.7),.8*a,rot=.4)
        for k in range(5):
            d=rng.normal(0,1,2);blob(img,x+d[0]*9*V.ss,y+d[1]*9*V.ss,1.0*V.ss,[.9,.85,1],1.0*a,sq=(2.5,1),ang=math.atan2(d[1],d[0]))
    return pts[-1]

# ------------------------------------------------------------------ Halcyon: a polished sheen and star-glints
def sheen(V,M,gloss=16,soft=.72,centre=None,ext=None,sun=SUN):
    # a specular term from a softened normal: the flat facet normal blended toward a smooth one taken from the object-space
    # position (so the highlight slides across panels as the ship turns instead of popping facet by facet)
    c=np.zeros(3) if centre is None else np.array(centre);e=np.abs(M.P.reshape(-1,3)).max(0) if ext is None else np.array(ext)
    o=(V.mpos-c)/e;o=o/(np.linalg.norm(o,axis=-1,keepdims=True)+1e-6);ns=o@V.R.T;n=V.n*(1-soft)+ns*soft;n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-6
    h=sun+np.array([0,0,1.0]);h/=np.linalg.norm(h);sp=np.clip(n@h,0,1)**gloss;facet=np.clip(V.n@h,0,1)**(gloss*4);tight=np.clip(n@h,0,1)**(gloss*5)
    rim=(1-np.clip(V.n[...,2],0,1))**4
    return np.where(V.mask,sp,0),np.where(V.mask,facet,0),np.where(V.mask,rim,0),np.where(V.mask,tight,0)
def halcyon_fx(img,V,M,t=0,mask=None,glint=1.0,seed=1,sun=SUN):
    sp,facet,rim,tight=sheen(V,M,sun=sun);m=V.mask if mask is None else (V.mask&mask)
    glass=(V.role==4);metal=m&~glass&(V.role!=5)
    add=(sp*.8+tight*.8+facet*.5)[...,None]*np.array([1.0,.99,.95])*metal[...,None]+(tight*1.5+sp*.25+facet*.6)[...,None]*np.array([.9,.97,1.0])*(glass&m)[...,None]+rim[...,None]*np.array([.12,.2,.22])*m[...,None]
    img+=add
    if glint>0:
        # star-glints: on the canopy where its highlight peaks, and on the lit silhouette edge nearest the highlight
        from scipy.ndimage import binary_erosion
        g=np.where(glass&m,tight+facet,0);gx=gy=-1e9
        if g.max()>.25:
            gy,gx=np.unravel_index(np.argmax(blur(g,2*V.ss)),g.shape);star_glint(img,gx,gy,13*V.ss,[1,1,1],.6*glint,rot=.25)
        edge=m&~binary_erosion(m,iterations=2*V.ss);lit=np.clip(V.n@sun,0,1)
        yy,xx=np.mgrid[0:V.H,0:V.W];far=np.hypot(xx-gx,yy-gy)>70*V.ss
        sc=np.where(edge&metal&far,blur(sp,10*V.ss)*.6+lit*.4,0)
        if sc.max()>.2:
            y,x=np.unravel_index(np.argmax(sc),sc.shape);star_glint(img,x,y,10*V.ss,[1,1,.96],.55*glint,rot=.6)

# ------------------------------------------------------------------ player faction (Freehold line): a charge cycling along the hull
def pulse(img,V,M,z0,fac_col,dirn=1,width=.085,a=1.0,mask=None,axis=2,lo=None,hi=None):
    # a band of light at station z0 along the hull, a soft afterglow behind it; conduits (accent, lit and glow faces) take it strongest
    F=np.array(fac_col);z=V.mpos[...,axis];m=V.mask if mask is None else (V.mask&mask)
    g=np.exp(-((z-z0)/width)**2);tail=np.where((z0-z)*dirn>0,np.exp(-np.abs(z-z0)/(width*4.5)),0)*.3
    trim=np.isin(V.role,(3,5,6));gain=np.where(trim,1.15,.42)
    line=np.exp(-((z-z0)/(width*.22))**2)
    add=(g+tail)[...,None]*F*gain[...,None]+line[...,None]*np.array([1,1,1])*.4*gain[...,None]
    img+=add*m[...,None]*a

# ------------------------------------------------------------------ Brood: venom
VEN=np.array([.70,.90,.26]);VEN_D=np.array([.20,.33,.06]);VEN_H=np.array([1.0,1.0,.86])
def bead(img,x,y,r,a=1.0,mask=None):
    if r<.6:return
    blob(img,x,y,r*2.4,VEN,.10*a,mask=mask)                                   # a faint sickly glow
    H,W=img.shape[:2];R=int(r+3);x0=max(int(x)-R,0);x1=min(int(x)+R+1,W);y0=max(int(y)-R,0);y1=min(int(y)+R+1,H)
    if x1<=x0 or y1<=y0:return
    yy,xx=np.mgrid[y0:y1,x0:x1];d=np.hypot(xx-x,yy-y)/r;al=np.clip((1.0-d)*r/1.5,0,1)*.9*a
    if mask is not None:al=al*(~mask[y0:y1,x0:x1])
    lx,ly=SUN[0],-SUN[1];sh=np.clip(.62-((xx-x)*lx+(yy-y)*ly)/r*.45,0,1.1)
    col=VEN_D[None,None]*(1-sh[...,None])+VEN[None,None]*sh[...,None];col=col*(1-.45*np.clip(d,0,1)[...,None]**3)
    img[y0:y1,x0:x1]=img[y0:y1,x0:x1]*(1-al[...,None])+col*al[...,None]
    blob(img,x+lx*r*.38,y+ly*r*.38,max(.7,r*.2),VEN_H,.95*a,mask=mask)
def venom(img,V,M,tips,t,cycle=2.4,r0=.038,seed=1,phase=None,gens=2,amount=1.0):
    # tips: [(point, drip direction)] in packed coordinates. Each tip cycles: a bead swells, stretches off on a thinning neck,
    # lets go and trails back as a globule. phase: force every tip to this point of the cycle (for the sheet's moments)
    rng=np.random.default_rng(seed);back=np.array([0,0,-1.0])
    def put(p,r,a=1.0):
        x,y,z=V.proj(p)[0];yi=int(np.clip(y,0,V.H-1));xi=int(np.clip(x,0,V.W-1));bead(img,x,y,r*V.k,a,V.mask if z<V.zb[yi,xi]-.03 else None)
    for i,(p,d) in enumerate(tips):
        ph=rng.random();sz=r0*rng.uniform(.75,1.25)*amount**.5;w=rng.normal(0,1,3);p=np.array(p,float);d=np.array(d,float);d/=np.linalg.norm(d)+1e-9
        pp=((t/cycle+ph)%1) if phase is None else min(.999,max(0,phase+(ph-.5)*.16))
        Ls=sz*5.5
        if pp<.35:put(p+d*sz*.5,sz*(pp/.35)**.6)
        elif pp<.6:
            u=((pp-.35)/.25)**1.4;end=p+(d*.55+back*.45)*Ls*u
            for k in range(1,7):put(p+(end-p)*k/7,sz*(.5-.32*math.sin(math.pi*k/7))*(1-.3*u),.9)
            put(p+d*sz*.3,sz*.55);put(end,sz*(1+.1*u))
        else:put(p+d*sz*.3,sz*.4*((pp-.6)/.4))                              # the next bead starting
        for g in range(gens+1):
            q=pp-.6+g
            if q<0 or q>gens+.4:continue
            dist=Ls+q*.62;wob=np.array([math.sin(q*5+i),math.cos(q*4+i*2),0])*.03*q
            pos=p+(d*.55+back*.45)*Ls+back*(dist-Ls)+w*.035*q+wob;fade=min(1,(gens+.4-q)/.5)
            put(pos,sz*(1-.18*q)*(.9 if g else 1),fade)
            if q>.15:put(pos+back*-.07+w*.01,sz*.35,fade*.9)                   # a satellite droplet shed when the neck snapped
