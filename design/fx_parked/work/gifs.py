# short looping GIFs, one ship per faction (mockup only)
import math,sys,time
from effects import *
import sheet_varkesh as SV,sheet_ostrova as SO,sheet_unbound as SU,sheet_brood as SB
PW,PH,SS=470,340,2
def save(name,frames,ms):
    fr=[f.convert('P',palette=Image.ADAPTIVE,colors=128) for f in frames];fr[0].save(f'/tmp/fxmock/{name}.gif',save_all=True,append_images=fr[1:],duration=ms,loop=0,optimize=True);print('wrote',name,len(fr),flush=True)
def varkesh():
    nm,_,_,gr=SV.SHIPS[2];M=load(nm);V=fit_view(M,math.radians(-142),math.radians(24),PW,PH,SS,fill=.6,at=(.38,.48));base=over(space(V.W,V.H,seed=12),V,V.shade('varkesh'));S=SV.sources(M,V,gr);F=[]
    for i in range(20):
        img=base.copy();flares(img,V,M,'varkesh',1.0+.08*math.sin(i*2*math.pi/20));smoke(img,V,S,i*1.625/20,seed=3);F.append(finish(img,SS))
    save('loop_varkesh',F,81)
def ostrova():
    nm,_,_,spec,hub,hr,lift=SO.SHIPS[0];M=load(nm);V=fit_view(M,math.radians(-128),math.radians(22),PW,PH,SS,fill=.62,at=(.47,.5));base=over(space(V.W,V.H,seed=20),V,V.shade('ostrova'));RG=SO.rings(M,spec)
    body=np.hypot(M.C[:,0],M.C[:,1])<hr;zr=RG[0][0][2];zn=M.C[body,2].max()-.04;F=[]
    for i in range(20):
        img=base.copy();flares(img,V,M,'ostrova',.8);t=i/8
        if i<7:ring_arcs(img,V,RG[0],t,n=2+(i%3==0),seed=3,hub=hub)
        elif i<13:
            u=(i-6)/6;ring_arcs(img,V,RG[0],t,n=1,seed=3,hub=hub,a=.6);hull_arc(img,V,M,zr+(zn-zr)*max(0,u-.5),zr+(zn-zr)*u,t,seed=4,mask=body,nseg=5)
        elif i<15:hull_arc(img,V,M,zn-.25,zn,t,seed=4,mask=body,nseg=3,a=.7)
        else:
            if i%2:ring_arcs(img,V,RG[0],t,n=1,seed=3,hub=hub,a=.5)
        F.append(finish(img,SS,bloom=.45))
    save('loop_ostrova',F,125)
def halcyon():
    M=load('dz_kite',tags=False);F=[];N=20
    for i in range(N):
        u=.5-.5*math.cos(2*math.pi*i/N);yaw=-62+40*u;V=fit_view(M,math.radians(yaw),math.radians(24),PW,PH,SS,fill=.62,at=(.5,.5),roll=math.radians(-10+20*u))
        img=over(space(V.W,V.H,seed=31),V,V.shade('halcyon'));flares(img,V,M,'halcyon',.8);halcyon_fx(img,V,M,glint=max(0,(u-.8)/.2));F.append(finish(img,SS,bloom=.5))
    save('loop_halcyon',F,110)
def player():
    M=load('dz_quill',tags=False);V=fit_view(M,math.radians(-118),math.radians(24),PW,PH,SS,fill=.68,at=(.47,.5));base=over(space(V.W,V.H,seed=40),V,V.shade('freehold'));zl=M.P[:,:,2].min()+.12;zh=M.P[:,:,2].max()-.1;F=[];N=24
    col=mix(rgb(FAC_HEX['freehold']),[1,1,1],.12)
    for i in range(N):
        u=i/N;w=1-abs(2*u-1);img=base.copy();flares(img,V,M,'freehold',.9);pulse(img,V,M,zl+(zh-zl)*(.5-.5*math.cos(math.pi*w)),col,dirn=-1 if u<.5 else 1);F.append(finish(img,SS,bloom=.3))
    save('loop_player',F,100)
def broodg():
    nm='b_thresher';M=load(nm);V=fit_view(M,math.radians(-52),math.radians(16),PW,PH,SS,fill=.6,at=(.42,.47));base=over(space(V.W,V.H,seed=51),V,V.shade('brood'));T=SB.tips(M,V,np.random.default_rng(51));F=[];N=24
    for i in range(N):
        img=base.copy();flares(img,V,M,'brood',.8);venom(img,V,M,T,i*2.4/N,seed=5,gens=2);F.append(finish(img,SS,bloom=.3))
    save('loop_brood',F,100)
def unbound():
    nm,_,_,rule=SU.SHIPS[0];M=load(nm);tf,parts=SU.tag(M,rule);V=fit_view(M,math.radians(-140),math.radians(28),PW,PH,SS,fill=.56,at=(.45,.5));base=over(space(V.W,V.H,seed=60),V,V.shade('pirate'));F=[]
    for i in range(20):
        img=base.copy();flares(img,V,M,'pirate',.9);SU.part_fx(img,M,V,tf,parts,i*1.625/20,False,False,seed=4);F.append(finish(img,SS,bloom=.4))
    save('loop_unbound',F,81)
for f in (varkesh,ostrova,halcyon,player,broodg,unbound):
    t0=time.time();f();print(round(time.time()-t0,1),'s',flush=True)
