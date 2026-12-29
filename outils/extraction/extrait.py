# Poèmes extraits de leurs commentaires (corpus OpenITI) : on ne garde que les vers cités pour être expliqués
import re
from parse import bare,clean
def b(f):
    s=open(f'iti/{f}.txt',encoding='utf8').read().split('#META#Header#End#')[-1]; s=s.replace('\n~~',' ')
    s=re.sub(r'\(¬[^)]*\)|ms\d+','',s); return re.sub(r'\s*PageV\d+P\d+\s*','\n# ',s)
def n(s): return re.sub('[^\u0621-\u064a]','',re.sub('[أإآ]','ا',bare(s)).replace('ى','ي').replace('ة','ه'))
def rime(x,y):
    x,y=n(x),n(y); 
    if not x or not y: return 0
    k=0
    while k<min(len(x),len(y)) and x[-1-k]==y[-1-k]: k+=1
    return k
def lignes(f,sep):
    o=[]
    for i,l in enumerate(b(f).split('\n')):
        l=re.sub(r'^#+\s*','',l).strip()
        if sep in l and len(l)<130:
            p=[clean(x).strip(' .*()«»"') for x in l.split(sep)]
            if len(p)==2 and all(8<=len(n(x))<=34 for x in p): o.append((i,p[0],p[1]))
    return o
if __name__=='__main__':
    for nom,f,sep in (('jawhar','ShamAY0034541',' = '),('maraqi','Sham19Y0020892',' ... '),('mawrid','Sham19Y0001484',' ... ')):
        L=lignes(f,sep); R=[x for x in L if rime(x[1],x[2])>=1]; Z=[x for x in L if rime(x[1],x[2])<1]
        print('\n##',nom,'total',len(L),'rimés',len(R),'non rimés',len(Z)); print([x[1]+' / '+x[2] for x in Z][:14]); print(' début',[x[1:] for x in R[:3]],'fin',[x[1:] for x in R[-3:]])
    s=b('Kraken22021606122000'); print('\nSULLAM K',len(s)); i=s.find('أخرجا'); print(i,s[max(0,i-300):i+900])
