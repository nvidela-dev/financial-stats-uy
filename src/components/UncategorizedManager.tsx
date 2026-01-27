"use client";

import { useCallback, useMemo, useState } from "react";
import type { Category, ParsedStatement, Transaction } from "@/types";
import {
  categorize,
  categorizeWithOverrides,
  getStaticCategories,
} from "@/lib/categories/categorize";

/** An in-memory assignment: a pattern mapped to a category */
export interface PatternAssignment {
  pattern: string;
  categoryId: string;
  categoryName: string;
  isNewCategory: boolean;
}

interface UncategorizedManagerProps {
  statements: ParsedStatement[];
  assignments: PatternAssignment[];
  onAssign: (assignment: PatternAssignment) => void;
  onRemoveAssignment: (pattern: string) => void;
}

interface TransactionGroup {
  description: string;
  count: number;
  totalUYU: number;
  totalUSD: number;
  sampleDates: string[];
}

function formatUYU(amount: number): string {
  return `$${Math.round(amount).toLocaleString("es-UY")}`;
}

/**
 * Builds override Category[] from the current assignments,
 * so categorizeWithOverrides can use them.
 */
function buildOverrideCategories(assignments: PatternAssignment[]): Category[] {
  const map = new Map<string, Category>();
  for (const a of assignments) {
    const existing = map.get(a.categoryId);
    if (existing) {
      existing.patterns.push(a.pattern);
    } else {
      map.set(a.categoryId, {
        id: a.categoryId,
        name: a.categoryName,
        patterns: [a.pattern],
      });
    }
  }
  return Array.from(map.values());
}

export function UncategorizedManager({
  statements,
  assignments,
  onAssign,
  onRemoveAssignment,
}: UncategorizedManagerProps) {
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);

  const overrideCategories = useMemo(
    () => buildOverrideCategories(assignments),
    [assignments]
  );

  // Collect all transactions across statements, filter to uncategorized
  // (considering both static categories AND current in-memory assignments)
  const uncategorizedGroups = useMemo(() => {
    const allTx: Transaction[] = [];
    for (const stmt of statements) {
      allTx.push(...stmt.transactions);
    }

    const groups = new Map<string, TransactionGroup>();
    for (const tx of allTx) {
      const cat = categorizeWithOverrides(tx, overrideCategories);
      if (cat.categoryId !== "uncategorized") continue;

      const key = tx.description.trim();
      const existing = groups.get(key);
      if (existing) {
        existing.count += 1;
        existing.totalUYU += tx.amountUYU;
        existing.totalUSD += tx.amountUSD;
        if (
          existing.sampleDates.length < 3 &&
          !existing.sampleDates.includes(tx.date)
        ) {
          existing.sampleDates.push(tx.date);
        }
      } else {
        groups.set(key, {
          description: key,
          count: 1,
          totalUYU: tx.amountUYU,
          totalUSD: tx.amountUSD,
          sampleDates: [tx.date],
        });
      }
    }

    return Array.from(groups.values()).sort(
      (a, b) => Math.abs(b.totalUYU) - Math.abs(a.totalUYU)
    );
  }, [statements, overrideCategories]);

  const handleToggle = useCallback(
    (desc: string) => {
      setExpandedGroup((prev) => (prev === desc ? null : desc));
    },
    []
  );

  if (statements.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-zinc-500 dark:text-zinc-400">
          Primero subi tus archivos CSV en el{" "}
          <a href="/" className="underline">
            Dashboard
          </a>{" "}
          para poder categorizar transacciones.
        </p>
      </div>
    );
  }

  if (uncategorizedGroups.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-lg font-medium">
          Todas las transacciones estan categorizadas
        </p>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          No hay transacciones sin categoria.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        {uncategorizedGroups.length}{" "}
        {uncategorizedGroups.length === 1
          ? "tipo de transaccion"
          : "tipos de transacciones"}{" "}
        sin categorizar. Hace click en una para asignarle una categoria.
      </p>

      {/* Assigned patterns (removable) */}
      {assignments.length > 0 && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950">
          <p className="mb-2 text-sm font-medium text-green-800 dark:text-green-200">
            Patrones asignados ({assignments.length}):
          </p>
          <div className="flex flex-wrap gap-2">
            {assignments.map((a) => (
              <span
                key={a.pattern}
                className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs text-green-800 dark:bg-green-900 dark:text-green-200"
              >
                &quot;{a.pattern}&quot; → {a.categoryName}
                <button
                  onClick={() => onRemoveAssignment(a.pattern)}
                  className="ml-1 text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-100"
                >
                  x
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Uncategorized groups */}
      <div className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {uncategorizedGroups.map((group) => (
          <div key={group.description}>
            <button
              onClick={() => handleToggle(group.description)}
              className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">
                  {group.description}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {group.count} {group.count === 1 ? "transaccion" : "transacciones"} ·{" "}
                  {group.sampleDates.join(", ")}
                </span>
              </div>
              <span className="text-sm font-medium">
                {formatUYU(group.totalUYU)}
              </span>
            </button>
            {expandedGroup === group.description && (
              <AssignmentForm
                description={group.description}
                onAssign={(assignment) => {
                  onAssign(assignment);
                  setExpandedGroup(null);
                }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Assignment Form (inline) ---

interface AssignmentFormProps {
  description: string;
  onAssign: (assignment: PatternAssignment) => void;
}

function AssignmentForm({ description, onAssign }: AssignmentFormProps) {
  const staticCategories = useMemo(() => getStaticCategories(), []);

  const [pattern, setPattern] = useState(description);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryId, setNewCategoryId] = useState("");

  const isNewCategory = selectedCategoryId === "__new__";

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!pattern.trim()) return;

      if (isNewCategory) {
        if (!newCategoryName.trim() || !newCategoryId.trim()) return;
        onAssign({
          pattern: pattern.trim(),
          categoryId: newCategoryId.trim(),
          categoryName: newCategoryName.trim(),
          isNewCategory: true,
        });
      } else {
        const cat = staticCategories.find((c) => c.id === selectedCategoryId);
        if (!cat) return;
        onAssign({
          pattern: pattern.trim(),
          categoryId: cat.id,
          categoryName: cat.name,
          isNewCategory: false,
        });
      }
    },
    [pattern, selectedCategoryId, isNewCategory, newCategoryName, newCategoryId, staticCategories, onAssign]
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 border-t border-zinc-100 bg-zinc-50 px-4 py-4 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Patron (se buscara como subcadena en la descripcion)
        </label>
        <input
          type="text"
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
          className="rounded border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Categoria
        </label>
        <select
          value={selectedCategoryId}
          onChange={(e) => setSelectedCategoryId(e.target.value)}
          className="rounded border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
        >
          <option value="">Seleccionar categoria...</option>
          {staticCategories
            .filter((c) => c.id !== "payments" && c.id !== "bank-fees")
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          <option value="__new__">+ Nueva categoria...</option>
        </select>
      </div>

      {isNewCategory && (
        <div className="flex gap-3">
          <div className="flex flex-1 flex-col gap-1">
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Nombre
            </label>
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Ej: Mascotas"
              className="rounded border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            />
          </div>
          <div className="flex flex-1 flex-col gap-1">
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              ID (sin espacios)
            </label>
            <input
              type="text"
              value={newCategoryId}
              onChange={(e) =>
                setNewCategoryId(
                  e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-")
                )
              }
              placeholder="Ej: pets"
              className="rounded border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            />
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={
          !pattern.trim() ||
          (!selectedCategoryId ||
            (isNewCategory && (!newCategoryName.trim() || !newCategoryId.trim())))
        }
        className="self-start rounded bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        Asignar
      </button>
    </form>
  );
}
