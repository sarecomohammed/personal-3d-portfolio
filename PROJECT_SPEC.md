# المواصفات الشاملة للموقع الشخصي ثلاثي الأبعاد
## Personal 3D Portfolio + Blog CMS + Admin Dashboard

> **الغرض من هذا الملف:**  
> هذا المستند هو المرجع الرئيسي الذي يجب أن يعتمد عليه الـ AI Agent / Hermes Agent عند تحليل وتصميم وبناء المشروع.  
> المطلوب ليس مجرد صفحة Portfolio عادية، بل **تجربة شخصية تفاعلية ثلاثية الأبعاد تحكي الرحلة المهنية بصرياً، مع مدونة احترافية، لوحة تحكم، تحليلات بسيطة، نظام تواصل، وتهيئة قوية لمحركات البحث.**

---

# 1. رؤية المشروع

بناء موقع شخصي احترافي عالي الجودة يعرض الهوية المهنية والرحلة العملية بطريقة قصصية تفاعلية، بحيث يشعر الزائر أنه يسير داخل رحلة زمنية/تقنية تتطور مع التمرير (Scroll).

الموقع يجب أن يجمع بين:

- Portfolio شخصي احترافي.
- 3D Storytelling مرتبط بالـ Scroll.
- عرض السيرة المهنية على شكل فصول وليس Timeline تقليدي فقط.
- عرض المشاريع والإنجازات المهمة كـ Case Studies.
- Blog / CMS متكامل.
- Admin Dashboard لمستخدم واحد فقط.
- نظام Analytics داخلي بسيط.
- Contact Inbox داخل لوحة التحكم مع إرسال إشعار للبريد.
- SEO قوي جداً ومهيأ للمقالات والصفحات.
- أداء مرتفع مع الحفاظ على تجربة 3D.
- تصميم أساسي باللون الأسود مع الأحمر.
- قابلية توسع مستقبلية دون الحاجة إلى إعادة بناء المشروع من الصفر.

---

# 2. المبدأ الأساسي في تجربة المستخدم

يجب ألا يبدو الموقع كأنه "سيرة ذاتية على الإنترنت".

المطلوب أن تكون التجربة عبارة عن:

**Story → Journey → Evolution → Leadership**

أي أن الزائر يفهم خلال الرحلة كيف تطورت الأدوار المهنية من:

1. خريج تقنية معلومات.
2. IT Technical Support.
3. Software Analysis & Design.
4. Digital Marketing / Growth.
5. Marketing Team Lead.
6. بناء حاسبة شحن.
7. Software Engineering.
8. بناء منصة لوجستية متكاملة.
9. CTO يقود كامل الجانب التقني.

الفكرة الأساسية:

> في البداية كنت أتعامل مع أدوات وأنظمة جاهزة، ثم بدأت أفهم العمليات، ثم صممت الأنظمة، ثم بنيت المنتجات بنفسي، ثم أصبحت مسؤولاً عن التقنية بالكامل.

هذه هي القصة التي يجب أن يفهمها الزائر بصرياً ونصياً.

---

# 3. الجمهور المستهدف

الموقع موجّه إلى:

- أصحاب الشركات.
- مؤسسي الشركات الناشئة.
- المستثمرين أو الشركاء.
- مسؤولي التوظيف.
- المهندسين والمطورين.
- العملاء الذين قد يحتاجون إلى خدمات تقنية.
- الأشخاص المهتمين بالمحتوى التقني والإداري.
- أي شخص يريد معرفة الخبرة المهنية والمشاريع والقدرات بشكل واضح.

---

# 4. الهوية البصرية

## 4.1 الاتجاه العام

الهوية المطلوبة:

- Premium.
- Modern.
- Technical.
- Cinematic.
- Minimal.
- Bold.
- Futuristic without being noisy.

لا نريد تصميم Gaming، ولا Cyberpunk مبالغاً فيه.

الهدف هو أن يبدو الموقع كمنتج رقمي احترافي لشخص يعمل في التقنية والمنتجات والقيادة.

---

## 4.2 الألوان

اللونان الأساسيان:

- Black.
- Red.

Palette مقترحة:

```css
--background: #070707;
--background-elevated: #0D0D0D;
--surface: #121212;
--surface-soft: #171717;

--primary: #E31B23;
--primary-hover: #FF2E37;
--primary-soft: rgba(227, 27, 35, 0.12);

--text-primary: #F5F5F5;
--text-secondary: #A1A1AA;
--text-muted: #71717A;

--border: #242424;
--border-strong: #333333;
```

### قواعد مهمة

- الأحمر Accent وليس خلفية مستمرة.
- لا تملأ الشاشة باللون الأحمر.
- الأحمر يستخدم لتوجيه العين:
  - CTA.
  - Active Navigation.
  - Timeline Progress.
  - Important Highlights.
  - Hover states.
  - 3D light accents.
- الخلفيات سوداء بدرجات متعددة.
- النص الأساسي أبيض/رمادي فاتح لتقليل إجهاد العين.

---

# 5. Typography

الخط يجب أن يعكس الهوية التقنية الحديثة.

متطلبات الخط:

- وضوح ممتاز على الشاشات.
- أرقام وحروف إنجليزية ممتازة.
- دعم عربي جيد إذا تم استخدام اللغة العربية.
- قابلية دعم RTL/LTR مستقبلاً.

يفضل استخدام خط حديث من خلال `next/font`.

لا تستخدم أكثر من عائلتين من الخطوط في المشروع.

---

# 6. الهيكل العام للموقع

## Public Website

```text
/
├── Home / 3D Story
├── About
├── Experience
├── Projects
│   └── Project Details
├── Blog
│   ├── Blog Listing
│   ├── Category
│   ├── Tag
│   └── Article Details
├── Contact
└── Optional Resume / CV
```

## Admin

```text
/admin
├── Login
├── Dashboard
├── Analytics
├── Blog
│   ├── Posts
│   ├── Create Post
│   ├── Edit Post
│   ├── Categories
│   └── Tags
├── Projects
├── Messages
├── Media
├── Profile / Site Content
├── SEO Settings
└── Settings
```

لا يوجد Public Registration.

المستخدم الإداري شخص واحد فقط.

---

# 7. الصفحة الرئيسية – Home Experience

الـ Home ليست Landing Page تقليدية فقط.

يجب أن تكون:

**A scroll-driven interactive story.**

تقسم الصفحة إلى Chapters.

---

# 8. Hero Section

## الهدف

خلال أول 5–8 ثوانٍ يجب أن يعرف الزائر:

- من صاحب الموقع.
- ماذا يعمل.
- ما القيمة التي يقدمها.
- أن الموقع نفسه جزء من عرض قدراته التقنية.

## المحتوى

يحتوي Hero على:

- الصورة الشخصية.
- الاسم.
- المسمى الحالي.
- وصف مختصر جداً.
- CTA رئيسي.
- CTA ثانوي.
- Social Links.
- 3D Visual.
- Scroll indicator.

مثال هيكلي:

```text
[Name]

CTO • Software Engineer • Product Builder

I turn business operations into scalable digital products.

[Explore My Journey]
[View Projects]
```

> النص النهائي قابل للتعديل من لوحة التحكم لاحقاً.

---

# 9. فكرة الـ 3D Storytelling

## 9.1 المفهوم

المستخدم لا ينتقل فقط بين أقسام.

بل يتحرك عبر **Journey World**.

كل مرحلة مهنية عبارة عن محطة أو Scene.

يمكن استخدام أحد هذه الاتجاهات:

### Option A — Journey Map
خريطة ثلاثية الأبعاد تتقدم عليها الكاميرا من محطة إلى أخرى.

### Option B — Digital City / World
كل فصل يمثل بيئة:
- Support.
- Analysis.
- Marketing.
- Product.
- Engineering.
- Leadership.

### Option C — Technology Corridor
مسار مستقبلي تظهر فيه الأدوات والمخططات والمنتجات تدريجياً.

### الاتجاه المفضل

دمج A + C:

**A cinematic 3D journey through professional milestones.**

لا تستخدم دولاً حقيقية أو انتقالات جغرافية إلا إذا تم تزويد المشروع لاحقاً ببيانات فعلية عن الدول.

---

# 10. الفصول المهنية في التجربة ثلاثية الأبعاد

## Chapter 0 — Education

### المحتوى

- Bachelor’s Degree in Information Technology.
- Al-Hikma University.
- Graduation: 2024.

### Visual Concept

بداية الرحلة من:

- Network lines.
- Code symbols.
- Graduation element.
- Digital map starts loading.

ثم تظهر أول محطة:

**Entering the real world.**

---

## Chapter 1 — IT Technical Support

### الفترة

September 2024 – December 2024.

### الشركة

WEPS Shipping Platform.

### الدور

IT Technical Support.

### أهم إنجاز

بناء أول نظام تتبع بسيط باستخدام:

- Wix.
- JavaScript.
- Monday.com integration.

### Story Message

> بدأت من دعم الأنظمة، لكنني لم أكتفِ باستخدام الأدوات؛ بدأت ببناء حلول خاصة تربط العمل التشغيلي بالتقنية.

### Visual

- Support desk.
- Data moving between Wix and Monday.
- Tracking nodes.
- First automation becomes active.

---

# 11. Chapter 2 — Software Analysis & Design

### الفترة

January 2025 – March 2025.

### الدور

Software Analysis & Design.

### المسؤوليات

- العمل مع الإدارة لفهم العمليات التشغيلية.
- تحليل احتياجات الشركة.
- تحويل Business Operations إلى Technical Requirements.
- تصميم مخططات النظام.
- توثيق النظام.
- تحديد Features.
- التواصل مع مهندسين مستقلين.
- الحصول على عروض أسعار عبر Fiverr.
- مقارنة العروض.
- عقد Zoom Meetings.
- شرح تفاصيل النظام للمطورين.

### Story Message

> انتقلت من التعامل مع الأنظمة إلى فهم كيف يجب أن تُبنى الأنظمة من الأساس.

### Visual

- Whiteboard يتحول إلى digital architecture.
- Flowcharts.
- Database diagrams.
- Requirements cards.
- Developer proposals appearing and being compared.

---

# 12. Chapter 3 — Digital Marketing / Growth

### الفترة

March 2025 – June 2025.

### الدور

Digital Marketing Specialist / Growth.

### الإنجاز

إطلاق وإدارة حملات إعلانية مرتبطة بحاسبة أسعار الشحن.

### الهدف القصصي

إظهار أن الخبرة لم تعد تقنية فقط.

بدأ فهم:

- Acquisition.
- User behavior.
- Conversion.
- Market needs.

### Story Message

> المنتج الجيد لا يكفي؛ يجب أن يصل إلى المستخدم الصحيح.

### Visual

- Marketing funnel.
- Campaign nodes.
- Visitors entering calculator.
- Growth graph integrated inside the environment.

---

# 13. Chapter 4 — Marketing Team Lead

### الفترة

June 2025 – September 2025.

### الدور

Marketing Team Lead.

### المسؤوليات

- قيادة فريق صغير من شخصين.
- توزيع المهام.
- تنظيم الاستراتيجيات.
- إدارة وجدولة الأعمال التسويقية.
- التواصل مع العملاء.
- Callbacks.
- متابعة Leads.
- إغلاق صفقات شحن.
- البحث عن شركات لديها احتياجات شحن.

### Story Message

> هنا بدأ الانتقال من التنفيذ الفردي إلى القيادة وإدارة الأشخاص والعملاء والنتائج.

### Visual

عدة Nodes تظهر حول الشخصية الرئيسية:

```text
Strategy
Team
Leads
Customers
Deals
```

ويتم ربطها بمركز واحد يمثل القيادة.

---

# 14. Chapter 5 — WEPS Shipping Calculator

### الفترة

September 2025 – December 2025.

### الإنجاز

تطوير حاسبة أسعار WEPS للشحن.

### الهدف

إنشاء نظام يمكّن المستخدم من:

1. اختيار دولة الشحن.
2. إدخال بيانات الشحنة.
3. حساب تكلفة الشحن.
4. عرض السعر تلقائياً.
5. عرض السعر إلى اليمن شاملاً الجمارك حسب آلية التسعير المستخدمة في النظام.

### Integration

تم ربط الحاسبة مع Monday.com.

### Story Message

> تحولت الأفكار والمخططات إلى أول منتج فعلي يستخدمه العميل مباشرة.

### Visual

- Package.
- Country selector.
- Weight.
- Rates.
- Calculation engine.
- Price appears.
- Package moves toward Yemen.

يجب أن يكون هذا أحد أقوى الـ 3D Scenes.

---

# 15. Chapter 6 — Software Engineering

### الفترة التقريبية

December 2025 / January 2026 – March 2026.

> عند إدخال السيرة النهائية في الـ CMS يجب تثبيت تاريخ البداية النهائي بشكل دقيق وعدم اختراع التاريخ إذا لم يتم اعتماده.

### التحول الكبير

في البداية كان النظام عبارة عن Shipping Calculator.

ثم تم تطويره إلى:

**Integrated Logistics Platform.**

### النظام الجديد أصبح يدعم

- Customer Login.
- Shipping Requests.
- Pricing.
- Warehouses.
- Customer Management.
- Internal Operations.
- Task Assignment.
- Request Management.
- Shipment Operations.
- Pricing Workflow.
- Internal Staff System.

### التحول المعماري

تم الاستغناء تدريجياً عن الاعتماد التشغيلي على:

- Wix.
- Monday.com.

وأصبح للشركة نظام داخلي مستقل.

### Technologies

- Next.js.
- Node.js.
- PostgreSQL.
- Authentication.
- APIs.
- Webhooks.
- Data protection.
- Pricing logic.
- Internal system architecture.

### Story Message

> النظام الذي كنت أبحث سابقاً عن مهندسين لبنائه، أصبحت أنا من يقوم ببنائه.

هذه الجملة مهمة جداً في القصة.

### Visual

يظهر المشهد القديم:

```text
Wix → Monday → Calculator
```

ثم يتفكك.

وتظهر Architecture جديدة:

```text
Frontend
API
Auth
Database
Operations
Customers
Pricing
Warehouses
```

وتتجمع لتصبح:

**WEPS Platform**

---

# 16. Chapter 7 — CTO

### الفترة

March 2026 – Present.

### الدور

Chief Technology Officer — CTO.

### طبيعة المرحلة

في الشركة الناشئة، كان صاحب الموقع هو الشخص التقني الرئيسي والمسؤول بشكل شامل عن الجانب التقني.

### المسؤوليات

- Technical Strategy.
- System Architecture.
- Software Engineering.
- Product Analysis.
- Feature Planning.
- Infrastructure.
- Security.
- Backups.
- Database.
- APIs.
- Deployment.
- Testing.
- QA.
- System Design.
- Technical Documentation.
- UI/UX coordination.
- Code development.
- Technical decision making.
- Communication with management.
- Developer onboarding / recruitment.
- Managing development processes.
- Monitoring platform improvements.
- Production releases.

### Story Message

هذه ليست مجرد ترقية في المسمى الوظيفي.

بل هي لحظة تجتمع فيها الخبرات السابقة:

```text
Support
Analysis
Marketing
Leadership
Product
Engineering
Infrastructure
Security
```

وتتحول إلى:

**Technical Leadership**

### Final 3D Scene

تظهر جميع العناصر السابقة وهي تتجمع حول Core واحد.

ثم يظهر:

```text
CTO
Software Engineer
Product Builder
```

ثم CTA:

```text
Let's Build Something Valuable
```

---

# 17. قسم About

قسم About لا يعيد الـ Timeline.

بل يشرح الشخصية المهنية.

يتضمن:

- Short Bio.
- Professional philosophy.
- Approach to building products.
- What I care about.
- Current role.
- Skills.
- Selected technologies.
- Education.

---

# 18. Skills Section

تقسيم المهارات إلى مجموعات.

## Engineering

- Next.js.
- JavaScript / TypeScript.
- Node.js.
- PostgreSQL.
- APIs.
- Webhooks.
- Authentication.
- Database Design.
- Security Fundamentals.
- System Architecture.
- Deployment.
- Backup Systems.

## Product & Analysis

- Software Analysis.
- Requirements Engineering.
- Workflow Design.
- Process Digitization.
- Technical Documentation.
- Product Planning.

## Leadership

- Technical Leadership.
- Team Coordination.
- Task Management.
- Technical Hiring.
- Stakeholder Communication.

## Business / Growth

- Digital Marketing.
- Growth.
- Customer Communication.
- Lead Follow-up.
- Sales support.
- Market research.

لا تستخدم Progress Bars مثل:

`JavaScript 95%`

لأنها غير موضوعية.

---

# 19. Projects Section

المشاريع لا تعرض كـ Cards بسيطة فقط.

كل مشروع مهم يمكن أن يكون Case Study.

## Project structure

```text
Project
├── Title
├── Short Description
├── Problem
├── Context
├── My Role
├── Solution
├── Architecture
├── Technologies
├── Challenges
├── Outcome
├── Screenshots
├── Media
└── Links
```

## مشاريع رئيسية مبدئية

### WEPS Tracking System
Wix + JavaScript + Monday.

### WEPS Shipping Calculator
حاسبة أسعار الشحن.

### WEPS Logistics Platform
منصة لوجستية كاملة.

### Internal WEPS Systems
أنظمة العمليات والإدارة الداخلية.

يمكن إضافة مشاريع أخرى من لوحة التحكم.

---

# 20. Blog System

المدونة جزء أساسي من المشروع وليست Feature جانبية.

الهدف:

- بناء حضور مهني.
- نشر محتوى تقني.
- دعم Personal Branding.
- زيادة صفحات الموقع القابلة للفهرسة.
- تحسين SEO.
- مشاركة الخبرات.
- نشر دراسات حالة.

---

# 21. Blog Architecture

المقالات العامة يجب أن تستخدم:

- Server Rendering where required.
- Static Generation / Cached Rendering.
- ISR.
- On-Demand Revalidation.

لا يجب أن يتم جلب المقال من قاعدة البيانات من المتصفح في كل زيارة إذا لم توجد حاجة لذلك.

الهدف:

```text
PostgreSQL
    ↓
Next.js Server
    ↓
Generated / Cached HTML
    ↓
CDN
    ↓
Visitor
```

---

# 22. ISR / Revalidation Strategy

عند نشر أو تعديل مقال:

1. حفظ البيانات في PostgreSQL.
2. تحديث `updatedAt`.
3. تنفيذ revalidation للمقال.
4. إعادة التحقق من:
   - Blog list.
   - Article page.
   - Category.
   - Tag.
   - Sitemap إذا لزم.
5. المحتوى الجديد يظهر بدون Rebuild كامل للمشروع.

استخدم Cache Tags أو ما يعادلها في إصدار Next.js المستخدم.

---

# 23. Blog Admin Editor

استخدم Rich Text Editor احترافي.

المكتبة المقترحة:

**TipTap**

يجب دعم:

- H1 / H2 / H3.
- Paragraph.
- Bold.
- Italic.
- Underline.
- Lists.
- Numbered Lists.
- Quotes.
- Code.
- Code Blocks.
- Links.
- Images.
- Image Caption.
- Video embeds.
- YouTube.
- Callouts.
- Horizontal Rule.
- Tables إذا كانت مستقرة في التنفيذ.
- Undo / Redo.

يجب أن تكون تجربة الكتابة مريحة وليست محرر HTML يدوي.

---

# 24. Blog Post Data Model

كل مقال يحتاج إلى:

```text
id
title
slug
excerpt
content
coverImage
status
featured
author
category
tags
publishedAt
createdAt
updatedAt

seoTitle
seoDescription
canonicalUrl
ogImage
noIndex

readingTime
```

## Status

```text
DRAFT
PUBLISHED
ARCHIVED
```

يمكن إضافة `SCHEDULED` في مرحلة لاحقة.

---

# 25. Categories & Tags

## Category

مثلاً:

- Software Engineering.
- CTO & Leadership.
- Product Development.
- Logistics Technology.
- Cybersecurity.
- AI.
- Digital Transformation.

## Tags

مثلاً:

- Next.js.
- PostgreSQL.
- API.
- Startup.
- Logistics.
- Web Development.

---

# 26. Blog Public Pages

## `/blog`

يتضمن:

- Featured Article.
- Latest Articles.
- Categories.
- Search.
- Article cards.
- Pagination أو Load More.
- Reading Time.
- Publish Date.

## `/blog/[slug]`

يحتوي:

- Title.
- Description.
- Cover.
- Author.
- Date.
- Reading time.
- Article body.
- Table of contents للمقالات الطويلة.
- Share options.
- Related posts.
- Previous / Next article.

---

# 27. SEO System

SEO يجب أن يكون Feature من أول يوم.

ليس تحسيناً لاحقاً.

---

# 28. Technical SEO

يجب دعم:

- Semantic HTML.
- Clean URLs.
- Canonical URLs.
- Metadata.
- Open Graph.
- Twitter / Social Cards.
- `robots.txt`.
- XML Sitemap.
- Article Sitemap if useful.
- RSS Feed.
- Breadcrumbs.
- Structured Data.
- Proper heading hierarchy.
- Internal linking.
- Image alt text.
- Responsive images.
- Fast loading.
- Good Core Web Vitals.

---

# 29. Structured Data

استخدم JSON-LD عند الحاجة.

## Home

`Person`

يتضمن:

- name.
- jobTitle.
- url.
- image.
- sameAs.
- alumniOf.
- knowsAbout.

## Blog Article

`Article` أو `BlogPosting`.

## Navigation

`BreadcrumbList`.

## Site

`WebSite`.

لا تستخدم Schema لا يمثل المحتوى الفعلي.

---

# 30. SEO Controls داخل Admin

عند إنشاء المقال يجب أن توجد حقول:

```text
SEO Title
Meta Description
Slug
Canonical URL
OG Image
No Index toggle
```

مع Preview تقريبي لنتيجة Google / Social.

---

# 31. Important SEO Rule for 3D

الـ 3D لا يجب أن يحمل المحتوى النصي الوحيد.

كل Story Chapter يجب أن يحتوي على HTML حقيقي في DOM.

مثال:

```html
<section>
  <h2>Software Engineering</h2>
  <p>...</p>
</section>
```

الـ Canvas يكون طبقة بصرية داعمة.

حتى إذا فشل WebGL يجب أن تبقى القصة مفهومة.

---

# 32. Admin Dashboard

الـ Admin مخصص لشخص واحد.

لا يوجد:

- Registration.
- Multi tenant.
- Multiple roles في النسخة الأولى.

---

# 33. Authentication

يجب أن تكون لوحة الإدارة:

```text
/admin/*
```

محمية بالكامل.

متطلبات الأمان:

- Secure session.
- HttpOnly Cookie.
- SameSite.
- CSRF-safe architecture.
- Strong password hashing.
- Rate limiting على Login.
- Brute-force protection.
- Generic login errors.
- Environment-based secrets.
- No secrets exposed to browser.

يمكن استخدام Auth.js أو حل Auth موثوق مناسب لإصدار Next.js المستخدم.

لا تبنِ نظام Authentication بدائي بدون سبب.

---

# 34. Dashboard Home

يظهر:

## Metrics

- Total Visits.
- Visits Today.
- Visits Last 7 Days.
- Most Viewed Pages.
- Most Viewed Blog Posts.
- Total Messages.
- Unread Messages.
- Published Posts.
- Draft Posts.

## Charts

Charts بسيطة فقط.

لا نحتاج Product Analytics معقد.

---

# 35. Analytics System

الهدف ليس منافسة Google Analytics.

نريد Simple First-Party Analytics.

## يتم قياس

- Page views.
- Unique sessions تقريبياً.
- Page path.
- Date.
- Referrer بشكل اختياري.
- Device category بشكل اختياري لاحقاً.

## لا تجمع بيانات غير ضرورية

لا يتم تخزين IP كامل بشكل دائم.

يمكن استخدام Anonymous Session ID في Cookie.

---

# 36. Analytics Flow

```text
Visitor
   ↓
Page Load
   ↓
Lightweight Analytics Beacon
   ↓
API / Server Action
   ↓
PostgreSQL
   ↓
Dashboard Aggregation
```

ملاحظة:

المقالات نفسها لا تحتاج Content API Hit في كل زيارة بسبب SSG / ISR.

لكن Analytics Beacon عبارة عن Request منفصل وخفيف.

---

# 37. Analytics Database

ممكن استخدام:

```text
AnalyticsEvent
- id
- sessionId
- path
- referrer
- createdAt
```

وفي حال ازدياد الزيارات مستقبلاً يتم إنشاء Aggregation Table:

```text
AnalyticsDaily
- date
- path
- views
- uniqueSessions
```

---

# 38. Contact System

يحتاج الموقع إلى Contact Form احترافي.

## Fields

```text
Name
Email
Phone
Company (optional)
Subject
Message
```

يمكن إضافة:

```text
Service Interested In
```

---

# 39. Contact Flow

```text
Visitor
   ↓
Form Validation
   ↓
Server
   ↓
Save to PostgreSQL
   ↓
Send Email Notification
   ↓
Admin Inbox
```

إذا فشل إرسال البريد:

**لا تفقد الرسالة.**

يجب حفظ الرسالة أولاً ثم محاولة إرسال البريد.

---

# 40. Admin Messages

صفحة:

`/admin/messages`

تدعم:

- Inbox.
- Read / Unread.
- Search.
- View Message.
- Mark as Read.
- Archive.
- Delete with confirmation.
- Sender details.
- Received date.

---

# 41. Email

استخدم Email Provider موثوق.

مثل:

- Resend.
- Postmark.
- SendGrid.

لا تضع مفاتيح البريد في Frontend.

---

# 42. Media Library

لأن المدونة والمشاريع ستحتوي على صور وفيديوهات.

Admin يحتاج Media Library.

يدعم:

- Upload.
- Image preview.
- File name.
- Size.
- Alt text.
- Copy URL.
- Delete.
- Usage awareness إن أمكن.

---

# 43. Storage

لا تخزن الصور الكبيرة داخل PostgreSQL.

استخدم Object Storage / Media Service.

خيارات مناسبة:

- Cloudinary.
- Cloudflare R2.
- S3-compatible storage.

PostgreSQL يخزن:

```text
URL
Public ID / Storage Key
Metadata
Alt Text
```

---

# 44. 3D Technical Stack

المقترح:

## Three.js Ecosystem

```text
three
@react-three/fiber
@react-three/drei
```

### السبب

- تكامل قوي مع React.
- مناسب لـ Next.js.
- Component-based.
- Helpers قوية.
- جيد للمشاهد التفاعلية.

---

# 45. Animation Stack

## Scroll Story

المقترح:

**GSAP + ScrollTrigger**

لـ:

- Scene progress.
- Camera movement.
- Timeline synchronization.
- Pinning.
- Complex scroll choreography.

## UI Motion

استخدم:

**Motion / Framer Motion**

لـ:

- Cards.
- Menus.
- Modals.
- Micro interactions.
- Page UI transitions.

لا تستخدم أكثر من مكتبة Animation لنفس المهمة بدون حاجة.

---

# 46. Smooth Scroll

Smooth scrolling اختياري.

إذا استخدم Lenis أو ما شابهه:

- يجب اختباره جيداً مع GSAP.
- لا يكسر accessibility.
- لا يمنع browser navigation.
- يتم تعطيله عند `prefers-reduced-motion`.

لا تجعل Smooth Scroll هدفاً على حساب الاستقرار.

---

# 47. 3D Asset Format

استخدم:

```text
GLTF / GLB
```

مع Optimization:

- Draco أو Meshopt.
- Texture compression.
- KTX2 عند الحاجة.
- Low-poly geometry.
- Reuse materials.
- Instancing للعناصر المتكررة.

---

# 48. 3D Performance Rules

هذه النقطة حاسمة جداً.

لا نريد موقع جميل لكن بطيء.

## قواعد

- Lazy-load الـ 3D.
- Dynamic import.
- لا تجعل Canvas يحجب Hero text.
- Limit device pixel ratio.
- Reduce quality on mobile.
- Preload only essential assets.
- Compress textures.
- Avoid huge textures.
- Avoid unnecessary post-processing.
- Avoid excessive shadows.
- Use LOD عند الحاجة.
- Pause rendering when section is خارج الشاشة إن أمكن.
- Use adaptive quality.

---

# 49. Mobile 3D Strategy

على الهاتف:

لا تحاول تشغيل نفس Desktop Scene حرفياً.

استخدم Mobile Experience مخصصة.

مثلاً:

Desktop:
- Full 3D environment.

Mobile:
- Simplified camera.
- Reduced particles.
- Reduced lights.
- Simplified models.

Low-end devices:

- Static / video / lightweight fallback.

---

# 50. Accessibility

يجب دعم:

```css
@media (prefers-reduced-motion: reduce)
```

عند Reduced Motion:

- إيقاف camera fly-through.
- تقليل animations.
- عرض Timeline بشكل مباشر.

أي Button أو Navigation يجب أن يكون قابلاً للاستخدام بلوحة المفاتيح.

---

# 51. Progressive Enhancement

حتى إذا:

- JavaScript فشل.
- WebGL غير مدعوم.
- الجهاز ضعيف.

يجب أن يستطيع المستخدم:

- قراءة السيرة.
- مشاهدة المشاريع.
- قراءة المقالات.
- التواصل.

الـ 3D Enhancement وليس شرطاً للوصول للمحتوى.

---

# 52. Frontend Architecture

المقترح:

```text
Next.js
TypeScript
React
Tailwind CSS
shadcn/ui / Radix primitives where useful
```

استخدم Design System خاص بالموقع.

لا تجعل شكل الموقع يبدو كـ shadcn الافتراضي.

المكونات الجاهزة هي أساس وظيفي فقط.

يجب تخصيص:

- Radius.
- Typography.
- Borders.
- Motion.
- Spacing.
- Buttons.
- Inputs.
- Cards.

---

# 53. Backend Architecture

استخدم Next.js Server Features أو Backend داخل نفس المشروع طالما أن الحجم مناسب.

الطبقات المقترحة:

```text
UI
↓
Server Actions / Route Handlers
↓
Service Layer
↓
Database Layer
↓
PostgreSQL
```

لا تضع Business Logic مباشرة داخل React Components.

---

# 54. Database

المعتمد:

**PostgreSQL**

ORM المقترح:

- Prisma.

أو ORM حديث موثوق إذا وجد سبب واضح، لكن لا تغيّر التقنية دون حاجة.

---

# 55. Database Entities

## User

```text
id
email
passwordHash
name
createdAt
updatedAt
```

مستخدم Admin واحد.

---

## Post

```text
id
title
slug
excerpt
content
status
featured
coverImageId
seoTitle
seoDescription
canonicalUrl
ogImageId
noIndex
readingTime
publishedAt
createdAt
updatedAt
```

---

## Category

```text
id
name
slug
description
```

---

## Tag

```text
id
name
slug
```

---

## PostTag

Many-to-Many.

---

## Project

```text
id
title
slug
shortDescription
problem
solution
role
technologies
content
featured
status
coverImageId
createdAt
updatedAt
```

---

## ContactMessage

```text
id
name
email
phone
company
subject
message
status
createdAt
```

Status:

```text
UNREAD
READ
ARCHIVED
```

---

## Media

```text
id
url
storageKey
type
fileName
size
alt
width
height
createdAt
```

---

## AnalyticsEvent

```text
id
sessionId
path
referrer
createdAt
```

---

## SiteSettings

```text
siteName
siteDescription
heroTitle
heroSubtitle
contactEmail
socialLinks
defaultSeoTitle
defaultSeoDescription
defaultOgImage
```

---

# 56. Validation

استخدم Schema Validation.

المقترح:

**Zod**

يجب أن يتم Validation على الخادم حتى لو كان هناك Client Validation.

---

# 57. Forms

ممكن استخدام:

- React Hook Form.
- Zod.

لـ:

- Login.
- Contact.
- Blog form.
- Project form.
- Settings.

---

# 58. Security Requirements

## Required

- Server-side validation.
- Parameterized ORM queries.
- Rate limiting.
- Secure headers.
- CSP حسب الحاجة.
- Sanitization للمحتوى.
- Safe embeds.
- Upload validation.
- File type checking.
- File size limits.
- Authentication protection.
- Protected admin routes.
- No public database credentials.
- No secrets in client bundle.

---

# 59. Rich Text Security

لا تسمح للمحرر بإدخال arbitrary unsafe scripts.

إذا تم تخزين HTML:

- Sanitize server-side.

الأفضل إذا أمكن:

- تخزين TipTap JSON.
- Render باستخدام Components موثوقة.

Embeds يجب أن تكون من مصادر مسموحة فقط.

---

# 60. Contact Spam Protection

استخدم:

- Rate limit.
- Honeypot.
- Turnstile عند الحاجة.

لا تبدأ بـ CAPTCHA مزعج إذا لم يوجد Spam فعلي.

---

# 61. SEO vs Security vs Static Architecture

تصحيح مهم:

SSG لا يعني أن الموقع "غير قابل للاختراق".

الأمان يأتي من:

- عدم كشف قاعدة البيانات.
- تصميم API صحيح.
- Validation.
- Auth.
- Permissions.
- Sanitization.
- Infrastructure security.

SSG يقلل سطح الهجوم على صفحات القراءة العامة لكنه لا يلغي الحاجة للأمان.

---

# 62. Rendering Strategy

لا تستخدم طريقة Rendering واحدة لكل المشروع.

## Home

Hybrid.

- Static HTML text.
- Client 3D.
- Cached public content.

## About

Static / Cached.

## Projects

SSG / ISR.

## Blog

SSG / ISR.

## Article

SSG / ISR.

## Contact Submit

Dynamic server request.

## Admin

Dynamic.

## Analytics

Dynamic.

---

# 63. CDN

Public assets والمحتوى القابل للكاش يجب أن يستفيد من CDN.

لكن لا تفترض أن كل شيء Zero API Hits.

Dynamic features ستحتاج Requests:

- Analytics.
- Contact.
- Admin.
- Upload.
- Login.

---

# 64. Performance Goals

الهدف:

- Fast First Paint.
- Strong Core Web Vitals.
- No heavy blocking JS.
- Responsive 3D.

### Performance budget مبدئي

- Keep initial non-3D JS minimal.
- 3D bundle loaded بعد الحاجة.
- Hero text visible قبل تحميل المشهد الكامل.
- Images optimized.
- Fonts optimized.

---

# 65. Loading Experience

بدلاً من Loader طويل:

1. يظهر Content الأساسي مباشرة.
2. يظهر Visual placeholder.
3. يتم تحميل 3D تدريجياً.
4. يبدأ Animation بعد جاهزية المشهد.

لا تجعل المستخدم ينتظر 10 ثوانٍ على شاشة Loading.

---

# 66. Error Handling

يجب وجود:

- `not-found`.
- Error boundaries.
- Admin error states.
- Upload failure messages.
- Email failure handling.
- Database error handling.
- Retry patterns where appropriate.

---

# 67. Navigation

Desktop Navigation:

```text
Home
Journey
Projects
Blog
About
Contact
```

مع CTA واضح.

Mobile:

- Compact menu.
- Large tap targets.
- Smooth section navigation.

Admin Navigation منفصلة تماماً.

---

# 68. Footer

يتضمن:

- Name.
- Short statement.
- Social links.
- Email.
- Navigation.
- Copyright.
- Latest article optional.

---

# 69. Social Presence

لوحة التحكم يجب أن تسمح بإدارة روابط:

- LinkedIn.
- GitHub.
- X.
- YouTube.
- Email.
- أي منصات أخرى.

لا تعرض أي رابط فارغ.

---

# 70. Search

Blog Search:

في النسخة الأولى:

يمكن أن يكون Server-side search من PostgreSQL.

الحقول:

- Title.
- Excerpt.
- Content.

إذا تضخم المحتوى مستقبلاً يمكن استخدام Search Service منفصلة.

لا نحتاج Algolia في البداية.

---

# 71. Admin UX

اللوحة يجب أن تكون عملية أكثر من كونها سينمائية.

الـ 3D للموقع العام.

Admin:

- Clean.
- Fast.
- Data focused.
- Minimal animation.
- Excellent forms.
- Keyboard friendly.

---

# 72. Admin Dashboard Design

نفس الهوية:

- Black.
- Red.

لكن أكثر هدوءاً.

Layout:

```text
Sidebar
Topbar
Content Area
```

Cards:

- Metrics.
- Charts.
- Recent messages.
- Recent posts.

---

# 73. Dashboard Charts

يمكن استخدام مكتبة مثل:

- Recharts.

مع Charts بسيطة:

- Visits by day.
- Top pages.

لا نريد Dashboards معقدة.

---

# 74. Content Management

من لوحة التحكم يجب تعديل:

- Hero.
- Bio.
- Social links.
- Skills.
- Experience.
- Projects.
- Blog.
- Contact email.
- SEO Defaults.

الأفضل عدم Hard-code المحتوى المتغير داخل Components.

---

# 75. Experience Management

يمكن تخزين الخبرة في DB أو ملف Content Structured.

بما أن لدينا Admin CMS، الأفضل أن تكون قابلة للتعديل مستقبلاً.

Entity مقترحة:

```text
Experience
- id
- title
- company
- startDate
- endDate
- isCurrent
- summary
- achievements
- technologies
- order
```

لكن لا تجعل تحرير 3D Scene كاملاً معقداً في النسخة الأولى.

الـ 3D Mapping يمكن أن يعتمد على `experienceKey` ثابت.

---

# 76. 3D Scene Mapping

مثلاً:

```ts
education
support
analysis
growth
leadership
calculator
engineering
cto
```

كل Scene لها Component خاص.

البيانات النصية تأتي من CMS.

المنطق البصري يبقى في الكود.

---

# 77. Suggested Project Structure

```text
src/
├── app/
│   ├── (public)/
│   │   ├── page.tsx
│   │   ├── about/
│   │   ├── projects/
│   │   ├── blog/
│   │   └── contact/
│   │
│   ├── admin/
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── blog/
│   │   ├── projects/
│   │   ├── messages/
│   │   ├── analytics/
│   │   ├── media/
│   │   └── settings/
│   │
│   ├── api/
│   │   ├── analytics/
│   │   ├── contact/
│   │   ├── upload/
│   │   └── revalidate/
│   │
│   ├── sitemap.ts
│   └── robots.ts
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── blog/
│   ├── admin/
│   └── three/
│       ├── SceneCanvas.tsx
│       ├── JourneyScene.tsx
│       ├── chapters/
│       └── effects/
│
├── lib/
│   ├── auth/
│   ├── db/
│   ├── seo/
│   ├── analytics/
│   ├── email/
│   ├── storage/
│   ├── validation/
│   └── utils/
│
├── server/
│   ├── services/
│   └── repositories/
│
└── styles/
```

يمكن تعديل الهيكل حسب إصدار Next.js، لكن حافظ على فصل المسؤوليات.

---

# 78. Environment Variables

مثال:

```env
DATABASE_URL=
AUTH_SECRET=
ADMIN_EMAIL=

EMAIL_API_KEY=
EMAIL_FROM=
CONTACT_NOTIFICATION_EMAIL=

STORAGE_ENDPOINT=
STORAGE_BUCKET=
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=

NEXT_PUBLIC_SITE_URL=
```

لا يتم Commit لملف البيئة.

---

# 79. Deployment Strategy

الخيار المفضل للـ Next.js إذا كانت كل الخصائص مدعومة:

- Platform with native Next.js support + CDN.

Database:

- Managed PostgreSQL.

Storage:

- Cloud Object Storage.

Email:

- Transactional Email Provider.

يجب عدم ربط Architecture بمزود واحد بشكل يمنع الانتقال لاحقاً.

---

# 80. Backups

بما أن الموقع يحتوي على:

- مقالات.
- مشاريع.
- رسائل.
- إعدادات.

يجب توفر:

- Database backup.
- Media storage redundancy حسب المزود.
- Export للمقالات مستقبلاً.

---

# 81. Logging

استخدم Structured Logging للأخطاء المهمة.

خاصة:

- Admin login failures.
- Contact send failures.
- Upload errors.
- Database errors.
- Revalidation errors.

لا تسجل Passwords أو Secrets.

---

# 82. Monitoring

في البداية يكفي:

- Error monitoring.
- Deployment logs.
- Basic uptime.

يمكن إضافة Sentry أو بديل موثوق.

---

# 83. Testing Strategy

## Unit

- Validation.
- Utility functions.
- SEO builders.
- Reading time.
- Slug generation.

## Integration

- Login.
- Create post.
- Update post.
- Contact submission.
- Analytics event.
- Revalidation.

## E2E

استخدم Playwright.

اختبارات مهمة:

```text
Visitor opens home
Visitor opens blog post
Visitor submits contact
Admin logs in
Admin creates draft
Admin publishes article
Published article appears publicly
Admin reads message
```

---

# 84. Visual Testing

اختبر:

- Desktop.
- Tablet.
- Mobile.
- Safari.
- Chrome.
- Firefox.

واختبر خصوصاً:

- WebGL.
- ScrollTrigger.
- Reduced motion.
- Slow network.
- Low-performance device.

---

# 85. UX Rules

لا تستخدم:

- Excessive glassmorphism.
- Too many gradients.
- Constant motion.
- Huge paragraphs.
- Random 3D objects.
- Effects without meaning.

كل Animation يجب أن يخدم Story.

---

# 86. Microinteractions

مسموح:

- Magnetic CTA بشكل خفيف.
- Hover glow.
- Red progress line.
- Section transitions.
- Cursor effect على Desktop إذا لم يؤثر على usability.

لكن لا تجعلها تشتت.

---

# 87. Scroll Progress

يفضل وجود Journey Progress.

مثلاً:

```text
01 Education
02 Support
03 Analysis
04 Growth
05 Leadership
06 Calculator
07 Engineering
08 CTO
```

يظهر بشكل جانبي على Desktop.

Mobile يمكن أن يظهر Progress Bar صغير.

---

# 88. Content Tone

المحتوى يجب أن يكون:

- Professional.
- Confident.
- Clear.
- Specific.
- Evidence-based.

تجنب:

- "I am an expert in everything."
- Claims غير قابلة للإثبات.
- Buzzwords دون أمثلة.

استخدم إنجازات واقعية.

---

# 89. Key Narrative Lines

يمكن استخدام الأفكار التالية في Copywriting:

### بداية

> From supporting systems to building them.

### Analysis

> I learned to translate operations into software.

### Product

> The diagrams became products.

### Platform

> What started as a calculator evolved into a complete logistics platform.

### CTO

> Today, I lead the technology behind the product — from architecture to deployment.

هذه جمل مبدئية وليست نصوصاً نهائية إجبارية.

---

# 90. Blog Content Strategy

حتى يساعد الموقع في SEO، يمكن بناء المحتوى حول Clusters.

## Cluster 1 — Software Engineering

- Next.js architecture.
- APIs.
- PostgreSQL.
- Webhooks.
- Authentication.
- Performance.

## Cluster 2 — Product & Startups

- Turning operations into software.
- MVP.
- Feature prioritization.
- Product design.

## Cluster 3 — CTO Journey

- Technical leadership.
- Startup CTO.
- Hiring developers.
- Tech decisions.

## Cluster 4 — Logistics Technology

- Shipping calculators.
- Logistics platforms.
- Digital freight.
- Warehouse systems.

هذا يعزز الترابط بين الخبرة والمحتوى.

---

# 91. Internal Linking

عند كتابة مقال عن:

`Shipping Calculator`

يمكن ربطه بـ:

- WEPS Calculator Project.
- Logistics Platform Case Study.
- Related technical articles.

والعكس صحيح.

---

# 92. Article Quality

كل مقال يجب أن يدعم:

- Table of contents.
- Code syntax highlighting إذا وجد كود.
- Images.
- Alt text.
- Captions.
- Related posts.
- Author.
- Published date.
- Updated date.
- Share links.

---

# 93. Code Highlighting

يمكن استخدام حل server-side خفيف مثل Shiki أو ما يناسب الإصدار.

لا تحمل JavaScript ثقيل فقط لتلوين الكود إذا أمكن عمله على الخادم.

---

# 94. Sitemap

يتم توليد Sitemap تلقائياً من:

- Static pages.
- Projects.
- Published posts.
- Categories إن كانت لها قيمة SEO.

لا تضف Drafts.

---

# 95. Robots

Admin يجب أن يكون:

```text
noindex
```

ولا يظهر في Sitemap.

---

# 96. 404 Page

404 نفسها يمكن أن تحمل روح الموقع.

مثال:

```text
Signal Lost.
This node doesn't exist.
```

مع CTA:

`Return to Journey`

لكن لا تجعلها معقدة.

---

# 97. Privacy

بسبب Analytics وContact:

أنشئ Privacy Page بسيطة.

توضح:

- البيانات التي يتم جمعها.
- الرسائل.
- Cookies الأساسية.
- Analytics الداخلي.

---

# 98. Cookie Strategy

لـ Session Analytics:

استخدم Cookie First-party بسيطة.

لا تحتاج Cookie Banner ضخم إذا لم تستخدم Tracking تسويقي غير ضروري، لكن يجب تقييم المتطلبات القانونية حسب الجمهور والمنطقة عند الإطلاق.

---

# 99. MVP Scope

## Required in V1

- Home 3D Story.
- About.
- Experience.
- Projects.
- Blog.
- Article page.
- Admin Login.
- Dashboard.
- Blog CMS.
- Project CMS.
- Contact.
- Messages Inbox.
- Basic Analytics.
- Media upload.
- SEO system.
- Sitemap.
- Structured data.
- Responsive design.
- Reduced motion.
- Security basics.
- Tests.

---

# 100. Phase 2

مميزات يمكن إضافتها لاحقاً:

- Multi-language.
- Newsletter.
- Scheduled Posts.
- Advanced Analytics.
- Article comments.
- Public API.
- Advanced search.
- AI-assisted writing.
- Content recommendations.
- GitHub integration.
- Resume generator.
- Download CV.
- Testimonials.
- Newsletter automation.

لا تضفها إلى V1 إلا إذا كان هناك سبب واضح.

---

# 101. Development Phases

## Phase 0 — Discovery

قبل كتابة الكود:

- Review this document.
- Confirm content.
- Confirm dates.
- Define sitemap.
- Create wireframes.
- Create 3D storyboard.
- Define design tokens.

---

## Phase 1 — Design System

ابنِ:

- Typography.
- Colors.
- Buttons.
- Inputs.
- Cards.
- Layout.
- Navigation.
- Spacing.
- Responsive rules.

ثم اعمل Prototype للـ Home.

---

## Phase 2 — Core Backend

- PostgreSQL.
- ORM.
- Auth.
- Schema.
- Blog.
- Projects.
- Messages.
- Settings.

---

## Phase 3 — Admin

- Login.
- Dashboard.
- Blog editor.
- Projects.
- Media.
- Messages.
- Analytics.

---

## Phase 4 — Public Site

- Home.
- About.
- Projects.
- Blog.
- Contact.

بدون 3D معقد أولاً.

تأكد أن الموقع يعمل كنظام كامل.

---

## Phase 5 — 3D Layer

بعد استقرار المحتوى:

- Build Journey canvas.
- Build chapters.
- Camera path.
- Scroll synchronization.
- Performance optimization.
- Mobile fallback.

---

## Phase 6 — SEO & Performance

- Metadata.
- JSON-LD.
- Sitemap.
- RSS.
- Caching.
- ISR.
- Revalidation.
- Image optimization.
- Bundle analysis.

---

## Phase 7 — Security & QA

- Auth audit.
- Rate limiting.
- Upload validation.
- XSS testing.
- Form abuse testing.
- E2E tests.
- Cross-browser testing.

---

# 102. AI Agent Instructions

إلى Hermes Agent:

لا تبدأ مباشرة بإنشاء ملفات عشوائية.

نفذ المشروع كمهندس Software + Product + UI/UX.

## Step 1

اقرأ هذا الملف بالكامل.

## Step 2

أنشئ:

```text
ARCHITECTURE.md
DATABASE.md
DESIGN_SYSTEM.md
3D_STORYBOARD.md
IMPLEMENTATION_PLAN.md
```

قبل الدخول في التنفيذ الكامل.

## Step 3

اعمل خطة واضحة للـ MVP.

## Step 4

ابنِ Design System وPublic Skeleton.

## Step 5

نفذ Backend وAdmin.

## Step 6

نفذ 3D Story.

## Step 7

اختبر.

---

# 103. Important Instructions to Agent

لا تفترض بيانات شخصية غير موجودة.

إذا لم يوجد:

- رقم هاتف.
- رابط LinkedIn.
- GitHub.
- صورة.
- بريد.
- وصف نهائي.

استخدم Placeholder واضح داخل Seed Data أو اطلب البيانات، ولا تخترعها.

---

# 104. Coding Standards

المشروع يجب أن يستخدم:

- TypeScript strict mode.
- Clean naming.
- Reusable components.
- Service separation.
- No giant components.
- No duplicated business logic.
- Consistent error handling.
- Environment validation.
- Clear README.

---

# 105. No Overengineering

لا تنشئ:

- Microservices.
- Kafka.
- Kubernetes.
- Event bus.

لهذا الموقع.

الـ Architecture يجب أن تكون قوية لكن مناسبة للحجم.

---

# 106. Design Quality Gate

لا يعتبر المشروع جاهزاً إذا كان:

- Template تقليدي.
- مجرد Cards.
- 3D Decorative فقط.
- غير متجاوب.
- بطيء.
- النص غير واضح.
- اللون الأحمر مبالغاً فيه.

يجب أن يمتلك Visual Identity حقيقية.

---

# 107. 3D Quality Gate

كل Chapter يجب أن يجيب على سؤال:

> What changed in this stage of the journey?

إذا لم يضيف المشهد معنى للقصة، أزله.

---

# 108. Performance Quality Gate

اختبر Home بدون Cache.

إذا تسبب الـ 3D في تجربة سيئة على الهاتف:

قم بتقليل الجودة.

الأداء أهم من استعراض المؤثرات.

---

# 109. SEO Quality Gate

قبل إطلاق أي مقال تأكد من:

- Unique title.
- Meta description.
- Canonical.
- Correct slug.
- H1 واحد.
- Structured data.
- OG image.
- Internal links.
- Image alt.
- Sitemap inclusion.

---

# 110. Security Quality Gate

قبل Production:

- Admin protected.
- Password secure.
- Database private.
- Rate limits.
- Upload restrictions.
- No secrets exposed.
- No unsafe HTML.
- Contact spam protection.
- Production env separated.

---

# 111. Definition of Done

المشروع يعتبر جاهزاً فقط عندما:

1. يعمل الموقع العام بدون أخطاء.
2. تعمل تجربة 3D بسلاسة.
3. يوجد Mobile fallback.
4. يستطيع Admin تسجيل الدخول.
5. يستطيع إنشاء مقال.
6. يستطيع تعديل المقال.
7. يستطيع نشر المقال.
8. يظهر المقال تلقائياً للزائر.
9. يتم Revalidate للمحتوى.
10. يستطيع الزائر إرسال رسالة.
11. تصل الرسالة إلى Dashboard.
12. يتم إرسال Email Notification.
13. تظهر Analytics.
14. Sitemap يعمل.
15. Metadata صحيحة.
16. Structured Data صحيحة.
17. صفحات Admin لا تتم فهرستها.
18. الاختبارات الأساسية تمر بنجاح.
19. لا توجد Secrets في Frontend.
20. الأداء مقبول على Desktop وMobile.

---

# 112. النتيجة النهائية المتوقعة

المطلوب النهائي ليس:

**Portfolio Website**

بل:

> **Interactive Personal Digital Experience**

تعرض تطور صاحب الموقع من خريج تقنية معلومات إلى CTO، وتوضح كيف انتقل من استخدام الأدوات إلى تحليل الأنظمة ثم بناء المنتجات وقيادة التقنية.

الموقع نفسه يجب أن يكون دليلاً على:

- Software Engineering.
- Product Thinking.
- System Architecture.
- UI/UX Awareness.
- Performance Engineering.
- SEO.
- Technical Leadership.

---

# 113. البيانات المهنية الأساسية المعتمدة في هذا المستند

## التعليم

- Bachelor's Degree in Information Technology.
- Al-Hikma University.
- Graduation: 2024.

## WEPS

### IT Technical Support
September 2024 – December 2024.

### Software Analysis & Design
January 2025 – March 2025.

### Digital Marketing / Growth
March 2025 – June 2025.

### Marketing Team Lead
June 2025 – September 2025.

### WEPS Shipping Calculator Development
September 2025 – December 2025.

### Software Engineering
Late 2025 / Early 2026 – March 2026.
تاريخ البداية النهائي يحتاج تثبيت عند إدخال السيرة النهائية.

### CTO
March 2026 – Present.

---

# 114. أهم الإنجازات التي يجب إبرازها

1. بناء Tracking System أولي باستخدام Wix + JavaScript وربطه بـ Monday.com.
2. تحليل عمليات الشركة وتحويلها إلى Software Requirements.
3. تصميم مخططات النظام وتوثيقها.
4. التواصل مع مهندسين وتقييم عروض بناء النظام.
5. العمل في Growth وإطلاق حملات لحاسبة أسعار الشحن.
6. قيادة فريق Marketing صغير.
7. التعامل مع Leads والعملاء وإغلاق صفقات.
8. تطوير WEPS Shipping Calculator.
9. تحويل الحاسبة إلى منصة لوجستية متكاملة.
10. تقليل الاعتماد على Wix وMonday ببناء نظام داخلي مستقل.
11. بناء المنصة باستخدام Next.js / Node.js / PostgreSQL.
12. العمل على Authentication / APIs / Webhooks / Data Protection.
13. تولي مسؤولية التقنية كـ CTO.
14. إدارة التحليل والتصميم والبرمجة والاختبار والنشر والبنية التحتية والأمان والنسخ الاحتياطي.

---

# 115. القرار التقني النهائي المبدئي

```text
Framework:
Next.js + TypeScript

UI:
React
Tailwind CSS
Custom Design System
shadcn/ui / Radix primitives where useful

3D:
Three.js
React Three Fiber
Drei

Animation:
GSAP + ScrollTrigger
Motion for UI interactions

Database:
PostgreSQL

ORM:
Prisma

Validation:
Zod

Forms:
React Hook Form

Editor:
TipTap

Auth:
Trusted Next.js-compatible authentication solution

Media:
Cloudinary / R2 / S3-compatible object storage

Email:
Resend / Postmark / equivalent

Charts:
Recharts

Testing:
Vitest or equivalent
Playwright for E2E

Monitoring:
Sentry or equivalent if needed
```

يجب استخدام **أحدث إصدار Stable ومتوافق** من كل تقنية وقت التنفيذ، وعدم تثبيت Version قديم فقط لأنه موجود في مثال سابق.

---

# 116. المبدأ النهائي

عند وجود تعارض بين:

```text
Visual Effects
vs
Performance
```

اختر:

**Performance.**

عند وجود تعارض بين:

```text
3D
vs
Content Accessibility
```

اختر:

**Content Accessibility.**

عند وجود تعارض بين:

```text
Fancy Architecture
vs
Maintainability
```

اختر:

**Maintainability.**

وعند وجود تعارض بين:

```text
Template Speed
vs
Unique Identity
```

اختر:

**Unique Identity.**

---

## End of Specification

هذا المستند هو المرجع الرئيسي للمشروع.

أي قرار هندسي جديد يجب أن يحقق أربعة أهداف:

1. **Storytelling**
2. **Performance**
3. **SEO**
4. **Maintainability**

ولا يتم إضافة تقنية أو مكتبة لمجرد أنها شائعة؛ يجب أن يكون لها دور واضح في المشروع.
