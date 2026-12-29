import json,re
AR='٠١٢٣٤٥٦٧٨٩'
num=lambda s:int(''.join(str(AR.index(c)) for c in s))
def pages(b,a,z):
    d=json.load(open(f'pages/{b}.json')); m=[p for p in range(a,z+1) if str(p) not in d]; assert not m,(b,m)
    return [(p,d[str(p)]) for p in range(a,z+1)]
net=lambda s: re.sub(r'\s+',' ',re.sub(r'\(¬[٠-٩]+\)|<[^>]+>','',s)).strip()
def titre(l):
    m=re.search(r'<span data-type=["\']title["\'][^>]*>(.*?)</span>(.*)',l); return (net(m.group(1)),m.group(2)) if m else (None,l)
def poeme(b,a,z,rx,sep,debut):
    sec=[[debut,1,[]]]; nums=[]; rest=[]
    for p,pg in pages(b,a,z):
        for l in pg['b'].split('\n'):
            t,l=titre(l)
            if t: sec.append([t,1,[]])
            l=net(l)
            if not l: continue
            m=re.match(rx,l)
            if m and sep in m.group(2):
                x=[h.strip() for h in m.group(2).split(sep)]; nums.append(num(m.group(1))); sec[-1][2].append(x)
            else: rest.append((p,l))
    return [s for s in sec if s[2]],nums,rest
if __name__=='__main__':
    for nom,args in (('rawdat',(804,1,16,r'^\[([٠-٩]+)\]\s*(.*)$',' … ','المقدمة')),('adab',(54,20,99,r'^([٠-٩]+)\s*-\s*(.*)$',' ... ','المقدمة'))):
        s,n,r=poeme(*args); print(nom,sum(len(x[2]) for x in s),n[:1],n[-1:],'trous',sorted(set(range(n[0],n[-1]+1))-set(n))[:20],'doubles',len(n)-len(set(n)),'3+',[v for x in s for v in x[2] if len(v)!=2][:4])
        print([x[0] for x in s][:60]); print(r[:12],len(r))
    for p,pg in pages(597,28,31): print(p,pg['b'][:1500]); print('F',pg['f'][:200])
