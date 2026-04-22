import type { PersonalisedPlan, StoredAiPlan } from "./plan";
import type { InBodyScan, ScanDelta } from "./scan";
import type { SessionLogStats, WorkoutSession } from "./session";

export interface ApiError {
  error: string;
  detail?: string;
}

export interface ScanUploadResponse {
  scan: InBodyScan;
  plan: StoredAiPlan;
  planData: PersonalisedPlan;
  delta: ScanDelta | null;
}

export interface ScanHistoryResponse {
  scans: InBodyScan[];
}

export interface ActivePlanResponse {
  plan: StoredAiPlan | null;
  planData: PersonalisedPlan | null;
  latestScan: InBodyScan | null;
}

export interface NutritionResponse {
  nutrition: PersonalisedPlan["nutrition"] | null;
}

export interface ProgramResponse {
  program: PersonalisedPlan["program"] | null;
}

export interface NotificationRegistrationResponse {
  ok: true;
  pushToken: string;
}

export interface SessionLogResponse {
  sessions: WorkoutSession[];
  stats: SessionLogStats;
}
