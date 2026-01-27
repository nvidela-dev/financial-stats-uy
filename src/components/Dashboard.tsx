"use client";

import { useState } from "react";
import type { MonthStats, MultiMonthStats } from "@/types";
import { StatsSummaryCards } from "./StatsSummaryCards";
import { CategoryBreakdown } from "./CategoryBreakdown";
import { TopMerchants } from "./TopMerchants";
import { MonthOverMonthChart } from "./MonthOverMonthChart";
import { CategoryTrendsChart } from "./CategoryTrendsChart";
import { MonthSelector } from "./MonthSelector";
import { computeMultiMonthStats } from "@/lib/stats/multi-month";

interface DashboardProps {
  monthlyStats: MonthStats[];
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-lg font-semibold tracking-tight">{children}</h3>
  );
}

export function Dashboard({ monthlyStats }: DashboardProps) {
  const isMultiMonth = monthlyStats.length > 1;
  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    isMultiMonth ? null : 0
  );

  const multiMonthStats: MultiMonthStats | null = isMultiMonth
    ? computeMultiMonthStats(monthlyStats)
    : null;

  const currentMonth =
    selectedIndex !== null ? monthlyStats[selectedIndex] : undefined;

  return (
    <div className="flex flex-col gap-8">
      {/* Month selector */}
      {isMultiMonth && (
        <MonthSelector
          months={monthlyStats}
          selectedIndex={selectedIndex}
          onSelect={setSelectedIndex}
        />
      )}

      {/* Aggregate view */}
      {selectedIndex === null && multiMonthStats && (
        <>
          <section className="flex flex-col gap-4">
            <SectionTitle>Resumen General</SectionTitle>
            <StatsSummaryCards stats={multiMonthStats} isMultiMonth />
          </section>

          <section className="flex flex-col gap-4">
            <SectionTitle>Gasto Mensual</SectionTitle>
            <MonthOverMonthChart months={multiMonthStats.months} />
          </section>

          <section className="flex flex-col gap-4">
            <SectionTitle>Categorias por Mes</SectionTitle>
            <CategoryTrendsChart months={multiMonthStats.months} />
          </section>
        </>
      )}

      {/* Single month view */}
      {currentMonth && (
        <>
          <section className="flex flex-col gap-4">
            <SectionTitle>
              {isMultiMonth ? currentMonth.periodLabel : "Resumen del Mes"}
            </SectionTitle>
            <StatsSummaryCards stats={currentMonth} isMultiMonth={false} />
          </section>

          <section className="flex flex-col gap-4">
            <SectionTitle>Gastos por Categoria</SectionTitle>
            <CategoryBreakdown categories={currentMonth.byCategory} />
          </section>

          <section className="flex flex-col gap-4">
            <SectionTitle>Top 10 Comercios</SectionTitle>
            <TopMerchants merchants={currentMonth.topMerchants} />
          </section>
        </>
      )}
    </div>
  );
}
