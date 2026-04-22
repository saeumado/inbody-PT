import { create } from "zustand";
import type { InBodyScan } from "@fitcore/types";

interface ScanState {
  latestScan: InBodyScan | null;
  scanHistory: InBodyScan[];
  setLatestScan: (scan: InBodyScan | null) => void;
  setScanHistory: (history: InBodyScan[]) => void;
}

export const useScanStore = create<ScanState>((set) => ({
  latestScan: null,
  scanHistory: [],
  setLatestScan: (latestScan) => set({ latestScan }),
  setScanHistory: (scanHistory) => set({ scanHistory })
}));
