"use client";

import { useState, useCallback } from "react";
import { FileUploader } from "@/components/FileUploader";
import { Dashboard } from "@/components/Dashboard";
import { parseSantanderCreditCSV } from "@/lib/parser/santander-credit";
import { computeMonthStats } from "@/lib/stats/single-month";
import type { MonthStats } from "@/types";

export default function Home() {
  const [monthlyStats, setMonthlyStats] = useState<MonthStats[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [fileCount, setFileCount] = useState(0);

  const handleFilesSelected = useCallback(async (files: File[]) => {
    setIsProcessing(true);
    setErrors([]);

    const newStats: MonthStats[] = [];
    const newErrors: string[] = [];

    for (const file of files) {
      try {
        const parsed = await parseSantanderCreditCSV(file);
        const stats = computeMonthStats(parsed);
        newStats.push(stats);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Error desconocido";
        newErrors.push(`${file.name}: ${message}`);
      }
    }

    // Merge with existing stats, replacing any month that has the same period
    setMonthlyStats((prev) => {
      const merged = [...prev];
      for (const stat of newStats) {
        const existingIndex = merged.findIndex(
          (m) => m.periodStart === stat.periodStart && m.periodEnd === stat.periodEnd
        );
        if (existingIndex >= 0) {
          merged[existingIndex] = stat;
        } else {
          merged.push(stat);
        }
      }
      // Sort chronologically
      merged.sort((a, b) => a.periodStart.localeCompare(b.periodStart));
      return merged;
    });

    setFileCount((prev) => prev + newStats.length);
    setErrors(newErrors);
    setIsProcessing(false);
  }, []);

  const handleReset = useCallback(() => {
    setMonthlyStats([]);
    setErrors([]);
    setFileCount(0);
  }, []);

  const hasData = monthlyStats.length > 0;

  return (
    <div className="flex flex-col gap-8">
      {/* Hero section — only show when no data */}
      {!hasData && (
        <section className="flex flex-col items-center gap-4 py-8 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Tus finanzas, claras y simples
          </h2>
          <p className="max-w-md text-lg text-zinc-600 dark:text-zinc-400">
            Subi tus estados de cuenta del banco y obtene estadisticas
            detalladas de tus gastos por categoria, mes a mes.
          </p>
        </section>
      )}

      {/* Upload area */}
      <section className="flex flex-col gap-3">
        {hasData && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {fileCount} {fileCount === 1 ? "mes cargado" : "meses cargados"} — podes agregar mas archivos
            </p>
            <button
              onClick={handleReset}
              className="text-sm text-zinc-500 underline hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              Limpiar todo
            </button>
          </div>
        )}
        <FileUploader
          onFilesSelected={handleFilesSelected}
          isProcessing={isProcessing}
        />
      </section>

      {/* Errors */}
      {errors.length > 0 && (
        <section className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
          <p className="mb-2 text-sm font-medium text-red-800 dark:text-red-200">
            Errores al procesar archivos:
          </p>
          <ul className="list-inside list-disc text-sm text-red-700 dark:text-red-300">
            {errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Dashboard */}
      {hasData && <Dashboard monthlyStats={monthlyStats} />}

      {/* Privacy notice — always visible */}
      <section className="flex flex-col items-center gap-3 py-4">
        {!hasData && (
          <>
            <h3 className="text-sm font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Como funciona
            </h3>
            <ol className="flex flex-col gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-medium dark:bg-zinc-800">
                  1
                </span>
                Elegis tus archivos CSV del banco
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-medium dark:bg-zinc-800">
                  2
                </span>
                Tu navegador los lee en tu dispositivo
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-medium dark:bg-zinc-800">
                  3
                </span>
                Ves tus estadisticas — nada sale de tu computadora
              </li>
            </ol>
          </>
        )}
        <div className="mt-2 rounded-lg bg-zinc-50 p-4 text-center text-xs text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
          Tus estados de cuenta se procesan completamente en tu dispositivo. Tu
          informacion financiera nunca se sube a ningun servidor, no se almacena
          en ningun lado, y no se comparte con nadie.
        </div>
      </section>
    </div>
  );
}
