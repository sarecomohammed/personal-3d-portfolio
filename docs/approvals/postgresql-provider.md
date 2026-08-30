# PostgreSQL Provider Approval

**Status:** PENDING  
**Owner:** محمد  
**Last updated:** 2026-08-30

| البند | الحالة | المعتمد | ملاحظات |
|---|:---:|---|---|
| Managed PostgreSQL vendor | PENDING |  | Neon / Supabase / RDS / غيره |
| المنطقة الجغرافية | PENDING |  |  |
| بيئة preview | PENDING |  |  |
| بيئة production | PENDING |  |  |
| Connection pooling | PENDING |  | PgBouncer / provider-managed |
| backups آلية | PENDING |  | يومي / أقل / أكثر |
| تشفير النسخ | PENDING |  |  |
| backup retention | PENDING |  |  |
| PITR support | PENDING |  | نعم/لا، نافذة |
| RPO المستهدف | PENDING |  |  |
| RTO المستهدف | PENDING |  |  |
| دعم امتداد `citext` | PENDING |  | إلزامي لـslug/email |
| صلاحية `CREATE EXTENSION` | PENDING |  |  |
| صلاحية `CREATE INDEX CONCURRENTLY` | PENDING |  |  |
| DATABASE_URL المخصص للـruntime role | PENDING |  | بدون DDL |
| DATABASE_URL المخصص للـmigration role | PENDING |  | DDL مسموح |

## افتراضات قبل الاعتماد

- migrations تشترط `citext` و`pgcrypto` أو إنشاء UUID من Prisma.
- أي migration بطيئة (مثل فهارس كبيرة) تستخدم `CREATE INDEX CONCURRENTLY` مع migration يدوية.
- role runtime ليس له صلاحية DDL.
