import json,numpy as np, sys
sys.path.insert(0,'/tmp/colw')
from shiny import cat,CATS
from skimage.color import rgb2lab
from sklearn.neighbors import KNeighborsClassifier
R=json.load(open('clusters.json')); col=json.load(open('/tmp/col/colors-forms.json'))
sp=json.load(open('/home/claude/aeronregion-dex/src/data/species.json'))
items=[(x['id'],str(x['art']),col[x['id']],x['num']) for x in sp if x['id'] in col and R.get(str(x.get('art')))]
lab=lambda c: rgb2lab(np.array(c,float)[None,None])[0,0]
def rulecat(c): return CATS[cat(np.array([[ [*(np.array(c)*255),255] ]]))[0,0]]
# init selection by rules
clf=None
for it in range(4):
    Xs=[];ys=[];sel={}
    for i,a,o,num in items:
        best=None
        for c in R[a]:
            if clf is None: p=1.0 if rulecat(c['n'])==o else 0.05
            else: p=clf.predict_proba([lab(c['n'])])[0][list(clf.classes_).index(o)]+0.01
            Ln=lab(c['n'])[0]; sc=p*c['size']*(0.15 if (Ln<32 and o!='Black') else 1)
            if best is None or sc>best[0]: best=(sc,c)
        sel[i]=best[1]; Xs.append(lab(best[1]['n'])); ys.append(o)
    clf=KNeighborsClassifier(15,weights='distance').fit(Xs,ys)
# accuracy: whole-image guess = argmax over clusters of size-weighted vote, leave-one-species-out approx via held-out halves
from collections import Counter
def guess(a,model):
    v=Counter()
    for c in R[a]:
        pr=model.predict_proba([lab(c['n'])])[0]
        for k,p in zip(model.classes_,pr): v[k]+=p*c['size']
    return v.most_common(1)[0][0]
odd=[t for t in items if t[3]%2]; even=[t for t in items if not t[3]%2]
def trainon(sub):
    return KNeighborsClassifier(15,weights='distance').fit([lab(sel[i]['n']) for i,_,_,_ in sub],[o for _,_,o,_ in sub])
acc=[]
for tr,te in [(odd,even),(even,odd)]:
    m=trainon(tr); acc+= [guess(a,m)==o for i,a,o,_ in te]
print('image-level held-out acc',round(np.mean(acc)*100,1))
# swatch self-consistency: does the selected normal swatch predict official (held out)?
acc=[]
for tr,te in [(odd,even),(even,odd)]:
    m=trainon(tr); acc+=[m.predict([lab(sel[i]['n'])])[0]==o for i,_,o,_ in te]
print('swatch held-out acc',round(np.mean(acc)*100,1))
out={}
for i,a,o,num in items:
    c=sel[i]; ps=clf.predict_proba([lab(c['s'])])[0]
    k=clf.classes_[ps.argmax()]
    diff=float(np.abs(np.array(c['n'])-np.array(c['s'])).sum())
    if diff<0.12: k=o   # swatch unchanged -> same color
    out[i]=dict(normal=o,shiny=k,conf=round(float(ps.max()),2),diff=round(diff,2),sw=[round(x*255) for x in c['s']])
json.dump(out,open('shiny-out.json','w'))
print('differs',sum(v['shiny']!=v['normal'] for v in out.values()),'of',len(out))
for k in 'charizard gyarados rayquaza pikachu umbreon gliscor probopass carracosta giratina mewtwo lucario dragonite gengar sylveon mew snorlax tyranitar salamence caterpie garchomp espeon flareon vaporeon krabby voltorb charmander'.split(): print(k,out[k]['normal'],'->',out[k]['shiny'],out[k]['conf'],out[k]['sw'])
