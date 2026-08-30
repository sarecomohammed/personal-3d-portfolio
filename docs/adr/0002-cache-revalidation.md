# ADR-0002: Cache & Revalidation Strategy

**Status:** Accepted (Phase 0)  
**Date:** 2026-08-30

## Context

- القراءة العامة لـHome/Projects/Blog يجب أن تكون سريعة وقابلة للفهرسة.
- تعديلات Admin يجب أن تظهر للزائر دون rebuild كامل.
- المخاطر: cache stale بعد تعديل slug، أو ضياع تحديث إذا فشلت revalidation.

## Decision

- **Rendering:** Mixed per-route (راجع `ARCHITECTURE.md` Section 5).
- **Cache tags:** domain-based (posts, post:{slug}, projects, sitemap, rss).
- **Revalidation:** transactional outbox صغير عبر `RevalidationJob` جدول في PostgreSQL.
- **Failure mode:** فشل revalidation لا يعكس transaction، job يدخل `FAILED` وAdmin يستطيع إعادة يدوية.

## Consequences

- لا rebuild كامل للموقع عند نشر مقال.
- يحتاج scheduled worker لتشغيل outbox؛ هذا العامل هو قيد قبول Milestone 9 (Hardening).
- إذا تخلى الفريق عن outbox، البديل: `revalidateTag` بعد commit مباشرة + TTL safety net.

## Rejected Alternatives

- **Webhook-based revalidation:** يضيف سطح هجوم عام، لا حاجة له في V1.
- **Full static rebuilds:** لا يطاق لمشروع ديناميكي.
- **No revalidation (Server-only):** يضحي بالـCDN caching وأداء القراءة.
