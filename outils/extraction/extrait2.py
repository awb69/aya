from extrait import *
def fin(s):
    s=n(s); return s
def r2(x,y):
    a,c=fin(x),fin(y)
    if rime(x,y)>=1: return True
    st=lambda s: re.sub('[ياوه]$','',s); return bool(st(a) and st(c) and st(a)[-1]==st(c)[-1])
def poeme(f,sep,lo=10,hi=27):
    vu=set(); o=[]; rej=[]
    for i,x,y in lignes(f,sep):
        ok=r2(x,y) and lo<=len(n(x))<=hi and lo<=len(n(y))<=hi
        k=n(x)[:14]
        if not ok: rej.append((x,y)); continue
        if k in vu: continue
        vu.add(k); o.append((i,x.strip('# '),y.strip('# ')))
    return o,rej
if __name__=='__main__':
    for nom,f,sep in (('jawhar','ShamAY0034541',' = '),('maraqi','Sham19Y0020892',' ... '),('mawrid','Sham19Y0001484',' ... ')):
        o,rej=poeme(f,sep); print('\n##',nom,len(o),'rejetés',len(rej)); print([' / '.join(x) for x in rej][:26])
    # murshid : un hémistiche par ligne, après « قال رحمه الله »
    L=[re.sub(r'^#+\s*','',l).strip() for l in b('Sham19Y0014249').split('\n')]; o=[]; run=[]
    for l in L+['']:
        if 9<=len(n(l))<=26 and not re.search('[.:]$|^قال|^###',l): run.append(l)
        elif l=='' and not run: continue
        else:
            if len(run)>=2: o.append(run)
            run=[]
    print('\n## murshid groupes',len(o),'lignes',sum(map(len,o)),'impairs',sum(len(x)%2 for x in o)); print(o[:3],o[-3:])
