"use client";

import type { CategoryTotal } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface CategoryBreakdownProps {
  categories: CategoryTotal[];
}

const COLORS = [
  "#3b82f6", "#ef4444", "#f59e0b", "#10b981", "#8b5cf6",
  "#ec4899", "#06b6d4", "#f97316", "#84cc16", "#6366f1",
  "#14b8a6", "#e11d48", "#a855f7", "#0ea5e9", "#d946ef",
];

function formatUYU(amount: number): string {
  return `$${Math.round(amount).toLocaleString("es-UY")}`;
}

export function CategoryBreakdown({ categories }: CategoryBreakdownProps) {
  // Filter out categories with zero or negative totals
  const data = categories
    .filter((c) => c.totalUYU > 0)
    .map((c) => ({
      name: c.categoryName,
      amount: Math.round(c.totalUYU),
      percentage: c.percentage,
      count: c.transactionCount,
    }));

  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-zinc-500">
        No hay datos de categorias para mostrar.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 100, right: 20, top: 5, bottom: 5 }}>
            <XAxis
              type="number"
              tickFormatter={(v) => formatUYU(Number(v))}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={95}
              tick={{ fontSize: 11 }}
            />
            <Tooltip
              formatter={(value) => [formatUYU(Number(value ?? 0)), "Monto"]}
              labelStyle={{ fontWeight: 600 }}
            />
            <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
              {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Table breakdown */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 text-xs uppercase tracking-wider text-zinc-500 dark:border-zinc-800">
              <th className="pb-2 pr-4">Categoria</th>
              <th className="pb-2 pr-4 text-right">Monto</th>
              <th className="pb-2 pr-4 text-right">%</th>
              <th className="pb-2 text-right">Txns</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr
                key={row.name}
                className="border-b border-zinc-100 dark:border-zinc-900"
              >
                <td className="py-2 pr-4">
                  <span className="flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: COLORS[i % COLORS.length] }}
                    />
                    {row.name}
                  </span>
                </td>
                <td className="py-2 pr-4 text-right font-medium">
                  {formatUYU(row.amount)}
                </td>
                <td className="py-2 pr-4 text-right text-zinc-500">
                  {row.percentage.toFixed(1)}%
                </td>
                <td className="py-2 text-right text-zinc-500">{row.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
