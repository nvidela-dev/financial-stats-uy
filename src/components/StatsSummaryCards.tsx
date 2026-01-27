"use client";

import type { MonthStats, MultiMonthStats } from "@/types";

interface StatsSummaryCardsProps {
  stats: MonthStats | MultiMonthStats;
  isMultiMonth: boolean;
}

function formatUYU(amount: number): string {
  return `$${Math.round(amount).toLocaleString("es-UY")}`;
}

function formatUSD(amount: number): string {
  return `US$${amount.toFixed(2).replace(".", ",")}`;
}

interface CardProps {
  label: string;
  value: string;
  subvalue?: string;
}

function Card({ label, value, subvalue }: CardProps) {
  return (
    <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
      {subvalue && (
        <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
          {subvalue}
        </p>
      )}
    </div>
  );
}

export function StatsSummaryCards({ stats, isMultiMonth }: StatsSummaryCardsProps) {
  if (isMultiMonth) {
    const multi = stats as MultiMonthStats;
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card
          label="Gasto Total"
          value={formatUYU(multi.totalSpendingUYU)}
          subvalue={multi.totalSpendingUSD > 0 ? formatUSD(multi.totalSpendingUSD) : undefined}
        />
        <Card
          label="Promedio Mensual"
          value={formatUYU(multi.averageMonthlyUYU)}
          subvalue={multi.averageMonthlyUSD > 0 ? formatUSD(multi.averageMonthlyUSD) : undefined}
        />
        <Card
          label="Mes Mas Alto"
          value={multi.highestMonth?.label ?? "-"}
          subvalue={multi.highestMonth ? formatUYU(multi.highestMonth.amountUYU) : undefined}
        />
        <Card
          label="Mes Mas Bajo"
          value={multi.lowestMonth?.label ?? "-"}
          subvalue={multi.lowestMonth ? formatUYU(multi.lowestMonth.amountUYU) : undefined}
        />
      </div>
    );
  }

  const month = stats as MonthStats;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Card
        label="Gasto Total"
        value={formatUYU(month.totalSpendingUYU)}
        subvalue={month.totalSpendingUSD > 0 ? formatUSD(month.totalSpendingUSD) : undefined}
      />
      <Card
        label="Transacciones"
        value={String(month.transactionCount)}
        subvalue={`${month.installmentCount} cuotas, ${month.oneTimeCount} unicas`}
      />
      <Card
        label="Promedio"
        value={formatUYU(month.averageTransactionUYU)}
        subvalue="por transaccion"
      />
      <Card
        label="Cargos Bancarios"
        value={formatUYU(month.bankFeesUYU)}
        subvalue={month.bankFeesUSD > 0 ? formatUSD(month.bankFeesUSD) : undefined}
      />
    </div>
  );
}
