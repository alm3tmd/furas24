#!/usr/bin/env python3
"""يولّد صفحات «مواضيع عقار الخرج» من data/market.json ومقالات ثابتة.
الاستخدام: python3 tools/topics.py   (من جذر المستودع)"""
import json, os, re, html, datetime, urllib.parse as U

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = json.load(open(os.path.join(ROOT, 'data/market.json')))
UPD = M['updated']
SITE = 'https://furas24.net'
WA = 'https://wa.me/966555101212?text='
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
    pages.append(dict(slug=slug(label, 'في-الخرج'), title=f'{label} في الخرج — الأحياء والأسعار {UPD[:4]}', h1=f'{label} في الخرج', desc=f'{label} في الخرج: أكثر الأحياء عروضاً ووسيط الأسعار المطلوبة، تحديث أسبوعي من فرص عقارية.', kicker='مؤشر السوق', body=body, tag=many))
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
]
for s, t, kick, desc, body in ART:
    pages.append(dict(slug=s, title=t + ' | فرص عقارية', h1=t, desc=desc, kicker=kick, body=body + f'<a class="cta" href="{wa("عندي سؤال عن: " + t)}" target="_blank" rel="noopener">اسألنا على الواتساب</a>', tag=kick))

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
<header class="th"><a class="brand" href="/">{PIN}<span><b>فرص عقارية</b><small>الخرج بعيون عقارية 24</small></span></a><nav><a href="/">الرئيسية</a><a href="/topics/">كل المواضيع</a><a class="wa" href="https://wa.me/966555101212" target="_blank" rel="noopener">واتساب</a></nav></header>
{inner}
<footer class="tf">جميع الحقوق محفوظة © {UPD[:4]} · <a href="/">فرص عقارية</a> · الخرج</footer></body></html>'''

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

idx_inner = f'''<main class="tm"><nav class="bc"><a href="/">الرئيسية</a> ‹ <span>مواضيع عقار الخرج</span></nav>
<div class="art"><em class="k">مواضيع</em><h1>مواضيع عقار الخرج</h1><p class="lead">{len(pages)} موضوع عن أسعار الأراضي والفلل والعماير والإيجارات في أحياء الخرج، مع أدلة الشراء والاستثمار. تتحدث المؤشرات تلقائياً كل أسبوع. آخر تحديث: {dmy(UPD)}.</p></div>
<div class="tg">{"".join(card(p) for p in pages)}</div></main>'''
ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": "مواضيع عقار الخرج", "url": SITE + "/topics/", "inLanguage": "ar", "dateModified": UPD}
open(os.path.join(ROOT, 'topics', 'index.html'), 'w').write(shell('مواضيع عقار الخرج — أسعار وأحياء وأدلة | فرص عقارية', 'أسعار الأراضي والفلل والعماير والإيجارات في أحياء الخرج، وأدلة الشراء والاستثمار. تحديث أسبوعي.', SITE + '/topics/', idx_inner, ld))

# home cards feed + sitemap
json.dump({'updated': UPD, 'count': len(pages), 'items': [{'slug': p['slug'], 'h1': p['h1'], 'kicker': p['kicker'], 'desc': p['desc']} for p in pages]}, open(os.path.join(ROOT, 'data/topics.json'), 'w'), ensure_ascii=False)
urls = [SITE + '/', SITE + '/topics/'] + [f'{SITE}/topics/{U.quote(p["slug"])}.html' for p in pages]
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{u}</loc><lastmod>{UPD}</lastmod></url>\n' for u in urls) + '</urlset>\n'
open(os.path.join(ROOT, 'sitemap.xml'), 'w').write(sm)
print('pages', len(pages))

# inject 12 cards into home page
over = [p for p in pages if p['kicker'] == 'مؤشر السوق']
dist = [p for p in pages if p['kicker'].startswith('حي ')]
arts = [p for p in pages if p not in over and p not in dist]
pick = (over + dist[:4] + arts[:3])[:12]
cards = '<div class="tgrid">' + ''.join(f'<a class="tcard" href="/topics/{p["slug"]}.html"><em>{E(p["kicker"])}</em><b>{E(p["h1"])}</b><small>{E(p["desc"])}</small></a>' for p in pick) + '</div>'
ip = os.path.join(ROOT, 'index.html'); h = open(ip).read()
h = re.sub(r'<!--TOPICS-->.*?<!--/TOPICS-->', '<!--TOPICS-->' + cards.replace('\\', '\\\\') + '<!--/TOPICS-->', h, flags=re.S)
open(ip, 'w').write(h)
print('home cards', len(pick))
