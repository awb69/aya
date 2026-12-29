import re
from extrait import b
SH=set(map(int,'59,63,113,202,204,206,215,217,243,261,270,271,310,322,333,334,337,351,352,358,365,367,373,375,386,388,419,476,514,515,532,534,539,577,594,638,641,644,646,654,657,658,661,663,664,666,667,672,675,677,683,686,688,690,693,695,699,701,706,711,715,721,729,734,741,758,766,778,779,781,789,792,804,806,808,810,817,823,827,829,833,841,842,844,846,853,855,856,861,866,868,877,879,880,881,883,884,888,889,895,897,914'.split(',')))
def lignes():
    L=b('ShamAY0034541').split('\n'); o=[]
    for i,l in enumerate(L):
        l=re.sub(r'^[# ]+','',l).strip()
        if '=' in l and len(l)<112 and i not in SH and i<930 and i>=10:
            p=[x.strip() for x in l.split('=') if x.strip()]; o.append((i,p))
        elif len(l)<130 and re.match(r'(قال ?:? ?)?(الباب|فصل|الفن|الضرب|تنبيه|خاتمة|مقدمة|السرقات|فن |توابع|تذنيب|القسم)',l): o.append((i,l))
    return o
if __name__=='__main__':
    o=lignes(); v=[x for x in o if isinstance(x[1],list)]; print(len(v),[x for x in v if len(x[1])!=2])
    for x in o:
        if isinstance(x[1],str): print(x)
    s=b('ShamAY0034541')
    for w in ('رعيا','للتمام','وقيدوا'): print(w,[s[m.start()-60:m.end()+60].replace('\n','|') for m in re.finditer(w,s)][:4])
