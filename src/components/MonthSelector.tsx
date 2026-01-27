"use client";

import type { MonthStats } from "@/types";

interface MonthSelectorProps {
  months: MonthStats[];
  selectedIndex: number | null; // null = show all months (aggregate)
  onSelect: (index: number | null) => void;
}

export function MonthSelector({
  months,
  selectedIndex,
  onSelect,
}: MonthSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {months.length > 1 && (
        <button
          onClick={() => onSelect(null)}
          className={`rounded-full px-3 py-1 text-sm transition-colors ${
            selectedIndex === null
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          }`}
        >
          Todos los meses
        </button>
      )}
      {months.map((month, i) => (
        <button
          key={month.periodStart}
          onClick={() => onSelect(i)}
          className={`rounded-full px-3 py-1 text-sm transition-colors ${
            selectedIndex === i
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          }`}
        >
          {month.periodLabel}
        </button>
      ))}
    </div>
  );
}
