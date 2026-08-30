import { describe, expect, it } from "vitest";
import {
  contactInboxQuerySchema,
  contactMessageSchema,
  contactMessageStrictSchema,
} from "@/lib/validation/contact.schema";

describe("contactMessageSchema", () => {
  it("accepts a valid submission", () => {
    const parsed = contactMessageSchema.parse({
      name: "Ada",
      email: "ada@example.com",
      message: "Hello there.",
    });
    expect(parsed.name).toBe("Ada");
    expect(parsed.website).toBeUndefined();
  });

  it("drops the honeypot when empty", () => {
    const parsed = contactMessageSchema.parse({
      name: "Ada",
      email: "ada@example.com",
      message: "Hi",
      website: "",
    });
    expect(parsed.website).toBeUndefined();
  });

  it("rejects honeypot when filled (strict)", () => {
    expect(() =>
      contactMessageStrictSchema.parse({
        name: "Bot",
        email: "ada@example.com",
        message: "Hi",
        website: "http://spam.example",
      }),
    ).toThrow();
  });

  it("rejects malformed emails", () => {
    expect(() =>
      contactMessageSchema.parse({
        name: "Ada",
        email: "not-an-email",
        message: "Hi",
      }),
    ).toThrow();
  });

  it("rejects empty message body", () => {
    expect(() =>
      contactMessageSchema.parse({
        name: "Ada",
        email: "ada@example.com",
        message: "   ",
      }),
    ).toThrow();
  });

  it("enforces message length cap", () => {
    expect(() =>
      contactMessageSchema.parse({
        name: "Ada",
        email: "ada@example.com",
        message: "x".repeat(5001),
      }),
    ).toThrow();
  });
});

describe("contactInboxQuerySchema", () => {
  it("applies default pagination and status", () => {
    const parsed = contactInboxQuerySchema.parse({});
    expect(parsed.page).toBe(1);
    expect(parsed.pageSize).toBe(25);
    expect(parsed.status).toBe("ALL");
  });

  it("caps pageSize to 100", () => {
    expect(() =>
      contactInboxQuerySchema.parse({ pageSize: 250 }),
    ).toThrow();
  });
});