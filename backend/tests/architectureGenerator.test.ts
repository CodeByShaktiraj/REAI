import { describe, expect, it } from "vitest";
import { generateArchitecture } from "@/analyzers/architectureGenerator";
import type { Detection } from "@/types/detection";

function det(overrides: Partial<Detection>): Detection {
  return {
    category: "frontend_framework",
    name: "X",
    confidence: "verified",
    score: 90,
    evidence: [],
    ...overrides,
  };
}

describe("generateArchitecture", () => {
  it("returns just the browser node when nothing is detected", () => {
    const { nodes, edges } = generateArchitecture([]);
    expect(nodes).toHaveLength(1);
    expect(nodes[0].id).toBe("browser");
    expect(edges).toHaveLength(0);
  });

  it("places CDN between browser and frontend on the backbone", () => {
    const { nodes, edges } = generateArchitecture([
      det({ category: "cdn", name: "Cloudflare" }),
      det({ category: "frontend_framework", name: "Next.js" }),
    ]);
    const ids = nodes.map((n) => n.id);
    expect(ids).toEqual(["browser", "cdn", "frontend_framework"]);
    expect(edges).toContainEqual({ id: "browser-cdn", source: "browser", target: "cdn" });
    expect(edges).toContainEqual({
      id: "cdn-frontend_framework",
      source: "cdn",
      target: "frontend_framework",
    });
  });

  it("branches third-party integrations off the frontend node, not the backbone", () => {
    const { nodes, edges } = generateArchitecture([
      det({ category: "frontend_framework", name: "React" }),
      det({ category: "third_party", name: "Stripe", score: 80 }),
      det({ category: "third_party", name: "Sentry", score: 70 }),
    ]);
    const branchNodes = nodes.filter((n) => n.data.kind === "branch");
    expect(branchNodes).toHaveLength(2);
    expect(edges.filter((e) => e.source === "frontend_framework")).toHaveLength(2);
  });

  it("caps third-party branches at 6 even if more are detected", () => {
    const thirdParties = Array.from({ length: 10 }, (_, i) =>
      det({ category: "third_party", name: `Tool ${i}`, score: 100 - i })
    );
    const { nodes } = generateArchitecture([
      det({ category: "frontend_framework", name: "React" }),
      ...thirdParties,
    ]);
    expect(nodes.filter((n) => n.data.kind === "branch")).toHaveLength(6);
  });

  it("prefers a detected CMS over a frontend framework as the app node", () => {
    const { nodes } = generateArchitecture([
      det({ category: "cms", name: "WordPress" }),
      det({ category: "frontend_framework", name: "React", score: 95 }),
    ]);
    expect(nodes.find((n) => n.id === "cms")).toBeDefined();
    expect(nodes.find((n) => n.id === "frontend_framework")).toBeUndefined();
  });

  it("does not create a hosting node when no hosting provider was detected", () => {
    const { nodes } = generateArchitecture([det({ category: "frontend_framework", name: "Vue" })]);
    expect(nodes.find((n) => n.id === "hosting_provider")).toBeUndefined();
  });
});
