import sys,math,time
from effects import *
PW,PH,SS=470,340,2
SHIPS=[('b_skitter','Skitter','interceptor'),('b_thresher','Thresher','striker'),('b_carapace','Carapace','heavy'),('b_sporemaw','Sporemaw','bomber')]
COLS=['A  Beads swell on fangs, spines and seams','B  They stretch off on thinning necks','C  They let go and trail behind as globules','D  Wounded: more venom, from the wounds too']
def tips(M,V,rng,extra=6):
    T=[]
    for r in calls(M,'M.spine'):
        v=verts(M,r);b=v[:6].mean(0);tip=v[np.argmax(np.linalg.norm(v-b,axis=1))];d=tip-b;d/=np.linalg.norm(d)+1e-9
        if V.visible(tip,.05):T.append((tip,d*.6+np.array([0,-.35,0])))
    lo=M.P.reshape(-1,3).min(0);hi=M.P.reshape(-1,3).max(0)
    for k in range(extra):       # seams: points low on the flanks and belly, front to back
        p=np.array([rng.choice([-1,1])*rng.uniform(.3,.8)*hi[0]*.6,lo[1]*rng.uniform(.3,.9),lo[2]*.6+(hi[2]-lo[2])*.75*(k+.5)/extra]);q,n=surf(M,V,p,.0)
        T.append((q,n*.5+np.array([0,-.5,0])))
    return T
def panel(M,V,base,T,W,c):
    img=base.copy();flares(img,V,M,'brood',.8)
    if c<3:venom(img,V,M,T,0,phase=(.27,.56,.84)[c],seed=5,gens=2 if c==2 else 0)
    else:
        for (q,n) in W:
            x,y,z=V.proj(q)[0];blob(img,x,y,9*SS,[.03,.04,.02],.75,add=False,sq=(1.6,.7),ang=.5);blob(img,x,y,4*SS,VEN,.5,sq=(1.8,.6),ang=.5)
        venom(img,V,M,T+[(q,n*.4+np.array([0,-.4,-.3])) for q,n in W for _ in range(3)],1.1,seed=7,gens=2,amount=1.7,cycle=1.6)
    return finish(img,SS,bloom=.3)
def build():
    cells={};rl=[]
    for r,(nm,name,cls) in enumerate(SHIPS):
        t0=time.time();M=load(nm);V=fit_view(M,math.radians(-52),math.radians(16),PW,PH,SS,fill=.6,at=(.42,.47));rng=np.random.default_rng(50+r)
        base=over(space(V.W,V.H,seed=50+r),V,V.shade('brood'));T=tips(M,V,rng);W=[surf(M,V,p,.0) for p in ([.15,.3,.2],[-.1,.2,-.35])]
        for c in range(4):cells[(r,c)]=panel(M,V,base,T,W,c)
        rl.append((name,f'Brood {cls}\n{nm}, {len(M.P)} tris\n{len(T)} drip points'));print(nm,len(T),round(time.time()-t0,1),flush=True)
    sheet('/tmp/fxmock/sheet_brood.png','Brood, High graphics: dripping venom','Mockup on the game\'s packed Brood craft in the Brood palette. Glistening sickly-green beads form on fangs, spines, maw edges and seams, stretch, let go and trail behind as small globules.',4,4,cells,PW,PH,rl,COLS,
          foot='Organic and unwell, not gory. Each drip point runs its own cycle (about 2.4 s), out of step with the others; a wounded ship drips faster and from its wounds. Drawing only.')
if __name__=='__main__':build()
