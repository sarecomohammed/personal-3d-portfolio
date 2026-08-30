import { describe, expect, it } from "vitest";
import { actionFail, actionOk } from "@/lib/validation/action-result";

describe("ActionResult helpers", () => {
  it("actionOk builds a tagged success value", () => {
    const r = actionOk({ id: 1 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.id).toBe(1);
  });

  it("actionFail builds a tagged failure value", () => {
    const r = actionFail("validation_error");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("validation_error");
  });

  it("actionFail attaches field errors when provided", () => {
    const r = actionFail<{ id: string }>("validation_error", {
      email: ["required"],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors?.email).toEqual(["required"]);
  });
});