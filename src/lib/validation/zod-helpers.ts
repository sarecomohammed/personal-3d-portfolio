import { z } from "zod";

/**
 * Shared Zod helpers for the personal 3D portfolio.
 */

export const shortString = (max = 120) =>
  z
    .string()
    .max(max)
    .transform((s) => s.trim())
    .pipe(z.string().min(1).max(max));

export const slug = z
  .string()
  .min(1)
  .max(120)
  .regex(
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    "must be lowercase letters, digits, and hyphens",
  );

export const optionalSlug = z
  .union([z.literal(""), slug])
  .optional()
  .transform((v) => (v ? v : undefined));

export const longString = (max = 5000) =>
  z
    .string()
    .max(max)
    .transform((s) => s.trim())
    .pipe(z.string().min(1).max(max));

export const hexColor = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "must be a #RGB or #RRGGBB hex");

export const locale = z
  .string()
  .regex(/^[a-z]{2}(-[A-Z]{2})?$/, "must be a BCP-47 locale tag");

export const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "must be a YYYY-MM-DD date");

export const isoDateTime = z.string().datetime({ offset: true });

export const httpUrl = z
  .string()
  .url()
  .refine(
    (s) => {
      try {
        const u = new URL(s);
        return u.protocol === "http:" || u.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "must be an http(s) URL" },
  );

export const email = z.string().email().max(254);

export const phoneE164 = z
  .string()
  .regex(/^\+?[0-9]{6,15}$/, "must be a phone number in E.164-ish form");

export const uuid = z.string().uuid();

export const positiveInt = z.number().int().positive();

export const boundedInt = (max: number) =>
  z.number().int().min(0).max(max);

export function pickSchema<
  Shape extends z.ZodRawShape,
  K extends keyof Shape & string,
>(
  schema: z.ZodObject<Shape>,
  keys: readonly K[],
): z.ZodObject<Pick<Shape, K>> {
  const shape = schema.shape;
  const picked = {} as Pick<Shape, K>;
  for (const k of keys) {
    picked[k] = shape[k];
  }
  return z.object(picked);
}

export function zodIssuesToFieldErrors(
  err: z.ZodError,
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of err.issues) {
    const key =
      issue.path.length === 0
        ? "_"
        : (issue.path as Array<string | number>).map(String).join(".");
    const bucket = out[key] ?? [];
    bucket.push(issue.message);
    out[key] = bucket;
  }
  return out;
}