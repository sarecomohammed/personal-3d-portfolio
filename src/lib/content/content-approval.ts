/**
 * content-approval.ts — single source of truth for Path A (Phase 1).
 *
 * IMPLEMENTATION_PLAN §"قاعدة الإلزام":
 *   - لا يُنشر أي حقل هنا بحالة PENDING إلى الإنتاج.
 *   - تظهر الحقول الفارغة في الواجهة العامة بحالة `awaiting-approval` لا `lorem`.
 *   - القيم "مؤقت" أعلاه تنشر فقط مع badge واضح بأنها مؤقتة حتى يصدر التصحيح.
 *
 * Until the database schema lands (Phase 2/3) this module parses
 * `docs/approvals/content-approval.md` at build time and exposes three
 * buckets:
 *
 *   - `approved`  — values that محمد has explicitly approved.
 *   - `pending`   — values still awaiting approval; never rendered as
 *                   real content, only as placeholder badges.
 *   - `temporary` — values approved provisionally (per the policy note
 *                   above). Rendered with the `Temporary` badge until
 *                   the manual correction ships.
 *
 * If `docs/approvals/content-approval.md` is missing or unreadable, we
 * fall back to a deterministic empty approval so the public site always
 * renders in the `awaiting-approval` state — never lorem, never broken.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type ApprovalStatus = "APPROVED" | "PENDING" | "REJECTED" | "TEMPORARY";

export interface SocialLink {
  /** Platform key. Drives the visible label and icon. */
  platform:
    | "linkedin"
    | "facebook"
    | "instagram"
    | "x"
    | "whatsapp"
    | "youtube"
    | "email"
    | "phone";
  /** Original URL as written in content-approval.md. */
  raw: string;
  /** Sanitized URL safe for `href`. */
  url: string;
  /** Visible label. */
  label: string;
  /** Approval status from the source row. */
  status: ApprovalStatus;
}

export interface ContactInfo {
  email: { value: string; status: ApprovalStatus } | null;
  phone: { value: string; status: ApprovalStatus } | null;
  whatsapp: { value: string; status: ApprovalStatus } | null;
}

export interface Identity {
  name: { value: string; status: ApprovalStatus };
  role: { value: string; status: ApprovalStatus };
  heroSubtitle: { value: string; status: ApprovalStatus };
}

export interface Portrait {
  /** Whether محمد has approved displaying the portrait in the hero. */
  approved: boolean;
  /** Path to the preserved approval source asset. */
  assetPath: string;
  /** Optimized public web asset rendered by the site. */
  publicPath: string;
}

export interface ActionLink {
  label: string;
  href: string;
  status: ApprovalStatus;
}

export interface CallToActions {
  primary: ActionLink;
  secondary: ActionLink;
}

export interface ApprovedText {
  value: string;
  status: ApprovalStatus;
}

export interface TemporaryExperience {
  /** Stable key from `EXPERIENCE_KEYS`. */
  key: string;
  /** Display label (Arabic/English as in content-approval). */
  label: string;
  /** Start month label, e.g. "January 2024". */
  startLabel: string;
  /** End month label, e.g. "March 2025" or "Present". */
  endLabel: string;
  /** Company. */
  company: string;
  /** Whether the row is the explicitly flagged "مؤقت" engineering row. */
  temporary: boolean;
  /** Approval status — every row is "TEMPORARY" in phase 1. */
  status: ApprovalStatus;
}

export interface PendingField<T = string> {
  /** Stable field key (camelCase). */
  key: string;
  /** Human-readable label. */
  label: string;
  /** Notes from the source row. */
  notes: string;
  /** Placeholder to render. Always present so the UI has something. */
  placeholder: T;
  /** Approval status. */
  status: ApprovalStatus;
}

export interface ContentApproval {
  /** Document path that was parsed, useful for diagnostics. */
  sourcePath: string;
  /** Overall document status. */
  overallStatus: ApprovalStatus;
  /** Last update date in the document header (YYYY-MM-DD) or null. */
  lastUpdated: string | null;
  identity: Identity;
  contact: ContactInfo;
  portrait: Portrait;
  cta: CallToActions;
  privacyCopy: ApprovedText;
  social: SocialLink[];
  /** Experiences whose dates are flagged "مؤقت" — render with badge. */
  temporaryExperiences: TemporaryExperience[];
  /** Pending fields that the public UI must surface as placeholders. */
  pendingFields: PendingField[];
}

/* -------------------------------------------------------------------------- */
/* URL sanitizer                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Sanitize social URLs.
 *
 * content-approval.md mandates:
 *   - LinkedIn: strip `utm_*` query params before rendering.
 *   - Instagram: strip the `?igsi=` token before rendering.
 *
 * We additionally drop empty `utm_*` fragments and the trailing `?` if
 * the last parameter was removed. Hash fragments are preserved.
 */
export function sanitizeSocialUrl(
  platform: SocialLink["platform"],
  raw: string,
): string {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    // Not a valid URL — return raw unchanged; the consumer will skip it.
    return raw;
  }

  const kept: string[] = [];
  url.searchParams.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower.startsWith("utm_")) return;
    if (platform === "instagram" && lower === "igsi") return;
    kept.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
  });

  const searchString = kept.length > 0 ? `?${kept.join("&")}` : "";
  return `${url.protocol}//${url.host}${url.pathname}${searchString}${url.hash}`;
}

/* -------------------------------------------------------------------------- */
/* Markdown table parser (purpose-built for content-approval.md)              */
/* -------------------------------------------------------------------------- */

function readApprovalFile(cwd: string): string {
  const path = join(cwd, "docs", "approvals", "content-approval.md");
  try {
    return readFileSync(path, "utf8");
  } catch {
    return "";
  }
}

interface ApprovalRow {
  label: string;
  status: ApprovalStatus;
  value: string;
  notes: string;
}

function parseApprovalRows(markdown: string): ApprovalRow[] {
  const rows: ApprovalRow[] = [];
  const lines = markdown.split(/\r?\n/);
  let inTable = false;
  let headerSeen = false;

  for (const line of lines) {
    if (!line.trim().startsWith("|")) {
      inTable = false;
      headerSeen = false;
      continue;
    }
    const cells = line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());
    if (cells.length < 2) continue;
    if (!inTable) {
      inTable = true;
      headerSeen = true;
      continue; // skip header row
    }
    if (!headerSeen) continue;
    if (/^[-:\s]+$/.test(cells[1] ?? "")) {
      // Separator row, e.g. `|---|:---:|---|`.
      continue;
    }
    rows.push({
      label: cells[0] ?? "",
      status: ((cells[1] ?? "").toUpperCase() as ApprovalStatus) ?? "PENDING",
      value: cells[2] ?? "",
      notes: cells[3] ?? "",
    });
  }
  return rows;
}

function extractOverallStatus(markdown: string): ApprovalStatus {
  const m = markdown.match(/\*\*Status:\*\*\s*([A-Z]+)/);
  if (!m || !m[1]) return "PENDING";
  return m[1].toUpperCase() as ApprovalStatus;
}

function extractLastUpdated(markdown: string): string | null {
  const m = markdown.match(/\*\*Last updated:\*\*\s*(\d{4}-\d{2}-\d{2})/);
  return m && m[1] ? m[1] : null;
}

function labelToValue<T>(
  rows: ApprovalRow[],
  labelStartsWith: string,
  fallback: T,
): { value: T; status: ApprovalStatus } {
  const row = rows.find((r) => r.label.startsWith(labelStartsWith));
  if (!row) return { value: fallback, status: "PENDING" };
  if (row.status === "APPROVED") {
    return { value: row.value as T, status: "APPROVED" };
  }
  return { value: fallback, status: row.status };
}

function parseApprovedCta(
  rows: ApprovalRow[],
  labelStartsWith: string,
): ActionLink {
  const row = rows.find((item) => item.label.startsWith(labelStartsWith));
  if (!row || row.status !== "APPROVED") {
    return { label: "Awaiting approval", href: "#", status: row?.status ?? "PENDING" };
  }
  const match = row.value.match(/`([^`]+)`\s*→\s*`([^`]+)`/u);
  if (!match?.[1] || !match[2]) {
    return { label: "Awaiting approval", href: "#", status: "PENDING" };
  }
  return { label: match[1].trim(), href: match[2].trim(), status: "APPROVED" };
}

function stripApprovalQuotes(value: string): string {
  const trimmed = value.trim();
  return trimmed.replace(/^"|"$/gu, "");
}

/* -------------------------------------------------------------------------- */
/* Experience table                                                           */
/* -------------------------------------------------------------------------- */

const EXPERIENCE_LABEL_BY_KEY: { [key: string]: string } = {
  education: "Education",
  support: "IT Technical Support",
  analysis: "Software Analysis & Design",
  growth: "Digital Marketing / Growth",
  leadership: "Marketing Team Lead",
  calculator: "WEPS Shipping Calculator Development",
  engineering: "Software Engineering",
  cto: "Chief Technology Officer (CTO)",
};

function parseExperienceRows(markdown: string): TemporaryExperience[] {
  const lines = markdown.split(/\r?\n/);
  const out: TemporaryExperience[] = [];
  let inExperience = false;
  for (const line of lines) {
    if (line.includes("## الخبرات")) {
      inExperience = true;
      continue;
    }
    if (!inExperience) continue;
    if (line.startsWith("## ") && !line.includes("الخبرات")) break;
    if (!line.trim().startsWith("|")) continue;
    const cells = line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());
    if (cells.length < 4) continue;
    if (cells[0] === "الفترة") continue;
    if (/^[-:\s]+$/.test(cells[1] ?? "")) continue;
    const period = cells[0] ?? "";
    const role = cells[1] ?? "";
    const company = cells[2] ?? "WEPS";
    const notes = cells[3] ?? "";
    const lowerPeriod = period.toLowerCase();
    const temporary = notes.includes("مؤقت") || notes.toLowerCase().includes("temporary");

    let key = "";
    let startLabel = "";
    let endLabel = "";
    if (lowerPeriod.includes("september 2024") || lowerPeriod.includes("2024 – december 2024")) {
      key = "support";
      startLabel = "September 2024";
      endLabel = "December 2024";
    } else if (lowerPeriod.includes("january 2025") && lowerPeriod.includes("march 2025")) {
      key = "analysis";
      startLabel = "January 2025";
      endLabel = "March 2025";
    } else if (lowerPeriod.includes("march 2025") && lowerPeriod.includes("june 2025")) {
      key = "growth";
      startLabel = "March 2025";
      endLabel = "June 2025";
    } else if (lowerPeriod.includes("june 2025") && lowerPeriod.includes("september 2025")) {
      key = "leadership";
      startLabel = "June 2025";
      endLabel = "September 2025";
    } else if (lowerPeriod.includes("september 2025") && lowerPeriod.includes("december 2025")) {
      key = "calculator";
      startLabel = "September 2025";
      endLabel = "December 2025";
    } else if (lowerPeriod.includes("late 2025") || lowerPeriod.includes("january 2026")) {
      key = "engineering";
      startLabel = temporary ? "January 2026" : "Late 2025 / Early 2026";
      endLabel = "March 2026";
    } else if (lowerPeriod.includes("march 2026") && lowerPeriod.includes("present")) {
      key = "cto";
      startLabel = "March 2026";
      endLabel = "Present";
    }
    if (!key) continue;
    out.push({
      key,
      label: role || EXPERIENCE_LABEL_BY_KEY[key] || key,
      startLabel,
      endLabel,
      company,
      temporary,
      status: temporary ? "TEMPORARY" : "TEMPORARY", // phase 1 treats ALL experience rows as temporary
    });
  }
  return out;
}

/* -------------------------------------------------------------------------- */
/* Parser                                                                     */
/* -------------------------------------------------------------------------- */

export function parseContentApproval(cwd: string = process.cwd()): ContentApproval {
  const sourcePath = join(cwd, "docs", "approvals", "content-approval.md");
  const markdown = readApprovalFile(cwd);
  const overallStatus = markdown ? extractOverallStatus(markdown) : "PENDING";
  const lastUpdated = markdown ? extractLastUpdated(markdown) : null;
  const rows = parseApprovalRows(markdown);

  const name = labelToValue(rows, "الاسم", "Awaiting approval");
  const role = labelToValue(rows, "المسمى الحالي", "Awaiting approval");
  const subtitle = labelToValue(rows, "الوصف المختصر", "Awaiting approval");
  const email = labelToValue(rows, "البريد العام", "");
  const phone = labelToValue(rows, "الهاتف", "");
  const linkedin = labelToValue(rows, "LinkedIn", "");
  const facebook = labelToValue(rows, "Facebook", "");
  const instagram = labelToValue(rows, "Instagram", "");
  const x = labelToValue(rows, "X", "");
  const whatsapp = labelToValue(rows, "WhatsApp", "");
  const cta: CallToActions = {
    primary: parseApprovedCta(rows, "CTA الأساسي"),
    secondary: parseApprovedCta(rows, "CTA الثانوي"),
  };
  const privacyRow = rows.find((row) => row.label.startsWith("Privacy Page copy"));
  const privacyCopy: ApprovedText = {
    value:
      privacyRow?.status === "APPROVED"
        ? stripApprovalQuotes(privacyRow.value)
        : "Awaiting approval",
    status: privacyRow?.status ?? "PENDING",
  };

  const portraitRow = rows.find((r) => r.label.startsWith("الصورة"));
  const portrait: Portrait = {
    approved: portraitRow?.status === "APPROVED",
    assetPath: portraitRow?.value || "docs/approvals/assets/portrait-source.jpg",
    publicPath: "/portrait.webp",
  };

  const socialRaw: Array<{ platform: SocialLink["platform"]; value: string; status: ApprovalStatus; label: string }> = [
    { platform: "linkedin", value: linkedin.value, status: linkedin.status, label: "LinkedIn" },
    { platform: "facebook", value: facebook.value, status: facebook.status, label: "Facebook" },
    { platform: "instagram", value: instagram.value, status: instagram.status, label: "Instagram" },
    { platform: "x", value: x.value, status: x.status, label: "X" },
    { platform: "whatsapp", value: whatsapp.value, status: whatsapp.status, label: "WhatsApp" },
  ];

  const social: SocialLink[] = [];
  for (const entry of socialRaw) {
    if (!entry.value) continue;
    social.push({
      platform: entry.platform,
      raw: entry.value,
      url: sanitizeSocialUrl(entry.platform, entry.value),
      label: entry.label,
      status: entry.status,
    });
  }

  const contact: ContactInfo = {
    email: email.value ? { value: email.value, status: email.status } : null,
    phone: phone.value ? { value: phone.value, status: phone.status } : null,
    whatsapp: whatsapp.value ? { value: whatsapp.value, status: whatsapp.status } : null,
  };

  const identity: Identity = {
    name: { value: name.value, status: name.status },
    role: { value: role.value, status: role.status },
    heroSubtitle: { value: subtitle.value, status: subtitle.status },
  };

  // Pending fields surfaced as placeholders in the UI.
  const pendingFields: PendingField[] = [];
  const pendingPlaceholders: { [key: string]: PendingField } = {
    youtube: {
      key: "youtube",
      label: "YouTube",
      notes: "Add the official YouTube handle when available.",
      placeholder: "Awaiting approval",
      status: "PENDING",
    },
    ctaPrimary: {
      key: "ctaPrimary",
      label: "Primary CTA",
      notes: "Label + href awaiting approval.",
      placeholder: "Awaiting approval",
      status: "PENDING",
    },
    ctaSecondary: {
      key: "ctaSecondary",
      label: "Secondary CTA",
      notes: "Label + href awaiting approval.",
      placeholder: "Awaiting approval",
      status: "PENDING",
    },
    chapterText: {
      key: "chapterText",
      label: "Chapter copy (0–7)",
      notes: "Phase 7 will source the chapter copy from CMS.",
      placeholder: "Awaiting approval",
      status: "PENDING",
    },
    projectsList: {
      key: "projectsList",
      label: "Projects list",
      notes: "Phase 6.2 will source the projects list from CMS.",
      placeholder: "Awaiting approval",
      status: "PENDING",
    },
    privacyCopy: {
      key: "privacyCopy",
      label: "Privacy page copy",
      notes: "Phase 6.4 will source the privacy copy from CMS.",
      placeholder: "Awaiting approval",
      status: "PENDING",
    },
    portraitDesign: {
      key: "portraitDesign",
      label: "Portrait treatment",
      notes: "Photo, icon, or none — awaiting approval.",
      placeholder: "Portrait awaiting approval",
      status: "PENDING",
    },
  };

  for (const row of rows) {
    if (row.status !== "PENDING") continue;
    let entry: PendingField | undefined;
    if (row.label.startsWith("الصورة")) {
      entry = pendingPlaceholders.portraitDesign;
    } else if (row.label.startsWith("YouTube")) {
      entry = pendingPlaceholders.youtube;
    } else if (row.label.startsWith("CTA الأساسي")) {
      entry = pendingPlaceholders.ctaPrimary;
    } else if (row.label.startsWith("CTA الثانوي")) {
      entry = pendingPlaceholders.ctaSecondary;
    } else if (row.label.startsWith("نصوص الفصول")) {
      entry = pendingPlaceholders.chapterText;
    } else if (row.label.startsWith("قائمة المشاريع")) {
      entry = pendingPlaceholders.projectsList;
    } else if (row.label.startsWith("Privacy")) {
      entry = pendingPlaceholders.privacyCopy;
    }
    if (entry) pendingFields.push(entry);
  }
  // Dedupe by key, preserve first occurrence.
  const seen = new Set<string>();
  const dedupedPending: PendingField[] = [];
  for (const f of pendingFields) {
    if (seen.has(f.key)) continue;
    seen.add(f.key);
    dedupedPending.push(f);
  }

  const temporaryExperiences = parseExperienceRows(markdown);

  return {
    sourcePath,
    overallStatus,
    lastUpdated,
    identity,
    contact,
    portrait,
    cta,
    privacyCopy,
    social,
    temporaryExperiences,
    pendingFields: dedupedPending,
  };
}

/* -------------------------------------------------------------------------- */
/* Build-time cache                                                           */
/* -------------------------------------------------------------------------- */

let cached: ContentApproval | undefined;

/**
 * Read the parsed approval once per process. Used by `getSiteContent()`
 * and the unit/integration tests via `resetApprovalCache()`.
 */
export function getContentApproval(): ContentApproval {
  if (!cached) cached = parseContentApproval();
  return cached;
}

/** Test-only helper. Resets the cached parse so changes in the source
 *  markdown take effect on the next call. */
export function resetApprovalCache(): void {
  cached = undefined;
}