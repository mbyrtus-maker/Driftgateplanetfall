# The Brood Queen and her chrysalis (tools/queen.py), preview sheets: python3 queen_sheet.py OUTDIR
# Writes queen_sheet.png (the Queen: four views, close-ups, bladders torn), chrysalis_sheet.png and queen_scale.png
# (both beside the Hive Ship, the Gullet and a Station at one scale). Preview only: nothing here is in the model pack.
import math,sys,os
import numpy as np
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D);sys.path.insert(0,os.path.join(D,'..'))
from render_beyond import render,rgb,FAC_HEX,rot
from PIL import Image,ImageDraw,ImageFont
import queen as Q, brood
from brood_designs import gullet
import faction_stations as FS
out=sys.argv[1] if len(sys.argv)>1 else '.'
os.makedirs(out,exist_ok=True)
class W_:
    def __init__(s,T,R):s.T=list(np.array(T,float));s.R=list(R)
def wrap(m):return W_(m.T,m.R) if hasattr(m,'T') else W_(m[0],m[2])
def moved(M,f):return W_(f(np.array(M.T,float)),M.R)
def view(M,yaw,pitch,W,H,fac='brood',fill=.9,focus=None,ppu=None):
    # the model drawn with a depth buffer as the game draws; focus: a model point put at the picture's middle (a close-up)
    T=np.array(M.T,float);c=np.array(focus,float) if focus is not None else (T.reshape(-1,3).max(0)+T.reshape(-1,3).min(0))/2
    N=W_(T-c,M.R)
    if ppu is None:
        P=(T-c).reshape(-1,3)@rot(yaw,pitch).T;ppu=min(W/2/np.abs(P[:,0]).max(),H/2/np.abs(P[:,1]).max())*fill
    return render(N,fac,yaw,pitch,W,H,ppu,zbuf=True)
fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
F=tuple(int(v*255) for v in rgb(FAC_HEX['brood']));GR=(140,150,165);WH=(230,232,236)
def page(W,H,title,sub):
    bg=Image.new('RGB',(W,H),(9,12,18));g=ImageDraw.Draw(bg)
    for y in range(H):g.line([(0,y),(W,y)],fill=(9+int(6*y/H),12+int(8*y/H),18+int(12*y/H)))
    g.text((24,18),title,font=fb(24),fill=WH);g.text((24,50),sub,font=fr(14),fill=GR);return bg,g
def hive_standin():
    # the Brood hive is drawn by the game in code (broodMesh in src/js/12_render.js), not from the pack: the same recipe here
    # (a core of flesh, lumps, bone spikes, glowing sacs, its ring), in the game's units, for scale only
    M=brood.Mesh(5);rng=np.random.default_rng(9)
    def rdir():
        v=rng.normal(size=3);return v/np.linalg.norm(v)
    M.blob([0,0,0],56,brood.ACC,sub=2,noise=.05)
    for i in range(10):
        d=rdir();M.blob(d*[50,46,50],rng.uniform(16,32),brood.MID if i%2 else brood.ACC,sub=2,noise=.06)
    for i in range(16):
        d=rdir();M.spine(d*48,d,d,rng.uniform(55,115),rng.uniform(5,9),brood.LIGHT,sides=6,segs=5)
    for i in range(10):
        d=rdir();M.blob(d*[60,58,60],rng.uniform(4,8),brood.GLOW,sub=1)
    P=[[math.cos(a)*124,0,math.sin(a)*124] for a in np.linspace(0,2*math.pi,37)]
    M.tube(P,[3]*37,5,lambda i,j,n,p:(brood.ACC,.9),cap0=False,cap1=False)
    for i in range(10):
        a=i/10*2*math.pi;M.blob([math.cos(a)*124,math.sin(i*1.7)*10,math.sin(a)*124],rng.uniform(7,11),brood.GLOW,sub=1)
    return W_(M.T,M.R)
def norm(M,half):
    # scaled so its longest half-extent is `half` game units, centred
    T=np.array(M.T,float);lo=T.reshape(-1,3).min(0);hi=T.reshape(-1,3).max(0);return W_((T-(lo+hi)/2)*(half/((hi-lo).max()/2)),M.R)

VIEWS=[('3/4 front',-38,22),('side',-90,0),('top',0,89),('3/4 rear',-145,18)]
QI=wrap(Q.queen(0));QT=wrap(Q.queen(4));QH=wrap(Q.queen(2));CH=wrap(Q.chrysalis())
print('queen',len(QI.T),'tris · torn',len(QT.T),'· chrysalis',len(CH.T))
which=sys.argv[2] if len(sys.argv)>2 else 'all'

# ---------------------------------------------------------------- the Queen
if which in ('all','queen'):
    CW,RH=560,400;W=CW*4+40;H=84+RH*2+360+420+40
    bg,g=page(W,H,'Driftgate Planetfall · The Brood Queen (preview, not in the game yet)',
              'tools/queen.py · grown in the Brood language, Brood palette · four armoured bladders over her core, the Great Maw, eight wombs, a ring of twelve spitters · %d triangles'%len(QI.T))
    y=84
    for r,(M,lab) in enumerate(((QI,'Bladders whole'),(QT,'All four bladders torn (the way in for boarders; she turns desperate)'))):
        g.text((28,y+6),lab,font=fb(17),fill=F)
        for j,(n,ya,pi) in enumerate(VIEWS):
            im=view(M,math.radians(ya),math.radians(pi),CW-10,RH-40);bg.paste(im,(20+CW*j+5,y+30),im);g.text((20+CW*j+14,y+RH-18),n,font=fr(12),fill=GR)
        y+=RH;g.line([(16,y-2),(W-16,y-2)],fill=(30,36,48))
    # close-ups
    CL=[('The Great Maw, head on','the Gullet\'s beam mouth, far larger: a double ring of teeth, six mandibles, the charge deep in the throat',QI,0,4,(0,0,.9),330),
        ('Charge nodes and crown','eight sacs round the bell, veined to the bladders: they light one by one through the long charge',QI,-60,20,(0,.12,.72),520),
        ('Armoured bladders (the weak point)','a glowing sac under five cracked bone plates and a boss: the glow shows through every crack',QI,-30,48,(0,.42,.04),640),
        ('Two of four torn','a burst sac is a dark wound in ragged skin with two broken plates: the way in',QH,-30,48,(0,.42,.04),640)]
    cw=(W-40)//4
    for k,(t,note,M,ya,pi,fo,ppu) in enumerate(CL):
        im=view(M,math.radians(ya),math.radians(pi),cw-12,300,focus=fo,ppu=ppu);bg.paste(im,(20+cw*k+6,y+6),im)
        g.text((20+cw*k+12,y+312),t,font=fb(14),fill=F);g.text((20+cw*k+12,y+332),note[:92],font=fr(10),fill=GR)
    y+=360;g.line([(16,y-2),(W-16,y-2)],fill=(30,36,48))
    CL=[('Ring of spitters','twelve point-defence polyps on a bone collar behind the maw',QI,-70,14,(0,0,.4),430),
        ('Broodling wombs','four birthing mouths a side out of the brood gallery, tusks round each',QI,-108,-6,(.3,-.1,-.55),620),
        ('From below','feeding tendrils under the jaw, biomass stores along the belly, fins',QI,0,-89,None,None),
        ('Head on','',QI,0,0,None,None)]
    for k,(t,note,M,ya,pi,fo,ppu) in enumerate(CL):
        im=view(M,math.radians(ya),math.radians(pi),cw-12,360,focus=fo,ppu=ppu);bg.paste(im,(20+cw*k+6,y+6),im)
        g.text((20+cw*k+12,y+372),t,font=fb(14),fill=F);g.text((20+cw*k+12,y+392),note,font=fr(10),fill=GR)
    g.text((24,H-24),'Preview only. Original design, generated in code from tools/brood.py\'s parts; no outside asset.',font=fr(12),fill=(110,118,130))
    p=os.path.join(out,'queen_sheet.png');bg.save(p);print('wrote',p,bg.size)

# ---------------------------------------------------------------- the chrysalis
HV=hive_standin()
# sizes in game units (half the longest side). Ships are drawn at radius x 1.25: the carrier's radius is 150. Proposed: the
# Queen radius 260 (650 long against the Hive Ship's 375); the chrysalis 240 tall, standing on the hive's crown
QUEEN_HALF=325;CHRYS_HALF=120
def chrys_on_hive():
    C=norm(CH,CHRYS_HALF);T=np.array(C.T,float);T[:,:,1]+=56+CHRYS_HALF*.72
    return W_(np.concatenate([np.array(HV.T,float),T]),list(HV.R)+list(C.R))
if which in ('all','chrysalis'):
    CW,RH=430,560;W=CW*4+40;H=84+RH+40
    bg,g=page(W,H,'Driftgate Planetfall · The Queen\'s chrysalis (preview, not in the game yet)',
              'tools/queen.py chrysalis() · an unmoving pod grown on the strongest hive; about a level 5 Station · %d triangles'%len(CH.T))
    y=84
    for j,(n,ya,pi) in enumerate((('3/4',-38,18),('side',-90,0),('top',0,89))):
        im=view(CH,math.radians(ya),math.radians(pi),CW-10,RH-50);bg.paste(im,(20+CW*j+5,y+6),im);g.text((20+CW*j+14,y+RH-36),n,font=fr(12),fill=GR)
    im=view(chrys_on_hive(),math.radians(-30),math.radians(14),CW-10,RH-50);bg.paste(im,(20+CW*3+5,y+6),im)
    g.text((20+CW*3+14,y+RH-36),'rooted on the hive (the hive is the game\'s own, redrawn here for scale)',font=fr(12),fill=GR)
    g.text((24,H-40),'A calyx of chitin plates, skin stretched thin between six bone ribs so the glow inside shows through six windows, four swellings where her bladders are forming,',font=fr(12),fill=(150,158,170))
    g.text((24,H-22),'the crown clasped shut by six horn petals (where she tears her way out), holdfast roots gripping the hive. Preview only; original design, generated in code.',font=fr(12),fill=(150,158,170))
    p=os.path.join(out,'chrysalis_sheet.png');bg.save(p);print('wrote',p,bg.size)

# ---------------------------------------------------------------- scale
if which in ('all','scale'):
    HS=norm(wrap(brood.BROOD_MODELS['b_hive']()),187.5);GU=norm(wrap(gullet()),172);ST=norm(wrap(FS.FACTION_STATIONS[0][2]()),170)
    QS=norm(QI,QUEEN_HALF);CO=chrys_on_hive()
    items=[('Gullet · Brood destroyer',GU,'brood'),('Hive Ship · Brood carrier (375 long)',HS,'brood'),('Halcyon Station (340 across)',ST,'halcyon'),
           ('Chrysalis on its hive (pod 240 tall)',CO,'brood'),('The Queen (650 long, proposed)',QS,'brood')]
    ppu=.92;pad=30;rowsH=[]
    bgW=2300
    bg,g=page(bgW,84+470+470+40,'Driftgate Planetfall · The Queen and her chrysalis at scale (preview)',
              'one scale across each row · side on above, three-quarter below · sizes are proposals: Queen radius 260 (drawn 650 long), chrysalis 240 tall')
    for r,(ya,pi) in enumerate(((-90,0),(-38,20))):
        x=pad;y0=84+470*r
        for n,M,fac in items:
            P=np.array(M.T,float).reshape(-1,3)@rot(math.radians(ya),math.radians(pi)).T;w=int((P[:,0].max()-P[:,0].min())*ppu)+30
            w=max(w,250);im=view(M,math.radians(ya),math.radians(pi),w,420,fac=fac,ppu=ppu);bg.paste(im,(x,y0),im)
            if r==1:g.text((x+8,y0+426),n,font=fb(13),fill=tuple(int(v*255) for v in rgb(FAC_HEX[fac])))
            x+=w+16
        print('row',r,'width used',x)
    p=os.path.join(out,'queen_scale.png');bg.save(p);print('wrote',p,bg.size)
