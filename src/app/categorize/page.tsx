"use client";

import { useCallback, useState } from "react";
import { useStatements } from "@/context/StatementsContext";
import { FileUploader } from "@/components/FileUploader";
import {
  UncategorizedManager,
  type PatternAssignment,
} from "@/components/UncategorizedManager";
import { PromptGenerator } from "@/components/PromptGenerator";

export default function CategorizePage() {
  const { statements, isProcessing, handleFilesSelected } = useStatements();
  const [assignments, setAssignments] = useState<PatternAssignment[]>([]);

  const handleAssign = useCallback((assignment: PatternAssignment) => {
    setAssignments((prev) => {
      // Replace if same pattern exists, otherwise add
      const filtered = prev.filter((a) => a.pattern !== assignment.pattern);
      return [...filtered, assignment];
    });
  }, []);

  const handleRemoveAssignment = useCallback((pattern: string) => {
    setAssignments((prev) => prev.filter((a) => a.pattern !== pattern));
  }, []);

  const hasData = statements.length > 0;

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h2 className="text-2xl font-semibold tracking-tight">
          Gestionar Categorias
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Revisa las transacciones sin categorizar, asignalas a categorias
          existentes o crea nuevas, y genera un prompt para actualizar las
          definiciones.
        </p>
      </section>

      {/* Upload area if no data yet */}
      {!hasData && (
        <section className="flex flex-col gap-3">
          <FileUploader
            onFilesSelected={handleFilesSelected}
            isProcessing={isProcessing}
          />
        </section>
      )}

      {/* Uncategorized transactions manager */}
      <UncategorizedManager
        statements={statements}
        assignments={assignments}
        onAssign={handleAssign}
        onRemoveAssignment={handleRemoveAssignment}
      />

      {/* Prompt generator */}
      <PromptGenerator assignments={assignments} />
    </div>
  );
}
