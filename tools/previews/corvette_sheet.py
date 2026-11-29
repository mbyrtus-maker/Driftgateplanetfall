# Preview sheet for the corvettes (beyond_corvette.py): per line, the bare frame with its three sockets, a sample fit, and
# insets from above and astern; the line's heavy bomber drawn at the same scale for size. Usage: python3 corvette_sheet.py OUT.png
import math,sys,os
sys.path.insert(0,os.path.dirname(__file__))
import render_beyond as RB
from PIL import Image,ImageDraw,ImageFont
from beyond_corvette import CORVETTES,PODS
import beyond_recon as BR, beyond_freehold as BF
RB.FAC_HEX['fh_amber']='#f0b24a';RB.HULL['fh_amber']=[.6,.61,.62]
REF={'halcyon':('Harrier',BR.harrier),'varkesh':('Warhound',BR.warhound),'ostrova':('Sentinel',BR.sentinel),'fh_amber':('Breaker',BF.breaker)}
SC={'halcyon':2.9/2.0,'varkesh':2.4/2.0,'ostrova':2.95/2.0,'fh_amber':2.9/2.0}   # heavy bombers at radius ~20, corvettes ~40
def main(out,ppu=78):
    CW,RH,LW=640,430,220;W=LW+CW*2+300;HD=84;Hh=HD+RH*len(CORVETTES)+34
    bg=Image.new('RGB',(W,Hh),(9,12,18));g=ImageDraw.Draw(bg)
    for y in range(Hh):g.line([(0,y),(W,y)],fill=(9+int(6*y/Hh),12+int(8*y/Hh),18+int(12*y/Hh)))
    fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
    g.text((24,18),'Driftgate Beyond · Corvettes: the powers and the Freehold line',font=fb(24),fill=(230,232,236))
    g.text((24,50),'Three module sockets on every hull (spine and both flanks) · the same eleven pods on every line, in its colours · left: the frame, right: a sample fit',font=fr(14),fill=(140,150,165))
    for r,(fac,line,name,fn,fit) in enumerate(CORVETTES):
        y0=HD+RH*r+8;F=tuple(int(v*255) for v in RB.rgb(RB.FAC_HEX[fac]))
        g.rectangle([16,y0+8,20,y0+RH-24],fill=F);g.text((32,y0+12),name,font=fb(28),fill=F);g.text((32,y0+48),line,font=fr(14),fill=(170,176,186))
        g.text((32,y0+74),'Sample fit:',font=fb(12),fill=(150,156,168))
        for k,(lab,p) in enumerate(zip(('Spine','Left','Right'),fit)):g.text((32,y0+92+18*k),f'{lab}: {PODS[p][0]}',font=fr(12),fill=(150,156,168))
        rn,rf=REF[fac];g.text((32,y0+RH-80),f'For size, the {rn}',font=fr(11),fill=(120,128,140));g.text((32,y0+RH-64),'(heavy bomber, same scale)',font=fr(11),fill=(120,128,140))
        Rm=rf();im=RB.render(Rm,fac,math.radians(-36),math.radians(22),200,150,ppu,zbuf=True);bg.paste(im,(14,y0+RH-200),im)
        M0=fn();M1=fn(fit)
        for c,(M,lab) in enumerate(((M0,'Frame: three empty sockets'),(M1,'Fitted'))):
            x0=LW+CW*c;im=RB.render(M,fac,math.radians(-38),math.radians(24),CW-10,RH-60,ppu,zbuf=True);bg.paste(im,(x0,y0+4),im)
            g.text((x0+14,y0+RH-48),lab,font=fb(15),fill=F);g.text((x0+14,y0+RH-26),f'{len(M.T)} tris',font=fr(11),fill=(110,118,130))
        x0=LW+CW*2+6
        ins=RB.render(M1,fac,0.0,math.radians(89),280,200,ppu*.5,zbuf=True);g.rectangle([x0,y0+8,x0+284,y0+212],outline=(34,40,54));bg.paste(ins,(x0+2,y0+10),ins)
        st=RB.render(M1,fac,math.radians(-180),math.radians(8),280,180,ppu*.5,zbuf=True);g.rectangle([x0,y0+218,x0+284,y0+400],outline=(34,40,54));bg.paste(st,(x0+2,y0+220),st)
        if r:g.line([(16,y0-6),(W-16,y0-6)],fill=(30,36,48))
    g.text((24,Hh-26),'Preview only: not in the game yet. Insets: the fitted ship from above and from astern. Freehold panels are the founder\'s company colour (amber shown).',font=fr(12),fill=(110,118,130))
    bg.save(out);print('wrote',out,bg.size)
if __name__=='__main__':main(sys.argv[1] if len(sys.argv)>1 else 'beyond_corvettes.png')
