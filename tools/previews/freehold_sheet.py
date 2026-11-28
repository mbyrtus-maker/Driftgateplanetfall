# Preview sheet for the Freehold line (beyond_freehold.py): each class row painted in a sample company colour, a big 3/4 view
# with a planform and a stern view inset, all at one scale. Usage: python3 freehold_sheet.py OUT.png
import math,sys,os
sys.path.insert(0,os.path.dirname(__file__))
import render_beyond as RB
from PIL import Image,ImageDraw,ImageFont
from beyond_freehold import FREEHOLD
COLS={'fh_blue':'#4f86c6','fh_amber':'#f0b24a','fh_red':'#d8504a'}
for k,v in COLS.items():RB.FAC_HEX[k]=v;RB.HULL[k]=[.6,.61,.62]
ROWCOL=['fh_blue','fh_amber','fh_red']
def main(out,ppu=88):
    CW,RH,LW,HD=470,360,200,80;W=LW+CW*3;Hh=HD+RH*len(FREEHOLD)+34
    bg=Image.new('RGB',(W,Hh),(9,12,18));g=ImageDraw.Draw(bg)
    for y in range(Hh):g.line([(0,y),(W,y)],fill=(9+int(6*y/Hh),12+int(8*y/Hh),18+int(12*y/Hh)))
    fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
    g.text((24,18),'Driftgate Beyond · Freehold line: hulls for declared player factions',font=fb(24),fill=(230,232,236))
    g.text((24,50),'Round pods, ribbed drive collars, bubble canopies, forward blades, wing nacelles · panels in the company colour (three samples shown)',font=fr(14),fill=(140,150,165))
    for r,(row,ships) in enumerate(FREEHOLD):
        fac=ROWCOL[r];y0=HD+RH*r+10;F=tuple(int(v*255) for v in RB.rgb(RB.FAC_HEX[fac]))
        g.rectangle([16,y0+8,20,y0+RH-24],fill=F);g.text((32,y0+12),row,font=fb(26),fill=F)
        for c,(name,cl,fn) in enumerate(ships):
            M=fn();x0=LW+CW*c
            im=RB.render(M,fac,math.radians(-36),math.radians(22),CW-140,RH-50,ppu,zbuf=True);bg.paste(im,(x0-6,y0+4),im)
            ins=RB.render(M,fac,0.0,math.radians(89),128,140,40*ppu/92,zbuf=True);g.rectangle([x0+CW-140,y0+8,x0+CW-10,y0+150],outline=(34,40,54));bg.paste(ins,(x0+CW-139,y0+9),ins)
            st=RB.render(M,fac,math.radians(-180),math.radians(8),128,110,40*ppu/92,zbuf=True);g.rectangle([x0+CW-140,y0+156,x0+CW-10,y0+268],outline=(34,40,54));bg.paste(st,(x0+CW-139,y0+157),st)
            g.text((x0+14,y0+RH-56),name,font=fb(20),fill=F);g.text((x0+14,y0+RH-30),f'{cl} · {len(M.T)} tris',font=fr(12),fill=(120,128,140))
        if r:g.line([(16,y0-6),(W-16,y0-6)],fill=(30,36,48))
    g.text((24,Hh-26),'Preview only: not in the game yet. Insets: from above, from astern. A faction\'s fleet wears its founder\'s company colour.',font=fr(12),fill=(110,118,130))
    bg.save(out);print('wrote',out,bg.size)
if __name__=='__main__':main(sys.argv[1] if len(sys.argv)>1 else 'beyond_freehold.png')
