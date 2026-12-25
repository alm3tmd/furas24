#!/usr/bin/env python3
"""يولّد صفحات «مواضيع عقار الخرج» من data/market.json ومقالات ثابتة.
الاستخدام: python3 tools/topics.py   (من جذر المستودع)"""
import json, os, re, html, datetime, urllib.parse as U

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = json.load(open(os.path.join(ROOT, 'data/market.json')))
UPD = M['updated']
SITE = 'https://furas24.net'
WA = 'https://wa.me/966502809902?text='
PIN = open(os.path.join(ROOT, 'brand/classic-icon-white.svg')).read().replace(' width="860" height="1060"', '').replace('<svg ', '<svg class="pin" aria-hidden="true" ', 1)
E = html.escape

def f(n):
    return f'{int(round(n)):,}'

def dmy(iso):
    y, m, d = iso.split('-'); return f'{int(d)}/{int(m)}/{y}'

SLUGS = {}
def slug(*parts):
    s = '-'.join(p.strip().replace(' ', '-') for p in parts)
    s = re.sub(r'[^\w\-]', '', s)
    return s

CAT = {
    'land': ('أراضي للبيع', 'أرض', 'أراضي'),
    'villa': ('فلل للبيع', 'فيلا', 'فلل'),
    'building': ('عماير للبيع', 'عمارة', 'عماير'),
    'apt_rent': ('شقق للإيجار', 'شقة', 'شقق'),
    'floor_rent': ('أدوار للإيجار', 'دور', 'أدوار'),
}

pages = []  # dicts: slug,title,desc,kicker,body,date,tag

def wa(t): return WA + U.quote(t)

# ---------- market topics ----------
for cat, (label, one, many) in CAT.items():
    c = M['cats'].get(cat)
    if not c: continue
    rent = cat.endswith('rent')
    listed = sorted(c['listed'].items(), key=lambda x: -x[1])
    listed = [(d, n) for d, n in listed if not d.startswith('منطقة')]
    total = sum(n for _, n in listed)
    rows = ''.join(f'<tr><td><a href="{slug(label, "حي", d)}.html">حي {E(d)}</a></td><td>{n}</td></tr>' if d in c['districts'] and (n >= 5 or c['districts'][d]['n'] >= 3) else f'<tr><td>حي {E(d)}</td><td>{n}</td></tr>' for d, n in listed[:12])
    pm = c.get('price_med')
    lead = f'يرصد هذا الموضوع {many} المعروضة في الخرج حسب الأحياء، ويُحدَّث تلقائياً كل أسبوع من العروض المعلنة. آخر تحديث: {dmy(UPD)}.'
    stats = ''
    if pm:
        stats += f'<div class="kpi"><b>{f(pm)}</b><span>ريال {"سنوياً" if rent else ""} · وسيط الأسعار المطلوبة</span></div>'
    if c.get('ppm_med'):
        stats += f'<div class="kpi"><b>{f(c["ppm_med"])}</b><span>ريال للمتر · وسيط سعر المتر</span></div>'
    stats += f'<div class="kpi"><b>{total}</b><span>عرض في أكثر الأحياء نشاطاً</span></div>'
    body = f'''<p class="lead">{lead}</p><div class="kpis">{stats}</div>
<h2>أكثر الأحياء عروضاً</h2><table class="tb"><thead><tr><th>الحي</th><th>عدد العروض</th></tr></thead><tbody>{rows}</tbody></table>
<h2>كيف تقرأ هذه الأرقام؟</h2><p>الأرقام هنا أسعار <b>مطلوبة</b> في الإعلانات وليست أسعار بيع نهائية، والسعر الفعلي يتحدد بعد المعاينة والتفاوض وحسب الواجهة وعرض الشارع وقرب الخدمات. استخدمها كبداية للمقارنة، وراسلنا نعطيك تقدير أدق للعقار اللي في بالك.</p>
<a class="cta" href="{wa(f"أبي عروض {label} في الخرج")}" target="_blank" rel="noopener">اطلب عروض {label} على الواتساب</a>'''
    TT={'land':f'أراضي للبيع في الخرج وأسعار الأراضي {UPD[:4]}','building':f'عمائر للبيع في الخرج — عماير سكنية وتجارية {UPD[:4]}','villa':f'فلل للبيع في الخرج — الأحياء والأسعار {UPD[:4]}','apt_rent':f'شقق للإيجار في الخرج — عوائل وشهري وسنوي {UPD[:4]}','floor_rent':f'أدوار للإيجار في الخرج — الأحياء والأسعار {UPD[:4]}'}
    pages.append(dict(slug=slug(label, 'في-الخرج'), title=TT.get(cat, f'{label} في الخرج — الأحياء والأسعار {UPD[:4]}'), h1=f'{label} في الخرج', desc=f'{label} في الخرج: أكثر الأحياء عروضاً ووسيط الأسعار المطلوبة، تحديث أسبوعي من فرص عقارية.', kicker='مؤشر السوق', body=body, tag=many))
    # district pages
    for d, rec in sorted(c['districts'].items(), key=lambda x: -x[1]['n']):
        cnt = c['listed'].get(d, rec['n'])
        if not (cnt >= 5 or rec['n'] >= 3): continue
        k = ''
        if rec['n'] >= 3:
            k += f'<div class="kpi"><b>{f(rec["price_med"])}</b><span>ريال {"سنوياً" if rent else ""} · الوسيط</span></div>'
            k += f'<div class="kpi"><b><bdi dir="ltr">{f(rec["price_min"])} – {f(rec["price_max"])}</bdi></b><span>نطاق الأسعار المطلوبة</span></div>'
        if rec.get('ppm_med') and rec['n'] >= 3:
            k += f'<div class="kpi"><b>{f(rec["ppm_med"])}</b><span>ريال للمتر · الوسيط</span></div>'
        if rec.get('area_med'):
            k += f'<div class="kpi"><b>{f(rec["area_med"])} م²</b><span>المساحة الشائعة</span></div>'
        k += f'<div class="kpi"><b>{cnt}</b><span>عرض معلن في الحي</span></div>'
        note = '' if rec['n'] >= 3 else '<p class="muted">العروض في هذا الحي قليلة هالأسبوع، فما نعرض متوسط سعر حتى ما يكون مضلل.</p>'
        body = f'''<p class="lead">نظرة سريعة على {many} المعروضة في حي {E(d)} بالخرج، من العروض المعلنة هالأسبوع. آخر تحديث: {dmy(UPD)}.</p><div class="kpis">{k}</div>{note}
<h2>قبل ما تقرر في حي {E(d)}</h2><ul><li>قارن عرضين أو ثلاثة في نفس الحي قبل ما تفاوض.</li><li>انتبه لعرض الشارع والواجهة وقرب المسجد والمدارس، تفرق كثير في السعر.</li><li>اطلب الصك ورخصة الإعلان من المعلن، وتأكد إن العرض متاح فعلاً.</li></ul>
<a class="cta" href="{wa(f"أبي عروض {label} في حي {d} بالخرج")}" target="_blank" rel="noopener">اطلب {many} حي {E(d)} على الواتساب</a>'''
        pages.append(dict(slug=slug(label, 'حي', d), title=f'{label} في حي {d} بالخرج — الأسعار والعروض', h1=f'{label} في حي {d} بالخرج', desc=f'{label} في حي {d} بالخرج: عدد العروض والأسعار المطلوبة والمساحات الشائعة، تحديث أسبوعي.', kicker=f'حي {d}', body=body, tag=many))

# ---------- evergreen articles ----------
ART = [
 ('كيف-تختار-أرض-سكنية-في-الخرج', 'كيف تختار أرض سكنية في الخرج؟', 'دليل', '7 نقاط تفرّق بين أرض ممتازة وأرض تندم عليها في الخرج.',
  '<p class="lead">اختيار الأرض أهم قرار في بيتك. هذي أهم النقاط اللي نشوفها في الميدان بالخرج.</p><ol><li><b>الحي ونموه:</b> الأحياء اللي فيها حركة بناء وخدمات قائمة تحافظ على قيمتها.</li><li><b>عرض الشارع:</b> شارع 15 إلى 20 متر أريح للسكن من الشوارع الضيقة.</li><li><b>الواجهة:</b> الشمالية والشرقية مطلوبة أكثر عند كثير من الناس.</li><li><b>القرب من الخدمات:</b> مسجد ومدرسة وسوق قريب.</li><li><b>المخطط والصك:</b> تأكد إن المخطط معتمد والصك سليم.</li><li><b>الخدمات الأساسية:</b> كهرباء وماء وصرف صحي.</li><li><b>السعر مقارنة بالحي:</b> شوف مواضيع الأسعار عندنا قبل التفاوض.</li></ol>'),
 ('خطوات-شراء-عقار-والإفراغ', 'خطوات شراء العقار والإفراغ خطوة بخطوة', 'دليل', 'من أول معاينة إلى نقل الملكية: كيف تشتري عقارك بدون مفاجآت.',
  '<p class="lead">الشراء الصحيح يحميك من مشاكل كثيرة. هذي الخطوات بالترتيب.</p><ol><li>حدد ميزانيتك وطريقة الدفع (كاش أو تمويل).</li><li>عاين العقار وتأكد من المساحة والحدود على الطبيعة.</li><li>اطلب صورة الصك وتأكد من سلامته وخلوه من الرهن.</li><li>اتفق على السعر والسعي كتابياً.</li><li>رتّب موعد الإفراغ ونقل الملكية بالطرق الرسمية.</li><li>استلم وانقل العدادات باسمك.</li></ol><p>نمشي معك في كل خطوة لين تستلم.</p>'),
 ('حسبة-عائد-العمارة-الاستثمارية', 'كيف تحسب عائد العمارة الاستثمارية؟', 'استثمار', 'طريقة بسيطة تعرف فيها هل العمارة تستاهل سعرها أو لا.',
  '<p class="lead">قبل ما تشتري عمارة بدخل، احسب العائد بنفسك.</p><ol><li><b>الدخل السنوي:</b> مجموع إيجارات الشقق والمحلات في السنة.</li><li><b>المصاريف:</b> صيانة وتشغيل وفترات الشغور.</li><li><b>صافي الدخل</b> = الدخل − المصاريف.</li><li><b>العائد %</b> = صافي الدخل ÷ سعر العمارة × 100.</li></ol><p>مثال: عمارة بمليون ريال، صافي دخلها 80 ألف بالسنة، عائدها 8%. ونسوي لك حسبة مفصلة مجاناً قبل ما تقرر.</p>'),
 ('الفرق-بين-الأرض-السكنية-والتجارية', 'الفرق بين الأرض السكنية والتجارية', 'دليل', 'وش يفرق في السعر والاستخدام والاستثمار؟',
  '<p class="lead">نوع الأرض يحدد وش تقدر تبني عليها وكم تستاهل.</p><ul><li><b>السكنية:</b> للفلل والدبلكسات، وأسعارها أقل بشكل عام.</li><li><b>التجارية:</b> على الشوارع الرئيسية، تسمح بمحلات ومعارض، وسعر المتر فيها أعلى.</li><li><b>السكني التجاري:</b> يجمع الاستخدامين، ومطلوب للاستثمار.</li></ul><p>تأكد من نوع الاستخدام في الصك أو المخطط قبل الشراء.</p>'),
 ('نصائح-قبل-استئجار-شقة-في-الخرج', 'نصائح قبل ما تستأجر شقة في الخرج', 'إيجار', 'أشياء تفحصها قبل توقيع عقد الإيجار.',
  '<p class="lead">الإيجار التزام سنة أو أكثر، فخذ وقتك.</p><ul><li>اسأل عن العقد الموثق والدفعات.</li><li>افحص التكييف والماء والكهرباء.</li><li>اسأل عن المواقف والمصعد إن وجد.</li><li>تأكد من العدادات: مستقلة أو مشتركة.</li><li>قارن السعر مع موضوع إيجار الشقق عندنا.</li></ul>'),
 ('ليش-الخرج-للاستثمار-العقاري', 'ليش الخرج خيار قوي للاستثمار العقاري؟', 'استثمار', 'قرب الرياض والنمو والأسعار المعقولة.',
  '<p class="lead">الخرج من أسرع مدن منطقة الرياض نمواً.</p><ul><li>قريبة من الرياض وتخدم اللي يدورون سكن أهدأ بسعر أقل.</li><li>أسعار الأراضي فيها أقل من الرياض بفارق واضح.</li><li>حركة بناء ومخططات جديدة مستمرة.</li><li>طلب على الإيجار من الموظفين والعائلات.</li></ul><p>تبي تبدأ؟ راسلنا ونرسل لك الفرص المناسبة لميزانيتك.</p>'),
 ('كيف-تبيع-أرضك-بأفضل-سعر', 'كيف تبيع أرضك أو عقارك بأفضل سعر؟', 'للملاك', 'تسعير صحيح وتسويق مرتب يختصر عليك الوقت.',
  '<p class="lead">البيع السريع بسعر ممتاز يبدأ من التسعير الصح.</p><ol><li>قارن سعرك مع عروض نفس الحي.</li><li>جهّز الصك والكروكي.</li><li>صوّر العقار بصور واضحة وقت النهار.</li><li>اعرضه مع جهة مرخصة تسوّقه للمشتري الجاد.</li></ol>'),
 ('أسئلة-شائعة-عن-السعي-والعمولة', 'السعي في العقار: كم ومتى يُدفع؟', 'دليل', 'كل اللي تحتاج تعرفه عن عمولة الوساطة العقارية.',
  '<p class="lead">السعي حق للوسيط مقابل جهده، ويُتفق عليه كتابياً قبل الصفقة.</p><ul><li>يُدفع عادة عند إتمام البيع والإفراغ.</li><li>اتفق على النسبة ومن يدفعها قبل أي خطوة.</li><li>تعامل مع وسيط مرخص من الهيئة العامة للعقار.</li></ul>'),
 ('دبلكس-للبيع-في-الخرج', 'دبلكس للبيع في الخرج: دليل الشراء', 'دليل', 'وش تفحص قبل ما تشتري دبلكس في الخرج، وأي الأحياء يكثر فيها الطلب.',
  '<p class="lead">الدبلكس من أكثر ما يدور عليه الناس في الخرج، لأنه أقل من سعر الفيلا المستقلة ويعطي مساحة مناسبة للعائلة.</p><h2>قبل ما تشتري دبلكس</h2><ol><li><b>الصك والرخصة:</b> تأكد أن الدبلكس مفرز بصك مستقل، وأن البناء مطابق للرخصة.</li><li><b>الجار المشترك:</b> اسأل عن الجدار المشترك والخزانات والسطح، وش لك ووش لجارك.</li><li><b>جودة التنفيذ:</b> افحص العزل والتشققات والسباكة والكهرباء، ويفضّل فاحص معتمد.</li><li><b>الضمانات:</b> اطلب ضمانات الهيكل والعزل والأدوات من المطور.</li><li><b>الحي:</b> قارن الدبلكس بأسعار <a href="فلل-للبيع-في-الخرج.html">فلل الخرج</a> ونفس الحي قبل ما تقرر.</li></ol><h2>وين يكثر الطلب؟</h2><p>الأحياء الجديدة اللي فيها حركة بناء وخدمات قريبة يكثر فيها الدبلكس، وتقدر تشوف <a href="./#hoods">دليل كل حي</a> بعروضه وأسعاره.</p>'),
 ('مزارع-واستراحات-للبيع-في-الخرج', 'مزارع واستراحات للبيع في الخرج', 'دليل', 'وش تنتبه له في شراء مزرعة أو استراحة بالخرج: الصك والماء والطريق.',
  '<p class="lead">الخرج معروفة بمزارعها واستراحاتها، والطلب عليها عالي من أهل الخرج والرياض.</p><h2>قبل ما تشتري مزرعة أو استراحة</h2><ol><li><b>الصك ونوع الأرض:</b> زراعي أو سكني أو استراحة، لأن هذا يحدد وش تقدر تبني وتستخدم.</li><li><b>الماء:</b> اسأل عن البئر وعمقه وترخيصه وجودة الماء.</li><li><b>الكهرباء والطريق:</b> قرب الخط المسفلت وتوفر عداد الكهرباء يرفع القيمة.</li><li><b>المساحة والحدود:</b> طابق المساحة على الكروكي والطبيعة.</li><li><b>الاستخدام:</b> للسكن والراحة أو للاستثمار والتأجير، لأن كل واحد له مواصفات.</li></ol><p>تبي نعرض عليك المتوفر؟ تواصل معنا ونرسل لك العروض المتاحة فعلاً.</p>'),
 ('كيف-تختار-مكتب-عقار-في-الخرج', 'كيف تختار أفضل مكتب عقار في الخرج؟', 'دليل', 'علامات المكتب العقاري الموثوق: رخصة فال، الشفافية، والتقييمات.',
  '<p class="lead">المكتب العقاري الصح يختصر عليك وقت ومال، والغلط يكلفك. هذي علامات المكتب الموثوق في الخرج.</p><ol><li><b>رخصة فال:</b> الوسيط لازم يكون مرخص من الهيئة العامة للعقار، واطلب رقم الرخصة.</li><li><b>عقد وساطة مكتوب:</b> السعي والمسؤوليات تُكتب قبل أي خطوة. اقرأ <a href="أسئلة-شائعة-عن-السعي-والعمولة.html">السعي في العقار</a>.</li><li><b>عروض حقيقية:</b> المكتب الجاد يرسل لك عرض متاح وتقدر تعاينه.</li><li><b>معرفة الأحياء:</b> اسأله عن أسعار الحي اللي تبيه، وقارن مع <a href="./">مؤشرات الأسعار</a> عندنا.</li><li><b>التقييمات:</b> شوف تقييمات المكتب في خرائط قوقل وعددها.</li></ol>'),
]
for s, t, kick, desc, body in ART:
    pages.append(dict(slug=s, title=t + ' | فرص عقارية', h1=t, desc=desc, kicker=kick, body=body + f'<a class="cta" href="{wa("عندي سؤال عن: " + t)}" target="_blank" rel="noopener">اسألنا على الواتساب</a>', tag=kick))

# ---------- district hubs: كل أحياء الخرج ----------
ALL_D = ['مشرف','اليرموك','الصناعية الجديدة','الراشدية','العالية','الخالدية','الفيصلية','الصفاء','النهضة','الأندلس','السلام','العزيزية','الزاهر','العيون','القطار','الرفيعة','الهدا','الجامعة','الورود','الخزامى','السليمانية','الناصفة','الريان','الرفاع','العدامة','اليمامة','السهباء','الصفوة','البرج','جوهرة البرج','السعادة','المصيف','الثقافة','السحاب','النزهة','البركة','الدانة','فرزان','الروضة','البدع','غرناطة','الروابي','المنصورة','الحمراء','حطين','مقبولة','المحمدية','المنتزه','اللؤلؤة','السلمية','المنيفية','الوسيطاء','الهياثم','الحزامي','طويق','الواحة','الملقا','النخيل','العقيق','الريحان','غياضة','مشرفة','العاصمية']
_seen = set(); ALL_D = [d for d in ALL_D if not (d in _seen or _seen.add(d))]
for d in ALL_D:
    rows = ''; links = []
    for cat, (label, one, many) in CAT.items():
        c = M['cats'].get(cat) or {}
        rec = (c.get('districts') or {}).get(d)
        cnt = (c.get('listed') or {}).get(d) or (rec or {}).get('n')
        if cnt:
            med = f(rec['price_med']) + ' ريال' if rec and rec['n'] >= 3 else '—'
            rows += f'<tr><td>{label}</td><td>{cnt}</td><td>{med}</td></tr>'
        sl = slug(label, 'حي', d)
        if any(p['slug'] == sl for p in pages): links.append((sl, f'{label} في حي {d}'))
    if rows:
        data_html = (f'<h2>العروض المعلنة في حي {E(d)} هالأسبوع</h2><table class="tb"><thead><tr><th>النوع</th><th>عدد العروض</th><th>وسيط السعر</th></tr></thead><tbody>{rows}</tbody></table>'
                     '<p class="muted">الأسعار مطلوبة في الإعلانات وليست أسعار بيع نهائية.</p>')
    else:
        data_html = f'<p class="muted">ما رصدنا عروض معلنة كافية في حي {E(d)} هالأسبوع. راسلنا ونبحث لك مباشرة عن المتاح فيه.</p>'
    lk = ''.join(f'<li><a href="{s}.html">{E(t)}</a></li>' for s, t in links)
    lk_html = ('<h2>مواضيع الحي</h2><ul>' + lk + '</ul>') if lk else ''
    body = (f'<p class="lead">حي {E(d)} من أحياء محافظة الخرج. هنا ملخص سوق العقار فيه من العروض المعلنة، ويتحدث تلقائياً كل أسبوع.</p>{data_html}{lk_html}'
            f'<h2>تبي تشتري أو تستأجر في حي {E(d)}؟</h2><ul><li>قل لنا النوع والمساحة والميزانية، ونرسل لك المتاح في الحي.</li><li>عندك عقار في حي {E(d)} تبي تبيعه أو تأجره؟ نسوّقه لك بهوية احترافية.</li></ul>'
            f'<a class="cta" href="{wa("أبي عقار في حي " + d + " بالخرج")}" target="_blank" rel="noopener">اطلب عروض حي {E(d)} على الواتساب</a>')
    pages.append(dict(slug=slug('حي', d, 'الخرج'), title=f'حي {d} بالخرج — دليل العقار والأسعار', h1=f'حي {d} بالخرج: دليل العقار', desc=f'دليل العقار في حي {d} بالخرج: عدد العروض ووسيط الأسعار للأراضي والفلل والعماير والإيجار، تحديث أسبوعي.', kicker='دليل الأحياء', body=body, tag='أحياء'))

# ---------- مقارنات الأحياء (قائمة ثابتة حتى ما تتغير الروابط) ----------
PAIRS = [('مشرف','الصفاء'),('مشرف','اليرموك'),('مشرف','النهضة'),('مشرف','السلام'),('مشرف','الفيصلية'),('مشرف','العيون'),('الصفاء','الفيصلية'),('الصفاء','اليرموك'),('الفيصلية','الورود'),('العيون','القطار')]
for a, b in PAIRS:
    rows = ''; say = []
    for cat, (label, one, many) in CAT.items():
        c = M['cats'].get(cat) or {}
        def g(d):
            r = (c.get('districts') or {}).get(d) or {}
            ok = r.get('n', 0) >= 3
            return (c.get('listed') or {}).get(d) or r.get('n', 0), r.get('price_med') if ok else None, r.get('ppm_med') if ok else None
        x, y = g(a), g(b)
        if not (x[0] or y[0]): continue
        s = lambda v: f(v) if v else '—'
        rows += f'<tr><td>{label} · عدد العروض</td><td>{s(x[0])}</td><td>{s(y[0])}</td></tr>'
        if x[1] or y[1]: rows += f'<tr><td>{label} · وسيط السعر</td><td>{s(x[1])}</td><td>{s(y[1])}</td></tr>'
        if x[2] or y[2]: rows += f'<tr><td>{label} · سعر المتر</td><td>{s(x[2])}</td><td>{s(y[2])}</td></tr>'
        i = 2 if x[2] and y[2] else 1
        if x[i] and y[i] and x[i] != y[i]:
            lo, hi = (a, b) if x[i] < y[i] else (b, a)
            say.append(f'<li>{label}: {"سعر المتر" if i == 2 else "السعر المطلوب"} في حي {lo} أقل من حي {hi} بحوالي {round(abs(x[i]-y[i])/max(x[i],y[i])*100)}%.</li>')
    if not say: say = ['<li>العروض هالأسبوع ما تكفي نحكم بينهم بالسعر، فالمعاينة هي الفيصل.</li>']
    body = (f'<p class="lead">محتار بين حي {E(a)} وحي {E(b)}؟ هذي أرقام الحيين جنب بعض من العروض المعلنة، وتتحدث كل أسبوع.</p>'
            f'<table class="tb"><thead><tr><th></th><th>حي {E(a)}</th><th>حي {E(b)}</th></tr></thead><tbody>{rows}</tbody></table>'
            '<p class="muted">الأسعار بالريال، وهي أسعار مطلوبة في الإعلانات مو أسعار بيع نهائية. علامة — يعني العروض قليلة وما تكفي نطلع منها رقم.</p>'
            f'<h2>وش تقول الأرقام؟</h2><ul>{"".join(say)}</ul>'
            f'<h2>كمّل قراءتك</h2><ul><li><a href="{slug("حي", a, "الخرج")}.html">دليل حي {E(a)}</a></li><li><a href="{slug("حي", b, "الخرج")}.html">دليل حي {E(b)}</a></li><li><a href="/compare/">قارن بين أي حيين ثانيين</a></li></ul>'
            f'<a class="cta" href="{wa(f"محتار بين حي {a} وحي {b} في الخرج، وش تنصحوني؟")}" target="_blank" rel="noopener">انصحوني بالأنسب لي</a>')
    pages.append(dict(slug=slug('حي', a, 'أو', 'حي', b, 'الخرج'), title=f'حي {a} أو حي {b} في الخرج؟ مقارنة الأسعار والعروض', h1=f'حي {a} أو حي {b} في الخرج؟', desc=f'مقارنة بين حي {a} وحي {b} في الخرج: عدد العروض ووسيط الأسعار وسعر المتر، تحديث أسبوعي.', kicker='مقارنة أحياء', body=body, tag='مقارنة'))

# ---------- render ----------
CSS = open(os.path.join(ROOT, 'tools/topics.css')).read()
def card(p):
    return f'<a class="tc" href="{"/topics/" + p["slug"] + ".html"}"><em>{E(p["kicker"])}</em><b>{E(p["h1"])}</b><small>{E(p["desc"])}</small></a>'

def shell(title, desc, canon, inner, ld):
    return f'''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{canon}">
<meta property="og:type" content="article"><meta property="og:locale" content="ar_SA"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{canon}"><meta property="og:image" content="{SITE}/brand/og.jpg">
<meta name="theme-color" content="#0F2A44"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<style>{CSS}</style></head><body>
<header class="th"><a class="brand" href="/">{PIN}<span><b>فرص عقارية</b><small>الخرج بعيون عقارية 24</small></span></a><nav><a href="/">الرئيسية</a><a href="/topics/">كل المواضيع</a><a href="/calc/">حاسبة التمويل</a><a href="/visit/">احجز معاينة</a><a href="/compare/">قارن الأحياء</a><a class="wa" href="https://wa.me/966502809902" target="_blank" rel="noopener">واتساب</a></nav></header>
{inner}
<script src="/t.js" defer></script>
<footer class="tf">جميع الحقوق محفوظة © {UPD[:4]} · <a href="/">فرص عقارية</a> · الخرج</footer><script src="/sanad.js" defer></script></body></html>'''

os.makedirs(os.path.join(ROOT, 'topics'), exist_ok=True)
for fn in os.listdir(os.path.join(ROOT, 'topics')):
    if fn.endswith('.html'): os.remove(os.path.join(ROOT, 'topics', fn))
for i, p in enumerate(pages):
    canon = f'{SITE}/topics/{U.quote(p["slug"])}.html'
    rel = [q for q in pages if q is not p and q['tag'] == p['tag']][:4] + [q for q in pages if q['tag'] in ('دليل', 'استثمار')][:2]
    rel = [r for r in rel if r is not p][:6]
    ld = [{"@context": "https://schema.org", "@type": "Article", "headline": p['h1'], "description": p['desc'], "dateModified": UPD, "inLanguage": "ar",
           "author": {"@type": "Organization", "name": "فرص عقارية"}, "publisher": {"@type": "Organization", "name": "فرص عقارية", "logo": {"@type": "ImageObject", "url": SITE + "/favicon.svg"}}, "mainEntityOfPage": canon},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
              {"@type": "ListItem", "position": 1, "name": "الرئيسية", "item": SITE + "/"},
              {"@type": "ListItem", "position": 2, "name": "مواضيع عقار الخرج", "item": SITE + "/topics/"},
              {"@type": "ListItem", "position": 3, "name": p['h1'], "item": canon}]}]
    inner = f'''<main class="tm"><nav class="bc"><a href="/">الرئيسية</a> ‹ <a href="/topics/">مواضيع عقار الخرج</a> ‹ <span>{E(p["h1"])}</span></nav>
<article class="art"><em class="k">{E(p["kicker"])}</em><h1>{E(p["h1"])}</h1><p class="dt">آخر تحديث: {dmy(UPD)}</p>{p["body"]}</article>
<section class="more"><h2>مواضيع ذات صلة</h2><div class="tg">{"".join(card(r) for r in rel)}</div></section></main>'''
    open(os.path.join(ROOT, 'topics', p['slug'] + '.html'), 'w').write(shell(p['title'], p['desc'], canon, inner, ld))

HUBS = sorted([p for p in pages if p['tag'] == 'أحياء'], key=lambda p: p['h1'])
DZ = [f'<a href="/topics/{p["slug"]}.html">حي {E(p["h1"].split(":")[0][3:])}</a>' for p in HUBS]
idx_inner = f'''<main class="tm"><nav class="bc"><a href="/">الرئيسية</a> ‹ <span>مواضيع عقار الخرج</span></nav>
<div class="art"><em class="k">مواضيع</em><h1>مواضيع عقار الخرج</h1><p class="lead">{len(pages)} موضوع عن أسعار الأراضي والفلل والعماير والإيجارات في أحياء الخرج، مع أدلة الشراء والاستثمار. تتحدث المؤشرات تلقائياً كل أسبوع. آخر تحديث: {dmy(UPD)}.</p></div>
<h2 class="sec">دليل أحياء الخرج ({len(HUBS)} حي)</h2><div class="dz">{"".join(DZ)}</div><h2 class="sec">مؤشرات السوق والأدلة</h2><div class="tg">{"".join(card(p) for p in pages if p["tag"] != "أحياء")}</div></main>'''
ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": "مواضيع عقار الخرج", "url": SITE + "/topics/", "inLanguage": "ar", "dateModified": UPD}
open(os.path.join(ROOT, 'topics', 'index.html'), 'w').write(shell('مواضيع عقار الخرج — أسعار وأحياء وأدلة | فرص عقارية', 'أسعار الأراضي والفلل والعماير والإيجارات في أحياء الخرج، وأدلة الشراء والاستثمار. تحديث أسبوعي.', SITE + '/topics/', idx_inner, ld))

# home cards feed + sitemap
json.dump({'updated': UPD, 'count': len(pages), 'items': [{'slug': p['slug'], 'h1': p['h1'], 'kicker': p['kicker'], 'desc': p['desc']} for p in pages]}, open(os.path.join(ROOT, 'data/topics.json'), 'w'), ensure_ascii=False)
urls = [SITE + '/', SITE + '/offer/', SITE + '/offer/voice/', SITE + '/ads/m3tmd/', SITE + '/calc/', SITE + '/visit/', SITE + '/compare/', SITE + '/topics/'] + [f'{SITE}/topics/{U.quote(p["slug"])}.html' for p in pages]
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{u}</loc><lastmod>{UPD}</lastmod></url>\n' for u in urls) + '</urlset>\n'
open(os.path.join(ROOT, 'sitemap.xml'), 'w').write(sm)
print('pages', len(pages))

# inject 12 cards into home page
over = [p for p in pages if p['kicker'] == 'مؤشر السوق']
dist = [p for p in pages if p['kicker'].startswith('حي ')]
arts = [p for p in pages if p not in over and p not in dist and p['tag'] != 'مقارنة']
pick = (over + dist[:4] + arts[:3])[:12]
cards = '<div class="tgrid">' + ''.join(f'<a class="tcard" href="/topics/{p["slug"]}.html"><em>{E(p["kicker"])}</em><b>{E(p["h1"])}</b><small>{E(p["desc"])}</small></a>' for p in pick) + '</div>'

# ---------- home FAQ (keyword questions, fresh numbers) ----------
def _pm(cat):
    c = M['cats'].get(cat) or {}
    return c.get('price_med')
FQ = [
 ('وش أفضل مكتب عقار في الخرج؟', 'فرص عقارية مكتب عقاري من أهل الخرج، نعرف أحياءها ومخططاتها وأسعارها من الميدان، ونرسل لك العروض المتاحة فعلاً بالموقع والمساحة والسعر. تواصل معنا على الواتساب 0555101212.'),
 ('كم أسعار الأراضي في الخرج؟', (f'وسيط الأسعار المطلوبة لأراضي الخرج في العروض المعلنة حوالي {f(_pm("land"))} ريال' + (f'، ووسيط سعر المتر حوالي {f(M["cats"]["land"]["ppm_med"])} ريال' if M['cats'].get('land',{}).get('ppm_med') else '') + f'، والسعر يختلف كثير حسب الحي والشارع والمساحة. التفاصيل لكل حي في موضوع أراضي للبيع في الخرج، آخر تحديث {dmy(UPD)}.') if _pm('land') else 'تختلف حسب الحي والشارع والمساحة، وتلقى التفاصيل لكل حي في موضوع أراضي للبيع في الخرج.'),
 ('كم سعر الفلل للبيع في الخرج؟', (f'وسيط الأسعار المطلوبة للفلل في الخرج حوالي {f(_pm("villa"))} ريال حسب العروض المعلنة، ويختلف حسب الحي وعمر البناء والمساحة. آخر تحديث {dmy(UPD)}.') if _pm('villa') else 'يختلف حسب الحي وعمر البناء والمساحة.'),
 ('هل عندكم عمائر للبيع في الخرج؟', (f'نعم، نتابع عمائر الخرج السكنية والتجارية، ووسيط الأسعار المطلوبة حوالي {f(_pm("building"))} ريال. ونسوي لك حسبة عائد العمارة قبل ما تقرر.') if _pm('building') else 'نعم، نتابع عمائر الخرج السكنية والتجارية ونسوي لك حسبة العائد قبل ما تقرر.'),
 ('كم إيجار الشقق في الخرج؟', (f'وسيط الإيجار المطلوب للشقق في الخرج حوالي {f(_pm("apt_rent"))} ريال سنوياً، ويختلف حسب الحي والمساحة وعمر العمارة.') if _pm('apt_rent') else 'يختلف حسب الحي والمساحة وعمر العمارة.'),
 ('وش المناطق اللي تغطونها؟', 'نغطي كل أحياء الخرج والمخططات الجديدة حولها، ونخدم عملاء الرياض اللي يدورون عقار في الخرج.'),
 ('أبي أبيع أرضي، كيف أبدأ؟', 'أرسل لنا الموقع والمساحة على الواتساب، ونرجع لك بتسعير مبني على أسعار الحي وخطة تسويق واضحة.'),
 ('هل تساعدوني في حسبة الاستثمار؟', 'نعم، نسوي لك حسبة عائد للعمارة أو الأرض التجارية قبل ما تقرر.'),
]
faq_html = ''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in FQ)
faq_ld = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FQ]}, ensure_ascii=False)
ip = os.path.join(ROOT, 'index.html'); h = open(ip).read()
h = re.sub(r'<!--FAQ-->.*?<!--/FAQ-->', lambda m: '<!--FAQ-->' + faq_html + '<!--/FAQ-->', h, flags=re.S)
h = re.sub(r'<!--FAQLD-->.*?<!--/FAQLD-->', lambda m: '<!--FAQLD--><script type="application/ld+json">' + faq_ld + '</script><!--/FAQLD-->', h, flags=re.S)
h = re.sub(r'<!--TOPICS-->.*?<!--/TOPICS-->', '<!--TOPICS-->' + cards.replace('\\', '\\\\') + '<!--/TOPICS-->', h, flags=re.S)
open(ip, 'w').write(h)
print('home cards', len(pick))

# inject all district hub links into home hoods
hood_links = ''.join(f'<a class="hd" href="/topics/{p["slug"]}.html">حي {E(p["h1"].split(":")[0][3:])}</a>' for p in HUBS)
h = open(ip).read()
h = re.sub(r'<!--HOODS-->.*?<!--/HOODS-->', '<!--HOODS-->' + hood_links + '<!--/HOODS-->', h, flags=re.S)
h = h.replace('اختر الحي، ونرسل لك المتاح فيه الآن.', f'{len(HUBS)} حي في الخرج، لكل حي دليل فيه العروض والأسعار.')
open(ip, 'w').write(h)
print('hoods', len(HUBS))

# صفحات الأدوات + روابط المقارنات
import subprocess, sys
subprocess.run([sys.executable, os.path.join(ROOT, 'tools/apps.py')], check=True)
cp = os.path.join(ROOT, 'compare/index.html'); h = open(cp).read()
cmp_cards = '<h2 class="sec">مقارنات جاهزة</h2><div class="tg">' + ''.join(card(p) for p in pages if p['tag'] == 'مقارنة') + '</div>'
open(cp, 'w').write(re.sub(r'<!--PAIRS-->.*?<!--/PAIRS-->', lambda m: '<!--PAIRS-->' + cmp_cards + '<!--/PAIRS-->', h, flags=re.S))
