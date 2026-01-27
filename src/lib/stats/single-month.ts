import { categorize } from "@/lib/categories/categorize";
import type {
  CategoryTotal,
  MerchantTotal,
  MonthStats,
  ParsedStatement,
} from "@/types";

const PAYMENT_CATEGORY = "payments";
const BANK_FEES_CATEGORY = "bank-fees";

/**
 * Computes statistics for a single parsed statement (one month).
 */
export function computeMonthStats(statement: ParsedStatement): MonthStats {
  const { metadata, transactions } = statement;

  const periodLabel = formatPeriodLabel(metadata.periodStart, metadata.periodEnd);

  let totalSpendingUYU = 0;
  let totalSpendingUSD = 0;
  let totalPaymentsUYU = 0;
  let totalPaymentsUSD = 0;
  let bankFeesUYU = 0;
  let bankFeesUSD = 0;
  let installmentCount = 0;
  let oneTimeCount = 0;

  const categoryMap = new Map<
    string,
    { name: string; totalUYU: number; totalUSD: number; count: number }
  >();
  const merchantMap = new Map<
    string,
    { totalUYU: number; totalUSD: number; count: number }
  >();

  for (const tx of transactions) {
    const cat = categorize(tx);

    // Accumulate category totals
    const existing = categoryMap.get(cat.categoryId);
    if (existing) {
      existing.totalUYU += tx.amountUYU;
      existing.totalUSD += tx.amountUSD;
      existing.count += 1;
    } else {
      categoryMap.set(cat.categoryId, {
        name: cat.categoryName,
        totalUYU: tx.amountUYU,
        totalUSD: tx.amountUSD,
        count: 1,
      });
    }

    // Payments (negative amounts)
    if (cat.categoryId === PAYMENT_CATEGORY) {
      totalPaymentsUYU += Math.abs(tx.amountUYU);
      totalPaymentsUSD += Math.abs(tx.amountUSD);
      continue;
    }

    // Bank fees
    if (cat.categoryId === BANK_FEES_CATEGORY) {
      bankFeesUYU += tx.amountUYU;
      bankFeesUSD += tx.amountUSD;
    }

    // Only count positive amounts as spending
    if (tx.amountUYU > 0) totalSpendingUYU += tx.amountUYU;
    if (tx.amountUSD > 0) totalSpendingUSD += tx.amountUSD;

    // Installment tracking
    if (tx.installment) {
      installmentCount += 1;
    } else {
      oneTimeCount += 1;
    }

    // Merchant tracking (exclude payments and bank fees)
    if (cat.categoryId !== BANK_FEES_CATEGORY) {
      const merchantKey = tx.description.trim();
      const merchantEntry = merchantMap.get(merchantKey);
      if (merchantEntry) {
        merchantEntry.totalUYU += tx.amountUYU;
        merchantEntry.totalUSD += tx.amountUSD;
        merchantEntry.count += 1;
      } else {
        merchantMap.set(merchantKey, {
          totalUYU: tx.amountUYU,
          totalUSD: tx.amountUSD,
          count: 1,
        });
      }
    }
  }

  // Build category totals sorted by UYU spend descending
  const spendingTransactionCount = transactions.filter((tx) => {
    const cat = categorize(tx);
    return cat.categoryId !== PAYMENT_CATEGORY;
  }).length;

  const byCategory: CategoryTotal[] = Array.from(categoryMap.entries())
    .filter(([id]) => id !== PAYMENT_CATEGORY)
    .map(([id, data]) => ({
      categoryId: id,
      categoryName: data.name,
      totalUYU: data.totalUYU,
      totalUSD: data.totalUSD,
      transactionCount: data.count,
      percentage:
        totalSpendingUYU > 0
          ? (Math.max(0, data.totalUYU) / totalSpendingUYU) * 100
          : 0,
    }))
    .sort((a, b) => b.totalUYU - a.totalUYU);

  // Top 10 merchants by UYU spend
  const topMerchants: MerchantTotal[] = Array.from(merchantMap.entries())
    .filter(([, data]) => data.totalUYU > 0)
    .map(([desc, data]) => ({
      description: desc,
      totalUYU: data.totalUYU,
      totalUSD: data.totalUSD,
      transactionCount: data.count,
    }))
    .sort((a, b) => b.totalUYU - a.totalUYU)
    .slice(0, 10);

  return {
    periodLabel,
    periodStart: metadata.periodStart,
    periodEnd: metadata.periodEnd,
    totalSpendingUYU,
    totalSpendingUSD,
    totalPaymentsUYU,
    totalPaymentsUSD,
    bankFeesUYU,
    bankFeesUSD,
    transactionCount: spendingTransactionCount,
    averageTransactionUYU:
      spendingTransactionCount > 0
        ? totalSpendingUYU / spendingTransactionCount
        : 0,
    averageTransactionUSD:
      spendingTransactionCount > 0
        ? totalSpendingUSD / spendingTransactionCount
        : 0,
    installmentCount,
    oneTimeCount,
    byCategory,
    topMerchants,
  };
}

function formatPeriodLabel(start: string, end: string): string {
  const date = new Date(start + "T00:00:00");
  const months = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
  ];
  const monthName = months[date.getMonth()] ?? "?";
  return `${monthName} ${date.getFullYear()}`;
}
