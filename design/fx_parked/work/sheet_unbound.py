import sys,math,time
from effects import *
from PIL import ImageDraw
PW,PH,SS=620,410,2
FACS=['unbound','halcyon','varkesh','ostrova','freehold'];FI={f:i for i,f in enumerate(FACS)}
LCOL={'halcyon':(79,216,208),'varkesh':(255,122,61),'ostrova':(184,147,255),'freehold':(240,178,74),'unbound':(170,160,130)}
FXNAME={'halcyon':'sheen + glint','varkesh':'vent smoke','ostrova':'lightning','freehold':'cycling charge'}
BASE={'hal_pod':('halcyon','pod'),'hal_wing':('halcyon','wing'),'canopy':('halcyon','pod'),'dish':('halcyon','radome'),
      'var_slab':('varkesh','slab'),'var_gun':('varkesh','guns'),'sq_drive':('varkesh','drive'),'var_stub':('varkesh','stub'),
      'ost_spire':('ostrova','spire'),'crystal':('ostrova','crystal')}
# per hull: what the top-level calls the default table cannot name (from the builders' own comments in beyond_unbound.py)
def rule_raider(r,k):
    if r['name']=='plate':return ('varkesh','wing') if k<2 else ('halcyon','tail')
    if r['name']=='tube':return ('varkesh','wing')
    if r['name']=='ring':return ('ostrova','spire')
def rule_skiff(r,k):
    if r['name']=='barrel':return ('ostrova','lances')
def rule_corsair(r,k):
    if r['name']=='ring':return ('ostrova','halo')
    if r['name']=='M.vent':return ('halcyon','pod')
def rule_plunderer(r,k):
    if r['name']=='tube' and k==8:return ('ostrova','crystal boom')
    if r['name']=='ring':return ('ostrova','crystal boom')
SHIPS=[('dz_raider','Raider','light',rule_raider),('dz_skiff','Skiff','scout',rule_skiff),('dz_corsair','Corsair','medium',rule_corsair),('dz_plunderer','Plunderer','heavy',rule_plunderer)]
COLS=['A  One moment: every part showing its own maker\'s effect','B  Half a second on, boosting','C  Another salvage mix (mock re-tag): Halcyon parts swapped for Freehold ones']
def tag(M,rule):
    tf=np.zeros(len(M.U),int);parts=[];cnt={}
    for r in M.log:
        if r['d']!=0 or r['i1']<=r['i0']:continue
        k=cnt.get(r['name'],0);cnt[r['name']]=k+1;f=rule(r,k)
        if f is None and r['name']=='M.vent' and r['k'].get('style'):f=(r['k']['style'],'drive')
        if f is None:f=BASE.get(r['name'])
        if f is None:continue
        tf[r['i0']:r['i1']]=FI[f[0]];parts.append((f[0],f[1],r))
    return tf[M.bi],parts
def part_fx(img,M,V,tf,parts,t,boost,swap,seed):
    fac=lambda f:('freehold' if (swap and f=='halcyon') else f)
    pix=np.where(V.mask,tf[np.clip(V.id,0,None)],0)
    # Halcyon panels shine
    if not swap:halcyon_fx(img,V,M,mask=pix==FI['halcyon'],glint=1.0 if boost else .6)
    # Freehold parts carry the cycling charge, each along its own length
    if swap:
        for f,lab,r in parts:
            if f!='halcyon' or lab=='pod' and r['name']=='canopy':continue
            v=verts(M,r);ax=int(np.argmax(np.ptp(v,axis=0)));lo,hi=v[:,ax].min(),v[:,ax].max();tm=np.zeros(len(M.U),bool);tm[r['i0']:r['i1']]=True
            u=(.3 if not boost else .7);pulse(img,V,M,lo+(hi-lo)*u,mix(rgb(FAC_HEX['freehold']),[1,1,1],.12),mask=tm[M.bi][np.clip(V.id,0,None)],axis=ax,width=.07,a=1.2)
    # Varkesh parts smoke
    S=[]
    for f,lab,r in parts:
        if f!='varkesh':continue
        v=verts(M,r)
        if r['name'] in ('M.vent','sq_drive'):p=v.mean(0);p[2]=v[:,2].min()-.01;S.append((p,np.array([0,0,-1.0]),.05))
        elif r['name']=='var_slab':
            tm=np.zeros(len(M.U),bool);tm[r['i0']:r['i1']]=True;c=v.mean(0)
            for dz in (-.25,.25):
                q,n=surf(M,V,c+[0,.3,dz*np.ptp(v[:,2])],.01,mask=tm[M.bi]);S.append((q,n,.035))
    if S:smoke(img,V,S,t,seed=seed,heavy=1.6 if boost else 1.0,ragged=1.0 if boost else .5,rate=20 if boost else 16)
    # Ostrova parts crackle
    k=0
    for f,lab,r in parts:
        if f!='ostrova':continue
        v=verts(M,r);k+=1
        if r['name']=='ring':
            c=v.mean(0);R=np.linalg.norm(v-c,axis=1).mean()
            if R>.12:ring_arcs(img,V,(c,[R,0,0],[0,R,0]),t,n=4 if boost else 2,seed=seed+k,hub=.45)
        elif r['name'] in ('ost_spire','crystal','tube'):
            tm=np.zeros(len(M.U),bool);tm[r['i0']:r['i1']]=True;z0,z1=v[:,2].min()+.05,v[:,2].max()-.05
            if boost:hull_arc(img,V,M,z0,z1,t,seed=seed+k,mask=tm[M.bi],nseg=8)
            else:hull_arc(img,V,M,z0+(z1-z0)*.1,z0+(z1-z0)*.6,t,seed=seed+k,mask=tm[M.bi],nseg=6)
    return pix
def label(im,V,pix,parts,swap):
    g=ImageDraw.Draw(im);f=font(11,True);groups={}
    for fc,lab,r in parts:
        ff='freehold' if (swap and fc=='halcyon') else fc;groups.setdefault((ff,lab,fc),[]).append(r)
    items=[]
    for (ff,lab,fc),rs in groups.items():
        tm=np.zeros(len(V.M.U),bool)
        for r in rs:tm[r['i0']:r['i1']]=True
        pm=V.mask&tm[V.M.bi][np.clip(V.id,0,None)]
        if pm.sum()<60:continue
        ys,xs=np.where(pm);i=np.argmin(np.hypot(xs-xs.mean(),ys-ys.mean()));items.append((xs[i]/SS,ys[i]/SS,ff,lab))
    items.sort();top=[it for it in items if it[1]<PH*.5];bot=[it for it in items if it[1]>=PH*.5]
    while len(top)>len(bot)+1:bot.append(top.pop(max(range(len(top)),key=lambda i:top[i][1])))
    while len(bot)>len(top)+1:top.append(bot.pop(min(range(len(bot)),key=lambda i:bot[i][1])))
    for row,ly in ((sorted(top),30),(sorted(bot),PH-34)):
        n=len(row)
        for j,(x,y,ff,lab) in enumerate(row):
            lx=int(PW*(j+.5)/max(n,1));txt=f'{ff.capitalize()} {lab}';t2=FXNAME[ff] if not((ff=='varkesh' and lab in ('guns','wing','stub')) or (ff=='ostrova' and lab in ('drive','lances'))) else 'no vent or coil: quiet';w=max(g.textlength(txt,font=f),g.textlength(t2,font=font(10)))
            g.line([(lx,ly+(14 if ly<PH/2 else -2)),(x,y)],fill=LCOL[ff]+(255,),width=1);g.ellipse([x-2.5,y-2.5,x+2.5,y+2.5],outline=LCOL[ff],fill=(10,12,18))
            g.rectangle([lx-w/2-4,ly-14,lx+w/2+4,ly+14],fill=(10,13,20),outline=LCOL[ff]);g.text((lx-w/2,ly-13),txt,font=f,fill=LCOL[ff]);g.text((lx-w/2,ly+1),t2,font=font(10),fill=(170,178,192))
    return im
def build():
    cells={};rl=[]
    for r,(nm,name,cls,rule) in enumerate(SHIPS):
        t0=time.time();M=load(nm);tf,parts=tag(M,rule);V=fit_view(M,math.radians(-140),math.radians(28),PW,PH,SS,fill=.5,at=(.45,.5))
        base=over(space(V.W,V.H,seed=60+r),V,V.shade('pirate'))
        for c in range(3):
            img=base.copy();flares(img,V,M,'pirate',1.6 if c==1 else .9);pix=part_fx(img,M,V,tf,parts,(0,.5,.25)[c],c==1,c==2,seed=4+r)
            cells[(r,c)]=label(finish(img,SS,bloom=.4),V,pix,parts,c==2)
        cnt={f:sum(1 for p in set((a,b) for a,b,_ in parts) if p[0]==f) for f in ('halcyon','varkesh','ostrova')}
        rl.append((name,f'Unbound {cls}\n{nm}, {len(M.P)} tris\nparts: {cnt["halcyon"]} Halcyon,\n{cnt["varkesh"]} Varkesh, {cnt["ostrova"]} Ostrova'));print(nm,len(parts),round(time.time()-t0,1),flush=True)
    sheet('/tmp/fxmock/sheet_unbound.png','Unbound, High graphics: a patchwork, each salvaged part keeps its maker\'s effect','Mockup on the game\'s packed Unbound hulls. Parts are tagged from the builders (tools/previews/beyond_unbound.py): a Varkesh part smokes, an Ostrova part crackles, a Halcyon panel shines, a Freehold part carries the cycling charge.',4,3,cells,PW,PH,rl,COLS,
          foot='The packed Unbound hulls are welded from the three powers\' parts only; column C re-tags their Halcyon parts as Freehold salvage to show a player-faction part on the same hull (a mock, not a model change).\nWeld seams, scrap patches and ram spikes are the Unbound\'s own and carry no effect. Drawing only.')
if __name__=='__main__':build()
