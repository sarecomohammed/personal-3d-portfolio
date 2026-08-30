# Domain & Deployment Approval

**Status:** PENDING  
**Owner:** محمد  
**Last updated:** 2026-08-30

| البند | الحالة | المعتمد | ملاحظات |
|---|:---:|---|---|
| النطاق النهائي | PENDING |  | شخصي / WEPS / مخصص |
| DNS owner | PENDING |  |  |
| Next.js platform | PENDING |  | Vercel / Easypanel / غيره |
| CDN | PENDING |  | مدمج مع المنصة |
| مناطق تشغيل production | PENDING |  |  |
| Preview policy | PENDING |  | per-PR / branch |
| `NEXT_PUBLIC_SITE_URL` | PENDING |  |  |
| Sitemap URL | PENDING |  |  |
| RSS URL | PENDING |  | `/rss.xml` |
| استراتيجية HTTPS | PENDING |  | Let's Encrypt / platform-managed |
| شهادة backup | PENDING |  |  |

## افتراضات قبل الاعتماد

- HTTPS فقط في production، HSTS مفعل.
- DNS مهيأ قبل أول deploy.
- preview deployments مفصولة عن production data.
