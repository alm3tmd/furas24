#!/usr/bin/env python3
"""«حدّث خريطة الخرج»: ينقل النسخة المشفّرة من صفحة «قاعدة خريطة الخرج» إلى raed2027/base.json
الاستخدام: python3 tools/kharj.py base.json-doc [p1 p2 ...]   (ملفات مستندات out/base وout/p1.. كما ترجع من القاعدة)
ما ينزل هنا إلا نص مشفّر AES-256، وما فيه أسماء ملاك ولا جوالات أصلاً."""
import json,sys,re
def doc(f):
    t=open(f,encoding='utf-8').read(); m=re.search(r'\{.*\}',t,re.S); d=json.loads(m.group(0)); return d.get('data',d)
b=doc(sys.argv[1]); ct=b['ct']+''.join(doc(f)['ct'] for f in sys.argv[2:])
assert len(sys.argv)-1==b.get('parts',1),'ناقص أجزاء'
assert re.fullmatch(r'[A-Za-z0-9+/=]+',ct)
json.dump({'v':1,'iv':b['iv'],'ct':ct,'at':b['at']},open('raed2027/base.json','w')); print('عروض:',b['n'],'تاريخ:',b['at'])
