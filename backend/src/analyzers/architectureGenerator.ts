import type { Detection } from "@/types/detection";

export interface FlowNode {
  id: string;
  data: { label: string; confidence?: string; kind?: "backbone" | "branch" };
  position: { x: number; y: number };
}
export interface FlowEdge {
  id: string;
  source: string;
  target: string;
}

const MAX_THIRD_PARTY_NODES = 6;

/**
 * Builds an architecture graph from detections:
 *
 *   Browser -> [CDN] -> Frontend/CMS -> Backend -> Database -> Hosting
 *                              \-> third-party integrations (branched right)
 *
 * CDN sits between the browser and the origin (that's what a CDN does), and
 * third-party scripts/services branch off the frontend node rather than
 * sitting on the main request path, since that's closer to how they're
 * actually loaded. Categories with no detection are omitted rather than
 * guessed, and only the highest-scoring detection per category is used for
 * the backbone.
 */
export function generateArchitecture(
  detections: Detection[]
): { nodes: FlowNode[]; edges: FlowEdge[] } {
  const topByCategory = (category: Detection["category"]) =>
    detections.filter((d) => d.category === category).sort((a, b) => b.score - a.score)[0];

  const nodes: FlowNode[] = [
    { id: "browser", data: { label: "Browser", kind: "backbone" }, position: { x: 0, y: 0 } },
  ];
  const edges: FlowEdge[] = [];
  let prevId = "browser";
  let y = 100;

  // CDN sits in front of the origin, between the browser and the app.
  const cdn = topByCategory("cdn");
  if (cdn) {
    nodes.push({
      id: "cdn",
      data: { label: cdn.name, confidence: cdn.confidence, kind: "backbone" },
      position: { x: 0, y },
    });
    edges.push({ id: `${prevId}-cdn`, source: prevId, target: "cdn" });
    prevId = "cdn";
    y += 100;
  }

  // Frontend/CMS: prefer a detected CMS (e.g. WordPress/Shopify) as the
  // "app" node if present, otherwise the frontend framework.
  const cms = topByCategory("cms");
  const frontend = topByCategory("frontend_framework");
  const appNode = cms ?? frontend;
  let frontendNodeId: string | null = null;

  if (appNode) {
    frontendNodeId = cms ? "cms" : "frontend_framework";
    nodes.push({
      id: frontendNodeId,
      data: { label: appNode.name, confidence: appNode.confidence, kind: "backbone" },
      position: { x: 0, y },
    });
    edges.push({ id: `${prevId}-${frontendNodeId}`, source: prevId, target: frontendNodeId });
    prevId = frontendNodeId;
    y += 100;
  }

  const backend = topByCategory("backend_framework");
  if (backend) {
    nodes.push({
      id: "backend_framework",
      data: { label: backend.name, confidence: backend.confidence, kind: "backbone" },
      position: { x: 0, y },
    });
    edges.push({ id: `${prevId}-backend_framework`, source: prevId, target: "backend_framework" });
    prevId = "backend_framework";
    y += 100;
  }

  const database = topByCategory("database");
  if (database) {
    nodes.push({
      id: "database",
      data: { label: database.name, confidence: database.confidence, kind: "backbone" },
      position: { x: 0, y },
    });
    edges.push({ id: `${prevId}-database`, source: prevId, target: "database" });
    prevId = "database";
    y += 100;
  }

  const hosting = topByCategory("hosting_provider");
  if (hosting) {
    nodes.push({
      id: "hosting_provider",
      data: { label: hosting.name, confidence: hosting.confidence, kind: "backbone" },
      position: { x: 0, y },
    });
    edges.push({ id: `${prevId}-hosting_provider`, source: prevId, target: "hosting_provider" });
  }

  // Third-party integrations branch off the frontend/CMS node — they're
  // loaded by the client, not part of the request-response backbone.
  const thirdParties = detections
    .filter((d) => d.category === "third_party")
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_THIRD_PARTY_NODES);

  if (thirdParties.length > 0 && frontendNodeId) {
    const branchOriginY = nodes.find((n) => n.id === frontendNodeId)?.position.y ?? 0;
    thirdParties.forEach((tp, i) => {
      const id = `third_party_${i}`;
      nodes.push({
        id,
        data: { label: tp.name, confidence: tp.confidence, kind: "branch" },
        position: { x: 260, y: branchOriginY + i * 60 - ((thirdParties.length - 1) * 30) },
      });
      edges.push({ id: `${frontendNodeId}-${id}`, source: frontendNodeId, target: id });
    });
  }

  return { nodes, edges };
}
