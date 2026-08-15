import OpenAI from "openai";
import { env } from "@/config/env";
import { logger } from "@/utils/logger";
import type { Detection } from "@/types/detection";

const client = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;

const SYSTEM_PROMPT = `You are a senior software architect writing short, precise
explanations for a technical audience reading an automated website architecture
report. Given a detected technology, its confidence level, and the raw evidence
that triggered detection, write exactly 1-2 sentences explaining *why* this
evidence indicates that technology. Be concrete and reference the evidence.
Never speculate beyond what the evidence supports. Do not use marketing language.`;

export interface AiUsage {
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
}

// Approximate public per-1M-token pricing, USD, as of this scaffold's last
// update. These are estimates for cost *visibility* in the admin panel, not
// billing-accurate figures — check OpenAI's current pricing page for that.
const PRICING_PER_1M_TOKENS: Record<string, { input: number; output: number }> = {
  "gpt-4o-mini": { input: 0.15, output: 0.6 },
  "gpt-4o": { input: 2.5, output: 10 },
  "gpt-4.1-mini": { input: 0.4, output: 1.6 },
};
const DEFAULT_PRICING = { input: 0.5, output: 1.5 };

/**
 * Adds a natural-language explanation to each detection, and returns the
 * aggregate token usage/estimated cost across all calls so the pipeline can
 * record it against the scan. Falls back to a deterministic template (zero
 * cost, zero usage) if no API key is configured, so the pipeline still works
 * out of the box in dev.
 */
export async function explainDetections(
  detections: Detection[]
): Promise<{ detections: Detection[]; usage: AiUsage | null }> {
  if (!client) {
    return { detections: detections.map((d) => ({ ...d, aiExplanation: templateExplanation(d) })), usage: null };
  }

  let promptTokens = 0;
  let completionTokens = 0;

  const results = await Promise.all(
    detections.map(async (detection) => {
      const { detection: withExplanation, usage } = await explainOne(detection);
      if (usage) {
        promptTokens += usage.prompt_tokens ?? 0;
        completionTokens += usage.completion_tokens ?? 0;
      }
      return withExplanation;
    })
  );

  if (promptTokens === 0 && completionTokens === 0) {
    return { detections: results, usage: null };
  }

  const pricing = PRICING_PER_1M_TOKENS[env.OPENAI_MODEL] ?? DEFAULT_PRICING;
  const estimatedCostUsd =
    (promptTokens / 1_000_000) * pricing.input + (completionTokens / 1_000_000) * pricing.output;

  return {
    detections: results,
    usage: {
      model: env.OPENAI_MODEL,
      promptTokens,
      completionTokens,
      totalTokens: promptTokens + completionTokens,
      estimatedCostUsd: Math.round(estimatedCostUsd * 1_000_000) / 1_000_000,
    },
  };
}

async function explainOne(
  detection: Detection
): Promise<{ detection: Detection; usage?: OpenAI.CompletionUsage }> {
  try {
    const evidenceSummary = detection.evidence
      .map((e) => `- [${e.source}] ${e.description}`)
      .join("\n");

    const completion = await client!.chat.completions.create({
      model: env.OPENAI_MODEL,
      max_tokens: 150,
      temperature: 0.3,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Technology: ${detection.name}\nConfidence: ${detection.confidence}\nEvidence:\n${evidenceSummary}`,
        },
      ],
    });

    const text = completion.choices[0]?.message?.content?.trim();
    return {
      detection: { ...detection, aiExplanation: text || templateExplanation(detection) },
      usage: completion.usage,
    };
  } catch (err) {
    logger.warn({ err, tech: detection.name }, "AI explanation failed, using template fallback");
    return { detection: { ...detection, aiExplanation: templateExplanation(detection) } };
  }
}

function templateExplanation(detection: Detection): string {
  const first = detection.evidence[0];
  if (!first) return `${detection.name} detected with ${detection.confidence} confidence.`;
  return `This indicates ${detection.name} because ${first.description.toLowerCase()} (${first.source}).`;
}
