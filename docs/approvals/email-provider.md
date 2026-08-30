# Transactional Email Provider Approval

**Status:** PENDING  
**Owner:** محمد  
**Last updated:** 2026-08-30

| البند | الحالة | المعتمد | ملاحظات |
|---|:---:|---|---|
| Provider | PENDING |  | Resend / Postmark / SendGrid |
| نطاق المرسل (sender domain) | PENDING |  |  |
| From address | PENDING |  |  |
| Reply-To | PENDING |  |  |
| Recipient (CONTACT_NOTIFICATION_EMAIL) | PENDING |  |  |
| API key location | PENDING |  | server-only env، لا NEXT_PUBLIC_ |
| Sandbox في staging | PENDING |  |  |
| سياسة retry | PENDING |  | 3 محاولات بحدود |
| compliance (CAN-SPAM/GDPR حسب الجمهور) | PENDING |  |  |

## افتراضات قبل الاعتماد

- DB commit يسبق البريد؛ فشل البريد لا يحذف الرسالة.
- لا تُسجل bodies أو keys في logs.
- email adapter قابل للاستبدال (Phase 2) دون تعديل services.
