import sys,math,time
from effects import *
PW,PH,SS=470,340,2
SHIPS=[('dz_quill','Quill','interceptor'),('dz_spur','Spur','striker'),('dz_warden','Warden','heavy'),('dz_ram','Ram','bomber')]
COLS=['A  The charge at the bow, about to turn back','B  Midship, running aft, its afterglow behind it','C  At the stern, about to run forward again','D  Boosting: two pulses, faster and brighter']
COL=rgb(FAC_HEX['freehold']);HOT=mix(COL,[1,1,1],.12)
def panel(M,V,base,c,t=0):
    img=base.copy();zl=M.P[:,:,2].min()+.12;zh=M.P[:,:,2].max()-.1
    if c==0:flares(img,V,M,'freehold',.9);pulse(img,V,M,zh,HOT,dirn=1)
    elif c==1:flares(img,V,M,'freehold',.9);pulse(img,V,M,(zl+zh)/2,HOT,dirn=-1)
    elif c==2:flares(img,V,M,'freehold',.9);pulse(img,V,M,zl,HOT,dirn=-1)
    else:
        flares(img,V,M,'freehold',1.8);pulse(img,V,M,zl+(zh-zl)*.72,HOT,dirn=1,width=.1,a=1.15);pulse(img,V,M,zl+(zh-zl)*.22,HOT,dirn=-1,width=.1,a=1.15)
    return finish(img,SS,bloom=.3)
def build():
    cells={};rl=[]
    for r,(nm,name,cls) in enumerate(SHIPS):
        t0=time.time();M=load(nm,tags=False);V=fit_view(M,math.radians(-118),math.radians(24),PW,PH,SS,fill=.68,at=(.47,.5))
        base=over(space(V.W,V.H,seed=40+r),V,V.shade('freehold'))
        for c in range(4):cells[(r,c)]=panel(M,V,base,c)
        rl.append((name,f'Freehold {cls}\n{nm}, {len(M.P)} tris\ncolour #f0b24a'));print(nm,round(time.time()-t0,1),flush=True)
    sheet('/tmp/fxmock/sheet_player.png','Player faction (Freehold line), High graphics: a charge cycling along the hull','Mockup on the game\'s packed Freehold fighters in the default company colour (the pulse takes whatever colour the company has picked). A band of light runs bow to stern and back, about 2.4 s a lap.',4,4,cells,PW,PH,rl,COLS,
          foot='The band is brightest on the trim, lit ports and conduits (the model\'s accent, window and glow faces), softer on bare plating, with a short afterglow behind it. A shader term only: no particles, no geometry. Drawing only.')
if __name__=='__main__':build()
