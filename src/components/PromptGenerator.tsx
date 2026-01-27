"use client";

import { useMemo, useState } from "react";
import type { PatternAssignment } from "./UncategorizedManager";

interface PromptGeneratorProps {
  assignments: PatternAssignment[];
}

export function PromptGenerator({ assignments }: PromptGeneratorProps) {
  const [copied, setCopied] = useState(false);

  const prompt = useMemo(() => {
    if (assignments.length === 0) return "";

    // Group by: existing categories (add patterns) vs new categories
    const existingAdditions = new Map<string, { name: string; patterns: string[] }>();
    const newCategories = new Map<string, { name: string; patterns: string[] }>();

    for (const a of assignments) {
      const target = a.isNewCategory ? newCategories : existingAdditions;
      const existing = target.get(a.categoryId);
      if (existing) {
        existing.patterns.push(a.pattern);
      } else {
        target.set(a.categoryId, {
          name: a.categoryName,
          patterns: [a.pattern],
        });
      }
    }

    const lines: string[] = [
      "Update src/lib/categories/definitions.json with these changes:",
      "",
    ];

    if (existingAdditions.size > 0) {
      lines.push("Add patterns to existing categories:");
      for (const [id, data] of existingAdditions) {
        const patterns = data.patterns.map((p) => `"${p}"`).join(", ");
        lines.push(`- "${id}" (${data.name}): add ${patterns}`);
      }
      lines.push("");
    }

    if (newCategories.size > 0) {
      lines.push("Add new categories:");
      for (const [id, data] of newCategories) {
        const patterns = data.patterns.map((p) => `"${p}"`).join(", ");
        lines.push(
          `- id: "${id}", name: "${data.name}", patterns: [${patterns}]`
        );
      }
      lines.push("");
    }

    return lines.join("\n");
  }, [assignments]);

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (assignments.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold tracking-tight">
          Prompt para Claude
        </h3>
        <button
          onClick={handleCopy}
          className="rounded bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {copied ? "Copiado!" : "Copiar prompt"}
        </button>
      </div>
      <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-zinc-800 dark:bg-zinc-900">
        {prompt}
      </pre>
    </div>
  );
}
