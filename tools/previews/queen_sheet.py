# The Brood Queen and her chrysalis (tools/queen.py), preview sheets: python3 queen_sheet.py OUTDIR [queen|chrysalis|scale|concepts]
# Writes queen_v2_sheet.png (the Queen, v2 "the Crowned Mother": four views, close-ups, bladders torn, her outline beside the
# other Brood capitals), chrysalis_sheet.png, queen_v2_scale.png (beside the Hive Ship, the Gullet and a Station at one scale)
# and queen_v2_concepts.png (the three v2 directions side by side with v1). The v1 sheets were queen_sheet.png and
# queen_scale.png. Preview only: nothing here is in the model pack.
import math,sys,os
import numpy as np
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D);sys.path.insert(0,os.path.join(D,'..'))
from render_beyond import render,rgb,FAC_HEX,rot
from PIL import Image,ImageDraw,ImageFont
import queen as Q, brood, queen_concepts as QC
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

VIEWS=[('3/4 front',-38,18),('side',-90,0),('head on',0,0),('3/4 rear',-145,16),('top',0,89)]
def outline(M,yaw,pitch,W,H,col,fill=.9):
    # the model as a flat shape (what reads at a distance)
    im=view(M,yaw,pitch,W,H,fill=fill);a=im.split()[3].point(lambda v:255 if v>40 else 0);o=Image.new('RGBA',im.size,col+(255,));o.putalpha(a);return o
def outlines(bg,g,x0,y,W,H,items,note=True):
    # a row of side-on outlines, each scaled to fit its cell
    cw=W//len(items)
    for k,(n,M) in enumerate(items):
        hot=n.startswith('The Queen, v2');im=outline(M,math.radians(-90),0,cw-20,H-30,F if hot else (120,128,140));bg.paste(im,(x0+cw*k+10,y),im)
        g.text((x0+cw*k+14,y+H-26),n,font=fb(12) if hot else fr(12),fill=F if hot else GR)
QI=wrap(Q.queen(0));QT=wrap(Q.queen(4));QH=wrap(Q.queen(2));CH=wrap(Q.chrysalis())
print('queen',len(QI.T),'tris · torn',len(QT.T),'· chrysalis',len(CH.T))
which=sys.argv[2] if len(sys.argv)>2 else 'all'

# ---------------------------------------------------------------- the Queen
def brood_capitals():
    return [('Leviathan · frigate',wrap(brood.BROOD_MODELS['b_leviathan']())),('Gullet · destroyer',wrap(gullet())),('Hive Ship · carrier',wrap(brood.BROOD_MODELS['b_hive']())),
            ('The Queen, v1 (first pass)',wrap(Q.queen_v1(0))),('The Queen, v2',QI)]
if which in ('all','queen'):
    CW,RH=456,520;W=CW*5+40;H=84+RH*2+360+420+320+40
    bg,g=page(W,H,'Driftgate Planetfall · The Brood Queen, v2: the Crowned Mother (preview, not in the game yet)',
              'tools/queen.py · upright, as tall as she is long · a crown of four armoured bladders, a three-jawed Great Maw on her breast, a girdle of twelve spitters, eight wombs round the brood skirt, a train · %d triangles'%len(QI.T))
    y=84
    for r,(M,lab) in enumerate(((QI,'Bladders whole'),(QT,'All four bladders torn (the way in for boarders; she turns desperate)'))):
        g.text((28,y+6),lab,font=fb(17),fill=F)
        for j,(n,ya,pi) in enumerate(VIEWS):
            im=view(M,math.radians(ya),math.radians(pi),CW-10,RH-50);bg.paste(im,(20+CW*j+5,y+30),im);g.text((20+CW*j+14,y+RH-18),n,font=fr(12),fill=GR)
        y+=RH;g.line([(16,y-2),(W-16,y-2)],fill=(30,36,48))
    # close-ups
    CL=[('The Great Maw, head on','three hooked jaws round a short throat, teeth down every edge, the charge in the throat',QI,0,2,(0,-.15,.5),330),
        ('Charge sacs','three sacs between the jaws, veined up her breast to the crown: they light in turn through the long charge',QI,-62,12,(0,-.12,.55),330),
        ('The crown: armoured bladders (the weak point)','four glowing sacs under cracked bone plates, each clasped by two claws, between the crown\'s tines',QI,-30,40,(0,.62,.02),330),
        ('Two of four torn','a burst sac is a dark wound in ragged skin with two broken plates: the way in',QH,-30,40,(0,.62,.02),330)]
    cw=(W-40)//4
    for k,(t,note,M,ya,pi,fo,ppu) in enumerate(CL):
        im=view(M,math.radians(ya),math.radians(pi),cw-12,300,focus=fo,ppu=ppu);bg.paste(im,(20+cw*k+6,y+6),im)
        g.text((20+cw*k+12,y+312),t,font=fb(14),fill=F);g.text((20+cw*k+12,y+332),note[:110],font=fr(10),fill=GR)
    y+=360;g.line([(16,y-2),(W-16,y-2)],fill=(30,36,48))
    CL=[('Girdle of spitters','twelve point-defence polyps on a bone ring round her waist: they read at full-ship zoom',QI,-50,20,(0,.1,.05),300),
        ('Broodling wombs','four birthing mouths a side round the brood skirt, tusks round each; the egg cluster beneath',QI,-80,-22,(.25,-.32,0),400),
        ('The train','seven bone ribs webbed with skin streaming back and down from her hips; drive pores above its root',QI,-165,10,(0,-.45,-.45),300),
        ('From below','',QI,0,-89,None,None)]
    for k,(t,note,M,ya,pi,fo,ppu) in enumerate(CL):
        im=view(M,math.radians(ya),math.radians(pi),cw-12,360,focus=fo,ppu=ppu);bg.paste(im,(20+cw*k+6,y+6),im)
        g.text((20+cw*k+12,y+372),t,font=fb(14),fill=F);g.text((20+cw*k+12,y+392),note,font=fr(10),fill=GR)
    y+=420;g.line([(16,y-2),(W-16,y-2)],fill=(30,36,48))
    g.text((28,y+4),'Her outline against the other Brood capitals (side on, each scaled to fit)',font=fb(14),fill=WH)
    outlines(bg,g,20,y+26,W-40,280,brood_capitals())
    g.text((24,H-24),'Preview only. Original design, generated in code from tools/brood.py\'s parts; no outside asset.',font=fr(12),fill=(110,118,130))
    p=os.path.join(out,'queen_v2_sheet.png');bg.save(p);print('wrote',p,bg.size)

# ---------------------------------------------------------------- the three v2 directions
if which in ('all','concepts'):
    CS=[('A · The Brood Mother (rough)','a small armoured head and thorax hauling a vast egg-sac; bladders a collar at the joint; a split jaw. Maternal, but still a body on one long axis: at a distance, a fat Gorger.',wrap(QC.brood_mother())),
        ('B · The Crowned Mother (chosen, built out)','upright, as tall as long: a crown of four bladders and bone tines, a three-jawed maw on her breast, a girdle of spitters, a train. No other Brood hull stands up.',QI),
        ('C · The Mantle (rough)','a broad flat manta, the four bladders in a row across her back, a slot maw. Distinct from above, but thin and plain side on, and nothing says queen.',wrap(QC.mantle()))]
    CW,RH=400,400;W=CW*5+40;H=84+(RH+30)*3+250+30
    bg,g=page(W,H,'Driftgate Planetfall · The Brood Queen, v2: three directions (preview)',
              'the user: "Make her more unique" (v1 read as a giant Gullet) · tools/queen.py and tools/queen_concepts.py · A and C are roughs, B is the one built out')
    y=84
    for t,note,M in CS:
        hot=t.startswith('B');g.text((28,y+4),t,font=fb(17),fill=F if hot else WH);g.text((28+g.textlength(t,font=fb(17))+16,y+8),note,font=fr(12),fill=GR)
        for j,(n,ya,pi) in enumerate(VIEWS):
            im=view(M,math.radians(ya),math.radians(pi),CW-10,RH-30);bg.paste(im,(20+CW*j+5,y+28),im);g.text((20+CW*j+14,y+RH+6),n,font=fr(11),fill=GR)
        y+=RH+30;g.line([(16,y-4),(W-16,y-4)],fill=(30,36,48))
    g.text((28,y+2),'Outlines, side on, each scaled to fit: the other Brood capitals, v1, and the three directions',font=fb(14),fill=WH)
    its=brood_capitals()[:4]+[('A · Brood Mother',CS[0][2]),('The Queen, v2 · B · Crowned Mother',QI),('C · Mantle',CS[2][2])]
    outlines(bg,g,20,y+26,W-40,210,its)
    p=os.path.join(out,'queen_v2_concepts.png');bg.save(p);print('wrote',p,bg.size)

# ---------------------------------------------------------------- the chrysalis
HV=hive_standin()
# sizes in game units (half the longest side). Ships are drawn at radius x 1.25: the carrier's radius is 150. Proposed: the
# Queen 650 tall and about 590 long (the Hive Ship is 375 long); the chrysalis 240 tall, standing on the hive's crown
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
           ('Chrysalis on its hive (pod 240 tall)',CO,'brood'),('The Queen, v2 (650 tall, 590 long, proposed)',QS,'brood')]
    ppu=.92;pad=30;rowsH=[]
    bgW=2200
    bg,g=page(bgW,84+700+700+40,'Driftgate Planetfall · The Queen and her chrysalis at scale (preview)',
              'one scale across each row · side on above, three-quarter below · sizes are proposals: the Queen 650 tall and 590 long, chrysalis 240 tall')
    for r,(ya,pi) in enumerate(((-90,0),(-38,20))):
        x=pad;y0=84+700*r
        for n,M,fac in items:
            P=np.array(M.T,float).reshape(-1,3)@rot(math.radians(ya),math.radians(pi)).T;w=int((P[:,0].max()-P[:,0].min())*ppu)+30
            w=max(w,250);im=view(M,math.radians(ya),math.radians(pi),w,650,fac=fac,ppu=ppu);bg.paste(im,(x,y0),im)
            if r==1:g.text((x+8,y0+656),n,font=fb(13),fill=tuple(int(v*255) for v in rgb(FAC_HEX[fac])))
            x+=w+16
        print('row',r,'width used',x)
    p=os.path.join(out,'queen_v2_scale.png');bg.save(p);print('wrote',p,bg.size)
