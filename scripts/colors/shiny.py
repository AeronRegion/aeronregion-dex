import json,numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
CATS=['Red','Blue','Yellow','Green','Black','Brown','Purple','Gray','White','Pink']
def load(p):
    im=Image.open(p).convert('RGBA').resize((128,128),Image.NEAREST)
    return np.asarray(im).astype(float)
def cat(px):
    r,g,b=(px[...,:3]/255).transpose(2,0,1) if px.ndim==3 else px[:,:3].T/255
    mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b); d=np.maximum(mx-mn,1e-6)
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
    s=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-6),0); v=mx
    c=np.full(r.shape,-1)
    chrom=(mx-mn)>0.10
    c[~chrom & (v>0.82)]=8; c[~chrom & (v<=0.82)&(v>0.3)]=7; c[~chrom&(v<=0.3)]=4
    C=chrom
    c[C&(v<0.22)]=4
    C=C&(v>=0.22)
    red=(h<15)|(h>=345); org=(h>=15)&(h<42); yel=(h>=42)&(h<70); grn=(h>=70)&(h<165); blu=(h>=165)&(h<255); pur=(h>=255)&(h<295); pnk=(h>=295)&(h<345)
    light=(s<0.45)&(v>0.75)
    c[C&red&light]=9; c[C&red&~light]=0
    c[C&org&((v<0.6)|(s<0.45))]=5; c[C&org&(v>=0.6)&(s>=0.45)]=0
    c[C&yel&(v<0.5)]=5; c[C&yel&(v>=0.5)]=2
    c[C&grn]=3; c[C&blu]=1; c[C&pur]=6; c[C&pnk]=9
    return c
def run(args):
    art,official=args
    try: n=load(f'/tmp/col/n/{art}.png'); s=load(f'/tmp/col/s/{art}.png')
    except Exception: return art,None
    m=(n[...,3]>200)&(s[...,3]>200)
    cn=cat(n); cs=cat(s)
    tot=m.sum()
    dist=np.bincount(cn[m],minlength=10)/tot
    oi=CATS.index(official)
    mask=m&(cn==oi)
    changed=float((np.abs(n[...,:3]-s[...,:3]).sum(-1)[m]>60).mean())
    if mask.sum()>=0.04*tot:
        sh=np.bincount(cs[mask],minlength=10); res=CATS[sh.argmax()]; how='mask'; frac=sh.max()/sh.sum()
    else:
        # official color not seen in pixels: map dominant normal category -> shiny counterpart
        top=dist.argmax(); mk=m&(cn==top); sh=np.bincount(cs[mk],minlength=10)
        res=official if CATS[sh.argmax()]==CATS[top] else CATS[sh.argmax()]; how='top'; frac=sh.max()/sh.sum()
    return art,dict(shiny=res,how=how,frac=round(float(frac),2),changed=round(changed,2),dom=CATS[dist.argmax()])
if __name__=='__main__':
    col=json.load(open('/tmp/col/colors-forms.json'))
    sp=json.load(open('/home/claude/aeronregion-dex/src/data/species.json'))
    jobs={}
    for x in sp:
        if x['id'] in col and x.get('art'): jobs[str(x['art'])]=col[x['id']]
    with ProcessPoolExecutor(2) as ex: R=dict(ex.map(run,jobs.items(),chunksize=20))
    out={}
    for x in sp:
        r=R.get(str(x.get('art')))
        if r: out[x['id']]=dict(r,normal=col[x['id']])
    json.dump(out,open('shiny-raw.json','w'))
    ok=[v for v in out.values()]
    print(len(ok),'mask',sum(v['how']=='mask' for v in ok),'dom==official',round(np.mean([v['dom']==v['normal'] for v in ok])*100,1),'differs',sum(v['shiny']!=v['normal'] for v in ok))
