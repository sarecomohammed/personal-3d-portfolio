/**
 * Structured logger for the personal 3D portfolio.
 *
 * ARCHITECTURE.md §19 says:
 *   "حقول أساسية: timestamp، level، event name، request/correlation id،
 *    route/use case، outcome، duration، ومُعرّف مورد غير حساس عند الحاجة."
 *
 * Design:
 *   - Pure-JS sink interface so tests can capture records without
 *     touching stdout or any framework.
 *   - Records are immutable from the caller's perspective; the logger
 *     copies them and runs them through `redact()` before the sink
 *     sees them.
 *   - The default sink writes a JSON line to `stdout` in production
 *     and to `stderr` in development. The shape is intentionally
 *     tool-agnostic so it can be piped into Vercel, Datadog, or any
 *     other platform that accepts JSON logs.
 *   - The logger is side-effect free apart from its sink. Tests inject
 *     their own sink.
 */

import { redact, redactMessage } from "./redaction";

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogRecord {
  /** ISO-8601 timestamp with milliseconds. */
  ts: string;
  level: LogLevel;
  /** Stable event name, e.g. "auth.login.failed". */
  event: string;
  /** Optional correlation / request id. */
  requestId?: string;
  /** Route or use case producing this record. */
  route?: string;
  /** "success" | "failure" | "neutral" — explicit outcome. */
  outcome?: "success" | "failure" | "neutral";
  /** Duration of the operation in milliseconds. */
  durationMs?: number;
  /** Non-sensitive resource identifier (e.g. a UUID). */
  resourceId?: string;
  /** Anything else, redacted before serialisation. */
  fields?: Record<string, unknown>;
  /** Optional message; PII patterns are masked. */
  message?: string;
}

export interface LogSink {
  write(record: LogRecord): void;
}

class ConsoleSink implements LogSink {
  write(record: LogRecord): void {
    const line = JSON.stringify(record);
    if (
      typeof process !== "undefined" &&
      process.env.NODE_ENV === "production"
    ) {
      process.stdout.write(line + "\n");
    } else if (typeof process !== "undefined" && process.stderr) {
      process.stderr.write(line + "\n");
    } else if (typeof console !== "undefined") {
      // eslint-disable-next-line no-console
      console.log(line);
    }
  }
}

export interface LoggerOptions {
  sink?: LogSink;
  now?: () => Date;
  /** Minimum level to record; anything below is dropped. */
  minLevel?: LogLevel;
}

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export class Logger {
  private readonly sink: LogSink;
  private readonly now: () => Date;
  private readonly minLevel: LogLevel;

  constructor(options: LoggerOptions = {}) {
    this.sink = options.sink ?? new ConsoleSink();
    this.now = options.now ?? (() => new Date());
    this.minLevel = options.minLevel ?? "info";
  }

  debug(input: LogInput): void {
    this.write("debug", input);
  }
  info(input: LogInput): void {
    this.write("info", input);
  }
  warn(input: LogInput): void {
    this.write("warn", input);
  }
  error(input: LogInput): void {
    this.write("error", input);
  }

  child(defaults: Partial<LogInput>): ChildLogger {
    return new ChildLogger(this, defaults);
  }

  private write(level: LogLevel, input: LogInput): void {
    if (LEVEL_PRIORITY[level] < LEVEL_PRIORITY[this.minLevel]) return;
    const ts = this.now().toISOString();
    const base: LogRecord = {
      ts,
      level,
      event: input.event,
      requestId: input.requestId,
      route: input.route,
      outcome: input.outcome,
      durationMs: input.durationMs,
      resourceId: input.resourceId,
      message: input.message ? redactMessage(input.message) : undefined,
    };
    const fields = input.fields ? redact(input.fields) : undefined;
    if (fields) base.fields = fields;
    this.sink.write(base);
  }
}

export interface LogInput {
  event: string;
  requestId?: string;
  route?: string;
  outcome?: "success" | "failure" | "neutral";
  durationMs?: number;
  resourceId?: string;
  message?: string;
  fields?: Record<string, unknown>;
}

export class ChildLogger {
  constructor(
    private readonly parent: Logger,
    private readonly defaults: Partial<LogInput>,
  ) {}

  debug(input: LogInput): void {
    this.parent.debug({ ...this.defaults, ...input });
  }
  info(input: LogInput): void {
    this.parent.info({ ...this.defaults, ...input });
  }
  warn(input: LogInput): void {
    this.parent.warn({ ...this.defaults, ...input });
  }
  error(input: LogInput): void {
    this.parent.error({ ...this.defaults, ...input });
  }
}

let defaultLogger: Logger | undefined;

/** Get or lazily create the process-wide default logger. */
export function getLogger(): Logger {
  if (!defaultLogger) defaultLogger = new Logger();
  return defaultLogger;
}

/** Replace the default logger (used by tests and platform-specific init). */
export function setLogger(logger: Logger): void {
  defaultLogger = logger;
}