/**
 * SocialLink repository — public surface for routes and admin actions.
 *
 * The data lives next to the singleton `SiteSettings` row, so the
 * underlying implementation is colocated with the settings repository.
 * This module exists so other code can import a stable name regardless
 * of internal restructuring.
 */

export {
  listVisibleSocialLinks,
  listAllSocialLinks,
  replaceSocialLinks,
  socialLinkRepository,
  type ReplaceSocialLinksInput,
  type SocialLinkPublic,
} from "@/server/repositories/prisma/settings.repository";