# Object Storage Provider Approval

**Status:** PENDING  
**Owner:** محمد  
**Last updated:** 2026-08-30

| البند | الحالة | المعتمد | ملاحظات |
|---|:---:|---|---|
| Storage provider | PENDING |  | Cloudinary / Cloudflare R2 / S3-compatible |
| المنطقة | PENDING |  |  |
| CORS للنطاق المعتمد | PENDING |  |  |
| الأنواع المسموحة (MIME allowlist) | PENDING |  | image/jpeg, image/png, image/webp, image/avif, application/pdf |
| الحد الأقصى لحجم الملف | PENDING |  |  |
| الحد الأقصى للأبعاد | PENDING |  |  |
| versioning / redundancy | PENDING |  |  |
| lifecycle (PENDING_DELETE → purge) | PENDING |  | المهلة |
| تكلفة متوقعة شهريًا | PENDING |  |  |
| مفتاح API | PENDING |  | server-only، يُحقن في runtime |

## افتراضات قبل الاعتماد

- لا تُستخدم روابط `URL` وحدها كهوية دائمة؛ `storageKey` هو المرجع.
- الرفع يمر بـadapter، وفشل object يُعالج partial failure في `Media.service`.
- CORS محدد بنطاق الإنتاج فقط، ولا wildcard.
