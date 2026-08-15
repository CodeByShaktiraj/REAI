import ReactFlow, { Background, Controls, type Node, type Edge } from "reactflow";
import "reactflow/dist/style.css";
import type { ScanReport } from "@/lib/types";

const TIER_COLOR: Record<string, string> = {
  verified: "#3DDC97",
  high_confidence: "#5EA8FF",
  estimated: "#E8B54B",
  unknown: "#5B6470",
};

export default function ArchitectureDiagram({
  architecture,
}: {
  architecture: NonNullable<ScanReport["architecture"]>;
}) {
  const nodes: Node[] = architecture.nodes.map((n) => {
    const isBranch = n.data.kind === "branch";
    return {
      id: n.id,
      position: n.position,
      data: { label: n.data.label },
      style: {
        background: isBranch ? "#0F1115" : "#12151A",
        color: isBranch ? "#9AA3AF" : "#EDEFF2",
        border: `1.5px ${isBranch ? "dashed" : "solid"} ${TIER_COLOR[n.data.confidence ?? "unknown"] ?? "#242933"}`,
        borderRadius: 8,
        padding: isBranch ? "6px 12px" : "8px 14px",
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: isBranch ? 11 : 12,
      },
    };
  });

  const branchIds = new Set(
    architecture.nodes.filter((n) => n.data.kind === "branch").map((n) => n.id)
  );

  const edges: Edge[] = architecture.edges.map((e) => {
    const isBranchEdge = branchIds.has(e.target);
    return {
      id: e.id,
      source: e.source,
      target: e.target,
      animated: !isBranchEdge,
      style: {
        stroke: isBranchEdge ? "#5B6470" : "#3DDC97",
        strokeWidth: isBranchEdge ? 1 : 1.5,
        strokeDasharray: isBranchEdge ? "4 3" : undefined,
      },
    };
  });

  if (nodes.length === 0) {
    return (
      <p className="text-ink-muted text-sm">
        Not enough evidence to infer an architecture diagram yet.
      </p>
    );
  }

  return (
    <div className="h-64 sm:h-80 md:h-96 bg-canvas border border-border rounded-lg overflow-hidden">
      <ReactFlow nodes={nodes} edges={edges} fitView proOptions={{ hideAttribution: true }}>
        <Background color="#242933" gap={20} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
