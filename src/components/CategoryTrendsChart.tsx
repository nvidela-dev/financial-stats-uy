"use client";

import type { MonthStats } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface CategoryTrendsChartProps {
  months: MonthStats[];
}

const COLORS = [
  "#3b82f6", "#ef4444", "#f59e0b", "#10b981", "#8b5cf6",
  "#ec4899", "#06b6d4", "#f97316", "#84cc16", "#6366f1",
];

function formatUYU(amount: number): string {
  return `$${Math.round(amount).toLocaleString("es-UY")}`;
}

export function CategoryTrendsChart({ months }: CategoryTrendsChartProps) {
  // Collect all category names that appear across months
  const categorySet = new Set<string>();
  for (const month of months) {
    for (const cat of month.byCategory) {
      if (cat.totalUYU > 0 && cat.categoryId !== "bank-fees") {
        categorySet.add(cat.categoryName);
      }
    }
  }

  // Pick top 8 categories by total across all months
  const categoryTotals = new Map<string, number>();
  for (const month of months) {
    for (const cat of month.byCategory) {
      if (categorySet.has(cat.categoryName)) {
        categoryTotals.set(
          cat.categoryName,
          (categoryTotals.get(cat.categoryName) ?? 0) + cat.totalUYU
        );
      }
    }
  }
  const topCategories = Array.from(categoryTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name]) => name);

  // Build chart data
  const data = months.map((month) => {
    const entry: Record<string, string | number> = { name: month.periodLabel };
    for (const catName of topCategories) {
      const found = month.byCategory.find((c) => c.categoryName === catName);
      entry[catName] = found ? Math.round(found.totalUYU) : 0;
    }
    return entry;
  });

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: 20, right: 20, top: 5, bottom: 5 }}>
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis tickFormatter={(v) => formatUYU(Number(v))} tick={{ fontSize: 11 }} />
          <Tooltip formatter={(value) => formatUYU(Number(value ?? 0))} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          {topCategories.map((catName, i) => (
            <Bar
              key={catName}
              dataKey={catName}
              stackId="a"
              fill={COLORS[i % COLORS.length]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
