import type { Category, CategorizedTransaction, Transaction } from "@/types";
import definitions from "./definitions.json";

const categories: Category[] = definitions;

const UNCATEGORIZED: Pick<CategorizedTransaction, "categoryId" | "categoryName"> = {
  categoryId: "uncategorized",
  categoryName: "Sin Categoría",
};

/**
 * Categorizes a single transaction by matching its description against
 * category patterns (case-insensitive substring match, first match wins).
 */
export function categorize(transaction: Transaction): CategorizedTransaction {
  const desc = transaction.description.toLowerCase();

  for (const category of categories) {
    for (const pattern of category.patterns) {
      if (desc.includes(pattern.toLowerCase())) {
        return {
          ...transaction,
          categoryId: category.id,
          categoryName: category.name,
        };
      }
    }
  }

  return {
    ...transaction,
    ...UNCATEGORIZED,
  };
}

/**
 * Categorizes all transactions and returns them grouped by category.
 */
export function categorizeAll(
  transactions: Transaction[]
): Map<string, CategorizedTransaction[]> {
  const grouped = new Map<string, CategorizedTransaction[]>();

  for (const tx of transactions) {
    const categorized = categorize(tx);
    const existing = grouped.get(categorized.categoryId);
    if (existing) {
      existing.push(categorized);
    } else {
      grouped.set(categorized.categoryId, [categorized]);
    }
  }

  return grouped;
}

/**
 * Categorizes a single transaction using both the static definitions
 * and additional in-memory overrides. Overrides are checked first.
 */
export function categorizeWithOverrides(
  transaction: Transaction,
  overrides: Category[]
): CategorizedTransaction {
  const desc = transaction.description.toLowerCase();

  // Check overrides first (user-defined in-memory categories)
  for (const category of overrides) {
    for (const pattern of category.patterns) {
      if (desc.includes(pattern.toLowerCase())) {
        return {
          ...transaction,
          categoryId: category.id,
          categoryName: category.name,
        };
      }
    }
  }

  // Fall back to static definitions
  return categorize(transaction);
}

/**
 * Returns the flat list of all category definitions, plus the "uncategorized" fallback.
 */
export function getAllCategories(): Category[] {
  return [
    ...categories,
    { id: "uncategorized", name: "Sin Categoría", patterns: [] },
  ];
}

/**
 * Returns only the static category definitions (no uncategorized fallback).
 */
export function getStaticCategories(): Category[] {
  return [...categories];
}
