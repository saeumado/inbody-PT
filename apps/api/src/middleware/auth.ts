import type { NextFunction, Response } from "express";
import { createClient } from "@supabase/supabase-js";
import { env } from "../env.js";
import type { AuthenticatedRequest } from "../types.js";
import { db } from "../db/client.js";

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing bearer token" });
    }

    const token = authHeader.slice("Bearer ".length);
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      return res.status(401).json({ error: "Invalid Supabase token" });
    }

    const user = await db.user.upsert({
      where: { email: data.user.email ?? `${data.user.id}@placeholder.local` },
      update: { name: data.user.user_metadata?.name ?? undefined },
      create: {
        id: data.user.id,
        email: data.user.email ?? `${data.user.id}@placeholder.local`,
        name: data.user.user_metadata?.name ?? null
      }
    });

    req.user = { id: user.id, email: user.email };
    next();
  } catch (error) {
    next(error);
  }
}
