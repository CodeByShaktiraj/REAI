import { scanRepository } from "@/repositories/scanRepository";
import { AppError } from "@/utils/errors";
import type { ScanDoc } from "@/models/Scan";
import type { HydratedDocument } from "mongoose";

type Scan = HydratedDocument<ScanDoc>;

export interface TechDiffEntry {
  category: string;
  name: string;
  inA: boolean;
  inB: boolean;
  confidenceA?: string;
  confidenceB?: string;
}

export interface ScoreComparison {
  metric: "security" | "seo" | "performance" | "accessibility";
  scoreA: number | null;
  scoreB: number | null;
  winner: "a" | "b" | "tie" | null;
}

export interface ComparisonResult {
  a: { id: string; url: string };
  b: { id: string; url: string };
  technologies: TechDiffEntry[];
  scores: ScoreComparison[];
  sharedTechnologyCount: number;
  uniqueToACount: number;
  uniqueToBCount: number;
}

export const comparisonService = {
  async compare(scanIdA: string, scanIdB: string, ownerId: string): Promise<ComparisonResult> {
    const [a, b] = await Promise.all([
      scanRepository.findByIdForOwner(scanIdA, ownerId),
      scanRepository.findByIdForOwner(scanIdB, ownerId),
    ]);

    if (!a || !b) throw AppError.notFound("One or both scans were not found");
    if (a.status !== "completed" || b.status !== "completed") {
      throw AppError.badRequest("Both scans must be completed before they can be compared");
    }

    const technologies = diffTechnologies(a, b);
    const scores: ScoreComparison[] = [
      scoreComparison("security", scoreOf(a.security), scoreOf(b.security)),
      scoreComparison("seo", scoreOf(a.seo), scoreOf(b.seo)),
      scoreComparison("performance", scoreOf(a.performance), scoreOf(b.performance)),
      scoreComparison("accessibility", scoreOf(a.accessibility), scoreOf(b.accessibility)),
    ];

    return {
      a: { id: a.id, url: a.url },
      b: { id: b.id, url: b.url },
      technologies,
      scores,
      sharedTechnologyCount: technologies.filter((t) => t.inA && t.inB).length,
      uniqueToACount: technologies.filter((t) => t.inA && !t.inB).length,
      uniqueToBCount: technologies.filter((t) => !t.inA && t.inB).length,
    };
  },
};

export function diffTechnologies(a: Scan, b: Scan): TechDiffEntry[] {
  const key = (category: string, name: string) => `${category}::${name}`;
  const map = new Map<string, TechDiffEntry>();

  for (const d of a.detections) {
    map.set(key(d.category ?? "", d.name ?? ""), {
      category: d.category ?? "",
      name: d.name ?? "",
      inA: true,
      inB: false,
      confidenceA: d.confidence ?? undefined,
    });
  }

  for (const d of b.detections) {
    const k = key(d.category ?? "", d.name ?? "");
    const existing = map.get(k);
    if (existing) {
      existing.inB = true;
      existing.confidenceB = d.confidence ?? undefined;
    } else {
      map.set(k, {
        category: d.category ?? "",
        name: d.name ?? "",
        inA: false,
        inB: true,
        confidenceB: d.confidence ?? undefined,
      });
    }
  }

  return Array.from(map.values()).sort((x, y) => x.category.localeCompare(y.category) || x.name.localeCompare(y.name));
}

function scoreOf(report: unknown): number | null {
  if (report && typeof report === "object" && "score" in report) {
    const score = (report as { score: unknown }).score;
    return typeof score === "number" ? score : null;
  }
  return null;
}

function scoreComparison(
  metric: ScoreComparison["metric"],
  scoreA: number | null,
  scoreB: number | null
): ScoreComparison {
  let winner: ScoreComparison["winner"] = null;
  if (scoreA !== null && scoreB !== null) {
    winner = scoreA === scoreB ? "tie" : scoreA > scoreB ? "a" : "b";
  }
  return { metric, scoreA, scoreB, winner };
}
