import json,numpy as np,colorsys,sys
exec(open('fit.py').read().split("# accuracy")[0])  # rebuild sel + clf
def huename(c):
    r,g,b=c; h,s,v=colorsys.rgb_to_hsv(r,g,b); h*=360; ch=max(c)-min(c)
    if ch<0.10 or s<0.13: return None
    if 30<=h<75 and s<0.3: return None  # pale yellow/orange reads as beige/silver, leave it to the calibrated namer
    if v<0.25: return 'Black'
    if h<15 or h>=345: return 'Pink' if (s<0.45 and v>0.75) else 'Red'
    if h<36: return 'Brown' if (v<0.62 or s<0.5) else 'Red'
    if h<68: return 'Brown' if v<0.5 else 'Yellow'
    if h<165: return 'Green'
    if h<245: return 'Blue'
    if h<290: return 'Purple'
    return 'Pink'
def name(c,model):
    hn=huename(c)
    if hn: return hn
    return model.predict([lab(c)])[0]
# accuracy on normal swatches, held out
odd=[t for t in items if t[3]%2]; even=[t for t in items if not t[3]%2]
from sklearn.neighbors import KNeighborsClassifier
acc_k=[];acc_h=[]
for tr,te in [(odd,even),(even,odd)]:
    m=KNeighborsClassifier(15,weights='distance').fit([lab(sel[i]['n']) for i,_,_,_ in tr],[o for _,_,o,_ in tr])
    for i,_,o,_ in te:
        acc_k.append(m.predict([lab(sel[i]['n'])])[0]==o); acc_h.append(name(sel[i]['n'],m)==o)
print('knn',round(np.mean(acc_k)*100,1),'hybrid',round(np.mean(acc_h)*100,1))
out={}
for i,a,o,num in items:
    c=sel[i]; k=name(c['s'],clf)
    diff=float(np.abs(np.array(c['n'])-np.array(c['s'])).sum())
    if diff<0.12: k=o
    L,A,B=lab(c['s'])
    if L<42 and (A*A+B*B)**.5<16: k='Black'
    out[i]=dict(normal=o,shiny=k,sw=[round(x*255) for x in c['s']])
json.dump(out,open('shiny-out2.json','w'))
old=json.load(open('/home/claude/aeronregion-dex/src/data/colors.json'))
ch=[(i,old[i]['s'],v['shiny']) for i,v in out.items() if i in old and old[i]['s']!=v['shiny']]
print('changed',len(ch))
for k in 'grimer muk metagross dragonite salamence mew sylveon greninja tyranitar caterpie charmander vulpix absol togekiss blastoise venusaur jigglypuff nidorino gengar mewtwo ninetales kangaskhan charizard umbreon pikachu magikarp snorlax gyarados rayquaza lucario garchomp eevee'.split(): print(k,out[k]['normal'],'->',out[k]['shiny'],out[k]['sw'])
