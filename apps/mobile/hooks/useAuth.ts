import { useEffect, useRef } from "react";
import { supabase } from "../lib/supabase";
import { useAuthStore } from "../store/authStore";
import { initializeNotifications, registerPushTokenIfAvailable, scheduleProgramNotifications, scheduleScanReminder } from "../lib/notifications";
import { usePlanStore } from "../store/planStore";
import { useScanStore } from "../store/scanStore";
import { useActivePlan } from "./useActivePlan";
import { useInBodyScan } from "./useInBodyScan";
import { useWorkoutLog } from "./useWorkoutLog";

export function useAuthBootstrap() {
  const setSession = useAuthStore((state) => state.setSession);
  const setReady = useAuthStore((state) => state.setReady);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setReady(true);
    });

    return () => data.subscription.unsubscribe();
  }, [setReady, setSession]);
}

export function useNotificationLifecycle() {
  const session = useAuthStore((state) => state.session);
  const activePlanData = usePlanStore((state) => state.activePlanData);
  const latestScan = useScanStore((state) => state.latestScan);
  const isAuthenticated = Boolean(session?.access_token);
  const lastRegisteredSessionTokenRef = useRef<string | null>(null);

  useActivePlan({ enabled: isAuthenticated });
  useInBodyScan({ enabled: isAuthenticated });
  const workoutLogQuery = useWorkoutLog({ enabled: isAuthenticated });

  useEffect(() => {
    initializeNotifications();
  }, []);

  useEffect(() => {
    if (!session?.access_token) {
      lastRegisteredSessionTokenRef.current = null;
      return;
    }

    if (lastRegisteredSessionTokenRef.current === session.access_token) {
      return;
    }

    lastRegisteredSessionTokenRef.current = session.access_token;
    void registerPushTokenIfAvailable();
  }, [session?.access_token]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    void scheduleProgramNotifications(activePlanData?.program ?? null, workoutLogQuery.data?.stats ?? null);
  }, [activePlanData?.program, isAuthenticated, workoutLogQuery.data?.stats]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    void scheduleScanReminder(latestScan?.scanDate ?? null);
  }, [isAuthenticated, latestScan?.scanDate]);
}
