# تصميم قاعدة البيانات — Personal 3D Portfolio V1

> **الحالة:** مرجع تصميمي قابل للتحويل مباشرة إلى Prisma migrations، وليس بديلاً عن `schema.prisma` الفعلي عند بدء التنفيذ.  
> **المصدر الحاكم:** `PROJECT_SPEC.md`. عند التعارض تُقدَّم قابلية الصيانة، ثم الأداء وإتاحة المحتوى، ولا تُضاف خصائص Phase 2 إلى V1.

---

## 1. النطاق والقرارات الأساسية

- قاعدة البيانات: **PostgreSQL مُدارة**.
- ORM: **Prisma** مع migrations مُراجَعة ومُخزَّنة في Git.
- جميع المعرفات الأساسية UUID لتجنب كشف التسلسل ولتسهيل النقل، مع `uuid` في PostgreSQL.
- جميع الأزمنة التشغيلية `timestamptz(3)` وتُخزَّن UTC؛ التحويل للمنطقة الزمنية يتم في واجهة العرض فقط.
- حقول التاريخ المهني شهرية الدقة (`year` + `month`) بدلاً من اختراع يوم داخل الشهر.
- المحتوى الغني يُخزَّن كـ **TipTap JSON في `jsonb`** ولا يُخزَّن HTML غير موثوق.
- لا يوجد تسجيل عام، ولا multi-tenancy، ولا أدوار متعددة في V1.
- تُطبَّق أسماء الجداول والأعمدة في PostgreSQL بأسلوب `snake_case` عبر `@@map` و`@map`، بينما تبقى أسماء Prisma بأسلوب `PascalCase/camelCase`.
- امتداد PostgreSQL المطلوب: `citext` للبريد والـ slugs غير الحساسة لحالة الأحرف. امتداد `pgcrypto` اختياري إذا أُنشئ UUID داخل PostgreSQL؛ يمكن لـ Prisma توليد UUID دون الاعتماد عليه.
- لا تُخزَّن ملفات الوسائط داخل PostgreSQL؛ تُخزَّن فقط المفاتيح والروابط والـ metadata، والملف في Object Storage.
- لا توجد جداول analytics تجميعية في V1. تُضاف فقط إذا تجاوز حجم الأحداث الخام قدرة الاستعلام المقبولة.

### عدد كيانات V1

التصميم يحتوي على **20 جدولاً**:

1. `User`
2. `Post`
3. `Category`
4. `Tag`
5. `PostTag`
6. `Project`
7. `Technology`
8. `ProjectTechnology`
9. `ProjectMedia`
10. `ProjectLink`
11. `Experience`
12. `SkillGroup`
13. `Skill`
14. `ContactMessage`
15. `Media`
16. `MediaUsage`
17. `AnalyticsEvent`
18. `SiteSettings`
19. `SocialLink`
20. `RevalidationJob`

لا توجد جداول `Account` أو `Session` أو `VerificationToken` في V1؛ سبب ذلك موضح في قسم المصادقة.

---

## 2. قواعد الأنواع والتسمية

| المفهوم | PostgreSQL | Prisma | القاعدة |
|---|---|---|---|
| المعرف | `uuid` | `String @db.Uuid` | `@default(uuid())` |
| وقت تشغيلي | `timestamptz(3)` | `DateTime @db.Timestamptz(3)` | UTC |
| تاريخ يومي | `date` | `DateTime @db.Date` | عند الحاجة فقط |
| نص قصير | `varchar(n)` | `String @db.VarChar(n)` | طول صريح |
| نص طويل | `text` | `String` | لا حد تعسفي منخفض |
| بريد/slug | `citext` | `String @db.Citext` | uniqueness غير حساس للحالة |
| محتوى TipTap | `jsonb` | `Json @db.JsonB` | document object صالح |
| أحجام الملفات | `bigint` | `BigInt` | لا تستخدم `Int` |
| ترتيب | `smallint` | `Int @db.SmallInt` | يبدأ من 0 |

### سياسة slug

- `Post.slug` و`Project.slug` و`Category.slug` و`Tag.slug` و`Technology.slug` فريدة **داخل جدولها**.
- تُولَّد بصيغة lowercase ASCII kebab-case: `^[a-z0-9]+(?:-[a-z0-9]+)*$` وبحد أقصى **120 حرفًا** في Zod وقيود migration. `RevalidationJob.entityKey` سعته 160 حرفًا لاستيعاب prefix/identifier دون فشل النشر عند الحد.
- لا يُعاد استخدام slug تلقائياً بعد تغيير المحتوى المنشور؛ تغيير slug قرار تحريري صريح يحتاج redirect على مستوى التطبيق. جدول redirects ليس ضمن V1، لذلك الأفضل تثبيت slug بعد أول نشر.
- `citext + UNIQUE` يمنع التعارض مثل `Next-js` و`next-js` حتى لو أخطأ الإدخال.
- التحقق regex يُنفَّذ في Zod وفي `CHECK` داخل migration SQL.

---

## 3. Enums

```prisma
enum PostStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

enum ProjectStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

enum ExperienceKey {
  EDUCATION  @map("education")
  SUPPORT    @map("support")
  ANALYSIS   @map("analysis")
  GROWTH     @map("growth")
  LEADERSHIP @map("leadership")
  CALCULATOR @map("calculator")
  ENGINEERING @map("engineering")
  CTO        @map("cto")
}

enum ContactStatus {
  UNREAD
  READ
  ARCHIVED
}

enum NotificationStatus {
  PENDING
  SENT
  FAILED
}

enum MediaKind {
  IMAGE
  VIDEO
  DOCUMENT
}

enum MediaState {
  ACTIVE
  PENDING_DELETE
  DELETED
}

enum MediaOwnerType {
  POST
  PROJECT
  EXPERIENCE
  SITE_SETTINGS
}

enum AnalyticsEventType {
  PAGE_VIEW
}

enum SocialPlatform {
  LINKEDIN
  GITHUB
  X
  YOUTUBE
  EMAIL
  OTHER
}

enum RevalidationEntityType {
  POST
  PROJECT
  CATEGORY
  TAG
  EXPERIENCE
  SITE_SETTINGS
  SOCIAL_LINK
}

enum RevalidationStatus {
  PENDING
  PROCESSING
  SUCCEEDED
  FAILED
}
```

لا يوجد `SCHEDULED` في حالات النشر لأن الجدولة Phase 2. لا يُستخدم `PUBLISHED` مع `publishedAt` مستقبلي لمحاكاة الجدولة.

---

## 4. مخطط Prisma المنطقي

المخطط التالي هو نقطة بدء تنفيذية. يجب أن تُضاف قيود `CHECK` والفهارس الجزئية وtrigger البحث في migration SQL كما في القسم التالي، لأن Prisma schema لا يعبّر عنها كلها.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id                String   @id @default(uuid()) @db.Uuid
  adminKey          String   @unique @default("ADMIN") @db.VarChar(16)
  email             String   @unique @db.Citext
  passwordHash      String   @db.VarChar(255)
  name              String   @db.VarChar(120)
  tokenVersion      Int      @default(1)
  passwordChangedAt DateTime @default(now()) @db.Timestamptz(3)
  lastLoginAt       DateTime? @db.Timestamptz(3)
  createdAt         DateTime @default(now()) @db.Timestamptz(3)
  updatedAt         DateTime @updatedAt @db.Timestamptz(3)

  posts Post[]

  @@map("users")
}

model Post {
  id                   String     @id @default(uuid()) @db.Uuid
  title                String     @db.VarChar(180)
  slug                 String     @unique @db.Citext
  excerpt              String     @db.VarChar(500)
  content              Json       @db.JsonB
  searchText           String     @default("") @map("search_text")
  contentSchemaVersion Int        @default(1) @db.SmallInt
  status               PostStatus @default(DRAFT)
  featured             Boolean    @default(false)
  readingTimeMinutes   Int        @default(1) @db.SmallInt
  seoTitle             String?    @db.VarChar(70)
  seoDescription       String?    @db.VarChar(170)
  canonicalUrl         String?    @db.VarChar(2048)
  noIndex              Boolean    @default(false)
  publishedAt          DateTime?  @db.Timestamptz(3)
  createdAt            DateTime   @default(now()) @db.Timestamptz(3)
  updatedAt            DateTime   @updatedAt @db.Timestamptz(3)

  authorId   String @db.Uuid
  categoryId String? @db.Uuid
  coverImageId String? @db.Uuid
  ogImageId    String? @db.Uuid

  author     User     @relation(fields: [authorId], references: [id], onDelete: Restrict)
  category   Category? @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  coverImage Media?   @relation("PostCover", fields: [coverImageId], references: [id], onDelete: SetNull)
  ogImage    Media?   @relation("PostOgImage", fields: [ogImageId], references: [id], onDelete: SetNull)
  tags       PostTag[]

  // يُنشأ كـ tsvector عبر migration، ولا يُكتب من التطبيق.
  searchVector Unsupported("tsvector")? @map("search_vector")

  @@index([status, publishedAt(sort: Desc)])
  @@index([featured, status, publishedAt(sort: Desc)])
  @@index([categoryId, status, publishedAt(sort: Desc)])
  @@index([authorId])
  @@index([coverImageId])
  @@index([ogImageId])
  @@map("posts")
}

model Category {
  id          String   @id @default(uuid()) @db.Uuid
  name        String   @unique @db.Citext
  slug        String   @unique @db.Citext
  description String?  @db.VarChar(500)
  createdAt   DateTime @default(now()) @db.Timestamptz(3)
  updatedAt   DateTime @updatedAt @db.Timestamptz(3)

  posts Post[]

  @@map("categories")
}

model Tag {
  id        String   @id @default(uuid()) @db.Uuid
  name      String   @unique @db.Citext
  slug      String   @unique @db.Citext
  createdAt DateTime @default(now()) @db.Timestamptz(3)
  updatedAt DateTime @updatedAt @db.Timestamptz(3)

  posts PostTag[]

  @@map("tags")
}

model PostTag {
  postId    String   @db.Uuid
  tagId     String   @db.Uuid
  createdAt DateTime @default(now()) @db.Timestamptz(3)

  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  tag  Tag  @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([postId, tagId])
  @@index([tagId, postId])
  @@map("post_tags")
}

model Project {
  id                   String        @id @default(uuid()) @db.Uuid
  title                String        @db.VarChar(180)
  slug                 String        @unique @db.Citext
  shortDescription     String        @db.VarChar(500)
  problem              Json?         @db.JsonB
  context              Json?         @db.JsonB
  role                 Json?         @db.JsonB
  solution             Json?         @db.JsonB
  architecture         Json?         @db.JsonB
  challenges           Json?         @db.JsonB
  outcome              Json?         @db.JsonB
  contentSchemaVersion Int           @default(1) @db.SmallInt
  status               ProjectStatus @default(DRAFT)
  featured             Boolean       @default(false)
  sortOrder             Int           @default(0) @db.SmallInt
  seoTitle              String?       @db.VarChar(70)
  seoDescription        String?       @db.VarChar(170)
  canonicalUrl          String?       @db.VarChar(2048)
  noIndex               Boolean       @default(false)
  publishedAt           DateTime?     @db.Timestamptz(3)
  createdAt             DateTime      @default(now()) @db.Timestamptz(3)
  updatedAt             DateTime      @updatedAt @db.Timestamptz(3)

  coverImageId String? @db.Uuid
  ogImageId    String? @db.Uuid

  coverImage   Media?               @relation("ProjectCover", fields: [coverImageId], references: [id], onDelete: SetNull)
  ogImage      Media?               @relation("ProjectOgImage", fields: [ogImageId], references: [id], onDelete: SetNull)
  technologies ProjectTechnology[]
  media        ProjectMedia[]
  links        ProjectLink[]

  @@index([status, sortOrder, publishedAt(sort: Desc)])
  @@index([featured, status, sortOrder])
  @@index([coverImageId])
  @@index([ogImageId])
  @@map("projects")
}

model Technology {
  id        String   @id @default(uuid()) @db.Uuid
  name      String   @unique @db.Citext
  slug      String   @unique @db.Citext
  createdAt DateTime @default(now()) @db.Timestamptz(3)
  updatedAt DateTime @updatedAt @db.Timestamptz(3)

  projects ProjectTechnology[]

  @@map("technologies")
}

model ProjectTechnology {
  projectId    String @db.Uuid
  technologyId String @db.Uuid
  sortOrder    Int    @default(0) @db.SmallInt

  project    Project    @relation(fields: [projectId], references: [id], onDelete: Cascade)
  technology Technology @relation(fields: [technologyId], references: [id], onDelete: Restrict)

  @@id([projectId, technologyId])
  @@index([projectId, sortOrder])
  @@index([technologyId, projectId])
  @@map("project_technologies")
}

model ProjectMedia {
  id        String   @id @default(uuid()) @db.Uuid
  projectId String   @db.Uuid
  mediaId   String   @db.Uuid
  role      String   @db.VarChar(40)
  caption   String?  @db.VarChar(500)
  sortOrder Int      @default(0) @db.SmallInt
  createdAt DateTime @default(now()) @db.Timestamptz(3)

  project Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  media   Media   @relation(fields: [mediaId], references: [id], onDelete: Restrict)

  @@unique([projectId, mediaId, role])
  @@unique([projectId, sortOrder])
  @@index([mediaId])
  @@map("project_media")
}

model ProjectLink {
  id        String   @id @default(uuid()) @db.Uuid
  projectId String   @db.Uuid
  label     String   @db.VarChar(100)
  url       String   @db.VarChar(2048)
  kind      String   @default("OTHER") @db.VarChar(32)
  sortOrder Int      @default(0) @db.SmallInt
  createdAt DateTime @default(now()) @db.Timestamptz(3)
  updatedAt DateTime @updatedAt @db.Timestamptz(3)

  project Project @relation(fields: [projectId], references: [id], onDelete: Cascade)

  @@unique([projectId, sortOrder])
  @@index([projectId, kind])
  @@map("project_links")
}

model Experience {
  id                   String        @id @default(uuid()) @db.Uuid
  experienceKey        ExperienceKey @unique
  title                String        @db.VarChar(160)
  organization         String?       @db.VarChar(160)
  startYear            Int?          @db.SmallInt
  startMonth           Int?          @db.SmallInt
  endYear              Int?          @db.SmallInt
  endMonth             Int?          @db.SmallInt
  isCurrent            Boolean       @default(false)
  dateLabel             String?       @db.VarChar(80)
  summary               String        @db.VarChar(700)
  storyMessage          String?       @db.VarChar(700)
  content               Json          @db.JsonB
  contentSchemaVersion Int            @default(1) @db.SmallInt
  sortOrder             Int            @unique @db.SmallInt
  isVisible             Boolean        @default(true)
  createdAt             DateTime       @default(now()) @db.Timestamptz(3)
  updatedAt             DateTime       @updatedAt @db.Timestamptz(3)

  @@index([isVisible, sortOrder])
  @@map("experiences")
}

model SkillGroup {
  id          String   @id @default(uuid()) @db.Uuid
  name        String   @unique @db.Citext
  slug        String   @unique @db.Citext
  description String?  @db.VarChar(300)
  sortOrder   Int      @unique @db.SmallInt
  isVisible   Boolean  @default(true)
  createdAt   DateTime @default(now()) @db.Timestamptz(3)
  updatedAt   DateTime @updatedAt @db.Timestamptz(3)

  skills Skill[]

  @@index([isVisible, sortOrder])
  @@map("skill_groups")
}

model Skill {
  id          String   @id @default(uuid()) @db.Uuid
  name        String   @db.VarChar(120)
  description String?  @db.VarChar(300)
  sortOrder   Int      @default(0) @db.SmallInt
  isVisible   Boolean  @default(true)
  groupId     String   @db.Uuid
  createdAt   DateTime @default(now()) @db.Timestamptz(3)
  updatedAt   DateTime @updatedAt @db.Timestamptz(3)

  group SkillGroup @relation(fields: [groupId], references: [id], onDelete: Cascade)

  @@unique([groupId, name])
  @@unique([groupId, sortOrder])
  @@index([groupId, isVisible, sortOrder])
  @@map("skills")
}

model ContactMessage {
  id                    String             @id @default(uuid()) @db.Uuid
  name                  String             @db.VarChar(120)
  email                 String             @db.Citext
  phone                 String?            @db.VarChar(40)
  company               String?            @db.VarChar(160)
  subject               String             @db.VarChar(200)
  message               String
  serviceInterest       String?            @db.VarChar(120)
  status                ContactStatus      @default(UNREAD)
  readAt                DateTime?           @db.Timestamptz(3)
  archivedAt            DateTime?           @db.Timestamptz(3)
  notificationStatus    NotificationStatus @default(PENDING)
  notificationAttempts  Int                @default(0) @db.SmallInt
  notificationSentAt    DateTime?           @db.Timestamptz(3)
  notificationLastTried DateTime?           @db.Timestamptz(3)
  notificationNextTryAt DateTime?           @db.Timestamptz(3)
  notificationErrorCode String?             @db.VarChar(80)
  createdAt             DateTime            @default(now()) @db.Timestamptz(3)
  updatedAt             DateTime            @updatedAt @db.Timestamptz(3)

  @@index([status, createdAt(sort: Desc)])
  @@index([notificationStatus, notificationNextTryAt])
  @@index([email])
  @@map("contact_messages")
}

model Media {
  id           String     @id @default(uuid()) @db.Uuid
  storageKey   String     @unique @db.VarChar(1024)
  url          String     @db.VarChar(2048)
  kind         MediaKind
  state        MediaState @default(ACTIVE)
  mimeType     String     @db.VarChar(120)
  fileName     String     @db.VarChar(255)
  sizeBytes    BigInt
  checksumSha256 String?  @db.Char(64)
  alt          String?    @db.VarChar(300)
  width        Int?
  height       Int?
  durationMs   Int?
  metadata     Json?      @db.JsonB
  createdAt    DateTime   @default(now()) @db.Timestamptz(3)
  updatedAt    DateTime   @updatedAt @db.Timestamptz(3)
  deleteAfter  DateTime?  @db.Timestamptz(3)
  deletedAt    DateTime?  @db.Timestamptz(3)

  postCovers      Post[]         @relation("PostCover")
  postOgImages    Post[]         @relation("PostOgImage")
  projectCovers   Project[]      @relation("ProjectCover")
  projectOgImages Project[]      @relation("ProjectOgImage")
  projectMedia    ProjectMedia[]
  settingsOg      SiteSettings[] @relation("SiteDefaultOg")
  settingsPortrait SiteSettings[] @relation("SitePortrait")
  usages          MediaUsage[]

  @@index([state, createdAt(sort: Desc)])
  @@index([checksumSha256])
  @@index([deleteAfter])
  @@map("media")
}

model MediaUsage {
  id         String         @id @default(uuid()) @db.Uuid
  mediaId    String         @db.Uuid
  ownerType  MediaOwnerType
  ownerKey   String         @db.VarChar(64)
  field      String         @db.VarChar(80)
  createdAt  DateTime       @default(now()) @db.Timestamptz(3)
  updatedAt  DateTime       @updatedAt @db.Timestamptz(3)

  media Media @relation(fields: [mediaId], references: [id], onDelete: Restrict)

  @@unique([mediaId, ownerType, ownerKey, field])
  @@index([ownerType, ownerKey])
  @@map("media_usages")
}

model AnalyticsEvent {
  id            String             @id @default(uuid()) @db.Uuid
  eventType     AnalyticsEventType @default(PAGE_VIEW)
  sessionIdHash String             @db.Char(64)
  path          String             @db.VarChar(1024)
  referrerHost  String?            @db.VarChar(253)
  createdAt     DateTime           @default(now()) @db.Timestamptz(3)

  @@index([createdAt(sort: Desc)])
  @@index([path, createdAt(sort: Desc)])
  @@index([sessionIdHash, createdAt(sort: Desc)])
  @@map("analytics_events")
}

model SiteSettings {
  key                      String   @id @default("SITE") @db.VarChar(16)
  siteName                 String?  @db.VarChar(120)
  siteDescription          String?  @db.VarChar(300)
  ownerName                String?  @db.VarChar(120)
  currentRole              String?  @db.VarChar(180)
  heroTitle                String?  @db.VarChar(180)
  heroSubtitle             String?  @db.VarChar(500)
  heroPrimaryCtaLabel      String?  @db.VarChar(80)
  heroPrimaryCtaHref       String?  @db.VarChar(2048)
  heroSecondaryCtaLabel    String?  @db.VarChar(80)
  heroSecondaryCtaHref     String?  @db.VarChar(2048)
  shortBio                 String?  @db.VarChar(1200)
  professionalPhilosophy   Json?    @db.JsonB
  productApproach          Json?    @db.JsonB
  whatICareAbout           Json?    @db.JsonB
  aboutSchemaVersion       Int      @default(1) @db.SmallInt
  contactEmail             String?  @db.Citext
  portraitMediaId          String?  @db.Uuid
  defaultSeoTitle          String?  @db.VarChar(70)
  defaultSeoDescription    String?  @db.VarChar(170)
  defaultOgImageId         String?  @db.Uuid
  createdAt                DateTime @default(now()) @db.Timestamptz(3)
  updatedAt                DateTime @updatedAt @db.Timestamptz(3)

  portrait       Media?       @relation("SitePortrait", fields: [portraitMediaId], references: [id], onDelete: SetNull)
  defaultOgImage Media?       @relation("SiteDefaultOg", fields: [defaultOgImageId], references: [id], onDelete: SetNull)
  socialLinks    SocialLink[]

  @@index([portraitMediaId])
  @@index([defaultOgImageId])
  @@map("site_settings")
}

model SocialLink {
  id          String         @id @default(uuid()) @db.Uuid
  settingsKey String         @db.VarChar(16)
  platform    SocialPlatform
  label       String         @db.VarChar(80)
  url         String         @db.VarChar(2048)
  sortOrder   Int            @default(0) @db.SmallInt
  isVisible   Boolean        @default(true)
  createdAt   DateTime       @default(now()) @db.Timestamptz(3)
  updatedAt   DateTime       @updatedAt @db.Timestamptz(3)

  settings SiteSettings @relation(fields: [settingsKey], references: [key], onDelete: Cascade)

  @@unique([settingsKey, platform, url])
  @@unique([settingsKey, sortOrder])
  @@index([settingsKey, isVisible, sortOrder])
  @@map("social_links")
}

model RevalidationJob {
  id             String                   @id @default(uuid()) @db.Uuid
  entityType     RevalidationEntityType
  entityKey      String                   @db.VarChar(160)
  entityVersion  DateTime                 @db.Timestamptz(3)
  payload        Json                     @db.JsonB
  status         RevalidationStatus       @default(PENDING)
  attempts       Int                      @default(0) @db.SmallInt
  availableAt    DateTime                 @default(now()) @db.Timestamptz(3)
  lockedAt       DateTime?                @db.Timestamptz(3)
  completedAt    DateTime?                @db.Timestamptz(3)
  lastErrorCode  String?                  @db.VarChar(80)
  createdAt      DateTime                 @default(now()) @db.Timestamptz(3)
  updatedAt      DateTime                 @updatedAt @db.Timestamptz(3)

  @@unique([entityType, entityKey, entityVersion])
  @@index([status, availableAt, createdAt])
  @@map("revalidation_jobs")
}
```

> قد تختلف صيغة `Unsupported("tsvector")` حسب إصدار Prisma المستقر وقت التنفيذ. إذا منع الحقل بعض عمليات Prisma، يُترك العمود خارج Prisma schema ويُدار بالكامل في migration SQL؛ لا يُحذف فهرس البحث بسبب ذلك.

---

## 5. تفاصيل الكيانات وقواعدها

### 5.1 `User` — مدير واحد فقط

- `adminKey` ثابت بالقيمة `ADMIN` وفريد، مع `CHECK (admin_key = 'ADMIN')`. بهذا لا يمكن إدخال أكثر من صف واحد صحيح.
- `email` لا يُملأ بقيمة افتراضية ولا يُستنتج من محتوى الموقع.
- `passwordHash` هو Argon2id hash فقط؛ لا تُخزَّن كلمة المرور أو salt منفصل إذا كانت صيغة المكتبة تضم المعاملات والـ salt.
- `tokenVersion` يدخل في JWT. تغييره عند تغيير كلمة المرور أو تنفيذ “تسجيل الخروج من كل الأجهزة” يبطل الجلسات القديمة.
- حذف المستخدم `RESTRICT` طالما توجد مقالات؛ عملياً لا يُحذف المدير في V1 بل يُحدَّث.

### 5.2 المصادقة: لماذا لا توجد `Session` و`Account`

قرار V1: **Auth.js Credentials provider + JWT session مشفّر/موقّع داخل HttpOnly cookie**، مع استراتيجية الجلسة `jwt`.

- `Account` مطلوب عادة لربط OAuth providers، ولا يوجد OAuth أو ربط حسابات في المواصفات.
- `Session` مطلوب عند اختيار database session strategy. Credentials في Auth.js يُستخدم بصورة أنسب مع JWT، والموقع مدير واحد ولا يحتاج قائمة جلسات أو إدارة أجهزة في V1.
- `VerificationToken` غير مطلوب: لا يوجد email magic-link ولا password reset عام. تدوير كلمة المدير إجراء تشغيلي موثوق.
- إعدادات cookie: `HttpOnly`, `Secure` في production, `SameSite=Lax`, مسار مناسب، عمر جلسة محدود، و`AUTH_SECRET` قوي من البيئة.
- حماية brute force/rate limit ليست جدولاً هنا؛ تُنفّذ عند الحافة أو في مخزن rate-limit موثوق. لا تُسجّل كلمة المرور أو token في logs.
- التحقق من كل طلب إداري يقارن `tokenVersion` في JWT مع القيمة الحالية في `User` عندما تكون الحاجة الأمنية أعلى من كلفة query؛ أو يستخدم مدة JWT قصيرة مع refresh آمن.

إذا أضيف OAuth أو احتاجت الإدارة إبطال جلسة جهاز واحد لاحقاً، تُضاف نماذج Auth.js الرسمية `Account` و`Session` في migration منفصلة دون تغيير `User.id`. لا تُنشأ الآن كجداول فارغة.

### 5.3 `Post`, `Category`, `Tag`, `PostTag`

- `authorId` إلزامي. `categoryId` يجوز أن يكون nullable أثناء حفظ المسودة المرن، لكنه يصبح مطلوبًا ضمن بوابة `PUBLISHED` وتفرضه خدمة النشر واختباراتها؛ لا يظهر مقال عام بلا تصنيف صالح.
- `content` هو TipTap JSON document. `contentSchemaVersion` يسهل ترحيل بنية المحرر عند إضافة extensions.
- `searchText` نص plain مشتق من TipTap JSON داخل خدمة النشر بعد اجتياز التحقق. لا يقبله الخادم كقيمة موثوقة من العميل؛ يعيد حسابه عند كل حفظ، ويستخدم فقط لبناء full-text search الذي يغطي جسم المقال دون تحليل JSON داخل PostgreSQL.
- `readingTimeMinutes` قيمة مشتقة تُحسب على الخادم من النص نفسه عند الحفظ، ولا يقبلها العميل كمصدر موثوق.
- `coverImageId` و`ogImageId` اختياريان و`SET NULL` عند الحذف الفعلي النادر لسجل Media.
- العلاقة مع tags صريحة عبر `PostTag` لمنع التكرار وتمكين الفهرسة والحذف المنضبط.
- حذف Category هو `RESTRICT` إن كانت مرتبطة بمقالات؛ يجب نقل المقالات أولاً. حذف Tag يحذف صفوف الربط فقط (`CASCADE`) ولا يحذف المقالات.
- الاستعلام العام لا يعتمد على slug وحده: يشترط دائماً `status=PUBLISHED` و`publishedAt <= now()` ويفضّل `noIndex` فقط للـ SEO وليس لإخفاء المحتوى.

### 5.4 TipTap JSON والأمان

- الشكل الأعلى المطلوب: object بقيمة `type: "doc"` و`content` array وفق schema المحرر المعتمد.
- Zod/validator على الخادم يفرض قائمة nodes/marks المسموحة، أحجام النص، وعمقاً وحداً أقصى للحجم.
- روابط `http/https/mailto` فقط حسب السياق، وembeds من allowlist معلنة (مثل YouTube) مع حفظ المعرف لا HTML iframe عشوائي.
- عقدة الصورة تخزن `mediaId` بالإضافة إلى metadata العرض، ولا تعتبر URL وحدها مرجعاً آمناً.
- الـ renderer يبني React components موثوقة من JSON. لا يستخدم `dangerouslySetInnerHTML` على محتوى المحرر.
- migration تضيف `CHECK (jsonb_typeof(content) = 'object')` للحقول الإلزامية، مع بقاء التحقق الدلالي الكامل في التطبيق.

### 5.5 `Project`, `Technology`, `ProjectTechnology`

- أقسام دراسة الحالة (`problem`, `context`, `role`, `solution`, `architecture`, `challenges`, `outcome`) TipTap JSON اختيارية أثناء التحرير؛ بوابة النشر تحدد الحد الأدنى المطلوب.
- التقنيات مُطبَّعة في `Technology` وعلاقة many-to-many مرتبة في `ProjectTechnology` بدلاً من array نصي. هذا يمنع تهجئات متعددة لنفس التقنية ويدعم التصفية لاحقاً.
- `ProjectMedia` يمثل Screenshots/diagrams/videos/galleries بعلاقة FK صريحة مع `Media` وترتيب وcaption ودور مضبوط بقائمة Zod معتمدة؛ لا تُدفن أدلة المشروع داخل نص غير قابل للإدارة.
- `ProjectLink` يمثل روابط Demo/Repository/Article/External بعناوين واضحة وترتيب. الخدمة تسمح `https:` فقط افتراضيًا، ولا تعرض رابطًا فارغًا أو غير معتمد.
- حذف Technology هو `RESTRICT` حتى تُزال روابطها صراحة، لتجنب فقدان metadata بصمت.
- `sortOrder` يحدد ترتيب العرض، ولا يُستخدم `createdAt` كبديل للترتيب التحريري.

### 5.6 `Experience`

- `experienceKey` enum ثابت يربط بيانات CMS بمكوّنات 3D الموجودة في الكود؛ لا يستطيع المدير إنشاء مفتاح Scene عشوائياً.
- العقد العام في TypeScript وCMS يبقى lowercase: `education | support | analysis | growth | leadership | calculator | engineering | cto`. أسماء Prisma الداخلية uppercase فقط لتوافق أسلوب enums، وتستخدم `@map` لتخزين القيم lowercase؛ يحول repository القيمة إلى عقد Domain ولا يسرّب enum الخاص بـPrisma إلى الواجهة.
- المفاتيح الثمانية تطابق السرد المعتمد: education, support, analysis, growth, leadership, calculator, engineering, cto.
- `startYear/startMonth/endYear/endMonth` قابلة للـ null حتى لا يُختلق تاريخ. `dateLabel` نص عرض اختياري للحالات غير المحسومة.
- `isCurrent=true` يفرض أن `endYear/endMonth` فارغان.
- مرحلة Software Engineering لا تُمنح شهراً ابتدائياً نهائياً في seed؛ المواصفات نفسها تقول إن التاريخ يحتاج تثبيتاً.
- `sortOrder` فريد، والربط البصري يعتمد أساساً على `experienceKey` لا على ترتيب قابل للتغير.

### 5.7 `SkillGroup` و`Skill`

- المجموعة والمهارة قابلتان للإخفاء دون حذف.
- لا يوجد حقل نسبة أو مستوى مئوي، اتساقاً مع منع progress bars غير الموضوعية.
- حذف مجموعة يحذف مهاراتها (`CASCADE`) بعد تأكيد إداري؛ لا توجد مراجع خارجية إلى Skill في V1.

### 5.8 `ContactMessage` وحالة الإشعار

- حفظ الرسالة وحالة `PENDING` يتمان أولاً في transaction واحدة؛ نجاح إدخال DB هو شرط قبول النموذج.
- إرسال البريد يحدث بعد commit. فشله لا يحذف الرسالة ولا يعكس transaction.
- `notificationStatus`, attempts, next retry وerror code آمن تكفي لإعادة المحاولة دون Outbox ثانٍ.
- `notificationErrorCode` يحتوي رمزاً مصنفاً مثل provider timeout، وليس body من المزود أو محتوى الرسالة أو secret.
- انتقالات القراءة:
  - `UNREAD -> READ`: تعيين `readAt`.
  - `READ/UNREAD -> ARCHIVED`: تعيين `archivedAt`، ولا يُحذف المحتوى.
  - العودة إلى `UNREAD`: مسموحة وتصفّر `readAt` إذا كانت واجهة الإدارة تدعمها.
- الحذف اليدوي hard delete مسموح بتأكيد صريح لأنه متطلب، مع عدم وضع PII في audit logs.

### 5.9 `Media` و`MediaUsage`: usage-awareness آمن

- `storageKey` هو الهوية الثابتة لدى المزود؛ `url` قد يتغير عند تبديل CDN.
- الرفع يتحقق على الخادم من MIME الفعلي، الامتداد، الحجم، الأبعاد، وallowlist. لا يُعتمد على `Content-Type` من العميل وحده.
- `MediaUsage` سجل مراجع عام لحقول TipTap والمواقع غير المعبر عنها بعلاقة FK مباشرة. `ownerKey` يكون UUID كسلسلة للكيانات، أو `SITE` للإعدادات.
- لا يمكن عمل foreign key polymorphic آمن من `ownerKey` إلى أربعة جداول. لذلك:
  1. كل علاقات cover/OG لها FKs صريحة أيضاً.
  2. service layer يحدّث JSON و`MediaUsage` في transaction واحدة.
  3. job تصالحي دوري يقارن JSON بالمراجع ويضيف المفقود ويحذف المتقادم.
  4. المرجع المتقادم ينتج false positive يمنع الحذف، وهو فشل آمن أفضل من حذف ملف مستخدم.
- زر الحذف لا يحذف object مباشرة. ينتقل السجل إلى `PENDING_DELETE` ويُحدد `deleteAfter` بعد مهلة، ثم worker يعيد فحص:
  - كل علاقات FK الصريحة.
  - عدم وجود `MediaUsage`.
  - عدم وجود `mediaId` داخل TipTap JSON عند reconciliation النهائي.
- عند وجود استخدام يُرفض الحذف مع قائمة المراجع. عند عدم وجوده يُحذف object أولاً؛ بعد تأكيد المزود يصبح `DELETED` و`deletedAt` يُضبط. الفشل قابل لإعادة المحاولة.
- لا يُستخدم `onDelete: Cascade` من Media إلى usage؛ `RESTRICT` يمنع تجاوز الفحص.

### 5.10 `AnalyticsEvent`: الخصوصية والاحتفاظ

- Cookie first-party يحتوي token عشوائياً لا يقل عن 128 bit، ولا يحتوي PII. لا يحتاج JavaScript إلى قراءته؛ endpoint يقرأ/ينشئ cookie.
- لا يُخزَّن token الخام. الخادم يخزن `HMAC-SHA-256(analyticsSecret, UTC-date || token)` في `sessionIdHash`.
- إدخال اليوم في HMAC يمنع ربط الجلسة نفسها عبر أيام مختلفة، مع إبقاء “unique sessions per day” تقريبية.
- لا يُخزَّن IP، user-agent، fingerprint، query string، fragment، أو عنوان referrer كامل.
- `path` يُطبّع إلى pathname داخلي بلا query/fragment، ويُرفض أي طول أو شكل غير متوقع.
- `referrerHost` هو hostname فقط بعد parsing، واختياري.
- endpoint يتحقق من same-origin حيث ينطبق ويستخدم rate limit خفيفاً. Analytics لا يعرقل تحميل الصفحة عند الفشل.
- مدة الاحتفاظ بالأحداث الخام **غير معتمدة بعد وتتطلب اعتماد محمد**. بعد اعتمادها ينفذ job دوري حذفاً على batches، وتطابق Privacy Page المدة الفعلية.
- إذا لزم تاريخ أطول لاحقاً، تُنشأ `AnalyticsDaily` مجمعة بلا session hashes ثم تُحذف الأحداث الخام؛ ليست ضمن V1.

### 5.11 `SiteSettings` singleton و`SocialLink`

- `SiteSettings.key` ثابت `SITE` مع `CHECK (key = 'SITE')`، لذلك يوجد صف واحد فقط.
- `ownerName` و`currentRole` وحقول Hero/CTA والصورة الشخصية تغطي محتوى الصفحة الأولى صراحة، بينما `professionalPhilosophy` و`productApproach` و`whatICareAbout` هي TipTap JSON مضبوطة تغطي About دون hard-code. لا يُنشر CTA ما لم يتوفر label وhref صالحان معًا.
- `portraitMediaId` و`defaultOgImageId` علاقات Media صريحة مع `SET NULL`، وتمنع خدمة النشر استخدام صورة غير نشطة أو بلا alt ملائم.
- الحقول الشخصية والاتصالية nullable حتى تُملأ بقيم معتمدة. لا توجد placeholders عامة في production database.
- Social links جداول منظمة لا JSON، ما يسمح بالترتيب والإخفاء والتحقق. الرابط الفارغ مرفوض؛ الرابط المخفي يبقى محفوظاً ولا يظهر.
- `EMAIL` يمكن أن يستخدم `mailto:` مع تحقق صارم، وبقية المنصات `https:`. لا تُفترض أي روابط من أسماء المنصات.

### 5.12 `RevalidationJob` — Outbox صغير لا event bus

هذا الجدول يعالج فجوة ذرّية مهمة: قد ينجح نشر المحتوى في PostgreSQL وتفشل revalidation، فيبقى CDN قديماً.

- في transaction النشر/التعديل نفسها يُحدّث الكيان ويُنشأ job يحتوي فقط cache tags/paths المطلوبة.
- worker داخل التطبيق أو scheduled function يسحب jobs بـ `FOR UPDATE SKIP LOCKED`، ينفذ revalidation، ثم يضع `SUCCEEDED`.
- `entityVersion=updatedAt` مع unique مركب يجعل enqueue idempotent لنفس النسخة.
- retry بزيادة زمنية محدودة؛ بعد الحد يصبح `FAILED` ويظهر تنبيه Admin/monitoring. إعادة المحاولة اليدوية تعيده إلى `PENDING`.
- lock قديم يُستعاد بعد timeout معلوم لتجنب `PROCESSING` دائم.
- payload لا يحتوي HTML أو أسراراً؛ أمثلة tags منطقية متسقة مع المعمارية: `post:{slug}`, `posts`, `category:{slug}`, `tag:{slug}`, `sitemap`, `rss`. عند أثر المقال في الخلاصة يُعاد توليد المسار العام الثابت **`/rss.xml`**؛ لا يُستخدم مسار RSS بديل.
- نجاح استدعاء revalidation المباشر بعد commit يمكن أن يعالج job فوراً، لكن يبقى الصف ضماناً وإثباتاً. لا Kafka ولا microservice ولا event bus.

---

## 6. قيود PostgreSQL التي تُضاف في migrations

Prisma لا يعبّر عن كل القيود التالية، لذلك تُكتب SQL صريحة ويُمنع `db push` في production.

```sql
CREATE EXTENSION IF NOT EXISTS citext;

ALTER TABLE users
  ADD CONSTRAINT users_single_admin CHECK (admin_key = 'ADMIN'),
  ADD CONSTRAINT users_token_version_positive CHECK (token_version >= 1);

ALTER TABLE site_settings
  ADD CONSTRAINT site_settings_singleton CHECK (key = 'SITE');

ALTER TABLE posts
  ADD CONSTRAINT posts_slug_format
    CHECK (slug::text ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND length(slug::text) <= 120),
  ADD CONSTRAINT posts_reading_time_positive CHECK (reading_time_minutes >= 1),
  ADD CONSTRAINT posts_content_object CHECK (jsonb_typeof(content) = 'object'),
  ADD CONSTRAINT posts_published_has_date
    CHECK (status <> 'PUBLISHED' OR published_at IS NOT NULL);

ALTER TABLE categories
  ADD CONSTRAINT categories_slug_format
    CHECK (slug::text ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND length(slug::text) <= 120);
ALTER TABLE tags
  ADD CONSTRAINT tags_slug_format
    CHECK (slug::text ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND length(slug::text) <= 120);
ALTER TABLE technologies
  ADD CONSTRAINT technologies_slug_format
    CHECK (slug::text ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND length(slug::text) <= 120);

ALTER TABLE projects
  ADD CONSTRAINT projects_slug_format
    CHECK (slug::text ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND length(slug::text) <= 120),
  ADD CONSTRAINT projects_published_has_date
    CHECK (status <> 'PUBLISHED' OR published_at IS NOT NULL),
  ADD CONSTRAINT projects_sort_nonnegative CHECK (sort_order >= 0);

ALTER TABLE experiences
  ADD CONSTRAINT experiences_months_valid CHECK (
    (start_month IS NULL OR start_month BETWEEN 1 AND 12) AND
    (end_month IS NULL OR end_month BETWEEN 1 AND 12)
  ),
  ADD CONSTRAINT experiences_month_requires_year CHECK (
    (start_month IS NULL OR start_year IS NOT NULL) AND
    (end_month IS NULL OR end_year IS NOT NULL)
  ),
  ADD CONSTRAINT experiences_current_has_no_end CHECK (
    NOT is_current OR (end_year IS NULL AND end_month IS NULL)
  ),
  ADD CONSTRAINT experiences_content_object CHECK (jsonb_typeof(content) = 'object'),
  ADD CONSTRAINT experiences_sort_nonnegative CHECK (sort_order >= 0);

ALTER TABLE skill_groups
  ADD CONSTRAINT skill_groups_slug_format
    CHECK (slug::text ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND length(slug::text) <= 120),
  ADD CONSTRAINT skill_groups_sort_nonnegative CHECK (sort_order >= 0);
ALTER TABLE skills
  ADD CONSTRAINT skills_sort_nonnegative CHECK (sort_order >= 0);

ALTER TABLE contact_messages
  ADD CONSTRAINT contact_attempts_nonnegative CHECK (notification_attempts >= 0),
  ADD CONSTRAINT contact_read_state_consistent CHECK (
    (status <> 'READ' OR read_at IS NOT NULL) AND
    (status <> 'ARCHIVED' OR archived_at IS NOT NULL)
  );

ALTER TABLE media
  ADD CONSTRAINT media_size_positive CHECK (size_bytes > 0),
  ADD CONSTRAINT media_dimensions_valid CHECK (
    (width IS NULL OR width > 0) AND
    (height IS NULL OR height > 0) AND
    (duration_ms IS NULL OR duration_ms >= 0)
  ),
  ADD CONSTRAINT media_checksum_format CHECK (
    checksum_sha256 IS NULL OR checksum_sha256 ~ '^[0-9a-f]{64}$'
  );

ALTER TABLE analytics_events
  ADD CONSTRAINT analytics_hash_format CHECK (session_id_hash ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT analytics_path_internal CHECK (path LIKE '/%');

ALTER TABLE project_technologies
  ADD CONSTRAINT project_technologies_sort_nonnegative CHECK (sort_order >= 0);
ALTER TABLE social_links
  ADD CONSTRAINT social_links_sort_nonnegative CHECK (sort_order >= 0),
  ADD CONSTRAINT social_links_url_nonempty CHECK (length(trim(url)) > 0);
ALTER TABLE revalidation_jobs
  ADD CONSTRAINT revalidation_attempts_nonnegative CHECK (attempts >= 0);
```

### فهارس جزئية إضافية

```sql
CREATE INDEX posts_public_listing_idx
  ON posts (published_at DESC)
  WHERE status = 'PUBLISHED';

CREATE INDEX projects_public_listing_idx
  ON projects (sort_order, published_at DESC)
  WHERE status = 'PUBLISHED';

CREATE INDEX contact_unread_idx
  ON contact_messages (created_at DESC)
  WHERE status = 'UNREAD';

CREATE INDEX media_pending_delete_idx
  ON media (delete_after)
  WHERE state = 'PENDING_DELETE';

CREATE INDEX revalidation_pending_idx
  ON revalidation_jobs (available_at, created_at)
  WHERE status IN ('PENDING', 'FAILED');
```

### بحث المدونة

V1 يستخدم PostgreSQL full-text search، لا Algolia. لأن المصدر الغني TipTap JSON، تستخرج خدمة النشر منه نصًا plain موثوقًا وتعيد حساب `searchText` عند كل حفظ داخل المعاملة نفسها. يُحدَّث `search_vector` بواسطة trigger عند تغير `title/excerpt/search_text`:

```sql
CREATE INDEX posts_search_vector_gin
  ON posts USING GIN (search_vector);
```

يبني الـtrigger vector باستخدام config يتم اختباره على لغة الإطلاق المعتمدة: العنوان بوزن A، المقتطف B، و`search_text` بوزن C. لا يحلل PostgreSQL بنية TipTap ولا يفهرس JSON الخام؛ validator/renderer والخدمة يشتركون في دالة TypeScript واحدة لاستخراج النص، وتغطيها اختبارات للعربية والإنجليزية والعقد غير النصية.

---

## 7. معاملات الكتابة والنشر

### إنشاء/تعديل مسودة

داخل transaction واحدة:

1. التحقق من المدخلات وTipTap schema على الخادم.
2. استخراج `searchText` من TipTap JSON وحساب reading time منه، ثم تنظيف canonical URL.
3. upsert للمقال وروابط `PostTag`.
4. مزامنة `MediaUsage` من TipTap والحقول الإعلامية.
5. لا revalidation عامة مطلوبة للمسودة ما لم تُعرض في Admin cache.

### نشر مقال أو مشروع

داخل transaction واحدة:

1. lock للسجل المستهدف عند الحاجة لمنع lost update؛ الواجهة ترسل `updatedAt` المتوقع كـ optimistic concurrency token.
2. التحقق من بوابة النشر: title/slug/excerpt/content، category للمقال، SEO المطلوب، صلاحية media، وعدم وجود embeds غير مسموحة.
3. تحويل الحالة إلى `PUBLISHED`.
4. تعيين `publishedAt=now()` عند أول نشر فقط؛ لا يُعاد ضبطه عند كل تعديل.
5. تحديث كل العلاقات و`updatedAt`.
6. إنشاء `RevalidationJob` بالإصدار نفسه.
7. commit، ثم محاولة تنفيذ job فوراً؛ الفشل يُترك للـ retry worker.

### الأرشفة وإعادة المسودة

- `ARCHIVED` يحتفظ بـ `publishedAt` للتاريخ، لكنه لا يظهر في queries العامة أو sitemap.
- إعادة المحتوى إلى `DRAFT` قرار إداري صريح ويُنشئ revalidation job لإزالته من cache.
- الحذف النهائي للمقال/المشروع ليس الإجراء الافتراضي؛ الأرشفة تحافظ على الروابط والتحليلات. إن نُفّذ hard delete، تُحذف join rows وتبقى Media مستقلة.

### منع الكتابة المتضاربة

التحديث يستخدم شرطاً منطقياً:

```text
WHERE id = :id AND updated_at = :expectedUpdatedAt
```

إذا كان count صفراً، ترجع الخدمة `409 Conflict` وتطلب إعادة تحميل النسخة؛ لا تُكتب آخر استجابة فوق تعديل أحدث بصمت.

---

## 8. علاقات الحذف

| العلاقة | السياسة | السبب |
|---|---|---|
| User → Post | `RESTRICT` | لا حذف للكاتب مع بقاء محتوى بلا مؤلف |
| Category → Post | `RESTRICT` | نقل المقالات أولاً |
| Post → PostTag | `CASCADE` | صف الربط بلا معنى منفصل |
| Tag → PostTag | `CASCADE` | حذف التصنيف الوسمي لا يحذف المقال |
| Project → ProjectTechnology | `CASCADE` | صف الربط تابع للمشروع |
| Technology → ProjectTechnology | `RESTRICT` | منع فقدان metadata بصمت |
| SkillGroup → Skill | `CASCADE` | المهارة ضمن مجموعة في V1 |
| Media → cover/OG | `SET NULL` | المحتوى يبقى صالحاً دون الصورة |
| Media → MediaUsage | `RESTRICT` | منع حذف ملف مستخدم |
| SiteSettings → SocialLink | `CASCADE` | تابع للـ singleton، مع أن حذف singleton نفسه غير مسموح تشغيلياً |
| Experience | مستقل | لا حذف تلقائي من كيان آخر |
| AnalyticsEvent | حذف دوري بعد اعتماد retention | لا علاقات مرجعية |
| ContactMessage | حذف صريح | PII ولا حاجة لمراجع خارجية |
| RevalidationJob | cleanup حسب retention | سجل تشغيلي لا FK إلى الكيان كي يظل retry ممكناً بعد الأرشفة/الحذف |

---

## 9. أنماط الاستعلام والفهارس

### الصفحات العامة

- مقال بالـ slug:
  - `WHERE slug = ? AND status='PUBLISHED' AND published_at <= now()`.
  - unique index على slug؛ projection لا يعيد حقول Admin.
- قائمة المدونة:
  - `status + publishedAt DESC` مع cursor (`publishedAt,id`) بدلاً من offset الكبير.
- تصنيف/وسم:
  - Category عبر `categoryId,status,publishedAt`.
  - Tag عبر `PostTag(tagId,postId)` ثم فلترة Post العامة.
- المقالات ذات الصلة:
  - tag overlap ثم category، بحد صغير؛ لا query لكل card.
- المشاريع:
  - `status + sortOrder + publishedAt` مع include للتقنيات في query مجمعة.
- Home/Journey:
  - `Experience WHERE isVisible ORDER BY sortOrder`، وSkillGroup مع Skills في قراءتين مجمعتين أو include مضبوط.
- الإعدادات والروابط:
  - lookup ثابت `SiteSettings.key='SITE'` وروابط ظاهرة بالترتيب؛ النتيجة cached.

### لوحة الإدارة

- الرسائل: `status,createdAt DESC`، والبحث المحدود على name/email/subject. لا يُستخدم بحث message body بلا حد.
- عداد unread: partial index `contact_unread_idx`.
- analytics حسب اليوم: range على `createdAt`; top pages على `path,createdAt`.
- unique sessions: `COUNT(DISTINCT session_id_hash)` داخل نطاق لا يتجاوز مدة الاحتفاظ المعتمدة.
- outbox: `status,availableAt` مع `SKIP LOCKED` وبـ batch صغير.
- media usage: `ownerType,ownerKey` لعرض مواضع الاستخدام؛ `mediaId` مغطى ببداية unique index.

### حدود الاستعلام

- كل list لها limit أقصى من الخادم.
- لا تُجلب TipTap JSON في قائمة cards أو dashboard metrics؛ تُستخدم projections.
- لا N+1 للتقنيات/tags/media.
- `EXPLAIN (ANALYZE, BUFFERS)` يُراجع للاستعلامات العامة والتحليلات قبل الإطلاق ببيانات اختبار حجمية غير شخصية.

---

## 10. الخصوصية والاحتفاظ

لا يعتمد هذا المستند أرقام retention من عنده. مدد الاحتفاظ التالية **قرارات تشغيلية/قانونية تحتاج اعتماد محمد قبل الإنتاج**، ثم تتحول إلى environment/config موثق وjobs مختبرة، لا ثوابت موزعة في الكود.

| البيانات | الحساسية | حالة قرار الاحتفاظ | الإجراء بعد الاعتماد |
|---|---|---|---|
| AnalyticsEvent | pseudonymous | المدة غير معتمدة | حذف دوري على batches؛ `AnalyticsDaily` يبقى مؤجلاً حتى ثبوت الحاجة |
| ContactMessage نشطة | PII | المدة غير معتمدة | وصول Admin فقط ثم archive/delete وفق السياسة |
| ContactMessage مؤرشفة | PII | المدة وطريقة الحذف غير معتمدتين | حذف دوري أو يدوي حسب القرار القانوني |
| notification errors | تشغيلية | تتبع دورة حياة الرسالة ما لم يعتمد غير ذلك | رمز آمن فقط |
| RevalidationJob ناجحة | تشغيلية | مدة cleanup غير معتمدة | purge دوري بعد انتهاء الحاجة التشغيلية |
| RevalidationJob فاشلة | تشغيلية | تحفظ حتى المعالجة؛ مدة ما بعدها غير معتمدة | alert ومراجعة ثم cleanup |
| Media محذوفة | metadata | مهلة الحذف ومدة metadata غير معتمدتين | purge بعد تأكيد حذف object وانتهاء المهلة المعتمدة |
| المحتوى المنشور | عام | حتى قرار الأرشفة/الحذف | نسخ احتياطي |
| User | سري إداري | عمر النظام ما لم يعتمد إجراء إغلاق | hash فقط، وصول محدود |

- يجب أن تطابق Privacy Page السلوك الفعلي، لا النص المقترح فقط.
- حق الوصول إلى DB بأقل صلاحيات: runtime role دون صلاحية DDL، migration role منفصل.
- النسخ الاحتياطية تحتوي PII وتُشفَّر وتخضع لنفس ضوابط الوصول، مع انتهاء retention تلقائياً.
- حذف رسالة من القاعدة لا يمحو فوراً كل نسخة احتياطية غير قابلة للتعديل؛ توثَّق نافذة انتهاء النسخ في سياسة الخصوصية الداخلية.

---

## 11. Seed policy

الـ seed **لا يخترع أي بريد أو هاتف أو رابط اجتماعي أو صورة أو وصف أو تاريخ بداية Software Engineering**.

1. migrations تنشئ البنية فقط ولا تُنشئ بيانات شخصية.
2. أمر bootstrap منفصل، idempotent، ينشئ `User(adminKey='ADMIN')` فقط إذا زُوّد صراحة بـ:
   - بريد مدير معتمد.
   - اسم معتمد.
   - password hash مولد من secret مُدخل بأمان، لا كلمة افتراضية ولا كلمة في Git.
3. ينشئ `SiteSettings(key='SITE')` بحقول nullable فقط، دون قيم تسويقية مصطنعة.
4. لا تُنشأ Categories/Tags/Technologies/SocialLinks تلقائياً من الأمثلة الموجودة في المواصفات؛ الأمثلة ليست بيانات نهائية.
5. يمكن توفير importer اختياري لملف محتوى معتمد ومراجَع. إذا كان تاريخ Experience غير محسوم، تبقى حقول السنة/الشهر nullable ويستخدم `dateLabel` المعتمد فقط.
6. production seed يفشل بوضوح عند نقص بيانات bootstrap المطلوبة، ولا يستخدم بريداً افتراضياً أو كلمة مرور ثابتة.
7. بيانات الاختبارات fixtures منفصلة تماماً وتُوسم بأنها synthetic ولا تُشغَّل على production.

---

## 12. استراتيجية migrations

- ملفات `prisma/migrations/*` هي المصدر التنفيذي وتُراجع مع schema.
- التطوير: `prisma migrate dev`. الإنتاج: `prisma migrate deploy` فقط؛ لا `db push`.
- كل migration لها forward path واضح. PostgreSQL DDL transactional حيث أمكن.
- تغييرات breaking تستخدم expand/contract:
  1. إضافة حقل nullable أو جدول جديد.
  2. نشر كود يكتب القديم والجديد عند الحاجة.
  3. backfill على batches.
  4. إضافة `NOT NULL`/قيود بعد التحقق.
  5. حذف القديم في إصدار لاحق.
- إنشاء index كبير في production يستخدم `CREATE INDEX CONCURRENTLY` في migration غير transaction عند الحاجة، مع توثيق ذلك.
- migrations الخاصة بـ enum لا تفترض سهولة حذف قيمة؛ إزالة enum value تحتاج migration محسوبة.
- قبل deploy: backup حديث، اختبار migration على نسخة staging مماثلة، ومراجعة lock duration.
- rollback ليس تشغيل migration عكسية عمياء. rollback التطبيق أولاً إذا كان schema backward-compatible، أو restore/PITR عند فساد بيانات مثبت.

---

## 13. النسخ الاحتياطي والاستعادة

### الحد الأدنى التشغيلي لـ V1

- PostgreSQL managed backups آلية ومشفّرة؛ تكرارها ومدة الاحتفاظ النهائية يحتاجان اعتماد محمد بما يتسق مع `ARCHITECTURE.md`.
- PITR يُفعّل إذا كان المزود المعتمد يدعمه؛ نافذته لا تُحدد قبل اعتماد المزود وRPO.
- Object Storage يستخدم versioning أو مزوداً ذا durability مناسبة؛ DB backup لا يحتوي الملفات نفسها.
- إعدادات البنية والأسرار تُدار خارج DB وبآلية استرداد مستقلة وآمنة.
- قيم `RPO` و`RTO` وbackup retention غير معتمدة، ولا يجوز تحويل الأمثلة التشغيلية إلى SLA قبل موافقة محمد.

### Runbook الاستعادة

1. إعلان incident وتجميد الكتابات الإدارية وcontact endpoint عند الحاجة.
2. تحديد restore point قبل الحدث الخاطئ.
3. الاستعادة إلى قاعدة جديدة، لا الكتابة فوق المصدر مباشرة.
4. تشغيل `prisma migrate status` وفحوص الاتساق وعدد الصفوف والعينات غير الحساسة.
5. التحقق من User singleton، SiteSettings singleton، FKs، حالات النشر، ومراجع Media.
6. توجيه staging إلى النسخة المستعادة وإجراء smoke tests: login، مقال منشور، رسالة، media lookup.
7. تبديل الاتصال production بعد الموافقة، ثم revalidation شاملة للـ cache/sitemap.
8. الاحتفاظ بالمصدر القديم read-only حتى إغلاق الحادث، ثم حذفه وفق السياسة.

- اختبار restore فعلي قبل الإطلاق ثم دورياً وفق التواتر الذي يعتمده محمد، على بيئة معزولة مع تسجيل الزمن والنتيجة.
- backup ناجح بلا اختبار restore لا يُعد ضماناً صالحاً.
- بعد restore تُراجع مطابقة Object Storage؛ الملفات المفقودة لا تُعالج بحذف سجلات Media تلقائياً.

---

## 14. الاتساق والمراقبة

- transaction isolation الافتراضي `READ COMMITTED` مناسب لمعظم CRUD؛ النشر المتزامن يعتمد optimistic concurrency. العمليات التي تعيد ترتيب قوائم كاملة يمكن أن تستخدم `Serializable` مع retry محدود.
- health check لا ينفذ query ثقيلة؛ readiness يمكن أن تستخدم `SELECT 1` مع timeout.
- سجلات الأخطاء structured وتحتوي request/job IDs لا محتوى TipTap أو نص الرسائل أو hashes السرية.
- تنبيهات مطلوبة:
  - زيادة `RevalidationJob.FAILED`.
  - رسائل `notificationStatus=FAILED` تجاوزت الحد.
  - فشل backup/restore test.
  - نمو AnalyticsEvent أو DB storage بصورة غير متوقعة.
  - Media عالقة في `PENDING_DELETE`.
- job تصالحي دوري يتحقق من:
  - media usages مقابل TipTap JSON.
  - singleton count لـ User/SiteSettings.
  - published rows ذات `publishedAt`.
  - locks القديمة في revalidation outbox.

---

## 15. بوابات التحقق قبل التنفيذ والإطلاق

### Schema/migration tests

- تطبيق migrations على قاعدة فارغة.
- تطبيق migrations على snapshot من الإصدار السابق.
- فشل إدخال admin ثانٍ وSiteSettings ثانية.
- فشل slugs المتعارضة بحالة الأحرف أو غير الصالحة.
- فشل `PUBLISHED` دون `publishedAt`.
- صحة cascades/restrict/set-null كما في الجدول.

### Integration tests

- إنشاء draft ثم نشره ينشئ job داخل transaction نفسها.
- فشل revalidation يبقي المحتوى المنشور وjob قابلة لإعادة المحاولة.
- فشل email يبقي ContactMessage ويحدّث حالة الإشعار.
- حذف Media مستخدمة مرفوض؛ غير المستخدمة تمر عبر pending-delete لا الحذف الفوري.
- analytics لا تخزن IP/query/referrer path، والـ hash يتغير بين يومين.
- البحث لا يعيد Draft أو Archived.
- تحديثان متزامنان ينتجان `409` لأحدهما بدلاً من lost update.

### مراجعة البيانات

- لا بريد/هاتف/روابط شخصية افتراضية.
- تاريخ بداية Software Engineering غير مثبت ما لم يقدمه مصدر معتمد.
- كل TipTap media node يحمل `mediaId` صالحاً.
- sitemap queries تشمل المنشور فقط.

---

## 16. ما ليس ضمن V1

- public registration أو roles أو multi-admin.
- OAuth accounts أو database sessions ما لم يتغير قرار المصادقة.
- scheduled posts.
- comments/newsletter/testimonials.
- analytics fingerprinting أو marketing tracking.
- search service خارجي.
- Kafka/event bus/microservices.
- جدول analytics aggregation قبل وجود حاجة قياسية.
- version history كامل للمحتوى؛ يمكن إضافته لاحقاً بجدول revisions إذا ثبتت الحاجة.
- redirects manager؛ لذلك slug المنشور شبه ثابت في V1.

---

## 17. قرارات تحتاج اعتماد محمد

لا تُملأ هذه القرارات بقيم مؤقتة في production ولا تتحول الأمثلة الواردة في المواصفات إلى بيانات معتمدة:

1. **بيانات المدير:** البريد والاسم وطريقة تسليم/تدوير كلمة المرور الأولية.
2. **بيانات الموقع الشخصية:** الاسم المعروض، المسمى، البريد العام، الهاتف إن وجد، الصورة، والنصوص النهائية.
3. **Social links:** الروابط الفعلية والمنصات المراد إظهارها؛ لا يُنشأ رابط من اسم مستخدم مفترض.
4. **تاريخ Software Engineering:** سنة/شهر البداية النهائيان. حتى الاعتماد تبقى الحقول المنظمة nullable ولا يُعرض تاريخ أدق من المصدر المعتمد.
5. **سياسات retention:** مدد `AnalyticsEvent` و`ContactMessage` و`RevalidationJob` وMedia metadata والسجلات التشغيلية، وطريقة حذف/أرشفة الرسائل.
6. **النسخ الاحتياطي:** المزود، تواتر backup، نافذة PITR، backup retention، قيم RPO/RTO، وتواتر restore drills.
7. **المزودات:** Managed PostgreSQL وObject Storage وTransactional Email وعناوين `from/to` وerror monitoring؛ تبقى العقود vendor-neutral حتى الاعتماد.
8. **Analytics privacy:** هل يُخزَّن `referrerHost` أم يعطّل، مدة cookie، ومتطلبات consent حسب الجمهور والمنطقة. لا device category في V1 دون اعتماد جديد.
9. **Media lifecycle:** مهلة `PENDING_DELETE`، سياسة versioning، وحدود الأنواع/الأحجام المعتمدة.
10. **Auth التشغيلية:** عمر JWT، سياسة تغيير كلمة المرور، ومدى الحاجة لفحص `tokenVersion` في كل طلب مقابل JWT قصير العمر.
11. **بوابة نشر المشاريع والمقالات:** الحقول التحريرية الإلزامية النهائية، خصوصاً OG image وSEO fields، من دون نشر placeholders.
12. **تشغيل jobs:** scheduler المعتمد لإعادة البريد، revalidation retry، media reconciliation، وretention cleanup.

### فحص الاتساق مع `ARCHITECTURE.md`

- RSS العام ومسار revalidation المرتبط به هو **`/rss.xml`**، وcache tag هو `rss`.
- قيم `ExperienceKey` في PostgreSQL هي بالضبط: `education`, `support`, `analysis`, `growth`, `leadership`, `calculator`, `engineering`, `cto`؛ أسماء Prisma الكبيرة mapped إليها فقط.
- حالة قراءة `ContactMessage.status` مستقلة تماماً عن `notificationStatus` ومحاولات البريد.
- Post/Project/Experience rich content هو TipTap JSON مضبوط، لا arbitrary HTML.
- حذف Media يمر عبر FKs و`MediaUsage` وفحص JSON ومهلة حذف؛ لا حذف مباشر لملف مستخدم.
- `AnalyticsDaily` مؤجل ولا يدخل مخطط V1 حتى يثبت الحجم الحاجة إليه.
- لا توجد route عامة لإعادة التحقق؛ jobs تُنفذ داخلياً بعد commit أو عبر handler تشغيلي محمي إذا احتاج scheduler.

---

## 18. خلاصة مسار البيانات

```text
Admin mutation
  -> Zod + TipTap validation
  -> Service transaction
      -> PostgreSQL content + relations
      -> MediaUsage sync
      -> RevalidationJob
  -> commit
  -> immediate revalidation attempt
  -> retry worker on failure
  -> ISR/CDN serves refreshed public HTML

Contact submit
  -> anti-spam + server validation
  -> save ContactMessage(PENDING)
  -> commit
  -> email attempt/retry
  -> Admin inbox remains source of truth

Analytics beacon
  -> normalize path/referrer
  -> daily HMAC of opaque cookie token
  -> insert lightweight PAGE_VIEW
  -> indexed aggregates in dashboard
  -> batch delete after retention window
```

بهذا يبقى PostgreSQL مصدر الحقيقة للمحتوى والإدارة والرسائل، بينما تكون cache وObject Storage وخدمة البريد أنظمة مساندة يمكن أن تفشل مؤقتاً دون فقدان السجل الأساسي.