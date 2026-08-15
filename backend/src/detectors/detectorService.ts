import type { CrawlResult, Detection } from "@/types/detection";
import { TECH_SIGNATURES, confidenceFromEvidenceCount } from "@/detectors/signatures";

/**
 * Runs every registered technology signature against a single crawl result
 * and returns only the technologies with at least one matching signal.
 * Numeric `score` is derived from evidence count purely for display/sorting;
 * `confidence` (the enum) is the source of truth the UI must show.
 */
export function detectTechnologies(crawl: CrawlResult): Detection[] {
  const detections: Detection[] = [];

  for (const signature of TECH_SIGNATURES) {
    const evidence = signature.checks
      .map((check) => check(crawl))
      .filter((e): e is NonNullable<typeof e> => e !== null);

    if (evidence.length === 0) continue;

    detections.push({
      category: signature.category,
      name: signature.name,
      confidence: confidenceFromEvidenceCount(evidence.length),
      score: Math.min(100, evidence.length * 45 + 10),
      evidence,
    });
  }

  return detections.sort((a, b) => b.score - a.score);
}
