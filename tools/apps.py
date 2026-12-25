#!/usr/bin/env python3
"""يولّد صفحات الأدوات: /calc/ /visit/ /compare/ /qr/ /ad/   (python3 tools/apps.py من جذر المستودع)"""
import os, json, html
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(os.path.join(R, p)).read()
E = html.escape
CSS = rd('tools/topics.css') + rd('tools/apps.css')
PIN = rd('brand/classic-icon-white.svg').replace(' width="860" height="1060"', '').replace('<svg ', '<svg class="pin" aria-hidden="true" ', 1)
HOODS = sorted(i['h1'].split(' بالخرج')[0][3:] for i in json.loads(rd('data/topics.json'))['items'] if i['kicker'] == 'دليل الأحياء')
OPT = ''.join(f'<option>{E(h)}</option>' for h in HOODS)
PH = '<span class="ph"><bdi>0555101212</bdi><button type="button" data-copy="0555101212">نسخ</button></span>'
COMMON = '''const $=i=>document.getElementById(i),Q=new URLSearchParams(location.search),F=n=>Math.round(n).toLocaleString('en-US');
const D=s=>String(s).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
const N=s=>D(s).replace(/\\D/g,''),WA=t=>'https://wa.me/966502809902?text='+encodeURIComponent(t);
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(b)navigator.clipboard.writeText(b.dataset.copy).then(()=>{b.textContent='تم النسخ';setTimeout(()=>b.textContent='نسخ',1500)}).catch(()=>{b.textContent=b.dataset.copy})});
'''
def page(path, title, desc, h1, kick, lead, body, js, index=True, libs='', faq=()):
    url = f'https://furas24.net/{path}/'
    ld = [{"@context": "https://schema.org", "@type": "WebPage", "name": h1, "url": url, "inLanguage": "ar", "description": desc}]
    if faq: ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]})
    fq = '<div class="art" style="margin-top:18px"><h2 style="margin-top:0">أسئلة تتكرر</h2>' + ''.join(f'<p><b>{E(q)}</b><br>{E(a)}</p>' for q, a in faq) + '</div>' if faq else ''
    out = f'''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{url}">{'' if index else '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website"><meta property="og:locale" content="ar_SA"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="https://furas24.net/brand/og.jpg">
<meta name="theme-color" content="#0F2A44"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<style>{CSS}</style></head><body>
<header class="th"><a class="brand" href="/">{PIN}<span><b>فرص عقارية</b><small>الخرج بعيون عقارية 24</small></span></a><nav><a href="/">الرئيسية</a><a href="/calc/">حاسبة التمويل</a><a href="/visit/">احجز معاينة</a><a href="/compare/">قارن الأحياء</a></nav></header>
<main class="tm ap"><nav class="bc"><a href="/">الرئيسية</a> ‹ <span>{E(h1)}</span></nav>
<div class="art"><em class="k">{E(kick)}</em><h1 id="h1">{E(h1)}</h1><p class="lead" id="lead">{E(lead)}</p></div>
{body}{fq}</main>
<footer class="tf">جميع الحقوق محفوظة © 2026 · <a href="/">فرص عقارية</a> · الخرج · {PH}</footer>
{libs}<script>{COMMON}{js}</script><script src="/t.js" defer></script><script src="/sanad.js" defer></script></body></html>'''
    os.makedirs(os.path.join(R, path), exist_ok=True)
    open(os.path.join(R, path, 'index.html'), 'w').write(out)

# ---------- حاسبة التمويل ----------
page('calc', 'حاسبة التمويل العقاري — احسب قسطك الشهري | فرص عقارية',
 'حاسبة تمويل عقاري مجانية: اكتب سعر العقار والدفعة الأولى والنسبة والمدة، ويطلع لك القسط الشهري وإجمالي الربح على طول.',
 'حاسبة التمويل العقاري', 'أدوات', 'اكتب سعر العقار وحرّك الأرقام، ويطلع لك قسطك الشهري على طول.',
 '''<div class="g2"><form class="art" id="f" onsubmit="return false">
<label class="fl">سعر العقار <small>(ريال)</small><input class="in" id="p" inputmode="numeric" autocomplete="off" value="700,000"></label>
<label class="fl"><span class="r"><span>الدفعة الأولى</span><output id="do"></output></span><input type="range" id="d" min="0" max="70" step="5" value="10"></label>
<label class="fl"><span class="r"><span>نسبة الربح السنوية <small>(مثال، عدّلها حسب عرض بنكك)</small></span><output id="ro"></output></span><input type="range" id="r" min="0" max="12" step="0.05" value="5"></label>
<label class="fl"><span class="r"><span>مدة التمويل</span><output id="yo"></output></span><input type="range" id="y" min="1" max="30" value="20"></label>
<label class="fl">راتبك الشهري <small>(اختياري، ما ينحفظ ولا ينرسل)</small><input class="in" id="s" inputmode="numeric" autocomplete="off" placeholder="مثل 12,000"></label></form>
<div class="art res" aria-live="polite"><h2>قسطك الشهري التقريبي</h2><div class="big"><span id="m"></span> <small>ريال</small></div>
<div class="sp" aria-hidden="true"><i id="b1"></i></div><div class="lg"><span>أصل المبلغ</span><span>الربح</span></div>
<div class="ln"><span>الدفعة الأولى</span><b id="v1"></b></div><div class="ln"><span>مبلغ التمويل</span><b id="v2"></b></div><div class="ln"><span>إجمالي الربح</span><b id="v3"></b></div><div class="ln"><span>إجمالي اللي بتدفعه</span><b id="v4"></b></div><div class="ln" id="sl" hidden><span>القسط من راتبك</span><b id="v5"></b></div>
<a class="bt go" id="wa" target="_blank" rel="noopener">أبي عقار بهالقسط</a><a class="bt" href="/visit/">احجز معاينة</a>
<p class="nt" style="margin-top:12px">الحسبة تقريبية بطريقة القسط الثابت على الرصيد المتناقص، وما تشمل الرسوم والتأمين. الرقم النهائي من جهة التمويل.</p></div></div>''',
 '''const nm=i=>+N($(i).value)||0;
function go(){const p=nm('p'),d=p*$('d').value/100,a=p-d,r=$('r').value/1200,n=$('y').value*12,m=r?a*r/(1-Math.pow(1+r,-n)):a/n,t=m*n,s=nm('s');
$('do').textContent=$('d').value+'%';$('ro').textContent=(+$('r').value).toFixed(2)+'%';$('yo').textContent=$('y').value+' سنة';
$('m').textContent=F(m);$('v1').textContent=F(d)+' ريال';$('v2').textContent=F(a)+' ريال';$('v3').textContent=F(t-a)+' ريال';$('v4').textContent=F(t+d)+' ريال';
$('b1').style.width=(t?a/t*100:100)+'%';$('sl').hidden=!s;if(s)$('v5').textContent=(m/s*100).toFixed(0)+'%';
$('wa').href=WA('السلام عليكم، حسبت التمويل في موقعكم:\\nسعر العقار: '+F(p)+' ريال\\nالدفعة الأولى: '+F(d)+' ريال\\nالقسط التقريبي: '+F(m)+' ريال شهرياً\\nأبي عقار مناسب في الخرج')}
if(N(Q.get('p')||''))$('p').value=F(N(Q.get('p')));
['p','s'].forEach(i=>$(i).addEventListener('input',e=>{const v=N(e.target.value).slice(0,10);e.target.value=v?F(v):''}));
$('f').addEventListener('input',go);go();''',
 faq=[('هل الحاسبة دقيقة؟', 'تعطيك رقم تقريبي تبني عليه. الرقم النهائي يختلف حسب جهة التمويل والرسوم والتأمين وعمرك وراتبك.'),
      ('وش أكثر شي يقلل القسط؟', 'رفع الدفعة الأولى أو تطويل المدة. بس كل ما طالت المدة زاد إجمالي الربح اللي تدفعه.')])

# ---------- حجز معاينة ----------
page('visit', 'احجز معاينة عقار في الخرج | فرص عقارية',
 'احجز موعد معاينة أرض أو فيلا أو شقة في الخرج: اختر اليوم والوقت والحي، وطلبك يوصلنا على الواتساب ونأكد لك الموعد.',
 'احجز معاينة عقار', 'معاينة', 'اختر اليوم والوقت اللي يناسبك، ونأكد لك الموعد على الواتساب.',
 f'''<form class="art" id="f" novalidate>
<b class="fl" style="margin:0" id="ld">اليوم</b><div class="cs" id="days" role="group" aria-labelledby="ld"></div>
<b class="fl" style="margin:0" id="lt">الوقت</b><div class="cs" id="times" role="group" aria-labelledby="lt"></div>
<div class="g2"><label class="fl">نوع العقار<select class="in" id="ty"><option>أرض</option><option>فيلا أو دبلكس</option><option>شقة</option><option>دور</option><option>عمارة</option><option>محل أو مكتب</option><option>مزرعة أو استراحة</option></select></label>
<label class="fl">الحي<select class="in" id="ho"><option value="">أي حي</option>{OPT}</select></label>
<label class="fl">رقم العرض <small>(إذا عندك)</small><input class="in" id="no" inputmode="numeric" autocomplete="off" maxlength="8"></label>
<label class="fl">اسمك<input class="in" id="na" autocomplete="name" maxlength="60"></label>
<label class="fl">رقم جوالك<input class="in" id="mo" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="05xxxxxxxx" dir="ltr"></label></div>
<p class="er" id="er" role="alert"></p><button class="bt go" type="submit">أرسل طلب المعاينة</button>
<p class="nt" style="margin-top:10px">يفتح لك الواتساب والرسالة جاهزة، اضغط إرسال عشان يوصلنا طلبك. الموعد يثبت بعد ما نأكده لك.</p></form>
<div class="art" id="ok" hidden style="margin-top:18px"><h2 style="margin-top:0">باقي خطوة وحدة</h2><p>اضغط إرسال داخل الواتساب عشان يوصلنا طلبك. إذا ما فتح معك، افتحه من هنا:</p><a class="bt go" id="wa" target="_blank" rel="noopener">افتح الواتساب</a></div>''',
 '''let day='',tm='';
function chips(id,arr,cb){arr.forEach(([v,a,b])=>{const e=document.createElement('button');e.type='button';e.className='ch';e.setAttribute('aria-pressed','false');e.textContent=a;const s=document.createElement('small');s.textContent=b;e.append(s);e.onclick=()=>{$(id).querySelectorAll('.ch').forEach(x=>x.setAttribute('aria-pressed',x===e));cb(v)};$(id).append(e)})}
const W=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],ds=[];
for(let i=1;i<=8;i++){const t=new Date();t.setDate(t.getDate()+i);if(t.getDay()===5)continue;const s=t.getDate()+'/'+(t.getMonth()+1)+'/'+t.getFullYear();ds.push([W[t.getDay()]+' '+s,i===1?'بكرة':W[t.getDay()],s])}
chips('days',ds,v=>day=v);chips('times',[['الصبح','الصبح','9 إلى 12'],['العصر','العصر','4 إلى 6'],['المغرب','المغرب','6 إلى 8']],v=>tm=v);
if(Q.get('n'))$('no').value=N(Q.get('n')).slice(0,8);
if(Q.get('hood')&&[...$('ho').options].some(o=>o.value===Q.get('hood')))$('ho').value=Q.get('hood');
$('f').onsubmit=e=>{e.preventDefault();let m=N($('mo').value).replace(/^(00)?966/,'').replace(/^0?5/,'05');const nm=$('na').value.trim();
const bad=(c,t,x)=>{if(c){$('er').textContent=t;if(x){x.classList.add('bad');x.focus()}}return c};['na','mo'].forEach(i=>$(i).classList.remove('bad'));
if(bad(!day,'اختر اليوم')||bad(!tm,'اختر الوقت')||bad(!nm,'اكتب اسمك',$('na'))||bad(!/^05\\d{8}$/.test(m),'رقم الجوال لازم يكون 10 أرقام ويبدأ بـ 05',$('mo')))return;$('er').textContent='';
const u=WA('طلب معاينة\\nاليوم: '+day+'\\nالوقت: '+tm+'\\nالنوع: '+$('ty').value+'\\nالحي: '+($('ho').value||'أي حي')+($('no').value?'\\nرقم العرض: '+N($('no').value):'')+'\\nالاسم: '+nm+'\\nالجوال: '+m);
$('wa').href=u;$('ok').hidden=false;$('ok').scrollIntoView({block:'center'});window.open(u,'_blank','noopener')};''')

# ---------- مقارنة الأحياء ----------
page('compare', 'قارن بين أحياء الخرج — الأسعار والعروض | فرص عقارية',
 'اختر حيين في الخرج وقارن بينهم: عدد العروض، وسيط أسعار الأراضي والفلل، وسعر المتر. تحديث أسبوعي.',
 'قارن بين أحياء الخرج', 'مقارنة', 'اختر حيين، وتشوف الفرق بينهم في العروض والأسعار.',
 f'''<div class="art"><div class="g2"><label class="fl">الحي الأول<select class="in" id="a">{OPT}</select></label><label class="fl">الحي الثاني<select class="in" id="b">{OPT}</select></label></div>
<div id="o" aria-live="polite"></div><p class="nt" id="u"></p><a class="bt go" id="wa" target="_blank" rel="noopener">انصحوني بالأنسب لي</a></div><!--PAIRS--><!--/PAIRS-->''',
 '''const C=[['land','أراضي للبيع'],['villa','فلل للبيع'],['building','عماير للبيع'],['apt_rent','شقق للإيجار'],['floor_rent','أدوار للإيجار']];let M;
$('a').value='مشرف';$('b').value='الصفاء';
function row(t,x,y){const r=document.createElement('tr');[t,x,y].forEach(v=>{const c=document.createElement('td');c.textContent=v;r.append(c)});return r}
function go(){const a=$('a').value,b=$('b').value,t=document.createElement('table');t.className='tb vs';const h=t.createTHead().insertRow();['','حي '+a,'حي '+b].forEach(v=>{const c=document.createElement('th');c.textContent=v;h.append(c)});const B=t.createTBody();
C.forEach(([k,l])=>{const c=M.cats[k];if(!c)return;const g=d=>{const r=(c.districts||{})[d];return{n:(c.listed||{})[d]||(r&&r.n)||0,p:r&&r.n>=3?r.price_med:0,m:r&&r.n>=3?r.ppm_med:0}},x=g(a),y=g(b);if(!x.n&&!y.n)return;
B.append(row(l+' · عدد العروض',x.n||'—',y.n||'—'));if(x.p||y.p)B.append(row(l+' · وسيط السعر',x.p?F(x.p):'—',y.p?F(y.p):'—'));if(x.m||y.m)B.append(row(l+' · سعر المتر',x.m?F(x.m):'—',y.m?F(y.m):'—'))});
$('o').replaceChildren();if(a===b)$('o').textContent='اختر حيين مختلفين.';else if(!B.rows.length)$('o').textContent='ما فيه عروض معلنة كافية في الحيين هالأسبوع. راسلنا ونبحث لك.';else $('o').append(t);
$('wa').href=WA('محتار بين حي '+a+' وحي '+b+' في الخرج، وش تنصحوني؟')}
fetch('/data/market.json').then(r=>r.json()).then(d=>{M=d;$('u').textContent='الأسعار بالريال، وهي أسعار مطلوبة في الإعلانات مو أسعار بيع نهائية. علامة — يعني العروض قليلة وما تكفي نطلع منها رقم. آخر تحديث: '+d.updated.split('-').reverse().map(Number).join('/');$('a').onchange=$('b').onchange=go;go()}).catch(()=>{$('o').textContent='تعذر تحميل الأرقام، حدّث الصفحة.'});''')

# ---------- صفحة العرض (وجهة الباركود) ----------
page('ad', 'تفاصيل العرض | فرص عقارية', 'تفاصيل العرض والمعاينة والتواصل.', 'تفاصيل العرض', 'عرض عقاري', 'اطلب التفاصيل أو احجز معاينتك.',
 f'''<div class="art"><img class="pic" id="im" alt="" hidden><div class="kpis" id="k"></div>
<a class="bt go" id="wa" target="_blank" rel="noopener">أرسل لي تفاصيل العرض</a><a class="bt nv" id="vi">احجز معاينة</a><a class="bt" id="ca" href="/calc/">احسب قسطك</a><p style="margin-top:16px">للاتصال: {PH}</p></div>''',
 '''const n=N(Q.get('n')||'').slice(0,8);$('vi').href='/visit/'+(n?'?n='+n:'');$('wa').href=WA(n?'السلام عليكم، أبي تفاصيل العرض رقم '+n:'السلام عليكم، أبي العروض المتاحة');
if(n){$('h1').textContent='العرض رقم '+n;document.title='العرض رقم '+n+' | فرص عقارية';
fetch('/data/ads.json',{cache:'no-store'}).then(r=>r.json()).then(d=>{const a=(d.items||[]).find(x=>String(x.no)===n);if(!a)return;$('lead').textContent=a.title||'';
if(a.img){$('im').src=a.img;$('im').alt=a.title||'';$('im').hidden=false}if(a.price)$('ca').href='/calc/?p='+a.price;
[[a.price?F(a.price)+' ريال':'','السعر'],[a.area?F(a.area)+' م²':'','المساحة'],[a.hood||'','الحي'],[a.deal||'','نوع العرض']].forEach(([v,l])=>{if(!v)return;const e=document.createElement('div');e.className='kpi';const b=document.createElement('b'),s=document.createElement('span');b.textContent=v;s.textContent=l;e.append(b,s);$('k').append(e)})}).catch(()=>{})}''', index=False)

# ---------- مولّد الباركود ----------
page('qr', 'باركود العروض | فرص عقارية', 'توليد باركود لأي عرض برقمه.', 'باركود العروض', 'للمكتب', 'اكتب رقم العرض، وينزل لك باركود يفتح صفحته. حطه على اللوحة أو الإعلان.',
 '''<div class="g2"><form class="art" onsubmit="return false"><label class="fl">رقم العرض<input class="in" id="n" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="مثل 501"></label>
<p class="nt" id="l">اكتب الرقم أولاً.</p><button class="bt nv" id="d1" type="button" disabled>حمّل البطاقة الجاهزة</button><button class="bt" id="d2" type="button" disabled>حمّل الباركود لحاله</button><a class="bt" id="t" target="_blank" rel="noopener" hidden>جرّب الرابط</a></form>
<div class="art"><canvas id="c" width="1200" height="1500" role="img" aria-label="بطاقة الباركود"></canvas></div></div>''',
 '''const pin=new Image();pin.src='/brand/furas24-icon-transparent.png';
function qr(x,X,Y,S,u){const q=qrcode(0,'H');q.addData(u);q.make();const c=q.getModuleCount(),z=S/(c+8);x.fillStyle='#fff';x.fillRect(X,Y,S,S);x.fillStyle='#0A1C2E';
for(let r=0;r<c;r++)for(let k=0;k<c;k++)if(q.isDark(r,k)){const a=Math.round(X+(k+4)*z),b=Math.round(Y+(r+4)*z);x.fillRect(a,b,Math.round(X+(k+5)*z)-a,Math.round(Y+(r+5)*z)-b)}
if(pin.naturalWidth){const w=S*.13,h=w*pin.naturalHeight/pin.naturalWidth,p=S*.012;x.fillStyle='#fff';x.fillRect(X+(S-w)/2-p,Y+(S-h)/2-p,w+2*p,h+2*p);x.drawImage(pin,X+(S-w)/2,Y+(S-h)/2,w,h)}}
const U=n=>'https://furas24.net/ad/?n='+n;
function card(n){const c=$('c'),x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,1500);g.addColorStop(0,'#0F2A44');g.addColorStop(1,'#0A1C2E');x.fillStyle=g;x.fillRect(0,0,1200,1500);x.strokeStyle='#D3B16E';x.lineWidth=8;x.strokeRect(34,34,1132,1432);
x.direction='rtl';x.textAlign='center';x.fillStyle='#fff';x.font='800 84px Tajawal';x.fillText('امسح وشوف العرض',600,190);x.fillStyle='#D3B16E';x.font='800 72px Tajawal';x.fillText(n?'رقم العرض '+n:'رقم العرض',600,1320);x.fillStyle='#fff';x.font='700 44px Tajawal';x.fillText('فرص عقارية · الخرج',600,1405);
x.fillStyle='#fff';x.fillRect(150,270,900,900);if(n)qr(x,150,270,900,U(n))}
function go(){const n=N($('n').value).slice(0,8);$('n').value=n;$('d1').disabled=$('d2').disabled=!n;$('t').hidden=!n;$('t').href=U(n);$('l').textContent=n?'الباركود يفتح صفحة العرض رقم '+n:'اكتب الرقم أولاً.';card(n)}
function dl(c,f){c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)},'image/png')}
$('d1').onclick=()=>dl($('c'),'furas-qr-card-'+$('n').value+'.png');
$('d2').onclick=()=>{const c=document.createElement('canvas');c.width=c.height=2000;qr(c.getContext('2d'),0,0,2000,U($('n').value));dl(c,'furas-qr-'+$('n').value+'.png')};
if(Q.get('n'))$('n').value=N(Q.get('n'));$('n').oninput=go;pin.onload=go;Promise.all(['800','700'].map(w=>document.fonts.load(w+' 40px Tajawal','فرص 1'))).then(go);go();''', index=False, libs='<script src="/js/qrcode.js"></script>')
print('apps ok')
