import type { InBodyScan } from "@fitcore/types";
import type { InBodyScan as DbInBodyScan, Prisma } from "@prisma/client";

export function mapSharedScanToDbCreate(scan: InBodyScan): Omit<Prisma.InBodyScanUncheckedCreateInput, "userId"> {
  return {
    scanDate: new Date(scan.scanDate),
    scanTime: scan.scanTime ?? null,
    deviceModel: scan.deviceModel ?? "InBody770",
    height: scan.biometrics.height,
    age: scan.biometrics.age,
    gender: scan.biometrics.gender,
    weight: scan.composition.weight,
    totalBodyWater: scan.composition.totalBodyWater,
    protein: scan.composition.protein,
    minerals: scan.composition.minerals,
    bodyFatMass: scan.composition.bodyFatMass,
    softLeanMass: scan.composition.softLeanMass,
    fatFreeMass: scan.composition.fatFreeMass,
    bodyCellMass: scan.composition.bodyCellMass,
    smm: scan.composition.skeletalMuscleMass,
    pbf: scan.composition.percentBodyFat,
    bmi: scan.composition.bmi,
    targetWeight: scan.targetControl.targetWeight,
    weightControl: scan.targetControl.weightControl,
    fatControl: scan.targetControl.fatControl,
    muscleControl: scan.targetControl.muscleControl,
    leanRightArmKg: scan.segmentalLean.rightArm.kg,
    leanRightArm: scan.segmentalLean.rightArm.percent,
    leanLeftArmKg: scan.segmentalLean.leftArm.kg,
    leanLeftArm: scan.segmentalLean.leftArm.percent,
    leanTrunkKg: scan.segmentalLean.trunk.kg,
    leanTrunk: scan.segmentalLean.trunk.percent,
    leanRightLegKg: scan.segmentalLean.rightLeg.kg,
    leanRightLeg: scan.segmentalLean.rightLeg.percent,
    leanLeftLegKg: scan.segmentalLean.leftLeg.kg,
    leanLeftLeg: scan.segmentalLean.leftLeg.percent,
    fatRightArmKg: scan.segmentalFat.rightArm.kg,
    fatRightArm: scan.segmentalFat.rightArm.percent,
    fatLeftArmKg: scan.segmentalFat.leftArm.kg,
    fatLeftArm: scan.segmentalFat.leftArm.percent,
    fatTrunkKg: scan.segmentalFat.trunk.kg,
    fatTrunk: scan.segmentalFat.trunk.percent,
    fatRightLegKg: scan.segmentalFat.rightLeg.kg,
    fatRightLeg: scan.segmentalFat.rightLeg.percent,
    fatLeftLegKg: scan.segmentalFat.leftLeg.kg,
    fatLeftLeg: scan.segmentalFat.leftLeg.percent,
    intracellularWater: scan.research.intracellularWater,
    extracellularWater: scan.research.extracellularWater,
    ecwRatio: scan.research.ecwRatio,
    bmr: scan.research.basalMetabolicRate,
    waistHipRatio: scan.research.waistHipRatio,
    visceralFatArea: scan.research.visceralFatArea,
    smi: scan.research.skeletalMuscleIndex,
    phaseAngle: scan.research.phaseAngle,
    recCalories: scan.research.recommendedCalorieIntake,
    inbodyScore: scan.inbodyScore,
    manuallyEdited: scan.manuallyEdited ?? false,
    editedFields: scan.editedFields ?? undefined,
    rawData: (scan.rawData ?? scan) as Prisma.InputJsonValue
  };
}

export function mapDbScanToShared(scan: DbInBodyScan): InBodyScan {
  return {
    id: scan.id,
    scanDate: scan.scanDate.toISOString().slice(0, 10),
    scanTime: scan.scanTime ?? undefined,
    deviceModel: scan.deviceModel,
    biometrics: {
      height: scan.height,
      age: scan.age,
      gender: scan.gender as "male" | "female"
    },
    composition: {
      weight: scan.weight,
      totalBodyWater: scan.totalBodyWater,
      protein: scan.protein,
      minerals: scan.minerals,
      bodyFatMass: scan.bodyFatMass,
      softLeanMass: scan.softLeanMass,
      fatFreeMass: scan.fatFreeMass,
      bodyCellMass: scan.bodyCellMass,
      skeletalMuscleMass: scan.smm,
      percentBodyFat: scan.pbf,
      bmi: scan.bmi
    },
    targetControl: {
      targetWeight: scan.targetWeight,
      weightControl: scan.weightControl,
      fatControl: scan.fatControl,
      muscleControl: scan.muscleControl
    },
    segmentalLean: {
      rightArm: { kg: scan.leanRightArmKg, percent: scan.leanRightArm },
      leftArm: { kg: scan.leanLeftArmKg, percent: scan.leanLeftArm },
      trunk: { kg: scan.leanTrunkKg, percent: scan.leanTrunk },
      rightLeg: { kg: scan.leanRightLegKg, percent: scan.leanRightLeg },
      leftLeg: { kg: scan.leanLeftLegKg, percent: scan.leanLeftLeg }
    },
    segmentalFat: {
      rightArm: { kg: scan.fatRightArmKg, percent: scan.fatRightArm },
      leftArm: { kg: scan.fatLeftArmKg, percent: scan.fatLeftArm },
      trunk: { kg: scan.fatTrunkKg, percent: scan.fatTrunk },
      rightLeg: { kg: scan.fatRightLegKg, percent: scan.fatRightLeg },
      leftLeg: { kg: scan.fatLeftLegKg, percent: scan.fatLeftLeg }
    },
    research: {
      intracellularWater: scan.intracellularWater,
      extracellularWater: scan.extracellularWater,
      ecwRatio: scan.ecwRatio,
      basalMetabolicRate: scan.bmr,
      waistHipRatio: scan.waistHipRatio,
      visceralFatArea: scan.visceralFatArea,
      skeletalMuscleIndex: scan.smi,
      phaseAngle: scan.phaseAngle,
      recommendedCalorieIntake: scan.recCalories
    },
    inbodyScore: scan.inbodyScore,
    manuallyEdited: scan.manuallyEdited,
    editedFields: (scan.editedFields ?? undefined) as Record<string, boolean> | undefined,
    rawData: scan.rawData,
    createdAt: scan.createdAt.toISOString()
  };
}
