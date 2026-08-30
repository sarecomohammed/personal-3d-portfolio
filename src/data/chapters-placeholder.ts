/**
 * Eight-chapter operations spine — placeholder data only.
 *
 * Phase 7 will replace the description fields with CMS-managed content.
 * Until then, every chapter exposes a stable `ExperienceKey` (locked in
 * IMPLEMENTATION_PLAN.md) and the expected shape so the public skeleton
 * can be laid out without inventing narrative content.
 *
 * Display names follow the order from
 * `docs/approvals/content-approval.md` §"الخبرات" with role labels
 * lifted from the temporary rows in PROJECT_SPEC.md §113. Education
 * stays PENDING — محمد has not yet approved the start year, so the
 * label falls back to a generic placeholder and the consumer must
 * render an `AwaitingApprovalBadge`.
 */

import type { TemporaryExperience } from "@/lib/content/content-approval";
import { getContentApproval } from "@/lib/content/content-approval";

export const EXPERIENCE_KEYS = [
  "education",
  "support",
  "analysis",
  "growth",
  "leadership",
  "calculator",
  "engineering",
  "cto",
] as const;

export type ExperienceKey = (typeof EXPERIENCE_KEYS)[number];

export function isExperienceKey(value: unknown): value is ExperienceKey {
  return typeof value === "string" && (EXPERIENCE_KEYS as readonly string[]).includes(value);
}

export interface ChapterPlaceholder {
  /** Stable key used across CMS, journey, and 3D scene mapping. */
  key: ExperienceKey;
  /** 1-indexed position in the eight-chapter spine. */
  index: number;
  /** Awaiting-approval display name. */
  title: string;
  /** One-line promise; replaced by CMS excerpt later. */
  promise: string;
  /** Date range, derived from `content-approval.md` §"الخبرات" when available. */
  period?: { start: string; end: string };
  /** Whether the row is flagged "مؤقت" so the page renders a `TemporaryBadge`. */
  temporary: boolean;
  /** Whether the chapter copy itself is still PENDING (always true in phase 1). */
  copyPending: boolean;
  /** Approval status from the source row. */
  status: "APPROVED" | "PENDING" | "TEMPORARY";
}

/* -------------------------------------------------------------------------- */
/* Period labels — straight from `content-approval.md` §"الخبرات"            */
/* -------------------------------------------------------------------------- */

const PERIOD_BY_KEY: { [key: string]: { start: string; end: string } } = {
  support: { start: "September 2024", end: "December 2024" },
  analysis: { start: "January 2025", end: "March 2025" },
  growth: { start: "March 2025", end: "June 2025" },
  leadership: { start: "June 2025", end: "September 2025" },
  calculator: { start: "September 2025", end: "December 2025" },
  engineering: { start: "January 2026", end: "March 2026" },
  cto: { start: "March 2026", end: "Present" },
};

function buildChapters(): readonly ChapterPlaceholder[] {
  const approval = getContentApproval();
  const byKey = new Map<string, TemporaryExperience>();
  for (const row of approval.temporaryExperiences) {
    byKey.set(row.key, row);
  }

  return EXPERIENCE_KEYS.map((key, idx) => {
    const row = byKey.get(key);
    const period = row
      ? { start: row.startLabel, end: row.endLabel }
      : PERIOD_BY_KEY[key];

    return {
      key,
      index: idx + 1,
      title: row ? row.label : `${key} — awaiting approval`,
      promise:
        "Phase 1 placeholder for the chapter summary and supporting evidence.",
      period,
      temporary: row?.temporary ?? true,
      copyPending: true,
      status: row?.status === "APPROVED" ? "APPROVED" : row?.status === "TEMPORARY" ? "TEMPORARY" : "PENDING",
    };
  });
}

export const chapters: readonly ChapterPlaceholder[] = buildChapters();

export function getChapter(key: ExperienceKey): ChapterPlaceholder {
  const chapter = chapters.find((c) => c.key === key);
  if (!chapter) {
    // The keys list is locked, so this is an internal bug if it ever fires.
    throw new Error(`Unknown experience key: ${key}`);
  }
  return chapter;
}

export function getAllChapters(): readonly ChapterPlaceholder[] {
  return chapters;
}