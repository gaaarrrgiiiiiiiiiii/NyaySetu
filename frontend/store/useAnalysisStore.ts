import { create } from "zustand";
import { AnalysisResult } from "@/lib/types";

type Status = "idle" | "uploading" | "analyzing" | "done" | "error";

interface AnalysisState {
  sessionId: string | null;
  status: Status;
  result: AnalysisResult | null;
  error: string | null;

  setSessionId: (id: string) => void;
  setStatus: (status: Status) => void;
  setResult: (result: AnalysisResult) => void;
  setError: (error: string) => void;
  reset: () => void;
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  sessionId: null,
  status: "idle",
  result: null,
  error: null,

  setSessionId: (id) => set({ sessionId: id }),
  setStatus: (status) => set({ status }),
  setResult: (result) => set({ result, status: "done" }),
  setError: (error) => set({ error, status: "error" }),
  reset: () =>
    set({
      sessionId: null,
      status: "idle",
      result: null,
      error: null,
    }),
}));
