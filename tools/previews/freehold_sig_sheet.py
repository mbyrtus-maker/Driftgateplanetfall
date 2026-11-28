# Preview of the Freehold signature bomber, the Lodestar (beyond_freehold_lodestar.py), with its converging beams drawn from
# the recorded emitter tips to the focus and the merged beam beyond. Usage: python3 freehold_sig_sheet.py OUT.png
import sys,os,math
import numpy as np
sys.path.insert(0,os.path.dirname(__file__))
import render_beyond as RB
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from beyond_freehold_lodestar import lodestar
RB.FAC_HEX['fh_blue']='#4f86c6';RB.HULL['fh_blue']=[.6,.61,.62]
def view(M,yaw,pitch,W,H,ppu,beams=True):
    im=RB.render(M,'fh_blue',math.radians(yaw),math.radians(pitch),W,H,ppu,zbuf=True)
    if not beams:return im
    R=RB.rot(math.radians(yaw),math.radians(pitch));pr=lambda p:(W/2+(R@p)[0]*ppu,H/2-(R@p)[1]*ppu)
    F=np.array(M.focus);end=F+np.array([0,0,1.6])
    glow=Image.new('RGBA',(W,H),(0,0,0,0));g=ImageDraw.Draw(glow)
    for e in M.gun:g.line([pr(e[0]),pr(F)],fill=(255,70,60,255),width=9)
    g.line([pr(F),pr(end)],fill=(255,90,80,255),width=22);g.ellipse([pr(F)[0]-16,pr(F)[1]-16,pr(F)[0]+16,pr(F)[1]+16],fill=(255,200,190,255))
    glow=glow.filter(ImageFilter.GaussianBlur(5))
    core=Image.new('RGBA',(W,H),(0,0,0,0));c=ImageDraw.Draw(core)
    for e in M.gun:c.line([pr(e[0]),pr(F)],fill=(255,200,190,255),width=3)
    c.line([pr(F),pr(end)],fill=(255,245,240,255),width=8)
    out=Image.alpha_composite(im,glow);return Image.alpha_composite(out,core)
def main(out):
    from beyond_freehold_lodestar import FREEHOLD_SIG
    W,RH=1600,520;H=90+RH*len(FREEHOLD_SIG)+30
    bg=Image.new('RGBA',(W,H),(9,12,18,255));g=ImageDraw.Draw(bg)
    fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
    g.text((24,18),'Driftgate Beyond · Freehold signature bomber: three choices',font=fb(24),fill=(230,232,236))
    g.text((24,50),'Several emitters whose beams meet at a focus ahead of the nose and merge into one heavy beam · no torpedoes · hard to turn while firing',font=fr(14),fill=(140,150,165))
    for r,(name,sub,fn) in enumerate(FREEHOLD_SIG):
        M=fn();y0=90+RH*r
        if r:g.line([(16,y0-4),(W-16,y0-4)],fill=(30,36,48))
        g.text((32,y0+10),name,font=fb(28),fill=(120,170,230));g.text((32,y0+48),f'{sub} · {len(M.gun)} emitters · {len(M.T)} tris',font=fr(13),fill=(160,166,178))
        big=view(M,-34,20,1600,1300,160);big=big.crop(big.getbbox());big.thumbnail((760,440));bg.alpha_composite(big,(30+(760-big.width)//2,y0+70+(440-big.height)//2))
        for i,(t,yw,pt) in enumerate((('From ahead',180,0),('From above',0,89))):
            im=view(M,yw,pt,1000,1000,100);im=im.crop(im.getbbox());im.thumbnail((380,420));x=820+i*390
            bg.alpha_composite(im,(x+(380-im.width)//2,y0+70+(440-im.height)//2));g.text((x,y0+50),t,font=fr(13),fill=(130,140,155))
    g.text((24,H-26),'Preview only: not in the game yet. Beams drawn for illustration from the recorded emitter tips to the recorded focus.',font=fr(12),fill=(110,118,130))
    bg.convert('RGB').save(out);print('wrote',out)
if __name__=='__main__':main(sys.argv[1] if len(sys.argv)>1 else 'beyond_freehold_lodestar.png')
