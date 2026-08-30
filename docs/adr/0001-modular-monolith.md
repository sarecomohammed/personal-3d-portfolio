# ADR-0001: Next.js App Router Modular Monolith

**Status:** Accepted (Phase 0)  
**Date:** 2026-08-30  
**Deciders:** محمد, Hermes

## Context

- الموقع شخصي وحجم الفريق = 1 (المالك/المدير).
- يجب أن يدعم: SSG/ISR للقراءة العامة، dynamic للأدمن، first-party analytics، 3D، Email، Object Storage.
- تم تقييم microservices (مستبعد بسبب overengineering)، Edge-only (مستبعد لقيود PostgreSQL والـ3D)، Next.js التقليدي قبل App Router (مستبعد لضعف RSC وcaching).

## Decision

- **Stack:** Next.js App Router + TypeScript strict + React 19 + Tailwind + Radix primitives.
- **Pattern:** Modular monolith داخل repo واحد، طبقات UI/Actions/Service/Repository.
- **Database:** PostgreSQL + Prisma.
- **3D:** React Three Fiber + Drei + GSAP/ScrollTrigger، client island فقط.

## Consequences

- نشر واحد عبر Dockerfile، يصل لأي منصة Next.js-compatible.
- Boundary صارم بين الطبقات، يُختبر في `tests/integration` و`tests/security`.
- استبدال أي provider (email, storage, observability) لا يتطلب تغيير domain.

## Alternatives Rejected

- **Microservices:** تكلفة تشغيلية عالية جدًا لحجم مشروع شخصي.
- **Edge-only:** لا يدعم PostgreSQL connections بسهولة، ولا 3D بحجم معقول.
- **Separate backend (Express/Hono):** يضاعف repo، يزيد سطح الأمان، يبطئ التطوير.

## Follow-ups

- ADR-0002: Cache & Revalidation Strategy (يحتاج بيانات Production).
- ADR-0003: Auth.js Credentials + JWT.
