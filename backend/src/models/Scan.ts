import { Schema, model, Types, type InferSchemaType } from "mongoose";

export const SCAN_STATUSES = ["queued", "crawling", "analyzing", "completed", "failed"] as const;
export type ScanStatus = (typeof SCAN_STATUSES)[number];

const evidenceSchema = new Schema(
  {
    signal: String,
    description: String,
    source: String,
  },
  { _id: false }
);

const detectionSchema = new Schema(
  {
    category: {
      type: String,
      enum: [
        "frontend_framework",
        "backend_framework",
        "hosting_provider",
        "cdn",
        "database",
        "third_party",
        "cms",
      ],
    },
    name: String,
    confidence: {
      type: String,
      enum: ["verified", "high_confidence", "estimated", "unknown"],
    },
    score: Number,
    evidence: [evidenceSchema],
    aiExplanation: String,
  },
  { _id: false }
);

const scanSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    url: { type: String, required: true },
    status: { type: String, enum: SCAN_STATUSES, default: "queued", index: true },
    error: { type: String, default: null },

    crawl: {
      finalUrl: String,
      statusCode: Number,
      headers: { type: Schema.Types.Mixed },
      robotsTxt: String,
      sitemapXml: String,
      tls: { type: Schema.Types.Mixed },
      crawledAt: Date,
      timingMs: Number,
    },

    detections: [detectionSchema],

    aiUsage: {
      model: String,
      promptTokens: Number,
      completionTokens: Number,
      totalTokens: Number,
      estimatedCostUsd: Number,
    },

    architecture: {
      nodes: [{ type: Schema.Types.Mixed }],
      edges: [{ type: Schema.Types.Mixed }],
    },

    // Placeholders for modules not yet implemented (see docs/ROADMAP.md)
    security: { type: Schema.Types.Mixed, default: null },
    seo: { type: Schema.Types.Mixed, default: null },
    dns: { type: Schema.Types.Mixed, default: null },
    // Lighthouse-derived; see analyzers/lighthouseAnalyzer.ts for shape
    accessibility: { type: Schema.Types.Mixed, default: null },
    performance: { type: Schema.Types.Mixed, default: null },

    isFavorite: { type: Boolean, default: false },
    shareToken: { type: String, default: null, index: true, unique: true, sparse: true },
  },
  { timestamps: true }
);

export type ScanDoc = InferSchemaType<typeof scanSchema> & { _id: Types.ObjectId };
export const Scan = model("Scan", scanSchema);
