export interface SegmentValue {
  kg: number;
  percent: number;
}

export interface SegmentalData {
  rightArm: SegmentValue;
  leftArm: SegmentValue;
  trunk: SegmentValue;
  rightLeg: SegmentValue;
  leftLeg: SegmentValue;
}

export interface ScanBiometrics {
  height: number;
  age: number;
  gender: "male" | "female";
}

export interface ScanComposition {
  weight: number;
  totalBodyWater: number;
  protein: number;
  minerals: number;
  bodyFatMass: number;
  softLeanMass: number;
  fatFreeMass: number;
  bodyCellMass: number;
  skeletalMuscleMass: number;
  percentBodyFat: number;
  bmi: number;
}

export interface ScanTargetControl {
  targetWeight: number;
  weightControl: number;
  fatControl: number;
  muscleControl: number;
}

export interface ScanResearch {
  intracellularWater: number;
  extracellularWater: number;
  ecwRatio: number;
  basalMetabolicRate: number;
  waistHipRatio: number;
  visceralFatArea: number;
  skeletalMuscleIndex: number;
  phaseAngle: number;
  recommendedCalorieIntake: number;
}

export interface InBodyScan {
  id?: string;
  scanDate: string;
  scanTime?: string;
  deviceModel?: string;
  biometrics: ScanBiometrics;
  composition: ScanComposition;
  targetControl: ScanTargetControl;
  segmentalLean: SegmentalData;
  segmentalFat: SegmentalData;
  research: ScanResearch;
  inbodyScore: number;
  manuallyEdited?: boolean;
  editedFields?: Record<string, boolean>;
  rawData?: unknown;
  createdAt?: string;
}

export interface ScanDeltaSegment {
  leanDelta: number;
  fatDelta: number;
}

export interface ScanDelta {
  daysBetween: number;
  weightDelta: number;
  smmDelta: number;
  bfmDelta: number;
  pbfDelta: number;
  scoreDelta: number;
  segmentalChanges: {
    rightArm: ScanDeltaSegment;
    leftArm: ScanDeltaSegment;
    trunk: ScanDeltaSegment;
    rightLeg: ScanDeltaSegment;
    leftLeg: ScanDeltaSegment;
  };
}
