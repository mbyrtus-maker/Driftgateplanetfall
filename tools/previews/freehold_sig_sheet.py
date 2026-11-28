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
    M=lodestar();W,H=1600,980
    bg=Image.new('RGBA',(W,H),(9,12,18,255));g=ImageDraw.Draw(bg)
    fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
    g.text((24,18),'Driftgate Beyond · Freehold signature bomber: the Lodestar',font=fb(24),fill=(230,232,236))
    g.text((24,50),f'Five emitters on forward-raked arms; their beams meet at a focus ahead of the nose and merge into one heavy beam · no torpedoes · {len(M.T)} tris',font=fr(14),fill=(140,150,165))
    big=view(M,-34,20,1800,1500,175);bb=big.getbbox();big=big.crop(bb);big.thumbnail((980,820))
    bg.alpha_composite(big,(20+(980-big.width)//2,110+(820-big.height)//2))
    for i,(t,yw,pt,b) in enumerate((('From ahead',180,0,False),('From above',0,89,True),('3/4 rear',-150,22,False))):
        im=view(M,yw,pt,560,280,95 if i!=1 else 80,b);y=110+i*290;bg.alpha_composite(im,(1020,y));g.text((1030,y+4),t,font=fr(13),fill=(130,140,155))
    g.text((24,H-28),'Preview only: not in the game yet. Beams drawn for illustration from the recorded emitter tips to the recorded focus.',font=fr(12),fill=(110,118,130))
    bg.convert('RGB').save(out);print('wrote',out)
if __name__=='__main__':main(sys.argv[1] if len(sys.argv)>1 else 'beyond_freehold_lodestar.png')
