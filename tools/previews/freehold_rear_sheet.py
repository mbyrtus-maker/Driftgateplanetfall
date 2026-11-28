# Rear views of the whole Freehold line (fighters, scouts, bombers, work ships, capitals, the signature bomber): each hull
# from 3/4 astern, with a straight-astern inset. Usage: python3 freehold_rear_sheet.py OUT.png [--no-sig]
import sys,os,math
sys.path.insert(0,os.path.dirname(__file__))
import render_beyond as RB
from PIL import Image,ImageDraw,ImageFont
for k,v in {'fh_blue':'#4f86c6','fh_amber':'#f0b24a','fh_red':'#d8504a','fh_green':'#5fbf7a','fh_purple':'#a37ad8'}.items():RB.FAC_HEX[k]=v;RB.HULL[k]=[.6,.61,.62]
from beyond_freehold import FREEHOLD
from beyond_freehold_work import FREEHOLD_WORK
from beyond_freehold_capitals import FREEHOLD_CAP
def groups(sig):
    G=[]
    for (row,ships),f in zip(FREEHOLD,('fh_blue','fh_amber','fh_red')):G.append((row,f,[(n,c,fn) for n,c,fn in ships]))
    for (row,ships),f in zip(FREEHOLD_WORK,('fh_green','fh_purple')):G.append((row,f,[(n,c,fn) for n,c,fn in ships]))
    G.append(('Capitals','fh_blue',[(n,c,fn) for n,c,fn,_ in FREEHOLD_CAP]))
    if sig:
        from beyond_freehold_lodestar import lodestar
        G.append(('Signature','fh_blue',[('Lodestar','Signature bomber',lodestar)]))
    return G
def cell(M,fac,W,H):
    im=RB.render(M,fac,math.radians(-150),math.radians(18),W*2,H*2,200,zbuf=True);im=im.crop(im.getbbox());im.thumbnail((W,H-10))
    st=RB.render(M,fac,math.radians(180),math.radians(4),600,600,200,zbuf=True);st=st.crop(st.getbbox());st.thumbnail((150,110))
    return im,st
def main(out,sig=True):
    G=groups(sig);CW,CH,LW=500,330,170;cols=3;rows=len(G)
    W=LW+CW*cols;Hh=80+CH*rows+30
    bg=Image.new('RGBA',(W,Hh),(9,12,18,255));g=ImageDraw.Draw(bg)
    fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
    g.text((24,18),'Driftgate Beyond · Freehold line from astern',font=fb(24),fill=(230,232,236))
    g.text((24,50),'Each hull from 3/4 astern · inset: straight astern · not to a common scale',font=fr(14),fill=(140,150,165))
    for r,(row,fac,ships) in enumerate(G):
        y0=80+CH*r;F=tuple(int(v*255) for v in RB.rgb(RB.FAC_HEX[fac]))
        if r:g.line([(16,y0-4),(W-16,y0-4)],fill=(30,36,48))
        g.rectangle([16,y0+8,20,y0+CH-20],fill=F);g.text((30,y0+10),row,font=fb(22),fill=F)
        for c,(n,cl,fn) in enumerate(ships):
            M=fn();im,st=cell(M,fac,CW-170,CH-50);x0=LW+CW*c
            bg.alpha_composite(im,(x0+(CW-170-im.width)//2,y0+8+(CH-60-im.height)//2))
            g.rectangle([x0+CW-165,y0+12,x0+CW-10,y0+128],outline=(34,40,54));bg.alpha_composite(st,(x0+CW-165+(155-st.width)//2,y0+14+(114-st.height)//2))
            g.text((x0+10,y0+CH-44),n,font=fb(18),fill=F);g.text((x0+10,y0+CH-22),cl,font=fr(12),fill=(130,138,150))
    bg.convert('RGB').save(out);print('wrote',out,bg.size)
if __name__=='__main__':main(sys.argv[1] if len(sys.argv)>1 else 'beyond_freehold_rear.png','--no-sig' not in sys.argv)
