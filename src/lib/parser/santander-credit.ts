import Papa from "papaparse";
import type { ParsedStatement, StatementMetadata, Transaction } from "@/types";

/**
 * Parses a Latin-format number string like "1.234,56" into a JS number 1234.56.
 * Handles negative values like "-1.234,56".
 * Returns 0 for empty strings or "0,00".
 */
function parseLatinNumber(raw: string): number {
  const trimmed = raw.replace(/"/g, "").trim();
  if (!trimmed) return 0;

  // Remove thousands separator (dots), then swap decimal comma for dot
  const normalized = trimmed.replace(/\./g, "").replace(",", ".");
  const value = parseFloat(normalized);
  return isNaN(value) ? 0 : value;
}

/**
 * Parses a DD/MM/YYYY date string into an ISO date string (YYYY-MM-DD).
 */
function parseDateDMY(raw: string): string {
  const trimmed = raw.trim();
  const parts = trimmed.split("/");
  if (parts.length !== 3) {
    throw new Error(`Invalid date format: "${raw}"`);
  }
  const [day, month, year] = parts;
  return `${year}-${month!.padStart(2, "0")}-${day!.padStart(2, "0")}`;
}

/**
 * Extracts installment info from a description like "Tiendamiauycred Cuota 03 12".
 * Returns { current, total } or null if no installment found.
 */
function parseInstallment(
  description: string
): { current: number; total: number } | null {
  const match = description.match(/Cuota\s+(\d{1,2})\s+(\d{1,2})/i);
  if (!match) return null;
  return {
    current: parseInt(match[1]!, 10),
    total: parseInt(match[2]!, 10),
  };
}

/**
 * Reads a File as text using the specified encoding.
 */
function readFileAsText(
  file: File,
  encoding: string = "iso-8859-1"
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`));
    reader.readAsText(file, encoding);
  });
}

/**
 * Splits the raw CSV text into logical sections separated by blank lines.
 * Returns an array of sections, each being an array of non-empty lines.
 */
function splitSections(text: string): string[][] {
  const lines = text.split(/\r?\n/);
  const sections: string[][] = [];
  let current: string[] = [];

  for (const line of lines) {
    if (line.trim() === "") {
      if (current.length > 0) {
        sections.push(current);
        current = [];
      }
    } else {
      current.push(line);
    }
  }
  if (current.length > 0) {
    sections.push(current);
  }
  return sections;
}

/**
 * Parses a single CSV row using PapaParse, returning the fields array.
 */
function parseCSVRow(line: string): string[] {
  const result = Papa.parse<string[]>(line, { header: false });
  return result.data[0] ?? [];
}

/**
 * Parses the client header section (section 0).
 * Row 0 = headers, Row 1 = values.
 */
function parseClientHeader(
  section: string[]
): Pick<
  StatementMetadata,
  | "clientName"
  | "cardNumber"
  | "alias"
  | "productType"
  | "cutDate"
  | "dueDate"
  | "creditLimitUSD"
  | "creditLimitUYU"
> {
  const values = parseCSVRow(section[1]!);
  return {
    clientName: values[0]?.trim() ?? "",
    cardNumber: values[1]?.trim() ?? "",
    alias: values[2]?.trim() ?? "",
    productType: values[3]?.trim() ?? "",
    cutDate: parseDateDMY(values[4] ?? ""),
    dueDate: parseDateDMY(values[5] ?? ""),
    creditLimitUSD: parseLatinNumber(values[6] ?? ""),
    creditLimitUYU: parseLatinNumber(values[7] ?? ""),
  };
}

/**
 * Parses the balance section (section 1).
 */
function parseBalanceSection(
  section: string[]
): Pick<
  StatementMetadata,
  | "previousBalanceUSD"
  | "previousBalanceUYU"
  | "minimumPaymentUSD"
  | "minimumPaymentUYU"
  | "fullPaymentUSD"
  | "fullPaymentUYU"
> {
  const values = parseCSVRow(section[1]!);
  return {
    previousBalanceUSD: parseLatinNumber(values[0] ?? ""),
    previousBalanceUYU: parseLatinNumber(values[1] ?? ""),
    minimumPaymentUSD: parseLatinNumber(values[2] ?? ""),
    minimumPaymentUYU: parseLatinNumber(values[3] ?? ""),
    fullPaymentUSD: parseLatinNumber(values[4] ?? ""),
    fullPaymentUYU: parseLatinNumber(values[5] ?? ""),
  };
}

/**
 * Parses the period section (section 3).
 * Expected format: "Desde:,01/06/2025,Hasta:,30/06/2025"
 */
function parsePeriodSection(
  section: string[]
): Pick<StatementMetadata, "periodStart" | "periodEnd"> {
  // The period section has a header row "Período," and a data row.
  // The data row is either the first or second line depending on structure.
  const dataLine = section.length > 1 ? section[1]! : section[0]!;
  const values = parseCSVRow(dataLine);
  return {
    periodStart: parseDateDMY(values[1] ?? ""),
    periodEnd: parseDateDMY(values[3] ?? ""),
  };
}

/**
 * Parses the transactions section (section 4).
 * Row 0 = header ("Movimientos,"), Row 1 = column headers, Row 2+ = data.
 */
function parseTransactionsSection(lines: string[]): Transaction[] {
  const transactions: Transaction[] = [];

  // Skip the header row (column names), start from data rows
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.trim() === "") continue;

    const fields = parseCSVRow(line);
    if (fields.length < 7) continue;

    const dateStr = fields[0]?.trim() ?? "";
    if (!dateStr || !/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) continue;

    const description = fields[3]?.trim() ?? "";
    const transaction: Transaction = {
      date: parseDateDMY(dateStr),
      cardNumber: fields[1]?.trim() ?? "",
      authorizationNumber: fields[2]?.trim() ?? "",
      description,
      originalAmount: parseLatinNumber(fields[4] ?? ""),
      amountUYU: parseLatinNumber(fields[5] ?? ""),
      amountUSD: parseLatinNumber(fields[6] ?? ""),
      installment: parseInstallment(description),
    };

    transactions.push(transaction);
  }

  return transactions;
}

/**
 * Main entry point: parses a Santander credit card CSV file into a ParsedStatement.
 */
export async function parseSantanderCreditCSV(
  file: File
): Promise<ParsedStatement> {
  const text = await readFileAsText(file);
  const sections = splitSections(text);

  if (sections.length < 5) {
    throw new Error(
      `Expected at least 5 sections in the CSV file, got ${sections.length}. ` +
        `The file may not be a valid Santander credit card statement.`
    );
  }

  const clientHeader = parseClientHeader(sections[0]!);
  const balances = parseBalanceSection(sections[1]!);
  // sections[2] = "Monto vencido" (past due) — we skip this for now
  const period = parsePeriodSection(sections[3]!);
  // sections[4] starts with "Movimientos," header, then column headers, then data
  const transactionLines = sections[4]!;
  const transactions = parseTransactionsSection(transactionLines);

  return {
    metadata: {
      ...clientHeader,
      ...balances,
      ...period,
    },
    transactions,
  };
}
