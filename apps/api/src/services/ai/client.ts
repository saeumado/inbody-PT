import OpenAI from "openai";
import { env } from "../../env.js";

export const kimi = new OpenAI({
  apiKey: env.MOONSHOT_API_KEY,
  baseURL: env.MOONSHOT_BASE_URL
});
