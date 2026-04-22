import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().min(1),
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  MOONSHOT_API_KEY: z.string().min(1),
  MOONSHOT_BASE_URL: z.string().url().default("https://api.moonshot.cn/v1"),
  MOONSHOT_MODEL_SCAN: z.string().default("moonshot-v1-32k-vision-preview"),
  MOONSHOT_MODEL_PLAN: z.string().default("kimi-k2.6"),
  UPLOAD_DIR: z.string().default("./uploads")
});

export const env = envSchema.parse(process.env);
