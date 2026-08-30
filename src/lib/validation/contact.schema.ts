import { z } from "zod";
import { longString, shortString } from "./zod-helpers";

export const contactMessageSchema = z.object({
  name: shortString(120),
  email: z.string().email().max(254),
  message: longString(5000),
  website: z
    .union([z.literal(""), z.undefined()])
    .optional()
    .transform(() => undefined),
});

export type ContactMessageInput = z.infer<typeof contactMessageSchema>;

export const contactMessageStrictSchema = z.object({
  name: shortString(120),
  email: z.string().email().max(254),
  message: longString(5000),
  website: z.literal("").or(z.undefined()),
});
export type ContactMessageStrictInput = z.infer<
  typeof contactMessageStrictSchema
>;

export const contactInboxQuerySchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(25),
  status: z
    .enum(["PENDING", "SENT", "FAILED", "READ", "ARCHIVED", "ALL"])
    .default("ALL"),
  q: z.string().max(200).optional(),
});

export type ContactInboxQuery = z.infer<typeof contactInboxQuerySchema>;