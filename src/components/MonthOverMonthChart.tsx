"use client";

import type { MonthStats } from "@/types";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface MonthOverMonthChartProps {
  months: MonthStats[];
}

function formatUYU(amount: number): string {
  return `$${Math.round(amount).toLocaleString("es-UY")}`;
}

export function MonthOverMonthChart({ months }: MonthOverMonthChartProps) {
  const data = months.map((m) => ({
    name: m.periodLabel,
    gasto: Math.round(m.totalSpendingUYU),
  }));

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 20, right: 20, top: 5, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis tickFormatter={(v) => formatUYU(Number(v))} tick={{ fontSize: 11 }} />
          <Tooltip formatter={(value) => [formatUYU(Number(value ?? 0)), "Gasto"]} />
          <Line
            type="monotone"
            dataKey="gasto"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
