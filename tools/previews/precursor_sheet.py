# Preview renders of the precursor sites (precursor.py): python3 tools/previews/precursor_sheet.py [NAME ...]
# Writes tools/previews/precursor/NAME.png (four views of each model, the last with the core in its socket) and
# precursor/precursor_all.png (every model at one scale). Drawn with a depth buffer in the precursor palette.
import math,os,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from render_beyond import render_z,rot,rgb,FAC_HEX
import precursor as PC
OUT=os.path.join(HERE,'precursor');os.makedirs(OUT,exist_ok=True)
D=math.radians
class K:
    def __init__(s,T,R):s.T=list(T);s.R=list(R)
def with_core(M,cc):
    C=PC.pcore();return K(list(M.T)+[np.array(t)+np.array(cc,float) for t in C.T],list(M.R)+list(C.R))
VIEWS={'ruinS':[('3/4 from above',-35,26,1,0),('from the ground',-110,5,1,0),('from above',0,89.9,1,0),('the socket, core in place',40,30,2.4,1)],
       'ruinL':[('3/4 from above',-35,24,1,0),('from the ground',-120,5,1,0),('from above',0,89.9,1,0),('the socket, core in place',150,22,2.6,1)],
       'vault':[('3/4 front',-35,18,1,0),('side',-90,0,1,0),('3/4 rear, from below',150,-20,1,0),('the door, core in place',-18,10,3.0,1)],
       'pwreck':[('3/4 front',-40,20,1,0),('side',-90,0,1,0),('3/4 rear, torn end',145,16,1,0),('the core chamber, core in place',-75,14,2.6,1)],
       'pcore':[('3/4',-30,20,1,0),('side',-90,0,1,0),('from above',0,89.9,1,0),('3/4 from below',140,-25,1,0)]}
fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
F=tuple(int(v*255) for v in rgb(FAC_HEX['precursor']))
def ground(g,x0,y0,w,h,yg):
    g.line([(x0+10,yg),(x0+w-10,yg)],fill=(40,46,58))
def one(name,title,note):
    f,cc,gy=PC.MODELS[name];M=f();T=np.array(M.T,float);P=T.reshape(-1,3);lo,hi=P.min(0),P.max(0);c=(lo+hi)/2;ext=hi-lo
    CW,CH=620,470;W=CW*2;H=96+CH*2+30;bg=Image.new('RGB',(W,H),(7,9,14));g=ImageDraw.Draw(bg)
    g.text((20,14),f'Precursor sites · {name} · {title}',font=fb(24),fill=F);g.text((20,48),note,font=fr(14),fill=(160,168,182))
    g.text((20,68),f'{len(M.T)} triangles · {ext[0]:.0f} x {ext[1]:.0f} x {ext[2]:.0f} m (x, y, z) · origin: '+('ground level, centre' if gy is not None else 'centre')+f' · core at ({cc[0]:g}, {cc[1]:g}, {cc[2]:g})',font=fr(13),fill=(120,130,145))
    for k,(vn,yaw,pit,zoom,core) in enumerate(VIEWS[name]):
        S=with_core(M,cc) if core else M;Ts=np.array(S.T,float);foc=np.array(cc,float) if zoom>1 else c
        N=K(list(Ts-foc),S.R);R=rot(D(yaw),D(pit));Q=(P-foc)@R.T;e=max(np.abs(Q[:,:2]).max(0)/np.array([CW/2,(CH-30)/2]))
        x0=CW*(k%2);y0=96+CH*(k//2);im=render_z(N,'precursor',D(yaw),D(pit),CW,CH-30,.9*zoom/e,ss=2);bg.paste(im,(x0,y0+24),im);g.text((x0+14,y0+2),vn,font=fr(13),fill=(130,140,155))
    g.text((20,H-24),'Preview only · the game paints these roles with its own precursor palette; seams and core are emissive',font=fr(12),fill=(110,118,130))
    p=os.path.join(OUT,name+'.png');bg.save(p);print('wrote',p,bg.size)
def allsheet():
    CW,CH=560,400;W=CW*3;H=80+CH*2+30;bg=Image.new('RGB',(W,H),(7,9,14));g=ImageDraw.Draw(bg)
    g.text((20,14),'Precursor sites · the gate builders · all five at one scale',font=fb(24),fill=F)
    g.text((20,48),'Five-fold monoliths, one seam to a face, and the stepped socket that holds the core',font=fr(14),fill=(160,168,182));ppu=.9
    cells=[(n,-35,22,0) for n in ('ruinS','ruinL','vault','pwreck','pcore')]+[('vault',-90,0,0)]
    for k,(name,yaw,pit,_) in enumerate(cells):
        f,cc,gy=PC.MODELS[name];M=f();T=np.array(M.T,float);P=T.reshape(-1,3);c=(P.min(0)+P.max(0))/2
        x0=CW*(k%3);y0=80+CH*(k//3);im=render_z(K(list(T-c),M.R),'precursor',D(yaw),D(pit),CW,CH-30,ppu,ss=2);bg.paste(im,(x0,y0+24),im)
        e=P.max(0)-P.min(0);g.text((x0+14,y0+2),f'{name} · {max(e):.0f} m · {len(M.T)} tris'+(' · side' if k==5 else ''),font=fr(13),fill=(130,140,155))
    g.line([(W-20-100*ppu,H-34),(W-20,H-34)],fill=(160,168,182),width=2);g.text((W-20-100*ppu,H-28),'100 m',font=fr(12),fill=(160,168,182))
    p=os.path.join(OUT,'precursor_all.png');bg.save(p);print('wrote',p,bg.size)
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if a in PC.MODELS];want_all=not sys.argv[1:] or 'all' in sys.argv[1:]
    for n,t,note in PC.SHEET:
        if n in names or not sys.argv[1:]:one(n,t,note)
    if want_all:allsheet()
