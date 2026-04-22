import type { ScanDelta } from "@fitcore/types";
import type { z } from "zod";
import { env } from "../../env.js";
import { inBodyScanSchema, personalisedPlanSchema } from "../schemas.js";
import { kimi } from "./client.js";
import { toAiProviderError } from "./error.js";
import { buildPlanPrompt } from "./prompts.js";

type ScanInput = z.infer<typeof inBodyScanSchema>;

function cleanJsonPayload(payload: string) {
  return payload.replace(/```json|```/g, "").trim();
}

export async function generatePlan(scan: ScanInput, delta: ScanDelta | null) {
  try {
    const response = await kimi.chat.completions.create({
      model: env.MOONSHOT_MODEL_PLAN,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: buildPlanPrompt(
            JSON.stringify(scan, null, 2),
            delta ? JSON.stringify(delta, null, 2) : undefined
          )
        }
      ]
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content !== "string") {
      throw new Error("Moonshot returned an unexpected response shape.");
    }

    return personalisedPlanSchema.parse(JSON.parse(cleanJsonPayload(content)));
  } catch (error) {
    throw toAiProviderError(error, "Moonshot plan generation failed");
  }
}
