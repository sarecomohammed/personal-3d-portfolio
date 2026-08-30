/**
 * experience-placeholder.ts — temporary dates lifted verbatim from
 * `docs/approvals/content-approval.md` §"الخبرات (مؤقتة — من
 * PROJECT_SPEC.md §113)".
 *
 * The policy note mandates that these values ship only with the
 * `Temporary values` badge. This module re-exports the parsed rows so
 * the page can render them directly while preserving the `temporary`
 * flag and the explicit date labels.
 */

import type { TemporaryExperience } from "@/lib/content/content-approval";
import { getContentApproval } from "@/lib/content/content-approval";

/**
 * Returns the temporary experience rows in arrival order.
 *
 * Education is intentionally NOT in `content-approval.md` (the row is
 * PENDING). It is added here as a placeholder so the eight-chapter
 * spine remains complete; consumers must render it with the
 * `AwaitingApprovalBadge`.
 */
export interface ExperiencePlaceholder extends TemporaryExperience {
  /** Stable index (1..8). */
  index: number;
}

export const experiencePlaceholder: readonly ExperiencePlaceholder[] = (() => {
  const approval = getContentApproval();
  const map = new Map<string, TemporaryExperience>();
  for (const row of approval.temporaryExperiences) {
    map.set(row.key, row);
  }

  // Always render eight chapters; missing keys surface as PENDING.
  const ORDER: ReadonlyArray<TemporaryExperience["key"]> = [
    "education",
    "support",
    "analysis",
    "growth",
    "leadership",
    "calculator",
    "engineering",
    "cto",
  ];

  return ORDER.map((key, idx) => {
    const row = map.get(key);
    if (row) {
      return { ...row, index: idx + 1 };
    }
    return {
      key,
      label: `${key} — awaiting approval`,
      startLabel: "Awaiting approval",
      endLabel: "Awaiting approval",
      company: "WEPS",
      temporary: true,
      status: "PENDING",
      index: idx + 1,
    };
  });
})();

export function getExperience(key: string): ExperiencePlaceholder | undefined {
  return experiencePlaceholder.find((e) => e.key === key);
}