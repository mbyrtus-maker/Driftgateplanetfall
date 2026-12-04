import sys,math,time
from effects import *
PW,PH,SS=470,340,2
SHIPS=[('dz_swift','Swift','interceptor'),('dz_kite','Kite','striker'),('dz_osprey','Osprey','heavy'),('dz_condor','Condor','bomber')]
COLS=['A  Side on to the sun: the sheen lies along the spine','B  25 degrees into the turn: it slides across the hull','C  Edge and canopy catch the sun: star-glints','D  High off, the same pose as C (today\'s look)']
YAW=[-62,-37,-22,-22]
def build():
    cells={};rl=[]
    for r,(nm,name,cls) in enumerate(SHIPS):
        t0=time.time();M=load(nm,tags=False)
        for c in range(4):
            V=fit_view(M,math.radians(YAW[c]),math.radians(24),PW,PH,SS,fill=.66,at=(.5,.5),roll=math.radians((-10,2,10,10)[c]))
            img=over(space(V.W,V.H,seed=30+r),V,V.shade('halcyon'));flares(img,V,M,'halcyon',.8)
            if c<3:halcyon_fx(img,V,M,glint=(0,0,1)[c])
            cells[(r,c)]=finish(img,SS,bloom=.5)
        rl.append((name,f'Halcyon {cls}\n{nm}, {len(M.P)} tris'));print(nm,round(time.time()-t0,1),flush=True)
    sheet('/tmp/fxmock/sheet_halcyon.png','Halcyon, High graphics: a polished sheen and star-glints','Mockup on the game\'s packed fighter models. A bright specular highlight slides across the hull as the ship turns against the sun; now and then an edge or the canopy throws a four-point glint.',4,4,cells,PW,PH,rl,COLS,
          foot='Clean and expensive. The sheen is a shader term on the hull (no extra geometry); the glints are one or two small sprites per ship, shown only for a few frames when a highlight peaks. Drawing only.')
if __name__=='__main__':build()
