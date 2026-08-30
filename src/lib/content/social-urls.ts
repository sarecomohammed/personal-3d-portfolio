/**
 * social-urls.ts — thin re-export wrapper around the URL sanitizer in
 * `content-approval.ts` so that non-Node consumers (e.g. client components)
 * can import a single helper without pulling in the file-system parser.
 *
 * IMPLEMENTATION_PLAN §"قاعدة الإلزام":
 *   - LinkedIn: strip `utm_*` query params before rendering.
 *   - Instagram: strip the `?igsi=` token before rendering.
 *
 * This module deliberately contains zero side effects — it is safe to
 * import from both server and client components.
 */

import { sanitizeSocialUrl, type SocialLink } from "./content-approval";

export type { SocialLink };

export type SocialPlatform = SocialLink["platform"];

export function cleanSocialUrl(platform: SocialPlatform, raw: string): string {
  return sanitizeSocialUrl(platform, raw);
}

export function isSocialPlatform(value: unknown): value is SocialPlatform {
  return (
    value === "linkedin" ||
    value === "facebook" ||
    value === "instagram" ||
    value === "x" ||
    value === "whatsapp" ||
    value === "youtube" ||
    value === "email" ||
    value === "phone"
  );
}