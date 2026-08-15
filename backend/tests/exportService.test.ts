import { describe, expect, it } from "vitest";
import { exportService } from "@/services/exportService";
import type { ScanDoc } from "@/models/Scan";
import type { HydratedDocument } from "mongoose";

function makeScan(detections: ScanDoc["detections"]): HydratedDocument<ScanDoc> {
  return { detections, url: "https://example.com", toObject: () => ({ detections }) } as unknown as HydratedDocument<ScanDoc>;
}

describe("exportService.toCsv", () => {
  it("produces a header row plus one row per detection", () => {
    const scan = makeScan([
      {
        category: "frontend_framework",
        name: "Next.js",
        confidence: "verified",
        score: 95,
        evidence: [{ signal: "a", description: "b", source: "c" }],
        aiExplanation: "Because reasons.",
      },
    ] as ScanDoc["detections"]);

    const csv = exportService.toCsv(scan);
    const lines = csv.split("\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toBe("category,name,confidence,score,evidence_count,ai_explanation");
    expect(lines[1]).toContain("Next.js");
    expect(lines[1]).toContain("verified");
  });

  it("quotes fields containing commas", () => {
    const scan = makeScan([
      {
        category: "third_party",
        name: "Test, Inc.",
        confidence: "estimated",
        score: 40,
        evidence: [],
        aiExplanation: "",
      },
    ] as ScanDoc["detections"]);

    const csv = exportService.toCsv(scan);
    expect(csv).toContain('"Test, Inc."');
  });
});
