# Assemble le catalogue et les textes -> data/catalog.json + data/t/<id>.json
import json,re,os,shutil
from parse import *; from specS import S; from specO import OP,OV; import mulha, specN, extraits
B=json.load(open('books.json'))
A={}
for l in open('cat/authors.txt'):
    p=l.rstrip('\n').split('|')
    if len(p)>=5: A[p[0]]=dict(ar=p[1],fr=p[2],h=int(p[3]) if p[3] else None,note=p[4])
for a in A.values():
    if a['h']: a['ce']=int(a['h']*0.970224+621.5774)
AFTER={'jamzuri':'ap.','ushi':'ap.','bashshar':'ap.','nisari':'ap.'}
for k,v in AFTER.items(): A[k]['q']=v
EDS={570:'ʿAbd al-Muḥsin al-Qāsim',571:'ʿAbd al-Muḥsin al-Qāsim',573:'ʿAbd al-Muḥsin al-Qāsim',574:'ʿAbd al-Muḥsin al-Qāsim',1090:'ʿAbd al-Muḥsin al-Qāsim',1091:'ʿAbd al-Muḥsin al-Qāsim',1092:'ʿAbd al-Muḥsin al-Qāsim',1095:'ʿAbd al-Muḥsin al-Qāsim',1096:'ʿAbd al-Muḥsin al-Qāsim',1097:'ʿAbd al-Muḥsin al-Qāsim',1098:'ʿAbd al-Muḥsin al-Qāsim',1101:'ʿAbd al-Muḥsin al-Qāsim',1103:'ʿAbd al-Muḥsin al-Qāsim'}
Q='https://a-alqasim.com/'
RES={ # vérifié le 28/12/2026 sur le site officiel de l'éditeur
'nawaqid':[('audio','Explication audio (arabe)',Q+'sounds-explain-cats/1432nawaaqidalislaam/')],
'qawaid-arbaa':[('audio','Explication audio (arabe)',Q+'sounds-explain-cats/02-%d8%a7%d9%84%d9%82%d9%88%d8%a7%d8%b9%d8%af-%d8%a7%d9%84%d8%a3%d8%b1%d8%a8%d8%b9/')],
'usul-thalatha':[('audio','Explication audio (arabe)',Q+'sounds-explain-cats/03-%d8%a7%d9%84%d8%a3%d8%b5%d9%88%d9%84-%d8%a7%d9%84%d8%ab%d9%84%d8%a7%d8%ab%d8%a9/')],
'arbaun-nawawi':[('audio','Explication audio (arabe)',Q+'sounds-explain-cats/04-%d8%a7%d9%84%d8%a3%d8%b1%d8%a8%d8%b9%d9%8a%d9%86-%d8%a7%d9%84%d9%86%d9%88%d9%88%d9%8a%d8%a9/')],
'bayquniyya':[('audio','Explication audio (arabe)',Q+'sounds-explain-cats/05-%d8%a7%d9%84%d8%a8%d9%8a%d9%82%d9%88%d9%86%d9%8a%d8%a9/')],
'tuhfat-atfal':[('audio','Explication audio (arabe)',Q+'sounds-explain-cats/06%d9%85%d9%86%d8%b8%d9%88%d9%85%d8%a9-%d8%aa%d8%ad%d9%81%d8%a9-%d8%a7%d9%84%d8%a3%d8%b7%d9%81%d8%a7%d9%84-%d9%88%d8%a7%d9%84%d8%ba%d9%84%d9%85%d8%a7%d9%86-%d9%81%d9%8a-%d8%aa%d8%ac%d9%88%d9%8a%d8%af/')]}
PDF={'bulugh-maram':'0601buloogh','zad-mustaqni':'0602zaad','alfiyya-ibn-malik':'0603alfiyyah','nukhba':'080101nukhbah','umdat-ahkam':'080201alumdatufilahkaam','jazariyya':'070301jazariyyah','kashf-shubuhat':'080401kashf',
'bayquniyya':'03mutoon','taiyyat-ilbiri':'03mutoon','ajurrumiyya':'03mutoon','wasitiyya':'03mutoon','waraqat':'0400mutoon','unwan-hikam':'0400mutoon','rahbiyya':'0400mutoon','tahawiyya':'0400mutoon','tuhfat-atfal':'02mutoon','kitab-tawhid':'02mutoon','shurut-salat':'02mutoon'}
for k,v in PDF.items(): RES.setdefault(k,[]).append(('livre','Page de l’édition imprimée',Q+'books/'+v+'/'))
def norm(s): return re.sub('[أإآ]','ا',bare(s))
VSUB={'shatibiyya':[('سُورَةٍ فَلاَ تَقِفَنَّ','سُورَةٍ ... فَلاَ تَقِفَنَّ'),('أَكْتَفِي وَماَ خَابَ','أَكْتَفِي ... وَماَ خَابَ')],
'saffariniyya':[('النُّزُول\nوخلقه','النُّزُول ... وخلقه'),('للمصطفى كَغَيْرِهِ','للمصطفى ... كَغَيْرِهِ'),('كَثِيرَة تجل','كَثِيرَة ... تجل'),('الورى كَذَا','الورى ... كَذَا')]}
def text(k):
    if k=='mulhat-irab':
        o,ok,bad,_=mulha.build(); o=[s for s in o if isinstance(s[2][0],list)]
        for s in o:
            for i,v in enumerate(s[2]):
                if v[0].startswith('حَسرَتَا'):  # correction manuelle : la rime identique avait trompé le découpage
                    j=i; w=' '.join(s[2][i-1]+s[2][i]); a=w.find('يَا حَسرَتَا'); 
                    m=re.search(r'^(.*?)\s*(يَا حَسرَتَا على مَا)\s*(وحَذفُ يَا يجوزُ فِي النّدَاءِ)\s*(كقولِهم .*)$',w)
                    if m:
                        pre=m.group(1).split(); s[2][i-1:i+1]=[[ ' '.join(pre), m.group(2)],[m.group(3),m.group(4)]]
                    break
        return o,dict(kind='S',book=7840,pp=['3','88'],split=True)
    if k in S:
        b,a,z,o=S[k]
        if k in VSUB:
            P=json.load(open(f'pages/{b}.json'))
            for p in P.values():
                for x,y in VSUB[k]: p['b']=p['b'].replace(x,y)
            json.dump(P,open(f'pages/{b}.json','w'),ensure_ascii=False)
        t=fromS(b,a,z,**o); sec=mend(t,prose=(k=='rahbiyya')) if o.get('verse') else t.out()
        if o.get('drop'): sec=[['',1,[x for s in sec for x in s[2] if isinstance(x,list)]]]
        return sec,dict(kind='S',book=b,pp=[re.sub('[٠-٩]',lambda m:str(AR.index(m.group())),x or '') for x in (t.pp or ('',''))],bism=t.bism)
    if k in extraits.F: return extraits.F[k]()
    if k in specN.R and k not in ('manar','hikam-ataiyya','fawz-kabir'):
        t,sec=specN.lire(k); m=t.meta; f=specN.N[k]; g=lambda c:(lambda v:'' if v in('NODATA','NOTGIVEN') else v)((m.get(c) or '').strip()); sid=re.match(r'(?:Shamela|Sham19Y)0*(\d+)',f)
        return sec,dict(kind='O',file=f,book=int(sid.group(1)) if sid else None,ed=g('040.EdEDITOR'),pub=g('043.EdPUBLISHER'),edn=g('041.EdNUMBER'))
    if k in OP or k in OV:
        f,o=(OP.get(k) or OV.get(k)); t=fromO(f,k in OV,**o); sec=mend(t) if k in OV else t.out()
        if o.get('drop'):
            for s in sec: s[2]=[x for x in s[2] if isinstance(x,list)]
        if o.get('nohead'):
            for n,s in enumerate(sec): s[0]=f'§ {n+1}'
        m=t.meta; g=lambda c:(lambda v:'' if v in('NODATA','NOTGIVEN') else v)((m.get(c) or '').strip())
        sid=re.match(r'(?:Shamela|Sham19Y)0*(\d+)',f)
        return sec,dict(kind='O',file=f,book=int(sid.group(1)) if sid else None,ed=g('040.EdEDITOR'),pub=g('043.EdPUBLISHER'),edn=g('041.EdNUMBER'))
    return None,None
LIG={'﵀':'رحمه الله','﵁':'رضي الله عنه','﵂':'رضي الله عنها','﵃':'رضي الله عنهم','﵄':'رضي الله عنهما','﵅':'رضي الله عنهن','﵆':'صلى الله عليه وآله','﵇':'عليه السلام','﵈':'عليهم السلام','﵉':'عليهما السلام','﵊':'عليه الصلاة والسلام','﵋':'قدس سره','﵌':'صلى الله عليه وآله وسلم','﵍':'عليها السلام','﵎':'تبارك وتعالى','﵏':'رحمهم الله','﷿':'عز وجل'}
def fix(s):
    s=re.sub(r'\$+','',s); s=re.sub(r'\s*%~%\s*',' … ',s); s=re.sub(r'(^|\s)@|#(?=[،…])',r'\1',s); s=s.replace('\ufffd','')
    s=re.sub(r'(^|\s)#+\s+(\d+ - )?',' ',s); s=re.sub(r'\(\d+\s*\|\s*[أب]\)|No pages|(?<=\w)~',' ',s); s=re.sub('ا\u0652(?=ل)','ا',s)
    s=s.replace('بِبِسْمِ اللهُ','بِبِسْمِ اللهِ')
    s=re.sub('[﵀-﵏﷿]',lambda m:' '+LIG.get(m.group(),m.group())+' ',s)
    s=re.sub(r'\s+([،؛:.؟!»\)])',r'\1',s)
    s=re.sub(r'(?<!\d),|,(?!\d)','،',s).replace('?','؟').replace(';','؛')  # ponctuation arabe
    s=re.sub(r'«\d+»','',s); s=re.sub(r'\s*[\[(]\s*[\])]\s*',' ',s); s=re.sub(r'\s{2,}',' ',s); return s.strip()
EXC={'kitab-tawhid':'صحيح البخاري|خزيمة','tadmuriyya':'الطحاوية','muqaddimat-tafsir':'السيوطي|للسيوطي','minhaj-talibin':'تلبيس|تاريخ الخلفاء','umdat-fiqh':'احاديث الاحكام','manar':'ط المنار','mufassal':'تاريخ|المدخل|الاعراب المفصل','sullam-munawraq':'للسلمي','alfiyya-ibn-malik':'الضرورة','hamawiyya':'الرسالة المدنية','dalil-talib':'النحويين','kashf-shubuhat':'الابطال','mukhtasar-khalil':'بتاريخ|فتاوي|اهدى|السنة|زاد'}
RXS={'durra-mudiyya':'','saffariniyya':'السفاريني|الدرة المضية في عقد','arbaun-nawawi':'شرح الاربعين|تفهم الاربعين|جامع العلوم والحكم','nuniyya-ibn-qayyim':'شرح نونية ابن القيم','jami-ummahat':'التوضيح في شرح مختصر ابن الحاجب','durar-bahiyya':'الدرر البهية','taqrib-wusul':'','tahrir-manqul':'التحبير شرح التحرير|مختصر التحرير','mutammimat-ajurrumiyya':'','kafiya':'','maqsur-mamdud':'','uqud-juman':''}
NOED={'hamawiyya','dalil-talib','nuniyya-ibn-qayyim'}
WHY={'hamiliyya':'Ce poème de plusieurs milliers de vers est dans Shamela, mais il n’a pas encore été recopié ici.','bahja-wardiyya':'Ce poème de plusieurs milliers de vers est dans Shamela, mais il n’a pas encore été recopié ici.','maraqi-suud':'Le poème n’existe que dispersé dans des commentaires. La version numérique étudiée n’en donne qu’environ neuf dixièmes. Il n’a pas été repris incomplet.','fawz-kabir':'La version arabe disponible est une traduction moderne, encore protégée.','durra-saniyya':'L’auteur est mort en 2009 : son texte est protégé.','manar':'La seule version numérique trouvée est incomplète et pleine de fautes de frappe. Elle n’a pas été retenue.','hikam-ataiyya':'La seule version numérique trouvée répète des passages et contient trop de fautes. Elle n’a pas été retenue.','bad-amali':'Ni Shamela ni OpenITI n’en donnent le texte complet.','bina-afal':'Ni Shamela ni OpenITI n’en donnent le texte.','isaghuji':'Le texte n’existe que mêlé à des commentaires. L’en séparer sans erreur n’est pas possible automatiquement.','jam-jawami':'Le texte n’existe que mêlé à des commentaires. L’en séparer sans erreur n’est pas possible automatiquement.'}
WARN={'murshid-muin':'La source numérique est imparfaite : trois ou quatre vers sur 314 manquent (dont ceux sur les sunnas du ghusl) et il y reste des coquilles. Les lacunes sont signalées par […] et les corrections évidentes sont entre crochets. Comparez avec une édition imprimée avant de mémoriser.','mawrid-zaman':'Deux hémistiches manquent dans la source, et peut-être un vers dans le chapitre des omissions. Les lacunes sont signalées par […].','mufid-tajwid':'Dans une douzaine de vers, les mots coraniques donnés en exemple manquent dans la source. Leur place est signalée par […].','kabair-dhahabi':'Cette version longue circule sous le nom d’adh-Dhahabī, mais son attribution complète est contestée. Une version plus courte est jugée plus sûre.'}
CHIF={'aqidat-abd-ghani','rawdat-nazir','luma-shirazi','lubab-mahamili','durar-maghazi','dalil-talib'}
def notes(k,x):  # appels de note et numéros de feuillets laissés par la numérisation
    x=re.sub(r'(?<=﴾)\s*\d{1,2}(?=\s*[^\d\s\]:-])',' ',x)
    if k=='ayn-athar': x=re.sub(r'\s*"?\d+ ?/ ?[أب]"?\s*',' ',x)
    if k=='mukhtasar-kabir-sira': x=re.sub(r'\s*/ ?\d+ ?[وظ]\.?\s*',' ',x)
    if k in CHIF: x=''.join(y if y.startswith('[') else re.sub(r'(?<![\d/])/?\d{1,2}(?!\d)(?! - )-?',' ',y) for y in re.split(r'(\[[^\]]*\])',x))
    return re.sub(r'\s+([،.؛:])',r'\1',re.sub(r'\s{2,}',' ',x)).strip()
def couper(k,sec):
    """Retire ce que l'éditeur moderne a ajouté au texte : index, conclusions, notices de fin."""
    i=next((n for n,s in enumerate(sec) if re.match(r'(ال)?فه(رس|ارس)(?!ة)|كشاف ال|ثبت المصادر|المصادر والمراجع|قائمة المصادر',bare(s[0]))),None)
    if i: print('   index retiré',k,len(sec)-i,'sections'); sec=sec[:i]
    def finir(rx):  # coupe la fin du texte à partir du premier passage qui répond à rx
        for n,s in enumerate(sec):
            for m,y in enumerate(s[2]):
                if isinstance(y,str) and re.search(rx,y): s[2]=s[2][:m]; print('   fin coupée',k,n+1,'/',len(sec)); return sec[:n+1]
        raise SystemExit(f'coupe introuvable {k} {rx}')
    if k=='ayn-athar': sec=finir('^تم التحقيق')
    if k=='bulugh-maram': sec=finir('^وأخيرا: قال سمير')
    if k=='luma-shirazi': sec=finir('^وجد ?في الأصل المطبوع')
    if k=='idah-masalik': sec[0][2]=[y for y in sec[0][2] if y not in ('"','"إيضاح المسالك إلى قواعد الإمام مالك"')]; sec=finir('^ولما وقف الطالبان')
    if k=='tibyan-nawawi':
        sec=finir('^اه. إلى هنا تم كتاب')
        sec[0][2]=[y for y in sec[0][2] if not (isinstance(y,str) and re.match(r'الفهرس الاجمالي|\d+ - الباب ',y))]
    if k=='adhkar-nawawi':
        for s in sec: s[2]=[re.sub(r'\s{2,}',' ',re.sub(r'\s*\[[^\]]*\d+ ?/ ?\d+[^\]]*\]|\s*\[[^\]]*الأرقام[^\]]*\]','',y)) if isinstance(y,str) else y for y in s[2]]
    if k=='muqni' and 'خاتمة الكتاب والتحقيق' in sec[-1][0]: f=sec.pop(); sec[-1][2][-1]+=' '+f[2][0]; sec[-1][2]+=f[2][1:]
    return sec
def tidy(k,sec):
    out=[]
    if k=='wasiyyat-subki': sec=[['الوصية المنظومة',1,[re.sub(r'^.*?— ','',sec[0][0])]+sec[0][2]]]+sec[1:]
    for ti,l,it in sec:
        ti=re.sub(r'#+ *\|+ *','',ti); ti=re.sub(r'\bAUTO\b','',ti); ti=re.sub(r'^[=\s]+','',ti).strip()
        if k in ('nuniyya-sakhawi','muwattaat-fasih'): it=[x for x in it if isinstance(x,list)]
        cur=[ti,l,[]]; out.append(cur)
        if len(bare(ti))>78 and not (it and isinstance(it[0],list)):
            w=ti.split(); cur[0]=' '.join(w[:7])+' …'
            if not (it and isinstance(it[0],str) and bare(it[0])[:40]==bare(ti)[:40]): cur[2].append(ti)
        for x in it:
            if isinstance(x,str) and (k in OV or k in S) and re.match('فصل',bare(x)) and any(isinstance(y,list) for y in it) and k!='rahbiyya':
                cur=[x.strip(' .:'),2,[]]; out.append(cur); continue
            cur[2].append(x)
    if k=='durar-bahiyya': out=out[1:]
    if k in ('qurrat-absar','nazm-sabban') and len(out)==1: out[0][0]=''
    return [s for s in out if s[2] or s[0]]
def main():
    shutil.rmtree('data',ignore_errors=True); os.makedirs('data/t')
    cat=[]; allc=list(B.values()); rep=[]
    for fn in ('c1','c2','c3'):
        for l in open(f'cat/{fn}.txt'):
            i,ar,fr,tr,au,disc,form,lv,sch,sid,rx,desc=l.rstrip('\n').split('¦')
            e=dict(id=i,ar=ar,fr=fr,tr=tr,a=au,d=disc,f=form,l=int(lv),desc=desc)
            if sch: e['s']=sch
            if sid: e['sh']=int(sid)
            sec,src=text(i)
            if sec:
                sec=couper(i,tidy(i,sec))
                nv=np=ch=vh=0; out=[]
                for ti,lvl,it in sec:
                    o=[]
                    if it and isinstance(it[0],str) and bare(it[0]).strip(' :.')==bare(ti).strip(' :.'): it=it[1:]
                    for x in it:
                        if isinstance(x,str) and x.count('%~%')==1 and len(x)<220: x=[y.strip() for y in x.split('%~%')]
                        if isinstance(x,list): x=[fix(x[0]),fix(x[1])]; nv+=1; ch+=len(bare(x[0]+x[1])); vh+=len(re.findall('[\u064b-\u0652]',x[0]+x[1]))
                        else:
                            x=fix(notes(i,x))
                            if not x: continue
                            np+=1; ch+=len(bare(x)); vh+=len(re.findall('[\u064b-\u0652]',x))
                        o.append(x)
                    if not o and not any(s[1]>lvl for s in sec): continue
                    out.append([fix(ti),lvl,o])
                v=vh/max(ch,1); e['t']=dict(v=nv,p=np,c=ch,sec=len(out),voc=2 if v>.55 else 1 if v>.2 else 0)
                json.dump(dict(id=i,src=src,s=out),open(f'data/t/{i}.json','w'),ensure_ascii=False,separators=(',',':'))
                e['src']=src
                fi=next((x for s in out for x in s[2]),None); e['inc']=fi if isinstance(fi,list) else [fi[:120],'']
                rep.append((i,nv,np,len(out),round(v,2)))
            # commentaires repérés dans Shamela
            com=[]; rx=RXS.get(i,rx)
            if rx:
                R=re.compile(norm(rx).replace('ى','ى'))
                for b in allc:
                    n=b['book_name']; nn=norm(n)
                    if b['book_id']==e.get('sh') or not R.search(nn): continue
                    if re.search('^متون طالب العلم',n) or (i in EXC and re.search(EXC[i],nn)): continue
                    com.append(b)
            base=norm(ar)[:14]; seen={}; eds=[]
            for b in sorted(com,key=lambda b:(b.get('main_author_death_year') or 1500,b['book_name'])):
                n=b['book_name']; own=(b['main_author_name']==A[au]['ar'] or (sid and b['main_author_name']==B.get(sid,{}).get('main_author_name')))
                rec=[b['book_id'],n,b['main_author_name'],b.get('main_author_death_year') or 0]
                core=' '.join(norm(n).replace(' في ',' ').split()[:3])
                if own and not re.search('شرح|حاشية|المنهج|نزهة|اسبال|البحر الذي|معارج|الكافي|التحبير|نشر|المجموع',norm(n)): eds.append(rec); continue
                if core+b['main_author_name'] in seen: continue
                seen[core+b['main_author_name']]=1; rec[1]=n; seen.setdefault('L',[]).append(rec)
            e['com']=seen.get('L',[]); 
            if eds and i not in NOED: e['eds']=eds
            if i in RES: e['res']=RES[i]
            if i in WHY and 't' not in e: e['why']=WHY[i]
            if i in WARN and 't' in e: e['warn']=WARN[i]
            cat.append(e)
    json.dump(dict(a={k:v for k,v in A.items() if any(e['a']==k for e in cat)},m=cat,n=len(B)),open('data/catalog.json','w'),ensure_ascii=False,separators=(',',':'))
    return cat,rep
if __name__=='__main__':
    cat,rep=main()
    for r in rep: print(*r,end=' ; ')
    print(); print(len(cat),'fiches',len(rep),'textes',sum(r[1] for r in rep),'vers',sum(r[2] for r in rep),'paragraphes')
    print('taille',sum(os.path.getsize('data/t/'+f) for f in os.listdir('data/t')),os.path.getsize('data/catalog.json'))
    print('com:',[(e['id'],len(e['com'])) for e in cat if e['com']])
