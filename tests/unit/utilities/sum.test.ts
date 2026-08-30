import { describe, expect, it } from "vitest";
import { add } from "@/lib/utilities/sum";

describe("sum", () => {
  it("adds two numbers", () => {
    expect(add(1, 2)).toBe(3);
  });
});
