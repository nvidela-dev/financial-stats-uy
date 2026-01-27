"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { parseSantanderCreditCSV } from "@/lib/parser/santander-credit";
import { computeMonthStats } from "@/lib/stats/single-month";
import type { MonthStats, ParsedStatement } from "@/types";

interface StatementsState {
  statements: ParsedStatement[];
  monthlyStats: MonthStats[];
  fileCount: number;
  isProcessing: boolean;
  errors: string[];
  handleFilesSelected: (files: File[]) => Promise<void>;
  reset: () => void;
}

const StatementsContext = createContext<StatementsState | null>(null);

export function StatementsProvider({ children }: { children: ReactNode }) {
  const [statements, setStatements] = useState<ParsedStatement[]>([]);
  const [monthlyStats, setMonthlyStats] = useState<MonthStats[]>([]);
  const [fileCount, setFileCount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const handleFilesSelected = useCallback(async (files: File[]) => {
    setIsProcessing(true);
    setErrors([]);

    const newStatements: ParsedStatement[] = [];
    const newStats: MonthStats[] = [];
    const newErrors: string[] = [];

    for (const file of files) {
      try {
        const parsed = await parseSantanderCreditCSV(file);
        const stats = computeMonthStats(parsed);
        newStatements.push(parsed);
        newStats.push(stats);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Error desconocido";
        newErrors.push(`${file.name}: ${message}`);
      }
    }

    setStatements((prev) => {
      const merged = [...prev];
      for (const stmt of newStatements) {
        const existingIndex = merged.findIndex(
          (s) =>
            s.metadata.periodStart === stmt.metadata.periodStart &&
            s.metadata.periodEnd === stmt.metadata.periodEnd
        );
        if (existingIndex >= 0) {
          merged[existingIndex] = stmt;
        } else {
          merged.push(stmt);
        }
      }
      merged.sort((a, b) =>
        a.metadata.periodStart.localeCompare(b.metadata.periodStart)
      );
      return merged;
    });

    setMonthlyStats((prev) => {
      const merged = [...prev];
      for (const stat of newStats) {
        const existingIndex = merged.findIndex(
          (m) =>
            m.periodStart === stat.periodStart &&
            m.periodEnd === stat.periodEnd
        );
        if (existingIndex >= 0) {
          merged[existingIndex] = stat;
        } else {
          merged.push(stat);
        }
      }
      merged.sort((a, b) => a.periodStart.localeCompare(b.periodStart));
      return merged;
    });

    setFileCount((prev) => prev + newStats.length);
    setErrors(newErrors);
    setIsProcessing(false);
  }, []);

  const reset = useCallback(() => {
    setStatements([]);
    setMonthlyStats([]);
    setErrors([]);
    setFileCount(0);
  }, []);

  return (
    <StatementsContext.Provider
      value={{
        statements,
        monthlyStats,
        fileCount,
        isProcessing,
        errors,
        handleFilesSelected,
        reset,
      }}
    >
      {children}
    </StatementsContext.Provider>
  );
}

export function useStatements(): StatementsState {
  const ctx = useContext(StatementsContext);
  if (!ctx) {
    throw new Error("useStatements must be used within a StatementsProvider");
  }
  return ctx;
}
