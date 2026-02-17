import { describe, expect, it } from "vitest";
import { isValidDateRange, parseDate, rangesOverlap } from "./booking-validation";

describe("booking validation", () => {
  it("parses valid date", () => {
    expect(parseDate("2026-02-17T10:00:00.000Z")?.toISOString()).toBe(
      "2026-02-17T10:00:00.000Z"
    );
  });

  it("rejects invalid date", () => {
    expect(parseDate("invalid")).toBeNull();
  });

  it("validates date range", () => {
    expect(isValidDateRange("2026-02-17T10:00:00.000Z", "2026-02-18T10:00:00.000Z")).toBe(true);
    expect(isValidDateRange("2026-02-18T10:00:00.000Z", "2026-02-17T10:00:00.000Z")).toBe(false);
    expect(isValidDateRange("2026-02-17T10:00:00.000Z", "2026-02-17T10:30:00.000Z")).toBe(false);
  });

  it("detects overlap", () => {
    const aStart = new Date("2026-02-17T10:00:00.000Z");
    const aEnd = new Date("2026-02-18T10:00:00.000Z");
    const bStart = new Date("2026-02-17T12:00:00.000Z");
    const bEnd = new Date("2026-02-17T18:00:00.000Z");
    expect(rangesOverlap(aStart, aEnd, bStart, bEnd)).toBe(true);
  });

  it("detects non overlap", () => {
    const aStart = new Date("2026-02-17T10:00:00.000Z");
    const aEnd = new Date("2026-02-17T12:00:00.000Z");
    const bStart = new Date("2026-02-17T12:00:00.000Z");
    const bEnd = new Date("2026-02-17T14:00:00.000Z");
    expect(rangesOverlap(aStart, aEnd, bStart, bEnd)).toBe(false);
  });
});
