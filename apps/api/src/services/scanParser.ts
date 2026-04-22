import type { InBodyScan, ScanDelta } from "@fitcore/types";

export function buildScanDelta(current: InBodyScan, previous: InBodyScan): ScanDelta {
  const currentDate = new Date(current.scanDate);
  const previousDate = new Date(previous.scanDate);
  const msPerDay = 1000 * 60 * 60 * 24;

  return {
    daysBetween: Math.max(1, Math.round((currentDate.getTime() - previousDate.getTime()) / msPerDay)),
    weightDelta: round(current.composition.weight - previous.composition.weight),
    smmDelta: round(current.composition.skeletalMuscleMass - previous.composition.skeletalMuscleMass),
    bfmDelta: round(current.composition.bodyFatMass - previous.composition.bodyFatMass),
    pbfDelta: round(current.composition.percentBodyFat - previous.composition.percentBodyFat),
    scoreDelta: current.inbodyScore - previous.inbodyScore,
    segmentalChanges: {
      rightArm: segmentDelta(current, previous, "rightArm"),
      leftArm: segmentDelta(current, previous, "leftArm"),
      trunk: segmentDelta(current, previous, "trunk"),
      rightLeg: segmentDelta(current, previous, "rightLeg"),
      leftLeg: segmentDelta(current, previous, "leftLeg")
    }
  };
}

function segmentDelta(current: InBodyScan, previous: InBodyScan, key: keyof InBodyScan["segmentalLean"]) {
  return {
    leanDelta: round(current.segmentalLean[key].percent - previous.segmentalLean[key].percent),
    fatDelta: round(current.segmentalFat[key].percent - previous.segmentalFat[key].percent)
  };
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}
