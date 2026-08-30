# معمارية الموقع الشخصي ثلاثي الأبعاد

**الحالة:** مسودة معمارية قابلة للمراجعة قبل التنفيذ  
**المرجع الحاكم:** `PROJECT_SPEC.md`  
**النطاق:** الإصدار الأول V1  
**لغة التنفيذ المستهدفة:** TypeScript بوضع `strict`  

> هذه الوثيقة تصف حدود النظام وقراراته ومسؤوليات مكوناته. لا تتضمن كود تنفيذ، ولا تعتمد بيانات شخصية أو خدمات مدفوعة لم يعتمدها صاحب المشروع.

---

# 1. الأهداف المعمارية

يجب أن تحقق المعمارية أربعة أهداف حاكمة بالترتيب العملي التالي:

1. **Storytelling:** تحويل المسار المهني إلى تجربة مفهومة ومترابطة، لا إلى Timeline تقليدي.
2. **Performance:** ظهور النص الأساسي سريعاً، وتحميل طبقة 3D لاحقاً دون حجب المحتوى.
3. **SEO & Accessibility:** بقاء المحتوى الحقيقي في HTML وقابليته للفهرسة والاستخدام من دون WebGL أو JavaScript.
4. **Maintainability:** فصل المسؤوليات، وتمكين إدارة المحتوى دون تحويل مشاهد 3D إلى محرر بصري معقد.

أهداف إضافية:

- إدارة المقالات والمشاريع والمحتوى العام من لوحة واحدة لمستخدم إداري واحد.
- نشر المحتوى وتحديثه دون إعادة بناء كامل عبر ISR وOn-demand Revalidation.
- حفظ رسائل التواصل والتحليلات البسيطة في PostgreSQL بحد أدنى من البيانات.
- قابلية نقل الاستضافة وقاعدة البيانات والتخزين والبريد بين مزودين متوافقين.
- إبقاء حدود الثقة واضحة بين المتصفح، خادم Next.js، قاعدة البيانات، ومزودي الخدمات الخارجية.

---

# 2. نطاق V1 وحدوده

## 2.1 داخل V1

- Home بقصة مهنية ذات طبقة 3D مرتبطة بالتمرير.
- صفحات About وExperience وProjects وتفاصيل المشروع.
- Blog: قائمة، مقال، Category، Tag، بحث خادمي، وSEO للمحتوى.
- Admin Login وDashboard وإدارة المقالات والمشاريع والرسائل والوسائط والمحتوى والإعدادات وSEO.
- مستخدم إداري واحد، بلا تسجيل عام وبلا Roles متعددة.
- First-party analytics: page views وunique sessions تقريبية وpath وتاريخ وreferrer اختياري.
- Contact form مع حفظ الرسالة قبل محاولة إشعار البريد.
- Media Library مع Object Storage خارجي وmetadata داخل PostgreSQL.
- Sitemap وrobots وRSS وJSON-LD وmetadata وcanonical وOpen Graph.
- Responsive UI، وReduced Motion، وMobile/low-end fallback للـ 3D.
- اختبارات Unit وIntegration وE2E واختبارات بصرية/أداء أساسية.
- Logging منظم، Error Monitoring، Uptime أساسي، وسياسة نسخ احتياطي.

## 2.2 خارج V1

لا تدخل العناصر التالية في البنية التنفيذية الحالية، ولا تنشأ لها خدمات استباقية:

- تعدد اللغات.
- Newsletter أو Comments.
- Scheduled Posts.
- Advanced analytics أو Marketing tracking.
- Public API.
- Search service خارجي.
- AI-assisted writing.
- Multi-tenant أو public registration أو تعدد المستخدمين والأدوار.
- Microservices أو Kafka أو Kubernetes أو Event Bus.
- محرر مرئي كامل لسلوك مشاهد 3D.
- Resume generator أو Testimonials أو تكامل GitHub.

القاعدة: أي توسع لاحق يضاف خلف interface أو module boundary موجودة، لا عبر تعقيد V1 مسبقاً.

---

# 3. نمط النظام العام

الاختيار هو **Next.js App Router modular monolith** داخل مستودع وتطبيق واحد:

```text
Browser / CDN
      ↓
Next.js App Router
  ├─ Public Server Components + cached HTML
  ├─ Client Islands (3D, forms, editor, charts)
  ├─ Server Actions
  ├─ Route Handlers
  └─ Auth boundary
      ↓
Application Services
      ↓
Repositories + Provider Adapters
  ├─ PostgreSQL عبر Prisma
  ├─ Object Storage
  ├─ Transactional Email
  └─ Error/Log sink
```

## أسباب القرار

- حجم المشروع ووحدة ملكيته لا يبرران microservices.
- App Router يدعم Server Components وmetadata وISR وRoute Handlers ضمن وحدة نشر واحدة.
- Modular monolith يعطي حدوداً منطقية قابلة للاختبار من دون تكلفة شبكة أو تشغيل موزع.
- الخدمات والمستودعات والمحولات تمنع ربط business logic بـ React أو Prisma أو مزود خارجي بعينه.

## قيود القرار

- لا تستورد مكونات UI عميل Prisma أو أسرار البيئة.
- لا تستدعي repositories من Client Components.
- لا يوضع business logic في `page.tsx` أو Server Action؛ دورهما orchestration والتحقق من الهوية والمدخلات ثم استدعاء service.
- الاتصال بين وحدات النظام داخل العملية يكون باستدعاءات TypeScript مباشرة، لا HTTP داخلي.

---

# 4. قرارات التقنية الأساسية

| المجال | القرار | السبب |
|---|---|---|
| Framework | أحدث إصدار Stable ومتوافق من Next.js App Router وقت التنفيذ | Rendering مختلط، SEO، Server Actions، Route Handlers، caching |
| Language | TypeScript strict | تقليل أخطاء الحدود وعقود البيانات |
| UI | React + Tailwind CSS + Custom Design System؛ Radix/shadcn primitives عند الحاجة | سرعة بناء أساس accessible مع هوية غير قالبية |
| Database | PostgreSQL | بيانات علائقية، بحث V1، معاملات موثوقة |
| ORM | Prisma | متوافق مع المرجع ويعطي migrations وqueries parameterized |
| Validation | Zod على حدود الخادم؛ React Hook Form اختيار واجهة النماذج | schema موحد وعدم الثقة بتحقق العميل |
| Editor | TipTap مع تخزين JSON منظم | تقليل مخاطر arbitrary HTML وتمكين rendering مضبوط |
| 3D | Three.js + React Three Fiber + Drei | تكامل React ومكونات مشاهد قابلة للفصل |
| Scroll animation | GSAP + ScrollTrigger | مزامنة camera/scene مع scroll |
| UI motion | Motion للمكونات فقط | عدم خلط مسؤوليات animation |
| Charts | Recharts أو بديل خفيف مكافئ | احتياج Dashboard بسيط فقط |
| Testing | runner متوافق مع المشروع لاختبارات unit/integration + Playwright لـ E2E | تغطية العقود والمسارات الحرجة |

لا يُثبت رقم إصدار في هذه الوثيقة؛ يُسجل الإصدار المستقر المتوافق في lockfile عند بدء التنفيذ.

---

# 5. مصفوفة الصفحات واستراتيجية Rendering

| المسار/القدرة | Rendering | Cache | Auth | ملاحظات |
|---|---|---|---|---|
| `/` | Server-rendered HTML ثابت/مخزن + Client 3D island | ISR + tags | عام | النص والروابط يعملان دون 3D |
| `/about` | Server Component | ISR + tags | عام | محتوى CMS مخزن |
| `/experience` | Server Component | ISR + tags | عام | HTML كامل؛ mapping بصري منفصل |
| `/projects` | SSG/ISR | tags | عام | المشاريع المنشورة فقط |
| `/projects/[slug]` | SSG/ISR | tag لكل مشروع | عام | `notFound` لغير المنشور |
| `/blog` | SSG/ISR للقائمة الافتراضية | tags | عام | البحث/صفحات query ديناميكية حسب المدخل |
| `/blog/[slug]` | SSG/ISR | tag لكل مقال | عام | المقال المنشور فقط |
| `/blog/category/[slug]` | SSG/ISR | category + posts tags | عام | pagination خادمية |
| `/blog/tag/[slug]` | SSG/ISR | tag taxonomy + posts tags | عام | pagination خادمية |
| `/contact` | Static/cached page | tag للمحتوى العام | عام | الإرسال dynamic |
| `/privacy` | Static/cached | tag للمحتوى العام | عام | يشرح analytics وcookies والرسائل |
| `/rss.xml` | Server-generated cached response | posts tag | عام | المنشور فقط |
| `/sitemap.xml` | Server-generated cached metadata | sitemap/content tags | عام | بلا drafts أو admin |
| `/robots.txt` | Static metadata route | طويل | عام | منع `/admin` |
| `/admin/login` | Dynamic | no-store | ضيف فقط | يعاد توجيه الجلسة الصالحة للوحة |
| `/admin/*` | Dynamic Server Components | no-store | Admin | `noindex`, لا CDN cache |
| Contact submission | Route Handler أو Server Action | no-store | عام + abuse controls | write transaction ثم email attempt |
| Analytics beacon | Route Handler | no-store | عام + rate control | request خفيف منفصل |
| Media upload/delete | Route Handler/Server Action | no-store | Admin | تحقق ملف وسياسة صلاحيات |

لا تستخدم القراءة العامة request إلى Content API من المتصفح؛ Server Components تقرأ عبر services وتقدم HTML مخزناً.

---

# 6. الطبقات وقواعد الاعتماد

## 6.1 UI Layer

تشمل الصفحات، layouts، Server Components، Client Components، والنماذج. مسؤولياتها:

- عرض View Models فقط.
- جمع المدخلات وإظهار حالات النجاح والخطأ.
- الحفاظ على HTML semantic وkeyboard navigation.
- عدم احتواء business rules أو database queries.

## 6.2 Actions / Route Handlers

- **Server Actions:** عمليات Admin المتصلة مباشرة بنموذج، مثل حفظ مقال أو تغيير حالة رسالة.
- **Route Handlers:** حدود HTTP التي تحتاج beacon أو upload أو feed أو تكامل خارجي.
- تتحقق من session/CSRF model، وتطبق Zod، وتستدعي service، وتحول الأخطاء إلى نتيجة آمنة.
- لا تنسق معاملات متعددة بنفسها إذا كانت قاعدة العمل تخص domain؛ ذلك مسؤولية service.

## 6.3 Service Layer

وحدات use cases مثل:

- `publishPost`, `updateProject`, `submitContactMessage`, `recordPageView`, `uploadMedia`, `updateSiteContent`.
- تفرض transitions الصحيحة والحالات المسموحة.
- تنسق repository وprovider adapters.
- تطلق revalidation بعد نجاح commit، وتتعامل مع فشلها كخطأ observable قابل لإعادة المحاولة لا كفشل في حفظ المحتوى.

## 6.4 Repository Layer

- واجهة الوصول الدائم للبيانات.
- Prisma implementation داخل الخادم فقط.
- queries متخصصة: public published projections، admin details، analytics aggregates.
- تمنع تسريب نماذج Prisma مباشرة إلى UI، وتحدد transaction boundaries المطلوبة.

## 6.5 Provider Adapters

- `EmailProvider`, `MediaStorageProvider`, وواجهات observability عند الحاجة.
- يستقبل كل adapter إعداداته من environment server-side.
- لا يعرف domain service تفاصيل SDK أو vendor-specific IDs عدا قيمة opaque مثل `storageKey`.

## اتجاه الاعتماد

```text
UI → Actions/Handlers → Services → Repositories/Provider Ports
                                   ↑
                        Prisma/Email/Storage Adapters
```

لا يجوز أن يعتمد service على مكون React، ولا أن يعتمد repository على route أو action.

---

# 7. الوحدات الوظيفية

- **identity/content:** SiteSettings، Hero، Bio، social links، skills، experience النصية.
- **publishing:** Posts، categories، tags، editor document، SEO، reading time، related content.
- **projects:** case studies، حالات النشر، media relations، internal links.
- **contact:** validation، persistence، inbox status، notification state.
- **analytics:** anonymous session، ingestion، retention، aggregation، dashboard queries.
- **media:** metadata، upload/delete، usage awareness، storage adapter.
- **auth:** single-admin bootstrap، sessions، login throttling، route protection.
- **seo:** metadata، canonical، JSON-LD، sitemap، robots، RSS.
- **journey-3d:** scene mapping الثابت، asset loading، quality profiles، scroll orchestration.
- **operations:** logging، monitoring، health/readiness، backup/restore documentation.

تتشارك الوحدات primitives عامة محدودة، لكن لا تنشأ وحدة `utils` تتحول إلى مستودع business logic غير مصنف.

---

# 8. نموذج البيانات والاعتماد بين المحتوى والمشهد

الكيانات الأساسية كما يحدد المرجع:

- `User`: مستخدم Admin واحد.
- `Post`, `Category`, `Tag`, `PostTag`.
- `Project`.
- `ContactMessage`.
- `Media`.
- `AnalyticsEvent`، وإضافة `AnalyticsDaily` فقط عند ثبوت الحاجة للحجم.
- `SiteSettings`.
- `Experience` لإدارة النص والترتيب والتواريخ والإنجازات.

## إضافات معمارية لازمة للعقود

- المحتوى الغني للمقال يخزن **TipTap JSON** مع version/schema معروف، لا HTML غير مقيد.
- `Post.status` و`Project.status` يفصلان draft عن published/archived؛ الاستعلامات العامة لا تقبل status من العميل بل تفرض published داخل repository.
- `ContactMessage` يحتاج حالة إشعار بريد مستقلة عن حالة القراءة، مثل pending/sent/failed مع آخر محاولة؛ الهدف دعم الرصد وإعادة المحاولة دون فقد الرسالة. أسماء الحقول النهائية توثق في `DATABASE.md`.
- `Experience.experienceKey` قيمة ثابتة من القائمة: `education`, `support`, `analysis`, `growth`, `leadership`, `calculator`, `engineering`, `cto`. النص والتواريخ من CMS؛ choreography وassets في الكود.
- Media relation أو usage query تمنع حذف ملف مستخدم، أو تطلب تأكيداً يعرض الاستخدامات قبل الحذف.

## تبعيات المحتوى

- Home يعتمد SiteSettings + ordered Experience + featured Projects + optional latest Posts.
- مشهد 3D يعتمد `experienceKey` وترتيب ثابت متوافق؛ لا يعتمد نصوصاً hard-coded.
- Article يعتمد Post + Category + Tags + Media + SEO fields.
- Sitemap/RSS يعتمد المحتوى المنشور فقط.
- JSON-LD يعتمد حقولاً فعلية؛ لا ينشئ Person properties أو روابط غير معتمدة.

---

# 9. المصادقة لمستخدم واحد

## القرار

استخدام حل Authentication موثوق ومتوافق مع إصدار Next.js، بتهيئة **Credentials لمستخدم موجود مسبقاً فقط**. لا توجد registration endpoints أو invite flow أو password reset عام في V1.

## إنشاء المستخدم الإداري

- ينشأ عبر إجراء bootstrap/seed تشغيلي خارج الواجهة العامة.
- يمنع قيد قاعدة البيانات وجود أكثر من المستخدم الإداري المتوقع، أو تمنع خدمة الإدارة إنشاء مستخدمين إضافيين.
- لا يستخدم `ADMIN_EMAIL` وحده كإثبات هوية؛ التحقق يتطلب password hash قوي وجلسة صالحة.

## الجلسة

- Cookie: `HttpOnly`, `Secure` في production، و`SameSite=Lax` افتراضياً، وpath مناسب، ومدة محدودة.
- تدوير/إبطال الجلسة عند تسجيل الخروج وتغيير السر عند توفر العملية التشغيلية.
- أسرار التوقيع في environment فقط.
- كل `/admin/*` وكل action/handler إداري يعيد التحقق من الجلسة server-side؛ إخفاء رابط Admin ليس حماية.

## حماية الدخول

- Rate limit بحسب مفتاح مشتق قصير الأجل من IP/identifier دون تسجيل IP كامل في logs.
- تأخير/قفل مؤقت تصاعدي ضد brute force.
- رسالة عامة موحدة لا تكشف إن كان البريد صحيحاً.
- تسجيل structured event لمحاولات الفشل دون password أو session token.

## CSRF

- Server Actions المولدة من نفس التطبيق مع فحص origin/host حيث يدعمه الإطار.
- Route Handlers المتغيرة للحالة تقبل methods صحيحة فقط، وتتحقق من session وOrigin، ولا تعتمد على GET للتغيير.
- `SameSite` طبقة إضافية لا بديل عن تحقق الحدود.

---

# 10. استراتيجية Cache وISR وRevalidation

## مبادئ

- صفحات القراءة العامة cached؛ Admin وعمليات الكتابة وbeacons هي `no-store`.
- tags تعبر عن domain dependencies، لا عن أسماء routes فقط.
- يحدث database commit أولاً، ثم revalidation. فشل revalidation لا يعكس transaction ناجحة، بل يسجل ويعرض تحذيراً للإداري مع إمكانية إعادة آمنة.

## قاموس tags

```text
site-settings
experiences
projects
project:{slug}
posts
post:{slug}
categories
category:{slug}
tags
tag:{slug}
media:{id}
sitemap
rss
```

## مصفوفة invalidation

| العملية | Tags التي يعاد التحقق منها |
|---|---|
| نشر/تعديل/أرشفة مقال | `posts`, `post:{oldSlug}`, `post:{newSlug}`, فئات/وسوم قديمة وجديدة، `sitemap`, `rss` |
| تعديل مشروع منشور | `projects`, project slugs القديمة والجديدة، `sitemap` |
| تعديل Hero/Bio/social/default SEO | `site-settings` |
| تعديل Experience | `experiences` والصفحة الرئيسية |
| تعديل Category/Tag | المجموعة والslug القديم والجديد و`posts` عند تغير الروابط |
| استبدال Media مستخدم | tag المورد والكيانات المستهلكة له |

Slug القديم يجب revalidate حتى يتحول إلى 404 أو redirect معتمد، ولا يبقى HTML قديم في CDN. TTL زمني يستخدم شبكة أمان، بينما on-demand tags هي الآلية الرئيسية.

---

# 11. تدفق نشر مقال

```text
Admin Editor
  → Server Action
  → session + origin + Zod validation
  → sanitize/validate TipTap document and embeds allowlist
  → Publishing Service
  → PostgreSQL transaction
  → commit status/timestamps/relations/SEO
  → revalidate domain tags
  → Admin result
  → public request receives regenerated cached HTML
```

قواعد مهمة:

- `publishedAt` يثبت عند أول نشر إلا إذا عدله Admin صراحة وفق سياسة موثقة.
- draft لا يدخل sitemap أو RSS أو استعلامات الجمهور.
- renderer لا ينفذ HTML أو script من الوثيقة.
- video embeds تمر عبر allowlist لمصادر معتمدة وتتحول إلى components محكومة.
- SEO preview تقريبي ولا يدعي تطابقاً مضموناً مع محرك بحث.

---

# 12. تدفق رسائل التواصل: الحفظ قبل البريد

```text
Visitor Form
  → client usability validation
  → server Zod validation
  → honeypot + rate limit
  → Contact Service
  → INSERT ContactMessage (UNREAD + notification pending)
  → COMMIT
  → EmailProvider.send(notification)
      ├─ success: mark notification sent
      └─ failure: mark failed + structured log; keep message visible
  → generic success response after persistence
```

الضمان الحاكم: **لا تعتمد سلامة الرسالة على نجاح البريد.** بعد نجاح الحفظ، فشل البريد لا يحذف الرسالة ولا يعيد إرسال النموذج بطريقة قد تنشئ duplicates بلا ضابط.

- يضاف request id/idempotency token قصير العمر عند الحاجة لمنع التكرار الناتج عن retry.
- البريد مجرد notification، وليس مصدر الحقيقة.
- إعادة محاولة failed notification تكون عملية Admin أو job تشغيلي بسيط إذا اعتمدت البيئة جدولة؛ لا يُدخل message queue في V1.
- لا تظهر تفاصيل مزود البريد أو stack trace للزائر.

---

# 13. Media وEmail Provider Adapters

## MediaStorageProvider

العقد المنطقي:

- upload stream/file بعد validation.
- delete بواسطة `storageKey`.
- توليد/إرجاع URL وmetadata موثوقة.
- إمكانية نقل implementation بين S3-compatible أو R2 أو Cloudinary دون تغيير service/UI.

قواعد upload:

- فحص MIME الحقيقي وامتداد وحجم وأبعاد، لا الثقة باسم الملف.
- allowlist للصور/الوسائط المطلوبة فعلاً.
- أسماء object غير قابلة للتخمين ولا تحتوي مساراً من المستخدم.
- PostgreSQL يخزن URL وstorage key وmetadata وalt؛ binary الكبير خارج DB.
- حذف object وrecord ينسق مع usage check ويعالج partial failure بصورة observable.

## EmailProvider

العقد المنطقي:

- إرسال template معروف إلى عنوان notification معتمد في إعدادات الخادم.
- إرجاع provider message id opaque أو failure مصنف.
- لا يتسرب API key أو SDK إلى client أو domain.

لا تعتمد الوثيقة Resend أو Postmark أو SendGrid أو خدمة مدفوعة بعينها؛ الاختيار تحت «يتطلب اعتماد محمد».

---

# 14. تدفق Analytics بخصوصية

```text
Public page rendered/cached
  → tiny client beacon after navigation
  → POST /api/analytics
  → validate same-site payload + normalize path
  → read/create first-party anonymous session cookie
  → rate/sample/abuse controls
  → Analytics Service
  → INSERT minimal event
  → dashboard aggregate queries
```

## البيانات المسموحة في V1

- anonymous random `sessionId` لا يدل على الهوية.
- normalized path بلا query strings حساسة.
- timestamp خادمي.
- referrer اختياري بعد إزالة التفاصيل غير اللازمة.

## البيانات غير المخزنة دائماً

- IP كامل.
- user-agent خام طويل.
- fingerprint.
- contact identity مرتبطة بجلسة analytics.
- أحداث سلوكية تفصيلية أو advertising identifiers.

Cookie التحليلات first-party وضرورية فقط لهذا القياس المحدود. توثق Privacy Page الغرض والمدة والحقول. retention policy والمسؤولية القانونية يتطلبان اعتماد محمد قبل الإطلاق. عند نمو البيانات، تنشأ `AnalyticsDaily` بعملية aggregation/retention، لا بإضافة منصة analytics معقدة تلقائياً.

---

# 15. 3D كـ Client Island وProgressive Enhancement

## البنية

- الصفحة الرئيسية Server Component تنتج كل Chapters كنص HTML semantic وترتيب وروابط حقيقية.
- `Journey3DIsland` Client Component يحمل بـ dynamic import بعد ظهور المحتوى الأساسي/اقتراب viewport.
- Canvas طبقة presentation غير مالكة للمحتوى ولا تمنع click/keyboard على الطبقة النصية.
- scroll progress يوحد مصدر progress، بينما المشهد يستهلكه بصرياً ولا يتحكم في إمكانية قراءة الأقسام.

## مستويات التجربة

1. **Desktop capable:** مشهد كامل مضبوط الجودة.
2. **Mobile capable:** camera أبسط، particles/lights/models أقل، DPR محدود.
3. **Low-end أو WebGL failure:** صورة ثابتة محسنة أو فيديو خفيف مع poster بحسب الاعتماد النهائي.
4. **Reduced motion:** بلا fly-through؛ chapters مباشرة وvisual ثابت.
5. **JavaScript disabled:** المحتوى والنقل والمشاريع والمدونة والتواصل الأساسي تبقى مفهومة؛ النموذج يتطلب قدرة خادمية متوافقة مع progressive form submission عند التنفيذ.

## الأداء

- GLB/GLTF مضغوط بـ Meshopt أو Draco حسب نتيجة القياس؛ KTX2 عند فائدة مثبتة.
- preload للأصول الأولى الضرورية فقط.
- reuse materials وinstancing وLOD عند الحاجة.
- تجنب post-processing والظلال الثقيلة افتراضياً.
- pause/reduce render عندما تكون الجزيرة خارج viewport.
- Hero text وCTA لا ينتظران shader أو model.

Scene mapping ثابت في الكود عبر `experienceKey`؛ Admin يغير النص والترتيب المسموح، لا choreography أو shaders.

---

# 16. SEO وإتاحة المحتوى

- metadata وcanonical وOpen Graph مشتقة server-side من محتوى منشور وإعدادات معتمدة.
- JSON-LD: `Person` و`WebSite` و`BlogPosting/Article` و`BreadcrumbList` فقط عند وجود البيانات الفعلية.
- لا تُنشأ روابط social فارغة، ولا حقول شخصية غير معتمدة.
- صفحة المقال تحتوي H1 واحداً، headings سليمة، alt/captions، published/updated date، TOC عند طول مناسب، related links.
- Shiki أو server-side highlighter مكافئ يمنع تحميل runtime ثقيل لمجرد code coloring.
- sitemap يستبعد drafts وarchived وadmin؛ robots يمنع فهرسة admin، وكل admin layout يعلن `noindex` أيضاً.
- Search V1 خادمي فوق PostgreSQL لحقول title/excerpt/content المهيأة للبحث؛ الانتقال إلى خدمة بحث خارجية مؤجل حتى يثبت الحجم الحاجة.
- الفشل في Canvas أو عدم تشغيل JS لا يخفي أي claim أو تاريخ أو CTA جوهري.

---

# 17. حدود الأمان

## حدود الثقة

1. **Browser → Next.js:** كل المدخلات غير موثوقة، حتى إن تحققت في العميل.
2. **Public routes → domain:** صلاحيات قراءة منشور فقط؛ لا قبول filters توسع الرؤية إلى drafts.
3. **Admin routes → domain:** session مطلوبة في كل طلب متغير للحالة.
4. **Next.js → PostgreSQL:** credentials server-only، شبكة خاصة إن أمكن، أقل صلاحيات لازمة.
5. **Next.js → providers:** مفاتيح server-only، timeouts، أخطاء مصنفة، وعدم تسجيل payloads الحساسة.
6. **Rich content → renderer:** document وembeds يمران schema/allowlist ولا ينفذان arbitrary scripts.
7. **Uploads → storage/public CDN:** validation قبل الرفع، headers آمنة، وعدم تقديم ملفات executable كصفحة موثوقة.

## ضوابط إلزامية

- Environment schema validation عند بدء التشغيل.
- Secure headers وCSP مصممة لتسمح فقط بالمصادر المطلوبة فعلياً، خصوصاً images/media/embeds.
- escaping افتراضي وsanitization server-side عند أي تحويل إلى HTML.
- Prisma parameterized queries؛ يمنع raw SQL غير المقيد.
- rate limits منفصلة لـ login/contact/analytics/upload.
- generic public errors وcorrelation id داخلي.
- limits لحجم body والملف وعدد الحقول وطول النصوص.
- لا secrets في `NEXT_PUBLIC_*` باستثناء القيم العامة فعلاً مثل site URL.
- فصل production/staging secrets وقواعد البيانات والبuckets.
- dependency/security review قبل الإنتاج.

---

# 18. معالجة الأخطاء والاتساق

- `not-found` للمقال/المشروع غير الموجود أو غير المنشور.
- error boundaries تفصل public shell و3D island وadmin feature areas.
- فشل 3D يتحول fallback بصرياً ولا يفشل الصفحة.
- فشل قاعدة البيانات في write يعيد فشلاً واضحاً ولا يرسل email/revalidation كأن الحفظ نجح.
- فشل البريد بعد الحفظ يسجل حالة failed ولا يفقد الرسالة.
- فشل revalidation بعد commit يسجل warning ويتيح إعادة المحاولة؛ البيانات تظل مصدر الحقيقة.
- upload partial failures تعوض: إذا نجح object وفشل record، تحاول cleanup وتسجل orphan إن تعذر؛ وإذا فشل حذف object فلا يحذف record بصمت.
- كل عملية write مهمة تحمل correlation/request id لدعم التتبع دون بيانات شخصية زائدة.

---

# 19. Observability

## Structured logs

حقول أساسية: timestamp، level، event name، request/correlation id، route/use case، outcome، duration، ومُعرّف مورد غير حساس عند الحاجة.

أحداث ذات أولوية:

- login success/failure/rate-limit.
- contact persisted/email sent/email failed.
- media upload/delete/validation failure.
- database errors وslow operations.
- publish/unpublish وrevalidation failure.
- analytics ingestion rejection spikes.
- 3D client error عبر error monitoring دون التقاط محتوى شخصي.

يمنع تسجيل passwords وcookies وtokens وAPI keys ونص الرسالة الكامل وTipTap document الكامل.

## القياس والمراقبة

- error monitoring adapter قابل للاستبدال.
- deployment logs.
- uptime checks لمسار عام ومسار health محدود يكشف readiness دون أسرار.
- تنبيهات أولية: فشل deployment، ارتفاع 5xx، database unavailable، تكرر email/upload failures.
- Core Web Vitals و3D load/error rate تجمع بصورة تراعي الخصوصية إن اعتمد القياس.

---

# 20. النسخ الاحتياطي والاستعادة

- PostgreSQL: backups آلية مشفرة حسب قدرة المزود، مع retention معتمد واختبار restore دوري إلى بيئة معزولة.
- Media: versioning/redundancy أو lifecycle متاح لدى المزود، مع inventory للـ storage keys.
- Environment/secrets: تحفظ في secret manager للمنصة، لا في Git ولا داخل backup المحتوى.
- migrations تحفظ في المستودع؛ كل restore يطابق schema version.
- توثق Runbook للاستعادة: قاعدة البيانات أولاً، ثم تحقق media references، ثم smoke tests، ثم revalidation للكاش.
- Export محتوى المقالات بصيغة portable ميزة تشغيلية لاحقة؛ لا يؤجل ذلك backups الأساسية.

قيم RPO/RTO ومدة retention تتطلب اعتماد محمد؛ الافتراض الآمن قبل الاعتماد هو backups يومية على الأقل، retention لا يقل عن 7 أيام، واختبار restore قبل الإطلاق ثم دورياً.

---

# 21. قابلية النشر والنقل

وحدة النشر هي تطبيق Next.js واحد مع:

- runtime يدعم App Router وISR/on-demand revalidation وServer Actions/Route Handlers.
- Managed PostgreSQL قياسي.
- Object Storage عبر adapter.
- Transactional email عبر adapter.
- CDN للأصول والمحتوى العام المخزن.

## قواعد portability

- لا تستخدم API خاصة بمزود داخل services أو UI.
- environment variables موثقة ومتحقق منها؛ لا تعتمد أسماء vendor في domain.
- database migrations مستقلة عن منصة النشر.
- media records تخزن `storageKey` وmetadata، ولا تجعل URL وحده هو الهوية.
- health/readiness وbuild/start commands موحدة.
- لا تعتمد local filesystem للوسائط أو state دائم، لأن runtimes قد تكون ephemeral.
- Scheduled jobs، إن لزمت لإعادة البريد أو aggregation، توضع خلف command/secured handler قابل للتشغيل من أي scheduler؛ ليست شرطاً لبنية V1 الأساسية.

---

# 22. شجرة المشروع المستهدفة

```text
personal-3d-portfolio/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── public/
│   ├── fonts/
│   ├── images/
│   └── three/
│       ├── models/
│       ├── textures/
│       └── fallbacks/
├── src/
│   ├── proxy.ts
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── about/page.tsx
│   │   │   ├── experience/page.tsx
│   │   │   ├── projects/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx
│   │   │   ├── blog/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── [slug]/page.tsx
│   │   │   │   ├── category/[slug]/page.tsx
│   │   │   │   └── tag/[slug]/page.tsx
│   │   │   ├── contact/page.tsx
│   │   │   └── privacy/page.tsx
│   │   ├── admin/
│   │   │   ├── layout.tsx
│   │   │   ├── login/page.tsx
│   │   │   ├── page.tsx
│   │   │   ├── analytics/page.tsx
│   │   │   ├── blog/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── new/page.tsx
│   │   │   │   ├── [id]/edit/page.tsx
│   │   │   │   ├── categories/page.tsx
│   │   │   │   └── tags/page.tsx
│   │   │   ├── projects/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── new/page.tsx
│   │   │   │   └── [id]/edit/page.tsx
│   │   │   ├── messages/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── media/page.tsx
│   │   │   ├── content/page.tsx
│   │   │   ├── seo/page.tsx
│   │   │   └── settings/page.tsx
│   │   ├── api/
│   │   │   ├── analytics/route.ts
│   │   │   ├── contact/route.ts
│   │   │   └── media/route.ts
│   │   ├── rss.xml/route.ts
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   ├── not-found.tsx
│   │   ├── error.tsx
│   │   ├── global-error.tsx
│   │   └── layout.tsx
│   ├── actions/
│   │   ├── auth.actions.ts
│   │   ├── posts.actions.ts
│   │   ├── projects.actions.ts
│   │   ├── messages.actions.ts
│   │   ├── media.actions.ts
│   │   └── settings.actions.ts
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── public/
│   │   ├── blog/
│   │   ├── projects/
│   │   ├── admin/
│   │   ├── forms/
│   │   └── three/
│   │       ├── Journey3DIsland.tsx
│   │       ├── JourneyCanvas.tsx
│   │       ├── JourneyFallback.tsx
│   │       ├── chapters/
│   │       │   ├── EducationScene.tsx
│   │       │   ├── SupportScene.tsx
│   │       │   ├── AnalysisScene.tsx
│   │       │   ├── GrowthScene.tsx
│   │       │   ├── LeadershipScene.tsx
│   │       │   ├── CalculatorScene.tsx
│   │       │   ├── EngineeringScene.tsx
│   │       │   └── CtoScene.tsx
│   │       ├── effects/
│   │       └── quality/
│   ├── domains/
│   │   ├── auth/
│   │   ├── content/
│   │   ├── publishing/
│   │   ├── projects/
│   │   ├── contact/
│   │   ├── analytics/
│   │   └── media/
│   ├── server/
│   │   ├── services/
│   │   ├── repositories/
│   │   │   └── prisma/
│   │   ├── providers/
│   │   │   ├── email/
│   │   │   ├── storage/
│   │   │   └── observability/
│   │   ├── cache/
│   │   └── security/
│   ├── lib/
│   │   ├── auth/
│   │   ├── db/
│   │   ├── env/
│   │   ├── seo/
│   │   ├── validation/
│   │   └── utilities/
│   ├── styles/
│   │   ├── globals.css
│   │   └── tokens.css
│   └── types/
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   └── fixtures/
├── scripts/
│   ├── backup-verify/
│   └── content-export/
├── PROJECT_SPEC.md
├── ARCHITECTURE.md
├── DATABASE.md
├── DESIGN_SYSTEM.md
├── 3D_STORYBOARD.md
├── IMPLEMENTATION_PLAN.md
└── README.md
```

ملاحظات الشجرة:

- الملفات المسماة تعبر عن مسؤوليات، لا تفرض أن كل مجلد يحتاج `index.ts`.
- `domains` يحمل الأنواع والقواعد الخالصة؛ `server` يحمل I/O implementations.
- لا ينشأ public `/api/revalidate` عام؛ إعادة التحقق تستدعى داخلياً بعد writes. إذا احتاج webhook مستقبلاً، يكون endpoint موقعاً ومحدود المصدر.
- مكان auth configuration النهائي يكيف مع المكتبة المعتمدة دون كسر boundary الموصوفة.

---

# 23. تدفقات الطلبات الرئيسية

## 23.1 زيارة Home

```text
CDN/cache → Next.js cached Server Component → HTML story + metadata
                                         ↘ client loads 3D island lazily
                                         ↘ analytics beacon independently
```

لا تؤثر analytics أو 3D في نجاح استلام HTML.

## 23.2 قراءة مقال

```text
request → cached article route → published projection → HTML/JSON-LD
                                      ↘ no client content fetch
                                      ↘ optional analytics beacon
```

## 23.3 بحث المدونة

```text
query input → server request → validate/limit query → PostgreSQL search
             → published summaries only → rendered results
```

الحدود تمنع queries غير محدودة أو كشف drafts.

## 23.4 دخول Admin

```text
credentials → rate-limit → trusted auth adapter → password verify
            → secure session cookie → redirect to dynamic admin
```

## 23.5 تحديث مشروع/محتوى

```text
admin form → authenticated action → Zod → service → transaction
           → revalidate project/list/site tags → result
```

## 23.6 رفع Media

```text
admin → authenticated upload boundary → size/type/content validation
      → storage adapter upload → DB metadata write → admin response
```

حالات partial failure تعالج وفق قسم الاتساق.

---

# 24. الاختبار وبوابات الجودة

## Unit

- Zod schemas، status transitions، slug/reading time، SEO builders، cache tag selection، analytics normalization، TipTap document validation.

## Integration

- login/rate limit، create/update/publish post، project visibility، contact save-before-email failure، analytics event، media partial failures، revalidation بعد commit.

## E2E

- قراءة Home مع 3D ومع fallback/reduced motion.
- قراءة مقال منشور وعدم وصول العامة إلى draft.
- إرسال contact وظهوره في inbox حتى مع محاكاة فشل البريد.
- دخول Admin وإنشاء draft ونشره وظهوره العام بعد revalidation.
- إدارة read/archive للرسالة.
- sitemap/robots/admin noindex.

## Visual/Performance/Accessibility

- Desktop/Tablet/Mobile على Chrome/Safari/Firefox المستهدفة.
- keyboard، focus، contrast، reduced motion، screen-reader semantics.
- WebGL unavailable، slow network، low-performance profile.
- Hero text قبل 3D، bundle analysis، Core Web Vitals، وعدم وجود blocking 3D JS.

بوابة الإطلاق تفضل الأداء وإتاحة المحتوى على التأثيرات البصرية.

---

# 25. المخاطر والمفاضلات

| الخطر/المفاضلة | الأثر | التخفيف |
|---|---|---|
| 3D كبير أو غير مستقر | LCP/INP سيئ وفشل الهاتف | client island، quality tiers، fallback، budgets وقياس |
| CMS content لا يطابق choreography | مشاهد بلا معنى أو ترتيب مكسور | `experienceKey` ثابت وvalidation وترتيب مقيد |
| cache stale بعد تغيير slug | صفحات قديمة أو duplicate SEO | revalidate القديم والجديد وsitemap وإضافة redirect فقط إذا اعتمد |
| TipTap/embeds يفتح XSS | اختراق public/admin | JSON schema، renderer محكوم، allowlist، CSP |
| البريد نقطة فشل | فقد تواصل محتمل | DB commit أولاً وحالة notification وإعادة محاولة |
| analytics تتحول إلى tracking زائد | مخاطرة خصوصية وقانونية | minimal fields، retention، بلا IP/fingerprint، Privacy Page |
| serverless connection pressure | أخطاء DB | pooling متوافق مع بيئة النشر وقياس connections |
| vendor lock-in | صعوبة النقل | adapters، PostgreSQL قياسي، storage keys، env contracts |
| مستخدم واحد بلا recovery عام | lockout تشغيلي | runbook آمن لتدوير credentials خارج public UI |
| inline aggregation بطيء | Dashboard بطيء مع النمو | indexes أولاً، ثم `AnalyticsDaily` عند threshold مثبت |
| حذف media مستخدمة | محتوى مكسور | usage awareness ومنع/تأكيد الحذف |
| modular monolith يتدهور إلى imports متشابكة | صيانة صعبة | dependency rules واختبارات حدود ومراجعة imports |

---

# 26. يتطلب اعتماد محمد

كل بند أدناه يذكر السؤال والبديل الافتراضي الآمن إن لم يصدر اعتماد قبل بدء التنفيذ:

1. **ما اللغة الأساسية للمحتوى واتجاه الواجهة في V1؟** الافتراضي الآمن: لغة واحدة فقط يحددها المحتوى المعتمد، مع بنية CSS قابلة لـ RTL/LTR دون إطلاق تعدد لغات.
2. **ما النصوص والصورة والاسم والمسمى والبريد وروابط Social النهائية؟** الافتراضي الآمن: لا ينشر أي حقل غير معتمد، وتخفى الروابط الفارغة؛ لا تُخترع بيانات شخصية.
3. **ما تاريخ بداية مرحلة Software Engineering النهائي: ديسمبر 2025 أم يناير 2026؟** الافتراضي الآمن: لا تعرض دقة شهرية غير معتمدة؛ استخدم صياغة الفترة المعتمدة في المرجع إلى أن يثبت التاريخ.
4. **أي اتجاه 3D نهائي وأي أصول بصرية مرخصة؟** الافتراضي الآمن: Journey Map + Technology Corridor بأصول أصلية/مرخصة، مع static fallback وعدم استخدام دول حقيقية.
5. **أي مزود Object Storage؟** الافتراضي الآمن: S3-compatible adapter واختيار مزود يحقق التكلفة/المنطقة المطلوبة دون ربط domain به.
6. **أي مزود Transactional Email وعناوين from/to؟** الافتراضي الآمن: adapter فقط وبيئة staging لا ترسل إلى عناوين حقيقية حتى اعتماد المرسل والمستقبل.
7. **أي منصة نشر وManaged PostgreSQL؟** الافتراضي الآمن: منصة تدعم Next.js App Router وISR وCDN بالكامل، مع PostgreSQL قياسي واتصال مشفر وpooling.
8. **ما مزود error monitoring وuptime؟** الافتراضي الآمن: structured deployment logs وuptime أساسي، مع adapter فارغ لا يرسل بيانات خارجية قبل اعتماد الخصوصية.
9. **ما مدة الاحتفاظ بـ AnalyticsEvent وContactMessage وlogs؟** الافتراضي الآمن: أقل مدة تشغيلية عملية، مع حذف/aggregation دوري بعد اعتماد المتطلبات القانونية؛ لا retention غير محدود.
10. **ما RPO/RTO ومدة backup retention؟** الافتراضي الآمن: backup يومي على الأقل، retention 7 أيام على الأقل، واختبار restore قبل الإنتاج.
11. **هل يخزن referrer وdevice category؟** الافتراضي الآمن: عدم تخزين device category، وتخزين referrer origin فقط أو تعطيله حتى اعتماد Privacy Page.
12. **هل يحتاج الإطلاق Cookie consent إضافياً حسب الجمهور والمنطقة؟** الافتراضي الآمن: analytics first-party محدود فقط، وعدم إضافة marketing cookies، ومراجعة قانونية قبل الإطلاق العام.
13. **هل يكون fallback صورة ثابتة أم فيديو؟** الافتراضي الآمن: صورة responsive مضغوطة لأنها أخف وأقل حركة.
14. **هل تعتمد Tables داخل TipTap في V1؟** الافتراضي الآمن: تعطيلها حتى اجتياز الاستقرار والاستجابة على الهاتف.
15. **هل توجد صفحة CV/Resume في V1؟** الافتراضي الآمن: خارج V1 لأنها اختيارية في المرجع ولا توجد بيانات/ملف معتمد.
16. **هل تحذف الرسائل فعلياً أم soft-delete؟** الافتراضي الآمن: archive ثم حذف مؤكد، وتحديد سياسة الحذف النهائي ضمن متطلبات الخصوصية.

---

# 27. ملخص ADR

| ADR | القرار | الحالة | البدائل المرفوضة/المؤجلة | المبرر |
|---|---|---|---|---|
| ADR-001 | Next.js App Router modular monolith | معتمد مبدئياً | Microservices، backend منفصل | الحجم، سرعة التطوير، SEO، صيانة |
| ADR-002 | Rendering مختلط حسب route | معتمد | CSR لكل الموقع أو SSR لكل الموقع | SEO وأداء مع dynamic admin |
| ADR-003 | Server Components للمحتوى وClient islands للتفاعل | معتمد | جلب المحتوى العام من browser | HTML أسرع وسطح أقل |
| ADR-004 | PostgreSQL + Prisma | معتمد مبدئياً | NoSQL أو ORM بديل بلا سبب | علاقات ومعاملات ومرجع المشروع |
| ADR-005 | طبقات UI/Actions/Services/Repositories | معتمد | business logic في components/actions | اختبار وصيانة واستبدال adapters |
| ADR-006 | Auth موثوق لمستخدم seeded واحد بلا registration | معتمد | auth يدوي أو public signup | تقليل السطح الأمني |
| ADR-007 | TipTap JSON + controlled renderer | معتمد | arbitrary stored HTML | تقليل XSS واستقرار schema |
| ADR-008 | ISR + domain cache tags + post-commit revalidation | معتمد | rebuild كامل أو DB fetch من client | حداثة المحتوى وأداء CDN |
| ADR-009 | حفظ ContactMessage قبل email | معتمد | إرسال البريد أولاً | عدم فقد الرسائل |
| ADR-010 | Provider adapters للبريد والوسائط | معتمد | SDK vendor داخل services/UI | portability وقابلية الاختبار |
| ADR-011 | First-party minimal analytics | معتمد | advanced/product analytics | الخصوصية وبساطة V1 |
| ADR-012 | 3D enhancement داخل client island | معتمد | Canvas يحمل المحتوى الوحيد | SEO وaccessibility والفشل الآمن |
| ADR-013 | Mobile quality tier + static low-end fallback | معتمد | نفس desktop scene للجميع | الأداء وتجربة الهاتف |
| ADR-014 | Scene logic ثابت وCMS text عبر `experienceKey` | معتمد | visual scene editor في V1 | تجنب التعقيد ومنع كسر القصة |
| ADR-015 | Object storage خارج PostgreSQL | معتمد | binary كبير داخل DB/local disk | الأداء وقابلية النشر |
| ADR-016 | Structured logs + portable monitoring boundary | معتمد | ربط domain بمزود monitoring | خصوصية ونقل |
| ADR-017 | Backup مع restore verification | معتمد | اعتبار backup ناجحاً دون تجربة | قابلية التعافي الفعلية |
| ADR-018 | Search V1 داخل PostgreSQL | معتمد | Algolia/Search service مبكر | YAGNI وتكلفة أقل |
| ADR-019 | لا public revalidation endpoint افتراضياً | معتمد | endpoint غير موقع | تقليل سطح الهجوم |
| ADR-020 | الخدمات المدفوعة والمنصة النهائية غير محسومة | يتطلب اعتماد محمد | اختيار مزود بالافتراض | منع lock-in والتكلفة غير المعتمدة |

---

# 28. معايير قبول المعمارية قبل التنفيذ

تعد هذه الوثيقة معتمدة للتنفيذ عندما:

- يعتمد محمد البنود الحرجة المتعلقة بالمحتوى والمزودات والخصوصية والتواريخ.
- تتطابق `DATABASE.md` مع حدود الكيانات والمعاملات وحالات notification هنا.
- يتطابق `3D_STORYBOARD.md` مع `experienceKey` وquality tiers وfallbacks.
- يربط `IMPLEMENTATION_PLAN.md` كل مرحلة بحدود modules والاختبارات المذكورة.
- لا توجد route عامة تكشف draft/admin data أو secret.
- توثق cache invalidation لكل write عام الأثر.
- تقبل تجربة Home بلا JavaScript/WebGL كنص كامل صالح للاستخدام.
- يثبت تصميم contact أن persistence يسبق email.
- يمكن استبدال email/storage/monitoring دون تغيير قواعد domain.
- توجد خطة restore واختبارها ضمن بوابة الإنتاج، لا مجرد تفعيل backup.
