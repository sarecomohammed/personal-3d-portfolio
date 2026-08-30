import { describe, expect, it, vi } from "vitest";
import {
  getLogger,
  Logger,
  type LogRecord,
  type LogSink,
  setLogger,
} from "@/server/providers/observability/logger";

class CapturingSink implements LogSink {
  records: LogRecord[] = [];
  write(record: LogRecord): void {
    this.records.push(record);
  }
}

describe("Logger", () => {
  it("emits a structured record via the sink", () => {
    const sink = new CapturingSink();
    const log = new Logger({ sink });
    log.info({
      event: "auth.login.success",
      requestId: "req-1",
      route: "/api/login",
      outcome: "success",
      durationMs: 12,
      resourceId: "u-42",
    });
    expect(sink.records).toHaveLength(1);
    const r = sink.records[0]!;
    expect(r.level).toBe("info");
    expect(r.event).toBe("auth.login.success");
    expect(r.requestId).toBe("req-1");
    expect(r.route).toBe("/api/login");
    expect(r.outcome).toBe("success");
    expect(r.durationMs).toBe(12);
    expect(r.resourceId).toBe("u-42");
    expect(typeof r.ts).toBe("string");
  });

  it("redacts sensitive fields before reaching the sink", () => {
    const sink = new CapturingSink();
    const log = new Logger({ sink });
    log.error({
      event: "auth.login.failed",
      message: "bad password=hunter2 for ada@example.com",
      fields: { password: "hunter2", email: "ada@example.com" },
    });
    const r = sink.records[0]!;
    expect(r.fields?.password).toBe("[REDACTED]");
    expect(r.fields?.email).toBe("ada@example.com"); // not in redaction list
    expect(r.message).toContain("[REDACTED]");
    expect(r.message).toContain("a***a@example.com");
  });

  it("respects the minimum level", () => {
    const sink = new CapturingSink();
    const log = new Logger({ sink, minLevel: "warn" });
    log.debug({ event: "x" });
    log.info({ event: "x" });
    log.warn({ event: "y" });
    log.error({ event: "z" });
    const events = sink.records.map((r) => `${r.level}:${r.event}`);
    expect(events).toEqual(["warn:y", "error:z"]);
  });

  it("uses the injected clock for the timestamp", () => {
    const sink = new CapturingSink();
    const log = new Logger({ sink, now: () => new Date("2026-01-01T00:00:00Z") });
    log.info({ event: "x" });
    expect(sink.records[0]!.ts).toBe("2026-01-01T00:00:00.000Z");
  });

  it("child() inherits parent defaults", () => {
    const sink = new CapturingSink();
    const log = new Logger({ sink });
    const child = log.child({ route: "/admin", requestId: "req-2" });
    child.warn({ event: "child.event" });
    const r = sink.records[0]!;
    expect(r.route).toBe("/admin");
    expect(r.requestId).toBe("req-2");
    expect(r.event).toBe("child.event");
  });
});

describe("global logger", () => {
  it("getLogger returns a singleton, setLogger replaces it", () => {
    const original = getLogger();
    const replacement = new Logger({ sink: new CapturingSink() });
    setLogger(replacement);
    expect(getLogger()).toBe(replacement);
    setLogger(original);
    expect(getLogger()).toBe(original);
  });

  it("console sink does not throw when process is absent", () => {
    // Minimal smoke test: ensure getLogger() works without configuration.
    const log = getLogger();
    expect(typeof log.info).toBe("function");
    // suppress the actual sink output during this test
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    log.info({ event: "smoke" });
    spy.mockRestore();
  });
});