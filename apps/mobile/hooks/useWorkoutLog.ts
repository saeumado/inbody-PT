import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SessionLogResponse, ExerciseEntry } from "@fitcore/types";
import { api } from "../lib/api";
import { cancelTodayStreakAlert, maybeScheduleMilestoneNotification } from "../lib/notifications";

export interface SubmitSessionInput {
  sessionName: string;
  sessionDate: string;
  startTime?: string;
  endTime?: string;
  durationMin?: number;
  notes?: string;
  isManual?: boolean;
  exercises: ExerciseEntry[];
}

interface UseWorkoutLogOptions {
  enabled?: boolean;
}

async function fetchSessionLog() {
  const { data } = await api.get<SessionLogResponse>("/session/log");
  return data;
}

export function useWorkoutLog(options?: UseWorkoutLogOptions) {
  const queryClient = useQueryClient();

  const logQuery = useQuery({
    queryKey: ["session-log"],
    enabled: options?.enabled,
    queryFn: fetchSessionLog
  });

  const submitMutation = useMutation({
    mutationFn: async (payload: SubmitSessionInput) => {
      const { data } = await api.post("/session", payload);
      return data;
    },
    onSuccess: async () => {
      const refreshedLog = await queryClient.fetchQuery({
        queryKey: ["session-log"],
        queryFn: fetchSessionLog
      });

      await cancelTodayStreakAlert();
      await maybeScheduleMilestoneNotification(refreshedLog.stats.totalSessions);
    }
  });

  return {
    ...logQuery,
    submitSession: submitMutation.mutateAsync,
    isSubmitting: submitMutation.isPending
  };
}
