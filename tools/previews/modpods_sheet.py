# Preview sheets for the Corvette's thirteen module pods restyled to match the Armour Bay (corvette.py, 9 Dec 2026):
#   modpods_before_after_1.png, _2.png   each pod before and after, in two lines' colours
#   modpods_family.png                   the thirteen together at one scale, and four corvettes with mixed fits
# Usage: python3 modpods_sheet.py OUTDIR [BEFORE.py]     BEFORE.py: the old corvette.py (git show <commit>:tools/previews/corvette.py),
#        default /tmp/modpods/corvette_before.py; without it the before columns are left out
import math,sys,os,importlib.util
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import render_beyond as RB
from PIL import Image,ImageDraw,ImageFont
from hulls import Mesh
import corvette as CV
ORDER=['armour','weapons','payload','hangar','troops','cargo','smuggling','tender','intel','stealth','booster','prospector','mining']
fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
col=lambda fac:tuple(int(v*255) for v in RB.rgb(RB.FAC_HEX[fac]))
def pod(C,k):
    # on its socket, dropped so a tall pod sits in the middle of its cell
    M=Mesh(9);C.mount(M,C._socket,(0,-.2,0),(0,1,0));C.mount(M,C.PODS[k][1],(0,-.17,0),(0,1,0));return M
def cell(bg,g,M,fac,x0,y0,cw,ch,ppu,lab,yaw=-40,pit=28,c=None):
    g.rectangle([x0,y0,x0+cw-10,y0+ch-10],outline=(30,36,48))
    im=RB.render(M,fac,math.radians(yaw),math.radians(pit),cw-18,ch-44,ppu,zbuf=True);bg.paste(im,(x0+4,y0+4),im)
    g.text((x0+12,y0+ch-36),lab,font=fb(13),fill=c or col(fac))
def before_after(out,OLD,keys,part):
    cw,ch=400,290;H0=80;W=40+4*cw;Hh=H0+len(keys)*ch+20
    bg=Image.new('RGB',(W,Hh),(9,12,18));g=ImageDraw.Draw(bg)
    g.text((24,16),'Driftgate Planetfall · Corvette module pods restyled to match the Armour Bay · before and after (%d of 2)'%part,font=fb(22),fill=(230,232,236))
    g.text((24,48),'Same footprint and heights; chamfered stepped slabs, lapped skirts with bolt heads, glacis plates, a company band, dark strakes, small lamps',font=fr(13),fill=(140,150,165))
    for r,k in enumerate(keys):
        for i,(fac,C,tag) in enumerate((('halcyon',OLD,'before'),('halcyon',CV,'after'),('varkesh',OLD,'before'),('varkesh',CV,'after'))):
            if C is None or k not in C.PODS:continue
            same=k=='armour'
            cell(bg,g,pod(C,k),fac,20+i*cw,H0+r*ch,cw,ch,205,CV.PODS[k][0]+' · '+('approved, unchanged' if same else tag)+' · '+fac.capitalize(),yaw=-40 if i<2 else 140,c=(150,156,168) if tag=='before' and not same else None)
    bg.save(out);print('wrote',out,bg.size)
def family(out):
    cols,cw,ch=5,330,250;rows=3;H0=80;H1=H0+rows*ch+16;kw,kh=825,400;W=40+cols*cw
    FITS=(('varkesh','Mastiff',CV.mastiff,('weapons','payload','hangar')),('halcyon','Egret',CV.egret,('intel','tender','booster')),
          ('company','Yeoman',CV.yeoman,('mining','cargo','prospector')),('ostrova','Chancel',CV.chancel,('stealth','troops','smuggling')))
    Hh=H1+len(FITS)*kh+16;bg=Image.new('RGB',(W,Hh),(9,12,18));g=ImageDraw.Draw(bg)
    g.text((24,16),'Driftgate Planetfall · Corvette module pods: the family',font=fb(22),fill=(230,232,236))
    g.text((24,48),'All thirteen at one scale, in the fitting line\'s colours (Ostrova, Halcyon, Varkesh by row) · below, four corvettes with mixed fits, each from both sides',font=fr(13),fill=(140,150,165))
    for i,k in enumerate(ORDER):
        fac=('ostrova','halcyon','varkesh')[i//cols];cell(bg,g,pod(CV,k),fac,20+(i%cols)*cw,H0+(i//cols)*ch,cw,ch,135,CV.PODS[k][0])
    for i,(fac,nm,fn,fit) in enumerate(FITS):
        M=fn(fit)
        for j,yaw in enumerate((-38,142)):cell(bg,g,M,fac,20+j*kw,H1+i*kh,kw,kh,98,nm+' fitted: '+', '.join(CV.PODS[p][0] for p in fit),yaw=yaw,pit=26)
    bg.save(out);print('wrote',out,bg.size)
if __name__=='__main__':
    od=sys.argv[1] if len(sys.argv)>1 else '.';bp=sys.argv[2] if len(sys.argv)>2 else '/tmp/modpods/corvette_before.py';OLD=None
    if os.path.exists(bp):sp=importlib.util.spec_from_file_location('corvette_before',bp);OLD=importlib.util.module_from_spec(sp);sp.loader.exec_module(OLD)
    os.makedirs(od,exist_ok=True);what=sys.argv[3] if len(sys.argv)>3 else 'all'
    if what in ('all','1'):before_after(os.path.join(od,'modpods_before_after_1.png'),OLD,ORDER[:7],1)
    if what in ('all','2'):before_after(os.path.join(od,'modpods_before_after_2.png'),OLD,ORDER[7:],2)
    if what in ('all','f'):family(os.path.join(od,'modpods_family.png'))
