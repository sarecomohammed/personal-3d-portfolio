# نظام التصميم — Personal 3D Portfolio

> **الحالة:** اتجاه تصميمي مقترح للاعتماد قبل بناء الواجهة والـ3D  
> **المرجع:** `PROJECT_SPEC.md`  
> **النطاق:** الموقع العام، المدونة، لوحة الإدارة، التجربة ثلاثية الأبعاد، حالات النظام  
> **قاعدة المحتوى:** لا يُعرض اسم أو صورة أو بريد أو رقم هاتف أو رابط اجتماعي قبل توفيره واعتماده. تستخدم النماذج في التصميم حقولًا وصفية مثل `[الاسم المعتمد]` فقط، ولا تُنشر هذه الحقول كنسخة نهائية.

---

## 1. Design thesis — من تشغيل الأنظمة إلى امتلاك المنظومة

هذا الموقع ليس سيرة ذاتية فوق خلفية سوداء، وليس معرض مؤثرات مستقبلية. أطروحته البصرية هي:

> **كل مرحلة مهنية غيّرت موضع صاحب الموقع من عنصر يتعامل مع نظام قائم، إلى شخص يفهم تدفقه، ثم يبنيه، ثم يقود التقنية التي تشغّله.**

تُترجم هذه الفكرة إلى واجهة ذات طبقتين واضحتين:

1. **طبقة الدليل:** محتوى HTML صريح، هادئ، قابل للقراءة والفهرسة، يعرض ما تغيّر وما تم بناؤه وما كانت النتيجة.
2. **طبقة التحوّل:** مسار بصري/ثلاثي الأبعاد يغيّر مادته وبنيته مع الفصول؛ لا يضيف معلومة جديدة غير موجودة نصيًا، لكنه يجعل التحول مفهومًا في لحظة.

الأسود هو مساحة العمل والتركيز، والأبيض هو المعرفة القابلة للقراءة، والأحمر يعني شيئًا واحدًا فقط: **النقطة التي يحدث عندها تغيير أو قرار أو فعل الآن**. الأحمر ليس مزاجًا عامًا ولا ضوء نيون دائمًا.

### مبادئ حاكمة

- **الدليل قبل الادعاء:** الإنجاز، الدور، والسياق قبل العبارات التسويقية.
- **فصل ثم تجميع:** تتكشف القدرات منفصلة عبر الرحلة، ثم تتجمع فقط في فصل CTO.
- **الحركة لها فعل:** انتقال، ربط، تفكيك، تجميع، أو تسليم؛ لا جسيمات عشوائية.
- **الـ3D تعزيز لا بوابة:** القصة كاملة دون WebGL أو JavaScript.
- **مظهر عام سينمائي، إدارة عملية:** نفس الهوية، لكن بقواعد كثافة وحركة مختلفة.
- **الجرأة في توقيع واحد:** لا gradients زخرفية، لا glassmorphism متكرر، لا شبكة cards متجانسة كحل افتراضي.

---

## 2. التوقيع البصري — The Operations Spine / العمود التشغيلي

### الفكرة

خط مادي واحد يبدأ في الـHero كـ**سلك تشخيص رفيع غير مكتمل**، ويمر رأسيًا/عمقيًا عبر الفصول. لا يبقى خطًا تجميليًا؛ تتغير وظيفته ومادته وفق ما تعلّمه صاحب الموقع:

| الفصل | شكل العمود | المعنى |
|---|---|---|
| Education | شبكة نقاط تبحث عن اتصال | المعرفة لم تدخل التشغيل بعد |
| Support | سلك بيانات يصل أدوات قائمة | تشغيل وربط الموجود |
| Analysis | خط يتحول إلى مخطط تدفق بعُقد وقرارات | فهم العمليات قبل البناء |
| Growth | مسار دخول/خروج مع قياس واضح | ربط المنتج بالسلوك والطلب |
| Team Lead | مسارات فرعية تعود إلى نقطة تنسيق | قيادة أشخاص ونتائج |
| Calculator | سكة تحمل طردًا عبر عقدة حساب | تحويل القواعد إلى منتج يستخدمه العميل |
| Engineering | يتفكك الربط القديم ثم يعاد كطبقات Frontend/API/Auth/DB | امتلاك النظام بدل ترقيعه |
| CTO | تتجمع الطبقات حول Core مستقر | قيادة المنظومة كاملة |

### حضوره في الواجهة

- في Desktop، العمود يحتل مسارًا ثابتًا داخل Grid، لا منتصف الشاشة بالضرورة. يتبادل النص والـ3D جانبيه بحسب الفصل.
- في Mobile، يصبح مؤشر تقدم أفقيًا قصيرًا أعلى الفصل مع اسم المرحلة؛ لا يحاول تقليد الرحلة المكتبية.
- في صفحات المشاريع، يتحول إلى **خط أثر** يربط: المشكلة ← القرار ← البنية ← النتيجة.
- في المقالات، يختفي كعنصر متحرك ويبقى كقاعدة تحريرية: خط هامشي يربط العناوين داخل Table of Contents.
- في Admin، يُختزل إلى شريط حالة رفيع ثابت: غير منشور / تغييرات غير محفوظة / منشور. لا يوجد 3D.

### قواعد تمنع تحوله إلى زخرفة Cyberpunk

- لا Glow ممتد حول العمود؛ توهج محلي بحد أقصى `12px` عند العقدة النشطة فقط.
- لا scanlines، لا chromatic aberration، لا glitch text، لا HUD مزيف.
- لا يتحرك إن لم يتغير معنى الفصل.
- الأحمر يظهر في العقدة النشطة فقط؛ المقاطع المكتملة فضية باهتة، والمقبلة حدود داكنة.
- كل تحول له وصف نصي مكافئ في DOM وعنوان فصل واضح.

### جملة الاختبار

إذا حُذف العمود وبقي المعنى كاملًا فالتجربة قابلة للوصول؛ وإذا بقي العمود بلا محتوى فلا ينبغي أن يروي قصة مستقلة. هذه العلاقة مقصودة.

---

## 3. نظام الألوان

### 3.1 Core tokens

```css
:root {
  color-scheme: dark;

  /* Foundation */
  --color-ink-950: #070707;  /* page canvas */
  --color-ink-900: #0B0B0B;  /* chapter alternation */
  --color-ink-850: #0F0F0F;  /* admin sidebar */
  --color-ink-800: #121212;  /* raised functional surface */
  --color-ink-750: #171717;  /* hover/selected neutral */
  --color-ink-700: #1D1D1D;  /* pressed surface */

  /* Text */
  --color-paper-100: #F2F2F0; /* primary text */
  --color-paper-300: #D3D3CF; /* article lead / strong secondary */
  --color-paper-500: #B7B7B2; /* secondary text */
  --color-paper-650: #8C8C87; /* metadata; passes AA on canvas */
  --color-paper-800: #5E5E5A; /* disabled only; not body text */

  /* Borders and structure */
  --color-line-subtle: #202020;
  --color-line-default: #2A2A2A;
  --color-line-strong: #3A3A38;
  --color-line-inverse: #71716C;

  /* The only chromatic accent */
  --color-red-700: #8F171C;   /* pressed / dark fill */
  --color-red-600: #B32027;   /* accessible solid CTA fill */
  --color-red-500: #E31B23;   /* brand node, large graphics only */
  --color-red-400: #FF4D55;   /* text/link/focus on black */
  --color-red-alpha-16: rgb(227 27 35 / 16%);
  --color-red-alpha-08: rgb(227 27 35 / 8%);

  /* Semantic aliases */
  --bg-canvas: var(--color-ink-950);
  --bg-section: var(--color-ink-900);
  --bg-surface: var(--color-ink-800);
  --bg-surface-hover: var(--color-ink-750);
  --text-primary: var(--color-paper-100);
  --text-secondary: var(--color-paper-500);
  --text-muted: var(--color-paper-650);
  --border-subtle: var(--color-line-subtle);
  --border-default: var(--color-line-default);
  --accent: var(--color-red-500);
  --accent-readable: var(--color-red-400);
  --action-fill: var(--color-red-600);
  --focus-ring: var(--color-red-400);
  --danger: var(--color-red-400);
}
```

### 3.2 الاستعمال

- الأحمر لا يتجاوز بصريًا نحو **8% من مساحة أي viewport**، باستثناء صورة مشروع تحتوي الأحمر أصلًا.
- `red-400` للنص التفاعلي والحواف فوق الأسود، و`red-600` لخلفية CTA مع نص أبيض.
- `red-500` صالح للعقد الكبيرة أو الخطوط غير النصية؛ لا يستخدم لنص صغير على الأسود لأن نسبة تباينه غير كافية لـAA للنص العادي.
- النجاح والمعلومات والمحايد لا تضيف أخضر أو أزرق إلى الهوية:
  - نجاح: أيقونة check + نص واضح + حد `line-strong`.
  - معلومة: أيقونة info + سطح محايد.
  - تحذير قابل للاسترجاع: نص/أيقونة حمراء دون خلفية حمراء ممتدة.
  - خطأ مانع: حد أحمر + رسالة مباشرة + `aria-describedby`.
- Charts أحادية اللون: رماديان + أحمر للسلسلة المختارة أو النقطة الحالية. تُفرّق السلاسل أيضًا بنمط الخط، السمك، أو markers.
- لا gradients لأسطح الواجهة. الاستثناء الوحيد: falloff ضوئي في الـ3D ناتج عن الإضاءة الفيزيائية، لا CSS gradient زخرفي.

### 3.3 نسب تباين مرجعية

تم اعتماد أزواج الواجهة الأساسية بالقيم التالية:

- `paper-100` على `ink-950`: **17.97:1**.
- `paper-500` على `ink-950`: **10.00:1**.
- `paper-650` على `ink-950`: **5.96:1**.
- `red-400` على `ink-950`: **6.18:1**.
- نص أبيض على `red-600`: **6.66:1**.

يجب إعادة فحص التباين إذا تغيرت القيم، مع اختبار الحالات الفعلية لا لوحة الألوان فقط.

---

## 4. Typography

### 4.1 العائلتان المقترحتان

1. **Alexandria Variable** — للعناوين، النص، الأزرار، الواجهة، والعربية والإنجليزية. اختيارها يتيح شخصية هندسية من دون التضحية بوضوح العربية، ويمنع اختلاف الهوية بين RTL وLTR.
2. **IBM Plex Mono** — للأرقام، التواريخ، المسميات التقنية، مقتطفات الكود، وبيانات Admin الصغيرة. لا تستخدم لفقرات طويلة ولا كزخرفة “terminal”.

> **قابل للتغيير بعد الاعتماد:** يجب عمل Type specimen حقيقي بالاسم النهائي، المسمى، فقرة عربية، فقرة إنجليزية، عنوان مقال طويل، وأرقام Dashboard. إذا لم تمنح Alexandria الوزن المطلوب للنص الطويل، يُستبدل الزوج بالكامل أو يُعاد توزيع الأدوار دون إضافة عائلة ثالثة. التنفيذ عبر `next/font` مع subsets المطلوبة وfallback محلي.

```css
--font-sans: "Alexandria", "Noto Sans Arabic", system-ui, sans-serif;
--font-mono: "IBM Plex Mono", "SFMono-Regular", Consolas, monospace;
```

### 4.2 المقياس

```css
--text-hero: clamp(3.25rem, 8vw, 8.5rem); /* 52–136 */
--text-display: clamp(2.5rem, 5.4vw, 5.5rem); /* 40–88 */
--text-h1: clamp(2.25rem, 4vw, 4.5rem);       /* 36–72 */
--text-h2: clamp(1.75rem, 2.7vw, 3.25rem);    /* 28–52 */
--text-h3: clamp(1.375rem, 1.7vw, 2rem);      /* 22–32 */
--text-lead: clamp(1.125rem, 1.35vw, 1.375rem); /* 18–22 */
--text-body: 1rem;       /* 16 */
--text-body-lg: 1.125rem;/* 18 */
--text-small: 0.875rem;  /* 14 */
--text-label: 0.75rem;   /* 12 */
```

### 4.3 قواعد التنضيد

- Hero: وزن `550–650`، line-height `0.94–1.03` للإنجليزية و`1.08–1.16` للعربية، tracking سلبي خفيف للإنجليزية فقط.
- H1/H2: وزن `550–650`؛ لا تستخدم Bold 800 كحل دائم للهيبة.
- Body: وزن `350–450`، line-height `1.75` للعربية و`1.65` للإنجليزية.
- طول السطر: `58–72ch` للإنجليزية، و`42–62ch` للعربية حسب حجم الخط.
- Labels/metadata: Mono، uppercase فقط للإنجليزية القصيرة؛ العربية لا تُباعد حروفها اصطناعيًا.
- الأرقام الإحصائية تستخدم `font-variant-numeric: tabular-nums`.
- العنوان لا يُقسّم بصريًا كلمة كلمة بحركات مستقلة في قارئ الشاشة؛ التحريك على wrapper مع DOM نصي طبيعي.
- اتجاه الواجهة يُضبط من `dir` على مستوى المستند/المكون، وتستخدم خصائص CSS المنطقية (`margin-inline`, `inset-inline-start`).

---

## 5. Layout, grid, containers

### 5.1 Containers

```css
--container-reading: 46rem; /* article body */
--container-content: 76rem; /* public pages */
--container-wide: 92rem;    /* journey / projects */
--container-admin: 100rem;  /* dashboard */
--gutter: clamp(1rem, 3vw, 3rem);
```

- لا تمتد الفقرات مع Canvas؛ الطبقة المقروءة لها container مستقل.
- Hero وJourney يستعملان `wide`، بينما المقال `reading` مع TOC خارج مسار القراءة.
- على شاشات فائقة العرض يبقى المحتوى مقيدًا؛ الـ3D يمكن أن يستفيد من المساحة الإضافية دون دفع النص إلى الحواف.

### 5.2 Grid

- Desktop Journey: **12 عمودًا**، gutter `24–32px`.
  - العمود التشغيلي: عرض عمود واحد أو خط داخل gutter مركزي متغير.
  - نص الفصل: 4–5 أعمدة.
  - المشهد: 6–7 أعمدة.
- صفحات المحتوى: 12 عمودًا؛ العنوان 7–9، metadata في 2–3، body 6–7.
- Admin: Sidebar ثابت `248px`، content grid من 12 عمودًا، gaps `20–24px`.
- لا تُسوّى كل الكتل إلى rectangles متساوية. المشاريع Case Studies ذات إيقاع متعاقب، لا card grid متكرر.

### 5.3 Rhythm

```css
--space-0: 0;
--space-1: 0.25rem; /* 4 */
--space-2: 0.5rem;  /* 8 */
--space-3: 0.75rem; /* 12 */
--space-4: 1rem;    /* 16 */
--space-5: 1.25rem; /* 20 */
--space-6: 1.5rem;  /* 24 */
--space-8: 2rem;    /* 32 */
--space-10: 2.5rem; /* 40 */
--space-12: 3rem;   /* 48 */
--space-16: 4rem;   /* 64 */
--space-20: 5rem;   /* 80 */
--space-24: 6rem;   /* 96 */
--space-32: 8rem;   /* 128 */
--space-40: 10rem;  /* 160 */
```

- Public section spacing: `96–160px` Desktop، `64–96px` Tablet، `48–72px` Mobile.
- Admin page padding: `24–32px` Desktop، `16px` Mobile.
- كثافة Admin أعلى بوضوح؛ لا تُنسخ مسافات الرحلة إليه.

### 5.4 Radius, borders, shadows

```css
--radius-none: 0;
--radius-xs: 0.25rem;  /* tags, tiny controls */
--radius-sm: 0.5rem;   /* inputs, buttons */
--radius-md: 0.75rem;  /* dialog, editor shell */
--radius-pill: 999px;  /* status only, never generic buttons */

--border-hairline: 1px;
--border-emphasis: 2px;

--shadow-lift: 0 12px 36px rgb(0 0 0 / 34%);
--shadow-modal: 0 24px 80px rgb(0 0 0 / 60%);
--shadow-focus: 0 0 0 3px rgb(255 77 85 / 42%);
```

- الأسطح تُفصل غالبًا بالمساحة والخطوط، لا الظلال.
- لا blur backdrop عام. يمكن استخدام overlay أسود `82%` خلف Dialog بلا glass.
- عدم استدارة صور المشاريع افتراضيًا؛ الصورة وثيقة/مشهد وليست card لطيفة.

### 5.5 Z-index

```css
--z-base: 0;
--z-canvas: 10;
--z-content: 20;
--z-sticky: 40;
--z-header: 50;
--z-dropdown: 70;
--z-overlay: 80;
--z-modal: 90;
--z-toast: 100;
--z-debug: 999;
```

Canvas لا يتجاوز content، ولا يستقبل pointer events إلا في مناطق تفاعل محددة ومعلّمة.

---

## 6. Responsive system

```css
--bp-sm: 30rem;   /* 480 */
--bp-md: 48rem;   /* 768 */
--bp-lg: 64rem;   /* 1024 */
--bp-xl: 80rem;   /* 1280 */
--bp-2xl: 96rem;  /* 1536 */
```

### السلوك لا المقاس فقط

- **< 768:** مسار سردي عمود واحد، progress علوي، مشاهد مبسطة/صورة أو فيديو خفيف، navigation sheet كاملة، tap targets `44×44px` على الأقل.
- **768–1023:** نص فوق/بجوار visual حسب الفصل، Canvas محدود، TOC للمقال قابل للطي، Admin sidebar يتحول إلى drawer.
- **1024–1279:** Journey 12-column مع مشهد pinned إن كان الأداء مناسبًا.
- **≥1280:** المساحة السينمائية الكاملة، rail جانبي للفصول، لكن reading width لا يزيد.
- **≥1536:** تكبر الهوامش لا أحجام النص بلا سقف؛ لا تملأ الفراغ بكائنات 3D.

### قواعد Device/Capability

- القرار يعتمد على القدرة لا العرض فقط: `prefers-reduced-motion`، WebGL availability، memory/performance sampling.
- Mobile لا يشغّل نسخة Desktop منخفضة الدقة فقط؛ له camera path أقصر، lights أقل، particles صفر أو شبه صفر، وfallback ثابت.
- عند فشل Canvas تظهر الصورة/الرسم التخطيطي مع نفس HTML، ولا يتغير ترتيب المحتوى.

---

## 7. Public vs Admin visual grammar

| البعد | الموقع العام | لوحة الإدارة |
|---|---|---|
| الهدف | فهم الرحلة والثقة بالقدرة | إنجاز مهمة بسرعة ودقة |
| الإيقاع | مساحات كبيرة، فصول، توقفات | كثيف، predictable، شبكي |
| الأسود | Canvas عميق ومتغير قليلًا | أسطح واضحة للفصل الوظيفي |
| الأحمر | لحظة التحول وCTA الحالي | selection، focus، danger، unsaved |
| 3D | مرتبط بالقصة | ممنوع |
| الحركة | GSAP للفصول + Motion للواجهة | Motion قصير فقط، لا scroll choreography |
| الحدود | خطوط بنيوية ممتدة | حدود جداول/حقول عملية |
| المحتوى | سرد + دليل + case study | labels، statuses، actions، data |
| الصور | كبيرة، موثقة، ذات caption | thumbnails ثابتة ونسب واضحة |

قاعدة: **يشتركان في tokens والخط والنبرة، لا في composition.**

---

## 8. المكونات وحالاتها

### 8.1 Buttons

#### Primary action
- خلفية `action-fill`، نص أبيض، radius `sm`، ارتفاع `48px` Public / `40px` Admin.
- Hover: `red-500` فقط إذا بقي التباين مناسبًا للنص الكبير؛ الأفضل رفع الضوء/الحد دون قفزة لون.
- Active: `red-700` + translateY `1px`.
- Focus-visible: outline `2px red-400` مع offset `3px`؛ لا يعتمد على shadow وحده.
- Loading: يبقى العرض ثابتًا، spinner + فعل مستمر مثل “جارٍ النشر”، ويُعطل التكرار.
- Disabled: سطح `ink-700` ونص `paper-800`، `cursor: not-allowed`، ولا tooltip بدل السبب إن كان السبب مهمًا.

#### Secondary
- شفاف، حد `line-strong`، نص `paper-100`.
- Hover: سطح `ink-750`، لا يتحول إلى أحمر كامل.

#### Text action
- نص `red-400` أو `paper-100` مع underline offset؛ السهم يتحرك `2–4px` فقط.

#### Destructive
- لا يستخدم الأحمر الممتلئ في القائمة الأولية. يظهر داخل confirmation فقط كزر واضح “حذف نهائي”.

### 8.2 Links

- داخل المقال: underline حقيقي، `red-400`، ليس اللون وحده.
- Navigation: active عبر نص فاتح + node أحمر/خط سفلي، مع `aria-current`.
- External link: أيقونة صغيرة ونص accessible يوضح أنه يفتح جهة خارجية عند الحاجة.

### 8.3 Navigation

- Public header: كلمة/هوية نصية معتمدة لاحقًا، روابط أساسية، CTA واحد. يصبح سطحًا أسود opaque عند scroll، لا glass blur.
- Journey rail: الفصل الحالي، المكتمل، القادم؛ قابل للنقر والقفز، ويحدّث `aria-current="step"`.
- Mobile sheet: عنوان واضح، زر إغلاق أول/آخر focus loop، روابط بارتفاع ≥48px.
- Admin sidebar: مجموعات وظيفية ثابتة، active row عبر border inline أحمر + سطح محايد، لا 3D icons.

### 8.4 Content blocks بدل “cards” العامة

لا يوجد مكون `Card` واحد لكل شيء. توجد أنماط ذات وظيفة:

- **Evidence Strip:** رقم/نتيجة أو حقيقة مع label ومصدر/سياق، مفصول بخطوط أفقية.
- **Case Study Chapter:** عنوان ومشكلة/قرار/نتيجة مع media ممتد، غير محاط بصندوق.
- **Article Row:** صورة اختيارية، title، excerpt، date، reading time؛ الصفوف تفصلها rules.
- **Metric Tile (Admin فقط):** label، value، comparison، منطقة click واضحة إن كانت actionable.
- **Status Block:** أيقونة + حالة + الإجراء التالي، لا decoration.

### 8.5 Tags, badges, statuses

- Tag موضوعي: حد رمادي، radius `xs`، mono 12–13px.
- Status: icon + label؛ اللون مساعد فقط.
- حالات المقال: Draft = دائرة فارغة، Published = check، Archived = خط/أرشيف. الأحمر لـunsaved أو action required، لا لكل status.

### 8.6 Dialog, dropdown, tooltip, toast

- Dialog: سطح `ink-800`، border `line-strong`، max-width مرتبط بالمهمة، focus trap، Escape يغلق إلا أثناء إجراء غير قابل للمقاطعة.
- Dropdown: حد واضح، keyboard arrows، selected check، لا animation تتجاوز `140ms`.
- Tooltip: للمساعدة التكميلية فقط؛ لا يحمل label ضروريًا.
- Toast: نتيجة واحدة محددة: “نُشر المقال.” / “تعذر رفع الصورة. أعد المحاولة.” مع action عند الإمكان. لا تستخدم toast للأخطاء التي تخص حقلًا بعينه.

### 8.7 Tables

- Header ثابت في القوائم الطويلة، row height `48–56px`.
- تحديد الصفوف عبر checkbox ذو label مخفي صحيح.
- actions المهمة ظاهرة؛ القائمة الثلاثية للثانوي فقط.
- على Mobile تتحول جداول المحتوى إلى صفوف key/value أو horizontal scroll معلّم، لا تخفي أعمدة حرجة بصمت.
- loading skeleton يحافظ على عرض الأعمدة.

### 8.8 Pagination

- أزرار “السابق/التالي” بأسماء، أرقام الصفحات عند الحاجة.
- لا infinite scroll في Admin. Blog يمكن Load More مع URL/history قابل للاسترجاع، والأفضل pagination للفهرسة.

---

## 9. Forms

### Anatomy

```text
Label
Optional hint / expected format
[ Input value                              ]
Error or remaining characters
```

- label دائم فوق الحقل؛ placeholder مثال لا بديل عن label.
- ارتفاع input `48px` Public و`40–44px` Admin.
- خلفية `ink-800`، حد `line-default`؛ hover `line-strong`؛ focus border `red-400` + outline خارجي.
- رسائل الخطأ تذكر المشكلة وطريقة الإصلاح: “أدخل بريدًا بصيغة name@example.com.” لا “Invalid input”.
- validation على blur أو submit؛ لا تعرض أخطاء قبل تفاعل المستخدم.
- required موضح نصيًا، لا بالنجمة وحدها.
- autofill يعاد تصميمه بما يحافظ على التباين.
- RTL/LTR للحقل حسب نوع البيانات؛ البريد والرابط والكود `dir="ltr"` حتى داخل العربية.

### Contact

- صف واحد/عمودان فقط حيث يناسب؛ Message بعرض كامل.
- الزر يوضح الفعل: “إرسال الرسالة”.
- بعد النجاح يُستبدل النموذج بحالة نجاح واضحة وإمكانية إرسال رسالة أخرى، مع حفظ البيانات أولًا قبل إشعار البريد وفق المواصفات.
- Honeypot غير مرئي بصريًا ومخفي بطريقة لا تربك قارئ الشاشة.

### Login

- هادئ ومباشر؛ لا Canvas ولا شعار ضخم.
- الأخطاء عامة أمنيًا: “تعذر تسجيل الدخول بهذه البيانات.”
- Caps Lock hint اختياري، ودعم password manager إلزامي.

### Upload

- Dropzone ليست الطريقة الوحيدة؛ زر “اختيار ملفات”.
- قبل الرفع: نوع/حجم مسموحان. أثناءه: progress رقمي. بعده: preview + alt field + retry/remove.
- failure لكل ملف، لا تفشل المجموعة كلها بلا تفصيل.

---

## 10. Blog editor — TipTap

### البنية

- Header ثابت: عنوان المقال، الحالة، “حفظ مسودة”، “معاينة”، “نشر”.
- منطقة الكتابة مركزية بعرض `720–780px` على سطح هادئ.
- شريط الأدوات grouped: text / structure / insert / history؛ labels في tooltips و`aria-label`.
- SEO، التصنيف، الصورة، والحالة في panel جانبي قابل للطي، لا تزاحم الكتابة.
- autosave يعرض: “محفوظ” / “جارٍ الحفظ” / “تعذر الحفظ — إعادة المحاولة”.
- counter للعنوان والوصف إرشادي لا عقابي إلا عند حدود فعلية.

### محتوى المحرر

- يعكس typography المقال الحقيقي قدر الإمكان.
- Code block بـIBM Plex Mono وسطح `ink-950`، زر copy، language label.
- Quote بخط inline قوي، لا علامات اقتباس ضخمة زخرفية.
- Callout محايد؛ danger فقط يستخدم الأحمر.
- الصور تعرض caption وalt status؛ لا يسمح بالنشر مع alt مفقود لصورة دلالية.
- embed من allowlist فقط، ويظهر fallback link في المعاينة.
- Table عند الاستقرار فقط؛ controls keyboard accessible.

### حالات النشر

1. **Draft:** حفظ مرن.
2. **Publish preflight:** title، slug، excerpt، cover/OG حسب السياسة، SEO، canonical، heading hierarchy، alt، روابط.
3. **Publishing:** disable duplicate action مع progress.
4. **Success:** رابط المقال ووقت النشر.
5. **Partial failure:** إذا حُفظ المقال وفشل revalidation، تُعرض الحالة كما هي ولا تدعي نجاح الظهور العام؛ توفر إعادة التحقق.

---

## 11. Charts and analytics

- Recharts أو ما يعادله داخل Admin فقط.
- Chart canvas أبيض/رمادي على أسود، grid lines `line-subtle`.
- السلسلة الأساسية `paper-500`، المختارة `red-400`؛ مقارنة إضافية dashed لا لون جديد.
- لا area gradient، لا 3D charts، لا pie متعدد الألوان. استخدم bar/line/list حسب السؤال.
- كل chart له عنوان يذكر المقياس والفترة، summary نصي، ووحدة واضحة.
- tooltip keyboard/focus accessible حيث تدعم المكتبة، وجدول بيانات أو قائمة بديلة.
- المحور والتواريخ بـMono، حجم لا يقل عن 12px وتباين AA.
- empty: “لا توجد زيارات في هذه الفترة.” + تغيير الفترة.
- partial data: banner صريح بتاريخ آخر تحديث.

---

## 12. Motion system

### 12.1 الفصل بين الأدوات

#### GSAP + ScrollTrigger — للرحلة فقط

يملك:
- تقدم الفصول وربطه بالتمرير.
- pinning للـCanvas/المشهد عند الحاجة.
- camera path والتحولات بين المواد والعُقد.
- لحظة تفكيك Wix → Monday → Calculator وإعادة تجميع Architecture.
- التجميع النهائي حول Core في CTO.

لا يملك:
- hover زر، dropdown، toast، dialog، tabs، sidebar.

#### Motion — للواجهة

يملك:
- فتح/إغلاق menu وdialog.
- تبديل tabs/panels.
- دخول نتائج البحث والقوائم عند تغير البيانات.
- feedback صغير للأزرار وaccordion.
- page UI transitions الخفيفة، دون تحريك Canvas.

لا يملك:
- scroll-driven camera أو chapter timeline.

### 12.2 Durations and easing

```css
--motion-instant: 80ms;
--motion-fast: 140ms;
--motion-base: 220ms;
--motion-slow: 360ms;
--ease-standard: cubic-bezier(.2,.8,.2,1);
--ease-enter: cubic-bezier(.16,1,.3,1);
--ease-exit: cubic-bezier(.4,0,1,1);
```

- UI لا تتجاوز غالبًا `220ms`.
- انتقال الفصل `500–900ms` من الزمن الفعلي، لكن progress مربوط بالتمرير وليس autoplay.
- لا bounce في واجهة CTO/منتج.
- لا تحريك layout إن أمكن؛ transform/opacity فقط للواجهة.
- magnetic CTA بحد أقصى `4px` وعلى pointer دقيق فقط، ويُلغى reduced motion.

### 12.3 رحلة GSAP المقترحة

لكل فصل Timeline مستقل ذو labels، وتجمعها controller واحد:

```text
chapter.enter
  → spine.materialChange
  → evidence.reveal
  → scene.action
  → chapter.hold
  → chapter.exit
```

- النص يدخل قبل أو بالتزامن مع الفعل البصري، لا بعده.
- لا pin طويل يحبس الزائر؛ إجمالي الفصل 70–140vh حسب المحتوى.
- deep links إلى الفصول تعمل دون إجبار المستخدم على تشغيل كامل السيناريو.
- تحديث hash/active chapter لا يلوث history في كل pixel.

### 12.4 Reduced motion

عند `prefers-reduced-motion: reduce`:

- إلغاء pinning وcamera fly-through وparallax وmagnetic effects.
- عرض الفصول كتسلسل طبيعي، مع صورة ثابتة/diagram لكل فصل.
- transitions ≤ `80ms` أو none.
- progress يحدث مع IntersectionObserver أو الروابط، لا timeline متحرك.
- لا autoplay للفيديو؛ controls واضحة.

---

## 13. Imagery and 3D material language

### 13.1 الصور

- الصورة الشخصية، عند توفيرها، تعامل كصورة تحريرية: ضوء اتجاهي، خلفية داكنة حقيقية أو مقصوصة بعناية، crop لا يخفي الوجه، وalt مناسب. لا تُنشأ صورة بديلة ولا silhouette يوحي بشخص بعينه.
- صور المشاريع أدلة: لقطات نظام، مخططات، تدفقات، قبل/بعد، أو عناصر حقيقية ذات caption وتاريخ/سياق عند توفره.
- لا صور stock لفرق تتصافح، شاشات كود وهمية، مدن مستقبلية، أو مستودعات غير مرتبطة بالمشروع.
- نسب مقترحة: Hero portrait `4:5`، project evidence `16:10` أو أصل الصورة، blog cover `16:9` مع safe area للعناوين الاجتماعية.

### 13.2 لغة المواد ثلاثية الأبعاد

ثلاث مواد فقط قدر الإمكان:

1. **Graphite:** أسطح تشغيلية خشنة قليلًا، roughness مرتفع، تمثل الأنظمة والبنية.
2. **Brushed alloy:** الوصلات/الطبقات التي أصبحت مستقرة وقابلة للصيانة.
3. **Signal red emissive:** عقدة نشطة أو مسار بيانات لحظي فقط؛ emissive منخفض بلا bloom واسع.

قواعد:
- إضاءة studio ذات key/fill/rim مقيدة، لا neon city.
- لا مرايا ولا زجاج وفير. الشفافية فقط لإظهار طبقات Architecture عند الحاجة.
- الخطوط والـlabels في DOM حيث أمكن، لا textures ضبابية داخل Canvas.
- ظلال baked أو محدودة، post-processing أدنى، grain ثابت خفيف فقط إذا لم يؤثر في النص والأداء.
- GLB/GLTF مضغوط، مواد معاد استخدامها، instancing للعقد، texture budget موثق.
- المشهد يشرح علاقة، لا يكرر أيقونات الأدوات كشعارات طافية.

### 13.3 Mobile/fallback

- لكل فصل poster/diagram مصمم من نفس المادة والمنظور.
- fallback ليس screenshot لواجهة Desktop مزدحمة؛ هو composition مستقل بسيط.
- لا يحمّل video fallback تلقائيًا على اتصال محدود دون قرار مناسب.

---

## 14. Iconography

- مجموعة واحدة outline، stroke `1.5–1.75px`، نهايات مستقيمة/مستديرة باعتدال، أحجام `16/20/24`.
- الاتجاهات المفضلة: Lucide أو مجموعة مماثلة كأساس وظيفي، مع **أيقونات مخصصة للعمود التشغيلي والعُقد** كي لا تصبح الهوية قالب shadcn.
- الأيقونة لا تستبدل النص في الأفعال الحرجة.
- الأيقونات الزخرفية ممنوعة؛ كل رمز يعني action/status/entity.
- RTL: تعكس أسهم الاتجاه والتنقل، ولا تعكس رموزًا عالمية مثل play أو external-link إلا وفق المعنى.
- لوجوهات التقنيات تستخدم كشعارات أصلية أحادية اللون وبحجم ثانوي، لا كحائط badges.

---

## 15. Copy tone

### الشخصية

- مهني، محدد، هادئ، واثق دون تضخيم.
- يصف التحول والقرار والنتيجة، لا قائمة buzzwords.
- “بنيت / حللت / ربطت / قدت / اختبرت” أقوى من “شغوف / مبتكر / خبير بكل شيء”.
- الجملة الرئيسية قصيرة، ثم دليل يمكن فحصه.

### قالب سرد الإنجاز

```text
السياق → ما لم يكن يعمل → القرار/الفعل → ما أصبح ممكنًا
```

مثال مبني على بيانات المواصفات لا كنص نهائي إلزامي:

> بدأ العمل من ربط أدوات قائمة لتتبع الشحنات. لاحقًا تحولت العمليات نفسها إلى متطلبات وبنية، ثم إلى حاسبة، ثم إلى منصة لوجستية داخلية متكاملة.

### UI copy

- الأزرار أفعال: “عرض الرحلة”، “قراءة دراسة الحالة”، “حفظ المسودة”، “نشر المقال”.
- لا “Submit”، لا “Click here”، ولا error مبهم.
- success يطابق الفعل: زر “نشر” ← “نُشر المقال”.
- العربية والإنجليزية تُكتبان طبيعيًا، لا ترجمة حرفية للحفاظ على نفس طول السطر.
- اسم الشخص، المسمى النهائي، الصورة، الوصف، الروابط ووسائل التواصل تظل حقولًا غير مكتملة حتى اعتمادها.

---

## 16. ASCII wireframes

### 16.1 Home — Desktop

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ [Identity text—بانتظار الاعتماد]     Journey  Projects  Blog  About  Contact    [CTA]    │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  [Name—بانتظار الاعتماد]                      │                                             │
│  Current role—بانتظار الاعتماد                ●── incomplete diagnostic line               │
│                                  │       [3D operational object / portrait بانتظار الاعتماد]│
│  One evidence-led sentence       │                                             │
│  [Explore journey] [Projects]    │                                             │
│                                  │                         Scroll ↓            │
├──────────────────────────────────┼──────────────────────────────────────────────┤
│  CHAPTER / SUPPORT               │                                             │
│  What changed                    ●──────── data connects existing tools        │
│  concise evidence + date         │       [scene action]                        │
│  [View evidence]                 │                                             │
├──────────────────────────────────┼──────────────────────────────────────────────┤
│                                  │  CHAPTER / ANALYSIS                         │
│      [flow becomes architecture] ├──●  What changed                            │
│                                  │      concise evidence + date                │
├──────────────────────────────────┼──────────────────────────────────────────────┤
│  CHAPTER / CALCULATOR            │                                             │
│  problem → decision → outcome    ●════ package crosses calculation node       │
│                                  │                                             │
├──────────────────────────────────┴──────────────────────────────────────────────┤
│             old links disassemble → platform layers assemble                  │
│                  Frontend / API / Auth / Database / Operations                │
├──────────────────────────────────────────────────────────────────────────────┤
│  CTO: previous capabilities converge around one stable core                   │
│  [Build something valuable—final wording بانتظار الاعتماد]   [Contact]                     │
├──────────────────────────────────────────────────────────────────────────────┤
│  Selected projects as full-width evidence rows — not equal cards              │
│  Blog / latest writing                     Footer links—only provided values   │
└──────────────────────────────────────────────────────────────────────────────┘

Side rail on wide screens:
[Education]—[Support]—[Analysis]—[Growth]—[Lead]—[Product]—[Engineering]—[CTO]
```

### 16.2 Home — Mobile / reduced motion

```text
┌──────────────────────────────┐
│ Identity—بانتظار الاعتماد        [Menu]   │
├──────────────────────────────┤
│ Name—بانتظار الاعتماد                     │
│ Current role—بانتظار الاعتماد             │
│ Evidence-led statement       │
│ [Explore journey]            │
│ [Static hero visual/بانتظار الاعتماد]     │
├──────────────────────────────┤
│ 02 / 08  SUPPORT    ━━━●──── │
│ What changed                 │
│ Evidence + dates             │
│ [purpose-built poster]       │
├──────────────────────────────┤
│ 03 / 08  ANALYSIS   ━━━━━●── │
│ What changed                 │
│ Evidence + dates             │
│ [architecture diagram]       │
├──────────────────────────────┤
│ ... natural document flow ...│
└──────────────────────────────┘
```

### 16.3 Blog listing

```text
┌────────────────────────────────────────────────────────────────────┐
│ BLOG                                                               │
│ Writing on software, products, logistics, and technical leadership │
│ [Search_________________________________________] [Category]        │
├────────────────────────────────────────────────────────────────────┤
│ FEATURED — if explicitly selected                                  │
│ [cover evidence]   Title                                           │
│                    Excerpt                                         │
│                    date · reading time · category   [Read]          │
├────────────────────────────────────────────────────────────────────┤
│ Latest                                                             │
│ Title and excerpt                         date · time     [→]       │
├────────────────────────────────────────────────────────────────────┤
│ Title and excerpt                         date · time     [→]       │
├────────────────────────────────────────────────────────────────────┤
│ [Previous]                    1  2  3                    [Next]      │
└────────────────────────────────────────────────────────────────────┘
```

### 16.4 Article

```text
┌────────────────────────────────────────────────────────────────────┐
│ Breadcrumb                                                         │
│ Category · date · reading time                                     │
│ Article title that may wrap naturally                              │
│ Standfirst                                                         │
│ [Cover / evidence + caption]                                       │
├───────────────┬────────────────────────────────────────────────────┤
│ ON THIS PAGE  │ Article body                                       │
│ ● Section A   │ H2                                                 │
│ ○ Section B   │ paragraphs, code, image, quote                     │
│ ○ Section C   │                                                    │
├───────────────┴────────────────────────────────────────────────────┤
│ Related writing / Previous / Next                                  │
└────────────────────────────────────────────────────────────────────┘
```

### 16.5 Admin dashboard

```text
┌───────────────┬──────────────────────────────────────────────────────────────┐
│ ADMIN         │ Page title              Search      [View site] [Account]   │
│ Dashboard  ●  ├──────────────────────────────────────────────────────────────┤
│ Analytics     │ [Visits] [Unread messages] [Published] [Drafts]             │
│ Blog          │                                                              │
│ Projects      │ Visits — 7 days                  Top pages                   │
│ Messages      │ ┌──────────────────────────┐     ┌──────────────────────┐    │
│ Media         │ │ accessible line chart    │     │ ranked text list     │    │
│ Content       │ └──────────────────────────┘     └──────────────────────┘    │
│ SEO           │                                                              │
│ Settings      │ Recent messages                 Recent posts                 │
│               │ sender / subject / status       title / status / updated     │
└───────────────┴──────────────────────────────────────────────────────────────┘
```

### 16.6 Admin editor

```text
┌───────────────┬──────────────────────────────────────────────────────────────┐
│ Admin nav     │ Post title     Saved ●   [Preview] [Save draft] [Publish]  │
├───────────────┼──────────────────────────────────────┬───────────────────────┤
│               │ H1 H2 B I Link Quote Code Image ... │ Settings              │
│               ├──────────────────────────────────────┤ Status                │
│               │                                      │ Slug                  │
│               │          Writing canvas              │ Category / Tags       │
│               │          720–780px wide              │ Cover / Alt           │
│               │                                      │ SEO fields / Preview  │
│               │                                      │ Indexing              │
└───────────────┴──────────────────────────────────────┴───────────────────────┘
```

---

## 17. Loading, empty, error, and offline-ish states

### Loading

- Hero text/header تظهر فورًا؛ مكان الـ3D يعرض graphite poster أو skeleton بنيوي، لا شاشة loader كاملة.
- progress للـ3D اختياري وصادق عند توفره؛ لا نسبة مزيفة. بعد حد زمني معقول يُعرض fallback.
- Skeleton يطابق layout النهائي ولا يومض. لا skeleton لفعل أسرع من `300ms` لتجنب flicker.
- Admin actions تستخدم pending محليًا؛ لا تجمد الصفحة كلها.

### Empty

كل empty state يجيب: ما هذه الصفحة؟ لماذا هي فارغة؟ ما الفعل التالي؟

- Blog admin: “لا توجد مقالات بعد.” + “إنشاء مسودة”.
- Search: “لا توجد نتائج لعبارة «…».” + إزالة الفلاتر.
- Messages: “لا توجد رسائل جديدة.” دون CTA مصطنع.
- Media: “ارفع أول ملف لاستخدامه في المقالات والمشاريع.” + قيود النوع والحجم.
- Chart: “لا توجد بيانات لهذه الفترة.” + تغيير المدة.

### Error

- 404 عام: صياغة هادئة مرتبطة بالمسار مثل “تعذر العثور على هذه الوجهة.” + العودة للرحلة/المدونة. لا مشهد 3D ثقيل.
- Error boundary عام: ما الذي تعذر + “إعادة المحاولة” + رابط آمن.
- Upload: اسم الملف، السبب، retry/remove.
- Contact email failure بعد حفظ الرسالة: الزائر يرى نجاح استلام الرسالة إذا حُفظت؛ يُسجل فشل الإشعار للإدارة دون ادعاء فقد الرسالة.
- Revalidation failure: Admin يرى أن المحتوى حُفظ لكن تحديث النسخة العامة تعذر، مع retry.
- لا تعرض stack traces أو IDs حساسة. يمكن عرض reference ID آمن للدعم.

### Network/interruption

- المحرر يحذر من تغييرات غير محفوظة.
- autosave queue لا يدعي “محفوظ” دون تأكيد الخادم.
- الأفعال غير idempotent تمنع النقر المكرر.

---

## 18. Accessibility

### الأساس

- WCAG 2.2 AA حد أدنى.
- landmarks صحيحة، skip link، H1 واحد، heading order منطقي.
- كل المحتوى الأساسي HTML حقيقي؛ Canvas `aria-hidden="true"` إذا لم يكن تفاعليًا، ووصف بديل للفعل المرئي.
- keyboard order يطابق الترتيب البصري. لا focus داخل عناصر Canvas غير لازمة.
- focus visible دائم باستخدام `red-400` وoutline/offset، ولا يختفي مع mouse CSS عالمي.
- target `44×44px` للمس على الأقل.
- النص حتى `200%` والواجهة حتى zoom `400%` دون فقد مهام أساسية.
- لا تمرير أفقي للمحتوى العام عند `320px` إلا code/table محدد ومعلّم.

### اللون والحركة

- اللون ليس الإشارة الوحيدة لأي حالة.
- `red-500` ليس لون نص عادي على الخلفية السوداء؛ `red-400` هو البديل المقروء.
- reduced motion كما في قسم الحركة، مع fallback كامل.
- blinking/flashing ممنوع.

### Forms/editor/charts

- errors مرتبطة بالحقول وتظهر في summary عند تعددها.
- editor toolbar يدعم keyboard ويعلن pressed states.
- charts لها summary/جدول بديل، ولا تعتمد على hover فقط.
- dialogs focus-trapped وتعيد focus للمصدر.
- announcements عبر `aria-live` مقتصدة: حفظ/نشر/خطأ، لا كل keystroke.

### لغتان واتجاهان

- `lang` و`dir` صحيحان لكل صفحة/مقطع.
- لا تخلط punctuation والرموز يدويًا؛ اختبر bidi للبريد والتواريخ والكود.
- الاختصارات الإنجليزية داخل العربية تُختبر بصريًا وقارئ شاشة.

---

## 19. Performance-aware design constraints

- النص والCTA لا ينتظران Canvas.
- initial route لا يحمل editor/admin/chart أو 3D assets غير المطلوبة.
- لا فيديو Hero تلقائي كحل افتراضي.
- الخطوط: أوزان variable محدودة وpreload لما يظهر أولًا فقط.
- الصور responsive مع dimensions وlazy loading تحت fold.
- Canvas DPR محدود، adaptive quality، pause خارج viewport.
- signature يجب أن يعمل كـCSS/SVG/HTML fallback؛ لا يعتمد على WebGL.
- أي effect يهدد LCP/INP أو readability يُحذف، لا “يُحسّن لاحقًا”.

---

## 20. QA checklist

### الهوية

- [ ] يمكن وصف الصفحة دون كلمات “cyberpunk”، “dashboard cards”، أو “black/red template”.
- [ ] العمود التشغيلي يغيّر وظيفته مع كل فصل ويشرح تحولًا حقيقيًا.
- [ ] الأحمر نقطة فعل/تحول فقط ولا يملأ الشاشة.
- [ ] لا gradients زخرفية، glassmorphism مفرط، glitch، scanlines، أو كائنات 3D عشوائية.
- [ ] المشاريع Case Studies/أدلة، لا شبكة cards متشابهة فقط.

### المحتوى

- [ ] لم يُخترع اسم أو صورة أو بريد أو هاتف أو رابط.
- [ ] كل تاريخ غير محسوم موضح في CMS ولا ينشر كحقيقة نهائية.
- [ ] كل ادعاء مهم مدعوم بسياق/إنجاز فعلي.
- [ ] العربية والإنجليزية طبيعيتان، لا ترجمة حرفية ركيكة.
- [ ] لا يظهر رابط social فارغ.

### Typography/layout

- [ ] لا توجد أكثر من عائلتين.
- [ ] تم اختبار specimen عربي/إنجليزي/أرقام/عنوان طويل.
- [ ] line length وline height مناسبان للغتين.
- [ ] يعمل RTL/LTR بخصائص منطقية.
- [ ] 320px، 768px، 1024px، 1280px، و1536px مختبرة.

### Components/states

- [ ] لكل مكون default/hover/active/focus/disabled/loading/error حيث ينطبق.
- [ ] focus ظاهر ولا يعتمد على اللون وحده.
- [ ] الجداول والقوائم تعمل بالكيبورد وعلى Mobile.
- [ ] dialogs/dropdowns تعيد focus وتدعم Escape.
- [ ] loading/empty/error توجه المستخدم ولا تستخدم رسائل مبهمة.

### Journey/3D/motion

- [ ] كل فصل يجيب: ما الذي تغير في هذه المرحلة؟
- [ ] النص الكامل موجود في DOM.
- [ ] GSAP للرحلة وMotion للواجهة بلا تداخل مسؤوليات.
- [ ] لا scroll trap ولا pinning مفرط.
- [ ] reduced motion يعرض وثيقة طبيعية كاملة.
- [ ] WebGL failure وlow-end/mobile fallbacks مختبرة.
- [ ] لا bloom/particles/post-processing غير ضروري.

### Accessibility

- [ ] فحص آلي + keyboard-only + قارئ شاشة يدوي للمهام الأساسية.
- [ ] contrast مطابق AA في الحالات الفعلية.
- [ ] zoom 200% و400%، text spacing، high contrast/forced colors عند الإمكان.
- [ ] touch targets ≥44px.
- [ ] editor وcharts لهما بدائل وإعلانات مناسبة.

### Admin

- [ ] لا 3D ولا transitions سينمائية.
- [ ] unsaved/saved/publishing/revalidation states صادقة.
- [ ] النشر يتضمن preflight SEO/accessibility.
- [ ] charts لها summary نصي وحالة empty.
- [ ] destructive actions مؤكدة بوضوح ولا تُخفى نتائجها.

### الأداء والمتصفحات

- [ ] Chrome/Safari/Firefox وiOS/Android مختبرة.
- [ ] slow network وCPU throttling وبدون cache.
- [ ] Hero text قبل تحميل الـ3D.
- [ ] لا layout shift من الصور/الخطوط/Canvas.
- [ ] route bundles لا تسحب admin/editor/3D بلا حاجة.

---

## 21. ما يحتاج اعتماد محمد قبل التنفيذ النهائي

1. **التوقيع البصري:** اعتماد “العمود التشغيلي / The Operations Spine” كالفكرة الموحدة للرحلة، بما فيها لحظة تفكيك الربط القديم وتجميع منصة مستقلة.
2. **اتجاه الـ3D:** اعتماد لغة Graphite + brushed alloy + signal red، ورفض اتجاه city/cyberpunk كهوية رئيسية.
3. **الخط:** اعتماد تجربة Alexandria Variable + IBM Plex Mono بعد مراجعة specimen عربي/إنجليزي؛ أو اختيار بديلين قبل تثبيت tokens.
4. **المحتوى الشخصي:** الاسم المعروض، المسمى الحالي الدقيق، الوصف المختصر، الصورة الشخصية، البريد، الهاتف إن كان سيعرض، وروابط الشبكات الاجتماعية.
5. **لغة الإطلاق:** الإنجليزية فقط، العربية فقط، أو تجربة ثنائية اللغة؛ هذا يغيّر navigation وCMS واختبارات RTL، ولا ينبغي افتراضه.
6. **تاريخ Software Engineering:** تثبيت تاريخ البداية النهائي بدل “Late 2025 / Early 2026”.
7. **نطاق عرض WEPS:** اعتماد ما يمكن نشره من أسماء، لقطات، بنية، نتائج، وأرقام دون كشف معلومات داخلية أو حساسة.
8. **أدلة المشاريع:** تحديد اللقطات، المخططات، الفيديوهات، والنتائج المتاحة لكل Case Study، مع حقوق استخدامها.
9. **CTA النهائي:** اعتماد النص والفعل الرئيسي في Hero ونهاية الرحلة وفق الهدف المهني الفعلي (تواصل، شراكة، توظيف، أو خدمات).
10. **ترتيب الجمهور:** تحديد الجمهور الأول عند الإطلاق—مؤسسون/شركاء، توظيف، عملاء، أو مجتمع تقني—لتحديد أولوية المشاريع والنسخة.
11. **أسلوب الصورة الشخصية:** فوتوغرافي تحريري داكن، صورة طبيعية، أو عدم استخدام صورة في Hero حتى توفير مادة مناسبة.
12. **حد السينمائية على Mobile:** اعتماد fallback ثابت/متحرك خفيف بدل محاولة الحفاظ على كامل مشهد Desktop.
13. **درجة إظهار المقاييس:** ما هي النتائج والأرقام التي يمكن نشرها فعليًا؛ عند غياب أرقام موثقة تستخدم نتائج وصفية محددة بلا اختلاق.
14. **نبرة العربية والإنجليزية:** فصحى مهنية مباشرة مقابل إنجليزية مهنية، مع مراجعة بشرية للنصوص النهائية قبل النشر.

---

## 22. قرار التنفيذ المختصر

ابنِ أولًا صفحة HTML كاملة تعمل بلا 3D وتطبق typography/grid/components والحالات. بعد اعتماد المحتوى والـstoryboard، أضف العمود التشغيلي كـSVG/CSS fallback، ثم طبقة R3F/GSAP تدريجيًا. تُبنى لوحة الإدارة من tokens نفسها لكن بقواعدها العملية المستقلة. لا يُقبل أي مؤثر لا يوضح تحولًا، ولا أي اختصار يحول الموقع إلى قالب أسود/أحمر مألوف.
