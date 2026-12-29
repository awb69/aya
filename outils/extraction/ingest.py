import re,glob,json,os,sys
D='/tmp/claude-tool-results/64acd044-e92c-5148-b097-b3554e0e65c8/'
def ranges(l):
    l=sorted(l); o=[]
    for x in l:
        if o and x==o[-1][1]+1: o[-1][1]=x
        else: o.append([x,x])
    return ','.join(f'{a}-{b}' for a,b in o)
P={}
nxt={}
for f in sorted(glob.glob(D+'*.txt'),key=os.path.getmtime):
    s=open(f,encoding='utf8',newline='').read()
    if s.startswith('{'):
        try: j=json.loads(s)
        except: continue
        if 'pages' in j and 'book_id' in j:
            for p in j['pages']:
                P.setdefault(j['book_id'],{})[p['page_id']]={'pp':p['printed_page'],'b':(p['body'] or '').replace('\r','\n'),'f':(p['foot'] or '').replace('\r','\n')}
            if j.get('has_more') is False: nxt[j['book_id']]='END'
        continue
    m=re.search(r'book_id=(\d+)',s[:600])
    if not m: continue
    b=int(m.group(1))
    parts=re.split(r'^### (?:([^\n]*?) — )?page_id=(\d+)[^\n]*\n',s,flags=re.M)
    if len(parts)<4: continue
    for i in range(1,len(parts),3):
        body=parts[i+2]
        body=re.sub(r'\n> \*(?:القسم|النطاق)[\s\S]*$','',body)
        foot=''
        body=re.sub(r'\n?\*للمزيد[^\n]*','',body)
        k=re.search(r'\n(?:#### |\*\*|_)?(?:الحاشية|حاشية)[^\n]*\n',body)
        if k: foot=body[k.end():]; body=body[:k.start()]
        k=re.search(r'(?:^|\n)_(?=\S)',body)
        if k and body.rstrip().endswith('_'): foot=body[k.end():].rstrip()[:-1]; body=body[:k.start()]
        P.setdefault(b,{})[int(parts[i+1])]={'pp':(parts[i] or '').replace('ص','').strip(),'b':body.replace('\r','\n').strip(),'f':foot.replace('\r','\n').strip()}
    tail=s[-400:]
    m=re.search(r'page_id=(\d+), count',tail); nxt[b]=m.group(1) if m else 'END?'
for b,p in P.items(): json.dump(p,open(f'pages/{b}.json','w'),ensure_ascii=False)
if len(sys.argv)<2:
    for b in sorted(P): print(b,ranges(P[b].keys()),'next',nxt.get(b),'chars',sum(len(x['b']) for x in P[b].values()))
