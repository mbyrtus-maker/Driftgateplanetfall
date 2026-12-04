import sys,math,time
from effects import *
PW,PH,SS=470,340,2
SHIPS=[('dz_fang','Fang','interceptor',[(.3,.22,.02),(-.3,.22,.02),(.3,.22,-.31),(-.3,.22,-.31)]),
       ('dz_talon','Talon','striker',[(.4,.16,-.9),(-.4,.16,-.9),(.79,.17,-.15),(-.79,.17,-.15)]),
       ('dz_halberd','Halberd','heavy',[(.07,.37,-.72),(-.07,.37,-.72),(.9,.5,-.02),(-.9,.5,-.02)]),
       ('dz_maul','Maul','bomber',[(0,.27,-.62),(.3,.06,-.45),(-.3,.06,-.45)])]
COLS=['A  A puff leaves the vents (age 0 to 0.3 s)','B  Cruise: steady wisps, ages 0 to 1.6 s','C  Throttle cut: the last wisps fade (1 to 1.6 s)','D  Boosting or damaged: heavier, ragged, embers']
def sources(M,V,gr):
    S=[(np.array(e[:3])+[0,0,-.02],np.array([0,0,-1.0]),e[3]*.8) for e in M.I['e']]
    for p in gr:
        q,n=surf(M,V,b2m(M,p),.01);S.append((q,n,.04))
    return S
def panel(M,V,base,S,col,t=0.4,seed=3):
    img=base.copy()
    if col==0:flares(img,V,M,'varkesh',.7);smoke(img,V,S,t,only_age=(0,.3),seed=seed)
    elif col==1:flares(img,V,M,'varkesh',1.0);smoke(img,V,S,t,seed=seed)
    elif col==2:flares(img,V,M,'varkesh',.35);smoke(img,V,S,t,only_age=(.95,1.6),seed=seed)
    else:
        flares(img,V,M,'varkesh',1.7);w,n=surf(M,V,[.25,.2,.1],.01)
        for k in range(3):blob(img,*V.proj(w)[0][:2],(5+4*k)*SS,[.02,.02,.02],.5,add=False)          # a scorched hit on the hull
        blob(img,*V.proj(w)[0][:2],2.5*SS,[1.0,.5,.15],.9)
        smoke(img,V,S+[(w,n,.06)],t,rate=22,life=2.0,heavy=1.7,ragged=1.15,seed=seed,embers=True)
    return finish(img,SS)
def build(rows=None):
    cells={};rl=[]
    for r,(nm,name,cls,gr) in enumerate(SHIPS):
        t0=time.time();M=load(nm);V=fit_view(M,math.radians(-142),math.radians(24),PW,PH,SS,fill=.6,at=(.38,.48))
        base=over(space(V.W,V.H,seed=10+r),V,V.shade('varkesh'));S=sources(M,V,gr)
        for c in range(4):cells[(r,c)]=panel(M,V,base,S,c)
        rl.append((name,f'Varkesh {cls}\n{nm}, {len(M.P)} tris\n{len(M.I["e"])} exhausts + {len(gr)} grilles'));print(nm,round(time.time()-t0,1),flush=True)
    sheet('/tmp/fxmock/sheet_varkesh.png','Varkesh, High graphics: smoke out of the vents','Mockup on the game\'s packed fighter models. Thin grey-brown wisps from every exhaust and vent grille, swept back and gone in about 1.6 s; heavier and ragged when boosting or hurt.',4,4,cells,PW,PH,rl,COLS,
          foot='Hard-run industrial machines: the smoke is lit by the sun on its near side and darkens the hull and engine glow behind it. Nothing here touches flight or combat; it is drawing only.')
if __name__=='__main__':build()
