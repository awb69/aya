# Second lot : textes ajoutés après l'ouverture (28/12/2026), corpus OpenITI
import json,re
from parse import *
from specO import kb
N=json.load(open('neufs.json')); N['qawaid-usul-safi']='Sham19Y0147662'
NB=[(r'\[[^\]\n]*(?:رقم|راجع|الباب)[^\]\n]*\]',''),(r'\((¬\d+)\)','')]
R={
'mufid-tajwid':dict(start='وأنزل القرآن نورا للملا',stop='( تمت المنظومة',subs=[(r'^# \(\d+\) .*$',''),(r'\s?\(\d+\)',''),(r'^# \. \.\.\. 5.*$','')]),
'taysir-dani':{},'tahdid-dani':{},'tamhid-tajwid':{},
'tibyan-nawawi':dict(start='قال الشيخ',stop='كلمة الختام'),
'nahj-rashad':dict(subs=[(r'\s*\.\.\.\s*(?:\. ?){4,}\s*(?:\n\s*)*# (?:\. ?){4,}\s*\.\.\.\s*',' ... ')]),'aqidat-qayrawani':dict(start='باب ما تنطق به الألسنة وتعتقده',stop='نظم الأحسائى'),
'usul-din-ghaznawi':{},'luma-adilla':dict(subs=[(r' \d{2,3} (?=[\u0621-\u064a])',' ')]),'qawaid-aqaid':{},'itiqad-khalis':{},
'ayn-athar':dict(start='الحمد لله الذي يستدل على وجوب',stop='| الفهارس'),
'sharh-sunna-muzani':{},'sharh-sunna-barbahari':dict(start='الحمد لله الذي هدانا'),'masail-jahiliyya':dict(start='هذه أمور خالف'),
'muharrar-hadith':dict(lv=kb,num=1),'arbaun-ajurri':dict(start='قال الشيخ أبو بكر'),'arbaun-ibn-taymiyya':{},
'gharamiyya':dict(start='غرامي صحيح',stop='البيت الأول'),
'muqaddimat-ibn-salah':dict(start='الحمد لله الهادي'),'taqrib-nawawi':dict(start='الحمد لله الفتاح'),'iqtirah':dict(start='الحمد لله رب العالمين، وبحوله'),
'tadhkira-mulaqqin':{},'mukhtasar-jurjani':{},'bulghat-arib':{},
'multaqa-abhur':dict(lv=kb,subs=[(r'\s?\d+ \( ﴿',' ﴿'),(r'﴾ \) \d+',' ﴾')]),'irshad-salik':dict(lv=kb,subs=[(r'^(### \|+ )\(?فصل\)\s*',r'\1فصل: ')]),'talqin':dict(lv=kb,stop='انتهى كتاب التلقين'),
'jami-ummahat':{},'umdat-salik':dict(lv=kb),'manhaj-tullab':dict(lv=kb),'tadhkira-fiqh':dict(lv=kb),
'lubab-mahamili':dict(lv=kb,start='الحمد لله رب العالمين، والصلاة'),'muqni':dict(lv=kb,start='الحمد لله المحمود',stop='[تم الكتاب'),
'muharrar-fiqh':dict(lv=kb),'wajiz-dujayli':dict(lv=kb),'muntaha':dict(lv=kb),'iqna':dict(lv=kb),
'bidayat-abid':dict(lv=kb,start='الحمد لله الذي فقه',stop='EDITOR'),'adab-mashy':{},
'mufradat-ahmad':dict(start='1 ... الحمد لله القديم',subs=[(r'^# (\d+) \.\.\. ',r'# \1 - ')]),'manar':dict(start='الحمد لله الذي هدانا',subs=[(r' (?=(?:فصل|باب) )',r'\n# ')]),'qawaid-usul-safi':dict(subs=[(r'^# (?:\. ){6,}.*$','')]),'mukhtasar-lahham':{},
'rawdat-nazir':dict(start='الحمد لله العلي الكبير',stop='| الفهارس',subs=[(r'(?s)### \| فهرس\n### \| موضوعات الجزء الأول.*?### \| المجلد الثاني\n',''),(r'^# انظر: .*$','')]),'ishara-baji':dict(start='أدلة الشرع على ثلاثة',stop='المحقق\n'),'tahrir-manqul':dict(stop='ملحق بأسماء'),'idah-masalik':dict(stop='شكر وتقدير',subs=[(r'\s?\([أ-ي]\)','')]),
'qawaid-ibn-rajab':{},'shafiya':dict(stop='ثبت المراجع'),'tashil-fawaid':{},'jazuliyya':{},'mufassal':{},'luma-ibn-jinni':dict(subs=[(r' \d{2,3} ?[وظ] ',' ')]),'hudud-nahw':dict(stop='والحمد لله تم الكتاب'),
'wafiya-shafiya':dict(start='(الحمد لله الذي يصرف'),'talkhis-miftah':{},'mukhtasar-ibn-arafa':{},'fusul-ibn-kathir':dict(stop='قد تمت هذه النسخة'),'durar-maghazi':{},
'ishara-mughultay':{},'jawami-sira':dict(start='أخبرني بتصانيف'),'mukhtasar-kabir-sira':dict(subs=[(r'\s\d+ / ?[وظ]\.?','')]),'unmudhaj-labib':dict(stop='وكان التمام بتاريخ'),'inba-khulafa':dict(subs=[(r'\s*(?:\(م\))?\s*%~%\s*(?:\(م\))?\s*',' ... '),(r'^(### \|+) \$ ?',r'\1 '),(r'\[\d+ [أب]\.?\]',''),(r'\[\d+\]','')]),
'tarikh-khulafa':{},'rih-nisrin':{},'intiqa':{},'tabaqat-fuqaha':dict(stop='|PARATEXT|'),'muin-muhaddithin':{},'tadhkirat-sami':{},'sabr-matiyya':{},
'akhlaq-ulama':dict(start='الحمد لله الذي بنعمته'),'kabair-dhahabi':{},'kalim-tayyib':{},
'adhkar-nawawi':dict(start='الحمد لله الواحد القهار',subs=NB+[(r'\[(?:سماه|راجع|وسيرد|وقد مر)[^\]\n]*\]',''),(r'(?<=[\u0621-\u064a"»]) ?\d(?=[ .،؛]|$)','')]),
'nasiha-baji':dict(stop='التربية بالقدوة'),'wasiyyat-subki':{},'adab-dunya-din':{},'hikam-ataiyya':dict(start='من علامة الاعتماد',subs=[(r'\s\.\s(?=[\u0621-\u064a])','.\n# '),(r'؟\s',r'؟\n# '),(r'\s\|\s',' ')]),
}
V={'mufid-tajwid','nahj-rashad','gharamiyya','mufradat-ahmad','wafiya-shafiya','sabr-matiyya','wasiyyat-subki'}
LAC=[(r'^: ','[…] '),(r'" "','«[…]»'),(r'((?:^|\s)ك):\s*[،]*\s*$',r'\1: […]'),(r'^ك:،،','ك: […]،'),(r'(في|يا):$',r'\1: […]')]
def nahj():
    # Les hémistiches sont séparés par des lignes de points : on les réunit d'après la numérotation des vers
    b=open('iti/%s.txt'%N['nahj-rashad'],encoding='utf8').read().split('#META#Header#End#')[-1]; b=b.replace('\n~~',' '); b=re.sub(r'¬_{5,}.*?(?=PageV)','\n',b,flags=re.S)
    b=re.sub(r'\(¬[^)]*\)|ms\d+','',b); b=re.sub(r' *PageV\d+P\d+ *','\n',b); o=[]; cur=None
    for l in b.split('\n'):
        l=re.sub(r'^#\s*','',l.strip()); m=re.match(r'(\d+) +- *(.*)$',l)
        if m and cur and int(m.group(1))!=cur[0]+1 or m and not cur and m.group(1)!='1': continue
        if m: cur=[int(m.group(1)),[]]; o.append(cur); l=m.group(2)
        elif not (cur and len(cur[1])<2 and (l.startswith('. .') or l.startswith('...'))): continue
        cur[1]+=[p for p in (clean(x).strip(' .') for x in re.split(r'\.\.\.|(?:\. ?){3,}',l)) if p]
    return o
def lire(k):
    v=k in V; t=fromO(N[k],v,**R[k]); sec=mend(t) if v else t.out(); f=lambda s:s
    if k=='gharamiyya': sec=[['',1,[x for s in sec for x in s[2] if isinstance(x,list)][:20]]]
    if k=='nahj-rashad':
        FX={4:['وعترته والأهل والصحب والذي','تلاهم بإحسان إلى آخر الدهر'],28:['أقر بأن الله جل جلاله','تعالى عن التشبيه والوصف والحصر'],54:['ويحرم ضرب الدف إلا لنسوة','بعرس وإلا في المواسم للصغر'],84:['وثيق العرى رحب الذرى باذل القرى','ملاذ الورى عن قومه واضع الإصر'],131:['ومن بعده زوج البتول علي الذي','جاهد الكفار بالبيض والسمر'],144:['فدونكها بكرا تأرج عرفها','يفوق على ريا القرنفل والقطر'],92:['وكلمه ظبي وشاة حنيذة','وحن إليه الجذع تحنان ذي فر']}; o=[]
        for n,x in nahj():
            if n in FX: x=FX[n]
            if len(x)==3: x=[x[0]+' '+x[1],x[2]]
            if len(x)==1: x=[x[0]+' […]','[…]']
            o.append(x)
        sec=[['',1,o]]
    if k in ('mufradat-ahmad','wafiya-shafiya','mufid-tajwid'):
        for s in sec: s[2]=[x for x in s[2] if isinstance(x,list)]; s[0]=re.sub(r'[﴿﴾{}]','',s[0]).strip()
        sec=[s for s in sec if s[2]]
    if k=='mufid-tajwid':
        sec=[s for s in sec if 'الأبيات الثلاثة' not in s[0]]
        for x in sec[0][2][:7]: x.reverse()
        for s in sec:
            if 'المفخمة' in s[0]: s[0]='الأحرف المفخمة'
            for x in s[2]:
                for i in (0,1):
                    for a,b in LAC: x[i]=re.sub(a,b,x[i])
                if not x[1]: x[1]='[…]'
    if k=='nasiha-baji':
        assert sec[-1][0]=='خاتمة'; sec=sec[:-1]   # conclusion de l'éditeur
        for n,x in enumerate(sec): x[0]=f'§ {n+1}'
    if k=='ishara-baji': sec[-1][2]=[y for y in sec[-1][2] if 'تحقيق كتاب الإشارة' not in y and '1411' not in y]
    if k=='muharrar-fiqh': sec[-1][2]=[y for y in sec[-1][2] if 'مطبعة السنة المحمدية' not in y]
    if k not in ('arbaun-ibn-taymiyya','kalim-tayyib','masail-jahiliyya'):   # appels de note collés à la ponctuation
        f=lambda s:re.sub(r'(?<=[\u0621-\u064a»"﴾\)]) ?\d{1,2}(?=[.،؛:]|$)','',s)
    g=lambda s:re.sub(r'\.{4,}|(?:\. ){4,}\.?','…',f(s))
    sec=[[g(s[0]),s[1],[[g(x[0]),g(x[1])] if isinstance(x,list) else g(x) for x in s[2]]] for s in sec]
    return t,sec
if __name__=='__main__':
    import sys
    for k in sys.argv[1:] or R:
        t,sec=lire(k); it=[x for s in sec for x in s[2]]; j=[' '.join(x) if isinstance(x,list) else x for x in it]; T='\n'.join(j)
        f=lambda r:[m.replace('\n','/') for m in re.findall('.{0,25}(?:'+r+').{0,25}',T)]
        d=f(r'[\u0621-\u064a»"] ?\d{1,3}(?=[ .،؛:]|$)'); c=f(r'EDITOR|[A-Za-z]{2,}|¬|_{4}|\.{7,}|<|انظر[: ]|المحقق|الطبعة|في الأصل[: ]|في \([أ-ي]\)|\([أ-ي]\) ')
        print(f"## {k} s{len(sec)} v{sum(isinstance(x,list) for x in it)} p{sum(isinstance(x,str) for x in it)} demi {sum(isinstance(x,list) and not x[1] for x in it)} max {max(map(len,j))} chiffres {len(d)} {d[:3]} suspects {len(c)} {c[:4]}")
