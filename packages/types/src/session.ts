export interface SessionSet {
  exerciseName: string;
  setNumber: number;
  repsCompleted: number;
  repsTarget?: number;
  weightKg?: number;
  isPR?: boolean;
}

export interface VolumePoint {
  label: string;
  volumeKg: number;
}

export interface WorkoutSession {
  id: string;
  sessionName: string;
  sessionDate: string;
  startTime?: string;
  endTime?: string;
  durationMin?: number;
  totalVolume?: number;
  notes?: string;
  isManual: boolean;
  sets: SessionSet[];
}

export interface ExerciseEntry {
  name: string;
  sets: Array<{
    setNumber: number;
    repsCompleted: number;
    repsTarget?: number;
    weightKg?: number;
  }>;
}

export interface SessionLogStats {
  totalSessions: number;
  totalVolumeAllTime: number;
  avgDurationMin: number;
  currentStreak: number;
  bestStreak: number;
  monthlyVolumeKg: number;
  activityDates: string[];
  weeklyVolume: VolumePoint[];
  monthlyVolume: VolumePoint[];
}
