# خطة تنفيذ MVP للموقع الشخصي ثلاثي الأبعاد

> **للوكلاء المنفذين:** المهارة الفرعية الإلزامية: استخدم `software-development:subagent-driven-development` (موصى بها) أو `software-development:executing-plans` لتنفيذ هذه الخطة مهمةً بمهمة. جميع خطوات التتبع بصيغة checkboxes، ولا يبدأ التنفيذ قبل اجتياز بوابات الاعتماد في Milestone 0.

**Goal:** تسليم تجربة شخصية رقمية تفاعلية تعرض الرحلة المهنية من خريج تقنية معلومات إلى CTO، مع موقع عام قابل للوصول والفهرسة، قصة 3D تكيفية، CMS أحادي المدير، مدونة ومشاريع ووسائط ورسائل وتحليلات داخلية، وتشغيل إنتاجي آمن وقابل للنسخ الاحتياطي.

**Architecture:** تطبيق Next.js واحد modular monolith باستخدام App Router؛ صفحات عامة static/cached مع ISR، وواجهات الإدارة والاتصال والتحليلات ديناميكية، وطبقة خدمات ومستودعات تفصل منطق الأعمال عن React وقاعدة البيانات. PostgreSQL هو مصدر الحقيقة، وObject Storage للوسائط، وProvider adapters للبريد والتخزين، بينما Canvas ثلاثي الأبعاد client-only كطبقة progressive enhancement فوق محتوى HTML دلالي كامل.

**Tech Stack:** أحدث إصدارات Stable المتوافقة وقت بدء التنفيذ من Next.js، React، TypeScript strict، Tailwind CSS، Radix primitives عند الحاجة، Prisma، PostgreSQL، Zod، React Hook Form، Auth.js أو حل موثوق متوافق، TipTap، Three.js، React Three Fiber، Drei، GSAP/ScrollTrigger، Motion لتفاعلات UI فقط، Recharts، Vitest، Testing Library، Playwright، axe، وProvider adapters للتخزين والبريد والمراقبة. تُثبت الإصدارات بعد preflight توافق فعلي وتُقفل في lockfile؛ لا تُكتب أرقام إصدارات تخمينية في الخطة.

**Spec:** `/root/deployments/personal-3d-portfolio/PROJECT_SPEC.md`

## Global Constraints

- PostgreSQL مع Prisma افتراضياً؛ أي تغيير يحتاج ADR وسبباً قابلاً للاختبار.
- لا Microservices ولا Kafka ولا Kubernetes ولا Event Bus؛ تطبيق واحد مناسب للحجم.
- لا Public Registration ولا multi-tenant ولا أدوار متعددة في V1؛ مدير واحد فقط.
- TypeScript strict، validation على الخادم، منطق الأعمال خارج React، ولا أسرار في client bundle.
- المحتوى النصي الكامل موجود في HTML الدلالي؛ 3D طبقة مساندة ولا يصبح شرطاً للقراءة أو التنقل أو التواصل.
- عند التعارض: Performance فوق Visual Effects، وContent Accessibility فوق 3D، وMaintainability فوق Fancy Architecture، وUnique Identity فوق Template Speed.
- الأسود/الأحمر هوية أساسية، الأحمر accent لا خلفية مستمرة، بحد أقصى عائلتي خطوط عبر `next/font`، مع قابلية RTL/LTR مستقبلاً.
- Latest stable compatible فقط بعد فحص peer-dependencies وNode/runtime والمنصة؛ تثبيت واحد موحد وقفل النتيجة في lockfile.
- لا تُخترع بيانات شخصية أو تواريخ أو روابط أو صور؛ البيانات غير المعتمدة تظهر فقط كحالة `NEEDS_APPROVAL` داخل ملف seed غير إنتاجي ولا تُنشر.
- لا CAPTCHA مزعج افتراضياً؛ rate limit + honeypot أولاً، وTurnstile فقط عند ثبوت spam وبعد اعتماد.
- لا Algolia ولا search service في MVP؛ بحث PostgreSQL server-side.
- لا Scheduled Posts ولا newsletter ولا comments ولا multi-language ولا advanced analytics في V1.
- يجب أن يُحفظ الاتصال في PostgreSQL قبل محاولة البريد، وألا تفقد الرسالة إذا فشل Provider.
- Admin ديناميكي ومحمي و`noindex`؛ المدونة والمشاريع SSG/ISR مع on-demand revalidation.
- الأصول 3D بصيغة GLB/GLTF محسنة، ولا تُقبل أصول غير موثقة المصدر/الترخيص.

---

## بوابات الاعتماد الخارجية (لا تُدمج مع مهام التنفيذ)

1. **بوابة اعتماد المحتوى:** الاسم، المسمى، bio، CTA، البريد، الهاتف، الصورة، الروابط الاجتماعية، تواريخ الخبرة (خصوصاً بداية Software Engineering)، نصوص الفصول، المشاريع، ونسخة Privacy. المالك: صاحب الموقع. المخرج: `docs/approvals/content-approval.md` موقّع بتاريخ.
2. **بوابة اعتماد PostgreSQL:** المزود، المنطقة، بيئات preview/production، connection pooling، سياسة retention/PITR، وحدود الاتصال. المخرج: `docs/approvals/postgresql-provider.md` بلا أسرار.
3. **بوابة اعتماد Storage:** Cloudinary أو R2 أو S3-compatible، المنطقة، CORS، قيود الأنواع/الأحجام، lifecycle/redundancy، وسياسة الحذف. المخرج: `docs/approvals/storage-provider.md`.
4. **بوابة اعتماد Email:** Resend أو Postmark أو مكافئ، sender domain، From/Reply-To، recipient، sandbox، وسياسة retry. المخرج: `docs/approvals/email-provider.md`.
5. **بوابة اعتماد Domain/Deployment:** النطاق النهائي، DNS owner، منصة Next.js/CDN، مناطق التشغيل، preview policy، و`NEXT_PUBLIC_SITE_URL`. المخرج: `docs/approvals/domain-deployment.md`.
6. **بوابة اعتماد الصورة والأصول:** الصورة الشخصية، crop/focal point، alt text، حقوق الاستخدام، وملكية/ترخيص كل texture/model/font. المخرج: `docs/approvals/image-assets.md`.

> يجوز بناء واختبار adapters محلياً ببدائل fake/in-memory مخصصة للاختبارات، لكن يمنع نشر Production أو اعتماد المحتوى النهائي قبل البوابات ذات الصلة.

## استراتيجية الفروع والتسليم

- فرع واحد لكل مهمة، وPR صغير مستقل يحقق Red → Green → Refactor ويُراجع قبل الانتقال لما يعتمد عليه.
- أوامر الاختبار في الخطة تفترض توحيد package manager على `pnpm` في Task 0.2؛ إذا أثبت preflight أن مديراً آخر هو المعتمد في المستودع، تُستبدل الأوامر آلياً في الخطة مرة واحدة ويُوثق القرار، ولا تُخلط managers.
- كل commit مقترح أدناه يُنشأ فقط بعد نجاح الأمر المذكور وعدم وجود تغييرات غير مقصودة.

## File Map المستهدف

```text
/root/deployments/personal-3d-portfolio/
├── PROJECT_SPEC.md
├── IMPLEMENTATION_PLAN.md
├── ARCHITECTURE.md
├── DATABASE.md
├── DESIGN_SYSTEM.md
├── 3D_STORYBOARD.md
├── README.md
├── package.json / pnpm-lock.yaml / tsconfig.json / next.config.*
├── src/proxy.ts
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── docs/
│   ├── approvals/{content-approval,postgresql-provider,storage-provider,email-provider,domain-deployment,image-assets}.md
│   ├── adr/
│   ├── operations/{deploy,rollback,backup-restore,incident}.md
│   └── qa/{cross-browser,3d-device-matrix,release-evidence}.md
├── public/
│   └── three/
│       ├── models/             # GLB/GLTF محسنة ومع manifests
│       ├── textures/           # textures مضغوطة ومعتمدة
│       └── fallbacks/          # صور بديلة معتمدة
├── src/
│   ├── app/
│   │   ├── (public)/{page,about/page,experience/page,projects/page,projects/[slug]/page,blog/page,blog/[slug]/page,blog/category/[slug]/page,blog/tag/[slug]/page,contact/page,privacy/page}.tsx
│   │   ├── admin/{login/page,(protected)/layout,(protected)/dashboard/page,(protected)/blog,(protected)/projects,(protected)/messages,(protected)/media,(protected)/analytics,(protected)/settings}/...
│   │   ├── api/{analytics/route,contact/route,media/route}.ts
│   │   ├── layout.tsx
│   │   ├── error.tsx
│   │   ├── global-error.tsx
│   │   ├── not-found.tsx
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   └── rss.xml/route.ts
│   ├── actions/{auth,posts,projects,messages,media,settings}.actions.ts
│   ├── components/
│   │   ├── ui/                 # design-system primitives
│   │   ├── layout/             # public/admin navigation + footer
│   │   ├── blog/               # renderer/editor/TOC/cards
│   │   ├── admin/              # forms/tables/charts
│   │   └── three/              # canvas, controller, chapters, fallbacks
│   ├── content/experience-keys.ts
│   ├── domains/{auth,content,publishing,projects,contact,analytics,media}/...
│   ├── lib/{env,auth,db,seo,validation}/...
│   ├── server/
│   │   ├── repositories/prisma/{post,project,media,message,analytics,settings,experience,skills,revalidation}.repository.ts
│   │   ├── services/{post,project,media,message,analytics,settings,experience,skills,revalidation}.service.ts
│   │   ├── providers/{email,storage,observability}/...
│   │   ├── cache/tags.ts
│   │   └── security/{rate-limit,headers,origin}.ts
│   └── styles/globals.css
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── fixtures/
│   ├── security/
│   └── a11y/
└── e2e/{public,admin,contact,content,accessibility,3d-fallback}.spec.ts
```

## العقود المشتركة التي لا تُغيّر دون تحديث المستهلكين

- `ActionResult<T> = { ok: true; data: T } | { ok: false; code: string; fieldErrors?: Record<string,string[]> }` في `src/lib/validation/action-result.ts`.
- `ContentStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'`؛ لا `SCHEDULED` في MVP.
- `ExperienceKey = 'education' | 'support' | 'analysis' | 'growth' | 'leadership' | 'calculator' | 'engineering' | 'cto'`.
- `MediaStorageProvider.put(input): Promise<StoredObject>` و`delete(storageKey): Promise<void>`؛ قاعدة البيانات لا تخزن bytes.
- `EmailProvider.sendContactNotification(message): Promise<{ providerMessageId: string }>`؛ failure لا يعكس حفظ الرسالة.
- `PublicPost` و`PublicProject` لا يعيدان drafts أو حقولاً إدارية.
- كل mutation إدارية تتحقق من session والخادم، وتعيد `ActionResult`، وتسجل audit/error بلا secrets.

# Milestone 0 — Discovery، الاعتمادات، وPreflight

### Task 0.1: تثبيت القرارات والبوابات ونطاق MVP

**Files:** Create `docs/approvals/*.md`; create/update `ARCHITECTURE.md`, `DATABASE.md`, `DESIGN_SYSTEM.md`, `3D_STORYBOARD.md`; create `docs/adr/0001-modular-monolith.md`.

**Interfaces:** Consumes `PROJECT_SPEC.md` وأي من `ARCHITECTURE.md`, `DATABASE.md`, `DESIGN_SYSTEM.md`, `3D_STORYBOARD.md` يكون موجوداً؛ produces قرارات rendering، boundaries، ERD، tokens، scene beats، وقوائم الاعتماد الست من دون نسخ أو تعارض بين الوثائق.

- [ ] أنشئ مستند كل بوابة وفيه owner، الخيارات، القرار، التاريخ، وحالة `PENDING|APPROVED|REJECTED` من دون مفاتيح أو بيانات سرية.
- [ ] حدّد في `ARCHITECTURE.md` تدفق UI → handler/action → service → repository → PostgreSQL، وISR tags، وحدود public/admin.
- [ ] حوّل الفصول الثمانية إلى storyboard يذكر التحول القصصي، HTML المقابل، asset budget، fallback، وreduced-motion لكل فصل.
- [ ] راجع أن Phase 2 features خارج MVP صراحةً.
- [ ] تحقق: `pnpm exec markdownlint-cli2 "*.md" "docs/**/*.md"` بعد تثبيت أداة lint في Task 0.2؛ المتوقع PASS.
- [ ] **Commit مقترح:** `docs: lock mvp architecture and approval gates`.

### Task 0.2: Preflight وتهيئة المشروع بإصدارات متوافقة مقفلة

**Files:** Create/modify `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `next.config.ts`, `eslint.config.*`, `.gitignore`, `.env.example`, `README.md`.

**Interfaces:** Consumes قرارات Task 0.1. Produces scripts ثابتة: `dev`, `build`, `lint`, `typecheck`, `test`, `test:integration`, `test:e2e`, `test:a11y`, `test:security`.

- [ ] افحص runtime والمنصة والـ lockfiles الموجودة؛ لا تحذف lockfile قائم قبل توثيق القرار.
- [ ] اختر أحدث Stable compatible فعلياً، ثبّت dependencies مرة واحدة، راجع peer warnings، وثبّت النتيجة في `pnpm-lock.yaml`؛ لا تستخدم ranges غير مقفلة في CI.
- [ ] فعّل TypeScript strict وESLint وVitest/Testing Library وPlaywright وaxe، وعرّف aliases من دون تجاوز type safety.
- [ ] أضف `.env.example` بأسماء المتغيرات فقط مع Zod server/client separation؛ أضف `.env*` الحقيقي إلى `.gitignore`.
- [ ] **RED:** شغّل `pnpm typecheck && pnpm lint && pnpm test -- --run` قبل اكتمال scaffold؛ وثّق الفشل المتوقع بسبب entrypoints المفقودة.
- [ ] **GREEN:** أنشئ أقل App Router shell ثم شغّل `pnpm typecheck && pnpm lint && pnpm test -- --run && pnpm build`؛ المتوقع PASS.
- [ ] **Commit مقترح:** `chore: scaffold locked nextjs toolchain`.

### Task 0.3: CI وقواعد الجودة الأساسية

**Files:** Create `.github/workflows/ci.yml`, `vitest.config.ts`, `playwright.config.ts`, `tests/setup.ts`, `tests/fixtures/env.ts`.

**Interfaces:** Consumes scripts من Task 0.2. Produces CI gate على lint/type/unit/integration/build/E2E smoke وartifact تقارير.

- [ ] اكتب smoke test يفشل إذا لم تعرض `/` عنواناً دلالياً أو إذا كانت `/admin` قابلة للفهرسة.
- [ ] **RED:** `pnpm test -- --run tests/unit/app-shell.test.tsx`؛ المتوقع FAIL قبل shell metadata.
- [ ] أضف metadata وshell الأدنى، ثم **GREEN:** أعد الأمر وتحقق من PASS.
- [ ] شغّل `pnpm exec playwright test e2e/public-smoke.spec.ts --project=chromium` ثم CI محلياً بما تسمح به البيئة.
- [ ] **Commit مقترح:** `ci: enforce baseline quality gates`.

# Milestone 1 — Foundation + Design System + Public Skeleton

### Task 1.1: Design tokens وprimitives قابلة للوصول

**Files:** Modify `src/styles/globals.css`; create `src/components/ui/{button,input,textarea,card,dialog,toast}.tsx`; create `tests/unit/ui/*.test.tsx`; update `DESIGN_SYSTEM.md`.

**Interfaces:** Consumes tokens وThe Operations Spine من `DESIGN_SYSTEM.md`; produces CSS tokens الموثقة، وcomponents تقبل refs وARIA ولا تفرض motion، وتحقق WCAG 2.2 AA.

- [ ] اكتب اختبارات button/input/dialog للتركيز، keyboard، disabled، error association، وcontrast tokens.
- [ ] **RED:** `pnpm test -- --run tests/unit/ui`؛ المتوقع FAIL لغياب primitives.
- [ ] نفّذ primitives بالهوية المخصصة من دون shadcn look افتراضي ومن دون أكثر من عائلتي خطوط.
- [ ] **GREEN:** `pnpm test -- --run tests/unit/ui && pnpm exec axe tests/a11y/design-system.html`؛ المتوقع PASS/صفر critical violations، ثم keyboard وقارئ شاشة وzoom 200%/400% وforced-colors يدوياً مع evidence.
- [ ] **Commit مقترح:** `feat(ui): add accessible portfolio design system`.

### Task 1.2: Layout العام والتنقل والاستجابة

**Files:** Create `src/components/layout/{public-header,mobile-nav,footer,skip-link}.tsx`; modify `src/app/layout.tsx`; create `tests/unit/layout/*.test.tsx`.

**Interfaces:** Consumes UI primitives. Produces nav routes Home/Journey/Projects/Blog/About/Contact وfooter يخفي social links الفارغة.

- [ ] اختبر skip link، landmarks، menu keyboard/Escape، tap targets، وعدم render الروابط الفارغة.
- [ ] **RED:** `pnpm test -- --run tests/unit/layout`.
- [ ] نفّذ layout مع خط `next/font` وfocus visible وadmin layout منفصل لاحقاً.
- [ ] **GREEN:** `pnpm test -- --run tests/unit/layout && pnpm typecheck`.
- [ ] **Commit مقترح:** `feat(layout): add responsive public navigation`.

### Task 1.3: Public skeleton كامل من دون 3D

**Files:** Create صفحات `(public)` المذكورة في File Map، و`src/components/layout/page-shell.tsx`, `src/app/not-found.tsx`, `src/app/error.tsx`; create `e2e/public-skeleton.spec.ts`.

**Interfaces:** Consumes public layout. Produces routes قابلة للتنقل بمحتوى واضح غير مختلق وحالات empty/loading/error.

- [ ] اكتب E2E يزور Home/About/Experience/Projects/Blog/Contact/Privacy و404 على mobile وdesktop.
- [ ] **RED:** `pnpm exec playwright test e2e/public-skeleton.spec.ts --project=chromium`.
- [ ] أنشئ HTML skeleton دلالياً؛ استخدم labels من المواصفة فقط، وأظهر حالة “المحتوى قيد الاعتماد” في بيئة التطوير لا Production.
- [ ] **GREEN:** أعد E2E وشغّل `pnpm build`؛ جميع المسارات تبنى.
- [ ] **Commit مقترح:** `feat(public): add semantic no-webgl site skeleton`.

### Task 1.4: Admin shell وظيفي ومنفصل بصرياً

**Files:** Create `src/app/admin/(protected)/layout.tsx`, `src/components/admin/{sidebar,topbar,page-header}.tsx`, `tests/unit/admin-shell.test.tsx`.

**Interfaces:** Produces admin navigation ومكان session guard الذي تفعّله Task 2.3؛ لا يدّعي حماية قبلها.

- [ ] اختبر landmarks والتنقل بالكيبورد و`noindex` metadata وعدم ظهور public navigation.
- [ ] **RED/GREEN:** `pnpm test -- --run tests/unit/admin-shell.test.tsx` قبل التنفيذ وبعده.
- [ ] تحقق يدوياً عند 320/768/1440px بلا 3D أو motion ثقيل.
- [ ] **Commit مقترح:** `feat(admin): add accessible dashboard shell`.

# Milestone 2 — Database + Authentication

### Task 2.1: مخطط Prisma وmigrations

**Files:** Create `prisma/schema.prisma`, `prisma/migrations/*`, `src/lib/db/client.ts`, `tests/integration/database-schema.test.ts`; update `DATABASE.md`.

**Interfaces:** Produces جميع جداول V1 الثمانية عشر المتفق عليها في `DATABASE.md`: `User`, `Post`, `Category`, `Tag`, `PostTag`, `Project`, `Technology`, `ProjectTechnology`, `Experience`, `SkillGroup`, `Skill`, `ContactMessage` (مع `notificationStatus: PENDING|SENT|FAILED` وحقول المحاولة), `Media`, `MediaUsage`, `AnalyticsEvent`, `SiteSettings`, `SocialLink`, و`RevalidationJob`، مع العلاقات والفهارس والقيود والـenums المتفق عليها. عقد `ExperienceKey` العام lowercase، وتتكفل طبقة repository بتحويل enum الخاص بـPrisma.

- [ ] اكتب integration assertions لـUUID وUTC `timestamptz(3)` و`citext`، single-admin/single-settings، قيود slugs والحالات والتواريخ الشهرية، TipTap `jsonb`، search vector، العلاقات، partial indexes، وحذف الوسائط المقيدة عند الاستخدام.
- [ ] **RED:** `pnpm test:integration -- tests/integration/database-schema.test.ts` على PostgreSQL اختبار معزول.
- [ ] طبّق migration ثم **GREEN:** `pnpm prisma migrate deploy && pnpm test:integration -- tests/integration/database-schema.test.ts`.
- [ ] راجع migration SQL يدوياً؛ لا `db push` في production.
- [ ] **Commit مقترح:** `feat(db): add mvp relational schema`.

### Task 2.2: Repository boundaries وtest database isolation

**Files:** Create `src/server/repositories/prisma/*.repository.ts`, `tests/fixtures/database.ts`, `tests/integration/repositories/*.test.ts`.

**Interfaces:** Produces typed CRUD/query contracts؛ public queries تقبل status `PUBLISHED` فقط، admin queries تتطلب caller service.

- [ ] اختبر transaction rollback بين الحالات، pagination مستقرة، search title/excerpt/content، وعدم تسرب drafts.
- [ ] **RED/GREEN:** `pnpm test:integration -- tests/integration/repositories` قبل وبعد repositories.
- [ ] تحقق أن كل query parameterized عبر Prisma ولا raw SQL غير موثق.
- [ ] **Commit مقترح:** `feat(db): add tested repository boundaries`.

### Task 2.3: Auth موثوق ومدير واحد

**Files:** Create `src/lib/auth/{config,session,password}.ts`, `src/app/admin/login/page.tsx`, `src/actions/auth.actions.ts`, modify `src/proxy.ts`, `prisma/seed.ts`; create `tests/integration/auth.test.ts`, `e2e/admin-auth.spec.ts`.

**Interfaces:** Produces `requireAdmin(): Promise<AdminSession>` عبر Auth.js Credentials + JWT session الموقعة/المشفرة و`tokenVersion`، وsecure HttpOnly/SameSite cookie؛ consumes User repository وenv schema، ولا ينشئ Account/Session/VerificationToken tables.

- [ ] اكتب اختبارات generic errors، password hash، session expiry، CSRF-safe mutation، redirect للمسارات المحمية، وغياب registration.
- [ ] **RED:** `pnpm test:integration -- tests/integration/auth.test.ts`.
- [ ] نفّذ Auth.js/الحل المعتمد وإجراء seed idempotent يقرأ admin credentials من environment ولا يطبعها.
- [ ] **GREEN:** شغّل integration ثم `pnpm exec playwright test e2e/admin-auth.spec.ts`.
- [ ] **Commit مقترح:** `feat(auth): protect single-admin dashboard`.

### Task 2.4: حماية login وsecurity headers

**Files:** Create `src/server/security/{rate-limit,headers,origin}.ts`, modify `next.config.ts`/`src/proxy.ts`; create `tests/security/auth-abuse.test.ts`.

**Interfaces:** Produces `rateLimit(scope,key,policy)` adapter قابل للاستبدال وسياسة CSP/headers لا تكسر TipTap/3D لاحقاً.

- [ ] اختبر brute-force threshold، generic 401، cookie flags، open redirect، وheader baseline.
- [ ] **RED/GREEN:** `pnpm test:security -- tests/security/auth-abuse.test.ts`.
- [ ] شغّل `pnpm build` للتأكد أن headers لا تكشف env ولا تكسر runtime.
- [ ] **Commit مقترح:** `security: harden admin authentication boundary`.

# Milestone 3 — CMS: Blog + Projects + Media + Site Content

### Task 3.1: عقود المحتوى والتحقق والتحويل الآمن

**Files:** Create `src/lib/validation/{post,project,media,settings,experience}.schema.ts`, `src/domains/content/{slug,reading-time,tiptap-document}.ts`, `tests/unit/content/*.test.ts`.

**Interfaces:** Produces Zod schemas، `createUniqueSlug`، `extractSearchTextFromTiptap`، `calculateReadingTime`، وTipTap JSON allowlist renderer؛ `searchText` وreading time يُعاد حسابهما server-side من الوثيقة المعتمدة ولا يُوثق بقيم يرسلها العميل؛ consumes `ActionResult`.

- [ ] اختبر slug Unicode/collision، استخراج نص البحث وreading time من العربية والإنجليزية والعقد غير النصية، single H1 policy، safe links، YouTube allowlist، ورفض scripts/event handlers/unsafe protocols.
- [ ] **RED/GREEN:** `pnpm test -- --run tests/unit/content`.
- [ ] نفّذ من دون تخزين arbitrary HTML؛ إن تطلب renderer HTML، sanitize server-side واختبر payloads خبيثة.
- [ ] **Commit مقترح:** `feat(content): add safe cms domain contracts`.

### Task 3.2: Blog service وعمليات draft/edit/publish/archive

**Files:** Create `src/server/services/post.service.ts`, `src/actions/posts.actions.ts`, `src/server/cache/tags.ts`, `src/server/services/revalidation.service.ts`, `tests/integration/post-service.test.ts`, `tests/integration/revalidation-job.test.ts`.

**Interfaces:** Produces `createPost`, `updatePost`, `publishPost`, `archivePost`, `listPublicPosts`; consumes auth، repository، schemas؛ mutation تستخدم `expectedUpdatedAt` لمنع lost updates، وكل نشر/تعديل مؤثر ينشئ `RevalidationJob` idempotent داخل transaction نفسها للوسوم `posts`, `post:<oldSlug>`, `post:<newSlug>`, old/new category/tag tags، `sitemap`, `rss`، ثم يحاول المعالجة بعد commit مع retry محدود؛ slug المنشور لا يتغير إلا بقرار تحريري صريح.

- [ ] اختبر lifecycle المسموح، uniqueness، ثبات أول `publishedAt`، optimistic conflict `409`، transaction/outbox atomicity، draft exclusion، وretry bounded عند فشل revalidation.
- [ ] **RED/GREEN:** `pnpm test:integration -- tests/integration/post-service.test.ts`.
- [ ] تحقق أن فشل revalidation مسجل وقابل لإعادة المحاولة ولا يفسد البيانات.
- [ ] **Commit مقترح:** `feat(blog): add publish lifecycle and revalidation`.

### Task 3.3: محرر Blog وSEO preview

**Files:** Create `src/components/blog/editor/*`, `src/components/admin/post-form.tsx`, صفحات admin blog create/edit/list/categories/tags؛ create `e2e/content-editor.spec.ts`.

**Interfaces:** Consumes post actions/media picker. Produces TipTap JSON يدعم headings/paragraph/bold/italic/underline/lists/quotes/code/code-block/links/images/caption/YouTube/callout/hr/undo-redo؛ tables فقط إن أثبت preflight استقرارها.

- [ ] اكتب E2E لإنشاء draft، validation errors، editing، SEO fields/preview، publish، archive، keyboard operation.
- [ ] **RED/GREEN:** `pnpm exec playwright test e2e/content-editor.spec.ts`.
- [ ] تحقق من عدم وجود HTML editor يدوي ومن sanitize على الخادم حتى عند bypass العميل.
- [ ] **Commit مقترح:** `feat(admin): add safe blog editor workflow`.

### Task 3.4: Project CMS كـ Case Studies

**Files:** Create `src/server/services/project.service.ts`, admin project pages/actions/form، `tests/integration/project-service.test.ts`, `e2e/project-admin.spec.ts`.

**Interfaces:** Produces CRUD/status/featured/order لمحتوى TipTap JSON: problem/context/role/solution/architecture/challenges/outcome/media/links، مع Technology وProjectTechnology مرتبة ومطبّعة.

- [ ] اختبر validation، slug collision، public draft exclusion، media relations، publish/revalidation.
- [ ] **RED/GREEN:** integration ثم Playwright للإنشاء والتعديل والنشر.
- [ ] **Commit مقترح:** `feat(projects): add case-study cms`.

### Task 3.5: Storage adapter ومكتبة الوسائط

**Files:** Create `src/server/providers/storage/{types,provider,fake-provider}.ts`, `src/server/services/media.service.ts`, `src/app/api/media/route.ts`, `src/actions/media.actions.ts`, admin media page/components؛ create `tests/integration/media-upload.test.ts`, `tests/security/upload.test.ts`.

**Interfaces:** Produces `MediaStorageProvider`; consumes provider approval في Production. Media rows تخزن URL/key/metadata/alt/checksum/state فقط، وMediaUsage تتزامن transactionally؛ الحذف يمر `PENDING_DELETE` ثم recheck ثم provider confirmation، لا حذفاً فورياً.

- [ ] اختبر magic-byte/type/size/dimension limits، checksum، filename normalization، auth، upload failure cleanup، reconciliation/usage awareness، منع delete عند usage، pending-delete/retry، وcopy URL.
- [ ] **RED/GREEN:** `pnpm test:integration -- tests/integration/media-upload.test.ts && pnpm test:security -- tests/security/upload.test.ts`.
- [ ] اختبر Provider المعتمد في staging بعد بوابة Storage؛ لا تستخدم production credentials محلياً.
- [ ] **Commit مقترح:** `feat(media): add validated object-storage library`.

### Task 3.6: Profile/SiteSettings/Experience CMS

**Files:** Create settings/experience services، admin settings/profile/experience pages، `src/content/experience-keys.ts`, `tests/integration/site-content.test.ts`.

**Interfaces:** Produces `getPublicSiteContent()` وordered experiences ذات `experienceKey` ثابت، SkillGroup/Skill بلا نسب، وSocialLink منظمة؛ 3D consumes keys والنص يأتي من DB.

- [ ] اختبر social links الفارغة، order uniqueness، current/end-date consistency، وقصر keys على الثمانية.
- [ ] **RED/GREEN:** `pnpm test:integration -- tests/integration/site-content.test.ts`.
- [ ] امنع نشر سجل `NEEDS_APPROVAL` أو تاريخ غير معتمد.
- [ ] **Commit مقترح:** `feat(cms): manage profile and journey content`.

# Milestone 4 — Contact + Messages + Email

### Task 4.1: Contact submit محفوظ أولاً ومقاوم للإساءة

**Files:** Create `src/lib/validation/contact.schema.ts`, `src/server/services/message.service.ts`, `src/app/api/contact/route.ts`, `src/components/contact/contact-form.tsx`, `tests/integration/contact.test.ts`, `tests/security/contact-abuse.test.ts`.

**Interfaces:** Produces `submitContact(input, requestContext): Promise<ActionResult<{messageId:string}>>`; consumes repository/rate-limit؛ honeypot لا يُخزن، وrequest/idempotency key قصير العمر يمنع duplicate retries.

- [ ] اختبر الحقول، server validation، honeypot، rate limit، injection، oversized payload، generic response، idempotent retry، وحفظ message بحالة `PENDING` قبل البريد.
- [ ] **RED/GREEN:** integration وsecurity commands للملفين.
- [ ] اختبر progressive form error/focus ونجاح keyboard في browser.
- [ ] **Commit مقترح:** `feat(contact): persist validated visitor messages`.

### Task 4.2: Email adapter وإشعار قابل للفشل بأمان

**Files:** Create `src/server/providers/email/{types,provider,fake-provider}.ts`, `tests/integration/contact-email.test.ts`; update observability hooks.

**Interfaces:** Produces `EmailProvider`; consumes saved `ContactMessage`. يخزن/يسجل notification outcome من دون message body الكامل أو secrets.

- [ ] اختبر success، timeout، provider 5xx، retry policy bounded، وأن كل الحالات تبقي الرسالة في DB.
- [ ] **RED/GREEN:** `pnpm test:integration -- tests/integration/contact-email.test.ts`.
- [ ] نفّذ staging smoke بعد اعتماد Email/domain، وتحقق من From/Reply-To/recipient الفعلية.
- [ ] **Commit مقترح:** `feat(email): notify contact messages without data loss`.

### Task 4.3: Admin Inbox

**Files:** Create admin messages list/detail actions/components؛ create `tests/integration/message-inbox.test.ts`, `e2e/contact-message.spec.ts`.

**Interfaces:** Produces search، read/unread، archive، delete-confirmed؛ consumes message service وauth.

- [ ] اختبر sender details/date، unread counters، search، state transitions، confirmation، unauthorized requests.
- [ ] **RED/GREEN:** integration ثم E2E: visitor submits → admin sees → marks read.
- [ ] **Commit مقترح:** `feat(admin): add contact message inbox`.

# Milestone 5 — First-Party Analytics

### Task 5.1: Beacon خاص بالخصوصية

**Files:** Create `src/domains/analytics/{session,path}.ts`, `src/components/public/analytics-beacon.tsx`, `src/app/api/analytics/route.ts`, `src/server/services/analytics.service.ts`, `tests/integration/analytics-beacon.test.ts`, `tests/security/analytics-privacy.test.ts`.

**Interfaces:** Produces HttpOnly anonymous first-party token cookie وevent مخزن `{eventType:'PAGE_VIEW',sessionIdHash,path,referrerHost?,createdAt}`؛ `sessionIdHash = HMAC-SHA-256(secret, UTC-date || token)` ولا يُخزن token الخام أو IP أو fingerprint أو query string.

- [ ] اختبر path normalization، bot/internal/admin exclusion، malformed input، cookie flags/expiry، no full IP، rate/batch controls.
- [ ] **RED/GREEN:** integration وsecurity test commands.
- [ ] تحقق أن beacon request منفصل ولا يجبر المقالات على dynamic rendering.
- [ ] **Commit مقترح:** `feat(analytics): collect minimal first-party page views`.

### Task 5.2: Aggregation وDashboard

**Files:** Create analytics repository queries، admin analytics/dashboard pages، chart components؛ create `tests/integration/analytics-dashboard.test.ts`, `e2e/analytics-admin.spec.ts`.

**Interfaces:** Produces total/today/7-days/top pages/top posts/approx unique sessions وmessage/post metrics.

- [ ] اختبر timezone boundary، unique session counting، empty state، pagination/top limit، وعدم عرض PII.
- [ ] **RED/GREEN:** integration ثم E2E dashboard metrics/charts.
- [ ] راقب query plans على fixture كبير معقول؛ أضف indexes فقط بناءً على القياس.
- [ ] **Commit مقترح:** `feat(admin): add simple analytics dashboard`.

# Milestone 6 — Public Pages + Blog Rendering + SEO

### Task 6.1: صفحات Profile/Experience من CMS

**Files:** Modify Home/About/Experience؛ create `src/server/services/experience.service.ts`, components journey HTML/skills؛ create `tests/integration/public-profile.test.ts`, `e2e/public-profile.spec.ts`.

**Interfaces:** Consumes approved SiteSettings/Experience؛ produces semantic chapters الثمانية، grouped skills بلا progress percentages.

- [ ] اختبر ترتيب القصة، dates، no unapproved content، H1 واحد، CTA/social hiding، والمحتوى مع JavaScript disabled.
- [ ] **RED/GREEN:** integration ثم Playwright مع `javaScriptEnabled: false` context.
- [ ] **Commit مقترح:** `feat(public): render approved professional journey`.

### Task 6.2: صفحات المشاريع العامة ISR

**Files:** Modify projects list/detail، create project cards/case-study renderer، `tests/integration/public-projects.test.ts`, `e2e/public-projects.spec.ts`.

**Interfaces:** Consumes `listPublicProjects/getPublicProjectBySlug`; produces SSG/ISR pages وعلاقات مقالات داخلية.

- [ ] اختبر drafts 404، metadata، media alt/responsive images، case-study sections، previous/next حيث مناسب.
- [ ] **RED/GREEN:** integration + E2E + `pnpm build`.
- [ ] **Commit مقترح:** `feat(public): publish project case studies with isr`.

### Task 6.3: Blog public، البحث، categories/tags وrenderer

**Files:** Modify blog routes؛ create renderer/TOC/search/pagination/related/prev-next/share components وserver-side code highlighting؛ create `tests/integration/public-blog.test.ts`, `e2e/public-blog.spec.ts`.

**Interfaces:** Consumes public post service؛ produces cached list/article/category/tag pages والبحث الديناميكي server-side.

- [ ] اختبر featured/latest، pagination stable، search fields، category/tag، TOC للمقال الطويل، safe render، related، prev/next، dates، reading time.
- [ ] **RED/GREEN:** integration وE2E؛ افحص أن code highlighting لا يضيف client JS ثقيلاً.
- [ ] **Commit مقترح:** `feat(blog): add searchable seo-ready public blog`.

### Task 6.4: Metadata، JSON-LD، canonical، sitemap/robots/RSS

**Files:** Create `src/lib/seo/{metadata,json-ld}.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/rss.xml/route.ts`; create `tests/unit/seo/*.test.ts`, `tests/integration/seo-routes.test.ts`.

**Interfaces:** Produces Person/WebSite/BlogPosting/BreadcrumbList فقط عند مطابقة المحتوى، sitemap بلا drafts/admin، admin noindex، وRSS العام حصراً على `/rss.xml` من `src/app/rss.xml/route.ts`.

- [ ] اختبر canonical absolute URLs، OG/Twitter، unique title/description، JSON-LD required fields، sitemap inclusion/exclusion، valid RSS XML.
- [ ] **RED/GREEN:** `pnpm test -- --run tests/unit/seo && pnpm test:integration -- tests/integration/seo-routes.test.ts`.
- [ ] شغّل structured-data validator/lint محلياً وأدرج evidence في `docs/qa/release-evidence.md`.
- [ ] **Commit مقترح:** `feat(seo): add metadata schemas sitemap robots and rss`.

### Task 6.5: Revalidation E2E وSEO/a11y quality gate

**Files:** Create `e2e/publish-revalidation.spec.ts`, `e2e/accessibility.spec.ts`, `tests/a11y/*.test.ts`; update CI.

**Interfaces:** Verifies admin publish → DB → tags invalidated → public page/list/category/tag/sitemap visible بلا rebuild.

- [ ] **RED:** شغّل E2E قبل wiring النهائي وتأكد أنه يفشل عند public visibility.
- [ ] أكمل revalidation wiring ثم **GREEN:** `pnpm exec playwright test e2e/publish-revalidation.spec.ts e2e/accessibility.spec.ts`.
- [ ] شغّل axe على الصفحات العامة والإدارة؛ صفر critical/serious غير مبرر، ووثّق أي استثناء مع owner وتاريخ إزالة.
- [ ] **Commit مقترح:** `test: gate publishing seo and accessibility flows`.

# Milestone 7 — 3D Blockout ذو معنى

### Task 7.1: Capability detection وSceneCanvas lazy boundary

**Files:** Create `src/components/three/{scene-canvas,capabilities,static-fallback,reduced-motion}.tsx`, `tests/unit/three/capabilities.test.ts`, `e2e/3d-fallback.spec.ts`.

**Interfaces:** Produces mode `full|reduced|static` بناءً على reduced motion/WebGL/device budget؛ HTML لا يتغير أو يختفي.

- [ ] اختبر WebGL unavailable، reduced motion، JS disabled، low-end hint، lazy import، وhero text قبل Canvas.
- [ ] **RED/GREEN:** unit ثم Playwright fallback.
- [ ] تحقق أن Canvas `aria-hidden`/وصفه مناسب ولا يلتقط keyboard focus.
- [ ] **Commit مقترح:** `feat(3d): add adaptive non-blocking canvas boundary`.

### Task 7.2: Blockout للفصول الثمانية وmapping ثابت

**Files:** Create `src/components/three/journey-scene.tsx`, `chapters/*-chapter.tsx`, `src/content/experience-keys.ts`, `tests/unit/three/scene-mapping.test.ts`.

**Interfaces:** Consumes `ExperienceKey` والنص من CMS وRegion/Anchor/Camera IDs في `3D_STORYBOARD.md`; produces Scene Graph واحداً مستمراً حتمياً بـseed موثق وثمانية blockouts هندسية بلا أصول production أو إعادة تحميل Scene بين الفصول.

- [ ] اختبر mapping كامل وفريد، ترتيب 0–7، Stable IDs، seek snapshots، forward/back state hash، fallback لكل key، وعدم إدخال بيانات نصية شخصية داخل scene code.
- [ ] **RED/GREEN:** `pnpm test -- --run tests/unit/three/scene-mapping.test.ts`.
- [ ] راجع كل فصل بسؤال “What changed?” واحذف visual لا يضيف معنى؛ لا ينتقل إلى Production قبل قبول Review Frames `RF-00A`, `RF-05B`, `RF-06C`, `RF-07B`, `RF-MOB-05`, `RF-MOB-06`, `RF-RED-ALL`, `RF-STATIC-ALL`.
- [ ] **Commit مقترح:** `feat(3d): block out eight narrative chapters`.

### Task 7.3: Scroll choreography وJourney progress

**Files:** Create `src/components/three/{scroll-controller,journey-progress}.tsx`, `tests/unit/three/scroll-controller.test.ts`, `e2e/3d-scroll.spec.ts`.

**Interfaces:** Produces normalized progress 0..1 وactive chapter وفق ranges الموثقة في storyboard؛ GSAP/ScrollTrigger للكاميرا فقط، Motion لتفاعلات UI فقط، وdeep links/hash/back-forward مستقرة.

- [ ] اختبر chapter boundaries، resize/refresh، browser back/anchor nav، cleanup، reduced motion direct timeline، وmobile progress bar.
- [ ] **RED/GREEN:** unit ثم Chromium E2E؛ لا تضف smooth-scroll library إلا بقياس واعتماد مستقل.
- [ ] **Commit مقترح:** `feat(3d): synchronize journey with accessible scroll`.

# Milestone 8 — 3D Production + Adaptive Fallbacks

### Task 8.1: أصول Production مع manifest وميزانية

**Files:** Add approved `public/three/models/*`, `public/three/textures/*`, `public/three/fallbacks/*`, create `public/three/manifest.json`, asset optimization scripts، update `3D_STORYBOARD.md`; create `tests/unit/three/asset-manifest.test.ts`.

**Interfaces:** Produces licensed GLB/GLTF URLs، byte sizes، compression، attribution، fallback image لكل فصل.

- [ ] لا تبدأ قبل بوابة الصورة والأصول؛ ارفض أي ملف بلا provenance/license/alt/fallback.
- [ ] اختبر manifest completeness، file existence، maximum budgets المعتمدة، ومنع texture/model ضخم غير مبرر.
- [ ] **RED/GREEN:** `pnpm test -- --run tests/unit/three/asset-manifest.test.ts` وتشغيل optimizer الفعلي ثم إعادة الاختبار.
- [ ] **Commit مقترح:** `assets: add licensed optimized journey media`.

### Task 8.2: استبدال blockout بمشاهد دلالية وتحسين rendering

**Files:** Modify chapter components؛ create effects/materials/loaders؛ create `tests/unit/three/render-policy.test.ts`.

**Interfaces:** Consumes manifest؛ produces desktop full scenes مع instancing/material reuse/LOD/DPR cap/pause offscreen، بلا post-processing أو shadows غير مقاسة.

- [ ] اختبر asset preload للضروري فقط، quality tiers، context loss recovery، offscreen pause، loading placeholder، وerror fallback.
- [ ] **RED/GREEN:** unit + `pnpm build`; نفّذ profiling على جهاز مرجعي فعلي وسجّل GPU/CPU/frame evidence.
- [ ] **Commit مقترح:** `feat(3d): ship optimized narrative scenes`.

### Task 8.3: Mobile/low-end/static matrix وvisual regression

**Files:** Create adaptive quality policy، `docs/qa/3d-device-matrix.md`, visual snapshots، `e2e/3d-adaptive.spec.ts`.

**Interfaces:** Produces High/Standard/Low/Static وفق مصفوفة `3D_STORYBOARD.md`: desktop full، mobile simplified، low-end static افتراضياً، reduced-motion direct timeline، وزر HTML مرئي لإيقاف الحركة.

- [ ] اختبر Chrome/Firefox/Safari أو WebKit على desktop/tablet/mobile، slow network، no cache، reduced motion، WebGL off، context loss.
- [ ] شغّل `pnpm exec playwright test e2e/3d-adaptive.spec.ts --project=chromium --project=firefox --project=webkit`.
- [ ] افشل البوابة إذا غطى Canvas النص، تجاوز الميزانية، أو ساء الهاتف؛ خفّض الجودة قبل إضافة المؤثرات.
- [ ] **Commit مقترح:** `test(3d): gate adaptive cross-device experience`.

# Milestone 9 — Hardening + Deploy + Backups

### Task 9.1: Security audit شامل

**Files:** Create/extend `tests/security/{xss,csrf,headers,secrets,authorization,uploads,forms}.test.ts`, `docs/qa/security-review.md`.

**Interfaces:** Verifies كل mutation/auth/content/upload/contact boundary.

- [ ] اختبر XSS في TipTap/metadata/alt، CSRF، IDOR، SQL injection attempts، SSRF في media/embed URLs، MIME spoofing، brute force، cache leakage.
- [ ] شغّل `pnpm test:security && pnpm audit --prod` وراجع النتائج؛ لا تتجاهل high/critical بلا remediation موثق ومؤقت.
- [ ] افحص build output/source maps و`NEXT_PUBLIC_*` للتأكد من عدم وجود secrets.
- [ ] **Commit مقترح:** `security: close mvp attack-surface findings`.

### Task 9.2: Performance budgets وCore Web Vitals

**Files:** Create performance config/scripts، `docs/qa/performance-budget.md`, CI budget step.

**Interfaces:** Produces budgets رقمية تُقاس بعد baseline: initial non-3D JS، 3D chunk/assets، LCP/INP/CLS، mobile/desktop no-cache.

- [ ] التقط baseline فعلي وقارن بأهداف `3D_STORYBOARD.md` الأولية (حزم/أصول/FPS/draw calls/triangles/CWV)؛ ثبّت thresholds النهائية بعد benchmark واعتماد الأجهزة، ولا تحول القيم المقترحة إلى ضمان قبل القياس.
- [ ] شغّل Lighthouse/WebPageTest-equivalent على Home/Blog article/Project، mobile وdesktop، cold cache؛ احفظ التقارير artifacts.
- [ ] حل blocking JS/images/fonts وقيّد 3D chunk؛ أعد القياس حتى تمر الميزانيات المعتمدة.
- [ ] **Commit مقترح:** `perf: enforce measured public-site budgets`.

### Task 9.3: Observability وحالات الخطأ

**Files:** Create `src/server/providers/observability/{logger,errors,provider}.ts`, `src/app/api/health/route.ts`, error boundaries/admin states، `docs/operations/incident.md`, tests observability.

**Interfaces:** Produces structured events login failure/contact email/upload/database/revalidation؛ redacts password/token/cookie/message body.

- [ ] اختبر redaction وcorrelation IDs وuser-safe errors وretry المقيّد، وأن readiness يستخدم query خفيفاً مثل `SELECT 1` بمهلة ولا يكشف أسراراً.
- [ ] **RED/GREEN:** `pnpm test -- --run tests/unit/observability` وintegration failure injection.
- [ ] وصّل monitoring المعتمد في staging فقط بعد بوابة Deployment، واختبر alert تجريبي وقراءته.
- [ ] **Commit مقترح:** `feat(ops): add redacted errors and monitoring hooks`.

### Task 9.4: Deployment، migrations، domain وrollback

**Files:** Create `docs/operations/{deploy,rollback}.md`, deployment config، smoke tests؛ update `README.md`, `.env.example`.

**Interfaces:** Consumes بوابات PostgreSQL/Storage/Email/Domain والصورة والمحتوى؛ produces preview ثم production release قابل للrollback.

- [ ] تحقق في preview من env validation، migration dry run، CDN/ISR، storage CORS، email sender، canonical/domain، robots policy.
- [ ] شغّل gate كامل: `pnpm lint && pnpm typecheck && pnpm test -- --run && pnpm test:integration && pnpm test:security && pnpm build && pnpm exec playwright test`.
- [ ] نفّذ preview smoke ثم production canary/smoke للمسارات العامة، login، publish/revalidation، contact/email، analytics، media.
- [ ] اختبر rollback فعلياً في preview، بما فيه توافق migration backwards قبل اعتماد Production.
- [ ] **Commit مقترح:** `ops: add verified deployment and rollback runbooks`.

### Task 9.5: Backups، restore drill، وإغلاق الإصدار

**Files:** Create `docs/operations/backup-restore.md`, backup verification scripts، `docs/qa/release-evidence.md`.

**Interfaces:** Produces DB backup/PITR evidence، media redundancy evidence، restore procedure واختبار integrity؛ لا يضع dumps حساسة في git.

- [ ] بعد اعتماد PostgreSQL/Storage، فعّل retention والتنبيهات؛ سجّل owner/RPO/RTO المعتمدين لا قيم تخمينية.
- [ ] نفّذ restore drill إلى بيئة معزولة، شغّل integrity counts وعينة Post/Project/Message/Settings/Media references، ثم احذف البيئة بأمان.
- [ ] تحقق من restore للوسائط أو redundancy/lifecycle حسب المزود ومن عدم كسر URLs.
- [ ] أرفق نتائج جميع DoD gates أدناه وأسماء التقارير/التواريخ في release evidence.
- [ ] **Commit مقترح:** `ops: verify backups restore and mvp release`.

# مصفوفة الاختبارات الإلزامية

| النوع | النطاق | أمر البوابة |
|---|---|---|
| Unit | validation، slug، reading time، SEO builders، sanitization، UI/a11y contracts، 3D mapping/policy | `pnpm test -- --run` |
| Integration | DB/auth/posts/projects/media/contact/email/analytics/revalidation | `pnpm test:integration` |
| E2E | public routes، login، draft/edit/publish، public visibility، contact→inbox، media، analytics | `pnpm exec playwright test` |
| Accessibility | keyboard، landmarks، focus، axe، reduced motion، JS/WebGL-off content | `pnpm test:a11y` + Playwright accessibility suite |
| Performance | cold-cache desktop/mobile، bundle/assets، CWV، 3D adaptive tiers | script المعتمد بعد baseline في Task 9.2 |
| Security | auth abuse، authorization، XSS/CSRF/SSRF، uploads، rate limits، headers، secret scan | `pnpm test:security && pnpm audit --prod` |
| Cross-browser/visual | Chromium/Firefox/WebKit، 320/768/1440، slow network، context loss | Playwright projects + evidence matrix |
| Operations | preview deploy/rollback، migration، backup/restore، alerts | runbooks الموقعة وأوامر provider المعتمدة فقط |

# Definition of Done — Mapping للنقاط العشرين

| # | شرط المواصفة | دليل التنفيذ/الاختبار |
|---:|---|---|
| 1 | الموقع العام يعمل بلا أخطاء | Tasks 1.3، 6.1–6.5، E2E public + production smoke |
| 2 | تجربة 3D سلسة | Tasks 7.1–8.3، device matrix + performance evidence |
| 3 | Mobile fallback | Tasks 7.1 و8.3، `e2e/3d-adaptive.spec.ts` |
| 4 | Admin يسجل الدخول | Tasks 2.3–2.4، auth integration/E2E |
| 5 | إنشاء مقال | Tasks 3.2–3.3، content editor E2E |
| 6 | تعديل المقال | Tasks 3.2–3.3، content editor E2E |
| 7 | نشر المقال | Tasks 3.2–3.3، publish lifecycle tests |
| 8 | ظهور المقال تلقائياً للزائر | Task 6.5، publish-revalidation E2E |
| 9 | Revalidation يعمل | Tasks 3.2 و6.5، tag assertions + E2E |
| 10 | الزائر يرسل رسالة | Task 4.1، contact integration/E2E |
| 11 | الرسالة تصل Dashboard | Task 4.3، visitor→inbox E2E |
| 12 | إرسال Email Notification | Task 4.2 و9.4، provider staging/production smoke |
| 13 | Analytics ظاهرة | Tasks 5.1–5.2، analytics E2E |
| 14 | Sitemap يعمل | Task 6.4، SEO routes test + production smoke |
| 15 | Metadata صحيحة | Task 6.4، unit/route tests |
| 16 | Structured Data صحيحة | Task 6.4، JSON-LD tests + validator evidence |
| 17 | Admin غير مفهرس | Tasks 0.3 و1.4 و6.4، robots/metadata tests |
| 18 | الاختبارات الأساسية تمر | Tasks 0.3، 6.5، 9.1–9.4، full gate command |
| 19 | لا Secrets في Frontend | Tasks 0.2، 2.4، 9.1، build/secret scan |
| 20 | أداء مقبول Desktop/Mobile | Tasks 8.3 و9.2، budgets معتمدة وcold-cache reports |

# ترتيب التسليم والاعتماد بين Milestones

- **M0 → M1:** لا يبدأ scaffold النهائي قبل preflight؛ يمكن توثيق البوابات وهي Pending.
- **M1 → M2:** skeleton/design system يعملان بلا DB و3D.
- **M2 → M3:** auth وschema/repositories خضراء قبل CMS UI.
- **M3 → M4/M5:** CMS قابل للتسليم؛ Contact وAnalytics مستقلان ويمكن تنفيذهما بالتوازي بعد DB/auth.
- **M4/M5 → M6:** public content وSEO يستهلكان services مستقرة؛ لا 3D معقداً بعد.
- **M6 → M7:** الموقع كامل وقابل للاستخدام والفهرسة بدون Canvas أولاً.
- **M7 → M8:** blockout وقصته واعتماد الأصول قبل production scenes.
- **M8 → M9:** hardening بعد تثبيت السلوك، ثم preview/restore drills قبل Production.

# مراجعة ذاتية قبل تسليم الخطة

- [ ] كل بند Required in V1 له مهمة واختبار أو بوابة تشغيل.
- [ ] كل نقطة من Definition of Done العشرين مربوطة بدليل صريح.
- [ ] لا توجد بيانات شخصية أو أرقام إصدارات أو budgets مختلقة.
- [ ] لا توجد تبعيات Phase 2 أو microservices/Kafka/Kubernetes.
- [ ] واجهات المنتج/المستهلك متطابقة عبر المهام.
- [ ] البحث عن العبارات المحظورة (`TBD`, `TODO`, “implement later”, “similar to”) لا يعيد placeholders تنفيذية.
- [ ] الموقع العام يظل مفهوماً مع JavaScript/WebGL معطلين ومع reduced motion.
- [ ] كل state-changing external integration له staging read-back/smoke ودليل، والنسخ الاحتياطي له restore drill.

> **نقطة التوقف:** هذه الوثيقة خطة فقط. لا يبدأ تنفيذ أي مهمة منها في سياق إعداد الخطة.