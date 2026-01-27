# financial-stats-uy - Implementation Plan

## Summary

Next.js app hosted on Vercel. Users upload Santander credit card CSV statements, the app parses them client-side and shows spending statistics broken down by category. No backend/database needed — categories live in a JSON file, all processing happens in the browser.

## CSV Format Analysis (Santander Credit)

The CSVs have a non-standard multi-section layout:

1. **Client header** (rows 1-2): Name, masked card number, product type, cut/due dates, credit limits
2. **Previous balance** (rows 4-5): Previous period balances, min/full payment amounts
3. **Past due** (rows 7-8): Overdue amounts
4. **Period** (rows 10-11): `Desde: DD/MM/YYYY` / `Hasta: DD/MM/YYYY`
5. **Transactions** (rows 13+): `Fecha, Número de tarjeta, Número de autorización, Descripción, Importe original, Pesos, Dólares`

Key quirks to handle:
- **Encoding**: Files are Latin-1 (ISO-8859-1), not UTF-8
- **Number format**: Latin style — `"1.234,56"` means `1234.56`
- **Dual currency**: Each transaction has a Pesos (UYU) column and a Dólares (USD) column; one is usually `"0,00"`
- **Negative values** represent payments/credits (e.g., `Pago Supernet`)
- **Installments** show as `Cuota XX YY` in the description (e.g., `Cuota 03 12` = installment 3 of 12)
- **Bank fees** appear at the end: Intereses Financieros, I.V.A., Seguro Saldo Deudor, Cuota Anual, etc.
- **Blank lines** separate sections — parser needs to handle these as delimiters

## Proposed Categories (initial set from sample data)

| Category | Example merchants |
|---|---|
| Groceries | Disco, Tata, Tienda Inglesa, Devoto Express |
| Food Delivery | Pedidosya * (including Propina, Costo De En) |
| Restaurants & Bars | Tranquera, Harrington, The End, Sbarro, Rest Chez Pi Eyro |
| Coffee | Starbucks, Morgan Coffee, Cafeteria Sauco, El Cafecito |
| Transport | Uber Trip, Dlo Uber Rides, Remise Car |
| Subscriptions | Discord Nitro, Google Youtube, Apple Com Bill, OpenAI ChatGPT, Github Inc |
| Gaming | Steam, Blizzard, Riot, Tilia Second Life, Playstation Network |
| Health & Pharmacy | Farmashop, Homeopatia Alemana |
| Shopping | Las Zapas, Decathlon, Cellular Center, Colorshop |
| Home & Furniture | Arredo, Sodimac |
| Services & Bills | Cot Web, Merpago Antel |
| Accommodation | Airbnb |
| Bank Fees | Intereses Financieros, I.V.A., Seguro Saldo Deudor, Cuota Anual, Multa Por Mora |
| Payments | Pago Supernet (negative — payments to the card, excluded from spending totals) |
| Uncategorized | Anything not matched |

These will be stored in a `categories.json` and matched by substring/regex on the `Descripción` field. Easy to hand-tune later.

---

## PRs

### PR 1: Project Scaffolding

- `create-next-app` with TypeScript (strict mode in `tsconfig.json`)
- Add dependencies: `zod`, `papaparse` (CSV parsing)
- Set up project folder structure:
  ```
  src/
    app/            # Next.js app router
    lib/
      parser/       # CSV parsing logic
      stats/        # Statistics computation
      categories/   # Category definitions + matching engine
    components/     # React components
    types/          # Shared Zod schemas & TS types
  ```
- Basic layout shell with a title/header
- Verify it builds and deploys to Vercel

### PR 2: Core Types & Santander Credit CSV Parser

- Define Zod schemas for:
  - `Transaction` (date, description, amountUYU, amountUSD, originalAmount, cardNumber)
  - `StatementMetadata` (client name, card, period start/end, credit limits, previous balances)
  - `ParsedStatement` (metadata + transactions array)
- Build the Santander credit CSV parser:
  - Detect and handle Latin-1 encoding
  - Skip header/balance/period sections, extract metadata from them
  - Parse transaction rows with Latin number format conversion
  - Identify and flag installment transactions (parse `Cuota XX YY`)
  - Separate payments (negative amounts) from charges
- Unit tests against the sample data files

### PR 3: Category System

- Define `categories.json` with the initial category set from the table above
- Each category entry: `{ id, name, patterns: string[] }` where patterns are case-insensitive substrings matched against the transaction description
- Build a `categorize(transaction)` function that returns the matching category (first match wins, ordered by specificity)
- Ensure Payments and Bank Fees are auto-detected by known patterns
- Export a `categorizeAll(transactions)` function that returns transactions grouped by category
- Unit tests for categorization logic

### PR 4: Upload UI & Parsed Data Display

- File upload component (drag-and-drop + file picker)
  - Accept multiple `.csv` files
  - Client-side parsing on upload (no server round-trip)
  - Show parsing errors with the offending filename
- Display parsed results in a simple table view:
  - Statement period and metadata summary
  - Transaction list with date, description, amount, detected category
- This PR is the "vertical slice" — uploading a CSV shows categorized transactions

### PR 5: Single-Month Statistics

- Statistics computation engine:
  - Total spending (UYU / USD separately)
  - Spending by category (amounts + percentage of total)
  - Top 10 merchants by spend
  - Transaction count
  - Average transaction size
  - Bank fees subtotal
  - Installment vs. one-time purchase breakdown
- Dashboard UI for a single month:
  - Summary cards (total spend, transaction count, avg size)
  - Category breakdown (bar chart or pie chart)
  - Top merchants list
- Use a lightweight chart library (Recharts — works well with Next.js/React)

### PR 6: Multi-Month Statistics & Charts

- When multiple months are uploaded:
  - Month-over-month total spending line chart
  - Category trends over time (stacked bar or area chart)
  - Average monthly spend per category
  - Highest/lowest spending months
  - Identify spending patterns and anomalies (e.g., "Food Delivery up 40% vs. prior month")
- Month selector/filter to view individual months or the aggregate
- Responsive layout for all views

---

## Privacy & Trust UX

The app asks people to hand over their bank statements. That's a big ask. We need to earn that trust through the UI itself, not buried in a terms-of-service page nobody reads.

### Principles

- **No data leaves the device. Ever.** All CSV parsing and stats computation runs in the browser. There are no API calls that send financial data anywhere. This isn't just an implementation detail — it's the core product promise.
- **No accounts, no tracking.** No sign-up, no login, no cookies, no analytics that track user behavior. The app is a tool you use and leave.
- **Nothing is stored.** When the user closes the tab, the data is gone. No localStorage, no IndexedDB, no caching of financial data.

### What the User Sees

1. **Privacy banner on the upload page** — Prominent, above the upload area. Plain language:
   > "Tus estados de cuenta se procesan completamente en tu dispositivo. Tu información financiera nunca se sube a ningún servidor, no se almacena en ningún lado, y no se comparte con nadie. Cuando cerrás esta página, tus datos desaparecen."

2. **"How it works" strip** — Three steps, visible before the user uploads anything:
   - "Elegís tus archivos"
   - "Tu navegador los lee en tu dispositivo"
   - "Ves tus estadísticas — nada sale de tu computadora"

3. **No sign-up required** — Made explicit in the UI. "Sin cuenta. Sin registro. Sin seguimiento."

4. **Open source link** — If the repo is public, a small footer link: "No nos creas — revisá el código vos mismo." Strongest trust signal for users who care.

5. **No third-party scripts** — No Google Analytics, no Hotjar, no Facebook Pixel. If we ever want basic traffic numbers, use something privacy-respecting like Plausible, or nothing at all.

### Implementation Notes

- The privacy banner and "how it works" section go into PR 4 (Upload UI) since that's where the user first interacts with the app
- The scaffolding PR (PR 1) should already set up the layout with the "no account needed" messaging in the header/hero
- We enforce the "no data leaves the browser" rule architecturally: the Next.js app has **no API routes** that accept financial data. There's literally no endpoint to send it to.

---

## Technical Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Processing | Client-side only | No sensitive data leaves the browser. Simpler infra. |
| CSV library | papaparse | Battle-tested, handles edge cases, runs in browser |
| Validation | Zod | Runtime + compile-time safety, per workspace rules |
| Charts | Recharts | React-native, composable, good Next.js compat |
| Categories | JSON file | No DB needed, easy to hand-edit, per project spec |
| Styling | Tailwind (ships with create-next-app) | Fast iteration, good defaults |

## Open Questions for Later

- **Debit support**: Different CSV format? Will need a separate parser once sample data is available.
- **Currency conversion**: Should we convert USD to UYU (or vice versa) for unified totals? If so, at what rate — statement date? Fixed?
- **Installment handling**: An installment charge appears on multiple statements. Should we attribute the full purchase to the original month, or count each installment in the month it appears? Current plan: count in the month it appears (that's how the bank bills it).
