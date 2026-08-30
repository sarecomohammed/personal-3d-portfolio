# ADR-0003: Auth.js Credentials + JWT for Single Admin

**Status:** Accepted (Phase 0)  
**Date:** 2026-08-30

## Context

- مستخدم إداري واحد فقط. لا registration، لا multi-tenant.
- Credentials provider مع JWT في HttpOnly cookie.
- Database session غير ضرورية (المستخدم لا يعرض قائمة جلسات).
- إبطال الجلسة: التحقق من `tokenVersion` على mutations الحساسة.

## Decision

- **Library:** Auth.js (next-auth v5) Credentials provider.
- **Session strategy:** `jwt` (encrypted JWE في cookie).
- **Storage:** جدول `User` فقط، `tokenVersion` يدخل في JWT payload.
- **Cookie flags:** HttpOnly, Secure (production), SameSite=Lax.
- **Log rotation:** تغيير كلمة المرور → `tokenVersion++` → إبطال كل الجلسات القديمة.

## Consequences

- لا حاجة لـ`Account`/`Session`/`VerificationToken` tables في V1.
- `tokenVersion` يُجلب في mutations الحساسة ويتحقق منه.
- كلمة المرور تُخزن كـArgon2id hash فقط.

## Security Controls

- Rate limit على `/api/auth/callback/credentials` (5/min/IP).
- generic error message (`UNAUTHORIZED`، لا تكشف هل البريد موجود).
- CSRF عبر SameSite + Origin/Host validation في Server Actions.

## Rejected Alternatives

- **Database sessions:** يعقد بنية، ولا يضيف قيمة لمستخدم واحد.
- **OAuth (GitHub/Google):** لا حاجة، ولا يتفق مع "مدير واحد فقط" UX.
- **Magic link:** يتطلب SMTP ودورة password reset؛ خارج V1.
