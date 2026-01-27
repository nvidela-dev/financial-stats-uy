import type { MonthStats, MultiMonthStats } from "@/types";

/**
 * Computes aggregate statistics across multiple months.
 */
export function computeMultiMonthStats(
  monthlyStats: MonthStats[]
): MultiMonthStats {
  // Sort months chronologically by period start
  const sorted = [...monthlyStats].sort((a, b) =>
    a.periodStart.localeCompare(b.periodStart)
  );

  const totalSpendingUYU = sorted.reduce(
    (sum, m) => sum + m.totalSpendingUYU,
    0
  );
  const totalSpendingUSD = sorted.reduce(
    (sum, m) => sum + m.totalSpendingUSD,
    0
  );
  const count = sorted.length;

  let highestMonth: { label: string; amountUYU: number } | null = null;
  let lowestMonth: { label: string; amountUYU: number } | null = null;

  for (const month of sorted) {
    if (!highestMonth || month.totalSpendingUYU > highestMonth.amountUYU) {
      highestMonth = {
        label: month.periodLabel,
        amountUYU: month.totalSpendingUYU,
      };
    }
    if (!lowestMonth || month.totalSpendingUYU < lowestMonth.amountUYU) {
      lowestMonth = {
        label: month.periodLabel,
        amountUYU: month.totalSpendingUYU,
      };
    }
  }

  return {
    months: sorted,
    totalSpendingUYU,
    totalSpendingUSD,
    averageMonthlyUYU: count > 0 ? totalSpendingUYU / count : 0,
    averageMonthlyUSD: count > 0 ? totalSpendingUSD / count : 0,
    highestMonth,
    lowestMonth,
  };
}
