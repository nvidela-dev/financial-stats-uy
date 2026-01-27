import { z } from "zod/v4";

// --- Transaction ---

export const TransactionSchema = z.object({
  date: z.iso.date(),
  cardNumber: z.string(),
  authorizationNumber: z.string(),
  description: z.string(),
  originalAmount: z.number(),
  amountUYU: z.number(),
  amountUSD: z.number(),
  /** Parsed installment info, if the description contains "Cuota XX YY" */
  installment: z
    .object({
      current: z.number(),
      total: z.number(),
    })
    .nullable(),
});

export type Transaction = z.infer<typeof TransactionSchema>;

// --- Statement Metadata ---

export const StatementMetadataSchema = z.object({
  clientName: z.string(),
  cardNumber: z.string(),
  alias: z.string(),
  productType: z.string(),
  cutDate: z.iso.date(),
  dueDate: z.iso.date(),
  creditLimitUSD: z.number(),
  creditLimitUYU: z.number(),
  previousBalanceUSD: z.number(),
  previousBalanceUYU: z.number(),
  minimumPaymentUSD: z.number(),
  minimumPaymentUYU: z.number(),
  fullPaymentUSD: z.number(),
  fullPaymentUYU: z.number(),
  periodStart: z.iso.date(),
  periodEnd: z.iso.date(),
});

export type StatementMetadata = z.infer<typeof StatementMetadataSchema>;

// --- Parsed Statement ---

export const ParsedStatementSchema = z.object({
  metadata: StatementMetadataSchema,
  transactions: z.array(TransactionSchema),
});

export type ParsedStatement = z.infer<typeof ParsedStatementSchema>;

// --- Category ---

export const CategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  patterns: z.array(z.string()),
});

export type Category = z.infer<typeof CategorySchema>;

export const CategoryDefinitionsSchema = z.array(CategorySchema);

// --- Categorized Transaction ---

export interface CategorizedTransaction extends Transaction {
  categoryId: string;
  categoryName: string;
}

// --- Statistics ---

export interface CategoryTotal {
  categoryId: string;
  categoryName: string;
  totalUYU: number;
  totalUSD: number;
  transactionCount: number;
  percentage: number;
}

export interface MerchantTotal {
  description: string;
  totalUYU: number;
  totalUSD: number;
  transactionCount: number;
}

export interface MonthStats {
  periodLabel: string;
  periodStart: string;
  periodEnd: string;
  totalSpendingUYU: number;
  totalSpendingUSD: number;
  totalPaymentsUYU: number;
  totalPaymentsUSD: number;
  bankFeesUYU: number;
  bankFeesUSD: number;
  transactionCount: number;
  averageTransactionUYU: number;
  averageTransactionUSD: number;
  installmentCount: number;
  oneTimeCount: number;
  byCategory: CategoryTotal[];
  topMerchants: MerchantTotal[];
}

export interface MultiMonthStats {
  months: MonthStats[];
  totalSpendingUYU: number;
  totalSpendingUSD: number;
  averageMonthlyUYU: number;
  averageMonthlyUSD: number;
  highestMonth: { label: string; amountUYU: number } | null;
  lowestMonth: { label: string; amountUYU: number } | null;
}
