import fs from "node:fs";
import { env } from "../../env.js";
import { inBodyScanSchema } from "../schemas.js";
import { kimi } from "./client.js";
import { toAiProviderError } from "./error.js";
import { EXTRACT_PROMPT } from "./prompts.js";

function extractTextContent(content: unknown): string {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    const firstText = content.find(
      (item): item is { type: string; text?: string } =>
        Boolean(item) && typeof item === "object" && "type" in item && (item as { type: string }).type === "text"
    );

    if (firstText?.text) {
      return firstText.text;
    }
  }

  throw new Error("Moonshot returned an unexpected response shape.");
}

function cleanJsonPayload(payload: string) {
  return payload.replace(/```json|```/g, "").trim();
}

export async function extractScanFromImage(filePath: string) {
  try {
    const buffer = fs.readFileSync(filePath);
    const mimeType = filePath.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
    const base64 = buffer.toString("base64");

    const response = await kimi.chat.completions.create({
      model: env.MOONSHOT_MODEL_SCAN,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: EXTRACT_PROMPT },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64}`
              }
            }
          ]
        }
      ]
    });

    const content = response.choices[0]?.message?.content;
    const parsed = JSON.parse(cleanJsonPayload(extractTextContent(content)));
    return inBodyScanSchema.parse(parsed);
  } catch (error) {
    throw toAiProviderError(error, "Moonshot scan extraction failed");
  }
}
