import { describe, expect, it } from "vitest";
import { diffTechnologies } from "@/services/comparisonService";
import type { ScanDoc } from "@/models/Scan";
import type { HydratedDocument } from "mongoose";

function makeScan(detections: Partial<ScanDoc["detections"][number]>[]): HydratedDocument<ScanDoc> {
  return { detections } as unknown as HydratedDocument<ScanDoc>;
}

describe("diffTechnologies", () => {
  it("marks a technology present in both scans as shared", () => {
    const a = makeScan([{ category: "frontend_framework", name: "React", confidence: "verified" }]);
    const b = makeScan([{ category: "frontend_framework", name: "React", confidence: "high_confidence" }]);

    const diff = diffTechnologies(a, b);
    expect(diff).toHaveLength(1);
    expect(diff[0].inA).toBe(true);
    expect(diff[0].inB).toBe(true);
    expect(diff[0].confidenceA).toBe("verified");
    expect(diff[0].confidenceB).toBe("high_confidence");
  });

  it("marks technologies unique to only one scan", () => {
    const a = makeScan([{ category: "cdn", name: "Cloudflare", confidence: "verified" }]);
    const b = makeScan([{ category: "cdn", name: "Fastly", confidence: "verified" }]);

    const diff = diffTechnologies(a, b);
    expect(diff).toHaveLength(2);
    const cloudflare = diff.find((d) => d.name === "Cloudflare");
    const fastly = diff.find((d) => d.name === "Fastly");
    expect(cloudflare?.inA).toBe(true);
    expect(cloudflare?.inB).toBe(false);
    expect(fastly?.inA).toBe(false);
    expect(fastly?.inB).toBe(true);
  });

  it("treats the same technology name in different categories as distinct entries", () => {
    const a = makeScan([{ category: "hosting_provider", name: "Firebase", confidence: "verified" }]);
    const b = makeScan([{ category: "third_party", name: "Firebase", confidence: "verified" }]);

    const diff = diffTechnologies(a, b);
    expect(diff).toHaveLength(2);
  });
});
